// tests: CronologIA 1.167.1 (o dono: "padrão em todos os app,s os botões verdes de gravar, devem mostrar Adicionar, se de
// fato estou adicionando, se não deve mostrar SALVAR"): o botão verde das janelas que criam (o evento, o cadastro, a
// tarefa e o demérito) diz Adicionar; o das que mudam o que já existe, Salvar. O código lido como texto.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (p) => readFileSync(new URL(`../frontend/src/${p}`, import.meta.url), "utf8");
const arquivos = ["cronologia-app.js", "models.js", "tasks.js", "rewards.js"].map((p) => [p, ler(p)]);
const de = (p) => arquivos.find(([n]) => n === p)[1];

describe("1.167.1: Adicionar when creating, Salvar when changing", () => {
  it("the event and the kinds: Adicionar in add mode, Salvar when editing", () => {
    assert.match(de("cronologia-app.js"), /f\.mode === "add" \? "Adicionar" : "Salvar"\}<\/button>/);
    assert.match(de("models.js"), /f\.mode === "add" \? \(toGerencia \? "Adicionar no GerencIA" : "Adicionar"\) : "Salvar"\}<\/button>/);
  });
  it("the task and the demerit", () => {
    assert.match(de("tasks.js"), /f\.saving \? "Salvando…" : "Adicionar"\}<\/button>/);
    assert.match(de("rewards.js"), /f\.mode === "edit" \? "Salvar" : "Adicionar"\}<\/button>/);
  });
  it("no green button says Criar …, Cadastrar or Salvar …", () => {
    for (const [nome, js] of arquivos) {
      for (const m of js.matchAll(/<button class="btn primary[^"]*"[^\n]*<\/button>/g)) {
        assert.doesNotMatch(m[0], /"Criar(?! backup)|Criar (?!backup|tarefas nas)|Cadastrar|"Salvar [a-z]/, `${nome}: ${m[0].slice(-120)}`);
      }
    }
  });
});
