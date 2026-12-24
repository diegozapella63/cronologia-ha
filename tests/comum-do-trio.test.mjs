// O que é igual nos três apps em Lit (ResolvIA, CronologIA e MemorIA). O mesmo arquivo nos três (tools/iguais.py).
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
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

describe("perguntar de novo a outro app que não respondeu", () => {
  afterEach(() => mock.timers.reset());
  it("em 5, 15 e 30 segundos, e para; uma resposta zera a conta", async () => {
    const { deNovo } = await lib("de-novo.js");
    mock.timers.enable({ apis: ["setTimeout"] });
    let lidas = 0;
    const avisa = deNovo(() => {
      lidas++;
      avisa(true);
    });
    avisa(true);
    avisa(true); // uma tela que abre no meio: não gasta outra vez
    for (const [ms, n] of [[4999, 0], [1, 1], [15000, 2], [30000, 3], [600000, 3]]) {
      mock.timers.tick(ms);
      assert.equal(lidas, n, `${ms} ms`);
    }
    avisa(false);
    avisa(true);
    mock.timers.tick(5000);
    assert.equal(lidas, 4, "caiu outra vez: a conta recomeça");
    avisa(false);
    mock.timers.tick(600000);
    assert.equal(lidas, 4, "respondeu: nada mais a perguntar");
  });
});
