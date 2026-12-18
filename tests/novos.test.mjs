// 1.151.0 («Adicionar pelo CorrerIA»): o que o + daqui cria vai no `novos` do share/cronologia/correria.json, na ordem do
// Tipo do Adicionar, e o CorrerIA abre a janela de cadastro de cada um (<tela>/?novo=<tipo>&janela=1).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NOVOS, novosDaqui } from "../cronologia/rootfs/app/lib/kinds.js";
import { janelaDe, novoDoCaminho } from "../frontend/src/routes.js";

const LISTA = { id: "todo.casa", name: "Casa", features: 1 | 2 | 4 | 16, unavailable: false };

describe("1.151.0: os novos do correria.json", () => {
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
      ["evento:Compromisso", "tarefa:Tarefa", "remedio:Remédio", "conta:Conta", "rotina:Rotina", "manutencao:Manutenção", "fora:Dias fora", "pessoa:Família"],
    );
  });

  it("1.209.0: Dias fora e Família sempre; o Demérito só com o placar ligado", () => {
    assert.deepEqual(novosDaqui([LISTA]).slice(-2).map((n) => n.tipo), ["fora", "pessoa"]);
    assert.equal(novosDaqui([LISTA], { recompensas: true }).at(-1).tipo, "demerito");
    assert.equal(novosDaqui([LISTA], { recompensas: true }).at(-1).nome, "Demérito");
    assert.ok(!novosDaqui([LISTA], { recompensas: false }).some((n) => n.tipo === "demerito"));
  });

  it("a Tarefa só com uma lista do Home Assistant que aceita tarefas novas", () => {
    const sem = ["evento", "remedio", "conta", "rotina", "manutencao", "fora", "pessoa"];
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
    assert.equal(novosDaqui([LISTA]).length, 8);
    assert.equal(NOVOS[0].nome, "Compromisso");
  });
});

describe("1.151.0: o endereço da janela e o caminho /novo/<tipo> (frontend/src/routes.js)", () => {
  it("?novo=<tipo>&janela=1: o tipo como veio (até 20 letras); sem os dois, o app de sempre", () => {
    assert.deepEqual(janelaDe("?novo=rotina&janela=1"), { tipo: "rotina" });
    assert.deepEqual(janelaDe("?janela=1&novo=conta&outra=x"), { tipo: "conta" });
    assert.deepEqual(janelaDe("?novo=&janela=1"), { tipo: "" }, "vazio: o app responde que não tem");
    assert.deepEqual(janelaDe("?novo=um_tipo_comprido_demais_aqui&janela=1"), { tipo: "um_tipo_comprido_dem" });
    for (const fora of ["", "?novo=rotina", "?janela=1", "?painel=1&conversa=1", null, undefined]) assert.equal(janelaDe(fora), null, String(fora));
  });

  it("1.183.0: ?editar=<calendário>|<uid>&janela=1, o Editar de um cadastro daqui (o uid pode ter outra barra)", () => {
    assert.deepEqual(janelaDe("?editar=calendar.casa%7Crot-1&janela=1"), { tipo: "editar", cal: "calendar.casa", uid: "rot-1" });
    assert.deepEqual(janelaDe("?janela=1&editar=calendar.casa|a|b"), { tipo: "editar", cal: "calendar.casa", uid: "a|b" });
    assert.deepEqual(janelaDe("?janela=1&editar=sem-barra"), { tipo: "editar", cal: "", uid: "" });
    assert.deepEqual(janelaDe("?janela=1&editar="), { tipo: "editar", cal: "", uid: "" });
    assert.equal(janelaDe("?editar=calendar.casa|x"), null, "sem o janela, o app de sempre");
  });

  it("/novo/<tipo> (a barra do fim não conta); outro caminho, nada", () => {
    assert.equal(novoDoCaminho("/novo/remedio"), "remedio");
    assert.equal(novoDoCaminho("/novo/manutencao/"), "manutencao");
    for (const fora of ["", "/novo", "/novo/", "/novo/a b", "/novo/Rotina", "/novo/rotina/x", "/mais/rotinas", null]) assert.equal(novoDoCaminho(fora), "", String(fora));
  });

  it("cada tipo dos novos cabe no endereço e no caminho", () => {
    for (const n of NOVOS) {
      assert.deepEqual(janelaDe(`?novo=${n.tipo}&janela=1`), { tipo: n.tipo });
      assert.equal(novoDoCaminho(`/novo/${n.tipo}`), n.tipo);
    }
  });
});
