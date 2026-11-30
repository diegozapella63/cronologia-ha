// 1.144.0 (o dono: "pontos para quem fizer com cor diferente, não precisa, deixa na cor padrão o fundo"): o campo dos pontos
// usa a classe pts-row; com a pts, pegava o fundo dourado e a letra da etiqueta dos pontos (o .pts do cal-styles.js).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = (f) => fs.readFileSync(new URL(`../frontend/src/${f}`, import.meta.url), "utf8");

describe("1.144.0: Pontos para quem fizer na cor padrão", () => {
  it("the field is pts-row, never pts", () => {
    const models = src("models.js");
    assert.equal((models.match(/class="chip-row c4 pts-row"/g) || []).length, 2);
    assert.doesNotMatch(models, /class="chip-row c4 pts"/);
    assert.match(src("styles.js"), /\.chip-row\.c4\.pts-row \{/);
    assert.doesNotMatch(src("styles.js"), /\.chip-row\.c4\.pts \{/);
  });
});
