// buildIndex: what the Agora screen shows (doses, chores, bills, maintenance) and
// the catalog of Mais › Rotinas, always with a fixed `now`.
import { at, isoLocal, addDaysYmd } from "./helpers.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildIndex, occurrenceKey, buildDescription, afterStuck, afterCopies, mesmaCoisa, recriadaDe, outraVez, medsList, parseKind, umaVezPassadas } from "../cronologia/rootfs/app/lib/kinds.js";

const NOW = at(2026, 11, 2, 14, 0).getTime(); // Monday, 14:00 (afternoon)
const TODAY = "2026-11-02";
const CAL = "calendar.casa";

/** An all-day occurrence on `day` (+ days). */
const allDay = (summary, day, description, extra = {}) => ({ cal: CAL, raw: { uid: extra.uid || `u-${summary}`, summary, start: day, end: addDaysYmd(day, extra.days || 1), description, ...extra.raw } });
/** A timed occurrence. */
const timed = (summary, start, minutes, description, extra = {}) => ({ cal: extra.cal || CAL, raw: { uid: extra.uid || `u-${summary}`, summary, start: isoLocal(start), end: isoLocal(new Date(start.getTime() + minutes * 60000)), description, ...extra.raw } });
const keyOf = (o) => occurrenceKey(o.cal, o.raw);
const check = (atDate, extra = {}) => ({ at: atDate.toISOString(), by: "Davi", kind: "", ...extra });
const index = (occurrences, opts = {}) => buildIndex({ occurrences, now: NOW, ...opts });

const MED = (who = "Aurora", extra = "") => `#remédio\nDose: 1 comprimido\nQuem toma: ${who}${extra}`;

describe("buildIndex: today's doses", () => {
  const d9 = timed("Cálcio", at(2026, 11, 2, 9), 15, MED());
  const d1345 = timed("Losartana", at(2026, 11, 2, 13, 45), 15, MED("Davi"));
  const d1330 = timed("Vitamina D", at(2026, 11, 2, 13, 30), 15, MED("Davi"));
  const d20 = timed("Ômega 3", at(2026, 11, 2, 20), 15, MED("Davi"));
  const d8 = timed("DPrev", at(2026, 11, 2, 8), 15, MED());
  const yesterday = timed("Ontem", at(2026, 11, 1, 20), 15, MED());
  const tomorrow = timed("Amanhã", at(2026, 11, 3, 8), 15, MED());

  it("states: depois, agora (inside the late window), atrasado, tomado", () => {
    const taken = check(at(2026, 11, 2, 8, 5), { kind: "remedio" });
    const ix = index([d9, d1345, d1330, d20, d8, yesterday, tomorrow], { checks: { [keyOf(d8)]: taken } });
    const by = Object.fromEntries(ix.meds.map((m) => [m.summary, m]));
    assert.deepEqual(Object.keys(by).sort(), ["DPrev", "Losartana", "Cálcio", "Vitamina D", "Ômega 3"].sort(), "only today's doses");
    assert.equal(by.Cálcio.state, "atrasado");
    assert.equal(by.Cálcio.late_min, 300);
    assert.equal(by.Losartana.state, "agora");
    assert.equal(by.Losartana.late_min, 15);
    // exactly at the end of the 30 min window it is late
    assert.equal(by["Vitamina D"].state, "atrasado");
    assert.equal(by["Vitamina D"].late_min, 30);
    assert.equal(by["Ômega 3"].state, "depois");
    assert.equal(by["Ômega 3"].late_min, 0);
    assert.equal(by.DPrev.state, "tomado");
    assert.deepEqual(by.DPrev.taken, taken);
    assert.equal(by.DPrev.late_min, 0);
    assert.equal(by.Cálcio.taken, null);
  });
  it("1.58.0: a dose skipped (Pular) is pulado, not late", () => {
    const skipped = check(at(2026, 11, 2, 9, 5), { kind: "remedio", skipped: true });
    const ix = index([d9], { checks: { [keyOf(d9)]: skipped } });
    assert.equal(ix.meds[0].state, "pulado");
    assert.deepEqual(ix.meds[0].taken, skipped);
    assert.equal(ix.meds[0].late_min, 0);
  });
  it("sorted by time, then name", () => {
    const twin = timed("Atenolol", at(2026, 11, 2, 9), 15, MED());
    const ix = index([d20, d9, twin, d8]);
    assert.deepEqual(
      ix.meds.map((m) => m.summary),
      ["DPrev", "Atenolol", "Cálcio", "Ômega 3"],
    );
  });
  it("the late window comes from the settings (60 min: 13:30 is still agora)", () => {
    const ix = index([d1330], { late: 60 });
    assert.equal(ix.meds[0].state, "agora");
    assert.equal(ix.late, 60);
  });
  it("late 0 (no late alert) still uses a 30 min window on screen", () => {
    const ix = index([d1345, d1330], { late: 0 });
    assert.equal(ix.late, 30);
    assert.deepEqual(
      ix.meds.map((m) => m.state),
      ["atrasado", "agora"],
    );
  });
  it("fields: dose, who, time, alert (model and settings), whether a phone gets it (no device), key", () => {
    const off = timed("Magnésio", at(2026, 11, 2, 19), 15, MED("Mimi", "\nAviso no celular: não\nMeio comprimido"));
    const ix = index([d9, off], { reach: (who) => who === "Aurora" });
    const [a, b] = ix.meds;
    assert.equal(a.dose, "1 comprimido");
    assert.equal(a.who, "Aurora");
    assert.equal(a.time, "09:00");
    assert.equal(a.alert, true);
    assert.equal(a.phone, true);
    assert.equal(a.key, keyOf(d9));
    assert.equal(a.kind, "remedio");
    assert.equal(a.allDay, false);
    assert.equal(b.alert, false);
    assert.equal(b.phone, false);
    assert.equal(b.notes, "Meio comprimido");
    const silent = index([d9], { alertsOn: false });
    assert.equal(silent.meds[0].alert, false, "alerts turned off in Mais › Avisos");
  });
  it("an all-day dose has no time", () => {
    const ix = index([allDay("Probiótico", TODAY, MED())]);
    assert.equal(ix.meds.length, 1);
    assert.equal(ix.meds[0].time, "");
    assert.equal(ix.meds[0].allDay, true);
  });
  it("names collects who takes / does, once each", () => {
    const ix = index([d9, d8, d1345, allDay("Lixo", TODAY, "#rotina\nQuem faz: Davi"), allDay("Sem dono", TODAY, "#rotina")]);
    assert.deepEqual(ix.names.sort(), ["Aurora", "Davi"]);
  });
  it("plain events (no model) are left out entirely", () => {
    const ix = index([timed("Reunião", at(2026, 11, 2, 15), 60, "Pauta: orçamento")]);
    for (const k of ["meds", "routines", "bills", "maint", "catalog"]) assert.equal(ix[k].length, 0, k);
  });
  it("precomputed k and key on the occurrence are used as given", () => {
    const o = { ...d9, k: { kind: "remedio", dose: "2", who: "X", alert: true, notes: "" }, key: "custom-key" };
    const ix = index([o]);
    assert.equal(ix.meds[0].key, "custom-key");
    assert.equal(ix.meds[0].dose, "2");
  });
});

describe("buildIndex: routines of the calendar (today and yesterday's not done)", () => {
  const R = (who = "Davi", extra = "") => `#rotina\nQuem faz: ${who}\nPontos: 5${extra}`;
  const today = allDay("Regar as plantas", TODAY, R());
  const yest = allDay("Lavar a louça", "2026-11-01", R("Aurora"), { uid: "u-louca-1" });
  const yestDone = allDay("Varrer", "2026-11-01", R(), { uid: "u-varrer" });
  const twoDays = allDay("Antiga", "2026-10-31", R(), { raw: { rrule: "FREQ=DAILY", recurrence_id: "20261031" } });
  const tomorrow = allDay("Amanhã", "2026-11-03", R());
  const evening = timed("Tirar o lixo", at(2026, 11, 2, 19), 15, R("Aurora", "\nPeríodo: Noite"));
  const morning = timed("Café", at(2026, 11, 2, 7), 15, R());

  it("today's and yesterday's open ones; not yesterday's done, nor older, nor tomorrow", () => {
    const ix = index([today, yest, yestDone, twoDays, tomorrow, evening], { checks: { [keyOf(yestDone)]: check(at(2026, 11, 1, 20)) } });
    const names = ix.routines.map((r) => r.summary);
    assert.deepEqual(names.sort(), ["Lavar a louça", "Regar as plantas", "Tirar o lixo"].sort());
    const y = ix.routines.find((r) => r.summary === "Lavar a louça");
    assert.equal(y.yesterday, true);
    assert.equal(y.done, null);
    assert.equal(ix.routines.find((r) => r.summary === "Regar as plantas").yesterday, false);
  });
  it("a skipped one from yesterday is not shown again", () => {
    const ix = index([yest], { checks: { [keyOf(yest)]: check(at(2026, 11, 1, 22), { skipped: true }) } });
    assert.equal(ix.routines.length, 0);
  });
  it("done today keeps its check; fields from the model", () => {
    const c = check(at(2026, 11, 2, 9), { kind: "rotina" });
    const ix = index([today, evening], { checks: { [keyOf(today)]: c } });
    const t = ix.routines.find((r) => r.summary === "Regar as plantas");
    assert.deepEqual(t.done, c);
    assert.equal(t.points, 5);
    assert.equal(t.who, "Davi");
    assert.equal(t.time, "");
    const e = ix.routines.find((r) => r.summary === "Tirar o lixo");
    assert.equal(e.time, "19:00");
    assert.equal(e.period, "noite");
    assert.equal(e.done, null);
  });
  it("order: behind first (yesterday), then any time (all-day), then by time", () => {
    const ix = index([evening, morning, today, yest]);
    assert.deepEqual(
      ix.routines.map((r) => r.summary),
      ["Lavar a louça", "Regar as plantas", "Café", "Tirar o lixo"],
    );
  });
  it("a timed routine that crossed midnight into today is today's", () => {
    const late = timed("Ronda", at(2026, 11, 1, 23, 30), 60, R());
    const ix = index([late]);
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].yesterday, false);
  });
  it("a repeating routine with Volta is treated as a calendar routine", () => {
    const o = allDay("Repete", TODAY, "#rotina\nVolta: 2 dias depois de feita", { raw: { rrule: "FREQ=DAILY", recurrence_id: "20261102" } });
    const ix = index([o]);
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].yesterday, false);
    assert.equal("late" in ix.routines[0], false);
  });
});

describe("buildIndex: routines that come back N days after done", () => {
  const AFTER = (extra = "") => `#rotina\nQuem faz: Davi\nPontos: 10\nVolta: 2 dias depois de feita\nFeito em: 30/10/2026${extra}`;
  const due = (day, extra) => allDay("Arrumar a cama", day, AFTER(), extra);

  it("due today: pending, not late, next = its date, history read", () => {
    const ix = index([due(TODAY)]);
    assert.equal(ix.routines.length, 1);
    const r = ix.routines[0];
    assert.equal(r.done, null);
    assert.equal(r.late, 0);
    assert.equal(r.next, TODAY);
    assert.deepEqual(r.after, { n: 2, unit: "dias" });
    assert.deepEqual(r.history, ["2026-10-30"]);
    assert.equal(r.yesterday, false);
    assert.equal(r.points, 10);
  });
  it("late ones stay until done, with the days late", () => {
    // (last done before its date: one done on its own date would count from that day, 1.86.0)
    const ix = index([allDay("Arrumar a cama", "2026-10-30", AFTER().replace("30/10/2026", "28/10/2026"))]);
    assert.equal(ix.routines[0].late, 3);
    assert.equal(ix.routines[0].done, null);
  });
  it("a timed one late since yesterday counts 1 day", () => {
    const o = timed("Regar", at(2026, 11, 1, 7), 30, AFTER());
    const ix = index([o]);
    assert.equal(ix.routines[0].late, 1);
    assert.equal(ix.routines[0].next, "2026-11-01");
    assert.equal(ix.routines[0].time, "07:00");
  });
  it("1.59.0: a routine paused for the vacation (two series: until the day before, and from the day back) is one line", () => {
    const D = "#rotina\nPontos: 5";
    const old = (day) => allDay("Lavar a louça", day, D, { uid: "a", raw: { rrule: "FREQ=DAILY;UNTIL=20261104", recurrence_id: day.replace(/-/g, "") } });
    const fresh = (day) => allDay("Lavar a louça", day, D, { uid: "b", raw: { rrule: "FREQ=DAILY", recurrence_id: day.replace(/-/g, "") } });
    const other = allDay("Lavar a louça", "2026-11-03", D, { uid: "c", raw: { rrule: "FREQ=WEEKLY", recurrence_id: "20261103" } });
    let ix = index([old(TODAY), old("2026-11-03"), old("2026-11-04"), fresh("2026-11-09"), fresh("2026-11-10")]);
    assert.deepEqual(ix.catalog.map((c) => [c.uid, c.next]), [["a", TODAY]], "before the vacation: the old one, with today");
    ix = index([fresh("2026-11-09"), old(TODAY)].reverse());
    assert.deepEqual(ix.catalog.map((c) => [c.uid, c.next]), [["a", TODAY]], "in any order");
    ix = index([fresh("2026-11-09"), other]);
    assert.equal(ix.catalog.length, 2, "two routines of the same name without an end: both");
  });
  it("a future one is not in today's list (but is in the catalog)", () => {
    const ix = index([due("2026-11-05")]);
    assert.equal(ix.routines.length, 0);
    assert.equal(ix.catalog.length, 1);
    assert.equal(ix.catalog[0].next, "2026-11-05");
    assert.equal(ix.catalog[0].late, false);
  });
  it("done today: the moved event shows as done, with the key of the check (for Desfazer)", () => {
    const before = due(TODAY);
    const moved = due("2026-11-04"); // same uid, now on its next date
    const ck = keyOf(before);
    const c = check(at(2026, 11, 2, 9), { kind: "rotina", moved: { cal: CAL, uid: before.raw.uid, start: TODAY, end: "2026-11-03", day: TODAY } });
    const ix = index([moved], { checks: { [ck]: c } });
    assert.equal(ix.routines.length, 1);
    const r = ix.routines[0];
    assert.equal(r.key, ck);
    assert.deepEqual(r.done, c);
    assert.equal(r.late, 0);
    assert.equal(r.next, "2026-11-04");
  });
  it("done yesterday: the moved event is not today's anymore", () => {
    const before = due("2026-11-01");
    const moved = due("2026-11-03");
    const c = check(at(2026, 11, 1, 21), { moved: { cal: CAL, uid: before.raw.uid, day: "2026-11-01" } });
    const ix = index([moved], { checks: { [keyOf(before)]: c } });
    assert.equal(ix.routines.length, 0);
  });
  it("recreated on a calendar that can't change events: found by its name", () => {
    const before = due(TODAY, { uid: "old-uid" });
    const moved = due("2026-11-04", { uid: "new-uid" });
    const c = check(at(2026, 11, 2, 9), { moved: { cal: CAL, uid: "old-uid", day: TODAY, summary: "Arrumar a cama", recreated: true } });
    const ix = index([moved], { checks: { [keyOf(before)]: c } });
    assert.equal(ix.routines.length, 1);
    assert.deepEqual(ix.routines[0].done, c);
  });
  // 1.86.0: an event the calendar left on the day it was done (its "Feito em" already has that day)
  const STUCK = (h) => `#rotina\nPontos: 5\nVolta: 1 dia depois de feita\nFeito em: ${h}`;
  it("left on today with today in its history: done today (by the check), next tomorrow", () => {
    const stuck = allDay("Esvaziar lixos", TODAY, STUCK("02/11/2026, 25/10/2026"), { uid: "stuck" });
    const c = check(at(2026, 11, 2, 9), { kind: "rotina", moved: { cal: CAL, uid: "old-uid", day: TODAY, summary: "Esvaziar lixos", recreated: true } });
    const ix = index([stuck], { checks: { "calendar.casa|old-uid|2026-10-26": c } });
    assert.equal(ix.routines.length, 1);
    assert.deepEqual(ix.routines[0].done, c);
    assert.equal(ix.routines[0].next, "2026-11-03");
  });
  it("left on today, no check: done by its history", () => {
    const ix = index([allDay("Esvaziar lixos", TODAY, STUCK("02/11/2026"), { uid: "stuck" })]);
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].done.by, "");
    assert.equal(ix.routines[0].late, 0);
  });
  it("left yesterday on the day it was done: today's, not late (1 day after)", () => {
    const ix = index([allDay("Esvaziar lixos", "2026-11-01", STUCK("01/11/2026"), { uid: "stuck" })]);
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].done, null);
    assert.equal(ix.routines[0].late, 0);
    assert.equal(ix.routines[0].next, TODAY);
  });
  it("left on today and also on its next date: one routine, the later one", () => {
    const stuck = allDay("Esvaziar lixos", TODAY, STUCK("02/11/2026"), { uid: "stuck" });
    const next = allDay("Esvaziar lixos", "2026-11-03", STUCK("02/11/2026"), { uid: "next" });
    const c = check(at(2026, 11, 2, 9), { kind: "rotina", moved: { cal: CAL, uid: "old-uid", day: TODAY, summary: "Esvaziar lixos", recreated: true } });
    const ix = index([stuck, next], { checks: { k: c } });
    assert.deepEqual(ix.routines.map((r) => [r.uid, !!r.done]), [["next", true]]);
    assert.deepEqual(ix.catalog.map((r) => r.uid), ["next"]);
  });
  it("two routines of the same name done on different days are both kept", () => {
    const a = allDay("Regar", TODAY, STUCK("01/11/2026"), { uid: "a", raw: { description: STUCK("01/11/2026").replace("Pontos: 5", "Quem faz: Davi") } });
    const b = allDay("Regar", "2026-11-03", STUCK("02/11/2026"), { uid: "b" });
    const ix = index([a, b]);
    assert.equal(ix.catalog.length, 2);
  });
  it("afterStuck: only a routine that comes back after done, on or before its last day done", () => {
    const k = (h) => ({ kind: "rotina", after: { n: 1, unit: "dias" }, history: h });
    assert.equal(afterStuck({ start: TODAY }, k([TODAY])), TODAY);
    assert.equal(afterStuck({ start: "2026-11-01" }, k([TODAY])), TODAY);
    assert.equal(afterStuck({ start: "2026-11-03" }, k([TODAY])), "");
    assert.equal(afterStuck({ start: TODAY }, k([])), "");
    assert.equal(afterStuck({ start: isoLocal(at(2026, 11, 2, 7)) }, k([TODAY])), TODAY);
    assert.equal(afterStuck({ start: TODAY, rrule: "FREQ=DAILY" }, k([TODAY])), "");
    assert.equal(afterStuck({ start: TODAY }, { kind: "manutencao", every: { n: 1, unit: "dias" }, history: [TODAY] }), "");
    assert.equal(afterStuck({ start: TODAY }, null), "");
  });
  it("a recreated check does not match another calendar with the same name", () => {
    const moved = { ...due("2026-11-04", { uid: "new-uid" }), cal: "calendar.outro" };
    const c = check(at(2026, 11, 2, 9), { moved: { cal: CAL, uid: "old-uid", day: TODAY, summary: "Arrumar a cama", recreated: true } });
    const ix = index([moved], { checks: { k: c } });
    assert.equal(ix.routines.length, 0);
  });
  it("skipped today and its next time is today (yesterday's with 1 day): still to do", () => {
    const before = allDay("Cama", "2026-11-01", "#rotina\nVolta: 1 dia depois de feita");
    const moved = allDay("Cama", TODAY, "#rotina\nVolta: 1 dia depois de feita");
    const c = check(at(2026, 11, 2, 8), { skipped: true, moved: { cal: CAL, uid: before.raw.uid, day: TODAY } });
    const ix = index([moved], { checks: { [keyOf(before)]: c } });
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].done, null);
    assert.equal(ix.routines[0].late, 0);
    assert.equal(ix.routines[0].key, keyOf(moved));
  });
  it("skipped today to a later day: shown as skipped (done with skipped)", () => {
    const before = due(TODAY);
    const moved = due("2026-11-04");
    const c = check(at(2026, 11, 2, 8), { skipped: true, moved: { cal: CAL, uid: before.raw.uid, day: TODAY } });
    const ix = index([moved], { checks: { [keyOf(before)]: c } });
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.routines[0].done.skipped, true);
  });
  it("one item per event even if the calendar sends it twice", () => {
    const ix = index([due(TODAY), due(TODAY)]);
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.catalog.length, 1);
  });
  it("late after-routines come before today's in the order", () => {
    const late = allDay("Atrasada", "2026-10-31", AFTER(), { uid: "late" });
    const plain = allDay("Hoje", TODAY, "#rotina", { uid: "plain" });
    const ix = index([plain, late]);
    assert.deepEqual(
      ix.routines.map((r) => r.summary),
      ["Atrasada", "Hoje"],
    );
  });
});

describe("buildIndex: bills", () => {
  const C = (v = "R$ 119,90") => `#conta\nValor: ${v}`;
  const bill = (summary, day) => allDay(summary, day, C(), { uid: `b-${summary}` });

  it("open ones from the last 2 months up to the next 8 days", () => {
    const ix = index([bill("Antiga", "2026-08-31"), bill("Atrasada", "2026-10-23"), bill("Hoje", TODAY), bill("Em 8 dias", "2026-11-10"), bill("Em 9 dias", "2026-11-11")]);
    assert.deepEqual(
      ix.bills.map((b) => b.summary),
      ["Atrasada", "Hoje", "Em 8 dias"],
    );
    const [late, today, soon] = ix.bills;
    assert.equal(late.overdue, true);
    assert.equal(today.overdue, false);
    assert.equal(soon.overdue, false);
    assert.equal(today.value, 119.9);
    assert.equal(today.due, TODAY);
    assert.equal(today.paid, null);
  });
  it("the 62-day boundary", () => {
    const ix = index([bill("62", addDaysYmd(TODAY, -62)), bill("63", addDaysYmd(TODAY, -63))]);
    assert.deepEqual(
      ix.bills.map((b) => b.summary),
      ["62"],
    );
  });
  it("paid before today: only the ones due from yesterday on", () => {
    const a = bill("Paga ontem, vencia ontem", "2026-11-01");
    const b = bill("Paga antes, vencia antes", "2026-10-28");
    const c = bill("Paga antes, vence amanhã", "2026-11-03");
    const paid = check(at(2026, 10, 30, 10), { kind: "conta" });
    const ix = index([a, b, c], { checks: { [keyOf(a)]: paid, [keyOf(b)]: paid, [keyOf(c)]: paid } });
    assert.deepEqual(
      ix.bills.map((x) => x.summary),
      ["Paga ontem, vencia ontem", "Paga antes, vence amanhã"],
    );
    assert.equal(ix.bills[0].overdue, false, "a paid bill is never overdue");
    assert.deepEqual(ix.bills[0].paid, paid);
  });
  it("paid today stays in the list even if it was due weeks ago", () => {
    const a = bill("Paga hoje", "2026-10-12");
    const ix = index([a], { checks: { [keyOf(a)]: check(at(2026, 11, 2, 10, 30)) } });
    assert.equal(ix.bills.length, 1);
    assert.equal(ix.bills[0].overdue, false);
  });
  it("sorted by due date; a timed bill has its day as due", () => {
    const t = timed("Boleto", at(2026, 11, 5, 18), 30, C("50,00"));
    const ix = index([bill("B", "2026-11-04"), t, bill("A", "2026-10-30")]);
    assert.deepEqual(
      ix.bills.map((b) => b.due),
      ["2026-10-30", "2026-11-04", "2026-11-05"],
    );
    assert.equal(ix.bills[2].value, 50);
  });
});

describe("buildIndex: maintenance", () => {
  const M = (every = "6 meses", warn = 7, extra = "") => `#manutenção\nQuem faz: Davi\nA cada: ${every}\nAvisar: ${warn} dias antes\nPontos: 30\nCômodo: Cozinha\nEquipamento: Filtro${extra}`;

  it("one item per event with its cycle, state and fields", () => {
    const o = allDay("Trocar o filtro", "2026-11-07", M());
    const ix = index([o]);
    assert.equal(ix.maint.length, 1);
    const m = ix.maint[0];
    assert.equal(m.due, "2026-11-07");
    assert.equal(m.days, 5);
    assert.equal(m.state, "perto");
    // 1.221.0: o dia dela na agenda, não o começo do ciclo (07/05): a janela aberta pela lista edita a data certa
    assert.deepEqual([m.start, m.end], ["2026-11-07", "2026-11-08"]);
    assert.equal(m.points, 30);
    assert.equal(m.room, "Cozinha");
    assert.equal(m.equip, "Filtro");
    assert.deepEqual([m.rooms, m.equips], [["Cozinha"], ["Filtro"]]);
    assert.deepEqual(m.every, { n: 6, unit: "meses" });
    assert.equal(m.warn, 7);
    assert.equal(m.repeating, false);
    assert.equal(m.canMove, true);
  });
  it("vencida and ok, sorted by days left", () => {
    const ix = index([allDay("Ok", "2027-01-10", M("1 ano", 15), { uid: "a" }), allDay("Vencida", "2026-10-29", M("3 meses", 10), { uid: "b" }), allDay("Perto", "2026-11-04", M(), { uid: "c" })]);
    assert.deepEqual(
      ix.maint.map((m) => [m.summary, m.state, m.days]),
      [
        ["Vencida", "vencida", -4],
        ["Perto", "perto", 2],
        ["Ok", "ok", 69],
      ],
    );
  });
  it("canMove: update, or create + delete; not for read-only calendars", () => {
    const o = allDay("x", "2026-12-01", M());
    for (const [f, want] of [
      [7, true],
      [4, true],
      [3, true],
      [1, false],
      [2, false],
      [0, false],
    ]) {
      assert.equal(index([o], { features: () => f }).maint[0].canMove, want, `features ${f}`);
    }
  });
  it("repeating maintenance: the first occurrence not done", () => {
    const occ = (day) => allDay("Limpar a calha", day, M("1 mês"), { uid: "rep", raw: { rrule: "FREQ=MONTHLY", recurrence_id: day.replace(/-/g, "") } });
    const oct = occ("2026-10-15");
    const nov = occ("2026-11-15");
    const dec = occ("2026-12-15");
    const ix = index([oct, nov, dec], { checks: { [keyOf(oct)]: check(at(2026, 10, 16)) } });
    assert.equal(ix.maint.length, 1);
    assert.equal(ix.maint[0].due, "2026-11-15");
    assert.equal(ix.maint[0].repeating, true);
  });
  it("the same maintenance on two calendars is two items", () => {
    const a = allDay("Filtro", "2026-12-01", M());
    const b = { ...a, cal: "calendar.outro" };
    assert.equal(index([a, b]).maint.length, 2);
  });
});

describe("buildIndex: catalog (Mais › Rotinas)", () => {
  it("one line per series at its next time, sorted by name (pt-BR)", () => {
    const occs = [];
    for (const day of ["2026-11-01", "2026-11-02", "2026-11-03"]) {
      const o = timed("Cálcio", at(...day.split("-").map(Number), 8), 15, MED());
      o.raw.uid = "sert";
      o.raw.recurrence_id = day.replace(/-/g, "");
      o.raw.rrule = "FREQ=DAILY";
      occs.push(o);
    }
    occs.push(allDay("Água das plantas", TODAY, "#rotina\nQuem faz: Davi\nPeríodo: Manhã", { uid: "agua" }));
    occs.push(allDay("Conta de luz", "2026-11-05", "#conta\nValor: 231,40", { uid: "luz" }));
    occs.push(allDay("Filtro", "2027-03-01", "#manutenção\nA cada: 6 meses\nCômodo: Cozinha", { uid: "filtro" }));
    const ix = index(occs);
    assert.deepEqual(
      ix.catalog.map((c) => c.summary),
      ["Água das plantas", "Cálcio", "Conta de luz", "Filtro"],
    );
    const sert = ix.catalog.find((c) => c.summary === "Cálcio");
    assert.equal(sert.next, "2026-11-02", "the first occurrence that has not ended before today");
    assert.equal(sert.time, "08:00");
    assert.equal(sert.alert, true);
    assert.equal(sert.dose, "1 comprimido");
    assert.equal(sert.late, false);
    const agua = ix.catalog.find((c) => c.summary === "Água das plantas");
    assert.equal(agua.period, "manha");
    assert.equal(agua.alert, null, "alert is only for medicines");
    assert.equal(agua.time, "");
    const luz = ix.catalog.find((c) => c.summary === "Conta de luz");
    assert.equal(luz.value, 231.4);
    const filtro = ix.catalog.find((c) => c.summary === "Filtro");
    assert.deepEqual(filtro.every, { n: 6, unit: "meses" });
    assert.equal(filtro.room, "Cozinha");
  });
  it("finished series are left out; moving ones stay, late", () => {
    const oldRoutine = allDay("Pintar a cerca", "2026-10-01", "#rotina", { uid: "cerca", raw: { rrule: "FREQ=DAILY;UNTIL=20261001", recurrence_id: "20261001" } });
    const oldDose = timed("Antibiótico", at(2026, 10, 20, 8), 15, MED(), { uid: "anti" });
    const lateAfter = allDay("Cama", "2026-10-30", "#rotina\nVolta: 2 dias depois de feita", { uid: "cama" });
    const lateMaint = allDay("Calha", "2026-10-01", "#manutenção\nA cada: 1 ano", { uid: "calha" });
    const ix = index([oldRoutine, oldDose, lateAfter, lateMaint]);
    assert.deepEqual(
      ix.catalog.map((c) => [c.summary, c.late]),
      [
        ["Calha", true],
        ["Cama", true],
      ],
    );
  });
  it("bills: an unpaid one from the last 2 months stays (late); paid or older ones go", () => {
    const unpaid = allDay("Internet", "2026-10-20", "#conta\nValor: 119,90", { uid: "net" });
    const paid = allDay("Água", "2026-10-20", "#conta\nValor: 80", { uid: "agua" });
    const old = allDay("IPTU", "2026-08-01", "#conta\nValor: 300", { uid: "iptu" });
    const ix = index([unpaid, paid, old], { checks: { [keyOf(paid)]: check(at(2026, 10, 21)) } });
    assert.deepEqual(
      ix.catalog.map((c) => [c.summary, c.late]),
      [["Internet", true]],
    );
  });
});

describe("buildIndex: a rotina «Só uma vez» que ficou por fazer (1.232.4)", () => {
  const doc = (day = "2026-10-30", extra = {}) => allDay("Buscar o documento", day, "#rotina\nQuem faz: Ana\nPontos: 10", { uid: "doc", ...extra });
  const linha = (ix) => ix.routines.map((r) => [r.summary, r.late, r.yesterday, !!r.done]);

  it("segue atrasada até ser feita, no Agora e em Mais › Rotinas; antes, sumia no segundo dia", () => {
    const ix = index([doc()]);
    assert.deepEqual(linha(ix), [["Buscar o documento", 3, false, false]]);
    assert.equal(ix.routines[0].points, 10);
    assert.deepEqual(ix.catalog.map((c) => [c.summary, c.next, c.late]), [["Buscar o documento", "2026-10-30", true]]);
    assert.deepEqual(linha(index([doc("2026-11-01")])), [["Buscar o documento", 1, true, false]], "a de ontem continua como «ficou de ontem»");
    // com horário, e a de vários dias: conta do último dia
    assert.equal(index([timed("Vistoria", at(2026, 10, 30, 9), 30, "#rotina")]).routines[0].late, 3);
    assert.equal(index([doc("2026-10-28", { days: 4 })]).routines[0].late, 2, "de 28 a 31/10");
    assert.equal("late" in index([doc(TODAY)]).routines[0], false, "no dia dela, nada muda");
  });
  it("feita hoje, aparece feita, com o Desfazer; feita ou pulada antes, não volta", () => {
    const o = doc();
    const hoje = check(at(2026, 11, 2, 9), { kind: "rotina" });
    let ix = index([o], { checks: { [keyOf(o)]: hoje } });
    assert.deepEqual(linha(ix), [["Buscar o documento", 0, false, true]]);
    assert.deepEqual(ix.catalog, []);
    for (const c of [check(at(2026, 10, 31, 9)), check(at(2026, 10, 30, 9), { skipped: true })]) {
      ix = index([o], { checks: { [keyOf(o)]: c } });
      assert.deepEqual([ix.routines, ix.catalog], [[], []]);
    }
  });
  it("feita em parte: o resto segue, com os dias de atraso", () => {
    const o = doc();
    const em = at(2026, 10, 30, 20).toISOString();
    const parts = { [keyOf(o)]: { done: 0.5, list: [{ frac: 0.5, entry: "p", by: "Ana", points: 5, at: em }] } };
    const ix = index([o], { checks: { [keyOf(o)]: { at: em, by: "Ana", kind: "rotina", part: { frac: 0.5, entry: "p", id: keyOf(o) } } }, parts });
    assert.deepEqual([linha(ix), ix.routines[0].part.done], [[["Buscar o documento", 3, false, false]], 0.5]);
    assert.equal(ix.catalog.length, 1);
  });
  it("fica por 62 dias, como a conta", () => {
    assert.equal(index([doc("2026-09-01")]).routines[0].late, 62);
    const velha = index([doc("2026-08-31")]);
    assert.deepEqual([velha.routines, velha.catalog], [[], []]);
  });
  it("desde: as que acabaram antes desse dia não voltam (a de ontem segue como sempre)", () => {
    const occs = [doc("2026-10-26"), doc("2026-10-24", { uid: "doc2", days: 3 }), doc("2026-10-25", { uid: "doc3" })];
    assert.deepEqual(linha(index(occs, { desde: "2026-10-26" })).map((l) => l[1]), [7, 7], "a que acabou em 26/10, também a de vários dias");
    assert.deepEqual(linha(index([doc("2026-11-01")], { desde: TODAY })), [["Buscar o documento", undefined, true, false]]);
  });
  it("só a de uma vez: a vez mudada de uma série e as de um calendário que não diz a repetição seguem como antes", () => {
    const vez = doc("2026-10-30", { raw: { recurrence_id: "20261030" } });
    const semRegra = ["2026-10-29", "2026-10-30", "2026-10-31"].map((d) => doc(d));
    const semUid = doc("2026-10-30", { raw: { uid: undefined } });
    for (const occs of [[vez], semRegra, [semUid]]) assert.deepEqual(index(occs).routines, []);
    // a mesma coisa duas vezes, em dias diferentes, são duas
    assert.equal(index([doc("2026-10-30"), doc("2026-10-31", { uid: "doc2" })]).routines.length, 2);
  });
  it("Pular feriados: no feriado não era para fazer; atrasada, não é cobrada num feriado", () => {
    const pula = (day) => allDay("Buscar o documento", day, "#rotina\nFeriados: pular", { uid: "doc" });
    // NOW é Finados
    assert.deepEqual(index([pula("2026-10-30")]).routines, []);
    assert.equal(index([pula("2026-10-30")], { feriados: false }).routines[0].late, 3);
    const dia4 = at(2026, 11, 4, 10).getTime();
    assert.deepEqual(buildIndex({ occurrences: [pula(TODAY)], now: dia4 }).routines, [], "caiu em Finados");
    assert.equal(buildIndex({ occurrences: [pula("2026-10-30")], now: dia4 }).routines[0].late, 5);
  });
  it("umaVezPassadas: true na que falta, false na marcada hoje", () => {
    const [a, b, c] = [doc("2026-10-30"), doc("2026-10-31", { uid: "b" }), doc("2026-11-01", { uid: "c" })];
    const m = umaVezPassadas({ occurrences: [a, b, c, doc(TODAY, { uid: "d" })], checks: { [keyOf(b)]: check(at(2026, 11, 2, 9)), [keyOf(c)]: check(at(2026, 11, 1, 9)) }, now: NOW });
    assert.deepEqual([...m], [[a.raw, true], [b.raw, false]]);
  });
});

describe("buildIndex: checks and metadata", () => {
  it("keeps only the checks of the last 45 days", () => {
    const checks = { recent: check(at(2026, 10, 1)), old: check(at(2026, 9, 1)) };
    const ix = index([], { checks });
    assert.deepEqual(Object.keys(ix.checks), ["recent"]);
  });
  it("at is the ISO time of now; late defaults to 30", () => {
    const ix = index([]);
    assert.equal(ix.at, new Date(NOW).toISOString());
    assert.equal(ix.late, 30);
    assert.deepEqual(ix.names, []);
  });
  it("base fields of an item carry the event (uid, recurrence, rrule, location, description)", () => {
    const o = timed("Cálcio", at(2026, 11, 2, 9), 15, MED(), { raw: { recurrence_id: "20261102T090000", rrule: "FREQ=DAILY", location: "Casa" } });
    const m = index([o]).meds[0];
    assert.equal(m.uid, "u-Cálcio");
    assert.equal(m.rid, "20261102T090000");
    assert.equal(m.rrule, "FREQ=DAILY");
    assert.equal(m.location, "Casa");
    assert.equal(m.description, MED());
    assert.equal(m.cal, CAL);
    assert.equal(m.start, o.raw.start);
  });
  it("the description built by the form is what the index reads", () => {
    const d = buildDescription({ kind: "rotina", who: "Aurora", points: 7, period: "tarde", after: { n: 3, unit: "dias" }, history: ["2026-10-30"], notes: "" });
    const ix = index([allDay("Trocar a toalha", "2026-11-02", d)]);
    const r = ix.routines[0];
    assert.equal(r.who, "Aurora");
    assert.equal(r.points, 7);
    assert.equal(r.period, "tarde");
    assert.deepEqual(r.after, { n: 3, unit: "dias" });
  });
});

describe("buildIndex: Modo férias", () => {
  const DAILY = (summary, day) => allDay(summary, day, "#rotina\nPontos: 5", { raw: { rrule: "FREQ=DAILY" } });
  const AFTER = (summary, day) => allDay(summary, day, "#rotina\nVolta: 2 dias depois de feita");
  const dose = timed("Cálcio", at(2026, 11, 2, 20, 0), 15, MED());
  const maint = allDay("Trocar o filtro", "2026-10-20", "#manutenção\nA cada: 6 meses");
  it("today inside it: no routines; the doses, the bills and the maintenance stay in the index; it says so", () => {
    const ix = index([DAILY("Regar as plantas", TODAY), AFTER("Trocar a areia", "2026-10-30"), dose, maint], { away: { from: "2026-11-01", to: "2026-11-06" } });
    assert.deepEqual(ix.routines, []);
    assert.equal(ix.meds.length, 1);
    assert.equal(ix.maint.length, 1);
    assert.deepEqual(ix.away, { from: "2026-11-01", to: "2026-11-06" });
  });
  it("back from it: yesterday's routine of the vacation is not left to do", () => {
    const ix = index([DAILY("Lavar a louça", "2026-11-01")], { away: { from: "2026-10-28", to: "2026-11-01" } });
    assert.deepEqual(ix.routines, []);
    assert.equal(ix.away, null, "over: not on vacation any more");
  });
  it("back from it: a routine that comes back after done, due during it, counts late from the day back", () => {
    const ix = index([AFTER("Trocar a areia", "2026-10-29")], { away: { from: "2026-10-28", to: "2026-10-31" } });
    assert.equal(ix.routines[0].late, 1, "back on 01/11, today 02/11");
    const before = index([AFTER("Trocar a areia", "2026-10-20")], { away: { from: "2026-10-28", to: "2026-11-01" } });
    assert.equal(before.routines[0].late, 0, "due before the vacation, back today: not late");
    const no = index([AFTER("Trocar a areia", "2026-10-29")]);
    assert.equal(no.routines[0].late, 4, "without vacation: 4 days late");
  });
  it("1.232.4: a de uma vez que caiu nas férias espera a volta, e o atraso conta do dia da volta", () => {
    const doc = (day) => allDay("Buscar o documento", day, "#rotina");
    assert.deepEqual(index([doc("2026-10-29")], { away: { from: "2026-10-28", to: "2026-11-05" } }).routines, [], "nas férias, pausada");
    const hoje = index([doc("2026-10-29")], { away: { from: "2026-10-28", to: "2026-11-01" } }).routines[0];
    assert.deepEqual([hoje.late, hoje.yesterday], [0, false], "no dia da volta, é de hoje");
    const depois = index([doc("2026-10-29")], { away: { from: "2026-10-28", to: "2026-10-30" } }).routines[0];
    assert.deepEqual([depois.late, depois.yesterday], [2, false], "voltaram no dia 31");
  });
  it("a vacation still ahead changes nothing today", () => {
    const ix = index([DAILY("Regar as plantas", TODAY)], { away: { from: "2026-11-05", to: "2026-11-09" } });
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.away, null);
  });
  it("invalid dates are ignored", () => {
    for (const away of [{ from: "2026-11-06", to: "2026-11-01" }, { from: "2026-02-30", to: "2026-03-02" }, { from: "x" }, "sim"]) {
      assert.equal(index([DAILY("Regar as plantas", TODAY)], { away }).routines.length, 1, JSON.stringify(away));
    }
  });
});

describe("medsList (1.106.0): the medicines for the Reposição of the EconomIA", () => {
  it("one row per name, with the dose and how many times; only the medicines; without who takes", () => {
    const catalog = [
      { kind: "remedio", summary: "Vitamina D", dose: "1 cápsula", who: "Ana" },
      { kind: "remedio", summary: "Antialérgico", dose: "", who: "Beto" },
      { kind: "remedio", summary: "antialergico ", dose: "1 comprimido", who: "Beto" },
      { kind: "rotina", summary: "Regar as plantas" },
      { kind: "remedio", summary: "  " },
      null,
    ];
    assert.deepEqual(medsList(catalog), [
      { nome: "Antialérgico", dose: "1 comprimido", vezes: 2 },
      { nome: "Vitamina D", dose: "1 cápsula", vezes: 1 },
    ]);
    assert.deepEqual(medsList(undefined), []);
    assert.equal(medsList(Array.from({ length: 300 }, (_, i) => ({ kind: "remedio", summary: `Remédio ${i}` }))).length, 200);
  });
});

describe("buildIndex: Pular feriados (1.190.0, o dono: «a rotina pode pular o feriado»)", () => {
  // NOW is Monday 2026-11-02, Finados
  const PULA = "#rotina\nQuem faz: Ana\nPontos: 5\nFeriados: pular";
  it("the field: read and written at the end; an older version keeps it in the notes", () => {
    const k = parseKind("#rotina\nQuem faz: Ana\nFeriados: pular");
    assert.equal(k.skipHolidays, true);
    assert.equal(parseKind("#rotina\nFeriados: não").skipHolidays, undefined);
    assert.match(buildDescription({ kind: "rotina", who: "Ana", skipHolidays: true }), /\nFeriados: pular$/);
    assert.doesNotMatch(buildDescription({ kind: "rotina", who: "Ana" }), /Feriados/);
  });
  it("a repeating one on a holiday: not to do today, not late tomorrow; done anyway, it shows", () => {
    const hoje = allDay("Regar", TODAY, PULA, { uid: "regar", raw: { rrule: "FREQ=DAILY", recurrence_id: "20261102" } });
    const outra = allDay("Varrer", TODAY, "#rotina\nPontos: 5", { uid: "varrer" });
    let ix = index([hoje, outra]);
    assert.deepEqual(ix.routines.map((r) => r.summary), ["Varrer"]);
    ix = index([hoje], { checks: { [keyOf(hoje)]: check(at(2026, 11, 2, 9)) } });
    assert.equal(ix.routines.length, 1);
    assert.ok(ix.routines[0].done);
    // the next day: yesterday's (the holiday) is not late
    const dia3 = at(2026, 11, 3, 10).getTime();
    const amanha = allDay("Regar", "2026-11-03", PULA, { uid: "regar", raw: { rrule: "FREQ=DAILY", recurrence_id: "20261103" } });
    ix = buildIndex({ occurrences: [hoje, amanha], now: dia3 });
    assert.deepEqual(ix.routines.map((r) => [r.summary, r.yesterday]), [["Regar", false]]);
    // a timed one too
    const t = timed("Café", at(2026, 11, 2, 7), 15, PULA);
    assert.equal(index([t]).routines.length, 0);
  });
  it("one that comes back N days after done: not today's on a holiday; due on one, late from the next day", () => {
    const AFTER = (d) => allDay("Dobrar as toalhas", d, `${PULA}\nVolta: 2 dias depois de feita`, { uid: "cama" });
    assert.equal(index([AFTER(TODAY)]).routines.length, 0, "due today, a holiday");
    assert.equal(index([AFTER("2026-10-30")]).routines.length, 0, "late, but today is a holiday");
    // on 2026-11-03, due on Finados: late 0; on 11-04: 1
    let ix = buildIndex({ occurrences: [AFTER(TODAY)], now: at(2026, 11, 3, 10).getTime() });
    assert.equal(ix.routines[0].late, 0);
    assert.equal(ix.routines[0].skipHolidays, true);
    ix = buildIndex({ occurrences: [AFTER(TODAY)], now: at(2026, 11, 4, 10).getTime() });
    assert.equal(ix.routines[0].late, 1);
    // without the option, Finados counts
    ix = buildIndex({ occurrences: [allDay("Cama", TODAY, "#rotina\nVolta: 2 dias depois de feita")], now: at(2026, 11, 4, 10).getTime() });
    assert.equal(ix.routines[0].late, 2);
    // done today (a holiday): it shows as done
    const c = check(at(2026, 11, 2, 9), { kind: "rotina", moved: { cal: CAL, uid: "cama", start: TODAY, end: "2026-11-03", day: TODAY } });
    ix = index([AFTER("2026-11-04")], { checks: { [keyOf(AFTER(TODAY))]: c } });
    assert.equal(ix.routines.length, 1);
    assert.ok(ix.routines[0].done);
  });
  it("1.192.0 (a revisão: «Sim, todos»): Opções › Feriados off: the holiday is a day like any other", () => {
    const hoje = allDay("Regar", TODAY, PULA, { uid: "regar", raw: { rrule: "FREQ=DAILY", recurrence_id: "20261102" } });
    assert.deepEqual(buildIndex({ occurrences: [hoje], now: NOW, feriados: false }).routines.map((r) => r.summary), ["Regar"]);
    const t = timed("Café", at(2026, 11, 2, 7), 15, PULA);
    assert.equal(buildIndex({ occurrences: [t], now: NOW, feriados: false }).routines.length, 1);
    const AFTER = allDay("Dobrar as toalhas", TODAY, `${PULA}\nVolta: 2 dias depois de feita`, { uid: "cama" });
    assert.equal(buildIndex({ occurrences: [AFTER], now: at(2026, 11, 4, 10).getTime(), feriados: false }).routines[0].late, 2);
  });
  it("the catalog of Mais › Rotinas says it", () => {
    const ix = index([allDay("Regar", TODAY, PULA, { uid: "regar" })]);
    assert.equal(ix.catalog.find((r) => r.summary === "Regar").skipHolidays, true);
  });
});

// 1.220.1: what is a copy left behind, and what is another routine with the same name
describe("the copies of a routine that comes back, and the marks of another time", () => {
  const V = (feitos, extra = "") => `#rotina\nQuem faz: Davi\nPontos: 10${extra}\nVolta: 3 dias depois de feita\nFeito em: ${feitos.map((d) => d.split("-").reverse().join("/")).join(", ")}`;
  const rot = (uid, day, feitos, extra) => allDay("Regar as plantas", day, V(feitos, extra), { uid });
  const uids = (occs) => [...afterCopies(occs)].map((r) => r.uid);

  it("a copy: its last day done is in the history of the later one, or before the 8 days that one keeps", () => {
    const nova = rot("nova", "2026-11-05", ["2026-11-02", "2026-10-24", "2026-10-21"]);
    assert.deepEqual(uids([rot("velha", "2026-10-24", ["2026-10-21"]), nova]), ["velha"]);
    assert.deepEqual(uids([rot("outra", "2026-10-25", ["2026-10-22"]), nova]), [], "a day the later one never had: another routine");
    const oito = ["2026-11-02", "2026-10-30", "2026-10-27", "2026-10-24", "2026-10-21", "2026-10-18", "2026-10-15", "2026-10-12"];
    assert.deepEqual(uids([rot("velha", "2026-10-09", ["2026-10-06"]), rot("nova", "2026-11-05", oito)]), ["velha"], "older than all the days it keeps");
    // the same last day: the one ahead stays; on the same date too, the first one
    assert.deepEqual(uids([rot("frente", "2026-11-05", ["2026-11-02"]), rot("tras", "2026-11-02", ["2026-11-02"])]), ["tras"]);
    assert.deepEqual(uids([rot("um", "2026-11-05", ["2026-11-02"]), rot("dois", "2026-11-05", ["2026-11-02"])]), ["dois"]);
    // never done, repeated by the calendar, a maintenance: no copies
    assert.deepEqual(uids([allDay("Regar as plantas", TODAY, "#rotina\nVolta: 3 dias depois de feita", { uid: "a" }), nova]), []);
  });
  it("the copy may have other points and notes; another person, room, equipment, frequency, period or hour is another routine", () => {
    const nova = rot("nova", "2026-11-05", ["2026-11-02", "2026-10-24", "2026-10-21"]);
    assert.deepEqual(uids([allDay("Regar as plantas", "2026-10-24", V(["2026-10-21"]).replace("10", "5") + "\nSó as da sala", { uid: "velha" }), nova]), ["velha"]);
    for (const [de, para] of [["Davi", "Aurora"], ["3 dias", "4 dias"], ["Pontos: 10", "Pontos: 10\nCômodo: Sala"], ["Pontos: 10", "Pontos: 10\nEquipamento: Mangueira"], ["Pontos: 10", "Pontos: 10\nPeríodo: manhã"]]) {
      const o = allDay("Regar as plantas", "2026-10-24", V(["2026-10-21"]).replace(de, para), { uid: "outra" });
      assert.notEqual(buildDescription(parseKind(o.raw.description)), buildDescription(parseKind(V(["2026-10-21"]))), para);
      assert.deepEqual(uids([o, nova]), [], para);
      assert.equal(mesmaCoisa(o.raw, nova.raw), false, para);
    }
    assert.deepEqual(uids([timed("Regar as plantas", at(2026, 10, 24, 8), 30, V(["2026-10-21"]), { uid: "outra" }), nova]), [], "an hour");
    // without a model: the place and the description
    const consulta = { summary: "Consulta", start: isoLocal(at(2026, 11, 2, 8)), location: "Clínica", description: "Levar o cartão" };
    assert.equal(mesmaCoisa(consulta, { ...consulta, uid: "x", summary: "consulta" }), true);
    assert.equal(mesmaCoisa(consulta, { ...consulta, location: "Hospital" }), false);
    assert.equal(mesmaCoisa(consulta, { ...consulta, start: isoLocal(at(2026, 11, 2, 9)) }), false);
  });
  it("the index leaves the copy out of the day and says which it is; with none, nothing", () => {
    const velha = rot("velha", "2026-10-24", ["2026-10-21"]);
    const nova = rot("nova", TODAY, ["2026-10-30", "2026-10-24", "2026-10-21"]);
    const ix = index([velha, nova]);
    assert.deepEqual(ix.routines.map((r) => r.uid), ["nova"]);
    assert.deepEqual(ix.copias, [keyOf(velha)]);
    assert.equal("copias" in index([nova]), false);
  });
  it("recriadaDe: the event a mark created again: the same person, with that day in its history or on the date it went to", () => {
    const { raw } = rot("nova", "2026-11-05", ["2026-11-02"]);
    const k = parseKind(raw.description);
    const m = { cal: CAL, uid: "velho", day: TODAY, summary: "Regar as plantas", recreated: true, next: "2026-11-05", who: "Davi" };
    assert.equal(recriadaDe({ moved: m }, CAL, raw, k), true);
    assert.equal(recriadaDe({ moved: { ...m, who: "Aurora" } }, CAL, raw, k), false);
    assert.equal(recriadaDe({ moved: { ...m, next: "2026-11-09" } }, CAL, raw, k), true, "edited since: by the day");
    assert.equal(recriadaDe({ skipped: true, moved: { ...m, next: "2026-11-09" } }, CAL, raw, k), false, "a skipped one never put that day there");
    assert.equal(recriadaDe({ skipped: true, moved: m }, CAL, raw, k), true, "by the date it went to");
    for (const [c, cal, r, kk] of [[null, CAL, raw, k], [{ moved: { ...m, recreated: false } }, CAL, raw, k], [{ moved: m }, "calendar.outro", raw, k], [{ moved: m }, CAL, { ...raw, summary: "Regar a horta" }, k], [{ moved: m }, CAL, { ...raw, rrule: "FREQ=DAILY" }, k], [{ moved: m }, CAL, raw, null]]) assert.equal(recriadaDe(c, cal, r, kk), false);
  });
  it("outraVez: a mark done before today, after 15 minutes", () => {
    const c = (day, em) => ({ at: em.toISOString(), moved: { day } });
    assert.equal(outraVez(c("2026-11-01", at(2026, 11, 1, 20)), NOW), true);
    assert.equal(outraVez(c(TODAY, at(2026, 11, 2, 8)), NOW), false);
    assert.equal(outraVez(c("2026-11-01", at(2026, 11, 1, 23, 55)), at(2026, 11, 2, 0, 5).getTime()), false);
    assert.equal(outraVez({ at: at(2026, 11, 1).toISOString() }, NOW), false, "a mark that moved nothing");
    assert.equal(outraVez(null), false);
  });
});
