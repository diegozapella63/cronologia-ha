// frontend/src/busca.js (igual nos três apps em Lit): a busca rápida no alto das listas e das Configurações (o PADROES.md,
// «O alto das listas»): o campo com «Procurar» dentro, o X só com algo escrito, o Esc que limpa, o «Nada encontrado» e
// os cartões das Configurações que não casam escondidos. Os cartões numa página de mentira (tests/_pagina.mjs).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, desenhar, botoesDe } from "./_pagina.mjs";

novaPagina(); // o Lit procura o document quando carrega
const { html } = await import("../frontend/vendor/lit-all.min.js");
const { BuscaMixin, dobra, buscaStyles, realcarBusca } = await import("../frontend/src/busca.js");
const { ICONS } = await import("../frontend/src/icons.js");

const Painel = BuscaMixin(class {});
const campo = (p, k = "itens", ph = "Procurar item", ...resto) => p._buscaCampo(k, ph, ...resto);
const marcas = (view) => desenhar(view).html;
/** O handler de um evento do campo de busca. */
const doCampo = (view, evento) => botoesDe(view, evento).find((c) => c.tag === "input").fn;

describe("busca: o texto e o que casa", () => {
  it("dobra: sem acento, minúsculo e os espaços juntos; nada vira vazio", () => {
    assert.equal(dobra("  Ação   da  CASA "), "acao da casa");
    assert.equal(dobra(null), "");
    assert.equal(dobra(undefined), "");
    assert.equal(dobra(12), "12");
  });

  it("sem nada escrito, tudo casa; escrito, procura em todos os textos juntos", () => {
    const p = new Painel();
    assert.equal(p._buscando("itens"), false, "sem a busca");
    assert.equal(p._casa("itens", "qualquer"), true);
    p._busca = { itens: "   " };
    assert.equal(p._buscando("itens"), false, "só espaços não é busca");
    p._busca = { itens: "LÂMPADA  da sala" };
    assert.equal(p._buscando("itens"), true);
    assert.equal(p._casa("itens", "Trocar a lâmpada", "da Sala"), true, "nos textos juntos, sem acento nem maiúscula");
    assert.equal(p._casa("itens", "Trocar a lâmpada da cozinha"), false);
    assert.equal(p._buscando("listas"), false, "cada chave é uma busca");
  });
});

describe("busca: o campo", () => {
  it("«Procurar» dentro, o nome no aria-label; o X só com algo escrito; escrever guarda na chave", () => {
    const p = new Painel();
    let h = marcas(campo(p));
    assert.match(h, /placeholder="Procurar" aria-label="Procurar item"/);
    assert.match(h, /id="busca-itens" type="search"/);
    assert.doesNotMatch(h, /busca-x/, "vazio: sem o X");
    assert.doesNotMatch(h, /busca-linha/, "sem o que vai ao lado, só o campo");
    doCampo(campo(p), "input")({ target: { value: "pão" } });
    assert.deepEqual(p._busca, { itens: "pão" });
    h = marcas(campo(p));
    assert.match(h, /value="pão"/);
    const x = botoesDe(campo(p)).find((b) => b.aria === "Limpar a busca");
    assert.ok(x, "com texto, o X");
    x.fn();
    assert.deepEqual(p._busca, {}, "o X limpa");
    doCampo(campo(p, "listas", "Procurar lista"), "input")({ target: { value: "casa" } });
    doCampo(campo(p), "input")({ target: { value: "x" } });
    assert.deepEqual(p._busca, { listas: "casa", itens: "x" }, "cada lista com a sua busca");
  });

  it("o Esc com algo escrito limpa e não fecha a janela; vazio, o Esc segue para a janela", () => {
    const p = new Painel();
    p._busca = { listas: "casa", itens: "x" };
    let parou = 0;
    const tecla = (k, key) => doCampo(campo(p, k, "Procurar"), "keydown")({ key, stopPropagation: () => parou++ });
    tecla("listas", "Escape");
    assert.deepEqual([p._busca, parou], [{ itens: "x" }, 1], "só a busca dela sai");
    tecla("listas", "Escape");
    tecla("itens", "Enter");
    assert.deepEqual([p._busca, parou], [{ itens: "x" }, 1]);
  });

  it("o que vai ao lado fica na mesma linha; o «Nada encontrado» só procurando e quando pedido", () => {
    const p = new Painel();
    const lado = html`<button class="dobrar-tudo"></button>`;
    assert.match(marcas(p._buscaCampo("config", "Procurar nas configurações", true, "Nada aqui.", lado)), /<div class="busca-linha"><div class="busca-rapida">.*<button class="dobrar-tudo"><\/button><\/div>/s);
    assert.doesNotMatch(marcas(p._buscaCampo("config", "x", true, "Nada aqui.")), /busca-nada/, "sem nada escrito, sem o aviso");
    p._busca = { config: "tema" };
    assert.match(marcas(p._buscaCampo("config", "x", true, "Nada aqui.")), /<p class="busca-nada" role="status">Nada aqui\.<\/p>/);
    assert.match(marcas(p._buscaCampo("config", "x", true)), /Nada encontrado\./, "o texto de sempre");
    assert.doesNotMatch(marcas(p._buscaCampo("config", "x")), /busca-nada/, "sem o nada, sem o aviso");
  });

  it("ao sair da tela, a busca acaba; sem busca, nada muda", () => {
    const p = new Painel();
    p._buscaSaiu();
    assert.equal(p._busca, undefined);
    p._busca = {};
    const antes = p._busca;
    p._buscaSaiu();
    assert.equal(p._busca, antes, "vazia: fica a mesma");
    p._busca = { itens: "x" };
    p._buscaSaiu();
    assert.deepEqual(p._busca, {});
    p._busca = undefined;
    p._buscaLimpar("itens");
    assert.deepEqual(p._busca, {}, "limpar sem busca não quebra");
    p._busca = undefined;
    doCampo(campo(p), "input")({ target: { value: "a" } });
    assert.deepEqual(p._busca, { itens: "a" }, "a primeira letra, sem busca antes");
  });

  it("um ícone que falta não quebra o campo", () => {
    const p = new Painel();
    const guardados = { search: ICONS.search, star: ICONS.star };
    try {
      delete ICONS.search;
      delete ICONS.star;
      assert.match(marcas(campo(p)), /type="search"/);
    } finally {
      for (const [k, v] of Object.entries(guardados)) if (v !== undefined) ICONS[k] = v;
    }
  });
});

describe("busca: os cartões das Configurações", () => {
  it("esconde os que não casam (só os de fora: um cartão dentro de outro vai com ele) e diz se algum ficou", () => {
    const pg = novaPagina();
    const raiz = pg.html(`<div class="page">
      <section class="panel" id="tema"><h2>Tema</h2><p>Sistema, Claro e Escuro</p><div class="panel" id="dentro">Cor do dia</div></section>
      <section class="panel" id="dados"><h2>Dados</h2><p>Criar backup</p></section></div>`);
    const fora = (id) => raiz.querySelector(`#${id}`).hasAttribute("data-busca-fora");
    const p = new Painel();
    p._busca = { config: "TEMA" };
    assert.equal(p._buscaCartoes(raiz, "config"), true);
    assert.deepEqual([fora("tema"), fora("dados"), fora("dentro")], [false, true, false]);
    p._busca = { config: "cor do dia" };
    assert.equal(p._buscaCartoes(raiz, "config"), true, "o de dentro casa: o de fora fica");
    assert.deepEqual([fora("tema"), fora("dados")], [false, true]);
    p._busca = { config: "nada disso" };
    assert.equal(p._buscaCartoes(raiz, "config"), false, "nenhum ficou");
    assert.deepEqual([fora("tema"), fora("dados")], [true, true]);
    p._busca = {};
    assert.equal(p._buscaCartoes(raiz, "config"), true, "sem busca, todos voltam");
    assert.deepEqual([fora("tema"), fora("dados")], [false, false]);
    assert.equal(p._buscaCartoes(pg.html("<div></div>"), "config"), false, "sem cartões");
  });

  it("o estilo esconde o que não casa e tira o X do próprio campo (o app desenha o dele)", () => {
    assert.match(buscaStyles, /\[data-busca-fora\] \{ display: none !important; \}/);
    assert.match(buscaStyles, /::-webkit-search-cancel-button \{ display: none; \}/);
    assert.match(buscaStyles, /::highlight\(busca-rapida\)/);
  });

  it("realcarBusca usa CSS Custom Highlight API com acentos e degrada quando não suportada", () => {
    const pg = novaPagina();
    const raiz = pg.html(`<div><div class="busca-rapida"><input value="acao"></div><p id="p1">Ação na casa e outra ação</p><p id="p2">   </p><p data-busca-fora>Ação oculta</p></div>`);
    // sem suporte à API
    assert.equal(realcarBusca(raiz, "acao"), 0);

    const saved = { CSS: globalThis.CSS, Highlight: globalThis.Highlight, Range: globalThis.Range, NodeFilter: globalThis.NodeFilter };
    const map = new Map();
    const origWalker = document.createTreeWalker;
    try {
      globalThis.CSS = { highlights: map };
      globalThis.Highlight = class { constructor(...rs) { this.ranges = rs; } };
      globalThis.Range = class { setStart(n, s) { this.n = n; this.s = s; } setEnd(n, e) { this.e = e; } };
      globalThis.NodeFilter = { SHOW_TEXT: 4 };
      const nodes = [
        { nodeValue: "acao", parentElement: raiz.querySelector(".busca-rapida") },
        { nodeValue: "   ", parentElement: raiz.querySelector("#p2") },
        { nodeValue: "Ação oculta", parentElement: raiz.querySelector("[data-busca-fora]") },
        { nodeValue: "Ação na casa e outra ação", parentElement: raiz.querySelector("#p1") },
      ];
      document.createTreeWalker = () => {
        let i = 0;
        return { nextNode: () => nodes[i++] || null };
      };
      const p = new Painel();
      p._busca = { itens: "acao" };
      assert.equal(p._realcarBusca(raiz, "itens"), 2);
      assert.equal(map.get("busca-rapida").ranges.length, 2);
      assert.deepEqual([map.get("busca-rapida").ranges[0].s, map.get("busca-rapida").ranges[0].e], [0, 4]);
      assert.equal(realcarBusca(raiz, "inexistente"), 0);
      assert.equal(map.has("busca-rapida"), false);
      assert.equal(realcarBusca(raiz, ""), 0);
    } finally {
      document.createTreeWalker = origWalker;
      for (const [k, v] of Object.entries(saved)) {
        if (v === undefined) delete globalThis[k];
        else globalThis[k] = v;
      }
    }
  });
});
