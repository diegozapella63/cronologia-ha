// 1.171.1 (o dono: "botão de pontos avulsos deixa lá no lado direito"): no computador, o Pontos avulsos do Para pontuar hoje
// fica à direita do cartão, com 280 px (o padrão dos botões dos cartões da família); no celular, na largura do cartão.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/cal-styles.js", import.meta.url), "utf8").replace(/\s+/g, " ");

describe("1.171.1: o Pontos avulsos à direita no computador", () => {
  it("à direita, com 280 px", () => {
    assert.match(css, /@media \(min-width: 1000px\) \{ \.score-actions \{ justify-content: flex-end; \} \.score-actions \.btn \{ flex: none; width: 280px; \} \}/);
  });
  it("no celular, na largura do cartão", () => {
    assert.match(css, /\.score-actions \.btn \{ flex: 1 1 calc\(50% - 4px\);/);
  });
});
