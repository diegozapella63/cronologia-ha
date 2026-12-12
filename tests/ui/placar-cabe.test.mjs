// 1.183.3 (o dono, com o print do placar da Tela cheia: "o placar do cronologia modo tela cheia ali deve ser aquele próprio
// bonito e não esse simplificado"): o placar completo, embaixo do Depois, fica grande quando cabe na coluna e fica com o
// mesmo duelo mais baixo (data-apertado) quando não cabe.
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PainelMixin, placarCabe } from "../../frontend/src/painel.js";

// um elemento de mentira: a altura, os atributos e a coluna em volta
function el(alto, estilo = {}) {
  const at = new Set();
  return {
    offsetHeight: alto,
    estilo: { display: "block", minHeight: "0px", flexShrink: "0", marginBottom: "0px", ...estilo },
    hasAttribute: (n) => at.has(n),
    toggleAttribute: (n, v) => (v ? at.add(n) : at.delete(n)),
  };
}
function coluna(alto, filhos) {
  const col = { clientHeight: alto, children: filhos };
  for (const f of filhos) f.parentElement = col;
  return col;
}
const estilo = (c) => c.estilo;

describe("1.183.3: o placar completo da Tela cheia", () => {
  it("cabe grande: as listas que encolhem contam com a altura mínima, as margens de baixo contam", () => {
    const agora = el(300, { flexShrink: "1", minHeight: "120px", marginBottom: "16px" });
    const seguir = el(240, { marginBottom: "16px" });
    const depois = el(200, { flexShrink: "1", minHeight: "64px" });
    const sumido = el(500, { display: "none" });
    const pl = el(322);
    coluna(120 + 16 + 240 + 16 + 64 + 322, [agora, seguir, depois, sumido, pl]);
    assert.deepEqual(placarCabe(pl, 0, estilo), { cabe: true, grande: 322 });
  });

  it("não cabe: um pixel a menos e o placar fica mais baixo; mais baixo, a altura do grande é a guardada", () => {
    const seguir = el(240);
    const pl = el(322);
    const col = coluna(240 + 321, [seguir, pl]);
    assert.deepEqual(placarCabe(pl, 0, estilo), { cabe: false, grande: 322 });
    pl.toggleAttribute("data-apertado", true);
    pl.offsetHeight = 204;
    assert.deepEqual(placarCabe(pl, 322, estilo), { cabe: false, grande: 322 }, "com a do grande, não a de agora");
    col.clientHeight = 240 + 322;
    assert.deepEqual(placarCabe(pl, 322, estilo), { cabe: true, grande: 322 }, "a coluna cresceu: volta o grande");
    assert.equal(placarCabe(pl, 0, estilo).grande, 204, "sem a guardada, a de agora");
  });

  it("_placarCabe põe e tira o data-apertado no placar da coluna da esquerda", () => {
    const App = PainelMixin(class {});
    const app = new App();
    app.renderRoot = { querySelector: () => null };
    app._placarCabe(); // sem o placar, nada
    const seguir = el(500);
    const pl = el(322);
    const col = coluna(700, [seguir, pl]);
    app.renderRoot = { querySelector: (s) => (s.includes("#placar-agora:not(.compacto)") ? pl : null) };
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = estilo;
    try {
      app._placarCabe();
      assert.equal(pl.hasAttribute("data-apertado"), true, "500 + 322 passa de 700");
      assert.equal(app._placarGrande, 322);
      pl.offsetHeight = 204;
      app._placarCabe();
      assert.equal(pl.hasAttribute("data-apertado"), true, "continua: o grande não cabe");
      col.clientHeight = 900;
      app._placarCabe();
      assert.equal(pl.hasAttribute("data-apertado"), false, "com lugar, o grande de novo");
    } finally {
      globalThis.getComputedStyle = antes;
    }
  });

  it("o duelo mais baixo: o avatar ao lado do nome e dos pontos, a barra e a linha de baixo ficam", () => {
    const p = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8").replace(/\s+/g, " ");
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-side \{ display: grid; grid-template-columns: auto minmax\(0, 1fr\);/);
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-side > \.avatar \{ grid-column: 1; grid-row: 1 \/ span 3; width: 44px; height: 44px;/);
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-pts \{ grid-row: 2; font-size: 36px; \}/);
    const a = readFileSync(new URL("../../frontend/src/cronologia-app.js", import.meta.url), "utf8");
    assert.match(a, /this\._setas\(\);\s*this\._placarCabe\(\);/, "medido depois de desenhar e na largura nova");
  });
});
