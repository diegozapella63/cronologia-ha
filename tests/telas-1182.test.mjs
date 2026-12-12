// CronologIA 1.182.0: o CSS dos pedidos do dono com os prints (a casa do dono nunca entra aqui).
// - "tirar essa linha perdida ali no avisos do gerencia no cronologia": a linha em pé dos Avisos é um traço reto (::after).
// - "aqui deve ter linhas na vertical e horizontal": nas Tarefas, a linha deitada entre as linhas.
// - "a linha nao chga até o final no pessoas e férias": a grade das Pessoas sem o vão entre as linhas.
// - "em telas maiores no ponmtuar hoje e futuras, colocar 2 colunas"; "aqui também deixar nessa aba tudo com 2 colunas":
//   o Para pontuar hoje, as Rotinas futuras (cada dia) e as seções de Mais › Rotinas em duas colunas no computador.
// - "como aumentamos a alrgura, esses 3 botões cabem numa linha só": o span inline de uma escolha não quebra a .sc-linha.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
/** O bloco que começa no último `@media (min-width: 1000px)` antes do seletor. */
const dentroDoComputador = (css, sel) => {
  const i = css.indexOf(sel);
  assert.ok(i > 0, `${sel} está no CSS`);
  const m = css.lastIndexOf("@media (min-width: 1000px)", i);
  assert.ok(m > 0 && css.lastIndexOf("@media", i) === m, `${sel} só no computador`);
};

describe("1.182.0: as linhas e as duas colunas", () => {
  it("os Avisos do GerencIA: um traço reto do lado de fora do aviso da esquerda, também na margem", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade \.panel\.gavisos > \.bill \{\s*position: relative;/);
    assert.match(css, /\.now-grade \.panel\.gavisos > \.bill:nth-child\(odd of \.bill\) \{\s*margin-right: 0;\s*padding-right: 20px;/);
    assert.match(css, /\.now-grade \.panel\.gavisos > \.bill:nth-child\(odd of \.bill\)::after \{\s*content: "";\s*position: absolute;\s*top: -2px;\s*bottom: -2px;\s*right: 0;\s*width: 1px;\s*background: var\(--rv-line\);/);
    assert.doesNotMatch(css, /\.gavisos > \.bill:nth-child\(odd of \.bill\) \{\s*box-shadow/);
    dentroDoComputador(css, ".now-grade .panel.gavisos > .bill:nth-child(odd of .bill)::after");
  });

  it("as Tarefas: a linha deitada entre as linhas, menos nas duas primeiras de cada parte", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade \.panel\.todos > \.chore \{\s*border-top: 1px solid var\(--rv-line\);/);
    assert.match(css, /\.now-grade \.panel\.todos > \.chore:not\(\.sem\):nth-child\(-n \+ 2 of \.chore:not\(\.sem\)\),\s*\.now-grade \.panel\.todos > \.chore\.sem:nth-child\(-n \+ 2 of \.chore\.sem\) \{\s*border-top: 0;/);
    dentroDoComputador(css, ".now-grade .panel.todos > .chore {");
  });

  it("as Pessoas e pets: a grade sem o vão entre as linhas (a linha em pé vai de cima até o fim)", () => {
    const css = ler("frontend/src/cal-styles.js");
    assert.match(css, /#pessoas > \.people-field \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s*column-gap: 0;[\s\S]*?row-gap: 0;/);
  });

  it("o Para pontuar hoje, as Rotinas futuras e as seções de Mais › Rotinas em duas colunas, só no computador", () => {
    const css = ler("frontend/src/cal-styles.js");
    assert.match(css, /\.panel\.chores\.score-today,\s*\.panel\.chores\.score-future \.future-lista,\s*\.panel\.cat-sec \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    assert.match(css, /\.panel\.chores\.score-today > :not\(\.chore\),\s*\.panel\.cat-sec > :not\(\.cat-linha\) \{\s*grid-column: 1 \/ -1;/);
    assert.match(css, /\.panel\.chores\.score-future \.future-lista > \.chore:nth-child\(odd of \.chore\),\s*\.panel\.cat-sec > \.cat-linha:nth-child\(odd of \.cat-linha\) \{\s*box-shadow: inset -1px 0 0 var\(--rv-line\);/);
    dentroDoComputador(css, ".panel.chores.score-today,");
    // cada dia das Rotinas futuras é uma lista (o dia em cima, na largura toda)
    assert.match(ler("frontend/src/rewards.js"), /<p class="future-dia">[\s\S]*?<div class="future-lista">/);
  });

  it("uma escolha com o span inline cabe na linha só (o .sc-linha do semcorte.js)", () => {
    assert.match(ler("frontend/src/styles.js"), /\.seg\.seg-grid\.sc-linha > button \{\s*grid-column: auto !important;/);
  });
});
