// frontend/src/busca.js (igual nos três apps em Lit): a busca rápida no alto das listas e das Configurações (o PADROES.md,
// «O alto das listas»): o campo com «Procurar» dentro, o X só com algo escrito, o Esc que limpa, a frase da busca vazia e
// os cartões das Configurações que não casam escondidos. Os cartões numa página de mentira (tests/_pagina.mjs).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, desenhar, botoesDe } from "./_pagina.mjs";

novaPagina(); // o Lit procura o document quando carrega
const { html } = await import("../frontend/vendor/lit-all.min.js");
const { BuscaMixin, dobra, buscaStyles, realcarBusca, REALCE_MS } = await import("../frontend/src/busca.js");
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

  it("o que vai ao lado fica na mesma linha; a busca sem resultado diz o que fazer, só procurando e quando pedido", () => {
    const p = new Painel();
    const lado = html`<button class="dobrar-tudo"></button>`;
    assert.match(marcas(p._buscaCampo("config", "Procurar nas configurações", true, lado)), /<div class="busca-linha"><div class="busca-rapida">.*<button class="dobrar-tudo"><\/button><\/div>/s);
    assert.doesNotMatch(marcas(p._buscaCampo("config", "x", true)), /busca-nada/, "sem nada escrito, sem o aviso");
    p._busca = { config: "tema", itens: "pão" };
    assert.match(marcas(p._buscaCampo("config", "x", true)), /class="busca-nada" role="status"[^>]*><p>Nada com esse nome\. Tente outra palavra\.<\/p>/);
    assert.doesNotMatch(marcas(p._buscaCampo("config", "x")), /busca-nada/, "sem o nada, sem o aviso");
  });

  it("o Limpar embaixo da frase: tira só a busca dela, ou o que a tela pedir", () => {
    const p = new Painel();
    p._busca = { config: "tema", itens: "pão" };
    botoesDe(p._buscaNada("config")).find((b) => /Limpar/.test(b.texto || b.text || "")).fn();
    assert.deepEqual(p._busca, { itens: "pão" });
    let limpou = 0;
    botoesDe(p._buscaNada("", "", () => limpou++)).find((b) => /Limpar/.test(b.texto || b.text || "")).fn();
    assert.equal(limpou, 1);
    assert.match(marcas(p._buscaNada("config", "config-nada")), /id="config-nada"[^>]* hidden/, "a das Configurações começa escondida: quem mostra é a tela");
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

  it("realcarBusca é o do teclas.js; sem ele, nada", () => {
    novaPagina();
    const antes = window.realcarBusca;
    try {
      delete window.realcarBusca;
      assert.equal(realcarBusca({}, "acao"), 0);
      const vistos = [];
      window.realcarBusca = (...a) => (vistos.push(a), 3);
      assert.equal(realcarBusca("raiz", "acao", "outro"), 3);
      assert.deepEqual(vistos, [["raiz", "acao", "outro"]]);
    } finally {
      if (antes === undefined) delete window.realcarBusca;
      else window.realcarBusca = antes;
    }
  });

  it("_realcarDepois: espera a tela parar de mudar; o termo do Buscar ou o da busca rápida; sem termo, tira uma vez", async () => {
    novaPagina();
    const antes = window.realcarBusca;
    const vistos = [];
    window.realcarBusca = (raiz, termo) => (vistos.push([raiz, termo]), 1);
    try {
      const p = new Painel();
      p.renderRoot = "raiz";
      p._realcarDepois("");
      assert.deepEqual(vistos, [], "sem termo e nada marcado: nada");
      p._busca = { itens: "  ", listas: "Leite" };
      p._realcarDepois();
      p._realcarDepois();
      assert.deepEqual(vistos, [], "espera");
      await new Promise((r) => setTimeout(r, REALCE_MS + 30));
      assert.deepEqual(vistos, [["raiz", "Leite"]], "uma vez, com a busca rápida que tem algo");
      p._realcarDepois("café");
      await new Promise((r) => setTimeout(r, REALCE_MS + 30));
      assert.deepEqual(vistos.at(-1), ["raiz", "café"], "o do Buscar vem primeiro");
      p._busca = {};
      p._realcarDepois("");
      assert.deepEqual(vistos.at(-1), [null, ""], "sem termo: tira a marca na hora");
      const n = vistos.length;
      p._realcarDepois("");
      assert.equal(vistos.length, n, "e só uma vez");
      p._realcarDepois("x");
      p._buscaSaiu();
      await new Promise((r) => setTimeout(r, REALCE_MS + 30));
      assert.deepEqual(vistos.at(-1), [null, ""], "trocar de tela cancela a que esperava");
    } finally {
      if (antes === undefined) delete window.realcarBusca;
      else window.realcarBusca = antes;
    }
  });
});
