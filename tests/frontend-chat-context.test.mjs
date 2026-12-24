// frontend/src/chat-panel.js: what goes to the AI of the Conversa is what the screen shows (1.101.0, after the AI of the
// InventarIA answered with values different from the screen's): the agenda without the routines, tasks and bills of the
// GerencIA (they go apart), today's routines and doses, the unpaid bills, the scoreboard only when on, the pending
// tasks of the ResolvIA (also without a deadline) and how many there are when a list is cut. And what the cards do.
import "./_lit.mjs";
import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { fakeApi, hostOf, labels, click, fire, controls, render } from "./_lit.mjs";
import { ChatMixin } from "../frontend/src/chat-panel.js";
import { Recorder, micError, VOICE_MAX_S } from "../frontend/src/voice.js";
import { nothing } from "../frontend/vendor/lit-all.min.js";

const NOW = new Date(2026, 10, 18, 9, 0).getTime();
const at = (d, h = 0, m = 0) => new Date(2026, 10, d, h, m);
const ev = (summary, d, h, extra = {}) => ({ summary, start: at(d, h), end: at(d, h + 1), cal: "calendar.casa", ...extra });

class Panel extends hostOf(ChatMixin) {
  constructor(o = {}) {
    super(o.api || fakeApi());
    this.o = { view: { name: "home" }, events: [], todos: [], bills: [], ix: {}, cal: "calendar.casa", ...o };
    this._now = NOW;
    this._cursor = o.cursor || null;
  }
  _view() {
    return this.o.view;
  }
  _ix() {
    return { routines: [], meds: [], maint: [], ...this.o.ix };
  }
  _cal(id) {
    return { "calendar.casa": { name: "Casa" } }[id] || null;
  }
  _events(a, b) {
    this.asked = [a, b];
    return this.o.events;
  }
  _score() {
    return this.o.score || null;
  }
  _scoreOn() {
    return !!this.o.scoreOn;
  }
  _todos() {
    return { items: this.o.todos };
  }
  _away() {
    return this.o.away || null;
  }
  _awayNow() {
    return !!this.o.awayNow;
  }
  _billsList() {
    return this.o.bills;
  }
  _defaultCal() {
    return this.o.cal;
  }
  _eventFromForm(f) {
    return { summary: f.title, date: f.date, start: f.start, end: f.end, allDay: f.allDay };
  }
}

describe("chat context: the same as the screen", () => {
  it("1.102.0: the agenda of the next month, in order, without what goes apart (routines, tasks, GerencIA)", () => {
    const p = new Panel({
      events: [
        ev("Dentista", 20, 15),
        ev("Reunião", 19, 10),
        ev("Arrumar a cama", 18, 8, { kind: "rotina" }),
        ev("Pagar a luz", 18, 0, { todo: true }),
        ev("Fatura", 18, 0, { gerencia: true }),
        { summary: "Feriado", start: at(21), end: at(22), allDay: true, cal: "calendar.outro" },
      ],
    });
    const c = p._chatContext();
    assert.deepEqual(
      c.agenda.map((e) => [e.titulo, e.data, e.inicio, e.calendario]),
      [["Reunião", "2026-11-19", "10:00", "Casa"], ["Dentista", "2026-11-20", "15:00", "Casa"], ["Feriado", "2026-11-21", null, ""]],
    );
    assert.equal(c.agenda_total, 3);
    assert.equal(Math.round((p.asked[1] - p.asked[0]) / 86400000), 31, "a month from today");
    assert.equal(c.criar, true);
    assert.equal(new Panel({ cal: null })._chatContext().criar, false, "no calendar to create: no cards to create");
  });

  it("1.102.0: who uses the app, whose each appointment is (the person of the calendar), the place and the notes", () => {
    const p = new Panel({ events: [
      ev("Pilates", 19, 7, { cal: "calendar.ana", location: "Studio Centro", description: "Levar\n tapete" }),
      ev("Dentista", 20, 15),
      ev("Feira", 21, 9, { cal: "calendar.casa_toda" }),
    ] });
    p._user = { name: "Beto Exemplo", person: "Beto" };
    p._peopleCals = () => [{ name: "Beto", cal: "calendar.casa" }, { name: "Ana", cal: "calendar.ana" }];
    p.o.ix = { people: [{ name: "Beto" }, { name: "Ana" }, { name: "Bolinha", pet: true }] };
    const c = p._chatContext();
    assert.equal(c.eu, "Beto");
    assert.deepEqual(c.agenda.map((e) => [e.titulo, e.de, e.local, e.notas]), [["Pilates", "Ana", "Studio Centro", "Levar tapete"], ["Dentista", "Beto", "", ""], ["Feira", "", "", ""]]);
    assert.deepEqual(c.pessoas, [{ nome: "Beto", pet: false, calendario: "Casa" }, { nome: "Ana", pet: false, calendario: "" }, { nome: "Bolinha", pet: true, calendario: "" }]);
  });

  it("1.102.0: the catalog (all the routines, doses, bills and maintenance, not only today's) and the rewards in full", () => {
    const p = new Panel({ scoreOn: true, score: { rows: [{ name: "Ana", points: 30 }], current: { label: "Novembro", reward: "Pizza" },
      log: [{ at: "2026-11-18T08:10:00", who: "Ana", points: 5, title: "Arrumar a cama" }] }, ix: { catalog: [
      { kind: "rotina", summary: "Regar as plantas", who: "Ana", period: "manha", rrule: "FREQ=WEEKLY;BYDAY=MO,TH", next: "2026-11-19" },
      { kind: "remedio", summary: "Vitamina D", who: "Beto", dose: "1 cp", time: "08:00", rrule: "FREQ=DAILY", next: "2026-11-19" },
      { kind: "manutencao", summary: "Trocar o filtro", every: { n: 6, unit: "meses" }, next: "2026-12-01", late: false },
      { kind: "conta", summary: "Internet", value: 120, next: "2026-11-25" },
    ] } });
    p._demerits = () => [{ title: "Bagunça", points: 3 }];
    const c = p._chatContext();
    assert.deepEqual(c.cadastros.map((x) => [x.nome, x.tipo, x.quem]), [["Regar as plantas", "rotina", "Ana"], ["Vitamina D", "remedio", "Beto"], ["Trocar o filtro", "manutencao", ""], ["Internet", "conta", ""]]);
    assert.equal(c.cadastros[1].dose, "1 cp");
    assert.equal(c.cadastros[3].valor, 120);
    assert.match(c.cadastros[2].repete, /^a cada /);
    assert.equal(c.cadastros_total, 4);
    assert.deepEqual(c.recompensas, { periodo: "Novembro", premio: "Pizza", extrato: [{ quando: "2026-11-18 08:10", pessoa: "Ana", pontos: 5, o_que: "Arrumar a cama" }], demeritos: [{ nome: "Bagunça", pontos: 3 }] });
    assert.equal(new Panel({ scoreOn: false })._chatContext().recompensas, null, "the scoreboard off: nothing of it");
  });

  it("on the Calendário, the days from the one on screen (when it is ahead)", () => {
    const p = new Panel({ view: { name: "calendar" }, cursor: at(25, 12) });
    const c = p._chatContext();
    assert.equal(p.asked[0].getTime(), at(25).getTime());
    assert.equal(c.tela, "Calendário, no dia 25/11");
  });

  it("a long agenda goes cut, with how many there are", () => {
    const events = Array.from({ length: 170 }, (_, i) => ev(`Compromisso ${i}`, 19, 8));
    const c = new Panel({ events })._chatContext();
    assert.equal(c.agenda.length, 150);
    assert.equal(c.agenda_total, 170);
  });

  it("today's routines, doses and the unpaid bills, as on screen", () => {
    const c = new Panel({
      ix: {
        routines: [
          { key: "k1", summary: "Regar", done: null, late: 1, period: "manha", who: "Ana", points: 5 },
          { key: "k2", summary: "Varrer", done: { skipped: true } },
        ],
        meds: [{ key: "m1", summary: "Vitamina", time: "08:00", who: "Beto", dose: "1 cp", state: "tomado" }],
        maint: [{ summary: "Filtro", due: "2026-11-30", state: "em dia" }],
      },
      bills: [
        { title: "Luz", value: "230.5", due: "2026-11-20", paid: false },
        { title: "Água", value: 80, due: "2026-11-10", paid: true },
        { title: "Internet", value: null, due: "2026-11-15", overdue: true },
      ],
    })._chatContext();
    assert.deepEqual(c.rotinas.map((r) => [r.nome, r.feito, r.pulada, r.atrasada, r.quem, r.pontos]), [["Regar", false, false, true, "Ana", 5], ["Varrer", true, true, false, "", 0]]);
    assert.deepEqual(c.remedios, [{ id: "m1", nome: "Vitamina", hora: "08:00", quem: "Beto", dose: "1 cp", estado: "tomado" }]);
    assert.deepEqual(c.contas, [{ nome: "Luz", valor: 230.5, vence: "2026-11-20", atrasada: false }, { nome: "Internet", valor: null, vence: "2026-11-15", atrasada: true }], "the paid bill stays out; the value as a number");
    assert.deepEqual(c.manutencao, [{ nome: "Filtro", vence: "2026-11-30", estado: "em dia" }]);
  });

  it("the scoreboard only when on", () => {
    const score = { rows: [{ name: "Ana", points: 30 }, { name: "Beto", points: 12 }] };
    assert.deepEqual(new Panel({ score, scoreOn: false })._chatContext().placar, []);
    assert.deepEqual(new Panel({ score, scoreOn: true })._chatContext().placar, [{ pessoa: "Ana", pontos: 30 }, { pessoa: "Beto", pontos: 12 }]);
  });

  it("the pending tasks of the ResolvIA, also without a deadline, with how many there are", () => {
    const todos = [
      { summary: "Pagar o IPVA", listName: "Casa", due: "2026-11-20T00:00", overdue: false },
      { summary: "Lavar o carro", listName: "Casa" },
      { summary: "Sem data", listName: "Casa", due: "2026-11-25", undated: true },
      { summary: "Feita", done: true },
      ...Array.from({ length: 70 }, (_, i) => ({ summary: `Tarefa ${i}` })),
    ];
    const c = new Panel({ todos })._chatContext();
    assert.deepEqual(c.tarefas.slice(0, 3), [
      { nome: "Pagar o IPVA", lista: "Casa", prazo: "2026-11-20", atrasada: false },
      { nome: "Lavar o carro", lista: "Casa", prazo: null, atrasada: false },
      { nome: "Sem data", lista: "Casa", prazo: null, atrasada: false },
    ]);
    assert.equal(c.tarefas.length, 60);
    assert.equal(c.tarefas_total, 73, "the done one does not count");
  });

  it("on vacation, the AI knows the routines rest", () => {
    assert.match(new Panel({ away: { to: "2026-11-30" }, awayNow: true })._chatContext().tela, /de férias até 2026-11-30/);
    assert.doesNotMatch(new Panel({ away: { to: "2026-11-30" }, awayNow: false })._chatContext().tela, /férias/);
  });

  it("the screen in words and the ready questions of each screen", () => {
    assert.equal(new Panel({ view: { name: "rewards" } })._chatScreen(), "Recompensas (placar, prêmios e extrato)");
    assert.match(new Panel({ view: { name: "routines" } })._chatScreen(), /^Rotinas/);
    assert.match(new Panel()._chatScreen(), /^Agora/);
    assert.deepEqual(new Panel({ view: { name: "rewards" }, scoreOn: true })._chatExamples().slice(0, 2), ["Quem está ganhando o placar?", "O que ainda dá pontos hoje?"]);
    assert.equal(new Panel({ view: { name: "calendar" } })._chatExamples()[0], "O que tenho esta semana?");
  });

  it("1.102.0: 6 ready questions at hand and 20 more models in Editar perguntas, the scoreboard only with it on", () => {
    for (const o of [{}, { scoreOn: true }, { view: { name: "calendar" } }, { view: { name: "rewards" }, scoreOn: true }]) {
      const p = new Panel(o);
      const at = p._chatExamples(), more = p._chatModels();
      assert.equal(at.length, 6, JSON.stringify(o));
      assert.equal(more.length, 20, JSON.stringify(o));
      assert.equal(new Set([...at, ...more]).size, 26, "no question twice");
    }
    const off = [...new Panel()._chatExamples(), ...new Panel()._chatModels()].join("\n");
    assert.doesNotMatch(off, /placar|pontos|prêmio/, "scoreboard off: none of its questions");
    assert.match([...new Panel({ scoreOn: true })._chatModels()].join("\n"), /pontos/);
  });
});

describe("chat: sending and the cards", () => {
  it("sends the conversation and the context, and the answer comes with its cards", async () => {
    const api = fakeApi({ call: () => ({ reply: "Pronto.", actions: [{ tipo: "evento", titulo: "Dentista", data: "2026-11-20", inicio: "15:00" }, { tipo: "feito", id: "k1", nome: "Regar" }] }) });
    const p = new Panel({ api });
    await p._chatSend("marca o dentista");
    const [name, cmd, payload] = api.calls[0];
    assert.equal(name, "call");
    assert.equal(cmd, "cronologia/ai/chat");
    assert.deepEqual(payload.messages, [{ role: "user", text: "marca o dentista" }]);
    assert.ok(payload.context.agenda && "tarefas_total" in payload.context);
    const ia = p._chatState().messages[1];
    assert.equal(ia.text, "Pronto.");
    assert.deepEqual(ia.actions.map((a) => a.label), ['Marcar "Dentista" · 20/11 às 15:00', '"Regar" feita']);
  });

  it("a failure keeps the conversation and says so", async () => {
    const p = new Panel({ api: fakeApi({ call: new Error("A IA está fora do ar.") }) });
    await p._chatSend("oi");
    assert.equal(p._chatState().error, "A IA está fora do ar.");
    assert.equal(p._chatState().busy, false);
  });

  it("a card creates the event in the calendar of Novo, or marks the routine", async () => {
    const api = fakeApi({ createEvent: () => ({}), setCheck: () => ({}) });
    const p = new Panel({ api });
    p._setChat({ messages: [{ role: "ia", text: "", actions: [{ tipo: "evento", titulo: "Dentista", data: "2026-11-20", inicio: "15:00", state: "todo" }, { tipo: "tomei", id: "m1", nome: "Vitamina", state: "todo" }] }] });
    await p._chatDo(0, 0);
    await p._chatDo(0, 1);
    assert.deepEqual(api.calls.map((c) => c[0]), ["createEvent", "setCheck"]);
    assert.equal(api.calls[0][1], "calendar.casa");
    assert.equal(api.calls[0][2].end, "16:00", "without the end, one hour");
    assert.deepEqual(api.calls[1].slice(1), ["m1", true, "remedio"]);
    assert.deepEqual(p._chatState().messages[0].actions.map((a) => [a.state, a.note]), [["done", "Casa"], ["done", ""]]);
    await p._chatDo(0, 0);
    assert.equal(api.calls.length, 2, "a card done is not done twice");
  });

  it("Fazer todas does each card not done yet, in order", async () => {
    const api = fakeApi({ setCheck: () => ({}) });
    const p = new Panel({ api });
    p._setChat({ messages: [{ role: "ia", text: "", actions: [{ tipo: "feito", id: "k1", nome: "Regar", state: "done" }, { tipo: "feito", id: "k2", nome: "Varrer", state: "todo" }, { tipo: "tomei", id: "m1", nome: "Vitamina", state: "failed" }] }] });
    await p._chatDoAll(0);
    assert.deepEqual(api.calls.map((c) => c.slice(1)), [["k2", true, "rotina"], ["m1", true, "remedio"]]);
    assert.deepEqual(p._chatState().messages[0].actions.map((a) => a.state), ["done", "done", "done"]);
    await p._chatDoAll(7); // a message that is not there: nothing
    assert.equal(api.calls.length, 2);
  });

  it("1.220.1: a routine someone already did today: the card says so", async () => {
    const p = new Panel({ api: fakeApi({ setCheck: () => ({ moved: false, ja: true, by: "Ana" }) }) });
    p._setChat({ messages: [{ role: "ia", text: "", actions: [{ tipo: "feito", id: "k1", nome: "Regar", state: "todo" }] }] });
    await p._chatDo(0, 0);
    assert.deepEqual([p._chatState().messages[0].actions[0].state, p._chatState().messages[0].actions[0].note], ["done", "já estava feita hoje"]);
  });

  it("without a calendar to create, the card says why", async () => {
    const p = new Panel({ cal: null, api: fakeApi({ createEvent: () => ({}) }) });
    p._setChat({ messages: [{ role: "ia", text: "", actions: [{ tipo: "evento", titulo: "X", data: "2026-11-20", state: "todo" }] }] });
    await p._chatDo(0, 0);
    assert.deepEqual([p._chatState().messages[0].actions[0].state, p._chatState().messages[0].actions[0].note], ["failed", "Nenhum calendário para criar eventos."]);
  });
});

describe("chat: the microphone", () => {
  // each test with its own conversation: the Node 25 or newer has a sessionStorage of its own, kept between the panels of
  // the tests (the Node 22 of the GitHub has none, and each panel started empty)
  beforeEach(() => {
    const kept = {};
    globalThis.sessionStorage = { getItem: (k) => (k in kept ? kept[k] : null), setItem: (k, v) => (kept[k] = v) };
  });
  it("Pronto sends what was understood; too short or a failure says so", async () => {
    const api = fakeApi({ voiceText: () => ({ text: "o que tem hoje" }), call: () => ({ reply: "ok" }) });
    const p = new Panel({ api });
    p._chatRec = { stop: () => new Int16Array(16000) };
    p._setChat({ rec: "on" });
    await p._chatMic();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(p._chatState().messages[0].text, "o que tem hoje");
    assert.equal(p._chatState().rec, null);
    p._chatRec = { stop: () => new Int16Array(10) };
    p._setChat({ rec: "on" });
    await p._chatMic();
    assert.equal(p._chatState().error, "Não ouvi nada. Toque no microfone e fale.");
    const q = new Panel({ api: fakeApi({ voiceText: new Error("Sem fala para texto.") }) });
    q._chatRec = { stop: () => new Int16Array(16000) };
    q._setChat({ rec: "on" });
    await q._chatMic();
    assert.deepEqual([q._chatState().error, q._chatState().busy], ["Sem fala para texto.", false]);
    q._chatRec = null;
    q._setChat({ rec: "on" });
    await q._chatMic();
    assert.equal(q._chatState().rec, null, "on without a recorder: just off");
    q._setChat({ rec: "starting" });
    await q._chatMic();
    assert.equal(q._chatState().rec, "starting", "while it opens, a second tap does nothing");
  });

  it("1.105.0: Cancelar while listening: the microphone stops, nothing is transcribed or sent", async () => {
    const api = fakeApi({ voiceText: () => ({ text: "não era para ir" }) });
    const p = new Panel({ api });
    const rec = { cancel() { this.cancelled = true; }, stop: () => new Int16Array(16000) };
    p._chatRec = rec;
    p._setChat({ rec: "on", error: "antes" });
    p._chatMicCancel();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(rec.cancelled, true);
    assert.deepEqual([p._chatRec, p._chatState().rec, p._chatState().error, api.calls.length, p._chatState().messages.length], [null, null, "", 0, 0]);
    p._chatMicCancel(); // with nothing listening: nothing happens
    assert.equal(p._chatState().rec, null);
  });

  it("leaving the chat stops the microphone", () => {
    const p = new Panel();
    const rec = { cancel() { this.cancelled = true; } };
    p._chatRec = rec;
    p._setChat({ rec: "on" });
    p._chatStop();
    assert.deepEqual([rec.cancelled, p._chatRec, p._chatState().rec], [true, null, null]);
    p._chatStop();
    assert.equal(p._chatState().rec, null);
  });
});

describe("chat: the button, the window and what is kept", () => {
  const store = () => {
    const kept = {};
    globalThis.sessionStorage = { getItem: (k) => (k in kept ? kept[k] : null), setItem: (k, v) => (kept[k] = v) };
    return kept;
  };
  const ready = (o = {}) => Object.assign(new Panel(o), { _aiOn: () => true, _ai: { ready: true }, _voice: { ready: true }, _isHaAndroid: () => false, renderRoot: { querySelector: () => null }, updateComplete: Promise.resolve() });

  it("the conversation is kept in this tab (the last 30 messages) and comes back; private mode does not break", () => {
    const kept = store();
    const p = new Panel();
    p._setChat({ messages: Array.from({ length: 34 }, (_, i) => ({ role: "user", text: `m${i}` })) });
    const saved = JSON.parse(kept["cronologia-conversa"]);
    assert.deepEqual([saved.length, saved[0].text, saved[29].text], [30, "m4", "m33"]);
    p._setChat({ draft: "oi" });
    assert.equal(JSON.parse(kept["cronologia-conversa"]).length, 30, "only the messages are kept, when they change");
    assert.deepEqual(new Panel()._chatState().messages.map((m) => m.text).slice(0, 2), ["m4", "m5"], "another opening of the app in this tab: the same conversation");
    kept["cronologia-conversa"] = '{"não":"lista"}';
    assert.deepEqual(new Panel()._chatState().messages, [], "something else kept there: an empty conversation");
    globalThis.sessionStorage = { getItem() { throw new Error("private"); }, setItem() { throw new Error("private"); } };
    const q = new Panel();
    assert.deepEqual(q._chatState().messages, []);
    assert.doesNotThrow(() => q._setChat({ messages: [{ role: "user", text: "oi" }] }));
    assert.equal(q._chatState().messages.length, 1);
    store();
  });

  it("Ctrl+V: a photo or a PDF goes like the clip, only with the Conversa open, free and not listening", () => {
    // o dono: "nas conversas não tem como o CTRL V anexar a foto que está no clipboard?"
    store();
    const p = ready();
    const added = [];
    p._chatAddFiles = (l) => added.push(l.map((f) => f.name));
    const ouvidos = [];
    const add = globalThis.document.addEventListener;
    globalThis.document.addEventListener = (tipo, fn) => ouvidos.push([tipo, fn]);
    try {
      p._openChat();
      p._openChat();
    } finally {
      globalThis.document.addEventListener = add;
    }
    assert.deepEqual(ouvidos.map((o) => o[0]), ["paste", "keydown"], "one of each, once");
    // o F3 de novo fecha a Conversa, pelo mesmo _closeSheet do X (o dono: "quando aperto f3 de novo ele não fecha a conversa")
    let fechou = 0;
    const fechar = p._closeSheet;
    p._closeSheet = () => fechou++;
    const f3 = (o = {}) => { const e = { key: "F3", n: 0, preventDefault() { this.n++; }, stopPropagation() { this.n++; }, ...o }; p._f3(e); return e.n; };
    assert.deepEqual([{ key: "F2" }, { shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { repeat: true }, { defaultPrevented: true }].map(f3), [0, 0, 0, 0, 0, 0, 0]);
    assert.deepEqual([f3(), fechou], [2, 1], "open: closes, like its X");
    p._closeSheet = fechar;
    const ev = () => ({ clipboardData: { files: [{ name: "image.png", type: "image/png" }] }, preventDefault() {} });
    p._colar(ev());
    assert.deepEqual(added, [["image.png"]]);
    p._setChat({ busy: true });
    p._colar(ev());
    p._setChat({ busy: false, rec: "on" });
    p._colar(ev());
    p._setChat({ rec: null });
    p._colar({ clipboardData: { files: [] }, preventDefault() {} });
    p._sheet = null;
    p._colar(ev());
    assert.deepEqual([f3(), fechou], [0, 1], "closed: the F3 is the teclas.js's (it opens the Conversa)");
    assert.equal(added.length, 1, "busy, listening, only a text or the Conversa closed: nothing");
  });

  it("the button beside the microphone only with Usar IA on and an AI ready; it opens the window", async () => {
    store();
    const p = ready();
    assert.equal(new Panel()._aiOn, undefined);
    assert.equal(Object.assign(new Panel(), { _aiOn: () => false, _ai: { ready: true } })._renderChatBtn(), nothing);
    assert.equal(Object.assign(new Panel(), { _aiOn: () => true, _ai: null })._renderChatBtn(), nothing);
    assert.equal(Object.assign(new Panel(), { _aiOn: () => true, _ai: { ready: false } })._renderChatBtn(), nothing);
    const btn = p._renderChatBtn();
    // the round button with the name beside the icon (shown on a computer, the PADROES.md): «Conversar»; the aria-label says more
    assert.deepEqual(labels(btn), ["Conversar"]);
    assert.match(render(btn).html, /aria-label="Conversar com a IA"/);
    // on a computer (a mouse), the box takes the focus; on a phone the keyboard does not jump up
    const ta = { focused: 0, focus() { this.focused++; } };
    p.renderRoot = { querySelector: (q) => (q === ".chat-input textarea" ? ta : null) };
    globalThis.window.matchMedia = (q) => ({ matches: /pointer: fine/.test(q) });
    click(btn, "Conversar com a IA");
    await p.updateComplete;
    assert.deepEqual([p._sheet, p._chatScroll, ta.focused], ["chat", true, 1]);
    globalThis.window.matchMedia = () => ({ matches: false });
    p._openChat();
    await p.updateComplete;
    assert.equal(ta.focused, 1, "a phone: no focus");
    p.renderRoot = { querySelector: () => null };
    p._openChat(); // the box is not drawn yet: no error
    await p.updateComplete;
    delete globalThis.window.matchMedia;
    p._openChat();
    await p.updateComplete;
    assert.equal(ta.focused, 1);
  });

  it("the window: the 6 questions, the draft, Nova conversa, the X, and the microphone only where the browser has one", () => {
    store();
    const p = ready();
    Object.defineProperty(globalThis, "navigator", { value: { mediaDevices: { getUserMedia() {} } }, configurable: true });
    let v = p._renderChatSheet();
    assert.ok(labels(v).includes("Falar"), "a fala para texto ready and a microphone: Falar");
    assert.equal((render(v).html.match(/class="pick"/g) || []).length, 6, "the 6 ready questions");
    fire(v, "Mensagem para a IA", "input", { target: { value: "o que tem hoje" } });
    assert.equal(p._chatState().draft, "o que tem hoje");
    p._setChat({ messages: [{ role: "user", text: "oi" }], error: "falhou", draft: "" });
    v = p._renderChatSheet();
    click(v, "Nova conversa");
    assert.deepEqual([p._chatState().messages, p._chatState().error], [[], ""]);
    const n = p.updates;
    click(p._renderChatSheet(), "Editar perguntas"); // the panel of the questions asks the app to draw again
    assert.ok(p.updates > n);
    click(p._renderChatSheet(), "Pronto");
    p._sheet = "chat";
    click(p._renderChatSheet(), "Fechar");
    assert.equal(p._sheet, null);
    // no microphone in this browser (http): no Falar, the box only sends
    Object.defineProperty(globalThis, "navigator", { value: {}, configurable: true });
    assert.ok(!labels(p._renderChatSheet()).includes("Falar"));
    p._voice = null;
    assert.ok(!labels(p._renderChatSheet()).includes("Falar"));
  });

  it("the microphone of the window: listening, Pronto and Cancelar reach the app", async () => {
    store();
    const p = ready();
    Object.defineProperty(globalThis, "navigator", { value: { mediaDevices: { getUserMedia() {} } }, configurable: true });
    const got = [];
    p._chatMic = () => got.push("mic");
    p._chatMicCancel = () => got.push("cancel");
    p._chatSend = (t) => got.push(["send", t]);
    p._chatDo = (k, j) => got.push(["do", k, j]);
    p._chatDoAll = (k) => got.push(["all", k]);
    p._setChat({ rec: "on" });
    const v = p._renderChatSheet();
    click(v, "Pronto: enviar o que falei");
    click(v, "Cancelar: não enviar o que falei");
    assert.deepEqual(got, ["mic", "cancel"]);
    p._setChat({ rec: null, draft: "oi", messages: [{ role: "ia", text: "", actions: [{ label: "A", state: "todo" }, { label: "B", state: "todo" }] }] });
    const w = p._renderChatSheet();
    fire(w, "Mensagem para a IA", "keydown", { key: "Enter", preventDefault() {} });
    click(w, "Fazer todas (2)");
    controls(w).filter((c) => c.text === "Fazer")[1].on.click();
    assert.deepEqual(got.slice(2), [["send", "oi"], ["all", 0], ["do", 0, 1]]);
  });
});

describe("chat: the clip (Tirar foto, Escolher fotos, Escolher arquivo)", () => {
  /** A page where the app creates the hidden <input type=file>: what it was given and its change listener. */
  const page = () => {
    const made = [];
    globalThis.document = {
      ...globalThis.document,
      createElement: (tag) => {
        const el = { tag, style: {}, files: [], clicked: 0, removed: 0, on: {}, addEventListener(t, fn) { this.on[t] = fn; }, click() { this.clicked++; }, remove() { this.removed++; } };
        made.push(el);
        return el;
      },
      body: { appended: [], appendChild(el) { this.appended.push(el); } },
    };
    return made;
  };
  const panel = (android = false) => Object.assign(new Panel(), { _isHaAndroid: () => android, cams: [], _openCamera(o) { this.cams.push(o); } });

  it("Tirar foto opens the camera of the app, for the Conversa", () => {
    const p = panel();
    p._chatAttach("camera");
    assert.deepEqual(p.cams, [{ chat: true }]);
  });

  it("Escolher fotos: the gallery, several at once (one at a time in the Home Assistant app on Android); Escolher arquivo: a photo or a PDF", () => {
    const made = page();
    const p = panel();
    const added = [];
    p._chatAddFiles = (l) => added.push(l);
    p._chatAttach("fotos");
    const inp = made[0];
    assert.deepEqual([inp.tag, inp.type, inp.accept, inp.multiple, inp.style.display, inp.clicked], ["input", "file", "image/*", true, "none", 1]);
    assert.deepEqual(globalThis.document.body.appended, [inp]);
    inp.files = [{ name: "a.jpg" }, { name: "b.jpg" }];
    inp.on.change();
    assert.deepEqual([inp.removed, added], [1, [[{ name: "a.jpg" }, { name: "b.jpg" }]]]);
    panel(true)._chatAttach("fotos");
    assert.equal(made[1].multiple, false, "the Home Assistant app on Android drops what multiple chose");
    p._chatAttach("arquivo");
    assert.deepEqual([made[2].accept, made[2].multiple], ["image/*,application/pdf", true], "Escolher arquivo: several at once too");
    made[2].files = null;
    made[2].on.change();
    assert.deepEqual([made[2].removed, added.length], [1, 1], "nothing chosen: the field leaves the page and nothing is added");
  });

  it("the files chosen go to the conversation, with what could not be read said; the photos of the camera too", async () => {
    const p = panel();
    p._setChat({ files: [{ nome: "nota.pdf", pdf: true }] });
    await p._chatAddFiles([{ name: "planilha.xlsx", type: "application/vnd.ms-excel", size: 10 }]);
    assert.deepEqual(p._chatState().files.map((f) => f.nome), ["nota.pdf"]);
    assert.match(p._chatState().error, /foto ou.*PDF|PDF/i);
    assert.equal(p._chatScroll, true);
    // the camera (Pronto): the photos join the PDF, numbered, up to 6; the Conversa opens if it was closed
    p._openChat = function () { this.opened = (this.opened || 0) + 1; };
    p._chatAddShots([{ data: "AAA", url: "blob:1" }, { data: "BBB", url: "blob:2", mime: "image/png" }]);
    assert.deepEqual(p._chatState().files, [{ nome: "nota.pdf", pdf: true }, { nome: "Foto 2.jpg", pdf: false, mime: "image/jpeg", data: "AAA", url: "blob:1" }, { nome: "Foto 3.jpg", pdf: false, mime: "image/png", data: "BBB", url: "blob:2" }]);
    assert.deepEqual([p._chatState().error, p.opened], ["", 1]);
    p._sheet = "chat";
    p._chatAddShots([{ data: "C" }, { data: "D" }, { data: "E" }, { data: "F" }]);
    assert.deepEqual([p._chatState().files.map((f) => f.nome), p.opened], [["nota.pdf", "Foto 2.jpg", "Foto 3.jpg", "Foto 4.jpg", "Foto 5.jpg", "Foto 6.jpg"], 1], "6 at most; already in the Conversa: it stays");
    assert.equal(p._chatState().error, "Até 6 arquivos por mensagem.");
    // ✕ on a file of the window takes it out
    Object.assign(p, { _voice: null, _aiOn: () => true });
    click(p._renderChatSheet(), "Tirar Foto 3.jpg");
    assert.deepEqual(p._chatState().files.map((f) => f.nome), ["nota.pdf", "Foto 2.jpg", "Foto 4.jpg", "Foto 5.jpg", "Foto 6.jpg"]);
    const before = p.cams.length;
    click(p._renderChatSheet(), "Anexar");
    click(p._renderChatSheet(), "Tirar foto");
    assert.equal(p.cams.length, before + 1, "the clip of the window reaches the app");
  });
});

describe("chat: starting to listen, and the newest message in view", () => {
  it("the microphone opens (starting, then on) and stops alone at the limit; blocked, it says why", async () => {
    const start = Recorder.prototype.start;
    const cancel = Recorder.prototype.cancel;
    const cancelled = [];
    Recorder.prototype.cancel = function () { cancelled.push(this); };
    const seen = [];
    Recorder.prototype.start = async function () { seen.push(this); };
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const p = new Panel({ api: fakeApi({ voiceText: () => ({ text: "" }) }) });
      const going = p._chatMic();
      assert.equal(p._chatState().rec, "starting");
      await going;
      assert.deepEqual([p._chatState().rec, p._chatRec === seen[0]], ["on", true]);
      // at the limit of a recording, it finishes by itself (as a tap on Pronto)
      let auto = 0;
      p._chatRec = { stop: () => (auto++, new Int16Array(10)) };
      mock.timers.tick(VOICE_MAX_S * 1000);
      assert.equal(auto, 1);
      // the person left while the microphone was opening: this recorder is dropped
      const q = new Panel();
      Recorder.prototype.start = async function () { q._chatRec = null; };
      await q._chatMic();
      assert.equal(cancelled.length, 1);
      assert.notEqual(q._chatState().rec, "on");
      // the browser says no: the reason, in words
      const r = new Panel();
      Recorder.prototype.start = async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); };
      await r._chatMic();
      assert.deepEqual([r._chatState().rec, r._chatRec, r._chatState().error], [null, null, micError({ name: "NotAllowedError" })]);
      assert.equal(cancelled.length, 2);
    } finally {
      mock.timers.reset();
      Recorder.prototype.start = start;
      Recorder.prototype.cancel = cancel;
    }
  });

  it("after a draw, the Conversa scrolls to the newest message, once", () => {
    const p = new Panel();
    const log = { scrollTop: 0, scrollHeight: 900 };
    p.renderRoot = { querySelector: (q) => (q === ".chat-log" ? log : null) };
    p._chatScroll = true;
    p._chatAfterRender();
    assert.equal(log.scrollTop, 0, "another window open: nothing");
    p._sheet = "chat";
    p._chatAfterRender();
    assert.deepEqual([log.scrollTop, p._chatScroll], [900, false]);
    log.scrollHeight = 1500;
    p._chatAfterRender();
    assert.equal(log.scrollTop, 900, "only when something new was said");
    p._chatScroll = true;
    p.renderRoot = { querySelector: () => null };
    assert.doesNotThrow(() => p._chatAfterRender());
  });
});


describe("chat: every case of what goes to the AI", () => {
  it("the chores (done, skipped, late, of yesterday), the doses, the bills without a value, the placar with the prizes of each one and the Extrato, the catalog, the people, the tasks; on vacation; the calendar ahead", () => {
    const p = new Panel({
      view: { name: "calendar" },
      cursor: at(25),
      events: [ev("Feira", 26, 8, { allDay: true }), ev("Rotina", 26, 9, { kind: { kind: "rotina" } })],
      ix: {
        routines: [
          { key: "r1", summary: "Regar", done: { skipped: true }, period: "manha", time: "", who: "Ana", points: 5 },
          { key: "r2", summary: "Louça", late: 1 },
          { key: "r3", summary: "Lixo", yesterday: true, time: "20:00" },
        ],
        meds: [{ key: "m1", summary: "Insulina", time: "08:00", who: "Beto", dose: "10 UI", state: "tomado" }, { key: "m2", summary: "Vitamina D" }],
        maint: [{ summary: "Filtro", due: "2026-11-20", state: "perto" }],
        catalog: [
          { kind: "manutencao", summary: "Filtro", every: { n: 6, unit: "meses" }, next: "2026-11-20", late: true },
          { kind: "rotina", summary: "Camas", after: { n: 2, unit: "dias" }, period: "manha" },
          { kind: "rotina", summary: "Lixo", rrule: "FREQ=DAILY", time: "20:00" },
          { kind: "conta", summary: "Luz", value: "120.5" },
          { summary: "Sem tipo" },
        ],
        people: [{ name: "Ana" }, { name: "Rex", pet: true }],
      },
      bills: [{ title: "Luz", value: null, due: "2026-11-20", paid: false, overdue: true }, { title: "Paga", paid: true }],
      scoreOn: true,
      score: { rows: [{ name: "Ana", points: 3 }], current: { label: "esta semana", prizes: { Ana: "Sorvete" } }, log: [{ at: "2026-11-18T10:00:00", who: "Ana", points: "3", title: "Regar" }, {}] },
      todos: [{ summary: "Pão", listName: "Mercado", due: "2026-11-18T10:00:00", overdue: true }, { summary: "Banco", undated: true }, { summary: "Feita", done: true }],
      away: { from: "2026-11-15", to: "2026-11-22" },
      awayNow: true,
    });
    p._demerits = () => [{ title: "Toalha", points: 5 }];
    p._peopleCals = () => [{ cal: "calendar.casa", name: "Ana" }];
    p._user = { name: "Ana" };
    const c = p._chatContext();
    assert.equal(p.asked[0].getDate(), 25, "the calendar ahead: from the day on the screen");
    assert.match(c.tela, /^Calendário, no dia 25\/11; a família está de férias até 2026-11-22/);
    assert.deepEqual(c.agenda.map((e) => [e.titulo, e.inicio, e.de]), [["Feira", null, "Ana"]], "the routines stay apart; all day without a time");
    assert.deepEqual(c.rotinas.map((r) => [r.nome, r.feito, r.pulada, r.atrasada]), [["Regar", true, true, false], ["Louça", false, false, true], ["Lixo", false, false, true]]);
    assert.ok(c.rotinas[0].periodo, "the part of the day");
    assert.deepEqual(c.remedios[1], { id: "m2", nome: "Vitamina D", hora: null, quem: "", dose: "", estado: "" });
    assert.deepEqual(c.contas, [{ nome: "Luz", valor: null, vence: "2026-11-20", atrasada: true }]);
    assert.equal(c.recompensas.premio, "Ana: Sorvete");
    assert.deepEqual(c.recompensas.extrato, [{ quando: "2026-11-18 10:00", pessoa: "Ana", pontos: 3, o_que: "Regar" }, { quando: "", pessoa: "", pontos: 0, o_que: "" }]);
    assert.deepEqual(c.recompensas.demeritos, [{ nome: "Toalha", pontos: 5 }]);
    assert.match(c.cadastros[0].repete, /^a cada /);
    assert.match(c.cadastros[1].repete, /^volta .* depois de feita$/);
    assert.notEqual(c.cadastros[2].repete, "uma vez");
    assert.equal(c.cadastros[3].valor, 120.5);
    assert.deepEqual([c.cadastros[4].tipo, c.cadastros[4].repete], ["", "uma vez"]);
    assert.deepEqual(c.pessoas, [{ nome: "Ana", pet: false, calendario: "Casa" }, { nome: "Rex", pet: true, calendario: "" }]);
    assert.equal(c.eu, "Ana");
    assert.deepEqual(c.tarefas, [{ nome: "Pão", lista: "Mercado", prazo: "2026-11-18", atrasada: true }, { nome: "Banco", lista: "", prazo: null, atrasada: false }]);
    assert.equal(c.tarefas_total, 2);
  });

  it("with files, by POST, the names in the conversation; failing, the files come back to send again", async () => {
    const enviados = [];
    const api = fakeApi({ chat: (b) => (enviados.push(b), Promise.reject(new Error(""))) });
    const p = new Panel({ api });
    p._setChat({ files: [{ nome: "conta.pdf", data: "AAA", mime: "application/pdf" }] });
    await p._chatSend("Quanto é?");
    assert.deepEqual(enviados[0].files, [{ data: "AAA", mime: "application/pdf", nome: "conta.pdf" }]);
    assert.deepEqual(enviados[0].messages.at(-1), { role: "user", text: "Quanto é?", anexos: ["conta.pdf"] });
    const st = p._chatState();
    assert.equal(st.error, "A IA não respondeu. Tente de novo.");
    assert.equal(st.files.length, 1, "the file comes back");
    assert.ok(!st.messages.some((m) => m.text === "Quanto é?"), "and the message leaves, to be sent again");
  });
});

describe("what goes to the AI from a screen that has little", () => {
  class Pouco extends hostOf(ChatMixin) {
    constructor(o = {}) {
      super(fakeApi());
      this.o = o;
      this._now = NOW;
    }
    _view() {
      return { name: "home" };
    }
    _ix() {
      return this.o.ix || {};
    }
    _cal() {
      return null;
    }
    _events() {
      return this.o.events || null;
    }
    _defaultCal() {
      return null;
    }
  }
  it("no score, no tasks, no bills, no lists of the index: empty, not errors", () => {
    const c = new Pouco()._chatContext();
    assert.deepEqual([c.agenda, c.rotinas, c.remedios, c.contas, c.manutencao, c.placar, c.recompensas, c.cadastros, c.pessoas, c.tarefas, c.eu, c.criar], [[], [], [], [], [], [], null, [], [], [], "", false]);
    assert.match(c.tela, /^Agora/);
  });
  it("each thing with only its name: the empty fields of each", () => {
    const ix = {
      routines: [{ key: "r", summary: "Louça", done: { skipped: true } }],
      meds: [{ key: "m", summary: "Losartana" }],
      catalog: [{ summary: "Sem tipo" }, { kind: "rotina", summary: "Cama", after: { n: 2, unit: "dias" }, period: "manha" }, { kind: "rotina", summary: "Pilates", rrule: "FREQ=WEEKLY", value: 10 }],
      people: [{ name: "Rex", pet: true }],
    };
    const c = new Pouco({ ix, events: [{ summary: "", start: at(18, 10), end: at(18, 11), allDay: true, cal: "calendar.x", description: "a\n  b" }] })._chatContext();
    assert.deepEqual(c.rotinas[0], { id: "r", nome: "Louça", feito: true, pulada: true, periodo: "", hora: null, quem: "", pontos: 0, atrasada: false });
    assert.deepEqual(c.remedios[0], { id: "m", nome: "Losartana", hora: null, quem: "", dose: "", estado: "" });
    assert.deepEqual(c.cadastros.map((x) => [x.tipo, x.quando, x.repete, x.valor]), [["", "", "uma vez", null], ["rotina", "Manhã", "volta 2 dias depois de feita", null], ["rotina", "", c.cadastros[2].repete, 10]]);
    assert.notEqual(c.cadastros[2].repete, "uma vez");
    assert.deepEqual(c.agenda[0], { titulo: "", data: "2026-11-18", inicio: null, fim: null, calendario: "", de: "", local: "", notas: "a b" });
    assert.deepEqual(c.pessoas, [{ nome: "Rex", pet: true, calendario: "" }]);
  });
});

describe("the placar for the AI with little in it", () => {
  it("no rows, no label, a prize per person, extrato lines without fields; no current period", () => {
    let c = new Panel({ scoreOn: true, score: { current: { prizes: { Ana: "Sorvete", Beto: "Cinema" } }, log: [{}] } })._chatContext();
    assert.deepEqual(c.placar, []);
    assert.deepEqual(c.recompensas, { periodo: "", premio: "Ana: Sorvete · Beto: Cinema", extrato: [{ quando: "", pessoa: "", pontos: 0, o_que: "" }], demeritos: [] });
    c = new Panel({ scoreOn: true, score: {} })._chatContext();
    assert.deepEqual([c.recompensas.periodo, c.recompensas.premio, c.recompensas.extrato], ["", "", []]);
  });
});

describe("chat: the other answers", () => {
  it("busy: nothing sent; an answer without text or cards; a card of a dose with its time; a failure without a message", async () => {
    const api = fakeApi({ call: () => ({ actions: [{ tipo: "tomei", id: "m", nome: "Losartana", hora: "08:00" }, { tipo: "evento", titulo: "Viagem", data: "2026-12-20" }] }) });
    const p = new Panel({ api });
    p._setChat({ busy: true });
    await p._chatSend("oi");
    assert.equal(api.calls.length, 0, "one at a time");
    p._setChat({ busy: false, messages: [{ role: "ia", text: "", actions: [{ label: "Regar feita" }] }] });
    await p._chatSend("e agora?");
    assert.deepEqual(api.calls[0][2].messages[0], { role: "ia", text: "Regar feita" }, "a message with only cards goes as their names");
    const ia = p._chatState().messages.at(-1);
    assert.equal(ia.text, "");
    assert.deepEqual(ia.actions.map((a) => [a.label, a.icon]), [['Tomei "Losartana" (08:00)', "pill"], ['Marcar "Viagem" · 20/12', "calendar-plus"]]);
    const q = new Panel({ api: fakeApi({ call: new Error("") }) });
    await q._chatSend("oi");
    assert.equal(q._chatState().error, "A IA não respondeu. Tente de novo.");
    const r = new Panel({ api: fakeApi({ setCheck: new Error("") }) });
    r._setChat({ messages: [{ role: "ia", text: "", actions: [{ tipo: "feito", id: "k", nome: "Regar", state: "todo" }] }] });
    await r._chatDo(0, 0);
    assert.equal(r._chatState().messages[0].actions[0].note, "Não deu certo.");
    await r._chatDo(3, 0);
  });
});
