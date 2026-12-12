// CronologIA 1.183.0: a linha fina no título de cada dia (a casa do dono nunca entra aqui).
// - "colocar uma linha divisora tipo meu exemplo aqui" (as Rotinas futuras): do nome do dia até quantas.
// - "linha divisora vale aqui também" (o Extrato desta semana) e "também vale aqui" (o Extrato de um período): do nome do
//   dia e de quantas até a seta.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/cal-styles.js", import.meta.url), "utf8");
const regra = (sel) => {
  const i = css.indexOf(`${sel} {`);
  assert.ok(i >= 0, `${sel} está no CSS`);
  return css.slice(i, css.indexOf("}", i));
};

describe("1.183.0: a linha fina no título de cada dia", () => {
  it("o ::after das Rotinas futuras e dos Extratos é a linha que estica no meio", () => {
    assert.match(css, /\.extrato \.ext-day::after,\s*\.future-dia::after \{\s*content: "";\s*flex: 1 1 24px;\s*min-width: 16px;\s*height: 1px;\s*background: var\(--rv-line\);\s*order: 1;/);
  });

  it("nas Rotinas futuras, quantas vem depois da linha, sem a margem que empurrava", () => {
    const r = regra(".future-dia small");
    assert.match(r, /order: 2;/);
    assert.doesNotMatch(r, /margin-left: auto/);
  });

  it("nos Extratos, a seta vem depois da linha, sem a margem que empurrava", () => {
    const r = regra(".extrato .ext-day .ext-seta");
    assert.match(r, /order: 2;/);
    assert.doesNotMatch(r, /margin-left: auto/);
  });

  it("o título do dia continua em flex, com o ícone, o nome e quantas antes da linha", () => {
    for (const sel of [".future-dia", ".extrato .ext-day"]) {
      const r = regra(sel);
      assert.match(r, /display: flex;/);
      assert.match(r, /align-items: center;/);
    }
    assert.doesNotMatch(regra(".extrato .ext-day .ext-n"), /order/);
  });
});
