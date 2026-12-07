// CronologIA 1.174.0 (o dono, com o print do Caixa do GerencIA: "são abas, deveria estar no padrão de abas igual das configs.
// Vale para todos os apps"): o Mês, a Semana, o Dia e a Lista do Calendário são abas, com o mesmo desenho das Configurações
// (a barra cinza com a borda fina; a escolhida um tom acima, sem a cor do app), e não escolhas em botões.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../frontend/src/cronologia-app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../frontend/src/cal-styles.js", import.meta.url), "utf8");
const regra = (sel) => {
  const i = css.indexOf(sel + " {");
  assert.ok(i >= 0, sel);
  return css.slice(i, css.indexOf("}", i));
};

describe("1.174.0: as vistas do Calendário em abas", () => {
  it("a barra é um tablist com a classe das abas", () => {
    assert.match(app, /<div class="seg compact cal-modo" role="tablist" aria-label="Modo">/);
    assert.match(app, /role="tab" aria-selected=/);
  });
  it("o desenho das abas das Configurações", () => {
    const barra = regra(".cal-tools > .seg.compact.cal-modo");
    const config = regra(".tabs-wrap > .seg.compact.more-tabs");
    for (const p of ["border: 1px solid var(--rv-line)", "background: var(--rv-surface-2)", "border-radius: 14px", "min-height: 50px"]) {
      assert.ok(barra.includes(p), p);
      assert.ok(config.includes(p), p);
    }
    const bt = regra(".cal-tools > .seg.compact.cal-modo > button");
    assert.ok(bt.includes("border: 0") && bt.includes("background: none"), "a aba sem borda nem fundo");
    const on = regra(".cal-tools > .seg.compact.cal-modo > button.on");
    assert.ok(on.includes("background: var(--rv-surface)") && !on.includes("--rv-accent"), "a escolhida um tom acima, sem a cor do app");
  });
});
