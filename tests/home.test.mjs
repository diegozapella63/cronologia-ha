// home.js: the models seen from the server — Feito / Pular / Desfazer of routines,
// maintenance done and undone, phone alerts of doses, points from the ResolvIA and
// automations, the placar (rollover), people and pets, Trazer do ResolvIA.
// Driven with a fake Home Assistant, a real Store in a temp folder, and mocked time.
import { at, makeLog, tmpDir, flushPromises } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { Home, TODOS, ofApp } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Todos } from "../cronologia/rootfs/app/lib/todos.js";
import { parseKind, occurrenceKey, buildDescription, isoWithOffset, outraVez } from "../cronologia/rootfs/app/lib/kinds.js";
import { asActor } from "../cronologia/rootfs/app/lib/actor.js";

const NOW = at(2026, 11, 2, 14, 0).getTime(); // Monday
const CAL = "calendar.casa";
const hashOf = (key) => crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
let dir;

beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-home-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

function fakeHA() {
  const ha = { ready: true, sent: [], fail: null, reply: null };
  ha.send = async (msg) => {
    ha.sent.push(msg);
    if (ha.fail && ha.fail(msg)) throw Object.assign(new Error("falhou"), { code: "failed" });
    return ha.reply ? ha.reply(msg) : null;
  };
  ha.subscribe = () => ({ unsubscribe() {} });
  ha.on = () => {};
  return ha;
}

const SCORE = { enabled: true, participants: ["Davi", "Aurora"], period: "semana" };
// the players and their phones, as Home Assistant has them (the apps look at the person, never at a device)
const PLAYERS = {
  persons: [
    { id: "person.davi", name: "Davi", user_id: "u-davi", trackers: ["device_tracker.pixel_8"] },
    { id: "person.aurora", name: "Aurora", user_id: "u-aurora", trackers: ["device_tracker.galaxy_s23"] },
  ],
  targets: ["mobile_app_pixel_8", "mobile_app_galaxy_s23"],
};

/** A Home with the given calendars' events, app settings and HA persons. */
function setup({ app = { score: SCORE }, events = {}, features = 7, persons = [], targets = [], todos = null } = {}) {
  fs.rmSync(`${dir}/cronologia.json`, { force: true }); // (1.222.0: a move writes the file at once; each setup starts empty)
  const store = new Store(dir, makeLog());
  store.setApp(app);
  const ha = fakeHA();
  const log = makeLog();
  const calStates = new Map(Object.keys({ [CAL]: 1, ...events }).map((id) => [id, { state: "off", attributes: { supported_features: typeof features === "object" ? features[id] ?? 7 : features } }]));
  const changes = [];
  const home = new Home({ ha, store, log, rest: "http://ha/api", token: "", calState: () => calStates, gerencia: { state: { ligado: false } }, todos, onChange: (ix) => changes.push(ix) });
  for (const [cal, evs] of Object.entries({ [CAL]: [], ...events })) home.tracked.set(cal, { sub: null, poll: null, events: evs, day: "2026-11-02" });
  for (const p of persons) home.persons.set(p.id, p);
  home.targets = new Set(targets);
  return { home, store, ha, log, changes };
}
const sentOf = (ha, type) => ha.sent.filter((m) => m.type === type);
const notifications = (ha) => ha.sent.filter((m) => m.type === "call_service" && m.domain === "notify");

// ------------------------------------------------------------------ events

const AFTER = "#rotina\nQuem faz: Davi\nPontos: 10\nVolta: 2 dias depois de feita\nFeito em: 30/10/2026\nDobrar o edredom";
const cama = (extra = {}) => ({ uid: "cama", summary: "Arrumar a cama", start: "2026-11-02", end: "2026-11-03", description: AFTER, ...extra });
const lixo = (day = "2026-11-02") => ({ uid: "lixo", summary: "Tirar o lixo", start: day, end: day.replace(/\d+$/, (d) => String(+d + 1).padStart(2, "0")), description: "#rotina\nQuem faz: Aurora\nPontos: 5", rrule: "FREQ=DAILY", recurrence_id: day.replace(/-/g, "") });
const MAINT = "#manutenção\nQuem faz: Davi\nA cada: 6 meses\nAvisar: 7 dias antes\nFeito em: 07/05/2026\nPontos: 30\nCômodo: Cozinha";
const filtro = (extra = {}) => ({ uid: "filtro", summary: "Trocar o filtro", start: "2026-11-07", end: "2026-11-08", description: MAINT, location: "Cozinha", ...extra });
const dose = (h, m, extra = {}) => {
  const s = at(2026, 11, 2, h, m);
  const iso = (d) => `2026-11-02T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:00-03:00`;
  return { uid: `dose-${h}${m}`, summary: "Cálcio", start: iso(s), end: iso(new Date(s.getTime() + 15 * 60000)), description: "#remédio\nDose: 1 comprimido\nQuem toma: Aurora", ...extra };
};
const keyOf = (raw, cal = CAL) => occurrenceKey(cal, raw);

describe("Home: people", () => {
  const persons = [
    { id: "person.davi", name: "Davi Souza", user_id: "u-davi", trackers: ["device_tracker.pixel_8"] },
    { id: "person.aurora", name: "Aurora", user_id: "u-aurora", trackers: ["device_tracker.galaxy_s23", "device_tracker.tablet"] },
  ];
  it("personOfUser: by Home Assistant user, else by first name, else the first word given", () => {
    const { home } = setup({ persons });
    assert.equal(home.personOfUser("u-aurora", "whatever"), "Aurora");
    assert.equal(home.personOfUser("u-x", "davi silva"), "Davi Souza");
    assert.equal(home.personOfUser("", "  Maria   Clara "), "Maria");
    assert.equal(home.personOfUser("", ""), "");
  });
  // 1.54.0: the app looks at the person, never at a device
  it("phonesOf: the phones tied to the person in Home Assistant (all of them, first name enough); none: the person chosen for them", () => {
    const { home } = setup({ persons, targets: ["mobile_app_pixel_8", "mobile_app_galaxy_s23", "mobile_app_tablet"], app: { people: { Mimi: { pet: true, care: "Aurora" }, Vó: {}, Lia: { care: "Mimi" } } } });
    assert.deepEqual(home.phonesOf("Aurora"), ["mobile_app_galaxy_s23", "mobile_app_tablet"]);
    assert.deepEqual(home.phonesOf("davi"), ["mobile_app_pixel_8"], "first name of the person entity");
    assert.deepEqual(home.phonesOf("mimi"), ["mobile_app_galaxy_s23", "mobile_app_tablet"], "a pet: on the phones of the person chosen for it");
    assert.deepEqual(home.phonesOf("Vó"), [], "none chosen: Quem cuida");
    assert.deepEqual(home.phonesOf("Lia"), [], "the one chosen has no phone either");
    assert.deepEqual(home.phonesOf(""), []);
  });
  it("a tracker without a mobile app gives no phone", () => {
    const { home } = setup({ persons, targets: [] });
    assert.deepEqual(home.phonesOf("Davi"), []);
  });
  it("Quem cuida: people; their phones (a phone of before 1.54.0 not yet migrated counts for nothing)", () => {
    const { home } = setup({ persons, targets: ["mobile_app_pixel_8", "mobile_app_galaxy_s23"], app: { alerts: { caregivers: ["Davi Souza", "Zeca", "mobile_app_galaxy_s23"] } } });
    assert.deepEqual(home.settings().caregivers, ["Davi Souza", "Zeca"]);
    assert.deepEqual(home.carePhones(), ["mobile_app_pixel_8"]);
  });
  it("isPet and peopleInfo: HA persons, people of the app, names of the models; whether a phone gets their alerts, no devices", () => {
    const { home } = setup({ persons, targets: ["mobile_app_pixel_8", "mobile_app_galaxy_s23"], app: { people: { Mimi: { pet: true, care: "Aurora" }, Vó: {} } } });
    assert.equal(home.isPet("mimi"), true);
    assert.equal(home.isPet("Davi"), false);
    const info = home.peopleInfo(["Aurora", "Zeca", ""]);
    assert.deepEqual(info, [
      { name: "Aurora", person: "person.aurora", pet: false, perfil: null, phone: true, care: null, reach: true, cor: "turquesa" },
      { name: "Davi Souza", person: "person.davi", pet: false, perfil: null, phone: true, care: null, reach: true, cor: "rosa" },
      { name: "Mimi", person: null, pet: true, perfil: null, phone: false, care: "Aurora", reach: true, cor: "laranja" },
      { name: "Vó", person: null, pet: false, perfil: null, phone: false, care: null, reach: false, cor: "lilas" },
      { name: "Zeca", person: null, pet: false, perfil: null, phone: false, care: null, reach: false, cor: "verde" },
    ]);
    assert.doesNotMatch(JSON.stringify(info), /mobile_app/);
  });
  it("loadPeople reads person.* and the mobile_app notify services", async () => {
    const { home, ha } = setup();
    ha.reply = (m) =>
      m.type === "get_states"
        ? [{ entity_id: "person.ana", attributes: { friendly_name: "Ana", user_id: "u1", device_trackers: ["device_tracker.ana"] } }, { entity_id: "light.x", attributes: {} }, { entity_id: "person.sem_nome", attributes: {} }]
        : { notify: { mobile_app_ana: {}, persistent_notification: {}, "mobile_app_Bad-Name": {} } };
    await home.loadPeople();
    assert.deepEqual([...home.persons.keys()], ["person.ana", "person.sem_nome"]);
    assert.equal(home.persons.get("person.sem_nome").name, "sem_nome");
    assert.deepEqual([...home.targets], ["mobile_app_ana"]);
    assert.deepEqual(home.phonesOf("Ana"), ["mobile_app_ana"]);
  });
  it("loadPeople: the phone named after the device of the app, not after the tracker (device_tracker.meu_celular is the Pixel 8); the router's tracker is no phone", async () => {
    const { home, ha } = setup();
    ha.reply = (m) =>
      m.type === "get_states"
        ? [{ entity_id: "person.davi", attributes: { friendly_name: "Davi", device_trackers: ["device_tracker.meu_celular", "device_tracker.note_davi"] } }]
        : m.type === "get_services"
          ? { notify: { mobile_app_pixel_8: {}, mobile_app_note_davi: {} } }
          : m.type === "config/device_registry/list"
            ? [
                { id: "d1", name: "Pixel 8", name_by_user: "Celular Davi", identifiers: [["mobile_app", "x"]] },
                { id: "d2", name: "note_davi", identifiers: [["mac", "b0"]] },
              ]
            : { entities: [{ ei: "device_tracker.meu_celular", di: "d1" }, { ei: "device_tracker.note_davi", di: "d2" }] };
    await home.loadPeople();
    assert.deepEqual(home.phonesOf("Davi"), ["mobile_app_pixel_8"]);
  });
  it("a test goes to every phone of the person: one that fails does not stop the others; fails only when none got it", async () => {
    const persons = [{ id: "person.davi", name: "Davi", trackers: ["device_tracker.relogio", "device_tracker.pixel_8"] }];
    const { home, ha } = setup({ persons, targets: ["mobile_app_relogio", "mobile_app_pixel_8"] });
    const failing = new Set(["mobile_app_relogio"]);
    const send = ha.send;
    ha.send = async (m) => {
      if (m.domain === "notify" && failing.has(m.service)) throw new Error("offline");
      return send(m);
    };
    assert.deepEqual(await home.testAlert("Davi"), { sent: 1 });
    assert.deepEqual(await home.testScoreReminder("Davi"), { sent: 1 });
    assert.deepEqual(ha.sent.filter((m) => m.domain === "notify").map((m) => m.service), ["mobile_app_pixel_8", "mobile_app_pixel_8"]);
    failing.add("mobile_app_pixel_8");
    await assert.rejects(home.testAlert("Davi"), /offline/);
  });
  it("the phones picked before 1.54.0 become the people whose phones they are, once, with the people of Home Assistant known", async () => {
    const { home, ha, store } = setup({
      app: {
        alerts: { meds: true, late: 30, caregivers: ["mobile_app_galaxy_s23", "mobile_app_sumiu", "Davi"] },
        people: { Mimi: { notify: "mobile_app_galaxy_s23", pet: true }, Vó: { notify: "mobile_app_sumiu" }, Aurora: { notify: "mobile_app_tablet" }, Lia: { care: "Davi" } },
      },
    });
    let pushed = 0;
    home.onPrefs = () => pushed++;
    home.migratePhones();
    assert.equal(pushed, 0, "nothing before the people of Home Assistant are known");
    ha.reply = (m) =>
      m.type === "get_states"
        ? [
            { entity_id: "person.davi", attributes: { friendly_name: "Davi", device_trackers: ["device_tracker.pixel_8"] } },
            { entity_id: "person.aurora", attributes: { friendly_name: "Aurora", device_trackers: ["device_tracker.galaxy_s23", "device_tracker.tablet"] } },
          ]
        : { notify: { mobile_app_pixel_8: {}, mobile_app_galaxy_s23: {}, mobile_app_tablet: {} } };
    await home.loadPeople();
    assert.equal(pushed, 1, "the screens get the new prefs");
    assert.deepEqual(store.data.app.alerts.caregivers, ["Aurora", "Davi"], "a phone of nobody is dropped");
    assert.deepEqual(store.data.app.people, { Mimi: { pet: true, care: "Aurora" }, Vó: {}, Aurora: {}, Lia: { care: "Davi" } }, "her own phone: nothing to choose");
    await home.loadPeople();
    assert.equal(pushed, 1, "once");
  });
  it("participant: only with the placar on; by name or first name, accents ignored", () => {
    const { home, store } = setup({ app: { score: { enabled: true, participants: ["Davi Souza", "Auróra"] } } });
    assert.equal(home.participant("aurora"), "Auróra");
    assert.equal(home.participant("Davi"), "Davi Souza");
    assert.equal(home.participant("Davi Silva"), "Davi Souza", "the first name is enough");
    assert.equal(home.participant("Zeca"), "");
    assert.equal(home.participant(""), "");
    store.setApp({ score: { enabled: false, participants: ["Davi Souza"] } });
    assert.equal(home.participant("Davi"), "");
  });
});

describe("Home: Feito / Desfazer of a calendar routine", () => {
  it("done by a participant: the check and the points go to them", () => {
    const raw = lixo();
    const { home, store, changes } = setup({ events: { [CAL]: [raw] } });
    home.check(keyOf(raw), true, "Davi (app)", "rotina", "aurora");
    assert.equal(store.data.checks[keyOf(raw)].by, "Aurora");
    assert.equal(store.data.checks[keyOf(raw)].kind, "rotina");
    const e = store.pointsByKey(keyOf(raw));
    assert.deepEqual({ who: e.who, points: e.points, title: e.title, kind: e.kind }, { who: "Aurora", points: 5, title: "Tirar o lixo", kind: "rotina" });
    mock.timers.tick(120);
    assert.equal(changes.length, 1, "the screens get the new index");
    assert.deepEqual(changes[0].routines[0].done.by, "Aurora");
  });
  it("done by someone who is not on the placar: done, no points", () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    home.check(keyOf(raw), true, "App", "rotina", "Visita");
    assert.equal(store.data.checks[keyOf(raw)].by, "Visita");
    assert.equal(store.pointsByKey(keyOf(raw)), null);
  });
  it("Desfazer removes the check and the points", () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    home.check(keyOf(raw), true, "x", "rotina", "Davi");
    home.check(keyOf(raw), false, "x", "rotina");
    assert.equal(keyOf(raw) in store.data.checks, false);
    assert.equal(store.pointsByKey(keyOf(raw)), null);
    assert.deepEqual(
      store.data.score.log.map((l) => l.type),
      ["ganhou", "desmarcou"],
    );
  });
  it("Tomei of a dose clears its alert on every phone that got it", async () => {
    const raw = dose(9, 0);
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    store.markSent(keyOf(raw), "on", ["mobile_app_a", "mobile_app_b"]);
    home.check(keyOf(raw), true, "Aurora", "remedio");
    await flushPromises();
    assert.deepEqual(
      notifications(ha).map((n) => [n.service, n.service_data]),
      [
        ["mobile_app_a", { message: "clear_notification", data: { tag: `cronologia-${hashOf(keyOf(raw))}` } }],
        ["mobile_app_b", { message: "clear_notification", data: { tag: `cronologia-${hashOf(keyOf(raw))}` } }],
      ],
    );
  });
});

describe("Home: routines that come back N days after done", () => {
  it("Feito moves the event to today + N with today in its history, keeps where it was, gives the points", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    const out = await home.check(key, true, "Davi (app)", "rotina", "Davi");
    assert.deepEqual(out, { moved: true, next: "2026-11-04" });
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.entity_id, CAL);
    assert.equal(upd.uid, "cama");
    assert.equal(upd.event.dtstart, "2026-11-04");
    assert.equal(upd.event.dtend, "2026-11-05");
    assert.equal("start" in upd.event, false, "Home Assistant takes dtstart/dtend");
    const k = parseKind(upd.event.description);
    assert.deepEqual(k.history, ["2026-11-02", "2026-10-30"]);
    assert.equal(k.notes, "Dobrar o edredom");
    const c = store.data.checks[key];
    assert.deepEqual(c.moved, { cal: CAL, uid: "cama", start: "2026-11-02", end: "2026-11-03", day: "2026-11-02", summary: "Arrumar a cama" });
    assert.equal(c.by, "Davi");
    assert.equal(store.pointsByKey(key).points, 10);
  });
  it("Feito again the same day (the moved event marked from the calendar) does nothing", async () => {
    const raw = cama();
    const { home, ha } = setup({ events: { [CAL]: [raw] } });
    await home.check(keyOf(raw), true, "x", "rotina", "Davi");
    const moved = { ...raw, start: "2026-11-04", end: "2026-11-05" };
    home.tracked.get(CAL).events = [moved];
    const out = await home.check(keyOf(moved), true, "x", "rotina", "Davi");
    assert.deepEqual(out, { moved: false, ja: true, by: "Davi" }, "1.220.1: it says so, for no screen to say Feito");
    assert.deepEqual(await home.part(keyOf(moved), 0.5, "x", "Aurora"), { moved: false, ja: true, by: "Davi" }, "nor a part of it");
    assert.equal(sentOf(ha, "calendar/event/update").length, 1);
  });
  it("Desfazer moves it back without today in its history and takes the points", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.check(key, true, "x", "rotina", "Davi");
    const upd = sentOf(ha, "calendar/event/update")[0].event;
    home.tracked.get(CAL).events = [{ ...raw, start: upd.dtstart, end: upd.dtend, description: upd.description }];
    const out = await home.check(key, false, "x", "rotina");
    assert.deepEqual(out, { moved: false });
    const back = sentOf(ha, "calendar/event/update")[1];
    assert.equal(back.uid, "cama");
    assert.equal(back.event.dtstart, "2026-11-02");
    assert.equal(back.event.dtend, "2026-11-03");
    assert.deepEqual(parseKind(back.event.description).history, ["2026-10-30"]);
    assert.equal(key in store.data.checks, false);
    assert.equal(store.pointsByKey(key), null);
  });
  it("Quem fez? answered later only changes who gets the points", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.check(key, true, "App", "rotina", "");
    assert.equal(store.pointsByKey(key), null, "nobody said who: no points yet");
    home.check(key, true, "App", "rotina", "Aurora");
    assert.equal(store.data.checks[key].by, "Aurora");
    assert.equal(store.pointsByKey(key).who, "Aurora");
    assert.equal(store.pointsByKey(key).points, 10);
    home.check(key, true, "App", "rotina", "Davi");
    assert.equal(store.pointsByKey(key).who, "Davi");
    assert.equal(store.data.score.log.at(-1).type, "trocou");
    assert.equal(sentOf(ha, "calendar/event/update").length, 1, "the event is not moved again");
  });
  it("a calendar that can't change events (Google): a new one created, and only then the old one deleted (1.222.0)", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] }, features: 3 });
    await home.check(keyOf(raw), true, "x", "rotina", "Davi");
    assert.deepEqual(
      ha.sent.map((m) => m.type),
      ["calendar/event/create", "calendar/event/delete"],
    );
    assert.equal(ha.sent[0].event.dtstart, "2026-11-04");
    assert.equal(store.data.checks[keyOf(raw)].moved.recreated, true);
  });
  it("recreated: Desfazer finds the new event by its name and recreates the old date", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] }, features: 3 });
    const key = keyOf(raw);
    await home.check(key, true, "x", "rotina", "Davi");
    const created = ha.sent[0].event;
    home.tracked.get(CAL).events = [{ uid: "novo-uid", summary: raw.summary, start: created.dtstart, end: created.dtend, description: created.description }];
    ha.sent.length = 0;
    await home.check(key, false, "x", "rotina");
    assert.deepEqual(
      ha.sent.map((m) => [m.type, m.uid || m.event.dtstart]),
      [
        ["calendar/event/create", "2026-11-02"],
        ["calendar/event/delete", "novo-uid"],
      ],
    );
    assert.equal(key in store.data.checks, false);
  });
  it("recreate: a copy already on the new date is reused; when the create is refused, the old one never leaves (1.222.0)", async () => {
    const raw = cama();
    const twin = { uid: "twin", summary: raw.summary, start: "2026-11-04", end: "2026-11-05", description: AFTER.replace("Feito em: ", "Feito em: 02/11/2026, ") };
    const a = setup({ events: { [CAL]: [raw, twin] }, features: 3 });
    await a.home.check(keyOf(raw), true, "x", "rotina", "Davi");
    assert.deepEqual(
      a.ha.sent.map((m) => m.type),
      ["calendar/event/delete"],
    );
    const b = setup({ events: { [CAL]: [raw] }, features: 3 });
    let creates = 0;
    b.ha.fail = (m) => m.type === "calendar/event/create" && ++creates === 1;
    await assert.rejects(b.home.check(keyOf(raw), true, "x", "rotina", "Davi"));
    assert.deepEqual(
      b.ha.sent.map((m) => [m.type, m.event ? m.event.dtstart : m.uid]),
      [["calendar/event/create", "2026-11-04"]],
    );
    assert.equal(keyOf(raw) in b.store.data.checks, false, "not marked done");
  });
  it("a repeating one whose create is refused stays as it was, with its repetition (1.222.0)", async () => {
    const raw = { uid: "lixo", summary: "Tirar o lixo", start: "2026-11-03", end: "2026-11-04", rrule: "FREQ=WEEKLY", recurrence_id: "20261103", description: "#rotina\nQuem faz: Beto", location: "Garagem" };
    const { home, ha } = setup({ events: { [CAL]: [raw] }, features: 3 });
    let creates = 0;
    ha.fail = (m) => m.type === "calendar/event/create" && ++creates === 1;
    await assert.rejects(home.moveRaw(CAL, raw, { ...raw, summary: "Tirar o lixo e o reciclável" }));
    assert.deepEqual(ha.sent.map((m) => [m.type, m.uid || m.event.summary]), [["calendar/event/create", "Tirar o lixo e o reciclável"]]);
    assert.deepEqual(ha.sent[0].event, { summary: "Tirar o lixo e o reciclável", description: "#rotina\nQuem faz: Beto", location: "Garagem", rrule: "FREQ=WEEKLY", dtstart: "2026-11-03", dtend: "2026-11-04" });
  });
  it("a read-only calendar refuses", async () => {
    const raw = cama();
    const { home } = setup({ events: { [CAL]: [raw] }, features: 1 });
    await assert.rejects(home.check(keyOf(raw), true, "x", "rotina", "Davi"), { code: "not_supported" });
  });
});

// 1.220.1 (o dono: "clico em feito … e não mostra como feito"): the Feito that marked nothing and said it did
describe("Home: Feito of a routine that comes back, with a copy left behind or a mark of another time", () => {
  /** The routine done on these days (YYYY-MM-DD, the last one first), now on `start`. */
  const volta = (uid, start, feitos, extra = {}) => cama({ uid, start, end: start.replace(/\d+$/, (d) => String(+d + 1).padStart(2, "0")), description: `#rotina\nQuem faz: Davi\nPontos: 10\nVolta: 2 dias depois de feita\nFeito em: ${feitos.map((d) => d.split("-").reverse().join("/")).join(", ")}`, ...extra });
  const antiga = (uid, start, day, at, extra = {}) => ({ by: "Aurora", kind: "rotina", at, moved: { cal: CAL, uid, start, end: start, day, summary: "Arrumar a cama", ...extra } });

  it("a copy left behind: Feito only takes it out of the calendar, with its points; the routine ahead stays; Desfazer too", async () => {
    const velha = volta("velha", "2026-10-30", ["2026-10-28"]);
    const nova = volta("nova", "2026-11-03", ["2026-11-01", "2026-10-28"]);
    const { home, store, ha, log } = setup({ events: { [CAL]: [velha, nova] } });
    const key = keyOf(velha);
    assert.deepEqual(await home.check(key, true, "x", "rotina", "Davi"), { moved: true }, "no next date: it is in the other event");
    assert.deepEqual(ha.sent.map((m) => [m.type, m.uid]), [["calendar/event/delete", "velha"]]);
    assert.equal(store.data.checks[key].moved.copy, true);
    assert.equal(store.pointsByKey(key).points, 10);
    assert.match(log.lines.at(-1)[1], /a cópia que ficou saiu do calendário/);
    home.tracked.get(CAL).events = [nova];
    assert.deepEqual(await home.check(key, false, "x", "rotina"), { moved: false });
    assert.equal(ha.sent.length, 1, "the routine ahead is not moved");
    assert.deepEqual([store.data.checks, store.pointsByKey(key)], [{}, null]);
    // a calendar that can't delete: the mark is enough (the screens leave the copy out)
    const b = setup({ events: { [CAL]: [velha, nova] }, features: 4 });
    assert.deepEqual(await b.home.check(key, true, "x", "rotina", "Davi"), { moved: true });
    assert.deepEqual([b.ha.sent, b.store.data.checks[key].moved.copy], [[], true]);
  });
  it("cronologia_feito (NFC, automation) marks the routine of today, not its copy nor by a mark of another time", async () => {
    const velha = volta("velha", "2026-10-30", ["2026-10-28"]);
    const nova = volta("nova", "2026-11-02", ["2026-10-31", "2026-10-28"]);
    const { home, store, ha } = setup({ events: { [CAL]: [velha, nova] } });
    store.setCheck(keyOf(nova), antiga("nova", "2026-11-02", "2026-10-31", at(2026, 10, 31, 9).toISOString()));
    home.onFeito({ nome: "arrumar a cama", quem: "Davi" });
    await flushPromises();
    assert.deepEqual(ha.sent.map((m) => [m.type, m.uid, m.event.dtstart]), [["calendar/event/update", "nova", "2026-11-04"]]);
    assert.equal(store.data.checks[keyOf(nova)].by, "Davi");
  });
  it("the mark of another time under the same key stays, with its points and its line in the Extrato, under its day", async () => {
    const raw = volta("cama", "2026-11-02", ["2026-10-31"]);
    const key = keyOf(raw);
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const em = at(2026, 10, 31, 9).toISOString();
    const outra = () => {
      store.setCheck(key, antiga("cama", "2026-11-02", "2026-10-31", em));
      store.addPoints({ key, who: "Aurora", points: 10, title: "Arrumar a cama", kind: "rotina", at: em });
      store.addPoints({ key: `${key}|+1`, who: "Davi", points: 10, title: "Arrumar a cama", kind: "rotina", at: em });
    };
    outra();
    assert.deepEqual(await home.check(key, true, "x", "rotina", "Davi"), { moved: true, next: "2026-11-04" });
    const guardada = `${CAL}|cama|2026-10-31|2026-11-02`;
    assert.deepEqual(Object.keys(store.data.checks).sort(), [guardada, key].sort());
    assert.deepEqual([store.data.checks[guardada].by, store.data.checks[key].by, store.data.checks[key].moved.day], ["Aurora", "Davi", "2026-11-02"]);
    assert.deepEqual([guardada, `${guardada}|+1`, key].map((k) => (store.pointsByKey(k) || {}).who), ["Aurora", "Davi", "Davi"]);
    assert.deepEqual(store.data.score.log.map((l) => l.key), [guardada, `${guardada}|+1`, key]);
    // Pular and Feito em parte, the same
    for (const marca of [() => home.skip(key, "x"), () => home.part(key, 0.5, "x", "Davi")]) {
      store.resetAll();
      store.setApp({ score: SCORE });
      outra();
      ha.sent.length = 0;
      await marca();
      assert.equal(ha.sent.length, 1);
      assert.ok(guardada in store.data.checks && key in store.data.checks);
    }
  });
  it("Quem fez? answered right after midnight, with the calendar still on the old date: the same time, only who changes", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    mock.timers.setTime(at(2026, 11, 2, 23, 58).getTime());
    await home.check(keyOf(raw), true, "App", "rotina", "");
    mock.timers.setTime(at(2026, 11, 3, 0, 5).getTime());
    await home.check(keyOf(raw), true, "App", "rotina", "Aurora");
    assert.deepEqual([store.data.checks[keyOf(raw)].by, store.pointsByKey(keyOf(raw)).who, ha.sent.length], ["Aurora", "Aurora", 1]);
    // past that, it is another time
    mock.timers.setTime(at(2026, 11, 3, 0, 30).getTime());
    await home.check(keyOf(raw), true, "App", "rotina", "Davi");
    assert.equal(ha.sent.length, 2);
  });
  it("Pular or a part of today, the calendar still on the old date: Feito is Feito, with what is left", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.skip(key, "x");
    await home.check(key, true, "x", "rotina", "Davi");
    assert.equal("skipped" in store.data.checks[key], false);
    assert.equal(store.pointsByKey(key).points, 10);
    assert.deepEqual(parseKind(ha.sent.at(-1).event.description).history, ["2026-11-02", "2026-10-30"]);
    const b = setup({ events: { [CAL]: [raw] } });
    b.store.resetAll();
    b.store.setApp({ score: SCORE });
    await b.home.part(key, 0.5, "x", "Aurora");
    await b.home.check(key, true, "x", "rotina", "Davi");
    assert.equal(b.store.pointsByKey(key).points, 5, "the rest");
    assert.deepEqual(b.store.data.parts, {});
  });
  it("the same name for two people (Google): each its own event, its own Feito and its own Desfazer", async () => {
    const dele = volta("dele", "2026-11-02", ["2026-10-31"]);
    const dela = volta("dela", "2026-11-04", ["2026-10-30"]);
    dela.description = dela.description.replace("Davi", "Aurora");
    const { home, store, ha } = setup({ events: { [CAL]: [dele, dela] }, features: 3 });
    const key = keyOf(dele);
    await home.check(key, true, "x", "rotina", "Davi");
    assert.deepEqual(ha.sent.map((m) => m.type), ["calendar/event/create", "calendar/event/delete"], "hers, already on that date, is not taken for his (his was deleted and never created again)");
    assert.deepEqual(store.data.checks[key].moved, { cal: CAL, uid: "dele", start: "2026-11-02", end: "2026-11-03", day: "2026-11-02", summary: "Arrumar a cama", recreated: true, next: "2026-11-04", who: "Davi", onde: "" });
    // hers is still to do; his is done
    const novo = { ...dele, uid: "dele-2", start: "2026-11-04", end: "2026-11-05", description: ha.sent[0].event.description };
    home.tracked.get(CAL).events = [dela, novo];
    assert.equal(home.feitaHoje({ cal: CAL, raw: dela, k: parseKind(dela.description) }), undefined);
    assert.equal((await home.check(keyOf(novo), true, "x", "rotina", "Aurora")).ja, true);
    ha.sent.length = 0;
    await home.check(key, false, "x", "rotina");
    assert.deepEqual(ha.sent.map((m) => m.uid || m.event.dtstart), ["2026-11-02", "dele-2"], "Desfazer: his");
  });
  it("Refazer after a Desfazer that created the event again (Google): the key of before still finds it, for 10 minutes", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] }, features: 3 });
    const key = keyOf(raw);
    const criado = () => sentOf(ha, "calendar/event/create").at(-1).event.description;
    const volta1 = async () => {
      await home.check(key, true, "x", "rotina", "Davi");
      home.tracked.get(CAL).events = [{ ...raw, uid: "uid-2", start: "2026-11-04", end: "2026-11-05", description: criado() }];
      await home.check(key, false, "x", "rotina");
      home.tracked.get(CAL).events = [{ ...raw, uid: "uid-3", description: criado() }];
    };
    await volta1();
    assert.deepEqual(await home.check(key, true, "x", "rotina", "Davi"), { moved: true, next: "2026-11-04" });
    assert.deepEqual([ha.sent.at(-1).uid, store.data.checks[key].moved.uid, store.pointsByKey(key).points], ["uid-3", "uid-3", 10]);
    await home.check(key, false, "x", "rotina");
    mock.timers.tick(11 * 60000);
    assert.equal(home.findOccurrence(key), null);
  });

  it("1.222.1: Feito from a screen that has not shown the Desfazer yet: of the day it is on now, with its points, and the answer has the key", async () => {
    const raw = cama();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    const muda = () => sentOf(ha, "calendar/event/update").at(-1).event;
    await home.check(key, true, "x", "rotina", "Davi");
    const la = { ...raw, start: muda().dtstart, end: muda().dtend, description: muda().description };
    home.tracked.get(CAL).events = [la];
    await home.check(key, false, "x", "rotina");
    home.tracked.get(CAL).events = [{ ...raw, description: muda().description }];
    // the screen still shows it done, on the day it had gone to
    assert.deepEqual(await home.check(keyOf(la), true, "x", "rotina", "Aurora"), { key, moved: true, next: "2026-11-04" });
    assert.deepEqual([Object.keys(store.data.checks), store.data.checks[key].by, store.pointsByKey(key).points], [[key], "Aurora", 10]);
  });
  it("1.222.1: the same for one marked where it is; one that repeats, and one the app doesn't know, stay under the key that came", async () => {
    const umDia = { uid: "vaso", summary: "Regar o vaso", start: "2026-11-05", end: "2026-11-06", description: "#rotina\nPontos: 5" };
    const { home, store } = setup({ events: { [CAL]: [umDia, { ...lixo(), rrule: "FREQ=WEEKLY" }] } });
    assert.deepEqual(await home.check(keyOf({ ...umDia, start: "2026-11-02" }), true, "x", "rotina", "Davi"), { key: keyOf(umDia) });
    assert.equal(store.pointsByKey(keyOf(umDia)).points, 5);
    for (const key of [keyOf(lixo("2026-12-07")), `${CAL}|outro|2026-11-02`, "solta"]) {
      assert.equal(home.check(key, true, "x", "rotina", "Davi"), undefined);
      assert.equal(store.data.checks[key].by, "Davi");
    }
  });
  it("two maintenances of the same name in two rooms (Google): the one marked goes to its next date", async () => {
    const outra = filtro({ uid: "outra", start: "2027-05-02", end: "2027-05-03", location: "Lavanderia", description: MAINT.replace("Cozinha", "Lavanderia") });
    const a = setup({ events: { [CAL]: [filtro(), outra] }, features: 3 });
    await a.home.maintDone(CAL, "filtro", "x", "Davi");
    assert.deepEqual(a.ha.sent.map((m) => [m.type, m.uid || m.event.dtstart]), [["calendar/event/create", "2027-05-02"], ["calendar/event/delete", "filtro"]]);
    // the same room, with today already in its history: that one is the copy of an earlier try, reused
    const b = setup({ events: { [CAL]: [filtro(), { ...outra, location: "Cozinha", description: MAINT.replace("Feito em: ", "Feito em: 02/11/2026, ") }] }, features: 3 });
    await b.home.maintDone(CAL, "filtro", "x", "Davi");
    assert.deepEqual(b.ha.sent.map((m) => m.type), ["calendar/event/delete"]);
    // 1.222.0: without it, it is another one (two of the same name, done on the same day): neither leaves
    const c = setup({ events: { [CAL]: [filtro(), { ...outra, location: "Cozinha", description: MAINT }] }, features: 3 });
    await c.home.maintDone(CAL, "filtro", "x", "Davi");
    assert.deepEqual(c.ha.sent.map((m) => m.type), ["calendar/event/create", "calendar/event/delete"]);
  });
});

describe("Home: feito no ResolvIA com a agenda fechada (1.232.5)", () => {
  const EM = +at(2026, 11, 1, 20); // ontem, domingo: a semana de antes
  const ANTES = { key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" };
  const casa = (events, extra = {}) => {
    const s = setup({ app: { score: { ...SCORE, notify: true } }, ...PLAYERS, events: { [CAL]: events }, ...extra });
    s.store.setCurrentPeriod(ANTES);
    return s;
  };
  it("a manutenção: a próxima conta do dia em que foi feita, e os pontos são da semana daquele dia", async () => {
    const { home, store, ha } = casa([filtro()]);
    const out = await home.maintDone(CAL, "filtro", "ResolvIA", "Davi", EM);
    assert.equal(out.moved, true);
    assert.equal(ha.sent[0].event.dtstart, "2027-05-01");
    const key = `maint|${CAL}|filtro|2026-11-01`;
    assert.equal(store.pointsByKey(key).at, new Date(EM).toISOString());
    const c = store.data.checks[key];
    assert.deepEqual([c.at, c.visto, c.moved.day], [new Date(EM).toISOString(), new Date(NOW).toISOString(), "2026-11-01"]);
  });
  it("a que se repete e a rotina de dia fixo: a marcação e os pontos com a hora em que foram feitas", async () => {
    const { home, store } = casa([lixo("2026-11-01"), filtro({ uid: "f2", start: "2026-11-01", end: "2026-11-02", rrule: "FREQ=MONTHLY" })]);
    home.check(keyOf(lixo("2026-11-01")), true, "ResolvIA", "rotina", "Davi", 0, EM);
    const out = await home.maintDone(CAL, "f2", "ResolvIA", "Aurora", EM);
    for (const key of [keyOf(lixo("2026-11-01")), out.key]) assert.deepEqual([store.data.checks[key].at, store.pointsByKey(key).at], [new Date(EM).toISOString(), new Date(EM).toISOString()]);
  });
  it("a rotina que volta depois de feita: os dias contam de quando foi feita", async () => {
    const raw = { uid: "cama", summary: "Trocar a cama", start: "2026-11-01", end: "2026-11-02", description: AFTER };
    const { home, store, ha } = casa([raw]);
    await home.check(keyOf(raw), true, "ResolvIA", "rotina", "Davi", 0, EM);
    assert.equal(ha.sent[0].event.dtstart, "2026-11-03", "domingo mais 2 dias, e não hoje mais 2");
    const c = store.data.checks[keyOf(raw)];
    assert.deepEqual([c.moved.day, c.visto], ["2026-11-01", new Date(NOW).toISOString()]);
    assert.equal(outraVez(c, NOW + 60000), false, "o Quem fez? respondido agora ainda é desta vez");
    assert.equal(outraVez(c, NOW + 16 * 60000), true);
    assert.equal(store.pointsByKey(keyOf(raw)).at, new Date(EM).toISOString());
  });
  it("com a semana daquele dia já fechada, os pontos são de agora", async () => {
    const { home, store } = casa([lixo("2026-11-01")]);
    store.setCurrentPeriod({ key: "2026-11-02", start: "2026-11-02", end: "2026-11-09" });
    home.check(keyOf(lixo("2026-11-01")), true, "ResolvIA", "rotina", "Davi", 0, EM);
    assert.equal(store.pointsByKey(keyOf(lixo("2026-11-01"))).at, new Date(NOW).toISOString());
  });
  it("a semana só fecha depois de contar o que foi feito nela: o recado por 10 minutos, e o que o espelho ainda não viu feito", async () => {
    const { home, store } = casa([]);
    let esperando = [{ em: EM }];
    home.recados = { esperando: () => esperando };
    await home.rollover();
    assert.equal(store.data.score.history.length, 0, "há um recado de ontem");
    esperando = [{ em: NOW }];
    home.mirror = { chegando: (fim) => fim === "2026-11-02" };
    await home.rollover();
    assert.equal(store.data.score.history.length, 0, "há uma rotina de ontem a caminho");
    home.mirror = {};
    esperando = [{ em: EM }];
    mock.timers.setTime(NOW + 11 * 60000);
    await home.rollover();
    assert.equal(store.data.score.history.length, 1, "um recado que não dá para fazer não segura a semana");
  });
  it("no Restaurar, a semana do arquivo fecha na hora", async () => {
    const { home, store } = casa([]);
    home.recados = { esperando: () => [{ em: EM }] };
    await home.rollover(true);
    assert.equal(store.data.score.history.length, 1);
  });
});

describe("Home: Feito em parte (1.91.0)", () => {
  const PANO = "#rotina\nPontos: 20\nVolta: 5 dias depois de feita\nFeito em: 28/10/2026";
  const pano = (day = "2026-11-02") => ({ uid: "pano", summary: "Passar pano", start: day, end: day.replace(/\d+$/, (d) => String(+d + 1).padStart(2, "0")), description: PANO });
  const ixOf = (home) => (home.rebuild(), home.index.routines);
  it("one that comes back N days after done: 50% gives half the points and the rest goes to tomorrow, its history and its 5 days untouched", async () => {
    const raw = pano();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    const out = await home.part(key, 0.5, "x", "Davi");
    assert.deepEqual(out, { done: 0.5, points: 10 });
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.event.dtstart, "2026-11-03", "the rest: tomorrow");
    assert.deepEqual(parseKind(upd.event.description).history, ["2026-10-28"], "not done yet: nothing in its history");
    const c = store.data.checks[key];
    assert.equal(c.by, "Davi");
    assert.equal(c.part.frac, 0.5);
    assert.equal(c.moved.start, "2026-11-02");
    const e = store.pointsByKey(c.part.entry);
    assert.deepEqual({ who: e.who, points: e.points, title: e.title }, { who: "Davi", points: 10, title: "Passar pano · 50%" });
    // today: done (in part)
    home.tracked.get(CAL).events = [{ ...raw, start: "2026-11-03", end: "2026-11-04" }];
    let r = ixOf(home)[0];
    assert.equal(r.done.part.frac, 0.5);
    assert.deepEqual(r.part, { done: 0.5, points: 10, by: ["Davi"] });
    // tomorrow: to do, with what is left
    mock.timers.setTime(at(2026, 11, 3, 9).getTime());
    r = ixOf(home)[0];
    assert.equal(r.done, null);
    assert.deepEqual(r.part, { done: 0.5, points: 10, by: ["Davi"] });
    // the rest, by Aurora: the other 10, and now it comes back 5 days later, with tomorrow in its history
    const moved = home.tracked.get(CAL).events[0];
    await home.check(keyOf(moved), true, "x", "rotina", "Aurora");
    const done = sentOf(ha, "calendar/event/update")[1];
    assert.equal(done.event.dtstart, "2026-11-08");
    assert.deepEqual(parseKind(done.event.description).history, ["2026-11-03", "2026-10-28"]);
    const rest = store.pointsByKey(keyOf(moved));
    assert.deepEqual({ who: rest.who, points: rest.points, title: rest.title }, { who: "Aurora", points: 10, title: "Passar pano · o resto" });
    assert.deepEqual(store.data.parts, {}, "all done: nothing left in part");
    assert.equal(store.data.checks[keyOf(moved)].parts.done, 0.5, "kept for Desfazer");
    // Desfazer of the rest: back to tomorrow, the part comes back
    home.tracked.get(CAL).events = [{ ...moved, start: "2026-11-08", end: "2026-11-09", description: done.event.description }];
    await home.check(keyOf(moved), false, "x", "rotina");
    assert.equal(store.pointsByKey(keyOf(moved)), null);
    assert.equal(store.data.parts[`${CAL}|name:Passar pano`].done, 0.5);
    assert.equal(store.pointsByKey(c.part.entry).points, 10, "the part keeps its points");
  });
  it("1.96.0: Concluir com 50%: done now with half the points, it comes back 5 days later, nothing left for tomorrow", async () => {
    const raw = pano();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.check(key, true, "x", "rotina", "Davi", 0.5);
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.event.dtstart, "2026-11-07", "done: back 5 days later");
    assert.deepEqual(parseKind(upd.event.description).history, ["2026-11-02", "2026-10-28"]);
    const e = store.pointsByKey(key);
    assert.deepEqual({ who: e.who, points: e.points, title: e.title }, { who: "Davi", points: 10, title: "Passar pano · 50%" });
    assert.equal(store.data.checks[key].frac, 0.5);
    assert.deepEqual(store.data.parts, {}, "nothing for tomorrow");
    // a fraction that is not 25, 50 or 75%: all of it, as always
    const b = setup({ events: { [CAL]: [pano()] } });
    await b.home.check(key, true, "x", "rotina", "Davi", 0.3);
    assert.equal(b.store.pointsByKey(key).points, 20);
    assert.equal("frac" in b.store.data.checks[key], false);
  });
  it("1.96.0: Concluir com 25% on a routine of fixed days: a quarter of the points, done", async () => {
    const raw = { uid: "louca", summary: "Lavar a louça", start: "2026-11-02", end: "2026-11-03", rrule: "FREQ=DAILY", description: "#rotina\nPontos: 20" };
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    home.rebuild();
    const r = home.index.routines.find((x) => x.summary === "Lavar a louça");
    await home.check(r.key, true, "x", "rotina", "Davi", 0.25);
    assert.equal(store.pointsByKey(r.key).points, 5);
    assert.equal(store.pointsByKey(r.key).title, "Lavar a louça · 25%");
    home.rebuild();
    assert.equal(home.index.routines.find((x) => x.summary === "Lavar a louça").done.frac, 0.25);
  });
  it("revisão: two parts at the same time (one that moves waits for the calendar): both are kept, one after the other", async () => {
    const raw = pano();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    const [a, b] = await Promise.all([home.part(key, 0.25, "x", "Davi"), home.part(key, 0.5, "x", "Aurora")]);
    assert.deepEqual([a.done, b.done], [0.25, 0.75]);
    const [p] = Object.values(store.data.parts);
    assert.deepEqual(p.list.map((x) => [x.frac, x.by, store.pointsByKey(x.entry).points]), [[0.25, "Davi", 5], [0.5, "Aurora", 10]]);
    await assert.rejects(() => home.part(key, 0.3, "x", "Davi"), /25%, 50% ou 75%/);
    await assert.doesNotReject(() => home.part(key, 0.25, "x", "Davi"), "the queue goes on after a refusal");
  });
  it("Desfazer of a part: back to today, its points go, nothing left in part", async () => {
    const raw = pano();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.part(key, 0.25, "x", "Aurora");
    const entry = store.data.checks[key].part.entry;
    assert.equal(store.pointsByKey(entry).points, 5);
    home.tracked.get(CAL).events = [{ ...raw, start: "2026-11-03", end: "2026-11-04" }];
    await home.check(key, false, "x", "rotina");
    const back = sentOf(ha, "calendar/event/update")[1];
    assert.equal(back.event.dtstart, "2026-11-02");
    assert.deepEqual(parseKind(back.event.description).history, ["2026-10-28"]);
    assert.equal(store.pointsByKey(entry), null);
    assert.deepEqual(store.data.parts, {});
    assert.equal(key in store.data.checks, false);
  });
  it("parts add up (25% then 50%); what is left or less is the rest, all done", async () => {
    const raw = pano();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    await home.part(keyOf(raw), 0.25, "x", "Davi");
    mock.timers.setTime(at(2026, 11, 3, 9).getTime());
    const t1 = { ...raw, start: "2026-11-03", end: "2026-11-04" };
    home.tracked.get(CAL).events = [t1];
    assert.deepEqual(await home.part(keyOf(t1), 0.5, "x", "Aurora"), { done: 0.75, points: 10 });
    assert.deepEqual(store.data.parts[`${CAL}|name:Passar pano`].list.map((p) => [p.by, p.frac, p.points]), [["Davi", 0.25, 5], ["Aurora", 0.5, 10]]);
    mock.timers.setTime(at(2026, 11, 4, 9).getTime());
    const t2 = { ...raw, start: "2026-11-04", end: "2026-11-05" };
    home.tracked.get(CAL).events = [t2];
    // 50% more than the 25% left: the rest
    const out = await home.part(keyOf(t2), 0.5, "x", "Davi");
    assert.deepEqual(out, { moved: true, next: "2026-11-09" });
    assert.equal(store.pointsByKey(keyOf(t2)).points, 5);
    assert.deepEqual(store.data.parts, {});
  });
  it("Pular after a part: it ends there (the part keeps its points); Desfazer brings the part back", async () => {
    const raw = pano();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    await home.part(keyOf(raw), 0.5, "x", "Davi");
    mock.timers.setTime(at(2026, 11, 3, 9).getTime());
    const t1 = { ...raw, start: "2026-11-03", end: "2026-11-04" };
    home.tracked.get(CAL).events = [t1];
    await home.skip(keyOf(t1), "x");
    assert.deepEqual(store.data.parts, {});
    assert.equal(store.data.checks[keyOf(t1)].skipped, true);
    assert.equal(store.data.score.entries.filter((e) => e.points > 0).length, 1);
    await home.check(keyOf(t1), false, "x", "rotina");
    assert.equal(store.data.parts[`${CAL}|name:Passar pano`].done, 0.5);
  });
  it("one of fixed days: done in part today, and tomorrow the rest shows (ficou de ontem), for a week", async () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [{ ...raw, description: "#rotina\nPontos: 20" }] } });
    const key = keyOf(raw);
    assert.deepEqual(await home.part(key, 0.75, "x", "Aurora"), { done: 0.75, points: 15 });
    let r = ixOf(home)[0];
    assert.equal(r.done.part.frac, 0.75, "today: done, in part");
    mock.timers.setTime(at(2026, 11, 3, 9).getTime());
    r = ixOf(home)[0];
    assert.equal(r.done, null);
    assert.equal(r.yesterday, true);
    assert.deepEqual(r.part, { done: 0.75, points: 15, by: ["Aurora"] });
    mock.timers.setTime(at(2026, 11, 8, 9).getTime());
    assert.equal(ixOf(home).length, 1, "still there 6 days later");
    mock.timers.setTime(at(2026, 11, 10, 9).getTime());
    assert.equal(ixOf(home).length, 0, "after a week, forgotten in the list");
    mock.timers.setTime(at(2026, 11, 3, 9).getTime());
    home.check(key, true, "x", "rotina", "Davi");
    assert.deepEqual([store.pointsByKey(key).who, store.pointsByKey(key).points, store.pointsByKey(key).title], ["Davi", 5, "Tirar o lixo · o resto"]);
    assert.equal(ixOf(home).length, 0);
    // Desfazer of the rest: the part (of yesterday) comes back to do
    home.check(key, false, "x", "rotina");
    assert.equal(store.pointsByKey(key), null);
    r = ixOf(home)[0];
    assert.equal(r.done, null);
    assert.equal(r.part.done, 0.75);
    // Desfazer of the part itself: nothing
    home.check(key, false, "x", "rotina");
    assert.deepEqual(store.data.parts, {});
    assert.equal(key in store.data.checks, false);
  });
  it("someone off the placar: the part, no points; a routine already done or not a routine: refused", async () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [{ ...raw, description: "#rotina\nPontos: 20" }, dose(9, 0)] } });
    assert.deepEqual(await home.part(keyOf(raw), 0.5, "x", "Visita"), { done: 0.5, points: 0 });
    assert.equal(store.data.score.entries.length, 0);
    await assert.rejects(() => home.part(keyOf(raw), 0.3, "x", "Davi"), /25%, 50% ou 75%/);
    await assert.rejects(() => home.part(keyOf(dose(9, 0)), 0.5, "x", "Davi"), /Não achei essa rotina/);
    home.check(keyOf(raw), false, "x", "rotina");
    home.check(keyOf(raw), true, "x", "rotina", "Davi");
    await assert.rejects(() => home.part(keyOf(raw), 0.25, "x", "Davi"), /já está feita/);
  });
  it("a calendar that can't change events: refused, nothing changes here", async () => {
    const raw = pano();
    const { home, store } = setup({ events: { [CAL]: [raw] }, features: 0 });
    await assert.rejects(() => home.part(keyOf(raw), 0.5, "x", "Davi"), /não deixa mudar/);
    assert.deepEqual(store.data.parts, {});
    assert.equal(store.data.score.entries.length, 0);
  });
});

describe("Home: a routine the calendar left on the day it was done (1.86.0)", () => {
  const LIXO = (h) => `#rotina\nPontos: 5\nVolta: 1 dia depois de feita\nFeito em: ${h}`;
  const stuck = (extra = {}) => ({ uid: "lixo2", summary: "Esvaziar lixos", start: "2026-11-02", end: "2026-11-03", description: LIXO("02/11/2026, 25/10/2026"), ...extra });
  const doneHere = { "calendar.casa|lixo1|2026-10-26": { by: "Aurora", kind: "rotina", at: new Date(NOW - 3600000).toISOString(), moved: { cal: CAL, uid: "lixo1", start: "2026-10-26", end: "2026-10-27", day: "2026-11-02", summary: "Esvaziar lixos", recreated: true } } };
  const heal = (s) => s.home.healAfter([...s.home.occurrences()]);
  it("alone: it goes to its next date (recreated on a Google-like calendar), once", async () => {
    const s = setup({ events: { [CAL]: [stuck()] }, features: 3 });
    s.store.data.checks = { ...doneHere };
    await heal(s);
    assert.deepEqual(s.ha.sent.map((m) => [m.type, m.uid || m.event.dtstart]), [["calendar/event/create", "2026-11-03"], ["calendar/event/delete", "lixo2"]]);
    assert.deepEqual(parseKind(s.ha.sent[0].event.description).history, ["2026-11-02", "2026-10-25"], "its history as it was");
    await heal(s);
    assert.equal(s.ha.sent.length, 2, "not again");
  });
  it("alone on a calendar that changes events: updated to its next date", async () => {
    const s = setup({ events: { [CAL]: [stuck()] } });
    s.store.data.checks = { ...doneHere };
    await heal(s);
    assert.deepEqual(s.ha.sent.map((m) => [m.type, m.uid, m.event.dtstart]), [["calendar/event/update", "lixo2", "2026-11-03"]]);
  });
  it("with a copy on its next date: the one left behind leaves the calendar", async () => {
    const next = stuck({ uid: "lixo3", start: "2026-11-03", end: "2026-11-04" });
    const s = setup({ events: { [CAL]: [stuck(), next] }, features: 3 });
    s.store.data.checks = { ...doneHere };
    await heal(s);
    assert.deepEqual(s.ha.sent.map((m) => [m.type, m.uid]), [["calendar/event/delete", "lixo2"]]);
  });
  it("nothing without a Feito here, right after a move of the app, or on a read-only calendar", async () => {
    const a = setup({ events: { [CAL]: [stuck()] }, features: 3 });
    await heal(a);
    assert.equal(a.ha.sent.length, 0, "no Feito here: left as it is");
    const b = setup({ events: { [CAL]: [stuck()] }, features: 3 });
    b.store.data.checks = { ...doneHere };
    b.home.lastMove = Date.now() - 5000;
    await heal(b);
    assert.equal(b.ha.sent.length, 0, "the calendar may still be showing the move");
    const c = setup({ events: { [CAL]: [stuck()] }, features: 1 });
    c.store.data.checks = { ...doneHere };
    await heal(c);
    assert.equal(c.ha.sent.length, 0, "read-only");
    const d = setup({ events: { [CAL]: [stuck({ start: "2026-10-31", end: "2026-11-01", description: LIXO("31/10/2026") })] }, features: 3 });
    d.store.data.checks = { ...doneHere };
    await heal(d);
    assert.equal(d.ha.sent.length, 0, "done here on another day: not this one");
  });
  it("runs after the index is built (and a failure is only logged)", async () => {
    const s = setup({ events: { [CAL]: [stuck()] }, features: 3 });
    s.store.data.checks = { ...doneHere };
    s.ha.fail = (m) => m.type === "calendar/event/create";
    s.home.rebuild();
    await flushPromises();
    assert.deepEqual(s.ha.sent.map((m) => m.type), ["calendar/event/create"]);
    assert.equal(s.home.healing, false);
  });
});

describe("Home: Pular", () => {
  it("a calendar routine: skipped, no points, nothing else", async () => {
    const raw = lixo();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    home.check(keyOf(raw), true, "x", "rotina", "Aurora");
    const out = await home.skip(keyOf(raw), "Davi");
    assert.deepEqual(out, { skipped: true });
    assert.equal(store.data.checks[keyOf(raw)].skipped, true);
    assert.equal(store.pointsByKey(keyOf(raw)), null);
    assert.equal(ha.sent.length, 0);
  });
  it("1.58.0: a dose: skipped, its alert cleared from the phone", async () => {
    const raw = dose(8, 0);
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    store.markSent(keyOf(raw), "on", ["mobile_app_pixel"]);
    const out = await home.skip(keyOf(raw), "Davi");
    assert.deepEqual(out, { skipped: true });
    const c = store.data.checks[keyOf(raw)];
    assert.equal(c.skipped, true);
    assert.equal(c.kind, "remedio");
    const clear = ha.sent.find((m) => m.service === "mobile_app_pixel");
    assert.equal(clear && clear.service_data.message, "clear_notification");
  });
  it("one that comes back after done goes to due + N (never before today); history untouched; Desfazer keeps the description", async () => {
    const raw = cama({ start: "2026-10-31", end: "2026-11-01" });
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    const out = await home.skip(key, "Davi");
    assert.deepEqual(out, { skipped: true, moved: true, next: "2026-11-02" });
    const upd = sentOf(ha, "calendar/event/update")[0];
    assert.equal(upd.event.dtstart, "2026-11-02");
    assert.equal(upd.event.description, AFTER, "no Feito em for a skip");
    const c = store.data.checks[key];
    assert.equal(c.skipped, true);
    assert.equal(c.moved.start, "2026-10-31");
    // Desfazer: back to the 31st with the same description
    home.tracked.get(CAL).events = [{ ...raw, start: "2026-11-02", end: "2026-11-03" }];
    await home.check(key, false, "x", "rotina");
    const back = sentOf(ha, "calendar/event/update")[1];
    assert.equal(back.event.dtstart, "2026-10-31");
    assert.equal(back.event.description, AFTER);
    assert.equal(key in store.data.checks, false);
  });
  it("Pular on a calendar that can't change events (Google): recreated on the next date; a read-only one refuses", async () => {
    const raw = cama({ start: "2026-10-31", end: "2026-11-01" });
    const g = setup({ events: { [CAL]: [raw] }, features: 3 });
    const out = await g.home.skip(keyOf(raw), "Davi");
    assert.deepEqual(out, { skipped: true, moved: true, next: "2026-11-02" });
    assert.deepEqual(
      g.ha.sent.map((m) => [m.type, m.uid || m.event.dtstart]),
      [
        ["calendar/event/create", "2026-11-02"],
        ["calendar/event/delete", "cama"],
      ],
    );
    assert.equal(g.store.data.checks[keyOf(raw)].moved.recreated, true);
    const ro = setup({ events: { [CAL]: [raw] }, features: 1 });
    await assert.rejects(ro.home.skip(keyOf(raw), "Davi"), { code: "not_supported" });
    assert.equal(keyOf(raw) in ro.store.data.checks, false, "not marked skipped");
  });
  it("only routines, maintenance and doses can be skipped", async () => {
    const raw = { uid: "luz", summary: "Conta de luz", start: "2026-11-05", end: "2026-11-06", description: "#conta\nValor: 120" };
    const { home } = setup({ events: { [CAL]: [raw] } });
    await assert.rejects(home.skip(keyOf(raw), "x"), { code: "not_found" });
    await assert.rejects(home.skip("nada", "x"), { code: "not_found" });
  });
});

describe("Home: maintenance", () => {
  it("done: moves to today + interval, keeps the location, points by the day, undo possible", async () => {
    const raw = filtro();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const out = await home.maintDone(CAL, "filtro", "App", "Davi");
    const day = new Date(NOW).toISOString().slice(0, 10);
    assert.deepEqual(out, { moved: true, next: "2027-05-02", undo: true, key: `maint|${CAL}|filtro|${day}` });
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.event.dtstart, "2027-05-02");
    assert.equal(upd.event.location, "Cozinha");
    const k = parseKind(upd.event.description);
    assert.deepEqual(k.history, ["2026-11-02", "2026-05-07"]);
    assert.equal(k.room, "Cozinha");
    assert.equal(store.pointsByKey(out.key).points, 30);
    // Desfazer
    await home.maintUndo(CAL, "filtro");
    const back = sentOf(ha, "calendar/event/update")[1];
    assert.deepEqual(back.event, { summary: "Trocar o filtro", description: MAINT, location: "Cozinha", dtstart: "2026-11-07", dtend: "2026-11-08" });
    assert.equal(store.pointsByKey(out.key), null);
    await assert.rejects(home.maintUndo(CAL, "filtro"), { code: "not_found" });
  });
  it("Pular (1.80.0): the next one an interval after the day it was due, no points, history as it was, undo possible", async () => {
    const raw = filtro();
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const out = await home.maintSkip(CAL, "filtro", "App");
    assert.deepEqual(out, { skipped: true, moved: true, next: "2027-05-07", undo: true });
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.event.dtstart, "2027-05-07");
    assert.equal(upd.event.description, MAINT, "nothing in its history");
    assert.equal(upd.event.location, "Cozinha");
    assert.equal(store.data.score.entries.length, 0, "no points");
    await home.maintUndo(CAL, "filtro");
    assert.equal(sentOf(ha, "calendar/event/update")[1].event.dtstart, "2026-11-07");
    // through the key, as the CorrerIA tools do
    const again = setup({ events: { [CAL]: [raw] } });
    assert.equal((await again.home.skip(keyOf(raw), "Davi")).next, "2027-05-07");
  });
  it("Pular a late maintenance: the next one counts from today; a repeating one goes to its next occurrence", async () => {
    const late = filtro({ start: "2026-04-01", end: "2026-04-02" });
    const { home } = setup({ events: { [CAL]: [late] } });
    assert.equal((await home.maintSkip(CAL, "filtro", "App")).next, "2027-05-02", "April + 6 months has passed too: today + 6 months");
    const rep = filtro({ rrule: "FREQ=MONTHLY", recurrence_id: "20261107" });
    const r = setup({ events: { [CAL]: [rep] } });
    assert.deepEqual(await r.home.maintSkip(CAL, "filtro", "App"), { skipped: true, moved: false, key: keyOf(rep) });
    assert.equal(r.store.data.checks[keyOf(rep)].skipped, true);
    assert.equal(sentOf(r.ha, "calendar/event/update").length, 0);
    const viaKey = setup({ events: { [CAL]: [rep] } });
    assert.deepEqual(await viaKey.home.skip(keyOf(rep), "Davi"), { skipped: true });
    assert.equal(viaKey.store.data.checks[keyOf(rep)].kind, "manutencao");
  });
  it("Amanhã (1.81.0): a routine that comes back N days after done goes to tomorrow, not done, undo possible", async () => {
    const raw = cama({ location: "Quarto" });
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const out = await home.toTomorrow(CAL, "cama");
    assert.deepEqual(out, { moved: true, next: "2026-11-03", undo: true });
    const [upd] = sentOf(ha, "calendar/event/update");
    assert.equal(upd.uid, "cama");
    assert.equal(upd.event.dtstart, "2026-11-03");
    assert.equal(upd.event.dtend, "2026-11-04");
    assert.equal(upd.event.description, AFTER, "nothing in its history");
    assert.equal(upd.event.location, "Quarto");
    assert.equal(store.data.score.entries.length, 0, "no points");
    assert.deepEqual(store.data.checks, {}, "not done nor skipped");
    await home.maintUndo(CAL, "cama");
    assert.equal(sentOf(ha, "calendar/event/update")[1].event.dtstart, "2026-11-02", "Desfazer: back to today");
  });
  it("Amanhã: a late maintenance goes to tomorrow (not to its next one); a Google-like calendar recreates it", async () => {
    const late = setup({ events: { [CAL]: [filtro({ start: "2026-10-20", end: "2026-10-21" })] } });
    const out = await late.home.toTomorrow(CAL, "filtro");
    assert.equal(out.next, "2026-11-03");
    assert.equal(parseKind(sentOf(late.ha, "calendar/event/update")[0].event.description).history[0], "2026-05-07", "history as it was");
    const g = setup({ events: { [CAL]: [cama()] }, features: 3 });
    assert.equal((await g.home.toTomorrow(CAL, "cama")).undo, false);
    assert.deepEqual(g.ha.sent.map((m) => m.type), ["calendar/event/create", "calendar/event/delete"]);
  });
  it("Hoje (1.122.0): a late one comes to today, not done; one of today or after does not", async () => {
    const late = setup({ events: { [CAL]: [filtro({ start: "2026-10-20", end: "2026-10-21" })] } });
    const out = await late.home.toTomorrow(CAL, "filtro", true);
    assert.deepEqual(out, { moved: true, next: "2026-11-02", undo: true });
    const [upd] = sentOf(late.ha, "calendar/event/update");
    assert.equal(upd.event.dtstart, "2026-11-02");
    assert.equal(parseKind(upd.event.description).history[0], "2026-05-07", "history as it was");
    assert.deepEqual(late.store.data.checks, {}, "not done nor skipped");
    assert.equal(late.store.data.score.entries.length, 0, "no points");
    await late.home.maintUndo(CAL, "filtro");
    assert.equal(sentOf(late.ha, "calendar/event/update")[1].event.dtstart, "2026-10-20", "Desfazer: back to its day");
    const s = setup({ events: { [CAL]: [cama()] } });
    await assert.rejects(s.home.toTomorrow(CAL, "cama", true), { code: "not_supported", message: "Já é para hoje" });
    assert.equal(sentOf(s.ha, "calendar/event/update").length, 0);
  });
  // 1.180.0 (o dono: "quando é uma atividade futura, ter o botão ao lado do pular: Agendar para hoje… para indicar que eu
  // vou fazer hoje")
  it("Fazer hoje (1.180.0): a future one comes to today; in one the calendar repeats, only this time", async () => {
    const fut = setup({ events: { [CAL]: [cama({ start: "2026-11-05", end: "2026-11-06" })] } });
    assert.deepEqual(await fut.home.toTomorrow(CAL, "cama", true), { moved: true, next: "2026-11-02", undo: true });
    assert.equal(sentOf(fut.ha, "calendar/event/update")[0].event.dtstart, "2026-11-02");
    assert.deepEqual(fut.store.data.checks, {}, "not done");
    // this time of a series: the update of the occurrence (recurrence_id), without the rrule; no Desfazer
    const occ = cama({ uid: "vaso", start: "2026-11-03", end: "2026-11-04", rrule: "FREQ=DAILY;INTERVAL=3", recurrence_id: "20261103", description: "#rotina\nPontos: 5" });
    const other = { ...occ, start: "2026-11-06", end: "2026-11-07", recurrence_id: "20261106" };
    const r = setup({ events: { [CAL]: [other, occ] } });
    assert.deepEqual(await r.home.toTomorrow(CAL, "vaso", true, "20261103"), { moved: true, next: "2026-11-02", undo: false });
    const [upd] = sentOf(r.ha, "calendar/event/update");
    assert.deepEqual([upd.uid, upd.recurrence_id, upd.event.dtstart, upd.event.rrule], ["vaso", "20261103", "2026-11-02", undefined]);
    // a Google-like calendar: a single one created today, this time deleted
    const g = setup({ events: { [CAL]: [occ] }, features: 3 });
    await g.home.toTomorrow(CAL, "vaso", true, "20261103");
    assert.deepEqual(g.ha.sent.map((m) => [m.type, m.recurrence_id]), [["calendar/event/create", undefined], ["calendar/event/delete", "20261103"]]);
    // the series without the rid, a time not found, a read-only calendar
    await assert.rejects(r.home.toTomorrow(CAL, "vaso", true), { code: "not_supported", message: "Esse se repete na agenda: use Pular" });
    // 1.181.0 (o dono: "veja que não aparece a opção 'amanhã'"): Amanhã with the rid moves this time too, the series stays
    const hojeOcc = { ...occ, start: "2026-11-02", end: "2026-11-03", recurrence_id: "20261102" };
    const a = setup({ events: { [CAL]: [other, hojeOcc] } });
    assert.deepEqual(await a.home.toTomorrow(CAL, "vaso", false, "20261102"), { moved: true, next: "2026-11-03", undo: false });
    assert.deepEqual(sentOf(a.ha, "calendar/event/update").map((m) => [m.uid, m.recurrence_id, m.event.dtstart, m.event.rrule]), [["vaso", "20261102", "2026-11-03", undefined]]);
    await assert.rejects(r.home.toTomorrow(CAL, "vaso", true, "20991231"), { code: "not_found" });
    await assert.rejects(r.home.toTomorrow("calendar.nada", "vaso", true, "20261103"), { code: "not_found" });
    const ro = setup({ events: { [CAL]: [occ] }, features: 1 });
    await assert.rejects(ro.home.toTomorrow(CAL, "vaso", true, "20261103"), { code: "not_supported", message: "Esse calendário não deixa mudar eventos" });
  });
  it("Amanhã: errors (not found, not a routine nor a maintenance, repeated by the calendar, read-only calendar)", async () => {
    const rep = cama({ uid: "lixo", rrule: "FREQ=DAILY", description: "#rotina\nPontos: 5" });
    const med = { uid: "rem", summary: "Losartana", start: "2026-11-02T08:00:00-03:00", end: "2026-11-02T08:15:00-03:00", description: "#remédio\nDose: 1 comprimido" };
    const s = setup({ events: { [CAL]: [cama(), rep, med] } });
    await assert.rejects(s.home.toTomorrow(CAL, "nada"), { code: "not_found" });
    await assert.rejects(s.home.toTomorrow(CAL, "rem"), { code: "invalid_format" });
    await assert.rejects(s.home.toTomorrow(CAL, "lixo"), { code: "not_supported", message: "Esse se repete na agenda: use Pular" });
    const ro = setup({ events: { [CAL]: [cama()] }, features: 1 });
    await assert.rejects(ro.home.toTomorrow(CAL, "cama"), { code: "not_supported" });
    assert.equal(sentOf(s.ha, "calendar/event/update").length, 0);
  });
  it("Pular a maintenance: errors, and a Google-like calendar recreates it (no undo)", async () => {
    const ro = setup({ events: { [CAL]: [cama(), filtro()] }, features: 1 });
    await assert.rejects(ro.home.maintSkip(CAL, "nada", "x"), { code: "not_found" });
    await assert.rejects(ro.home.maintSkip(CAL, "cama", "x"), { code: "invalid_format" });
    await assert.rejects(ro.home.maintSkip(CAL, "filtro", "x"), { code: "not_supported" });
    const g = setup({ events: { [CAL]: [filtro()] }, features: 3 });
    const out = await g.home.maintSkip(CAL, "filtro", "App");
    assert.equal(out.undo, false);
    assert.deepEqual(g.ha.sent.map((m) => m.type), ["calendar/event/create", "calendar/event/delete"]);
  });
  it("undo is only possible for 30 minutes", async () => {
    const { home } = setup({ events: { [CAL]: [filtro()] } });
    await home.maintDone(CAL, "filtro", "App", "Davi");
    mock.timers.tick(30 * 60000 + 1);
    await assert.rejects(home.maintUndo(CAL, "filtro"), { code: "not_found" });
  });
  it("without a participant: moved, no points", async () => {
    const { home, store } = setup({ events: { [CAL]: [filtro()] } });
    const out = await home.maintDone(CAL, "filtro", "App", "Visita");
    assert.equal(out.key, null);
    assert.equal(store.data.score.entries.length, 0);
  });
  it("a repeating maintenance is marked done (not moved)", async () => {
    const raw = filtro({ rrule: "FREQ=MONTHLY", recurrence_id: "20261107" });
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    const out = await home.maintDone(CAL, "filtro", "App", "Davi");
    assert.deepEqual(out, { moved: false, key: keyOf(raw) });
    assert.equal(store.data.checks[keyOf(raw)].kind, "manutencao");
    assert.equal(store.pointsByKey(keyOf(raw)).points, 30);
    assert.equal(sentOf(ha, "calendar/event/update").length, 0);
  });
  it("errors: not found, not a maintenance, read-only calendar", async () => {
    const { home } = setup({ events: { [CAL]: [cama(), filtro()] }, features: 1 });
    await assert.rejects(home.maintDone(CAL, "nada", "x"), { code: "not_found" });
    await assert.rejects(home.maintDone(CAL, "cama", "x"), { code: "invalid_format" });
    await assert.rejects(home.maintDone(CAL, "filtro", "x"), { code: "not_supported" });
  });
  it("Google-like calendar: recreated, no undo", async () => {
    const { home, ha } = setup({ events: { [CAL]: [filtro()] }, features: 3 });
    const out = await home.maintDone(CAL, "filtro", "App", "Davi");
    assert.equal(out.undo, false);
    assert.deepEqual(
      ha.sent.map((m) => m.type),
      ["calendar/event/create", "calendar/event/delete"],
    );
  });
  // 1.221.0 (o Relatório e os gráficos não contavam a manutenção feita: o evento já tinha ido para a próxima data)
  it("1.221.0: done leaves a mark with the day it was due; Desfazer takes it away, by the button and by the key", async () => {
    const raw = filtro();
    const day = "2026-11-02";
    const key = `maint|${CAL}|filtro|${day}`;
    const s = setup({ events: { [CAL]: [raw] } });
    await s.home.maintDone(CAL, "filtro", "App", "Davi");
    const { at: quando, ...marca } = s.store.data.checks[key];
    assert.equal(quando, new Date(NOW).toISOString());
    assert.deepEqual(marca, { by: "Davi", kind: "manutencao", moved: { cal: CAL, uid: "filtro", start: "2026-11-07", end: "2026-11-08", day, summary: "Trocar o filtro" } });
    await s.home.maintUndo(CAL, "filtro");
    assert.deepEqual(s.store.data.checks, {});
    // pela chave (o CorrerIA, meia hora depois): o evento volta para o dia dele, sem o «Feito em» de hoje
    const outra = setup({ events: { [CAL]: [raw] } });
    await outra.home.maintDone(CAL, "filtro", "App", "Davi");
    const foi = sentOf(outra.ha, "calendar/event/update")[0].event;
    outra.home.tracked.get(CAL).events = [{ ...raw, start: foi.dtstart, end: foi.dtend, description: foi.description }];
    await outra.home.check(key, false, "App", "manutencao");
    const volta = sentOf(outra.ha, "calendar/event/update")[1].event;
    assert.deepEqual([volta.dtstart, volta.dtend, parseKind(volta.description).history], ["2026-11-07", "2026-11-08", ["2026-05-07"]]);
    assert.deepEqual([outra.store.data.checks, outra.store.pointsByKey(key)], [{}, null]);
    // sem participante: o nome de quem fez, sem pontos; no Google, que recria o evento, ele é achado pelo nome
    const g = setup({ events: { [CAL]: [raw] }, features: 3 });
    await g.home.maintDone(CAL, "filtro", "App", "Visita");
    assert.deepEqual([g.store.data.checks[key].by, g.store.data.checks[key].moved.recreated], ["Visita", true]);
    const nova = { ...raw, uid: "novo", start: "2027-05-02", end: "2027-05-03" };
    const cama = { uid: "c", summary: "Trocar o filtro", start: "2026-11-04", end: "2026-11-05", description: "#rotina\nVolta: 2 dias depois de feita" };
    g.home.tracked.get(CAL).events = [cama, nova];
    assert.equal(g.home.movedRaw(g.store.data.checks[key].moved, "manutencao"), nova, "the maintenance, not the routine of the same name");
  });
  it("1.221.0: who did it, answered later, goes to the mark too; the routines' ghosts and repairs do not see it", async () => {
    const raw = filtro();
    const key = `maint|${CAL}|filtro|2026-11-02`;
    const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
    await home.maintDone(CAL, "filtro", "ResolvIA");
    assert.deepEqual([store.data.checks[key].by, store.pointsByKey(key)], ["ResolvIA", null]);
    home.lateMaintPoints(key, CAL, "filtro", "", "Aurora");
    assert.deepEqual([store.data.checks[key].by, store.pointsByKey(key).who], ["Aurora", "Aurora"]);
    home.lateMaintPoints(key, CAL, "filtro", "", "Visita");
    assert.equal(store.data.checks[key].by, "Visita", "someone out of the placar: only the name");
    // pela chave (Quem fez?): o nome e os pontos trocam juntos
    home.check(key, true, "App", "manutencao", "Davi");
    assert.deepEqual([store.data.checks[key].by, store.pointsByKey(key).who, store.pointsByKey(key).kind], ["Davi", "Davi", "manutencao"]);
    store.removePoints(key);
    home.check(key, true, "App", "manutencao", "Aurora");
    assert.deepEqual([store.pointsByKey(key).who, store.pointsByKey(key).kind], ["Aurora", "manutencao"]);
    // o conserto da rotina que ficou no lugar (healAfter) não mexe na manutenção
    const antes = ha.sent.length;
    home.lastMove = 0;
    const presa = { ...raw, start: "2026-11-02", end: "2026-11-03", description: "#rotina\nVolta: 2 dias depois de feita\nFeito em: 02/11/2026" };
    await home.healAfter([{ cal: CAL, raw: presa, k: parseKind(presa.description), key: "x" }]);
    assert.equal(ha.sent.length, antes);
  });
  // 1.221.0 com a 1.220.1: num calendário que não muda eventos (o do Google), a manutenção recriada é achada pelo cômodo e
  // pelo dia dela, e não só pelo nome
  it("1.221.0: two maintenances of the same name in two rooms: Desfazer brings back only the one done", async () => {
    const cozinha = filtro();
    const sala = { ...cozinha, uid: "sala", description: cozinha.description.replace("Cozinha", "Sala") };
    const key = `maint|${CAL}|filtro|2026-11-02`;
    const { home, store, ha } = setup({ events: { [CAL]: [sala, cozinha] }, features: 3 });
    await home.maintDone(CAL, "filtro", "App", "Davi");
    const foi = sentOf(ha, "calendar/event/create")[0].event;
    assert.deepEqual([store.data.checks[key].moved.next, store.data.checks[key].moved.who], [foi.dtstart, "Davi"]);
    home.tracked.get(CAL).events = [sala, { uid: "nova", summary: foi.summary, start: foi.dtstart, end: foi.dtend, description: foi.description }];
    await home.check(key, false, "App", "manutencao");
    assert.deepEqual(sentOf(ha, "calendar/event/delete").map((m) => m.uid), ["filtro", "nova"], "the one of the other room stays");
    assert.deepEqual([sentOf(ha, "calendar/event/create")[1].event.dtstart, store.data.checks], ["2026-11-07", {}]);
  });
  it("1.221.0: a routine with the name of a maintenance done today is still to do", async () => {
    const rotina = { uid: "r", summary: "Trocar o filtro", start: "2026-11-02", end: "2026-11-03", description: "#rotina\nQuem faz: Davi\nPontos: 10\nVolta: 2 dias depois de feita" };
    const { home, store, ha } = setup({ events: { [CAL]: [filtro(), rotina] }, features: 3 });
    await home.maintDone(CAL, "filtro", "App", "Davi");
    const foi = sentOf(ha, "calendar/event/create")[0].event;
    home.tracked.get(CAL).events = [rotina, { uid: "nova", summary: foi.summary, start: foi.dtstart, end: foi.dtend, description: foi.description }];
    home.rebuild();
    assert.deepEqual(home.index.routines.map((r) => [r.summary, r.done]), [["Trocar o filtro", null]]);
    const r = await home.check(`${CAL}|r|2026-11-02`, true, "App", "rotina", "Aurora");
    assert.deepEqual([r.moved, r.ja, store.data.checks[`${CAL}|r|2026-11-02`].by], [true, undefined, "Aurora"]);
  });
  it(
    "points of a maintenance done on two different days are two entries (late evening, then next morning)",
    async () => {
      mock.timers.setTime(at(2026, 11, 2, 22, 0).getTime());
      const daily = "#manutenção\nQuem faz: Davi\nA cada: 1 dia\nPontos: 5";
      const raw = { uid: "agua", summary: "Trocar a água do pet", start: "2026-11-02", end: "2026-11-03", description: daily };
      const { home, store, ha } = setup({ events: { [CAL]: [raw] } });
      await home.maintDone(CAL, "agua", "App", "Davi");
      const upd = sentOf(ha, "calendar/event/update")[0].event;
      home.tracked.get(CAL).events = [{ ...raw, start: upd.dtstart, end: upd.dtend, description: upd.description }];
      mock.timers.setTime(at(2026, 11, 3, 9, 0).getTime());
      await home.maintDone(CAL, "agua", "App", "Davi");
      assert.equal(store.data.score.entries.length, 2);
      assert.equal(store.data.score.entries.reduce((s, e) => s + e.points, 0), 10);
    },
  );
});

describe("Home: index and phone alerts of doses", () => {
  // the phones are the ones tied to each person in Home Assistant (1.54.0: never a device picked here)
  const persons = [
    { id: "person.aurora", name: "Aurora", user_id: "u-aurora", trackers: ["device_tracker.galaxy_s23"] },
    { id: "person.davi", name: "Davi", user_id: "u-davi", trackers: ["device_tracker.pixel_8"] },
  ];
  const house = { persons, targets: ["mobile_app_galaxy_s23", "mobile_app_pixel_8"] };
  it("rebuild builds the Agora index (doses, routines, maintenance, score) and tells the screens only on a change", () => {
    const { home, changes } = setup({ events: { [CAL]: [dose(9, 0), dose(20, 0), lixo(), filtro()] }, ...house, app: { score: SCORE } });
    home.rebuild();
    assert.equal(changes.length, 1);
    const ix = changes[0];
    assert.deepEqual(
      ix.meds.map((m) => [m.time, m.state, m.phone]),
      [
        ["09:00", "atrasado", true],
        ["20:00", "depois", true],
      ],
    );
    assert.equal(ix.routines.length, 1);
    assert.equal(ix.maint[0].summary, "Trocar o filtro");
    assert.deepEqual(ix.tracked, [CAL]);
    assert.equal(ix.score.enabled, true);
    assert.deepEqual(ix.todos, { lists: [], items: [] });
    assert.ok(ix.people.some((p) => p.name === "Aurora"));
    assert.equal("names" in ix, false);
    home.rebuild();
    assert.equal(changes.length, 1, "nothing changed");
    mock.timers.tick(5 * 60000);
    home.rebuild();
    assert.equal(changes.length, 2, "the late minutes of a dose moved");
  });
  it("sends the alert at the time to the person's phone, then the late one to her and the caregivers", async () => {
    const raw = dose(14, 0);
    const { home, store, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: { score: SCORE, alerts: { late: 30, caregivers: ["Davi"] } } });
    const key = keyOf(raw);
    home.rebuild();
    await home.sendAlerts();
    let n = notifications(ha);
    assert.equal(n.length, 1);
    assert.equal(n[0].service, "mobile_app_galaxy_s23");
    assert.equal(n[0].service_data.title, "CronologIA · 💊 Cálcio", "the name of the app first, as in every app of the family");
    assert.equal(n[0].service_data.data.notification_icon, "mdi:calendar-clock", "the icon of the app");
    assert.equal(n[0].service_data.message, "Aurora · 1 comprimido · 14:00");
    assert.deepEqual(n[0].service_data.data.actions, [
      { action: `CRONOLOGIA_TOMEI_${hashOf(key)}`, title: "Tomei" },
      { action: `CRONOLOGIA_ADIAR_${hashOf(key)}`, title: "Adiar 15 min" },
    ]);
    assert.equal(n[0].service_data.data.tag, `cronologia-${hashOf(key)}`);
    assert.ok(store.data.sent[key].on);
    // a minute later: nothing new
    mock.timers.tick(60000);
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 1);
    // 30 minutes after: late, to her and the caregiver
    mock.timers.tick(29 * 60000);
    home.rebuild();
    await home.sendAlerts();
    n = notifications(ha);
    assert.deepEqual(
      n.slice(1).map((x) => x.service),
      ["mobile_app_galaxy_s23", "mobile_app_pixel_8"],
    );
    assert.equal(n[1].service_data.title, "CronologIA · ⚠️ Cálcio atrasado");
    assert.equal(n[1].service_data.message, "Aurora ainda não tomou o das 14:00 (30 min). Dose: 1 comprimido.");
    assert.deepEqual(store.data.sent[key].targets.sort(), ["mobile_app_galaxy_s23", "mobile_app_pixel_8"]);
    // and never again
    mock.timers.tick(60 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 3);
  });
  it("without the person's phone the caregivers get it; no phone at all: marked, nothing sent", async () => {
    const a = setup({ events: { [CAL]: [dose(14, 0)] }, persons: [persons[1]], targets: house.targets, app: { alerts: { caregivers: ["Davi"] } } });
    a.home.rebuild();
    await a.home.sendAlerts();
    assert.deepEqual(
      notifications(a.ha).map((n) => n.service),
      ["mobile_app_pixel_8"],
    );
    const b = setup({ events: { [CAL]: [dose(14, 0)] }, app: {} });
    b.home.rebuild();
    await b.home.sendAlerts();
    assert.equal(notifications(b.ha).length, 0);
    assert.ok(b.store.data.sent[keyOf(dose(14, 0))].on);
  });
  it("no alerts: taken doses, alert off in the model, alerts off in Mais › Avisos, disconnected", async () => {
    const off = dose(14, 0, { uid: "off", description: "#remédio\nQuem toma: Aurora\nAviso no celular: não" });
    const taken = dose(14, 0, { uid: "taken" });
    const a = setup({ events: { [CAL]: [off, taken] }, ...house, app: {} });
    a.store.setCheck(keyOf(taken), { by: "Aurora" });
    a.home.rebuild();
    await a.home.sendAlerts();
    assert.equal(notifications(a.ha).length, 0);
    const b = setup({ events: { [CAL]: [dose(14, 0)] }, ...house, app: { alerts: { meds: false } } });
    b.home.rebuild();
    await b.home.sendAlerts();
    assert.equal(notifications(b.ha).length, 0);
    const c = setup({ events: { [CAL]: [dose(14, 0)] }, ...house, app: {} });
    c.ha.ready = false;
    c.home.rebuild();
    await c.home.sendAlerts();
    assert.equal(c.ha.sent.length, 0);
  });
  it("late 0: no late alert", async () => {
    const { home, ha } = setup({ events: { [CAL]: [dose(14, 0)] }, ...house, app: { alerts: { late: 0 } } });
    home.rebuild();
    await home.sendAlerts();
    mock.timers.tick(45 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 1);
  });
  it("1.235.0, CR-N01: Tocar no silencioso: o primeiro aviso vem como sempre; o do Adiar e o do atraso tocam como despertador", async () => {
    const alta = (h, m) => ({ ...dose(h, m), description: `${dose(h, m).description}\nTocar no silencioso: sim` });
    const toca = (x) => [x.service, x.service_data.data.channel, x.service_data.data.push["interruption-level"], (x.service_data.data.push.sound || {}).critical || 0];
    const { home, ha } = setup({ events: { [CAL]: [alta(14, 0)] }, ...house, app: { score: SCORE, alerts: { late: 30, caregivers: ["Davi"] } } });
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).map(toca), [["mobile_app_galaxy_s23", "Remédios", "time-sensitive", 0]]);
    home.onAction({ action: notifications(ha)[0].service_data.data.actions[1].action });
    mock.timers.tick(15 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).slice(1).map(toca), [["mobile_app_galaxy_s23", "alarm_stream", "critical", 1]], "o do Adiar");
    mock.timers.tick(15 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).slice(2).map(toca), [["mobile_app_galaxy_s23", "alarm_stream", "critical", 1], ["mobile_app_pixel_8", "alarm_stream", "critical", 1]], "o do atraso, também de quem cuida");
  });
  it("1.235.0, CR-N01: sem o Se não tomar, só o que toca no silencioso avisa de novo, meia hora depois", async () => {
    const alta = { ...dose(14, 0), description: `${dose(14, 0).description}\nTocar no silencioso: sim` };
    const { home, ha } = setup({ events: { [CAL]: [alta, { ...dose(14, 0), uid: "outro", summary: "Ferro" }] }, ...house, app: { score: SCORE, alerts: { late: 0, caregivers: [] } } });
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 2);
    mock.timers.tick(30 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).slice(2).map((x) => [x.service_data.title, x.service_data.data.channel]), [["CronologIA · ⚠️ Cálcio atrasado", "alarm_stream"]]);
  });
  it("1.219.0: o segundo aviso e o Adiar de uma dose perto da meia-noite chegam no dia seguinte", async () => {
    const raw = dose(23, 30);
    const { home, ha, store } = setup({ events: { [CAL]: [raw] }, ...house, app: { alerts: { late: 60, caregivers: ["Davi"] } } });
    const passa = async (min) => {
      mock.timers.tick(min * 60000);
      home.rebuild();
      await home.sendAlerts();
    };
    await passa(570); // 23:30
    assert.equal(notifications(ha).length, 1);
    await passa(59);
    assert.equal(notifications(ha).length, 1, "00:29: faltava um minuto");
    await passa(1);
    const n = notifications(ha).slice(1);
    assert.deepEqual(n.map((x) => x.service), ["mobile_app_galaxy_s23", "mobile_app_pixel_8"]);
    assert.equal(n[0].service_data.message, "Aurora ainda não tomou o das 23:30 (1 h). Dose: 1 comprimido.");
    home.onAction({ action: `CRONOLOGIA_ADIAR_${hashOf(keyOf(raw))}` });
    await passa(15);
    assert.equal(notifications(ha).length, 4, "o Adiar");
    store.setCheck(keyOf(raw), { by: "Aurora" });
    home.rebuild();
    assert.deepEqual(home.ontem, [], "tomada: sai da conta");
  });
  it("1.219.0: o Outro do Avisar de novo: 2 h 30 min depois, com o tempo por extenso; antes disso, só o da hora", async () => {
    const raw = dose(14, 0);
    const { home, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: { alerts: { late: 150 } } });
    const passa = async (min) => {
      mock.timers.tick(min * 60000);
      home.rebuild();
      await home.sendAlerts();
    };
    await passa(0);
    await passa(149);
    assert.equal(notifications(ha).length, 1);
    await passa(1);
    assert.equal(notifications(ha)[1].service_data.message, "Aurora ainda não tomou o das 14:00 (2 h 30 min). Dose: 1 comprimido.");
  });
  it("the phone buttons: Tomei marks the dose; Adiar sends it again 15 min later", async () => {
    const raw = dose(14, 0);
    const key = keyOf(raw);
    const { home, store, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: {} });
    home.rebuild();
    await home.sendAlerts();
    home.onAction({ action: `CRONOLOGIA_ADIAR_${hashOf(key)}` });
    assert.equal(store.data.sent[key].snooze_until, new Date(NOW + 15 * 60000).toISOString());
    mock.timers.tick(14 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 1);
    mock.timers.tick(60000);
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 2);
    assert.equal(notifications(ha)[1].service_data.title, "CronologIA · 💊 Cálcio");
    assert.ok(store.data.sent[key].snoozed);
    assert.equal("snooze_until" in store.data.sent[key], false);
    home.onAction({ action: `CRONOLOGIA_TOMEI_${hashOf(key)}` });
    assert.equal(store.data.checks[key].by, "Aurora (celular)");
    assert.equal(store.data.checks[key].kind, "remedio");
  });
  // 1.219.0: o Outro do Avisar de novo (45, 90, 200 minutos); de 1 hora em diante, por extenso
  for (const [late, dito] of [[15, "15 min"], [45, "45 min"], [60, "1 h"], [90, "1 h 30 min"], [200, "3 h 20 min"]]) {
    it(`Avisar de novo ${late} min: the late alert after exactly ${late} minutes, to her and the caregivers`, async () => {
      const raw = dose(14, 0);
      const { home, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: { alerts: { late, caregivers: ["Davi"] } } });
      home.rebuild();
      await home.sendAlerts();
      mock.timers.tick((late - 1) * 60000);
      home.rebuild();
      await home.sendAlerts();
      assert.equal(notifications(ha).length, 1, "only the one at the time");
      mock.timers.tick(60000);
      home.rebuild();
      await home.sendAlerts();
      const n = notifications(ha).slice(1);
      assert.deepEqual(
        n.map((x) => x.service),
        ["mobile_app_galaxy_s23", "mobile_app_pixel_8"],
      );
      assert.match(n[0].service_data.message, new RegExp(`\\(${dito}\\)`));
    });
  }
  it("a dose more than 3 hours past its late alert time gets no alert (an old one, e.g. after a restart)", async () => {
    const raw = dose(9, 0);
    const { home, ha, store } = setup({ events: { [CAL]: [raw] }, ...house, app: { alerts: { late: 30, caregivers: ["Davi"] } } });
    home.rebuild();
    await home.sendAlerts();
    assert.equal(notifications(ha).length, 0, "14:00: five hours after 09:00");
    assert.equal(store.data.sent[keyOf(raw)], undefined);
  });
  it("Adiar for someone without a phone: the alert comes back to the caregivers", async () => {
    const raw = dose(14, 0, { description: "#remédio\nDose: 1/4\nQuem toma: Mimi" });
    const key = keyOf(raw);
    const { home, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: { people: { Mimi: { pet: true } }, alerts: { late: 0, caregivers: ["Davi", "Aurora"] } } });
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(
      notifications(ha).map((n) => n.service),
      ["mobile_app_pixel_8", "mobile_app_galaxy_s23"],
    );
    home.onAction({ action: `CRONOLOGIA_ADIAR_${hashOf(key)}` });
    mock.timers.tick(15 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(
      notifications(ha)
        .slice(2)
        .map((n) => [n.service, n.service_data.title]),
      [
        ["mobile_app_pixel_8", "CronologIA · 💊 Cálcio"],
        ["mobile_app_galaxy_s23", "CronologIA · 💊 Cálcio"],
      ],
    );
  });
  it("a pet with the person chosen for it: on that person's phone at the time; late, also Quem cuida", async () => {
    const raw = dose(14, 0, { description: "#remédio\nDose: 1/4\nQuem toma: Mimi" });
    const { home, ha } = setup({ events: { [CAL]: [raw] }, ...house, app: { people: { Mimi: { pet: true, care: "Aurora" } }, alerts: { late: 30, caregivers: ["Davi"] } } });
    home.rebuild();
    assert.equal(home.index.meds[0].phone, true);
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).map((n) => n.service), ["mobile_app_galaxy_s23"]);
    mock.timers.tick(30 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(notifications(ha).slice(1).map((n) => n.service), ["mobile_app_galaxy_s23", "mobile_app_pixel_8"]);
  });
  it("a phone that fails does not stop the others; the alert counts as sent", async () => {
    const raw = dose(14, 0);
    const { home, ha, store, log } = setup({ events: { [CAL]: [raw] }, ...house, app: { alerts: { late: 30, caregivers: ["Davi"] } } });
    ha.fail = (m) => m.service === "mobile_app_galaxy_s23";
    home.rebuild();
    await home.sendAlerts();
    mock.timers.tick(30 * 60000);
    home.rebuild();
    await home.sendAlerts();
    assert.deepEqual(
      ha.sent.filter((m) => m.domain === "notify").map((m) => m.service),
      ["mobile_app_galaxy_s23", "mobile_app_galaxy_s23", "mobile_app_pixel_8"],
    );
    assert.equal(log.lines.filter(([lv, m]) => lv === "warn" && /Aviso para mobile_app_galaxy_s23 falhou/.test(m)).length, 2);
    assert.ok(store.data.sent[keyOf(raw)].on && store.data.sent[keyOf(raw)].late);
  });
  it("the test alert's Adiar: the phone is told it works; a failed confirmation only warns", async () => {
    const { home, ha, log } = setup();
    await home.onAction({ action: "CRONOLOGIA_TESTE_ADIAR_mobile_app_galaxy_s23" });
    assert.deepEqual(home.lastTest, { person: "", action: "adiar", at: NOW });
    assert.equal(ha.sent[0].service_data.message, "O botão Adiar chegou ao CronologIA. Num aviso de verdade, ele avisa de novo em 15 minutos.");
    ha.fail = () => true;
    await home.onAction({ action: "CRONOLOGIA_TESTE_TOMEI_mobile_app_pixel_8" });
    assert.equal(home.lastTest.action, "tomei");
    assert.match(log.lines.at(-1)[1], /Confirmação do teste para mobile_app_pixel_8 falhou/);
  });
  it("a button for a dose not found (or a stranger action) is ignored", () => {
    const { home, store, log } = setup();
    home.onAction({ action: "CRONOLOGIA_TOMEI_0123456789" });
    home.onAction({ action: "OUTRA_COISA" });
    home.onAction(null);
    assert.deepEqual(store.data.checks, {});
    assert.equal(log.lines.filter((l) => l[0] === "warn").length, 1);
  });
  it("the test alert round trip: buttons come back and the phone gets a confirmation", async () => {
    const { home, ha } = setup(house);
    assert.deepEqual(await home.testAlert("Davi"), { sent: 1 });
    assert.equal(ha.sent[0].service, "mobile_app_pixel_8");
    assert.deepEqual(
      ha.sent[0].service_data.data.actions.map((a) => a.action),
      ["CRONOLOGIA_TESTE_TOMEI_mobile_app_pixel_8", "CRONOLOGIA_TESTE_ADIAR_mobile_app_pixel_8"],
    );
    await home.onAction({ action: "CRONOLOGIA_TESTE_TOMEI_mobile_app_pixel_8" });
    assert.deepEqual(home.lastTest, { person: "Davi", action: "tomei", at: NOW }, "said by the person, not the device");
    assert.equal(ha.sent[1].service_data.title, "CronologIA · ✅ Funcionou");
    await assert.rejects(home.testAlert("Zeca"), { code: "no_phone" });
    await assert.rejects(home.testAlert("mobile_app_pixel_8"), { code: "no_phone" }, "a device is not a person");
  });
});

describe("Home: points from the ResolvIA and automations", () => {
  const key = "resolvia|todo.casa|t1|2026-11-02";
  it("ignored while the ResolvIA integration is off", () => {
    const { home, store } = setup();
    home.onPoints({ chave: key, quem: "Davi", pontos: 10 });
    assert.equal(store.data.score.entries.length, 0);
  });
  it("somar, a repeated somar, trocar and desfazer", () => {
    const { home, store } = setup({ app: { score: SCORE, resolvia_on: true } });
    home.onPoints({ chave: key, quem: "davi", pontos: 10, titulo: "  Passar pano " });
    home.onPoints({ chave: key, quem: "Aurora", pontos: 50 });
    let e = store.pointsByKey(key);
    assert.deepEqual({ who: e.who, points: e.points, title: e.title, kind: e.kind }, { who: "Davi", points: 10, title: "Passar pano", kind: "tarefa" });
    home.onPoints({ acao: "trocar", chave: key, quem: "Aurora" });
    assert.equal(store.pointsByKey(key).who, "Aurora");
    home.onPoints({ acao: "desfazer", chave: key });
    assert.equal(store.pointsByKey(key), null);
  });
  it("refuses bad keys, people off the placar and points out of range", () => {
    const { home, store, log } = setup({ app: { score: SCORE, resolvia_on: true } });
    home.onPoints({ chave: "resolvia|todo.casa|t1", quem: "Davi", pontos: 10 });
    home.onPoints({ chave: key, quem: "Visita", pontos: 10 });
    home.onPoints({ chave: key, quem: "Davi", pontos: 0 });
    home.onPoints({ chave: key, quem: "Davi", pontos: 1001 });
    home.onPoints({ chave: key, quem: "Davi" });
    assert.equal(store.data.score.entries.length, 0);
    assert.equal(log.lines.filter((l) => l[0] === "warn").length, 2);
  });
  it("espelho keys go to Levar para o ResolvIA with the participant's name", async () => {
    const { home } = setup({ app: { score: SCORE, resolvia_on: true } });
    const calls = [];
    home.mirror = { onPoints: async (...a) => calls.push(a) };
    home.onPoints({ chave: "espelho|todo.casa|t9", quem: "aurora" });
    home.onPoints({ acao: "desfazer", chave: "espelho|todo.casa|t9" }, NOW - 60000);
    home.onPoints({ chave: "espelho|todo.casa|t9", quem: "Visita" });
    assert.deepEqual(calls, [
      ["somar", "todo.casa", "t9", "Aurora", NOW],
      ["desfazer", "todo.casa", "t9", "", NOW - 60000],
    ]);
  });
  it("1.232.4: os pontos que esperaram este app abrir contam no dia em que foram feitos; com aquele período fechado, no de agora", () => {
    const { home, store } = setup({ app: { score: SCORE, resolvia_on: true } });
    const de = (n) => `resolvia|todo.casa|t${n}|2026-11-0${n}`;
    const quando = (key) => store.pointsByKey(key).at;
    const ontem = at(2026, 11, 1, 20).getTime(); // domingo: a semana de antes
    store.setCurrentPeriod({ key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" });
    home.onPoints({ chave: de(1), quem: "Davi", pontos: 10 }, ontem);
    assert.equal(quando(de(1)), new Date(ontem).toISOString(), "a semana dele não fechou: conta nela");
    home.onPoints({ chave: de(2), quem: "Davi", pontos: 10 }, NOW - 60000);
    assert.equal(quando(de(2)), new Date(NOW).toISOString(), "a segunda-feira é da semana nova");
    store.setCurrentPeriod({ key: "2026-11-02", start: "2026-11-02", end: "2026-11-09" });
    home.onPoints({ chave: de(3), quem: "Davi", pontos: 10 }, ontem);
    assert.equal(quando(de(3)), new Date(NOW).toISOString());
    // o mesmo recado de novo, e um repetido na mão: a mesma chave conta uma vez
    home.onPoints({ chave: de(1), quem: "Aurora", pontos: 10 }, ontem);
    assert.deepEqual(store.data.score.entries.map((e) => [e.who, e.points]), [["Davi", 10], ["Davi", 10], ["Davi", 10]]);
  });
  it("1.232.4: paraResolvia guarda o recado antes do evento, e o de uma tarefa levada espera o calendário dela", async () => {
    const { home, ha } = setup({ app: { score: SCORE, resolvia_on: true } });
    await home.paraResolvia("resolvia_comodo", { tarefa: "Regar" });
    assert.deepEqual(ha.sent.at(-1), { type: "fire_event", event_type: "resolvia_comodo", event_data: { tarefa: "Regar" } });
    const passos = [];
    home.recados = { guardar: (ev, d) => (passos.push(ev), { ...d, recado: "x" }) };
    ha.fail = () => passos.push("evento");
    await home.paraResolvia("resolvia_esquecer", { uids: [] });
    assert.deepEqual([passos, ha.sent.at(-1).event_data], [["resolvia_esquecer", "evento"], { uids: [], recado: "x" }]);
    const espelho = { chave: "espelho|todo.casa|t9" };
    assert.equal(home.podeDoResolvia(espelho), true, "sem o Levar");
    home.mirror = { find: (lista, uid) => (uid === "t9" ? ["src", { cal: CAL }] : [null, null]) };
    home.leu = (cal) => cal !== CAL;
    assert.deepEqual([espelho, { chave: "espelho|todo.casa|t1" }, { chave: "resolvia|todo.casa|t9|2026-11-02" }, null].map((d) => home.podeDoResolvia(d)), [false, true, true, true]);
    home.leu = () => true;
    assert.equal(home.podeDoResolvia(espelho), true);
  });
  it("the Extrato says it came from the ResolvIA and who", () => {
    const { home, store } = setup({ app: { score: SCORE, resolvia_on: true } });
    asActor({ by: "Davi", via: "ResolvIA" }, () => home.onPoints({ chave: key, quem: "Davi", pontos: 10 }));
    assert.equal(store.data.score.log[0].via, "ResolvIA");
    assert.equal(store.data.score.log[0].by, "Davi");
  });
  it("todoPoints: a task marked here uses the same key as the ResolvIA (local day)", () => {
    const { home, store } = setup();
    const out = home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "Aurora");
    assert.deepEqual(out, { key, who: "Aurora", points: 15 });
    assert.equal(home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "Aurora"), null, "once a day");
    assert.equal(home.todoPoints("todo.casa", "t2", "x", 0, true, "Aurora"), null);
    assert.equal(home.todoPoints("todo.casa", "t2", "x", 5, true, "Visita"), null);
    home.todoPoints("todo.casa", "t1", "Passar pano", 15, false, "Aurora");
    assert.equal(store.pointsByKey(key), null);
  });
  it("1.232.4: concluída antes da meia-noite e reaberta depois, os pontos saem (aqui e no ResolvIA); feita de novo, vale uma vez", () => {
    const { home, store } = setup({ app: { score: SCORE, resolvia_on: true } });
    const de = (dia) => `resolvia|todo.casa|t1|2026-11-0${dia}`;
    const chaves = () => store.data.score.entries.map((e) => e.key);
    const faz = [
      () => home.todoPoints("todo.casa", "t1", "Passar pano", 15, false, "Davi"),
      () => home.onPoints({ acao: "desfazer", chave: de(3) }),
    ];
    for (const desfazer of faz) {
      mock.timers.setTime(at(2026, 11, 2, 23, 50).getTime());
      home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "*");
      assert.deepEqual(chaves(), [de(2), `${de(2)}|+1`]);
      mock.timers.setTime(at(2026, 11, 3, 0, 10).getTime());
      desfazer();
      assert.deepEqual(chaves(), [], "o Todos sai inteiro");
      home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "Davi");
      assert.deepEqual(chaves(), [de(3)]);
      desfazer();
      assert.deepEqual(chaves(), []);
    }
    // o recado de um desfazer das 0h10, feito de manhã, quando este app abriu
    mock.timers.setTime(at(2026, 11, 2, 23, 50).getTime());
    home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "Davi");
    mock.timers.setTime(at(2026, 11, 3, 8, 0).getTime());
    home.onPoints({ acao: "desfazer", chave: de(3) }, at(2026, 11, 3, 0, 10).getTime());
    assert.deepEqual(chaves(), []);
    // a de ontem de manhã (que se repete) fica: a da madrugada é outra vez
    mock.timers.setTime(at(2026, 11, 2, 9, 0).getTime());
    home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "Davi");
    mock.timers.setTime(at(2026, 11, 3, 0, 10).getTime());
    for (const desfazer of faz) desfazer();
    assert.deepEqual(chaves(), [de(2)]);
  });
  it("1.167.0: todoPoints with Todos gives the whole points to each person of the placar, and reopening takes them all", () => {
    const { home, store } = setup();
    const out = home.todoPoints("todo.casa", "t1", "Passar pano", 15, true, "*");
    assert.deepEqual(out, { key, who: "*", points: 15 });
    const mine = store.data.score.entries.filter((e) => e.key === key || e.key.startsWith(`${key}|+`));
    assert.ok(mine.length > 1, "more than one person got them");
    assert.ok(mine.every((e) => e.points === 15 && e.kind === "tarefa"));
    assert.equal(new Set(mine.map((e) => e.who)).size, mine.length, "one entry per person");
    home.todoPoints("todo.casa", "t1", "Passar pano", 15, false, "*");
    assert.equal(store.data.score.entries.filter((e) => e.key.startsWith(key)).length, 0);
  });
  it("cronologia_feito: a maintenance by its name is done", async () => {
    const { home, ha } = setup({ events: { [CAL]: [filtro()] } });
    await home.onFeito({ nome: "trocar o FILTRO", quem: "Davi" });
    assert.equal(sentOf(ha, "calendar/event/update")[0].uid, "filtro");
  });
  it("cronologia_feito: the open one of today closest to now, the person's own first", () => {
    const morning = { uid: "m", summary: "Regar", start: "2026-11-02T08:00:00-03:00", end: "2026-11-02T08:30:00-03:00", description: "#rotina\nQuem faz: Davi" };
    const afternoon = { uid: "a", summary: "Regar", start: "2026-11-02T15:00:00-03:00", end: "2026-11-02T15:30:00-03:00", description: "#rotina\nQuem faz: Davi" };
    const hers = { uid: "h", summary: "Regar", start: "2026-11-02T08:00:00-03:00", end: "2026-11-02T08:30:00-03:00", description: "#rotina\nQuem faz: Aurora" };
    const tomorrow = { uid: "t", summary: "Regar", start: "2026-11-03T14:00:00-03:00", end: "2026-11-03T14:30:00-03:00", description: "#rotina\nQuem faz: Davi" };
    const { home, store } = setup({ events: { [CAL]: [morning, afternoon, hers, tomorrow] } });
    home.onFeito({ nome: "Regar" });
    assert.deepEqual(Object.keys(store.data.checks), [keyOf(afternoon)]);
    home.onFeito({ nome: "Regar", quem: "Aurora" });
    assert.ok(keyOf(hers) in store.data.checks);
    assert.equal(store.data.checks[keyOf(hers)].by, "Aurora");
    home.onFeito({ nome: "Regar" });
    assert.ok(keyOf(morning) in store.data.checks);
    home.onFeito({ nome: "Regar" });
    assert.equal(Object.keys(store.data.checks).length, 3, "nothing open left today");
  });
  it("1.232.4, cronologia_feito: a de uma vez que ficou para trás também conta; a já feita, não", async () => {
    const doc = { uid: "doc", summary: "Buscar o documento", start: "2026-10-30", end: "2026-10-31", description: "#rotina\nQuem faz: Davi\nPontos: 10" };
    const { home, store, log } = setup({ events: { [CAL]: [doc] } });
    store.data.uma_vez = "2026-10-26"; // uma casa que já usava (numa instalação nova, a de antes não volta)
    home.onFeito({ nome: "Buscar o documento", quem: "Davi" });
    await flushPromises();
    assert.equal(store.data.checks[keyOf(doc)].by, "Davi");
    assert.deepEqual(store.data.score.entries.map((e) => [e.who, e.points]), [["Davi", 10]]);
    home.onFeito({ nome: "Buscar o documento", quem: "Davi" });
    assert.match(log.lines.at(-1)[1], /nada aberto hoje/);
  });
  it("cronologia_feito with an unknown or empty name only warns", () => {
    const { home, store, log } = setup({ events: { [CAL]: [lixo()] } });
    home.onFeito({ nome: "Nada disso" });
    home.onFeito({});
    assert.deepEqual(store.data.checks, {});
    assert.equal(log.lines.length, 1);
  });

  it("cronologia_feito: by tarefa, remedio or item too; a maintenance or a check that fails only warns; a task without a title", async () => {
    const { home, store, log } = setup({ app: { score: SCORE, resolvia_on: true }, events: { [CAL]: [filtro(), lixo()] } });
    home.onFeito({ tarefa: "Nada" });
    home.onFeito({ remedio: "Nada" });
    home.onFeito({ item: "Nada" });
    assert.deepEqual(log.lines.map((l) => l[1]), ['cronologia_feito: nada aberto hoje com o nome "Nada"', 'cronologia_feito: nada aberto hoje com o nome "Nada"', 'cronologia_feito: nada aberto hoje com o nome "Nada"']);
    home.maintDone = async () => Promise.reject(new Error("sem calendário"));
    await home.onFeito({ item: "Trocar o filtro" });
    assert.match(log.lines.at(-1)[1], /cronologia_feito: sem calendário/);
    home.check = () => Promise.reject(new Error("fora do ar"));
    home.onFeito({ tarefa: "Tirar o lixo" });
    await new Promise((r) => setImmediate(r));
    assert.match(log.lines.at(-1)[1], /cronologia_feito: fora do ar/);
    assert.deepEqual(store.data.checks, {});
    const r = home.todoPoints("todo.casa", "t5", null, 5, true, "Davi");
    assert.equal(store.pointsByKey(r.key).title, "Tarefa");
  });
});

describe("Home: extra points, demerits, removing and restoring", () => {
  it("extraPoints validates who, points and what", () => {
    const { home, store } = setup();
    home.extraPoints("davi", "12", " Lavou o carro ");
    const e = store.data.score.entries[0];
    assert.deepEqual({ who: e.who, points: e.points, title: e.title, kind: e.kind }, { who: "Davi", points: 12, title: "Lavou o carro", kind: "extra" });
    assert.match(e.key, /^extra\|/);
    assert.throws(() => home.extraPoints("Visita", 5, "x"), { code: "invalid_format" });
    assert.throws(() => home.extraPoints("Davi", 0, "x"), { code: "invalid_format" });
    assert.throws(() => home.extraPoints("Davi", 1001, "x"), { code: "invalid_format" });
    assert.throws(() => home.extraPoints("Davi", 5, "  "), { code: "invalid_format" });
  });
  // 1.166.0 (o dono, nos Pontos avulsos: "opção de Todos aqui para todos ganharem pontos")
  it("1.166.0: extraPoints for Todos: each one of the placar, the whole points, and the key takes them all off", () => {
    const { home, store } = setup();
    const antes = store.data.score.entries.length;
    home.extraPoints("*", 10, "Mutirão");
    const novos = store.data.score.entries.slice(antes);
    assert.deepEqual(novos.map((e) => [e.who, e.points, e.kind]), store.data.app.score.participants.map((p) => [p, 10, "extra"]));
    assert.ok(novos.length > 1);
    assert.equal(novos[1].key, `${novos[0].key}|+1`);
    store.removePoints(novos[0].key);
    assert.equal(store.data.score.entries.length, antes, "the key takes the whole Todos off");
    assert.throws(() => setup({ app: { score: { enabled: false, participants: [] } } }).home.extraPoints("todos", 5, "x"), { code: "invalid_format" });
  });
  it("demerit from the list, by id or by its name (cronologia_demerito)", () => {
    const { home, store, log } = setup({ app: { score: SCORE, demerits: [{ id: "toalha", title: "Toalha molhada na cama", points: 5 }] } });
    const out = home.demerit("toalha", "Aurora");
    assert.equal(out.points, -5);
    assert.equal(store.pointsByKey(out.key).kind, "demerito");
    home.onDemerit({ nome: "toalha molhada na CAMA", quem: "davi" });
    assert.equal(store.data.score.entries.filter((e) => e.who === "Davi")[0].points, -5);
    home.onDemerit({ nome: "Outro" });
    home.onDemerit({ nome: "Toalha molhada na cama", quem: "Visita" });
    assert.equal(store.data.score.entries.length, 2);
    assert.equal(log.lines.filter((l) => l[0] === "warn").length, 2);
    assert.throws(() => home.demerit("nada", "Davi"), { code: "not_found" });
  });
  // 1.159.0 (o dono: "coloca a opção todos, que indica que os 2 passaram pelo demérito")
  it("1.159.0: a demerit for Todos: each one of the placar loses the whole points; removing the key takes all back", () => {
    const { home, store } = setup({ app: { score: SCORE, demerits: [{ id: "toalha", title: "Toalha molhada na cama", points: 5 }] } });
    const out = home.demerit("toalha", "*");
    assert.deepEqual([out.who, out.points], ["Todos", -5]);
    const es = store.data.score.entries;
    assert.deepEqual(es.map((e) => [e.who, e.points, e.kind]), SCORE.participants.map((p) => [p, -5, "demerito"]));
    assert.deepEqual(es.map((e) => e.key), SCORE.participants.map((_, i) => (i ? `${out.key}|+${i}` : out.key)));
    home.removePoints(out.key);
    assert.equal(store.data.score.entries.length, 0, "Desfazer and the × take all of them");
    assert.throws(() => home.demerit("toalha", "Visita"), { code: "invalid_format" });
  });
  it("on vacation (Modo férias) the deméritos are paused: from the app and from an automation", () => {
    const { home, store, log } = setup({ app: { score: SCORE, demerits: [{ id: "toalha", title: "Toalha molhada na cama", points: 5 }], away: { from: "2026-11-01", to: "2026-11-05" } } });
    assert.throws(() => home.demerit("toalha", "Aurora"), { code: "away", message: /Ninguém em casa/ }); // 1.215.0: sem o De férias marcado
    home.onDemerit({ nome: "Toalha molhada na cama", quem: "Davi" });
    assert.equal(store.data.score.entries.length, 0);
    assert.match(log.lines.at(-1)[1], /Ninguém em casa/);
    assert.throws(() => home.extraPoints("Davi", 10, "Lavou o carro"), { code: "away" }, "no points by hand either");
    // after the vacation, again
    store.setApp({ away: { from: "2026-10-20", to: "2026-11-01" } });
    assert.equal(home.demerit("toalha", "Aurora").points, -5);
    home.extraPoints("Davi", 10, "Lavou o carro");
  });
  it("removePoints keeps the entry 10 minutes for Desfazer (with its date)", () => {
    const { home, store } = setup();
    home.extraPoints("Davi", 7, "Ajudou");
    const e = store.data.score.entries[0];
    home.removePoints(e.key);
    assert.equal(store.pointsByKey(e.key), null);
    assert.equal(store.data.score.log.at(-1).type, "tirou");
    mock.timers.tick(5 * 60000);
    home.restorePoints(e.key);
    assert.deepEqual(store.pointsByKey(e.key), e);
    assert.equal(store.data.score.log.at(-1).type, "voltou");
    assert.throws(() => home.restorePoints(e.key), { code: "not_found" }, "only once");
    home.removePoints(e.key);
    mock.timers.tick(10 * 60000 + 1);
    assert.throws(() => home.restorePoints(e.key), { code: "not_found" });
    assert.throws(() => home.removePoints("nada"), { code: "not_found" });
  });
  it("reassign moves the points and the check to another participant", () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    home.check(keyOf(raw), true, "x", "rotina", "Davi");
    home.reassign(keyOf(raw), "aurora");
    assert.equal(store.pointsByKey(keyOf(raw)).who, "Aurora");
    assert.equal(store.data.checks[keyOf(raw)].by, "Aurora");
    assert.throws(() => home.reassign(keyOf(raw), "Visita"), { code: "invalid_format" });
  });
});

describe("Home: the placar", () => {
  const app = { score: { ...SCORE, notify: true } };
  const put = (store, who, points, when) => store.addPoints({ key: `k${Math.random()}`, who, points, title: "t", kind: "extra", at: when.toISOString() });

  it("the first time only starts the current period", async () => {
    const { home, store } = setup({ app, ...PLAYERS });
    await home.rollover();
    assert.deepEqual(store.data.score.current, { key: "2026-11-02", start: "2026-11-02", end: "2026-11-09" });
    assert.equal(store.data.score.history.length, 0);
  });
  it("a new week closes the last one: winner, the winner's own prize, phones told", async () => {
    const { home, store, ha } = setup({ app, ...PLAYERS });
    store.setCurrentPeriod({ key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" });
    put(store, "Davi", 30, at(2026, 10, 28));
    put(store, "Aurora", 10, at(2026, 10, 29));
    put(store, "Aurora", 100, at(2026, 11, 2, 9)); // this week already
    store.setPrizes("2026-10-26", "Pizza", { Davi: "Cinema" });
    store.setPrizes("2026-11-02", "Sorvete", { Aurora: "Massagem" });
    await home.rollover();
    const h = store.data.score.history[0];
    assert.deepEqual(h, { key: "2026-10-26", start: "2026-10-26", end: "2026-11-02", totals: { Davi: 30, Aurora: 10 }, winner: "Davi", reward: "Cinema", delivered: false });
    assert.equal(store.data.score.current.key, "2026-11-02");
    const n = notifications(ha);
    assert.deepEqual(
      n.map((x) => x.service),
      ["mobile_app_pixel_8", "mobile_app_galaxy_s23"],
    );
    assert.equal(n[0].service_data.title, "CronologIA · 🏆 Placar fechado");
    assert.equal(n[0].service_data.message, "Davi venceu: 30 × 10. Prêmio: Cinema. Prêmio agora: Davi: Sorvete · Aurora: Massagem.");
    await home.rollover();
    assert.equal(store.data.score.history.length, 1, "closed once");
  });
  it("a tie and a week nobody scored", async () => {
    const a = setup({ app, ...PLAYERS });
    a.store.setCurrentPeriod({ key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" });
    put(a.store, "Davi", 10, at(2026, 10, 28));
    put(a.store, "Aurora", 10, at(2026, 10, 29));
    await a.home.rollover();
    assert.equal(a.store.data.score.history[0].winner, null);
    assert.equal(notifications(a.ha)[0].service_data.message, "Empate: 10 × 10.");
    const b = setup({ app: { ...app, score: { ...SCORE, notify: false } }, ...PLAYERS });
    b.store.setCurrentPeriod({ key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" });
    await b.home.rollover();
    assert.equal(b.store.data.score.history.length, 1);
    assert.equal(notifications(b.ha).length, 0, "notify off");
  });
  it("nothing when the placar is off", async () => {
    const { home, store } = setup({ app: {} });
    await home.rollover();
    assert.equal(store.data.score.current, null);
  });
  it("scoreIndex: this period's rows, leader, entries, Extrato and the next period's prize", () => {
    const { home, store } = setup({ app, ...PLAYERS });
    put(store, "Davi", 5, at(2026, 11, 2, 9));
    put(store, "Aurora", 8, at(2026, 11, 2, 10));
    put(store, "Aurora", 50, at(2026, 10, 30));
    store.setPrizes("2026-11-09", "Praia", {});
    const s = home.scoreIndex(NOW);
    assert.equal(s.current.key, "2026-11-02");
    assert.equal(s.next.key, "2026-11-09");
    assert.equal(s.next.reward, "Praia");
    assert.deepEqual(
      s.rows.map((r) => [r.name, r.points]),
      [
        ["Aurora", 8],
        ["Davi", 5],
      ],
    );
    assert.equal(s.leader, "Aurora");
    assert.equal(s.entries.length, 2);
    assert.equal(s.entries[0].who, "Aurora", "newest first");
    assert.equal(s.log_count, 3, "the Extrato is by when the change happened (all three today)");
  });
  it("resetPeriod sets the current period from the settings", () => {
    const { home, store } = setup({ app: { score: { ...SCORE, period: "mes" } } });
    home.resetPeriod();
    assert.deepEqual(store.data.score.current, { key: "2026-11-01", start: "2026-11-01", end: "2026-12-01" });
  });
  it("placarInfo: on, who plays and which HA user is which player", () => {
    const { home } = setup({ app, persons: [{ id: "person.davi", name: "Davi", user_id: "u-davi", trackers: [] }, { id: "person.zeca", name: "Zeca", user_id: "u-zeca", trackers: [] }] });
    assert.deepEqual(home.placarInfo(), { ativo: true, periodo: "semana", participantes: ["Davi", "Aurora"], usuarios: { "u-davi": "Davi" } });
    const off = setup({ app: {} });
    assert.deepEqual(off.home.placarInfo(), { ativo: false, periodo: "semana", participantes: [], usuarios: {} });
    // 1.219.0: o Outro, por extenso, para o ResolvIA dizer quando fecha
    const outro = setup({ app: { score: { ...SCORE, period: "outro", every: { n: 10, unit: "dias" } } } }).home.placarInfo();
    assert.deepEqual([outro.periodo, outro.cada], ["outro", "10 dias"]);
  });
  it("scoreLog: from/to as days, limits", () => {
    const { home, store } = setup();
    for (let i = 0; i < 5; i++) home.extraPoints("Davi", 1, `x${i}`);
    assert.equal(home.scoreLog(0, 2).length, 2);
    assert.equal(home.scoreLog(0, 500).length, 5);
    assert.equal(home.scoreLog(0, 40, "2026-11-03", "2026-11-10").length, 0);
    assert.equal(home.scoreLog(0, 40, "2026-11-02", "2026-11-03").length, 5);
    assert.equal(home.scoreLog(0, 40, "bad", "bad").length, 5);
    assert.equal(home.scoreLog(store.data.score.log[2].id, 40).length, 2);
  });
});

describe("Home: Trazer do ResolvIA", () => {
  const makeTodos = (items, app = {}) => {
    const t = new Todos({ ha: { subscribe: () => ({ unsubscribe() {} }), send: async () => null }, log: makeLog(), onChange: () => {}, readApp: () => ({ app: "ResolvIA", gravado_em: new Date(NOW).toISOString(), ...app }) });
    t.states.set("todo.casa", { attributes: { friendly_name: "Casa", supported_features: 127 } });
    t.items.set("todo.casa", items);
    t.setDone = async (...a) => (t.reopened = (t.reopened || []).concat([a]));
    t.refresh = () => (t.refreshed = true);
    return t;
  };
  const items = [
    { uid: "a", summary: "Passar pano", status: "needs_action", due: "2026-10-30", description: "Com cera" },
    { uid: "b", summary: "Pagar conta", status: "needs_action", due: "2026-10-30" },
    { uid: "c", summary: "Regar", status: "completed" },
    { uid: "d", summary: "Concluída sem repetir", status: "completed" },
    { uid: "e", summary: "Ligar", status: "needs_action", due: "2026-11-05T09:30:00-03:00" },
    { uid: "f", summary: "Tirar o lixo", status: "needs_action" },
    { uid: "g", summary: "Do espelho", status: "needs_action", description: "x [cr:0a1b2c3d]" },
    { uid: "h", summary: "  ", status: "needs_action" },
  ];
  const app = { pontos: { "todo.casa": { "passar pano": 15 } }, repete: { "todo.casa": { a: 7, c: 2, f: 400 } } };

  it("bringPreview: the routines that would come out, with points, repetition and first date", () => {
    const todos = makeTodos(items, app);
    const { home } = setup({ app: { score: SCORE, resolvia_on: true }, todos, events: { [CAL]: [lixo()] } });
    const p = home.bringPreview("todo.casa");
    assert.equal(p.name, "Casa");
    assert.equal(p.canDelete, true);
    assert.deepEqual(
      p.items.map((i) => [i.uid, i.every, i.date, i.time, i.done, i.exists, i.points]),
      [
        ["c", 2, "2026-11-04", null, true, false, 0],
        ["a", 7, "2026-10-30", null, false, false, 15],
        ["f", 365, "2026-11-02", null, false, true, 0],
        ["e", null, "2026-11-05", "09:30", false, false, 0],
        ["b", null, "2026-11-02", null, false, false, 0],
      ],
    );
    assert.equal(p.items[1].notes, "Com cera");
  });
  it("1.232.5: as observações que só o ResolvIA guarda vêm junto, e quantos anexos cada tarefa tem lá", () => {
    const todos = makeTodos(items, { ...app, notas_app: { "todo.casa": { regar: "Só de manhã", "passar pano": "Outra" } }, anexos: { "todo.casa": { "tirar o lixo": 2 } } });
    const p = setup({ app: { resolvia_on: true }, todos }).home.bringPreview("todo.casa");
    const de = (uid) => p.items.find((i) => i.uid === uid);
    assert.deepEqual([de("c").notes, de("a").notes, de("b").notes], ["Só de manhã", "Com cera", ""], "a da lista vale mais");
    assert.deepEqual([de("f").anexos, de("a").anexos], [2, 0]);
  });
  it("1.234.0: os passos da tarefa do ResolvIA vão para as observações da rotina, depois das que ela já tem", () => {
    const todos = makeTodos(items, { ...app, passos: { "todo.casa": { "passar pano": ["Varrer", "Molhar o pano"], regar: ["Encher o regador"] } } });
    const p = setup({ app: { resolvia_on: true }, todos }).home.bringPreview("todo.casa");
    const de = (uid) => p.items.find((i) => i.uid === uid).notes;
    assert.deepEqual([de("a"), de("c"), de("b")], ["Com cera\n\nPassos:\n- Varrer\n- Molhar o pano", "Passos:\n- Encher o regador", ""]);
  });
  it("bringPreview needs the integration on and the list", () => {
    assert.throws(() => setup({ todos: makeTodos(items) }).home.bringPreview("todo.casa"), { code: "resolvia_off" });
    assert.throws(() => setup({ app: { resolvia_on: true }, todos: makeTodos(items) }).home.bringPreview("todo.nada"), { code: "not_found" });
  });
  it("bring: one routine per chosen task, then the tasks leave the list (done ones reopened first)", async () => {
    const todos = makeTodos(items, app);
    const { home, ha } = setup({ app: { score: SCORE, resolvia_on: true }, todos });
    const p = home.bring({ entity_id: "todo.casa", calendar: CAL, uids: ["a", "c", "e", "zzz"] });
    await flushPromises(20);
    mock.timers.tick(1200);
    const out = await p;
    assert.deepEqual(out, { created: 3, removed: 3, calendar: CAL });
    const created = sentOf(ha, "calendar/event/create").map((m) => m.event);
    assert.deepEqual(
      created.map((e) => [e.summary, e.dtstart, e.dtend]),
      [
        ["Regar", "2026-11-04", "2026-11-05"],
        ["Passar pano", "2026-10-30", "2026-10-31"],
        ["Ligar", "2026-11-05T09:30:00-03:00", "2026-11-05T10:00:00-03:00"],
      ],
    );
    assert.deepEqual(parseKind(created[1].description), { kind: "rotina", notes: "Com cera", who: "", points: 15, period: "", after: { n: 7, unit: "dias" }, history: [], rooms: [], equips: [], room: "", equip: "" });
    assert.equal(parseKind(created[2].description).after, null, "a task that doesn't repeat: only once");
    assert.deepEqual(todos.reopened, [["todo.casa", "c", false]]);
    const rm = ha.sent.find((m) => m.service === "remove_item");
    assert.deepEqual(rm.service_data, { item: ["c", "a", "e"] });
    const forget = ha.sent.find((m) => m.type === "fire_event");
    assert.equal(forget.event_type, "resolvia_esquecer");
    assert.deepEqual(forget.event_data.uids, ["c", "a", "e"]);
    assert.equal(todos.refreshed, true);
  });
  it("bring refuses a calendar that can't create, or no task chosen", async () => {
    const todos = makeTodos(items, app);
    const { home } = setup({ app: { resolvia_on: true }, todos, events: { "calendar.ro": [] }, features: { [CAL]: 7, "calendar.ro": 0 } });
    await assert.rejects(home.bring({ entity_id: "todo.casa", calendar: "calendar.ro", uids: ["a"] }), { code: "not_supported" });
    await assert.rejects(home.bring({ entity_id: "todo.casa", calendar: CAL, uids: [] }), { code: "invalid_format" });
  });
  it("bring with remove false keeps the tasks", async () => {
    const todos = makeTodos(items, app);
    const { home, ha } = setup({ app: { resolvia_on: true }, todos });
    const out = await home.bring({ entity_id: "todo.casa", calendar: CAL, uids: ["b"], remove: false });
    assert.deepEqual(out, { created: 1, removed: 0, calendar: CAL });
    assert.equal(ha.sent.some((m) => m.service === "remove_item"), false);
  });
  it("bringPreview: a list without name nor features, no items; a list without deadlines; a due that is no date", () => {
    const todos = makeTodos(items, { repete: { "todo.casa": { a: "x" } }, sem_prazo: ["todo.casa"] });
    todos.states.set("todo.cru", {});
    const { home } = setup({ app: { resolvia_on: true }, todos });
    assert.deepEqual(home.bringPreview("todo.cru"), { entity_id: "todo.cru", name: "todo.cru", canDelete: false, items: [] });
    const p = home.bringPreview("todo.casa");
    const e = p.items.find((i) => i.uid === "e");
    assert.deepEqual([e.date, e.time], ["2026-11-02", null], "Sem prazo: the date is no deadline, it starts today");
    assert.equal(p.items.find((i) => i.uid === "a").every, null, "a repetition that is no number: none");
    const q = setup({ app: { resolvia_on: true }, todos: makeTodos([{ uid: "z", summary: "Feira", status: "needs_action", due: "2026-11-09Tnada" }], {}) }).home.bringPreview("todo.casa");
    assert.deepEqual([q.items[0].date, q.items[0].time], ["2026-11-09", null]);
  });
  it("1.232.4: a list that takes no date brings the deadline the ResolvIA keeps for each task", () => {
    const guardados = { "todo.alexa": { "comprar tinta": "2026-11-10", "ligar para a carla": "2026-11-05T09:30:00", "lavar o tapete": "2026-10-30", "pagar o jardineiro": "2026-10-30" } };
    const alexa = (mais = {}) => {
      const todos = makeTodos([], { prazos_app: guardados, sem_prazo: ["todo.alexa"], repete: { "todo.alexa": { l: 7 } }, ...mais });
      todos.states.set("todo.alexa", { attributes: { friendly_name: "Compras", supported_features: 7 } });
      todos.items.set("todo.alexa", [
        { uid: "t", summary: "Comprar  tinta", status: "needs_action" },
        { uid: "c", summary: "Ligar para a Carla", status: "needs_action" },
        { uid: "l", summary: "Lavar o tapete", status: "needs_action" },
        { uid: "j", summary: "Pagar o jardineiro", status: "needs_action" },
        { uid: "s", summary: "Sem prazo", status: "needs_action" },
      ]);
      const { home } = setup({ app: { resolvia_on: true }, todos });
      return Object.fromEntries(home.bringPreview("todo.alexa").items.map((i) => [i.uid, [i.date, i.time]]));
    };
    assert.deepEqual(alexa(), {
      l: ["2026-10-30", null], // it repeats: late, it stays late
      t: ["2026-11-10", null],
      c: ["2026-11-05", "09:30"],
      j: ["2026-11-02", null], // only once and late: from today
      s: ["2026-11-02", null],
    });
    assert.deepEqual(alexa({ prazos: false }).t, ["2026-11-02", null], "Controlar prazos off in the ResolvIA: no deadline");
  });
  it("1.232.4: a finished task starts on the day the ResolvIA brings it back; one of before says no day: today and the days of the repetition", () => {
    const feitas = [
      { uid: "v", summary: "Varrer a varanda", status: "completed" },
      { uid: "g", summary: "Conferir o gás", status: "completed" },
      { uid: "Qk", summary: "Trocar a água do aquário", status: "completed" }, // o uid do Google tem maiúsculas
    ];
    const repete = { "todo.casa": { v: 7, g: 30, Qk: 5 } };
    const datas = (mais) => {
      const { home } = setup({ app: { resolvia_on: true }, todos: makeTodos(feitas, { repete, ...mais }) });
      return Object.fromEntries(home.bringPreview("todo.casa").items.map((i) => [i.uid, i.date]));
    };
    assert.deepEqual(datas({ volta: { "todo.casa": { v: "2026-11-09", g: "2026-12-05", Qk: "2026-11-04" } } }), { v: "2026-11-09", g: "2026-12-05", Qk: "2026-11-04" });
    assert.deepEqual(datas({}), { v: "2026-11-09", g: "2026-12-02", Qk: "2026-11-07" }, "a ResolvIA of before 2.185.5");
    assert.deepEqual(datas({ volta: { "todo.casa": { v: "2026-10-30", g: "amanhã" }, "todo.outra": { Qk: "2026-11-04" } } }), { v: "2026-11-02", g: "2026-12-02", Qk: "2026-11-07" }, "a day gone by starts today; what is no day is left out");
  });
  it("1.232.4: the preview reads the ResolvIA again, not the copy of the last minute", () => {
    const j = { app: "ResolvIA", gravado_em: new Date(NOW).toISOString(), repete: { "todo.casa": { a: 7 } } };
    const todos = makeTodos([{ uid: "a", summary: "Regar", status: "completed" }]);
    todos.readApp = () => j;
    const { home } = setup({ app: { resolvia_on: true }, todos });
    assert.equal(home.bringPreview("todo.casa").items[0].date, "2026-11-09");
    j.volta = { "todo.casa": { a: "2026-11-05" } };
    assert.equal(home.bringPreview("todo.casa").items[0].date, "2026-11-05");
  });
  it("bring: no calendar, or the chosen ones not a list", async () => {
    const { home } = setup({ app: { resolvia_on: true }, todos: makeTodos(items, app) });
    await assert.rejects(home.bring({ entity_id: "todo.casa", calendar: "", uids: ["a"] }), { code: "not_supported" });
    await assert.rejects(home.bring({ entity_id: "todo.casa", calendar: CAL, uids: "a" }), { code: "invalid_format" });
  });
});

describe("Home: sensors and finding calendars with models (fetch stubbed)", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  it("a sensor Home Assistant refuses: warned, and sent again next time", async () => {
    const { home, log } = setup({ events: { [CAL]: [dose(15, 0)] }, app: { sensors_on: true } });
    home.token = "t";
    const posts = [];
    globalThis.fetch = async (url, opts) => (posts.push([url, opts.method]), { ok: false, status: 500 });
    home.rebuild();
    await flushPromises(10);
    assert.deepEqual(posts[0], ["http://ha/api/states/sensor.cronologia_remedios_hoje", "POST"]);
    assert.equal(posts.length, 1, "stops at the first failure");
    assert.match(log.lines.find(([lv]) => lv === "warn")[1], /Sensor sensor\.cronologia_remedios_hoje: HTTP 500/);
    assert.equal(home.sensorsJson, "");
    globalThis.fetch = async (url, opts) => (posts.push([url, opts.method]), { ok: true });
    await home.publishSensors();
    assert.equal(posts.length, 1 + 8 + 1, "all eight sent the next time (no placar without Recompensas)");
    assert.deepEqual(posts.at(-1), ["http://ha/api/states/sensor.cronologia_placar", "DELETE"], "1.192.0: and the placar of before goes away");
  });
  // 1.78.0: Férias and Rotinas pendentes
  it("férias: on while away, with the dates; rotinas pendentes: the ones still to do today, by period", async () => {
    const manha = { uid: "cafe", summary: "Lavar a louça", start: "2026-11-02", end: "2026-11-03", description: buildDescription({ kind: "rotina", who: "Davi", period: "manha" }) };
    const { home, store } = setup({ events: { [CAL]: [lixo(), manha, dose(20, 0)] }, app: { sensors_on: true } });
    home.token = "t";
    const bodies = {};
    globalThis.fetch = async (url, opts) => ((bodies[url.split("/").pop()] = JSON.parse(opts.body)), { ok: true });
    home.rebuild();
    await flushPromises(10);
    const r = bodies["sensor.cronologia_rotinas_pendentes"];
    assert.equal(r.state, 2);
    assert.deepEqual([r.attributes.total, r.attributes.feitas, r.attributes.manha, r.attributes.tarde], [2, 0, 1, 0]);
    assert.deepEqual(r.attributes.pendentes.sort(), ["Lavar a louça (Davi)", "Tirar o lixo (Aurora)"]);
    assert.deepEqual([bodies["binary_sensor.cronologia_ferias"].state, bodies["binary_sensor.cronologia_ferias"].attributes.de], ["off", null]);
    store.setApp({ away: { from: "2026-11-01", to: "2026-11-05" } });
    home.rebuild();
    await flushPromises(10);
    const f = bodies["binary_sensor.cronologia_ferias"];
    assert.deepEqual([f.state, f.attributes.de, f.attributes.ate, f.attributes.icon], ["on", "2026-11-01", "2026-11-05", "mdi:beach"]);
    store.setApp({ away: { from: "2026-12-20", to: "2027-01-05" } });
    home.rebuild();
    await flushPromises(10);
    assert.deepEqual([bodies["binary_sensor.cronologia_ferias"].state, bodies["binary_sensor.cronologia_ferias"].attributes.de], ["off", "2026-12-20"], "the next ones, before they start");
  });
  it("removing the sensors with Home Assistant offline does not fail", async () => {
    const { home } = setup();
    home.token = "t";
    home.sensorsJson = "{}";
    const deletes = [];
    globalThis.fetch = async (url, opts) => {
      deletes.push([url.split("/").pop(), opts.method]);
      throw new Error("ECONNREFUSED");
    };
    await home.removeSensors();
    assert.deepEqual(
      deletes.map((d) => d[0]),
      ["sensor.cronologia_remedios_hoje", "binary_sensor.cronologia_remedio_atrasado", "sensor.cronologia_manutencoes_vencidas", "sensor.cronologia_placar", "binary_sensor.cronologia_ferias", "sensor.cronologia_rotinas_pendentes", "sensor.cronologia_proximo_remedio", "sensor.cronologia_rotinas_atrasadas", "sensor.cronologia_proxima_manutencao"],
    );
    assert.ok(deletes.every((d) => d[1] === "DELETE"));
    assert.equal(home.sensorsJson, "");
  });
  it("discover: a calendar offline or refusing is skipped; one with a model starts being followed", async () => {
    const { home, store } = setup({ events: { "calendar.offline": [], "calendar.erro": [], "calendar.modelos": [], "calendar.vazio": [] } });
    for (const id of ["calendar.offline", "calendar.erro", "calendar.modelos", "calendar.vazio"]) home.tracked.delete(id);
    globalThis.fetch = async (url) => {
      if (url.includes("calendar.offline")) throw new Error("timeout");
      if (url.includes("calendar.erro")) return { ok: false, status: 500 };
      const list = url.includes("calendar.modelos") ? [{ summary: "Regar", description: "#rotina\nPontos: 5" }] : [{ summary: "Festa" }];
      return { ok: true, json: async () => list };
    };
    await home.discover();
    assert.deepEqual(store.data.kind_cals, ["calendar.modelos"]);
    assert.ok(home.tracked.has("calendar.modelos"));
    assert.equal(home.tracked.has("calendar.offline") || home.tracked.has("calendar.erro") || home.tracked.has("calendar.vazio"), false);
  });
});

describe("Home: occurrences and lookups", () => {
  it("occurrences yields only model events, with key, start and allDay", () => {
    const { home } = setup({ events: { [CAL]: [cama(), { uid: "p", summary: "Plain", start: "2026-11-02", end: "2026-11-03" }, dose(9, 0)] } });
    const occs = [...home.occurrences()];
    assert.deepEqual(
      occs.map((o) => [o.raw.uid, o.allDay, o.k.kind]),
      [
        ["cama", true, "rotina"],
        ["dose-90", false, "remedio"],
      ],
    );
    assert.equal(occs[0].key, `${CAL}|cama|2026-11-02`);
    assert.equal(occs[0].start, at(2026, 11, 2).getTime());
    assert.equal(occs[1].start, at(2026, 11, 2, 9).getTime());
    assert.equal(home.findOccurrence(occs[1].key).raw.uid, "dose-90");
    assert.equal(home.findOccurrence("nada"), null);
  });
  it("noteCalendar follows a calendar with models once and remembers it", () => {
    const { home, store, ha } = setup();
    let subs = 0;
    ha.subscribe = () => (subs++, { unsubscribe() {} });
    home.noteCalendar("calendar.novo");
    home.noteCalendar("calendar.novo");
    assert.equal(subs, 1);
    assert.deepEqual(store.data.kind_cals, ["calendar.novo"]);
    assert.ok(home.tracked.has("calendar.novo"));
  });
  it("lateMaintPoints: points of a maintenance done from the ResolvIA when the name came late", () => {
    const { home, store } = setup({ events: { [CAL]: [filtro()] } });
    home.lateMaintPoints("maint|k", CAL, "filtro", "", "Davi");
    assert.equal(store.pointsByKey("maint|k").points, 30);
    assert.equal(store.pointsByKey("maint|k").title, "Trocar o filtro");
    home.lateMaintPoints("maint|k", CAL, "filtro", "", "Aurora");
    assert.equal(store.pointsByKey("maint|k").who, "Davi", "only once");
    home.lateMaintPoints("maint|z", CAL, "filtro", "", "Visita");
    assert.equal(store.pointsByKey("maint|z"), null);
  });
  it("buildDescription is what Trazer writes (sanity of the shared model)", () => {
    assert.equal(buildDescription({ kind: "rotina", who: "", points: 15, notes: "x", after: { n: 7, unit: "dias" }, history: [] }), "#rotina\nPontos: 15\nVolta: 7 dias depois de feita\nx");
  });
});

// ------------------------------------------------------------------ Lembrete do placar (1.48)

describe("Home: the daily reminder of the placar", () => {
  const app = (extra = {}) => ({ score: { ...SCORE, remind: "20:00", ...extra } });
  const put = (store, who, points, when = at(2026, 11, 2, 9)) => store.addPoints({ key: `k${Math.random()}`, who, points, title: "t", kind: "extra", at: when.toISOString() });

  it("once a day at the time, to everyone who plays; tapping it opens Recompensas (same tag/group/channel)", async () => {
    const { home, store, ha } = setup({ app: app(), ...PLAYERS });
    put(store, "Davi", 135);
    put(store, "Aurora", 125);
    await home.scoreReminder(at(2026, 11, 2, 19, 59));
    assert.equal(notifications(ha).length, 0, "not before the time");
    await home.scoreReminder(at(2026, 11, 2, 20, 0));
    const n = notifications(ha);
    assert.deepEqual(n.map((x) => x.service), ["mobile_app_pixel_8", "mobile_app_galaxy_s23"]);
    assert.equal(n[0].service_data.title, "CronologIA · 🏆 Placar");
    assert.equal(n[0].service_data.message, "Davi na frente por 10 pontos: Davi 135 × Aurora 125. Fecha em 7 dias.");
    assert.deepEqual([n[0].service_data.data.tag, n[0].service_data.data.group, n[0].service_data.data.channel], ["cronologia-placar-lembrete", "cronologia-placar", "Placar"]);
    await home.scoreReminder(at(2026, 11, 2, 20, 30));
    assert.equal(notifications(ha).length, 2, "once a day");
    await home.scoreReminder(at(2026, 11, 3, 20, 1));
    assert.equal(notifications(ha).length, 4, "and again the next day");
  });
  it("up to 2 h late (a restart), not later; off, no placar or on vacation: nothing", async () => {
    const a = setup({ app: app(), ...PLAYERS });
    await a.home.scoreReminder(at(2026, 11, 2, 22, 30));
    assert.equal(notifications(a.ha).length, 0, "too late today");
    await a.home.scoreReminder(at(2026, 11, 2, 21, 50));
    assert.equal(notifications(a.ha).length, 2, "late, but within 2 h");
    for (const extra of [{ remind: null }, { enabled: false }]) {
      const b = setup({ app: app(extra), ...PLAYERS });
      await b.home.scoreReminder(at(2026, 11, 2, 20, 5));
      assert.equal(notifications(b.ha).length, 0);
    }
    const c = setup({ app: { ...app(), away: { from: "2026-11-01", to: "2026-11-05" } }, ...PLAYERS });
    await c.home.scoreReminder(at(2026, 11, 2, 20, 5));
    assert.equal(notifications(c.ha).length, 0, "the points rest on vacation");
  });
  it("Quem recebe (1.65.0): only the players chosen; nobody chosen, nobody; a name that left the placar is dropped", async () => {
    const a = setup({ app: app({ remind_to: ["Aurora"] }), ...PLAYERS });
    await a.home.scoreReminder(at(2026, 11, 2, 20, 0));
    assert.deepEqual(notifications(a.ha).map((x) => x.service), ["mobile_app_galaxy_s23"]);
    assert.deepEqual(a.home.scoreIndex(at(2026, 11, 2, 20).getTime()).remind_to, ["Aurora"], "the screen gets it by the same name");
    const b = setup({ app: app({ remind_to: [] }), ...PLAYERS });
    await b.home.scoreReminder(at(2026, 11, 2, 20, 0));
    assert.equal(notifications(b.ha).length, 0);
    const c = setup({ app: app(), ...PLAYERS });
    c.store.setApp({ score: { ...SCORE, remind: "20:00", remind_to: ["Davi", "Zeca", "Davi"] } });
    assert.deepEqual(c.store.data.app.score.remind_to, ["Davi"], "only players, once each");
    c.store.setApp({ score: { ...SCORE, remind: "20:00", remind_to: "todos" } });
    assert.equal(c.store.data.app.score.remind_to, null, "not a list: everyone");
  });
  it("the words: a tie, nobody yet, one player, closing today", () => {
    const a = setup({ app: app(), ...PLAYERS });
    assert.equal(a.home.scoreReminderText(at(2026, 11, 2, 20)).message, "Ninguém pontuou. Fecha em 7 dias.");
    put(a.store, "Davi", 10);
    put(a.store, "Aurora", 10);
    assert.equal(a.home.scoreReminderText(at(2026, 11, 2, 20)).message, "Empate: Davi 10 × Aurora 10. Fecha em 7 dias.");
    put(a.store, "Aurora", 1);
    assert.equal(a.home.scoreReminderText(at(2026, 11, 8, 20)).message, "Aurora na frente por 1 ponto: Aurora 11 × Davi 10. Fecha hoje à meia-noite.");
    const b = setup({ app: app({ participants: ["Davi"] }), ...PLAYERS });
    put(b.store, "Davi", 5);
    assert.equal(b.home.scoreReminderText(at(2026, 11, 2, 20)).message, "Davi: 5 pontos. Fecha em 7 dias.");
  });
  it("Testar: now, on the phones of the one using the app; a person without a phone: why", async () => {
    const { home, ha } = setup({ app: app(), ...PLAYERS });
    await home.testScoreReminder("Davi");
    const n = notifications(ha);
    assert.deepEqual([n.length, n[0].service, n[0].service_data.data.tag], [1, "mobile_app_pixel_8", "cronologia-placar-teste"]);
    await assert.rejects(home.testScoreReminder("Zeca"), { code: "no_phone" });
    await assert.rejects(home.testScoreReminder("mobile_app_pixel_8"), { code: "no_phone" }, "a device is not a person");
  });
  it("the placar keeps the time (HH:MM), anything else turns it off", () => {
    const { store } = setup({ app: app(), ...PLAYERS });
    assert.equal(store.data.app.score.remind, "20:00");
    store.setApp({ score: { ...SCORE, remind: "25:00" } });
    assert.equal(store.data.app.score.remind, null);
    store.setApp({ score: { ...SCORE, remind: "07:30" } });
    assert.equal(store.data.app.score.remind, "07:30");
  });
});

describe("1.144.0: Todos (o dono: \"teria que ter um TODOS, pois os dois pontuaram\")", () => {
  const dela = (store, key) => store.data.score.entries.filter((e) => e.key === key || e.key.startsWith(`${key}|+`)).map((e) => [e.who, e.points]).sort();
  it("a routine done by Todos: each one of the placar gets the whole points; Desfazer takes them all", () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    home.check(key, true, "Davi (app)", "rotina", TODOS);
    assert.equal(store.data.checks[key].by, "Todos");
    assert.deepEqual(dela(store, key), [["Aurora", 5], ["Davi", 5]]);
    home.check(key, false, "x", "rotina");
    assert.deepEqual(dela(store, key), [], "Desfazer: the points of both go");
    assert.equal(store.data.score.log.filter((l) => l.type === "desmarcou").length, 2);
  });
  it("todos by the name (the AI), and one person afterwards takes the points of the others", () => {
    const raw = lixo();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    home.check(key, true, "x", "rotina", "Todos");
    assert.deepEqual(dela(store, key), [["Aurora", 5], ["Davi", 5]]);
    home.check(key, true, "x", "rotina", "Davi");
    assert.deepEqual(dela(store, key), [["Davi", 5]]);
  });
  it("a routine that comes back N days after done, by Todos: each one with its points", async () => {
    const raw = cama();
    const { home, store } = setup({ events: { [CAL]: [raw] } });
    const key = keyOf(raw);
    await home.check(key, true, "x", "rotina", TODOS);
    assert.equal(store.data.checks[key].by, "Todos");
    assert.deepEqual(dela(store, key), [["Aurora", 10], ["Davi", 10]]);
  });
  it("quemGanha and quemFez: everyone of the placar; nobody with the placar off", () => {
    const { home, store } = setup();
    assert.deepEqual(home.quemGanha(TODOS).sort(), ["Aurora", "Davi"]);
    assert.deepEqual(home.quemGanha("davi"), ["Davi"]);
    assert.deepEqual(home.quemGanha("Zeca"), []);
    assert.equal(home.quemFez("todos"), "Todos");
    store.setApp({ score: { enabled: false, participants: ["Davi"] } });
    assert.deepEqual(home.quemGanha(TODOS), []);
  });
});

// ------------------------------------------------------------------ start: what the server listens to and its clock

describe("Home.start: the events of the Home Assistant, the people when it is ready, and the clock", () => {
  it("each event goes to its handler, with who and where it came from (the Extrato)", async () => {
    const { actor } = await import("../cronologia/rootfs/app/lib/actor.js");
    const s = setup({ persons: PLAYERS.persons });
    const subs = {};
    const on = {};
    s.ha.subscribe = (msg, fn) => ((subs[msg.event_type] = fn), { unsubscribe() {} });
    s.ha.on = (ev, fn) => (on[ev] = fn);
    const visto = [];
    for (const m of ["onAction", "onFeito", "onPoints", "onDemerit"]) s.home[m] = (data) => visto.push([m, data, { ...actor() }]);
    s.home.start();
    assert.deepEqual(Object.keys(subs).sort(), ["cronologia_demerito", "cronologia_feito", "cronologia_pontos", "mobile_app_notification_action", "tag_scanned"]);
    subs.mobile_app_notification_action({ data: { action: "CR_TOMEI" } });
    subs.cronologia_feito({ data: { quem: "davi", chave: "k" }, context: {} });
    subs.cronologia_pontos({ data: { quem: "Aurora", acao: "somar" } });
    subs.cronologia_demerito({ data: { id: "toalha" } });
    subs.cronologia_feito(null);
    assert.deepEqual(visto.map(([m, d, a]) => [m, d, a]), [
      ["onAction", { action: "CR_TOMEI" }, {}],
      ["onFeito", { quem: "davi", chave: "k" }, { by: "Davi", via: "Automação" }],
      ["onPoints", { quem: "Aurora", acao: "somar" }, { by: "Aurora", via: "ResolvIA" }],
      ["onDemerit", { id: "toalha" }, { by: "", via: "Automação" }],
      ["onFeito", null, { by: "", via: "Automação" }],
    ]);
    assert.equal(typeof on.ready, "function");
  });

  it("ready: the people, each calendar of the models followed, the first look after 4 s; then every 20 s, the people every 10 minutes", async () => {
    const s = setup();
    const on = {};
    s.ha.on = (ev, fn) => (on[ev] = fn);
    s.store.data.kind_cals = ["calendar.casa", "calendar.remedios"];
    const feito = [];
    s.home.loadPeople = async () => feito.push("pessoas");
    s.home.track = (id) => feito.push(`seguir ${id}`);
    s.home.tick = () => feito.push("olhar");
    s.home.discover = async () => feito.push("descobrir");
    s.home.start();
    on.ready();
    assert.deepEqual(feito, ["pessoas", "seguir calendar.casa", "seguir calendar.remedios"]);
    mock.timers.tick(4000);
    assert.equal(feito.filter((x) => x === "olhar").length, 1);
    mock.timers.tick(16000);
    assert.equal(feito.filter((x) => x === "olhar").length, 2, "every 20 s");
    mock.timers.tick(10 * 60 * 1000);
    assert.ok(feito.filter((x) => x === "pessoas").length >= 2, "the people again every 10 minutes");
    mock.timers.tick(6 * 3600 * 1000);
    assert.ok(feito.includes("descobrir"), "the calendars of the models again every 6 hours");
    clearInterval(s.home.timer);
  });

  it("the people that fail to load only go to the log", async () => {
    const s = setup();
    const on = {};
    s.ha.on = (ev, fn) => (on[ev] = fn);
    s.store.data.kind_cals = [];
    s.home.loadPeople = async () => {
      throw new Error("sem resposta");
    };
    s.home.start();
    on.ready();
    await flushPromises();
    assert.match(JSON.stringify(s.log.lines), /Pessoas: sem resposta/);
  });

  it("tick: a new day moves the followed window; the placar, the alerts and the reminder that fail only go to the log", async () => {
    const s = setup();
    const seguidos = [];
    s.home.track = (id) => seguidos.push(id);
    s.home.tracked.set("calendar.ontem", { sub: null, poll: null, events: [], day: "2026-11-01" });
    s.home.rollover = async () => {
      throw new Error("placar");
    };
    s.home.sendAlerts = async () => {
      throw new Error("avisos");
    };
    s.home.scoreReminder = async () => {
      throw new Error("lembrete");
    };
    s.home.tick();
    await flushPromises();
    assert.deepEqual(seguidos, ["calendar.ontem"], "only the one of another day");
    const log = JSON.stringify(s.log.lines);
    for (const m of ["Placar: placar", "Avisos: avisos", "Lembrete do placar: lembrete"]) assert.match(log, new RegExp(m));
  });

  it("1.221.0: while the data is being replaced (home.quieto), no alert goes out and nothing is moved: the marks come after the events", async () => {
    const s = setup();
    const feito = [];
    for (const f of ["rollover", "sendAlerts", "scoreReminder"]) s.home[f] = async () => void feito.push(f);
    s.home.rebuild = () => feito.push("rebuild");
    s.home.quieto = true;
    s.home.tick();
    assert.deepEqual(feito, []);
    s.store.data.checks = { "calendar.casa|x|2026-11-02": { kind: "rotina", at: new Date(NOW - 3600000).toISOString(), moved: { cal: CAL, uid: "x", day: "2026-11-02", summary: "Pia" } } };
    const pia = { cal: CAL, raw: { uid: "y", summary: "Pia", start: "2026-11-02", end: "2026-11-03", description: AFTER }, k: parseKind(AFTER), key: "calendar.casa|y|2026-11-02" };
    await s.home.healAfter([pia]);
    assert.equal(s.ha.sent.length, 0);
    s.home.quieto = false;
    s.home.tick();
    await flushPromises();
    assert.deepEqual(feito, ["rollover", "rebuild", "sendAlerts", "scoreReminder"]);
  });

  it("1.221.0: maisLonge: the events of the app that do not repeat, out of what the backup reads (before and after)", async () => {
    const longe = filtro({ uid: "caldeira", start: "2028-06-10", end: "2028-06-11" });
    const { home } = setup({ events: { [CAL]: [filtro(), longe, lixo("2028-06-10"), { ...longe, uid: "festa", description: "Levar o bolo" }, { ...longe, uid: undefined }, filtro({ uid: "hora", start: "2028-06-10T09:00:00-03:00", end: "2028-06-10T10:00:00-03:00" }), filtro({ uid: "velha", start: "2025-10-01", end: "2025-10-02" })] } });
    const janela = [at(2025, 11, 2), at(2027, 12, 7)];
    assert.deepEqual((await home.maisLonge(CAL, ...janela)).map((e) => e.uid), ["caldeira", "hora", "velha"]);
    assert.deepEqual(await home.maisLonge("calendar.outro", ...janela), []);
    let falta = 0;
    home.longe.garante = async () => false;
    await home.maisLonge(CAL, ...janela, () => falta++);
    assert.equal(falta, 1, "1.222.0: o backup diz que elas não vieram");
  });

  it("1.221.0: a manutenção de longe: na primeira leitura, a lista espera por ela; uma vez só na lista, e o Feito a acha", async () => {
    const { home, ha, store } = setup({ events: { [CAL]: [] } });
    const telhado = filtro({ uid: "telhado", summary: "Revisar o telhado", start: "2029-11-02", end: "2029-11-03", description: "#manutenção\nA cada: 3 anos" });
    const lidas = [];
    let solta;
    home.fetchRange = (cal, de) => (lidas.push(de.slice(0, 10)), new Promise((r) => (solta = () => r([telhado]))));
    store.data.longe = { [CAL]: { dias: ["2029-11-02"], varrido: "2026-11-01" } };
    let changed = 0;
    home.changed = () => changed++;
    const t = home.tracked.get(CAL);
    const chegou = home.chegou(CAL, t, [filtro()]);
    await flushPromises();
    assert.deepEqual([lidas, t.lido, changed], [["2029-11-02"], undefined, 0], "a lista espera");
    solta();
    await chegou;
    assert.deepEqual([t.lido, home.leu(CAL), [...home.occurrences()].map((o) => o.raw.uid)], [true, true, ["filtro", "telhado"]]);
    assert.equal(home.findRaw(CAL, "telhado").start, "2029-11-02");
    const r = await home.maintDone(CAL, "telhado", "Davi", "Davi");
    assert.deepEqual([r.moved, r.next, sentOf(ha, "calendar/event/update").map((m) => m.uid)], [true, "2029-11-02", ["telhado"]]);
    // o app acabou de mudá-la de dia, e a janela ainda traz a de antes: vale a nova, e uma só
    home.longe.mandou({ type: "calendar/event/update", entity_id: CAL, uid: "filtro", event: { summary: "Trocar o filtro", dtstart: "2030-01-10", dtend: "2030-01-11", description: MAINT } });
    assert.deepEqual([...home.occurrences()].map((o) => [o.raw.uid, o.raw.start]), [["telhado", "2029-11-02"], ["filtro", "2030-01-10"]]);
    // uma leitura que não termina não segura a lista: 8 segundos; e a do dia de antes, que chega depois, não vale
    const lento = setup({ events: { [CAL]: [] } });
    lento.home.fetchRange = () => new Promise(() => {});
    lento.store.data.longe = { [CAL]: { dias: ["2029-11-02"], varrido: "2026-11-01" } };
    const tl = lento.home.tracked.get(CAL);
    const espera = lento.home.chegou(CAL, tl, [filtro()]);
    mock.timers.tick(8000);
    await espera;
    assert.equal(tl.lido, true);
    assert.equal(lento.home.chegou(CAL, { events: [], day: "2026-11-01" }, []), null);
    assert.equal(tl.events.length, 1);
  });

  it("1.221.0: leu: o calendário lido, ou o que não existe mais; sem nenhum estado, não se sabe", () => {
    const { home } = setup({ events: { [CAL]: [] } });
    assert.deepEqual([home.leu(CAL), home.leu("calendar.saiu")], [false, true]);
    home.calState = () => new Map();
    assert.equal(home.leu("calendar.saiu"), false);
  });

  it("an old Home Assistant without the live calendar: read by the REST every 2 minutes (the dates as they come)", async () => {
    const s = setup();
    let erro;
    s.ha.subscribe = (msg, fn, onErr) => ((erro = onErr), { unsubscribe() {} });
    const pedidos = [];
    const fetchAntes = globalThis.fetch;
    let falha = false;
    globalThis.fetch = async (url, op) => {
      pedidos.push([url, op.headers.authorization]);
      if (falha) return { ok: false, status: 502 };
      return { ok: true, json: async () => [{ uid: "a", summary: "Feira", start: { date: "2026-11-03" }, end: { date: "2026-11-04" } }, { uid: "b", summary: "Reunião", start: { dateTime: "2026-11-02T15:00:00-03:00" }, end: "2026-11-02T16:00:00-03:00" }] };
    };
    try {
      s.home.track("calendar.velho");
      erro({ code: "unknown_command" });
      await flushPromises();
      const t = s.home.tracked.get("calendar.velho");
      assert.ok(t.poll, "polling");
      assert.match(pedidos[0][0], /^http:\/\/ha\/api\/calendars\/calendar\.velho\?start=/);
      assert.deepEqual(t.events.map((e) => [e.summary, e.start, e.end]), [["Feira", "2026-11-03", "2026-11-04"], ["Reunião", "2026-11-02T15:00:00-03:00", "2026-11-02T16:00:00-03:00"]]);
      erro({ code: "unknown_command" });
      assert.equal(pedidos.length, 1, "one poll only");
      falha = true;
      mock.timers.tick(120000);
      await flushPromises();
      assert.equal(pedidos.length, 2);
      assert.equal(t.events.length, 2, "a failed read keeps what was there");
      await assert.rejects(s.home.fetchRange("calendar.velho", "a", "b"), /HTTP 502/);
      erro({ code: "outro" });
      clearInterval(t.poll);
    } finally {
      globalThis.fetch = fetchAntes;
    }
  });
});

describe("Home: the sensors of the maintenance and of the placar; what fails in the background goes to the log", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  it("maintenance late and near (none on vacation); the placar: the leader, a tie, nobody; the prizes of each one", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    const bodies = {};
    globalThis.fetch = async (url, opts) => ((bodies[url.split("/").pop()] = JSON.parse(opts.body)), { ok: true });
    const placar = (rows, leader, current) => ({ enabled: true, rows, leader, current: { label: "esta semana", end: "2026-11-09", reward: "", prizes: {}, ...current } });
    home.index = {
      meds: [],
      routines: [],
      maint: [{ summary: "Calhas", due: "2026-10-30", state: "vencida" }, { summary: "Filtro", due: "2026-11-07", state: "perto" }, { summary: "Caixa", due: "2027-01-01", state: "ok" }],
      score: placar([{ name: "Davi", points: 5 }, { name: "Aurora", points: 5 }], null, { prizes: { Davi: "Sorvete", Aurora: "Cinema" } }),
    };
    await home.publishSensors();
    const m = bodies["sensor.cronologia_manutencoes_vencidas"];
    assert.deepEqual([m.state, m.attributes.vencidas, m.attributes.proximas], [1, ["Calhas (2026-10-30)"], ["Filtro (2026-11-07)"]]);
    const p = bodies["sensor.cronologia_placar"];
    assert.deepEqual([p.state, p.attributes.pontos, p.attributes.premio], ["Empate", { Davi: 5, Aurora: 5 }, "Davi: Sorvete · Aurora: Cinema"]);
    home.index = { ...home.index, away: true, score: placar([{ name: "Davi", points: 0 }], null, {}) };
    home.sensorsJson = "";
    await home.publishSensors();
    assert.equal(bodies["sensor.cronologia_manutencoes_vencidas"].state, 0, "on vacation, the house rests");
    assert.deepEqual([bodies["sensor.cronologia_placar"].state, bodies["sensor.cronologia_placar"].attributes.premio], ["Ninguém", null]);
    home.index = { ...home.index, score: placar([{ name: "Davi", points: 9 }], "Davi", { reward: "Pizza" }) };
    home.sensorsJson = "";
    await home.publishSensors();
    assert.deepEqual([bodies["sensor.cronologia_placar"].state, bodies["sensor.cronologia_placar"].attributes.premio], ["Davi", "Pizza"]);
  });
  it("1.192.0 (a revisão: «Sim, todos»): Usar recompensas off removes sensor.cronologia_placar (once; again if Home Assistant was offline)", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    const calls = [];
    let offline = false;
    globalThis.fetch = async (url, opts) => {
      calls.push([opts.method, url.split("/").pop()]);
      if (offline && opts.method === "DELETE") throw new Error("ECONNREFUSED");
      return { ok: true };
    };
    const base = { meds: [], routines: [], maint: [] };
    home.index = { ...base, score: { enabled: true, rows: [{ name: "Davi", points: 3 }], leader: "Davi", current: { reward: "", prizes: {} } } };
    await home.publishSensors();
    assert.ok(calls.some(([m, e]) => m === "POST" && e === "sensor.cronologia_placar"));
    assert.ok(!calls.some(([m]) => m === "DELETE"));
    calls.length = 0;
    home.index = { ...base, score: { enabled: false } };
    await home.publishSensors();
    assert.deepEqual(calls.filter(([m]) => m === "DELETE"), [["DELETE", "sensor.cronologia_placar"]]);
    assert.ok(!calls.some(([m, e]) => m === "POST" && e === "sensor.cronologia_placar"));
    calls.length = 0;
    home.sensorsJson = "";
    await home.publishSensors();
    assert.deepEqual(calls.filter(([m]) => m === "DELETE"), [], "once");
    // on again, then off with Home Assistant offline: tried again the next time
    home.index = { ...base, score: { enabled: true, rows: [], leader: null, current: { reward: "", prizes: {} } } };
    await home.publishSensors();
    home.index = { ...base, score: { enabled: false } };
    offline = true;
    await home.publishSensors();
    offline = false;
    calls.length = 0;
    home.sensorsJson = "";
    await home.publishSensors();
    assert.deepEqual(calls.filter(([m]) => m === "DELETE"), [["DELETE", "sensor.cronologia_placar"]]);
  });

  it("the calendars and the people read again in the background: a failure waits for the next time", async () => {
    const s = setup();
    s.ha.on = () => {};
    let descobrir = 0, pessoas = 0;
    s.home.discover = async () => {
      descobrir++;
      throw new Error("sem resposta");
    };
    s.home.loadPeople = async () => {
      pessoas++;
      throw new Error("sem resposta");
    };
    s.home.start();
    mock.timers.tick(6 * 3600 * 1000);
    await flushPromises();
    assert.ok(descobrir >= 1 && pessoas >= 1);
    clearInterval(s.home.timer);
  });
});

describe("Home: what fails in the background only goes to the log", () => {
  it("the alert of a dose taken away from a phone that does not answer; a phone without alerts: nothing", async () => {
    const s = setup();
    s.store.markSent("k1", "on", ["mobile_app_pixel_8", "mobile_app_galaxy_s23"]);
    s.ha.fail = (m) => m.service === "mobile_app_pixel_8";
    await s.home.clearAlert("k1");
    const limpos = s.ha.sent.filter((m) => m.service_data && m.service_data.message === "clear_notification").map((m) => m.service);
    assert.deepEqual(limpos, ["mobile_app_pixel_8", "mobile_app_galaxy_s23"], "the second phone too, after the first failed");
    await s.home.clearAlert("sem-aviso");
  });

  it("cronologia_feito: the maintenance or the chore that fails to be marked goes to the log", async () => {
    const s = setup({ events: { [CAL]: [filtro(), cama()] }, persons: PLAYERS.persons });
    s.home.rebuild();
    s.home.maintDone = async () => {
      throw new Error("o calendário não deixa");
    };
    await s.home.onFeito({ nome: "Trocar o filtro", quem: "Davi" });
    s.home.check = async () => {
      throw new Error("sem conexão");
    };
    s.home.onFeito({ nome: "Arrumar a cama" });
    await flushPromises();
    const log = JSON.stringify(s.log.lines);
    assert.match(log, /cronologia_feito: o calendário não deixa/);
    assert.match(log, /cronologia_feito: sem conexão/);
  });

  it("the points of the ResolvIA for a task kept by the Levar para o ResolvIA: a failure goes to the log", async () => {
    const s = setup({ app: { score: SCORE, resolvia_on: true }, persons: PLAYERS.persons });
    s.home.mirror = { onPoints: async () => { throw new Error("lista sumiu"); } };
    s.home.onPoints({ chave: "espelho|todo.casa|a1b2c3d4", quem: "Davi", acao: "somar" });
    await flushPromises();
    assert.match(JSON.stringify(s.log.lines), /Levar para o ResolvIA: lista sumiu/);
  });

  it("a calendar followed live: its events come by the subscription; the sensors that fail are tried again later", async () => {
    const s = setup();
    let evento;
    s.ha.subscribe = (msg, fn) => ((evento = fn), { unsubscribe() {} });
    s.home.track("calendar.vivo");
    evento({ events: [{ uid: "x", summary: "Feira", start: "2026-11-03", end: "2026-11-04" }] });
    assert.equal(s.home.tracked.get("calendar.vivo").events.length, 1);
    evento(null);
    assert.deepEqual(s.home.tracked.get("calendar.vivo").events, [], "nothing: no events");
    s.home.publishSensors = async () => {
      throw new Error("sem token");
    };
    s.home.rebuild();
    await flushPromises();
  });
});

describe("Home: points from the ResolvIA, the other cases", () => {
  const key = "resolvia|todo.casa|t1|2026-11-02";
  it("nothing sent; espelho without Levar para o ResolvIA or failing; no one; an empty title; trocar or desfazer with nothing there", async () => {
    const { home, store, log } = setup({ app: { score: SCORE, resolvia_on: true } });
    home.onPoints();
    assert.match(log.lines.at(-1)[1], /Pontos com chave inválida: $/);
    home.mirror = null;
    home.onPoints({ chave: "espelho|todo.casa|t9", quem: "Davi" });
    home.mirror = { onPoints: async () => Promise.reject(new Error("sem a lista")) };
    home.onPoints({ chave: "espelho|todo.casa|t9", quem: "Davi" });
    await new Promise((r) => setImmediate(r));
    assert.match(log.lines.at(-1)[1], /Levar para o ResolvIA: sem a lista/);
    home.onPoints({ chave: "espelho|todo.casa|t9" });
    assert.match(log.lines.at(-1)[1], /Feito pelo ResolvIA por quem não está no placar: $/);
    home.onPoints({ chave: key, pontos: 5 });
    assert.match(log.lines.at(-1)[1], /Pontos para quem não está no placar: $/);
    home.onPoints({ acao: "trocar", chave: key, quem: "Davi" });
    home.onPoints({ acao: "desfazer", chave: key });
    assert.equal(store.data.score.entries.length, 0, "nothing to change or undo");
    home.onPoints({ chave: key, quem: "Davi", pontos: 5, titulo: "   " });
    assert.equal(store.pointsByKey(key).title, "Tarefa");
  });
});

describe("Home: demerits and removed points, the other cases", () => {
  it("cronologia_demerito with nothing, by demerito, with no list or no one; a removed demerit; an old removal forgotten", () => {
    const { home, store, log } = setup({ app: { score: SCORE } });
    home.onDemerit();
    home.onDemerit({ demerito: "Toalha" });
    assert.deepEqual(log.lines.map((l) => l[1]), ["Demérito não encontrado: ", "Demérito não encontrado: "]);
    store.setApp({ demerits: [{ id: "toalha", title: "Toalha", points: 5 }] });
    home.onDemerit({ demerito: "toalha" });
    assert.match(log.lines.at(-1)[1], /Demérito "Toalha": Escolha quem foi/);
    home.onDemerit({ demerito: "toalha", quem: "Davi" });
    const e = store.data.score.entries[0];
    assert.equal(e.points, -5);
    assert.throws(() => home.extraPoints("Davi", 5, null), { message: "Diga o que foi feito" });
    home.removePoints(e.key);
    assert.equal(log.lines.at(-1)[1], "Pontos tirados: Toalha (Davi, -5)");
    mock.timers.tick(11 * 60000);
    home.extraPoints("Davi", 3, "Ajudou");
    home.removePoints(store.data.score.entries[0].key);
    assert.equal(home.removed.size, 1, "the removal of 11 minutes ago is forgotten");
  });
});

describe("Home: Desfazer of a part without the id of its list (an old mark)", () => {
  it("the rest undone: the parts come back under the key; a part undone: only its points go", () => {
    const { home, store } = setup({ app: { score: SCORE } });
    const key = "calendar.casa|lixo|20261102";
    const parte = { frac: 0.5, entry: `${key}|p1`, by: "Davi", at: "2026-11-02T10:00:00.000Z", points: 3 };
    home.partUndo(key, { parts: { list: [parte] } });
    assert.deepEqual(store.data.parts[key].list, [parte]);
    assert.deepEqual(store.data.checks[key].part, { frac: 0.5, entry: `${key}|p1`, id: key });
    store.addPoints({ key: `${key}|p2`, who: "Davi", points: 2, title: "Lixo · 25%", kind: "rotina" });
    home.partUndo(key, { part: { entry: `${key}|p2` } });
    assert.equal(store.pointsByKey(`${key}|p2`), null);
    assert.equal(store.data.checks[key], undefined, "nothing before it without its list");
    assert.deepEqual(store.data.parts[key].list, [parte], "the list of the key stays as it was");
  });
});

describe("Home: the sensors with each kind of day", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  const publica = async (home, ix) => {
    const corpos = {};
    globalThis.fetch = async (url, o) => ((corpos[url.split("/states/")[1]] = o.body && JSON.parse(o.body)), { ok: true });
    home.index = { meds: [], maint: [], routines: [], away: null, score: null, ...ix };
    home.sensorsJson = "";
    await home.publishSensors();
    return corpos;
  };
  it("doses without time or person; on vacation no maintenance is due; the placar: leader, tie, nobody, the prize per person", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    let c = await publica(home, {
      meds: [{ summary: "Vitamina", state: "depois" }, { summary: "Losartana", time: "08:00", who: "Ana", state: "atrasado" }, { summary: "Ômega", state: "pulado", taken: {} }],
      maint: [{ summary: "Filtro", state: "vencida", due: "2026-11-01" }],
      away: { from: "2026-11-01", to: "2026-11-05" },
      score: { enabled: true, leader: null, rows: [{ name: "Ana", points: 3 }, { name: "Beto", points: 3 }], current: { prizes: { Ana: "Sorvete" }, label: "esta semana", end: "2026-11-09" } },
    });
    const r = c["sensor.cronologia_remedios_hoje"];
    assert.deepEqual([r.state, r.attributes.proximo, r.attributes.atrasados, r.attributes.pulados], [2, "Vitamina", ["08:00 Losartana (Ana)"], 1]);
    assert.equal(c["sensor.cronologia_manutencoes_vencidas"].state, 0, "on vacation: none due");
    assert.equal(c["binary_sensor.cronologia_ferias"].state, "on");
    assert.deepEqual([c["sensor.cronologia_placar"].state, c["sensor.cronologia_placar"].attributes.premio], ["Empate", "Ana: Sorvete"]);
    c = await publica(home, { score: { enabled: true, leader: null, rows: [{ name: "Ana", points: 0 }], current: { prizes: {}, label: "" } } });
    assert.deepEqual([c["sensor.cronologia_placar"].state, c["sensor.cronologia_placar"].attributes.premio, c["sensor.cronologia_remedios_hoje"].attributes.proximo], ["Ninguém", null, null]);
    c = await publica(home, { score: { enabled: false } });
    assert.equal(c["sensor.cronologia_placar"], undefined);
    home.token = "";
    assert.deepEqual(await publica(home, {}), {}, "no token: nothing sent");
  });
  // 1.198.0 (_revisao/sensores.md; o dono: «pode seguir em todas sim»)
  it("1.198.0: o próximo remédio (a hora da dose, com o remédio, a dose, quem e os minutos), sem nenhum: desconhecido", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    const em = (min) => isoWithOffset(new Date(Date.now() + min * 60000));
    let c = await publica(home, {
      meds: [
        { summary: "Losartana", time: "08:00", start: em(-30), who: "Beto", state: "atrasado" },
        { summary: "Ômega", time: "22:00", start: em(240), state: "depois" },
        { summary: "Vitamina D", time: "12:00", start: em(90), dose: "1 cápsula", who: "Ana", state: "depois" },
        { summary: "Sem hora", start: "2026-11-02", state: "depois" },
        { summary: "Tomado", time: "11:00", start: em(30), state: "tomado", taken: {} },
      ],
    });
    const p = c["sensor.cronologia_proximo_remedio"];
    assert.equal(Date.parse(p.state), Date.parse(em(90)) - (Date.parse(em(90)) % 1000));
    assert.deepEqual([p.attributes.friendly_name, p.attributes.device_class, p.attributes.remedio, p.attributes.dose, p.attributes.quem], ["CronologIA: próximo remédio", "timestamp", "Vitamina D", "1 cápsula", "Ana"]);
    assert.ok(Math.abs(p.attributes.minutos - 90) <= 1, `minutos ${p.attributes.minutos}`);
    c = await publica(home, { meds: [{ summary: "Ômega", time: "22:00", start: em(240), state: "depois" }] });
    assert.deepEqual([c["sensor.cronologia_proximo_remedio"].attributes.dose, c["sensor.cronologia_proximo_remedio"].attributes.quem], [null, null]);
    c = await publica(home, { meds: [{ summary: "Losartana", time: "08:00", start: em(-30), state: "atrasado" }] });
    assert.deepEqual([c["sensor.cronologia_proximo_remedio"].state, c["sensor.cronologia_proximo_remedio"].attributes.remedio, c["sensor.cronologia_proximo_remedio"].attributes.minutos], ["unknown", null, null]);
  });
  it("1.198.0: os minutos do próximo remédio sozinhos não mandam tudo de novo antes de 10 minutos", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    const start = isoWithOffset(new Date(Date.now() + 90 * 60000));
    home.index = { meds: [{ summary: "Vitamina D", time: "12:00", start, state: "depois" }], maint: [], routines: [], away: null, score: null };
    let vezes = 0;
    globalThis.fetch = async () => (vezes++, { ok: true });
    home.sensorsJson = "";
    await home.publishSensors();
    const antes = vezes;
    home.index = { ...home.index };
    const realNow = Date.now;
    Date.now = () => realNow() + 2 * 60000;
    try {
      await home.publishSensors();
    } finally {
      Date.now = realNow;
    }
    assert.equal(vezes, antes, "só os minutos mudaram");
  });
  it("1.198.0: as rotinas atrasadas (as do número dos Gráficos, com a rotina, quem e o período) e a próxima manutenção (a data, sem as vencidas)", async () => {
    const { home } = setup({ app: { sensors_on: true } });
    home.token = "t";
    const c = await publica(home, {
      routines: [
        { kind: "rotina", summary: "Regar as plantas", who: "Ana", period: "manha", late: 2, done: null },
        { kind: "rotina", summary: "Trocar a roupa de cama", who: "", period: "", late: 1, done: null },
        { kind: "rotina", summary: "Tirar o lixo", who: "Beto", period: "noite", late: 0, done: null },
        { kind: "rotina", summary: "Varrer", who: "Beto", period: "tarde", late: 3, done: { by: "Beto" } },
      ],
      maint: [
        { summary: "Limpar a calha", state: "vencida", due: "2026-10-01", days: -30 },
        { summary: "Trocar o filtro do ar", state: "perto", due: "2026-11-07", days: 5 },
        { summary: "Revisar o extintor", state: "ok", due: "2027-03-01", days: 120 },
      ],
    });
    const r = c["sensor.cronologia_rotinas_atrasadas"];
    assert.equal(r.state, 2);
    assert.deepEqual(r.attributes.itens, [{ rotina: "Regar as plantas", quem: "Ana", periodo: "Manhã" }, { rotina: "Trocar a roupa de cama", quem: null, periodo: null }]);
    assert.deepEqual([r.attributes.friendly_name, r.attributes.unit_of_measurement, r.attributes.state_class], ["CronologIA: rotinas atrasadas", "rotinas", "measurement"]);
    const m = c["sensor.cronologia_proxima_manutencao"];
    assert.deepEqual([m.state, m.attributes.titulo, m.attributes.dias, m.attributes.device_class, m.attributes.friendly_name], ["2026-11-07", "Trocar o filtro do ar", 5, "date", "CronologIA: próxima manutenção"]);
    const vazio = await publica(home, { maint: [{ summary: "Limpar a calha", state: "vencida", due: "2026-10-01", days: -30 }] });
    assert.deepEqual([vazio["sensor.cronologia_proxima_manutencao"].state, vazio["sensor.cronologia_proxima_manutencao"].attributes.titulo, vazio["sensor.cronologia_rotinas_atrasadas"].state], ["unknown", null, 0]);
    // SE-VA1 e SE-VA3: o histórico longo nos que contam; o nome «CronologIA: …» em todos
    for (const id of ["sensor.cronologia_remedios_hoje", "sensor.cronologia_manutencoes_vencidas", "sensor.cronologia_rotinas_pendentes"]) assert.equal(c[id].attributes.state_class, "measurement", id);
    const nomes = Object.values(c).filter(Boolean).map((b) => b.attributes.friendly_name);
    assert.ok(nomes.length === 8 && nomes.every((n) => /^CronologIA: [a-zçãéáíóú]/.test(n)), nomes.join(", "));
  });
  it("1.198.0 (SE-VA2): o Home Assistant reiniciou (o de remédios sumiu): todos de novo; lá, fora do ar, nada mandado ou desligado: nada", async () => {
    const { home, store } = setup({ app: { sensors_on: true } });
    home.token = "t";
    home.index = { meds: [], maint: [], routines: [], away: null, score: null };
    let pedidos = [];
    globalThis.fetch = async (url, o) => (pedidos.push([url.split("/states/")[1], (o && o.method) || "GET"]), { ok: true, status: 200 });
    assert.equal(await home.checkSensors(), false, "nada mandado ainda");
    assert.equal(pedidos.length, 0);
    await home.publishSensors();
    pedidos = [];
    assert.equal(await home.checkSensors(), false);
    assert.deepEqual(pedidos, [["sensor.cronologia_remedios_hoje", "GET"]]);
    globalThis.fetch = async () => Promise.reject(new Error("offline"));
    assert.equal(await home.checkSensors(), false, "fora do ar: a volta seguinte vê");
    pedidos = [];
    globalThis.fetch = async (url, o) => (pedidos.push([url.split("/states/")[1], (o && o.method) || "GET"]), pedidos.length === 1 ? { ok: false, status: 404 } : { ok: true, status: 200 });
    assert.equal(await home.checkSensors(), true);
    assert.equal(pedidos.filter(([, m]) => m === "POST").length, 8, "todos de novo");
    assert.ok(pedidos.some(([id, m]) => id === "sensor.cronologia_placar" && m === "DELETE"), "e o placar desligado sai de novo");
    store.setApp({ sensors_on: false });
    assert.equal(await home.checkSensors(), false);
  });
  it("turned off: each sensor is deleted; offline, it goes with the next restart; no token: nothing", async () => {
    const { home } = setup();
    const apagados = [];
    globalThis.fetch = async (url, o) => (apagados.push(o.method), { ok: true });
    await home.removeSensors();
    assert.equal(apagados.length, 0);
    home.token = "t";
    await home.removeSensors();
    assert.ok(apagados.length >= 5 && apagados.every((m) => m === "DELETE"));
    globalThis.fetch = async () => Promise.reject(new Error("offline"));
    await home.removeSensors();
    assert.equal(home.sensorsJson, "");
  });
});

describe("Home: the text of a dose warning", () => {
  it("late without a person nor a dose; on time with the dose and without a person; no phone: only marked as sent", async () => {
    const { home, ha, store } = setup();
    const m = { key: "calendar.casa|vit|1", summary: "Vitamina", time: "08:00", start: "2026-11-02T13:30:00-03:00" };
    await home.notify(m, ["mobile_app_a"], "late");
    await home.notify({ ...m, dose: "1 gota" }, ["mobile_app_a"], "due");
    await home.notify(m, [], "due");
    const msgs = ha.sent.filter((x) => x.domain === "notify").map((x) => [x.service_data.title, x.service_data.message]);
    assert.equal(msgs.length, 2);
    assert.match(msgs[0][0], /Vitamina atrasado/);
    assert.equal(msgs[0][1], "Alguém ainda não tomou o das 08:00 (30 min).");
    assert.equal(msgs[1][1], "1 gota · 08:00");
    assert.ok(store.data.sent[m.key], "marked as sent");
  });
});

describe("Home: people, the other answers", () => {
  it("nothing back from Home Assistant: no people, no phones; a person without attributes", async () => {
    const { home, ha } = setup();
    ha.reply = () => null;
    await home.loadPeople();
    assert.equal(home.persons.size, 0);
    assert.equal(home.targets.size, 0);
    ha.reply = (m) => (m.type === "get_states" ? [{ entity_id: "person.zeca" }] : {});
    await home.loadPeople();
    assert.deepEqual(home.persons.get("person.zeca"), { ...home.persons.get("person.zeca"), name: "zeca", user_id: null, trackers: [] });
  });
  it("an alert keeps the app's own data; clearing one has no title", () => {
    assert.deepEqual(ofApp({ message: "clear_notification", data: { tag: "x" } }), { message: "clear_notification", data: { tag: "x" } });
    const o = ofApp({ title: "Oi", message: "m" });
    assert.match(o.title, /^CronologIA/);
    assert.equal(o.data.notification_icon, "mdi:calendar-clock");
  });
});

describe("Home: a routine that moved, the other cases", () => {
  it("found again by its name when recreated; Desfazer with the event gone only clears; a skipped one keeps its text; Quem fez without the check or the person", async () => {
    const { home, store, ha } = setup({ app: { score: SCORE } });
    const cama = { uid: "novo", summary: "Cama", start: "2026-11-04", end: "2026-11-05", description: "#rotina\nPontos: 5\nVolta: 2 dias depois de feita" };
    home.tracked.set(CAL, { events: [{ uid: "x", summary: "Cama", rrule: "FREQ=DAILY" }, cama] });
    assert.equal(home.movedRaw({ cal: CAL, uid: "velho", summary: "Cama", recreated: true }), cama);
    assert.ok(!home.movedRaw({ cal: "calendar.nada", uid: "velho", summary: "Cama", recreated: true }));
    assert.ok(!home.movedRaw({ cal: CAL, uid: "velho", summary: "Cama" }), "not recreated: only by its uid");
    store.setCheck("k1", { by: "Davi", kind: "rotina", moved: { cal: "calendar.nada", uid: "u", day: "2026-11-02" } });
    assert.deepEqual(await home.afterUndo("k1", store.data.checks.k1), { moved: false });
    assert.equal(store.data.checks.k1, undefined);
    const antes = ha.sent.length;
    await home.afterUndo("k2", { skipped: true, moved: { cal: CAL, uid: "novo", day: "2026-11-02", start: "2026-11-02", end: "2026-11-03" } });
    const upd = ha.sent.slice(antes).find((m) => m.type === "calendar/event/update");
    assert.equal(upd.event.description, cama.description, "skipped: its history was not touched");
    assert.equal(home.afterWho("nada", "Davi"), null);
    store.setCheck("k3", { by: "Davi", kind: "rotina", moved: { cal: CAL, uid: "novo" } });
    assert.equal(home.afterWho("k3", "Visita"), null);
    assert.equal(store.data.checks.k3.by, "Davi");
    home.afterWho("k3", "Aurora");
    assert.equal(store.pointsByKey("k3").who, "Aurora", "no points yet: the routine's points go to who did it");
  });
});
