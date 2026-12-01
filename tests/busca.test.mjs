// frontend/src/busca.js (igual nos três apps em Lit): a busca rápida no alto das listas e das Configurações (o PADROES.md,
// «O alto das listas»): o campo com «Procurar» dentro, o X só com algo escrito, o Esc que limpa, o «Nada encontrado» e
// os cartões das Configurações que não casam escondidos.
import "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fire, click, controls, hostOf } from "./_lit.mjs";
import { html } from "../frontend/vendor/lit-all.min.js";
import { BuscaMixin, dobra, buscaStyles } from "../frontend/src/busca.js";

const Painel = hostOf(BuscaMixin);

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
    let h = render(p._buscaCampo("itens", "Procurar item")).html;
    assert.match(h, /placeholder="Procurar" aria-label="Procurar item"/);
    assert.match(h, /id="busca-itens" type="search"/);
    assert.doesNotMatch(h, /busca-x/, "vazio: sem o X");
    assert.doesNotMatch(h, /busca-linha/, "sem o que vai ao lado, só o campo");
    fire(p._buscaCampo("itens", "Procurar item"), "Procurar item", "input", { target: { value: "pão" } });
    assert.deepEqual(p._busca, { itens: "pão" });
    h = render(p._buscaCampo("itens", "Procurar item")).html;
    assert.match(h, /value="pão"/);
    assert.ok(controls(p._buscaCampo("itens", "Procurar item")).some((c) => c.aria === "Limpar a busca"), "com texto, o X");
    click(p._buscaCampo("itens", "Procurar item"), "Limpar a busca");
    assert.deepEqual(p._busca, {}, "o X limpa");
  });

  it("o Esc com algo escrito limpa e não fecha a janela; vazio, o Esc segue para a janela", () => {
    const p = new Painel();
    p._busca = { listas: "casa", itens: "x" };
    let parou = 0;
    fire(p._buscaCampo("listas", "Procurar lista"), "Procurar lista", "keydown", { key: "Escape", stopPropagation: () => parou++ });
    assert.deepEqual([p._busca, parou], [{ itens: "x" }, 1], "só a busca dela sai");
    fire(p._buscaCampo("listas", "Procurar lista"), "Procurar lista", "keydown", { key: "Escape", stopPropagation: () => parou++ });
    fire(p._buscaCampo("itens", "Procurar item"), "Procurar item", "keydown", { key: "Enter", stopPropagation: () => parou++ });
    assert.deepEqual([p._busca, parou], [{ itens: "x" }, 1]);
  });

  it("o que vai ao lado fica na mesma linha; o «Nada encontrado» só procurando e quando pedido", () => {
    const p = new Painel();
    const lado = html`<button class="dobrar-tudo"></button>`;
    assert.match(render(p._buscaCampo("config", "Procurar nas configurações", true, "Nada aqui.", lado)).html, /<div class="busca-linha"><div class="busca-rapida">.*<button class="dobrar-tudo"><\/button><\/div>/s);
    assert.doesNotMatch(render(p._buscaCampo("config", "x", true, "Nada aqui.")).html, /busca-nada/, "sem nada escrito, sem o aviso");
    p._busca = { config: "tema" };
    assert.match(render(p._buscaCampo("config", "x", true, "Nada aqui.")).html, /<p class="busca-nada" role="status">Nada aqui\.<\/p>/);
    assert.match(render(p._buscaCampo("config", "x", true)).html, /Nada encontrado\./, "o texto de sempre");
    assert.doesNotMatch(render(p._buscaCampo("config", "x")).html, /busca-nada/, "sem o nada, sem o aviso");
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
  });
});

describe("busca: os cartões das Configurações", () => {
  const cartao = (texto, dentro = null) => {
    const attrs = {};
    return {
      textContent: texto,
      parentElement: { closest: () => dentro },
      attrs,
      setAttribute: (k, v) => (attrs[k] = v),
      removeAttribute: (k) => delete attrs[k],
    };
  };
  const raiz = (cs) => ({ querySelectorAll: (q) => (q === ".panel" ? cs : []) });

  it("esconde os que não casam (só os de fora: um cartão dentro de outro vai com ele) e diz se algum ficou", () => {
    const p = new Painel();
    const tema = cartao("Tema · Sistema, Claro e Escuro"), dados = cartao("Dados · Criar backup"), dentro = cartao("Tema de dentro", {});
    p._busca = { config: "TEMA" };
    assert.equal(p._buscaCartoes(raiz([tema, dados, dentro]), "config"), true);
    assert.deepEqual([tema.attrs, dados.attrs, dentro.attrs], [{}, { "data-busca-fora": "" }, {}]);
    p._busca = { config: "nada disso" };
    assert.equal(p._buscaCartoes(raiz([tema, dados]), "config"), false, "nenhum ficou");
    assert.deepEqual([tema.attrs, dados.attrs], [{ "data-busca-fora": "" }, { "data-busca-fora": "" }]);
    p._busca = {};
    assert.equal(p._buscaCartoes(raiz([tema, dados]), "config"), true, "sem busca, todos voltam");
    assert.deepEqual([tema.attrs, dados.attrs], [{}, {}]);
    assert.equal(p._buscaCartoes(raiz([]), "config"), false, "sem cartões");
  });

  it("o estilo esconde o que não casa e tira o X do próprio campo (o app desenha o dele)", () => {
    assert.match(buscaStyles, /\[data-busca-fora\] \{ display: none !important; \}/);
    assert.match(buscaStyles, /::-webkit-search-cancel-button \{ display: none; \}/);
  });
});
