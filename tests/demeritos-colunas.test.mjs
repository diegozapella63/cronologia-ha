// CronologIA 1.189.0 (o dono, com o print dos Deméritos do Placar: "em telas grandes deixar em 2 colunas"): no computador,
// os deméritos do Placar numa grade de duas colunas, com a linha fina em pé entre elas e a primeira linha das duas sem a
// linha deitada em cima. A casa do dono nunca entra aqui.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/cal-styles.js", import.meta.url), "utf8");
const regra = (sel) => {
  const i = css.indexOf(`${sel} {`);
  assert.ok(i > 0, `${sel} está no CSS`);
  const m = css.lastIndexOf("@media (min-width: 1000px)", i);
  assert.ok(m > 0 && css.lastIndexOf("@media", i) === m, `${sel} só no computador`);
  return css.slice(i, css.indexOf("}", i));
};

describe("1.189.0: os Deméritos em duas colunas", () => {
  it("a grade de duas colunas, sem vão entre elas", () => {
    const r = regra(".panel.chores.demerits");
    assert.match(r, /display: grid;/);
    assert.match(r, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    assert.match(r, /column-gap: 0;/);
  });
  it("o título e a frase de cima na largura toda", () => {
    assert.match(regra(".panel.chores.demerits > :not(.demerit)"), /grid-column: 1 \/ -1;/);
  });
  it("a linha em pé no da esquerda, e não num demérito sozinho", () => {
    assert.match(regra(".panel.chores.demerits > .demerit:nth-child(odd of .demerit)"), /box-shadow: inset -1px 0 0 var\(--rv-line\);/);
    assert.match(regra(".panel.chores.demerits > .demerit:nth-child(1 of .demerit):nth-last-child(1 of .demerit)"), /box-shadow: none;/);
  });
  it("a primeira linha das duas colunas sem a linha deitada em cima", () => {
    assert.match(regra(".panel.chores.demerits > .demerit:nth-child(2 of .demerit)"), /border-top: 0;/);
    assert.match(css, /\.dm-lead \+ \.demerit \{\s*border-top: 0;/);
  });
});
