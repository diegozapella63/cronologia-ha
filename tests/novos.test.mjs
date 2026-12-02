// 1.149.0 («Adicionar pelo CorrerIA»): o que o + daqui cria vai no `novos` do share/cronologia/correria.json, na ordem do
// Tipo do Adicionar, e o CorrerIA abre a janela de cadastro de cada um (<tela>/?novo=<tipo>&janela=1).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NOVOS, novosDaqui } from "../cronologia/rootfs/app/lib/kinds.js";

const LISTA = { id: "todo.casa", name: "Casa", features: 1 | 2 | 4 | 16, unavailable: false };

describe("1.149.0: os novos do correria.json", () => {
  it("o contrato: tipo em [a-z_] (até 20), nome curto (até 30), o ícone, até 12, sem tipo repetido", () => {
    assert.ok(NOVOS.length >= 1 && NOVOS.length <= 12);
    for (const n of NOVOS) {
      assert.deepEqual(Object.keys(n), ["tipo", "nome", "ic"]);
      assert.match(n.tipo, /^[a-z_]{1,20}$/);
      assert.ok(n.nome.length > 0 && n.nome.length <= 30, n.nome);
      assert.match(n.ic, /^[a-z0-9-]+$/);
    }
    assert.equal(new Set(NOVOS.map((n) => n.tipo)).size, NOVOS.length);
  });

  it("na ordem do Tipo do Adicionar, com os nomes da tela", () => {
    assert.deepEqual(
      novosDaqui([LISTA]).map((n) => `${n.tipo}:${n.nome}`),
      ["evento:Compromisso", "tarefa:Tarefa", "remedio:Remédio", "conta:Conta", "rotina:Rotina", "manutencao:Manutenção"],
    );
  });

  it("a Tarefa só com uma lista do Home Assistant que aceita tarefas novas", () => {
    const sem = ["evento", "remedio", "conta", "rotina", "manutencao"];
    assert.deepEqual(novosDaqui().map((n) => n.tipo), sem, "sem o índice ainda");
    assert.deepEqual(novosDaqui([]).map((n) => n.tipo), sem, "o ResolvIA desligado: nenhuma lista");
    assert.deepEqual(novosDaqui([{ ...LISTA, features: 16 }]).map((n) => n.tipo), sem, "uma lista que não cria");
    assert.deepEqual(novosDaqui([{ ...LISTA, unavailable: true }]).map((n) => n.tipo), sem, "uma lista fora do ar");
    assert.deepEqual(novosDaqui([null, { ...LISTA, unavailable: true }, LISTA]).map((n) => n.tipo)[1], "tarefa", "uma que cria basta");
  });

  it("cada chamada devolve uma cópia: quem grava não muda a lista daqui", () => {
    const a = novosDaqui([LISTA]);
    a[0].nome = "Mudado";
    a.pop();
    assert.equal(novosDaqui([LISTA])[0].nome, "Compromisso");
    assert.equal(novosDaqui([LISTA]).length, 6);
    assert.equal(NOVOS[0].nome, "Compromisso");
  });
});
