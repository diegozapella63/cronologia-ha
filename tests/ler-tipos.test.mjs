// 1.168.0 (o dono: "o recurso de trazer de mensagem ou foto deve valer para todos os tipos e não só EVENTO"): a leitura de
// um item de cada tipo no lib/ai.js (itemInstructions, cleanItem e o extract com o tipo) e o lidos.js da tela, que passa o
// item para os campos da janela. Dados inventados.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TIPOS, itemInstructions, cleanItem, AI, PRIVACIDADE, semNumeros } from "../cronologia/rootfs/app/lib/ai.js";
import { TIPOS_LIDOS, camposLidos } from "../frontend/src/lidos.js";

const dirs = [];
afterEach(() => {
  while (dirs.length) fs.rmSync(dirs.pop(), { recursive: true, force: true });
});
const newDir = () => {
  const d = tmpDir("cronologia-tipos-");
  dirs.push(d);
  return d;
};
function fakeHA({ answer = null } = {}) {
  const calls = [];
  return {
    ready: true,
    calls,
    async send(msg) {
      calls.push(msg);
      if (msg.type === "get_states") return [{ entity_id: "ai_task.google", state: "unknown", attributes: { friendly_name: "Google AI", supported_features: 3 } }];
      if (msg.type === "ai_task/preferences/get") return { gen_data_entity_id: null };
      return { response: { data: answer } };
    },
  };
}

describe("ai: um item de cada tipo", () => {
  it("os mesmos tipos na tela e no servidor", () => {
    assert.deepEqual(Object.keys(TIPOS).sort(), Object.keys(TIPOS_LIDOS).sort());
  });
  it("a instrução de cada tipo: hoje, o formato e a mensagem", () => {
    for (const tipo of Object.keys(TIPOS)) {
      const p = itemInstructions({ tipo, text: "Ana: amanhã", now: at(2026, 11, 2, 9, 5), tz: "America/Sao_Paulo" });
      assert.match(p, /Hoje é segunda-feira, 02\/11\/2026, 09:05 \(fuso America\/Sao_Paulo\)/, tipo);
      assert.match(p, /Leia a mensagem abaixo/);
      assert.ok(p.includes(TIPOS[tipo].modelo), tipo);
      assert.match(p, /\{"item":null\}/);
      assert.match(p, /Mensagem:\n"""\nAna: amanhã\n"""/);
      // 1.193.0 (os Anexos): o que a IA nunca devolve
      assert.ok(p.includes(PRIVACIDADE), tipo);
    }
    assert.match(itemInstructions({ tipo: "conta", images: 1, now: at(2026, 11, 7) }), /Leia esta foto e encontre uma conta a pagar/);
    const p = itemInstructions({ tipo: "remedio", images: 2, now: at(2026, 11, 7) });
    assert.match(p, /Leia estas fotos/);
    assert.doesNotMatch(p, /Mensagem:|fuso/);
  });
  it("cleanItem: só os campos do tipo, cada um conferido", () => {
    assert.deepEqual(cleanItem('{"item":{"title":" Levar o carro ","date":"2026-11-31","time":"9h30","notes":"x","dose":"não"}}', "tarefa"), { title: "Levar o carro", date: "", time: "09:30", notes: "x" });
    assert.deepEqual(cleanItem({ item: { title: "Xarope", dose: "10 ml", times: ["22:00", "8:00", "08:00", "x"], date: "2026-11-03", days: "7.4" } }, "remedio"), { title: "Xarope", dose: "10 ml", times: ["08:00", "22:00"], date: "2026-11-03", days: 7, valid_until: "", notes: "" });
    assert.equal(cleanItem({ item: { title: "Xarope", times: "08:00", days: -2 } }, "remedio").days, 0);
    assert.deepEqual(cleanItem({ item: { title: "Luz", value: "123,456", date: "2026-11-10", repeat: "monthly" } }, "conta"), { title: "Luz", value: 123.46, date: "2026-11-10", repeat: "monthly", notes: "" });
    assert.deepEqual(cleanItem({ item: { title: "Luz", value: "caro", repeat: "weekly" } }, "conta"), { title: "Luz", value: 0, date: "", repeat: "", notes: "" });
    assert.deepEqual(cleanItem({ item: { title: "Regar", time: "", period: "noite", repeat: "weekly", weekdays: [4, 1, 1, 9, "2"] } }, "rotina"), { title: "Regar", time: "", period: "noite", repeat: "weekly", weekdays: [1, 2, 4], date: "", notes: "" });
    assert.deepEqual(cleanItem({ item: { title: "Regar", time: "07:00", period: "manha", repeat: "daily", weekdays: [1] } }, "rotina"), { title: "Regar", time: "07:00", period: "", repeat: "daily", weekdays: [], date: "", notes: "" });
    assert.deepEqual(cleanItem({ item: { title: "Filtro", every_n: 6, every_unit: "meses", last: "2026-05-01", description: "Refil" } }, "manutencao"), { title: "Filtro", every_n: 6, every_unit: "meses", last: "2026-05-01", warranty_until: "", notes: "Refil" });
    assert.deepEqual(cleanItem({ item: { title: "Filtro", every_n: 6, every_unit: "séculos" } }, "manutencao"), { title: "Filtro", every_n: 0, every_unit: "", last: "", warranty_until: "", notes: "" });
    assert.equal(cleanItem('[{"name":"Lixo"}]', "rotina").title, "Lixo", "uma lista: o primeiro");
    assert.equal(cleanItem({ title: "Sem o item" }, "tarefa").title, "Sem o item");
    for (const ruim of [null, "nada", '{"item":null}', { item: { title: "  " } }, { item: "x" }]) assert.equal(cleanItem(ruim, "conta"), null);
    assert.equal(cleanItem({ item: { title: "A" } }, "evento"), null, "tipo desconhecido");
  });
  it("1.193.0: sem número de série, IMEI, telefone, CPF, cartão nem a linha do boleto; a data e o modelo ficam", () => {
    assert.match(PRIVACIDADE, /número de série, IMEI, telefone, CPF, número de cartão ou de conta bancária/);
    assert.match(TIPOS.manutencao.campos.join("\n"), /o modelo da peça, sem número de série nem IMEI/);
    const casos = {
      "Filtro modelo XR-200, série: AB12345678": "Filtro modelo XR-200",
      "Nº de série 7731-AX9 na etiqueta": "na etiqueta",
      "IMEI 356938035643809 do celular": "do celular",
      "S/N: K2J4-99812": "",
      "Ligar (11) 98765-4321 amanhã": "Ligar amanhã",
      "CPF 123.456.789-09": "CPF",
      "Linha 34191.79001 01043.510047 91020.150008 1 96610000012345": "Linha",
      "cartão 4111 1111 1111 1111 final 1111": "cartão final 1111",
      "Ref. 12/2026, código 123456": "Ref. 12/2026, código 123456",
      "Trocar em 2027-01-10 ou 10/01/2027": "Trocar em 2027-01-10 ou 10/01/2027",
    };
    for (const [de, para] of Object.entries(casos)) assert.equal(semNumeros(de), para, de);
    const m = cleanItem({ item: { title: "Ar-condicionado série AB1234567", notes: "Modelo X, IMEI 356938035643809", warranty_until: "2028-01-10", last: "2026-12-01" } }, "manutencao");
    assert.deepEqual([m.title, m.notes, m.warranty_until], ["Ar-condicionado", "Modelo X", "2028-01-10"]);
    const r = cleanItem({ item: { title: "Losartana", dose: "1 comprimido", valid_until: "2027-03-01", notes: "Dr. Fulano, CRM 123456, tel 11 3333-4444" } }, "remedio");
    assert.deepEqual([r.valid_until, r.notes], ["2027-03-01", "Dr. Fulano, CRM 123456, tel"]);
  });

  it("extract com o tipo: a instrução do tipo, o item limpo e a chamada contada", async () => {
    const records = [];
    const ha = fakeHA({ answer: '```json\n{"item":{"title":"Internet","value":99.9,"date":"2026-11-10","repeat":"monthly"}}\n```' });
    const ai = new AI({ ha, log: makeLog(), mediaDir: newDir(), usage: { record: (r) => records.push(r) } });
    const out = await ai.extract({ text: "Internet vence dia 10", tipo: "conta" });
    assert.deepEqual(out, { item: { title: "Internet", value: 99.9, date: "2026-11-10", repeat: "monthly", notes: "" }, provider: "Google AI", entity: "ai_task.google" });
    const call = ha.calls.find((c) => c.type === "call_service");
    assert.equal(call.service_data.task_name, "CronologIA: Ler mensagem colada");
    assert.match(call.service_data.instructions, /uma conta a pagar/);
    assert.equal(records[0].kind, "mensagem");
    assert.deepEqual(await ai.extract({ text: " ", tipo: "rotina" }), { item: null, provider: null });
    await assert.rejects(ai.extract({ text: "x", tipo: "evento" }), (e) => e.code === "bad_kind");
    assert.equal((await new AI({ ha: fakeHA({ answer: '{"item":null}' }), log: makeLog(), mediaDir: newDir() }).extract({ text: "oi", tipo: "tarefa" })).item, null);
  });
});

describe("lidos.js: o item vira os campos da janela", () => {
  it("cada tipo, só com o que veio", () => {
    assert.deepEqual(camposLidos("tarefa", { title: "Revisão", date: "2026-11-10", time: "09:30", notes: "Levar o manual" }), { title: "Revisão", notes: "Levar o manual", date: "2026-11-10", noDue: false, timed: true, time: "09:30" });
    assert.deepEqual(camposLidos("tarefa", { title: "Revisão", date: "", time: "", notes: "" }), { title: "Revisão" });
    assert.deepEqual(camposLidos("remedio", { title: "Xarope", dose: "10 ml", times: ["08:00"], date: "2026-11-03", days: 5, notes: "" }), { title: "Xarope", dose: "10 ml", times: ["08:00"], date: "2026-11-03", dur: "dias", days: 5 });
    assert.deepEqual(camposLidos("remedio", { title: "Xarope", dose: "", times: [], date: "", days: 0 }), { title: "Xarope" });
    assert.deepEqual(camposLidos("conta", { title: "Luz", value: 187.4, date: "2026-11-10", repeat: "yearly" }), { title: "Luz", value: "187,40", date: "2026-11-10", repeat: "anual" });
    assert.deepEqual(camposLidos("conta", { title: "Luz", value: 0, date: "", repeat: "" }), { title: "Luz", repeat: "nao" });
    assert.deepEqual(camposLidos("rotina", { title: "Lixo", time: "20:00", period: "", repeat: "monthly", weekdays: [], date: "2026-11-04" }), { title: "Lixo", allDay: false, times: ["20:00"], period: "", freq: "mensal", date: "2026-11-04" });
    assert.deepEqual(camposLidos("rotina", { title: "Lixo", time: "", period: "tarde", repeat: "weekly", weekdays: [2] }), { title: "Lixo", allDay: true, period: "tarde", freq: "semana", byday: [2] });
    assert.deepEqual(camposLidos("rotina", { title: "Lixo", time: "", period: "", repeat: "", weekdays: [] }), { title: "Lixo" });
    assert.deepEqual(camposLidos("manutencao", { title: "Filtro", every_n: 1, every_unit: "anos", last: "2026-01-02", notes: "Beto" }), { title: "Filtro", notes: "Beto", every: { n: 1, unit: "anos" }, last: "2026-01-02" });
    assert.deepEqual(camposLidos("manutencao", { title: "", every_n: 0, every_unit: "" }, { title: "Já escrito" }), { title: "Já escrito" });
  });
  it("nada lido ou um tipo de fora: nada muda", () => {
    assert.deepEqual(camposLidos("conta", null), {});
    assert.deepEqual(camposLidos("evento", { title: "A" }), {});
  });
});
