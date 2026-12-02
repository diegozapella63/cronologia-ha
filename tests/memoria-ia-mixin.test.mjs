// frontend/src/memoria-ia.js (igual nos três apps em Lit): o MemoriaIaMixin, o cartão Memória da IA das Integrações.
// Ler de novo só depois de meio minuto, o aviso quando gravar falha (e o silêncio quando só ler falha), o campo que
// esvazia depois de guardar e o que vem do servidor sem a lista. Frases inventadas.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, text, click } from "./_lit.mjs";

const { MemoriaIaMixin, MEMORIA_IA_RELER_MS } = await import("../frontend/src/memoria-ia.js");

class Base {
  constructor(respostas = {}) {
    this.respostas = respostas;
    this.pedidos = [];
    this.avisos = [];
    this.desenhos = 0;
    this.campo = { value: "" };
    this.renderRoot = { querySelector: (s) => (s === "#mem-ia-texto" ? this.campo : null) };
  }
  async _memoriaIaCall(acao, payload) {
    this.pedidos.push([acao, payload]);
    const r = this.respostas[acao];
    if (r instanceof Error) throw r;
    return typeof r === "function" ? r(payload) : r;
  }
  _showToast(t) {
    this.avisos.push(t);
  }
  requestUpdate() {
    this.desenhos++;
  }
  _secHead(_ic, titulo, lead) {
    return `${titulo} ${lead}`;
  }
}
const Cartao = MemoriaIaMixin(Base);

describe("Memória da IA: o cartão (MemoriaIaMixin)", () => {
  it("lê ao mostrar e de novo só depois de meio minuto", async () => {
    const c = new Cartao({ get: { lista: [{ id: "f1", texto: "O café é o da marca azul" }], max: 60 } });
    c._memoriaIaLoad(1000);
    assert.equal(c._memIa, null, "lendo: ainda nada");
    await new Promise((r) => setImmediate(r));
    assert.equal(c._memIa.lista.length, 1);
    c._memoriaIaLoad(1000 + MEMORIA_IA_RELER_MS - 1);
    assert.equal(c.pedidos.length, 1, "antes de meio minuto, não lê");
    c._memoriaIaLoad(1000 + MEMORIA_IA_RELER_MS);
    assert.equal(c.pedidos.length, 2, "depois, lê de novo");
    await new Promise((r) => setImmediate(r));
    assert.equal(c._memIa.lista.length, 1, "e o que já tinha fica enquanto lê");
  });

  it("ler que falha fica quieto; gravar que falha avisa", async () => {
    const c = new Cartao({ get: new Error("sem rede"), add: new Error("A memória está cheia"), del: new Error("") });
    assert.equal(await c._memoriaIaDo("get"), false);
    assert.deepEqual(c.avisos, [], "ler: sem aviso");
    c.campo.value = "Beto não come glúten";
    await c._memoriaIaAdd();
    assert.equal(c.campo.value, "Beto não come glúten", "falhou: o texto fica no campo");
    await c._memoriaIaDel("f9");
    assert.deepEqual(c.avisos, ["A memória está cheia", "Não consegui salvar"]);
    assert.equal(c.desenhos, 0);
  });

  it("guardar esvazia o campo e avisa; apagar avisa", async () => {
    const lista = [];
    const c = new Cartao({
      add: ({ texto }) => (lista.push({ id: "f" + lista.length, texto }), { lista, max: 60 }),
      del: () => ({ lista: [], max: 60 }),
    });
    c.campo.value = "A Ana acorda às 6";
    await c._memoriaIaAdd();
    assert.deepEqual(c.pedidos[0], ["add", { texto: "A Ana acorda às 6" }]);
    assert.equal(c.campo.value, "");
    await c._memoriaIaDel("f0");
    assert.deepEqual(c.pedidos[1], ["del", { frase: "f0" }]);
    assert.deepEqual(c.avisos, ["A IA vai lembrar", "Apagado da memória"]);
    assert.equal(c.desenhos, 2);
  });

  it("sem o campo na tela, nada vai ao servidor", async () => {
    const c = new Cartao();
    c.renderRoot = null;
    await c._memoriaIaAdd();
    assert.deepEqual(c.pedidos, []);
  });

  it("a resposta sem lista vira uma lista vazia, com o máximo de 60", async () => {
    const c = new Cartao({ get: undefined });
    assert.equal(await c._memoriaIaDo("get"), true);
    assert.deepEqual(c._memIa, { lista: [], max: 60 });
    c.respostas.get = { lista: "x", max: 10 };
    await c._memoriaIaDo("get");
    assert.deepEqual(c._memIa, { lista: [], max: 10 });
  });

  it("desenha as frases (com a busca rápida e o filtro da casa) e o campo", async () => {
    const c = new Cartao({ get: { lista: [{ id: "f1", texto: "O café é o da marca azul", app: "MemorIA" }, { id: "f2", texto: "Beto não come glúten" }] } });
    c._memoriaIaLoad(1);
    await new Promise((r) => setImmediate(r));
    c._buscaCampo = () => "[busca]";
    c._casa = (_k, texto) => texto.startsWith("Beto");
    const t = text(c._renderMemoriaIa());
    assert.match(t, /Memória da IA/);
    assert.match(t, /\[busca\]/);
    assert.match(t, /Beto não come glúten/);
    assert.doesNotMatch(t, /marca azul/, "a busca rápida esconde a que não casa");
    assert.match(render(c._renderMemoriaIa()).html, /Adicionar na memória/);
    c.respostas.add = { lista: [], max: 60 };
    c.respostas.del = { lista: [], max: 60 };
    c.campo.value = "Nova frase";
    click(c._renderMemoriaIa(), "Adicionar na memória");
    click(c._renderMemoriaIa(), "Apagar");
    await new Promise((r) => setImmediate(r));
    assert.deepEqual(c.pedidos.slice(-2).map((p) => p[0]), ["add", "del"], "os botões do cartão");
    c._memIa = { lista: [], max: 60 };
    assert.doesNotMatch(text(c._renderMemoriaIa()), /\[busca\]/, "sem frases, sem a busca");
  });

  it("sem a lista ainda, sem o filtro da casa e com quem escreveu", async () => {
    const c = new Cartao({ get: new Error("sem rede") });
    assert.doesNotMatch(text(c._renderMemoriaIa()), /<li>/, "lendo: nenhuma frase");
    c._memIa = { lista: [{ id: "f1", texto: "A Ana acorda às 6", em: "2026-11-02T09:30:00-03:00", app: "ResolvIA", quem: "Ana" }, { id: "f2", texto: "Beto não come glúten" }], max: 60 };
    const t = text(c._renderMemoriaIa());
    assert.match(t, /02\/11\/2026 09:30 · ResolvIA · Ana/);
    assert.match(t, /Beto não come glúten/, "sem o filtro da casa, todas");
    c.renderRoot = { querySelector: () => null };
    await c._memoriaIaAdd();
    assert.equal(c.pedidos.filter((p) => p[0] === "add").length, 0, "sem o campo, nada vai");
    c._memoriaIaCall = async () => { throw null; };
    assert.equal(await c._memoriaIaDo("del", { frase: "f1" }), false);
    assert.equal(c.avisos.at(-1), "Não consegui salvar", "o erro sem mensagem");
  });
});
