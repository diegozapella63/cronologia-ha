// CronologIA 1.187.1 (o dono, com o print do Quem fez? de uma rotina: "O todos deixa ocupar a largura inteira"): o Todos, o
// último da grade das pessoas, sozinho na linha (com duas pessoas), na largura toda; no Quem fez dos Pontos avulsos também,
// menos numa linha só do computador (o .sc-linha). E, no mesmo print, o Fechar tudo da ficha do evento no cabeçalho dela (o
// .ev-head), antes do X, e não numa linha acima da alça.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const ler = (f) => readFileSync(new URL(`../frontend/src/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

describe("1.187.1: o Todos na largura toda; o Fechar tudo da ficha no cabeçalho", () => {
  it("o Todos sozinho na última linha ocupa as colunas todas", () => {
    const css = ler("cal-styles.js");
    assert.match(css, /\.who-grid > \.who-btn\.todos:last-child:nth-child\(odd\),\n\s+\.chip-row:not\(\.sc-linha\) > \.pick\.person\.todos:last-child:nth-child\(odd\) \{\n\s+grid-column: 1 \/ -1;\n\s+\}/);
    assert.match(css, /\.who-grid \{\n\s+display: grid;/, "a grade das pessoas");
  });

  it("a ficha do evento: o cabeçalho .ev-head também recebe o botão, antes do X", () => {
    assert.match(ler("cronologia-app.js"), /cabeca: "\.sheet-head, \.ev-head"/);
    assert.match(ler("styles.js"), /\.sheet-head > \.dobrar-tudo\.dt-cab,\n\s+\.ev-head > \.dobrar-tudo\.dt-cab \{\n\s+flex: none;\n\s+margin-left: auto;/);
  });
});
