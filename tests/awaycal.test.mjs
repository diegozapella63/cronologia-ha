// lib/awaycal.js (1.59.0): Modo férias nos calendários que avisam no celular (Google…): the days of the vacation out of
// each repeating routine (the series ends the day before and a new one starts on its first day after), what waits for
// its Feito to the day back, and everything back when the vacation ends early, is cancelled or moves.
import { at, ymd, isoLocal, makeLog } from "./helpers.mjs";
import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { createCalendars } from "../frontend/preview/fake-calendars.js";
import { AwayCal, window, onDay, dayOf, pausable, waiting } from "../cronologia/rootfs/app/lib/awaycal.js";

const G = "calendar.familia"; // Google: creates and deletes
const L = "calendar.casa_local"; // the Home Assistant's own
const NOW = at(2026, 11, 8, 6, 30); // Sunday
const ROT = (extra = "") => `#rotina\nPontos: 10${extra}`;

/** A fake Home Assistant with the calendars of the fake model; tracked() reads them again on every call. */
function setup({ away = null, events = [], local = [] } = {}) {
  const model = createCalendars();
  for (const id of Object.keys(model.calendars)) delete model.calendars[id];
  model.calendars[G] = { name: "Família", platform: "google", features: 3, events: [] };
  model.calendars[L] = { name: "Casa", platform: "local_calendar", features: 7, events: [] };
  for (const e of events) model.create(G, e);
  for (const e of local) model.create(L, e);
  const sent = [];
  const ha = {
    async send(msg) {
      sent.push(msg);
      const ev = msg.event ? (({ dtstart, dtend, ...rest }) => ({ ...rest, start: dtstart, end: dtend }))(msg.event) : null;
      if (msg.type === "calendar/event/create") return model.create(msg.entity_id, ev);
      if (msg.type === "calendar/event/delete") return model.remove(msg.entity_id, msg);
      if (msg.type === "calendar/event/update") return model.update(msg.entity_id, { ...msg, event: ev });
      throw new Error(`unexpected ${msg.type}`);
    },
  };
  const store = { data: { app: { away }, away_cal: { splits: [], moved: [] } }, saved: 0, save() { this.saved++; } };
  const from = at(2026, 4, 1).getTime();
  const to = at(2028, 12, 31).getTime();
  const tracked = () => new Map(Object.keys(model.calendars).map((id) => [id, { events: model.occurrences(id, from, to) }]));
  const later = [];
  const ac = new AwayCal({ ha, store, tracked, features: (id) => model.calendars[id].features, platform: async (id) => model.calendars[id].platform, log: makeLog(), later: (fn) => later.push(fn) });
  const days = (summary, cal = G) => tracked().get(cal).events.filter((e) => e.summary === summary).map((e) => dayOf(e.start));
  const uids = (summary, cal = G) => [...new Set(tracked().get(cal).events.filter((e) => e.summary === summary).map((e) => e.uid))];
  const run = (now = NOW) => {
    ac.recent.clear(); // (a fake calendar answers at once)
    return ac.syncNow(now);
  };
  return { model, ac, store, sent, days, uids, run, later };
}
const daily = (summary, startDay, extra = {}) => ({ summary, start: startDay, end: ymd(new Date(new Date(`${startDay}T12:00:00`).getTime() + 86400000)), rrule: "FREQ=DAILY", description: ROT(), ...extra });
const span = (from, to) => {
  const out = [];
  for (let d = new Date(`${from}T12:00:00`); ymd(d) <= to; d.setDate(d.getDate() + 1)) out.push(ymd(d));
  return out;
};
const between = (list, a, b) => list.filter((d) => d >= a && d <= b);

describe("awaycal: the pieces", () => {
  it("window: from where days are taken out (not before today) and the day back; none when the vacation is over", () => {
    assert.deepEqual(window({ from: "2026-11-01", to: "2026-11-11" }, "2026-11-08"), { from: "2026-11-01", cut: "2026-11-08", back: "2026-11-12" });
    assert.deepEqual(window({ from: "2026-11-20", to: "2026-11-22" }, "2026-11-08"), { from: "2026-11-20", cut: "2026-11-20", back: "2026-11-23" });
    assert.equal(window({ from: "2026-11-01", to: "2026-11-07" }, "2026-11-08"), null);
    assert.equal(window(null, "2026-11-08"), null);
  });
  it("onDay: the same time and length on another day; all-day stays all-day", () => {
    assert.deepEqual(onDay("2026-11-05", "2026-11-06", "2026-11-12"), { start: "2026-11-12", end: "2026-11-13" });
    assert.deepEqual(onDay(isoLocal(at(2026, 11, 5, 19)), isoLocal(at(2026, 11, 5, 19, 15)), "2026-11-12"), { start: isoLocal(at(2026, 11, 12, 19)), end: isoLocal(at(2026, 11, 12, 19, 15)) });
  });
  it("what can be paused: repeating routines and maintenance (not a number of times, not medicines); what waits for its Feito", () => {
    assert.equal(pausable({ rrule: "FREQ=DAILY", description: ROT() }), true);
    assert.equal(pausable({ rrule: "FREQ=DAILY;COUNT=5", description: ROT() }), false);
    assert.equal(pausable({ rrule: "FREQ=DAILY", description: "#remédio\nDose: 1" }), false);
    assert.equal(pausable({ rrule: "FREQ=DAILY", description: "Natação" }), false);
    assert.equal(waiting({ description: ROT("\nVolta: 1 dia depois de feita") }), true);
    assert.equal(waiting({ description: "#manutenção\nA cada: 6 meses" }), true);
    assert.equal(waiting({ description: ROT() }), false);
  });
});

describe("awaycal: going on vacation", () => {
  it("a daily routine on Google: none in the days away, the same every day from the day back; the local calendar untouched", async () => {
    const t = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Limpar banheiro pets", "2026-10-01")], local: [daily("Regar as plantas", "2026-10-01")] });
    assert.equal(await t.run(), true);
    const d = t.days("Limpar banheiro pets");
    assert.deepEqual(between(d, "2026-11-06", "2026-11-14"), ["2026-11-06", "2026-11-07", "2026-11-12", "2026-11-13", "2026-11-14"]);
    assert.equal(t.uids("Limpar banheiro pets").length, 2, "the old series (until the 7th) and the new one");
    assert.deepEqual(between(t.days("Regar as plantas", L), "2026-11-08", "2026-11-11"), span("2026-11-08", "2026-11-11"), "the local calendar doesn't alert: as it was");
    const s = t.store.data.away_cal.splits;
    assert.equal(s.length, 1);
    assert.deepEqual(s[0].starts, span("2026-11-08", "2026-11-11"));
    assert.equal(dayOf(s[0].next), "2026-11-12");
    assert.equal(t.store.saved, 1);
    // again: nothing more to do
    assert.equal(await t.run(), false);
    assert.equal(t.store.data.away_cal.splits.length, 1);
  });
  it("a weekly routine at a time: the next one after the day back, at its time; one that ended in the vacation is not made again", async () => {
    const start = at(2026, 10, 5, 19); // Mondays and Thursdays at 19:00
    const t = setup({
      away: { from: "2026-11-08", to: "2026-11-17" },
      events: [
        { summary: "Tirar o lixo", start: isoLocal(start), end: isoLocal(at(2026, 10, 5, 19, 15)), rrule: "FREQ=WEEKLY;BYDAY=MO,TH", description: ROT() },
        { ...daily("Aguar a horta", "2026-11-01"), rrule: "FREQ=DAILY;UNTIL=20261110" },
      ],
    });
    await t.run();
    const lixo = t.model.occurrences(G, at(2026, 11, 1).getTime(), at(2026, 12, 1).getTime()).filter((e) => e.summary === "Tirar o lixo");
    assert.deepEqual(lixo.map((e) => dayOf(e.start)), ["2026-11-02", "2026-11-05", "2026-11-19", "2026-11-23", "2026-11-26", "2026-11-30"]);
    assert.ok(lixo.every((e) => e.start.includes("T19:00:00")), "at its time");
    assert.deepEqual(between(t.days("Aguar a horta"), "2026-11-01", "2026-11-30"), span("2026-11-01", "2026-11-07"));
    const s = t.store.data.away_cal.splits.find((x) => x.summary === "Aguar a horta");
    assert.equal(s.next, null, "nothing after the vacation");
  });
  it("a routine that comes back N days after done and a maintenance of one event due in the vacation go to the day back", async () => {
    const t = setup({
      away: { from: "2026-11-08", to: "2026-11-11" },
      events: [
        { summary: "Trocar a água do filtro", start: "2026-11-09", end: "2026-11-10", description: ROT("\nVolta: 1 dia depois de feita") },
        { summary: "Limpar o ar-condicionado", start: "2026-11-10", end: "2026-11-11", description: "#manutenção\nA cada: 6 meses" },
        { summary: "Consulta", start: "2026-11-09", end: "2026-11-10" },
      ],
    });
    await t.run();
    assert.deepEqual(t.days("Trocar a água do filtro"), ["2026-11-12"]);
    assert.deepEqual(t.days("Limpar o ar-condicionado"), ["2026-11-12"]);
    assert.deepEqual(t.days("Consulta"), ["2026-11-09"], "a plain event stays");
    assert.deepEqual(t.store.data.away_cal.moved.map((m) => [m.summary, m.from]), [["Trocar a água do filtro", "2026-11-09"], ["Limpar o ar-condicionado", "2026-11-10"]]);
  });
  it("a vacation already going on: only from today on (the days before are past)", async () => {
    const t = setup({ away: { from: "2026-11-05", to: "2026-11-11" }, events: [daily("Lavar a louça", "2026-10-01")] });
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-04", "2026-11-13"), ["2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-12", "2026-11-13"]);
  });
  it("a calendar that can't take events off (CalDAV) or of an unknown integration: untouched", async () => {
    const t = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Lavar a louça", "2026-10-01")] });
    t.model.calendars[G].features = 1;
    assert.equal(await t.run(), false);
    t.model.calendars[G].features = 3;
    t.model.calendars[G].platform = null;
    assert.equal(await t.run(), false);
    assert.equal(t.sent.length, 0);
  });
});

describe("awaycal: the vacation changes", () => {
  it("ended early (Encerrar): the series again from today, the moved one back to its day (or today)", async () => {
    const t = setup({
      away: { from: "2026-11-08", to: "2026-11-15" },
      events: [daily("Lavar a louça", "2026-10-01"), { summary: "Trocar a água do filtro", start: "2026-11-13", end: "2026-11-14", description: ROT("\nVolta: 1 dia depois de feita") }],
    });
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-08", "2026-11-17"), ["2026-11-16", "2026-11-17"]);
    // on the 10th, Encerrar
    t.store.data.app.away = null;
    await t.run(at(2026, 11, 10, 9));
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-06", "2026-11-17"), ["2026-11-06", "2026-11-07", ...span("2026-11-10", "2026-11-17")]);
    assert.equal(t.uids("Lavar a louça").length, 2, "the old one and the one from today (the one from the day back is gone)");
    assert.deepEqual(t.days("Trocar a água do filtro"), ["2026-11-13"], "back to its own day");
    assert.deepEqual(t.store.data.away_cal, { splits: [], moved: [] }, "nothing left to bring back");
  });
  it("cancelled before it starts: everything as it was", async () => {
    const t = setup({ away: { from: "2026-11-20", to: "2026-11-22" }, events: [daily("Lavar a louça", "2026-10-01")] });
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-19", "2026-11-24"), ["2026-11-19", "2026-11-23", "2026-11-24"]);
    t.store.data.app.away = null;
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-01", "2026-11-30"), span("2026-11-01", "2026-11-30"));
    assert.equal(t.store.data.away_cal.splits.length, 0);
  });
  it("made longer: the days added out too; shorter: the days given back come back", async () => {
    const t = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Lavar a louça", "2026-10-01")] });
    await t.run();
    t.store.data.app.away = { from: "2026-11-08", to: "2026-11-14" };
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-07", "2026-11-16"), ["2026-11-07", "2026-11-15", "2026-11-16"]);
    assert.equal(t.store.data.away_cal.splits.length, 1, "one note for the routine");
    assert.deepEqual(t.store.data.away_cal.splits[0].starts, span("2026-11-08", "2026-11-14"));
    t.store.data.app.away = { from: "2026-11-08", to: "2026-11-09" };
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-07", "2026-11-16"), ["2026-11-07", ...span("2026-11-10", "2026-11-16")]);
    // and when it is over, the note goes
    t.store.data.app.away = { from: "2026-11-08", to: "2026-11-09" };
    await t.run(at(2026, 11, 10, 8));
    assert.equal(t.store.data.away_cal.splits.length, 0);
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-07", "2026-11-16"), ["2026-11-07", ...span("2026-11-10", "2026-11-16")], "nothing changed at the end");
  });
  it("moved later: the days that are no longer of the vacation come back, then the new ones go out (on the next run)", async () => {
    const t = setup({ away: { from: "2026-11-10", to: "2026-11-12" }, events: [daily("Lavar a louça", "2026-10-01")] });
    await t.run();
    t.store.data.app.away = { from: "2026-11-12", to: "2026-11-14" };
    await t.run();
    assert.equal(t.later.length, 1, "another run in a moment");
    await t.run();
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-08", "2026-11-16"), ["2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-15", "2026-11-16"]);
  });
  it("a series taken off by hand in the calendar meanwhile: not brought back", async () => {
    const t = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Lavar a louça", "2026-10-01")] });
    await t.run();
    const fresh = t.uids("Lavar a louça").find((u) => t.days("Lavar a louça").length && t.model.calendars[G].events.find((e) => e.uid === u && !/UNTIL/.test(e.rrule)));
    t.model.remove(G, { uid: fresh });
    t.store.data.app.away = null;
    await t.run(at(2026, 11, 9, 8));
    assert.deepEqual(between(t.days("Lavar a louça"), "2026-11-08", "2026-11-20"), [], "still gone");
    assert.equal(t.store.data.away_cal.splits.length, 0);
  });
});

describe("awaycal: one run at a time, and the next run by itself", () => {
  it("sync: a change while one runs waits for it; a failure only goes to the log; without later, the next run comes by the clock", async () => {
    const t = setup({ away: { from: "2026-11-10", to: "2026-11-12" }, events: [daily("Lavar a louça", "2026-10-01")] });
    const log = makeLog();
    const pedidos = [];
    // the AwayCal of the server: the clock of the Node (setTimeout) and no refresh of its own
    const ac = new AwayCal({ ha: { send: async (m) => (pedidos.push(m.type), t.ac.ha.send(m)) }, store: t.store, tracked: t.ac.tracked, features: t.ac.features, platform: t.ac.platform, log });
    const ordem = [];
    const syncNow = ac.syncNow.bind(ac);
    ac.syncNow = async (now) => {
      ordem.push(`começa ${ordem.length}`);
      ac.recent.clear();
      const r = await syncNow(now);
      ordem.push("acaba");
      return r;
    };
    await Promise.all([ac.sync(NOW), ac.sync(() => NOW)]);
    assert.deepEqual(ordem, ["começa 0", "acaba", "começa 2", "acaba"], "one after the other");
    assert.ok(pedidos.length > 0, "the vacation went to the calendar");
    // the vacation moved: the days back first, the new ones on the next run, 8 s later, by the clock
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      t.store.data.app.away = { from: "2026-11-12", to: "2026-11-14" };
      await ac.sync(NOW);
      const antes = ordem.length;
      mock.timers.tick(7999);
      assert.equal(ordem.length, antes);
      mock.timers.tick(1);
      await ac.running;
      assert.equal(ordem.length, antes + 2, "the next run, by itself");
    } finally {
      mock.timers.reset();
    }
    ac.syncNow = async () => {
      throw new Error("o calendário não respondeu");
    };
    await ac.sync();
    assert.match(JSON.stringify(log.lines), /Férias nos calendários: o calendário não respondeu/);
  });

  it("falhas ao devolver série/evento movido e descarte de movido sumido há mais de 10 min", async () => {
    const t = setup({
      away: { from: "2026-11-08", to: "2026-11-11" },
      events: [
        daily("Limpar filtro", "2026-10-01"),
        { summary: "Revisar gás", start: "2026-11-09", end: "2026-11-10", description: "#manutenção\nA cada: 6 meses" },
      ],
    });
    await t.run();
    assert.equal(t.store.data.away_cal.splits.length, 1);
    assert.equal(t.store.data.away_cal.moved.length, 1);
    // encerra férias com falha na API para exercitar catch de devolução de split e moved
    t.store.data.app.away = null;
    const origSend = t.ac.ha.send.bind(t.ac.ha);
    t.ac.ha.send = async () => { throw new Error("sem rede"); };
    await t.run(at(2026, 11, 8, 9));
    // remove o evento movido manualmente e avança >10min para descartar o registro órfão
    t.ac.ha.send = origSend;
    t.model.calendars[G].events = t.model.calendars[G].events.filter((e) => e.summary !== "Revisar gás");
    t.store.data.away_cal.moved[0].at = new Date(at(2026, 11, 8, 9).getTime() - 20 * 60000).toISOString();
    await t.run(at(2026, 11, 8, 9, 15));
    assert.equal(t.store.data.away_cal.moved.length, 0);
  });

  // 1.181.1: the Node 22 of the GitHub never passed by these (the Node 26 here did): what the calendar refuses only goes
  // to the log, and the next run tries again
  it("refused by the calendar: the days don't go out (pausar), the series doesn't come back (pôr de volta), the Feito doesn't move (mudar)", async () => {
    const recusa = (t, tipo) => {
      const orig = t.ac.ha.send.bind(t.ac.ha);
      t.ac.ha.send = async (m) => {
        if (m.type === tipo) throw new Error("recusado");
        return orig(m);
      };
    };
    const avisos = (t) => t.ac.log.lines.filter(([n]) => n === "warn").map(([, m]) => m);
    // the delete refused: nothing changes, nothing is noted
    const a = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Lavar a louça", "2026-10-01")] });
    recusa(a, "calendar/event/delete");
    assert.equal(await a.run(), false);
    assert.deepEqual(a.store.data.away_cal.splits, []);
    assert.match(avisos(a).join("\n"), /não consegui pausar Lavar a louça: recusado/);
    // the create refused: the days are out, and the day back is noted with them for the next run
    const b = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [daily("Regar a horta", "2026-10-01")] });
    recusa(b, "calendar/event/create");
    assert.equal(await b.run(), true);
    const s = b.store.data.away_cal.splits[0];
    assert.equal(s.next, null, "no series after the vacation yet");
    assert.ok(s.starts.map(dayOf).includes("2026-11-12"), "the day back among the days taken out");
    assert.match(avisos(b).join("\n"), /não consegui pôr Regar a horta de volta em 2026-11-12: recusado/);
    // Google can't update: the move creates on the day back and takes the old one out; the create refused, it stays
    const c = setup({ away: { from: "2026-11-08", to: "2026-11-11" }, events: [{ summary: "Trocar o filtro", start: "2026-11-09", end: "2026-11-10", description: ROT("\nVolta: 1 dia depois de feita") }] });
    recusa(c, "calendar/event/create");
    await c.run();
    assert.deepEqual(c.days("Trocar o filtro"), ["2026-11-09"]);
    assert.deepEqual(c.store.data.away_cal.moved, []);
    assert.match(avisos(c).join("\n"), /não consegui mudar Trocar o filtro: recusado/);
  });
});
