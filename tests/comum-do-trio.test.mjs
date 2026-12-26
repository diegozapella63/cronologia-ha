// O que é igual nos três apps em Lit (ResolvIA, CronologIA e MemorIA). O mesmo arquivo nos três (tools/iguais.py).
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { novaPagina, desenhar, botoesDe } from "./_pagina.mjs";

const RAIZ = new URL("../", import.meta.url);
const APP = ["resolvia", "cronologia", "memoria"].find((a) => fs.existsSync(new URL(`${a}/config.yaml`, RAIZ)));
const ler = (f) => fs.readFileSync(new URL(f, RAIZ), "utf8").replace(/\r\n/g, "\n");
const lib = (f) => import(new URL(`${APP}/rootfs/app/lib/${f}`, RAIZ).href);
const css = ler("frontend/src/styles.js");
/** O que vai dentro da primeira regra que começa com o seletor. */
const regra = (seletor, de = css) => {
  const i = de.indexOf(`\n  ${seletor} {`);
  assert.ok(i >= 0, seletor);
  return de.slice(i, de.indexOf("}", i));
};

describe("o número do aviso na barra, claro e escuro", () => {
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const seis = (hex) => (hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex);
  it("a letra se lê sobre o coral nos dois temas (4,5:1)", () => {
    const pares = [...css.matchAll(/--rv-late: (#[0-9a-f]{6});[^\n]*\n\s*--rv-on-late: (#[0-9a-f]{3,6});/g)].map((m) => [m[1], seis(m[2])]);
    assert.equal(pares.length, 2, "um no claro e um no escuro");
    for (const [fundo, letra] of pares) assert.ok(contraste(fundo, letra) >= 4.5, `${letra} sobre ${fundo}: ${contraste(fundo, letra).toFixed(2)}`);
  });
  it("a barra de baixo, a barra lateral e o microfone ligado usam essa letra", () => {
    for (const s of [".tab .badge", ".side-badge"]) assert.match(regra(s), /color: var\(--rv-on-late\);/, s);
    assert.match(ler("frontend/src/chat.js"), /\.chat-mic\.on \{ background: var\(--rv-late, #e5484d\); color: var\(--rv-on-late, #fff\); \}/);
  });
});

describe("a janela de confirmar", () => {
  it("o Cancelar e o Apagar têm metade da largura cada um", () => {
    assert.match(regra(".confirm-text + .sheet-actions > .btn"), /flex: 1 1 0;\s+min-width: 0;\s+padding-inline: 10px;/);
    assert.ok(css.indexOf(".confirm-text + .sheet-actions > .btn") > css.indexOf("\n  .btn.danger {"), "depois do Apagar, que sozinho tem a largura do texto");
  });
});

describe("a barra lateral", () => {
  it("um nome comprido não passa da barra (no ResolvIA e no MemorIA, as listas e os blocos)", () => {
    if (css.includes("\n  .side-lists {")) assert.match(regra(".side-lists"), /grid-template-columns: minmax\(0, 1fr\);/);
    else assert.equal(APP, "cronologia");
  });
});

describe("o alto das listas, na primeira vez", () => {
  it("o Filtros e o Agrupar por: fechados no celular, abertos no computador; depois, como a pessoa deixou", async () => {
    const p = novaPagina();
    const { altoFechado } = await import("../frontend/src/busca.js");
    p.win.midias.push("(min-width: 1000px)");
    assert.deepEqual([null, undefined, true, false].map(altoFechado), [false, false, true, false], "no computador");
    novaPagina({ celular: true });
    assert.deepEqual([null, undefined, true, false].map(altoFechado), [true, true, true, false], "no celular");
  });
});

describe("a cor em botões com o nome", () => {
  it("uma escolha entre várias, com o nome do campo; tocar escolhe", async () => {
    novaPagina();
    const { colorPicker } = await import("../frontend/src/look.js");
    const palette = [{ id: "rosa", label: "Rosa", fill: "#ff77a9" }, { id: "azul", label: "Azul", fill: "#62b5ff" }];
    const escolhidas = [];
    const v = (o = {}) => colorPicker({ palette, value: "azul", onPick: (id) => escolhidas.push(id), ...o });
    assert.match(desenhar(v()).html, /role="radiogroup" aria-label="Cor do app"/);
    assert.match(desenhar(v({ rotulo: "Cor" })).html, /role="radiogroup" aria-label="Cor"/);
    assert.deepEqual([...desenhar(v()).html.matchAll(/class="tsw (on)?" role="radio" aria-checked="(true|false)" style="--a:(#\w+)"/g)].map((m) => m.slice(1)), [[undefined, "false", "#ff77a9"], ["on", "true", "#62b5ff"]]);
    const bs = botoesDe(v());
    assert.deepEqual(bs.map((b) => b.texto), ["Rosa", "Azul"]);
    bs[0].fn();
    assert.deepEqual(escolhidas, ["rosa"]);
  });
  it("nenhuma janela usa as bolinhas de antes", () => {
    for (const f of fs.readdirSync(new URL("frontend/src/", RAIZ)).filter((x) => x.endsWith(".js"))) assert.doesNotMatch(ler(`frontend/src/${f}`), /class="swatches/, f);
  });
});

describe("os ícones dos botões", () => {
  it("nenhum CSS esconde o ícone por falta de lugar (quem decide, medindo, é o semcorte.js): só as abas das Configurações", () => {
    const escondem = [];
    for (const f of fs.readdirSync(new URL("frontend/src/", RAIZ)).filter((n) => n.endsWith(".js")))
      for (const [, sel] of ler(`frontend/src/${f}`).matchAll(/([^{}]+)\{\s*display:\s*none;?\s*\}/g)) {
        const s = sel.replace(/\/\*[\s\S]*?\*\//g, "").trim();
        if (/(^|[\s>])(\.i|svg)(\s*,|$)/.test(s)) escondem.push(s);
      }
    assert.deepEqual(escondem, [".more-tabs .i"]);
  });
});

describe("o Selecionar, igual nos três", () => {
  const busca = ler("frontend/src/busca.js");
  it("a marca é o círculo de 26 px; a marcada, cheia na cor do app", () => {
    assert.match(regra(".sel-mark", busca), /width: 26px; height: 26px; border-radius: 50%; border: 2px solid/);
    assert.match(regra(".sel-mark.on", busca), /background: var\(--rv-accent\)/);
  });
  it("a barra dos botões tem fundo e encosta embaixo: a lista não aparece através dela", () => {
    const barra = regra(".sel-bar", busca);
    assert.match(barra, /position: sticky;/);
    assert.match(barra, /bottom: 0;/);
    assert.match(barra, /background: var\(--rv-bg\);/);
    assert.match(regra(".sel-bar .btn.outline", busca), /background: var\(--rv-surface\)/);
  });
  it("nenhuma outra folha de estilo muda o tamanho da marca nem o lugar da barra", () => {
    const mudam = [];
    for (const f of fs.readdirSync(new URL("frontend/src/", RAIZ)).filter((x) => x.endsWith(".js") && x !== "busca.js"))
      for (const [, sel, corpo] of ler(`frontend/src/${f}`).matchAll(/\n *([^\n{}]*\.sel-(?:mark|bar)[^\n{}]*) \{([^{}]*)\}/g))
        if (/(^|[\s;])(width|height|border-radius|position|bottom)\s*:/.test(corpo)) mudam.push(`${f}: ${sel.trim()}`);
    assert.deepEqual(mudam, []);
  });
});

describe("o que não carregou", () => {
  it("sem rede, a frase do Home Assistant; com o app parado, a dele; nunca o texto do navegador, em inglês", async () => {
    novaPagina();
    const { naoVeio } = await import("../frontend/src/busca.js");
    assert.equal(naoVeio(new TypeError("Failed to fetch"), "MemorIA"), "Sem conexão com o Home Assistant.");
    assert.equal(naoVeio(Object.assign(new Error("Sem conexão com o MemorIA"), { code: "disconnected" }), "MemorIA"), "Sem conexão com o Home Assistant.");
    assert.equal(naoVeio(new Error("502"), "MemorIA"), "O MemorIA não respondeu.");
  });

  it("o Tentar de novo fica embaixo da frase e chama quem carrega", async () => {
    novaPagina();
    const { deNovo } = await import("../frontend/src/busca.js");
    let vezes = 0;
    const v = deNovo("Sem conexão com o Home Assistant.", () => vezes++);
    assert.match(desenhar(v).html, /<div class="panel nao-veio" role="status"><p>Sem conexão com o Home Assistant\.<\/p><button type="button" class="btn outline"/);
    const [b, ...mais] = botoesDe(v, "click");
    assert.equal(b.texto, "Tentar de novo");
    assert.equal(mais.length, 0);
    b.fn();
    assert.equal(vezes, 1);
  });
});

describe("a instalação", () => {
  it("o Home Assistant religa o app quando ele trava", () => {
    assert.match(ler(`${APP}/config.yaml`), /\nwatchdog: "tcp:\/\/\[HOST\]:\[PORT:8099\]"/);
  });
});

describe("um campo que a ferramenta não tem", () => {
  it("a frase diz quais valem; com tudo certo, nada", async () => {
    const { argumentoDesconhecido } = await lib("correria.js");
    assert.equal(argumentoDesconhecido({ nome: "Pão" }, ["nome", "cor"]), "");
    assert.equal(argumentoDesconhecido({}, []), "");
    assert.equal(argumentoDesconhecido({ nome: "Pão", valor: 3, prazo: "hoje" }, ["nome", "cor"]), "Argumento desconhecido: prazo, valor. Valem: nome, cor.");
    assert.equal(argumentoDesconhecido({ x: 1 }, []), "Argumento desconhecido: x. Valem: nenhum.");
  });
  it("o campo de uma opção desligada não é desconhecido, e não entra nos que valem", async () => {
    const { argumentoDesconhecido } = await lib("correria.js");
    assert.equal(argumentoDesconhecido({ comodo: "Sala" }, ["nome", "comodo"], ["nome"]), "");
    assert.equal(argumentoDesconhecido({ x: 1 }, ["nome", "comodo"], ["nome"]), "Argumento desconhecido: x. Valem: nome.");
  });
});

describe("Falar pelo Gemini do CorrerIA", () => {
  const PCM = Buffer.alloc(32000, 7); // um segundo
  const HA = [{ entity_id: "stt.casa", state: "unknown", attributes: { friendly_name: "Voz da casa" } }];
  /** Um CorrerIA de mentira (um servidor HTTP local, sem rede), o central.json dele e o Falar deste app. */
  async function cena(t, { ligado = true, motores = HA, escolha = "correria.gemini" } = {}) {
    const [{ Correria }, { Voice }] = [await lib("correria.js"), await lib("voice.js")];
    const c = { pedidos: [], usos: [], ligado, escolha, responde: [200, { texto: " Comprar leite amanhã. ", modelo: "gemini-de-mentira", uso: { entrada: 50, saida: 8, custo_usd: 0.0001 } }] };
    const srv = http.createServer((req, res) => {
      const partes = [];
      req.on("data", (p) => partes.push(p));
      req.on("end", () => {
        c.pedidos.push({ rota: req.url, app: req.headers["x-app"], corpo: JSON.parse(Buffer.concat(partes).toString("utf8")) });
        res.writeHead(c.responde[0], { "content-type": "application/json" }).end(JSON.stringify(c.responde[1]));
      });
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "falar-"));
    t.after(async () => {
      await new Promise((r) => (srv.closeAllConnections(), srv.close(r)));
      fs.rmSync(dir, { recursive: true, force: true });
    });
    c.central = (mais) => fs.writeFileSync(path.join(dir, "central.json"), JSON.stringify({ versao: 1, url: `http://127.0.0.1:${srv.address().port}`, ip_url: null, ...mais }));
    c.central({ transcrever: { id: "correria.gemini", nome: "Gemini (pelo CorrerIA)", modelo: "gemini-de-mentira", rota: "/api/central/transcrever" } });
    const log = { info() {}, warn() {}, error() {} };
    const correria = new Correria({ about: { app: APP, nome: "App", assunto: "teste" }, dir: path.join(dir, APP), dataDir: path.join(dir, "data"), port: 1, version: "1", log, enabled: () => c.ligado, central: path.join(dir, "central.json") });
    const ha = { send: async (m) => (m.type === "get_states" ? motores : { pipelines: [] }) };
    c.voz = new Voice({ ha, rest: "http://127.0.0.1:9", token: "x", log, pick: () => c.escolha });
    c.voz.gemini = correria.paraFalar({ record: (u) => c.usos.push(u) });
    return c;
  }

  it("mais um motor da lista, no fim, só para quem escolhe; sem fala para texto no Home Assistant, serve também", async (t) => {
    const c = await cena(t, { escolha: "" });
    let st = await c.voz.status();
    assert.deepEqual([st.auto.engine, st.options.map((o) => o.name), st.missing], ["stt.casa", ["Voz da casa", "Gemini (pelo CorrerIA)"], false]);
    c.escolha = "correria.gemini";
    st = await c.voz.status();
    assert.deepEqual([st.ready, st.name, st.chosen, st.missing], [true, "Gemini (pelo CorrerIA)", true, false]);
    const semMotor = await cena(t, { motores: [], escolha: "" });
    st = await semMotor.voz.status();
    assert.deepEqual([st.ready, st.auto, st.options.map((o) => o.id)], [false, null, ["correria.gemini"]]);
    semMotor.escolha = "correria.gemini";
    assert.equal((await semMotor.voz.status()).ready, true);
  });

  it("o que foi dito volta como texto, e o pedido entra no Uso da IA com o custo", async (t) => {
    const c = await cena(t);
    assert.deepEqual(await c.voz.text(PCM), { text: "Comprar leite amanhã.", engine: "correria.gemini", name: "Gemini (pelo CorrerIA)" });
    assert.deepEqual(c.pedidos, [{ rota: "/api/central/transcrever", app: APP, corpo: { audio: PCM.toString("base64") } }]);
    const [{ seconds, ...u }] = c.usos;
    assert.ok(seconds >= 0);
    assert.deepEqual(u, { kind: "voz", entity: "correria.gemini", result: "ok", uso: { entrada: 50, saida: 8, custo_usd: 0.0001 } });
    await assert.rejects(c.voz.text(Buffer.alloc(100)), /Não ouvi nada/);
    assert.equal(c.pedidos.length, 1, "sem som, nada vai para o Google");
  });

  it("o que não deu, dito em palavras: nada entendido, o limite do dia, a chave recusada, sem resposta", async (t) => {
    const c = await cena(t);
    const diz = async (status, corpo) => {
      c.responde = [status, corpo];
      return c.voz.text(PCM).then(() => "", (err) => err.message);
    };
    assert.equal(await diz(200, { texto: "  " }), "Não entendi. Tente de novo, mais perto do microfone.");
    assert.equal(await diz(429, { erro: "O limite de 100 pedidos por dia deste app acabou.", espera: 3600 }), "O limite do dia no CorrerIA acabou. Tente de novo em 1 h.");
    assert.equal(await diz(403, {}), "O CorrerIA não deixou: confira Chaves para os apps no CorrerIA.");
    assert.equal(await diz(503, {}), "O Gemini pelo CorrerIA não respondeu. Tente de novo.");
    assert.equal(await diz(200, { data: 1 }), "O Gemini pelo CorrerIA não respondeu no formato esperado. Tente de novo.");
    assert.deepEqual(c.usos.map((u) => u.result), ["ok", "cota", "erro", "erro", "formato"]);
  });

  it("sem a chave do Gemini lá, ou com o CorrerIA desligado aqui, volta o automático e a tela avisa", async (t) => {
    const c = await cena(t);
    c.central({ gerar: { rota: "/api/central/gerar" }, ia: [{ id: "correria.claude", nome: "Claude (pelo CorrerIA)" }] });
    let st = await c.voz.status();
    assert.deepEqual([st.ready, st.name, st.missing, st.options.length], [true, "Voz da casa", true, 1]);
    c.central({ transcrever: { rota: "/api/central/transcrever" } });
    assert.equal((await c.voz.status()).name, "Gemini pelo CorrerIA", "sem o nome lá, o de sempre");
    c.ligado = false;
    st = await c.voz.status();
    assert.deepEqual([st.name, st.missing], ["Voz da casa", true]);
    await assert.rejects(c.voz.gemini.texto(PCM), /^Error: O Gemini pelo CorrerIA não está mais disponível/);
    assert.equal(c.pedidos.length, 0);
  });
});

describe("perguntar de novo a outro app que não respondeu", () => {
  afterEach(() => mock.timers.reset());
  it("em 5, 15 e 30 segundos, e depois de minuto em minuto; uma resposta zera a conta", async () => {
    const { deNovo } = await lib("de-novo.js");
    mock.timers.enable({ apis: ["setTimeout"] });
    let lidas = 0;
    const avisa = deNovo(() => {
      lidas++;
      avisa(true);
    });
    avisa(true);
    avisa(true); // uma tela que abre no meio: não gasta outra vez
    for (const [ms, n] of [[4999, 0], [1, 1], [15000, 2], [30000, 3], [59999, 3], [1, 4], [60000, 5]]) {
      mock.timers.tick(ms);
      assert.equal(lidas, n, `${ms} ms`);
    }
    avisa(false);
    avisa(true);
    mock.timers.tick(5000);
    assert.equal(lidas, 6, "caiu outra vez: a conta recomeça");
    avisa(false);
    mock.timers.tick(600000);
    assert.equal(lidas, 6, "respondeu: nada mais a perguntar");
  });
  it("a leitura que uma ferramenta pede espera a resposta até 8 segundos, e uma que falha não barra nada", async () => {
    const { leAgora } = await lib("de-novo.js");
    mock.timers.enable({ apis: ["setTimeout"] });
    let leu = 0;
    await leAgora({ refresh: async () => leu++ });
    await leAgora({ refresh: () => Promise.reject(new Error("fora")) });
    assert.equal(leu, 1);
    let passou = false;
    const espera = leAgora({ refresh: () => new Promise(() => {}) }).then(() => (passou = true));
    mock.timers.tick(7999);
    await Promise.resolve();
    assert.equal(passou, false);
    mock.timers.tick(1);
    await espera;
    assert.equal(passou, true);
  });
});
