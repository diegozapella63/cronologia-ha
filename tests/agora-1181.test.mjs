// 1.181.0 (o dono, com o print dos Avisos do GerencIA: "os avisos devem ficar em 2 colunas também"; com o das Tarefas:
// "no cronologia as tarefas tbm"): no computador, os dois cartões como a Rotina da casa, na largura toda e em duas colunas
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("1.181.0: os Avisos do GerencIA e as Tarefas em duas colunas", () => {
  it("na largura toda da grade do Agora, as linhas em duas colunas e a linha fina em pé entre elas", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade > \.panel\.gavisos,\s*\.now-grade > \.panel\.todos \{\s*grid-column: 1 \/ -1;/);
    // 1.182.0: a linha em pé dos avisos é um traço reto (o ::after), não o box-shadow do aviso de cantos redondos
    assert.match(css, /\.now-grade \.panel\.gavisos > \.bill:nth-child\(odd of \.bill\)::after \{[^}]*background: var\(--rv-line\);/);
    assert.match(css, /\.now-grade \.panel\.todos > \.chore:not\(\.sem\):nth-child\(odd of \.chore:not\(\.sem\)\),\s*\.now-grade \.panel\.todos > \.chore\.sem:nth-child\(odd of \.chore\.sem\) \{\s*box-shadow: inset -1px 0 0 var\(--rv-line\);/);
    assert.doesNotMatch(css, /\.now-grade\.solo \.panel\.gavisos/, "a regra de um cartão só saiu: vale sempre");
    // só no computador: as regras ficam dentro do bloco de 1000 px
    const bloco = css.lastIndexOf("@media (min-width: 1000px)", css.indexOf(".now-grade > .panel.gavisos"));
    assert.ok(bloco > 0);
  });
  it("as tarefas sem prazo com a classe sem (começam de novo na esquerda depois do título delas)", () => {
    assert.match(ler("frontend/src/tasks.js"), /<div class="chore todo \$\{t\.done \? "done" : ""\} \$\{t\.overdue \? "late" : ""\} \$\{t\.undated \? "sem" : ""\}" data-resultado>/);
  });
});
