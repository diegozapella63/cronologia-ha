// CronologIA 1.220.0 (a revisão da primeira versão; o dono: "quando eu escrevo tipo balança e aperto para seta para baixo,
// deveria navegar entre os itens, o tab não pode navegar dentro deles e sim somente ir para a próxima"): as listas de cada
// busca, marcadas para o teclas.js: o cartão (data-resultados), a linha (data-resultado) e, onde o primeiro botão da linha
// não é o que abre o item, esse botão (data-abre).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (f) => readFileSync(new URL(`../frontend/src/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fonte = Object.fromEntries(["cronologia-app.js", "models.js", "tasks.js", "rewards.js", "painel.js", "memoria-card.js"].map((f) => [f, ler(f)]));
const tem = (f, ...trechos) => trechos.forEach((t) => assert.ok(fonte[f].includes(t), `${f}: ${t}`));

describe("as listas que as setas percorrem a partir da busca", () => {
  it("o Qualquer hora, o dia do Mês, a Lista da Agenda e os Calendários", () => {
    tem("cronologia-app.js", '<div class="any-list" data-resultados>', '<div class="mes-linhas" data-resultados>', '<div class="panel agenda lista" data-resultados>', '<div class="panel" data-resultados>');
    assert.match(fonte["cronologia-app.js"], /<div class="chore \$\{done [^\n]*data-resultado style=/, "a linha do Qualquer hora");
    assert.match(fonte["cronologia-app.js"], /<button class="chore-tx" data-abre @click=\$\{\(\) => this\._openEvent\(e\)\}>/, "abre pelo nome, não pelo círculo");
    assert.match(fonte["cronologia-app.js"], /<div class="row cal-row [^\n]*data-resultado /);
    assert.match(fonte["cronologia-app.js"], /<button class="grow" data-abre [^\n]*_openCalSheet\(c\)/, "o calendário abre pelo nome, não pela chave");
  });

  it("o compromisso: a linha é o botão; com as iniciais de quem fez, a linha é o que junta os dois", () => {
    assert.match(fonte["cronologia-app.js"], /<button \?data-resultado=\$\{!iniciais\} class="ev-row /);
    assert.match(fonte["cronologia-app.js"], /return iniciais \? html`<div class="ev-line" data-resultado>\$\{row\}/);
  });

  it("o título do dia, que leva a outra tela, fica fora do Tab e das setas", () => {
    assert.match(fonte["cronologia-app.js"], /return html`<button tabindex="-1" class="day-head/);
  });

  it("as Rotinas (os cadastros, as Pausadas, as Mais puladas e as Esquecidas)", () => {
    tem("models.js", 'class="cat-linha" data-resultado>', 'class="esq-linha" data-resultado>', 'id="cat-${sec.kind}" data-resultados>', 'id="cat-puladas" data-resultados>', 'id="cat-esquecidas" data-resultados>');
    assert.equal(fonte["models.js"].match(/class="panel cat-sec[^>]*>/g).filter((t) => !t.includes("data-resultados")).length, 0, "nenhum cartão de fora");
  });

  it("toda linha com o círculo de marcar abre pelo nome: a rotina, a tarefa do ResolvIA, a manutenção e o cadastro futuro", () => {
    for (const f of ["cronologia-app.js", "models.js", "tasks.js", "rewards.js"]) {
      const nomes = fonte[f].match(/<button class="chore-tx"[^>]*/g);
      assert.ok(nomes.length > 0, f);
      assert.deepEqual(nomes.filter((n) => !n.includes(" data-abre")), [], f);
      assert.deepEqual(fonte[f].match(/html`<div class="chore[ "][^>]*/g).filter((n) => !n.includes("data-resultado")), [], f);
    }
  });

  it("os cartões das Recompensas e dos Ajustes", () => {
    tem("rewards.js", 'class="panel chores score-today" data-resultados>', 'id="rotinas-futuras" data-resultados>', 'id="demeritos" data-resultados>', 'class="panel history" data-resultados>', 'id="demeritos-ajustes" data-resultados>', 'id="valem-pontos" data-resultados>');
    tem("rewards.js", 'class="demerit" data-resultado>', 'class="demerit dm-edit" data-resultado ', 'class="hist-row" data-resultado>', 'class="row cat-row vp-row" data-resultado ');
  });

  it("os achados da Tela cheia e a escolha do bloco do MemorIA", () => {
    tem("painel.js", 'role="listbox" tabindex="-1" aria-label="Achados" data-resultados ');
    tem("memoria-card.js", '<div class="memo-pick-lista" role="presentation" data-resultados>', "memo-pick-back\" data-resultado ");
    assert.match(fonte["memoria-card.js"], /\.memo-pick-lista \{\n\s*display: contents;/, "o vão entre os blocos continua o da lista");
  });
});
