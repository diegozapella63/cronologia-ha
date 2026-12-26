// mirror.js: Levar para o ResolvIA — maintenance and routines kept as tasks in a
// to-do list, with a tiny fake Home Assistant, store, todos and home.
import { at, isoLocal, makeLog, flushPromises } from "./helpers.mjs";
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { Mirror, MARK_RE } from "../cronologia/rootfs/app/lib/mirror.js";

const NOW = at(2026, 11, 2, 14, 0).getTime();
const ALL = 127;
const LIST = "todo.casa";
const tagOf = (src) => crypto.createHash("sha1").update(src).digest("hex").slice(0, 8);
afterEach(() => mock.timers.reset());

const maintItem = (extra = {}) => ({ key: "calendar.casa|filtro|2026-11-07", cal: "calendar.casa", uid: "filtro", summary: "Trocar o filtro", due: "2026-11-07", points: 30, notes: "Refil X", repeating: false, room: "Cozinha", equip: "Filtro de água", ...extra });
/** An occurrence as Home.occurrences() yields it. */
const occ = (summary, start, k, extra = {}) => {
  const allDay = typeof start === "string";
  const raw = { uid: extra.uid || `u-${summary}`, summary, start: allDay ? start : isoLocal(start), ...extra.raw };
  const ms = allDay ? new Date(`${start}T00:00:00`).getTime() : start.getTime();
  return { cal: "calendar.casa", raw, k: { kind: "rotina", points: 0, notes: "", ...k }, key: extra.key || `calendar.casa|${raw.uid}|${raw.recurrence_id || raw.start}`, start: ms, allDay };
};

function setup({ mirror = { list: LIST, maint: true, routine: true }, features = ALL, items = [], maint = [], occurrences = [], checks = {}, parts = {}, enabled = true, app = null, points = {}, scored = true } = {}) {
  const store = {
    data: { app: { mirror }, mirror: {}, checks, parts },
    saves: 0,
    save() {
      this.saves++;
    },
    pointsByKey: (k) => points[k] || null,
  };
  const todos = {
    states: new Map(features == null ? [] : [[LIST, { attributes: { supported_features: features } }]]),
    items: new Map(items == null ? [] : [[LIST, items]]),
    app: () => app,
    refreshed: 0,
    refresh() {
      this.refreshed++;
    },
  };
  const home = {
    index: { maint },
    occurrences: () => occurrences,
    leu: () => true,
    paraResolvia: (event_type, event_data) => ha.send({ type: "fire_event", event_type, event_data }),
    calls: [],
    maintResult: { moved: true },
    check(...a) {
      this.calls.push(["check", ...a]);
    },
    async maintDone(...a) {
      this.calls.push(["maintDone", ...a]);
      return this.maintResult;
    },
    async maintUndo(...a) {
      this.calls.push(["maintUndo", ...a]);
    },
    lateMaintPoints(...a) {
      this.calls.push(["lateMaintPoints", ...a]);
    },
    reassign(...a) {
      this.calls.push(["reassign", ...a]);
    },
  };
  const ha = {
    sent: [],
    async send(m) {
      this.sent.push(m);
      return null;
    },
  };
  let changes = 0;
  const m = new Mirror({ ha, store, todos, home, log: makeLog(), onChange: () => changes++, enabled: () => enabled, scored: () => scored });
  m.scheduled = [];
  m.schedule = (ms) => m.scheduled.push(ms); // no timers: the tests call sync() themselves
  return { m, ha, store, todos, home, changes: () => changes };
}
const services = (ha) => ha.sent.filter((s) => s.type === "call_service").map((s) => [s.service, s.service_data]);

describe("Mirror: settings and what should be in the list", () => {
  it("settings come from the app; off: nothing is wanted", () => {
    const { m } = setup({ enabled: false });
    // up to 1.58: one list and a switch for each, read as the same list for both
    assert.deepEqual(m.settings(), { maint_list: LIST, routine_list: LIST });
    assert.deepEqual(m.active(), { maint_list: null, routine_list: null });
    assert.deepEqual(setup({ mirror: null }).m.settings(), { maint_list: null, routine_list: null });
    assert.deepEqual(setup({ mirror: { list: LIST, maint: false, routine: true } }).m.settings(), { maint_list: null, routine_list: LIST });
    assert.deepEqual(setup({ mirror: { maint_list: "todo.manutencao", routine_list: "bad" } }).m.settings(), { maint_list: "todo.manutencao", routine_list: null });
  });
  it("desired: one per maintenance (all-day, at its due) and per routine series", () => {
    const daily = (day) => occ("Regar", day, { who: "Davi", points: 5, notes: "Só as da varanda" }, { uid: "regar", raw: { rrule: "FREQ=DAILY", recurrence_id: day.replace(/-/g, "") } });
    const { m } = setup({
      maint: [maintItem(), maintItem({ uid: null }), maintItem({ uid: "x", due: "" })],
      occurrences: [daily("2026-11-01"), daily("2026-11-02"), daily("2026-11-03"), occ("Lixo", at(2026, 11, 4, 19), { points: 10 }, { uid: "lixo" })],
      checks: { "calendar.casa|regar|20261102": { at: "x" } },
    });
    const want = m.desired(NOW);
    assert.deepEqual([...want.keys()].sort(), ["maint|calendar.casa|filtro", "rotina|calendar.casa|lixo", "rotina|calendar.casa|regar"]);
    const f = want.get("maint|calendar.casa|filtro");
    assert.deepEqual(f, { src: "maint|calendar.casa|filtro", list: LIST, type: "manutencao", cal: "calendar.casa", evUid: "filtro", summary: "Trocar o filtro", dueKey: "2026-11-07", allDay: true, points: 30, notes: "Refil X", occKey: "calendar.casa|filtro|2026-11-07", rrule: false, room: "Cozinha", equip: "Filtro de água", rooms: [], equips: [] });
    const r = want.get("rotina|calendar.casa|regar");
    assert.equal(r.dueKey, "2026-11-03", "today's is done: the next one not done");
    assert.equal(r.points, 5);
    assert.equal(r.notes, "Só as da varanda");
    assert.equal(want.get("rotina|calendar.casa|lixo").dueKey, "2026-11-04 19:00");
    assert.equal(want.get("rotina|calendar.casa|lixo").allDay, false);
  });
  it("desired: a routine that comes back after done is one task even when late; repeating ones only from today to 60 days", () => {
    const { m } = setup({
      occurrences: [occ("Cama", "2026-10-28", { after: { n: 2, unit: "dias" } }, { uid: "cama" }), occ("Longe", "2027-02-01", {}, { uid: "longe", raw: { rrule: "FREQ=YEARLY" } }), occ("Sem uid", "2026-11-03", {}, { uid: "", raw: { uid: undefined } })],
    });
    const want = m.desired(NOW);
    assert.deepEqual([...want.keys()], ["rotina|calendar.casa|cama"]);
    assert.equal(want.get("rotina|calendar.casa|cama").dueKey, "2026-10-28");
  });
  it("1.232.4: a rotina de uma vez que ficou para trás continua na lista até ser feita; a feita, a pulada e a de uma série, não", () => {
    const uma = (nome, dia, extra = {}) => occ(nome, dia, {}, { uid: nome, raw: { end: dia.replace(/\d+$/, (d) => String(+d + 1).padStart(2, "0")), ...extra } });
    const { m } = setup({
      occurrences: [
        uma("Documento", "2026-10-29"),
        uma("Feita", "2026-10-30"),
        uma("Longe", "2026-08-20"),
        uma("Regar", "2026-10-30", { rrule: "FREQ=DAILY;UNTIL=20261030", recurrence_id: "20261030" }),
        uma("Pintar", "2026-10-31", { end: "2026-11-05" }), // de vários dias, no meio
      ],
      checks: { "calendar.casa|Feita|2026-10-30": { at: at(2026, 10, 30, 9).toISOString(), skipped: true } },
    });
    const want = m.desired(NOW);
    assert.deepEqual([...want.values()].map((d) => [d.summary, d.dueKey]), [["Documento", "2026-10-29"], ["Pintar", "2026-10-31"]]);
  });
  it("1.232.4: a rotina feita em parte vai para a lista com os pontos que faltam, os que o resto dá no placar", () => {
    const depois = occ("Janelas", "2026-11-03", { after: 3, points: 10 }, { uid: "jan" });
    const opts = { occurrences: [depois, occ("Lixo", "2026-11-03", { points: 10 }, { uid: "lixo" })] };
    const pontos = (parts) => Object.fromEntries([...setup({ ...opts, parts }).m.desired(NOW).values()].map((d) => [d.summary, d.points]));
    assert.deepEqual(pontos({}), { Janelas: 10, Lixo: 10 });
    assert.deepEqual(pontos({ "calendar.casa|name:Janelas": { done: 0.75, list: [{ frac: 0.5, points: 5, by: "Ana" }, { frac: 0.25, points: 3, by: "Beto" }] } }), { Janelas: 2, Lixo: 10 });
  });
  it("desired: only what was chosen (maint / routine) and only with a list", () => {
    const opts = { maint: [maintItem()], occurrences: [occ("Lixo", "2026-11-03", {}, { uid: "lixo" })] };
    assert.deepEqual([...setup({ ...opts, mirror: { list: LIST, maint: true, routine: false } }).m.desired(NOW).keys()], ["maint|calendar.casa|filtro"]);
    assert.deepEqual([...setup({ ...opts, mirror: { list: LIST, maint: false, routine: true } }).m.desired(NOW).keys()], ["rotina|calendar.casa|lixo"]);
    assert.equal(setup({ ...opts, mirror: { list: null, maint: true, routine: true } }).m.desired(NOW).size, 0);
    assert.equal(setup({ ...opts, enabled: false }).m.desired(NOW).size, 0);
  });
  it("1.59.0: the maintenance in one list, the routines in another", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const OTHER = "todo.rotinas";
    const s = setup({ mirror: { maint_list: LIST, routine_list: OTHER }, maint: [maintItem()], occurrences: [occ("Lixo", "2026-11-03", {}, { uid: "lixo" })] });
    s.todos.states.set(OTHER, { attributes: { supported_features: ALL } });
    s.todos.items.set(OTHER, []);
    const want = s.m.desired(NOW);
    assert.deepEqual([...want.values()].map((d) => [d.type, d.list]), [["manutencao", LIST], ["rotina", OTHER]]);
    await s.m.sync();
    const adds = s.ha.sent.filter((x) => x.service === "add_item").map((x) => [x.target.entity_id, x.service_data.item]);
    assert.deepEqual(adds, [[LIST, "Trocar o filtro"], [OTHER, "Lixo"]]);
    // the routines move to the list of the maintenance: out of the other, into this one
    s.todos.items.set(OTHER, [{ uid: "r1", summary: "Lixo", status: "needs_action", description: `Rotina da casa do CronologIA [cr:${s.store.data.mirror["rotina|calendar.casa|lixo"].tag}]` }]);
    await s.m.sync();
    s.store.data.app.mirror = { maint_list: LIST, routine_list: LIST };
    await s.m.sync();
    const removed = s.ha.sent.filter((x) => x.service === "remove_item").map((x) => [x.target.entity_id, x.service_data.item]);
    assert.deepEqual(removed, [[OTHER, ["r1"]]]);
    assert.deepEqual(s.ha.sent.filter((x) => x.service === "add_item").map((x) => x.target.entity_id).slice(-1), [LIST]);
  });
});

describe("Mirror: fields written to the task", () => {
  const { m } = setup();
  const d = { type: "manutencao", dueKey: "2026-11-07", allDay: true, points: 30, notes: "Refil X", summary: "Filtro", occKey: "k" };
  it("all-day: due_date; notes, kind, points and the marker in the description", () => {
    assert.deepEqual(m.fields(d, ALL, "abcd1234"), { due_date: "2026-11-07", description: "Refil X\n\nManutenção do CronologIA · +30 pontos [cr:abcd1234]" });
  });
  it("timed routine: due_datetime when the list takes it, else the day", () => {
    const r = { type: "rotina", dueKey: "2026-11-04 19:00", allDay: false, points: 0, notes: "" };
    assert.deepEqual(m.fields(r, ALL, "t"), { due_datetime: "2026-11-04 19:00:00", description: "Rotina da casa do CronologIA [cr:t]" });
    assert.deepEqual(m.fields(r, 1 | 4 | 16, "t"), { due_date: "2026-11-04" });
    assert.deepEqual(m.fields(r, 1 | 4, "t"), {});
  });
  it("written(): what the item looks like after writing", () => {
    assert.deepEqual(m.written(d, ALL, "abcd1234"), { summary: "Filtro", dueKey: "2026-11-07", description: "Refil X\n\nManutenção do CronologIA · +30 pontos [cr:abcd1234]", occKey: "k", points: 30, type: "manutencao" });
    assert.equal(m.written(d, 1 | 4, "t").dueKey, "");
    assert.equal(m.written(d, 1 | 4, "t").description, null);
  });
  it("the marker is found again by MARK_RE", () => {
    assert.equal(MARK_RE.exec(m.fields(d, ALL, "0a1b2c3d").description)[1], "0a1b2c3d");
  });
});

describe("Mirror: sync", () => {
  const src = "maint|calendar.casa|filtro";
  const tag = tagOf(src);
  const marked = (extra = {}) => ({ uid: "t1", summary: "Trocar o filtro", status: "needs_action", due: "2026-11-07", description: `Refil X\n\nManutenção do CronologIA · +30 pontos [cr:${tag}]`, ...extra });

  it("the placar off: the task goes without '+N pontos' and the ResolvIA is told 0 points", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()], scored: false });
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["add_item", { item: "Trocar o filtro", due_date: "2026-11-07", description: `Refil X\n\nManutenção do CronologIA [cr:${tag}]` }]]);
    assert.equal(s.store.data.mirror[src].written.points, 0);
  });

  it("adds the task once, then links it by its marker; nothing else when it is the same", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()] });
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["add_item", { item: "Trocar o filtro", due_date: "2026-11-07", description: `Refil X\n\nManutenção do CronologIA · +30 pontos [cr:${tag}]` }]]);
    const r = s.store.data.mirror[src];
    assert.equal(r.tag, tag);
    assert.equal(r.uid, null);
    assert.equal(r.adding, NOW);
    assert.equal(s.todos.refreshed, 1);
    assert.ok(s.store.saves >= 1);
    assert.equal(s.changes(), 1);
    // the list has not shown it yet: no second add within 15 s
    await s.m.sync();
    assert.equal(services(s.ha).length, 1);
    // it shows up: linked, nothing to change
    s.todos.items.set(LIST, [marked()]);
    await s.m.sync();
    assert.equal(services(s.ha).length, 1);
    assert.equal(r.uid, "t1");
    assert.equal("adding" in r, false);
    assert.deepEqual(s.m.uids(), new Set([`${LIST}|t1`]));
    assert.deepEqual(s.m.published(), { [LIST]: { t1: { pontos: 30, tipo: "manutencao", cal: "calendar.casa", ev: "filtro" } } }, "1.183.0: with the event, for the Editar of here");
    assert.deepEqual(s.m.status(), { maint_list: LIST, routine_list: LIST, count: 1, problem: null });
  });
  it("adds again after 15 s if the list never showed it", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()] });
    await s.m.sync();
    mock.timers.tick(15001);
    await s.m.sync();
    assert.equal(services(s.ha).filter(([sv]) => sv === "add_item").length, 2);
  });
  it("a new date (or name) updates the task and reopens it", async () => {
    const s = setup({ maint: [maintItem({ due: "2027-05-02", summary: "Trocar o filtro de água" })], items: [marked()] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag, type: "manutencao", cal: "calendar.casa", evUid: "filtro" };
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["update_item", { item: "t1", status: "needs_action", due_date: "2027-05-02", description: `Refil X\n\nManutenção do CronologIA · +30 pontos [cr:${tag}]`, rename: "Trocar o filtro de água" }]]);
    assert.equal(s.store.data.mirror[src].written.dueKey, "2027-05-02");
  });
  it("a timed task with the same time (in HA's ISO form) is the same", async () => {
    // the clock of the test, not the real one (on the real one the date is in the past and the task left)
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const o = occ("Lixo", at(2026, 11, 4, 19), { points: 10 }, { uid: "lixo" });
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    const rsrc = "rotina|calendar.casa|lixo";
    const rtag = tagOf(rsrc);
    s.todos.items.set(LIST, [{ uid: "t9", summary: "Lixo", status: "needs_action", due: "2026-11-04T19:00:00-03:00", description: `Rotina da casa do CronologIA · +10 pontos [cr:${rtag}]` }]);
    await s.m.sync();
    assert.deepEqual(services(s.ha), []);
    assert.equal(s.store.data.mirror[rsrc].uid, "t9");
    assert.equal(s.store.data.mirror[rsrc].written.occKey, o.key);
  });
  it("deleted in the list: respected until the next date", async () => {
    const s = setup({ maint: [maintItem()], items: [] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag, type: "manutencao", cal: "calendar.casa", evUid: "filtro" };
    await s.m.sync();
    assert.equal(s.store.data.mirror[src].gone, "2026-11-07");
    assert.equal(s.store.data.mirror[src].uid, null);
    await s.m.sync();
    assert.deepEqual(services(s.ha), [], "not added back for the same date");
    s.home.index.maint = [maintItem({ due: "2027-05-07" })];
    await s.m.sync();
    assert.equal(services(s.ha)[0][0], "add_item");
    assert.equal("gone" in s.store.data.mirror[src], false);
  });
  it("what is not wanted anymore (or another list) leaves the list", async () => {
    const s = setup({ maint: [], items: [marked()] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag, type: "manutencao" };
    s.store.data.mirror.other = { list: "todo.velha", uid: "z", tag: "x" };
    s.todos.states.set("todo.velha", { attributes: { supported_features: 1 } }); // can't delete there
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["remove_item", { item: ["t1"] }]]);
    assert.deepEqual(s.store.data.mirror, {});
  });
  it("1.221.0: the app has just opened and the calendar has not arrived: its task stays in the list", async () => {
    const s = setup({ maint: [], items: [marked()] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag, type: "manutencao", cal: "calendar.casa", evUid: "filtro" };
    s.home.leu = (cal) => cal !== "calendar.casa";
    await s.m.sync();
    assert.deepEqual([services(s.ha), Object.keys(s.store.data.mirror)], [[], [src]]);
    s.home.leu = () => true;
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["remove_item", { item: ["t1"] }]], "read, and it is not there: it left");
  });
  it("integration off: every task leaves", async () => {
    const s = setup({ maint: [maintItem()], items: [marked()], enabled: false });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag, type: "manutencao", written: { points: 30 } };
    assert.deepEqual(s.m.published(), {});
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["remove_item", { item: ["t1"] }]]);
  });
  it("problems: a list that does not exist, or that can't create and edit", async () => {
    const gone = setup({ maint: [maintItem()], features: null, items: null });
    await gone.m.sync();
    assert.match(gone.m.problem, /não existe mais/);
    const ro = setup({ maint: [maintItem()], features: 1 | 2 });
    await ro.m.sync();
    assert.match(ro.m.problem, /não deixa criar e editar/);
    assert.equal(ro.ha.sent.length, 0);
    assert.match(ro.m.status().problem, /não deixa/);
  });
  it("a list without descriptions: the task is found by its name while adding", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()], features: 1 | 2 | 4 | 16 });
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["add_item", { item: "Trocar o filtro", due_date: "2026-11-07" }]]);
    s.todos.items.set(LIST, [{ uid: "other", summary: "Trocar o filtro", status: "completed" }, { uid: "t5", summary: "Trocar o filtro", status: "needs_action", due: "2026-11-07" }]);
    await s.m.sync();
    assert.equal(s.store.data.mirror[src].uid, "t5");
    assert.equal(services(s.ha).length, 1);
  });
  it("a sync while another runs is done again afterwards", async () => {
    const s = setup({ maint: [maintItem()] });
    let release;
    s.ha.send = (msg) => {
      s.ha.sent.push(msg);
      return new Promise((r) => (release = r));
    };
    const first = s.m.sync();
    await flushPromises();
    await s.m.sync();
    assert.equal(s.m.again, true);
    release();
    await first;
    assert.deepEqual(s.m.scheduled, [300]);
    assert.equal(s.m.again, false);
  });
});

describe("Mirror: the room and the equipment go to the ResolvIA", () => {
  const app = {
    comodos: { lista: [{ id: "coz", nome: "Cozinha" }, { id: "sala", nome: "Sala" }] },
    equipamentos: {
      lista: [
        { id: "f-sala", nome: "Filtro de água", comodo: "Sala" },
        { id: "f-coz", nome: "Filtro de agua", comodo: "Cozinha" },
      ],
    },
  };
  it("fires resolvia_comodo with the ids (accents ignored, the item of that room), once per change", async () => {
    const s = setup({ maint: [maintItem()], app });
    const r = {};
    const d = s.m.desired(NOW).get("maint|calendar.casa|filtro");
    await s.m.shareLinks(LIST, d, r);
    await s.m.shareLinks(LIST, d, r);
    const fired = s.ha.sent.filter((x) => x.type === "fire_event");
    assert.equal(fired.length, 1);
    assert.deepEqual(fired[0], { type: "fire_event", event_type: "resolvia_comodo", event_data: { entity_id: LIST, tarefa: "Trocar o filtro", origem: "CronologIA", comodo: "coz", equipamento: "f-coz" } });
    assert.equal(r.links, "coz|f-coz|Trocar o filtro");
  });
  it("a room or equipment that is not there goes as null (to clear it); a routine without a room never sends", async () => {
    const s = setup({ maint: [maintItem({ room: "Garagem", equip: "Bicicleta" })], app });
    const d = s.m.desired(NOW).get("maint|calendar.casa|filtro");
    await s.m.shareLinks(LIST, d, {});
    assert.deepEqual(s.ha.sent[0].event_data, { entity_id: LIST, tarefa: "Trocar o filtro", origem: "CronologIA", comodo: null, equipamento: null });
    await s.m.shareLinks(LIST, { ...d, type: "rotina", room: "", equip: "", rooms: [], equips: [] }, {});
    assert.equal(s.ha.sent.length, 1, "a room set in the ResolvIA stays");
  });
  it("several rooms without equipments (1.49): a list of rooms", async () => {
    const s = setup({ maint: [maintItem({ room: "Cozinha", rooms: ["Cozinha", "Sala"], equip: "", equips: [] })], app });
    await s.m.shareLinks(LIST, s.m.desired(NOW).get("maint|calendar.casa|filtro"), {});
    assert.deepEqual(s.ha.sent[0].event_data, { entity_id: LIST, tarefa: "Trocar o filtro", origem: "CronologIA", comodo: ["coz", "sala"], equipamento: null });
  });
  it("a routine with a room (1.49): the ResolvIA gets it; taken out here, it is cleared there", async () => {
    const s = setup({ maint: [], app });
    const d = { src: "rotina|calendar.casa|cama", type: "rotina", summary: "Arrumar a cama", room: "Cozinha", rooms: ["Cozinha"], equip: "", equips: [] };
    const r = {};
    await s.m.shareLinks(LIST, d, r);
    assert.deepEqual(s.ha.sent[0].event_data, { entity_id: LIST, tarefa: "Arrumar a cama", origem: "CronologIA", comodo: "coz", equipamento: null });
    await s.m.shareLinks(LIST, { ...d, room: "", rooms: [] }, r);
    assert.deepEqual(s.ha.sent[1].event_data, { entity_id: LIST, tarefa: "Arrumar a cama", origem: "CronologIA", comodo: null, equipamento: null });
  });
  it("equipment of another room is used when none matches the room", async () => {
    const s = setup({ maint: [maintItem({ room: "Garagem", equip: "Filtro de água" })], app });
    await s.m.shareLinks(LIST, s.m.desired(NOW).get("maint|calendar.casa|filtro"), {});
    assert.equal(s.ha.sent[0].event_data.equipamento, "f-sala");
  });
  it("several equipments and rooms: the ResolvIA gets them all (lists)", async () => {
    const two = { ...app, equipamentos: { lista: [...app.equipamentos.lista, { id: "tv", nome: "TV", comodo: "Sala" }] } };
    const s = setup({ maint: [maintItem({ room: "Cozinha", rooms: ["Cozinha", "Sala"], equip: "Filtro de água", equips: ["Filtro de água", "TV", "Bicicleta"] })], app: two });
    const r = {};
    await s.m.shareLinks(LIST, s.m.desired(NOW).get("maint|calendar.casa|filtro"), r);
    assert.deepEqual(s.ha.sent[0].event_data, { entity_id: LIST, tarefa: "Trocar o filtro", origem: "CronologIA", comodo: ["coz", "sala"], equipamento: ["f-coz", "tv"] });
    assert.equal(r.links, "coz,sala|f-coz,tv|Trocar o filtro");
  });
  it("without the InventarIA lists nothing is sent", async () => {
    const s = setup({ maint: [maintItem()], app: { comodos: null, equipamentos: null } });
    await s.m.shareLinks(LIST, s.m.desired(NOW).get("maint|calendar.casa|filtro"), {});
    assert.equal(s.ha.sent.length, 0);
  });
});

describe("Mirror: concluded in the list", () => {
  const rsrc = "rotina|calendar.casa|cama";
  const routine = () => occ("Arrumar a cama", "2026-11-02", { after: { n: 2, unit: "dias" }, points: 10 }, { uid: "cama" });
  const linked = (s, o) => {
    s.store.data.mirror[rsrc] = { list: LIST, uid: "t1", tag: tagOf(rsrc), type: "rotina", cal: "calendar.casa", evUid: "cama", written: { occKey: o.key, summary: "Arrumar a cama", points: 10 } };
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "completed", due: "2026-11-02" }]);
  };

  it("waits 3 s for who did it, then marks it done here with no one", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    assert.equal(s.m.pending.has(rsrc), true);
    assert.equal(s.home.calls.length, 0);
    mock.timers.tick(3000);
    await flushPromises();
    assert.deepEqual(s.home.calls, [["check", o.key, true, "ResolvIA", "rotina", "", 0, 0]]);
    const ld = s.store.data.mirror[rsrc].lastDone;
    assert.equal(ld.occKey, o.key);
    assert.equal(ld.pointsKey, o.key);
    assert.equal(ld.who, null);
    assert.deepEqual(s.m.scheduled.at(-1), 500);
  });
  it("1.232.4: quem fez, dito logo depois, conta também quando só chega 1 hora mais tarde (esta agenda estava fechada)", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    mock.timers.tick(3000);
    await flushPromises();
    mock.timers.tick(3600000);
    await s.m.onPoints("somar", LIST, "t1", "Ana", NOW + 8000);
    await flushPromises();
    assert.deepEqual(s.home.calls.at(-1), ["check", o.key, true, "ResolvIA", "rotina", "Ana", 0, NOW + 8000]);
  });
  it("the name arriving while waiting (cronologia_pontos somar) is used right away", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    await s.m.onPoints("somar", LIST, "t1", "Aurora");
    assert.deepEqual(s.home.calls, [["check", o.key, true, "ResolvIA", "rotina", "Aurora", 0, 0]]);
    assert.equal(s.m.pending.size, 0);
    mock.timers.tick(5000);
    await flushPromises();
    assert.equal(s.home.calls.length, 1, "the 3 s timer was cancelled");
  });
  it("the name arriving before the completion is seen (a hint) is used when it is seen", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "needs_action", due: "2026-11-02" }]);
    await s.m.sync();
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    assert.equal(s.home.calls.length, 0);
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "completed", due: "2026-11-02" }]);
    await s.m.sync();
    await flushPromises();
    assert.deepEqual(s.home.calls, [["check", o.key, true, "ResolvIA", "rotina", "Davi", 0, 0]]);
  });
  it("1.232.5: feita com este app fechado, vai com a hora em que foi feita, e a semana daquele dia espera", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: true, routine: true }, occurrences: [o] });
    linked(s, o);
    const src = "maint|calendar.casa|filtro";
    s.store.data.mirror[src] = { list: LIST, uid: "t2", tag: tagOf(src), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: maintItem().key, summary: "Trocar o filtro", points: 30 } };
    s.home.index.maint = [maintItem()];
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "needs_action", due: "2026-11-02" }, { uid: "t2", summary: "Trocar o filtro", status: "needs_action", due: "2026-11-07" }]);
    await s.m.sync();
    const em = NOW - 86400000;
    const dia = (ms) => new Date(ms).toISOString().slice(0, 10);
    await s.m.onPoints("somar", LIST, "t1", "Davi", em);
    await s.m.onPoints("somar", LIST, "t2", "Aurora", em);
    assert.deepEqual([s.m.chegando(dia(NOW)), s.m.chegando(dia(em))], [true, false]);
    let naHora = null;
    s.home.check = (...a) => ((naHora = s.m.chegando(dia(NOW))), s.home.calls.push(["check", ...a]));
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "completed", due: "2026-11-02" }, { uid: "t2", summary: "Trocar o filtro", status: "completed", due: "2026-11-07" }]);
    await s.m.sync();
    await flushPromises();
    assert.deepEqual(s.home.calls.sort(), [["check", o.key, true, "ResolvIA", "rotina", "Davi", 0, em], ["maintDone", "calendar.casa", "filtro", "ResolvIA", "Aurora", em]]);
    assert.equal(s.store.data.mirror[src].lastDone.pointsKey, `maint|calendar.casa|filtro|${dia(em)}`);
    assert.deepEqual([naHora, s.m.chegando(dia(NOW))], [true, false], "enquanto marca, ainda a caminho");
  });
  it("a hint older than a minute is ignored", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    s.m.hints.set(`${LIST}|t1`, { who: "Davi", at: NOW - 61000 });
    await s.m.sync();
    assert.equal(s.m.pending.has(rsrc), true);
  });
  it("the name arriving after it was processed gives the points then (Quem fez? took a while)", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    mock.timers.tick(3000);
    await flushPromises();
    mock.timers.tick(60000);
    await s.m.onPoints("somar", LIST, "t1", "Aurora");
    assert.deepEqual(s.home.calls.at(-1), ["check", o.key, true, "ResolvIA", "rotina", "Aurora", 0, 0]);
    assert.equal(s.store.data.mirror[rsrc].lastDone.who, "Aurora");
  });
  it("Desfazer in the ResolvIA: before processing cancels; after, unchecks here", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    await s.m.onPoints("desfazer", LIST, "t1", "");
    mock.timers.tick(5000);
    await flushPromises();
    assert.equal(s.home.calls.length, 0);
    // again, now processed first
    await s.m.sync();
    mock.timers.tick(3000);
    await flushPromises();
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.deepEqual(s.home.calls.at(-1), ["check", o.key, false, "ResolvIA", "rotina", ""]);
    assert.equal(s.store.data.mirror[rsrc].lastDone, null);
  });
  it("processing when the task is no longer concluded does nothing (and syncs again)", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status: "needs_action", due: "2026-11-02" }]);
    mock.timers.tick(3000);
    await flushPromises();
    assert.equal(s.home.calls.length, 0);
    assert.deepEqual(s.m.scheduled.at(-1), 0);
  });
  it("a maintenance concluded there is done here (maintDone) with the points key of the day", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const src = "maint|calendar.casa|filtro";
    const s = setup({ mirror: { list: LIST, maint: true, routine: false }, maint: [maintItem()] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag: tagOf(src), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: maintItem().key, summary: "Trocar o filtro", points: 30 } };
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Trocar o filtro", status: "completed", due: "2026-11-07" }]);
    await s.m.sync();
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    assert.deepEqual(s.home.calls, [["maintDone", "calendar.casa", "filtro", "ResolvIA", "Davi", 0]]);
    const ld = s.store.data.mirror[src].lastDone;
    assert.equal(ld.pointsKey, `maint|calendar.casa|filtro|${new Date(NOW).toISOString().slice(0, 10)}`);
    // Foi outra pessoa (trocar): the points go to her
    s.store.pointsByKey = () => ({ key: ld.pointsKey });
    await s.m.onPoints("trocar", LIST, "t1", "Aurora");
    assert.deepEqual(s.home.calls.at(-1), ["reassign", ld.pointsKey, "Aurora"]);
    assert.equal(ld.who, "Aurora");
    // and Desfazer brings the maintenance back
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.deepEqual(s.home.calls.at(-1), ["maintUndo", "calendar.casa", "filtro"]);
  });
  it("Desfazer in the ResolvIA that fails here (the calendar refuses): warned, and not tried again", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const src = "maint|calendar.casa|filtro";
    const s = setup({ mirror: { list: LIST, maint: true, routine: false }, maint: [maintItem()] });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag: tagOf(src), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: maintItem().key, summary: "Trocar o filtro", points: 30 } };
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Trocar o filtro", status: "completed", due: "2026-11-07" }]);
    await s.m.sync();
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    s.home.maintUndo = async () => {
      throw new Error("Esse calendário não deixa mudar eventos");
    };
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.match(s.m.log.lines.at(-1)[1], /Desfazer pelo ResolvIA: Esse calendário não deixa mudar eventos/);
    assert.equal(s.store.data.mirror[src].lastDone, null, "forgotten: a second Desfazer does nothing");
    s.home.maintUndo = async () => assert.fail("not again");
    await s.m.onPoints("desfazer", LIST, "t1", "");
  });
  it("Desfazer more than 30 minutes later does nothing", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o] });
    linked(s, o);
    await s.m.sync();
    mock.timers.tick(3000);
    await flushPromises();
    const n = s.home.calls.length;
    mock.timers.tick(31 * 60000);
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.equal(s.home.calls.length, n);
  });
  it("a failure to mark it done is kept (no points later for it)", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const src = "maint|calendar.casa|filtro";
    const s = setup({ mirror: { list: LIST, maint: true, routine: false }, maint: [maintItem()] });
    s.home.maintDone = async () => {
      throw new Error("calendário fora");
    };
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag: tagOf(src), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: maintItem().key, summary: "Trocar o filtro", points: 30 } };
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Trocar o filtro", status: "completed", due: "2026-11-07" }]);
    await s.m.sync();
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    assert.equal(s.store.data.mirror[src].lastDone.failed, "calendário fora");
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    assert.equal(s.home.calls.length, 0);
  });
  it("after it was done here, a still-concluded task is brought back with the next date", async () => {
    const o = routine();
    const moved = occ("Arrumar a cama", "2026-11-04", { after: { n: 2, unit: "dias" }, points: 10 }, { uid: "cama" });
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [moved] });
    linked(s, o);
    s.store.data.mirror[rsrc].lastDone = { occKey: o.key, at: NOW };
    await s.m.sync();
    const [sv, data] = services(s.ha)[0];
    assert.equal(sv, "update_item");
    assert.equal(data.status, "needs_action");
    assert.equal(data.due_date, "2026-11-04");
  });
  it("1.232.4: desfeita na agenda, concluir de novo na lista conta de novo (rotina e manutenção); a que não deu para marcar também", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
    const msrc = "maint|calendar.casa|filtro";
    const na = (s, status) => s.todos.items.set(LIST, [{ uid: "t1", summary: "Arrumar a cama", status, due: "2026-11-02" }, { uid: "t2", summary: "Trocar o filtro", status, due: "2026-11-07" }]);
    for (const falha of [false, true]) {
      const o = routine();
      const s = setup({ mirror: { list: LIST, maint: true, routine: true }, occurrences: [o], maint: [maintItem()] });
      linked(s, o);
      s.store.data.mirror[msrc] = { list: LIST, uid: "t2", tag: tagOf(msrc), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: maintItem().key, summary: "Trocar o filtro", points: 30 } };
      const { check, maintDone } = s.home;
      if (falha) s.home.check = s.home.maintDone = async () => Promise.reject(new Error("calendário fora"));
      const concluir = async () => {
        na(s, "completed");
        await s.m.sync();
        mock.timers.tick(3000);
        await flushPromises();
      };
      await concluir();
      assert.equal(!!s.store.data.mirror[rsrc].lastDone.failed, falha);
      Object.assign(s.home, { check, maintDone });
      const antes = s.home.calls.length;
      // desfeita aqui: a ocorrência volta a ser a mesma, e a lista a mostra por fazer
      na(s, "needs_action");
      await s.m.sync();
      assert.equal(s.store.data.mirror[rsrc].lastDone, null);
      await concluir();
      assert.deepEqual(s.home.calls.slice(antes).map((c) => c[0]).sort(), ["check", "maintDone"], falha ? "depois da falha" : "depois do Desfazer");
    }
  });
  it("1.232.4: feita há pouco, com a data nova sem chegar do calendário: a tarefa reaberta na lista não apaga o que já contou", async () => {
    const o = routine();
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences: [o], checks: { [o.key]: { at: new Date(NOW).toISOString() } } });
    linked(s, o);
    s.todos.items.get(LIST)[0].status = "needs_action";
    const ld = { occKey: o.key, at: NOW, pointsKey: o.key, who: "Ana" };
    s.store.data.mirror[rsrc].lastDone = ld;
    await s.m.sync();
    assert.equal(s.store.data.mirror[rsrc].lastDone, ld);
  });
  it("onPoints for a task that is not the mirror's only keeps a hint for somar", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup();
    await s.m.onPoints("somar", LIST, "zz", "Davi");
    await s.m.onPoints("desfazer", LIST, "yy", "");
    assert.deepEqual([...s.m.hints.keys()], [`${LIST}|zz`]);
  });
  it("find() returns the record of a list item", () => {
    const s = setup();
    s.store.data.mirror.a = { list: LIST, uid: "t1" };
    assert.deepEqual(s.m.find(LIST, "t1"), ["a", { list: LIST, uid: "t1" }]);
    assert.deepEqual(s.m.find(LIST, "t2"), [null, null]);
  });
});

describe("Mirror 1.232.4: o que foi concluído na lista com este app fechado, ou na virada do dia", () => {
  const src = "rotina|calendar.casa|louca";
  const diaria = (dia, extra = {}) => occ("Lavar a louça", dia, { points: 10 }, { uid: "louca", raw: { rrule: "FREQ=DAILY", recurrence_id: dia.replace(/-/g, "") }, ...extra });
  const DIAS = ["2026-10-31", "2026-11-01", "2026-11-02", "2026-11-03"].map((d) => diaria(d));
  const [sab, dom, seg] = DIAS;
  /** A tarefa mostrava a vez `o`, e está concluída na lista. */
  const casa = ({ o = dom, checks = {}, occurrences = DIAS, agora = NOW, recados = null } = {}) => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: agora });
    const s = setup({ mirror: { list: LIST, maint: false, routine: true }, occurrences, checks });
    s.store.data.mirror[src] = { list: LIST, uid: "t1", tag: tagOf(src), type: "rotina", cal: "calendar.casa", evUid: "louca", written: { occKey: o.key, summary: "Lavar a louça", points: 10 } };
    s.todos.items.set(LIST, [{ uid: "t1", summary: "Lavar a louça", status: "completed", due: "2026-11-01" }]);
    s.home.recados = recados && { conferir: () => recados(s) };
    return s;
  };
  const feitas = async (s) => {
    await s.m.sync();
    mock.timers.tick(3000);
    await flushPromises();
    return s.home.calls.map(([oque, key, , , , quem]) => [oque, key, quem]);
  };

  it("concluída às 23h59 e vista depois da meia-noite: é a de ontem, em vez de voltar por fazer sem contar", async () => {
    const s = casa({ agora: at(2026, 11, 2, 0, 0, 1).getTime() });
    await s.m.onPoints("somar", LIST, "t1", "Ana", at(2026, 11, 1, 23, 59, 58).getTime());
    assert.deepEqual(await feitas(s), [["check", dom.key, "Ana"]]);
    assert.equal(s.store.data.mirror[src].lastDone.occKey, dom.key);
    // feita, a próxima volta para a lista
    s.store.data.checks[dom.key] = { at: new Date().toISOString() };
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["update_item", { item: "t1", status: "needs_action", due_date: "2026-11-02", description: `Rotina da casa do CronologIA · +10 pontos [cr:${tagOf(src)}]` }]]);
  });
  it("sem o nome (concluída na Alexa ou na tela do Home Assistant), é a que a tarefa mostrava", async () => {
    assert.deepEqual(await feitas(casa({ o: sab })), [["check", sab.key, ""]]);
  });
  it("o ResolvIA disse quem e quando, com este app fechado: a do dia em que foi concluída, como com ele aberto", async () => {
    // fechado desde sábado; concluída hoje de manhã: é a de hoje. O recado chega antes de a lista ser vista
    const hoje = casa({ o: sab, recados: (s) => s.home.calls.length || s.m.onPoints("somar", LIST, "t1", "Ana", at(2026, 11, 2, 9).getTime()) });
    assert.deepEqual(await feitas(hoje), [["check", seg.key, "Ana"]]);
    mock.timers.reset();
    // concluída no domingo, e aberto na segunda: a de domingo
    const ontem = casa({ o: sab });
    await ontem.m.onPoints("somar", LIST, "t1", "Ana", at(2026, 11, 1, 9).getTime());
    assert.deepEqual(await feitas(ontem), [["check", dom.key, "Ana"]]);
    mock.timers.reset();
    // adiantada no sábado (a tarefa já mostrava a de domingo)
    const antes = casa();
    await antes.m.onPoints("somar", LIST, "t1", "Ana", at(2026, 10, 31, 22).getTime());
    assert.deepEqual(await feitas(antes), [["check", dom.key, "Ana"]]);
  });
  it("já feita ou pulada na agenda, mudada de dia ou tirada: a tarefa só volta com a data nova", async () => {
    const marcada = casa({ checks: { [dom.key]: { at: "x", skipped: true } } });
    assert.deepEqual(await feitas(marcada), []);
    assert.equal(services(marcada.ha)[0][1].due_date, "2026-11-02");
    mock.timers.reset();
    assert.deepEqual(await feitas(casa({ occurrences: [seg] })), []);
    mock.timers.reset();
    // a manutenção que mudou de dia na agenda
    const msrc = "maint|calendar.casa|filtro";
    const s = setup({ mirror: { list: LIST, maint: true, routine: false }, maint: [maintItem()], items: [{ uid: "t1", summary: "Trocar o filtro", status: "completed", due: "2026-11-01" }] });
    s.store.data.mirror[msrc] = { list: LIST, uid: "t1", tag: tagOf(msrc), type: "manutencao", cal: "calendar.casa", evUid: "filtro", written: { occKey: "calendar.casa|filtro|2026-11-01", summary: "Trocar o filtro", points: 30 } };
    await s.m.sync();
    assert.deepEqual([s.home.calls, s.m.pending.size], [[], 0]);
  });
  it("quem fez, dito com este app fechado, vale por 10 minutos depois de ele abrir: a lista pode demorar", async () => {
    for (const [min, quem] of [[9, "Ana"], [11, ""]]) {
      const s = casa({ o: seg });
      await s.m.onPoints("somar", LIST, "t1", "Ana", NOW - 3600000);
      mock.timers.tick(min * 60000);
      assert.deepEqual(await feitas(s), [["check", seg.key, quem]]);
      mock.timers.reset();
    }
  });
  it("concluída, trocada de pessoa ou desfeita antes de a lista chegar: vale o último, e a conclusão de antes fica", async () => {
    const s = casa({ o: seg });
    const antes = { occKey: dom.key, at: NOW - 60000, pointsKey: dom.key, who: "Beto" };
    s.store.data.mirror[src].lastDone = antes;
    await s.m.onPoints("somar", LIST, "t1", "Ana");
    await s.m.onPoints("trocar", LIST, "t1", "Davi");
    assert.deepEqual([...s.m.hints.values()].map((h) => h.who), ["Davi"]);
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.deepEqual([s.m.hints.size, s.home.calls, s.store.data.mirror[src].lastDone], [0, [], antes]);
    await s.m.onPoints("somar", LIST, "t1", "Carla");
    assert.deepEqual(await feitas(s), [["check", seg.key, "Carla"]]);
  });
  it("a de só uma vez sai da lista ao ser feita: o Quem fez?, o Foi outra pessoa e o Desfazer do ResolvIA ainda valem, por meia hora", async () => {
    const s = casa({ o: seg, occurrences: [] });
    const saiu = async (quem) => {
      s.store.data.mirror[src] = { ...s.store.data.mirror[src], list: LIST, uid: "t1", type: "rotina", lastDone: { occKey: seg.key, at: Date.now(), pointsKey: seg.key, who: quem } };
      await s.m.sync();
      assert.equal(src in s.store.data.mirror, false, "saiu da lista");
      s.home.calls.length = 0;
    };
    s.store.pointsByKey = () => ({ key: seg.key });
    await saiu("Ana");
    await s.m.onPoints("trocar", LIST, "t1", "Beto");
    assert.deepEqual(s.home.calls, [["reassign", seg.key, "Beto"]]);
    await s.m.onPoints("desfazer", LIST, "t1", "");
    assert.deepEqual(s.home.calls.at(-1), ["check", seg.key, false, "ResolvIA", "rotina", ""]);
    // desfeita uma vez: nada mais a trocar
    await s.m.onPoints("trocar", LIST, "t1", "Ana");
    assert.equal(s.home.calls.length, 2);
    // feita sem dizer quem, e o nome depois
    await saiu(null);
    await s.m.onPoints("somar", LIST, "t1", "Davi");
    assert.deepEqual(s.home.calls, [["check", seg.key, true, "ResolvIA", "rotina", "Davi", 0, 0]]);
    // meia hora depois, não; e a próxima que sai tira da memória a velha
    mock.timers.tick(31 * 60000);
    await s.m.onPoints("trocar", LIST, "t1", "Ana");
    assert.equal(s.home.calls.length, 1);
    s.m.lembrarSaida({ list: LIST, uid: "t2" });
    assert.equal(s.m.saiu.size, 0);
  });
  it("o Desfazer mandado até meia hora depois vale, mesmo que este app só abra de manhã; o de mais tarde, não", async () => {
    for (const [min, feito] of [[20, [["check", dom.key, ""]]], [40, []]]) {
      const s = casa({ o: seg });
      s.store.data.mirror[src].lastDone = { occKey: dom.key, at: NOW - 12 * 3600000, pointsKey: dom.key, who: "Ana" };
      await s.m.onPoints("desfazer", LIST, "t1", "", NOW - 12 * 3600000 + min * 60000);
      assert.deepEqual(s.home.calls.map(([oque, key, , , , quem]) => [oque, key, quem]), feito);
      mock.timers.reset();
    }
  });
});

describe("Mirror: without the options, and its clock", () => {
  it("without enabled, scored and onChange: on, with the points, and a change goes nowhere", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()] });
    const m = new Mirror({ ha: s.ha, store: s.store, todos: s.todos, home: s.home, log: makeLog() });
    assert.deepEqual(m.active(), m.settings(), "on");
    await m.sync();
    assert.match(services(s.ha)[0][1].description, /\+30 pontos/, "with the points");
  });

  it("start: the first sync after 4 s, then every 2 minutes; schedule takes the one before back; a failure only goes to the log", async () => {
    mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
    const s = setup();
    const log = makeLog();
    const m = new Mirror({ ha: s.ha, store: s.store, todos: s.todos, home: s.home, log });
    let n = 0;
    m.sync = async () => {
      n++;
      if (n === 3) throw new Error("a lista sumiu");
    };
    m.start();
    mock.timers.tick(3999);
    assert.equal(n, 0);
    mock.timers.tick(1);
    assert.equal(n, 1);
    mock.timers.tick(2 * 60 * 1000);
    assert.equal(n, 2);
    m.schedule(500);
    m.schedule(500);
    mock.timers.tick(500);
    assert.equal(n, 3, "two schedules close together: one sync");
    await flushPromises();
    assert.match(JSON.stringify(log.lines), /Levar para o ResolvIA: a lista sumiu/);
  });
});

describe("Mirror: the other cases", () => {
  it("published and status count only the tasks written; a store without the mirror yet", () => {
    const s = setup();
    s.store.data.mirror = { a: { list: LIST, type: "rotina" }, b: { uid: "t2", list: LIST, type: "rotina" }, c: { uid: "t3", list: LIST, type: "manutencao", written: {} } };
    assert.deepEqual(s.m.published(), { [LIST]: { t3: { pontos: 0, tipo: "manutencao" } } });
    assert.equal(s.m.status().count, 2);
    delete s.store.data.mirror;
    assert.deepEqual(s.m.recs, {});
    assert.ok(s.store.data.mirror, "created");
  });
  it("remove: no task yet, or a list that cannot delete: nothing; a failure only warns", async () => {
    const s = setup({ features: 0 });
    await s.m.remove({ list: LIST });
    await s.m.remove({ uid: "t1", list: LIST });
    assert.equal(services(s.ha).length, 0);
    const t = setup();
    t.m.call = () => Promise.reject(new Error("fora do ar"));
    await t.m.remove({ uid: "t1", list: LIST });
  });
  it("process: gone from the records, still open in the list (sync again), done: a maintenance whose date did not move keeps its key", async () => {
    const s = setup({ items: [{ uid: "t1", status: "needs_action" }, { uid: "t2", status: "completed" }] });
    await s.m.process("nada");
    s.store.data.mirror = { m: { uid: "t1", list: LIST, type: "manutencao", cal: "calendar.casa", evUid: "f", written: { occKey: "k", summary: "Filtro" } } };
    await s.m.process("m");
    assert.deepEqual(s.m.scheduled, [0], "still open: look again");
    s.store.data.mirror.m.uid = "t2";
    s.home.maintResult = { moved: false, key: "maint-key" };
    await s.m.process("m");
    assert.deepEqual(s.store.data.mirror.m.lastDone.pointsKey, "maint-key");
    assert.equal(s.store.data.mirror.m.lastDone.who, null);
  });
});

describe("Mirror 1.182.1: no copies of the same task", () => {
  const src = "maint|calendar.casa|filtro";
  const tag = tagOf(src);
  const NO_NOTES = 1 | 2 | 4 | 16; // create, delete, update, due date: no description (no marker)
  const plain = (uid, extra = {}) => ({ uid, summary: "Trocar o filtro", status: "needs_action", due: "2026-11-07", ...extra });
  const marked = (uid, extra = {}) => plain(uid, { description: `Refil X\n\nManutenção do CronologIA · +30 pontos [cr:${tag}]`, ...extra });
  const link = (s, uid = "t1") => (s.store.data.mirror[src] = { list: LIST, uid, tag, type: "manutencao", cal: "calendar.casa", evUid: "filtro" });

  it("a list without notes that read empty for a moment: the task is found again by its name, not added again at the next date", async () => {
    const s = setup({ maint: [maintItem()], features: NO_NOTES, items: [] });
    link(s);
    await s.m.sync();
    assert.equal(s.store.data.mirror[src].uid, null, "not in the list: taken as deleted");
    s.todos.items.set(LIST, [plain("t1")]);
    s.home.index.maint = [maintItem({ due: "2027-05-07" })];
    await s.m.sync();
    assert.equal(s.store.data.mirror[src].uid, "t1");
    assert.equal("gone" in s.store.data.mirror[src], false);
    assert.deepEqual(services(s.ha), [["update_item", { item: "t1", status: "needs_action", due_date: "2027-05-07" }]], "the same task, with the new date");
  });

  it("the list gave the task another id: found again by its marker in the same sync", async () => {
    const s = setup({ maint: [maintItem()], items: [marked("t2")] });
    link(s);
    await s.m.sync();
    assert.equal(s.store.data.mirror[src].uid, "t2");
    assert.equal("gone" in s.store.data.mirror[src], false);
    assert.deepEqual(services(s.ha), []);
  });

  it("the open copies with its marker leave the list; the linked one, a done one and one without the marker stay", async () => {
    const s = setup({ maint: [maintItem()], items: [marked("t1"), marked("t2"), marked("t3", { status: "completed" }), plain("t4"), marked("t5")] });
    link(s);
    await s.m.sync();
    assert.deepEqual(services(s.ha), [["remove_item", { item: ["t2", "t5"] }]]);
    assert.ok(s.m.log.lines.some(([lv, m]) => lv === "info" && /saíram 2 cópias de "Trocar o filtro"/.test(m)));
    assert.equal(s.todos.refreshed, 1);
  });

  it("a list without notes: the open copies with its name leave; one of another link stays", async () => {
    const s = setup({ maint: [maintItem()], features: NO_NOTES, items: [plain("t1"), plain("t2"), plain("t3", { status: "completed" }), plain("t9", { summary: "Outra" }), plain("t7")] });
    link(s);
    // a routine taken to another list (not there now), linked to t7
    s.store.data.app.mirror = { maint_list: LIST, routine_list: "todo.outra" };
    s.home.occurrences = () => [occ("Regar as plantas", "2026-11-05", { after: 3 }, { uid: "r9" })];
    s.store.data.mirror["rotina|calendar.casa|r9"] = { list: "todo.outra", uid: "t7", tag: "x", type: "rotina" };
    await s.m.sync();
    assert.deepEqual(services(s.ha).filter(([sv]) => sv === "remove_item"), [["remove_item", { item: ["t2"] }]]);
    assert.ok(s.m.log.lines.some(([, m]) => /saiu 1 cópia/.test(m)));
  });

  it("a list without notes and two tasks with the same name there: nothing leaves (each one is a task)", async () => {
    mock.timers.enable({ apis: ["Date"], now: NOW });
    const s = setup({ maint: [maintItem()], features: NO_NOTES, items: [plain("t1"), plain("t2")], occurrences: [occ("Trocar o filtro", "2026-11-05", {}, { uid: "r1" })] });
    link(s);
    await s.m.sync();
    assert.equal(services(s.ha).filter(([sv]) => sv === "remove_item").length, 0);
    assert.equal(s.store.data.mirror["rotina|calendar.casa|r1"].uid, "t2", "the other one found by its name");
  });

  it("a list that cannot delete keeps the copies; a failure to take them out only warns", async () => {
    const keep = setup({ maint: [maintItem()], features: 1 | 4 | 16 | 64, items: [marked("t1"), marked("t2")] });
    link(keep);
    await keep.m.sync();
    assert.deepEqual(services(keep.ha), []);
    const fail = setup({ maint: [maintItem()], items: [marked("t1"), marked("t2")] });
    link(fail);
    fail.m.call = () => Promise.reject(new Error("fora do ar"));
    await fail.m.sync();
    assert.ok(fail.m.log.lines.some(([lv, m]) => lv === "warn" && /cópias de "Trocar o filtro": fora do ar/.test(m)));
  });
});
