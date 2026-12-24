// 1.180.0, os pedidos do dono na tela: os dias da semana do Repetir na largura toda ("deixar os dias ali d s t ocuparem
// a largura inteira da tela").
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (f) => readFileSync(new URL(`../frontend/src/${f}`, import.meta.url), "utf8").replace(/\s+/g, " ");

describe("1.180.0: a tela", () => {
  it("os 7 dias do Repetir na largura do campo, do mesmo tamanho, com 50 px", () => {
    const c = ler("cal-styles.js");
    assert.match(c, /\.wdp-row \{ display: grid; grid-template-columns: repeat\(7, minmax\(0, 1fr\)\); gap: 6px; margin-top: 10px; \}/);
    assert.match(c, /\.wdp \{ width: 100%; min-width: 0; height: 50px; border-radius: 12px;/);
    assert.doesNotMatch(c, /\.wdp \{ width: 40px/, "o círculo de 40 px saiu");
  });
  // o dono: "em telas grandes a aba de pontos e deméritos pode deixar em 2 colunas, no padrão que fizemos do resolvia"
  it("Pontuação no computador: as linhas em duas colunas, com a linha fina em pé no meio", () => {
    const c = ler("cal-styles.js");
    const bloco = c.slice(c.indexOf("1.180.0 (o dono: \"em telas grandes a aba de pontos"));
    assert.match(bloco, /@media \(min-width: 1000px\) \{ \.panel\.demerits-set, \.panel\.valem-pontos \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); align-content: start; \}/);
    assert.match(bloco, /\.panel\.demerits-set > :not\(\.dm-edit\), \.panel\.valem-pontos > :not\(\.vp-row\) \{ grid-column: 1 \/ -1; \}/, "o título na largura toda");
    assert.match(bloco, /\.dm-edit:nth-child\(odd of \.dm-edit\), \.panel\.valem-pontos > \.vp-row:nth-child\(odd of \.vp-row\) \{ box-shadow: inset -1px 0 0 var\(--rv-line\); \}/, "a linha no da esquerda");
    assert.match(bloco, /:nth-child\(1 of \.vp-row\):nth-last-child\(1 of \.vp-row\) \{ box-shadow: none; \}/, "um sozinho na lista, sem a linha");
  });
  // o dono, com o print das Pessoas e pets: "separar em 2 colunas em telas grandes"
  it("Pessoas e pets no computador: as pessoas em duas colunas, o aviso e o botão na largura toda", () => {
    const c = ler("cal-styles.js");
    const bloco = c.slice(c.indexOf("1.180.0 (o dono, com o print das Pessoas e pets"));
    assert.match(bloco, /#pessoas > \.people-field \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); column-gap: 0;/);
    assert.match(bloco, /#pessoas > \.people-field > :not\(\.person-row\) \{ grid-column: 1 \/ -1; \}/);
    assert.match(bloco, /\.person-row:nth-child\(odd of \.person-row\) \{ padding-right: 14px; box-shadow: inset -1px 0 0 var\(--rv-line\); \}/);
    assert.ok(c.lastIndexOf("@media (min-width: 1000px)", c.indexOf("#pessoas > .people-field {")) > c.lastIndexOf("}", c.indexOf("@media (min-width: 1000px)", c.indexOf("1.180.0 (o dono: \"em telas grandes a aba de pontos")) - 1), "dentro do computador");
  });
  // o dono: "adicionar lápis no canto direito um botão para abrir a edição das rotinas, remédios, etc..."
  it("Mais › Rotinas: o lápis ao lado da linha, a linha fina na .cat-linha", () => {
    const c = ler("cal-styles.js");
    assert.match(c, /\.cat-linha \{ display: flex; align-items: center; gap: 6px; border-top: 1px solid var\(--rv-line\); \}/);
    assert.match(c, /\.cat-linha > \.cat-row \{ flex: 1; min-width: 0; border-top: 0; \}/);
    assert.match(c, /\.cat-sec \.chores-head \+ \.cat-linha, \.panel > \.cat-linha:first-child \{ border-top: 0; \}/);
    assert.match(ler("models.js"), /const lapis = !sel && c\.uid && this\._canEdit\(c\.cal\)/);
  });
  // o dono: "criar opção para 'Hoje', 'Amanhã', para eu poder indicar quando vou pagar"
  it("a conta do GerencIA: o Pagar hoje e o Pagar amanhã, o marcado cheio na cor do app", () => {
    assert.match(ler("cal-styles.js"), /\.pagar-quando\.on \{ background: var\(--rv-accent\); border-color: var\(--rv-accent\); color: var\(--rv-on-accent\); \}/);
  });
  // o dono: "o tela cheia de dentro do cronologia parece que não fica na largura total do monitor"
  it("a Tela cheia na largura toda do monitor", () => {
    assert.match(ler("painel.js"), /:host\(\[full\]\) \.page\.painel \{ max-width: none; padding-top: 12px; \}/);
    assert.match(ler("styles.js"), /:host\(\[full\]\) \.page \{ max-width: none; \}/);
    assert.doesNotMatch(ler("painel.js"), /max-width: 1880px/);
  });
  // o dono: "o placar pode ficar na parte de baixo do 'depois'"; à vista também numa tela de 800 px de altura
  it("Tela cheia: o placar completo (1.183.3, com o duelo) embaixo do Depois, que cede o lugar com o Acontecendo agora", () => {
    // o dono: "deve ser aquele próprio bonito e não esse simplificado (do correria deve ficar como está)"
    assert.match(ler("cronologia-app.js"), /const placar = this\._renderPlacarNow\(\);/);
    assert.match(ler("painel.js"), /if \(q\.placar\) return this\._renderPlacarNow\(this\._pnNav\(k, q\), !!q\.compacto\);/, "o do CorrerIA continua o compacto");
    const p = ler("painel.js");
    assert.match(p, /\.painel \.pn-col > \.panel\.pn-quadro, \.painel \.pn-col\.pn-time > #placar-agora:not\(\.pn-split-h \+ \*\) \{ margin-top: auto; flex: none;/, 'o placar embaixo (1.183.1: só sem a divisória antes)');
    // 1.221.0 (CR-T01, coluna-tempo.js): quem cede é medido, em linhas inteiras (tests/ui/coluna-tempo.test.mjs), e o placar fica à vista
    assert.match(p, /\.painel \.pn-col\[data-medida\] > \.pn-now, [^{}]*\.painel \.pn-col\[data-medida\] > \.panel\.pn-later \{ flex: none; min-height: 0; max-height: var\(--pn-max, none\); overflow: hidden; \}/);
  });
  // o dono: "faltou uns icones nesses cards de resumo, de todos os apps"; e o anel em todo cartão «X de Y»
  it("o Resumo dos Gráficos e do Relatório: o ícone em cada cartão e o anel nos que contam", async () => {
    const { render } = await import("./_lit.mjs");
    const { kpiCartao } = await import("../frontend/src/graficos-relatorio.js");
    const ic = (n) => `[${n}]`;
    const com = render(kpiCartao(ic, "pill", "80%", "Remédios", ["4 de 5 tomados", "mais 3 hoje"], [4, 5])).html;
    assert.match(com, /class="g-kpi com-anel"><span class="g-kpi-ic">\[pill\]<\/span><b>80%<\/b><span class="g-kpi-t">Remédios<\/span>/);
    // 1.221.0 (CR-T19: a conta não cabia no anel): o anel só com o desenho, e a conta embaixo, em palavras
    assert.match(com, /<span class="g-kpi-anel"><span class="ring2 acc">[\s\S]*<\/svg>\s*<\/span><\/span><small>4 de 5 tomados<\/small><small>mais 3 hoje<\/small><\/div>/);
    const sem = render(kpiCartao(ic, "calendar-range", 12, "No período")).html;
    assert.doesNotMatch(sem, /com-anel|ring2|<small>/, "sem quantos de quantos, sem o anel");
    assert.doesNotMatch(render(kpiCartao(ic, "pill", "—", "Remédios", "Nenhum", [0, 0])).html, /ring2/, "sem nenhum, sem o anel");
    assert.doesNotMatch(render(kpiCartao(ic, "pill", "90%", "Remédios", "120 de 133 tomados", [120, 133])).html, /120\/133|class="longo"/, "nenhum número dentro do anel");
    assert.match(render(kpiCartao(ic, "pill", "100%", "Remédios", "", [5, 5])).html, /ring2 ok/);
    // 1.221.0: os mesmos quatro nos Gráficos, no Relatório e no PDF
    const { cartoesDoResumo } = await import("../cronologia/rootfs/app/lib/relatorio-textos.js");
    assert.deepEqual(cartoesDoResumo({ total: 0, mediaDia: 0 }).map((c) => c.nome), ["Tudo na agenda", "Compromissos", "Rotinas", "Remédios"]);
    assert.equal((ler("graficos-relatorio.js").match(/\$\{gResumo\(icon, st\)\}/g) || []).length, 2, "os Gráficos e o Relatório com os mesmos cartões");
  });
  // o dono: "em telas maiores essas telas de adicionar de todos os apps poderiam ter largura pelo menos o dobro maior, até
  // para ter mais espaço para os botões"; "em telas maiores, onde esses botões cabem em uma linha só"
  it("as janelas de adicionar e de editar com o dobro da largura no computador; as outras como estão", () => {
    const lista = ler("cronologia-app.js").match(/export const JANELAS_LARGAS = new Set\((\[[^\]]*\])\);/);
    const JANELAS_LARGAS = new Set(JSON.parse(lista[1]));
    for (const s of ["form", "todo", "pessoa", "demerit", "calendar", "prize", "extra"]) assert.ok(JANELAS_LARGAS.has(s), s);
    for (const s of ["event", "confirm", "scope", "who", "chat", "versions", "backups"]) assert.ok(!JANELAS_LARGAS.has(s), s);
    const app = ler("cronologia-app.js");
    assert.match(app, /<div class="sheet \$\{JANELAS_LARGAS\.has\(this\._sheet\) && !falar \? "larga" : ""\} \$\{falar \? "falar" : ""\}/);
    assert.match(app, /semCorte\.observar\(this\.renderRoot, \{ botoes: "\.seg > button, \.btn, \.pick, \.chip, \.model" \}\)/, "o Tipo também numa linha");
    const st = ler("styles.js");
    const desk = st.slice(st.indexOf("@media (min-width: 1000px)"));
    assert.match(desk, /\.sheet\.larga \{ max-width: min\(1280px, calc\(100vw - var\(--rv-side-w\) - 48px\)\); \}/);
    assert.match(st, /\.sheet \{ position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 640px;/, "no celular, como antes");
  });
  // o dono: "a tela do falar pode ficar bem menor, para todos os apps"
  it("o Falar (e o Transcrevendo… depois dele) numa janela pequena, até 440 px, sem o .larga; nos outros passos, a de sempre", () => {
    const app = readFileSync(new URL("../frontend/src/cronologia-app.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
    const i = app.indexOf("  _passoFalar() {\n");
    const passoFalar = new Function(app.slice(app.indexOf("{", i) + 1, app.indexOf("\n  }\n", i)));
    const de = (sheet, form) => passoFalar.call({ _sheet: sheet, _form: form });
    assert.equal(de("import", { step: "voice" }), true);
    assert.equal(de("import", { step: "loading", prevStep: "voice" }), true, "transcrevendo: ainda pequena");
    for (const f of [{ step: "pick" }, { step: "text" }, { step: "review" }, { step: "loading", prevStep: "text" }, undefined]) assert.equal(de("import", f), false, JSON.stringify(f));
    assert.equal(de("chat", { step: "voice" }), false, "outra janela");
    assert.match(app, /const falar = this\._passoFalar\(\);\n    return html`/);
    assert.match(ler("styles.js"), /\.sheet\.falar \{ max-width: 440px; \}/);
  });
});
