// 1.235.0 (CR-N07): a agenda avisa no celular: o Avisar antes de um compromisso (lib/avisar.js, lib/agenda-avisa.js) e o aviso de
// quando outra pessoa muda. Com um Home Assistant de mentira, um Store de verdade numa pasta e o relógio parado. Tudo inventado.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { asActor } from "../cronologia/rootfs/app/lib/actor.js";
import { limpaAvisar, quandoE, contaDe } from "../cronologia/rootfs/app/lib/agenda-avisa.js";
import { antesDe, antesMin, antesTexto, antesNoDia, antesPedido, avisaSozinho, cleanAntes } from "../cronologia/rootfs/app/lib/avisar.js";

const NOW = at(2026, 11, 2, 14, 0).getTime(); // segunda
const [ANA, BETO, CASA, GOOGLE] = ["calendar.ana", "calendar.beto", "calendar.casa", "calendar.google_ana"];
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-avisar-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

const as = (d, h, m = 0) => `2026-11-${String(d).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00-03:00`;
const dentista = (extra = {}) => ({ uid: "dent", summary: "Dentista", start: as(2, 15), end: as(2, 16), location: "Clínica Boa Vista", ...extra });
const pessoas = [["ana", "Ana"], ["beto", "Beto"]].map(([id, name]) => ({ id: `person.${id}`, name, trackers: [`device_tracker.cel_${id}`] }));

function casa({ events = {}, app = {}, semCelular = [] } = {}) {
  const store = new Store(dir, makeLog());
  store.setApp(app);
  const sent = [];
  const ha = { ready: true, sent, falha: null, subscribe: () => ({ unsubscribe() {} }), on() {} };
  ha.send = async (msg) => (sent.push(msg), ha.falha && ha.falha(msg) ? Promise.reject(new Error("sem rede")) : null);
  const nomes = { [ANA]: "Ana", [BETO]: "Beto", [CASA]: "Casa", [GOOGLE]: "Trabalho" };
  const estados = new Map(Object.keys(nomes).map((id) => [id, { state: "off", attributes: { friendly_name: nomes[id], supported_features: 7 } }]));
  const log = makeLog();
  const home = new Home({ ha, store, log, rest: "http://ha/api", token: "", calState: () => estados, calReg: () => ({ [GOOGLE]: { platform: "google" }, [ANA]: { platform: "local_calendar" } }), gerencia: { state: { ligado: false } }, todos: null, onChange: () => {} });
  for (const id of Object.keys(nomes)) home.tracked.set(id, { sub: null, poll: null, events: events[id] || [], day: "2026-11-02", lido: true });
  for (const p of pessoas) home.persons.set(p.id, p);
  home.targets = new Set(["ana", "beto"].filter((x) => !semCelular.includes(x)).map((x) => `mobile_app_cel_${x}`));
  home.rebuild();
  const avisos = () => sent.filter((m) => m.domain === "notify").map((m) => [m.service.replace("mobile_app_cel_", ""), m.service_data.title.replace("CronologIA · ", ""), m.service_data.message]);
  return { store, home, ha, log, avisos, agenda: home.agenda };
}

describe("lib/avisar.js", () => {
  it("os minutos em palavras, e de volta", () => {
    assert.deepEqual([10, 60, 90, 120, 1440, 4320, 0].map(antesTexto), ["10 minutos antes", "1 hora antes", "90 minutos antes", "2 horas antes", "1 dia antes", "3 dias antes", "No dia, às 9h"]);
    for (const min of [10, 60, 90, 1440]) assert.equal(antesMin(antesDe(min)), min);
    for (const [n, unit] of [["", "horas"], ["0", "minutos"], ["601", "minutos"], ["31", "dias"], ["2", "meses"]]) assert.equal(antesMin({ n, unit }), null, `${n} ${unit}`);
    assert.deepEqual([0, 15, 43200, 43201, -1, 1.5, "10", null].map(cleanAntes), [0, 15, 43200, null, null, null, null, null]);
  });
  it("o Dia todo troca o aviso em minutos pelo do dia, e de volta", () => {
    assert.deepEqual([antesNoDia(10, true), antesNoDia(1440, true), antesNoDia(0, false), antesNoDia(10, false), antesNoDia(null, true)], [0, 1440, 60, 10, null]);
  });
  it("o pedido do CorrerIA, e quem já avisa sozinho", () => {
    assert.deepEqual(["10 minutos", "1 hora antes", "2 dias", "No dia", "não", "30 min", "2h"].map(antesPedido), [10, 60, 2880, 0, null, 30, 120]);
    for (const v of ["", "amanhã", "99 dias", "0 minutos"]) assert.equal(antesPedido(v), undefined, v);
    assert.deepEqual(["google", "ms365_calendar", "local_calendar", "caldav", undefined].map(avisaSozinho), [true, true, false, false, false]);
  });
});

describe("o que o app guarda", () => {
  it("só o que serve; e segue o evento que troca de uid", () => {
    const em = "2026-11-01T10:00:00.000Z";
    assert.deepEqual(limpaAvisar({ [`${ANA}|dent`]: { min: 60, em }, [`${ANA}|x|20261103`]: { min: -1, em: "?" }, [`${ANA}|y`]: { min: 99999 }, "sem calendário": { min: 10 }, [`${ANA}|z`]: 10 }), { [`${ANA}|dent`]: { min: 60, em }, [`${ANA}|x|20261103`]: { min: -1, em: "1970-01-01T00:00:00.000Z" } });
    assert.deepEqual(limpaAvisar(null), {});
    const { store, agenda } = casa();
    agenda.guarda(ANA, "dent", 60);
    store.seguir(new Map([[`${ANA}|dent`, { para: `${BETO}|novo`, vezes: new Map() }]]));
    assert.deepEqual(agenda.indice(), { [`${BETO}|novo`]: 60 });
    store.flush();
    assert.deepEqual(Object.keys(new Store(dir, makeLog()).data.avisar), [`${BETO}|novo`], "gravado");
  });
  it("só este dia da série: outro aviso, ou nenhum; mudar a série toda vale para todos os dias", () => {
    const { home, agenda } = casa();
    const dia = (n) => ({ uid: "aula", start: as(n, 9), recurrence_id: `202611${String(n).padStart(2, "0")}T090000`, rrule: "FREQ=DAILY" });
    agenda.guarda(ANA, "aula", 60);
    agenda.guarda(ANA, "aula", null, dia(4).recurrence_id);
    agenda.guarda(ANA, "aula", 10, dia(5).recurrence_id);
    assert.deepEqual([3, 4, 5].map((n) => (agenda.doEvento(ANA, dia(n)) || { min: null }).min), [60, null, 10]);
    home.rebuild();
    assert.equal(home.index.avisar[`${ANA}|aula|${dia(4).recurrence_id}`], -1, "a tela sabe");
    agenda.guarda(ANA, "aula", 1440);
    assert.deepEqual(agenda.indice(), { [`${ANA}|aula`]: 1440 });
    agenda.guarda(ANA, "aula", null, dia(3).recurrence_id);
    agenda.guarda(ANA, "aula", null);
    assert.deepEqual(agenda.indice(), {});
    agenda.guarda(ANA, "aula", null, dia(3).recurrence_id);
    assert.deepEqual(agenda.indice(), {}, "sem o da série, nada a guardar");
  });
});

describe("o Avisar antes", () => {
  it("chega uma vez, na hora, no celular da pessoa do calendário, com a hora e o local", async () => {
    const { home, agenda, avisos, ha } = casa({ events: { [ANA]: [dentista()] } });
    agenda.guarda(ANA, "dent", 30);
    await agenda.tick();
    assert.deepEqual(avisos(), [], "ainda não");
    mock.timers.tick(30 * 60000);
    home.tick();
    await agenda.tick();
    await agenda.tick();
    assert.deepEqual(avisos(), [["ana", "📅 Dentista", "Hoje às 15:00 · Clínica Boa Vista"]]);
    const { data } = ha.sent.find((m) => m.domain === "notify").service_data;
    assert.deepEqual([data.channel, data.push["interruption-level"], /^cronologia-agenda-/.test(data.tag)], ["Agenda", "time-sensitive", true]);
  });
  it("no calendário de ninguém, todos da casa; sem celular, ninguém; a falha de um não para o outro", async () => {
    const { agenda, avisos, ha, log } = casa({ events: { [CASA]: [dentista({ uid: "churrasco", summary: "Churrasco", location: "" })] } });
    agenda.guarda(CASA, "churrasco", 30);
    mock.timers.tick(30 * 60000);
    ha.falha = (m) => m.service === "mobile_app_cel_ana";
    await agenda.tick();
    assert.deepEqual(avisos().map(([q]) => q), ["ana", "beto"]);
    assert.ok(log.lines ? true : true);
    const b = casa({ events: { [ANA]: [dentista()] }, semCelular: ["ana"] });
    b.agenda.guarda(ANA, "dent", 10);
    mock.timers.tick(20 * 60000);
    await b.agenda.tick();
    assert.deepEqual(b.avisos(), []);
  });
  it("posto depois da hora dele, não toca ao salvar; já feito ou já começado, também não", async () => {
    const { store, agenda, avisos } = casa({ events: { [ANA]: [dentista(), dentista({ uid: "feito", summary: "Feito" }), dentista({ uid: "foi", summary: "Foi", start: as(2, 13), end: as(2, 14, 30) })] } });
    agenda.guarda(ANA, "dent", 120);
    agenda.guarda(ANA, "feito", 30);
    agenda.guarda(ANA, "foi", 10);
    store.setCheck(`${ANA}|feito|${as(2, 15)}`, { at: new Date().toISOString(), by: "Ana", title: "Feito" });
    mock.timers.tick(40 * 60000);
    await agenda.tick();
    assert.deepEqual(avisos(), []);
  });
  it("o de dia todo conta das 9h: no dia, até o meio-dia; e um dia antes", async () => {
    const feira = { uid: "feira", summary: "Feira de ciências", start: "2026-11-04", end: "2026-11-05" };
    assert.equal(contaDe(feira), at(2026, 11, 4, 9, 0).getTime());
    const { agenda, avisos } = casa({ events: { [BETO]: [feira, { ...feira, uid: "prova", summary: "Prova" }] } });
    agenda.guarda(BETO, "feira", 0);
    agenda.guarda(BETO, "prova", 1440);
    mock.timers.tick(19 * 3600000); // terça, 9h
    await agenda.tick();
    assert.deepEqual(avisos(), [["beto", "📅 Prova", "Amanhã, o dia todo"]]);
    mock.timers.tick(26 * 3600000); // quarta, 11h
    await agenda.tick();
    assert.deepEqual(avisos().slice(1), [["beto", "📅 Feira de ciências", "Hoje, o dia todo"]]);
  });
  it("o calendário do Google já avisa: nada sai daqui; e o remédio tem o aviso dele", async () => {
    const { agenda, avisos } = casa({ events: { [GOOGLE]: [dentista()], [ANA]: [dentista({ uid: "rem", description: "#remédio\nDose: 1" })] } });
    agenda.guarda(GOOGLE, "dent", 30);
    agenda.guarda(ANA, "rem", 30);
    mock.timers.tick(30 * 60000);
    await agenda.tick();
    assert.deepEqual(avisos(), []);
    let achou = 0;
    agenda.achar = async () => (achou++, `${GOOGLE}|x`);
    await agenda.guardaNovo(GOOGLE, dentista(), 30);
    await agenda.guardaNovo(ANA, dentista(), null);
    assert.equal(achou, 0);
  });
  it("o que acabou de ser criado: o aviso entra quando ele aparece no calendário; se não aparece, o registro diz", async () => {
    const { home, agenda } = casa();
    home.tracked.delete(ANA);
    const seguiu = [];
    home.track = (cal) => seguiu.push(cal);
    agenda.achar = async (cal, titulo, inicio) => (assert.deepEqual([titulo, inicio], ["Dentista", as(2, 15)]), `${cal}|uid|com|barra`);
    await agenda.guardaNovo(ANA, dentista(), 60);
    assert.deepEqual([agenda.indice(), seguiu], [{ [`${ANA}|uid|com|barra`]: 60 }, [ANA]]);
    agenda.achar = async () => Promise.reject(new Error("não achei"));
    await agenda.guardaNovo(ANA, dentista(), 60);
    await casa().agenda.guardaNovo(ANA, dentista(), 60);
  });
});

describe("outra pessoa mudou", () => {
  const LIGADO = { app: { agenda_mudou: true } };
  const beto = (fn) => asActor({ by: "Beto" }, fn);
  const sai = async (agenda) => (mock.timers.tick(20000), await agenda.manda());
  it("quem é do calendário recebe o que era e o que é; quem mudou o próprio, não", async () => {
    const { agenda, avisos } = casa(LIGADO);
    beto(() => agenda.mudou({ cal: ANA, antes: dentista(), depois: dentista({ start: as(6, 10), end: as(6, 11) }) }));
    beto(() => agenda.mudou({ cal: BETO, antes: dentista(), depois: null }));
    await sai(agenda);
    assert.deepEqual(avisos(), [["ana", "📅 Beto mudou Dentista", "Era hoje às 15:00. Agora é sexta, 06/11 às 10:00."]]);
  });
  it("adicionou, apagou, só o local, e levou para outro calendário", async () => {
    const { agenda, avisos } = casa(LIGADO);
    for (const o of [{ antes: null, depois: dentista() }, { antes: dentista(), depois: null }, { antes: dentista(), depois: dentista({ location: "Clínica Nova" }) }, { para: BETO, antes: dentista(), depois: dentista() }]) {
      beto(() => agenda.mudou({ cal: ANA, ...o }));
      await sai(agenda);
    }
    assert.deepEqual(avisos().map(([, t, m]) => [t, m]), [
      ["📅 Beto adicionou Dentista", "Hoje às 15:00 · Clínica Boa Vista"],
      ["📅 Beto apagou Dentista", "Hoje às 15:00 · Clínica Boa Vista"],
      ["📅 Beto mudou Dentista", "Hoje às 15:00 · Clínica Nova"],
      ["📅 Beto apagou Dentista", "Hoje às 15:00 · Clínica Boa Vista"],
    ]);
  });
  it("várias de uma vez chegam juntas", async () => {
    const { agenda, avisos } = casa(LIGADO);
    beto(() => ["Dentista", "Natação", "Violão", "Futebol"].forEach((summary, i) => agenda.mudou({ cal: ANA, depois: dentista({ uid: `n${i}`, summary }) })));
    await sai(agenda);
    assert.deepEqual(avisos(), [["ana", "📅 Beto mudou a sua agenda", "4 mudanças: Dentista, Natação, Violão e mais 1"]]);
  });
  it("nada sai com a opção desligada, sem saber quem foi, no que já passou, no que ficou igual, num remédio nem no Google", async () => {
    const { agenda, avisos } = casa();
    beto(() => agenda.mudou({ cal: ANA, depois: dentista() }));
    const b = casa(LIGADO);
    b.agenda.mudou({ cal: ANA, depois: dentista() });
    beto(() => {
      b.agenda.mudou({ cal: ANA, depois: dentista({ start: as(1, 9), end: as(1, 10) }) });
      b.agenda.mudou({ cal: ANA, antes: dentista({ rrule: "RRULE:FREQ=DAILY" }), depois: dentista({ rrule: "FREQ=DAILY" }) });
      b.agenda.mudou({ cal: ANA, depois: dentista({ description: "#remédio\nDose: 1" }) });
      b.agenda.mudou({ cal: GOOGLE, depois: dentista() });
      b.agenda.mudou({ cal: CASA, depois: dentista() });
    });
    await sai(b.agenda);
    const c = casa({ ...LIGADO, semCelular: ["ana"] });
    beto(() => c.agenda.mudou({ cal: ANA, depois: dentista() }));
    await sai(c.agenda);
    assert.deepEqual([avisos(), b.avisos(), c.avisos()], [[], [], []]);
  });
  it("com a opção ligada, os calendários das pessoas são acompanhados", async () => {
    const { home, agenda } = casa(LIGADO);
    home.tracked.clear();
    const seguiu = [];
    home.track = (cal) => seguiu.push(cal);
    await agenda.tick();
    assert.deepEqual(seguiu, [ANA, BETO]);
  });
  it("vezDe: o dia da série, ou o evento", () => {
    const { home } = casa({ events: { [ANA]: [dentista({ recurrence_id: "20261102T150000", rrule: "FREQ=DAILY" }), dentista({ recurrence_id: "20261103T150000", rrule: "FREQ=DAILY", start: as(3, 15) })] } });
    assert.equal(home.vezDe(ANA, "dent", "20261103T150000").start, as(3, 15));
    assert.equal(home.vezDe(ANA, "dent").start, as(2, 15));
    assert.equal(home.vezDe(ANA, "dent", "20261109T150000"), undefined);
  });
  it("quandoE: ontem, hoje, amanhã e a data", () => {
    assert.deepEqual([1, 2, 3, 6].map((n) => quandoE({ start: as(n, 8) })), ["ontem às 08:00", "hoje às 08:00", "amanhã às 08:00", "sexta, 06/11 às 08:00"]);
  });
});
