// tests/ui: 1.96.0, a routine that comes back N days after done whose event stayed on the day it was done (the calendar
// did not move it): Agora says "venceu ontem", so the calendar shows it on that day too, to do; done today, it is done
// there. Names invented.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fakeApi, hostOf } from "../_lit.mjs";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TituloDataMixin } from "../../frontend/src/titulo-data.js";
import { LembrarMixin } from "../../frontend/src/lembrar.js";
import { EtiquetaMixin } from "../../frontend/src/etiqueta-ui.js";
import { FolhaMixin } from "../../frontend/src/folha-ui.js";

const NOW = at(2026, 11, 17, 18);
// Esvaziar lixos: done on the 15th (its "Feito em"), back 1 day after; the event stayed on the 15th
const lixo = (over = {}) => ({
  key: "calendar.casa|u-lixo|2026-11-15", cal: "calendar.casa", uid: "u-lixo", summary: "Esvaziar lixos", allDay: true,
  start: at(2026, 11, 15), end: at(2026, 11, 16), rrule: null,
  raw: { start: "2026-11-15", end: "2026-11-16", summary: "Esvaziar lixos" },
  kind: { kind: "rotina", after: { n: 1, unit: "dias" }, history: ["2026-11-15"], points: 5 }, ...over,
});

class App extends hostOf(ModelsMixin, TituloDataMixin, LembrarMixin, EtiquetaMixin, FolhaMixin) {
  constructor(routines = []) {
    super(fakeApi());
    this._home = { meds: [], routines, bills: [], maint: [], checks: {}, people: [], caregivers: [], gerencia: { ligado: false, contas: [] } };
    this._now = NOW.getTime();
  }
}
const query = (list) => (a, b) => list.filter((e) => e.start < b && e.end > a);
const day = (d) => [at(2026, 11, d), at(2026, 11, d + 1)];

describe("Calendário › a routine that comes back N days after done, stuck on the day it was done", () => {
  it("shows on the day it is due (yesterday, as Agora's venceu ontem), to do; not on the other days", () => {
    const app = new App([{ key: "calendar.casa|u-lixo|2026-11-15", cal: "calendar.casa", uid: "u-lixo", summary: "Esvaziar lixos", after: { n: 1, unit: "dias" }, done: null, late: 1 }]);
    const [a, b] = day(16);
    const out = app._afterDueEvents(a, b, query([lixo()]));
    assert.equal(out.length, 1);
    assert.equal(out[0].summary, "Esvaziar lixos");
    assert.equal(out[0].start.getDate(), 16);
    assert.equal(out[0].afterDue, true);
    assert.equal(app._checkOf(out[0]), null, "to do");
    assert.equal(app._afterDueEvents(...day(15), query([lixo()])).length, 0, "the day it was done has the event itself");
    assert.equal(app._afterDueEvents(...day(17), query([lixo()])).length, 0);
  });
  it("a timed one keeps its time; one the calendar moved (not stuck) is left alone", () => {
    const app = new App();
    const timed = lixo({ allDay: false, start: at(2026, 11, 15, 20), end: at(2026, 11, 15, 20, 30), raw: { start: at(2026, 11, 15, 20).toISOString(), summary: "Esvaziar lixos" } });
    const [e] = app._afterDueEvents(...day(16), query([timed]));
    assert.deepEqual([e.start.getDate(), e.start.getHours(), e.end - e.start], [16, 20, 30 * 60000]);
    const moved = lixo({ start: at(2026, 11, 16), end: at(2026, 11, 17), raw: { start: "2026-11-16", summary: "Esvaziar lixos" } });
    assert.equal(app._afterDueEvents(...day(16), query([moved])).length, 0);
  });
  it("done today in Agora: done there too", () => {
    const done = { by: "Ana", at: NOW.toISOString() };
    const app = new App([{ key: "k", cal: "calendar.casa", summary: "Esvaziar lixos", after: { n: 1, unit: "dias" }, done }]);
    const [e] = app._afterDueEvents(...day(16), query([lixo()]));
    assert.equal(app._checkOf(e), done);
  });
});

// 1.160.2 (o dono: "diz que tá feito mas não mostra como feito na tela de trás"): done here today, the calendar of Home
// Assistant still shows the event where it was (the same start, its "Feito em" without today): it leaves the list, and the
// copy of the day done shows it done, once
describe("Calendário › a routine done here, before the calendar shows it moved", () => {
  const roupa = (over = {}) => lixo({
    key: "calendar.casa|u-roupa|2026-11-17", uid: "u-roupa", summary: "Estender roupa", start: at(2026, 11, 17), end: at(2026, 11, 18),
    raw: { start: "2026-11-17", end: "2026-11-18", summary: "Estender roupa" },
    kind: { kind: "rotina", after: { n: 7, unit: "dias" }, history: ["2026-11-10"], points: 20 }, ...over,
  });
  const feito = (moved = {}) => ({ by: "Ana", at: NOW.toISOString(), kind: "rotina", moved: { cal: "calendar.casa", uid: "u-roupa", start: "2026-11-17", end: "2026-11-18", day: "2026-11-17", summary: "Estender roupa", ...moved } });
  it("the event that did not move yet leaves; the copy of today is done", () => {
    const app = new App();
    app._home.checks = { "calendar.casa|u-roupa|2026-11-17": feito() };
    assert.equal(app._movedStale(roupa()), true);
    const [copy] = app._movedDoneEvents(...day(17));
    assert.equal(copy.summary, "Estender roupa");
    assert.ok(app._checkOf(copy), "done");
  });
  it("1.222.0: a mesma rotina da mesma pessoa em outro cômodo (ou equipamento) não é ela", () => {
    const app = new App();
    const suite = { uid: "u-velho", recreated: true, who: "Ana", onde: "suite" };
    app._home.checks = { k: feito(suite) };
    const k = (mais) => ({ kind: { kind: "rotina", who: "Ana", after: { n: 7, unit: "dias" }, history: [], points: 20, ...mais } });
    assert.equal(app._movedStale(roupa(k({ rooms: ["Suíte"] }))), true);
    assert.equal(app._movedStale(roupa(k({ rooms: ["Lavabo"] }))), false);
    assert.equal(app._movedStale(roupa(k({ rooms: ["Suíte"], equips: ["Aspirador"] }))), false);
    // a linha do Agora dela, quando o evento ainda não é o da lista: a do mesmo cômodo
    const linha = (key, comodo) => ({ key, cal: "calendar.casa", uid: `u-${key}`, summary: "Estender roupa", who: "Ana", after: { n: 7, unit: "dias" }, done: { by: "Ana" }, description: `#rotina\nQuem faz: Ana\nCômodo: ${comodo}\nVolta: 7 dias depois de feita` });
    app._home.routines = [linha("k1", "Lavabo"), linha("k2", "Suíte")];
    assert.equal(app._linhaDela(roupa(k({ rooms: ["Suíte"] }))).key, "k2");
    assert.equal(app._linhaDela(roupa(k({ rooms: ["Varanda"] }))), null);
    // Feito em parte dos dois no mesmo dia: cada um a sua linha; as duas partes do mesmo, uma linha só (a última)
    const parte = (moved, hora) => ({ ...feito({ ...suite, ...moved }), at: `2026-11-17T${hora}:00.000Z`, part: { frac: 0.25, entry: hora, id: "x" } });
    app._home.checks = { a: parte({ uid: "s1" }, "12:00"), b: parte({ uid: "s2" }, "13:00"), c: parte({ uid: "l1", onde: "lavabo" }, "14:00") };
    assert.deepEqual(app._movedDoneEvents(...day(17)).map((e) => [e.key, e.movedDone.onde]), [["b", "suite"], ["c", "lavabo"]]);
  });

  it("one recreated (Google) by its name; one already moved, stuck with today in its history, or not done stays", () => {
    const app = new App();
    app._home.checks = { k: feito({ uid: "u-velho", recreated: true }) };
    assert.equal(app._movedStale(roupa()), true, "recreated: by the name");
    app._home.checks = { k: feito() };
    assert.equal(app._movedStale(roupa({ start: at(2026, 11, 24), raw: { start: "2026-11-24", summary: "Estender roupa" } })), false, "moved");
    assert.equal(app._movedStale(roupa({ kind: { kind: "rotina", after: { n: 7, unit: "dias" }, history: ["2026-11-17"], points: 20 } })), false, "stuck: the event shows it");
    assert.equal(app._movedStale(roupa({ rrule: "FREQ=WEEKLY" })), false, "fixed days");
    // 1.221.0: a manutenção feita também deixa a marcação; ela não é uma rotina feita no calendário nem esconde a rotina
    const [chave, marca] = Object.entries(app._ix().checks)[0];
    app._ix().checks = { [chave]: { ...marca, kind: "manutencao" } };
    assert.equal(app._movedStale(roupa()), false);
    assert.deepEqual(app._movedDoneEvents(...day(17)), []);
    app._ix().checks = { [chave]: marca };
    app._home.checks = {};
    assert.equal(app._movedStale(roupa()), false, "not done");
  });
});
