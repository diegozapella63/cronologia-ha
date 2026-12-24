// 1.183.3 (o dono, com o print do placar da Tela cheia: "o placar do cronologia modo tela cheia ali deve ser aquele próprio
// bonito e não esse simplificado"): o placar completo, embaixo do Depois, fica grande quando cabe na coluna e fica com o
// mesmo duelo mais baixo (data-apertado) quando não cabe. 1.221.0: quem mede é o coluna-tempo.js (o resto da coluna está no
// coluna-tempo.test.mjs), e as duas alturas do placar vêm da tela, sem guardar a do grande.
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PainelMixin } from "../../frontend/src/painel.js";

// um elemento de mentira: a altura, os atributos e a coluna em volta
function el(alto, estilo = {}, { id = "", classe = "" } = {}) {
  const at = new Set();
  return {
    id,
    offsetHeight: alto,
    estilo: { display: "block", overflowY: "visible", minHeight: "0px", flexShrink: "0", marginBottom: "0px", ...estilo },
    classList: { contains: (c) => classe.split(" ").includes(c) },
    querySelector: () => null,
    hasAttribute: (n) => at.has(n),
    toggleAttribute: (n, v) => (v ? at.add(n) : at.delete(n)),
  };
}
/** O placar completo: 322 px grande, 204 px mais baixo. */
function placar() {
  const p = el(0, {}, { id: "placar-agora", classe: "panel board now-board" });
  for (const k of ["offsetHeight", "clientHeight", "scrollHeight"]) Object.defineProperty(p, k, { get: () => (p.hasAttribute("data-apertado") ? 204 : 322) });
  return p;
}
function coluna(alto, filhos) {
  return Object.assign(el(alto, { overflowY: "hidden" }, { classe: "pn-col pn-time" }), { clientHeight: alto, children: filhos });
}
const estilo = (c) => c.estilo;
/** O _placarCabe do app com esta coluna na tela: o placar ficou grande? */
function grande(col, pl) {
  const App = PainelMixin(class {});
  const app = new App();
  app.renderRoot = { querySelectorAll: (s) => (s === ".painel .pn-col" ? [col] : []) };
  const antes = globalThis.getComputedStyle;
  globalThis.getComputedStyle = estilo;
  try {
    app._placarCabe();
  } finally {
    globalThis.getComputedStyle = antes;
  }
  return !pl.hasAttribute("data-apertado");
}
const FOLGA = 2; // as alturas quebradas

describe("1.183.3: o placar completo da Tela cheia", () => {
  it("cabe grande: as listas que encolhem contam com a altura mínima, as margens de baixo contam", () => {
    const agora = el(300, { flexShrink: "1", minHeight: "120px", marginBottom: "16px" });
    const seguir = el(240, { marginBottom: "16px" });
    const depois = el(200, { flexShrink: "1", minHeight: "64px" });
    const sumido = el(500, { display: "none" });
    const pl = placar();
    assert.equal(grande(coluna(120 + 16 + 240 + 16 + 64 + 322 + FOLGA, [agora, seguir, depois, sumido, pl]), pl), true);
  });

  it("não cabe: um pixel a menos e o placar fica mais baixo; a coluna cresce, e o grande volta", () => {
    const seguir = el(240);
    const pl = placar();
    const col = coluna(240 + 322 + FOLGA - 1, [seguir, pl]);
    assert.equal(grande(col, pl), false);
    assert.equal(grande(col, pl), false, "medido de novo com ele baixo: vale a altura do grande, e ele não fica trocando");
    col.clientHeight = 240 + 322 + FOLGA;
    assert.equal(grande(col, pl), true, "a coluna cresceu: volta o grande");
  });

  it("_placarCabe põe e tira o data-apertado no placar da coluna da esquerda", () => {
    const App = PainelMixin(class {});
    const app = new App();
    app._placarCabe(); // antes do primeiro desenho, nada
    app.renderRoot = { querySelectorAll: () => [] };
    app._placarCabe(); // sem a Tela cheia, nada
    const seguir = el(500);
    const pl = placar();
    const col = coluna(700, [seguir, pl]);
    assert.equal(grande(col, pl), false, "500 + 322 passa de 700");
    assert.equal(grande(col, pl), false, "continua: o grande não cabe");
    col.clientHeight = 900;
    assert.equal(grande(col, pl), true, "com lugar, o grande de novo");
  });

  it("o duelo mais baixo: o avatar ao lado do nome e dos pontos, a barra e a linha de baixo ficam", () => {
    const p = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8").replace(/\s+/g, " ");
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-side \{ display: grid; grid-template-columns: auto minmax\(0, 1fr\);/);
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-side > \.avatar \{ grid-column: 1; grid-row: 1 \/ span 2; width: 44px; height: 44px;/);
    // 1.221.0: «5 tarefas · 1 demérito» na largura do lado, numa linha, dos dois lados do duelo
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-side > small, \.painel #placar-agora\[data-apertado\] \.duel-side\.right > small \{ grid-column: 1 \/ -1; grid-row: 3; font-size: 13px; \}/);
    assert.match(p, /\.painel #placar-agora\[data-apertado\] \.duel-pts \{ grid-row: 2; font-size: 36px; \}/);
    const a = readFileSync(new URL("../../frontend/src/cronologia-app.js", import.meta.url), "utf8");
    assert.match(a, /this\._setas\(\);\s*this\._placarCabe\(\);/, "medido depois de desenhar e na largura nova");
  });
});
