// lib/voltar.js: os eventos do app voltam aos calendários no Restaurar e no Importar (1.221.0), sem criar em dobro. Antes, o
// backup só trazia os pontos, as marcações e os ajustes. A casa é a de mentira (frontend/preview/fake-calendars.js).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createCalendars } from "../frontend/preview/fake-calendars.js";
import { seriesDe, doApp, dadosSeguem } from "../cronologia/rootfs/app/lib/series.js";
import { eventosDoArquivo, criarSeries, voltarEventos } from "../cronologia/rootfs/app/lib/voltar.js";
import { occurrenceKey, ymdOf } from "../cronologia/rootfs/app/lib/kinds.js";

const daqui = (n, anos = 0) => {
  const t = new Date();
  return new Date(t.getFullYear() + anos, t.getMonth(), t.getDate() + n);
};
const dia = (n) => ymdOf(daqui(n));
const ATE = dia(399);

/** Uma casa: o modelo dos calendários e as funções que o server.js dá ao voltar.js. */
function casaDe(modelo = createCalendars()) {
  const mandadas = [];
  const casa = {
    modelo,
    mandadas,
    calendarios: () => modelo.ids().map((id) => ({ id, responde: true, nomes: [modelo.calendars[id].name] })),
    pode: (id) => modelo.calendars[id].features,
    ler: async (id) => modelo.occurrences(id, +daqui(0, -1), +daqui(400)),
    mandar: async ({ type, entity_id, event, ...msg }) => {
      mandadas.push({ type, entity_id, event, ...msg });
      if (type === "calendar/event/create") modelo.create(entity_id, { ...event, start: event.dtstart, end: event.dtend });
      else modelo.remove(entity_id, msg);
    },
    ate: ATE,
    espera: async () => {},
    log: { info() {}, warn() {} },
  };
  return casa;
}
const backup = async (casa) => {
  const cals = [];
  for (const { id, nomes } of casa.calendarios()) cals.push({ entity_id: id, name: nomes[0], events: doApp(seriesDe(await casa.ler(id), { ate: ATE })) });
  return JSON.parse(JSON.stringify(cals.filter((c) => c.events.length)));
};
const apagarTudo = (casa, cals) => cals.forEach((c) => new Set(c.events.map((e) => e.uid)).forEach((uid) => casa.modelo.remove(c.entity_id, { uid })));
/** O que o calendário mostra, sem os uids (o Home Assistant dá outros aos eventos criados). */
const mostra = async (casa, id) => (await casa.ler(id)).map((e) => `${e.start} ${e.summary} ${e.rrule || ""} ${e.description || ""}`);

describe("os eventos do app voltam aos calendários", () => {
  it("apagados, voltam todos, cada um uma vez, nos mesmos dias; de novo, nenhum em dobro", async () => {
    const casa = casaDe();
    const antes = [await mostra(casa, "calendar.casa"), await mostra(casa, "calendar.remedios")];
    const cals = await backup(casa);
    const n = cals.reduce((s, c) => s + c.events.length, 0);
    assert.ok(n >= 15, `${n} cadastros na casa de mentira`);
    apagarTudo(casa, cals);
    assert.equal(doApp(seriesDe(await casa.ler("calendar.casa"))).length, 0);
    const v = await voltarEventos(cals, casa);
    assert.deepEqual([v.voltaram, v.haviam, v.faltou], [n, 0, []]);
    assert.deepEqual([await mostra(casa, "calendar.casa"), await mostra(casa, "calendar.remedios")].map((x) => x.sort()), antes.map((x) => x.sort()));
    const outra = await voltarEventos(cals, casa);
    assert.deepEqual([outra.voltaram, outra.haviam, outra.calendarios], [0, n, []]);
    assert.equal(outra.trocas.size, n, "já estão lá, com outro uid: as chaves do backup seguem para eles");
  });
  it("só o que falta: o que está no calendário não muda, nem o que a pessoa criou depois", async () => {
    const casa = casaDe();
    const cals = await backup(casa);
    const [um] = cals.find((c) => c.entity_id === "calendar.casa").events;
    casa.modelo.remove("calendar.casa", { uid: um.uid });
    casa.modelo.create("calendar.casa", { summary: "Varrer o quintal", start: dia(1), end: dia(2), description: "#rotina" });
    const v = await voltarEventos(cals, casa);
    assert.equal(v.voltaram, 1);
    assert.deepEqual(v.calendarios, ["calendar.casa"]);
    assert.deepEqual([...v.trocas.keys()], [`calendar.casa|${um.uid}`], "os outros têm o mesmo uid");
    assert.equal(casa.mandadas.length, 1);
    assert.equal(casa.mandadas[0].event.uid, undefined);
    assert.ok((await mostra(casa, "calendar.casa")).some((x) => x.includes("Varrer o quintal")));
  });
  it("as marcações, os pontos e o extrato seguem o evento que voltou, no mesmo dia", async () => {
    const casa = casaDe();
    const cals = await backup(casa);
    const louca = (await casa.ler("calendar.casa")).filter((e) => e.summary === "Lavar a louça");
    const [ontem, hoje] = [dia(-1), dia(0)].map((d) => louca.find((e) => e.start === d));
    const [k, k2] = [ontem, hoje].map((e) => occurrenceKey("calendar.casa", e));
    apagarTudo(casa, cals);
    const { trocas } = await voltarEventos(cals, casa);
    const data = dadosSeguem(
      {
        checks: { [k]: { at: "x", moved: { cal: "calendar.casa", uid: ontem.uid }, part: { frac: 0.5, entry: `${k}|parte|1`, id: k }, parts: { id: k, done: 0.5, list: [{ frac: 0.5, entry: `${k}|parte|1` }, { frac: 0.25 }] } }, "todo|a": { at: "x" } },
        parts: { [k2]: { done: 0.5, list: [{ entry: `${k2}|parte|2` }] } },
        sent: { [k]: { on: "x" } },
        score: { entries: [{ key: k }, { key: `${k}|+1` }, { key: "extra|1" }], log: [{ key: k }, { type: "fechou" }] },
      },
      trocas,
    );
    const agora = (await casa.ler("calendar.casa")).filter((e) => e.summary === "Lavar a louça");
    const [n, n2] = [dia(-1), dia(0)].map((d) => occurrenceKey("calendar.casa", agora.find((e) => e.start === d)));
    assert.notEqual(n, k);
    assert.deepEqual(Object.keys(data.checks), [n, "todo|a"]);
    assert.deepEqual(data.checks[n], { at: "x", moved: { cal: "calendar.casa", uid: n.split("|")[1] }, part: { frac: 0.5, entry: `${n}|parte|1`, id: n }, parts: { id: n, done: 0.5, list: [{ frac: 0.5, entry: `${n}|parte|1` }, { frac: 0.25 }] } });
    assert.deepEqual(data.parts, { [n2]: { done: 0.5, list: [{ entry: `${n2}|parte|2` }] } });
    assert.deepEqual(data.sent, { [n]: { on: "x" } });
    assert.deepEqual(data.score, { entries: [{ key: n }, { key: `${n}|+1` }, { key: "extra|1" }], log: [{ key: n }, { type: "fechou" }] });
    const mesmo = {};
    assert.equal(dadosSeguem(mesmo, new Map()), mesmo, "sem trocas, os dados ficam como estão");
    assert.equal(dadosSeguem(mesmo, null), mesmo);
  });
  it("os dias tirados continuam fora, e o dia mudado volta à parte, com as marcações dele", async () => {
    const casa = casaDe();
    const s = { uid: "velho", summary: "Pia", start: dia(-3), end: dia(-2), description: "#rotina", rrule: "FREQ=DAILY", fora: [dia(-2), "2020-01-01"], mudadas: [{ de: dia(-1), summary: "Pia e fogão", start: dia(2), end: dia(3), description: "#rotina" }] };
    const v = await voltarEventos([{ entity_id: "calendar.casa", name: "Casa", events: [s] }], casa);
    const pia = (await casa.ler("calendar.casa")).filter((e) => /^Pia/.test(e.summary));
    assert.deepEqual(pia.slice(0, 4).map((e) => [e.summary, e.start]), [["Pia", dia(-3)], ["Pia", dia(0)], ["Pia", dia(1)], ["Pia", dia(2)]]);
    const mudado = pia.find((e) => e.summary === "Pia e fogão");
    assert.equal(mudado.start, dia(2));
    const t = v.trocas.get("calendar.casa|velho");
    assert.equal(t.vezes.get(dia(-1)), `calendar.casa|${mudado.uid}|${mudado.start}`);
    assert.equal(t.vezes.has(dia(-2)), false);
  });
  it("num calendário que só cria, a série volta inteira", async () => {
    const casa = casaDe();
    casa.modelo.calendars["calendar.casa"].features = 1;
    await criarSeries("calendar.casa", [{ summary: "Pia", start: dia(0), end: dia(1), rrule: "FREQ=DAILY", fora: [dia(1)] }], casa);
    assert.deepEqual(casa.mandadas.map((m) => m.type), ["calendar/event/create"]);
  });
  it("o dia que não saiu fica como os outros, e os demais seguem", async () => {
    const casa = casaDe();
    const mandar = casa.mandar;
    casa.mandar = async (m) => (m.type === "calendar/event/delete" && m.recurrence_id === dia(1).replace(/-/g, "") ? Promise.reject(new Error("recusado")) : mandar(m));
    const { criadas } = await criarSeries("calendar.casa", [{ summary: "Pia", start: dia(0), end: dia(1), rrule: "FREQ=DAILY", fora: [dia(1), dia(2)] }], casa);
    assert.deepEqual([criadas[0].vezes.has(dia(1)), criadas[0].vezes.has(dia(2))], [true, false]);
  });
});

describe("o que não volta é dito, e nada é criado às cegas", () => {
  const pia = (extra = {}) => ({ uid: "p", summary: "Pia", start: dia(0), end: dia(1), description: "#rotina", rrule: "FREQ=DAILY", ...extra });
  const doArquivo = (extra = {}) => [{ entity_id: "calendar.casa", name: "Casa", events: [pia(), pia({ uid: "q", summary: "Fogão" })], ...extra }];
  it("o calendário que não respondeu fica de fora (criar tudo dobraria o que ele tem)", async () => {
    for (const quebra of [(c) => (c.ler = async () => Promise.reject(new Error("HTTP 500"))), (c) => (c.calendarios = () => [{ id: "calendar.casa", responde: false, nomes: ["Casa"] }])]) {
      const casa = casaDe();
      quebra(casa);
      const v = await voltarEventos(doArquivo(), casa);
      assert.deepEqual(v.faltou, [{ nome: "Casa", eventos: 2, motivo: "sem_resposta", quais: ["Pia", "Fogão"] }]);
      assert.equal(casa.mandadas.length, 0);
    }
  });
  it("o calendário que não existe mais: o de mesmo nome; sem ele, diz", async () => {
    const casa = casaDe();
    const v = await voltarEventos(doArquivo({ entity_id: "calendar.casa_antiga", name: "CASA" }), casa);
    assert.equal(v.voltaram, 2);
    assert.match(v.trocas.get("calendar.casa_antiga|p").para, /^calendar\.casa\|/);
    const sem = await voltarEventos(doArquivo({ entity_id: "calendar.sitio", name: "Sítio" }), casaDe());
    assert.deepEqual(sem.faltou, [{ nome: "Sítio", eventos: 2, motivo: "sem_calendario", quais: ["Pia", "Fogão"] }]);
    const semNome = await voltarEventos(doArquivo({ entity_id: "calendar.sitio", name: "" }), casaDe());
    assert.equal(semNome.faltou[0].nome, "calendar.sitio");
  });
  it("o calendário que só deixa ler, e o evento que ele recusou", async () => {
    const casa = casaDe();
    casa.modelo.calendars["calendar.casa"].features = 0;
    assert.equal((await voltarEventos(doArquivo(), casa)).faltou[0].motivo, "so_leitura");
    const recusa = casaDe();
    const mandar = recusa.mandar;
    recusa.mandar = async (m) => (m.event.summary === "Pia" ? Promise.reject(Object.assign(new Error("Invalid rrule"), { code: "invalid_format" })) : mandar(m));
    const v = await voltarEventos(doArquivo(), recusa);
    assert.deepEqual([v.voltaram, v.faltou], [1, [{ nome: "Casa", eventos: 1, motivo: "recusou", quais: ["Pia"] }]]);
  });
  it("a conexão que cai no meio para ali: o que foi conta, o resto é dito", async () => {
    const casa = casaDe();
    const mandar = casa.mandar;
    const cai = Object.assign(new Error("não respondeu"), { code: "timeout" });
    let n = 0;
    casa.mandar = async (m) => {
      if (++n === 1) return mandar(m);
      throw cai;
    };
    const tres = doArquivo({ events: [pia(), pia({ uid: "q", summary: "Fogão" }), pia({ uid: "r", summary: "Quintal" })] });
    const v = await voltarEventos(tres, casa);
    assert.deepEqual([n, v.voltaram, v.faltou], [2, 1, [{ nome: "Casa", eventos: 2, motivo: "sem_resposta", quais: ["Fogão", "Quintal"] }]]);
    // a resposta não veio, mas o evento entrou: não conta como faltando
    const entrou = casaDe();
    const mandarDele = entrou.mandar;
    entrou.mandar = async (m) => mandarDele(m).then(() => Promise.reject(cai));
    const w = await voltarEventos(doArquivo({ events: [pia()] }), entrou);
    assert.deepEqual([w.voltaram, w.faltou], [1, []]);
  });
  it("o calendário que demora a mostrar o evento novo é lido de novo; o que não mostra, volta sem as chaves", async () => {
    const casa = casaDe();
    const ler = casa.ler;
    let n = 0;
    casa.ler = async (id) => (++n < 4 ? (await ler(id)).filter((e) => !["Pia", "Fogão"].includes(e.summary)) : ler(id));
    assert.equal((await voltarEventos(doArquivo(), casa)).trocas.size, 2);
    assert.equal(n, 4);
    const nunca = casaDe();
    const lerDele = nunca.ler;
    let m = 0;
    nunca.ler = async (id) => (++m > 1 ? Promise.reject(new Error("HTTP 502")) : lerDele(id));
    const v = await voltarEventos(doArquivo(), nunca);
    assert.deepEqual([v.voltaram, v.trocas.size, m], [2, 0, 6]);
  });
  it("sem uid (o CalDAV), as chaves são pelo nome e não mudam", async () => {
    const casa = casaDe();
    const ler = casa.ler;
    casa.ler = async (id) => (await ler(id)).map(({ uid, ...e }) => e);
    const v = await voltarEventos([{ entity_id: "calendar.casa", name: "Casa", events: [{ ...pia({ rrule: undefined }), uid: undefined }] }], casa);
    assert.deepEqual([v.voltaram, v.trocas.size], [1, 0]);
  });
});

describe("eventosDoArquivo: só o que parece um evento", () => {
  it("o arquivo de agora, o de antes do Começar do zero (sem o nome do calendário) e o que não vale", () => {
    const e = { uid: "a", summary: "Pia", start: "2026-12-01", end: "2026-12-02" };
    assert.deepEqual(eventosDoArquivo({ events: [{ entity_id: "calendar.casa", name: "Casa", events: [e, null, { summary: "sem data" }] }] }), [{ entity_id: "calendar.casa", name: "Casa", events: [e] }]);
    assert.deepEqual(eventosDoArquivo({ calendars: { "calendar.casa": { name: "Nossa casa" } }, events: [{ entity_id: "calendar.casa", events: [e] }] })[0].name, "Nossa casa");
    assert.deepEqual(eventosDoArquivo({ events: [null, { entity_id: "light.sala", events: [e] }, { entity_id: "calendar.casa", events: "x" }, { entity_id: "calendar.casa", events: [] }] }), []);
    for (const raw of [null, {}, { events: "x" }]) assert.deepEqual(eventosDoArquivo(raw), []);
  });
});
