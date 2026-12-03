// 1.158.0 (o dono: "deixar o cabeçalho dos outros apps igual do correria, onde ele se adequa ao tamanho da tela, do zoom"):
// no computador, o alto é uma grade como o do CorrerIA: o Olá e o título à esquerda, os botões à direita, que quebram a linha
// e, sem lugar para os nomes (a janela estreita, o zoom), ficam só com o ícone. A coluna dos botões guarda o lugar deles só
// com o ícone, e um título comprido quebra em vez de ficar embaixo deles. No Calendário, o Olá e os botões na mesma linha.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/styles.js", import.meta.url), "utf8").replace(/\s+/g, " ");

describe("o alto que se ajusta à largura e ao zoom", () => {
  it("a grade: o título do tamanho dele e os botões com o mínimo só com o ícone", () => {
    assert.match(css, /\.brand-head \{ display: grid; [^}]*grid-template-columns: minmax\(0, max-content\) minmax\(224px, 1fr\);/);
    assert.match(css, /\.brand-head > \.head-row \{ display: contents; \}/);
  });
  it("os botões à direita, quebrando a linha, com a largura deles medida", () => {
    assert.match(css, /\.brand-head > \.head-row > \.top-acts \{ grid-column: 2; grid-row: 1 \/ span 4;[^}]*flex-wrap: wrap; justify-content: flex-end;[^}]*min-width: 0; container-type: inline-size; \}/);
    assert.match(css, /\.cal-page > \.head-row > \.top-acts \{ flex: 1 1 0; flex-wrap: wrap; justify-content: flex-end; min-width: 0; container-type: inline-size; \}/, "no Calendário também");
  });
  it("sem lugar, o Conversar e o Falar só com o ícone (antes, com a Tela cheia junto)", () => {
    assert.match(css, /@container \(max-width: 470px\) \{ \.head-row > \.top-acts:has\(\.full-top\) \.mic-top \.top-lbl \{ display: none; \}/);
    assert.match(css, /@container \(max-width: 360px\) \{ \.head-row > \.top-acts \.mic-top \.top-lbl \{ display: none; \} \.head-row > \.top-acts \.mic-top \{ width: 44px; padding: 0;/);
  });
});
