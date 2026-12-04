// 1.160.2 (o dono, com o print do alto: "os botoes tem tamanhos diferentes (altura diferente)"): no computador, os
// botões do alto (o Conversar, o Falar, a Tela cheia) com os 50 px do Adicionar, também redondos, sem o nome.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/styles.js", import.meta.url), "utf8").replace(/\s+/g, " ");

describe("os botões do alto com a mesma altura", () => {
  it("no computador, 50 px, como o Adicionar", () => {
    const regra = "@media (min-width: 1000px) { .top-acts .mic-top { height: 50px; min-width: 50px; font-size: 14px; font-weight: 600; line-height: 1; } }";
    const i = css.lastIndexOf(regra);
    assert.ok(i > 0, "a regra dos 50 px");
    // nada depois dela volta aos 44 px
    assert.doesNotMatch(css.slice(i + regra.length), /\.mic-top[^{]*\{[^}]*height: 4\d/);
  });
  it("o Adicionar pequeno do alto continua com o texto branco no laranja", () => {
    const i = css.lastIndexOf(".btn.nova.sm { color: #fff; }");
    assert.ok(i > css.lastIndexOf(".btn.sm {"), "depois do .btn.sm");
  });
});
