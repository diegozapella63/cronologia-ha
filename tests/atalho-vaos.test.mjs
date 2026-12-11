// 1.178.0 (o dono, com o print do Caminho e do Copiar do Atalho no celular: "espaçamento lixo no cronologia"): embaixo
// do Copiar, o respiro de todo cartão (era 0, e o botão ficava colado na borda de baixo); no computador, o Copiar à
// direita, com 280 px (o PADROES.md, «Botões de ação»); no celular, na largura do cartão.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/cal-styles.js", import.meta.url), "utf8").replace(/\s+/g, " ");

describe("1.178.0: os vãos do Atalho no celular", () => {
  it("embaixo do Copiar, o respiro do cartão", () => {
    assert.match(css, /\.shortcut \.field \{ margin-bottom: 16px; \}/);
    assert.doesNotMatch(css, /\.shortcut \.field \{ margin-bottom: 0; \}/);
  });
  it("no computador, o Copiar à direita com 280 px", () => {
    assert.match(css, /@media \(min-width: 1000px\) \{ \.copy-row > \.btn \{ justify-self: end; width: 280px; \} \}/);
  });
});
