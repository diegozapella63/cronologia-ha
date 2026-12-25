// 1.179.0, os espaçamentos (o PADROES.md, «Espaçamentos»): o dono, com o print do Extrato de um período: "espaçamento
// fora do padrão lá em cima no procurar e na linha"; com o do Resumo do Relatório: "espaçamento do card fora dos padrões";
// com o dos Gráficos: "espaçamentos nos gráficos do cronologia também fora dos padrões nos cards e campos".
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (f) => readFileSync(new URL(`../frontend/src/${f}`, import.meta.url), "utf8").replace(/\s+/g, " ");

describe("1.179.0: os vãos", () => {
  it("o Extrato de um período: 14 px até a linha, 18 px até o Procurar", () => {
    assert.match(ler("cal-styles.js"), /\.plog-result \{ display: flex; align-items: center; gap: 10px; padding: 4px 0 14px; margin-bottom: 18px; border-bottom: 1px solid var\(--rv-line\); \}/);
  });
  it("o Resumo (Relatório e Gráficos) com 18 px embaixo; o título do campo do Filtros a 7 px", () => {
    const g = ler("graficos-relatorio.js");
    assert.match(g, /\.g-panel \{ padding-bottom: 14px; \}/);
    assert.match(g, /\.g-panel > \.g-kpis:last-child \{ margin-bottom: 4px; \}/);
    assert.match(g, /\.g-filtros \.field \{ margin: 14px 0 0; gap: 7px; \}/);
    assert.match(g, /<div class="panel g-panel g-full" id="cr-resumo">/); // 1.230.0: na grade dos outros, na largura toda
  });
  // o dono, com o print do Filtros dos Gráficos: "deixar os filtros no mesmo padrão de cards dos filtros dos outros
  // lugares dos apps"
  it("o Filtros dos Gráficos é o cartão do alto das listas, com a linha que fecha", () => {
    const g = ler("graficos-relatorio.js");
    assert.match(g, /<div class="panel alto-lista g-filtros" id="cg-filtros">/);
    assert.match(g, /class="agrupar-l filtros-l" id="cg-filtros-l" tabindex="-1"/);
    assert.match(g, /<span class="agrupar-val">· \$\{valFiltros\}<\/span>/);
    assert.doesNotMatch(g, /_secHead\("sliders-horizontal", "Filtros"\)/);
  });
  it("o fechado fica no aparelho; na primeira vez, fechado só no celular", async () => {
    const { installDom } = await import("./_dom.mjs");
    installDom();
    const { grafFiltrosFechado, grafFiltrosFechar, GRAF_FILTROS_FECHADO } = await import("../frontend/src/graficos-relatorio.js");
    const m = new Map();
    const store = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
    const tela = globalThis.matchMedia;
    globalThis.matchMedia = () => ({ matches: true });
    assert.equal(grafFiltrosFechado(store), false, "no computador, aberto de início");
    globalThis.matchMedia = tela;
    assert.equal(grafFiltrosFechado(store), true, "no celular, fechado de início");
    let n = 0;
    grafFiltrosFechar(true, { requestUpdate: () => n++ }, store);
    assert.equal(m.get(GRAF_FILTROS_FECHADO), "true");
    assert.equal(grafFiltrosFechado(store), true);
    assert.equal(n, 1);
    grafFiltrosFechar(false, null, store);
    assert.equal(grafFiltrosFechado(store), false);
    m.set(GRAF_FILTROS_FECHADO, "{estragado");
    assert.equal(grafFiltrosFechado(store), true, "o guardado estragado: como na primeira vez");
    grafFiltrosFechar(true, null, { setItem: () => { throw new Error("cheio"); } });
    assert.equal(grafFiltrosFechado(null), true, "sem o aparelho: como na primeira vez");
  });
  // o dono, com os prints do Relatório do ResolvIA e do CorrerIA: "veja o relatório do correria os campos se expandem na
  // largura… faz igual do correria que ficou top"
  it("o Relatório: o Período no cartão do Filtros e o Baixar PDF embaixo dele", () => {
    const g = ler("graficos-relatorio.js");
    assert.match(g, /\.rep-tools \{ display: grid; grid-template-columns: minmax\(0, 1fr\); gap: 18px; margin: 0 0 18px; \}/);
    assert.match(g, /@media \(min-width: 1000px\) \{ \.rep-tools > \.btn \{ justify-self: end; width: 280px; \} \}/, "1.222.2: o Baixar PDF com 280 px, à direita");
    assert.doesNotMatch(g, /rep-sw|\.sw3|rep-pdf\.par/, "1.180.0: sem as chaves");
    assert.doesNotMatch(g, /minmax\(200px, 280px\)/, "sem o limite de 280 px");
  });
});
