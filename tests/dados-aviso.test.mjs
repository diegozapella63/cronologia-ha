// O arquivo dos dados que não abre e a gravação que falha (lib/dados-aviso.js no servidor e frontend/src/dados-aviso.js na
// tela, iguais no ResolvIA, no CronologIA e no MemorIA; o PADROES.md, «O arquivo dos dados que estraga»): o app volta sozinho
// à última versão boa e diz a que dia voltou; sem nenhuma, nada é gravado por cima; com o disco cheio, a tela diz até a
// gravação voltar. Antes, a casa via os dados de ontem (ou nenhum) sem saber por quê, e o que se escrevia com o disco cheio
// parecia guardado e sumia ao reiniciar. O mesmo arquivo nos três.
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { EventEmitter } from "node:events";
import { novaPagina, textoDe, botoesDe } from "./_pagina.mjs";

novaPagina(); // o Lit procura o document quando carrega
const nome = ["resolvia", "cronologia", "memoria"].find((a) => fs.existsSync(new URL(`../${a}/rootfs/app/server.js`, import.meta.url)));
const { Store } = await import(`../${nome}/rootfs/app/lib/store.js`);
const { DadosAviso, NAO_ABRIU, TENTAR_DE_NOVO, noDisco, quandoFoi, tirar } = await import(`../${nome}/rootfs/app/lib/dados-aviso.js`);
const { html } = await import("../frontend/vendor/lit-all.min.js");
const { DadosAvisoMixin, dadosAvisoStyles, diaEHora } = await import("../frontend/src/dados-aviso.js");

const escreve = fs.writeFileSync;
const copia = fs.copyFileSync;
const move = fs.renameSync;
const pastas = [];
afterEach(() => {
  Object.assign(fs, { writeFileSync: escreve, copyFileSync: copia, renameSync: move });
  mock.timers.reset();
  for (const d of pastas.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

const pasta = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), `${nome}-dados-`));
  pastas.push(d);
  return d;
};
const registro = () => {
  const linhas = [];
  return { linhas, info: (m) => linhas.push(["info", m]), warn: (m) => linhas.push(["warn", m]), error: (m) => linhas.push(["error", m]), debug() {}, de: (t) => linhas.filter((l) => l[0] === t).map((l) => l[1]) };
};
const ARQ = `${nome}.json`;
/** As opções do app, onde cada um as guarda, para pôr uma marca nos dados (a cor do app). */
const opcoes = (s) => (nome === "resolvia" ? s.data.prefs.app : s.data.app);
/** O texto de uma casa boa, com a cor dada. */
const casa = (cor) => {
  const d = pasta();
  const s = new Store(d, registro());
  opcoes(s).accent = cor;
  s.flush({ version: false });
  return fs.readFileSync(path.join(d, ARQ), "utf8");
};
const guardada = (d) => JSON.parse(fs.readFileSync(path.join(d, ARQ), "utf8"));
const corDe = (raw) => (nome === "resolvia" ? raw.prefs.app : raw.app).accent;
const ruins = (d) => fs.readdirSync(d).filter((f) => f.startsWith(`${ARQ}.ilegivel-`));
/** Uma casa com o arquivo cortado ao meio e as versões {nome: texto}. */
const estragada = (versoes = {}) => {
  const d = pasta();
  fs.writeFileSync(path.join(d, ARQ), '{"cortado": [1, 2');
  fs.mkdirSync(path.join(d, "versoes"));
  for (const [v, texto] of Object.entries(versoes)) fs.writeFileSync(path.join(d, "versoes", `${nome}-${v}.json`), texto);
  return d;
};
/** Uma tela aberta: o websocket dela, com o que ouviu. */
class Tela extends EventEmitter {
  ouviu = [];
  send(texto) {
    this.ouviu.push(JSON.parse(texto));
  }
}
const entra = (s) => {
  const t = new Tela();
  s.arquivo.avisar(t);
  return t;
};
const cheio = () => {
  throw Object.assign(new Error("ENOSPC: no space left on device, write"), { code: "ENOSPC" });
};
/** O disco enche: gravar qualquer arquivo dos dados falha. */
const encher = (fazer = cheio) => (fs.writeFileSync = (f, ...r) => (String(f).endsWith(".tmp") ? fazer() : escreve(f, ...r)));

describe("o arquivo dos dados que não abre", () => {
  it("volta à última versão boa, guarda o ruim ao lado e diz a que dia voltou, também depois de reiniciar", () => {
    const d = estragada({ "20261221-100000-auto": casa("azul"), "20261222-221000-auto": casa("verde"), "20261222-222000-auto": "{ cortada também" });
    const log = registro();
    const s = new Store(d, log);
    assert.equal(opcoes(s).accent, "verde");
    assert.equal(corDe(guardada(d)), "verde", "já no lugar do arquivo ruim");
    assert.equal(ruins(d).length, 1);
    assert.equal(fs.readFileSync(path.join(d, ruins(d)[0]), "utf8"), '{"cortado": [1, 2', "inteiro");
    assert.match(log.de("warn")[0], new RegExp(`^Não consegui ler .*${nome}\\.json: .*Ele ficou guardado em ${nome}\\.json\\.ilegivel-\\d{8}-\\d{6}\\. Abri a versão anterior ${nome}-20261222-221000-auto\\.json\\.$`));
    const em = new Date(2026, 11, 22, 22, 10).toISOString();
    assert.deepEqual(entra(s).ouviu, [{ type: "dados", voltou: em, nao_abriu: false, falha: "" }]);
    assert.doesNotThrow(() => s.arquivo.conferir(), "o Criar backup guarda a casa que voltou");
    // reiniciou: o recado continua, até alguém tocar em Entendi
    const log2 = registro();
    const s2 = new Store(d, log2);
    assert.deepEqual(log2.linhas, []);
    const ana = entra(s2);
    const beto = entra(s2);
    assert.equal(ana.ouviu[0].voltou, em);
    s2.arquivo.entendi();
    assert.deepEqual([ana.ouviu.at(-1).voltou, beto.ouviu.at(-1).voltou], ["", ""], "sai de todas as telas");
    assert.deepEqual(entra(new Store(d, registro())).ouviu, [], "e não volta");
  });

  it("sem nenhuma versão boa, nada é gravado por cima até alguém restaurar ou importar", () => {
    const d = estragada({ "20261222-222000-auto": "{ cortada", "20261222-223000-auto": "null" });
    const log = registro();
    const s = new Store(d, log);
    assert.match(log.de("warn")[0], /Nenhuma versão anterior abre: nada é gravado por cima até restaurar um backup, importar ou começar do zero\.$/);
    const ana = entra(s);
    assert.deepEqual(ana.ouviu, [{ type: "dados", voltou: "", nao_abriu: true, falha: "" }]);
    opcoes(s).accent = "rosa";
    s.flush();
    assert.equal(s.timer, null, "nem tenta de novo");
    assert.equal(s.version("teste", true), null, "nem vira versão");
    assert.equal(fs.readFileSync(path.join(d, ARQ), "utf8"), '{"cortado": [1, 2');
    assert.deepEqual(fs.readdirSync(d).sort(), [ARQ, "versoes"].sort());
    assert.throws(() => s.arquivo.conferir(), { code: "nao_abriu", message: NAO_ABRIU });
    s.replaceAll(JSON.parse(casa("menta")), "antes-de-restaurar");
    assert.equal(corDe(guardada(d)), "menta");
    assert.equal(ruins(d).length, 1, "e o ruim continua guardado");
    assert.deepEqual(ana.ouviu.at(-1), { type: "dados", voltou: "", nao_abriu: false, falha: "" });
    assert.doesNotThrow(() => s.arquivo.conferir());
    assert.deepEqual(entra(new Store(d, registro())).ouviu, []);
  });

  it("um arquivo que não é o do app não abre; a casa sem arquivo é uma casa nova, sem recado", () => {
    for (const texto of ["null", "42", "[1, 2]", ""]) {
      const d = pasta();
      fs.writeFileSync(path.join(d, ARQ), texto);
      assert.equal(new Store(d, registro()).arquivo.naoAbriu, true, texto || "vazio");
    }
    assert.deepEqual(entra(new Store(pasta(), registro())).ouviu, []);
  });

  it("restaurar outra versão tira o recado; a tela que fechou não ouve mais", () => {
    const s = new Store(estragada({ "20261222-221000-auto": casa("verde") }), registro());
    const ana = entra(s);
    const beto = entra(s);
    beto.emit("close");
    s.replaceAll(JSON.parse(casa("azul")), "antes-de-restaurar");
    assert.equal(ana.ouviu.at(-1).voltou, "");
    assert.equal(beto.ouviu.length, 1);
  });

  it("sem conseguir copiar o arquivo ruim, move; sem conseguir mover, nada é gravado por cima, e tenta de novo", () => {
    const semCopia = () => {
      throw Object.assign(new Error("sem permissão"), { code: "EACCES" });
    };
    const boa = casa("verde");
    fs.copyFileSync = semCopia;
    const d = estragada({ "20261222-221000-auto": boa });
    assert.equal(corDe((new Store(d, registro()), guardada(d))), "verde");
    assert.equal(ruins(d).length, 1, "movido");
    // dois no mesmo segundo: o segundo ganha um número
    fs.writeFileSync(path.join(d, ARQ), "{ de novo");
    new Store(d, registro());
    assert.equal(ruins(d).length, 2);

    mock.timers.enable({ apis: ["setTimeout"] });
    const preso = estragada({ "20261222-221000-auto": boa });
    fs.renameSync = (a, b) => (String(a).endsWith(ARQ) ? semCopia() : move(a, b));
    const log = registro();
    const s = new Store(preso, log);
    assert.match(log.de("warn")[0], /Não deu para guardar uma cópia dele: nada é salvo por cima\. Abri a versão anterior /);
    assert.match(log.de("error")[0], /^Não consegui salvar .*: o arquivo que não abre ainda não foi guardado\. Tento de novo a cada 30 segundos\.$/);
    assert.equal(entra(s).ouviu[0].falha, "erro");
    assert.equal(fs.readFileSync(path.join(preso, ARQ), "utf8"), '{"cortado": [1, 2');
    Object.assign(fs, { copyFileSync: copia, renameSync: move });
    mock.timers.tick(TENTAR_DE_NOVO);
    assert.equal(corDe(guardada(preso)), "verde");
    assert.equal(ruins(preso).length, 1);
  });

  it("sem conseguir gravar o recado ele vale até reiniciar; um recado que não abre não diz nada", () => {
    const d = estragada({ "20261222-221000-auto": casa("verde") });
    fs.mkdirSync(path.join(d, "voltou.json"));
    const s = new Store(d, registro());
    assert.ok(entra(s).ouviu[0].voltou);
    assert.doesNotThrow(() => s.arquivo.entendi());
    const outro = pasta();
    fs.writeFileSync(path.join(outro, "voltou.json"), '{"em": "ontem"}');
    assert.equal(new DadosAviso(path.join(outro, ARQ), registro()).voltou, "");
  });

  it("quando foi: pelo nome da versão, com ou sem os milésimos; outro nome, nada", () => {
    assert.equal(quandoFoi(`${nome}-20261222-221005-auto.json`), new Date(2026, 11, 22, 22, 10, 5).toISOString());
    assert.equal(quandoFoi(`${nome}-20261222-221005123-antes-de-apagar.json`), new Date(2026, 11, 22, 22, 10, 5, 123).toISOString());
    assert.equal(quandoFoi("outra-coisa.json"), "");
    assert.equal(quandoFoi(), "");
    // uma versão com outro nome: o recado diz a hora de agora
    const a = new DadosAviso(path.join(estragada(), ARQ), registro());
    assert.equal(a.estragou("cortado", { name: "de-outro-jeito.json" }), true);
    assert.ok(Date.now() - Date.parse(a.voltou) < 5000);
  });
});

describe("o disco cheio", () => {
  it("a tela diz, as versões boas ficam, e em 30 segundos o app tenta de novo sozinho", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const d = pasta();
    const log = registro();
    const s = new Store(d, log);
    s.flush();
    const ana = entra(s);
    encher();
    opcoes(s).accent = "verde";
    s.save();
    mock.timers.tick(600);
    assert.deepEqual(ana.ouviu, [{ type: "dados", voltou: "", nao_abriu: false, falha: "cheio" }]);
    assert.equal(entra(s).ouviu[0].falha, "cheio", "e a quem abre agora");
    assert.match(log.de("error")[0], /^Não consegui salvar .*: ENOSPC.*Tento de novo a cada 30 segundos\.$/);
    assert.notEqual(corDe(guardada(d)), "verde");
    const versoes = () => (fs.existsSync(path.join(d, "versoes")) ? fs.readdirSync(path.join(d, "versoes")).length : 0);
    const antes = versoes();
    s.lastVersion = 0;
    mock.timers.tick(TENTAR_DE_NOVO * 3);
    assert.equal(versoes(), antes, "tentar de novo não tira uma versão boa");
    assert.equal(ana.ouviu.length, 1, "dito uma vez");
    assert.equal(log.de("error").length, 1);
    fs.writeFileSync = escreve; // apagaram backups antigos
    mock.timers.tick(TENTAR_DE_NOVO);
    assert.equal(corDe(guardada(d)), "verde", "nada do que mudou se perdeu");
    assert.equal(ana.ouviu.at(-1).falha, "");
    assert.match(log.de("info").at(-1), /: a gravação voltou\.$/);
    assert.equal(s.timer, null);
  });

  it("outro erro ao gravar tem a frase dele; a versão cortada no meio não fica no lugar de uma boa", () => {
    const d = pasta();
    const s = new Store(d, registro());
    s.flush();
    encher(() => {
      throw Object.assign(new Error("EIO: i/o error"), { code: "EIO" });
    });
    s.flush();
    clearTimeout(s.timer);
    assert.equal(entra(s).ouviu[0].falha, "erro");
    fs.copyFileSync = (a, b) => {
      escreve(b, "metade");
      cheio();
    };
    assert.equal(s.version("antes-de-importar", true), null);
    const vdir = path.join(d, "versoes");
    assert.deepEqual((fs.existsSync(vdir) ? fs.readdirSync(vdir) : []).filter((f) => f.includes("antes-de-importar")), []);
  });

  it("tirar: o que não dá para apagar fica, sem erro", () => {
    const d = pasta();
    assert.doesNotThrow(() => tirar(path.join(d, "não existe")));
    assert.doesNotThrow(() => tirar(d));
    assert.ok(fs.existsSync(d));
  });
});

describe("o que a tela conta", () => {
  class Base {
    pedidos = [];
    avisos = [];
    desenhos = 0;
    api = { dadosEntendi: async () => this.pedidos.push("entendi") };
    requestUpdate() {
      this.desenhos++;
    }
    _secHead(ic, titulo, texto) {
      return html`<h2>${titulo}</h2><p>${texto}</p>`;
    }
    _openBackups() {
      this.pedidos.push("backups");
    }
    _openVersions() {
      this.pedidos.push("versões");
    }
    _showToast(t) {
      this.avisos.push(t);
    }
  }
  const tela = (d) => {
    const t = new (DadosAvisoMixin(Base))();
    if (d) t._dadosMudou(d);
    return t;
  };
  const toca = (v) => botoesDe(v, "click").forEach((b) => b.fn());

  it("sem nada a contar: nem faixa, nem cartão, nem desenho à toa", () => {
    const t = tela();
    t._dadosMudou(null);
    assert.equal(t.desenhos, 0);
    assert.deepEqual([textoDe(t._dadosFaixa()), textoDe(t._dadosCard()), textoDe(t._dadosCard(true)), t._dadosNaoAbriu()], ["", "", "", false]);
    t._dadosMudou({ voltou: "", nao_abriu: false, falha: "cheio" });
    t._dadosMudou(null);
    assert.equal(t.desenhos, 2, "o recado saiu com a conexão nova");
    assert.equal(textoDe(t._dadosFaixa()), "");
  });

  it("a faixa: o disco cheio, outro erro e os dados que não abriram", () => {
    const faixa = (d) => textoDe(tela(d)._dadosFaixa());
    assert.equal(faixa({ falha: "cheio" }), "O disco do Home Assistant está cheio: o que você mudar agora não fica guardado. Apague backups antigos em Configurações › Sistema › Backups.");
    assert.equal(faixa({ falha: "erro" }), "Não consegui guardar o que mudou. Tento de novo sozinho.");
    assert.equal(faixa({ nao_abriu: true, falha: "" }), "O que você mudar agora não fica guardado: os dados não abriram.");
    assert.equal(faixa({ voltou: new Date().toISOString() }), "", "voltou sozinho: só o cartão");
  });

  it("o cartão de quem voltou: a que dia, Entendi e Ver versões", async () => {
    const t = tela({ voltou: new Date(2026, 11, 22, 22, 10).toISOString(), nao_abriu: false, falha: "" });
    assert.equal(textoDe(t._dadosCard()), "Os dados não abriram O arquivo dos dados estragou. Voltei à versão de 22/12/2026, 22:10. O que mudou depois dela se perdeu. Entendi Ver versões");
    assert.equal(textoDe(t._dadosCard(true)), "", "na aba Dados, só o que desliga os botões");
    toca(t._dadosCard());
    assert.deepEqual(t.pedidos, ["entendi", "versões"]);
    t.api.dadosEntendi = async () => {
      throw new Error("Sem conexão");
    };
    await t._dadosEntendi();
    assert.deepEqual(t.avisos, ["Sem conexão"]);
  });

  it("o cartão de quem não abriu: Ver backups no Agora e, na aba Dados, por que os botões estão desligados", () => {
    const t = tela({ voltou: "", nao_abriu: true, falha: "" });
    assert.equal(t._dadosNaoAbriu(), true);
    assert.equal(textoDe(t._dadosCard()), "Os dados não abriram Não consegui abrir os dados guardados. Nada foi apagado. Restaure um backup ou importe um arquivo. Ver backups");
    toca(t._dadosCard());
    assert.deepEqual(t.pedidos, ["backups"]);
    assert.equal(textoDe(t._dadosCard(true)), "Os dados não abriram Não consegui abrir os dados guardados. Nada foi apagado. Restaure um backup ou importe um arquivo. Até lá, o Exportar e o Criar backup ficam desligados, para não guardar uma casa vazia.");
    assert.equal(diaEHora("2026-01-05T12:00:00.000Z").length, "05/01/2026, 00:00".length);
    assert.match(dadosAvisoStyles, /min-height: 50px/);
  });

  it("quem não administra o Home Assistant lê quem pode restaurar, sem os botões que levam às cópias", () => {
    const beto = (d) => Object.assign(tela(d), { _administra: () => false });
    const fora = beto({ voltou: "", nao_abriu: true, falha: "" });
    const frase = "Os dados não abriram Não consegui abrir os dados guardados. Nada foi apagado. Quem administra o Home Assistant pode restaurar uma versão.";
    assert.equal(textoDe(fora._dadosCard()), frase);
    assert.equal(textoDe(fora._dadosCard(true)), `${frase} Até lá, o Exportar e o Criar backup ficam desligados, para não guardar uma casa vazia.`);
    assert.deepEqual(botoesDe(fora._dadosCard(), "click"), []);
    const voltou = beto({ voltou: new Date(2026, 11, 22, 22, 10).toISOString(), nao_abriu: false, falha: "" });
    assert.equal(textoDe(voltou._dadosCard()), "Os dados não abriram O arquivo dos dados estragou. Voltei à versão de 22/12/2026, 22:10. O que mudou depois dela se perdeu. Entendi");
    toca(voltou._dadosCard());
    assert.deepEqual(voltou.pedidos, ["entendi"], "o recado, qualquer um tira");
    assert.equal(tela()._administra(), true, "sem saber quem é, sim: quem decide é o servidor");
  });
});

describe("a falta de luz logo depois de salvar", () => {
  const abre = fs.promises.open;
  afterEach(() => { fs.promises.open = abre; });

  it("o arquivo e a pasta vão para o disco, um pedido por vez, e o app não espera", async () => {
    const d = pasta(), arq = path.join(d, ARQ), pedidos = [], soltar = [];
    fs.promises.open = async (alvo, modo) => {
      if (!alvo.startsWith(d)) return abre(alvo, modo); // a gravação de um teste de antes, que não acabou de ir para o disco
      pedidos.push([path.relative(d, alvo), modo]);
      return { sync: () => new Promise((ok) => soltar.push(ok)), close: async () => {} };
    };
    const disco = noDisco(arq, "linux");
    for (let i = 0; i < 2; i++) {
      while (!soltar[i]) await new Promise((ok) => setImmediate(ok));
      soltar[i]();
    }
    await disco;
    assert.deepEqual(pedidos, [[ARQ, "r"], ["", "r"]]);
    await noDisco(arq, "win32");
    assert.equal(pedidos.length, 2, "no Windows dos testes, nada");
  });

  it("o que o disco recusa não vira erro", async () => {
    const d = pasta();
    let fechados = 0;
    fs.promises.open = async (alvo, modo) => {
      if (!alvo.startsWith(d)) return abre(alvo, modo);
      if (alvo.endsWith(ARQ)) throw Object.assign(new Error("sumiu"), { code: "ENOENT" });
      return { sync: async () => { throw new Error("EINVAL"); }, close: async () => { fechados++; throw new Error("EBADF"); } };
    };
    await noDisco(path.join(d, ARQ), "linux");
    assert.equal(fechados, 1, "a pasta fecha mesmo assim");
  });

  it("várias gravações seguidas: um pedido para a primeira e um só para as outras", async () => {
    const d = pasta(), a = new DadosAviso(path.join(d, ARQ), registro());
    for (const cor of ["um", "dois", "tres"]) assert.equal(a.gravar(cor), true);
    assert.equal(fs.readFileSync(a.file, "utf8"), "tres", "o arquivo já está trocado, sem esperar o disco");
    assert.ok(a.pedindo);
    await a.pedindo;
    assert.equal(a.pedindo, null);
    assert.equal(a.gravar("quatro"), true);
    await a.pedindo;
    assert.equal(fs.readFileSync(a.file, "utf8"), "quatro");
  });
});
