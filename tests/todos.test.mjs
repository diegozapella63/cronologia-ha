// todos.js: the to-do lists of Home Assistant (ResolvIA), followed live, the
// ResolvIA integration file (points, repetition, rooms, equipment) and the index.
import { at, isoLocal, makeLog, flushPromises } from "./helpers.mjs";
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Todos, taskKey, TODO_F, cleanListas } from "../cronologia/rootfs/app/lib/todos.js";

const NOW = at(2026, 11, 2, 14, 0).getTime();
const ALL = 127; // every feature
afterEach(() => mock.timers.reset());

/** A fake Home Assistant: records what was sent and the subscriptions. */
function fakeHA({ subscribeError = null, list = {} } = {}) {
  const ha = { sent: [], subs: [] };
  ha.send = async (msg) => {
    ha.sent.push(msg);
    if (msg.type === "todo/item/list") return { items: list[msg.entity_id] || [] };
    return null;
  };
  ha.subscribe = (msg, onEvent, onError) => {
    const sub = { msg, onEvent, onError, unsubscribed: false };
    ha.subs.push(sub);
    if (subscribeError) setImmediate(() => onError(subscribeError));
    return { unsubscribe: () => (sub.unsubscribed = true) };
  };
  return ha;
}

const state = (name, features = ALL, st = "3") => ({ state: st, attributes: { friendly_name: name, supported_features: features } });

/** The ResolvIA integration file. */
const appFile = (extra = {}) => ({
  app: "ResolvIA",
  versao: "2.29.0",
  gravado_em: new Date(NOW - 10 * 60000).toISOString(),
  pontos: { "todo.casa": { "passar pano na casa": 15, "trocar a lampada da varanda": 5, "pagar o ipva": "x" } },
  repete: { "todo.casa": { t1: 7, t2: "2", t3: 0, t4: 9999 } },
  comodos: { lista: [{ id: "sala", nome: "Sala" }, { id: "coz", nome: "Cozinha" }, { id: "bad id!", nome: "X" }], tarefas: { "todo.casa": { "passar pano na casa": "sala", "trocar a lampada da varanda": "nao-existe", "limpeza geral": ["coz", "sala", "coz", "bad id!"] } } },
  equipamentos: { lista: [{ id: "geladeira", nome: "Geladeira", comodo: "Cozinha" }, { id: "ar", nome: "Ar-condicionado" }], tarefas: { "todo.casa": { "limpar a geladeira": "geladeira", "limpar o ar": "ar", "limpeza geral": ["geladeira", "ar", "sumiu"] } } },
  sem_prazo: ["todo.compras", "nao-e-lista"],
  ...extra,
});

function make({ app = appFile(), ha = fakeHA() } = {}) {
  const changes = [];
  const t = new Todos({ ha, log: makeLog(), onChange: () => changes.push(1), readApp: app === null ? null : () => (typeof app === "function" ? app() : app) });
  return { t, ha, changes };
}

describe("taskKey", () => {
  it("is how the ResolvIA keys a task: folded, single spaces", () => {
    assert.equal(taskKey("  Trocar a   Lâmpada da Varanda "), "trocar a lampada da varanda");
    assert.equal(taskKey(""), "");
  });
});

describe("Todos: following the lists", () => {
  it("a list that appears is subscribed; its items come from the events", () => {
    const { t, ha, changes } = make();
    t.setState("todo.casa", state("Casa"));
    assert.equal(ha.subs.length, 1);
    assert.deepEqual(ha.subs[0].msg, { type: "todo/item/subscribe", entity_id: "todo.casa" });
    ha.subs[0].onEvent({ items: [{ uid: "a", summary: "x", status: "needs_action" }] });
    assert.equal(t.items.get("todo.casa").length, 1);
    assert.equal(changes.length, 1);
    ha.subs[0].onEvent(null);
    assert.deepEqual(t.items.get("todo.casa"), []);
  });
  it("other entities are ignored; a list is followed once", () => {
    const { t, ha } = make();
    t.setState("calendar.casa", state("x"));
    t.setState("todo.Casa", state("x"));
    t.setState("todo.casa", state("Casa"));
    t.setState("todo.casa", state("Casa 2"));
    assert.equal(ha.subs.length, 1);
    assert.equal(t.states.get("todo.casa").attributes.friendly_name, "Casa 2");
  });
  it("a list that goes away is unsubscribed and its items dropped", () => {
    const { t, ha, changes } = make();
    t.setState("todo.casa", state("Casa"));
    ha.subs[0].onEvent({ items: [{ uid: "a" }] });
    t.setState("todo.casa", null);
    assert.equal(ha.subs[0].unsubscribed, true);
    assert.equal(t.items.has("todo.casa"), false);
    assert.equal(t.subs.has("todo.casa"), false);
    assert.equal(changes.length, 2);
  });
  it("older Home Assistant (no todo/item/subscribe): reads the list now and every 2 minutes", async () => {
    mock.timers.enable({ apis: ["setInterval"] });
    const ha = fakeHA({ subscribeError: { code: "unknown_command", message: "Unknown command." }, list: { "todo.casa": [{ uid: "a", summary: "x" }] } });
    const { t, changes } = make({ ha });
    t.setState("todo.casa", state("Casa"));
    await flushPromises();
    assert.equal(ha.sent.filter((m) => m.type === "todo/item/list").length, 1);
    assert.equal(t.items.get("todo.casa").length, 1);
    assert.ok(changes.length >= 1);
    mock.timers.tick(120000);
    await flushPromises();
    assert.equal(ha.sent.filter((m) => m.type === "todo/item/list").length, 2);
    // refresh() after a change made here reads it again right away
    t.refresh("todo.casa");
    await flushPromises();
    assert.equal(ha.sent.filter((m) => m.type === "todo/item/list").length, 3);
    // gone: the polling stops
    t.setState("todo.casa", null);
    mock.timers.tick(240000);
    await flushPromises();
    assert.equal(ha.sent.filter((m) => m.type === "todo/item/list").length, 3);
  });
  it("refresh() does nothing on a live (subscribed) list", async () => {
    const { t, ha } = make();
    t.setState("todo.casa", state("Casa"));
    t.refresh("todo.casa");
    t.refresh("todo.nada");
    await flushPromises();
    assert.equal(ha.sent.length, 0);
  });
  it("another subscription error is only logged", async () => {
    const ha = fakeHA({ subscribeError: { code: "not_found", message: "nope" } });
    const t = new Todos({ ha, log: makeLog(), onChange: () => {} });
    t.setState("todo.casa", state("Casa"));
    await flushPromises();
    assert.equal(t.log.lines[0][0], "warn");
    assert.equal(ha.sent.length, 0);
  });
});

describe("Todos: the ResolvIA integration file", () => {
  it("is read when it is the ResolvIA and recent; cached for a minute", () => {
    let reads = 0;
    const { t } = make({
      app: () => {
        reads++;
        return appFile();
      },
    });
    const a = t.app(NOW);
    assert.equal(a.versao, "2.29.0");
    assert.equal(a.prazos, true);
    assert.deepEqual(a.semPrazo, ["todo.compras"]);
    assert.deepEqual(
      a.comodos.lista.map((c) => c.id),
      ["sala", "coz"],
      "ids that are not safe are dropped",
    );
    assert.deepEqual(a.equipamentos.lista[0], { id: "geladeira", nome: "Geladeira", comodo: "Cozinha" });
    assert.deepEqual(a.equipamentos.lista[1], { id: "ar", nome: "Ar-condicionado" });
    t.app(NOW + 59000);
    assert.equal(reads, 1);
    t.app(NOW + 61000);
    assert.equal(reads, 2);
  });
  it("the ResolvIA by its id too (the start of integracao.json the same in every app: app, nome, versao, gravado_em)", () => {
    assert.ok(make({ app: appFile({ app: "resolvia", nome: "ResolvIA" }) }).t.app(NOW), "the id of the next versions");
    assert.ok(make({ app: appFile({ nome: "ResolvIA" }) }).t.app(NOW), "the name of before");
  });
  it("an old file (over 2 hours), another app or no file means no ResolvIA", () => {
    assert.equal(make({ app: appFile({ gravado_em: new Date(NOW - 2 * 3600000 - 1000).toISOString() }) }).t.app(NOW), null);
    assert.equal(make({ app: appFile({ app: "GerencIA" }) }).t.app(NOW), null);
    assert.equal(make({ app: appFile({ gravado_em: "ontem" }) }).t.app(NOW), null);
    assert.equal(
      make({
        app: () => {
          throw new Error("ENOENT");
        },
      }).t.app(NOW),
      null,
    );
    assert.equal(make({ app: null }).t.app(NOW), null);
  });
  it("prazos false when Controlar prazos is off there; rooms null when not used", () => {
    const a = make({ app: appFile({ prazos: false, comodos: { lista: [] }, equipamentos: null }) }).t.app(NOW);
    assert.equal(a.prazos, false);
    assert.equal(a.comodos, null);
    assert.equal(a.equipamentos, null);
  });
  it("notas_app e anexos (ResolvIA 2.185.6): o que ele guarda pelo nome da tarefa, conferido; de um de antes, nada", () => {
    const a = make({ app: appFile({ notas_app: { "todo.casa": { "Passar  Pano": " Com cera ", x: 3, y: " " }, "light.y": { a: "b" }, "todo.x": null }, anexos: { "todo.casa": { regar: 2, z: 0, w: "3", v: 500 }, "todo.trabalho": {} } }) }).t.app(NOW);
    assert.deepEqual([a.notasApp, a.anexos], [{ "todo.casa": { "passar pano": "Com cera" } }, { "todo.casa": { regar: 2, v: 99 } }]);
    const b = make({ app: appFile({ notas_app: "x" }) }).t.app(NOW);
    assert.deepEqual([b.notasApp, b.anexos], [{}, {}]);
  });
  it("passos (ResolvIA 2.188.0): os textos dos passos de cada tarefa, conferidos; de um de antes, nada", () => {
    const a = make({ app: appFile({ passos: { "todo.casa": { "Pintar  Quarto": [" Lixar ", "", 3, "P".repeat(300)], x: "y", z: [] }, "light.y": { a: ["b"] } } }) }).t.app(NOW);
    assert.deepEqual(a.passos, { "todo.casa": { "pintar quarto": ["Lixar", "P".repeat(200)] } });
    assert.deepEqual(make({ app: appFile({}) }).t.app(NOW).passos, {});
  });
  it("donos (ResolvIA 2.42.0): whose each list is, checked; null when the ResolvIA doesn't say", () => {
    const a = make({ app: appFile({ donos: { "todo.casa": "  Ana ", "todo.x": "", "light.y": "Beto", "todo.trabalho": "B".repeat(90) } }) }).t.app(NOW);
    assert.deepEqual(a.donos, { "todo.casa": "Ana", "todo.trabalho": "B".repeat(80) });
    assert.equal(make({ app: appFile({}) }).t.app(NOW).donos, null);
    assert.equal(make({ app: appFile({ donos: ["todo.casa"] }) }).t.app(NOW).donos, null);
    assert.deepEqual(make({ app: appFile({ donos: {} }) }).t.app(NOW).donos, {}, "none chosen there: everyone's (it still wins)");
  });
  it("1.167.0: tela, the address of the ResolvIA screen (only an ingress path), goes to the index", () => {
    const a = make({ app: appFile({ tela: "/api/hassio_ingress/AbC_123-xyz" }) }).t;
    assert.equal(a.app(NOW).tela, "/api/hassio_ingress/AbC_123-xyz");
    assert.equal(a.index(NOW).app.tela, "/api/hassio_ingress/AbC_123-xyz");
    for (const bad of ["https://outro.site/x", "/api/hassio_ingress/a", "/api/hassio_ingress/abcdefgh/../x", 5]) assert.equal(make({ app: appFile({ tela: bad }) }).t.app(NOW).tela, null, String(bad));
    assert.equal(make({ app: appFile({}) }).t.app(NOW).tela, null);
  });
  it("pointsOf: by the folded name, positive, at most 1000", () => {
    const { t } = make({ app: appFile({ pontos: { "todo.casa": { "passar pano na casa": 15, grande: 5000, neg: -3, frac: 2.4 } } }) });
    const app = t.app(NOW);
    assert.equal(t.pointsOf("todo.casa", "Passar  pano na CASA", app), 15);
    assert.equal(t.pointsOf("todo.casa", "grande", app), 1000);
    assert.equal(t.pointsOf("todo.casa", "neg", app), 0);
    assert.equal(t.pointsOf("todo.casa", "frac", app), 2);
    assert.equal(t.pointsOf("todo.casa", "outra", app), 0);
    assert.equal(t.pointsOf("todo.outra", "grande", app), 0);
    assert.equal(t.pointsOf("todo.casa", "grande", null), 0);
  });
  it("roomOf / equipOf: by the folded task name; unknown ids give null", () => {
    const { t } = make();
    const app = t.app(NOW);
    assert.deepEqual(t.roomOf("todo.casa", "Passar pano na casa", app), { id: "sala", nome: "Sala" });
    assert.equal(t.roomOf("todo.casa", "Trocar a lâmpada da varanda", app), null, "the id is not in the list");
    assert.equal(t.roomOf("todo.outra", "Passar pano na casa", app), null);
    assert.deepEqual(t.equipOf("todo.casa", "Limpar a Geladeira", app), { id: "geladeira", nome: "Geladeira", comodo: "Cozinha" });
    assert.deepEqual(t.equipOf("todo.casa", "limpar o ar", app), { id: "ar", nome: "Ar-condicionado", comodo: "" });
    assert.equal(t.equipOf("todo.casa", "x", null), null);
  });
  it("roomsOf / equipsOf (ResolvIA 2.31): several items, so several rooms; a list or one id; unknown and invalid ids left out", () => {
    const { t } = make();
    const app = t.app(NOW);
    assert.deepEqual(t.roomsOf("todo.casa", "Limpeza geral", app), [{ id: "coz", nome: "Cozinha" }, { id: "sala", nome: "Sala" }]);
    assert.deepEqual(t.equipsOf("todo.casa", "Limpeza geral", app).map((e) => e.id), ["geladeira", "ar"]);
    assert.deepEqual(t.roomOf("todo.casa", "Limpeza geral", app), { id: "coz", nome: "Cozinha" }, "roomOf: the first");
    assert.deepEqual(t.equipsOf("todo.casa", "Limpar o ar", app).map((e) => e.id), ["ar"], "one id: a list of one");
    assert.deepEqual(t.roomsOf("todo.casa", "nada", app), []);
  });
});

describe("Todos: index (Tarefas com prazo)", () => {
  const items = () => [
    { uid: "t1", summary: "Passar pano na casa", status: "needs_action", due: "2026-11-02" },
    { uid: "t2", summary: "Pagar o IPVA", status: "needs_action", due: "2026-10-31", description: "Parcela única" },
    { uid: "t3", summary: "Levar o carro", status: "needs_action", due: isoLocal(at(2026, 11, 2, 17, 30)) },
    { uid: "t4", summary: "Reunião passada", status: "needs_action", due: isoLocal(at(2026, 11, 2, 9)) },
    { uid: "t5", summary: "Feita ontem", status: "completed", due: "2026-11-01" },
    { uid: "t6", summary: "Feita há uma semana", status: "completed", due: "2026-10-26" },
    { uid: "t7", summary: "Muito antiga", status: "needs_action", due: "2026-08-01" },
    { uid: "t8", summary: "Muito longe", status: "needs_action", due: "2027-02-01" },
    { uid: "t9", summary: "Sem prazo", status: "needs_action" },
    { summary: "Sem uid", status: "needs_action", due: "2026-11-02" },
  ];
  const setup = (opts) => {
    const { t, ha } = make(opts);
    t.setState("todo.casa", state("Casa"));
    ha.subs[0].onEvent({ items: items() });
    return { t, ha };
  };

  it("lists and items around today, with overdue, days and the ResolvIA data", () => {
    const { t } = setup();
    const ix = t.index(NOW);
    assert.equal(ix.today, "2026-11-02");
    assert.deepEqual(ix.lists, [{ id: "todo.casa", name: "Casa", features: ALL, info: null, open: 8, due: 7, overdue: 3, hidden: false, unavailable: false }]);
    assert.deepEqual(
      ix.items.map((i) => i.uid),
      ["t7", "t2", "t5", "t1", "t4", "t3"],
    );
    const by = Object.fromEntries(ix.items.map((i) => [i.uid, i]));
    // 1.232.4: the late one of 93 days is there until someone does it (it was gone after 62)
    assert.deepEqual([by.t7.overdue, by.t7.days], [true, -93]);
    assert.equal(by.t2.overdue, true);
    assert.equal(by.t2.days, -2);
    assert.equal(by.t2.description, "Parcela única");
    assert.equal(by.t1.overdue, false, "a date-only due is late only from the next day");
    assert.equal(by.t1.days, 0);
    assert.equal(by.t1.points, 15);
    assert.deepEqual(by.t1.room, { id: "sala", nome: "Sala" });
    assert.equal(by.t1.every, 7);
    assert.equal(by.t4.overdue, true, "a due time already passed");
    assert.equal(by.t4.allDay, false);
    assert.equal(by.t3.overdue, false);
    assert.equal(by.t5.done, true);
    assert.equal(by.t5.overdue, false);
    assert.equal(by.t1.key, "todo|todo.casa|t1");
    assert.equal(by.t1.listName, "Casa");
    assert.deepEqual(ix.app, { versao: "2.29.0", prazos: true, comodos: [{ id: "sala", nome: "Sala" }, { id: "coz", nome: "Cozinha" }], equipamentos: [{ id: "geladeira", nome: "Geladeira", comodo: "Cozinha" }, { id: "ar", nome: "Ar-condicionado" }], donos: null, tela: null });
  });
  it("repetition from the ResolvIA: positive days, at most 3650", () => {
    const { t, ha } = make();
    t.setState("todo.casa", state("Casa"));
    ha.subs[0].onEvent({ items: ["t1", "t2", "t3", "t4"].map((uid) => ({ uid, summary: uid, status: "needs_action", due: "2026-11-03" })) });
    const by = Object.fromEntries(t.index(NOW).items.map((i) => [i.uid, i.every]));
    assert.deepEqual(by, { t1: 7, t2: 2, t3: null, t4: 3650 });
  });
  it("same due: the most frequent first, then by name (numeric)", () => {
    const { t, ha } = make({ app: appFile({ repete: { "todo.casa": { a: 7, b: 1 } } }) });
    t.setState("todo.casa", state("Casa"));
    ha.subs[0].onEvent({
      items: [
        { uid: "c", summary: "Tarefa 10", status: "needs_action", due: "2026-11-03" },
        { uid: "d", summary: "Tarefa 9", status: "needs_action", due: "2026-11-03" },
        { uid: "a", summary: "Semanal", status: "needs_action", due: "2026-11-03" },
        { uid: "b", summary: "Diária", status: "needs_action", due: "2026-11-03" },
      ],
    });
    assert.deepEqual(
      t.index(NOW).items.map((i) => i.summary),
      ["Diária", "Semanal", "Tarefa 9", "Tarefa 10"],
    );
  });
  it("a hidden list is counted but its items are left out", () => {
    const { t } = setup();
    const ix = t.index(NOW, ["todo.casa"]);
    assert.equal(ix.lists[0].hidden, true);
    assert.equal(ix.items.length, 0);
  });
  it("1.72.0: a list without dates whose deadlines the ResolvIA keeps (prazos_app): its open tasks with them", () => {
    const ALEXA = "todo.notas_e_rotinas_do_alexa_shopping_list";
    const kept = { [ALEXA]: { "pilhas aa": "2026-11-01", "detergente": "2026-11-03T15:00:00", "leite": "2026-11-02", x: "amanhã" }, "light.x": { a: "2026-11-01" } };
    const { t, ha } = make({ app: appFile({ prazos_app: kept, sem_prazo: [ALEXA] }) });
    t.setState(ALEXA, state("Shopping list", TODO_F.CREATE | TODO_F.DELETE | TODO_F.UPDATE));
    ha.subs[0].onEvent({ items: [
      { uid: "a1", summary: "Pilhas  AA", status: "needs_action" },
      { uid: "a2", summary: "Detergente", status: "needs_action" },
      { uid: "a3", summary: "Leite", status: "completed" },
      { uid: "a4", summary: "Pão", status: "needs_action" },
    ] });
    const ix = t.index(NOW);
    assert.equal(ix.lists[0].info, null, "a list with deadlines now");
    assert.deepEqual(ix.items.map((i) => [i.uid, i.due, i.overdue]), [["a1", "2026-11-01", true], ["a2", "2026-11-03T15:00:00", false]], "the done one and the one without: out");
    const und = t.index(NOW, [], { undated: true }).items.filter((i) => i.undated).map((i) => i.uid);
    assert.deepEqual(und, ["a4"], "the one without a deadline is among the undated");
    // Controlar prazos off there: as before, only information
    const off = make({ app: appFile({ prazos_app: kept, prazos: false }) });
    off.t.setState(ALEXA, state("Shopping list", TODO_F.CREATE | TODO_F.DELETE | TODO_F.UPDATE));
    off.ha.subs[0].onEvent({ items: [{ uid: "a1", summary: "Pilhas AA", status: "needs_action" }] });
    assert.equal(off.t.index(NOW).items.length, 0);
    assert.equal(off.t.index(NOW).lists[0].info, "integracao");
  });

  it("1.73.0: a list whose deadline the ResolvIA keeps (com_prazo_app): dates on, and the new task's date goes to the ResolvIA", async () => {
    const ALEXA = "todo.notas_e_rotinas_do_alexa_to_do_list";
    const F3 = TODO_F.CREATE | TODO_F.DELETE | TODO_F.UPDATE;
    // written now (add() reads it by the clock of now)
    const { t, ha } = make({ app: appFile({ com_prazo_app: [ALEXA, "x"], sem_prazo: [ALEXA], gravado_em: new Date().toISOString() }) });
    t.setState(ALEXA, state("To-do list", F3));
    ha.subs[0].onEvent({ items: [{ uid: "a1", summary: "Pão", status: "needs_action" }] });
    const l = t.index(NOW).lists[0];
    assert.deepEqual([l.features, l.appDue, l.info], [F3 | TODO_F.DUE_DATE | TODO_F.DUE_DATETIME, true, null]);
    ha.sent.length = 0;
    assert.deepEqual(await t.add(ALEXA, { summary: "Trocar o filtro", date: "2026-11-05", time: "15:00" }), { prazo: "2026-11-05T15:00:00" });
    assert.deepEqual(ha.sent.filter((m) => m.service === "add_item").at(-1).service_data, { item: "Trocar o filtro" }, "no date for Home Assistant");
    assert.deepEqual(await t.add(ALEXA, { summary: "Comprar pão", date: "2026-11-06" }), { prazo: "2026-11-06" });
    assert.deepEqual(await t.add(ALEXA, { summary: "Sem data" }), {});
    // Controlar prazos off there: no deadline, as before
    const off = make({ app: appFile({ com_prazo_app: [ALEXA], prazos: false, gravado_em: new Date().toISOString() }) });
    off.t.setState(ALEXA, state("To-do list", F3));
    assert.equal(off.t.index(NOW).lists[0].appDue, undefined);
    await assert.rejects(off.t.add(ALEXA, { summary: "X", date: "2026-11-05" }), { code: "not_supported" });
  });

  it("tasks kept by Levar para o ResolvIA are left out", () => {
    const { t } = setup();
    const ix = t.index(NOW, [], { exclude: new Set(["todo.casa|t1", "todo.casa|t2"]) });
    assert.deepEqual(
      ix.items.map((i) => i.uid),
      ["t7", "t5", "t4", "t3"],
    );
    assert.equal(ix.lists[0].open, 6);
  });
  it("a list without due dates gives its dates from the integration: never deadlines (info: integracao)", () => {
    const { t, ha } = make();
    t.setState("todo.problemas", state("Problem List", TODO_F.CREATE | TODO_F.UPDATE));
    ha.subs[0].onEvent({ items: [{ uid: "p1", summary: "Sem resposta", status: "needs_action", due: "2026-10-30" }] });
    const ix = t.index(NOW);
    assert.equal(ix.lists[0].info, "integracao");
    assert.equal(ix.lists[0].due, 0);
    assert.equal(ix.lists[0].overdue, 0);
    assert.equal(ix.items.length, 0);
  });
  it("a list with deadlines turned off in the ResolvIA (sem_prazo): info resolvia", () => {
    const { t, ha } = make();
    t.setState("todo.compras", state("Compras"));
    ha.subs[0].onEvent({ items: [{ uid: "c1", summary: "Café", status: "needs_action", due: "2026-11-01" }] });
    const ix = t.index(NOW);
    assert.equal(ix.lists[0].info, "resolvia");
    assert.equal(ix.items.length, 0);
    // but the pending ones show without a due date in Agora
    const und = t.index(NOW, [], { undated: true });
    assert.equal(und.items.length, 1);
    assert.equal(und.items[0].undated, true);
    assert.equal(und.items[0].due, null);
  });
  it("Controlar prazos off in the ResolvIA (prazos: false): no list has deadlines (1.68.0)", () => {
    const { t, ha } = make({ app: appFile({ prazos: false }) });
    t.setState("todo.casa", state("Casa"));
    ha.subs[0].onEvent({ items: [{ uid: "c1", summary: "Passar pano", status: "needs_action", due: "2026-11-01" }] });
    const ix = t.index(NOW);
    assert.deepEqual([ix.lists[0].info, ix.lists[0].due, ix.lists[0].overdue, ix.items.length], ["resolvia", 0, 0, 0], "no deadline, nothing late");
    assert.equal(t.index(NOW, [], { undated: true }).items[0].due, null, "in Agora only as a task without a deadline");
  });
  it("undated: pending tasks without a due date come after the dated ones, at most 60", () => {
    const { t, ha } = make();
    t.setState("todo.casa", state("Casa"));
    t.setState("todo.alpha", state("Alpha"));
    const many = Array.from({ length: 70 }, (_, i) => ({ uid: `u${i}`, summary: `Item ${i}`, status: "needs_action" }));
    ha.subs[0].onEvent({ items: [{ uid: "d", summary: "Com prazo", status: "needs_action", due: "2026-11-04" }, { uid: "x", summary: "Feita", status: "completed" }, ...many] });
    ha.subs[1].onEvent({ items: [{ uid: "a1", summary: "Zeta", status: "needs_action" }] });
    const ix = t.index(NOW, [], { undated: true });
    assert.equal(ix.items[0].summary, "Com prazo");
    const undated = ix.items.filter((i) => i.undated);
    assert.equal(undated.length, 60);
    assert.equal(undated[0].listName, "Alpha", "undated ones are grouped by list name");
    assert.ok(!undated.some((i) => i.summary === "Feita"));
    assert.deepEqual(
      ix.lists.map((l) => l.name),
      ["Alpha", "Casa"],
    );
  });
  it("an unavailable list says so; without the ResolvIA app is null", () => {
    const { t } = make({ app: null });
    t.setState("todo.casa", state("Casa", ALL, "unavailable"));
    const ix = t.index(NOW);
    assert.equal(ix.lists[0].unavailable, true);
    assert.equal(ix.app, null);
  });
  it("summaryOf finds the name of an item", () => {
    const { t } = setup();
    assert.equal(t.summaryOf("todo.casa", "t2"), "Pagar o IPVA");
    assert.equal(t.summaryOf("todo.casa", "nope"), "");
    assert.equal(t.summaryOf("todo.nada", "t2"), "");
  });
});

describe("Todos: add and setDone", () => {
  const code = async (p) => {
    try {
      await p;
    } catch (e) {
      return e.code;
    }
    return null;
  };
  const ready = (features = ALL) => {
    const { t, ha } = make();
    t.setState("todo.casa", state("Casa", features));
    return { t, ha };
  };
  it("add with a due date, a due time and notes", async () => {
    const { t, ha } = ready();
    await t.add("todo.casa", { summary: "  Comprar presente ", date: "2026-11-06", description: " Ana " });
    await t.add("todo.casa", { summary: "Ligar", date: "2026-11-06", time: "09:30" });
    await t.add("todo.casa", { summary: "Sem data" });
    assert.deepEqual(
      ha.sent.map((m) => m.service_data),
      [{ item: "Comprar presente", due_date: "2026-11-06", description: "Ana" }, { item: "Ligar", due_datetime: "2026-11-06 09:30:00" }, { item: "Sem data" }],
    );
    assert.deepEqual(ha.sent[0].target, { entity_id: "todo.casa" });
    assert.equal(ha.sent[0].service, "add_item");
    assert.equal(ha.sent[0].domain, "todo");
  });
  it("add refuses what the list can't take", async () => {
    assert.equal(await code(ready().t.add("todo.nada", { summary: "x" })), "invalid_format");
    assert.equal(await code(ready(TODO_F.UPDATE).t.add("todo.casa", { summary: "x" })), "not_supported");
    assert.equal(await code(ready().t.add("todo.casa", { summary: "   " })), "invalid_format");
    assert.equal(await code(ready().t.add("todo.casa", { summary: "x", date: "06/11/2026" })), "invalid_format");
    assert.equal(await code(ready().t.add("todo.casa", { summary: "x", date: "2026-11-06", time: "9h" })), "invalid_format");
    assert.equal(await code(ready(TODO_F.CREATE | TODO_F.DUE_DATE).t.add("todo.casa", { summary: "x", date: "2026-11-06", time: "09:00" })), "not_supported");
    assert.equal(await code(ready(TODO_F.CREATE | TODO_F.DUE_DATETIME).t.add("todo.casa", { summary: "x", date: "2026-11-06" })), "not_supported");
  });
  it("notes only go when the list takes a description; the name is cut at 255", async () => {
    const { t, ha } = ready(TODO_F.CREATE);
    await t.add("todo.casa", { summary: "x".repeat(300), description: "nota" });
    assert.deepEqual(Object.keys(ha.sent[0].service_data), ["item"]);
    assert.equal(ha.sent[0].service_data.item.length, 255);
  });
  it("setDone sends update_item with the status", async () => {
    const { t, ha } = ready();
    await t.setDone("todo.casa", "t1", true);
    await t.setDone("todo.casa", "t1", false);
    assert.deepEqual(
      ha.sent.map((m) => [m.service, m.service_data]),
      [
        ["update_item", { item: "t1", status: "completed" }],
        ["update_item", { item: "t1", status: "needs_action" }],
      ],
    );
    assert.equal(await code(t.setDone("todo.nada", "t1", true)), "invalid_format");
    assert.equal(await code(t.setDone("todo.casa", "", true)), "invalid_format");
    assert.equal(await code(t.setDone("todo.casa", 5, true)), "invalid_format");
  });
});

describe("todos: the names of the lists as the ResolvIA shows them (1.159.0)", () => {
  // o dono, com o print da Lista do ResolvIA: "no cronologia não parece ser os mesmos nomes"
  it("the name and the color of listas take the place of the friendly_name; the tasks carry the name", () => {
    const { t, ha } = make({ app: appFile({ listas: [{ id: "todo.casa", nome: "Tarefas da casa", cor: "#3B82F6" }, { id: "todo.compras", nome: "Compras" }] }) });
    t.setState("todo.casa", state("casa"));
    t.setState("todo.compras", state("compras"));
    t.setState("todo.outra", state("outra"));
    ha.subs[0].onEvent({ items: [{ uid: "t1", summary: "Passar pano na casa", status: "needs_action", due: "2026-11-02" }] });
    const ix = t.index(NOW);
    assert.deepEqual(ix.lists.map((l) => [l.id, l.name, l.cor || ""]), [["todo.compras", "Compras", ""], ["todo.outra", "outra", ""], ["todo.casa", "Tarefas da casa", "#3B82F6"]]);
    assert.equal(ix.items.find((i) => i.uid === "t1").listName, "Tarefas da casa");
  });
  it("cleanListas: only todo ids with a name, the first of each, a color only in hex", () => {
    assert.deepEqual(cleanListas([{ id: "todo.a", nome: " A ", cor: "red" }, { id: "todo.a", nome: "B" }, { id: "x", nome: "C" }, { id: "todo.d", nome: "" }, null, { id: "todo.e", nome: "E", cor: "#00ff00" }]), { "todo.a": { nome: "A" }, "todo.e": { nome: "E", cor: "#00ff00" } });
    assert.deepEqual(cleanListas("x"), {});
  });
  // 1.180.0 (o dono: "as listas inativas no resolvia continuam aparecendo no cronologia para adicionar, não faz sentido")
  it("a list unmarked in the ResolvIA (inativas) is left out: not its tasks, nor to add one there", () => {
    const { t, ha } = make({ app: appFile({ listas: [{ id: "todo.compras", nome: "Compras" }], inativas: ["todo.casa", "x.nao"] }) });
    t.setState("todo.casa", state("casa"));
    t.setState("todo.compras", state("compras"));
    ha.subs[0].onEvent({ items: [{ uid: "t1", summary: "Passar pano na casa", status: "needs_action", due: "2026-11-02" }] });
    const ix = t.index(NOW, [], { undated: true });
    assert.deepEqual(ix.lists.map((l) => l.id), ["todo.compras"]);
    assert.ok(!ix.items.some((i) => i.list === "todo.casa"), "nor its tasks");
    assert.deepEqual(t.app(NOW).inativas, ["todo.casa"], "only todo ids");
  });
  it("an older ResolvIA (no inativas): every list, as before", () => {
    const { t } = make({ app: appFile({ listas: [{ id: "todo.compras", nome: "Compras" }] }) });
    t.setState("todo.casa", state("casa"));
    assert.deepEqual(t.index(NOW).lists.map((l) => l.id), ["todo.casa"]);
    assert.deepEqual(t.app(NOW).inativas, []);
  });
});

describe("todos: Casa ou Bens (1.76.0)", () => {
  it("the area Bens of the InventarIA keeps its tipo (from the ResolvIA 2.62.0); any other tipo is dropped", () => {
    const { t } = make({ app: appFile({ comodos: { lista: [{ id: "sala", nome: "Sala", tipo: "x" }, { id: "bens", nome: "Bens", tipo: "bens" }], tarefas: {} } }) });
    assert.deepEqual(t.app(NOW).comodos.lista, [{ id: "sala", nome: "Sala" }, { id: "bens", nome: "Bens", tipo: "bens" }]);
  });

  it("1.214.0: a cor do cômodo (a do InventarIA, pelo ResolvIA 2.169.0) fica, se for uma da paleta", () => {
    const lista = [{ id: "coz", nome: "Cozinha", cor: "laranja" }, { id: "qto", nome: "Quarto", cor: "#ff0000" }, { id: "esc", nome: "Escritório", cor: 3 }];
    const { t } = make({ app: appFile({ comodos: { lista, tarefas: {} } }) });
    assert.deepEqual(t.app(NOW).comodos.lista, [{ id: "coz", nome: "Cozinha", cor: "laranja" }, { id: "qto", nome: "Quarto" }, { id: "esc", nome: "Escritório" }]);
  });
});

describe("Todos: an old Home Assistant that does not answer the reading", () => {
  it("a failed read keeps the items there were, also in the refresh after a change made here", async () => {
    mock.timers.enable({ apis: ["setInterval"] });
    const ha = fakeHA({ subscribeError: { code: "unknown_command", message: "Unknown command." }, list: { "todo.casa": [{ uid: "a", summary: "Regar" }] } });
    const { t } = make({ ha });
    t.setState("todo.casa", state("Casa"));
    await flushPromises();
    assert.equal(t.items.get("todo.casa").length, 1);
    const send = ha.send;
    ha.send = async (msg) => {
      if (msg.type === "todo/item/list") throw new Error("sem resposta");
      return send(msg);
    };
    mock.timers.tick(120000);
    await flushPromises();
    t.refresh("todo.casa");
    await flushPromises();
    assert.deepEqual(t.items.get("todo.casa"), [{ uid: "a", summary: "Regar" }], "what there was stays");
    t.setState("todo.casa", null);
  });
});
