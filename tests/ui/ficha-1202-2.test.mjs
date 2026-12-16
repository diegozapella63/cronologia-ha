// CronologIA 1.202.2, na janela do compromisso e do remédio, no celular:
// - "Repetir horrível no celular, quebrar em duas linhas": as cinco escolhas do Repetir em duas linhas (3 + 2), 50 px;
// - "A data e o por cabem na mesma linha ali": no remédio, o Por N dias e a data no lugar vazio ao lado do Até uma data.
// Na fonte (o CSS) e no que o _durField desenha; o resto, no cr_details e no cr_models.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (f) => readFileSync(new URL(`../../frontend/src/${f}`, import.meta.url), "utf8").replace(/\s+/g, " ");

describe("o Repetir no celular", () => {
  it("em duas linhas: 3 em cima e 2 embaixo, da altura das outras escolhas", () => {
    const css = ler("styles.js");
    assert.match(css, /@media \(max-width: 560px\) \{ \.seg\.rep-seg \{ display: grid; grid-template-columns: repeat\(6, minmax\(0, 1fr\)\); \} \.seg\.rep-seg > button \{ grid-column: span 2; min-height: 50px; font-size: 14px; \} \.seg\.rep-seg > button:nth-child\(n \+ 4\) \{ grid-column: span 3; \} \}/);
  });
});

describe("o Por quanto tempo do remédio", () => {
  it("as escolhas dizem quantas são (data-n), para o lugar ao lado do Até uma data", () => {
    const m = ler("models.js");
    assert.match(m, /<div class="chip-row dur-op" data-n=\$\{opts\.length\}>/);
  });
  it("no celular, o Por N dias e a data na segunda coluna; o calendário aberto na largura toda; no computador, como era", () => {
    const css = ler("cal-styles.js");
    const campo = '.sheet .field:has(> .chip-row.dur-op[data-n="3"])'.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(css, new RegExp(`@media \\(min-width: 360px\\) and \\(max-width: 999\\.98px\\) \\{ ${campo} \\{ display: grid; grid-template-columns: repeat\\(2, minmax\\(0, 1fr\\)\\); gap: 8px; \\}`));
    assert.match(css, /\.sheet \.field > \.chip-row\.dur-op\[data-n="3"\] \{ display: contents; \}/);
    assert.match(css, /\.sheet \.field > \.chip-row\.dur-op\[data-n="3"\] \+ :is\(\.time-row, \.dp-until\) \{ grid-column: 2; margin: 0; min-width: 0; \}/);
    assert.match(css, /\.sheet \.field > \.chip-row\.dur-op\[data-n="3"\] \+ \.dp-until:has\(> \.cal\) \{ grid-column: 1 \/ -1; \}/);
  });
});
