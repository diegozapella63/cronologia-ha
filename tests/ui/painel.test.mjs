// tests/ui: 1.94.0, the Tela cheia as the panel of the house (painel.js): what has a time goes to A seguir (the next
// time, everything at that minute, from every calendar and app) and Depois (the rest of today, then Amanhã cedo); what
// has no time goes to Tarefas do dia, by when (Atrasadas, the parts of the day, Qualquer hora, Contas a pagar); the
// placar under the tasks; the sheet of the MemorIA on the right. Names, medicines and bills invented.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { html, nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render, fakeApi, hostOf, controls, click, fire } from "../_lit.mjs";
import { TempoMixin } from "../../frontend/src/tempo-ui.js";
import { PainelMixin, painelPlan, periodsAhead, whatAt, cleanQuadro, cleanBlocos, cleanPedido, cleanTempo, buscaTarefas, quandoBusca, buscaPainel, quandoPainel, BUSCA_MAX, BUSCA_GRUPOS, BUSCA_POR_GRUPO, BUSCA_DIAS, PARTE_IC, CARTAO_IC, VIS_TIPOS, VIS_ALERTA, VIS_OK, visSegs, visCor, visIniciais, visGrande, painelStyles } from "../../frontend/src/painel.js";
import { ICONS } from "../../frontend/src/icons.js";
import { MemoriaMixin, memoKey, MEMO_BACK_MS } from "../../frontend/src/memoria-card.js";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TasksMixin } from "../../frontend/src/tasks.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";
import { BuscaMixin } from "../../frontend/src/busca.js";

const NOW = at(2026, 11, 17, 17, 20);
const ev = (summary, h, m, h2, m2, over = {}) => ({ summary, cal: over.cal || "calendar.davi", uid: `u-${summary}`, start: at(2026, 11, over.day || 17, h, m), end: at(2026, 11, over.day || 17, h2, m2), allDay: false, kind: null, todo: null, ...over });
const iso = (h, m = 0, day = 17) => at(2026, 11, day, h, m).toISOString();
const dose = (summary, h, m, over = {}) => ({ key: `d|${summary}`, cal: "calendar.saude", summary, who: "Ana", dose: "1", time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, start: iso(h, m), allDay: false, taken: null, state: "depois", late_min: 0, ...over });
const chore = (summary, over = {}) => ({ key: `r|${summary}`, cal: "calendar.casa", kind: "rotina", summary, points: 10, period: "", time: "", after: null, late: 0, yesterday: false, done: null, part: null, who: "", ...over });
const todo = (summary, over = {}) => ({ key: `t|${summary}`, list: "todo.casa", uid: `t-${summary}`, summary, listName: "Casa", allDay: true, due: "2026-11-17", days: 0, overdue: false, done: false, undated: false, points: 0, ...over });
const maint = (summary, days, over = {}) => ({ key: `m|${summary}`, cal: "calendar.casa", uid: `m-${summary}`, summary, days, state: days < 0 ? "vencida" : "perto", due: "2026-11-17", canMove: true, points: 20, who: "", rooms: [], equips: [], ...over });
const bill = (title, due, over = {}) => ({ id: `b|${title}`, source: "gerencia", title, value: 245.9, due, paid: false, overdue: false, sub: "", ...over });

const EVENTS = [
  ev("Treino", 18, 0, 19, 30),
  ev("Dentista", 18, 0, 19, 0, { cal: "calendar.ana" }),
  ev("Reunião da escola", 19, 30, 20, 30, { cal: "calendar.familia" }),
  ev("Plantão", 16, 0, 18, 30),
  ev("Café da manhã", 7, 0, 8, 0),
  ev("Revisão do carro", 8, 30, 9, 30, { day: 18 }),
  ev("Viagem", 0, 0, 0, 0, { allDay: true, start: at(2026, 11, 17), end: at(2026, 11, 19) }),
  ev("Feito já", 21, 0, 22, 0),
];
const MEDS = [
  dose("Losartana", 8, 0, { state: "atrasado", late_min: 560 }),
  dose("Magnésio", 17, 15, { state: "agora", who: "Luna" }),
  dose("Vitamina D", 20, 0),
  dose("Ômega 3", 12, 0, { state: "tomado", taken: { at: iso(12, 5) } }),
  dose("Probiótico", 0, 0, { allDay: true, time: "" }),
];
const ROUTINES = [
  chore("Banheiro da manhã", { period: "manha" }),
  chore("Banheiro da tarde", { period: "tarde" }),
  chore("Louça", { period: "noite" }),
  chore("Lixo", { time: "21:30" }),
  chore("Camas"),
  chore("Plantas", { yesterday: true }),
  chore("Varrer", { done: { by: "Ana" } }),
];
const TODOS = [
  todo("Ração da Luna"),
  todo("Pagar o IPVA", { overdue: true, days: -2 }),
  todo("Ligar para o banco", { allDay: false, due: iso(19, 0) }),
  todo("Levar o lixo reciclável", { allDay: false, due: iso(9, 0, 18), days: 1 }),
  todo("Sem prazo", { undated: true }),
];
const MAINT = [maint("Filtro do ar", 0), maint("Calhas", -3), maint("Caixa d'água", 12)];
const BILLS = [bill("Conta de luz", "2026-11-17"), bill("Internet", "2026-11-15", { overdue: true }), bill("Aluguel", "2026-11-25"), bill("Água", "2026-11-17", { paid: true })];
const plan = () => painelPlan({ events: EVENTS, meds: MEDS, routines: ROUTINES, maint: MAINT, todos: TODOS, bills: BILLS, now: NOW, isDone: (e) => e.summary === "Feito já" });
const names = (list) => list.map((x) => x.ref.summary);

describe("1.127.0: buscaTarefas and quandoBusca", () => {
  const ix = {
    catalog: [
      { kind: "rotina", summary: "Trocar a toalha", next: "2026-12-10", time: "", cal: "calendar.casa", uid: "r1", who: "Ana" },
      { kind: "manutencao", summary: "Trocar o filtro", next: "2026-12-01", time: "08:00", cal: "calendar.casa", uid: "m1", who: "Beto" },
      { kind: "remedio", summary: "Vitamina D", next: "2026-11-29", time: "20:00", cal: "calendar.ana", uid: "v2", who: "Ana", dose: "1" },
      { kind: "remedio", summary: "Vitamina D", next: "2026-11-29", time: "08:00", cal: "calendar.ana", uid: "v1", who: "Ana", dose: "1" },
      { kind: "conta", summary: "Água", next: "2026-11-20", time: "", cal: "calendar.contas", uid: "c1", late: true },
    ],
    todos: { items: [
      { key: "todo.casa|t1", summary: "Trocar a lâmpada", due: "2026-11-29", allDay: true, listName: "Casa" },
      { key: "todo.casa|t2", summary: "Trocar o tapete", done: true, due: "2026-11-28", allDay: true },
      { key: "todo.casa|t3", summary: "Trocar a cortina", allDay: true },
    ] },
  };
  it("needs two letters, ignores accents and case", () => {
    assert.equal(buscaTarefas(ix, "t"), null);
    assert.equal(buscaTarefas(ix, " "), null);
    assert.deepEqual(buscaTarefas(ix, "AGUA").lista.map((x) => x.ref.summary), ["Água"]);
  });
  it("models and open tasks, by the next date, the undated last, the done out", () => {
    const r = buscaTarefas(ix, "trocar");
    assert.deepEqual(r.lista.map((x) => x.ref.summary), ["Trocar a lâmpada", "Trocar o filtro", "Trocar a toalha", "Trocar a cortina"]);
    assert.equal(r.total, 4);
    assert.equal(r.lista[0].kind, "tarefa");
    assert.equal(r.lista[1].time, "08:00");
  });
  it("a medicine once, at its first time", () => {
    const r = buscaTarefas(ix, "vitamina");
    assert.equal(r.lista.length, 1);
    assert.equal(r.lista[0].time, "08:00");
  });
  it("cuts at the most", () => {
    const many = { catalog: Array.from({ length: BUSCA_MAX + 3 }, (_, i) => ({ kind: "rotina", summary: `Regar ${i}`, next: "2026-12-01", cal: "c", uid: `u${i}` })) };
    const r = buscaTarefas(many, "regar");
    assert.equal(r.lista.length, BUSCA_MAX);
    assert.equal(r.total, BUSCA_MAX + 3);
    assert.equal(buscaTarefas(null, "regar").total, 0);
  });
  it("says when", () => {
    const now = new Date(2026, 10, 28, 19, 0);
    assert.equal(quandoBusca({ when: "" }, now), "sem data");
    assert.equal(quandoBusca({ when: "2026-11-28", time: "21:00" }, now), "hoje às 21:00");
    assert.equal(quandoBusca({ when: "2026-11-29", time: "" }, now), "amanhã");
    assert.equal(quandoBusca({ when: "2026-11-27", time: "" }, now), "venceu ontem");
    assert.equal(quandoBusca({ when: "2026-11-20", time: "" }, now), "venceu há 8 dias");
    assert.equal(quandoBusca({ when: "2026-11-28", time: "", late: true }, now), "venceu hoje");
    assert.equal(quandoBusca({ when: "2026-12-03", time: "08:00" }, now), "qui, 3 dez às 08:00");
  });
});

// 1.149.0 (o dono: "colocar ao lado do pedir algo o buscar, ele deve buscar na tela inteira o que digitado, daí sai o
// buscar dali onde está"; "pode considerar do memoria"): the Procurar of the top looks in everything the panel shows and
// what is to come, grouped by kind. Dates fixed (now: Saturday, 28 Nov 2026, 19:00); names and values invented.
describe("1.149.0: buscaPainel and quandoPainel", () => {
  const now = new Date(2026, 10, 28, 19, 0);
  const evt = (summary, start, end, over = {}) => ({ summary, cal: "calendar.ana", uid: `u-${summary}`, start, end, allDay: false, kind: null, todo: null, location: "", ...over });
  const d = (day, h = 0, m = 0, month = 10) => new Date(2026, month, day, h, m);
  const memo = (inicio, over = {}) => ({ inicio, agora: false, ontem: false, amanha: false, bloco: "Diário", bloco_id: "b1", cor: "lilas", titulo: "Noite", texto: "", tipo: "trecho", outros: 0, ...over });
  const ix = {
    catalog: [
      { kind: "rotina", summary: "Trocar a toalha", next: "2026-12-10", time: "", cal: "calendar.casa", uid: "r1", who: "Ana" },
      { kind: "manutencao", summary: "Trocar o filtro", next: "2026-12-01", time: "08:00", cal: "calendar.casa", uid: "m1" },
      { kind: "remedio", summary: "Vitamina D", next: "2026-11-29", time: "08:00", cal: "calendar.ana", uid: "v1", who: "Ana", dose: "1" },
    ],
    todos: { items: [{ key: "todo.casa|t1", summary: "Trocar a lâmpada", due: "2026-11-29", allDay: true, listName: "Casa" }] },
    events: [
      evt("Troca de turno", d(30, 10), d(30, 11)),
      evt("Troca de turno", d(7, 10, 0, 11), d(7, 11, 0, 11), { rid: "2" }), // the same weekly one: only the next
      evt("Treino de troca", d(28, 18, 30), d(28, 19, 30)),
      evt("Viagem da troca", d(27), d(30), { allDay: true }),
      evt("Jantar", d(2, 20, 0, 11), d(2, 22, 0, 11), { location: "Rua da Troca, 12" }),
      evt("Troca que já foi", d(28, 10), d(28, 11)),
      evt("Trocar a toalha", d(10, 0, 0, 11), d(11, 0, 0, 11), { allDay: true, kind: { kind: "rotina" } }),
      evt("Trocar a lâmpada", d(29), d(30), { allDay: true, todo: { key: "t1" } }),
      evt("Troca do gás", d(30), d(1, 0, 0, 11), { allDay: true, gerencia: { id: 7 } }),
      evt("Troca movida", d(29, 9), d(29, 10), { movedDone: { day: "2026-11-27" } }),
    ],
    gerencia: {
      contas: [
        { id: 7, descricao: "Troca do gás", valor: 120, vencimento: "2026-11-30", pago: false },
        { id: 8, descricao: "Troca paga", valor: 50, vencimento: "2026-11-30", pago: true },
      ],
    },
    memo: [
      memo("18:00", { agora: true, fim: "20:00", texto: "Noite\n☐ **Trocar** a roupa de cama\n☑ Ler" }),
      memo("07:00", { amanha: true, titulo: "", bloco: "Cozinha", bloco_id: "b2", texto: "{azul:Trocar} o pano de prato" }),
      memo("12:00", { amanha: true, titulo: "Almoço", texto: "Arroz e feijão" }),
    ],
  };
  it("needs two letters, like the search of before", () => {
    assert.equal(buscaPainel(ix, "t", now), null);
    assert.equal(buscaPainel(ix, "  ", now), null);
    assert.equal(buscaPainel(null, "troca", now).total, 0);
  });
  it("everything of the screen and what is to come, by kind, in the order of BUSCA_GRUPOS", () => {
    assert.deepEqual(BUSCA_GRUPOS.map(([, n]) => n), ["Compromissos", "Remédios", "Rotinas", "Manutenções", "Contas", "Tarefas", "Anotações", "Deméritos"]);
    const r = buscaPainel(ix, "TROCA", now);
    assert.deepEqual(r.grupos.map((g) => g.nome), ["Compromissos", "Rotinas", "Manutenções", "Contas", "Tarefas", "Anotações"]);
    const of = (k) => r.grupos.find((g) => g.kind === k).lista;
    // the appointments: going on now first, then by the day and the time; a weekly one once (the next); the place counts;
    // not the ones over, nor the models, the tasks, the bills or the routines done (they come from their own lists)
    assert.deepEqual(of("evento").map((x) => x.ref.summary), ["Viagem da troca", "Treino de troca", "Troca de turno", "Jantar"]);
    assert.deepEqual(of("evento").map((x) => [x.when, x.time, !!x.agora]), [["2026-11-28", "", true], ["2026-11-28", "18:30", true], ["2026-11-30", "10:00", false], ["2026-12-02", "20:00", false]]);
    assert.deepEqual(of("conta").map((x) => x.ref.summary), ["Troca do gás"], "the GerencIA ones not paid");
    assert.equal(of("conta")[0].gerencia.id, 7);
    assert.deepEqual(of("tarefa").map((x) => x.ref.summary), ["Trocar a lâmpada"]);
    assert.deepEqual(of("rotina").map((x) => x.ref.summary), ["Trocar a toalha"]);
    // the sheets of the MemorIA: the title (or the block) and the line where it is, without the marks
    const notas = of("anotacao");
    assert.deepEqual(notas.map((x) => [x.ref.summary, x.ref.bloco, x.ref.linha, x.when, x.time, !!x.agora]), [
      ["Noite", "Diário", "Trocar a roupa de cama", "2026-11-28", "18:00", true],
      ["Cozinha", "Cozinha", "Trocar o pano de prato", "2026-11-29", "07:00", false],
    ]);
    assert.equal(notas[1].ref.key, "memo|b2|07:00|1");
    assert.equal(notas[0].ref.trecho, ix.memo[0], "the sheet itself, to open it");
    assert.equal(r.total, 10);
  });
  it("a sheet found by its title or its block: no line of the text", () => {
    const r = buscaPainel(ix, "almoço", now);
    assert.deepEqual(r.grupos.map((g) => g.nome), ["Anotações"]);
    assert.equal(r.grupos[0].lista[0].ref.linha, "", "the title is not said twice");
    assert.equal(buscaPainel(ix, "cozinha", now).grupos[0].lista[0].ref.linha, "");
    assert.equal(buscaPainel({ memo: [memo("09:00", { titulo: "", bloco: "", texto: "Folha solta" })] }, "solta", now).grupos[0].lista[0].ref.summary, "Folha");
    assert.equal(buscaPainel({ memo: [null, memo("09:00", { titulo: undefined, bloco: undefined, texto: undefined })] }, "solta", now).total, 0);
  });
  it("up to BUSCA_POR_GRUPO in each kind, and how many there are", () => {
    const many = { catalog: Array.from({ length: BUSCA_POR_GRUPO + 2 }, (_, i) => ({ kind: "rotina", summary: `Regar ${i}`, next: `2026-12-0${i + 1}`, cal: "c", uid: `u${i}` })) };
    const g = buscaPainel(many, "regar", now).grupos[0];
    assert.equal(g.lista.length, BUSCA_POR_GRUPO);
    assert.equal(g.total, BUSCA_POR_GRUPO + 2);
    assert.equal(g.lista[0].ref.summary, "Regar 0", "the nearest first");
    assert.equal(BUSCA_DIAS, 90);
  });
  it("says when: now (until when), today, tomorrow, the day; a bill, when it falls due", () => {
    const r = buscaPainel(ix, "troca", now);
    const q = (k, i = 0) => quandoPainel(r.grupos.find((g) => g.kind === k).lista[i], now);
    assert.equal(q("evento", 0), "até 29 nov", "a trip of some days: until its last day");
    assert.equal(q("evento", 1), "agora, até 19:30");
    assert.equal(q("evento", 2), "seg, 30 nov às 10:00");
    assert.equal(quandoPainel({ kind: "evento", agora: true, ref: evt("Feira", d(28), d(29), { allDay: true }) }, now), "hoje");
    assert.equal(quandoPainel({ kind: "evento", agora: true, ref: evt("Plantão", d(28, 6), d(28, 20)) }, now), "hoje", "12 hours or more: the day");
    assert.equal(q("anotacao", 0), "agora, até 20:00");
    assert.equal(q("anotacao", 1), "amanhã às 07:00");
    assert.equal(quandoPainel({ kind: "anotacao", agora: true, ref: {} }, now), "agora");
    assert.equal(quandoPainel({ kind: "anotacao", agora: false, when: "2026-11-28", time: "21:00", ref: {} }, now), "hoje às 21:00");
    const conta = (when, late = false) => quandoPainel({ kind: "conta", when, time: "", late, ref: {} }, now);
    assert.equal(conta("2026-11-30"), "vence seg, 30 nov");
    assert.equal(conta("2026-11-28"), "vence hoje");
    assert.equal(conta("2026-11-29"), "vence amanhã");
    assert.equal(conta("2026-11-27"), "venceu ontem");
    assert.equal(conta("2026-11-20"), "venceu há 8 dias");
    assert.equal(conta("2026-11-28", true), "venceu");
    assert.equal(conta(""), "sem data");
    assert.equal(q("tarefa"), "amanhã");
    assert.equal(q("manutencao"), "ter, 1 dez às 08:00");
  });
});

describe("painelPlan", () => {
  it("A seguir: the next time and everything at that minute, from every calendar", () => {
    const p = plan();
    assert.deepEqual(names(p.next), ["Treino", "Dentista"]);
    assert.equal(whatAt(p.next), "2 compromissos");
  });
  it("Depois: the rest of today in order, of every kind; Amanhã cedo: tomorrow before noon", () => {
    const p = plan();
    assert.deepEqual(names(p.later), ["Ligar para o banco", "Reunião da escola", "Vitamina D", "Lixo"]);
    assert.deepEqual(names(p.soon), ["Revisão do carro", "Levar o lixo reciclável"]);
  });
  it("Agora: what goes on and the dose whose time came; not what is over or done", () => {
    const p = plan();
    assert.deepEqual(names(p.current), ["Magnésio", "Plantão"], "o remédio da hora primeiro");
    for (const x of [...p.next, ...p.later, ...p.current]) assert.ok(!["Café da manhã", "Feito já", "Ômega 3", "Varrer"].includes(x.ref.summary));
    assert.deepEqual(p.allDay.map((e) => e.summary), ["Viagem"]);
  });
  it("Tarefas do dia: late, the part of the day of now and the next, any time; the bills not paid, up to 3 days", () => {
    const p = plan();
    assert.deepEqual(names(p.late), ["Losartana", "Banheiro da manhã", "Plantas", "Pagar o IPVA", "Calhas"]);
    assert.deepEqual(names(p.groups.tarde), ["Banheiro da tarde"]);
    assert.deepEqual(names(p.groups.noite), ["Louça"]);
    assert.deepEqual(names(p.groups.dia), ["Probiótico", "Camas", "Ração da Luna", "Filtro do ar"]);
    assert.deepEqual(p.contas.map((b) => b.title), ["Conta de luz", "Internet"]);
  });
  it("1.180.0: a bill with the day I will pay shows on that day, not before", () => {
    const bills = [bill("Conta de luz", "2026-11-17", { plan: "2026-11-19" }), bill("Aluguel", "2026-11-25", { plan: "2026-11-17" }), bill("Gás", "2026-11-30")];
    assert.deepEqual(painelPlan({ bills, now: NOW }).contas.map((b) => b.title), ["Aluguel"]);
  });
  it("nothing: nothing anywhere", () => {
    const p = painelPlan({ now: NOW });
    assert.deepEqual([p.next, p.later, p.current, p.late, p.contas], [[], [], [], [], []]);
  });
});

describe("periodsAhead and whatAt", () => {
  it("the part of the day of now (until when, how long is left) and the next ones", () => {
    const [t, n] = periodsAhead(at(2026, 11, 17, 14, 20));
    assert.deepEqual([t.id, t.now, t.end, t.left], ["tarde", true, "18:00", 220 * 60000]);
    assert.deepEqual([n.id, n.now, n.span], ["noite", false, "18:00 às 24:00"]);
    assert.deepEqual(periodsAhead(at(2026, 11, 17, 9)).map((x) => x.id), ["manha", "tarde", "noite"]);
    const [night] = periodsAhead(at(2026, 11, 17, 2));
    assert.deepEqual([night.id, night.end], ["noite", "05:00"]);
  });
  it("what is at a time, in words", () => {
    assert.equal(whatAt([{ kind: "remedio" }]), "1 remédio");
    assert.equal(whatAt([{ kind: "evento" }, { kind: "remedio" }]), "2 itens");
  });
});

class App extends hostOf(PainelMixin, TempoMixin, TasksMixin, RewardsMixin, ModelsMixin, BuscaMixin) {
  constructor() {
    super(fakeApi());
    this._home = { meds: MEDS, routines: ROUTINES, bills: [], maint: MAINT, checks: {}, people: [{ name: "Luna", pet: true }], caregivers: [], gerencia: { ligado: false, contas: [] }, score: { enabled: true, participants: ["Ana", "Davi"], rows: [], entries: [] } };
    this._now = NOW.getTime();
    this._dark = true;
    this._user = { person: "Ana" };
  }
  _todos() {
    return { items: TODOS };
  }
  // 1.149.0: the appointments the Procurar of the top asks for, and what a tap opens
  _events(a, b) {
    this.eventsAsked = [a, b];
    return EVENTS;
  }
  _openEvent(e) {
    this.opened = e;
  }
  _openIndexItem(it) {
    this.openedItem = it;
  }
  _billsList() {
    return BILLS;
  }
  _cals() {
    return [];
  }
  _cal(id) {
    return { "calendar.davi": { name: "Pessoal (Davi)" }, "calendar.ana": { name: "Pessoal (Ana)" }, "calendar.familia": { name: "Família" } }[id] || null;
  }
  _colorOfEvent() {
    return { id: "verde", fill: "#8BD45F", ink: "#3F7A17" };
  }
  _checkOf(e) {
    return e.summary === "Feito já";
  }
  _clock() {
    return html`<svg></svg>`;
  }
  _ticket(e, o) {
    return html`<div class="hero-ev ticket">${o.label} ${e.summary}</div>`;
  }
}

describe("the panel on the screen", () => {
  const view = () => new App()._renderPainel({ head: html`<h1>Hoje</h1>`, events: EVENTS, memo: html`<div class="panel memo">Folha</div>`, placar: html`<div class="panel board" id="placar-agora">Placar</div>` });
  it("Acontecendo agora first (1.97.0), then A seguir with both at 18:00; Depois in order with the times", () => {
    const t = text(view());
    const i = (s) => t.indexOf(s);
    assert.ok(i("Acontecendo agora") >= 0 && i("Acontecendo agora") < i("A seguir") && i("A seguir") < i("Depois"), "Acontecendo agora first");
    assert.ok(i("A seguir") < i("Treino") && i("Treino") < i("Dentista") && i("Dentista") < i("Depois"), "both at 18:00 in A seguir");
    assert.match(t, /18:00\s*2 compromissos/);
    assert.ok(i("Ligar para o banco") < i("Reunião da escola") && i("Reunião da escola") < i("Vitamina D") && i("Vitamina D") < i("Lixo"));
    assert.ok(i("Amanhã cedo") < i("Revisão do carro"));
    assert.match(t, /O dia todo[\s\S]*Viagem/);
  });
  it("Tarefas do dia by when, the bills last; 1.180.0: the placar under Depois, on the left; the sheet on the right", () => {
    const h = render(view()).html;
    const t = text(view());
    const i = (s) => t.indexOf(s);
    assert.ok(i("Tarefas do dia") < i("Atrasadas") && i("Atrasadas") < i("Tarde") && i("Tarde") < i("Noite") && i("Noite") < i("Qualquer hora") && i("Qualquer hora") < i("Contas a pagar"));
    assert.ok(i("Depois") < i("Placar") && i("Placar") < i("Tarefas do dia"), "the placar at the bottom of the left column");
    assert.ok(h.indexOf("placar-agora") < h.indexOf("pn-col pn-day") && h.indexOf("pn-split-h") < h.indexOf("placar-agora"), "after the divider of the left column");
    assert.match(t, /até 18:00 · faltam 40 min/);
    assert.match(t, /Conta de luz · R\$\s*245,90/);
    assert.match(t, /GerencIA/);
    assert.doesNotMatch(t, /Aluguel|Sem prazo|Caixa d'água|Varrer|Ômega 3/);
    assert.match(h, /class="full-cols pn-cols three"/);
    assert.ok(h.indexOf("pn-day") < h.indexOf("full-memo"), "the sheet on the right");
  });
  it("1.149.0: the Procurar left the Tarefas do dia for the top of the panel; with something written, the list under it", () => {
    const app = new App();
    app._home = { ...app._home, catalog: [{ kind: "rotina", summary: "Regar a horta", next: "2026-12-12", time: "", cal: "calendar.casa", uid: "h1", who: "Ana" }] };
    const h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.doesNotMatch(h, /pn-busca/, "no field in the Tarefas do dia");
    assert.match(text(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })), /Tarefas do dia[\s\S]*Atrasadas/);
    // the field: «Procurar», the lupa; the X only with something written; the list only while it is in use
    let campo = render(app._pnBuscaCampo()).html;
    assert.match(campo, /<form class="pn-busca\s+" role="search"/);
    assert.match(campo, /id="pn-busca-q" type="search"[^>]*placeholder="Procurar"/);
    assert.match(campo, /aria-label="Procurar na tela: compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos"/);
    assert.doesNotMatch(campo, /pn-busca-x|class="pn-achados"/);
    app._pnBusca = "h";
    campo = render(app._pnBuscaCampo()).html;
    assert.match(campo, /class="pn-busca tem"/);
    assert.match(campo, /class="pn-busca-x" tabindex="-1" aria-label="Limpar a busca"/);
    assert.doesNotMatch(campo, /class="pn-achados"/, "out of the field: the list closed, the text kept");
    app._pnBuscaAberta = true;
    assert.match(text(app._pnBuscaCampo()), /Escreva mais uma letra/);
    assert.match(render(app._pnBuscaCampo()).html, /aria-expanded="true"/);
    app._pnBusca = "horta";
    assert.match(text(app._pnBuscaCampo()), /Rotinas 1 Regar a horta Ana sáb, 12 dez/);
    assert.deepEqual(app.eventsAsked.map((x) => +x), [+at(2026, 11, 17), +at(2026, 11, 17 + 90)], "the appointments of today to 90 days ahead");
    app._pnBusca = "zzqq";
    // 1.221.0: a frase e o Limpar de toda busca (o BUSCA_NADA), sem uma lista vazia para o leitor de tela
    const nada = render(app._pnBuscaCampo()).html;
    assert.match(text(app._pnBuscaCampo()), /Nada com esse nome\. Tente outra palavra\. Limpar/);
    assert.doesNotMatch(nada, /role="listbox"|data-resultados/);
  });
  it("1.149.0: the found ones of every kind, each with when, and a tap opens its sheet", () => {
    const app = new App();
    app._home = {
      ...app._home,
      catalog: [
        { key: "c|luz", kind: "conta", summary: "Conta de luz", next: "2026-11-20", time: "", cal: "calendar.familia", uid: "c1", value: 245.9 },
        { key: "m|calha", kind: "manutencao", summary: "Limpar a calha", next: "2026-12-01", time: "", cal: "calendar.casa", uid: "m1", rooms: ["Quintal"] },
        { key: "r|vit", kind: "remedio", summary: "Vitamina D", next: "2026-11-17", time: "20:00", cal: "calendar.ana", uid: "v1", who: "Ana", dose: "1" },
      ],
      gerencia: { ligado: true, contas: [{ id: 9, descricao: "Internet fibra", valor: 99.9, vencimento: "2026-11-20", pago: false, categoria: "Casa" }] },
    };
    app._pnBuscaAberta = true;
    app._pnBusca = "dentista";
    let v = app._pnBuscaCampo();
    assert.match(text(v), /Compromissos 1 Dentista Pessoal \(Ana\) hoje às 18:00/);
    click(v, /^Dentista/);
    assert.equal(app.opened.summary, "Dentista", "an appointment: its sheet");
    assert.equal(app._pnBuscaAberta, false, "and the list closes");
    app._pnBuscaAberta = true;
    app._pnBusca = "ração";
    v = app._pnBuscaCampo();
    assert.match(text(v), /Tarefas 1 Ração da Luna Casa · ResolvIA hoje/);
    click(v, /^Ração da Luna/);
    assert.deepEqual([app._sheet, app._form.key], ["todo", "t|Ração da Luna"]);
    app._pnBuscaAberta = true;
    app._pnBusca = "internet";
    v = app._pnBuscaCampo();
    assert.match(text(v), /Contas 1 Internet fibra R\$\s*99,90 · GerencIA vence sex, 20 nov/);
    click(v, /^Internet fibra/);
    assert.equal(app._sheet, "bill");
    assert.deepEqual([app._form.b.source, app._form.b.id, app._form.b.title, app._form.b.due, app._form.b.sub], ["gerencia", 9, "Internet fibra", "2026-11-20", "Casa"]);
    app._pnBuscaAberta = true;
    app._pnBusca = "luz";
    v = app._pnBuscaCampo();
    assert.match(text(v), /Contas 1 Conta de luz R\$\s*245,90 · Família vence sex, 20 nov/);
    click(v, /^Conta de luz/);
    assert.equal(app.openedItem.key, "c|luz", "a model: its sheet (_openIndexItem)");
    app._pnBuscaAberta = true;
    app._pnBusca = "calha";
    assert.match(text(app._pnBuscaCampo()), /Manutenções 1 Limpar a calha Quintal ter, 1 dez/);
    app._pnBusca = "vitamina";
    assert.match(text(app._pnBuscaCampo()), /Remédios 1 Vitamina D Ana · Dose: 1 hoje às 20:00/);
    app._pnBusca = "reunião";
    assert.match(text(app._pnBuscaCampo()), /Reunião da escola Família hoje às 19:30/);
    // more than BUSCA_POR_GRUPO: the rest is counted
    app._home = { ...app._home, catalog: Array.from({ length: 7 }, (_, i) => ({ key: `r|${i}`, kind: "rotina", summary: `Varrer ${i}`, next: "2026-11-18", cal: "calendar.casa", uid: `v${i}` })) };
    app._pnBusca = "varrer";
    assert.match(text(app._pnBuscaCampo()), /Rotinas 7[\s\S]*Varrer 4[\s\S]*e mais 2: escreva mais do nome\./);
    assert.doesNotMatch(text(app._pnBuscaCampo()), /Varrer 5/);
  });
  it("1.149.0: the field: writing opens the list, the X and the Esc clear it, leaving the field closes it", () => {
    const app = new App();
    const ROTULO = "Procurar na tela: compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos";
    fire(app._pnBuscaCampo(), ROTULO, "input", { target: { value: "tre" } });
    assert.deepEqual([app._pnBusca, app._pnBuscaAberta], ["tre", true]);
    const form = controls(app._pnBuscaCampo()).find((c) => c.tag === "form");
    form.on.focusout({ currentTarget: { contains: () => true }, relatedTarget: {} });
    assert.equal(app._pnBuscaAberta, true, "the focus on a found one: the list stays");
    form.on.focusout({ currentTarget: { contains: () => false }, relatedTarget: null });
    assert.equal(app._pnBuscaAberta, false, "the focus out of the field: the list closes");
    form.on.focusin();
    assert.equal(app._pnBuscaAberta, true, "back in the field: it opens again");
    let prevented = 0;
    form.on.submit({ preventDefault: () => prevented++ });
    const lista = controls(app._pnBuscaCampo()).find((c) => c.tag === "div" && /pn-achados/.test(c.attrs));
    lista.on.pointerdown({ preventDefault: () => prevented++ });
    const achado = controls(app._pnBuscaCampo()).find((c) => c.tag === "button" && /class="pn-ach /.test(c.attrs));
    achado.on.pointerdown({ preventDefault: () => prevented++ });
    assert.equal(prevented, 3, "the Enter stays, and a tap on the list keeps the focus in the field");
    click(app._pnBuscaCampo(), "Limpar a busca");
    assert.equal(app._pnBusca, "");
    app._pnBusca = "tre";
    let stopped = 0;
    const tecla = (key) => fire(app._pnBuscaCampo(), ROTULO, "keydown", { key, preventDefault() {}, stopPropagation: () => stopped++ });
    tecla("a");
    assert.equal(app._pnBusca, "tre", "another key: nothing");
    tecla("Escape");
    assert.deepEqual([app._pnBusca, stopped], ["", 1], "the Esc clears, and not the Esc of the Tela cheia");
    tecla("Escape");
    assert.equal(stopped, 1, "empty: the Esc of the Tela cheia");
  });
  it("1.149.0: the sheets of the MemorIA in the Procurar (Anotações): a tap opens that sheet in the Tela cheia", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const T = (inicio, over = {}) => ({ inicio, agora: false, ontem: false, amanha: false, bloco: "Diário", bloco_id: "b1", cor: "lilas", folha_id: `f${inicio}`, titulo: "Noite", texto: "", tipo: "trecho", outros: 0, papel: "pautado", letra: "mao", ...over });
      const folhas = [T("18:00", { agora: true, texto: "Noite\n☐ Regar a horta" }), T("07:00", { amanha: true, titulo: "Manhã", texto: "Manhã\nRegar as plantas" })];
      class AppM extends MemoriaMixin(App) {
        _accent() {
          return { id: "turquesa", fill: "#3CCBDA", ink: "#0B7285" };
        }
        _tellParent(acao) {
          (this.told ||= []).push(acao);
        }
      }
      const app = new AppM();
      app._app_ = { memoria_on: true };
      app._memo = { ligado: true, encontrado: true, erro: null, trechos: folhas };
      app._full = true;
      app._pnBuscaAberta = true;
      app._pnBusca = "regar";
      const v = app._pnBuscaCampo();
      assert.match(text(v), /Anotações 2 Noite Diário · Regar a horta agora Manhã Diário · Regar as plantas amanhã às 07:00/);
      // a next sheet: open, also outside its time, picked as the › does
      click(v, /^Manhã/);
      assert.equal(app._memoForce, true);
      assert.equal(app._memoPick, memoKey(folhas[1]));
      assert.match(text(app._renderMemoriaPanel(true)), /amanhã 07:00[\s\S]*Regar as plantas/);
      mock.timers.tick(MEMO_BACK_MS);
      assert.deepEqual([app._memoPick, app._memoForce], [null, false], "back to the one of now by itself");
      // the one of now: the sheet of now, no pick; inside the CorrerIA with its Conversa open, the Conversa closes first
      app._embedChat = true;
      app._conv = { aberta: true };
      app._pnBuscaAberta = true;
      click(app._pnBuscaCampo(), /^Noite/);
      assert.deepEqual(app.told, ["conversa"]);
      assert.deepEqual([app._memoForce, app._memoPick], [true, null]);
      assert.equal(app._pnAbreFolha(null), false);
      assert.equal(app._pnAbreFolha(T("09:00", { bloco_id: "outro" })), false, "a sheet that is not there any more");
      // the MemorIA off: no Anotações
      app._app_ = {};
      app._pnBuscaAberta = true;
      assert.doesNotMatch(text(app._pnBuscaCampo()), /Anotações/);
    } finally {
      mock.timers.reset();
    }
  });
  it("Acontecendo agora: big, with the live dot and how much of the appointment went by (1.97.0)", () => {
    const h = render(view()).html;
    assert.match(h, /class="pn-now varios" role="group" aria-label="Acontecendo agora"/, "1.221.0: the Plantão and the Magnésio at the same time, a lower line each");
    const app = new App();
    assert.match(render(app._pnNow({ current: app._painelPlan(EVENTS).current.slice(0, 1) }, new Date(NOW))).html, /class="pn-now" role="group" aria-label="Acontecendo agora"/, "only one: big");
    assert.match(h, /<span class="overline">Acontecendo agora<\/span><small>2<\/small>/, "1.221.0: how many at the same time, as in the groups of the Tarefas do dia (in a low screen the list scrolls)");
    assert.match(render(app._pnNow({ current: app._painelPlan(EVENTS).current.slice(0, 1) }, new Date(NOW))).html, /<span class="overline">Acontecendo agora<\/span>\s*<\/div>/, "one: no number");
    assert.match(h, /class="pn-now-badge"/, "the big round icon (1.99.0)");
    assert.match(h, /class="pn-went" aria-hidden="true"><i style="width:53%"/, "Plantão 16:00–18:30 at 17:20: 53%");
    assert.equal((h.match(/class="pn-went"/g) || []).length, 1, "only the appointment (not the dose)");
  });
  it("inside the CorrerIA, its Conversa open takes the place of the sheet; closed, the sheet is back (1.97.0)", () => {
    const app = new App();
    app._embedChat = true;
    app._conv = { aberta: true };
    let h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: html`<div class="panel memo">Folha</div>` })).html;
    assert.match(h, /class="full-cols pn-cols three"/);
    assert.match(h, /class="pn-chat-slot" id="lugar-conversa"/);
    assert.doesNotMatch(h, /full-memo|Folha/, "the sheet hidden");
    assert.ok(h.indexOf("pn-day") < h.indexOf("pn-chat-slot"), "in the place of the sheet");
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /pn-cols three[\s\S]*pn-chat-slot/, "no sheet: the Conversa as the third column");
    app._conv = { aberta: false };
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: html`<div class="panel memo">Folha</div>` })).html;
    assert.match(h, /full-memo/);
    assert.doesNotMatch(h, /pn-chat-slot/);
  });
  it("inside the CorrerIA, its Quadro de sensores at the bottom of the left column (1.121.0)", () => {
    const app = new App();
    app._embedChat = true;
    let h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.doesNotMatch(h, /pn-quadro/, "nothing sent: no card");
    app._quadro = cleanQuadro({ titulo: "Rede", n: 2, de: 3, linhas: [{ nome: "Agora", valor: "1,35 kW", destaque: true }, { nome: "Uso do CPU", valor: "20%" }] });
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="panel pn-quadro" id="quadro" role="group" aria-label="Rede"/);
    assert.match(text(h), /Rede[\s\S]*2 de 3[\s\S]*Agora[\s\S]*1,35 kW[\s\S]*Uso do CPU[\s\S]*20%/);
    assert.match(h, /<div class="big">/, "the total in evidence");
    assert.ok(h.indexOf("pn-quadro") < h.indexOf("pn-col pn-day"), "in the left column, after Depois");
    app._embedChat = false;
    assert.doesNotMatch(render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html, /pn-quadro/, "only inside the CorrerIA");
  });
  it("1.142.0: the parts of a line (the Clima da casa of the CorrerIA 1.71.0) with the icons of the temperature and the humidity", () => {
    const app = new App();
    app._embedChat = true;
    const linha = { nome: "Cozinha", valor: "24,9 °C · 66%", partes: [{ ic: "temperatura", texto: "24,9 °C" }, { ic: "umidade", texto: "66%" }, { ic: "fogo", texto: "x" }] };
    app._quadro = cleanQuadro({ titulo: "Clima da casa", n: 1, de: 1, linhas: [linha, { nome: "Sala", valor: "23 °C" }] });
    assert.deepEqual(app._quadro.linhas[0].partes, [{ ic: "temperatura", texto: "24,9 °C" }, { ic: "umidade", texto: "66%" }], "only the kinds it knows");
    assert.equal(app._quadro.linhas[1].partes, undefined, "no parts: the valor");
    const h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.equal((h.match(/class="pn-qd-p"/g) || []).length, 2);
    assert.match(h, /class="i pn-qd-ic"[\s\S]*?24,9 °C[\s\S]*?class="i pn-qd-ic"[\s\S]*?66%/);
    assert.match(text(h), /Sala[\s\S]*23 °C/);
    assert.equal(PARTE_IC.temperatura, "thermometer");
    assert.equal(PARTE_IC.umidade, "droplet");
  });
  it("1.143.0: the cards (estilo cartoes) with the icon of the mode, and the lines in columns", () => {
    const app = new App();
    app._embedChat = true;
    const ar = cleanQuadro({ titulo: "Ar-condicionado", n: 1, de: 1, estilo: "cartoes", colunas: 2, ic: "ligado", linhas: [
      { nome: "Ligados", valor: "2 de 3", destaque: true },
      { nome: "Ar do quarto", valor: "esfriando · 23° · agora 25°", cartao: { ic: "frio", titulo: "esfriando", grande: "23°", pequeno: "agora 25°" } },
      { nome: "Ar da sala", valor: "secando · 24°", cartao: { ic: "fogo", grande: "24°" } },
    ] });
    assert.deepEqual([ar.estilo, ar.colunas, ar.ic], ["cartoes", 2, "ligado"]);
    assert.deepEqual(ar.linhas[2].cartao, { grande: "24°" }, "an icon it doesn't know: out (the one of the quadro instead)");
    app._quadro = ar;
    let h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="pn-card-resumo"><span>Ligados<\/span><b>2 de 3<\/b>/, "the summary on top");
    assert.match(h, /class="pn-cards" style="--c:2"/);
    assert.match(h, /class="pn-card ic-frio\s*"[\s\S]*?Ar do quarto[\s\S]*?class="pn-card-g">23°[\s\S]*?class="pn-card-t">esfriando[\s\S]*?class="pn-card-p">agora 25°/);
    assert.match(h, /class="pn-card ic-ligado\s*"[\s\S]*?Ar da sala/, "without its icon: the one of the quadro");
    assert.equal(CARTAO_IC.frio, "snowflake");
    assert.equal(CARTAO_IC.horas, "clock-3", "1.186.0: o Horas do mês do CorrerIA 1.117.0");
    // 1.221.0: a nota por lançar, a novidade para ler e o recall do InventarIA, que o CorrerIA 1.159.1 manda nas linhas
    for (const [ic, desenho] of [["nota", "receipt"], ["novidade", "sparkles"], ["recall", "triangle-alert"]]) {
      assert.equal(CARTAO_IC[ic], desenho);
      assert.ok(ICONS[desenho], `${desenho}: o desenho está no app`);
      assert.equal(cleanQuadro({ titulo: "Atenção agora", linhas: [{ nome: "Aspirador", valor: "Recall da bateria", cartao: { ic } }] }).linhas[0].cartao.ic, ic);
    }
    assert.equal(cleanQuadro({ titulo: "Horas do mês", ic: "horas", estilo: "proprio", vis: "numeros", linhas: [{ nome: "Horas lançadas", valor: "52,5 h" }] }).ic, "horas");
    // the lines of always, in 2 columns; a short valor is the big one in a card
    app._quadro = cleanQuadro({ titulo: "Luzes", colunas: 2, linhas: [{ nome: "Luz da sala", valor: "Sala" }, { nome: "Luz do quarto", valor: "Quarto" }] });
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="pn-qd cols" style="--c:2"/);
    assert.equal(cleanQuadro({ titulo: "X", colunas: 5, estilo: "animado", linhas: [{ nome: "a", valor: "1" }] }).estilo, undefined, "a style it doesn't know: the lines");
  });
  it("1.165.0: the own design of each ready quadro of the CorrerIA (estilo proprio, vis)", () => {
    const app = new App();
    app._embedChat = true;
    const desenha = (q) => {
      app._quadro = cleanQuadro(q);
      return render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    };
    // cleanQuadro: only a known vis, and the icon of the CARTAO_IC
    assert.deepEqual(VIS_TIPOS, ["numeros", "barras", "estado", "agenda", "lista", "capas", "cartoes", "voo"]);
    const c = cleanQuadro({ titulo: "Clima da casa", estilo: "proprio", vis: "numeros", ic: "temperatura", linhas: [{ nome: "Sala", valor: "23 °C" }] });
    assert.deepEqual([c.estilo, c.vis, c.ic], ["proprio", "numeros", "temperatura"]);
    const x = cleanQuadro({ titulo: "X", estilo: "proprio", vis: "pizza", ic: "nada", linhas: [{ nome: "a", valor: "1" }] });
    assert.deepEqual([x.estilo, x.vis, x.ic], [undefined, undefined, undefined], "an unknown vis: the lines of always");
    // the helpers
    assert.deepEqual(visSegs("23° · agora 25° · "), ["23°", "agora 25°"]);
    assert.equal(visCor("Série Inventada"), visCor("Série Inventada"), "the same color for the same title");
    assert.match(visCor("Outra"), /^#[0-9a-f]{6}$/i);
    assert.equal(visIniciais("O Filme Inventado"), "FI", "without the article");
    assert.equal(visIniciais("a - Jogo"), "J", "only words");
    assert.equal(visGrande({ cartao: { grande: "24°" }, valor: "x" }), "24°");
    assert.equal(visGrande({ partes: [{ ic: "temperatura", texto: "22 °C" }], valor: "x" }), "22 °C");
    assert.equal(visGrande({ valor: "R$ 10 · hoje" }), "R$ 10");
    assert.equal(visGrande({}), "");
    // numeros: each value big in a box, the line in evidence in the whole width
    let h = desenha({ titulo: "Clima da casa", estilo: "proprio", vis: "numeros", ic: "temperatura", linhas: [
      { nome: "Média", valor: "23 °C", destaque: true },
      { nome: "Sala", valor: "23 °C · 60%", partes: [{ ic: "temperatura", texto: "23 °C" }, { ic: "umidade", texto: "60%" }] },
      { nome: "Quarto", valor: "21 °C", cartao: { grande: "21°", pequeno: "seco" } },
    ] });
    assert.match(h, /class="panel pn-quadro pn-vis"/);
    assert.match(h, /class="pn-vnum" style="--k:\d+"/);
    assert.match(h, /class="pn-vn pn-vn-hero" style="--k:\d+"[\s\S]*?Média[\s\S]*?class="pn-vn-g">23 °C/);
    assert.match(h, /Sala<\/span><\/span><b class="pn-vn-g">23 °C<\/b><small>60%<\/small>/);
    assert.match(h, /Quarto<\/span><\/span><b class="pn-vn-g">21°<\/b><small>seco<\/small>/);
    // barras: how much each one, the late one in red
    h = desenha({ titulo: "Gastos do mês", estilo: "proprio", vis: "barras", linhas: [
      { nome: "Total", valor: "R$ 300", destaque: true },
      { nome: "Mercado", valor: "R$ 200 · 3 compras", n: 200 },
      { nome: "Farmácia", valor: "R$ 100", n: 100, tom: "atrasado" },
      { nome: "Sem número", valor: "R$ 0" },
    ] });
    assert.match(h, /class="pn-vh"><span>Total<\/span><b>R\$ 300<\/b>/);
    assert.match(h, /Mercado<\/span><b>R\$ 200<\/b><\/span><small>3 compras<\/small>[\s\S]*?width:100%/);
    assert.match(h, /class="atrasado"[\s\S]*?var\(--rv-late\);width:50%/);
    assert.doesNotMatch(h.split("Sem número")[1].split("</li>")[0], /pn-vb-t/, "without the number, no bar");
    // estado: a dot per device; the alert and the ok
    h = desenha({ titulo: "Aberturas", estilo: "proprio", vis: "estado", ic: "porta", linhas: [
      { nome: "Abertas", valor: "1 aberta", destaque: true },
      { nome: "Porta da frente", valor: "aberta" },
      { nome: "Janela", valor: "fechada", tom: "hoje" },
    ] });
    assert.match(h, /class="pn-vh alerta"><span>Abertas/);
    assert.match(h, /class="alerta"><i class="pn-vdot"[\s\S]*?Porta da frente/);
    assert.match(h, /class="ok"><i class="pn-vdot"[\s\S]*?Janela/);
    h = desenha({ titulo: "Segurança", estilo: "proprio", vis: "estado", linhas: [{ nome: "Tudo", valor: "tudo fechado", destaque: true }] });
    assert.match(h, /class="pn-vh so"><span>/, "only the summary: with the icon");
    assert.doesNotMatch(h, /pn-vest/);
    // agenda: the hour on the left, without the «às»
    h = desenha({ titulo: "Amanhã", estilo: "proprio", vis: "agenda", linhas: [{ nome: "Reunião inventada", valor: "às 09:00 · Sala" }, { nome: "Sem hora", valor: "" }] });
    assert.match(h, /class="pn-va-h">09:00<\/span>[\s\S]*?Reunião inventada<\/b><small>Sala<\/small>/);
    // lista: the value on the right only when it is short and a number
    h = desenha({ titulo: "Contas", estilo: "proprio", vis: "lista", ic: "conta", linhas: [
      { nome: "Luz", valor: "R$ 120 · vence amanhã" }, { nome: "Água", valor: "em 3 dias" },
    ] });
    assert.match(h, /Luz<\/b><small>vence amanhã<\/small><\/span><b class="pn-vl-v">R\$ 120<\/b>/);
    assert.match(h, /Água<\/b><small>em 3 dias<\/small><\/span><\/li>/);
    // capas: the color and the initials of each title
    h = desenha({ titulo: "Quero ver", estilo: "proprio", vis: "capas", ic: "serie", linhas: [{ nome: "O Filme Inventado", valor: "Filme" }, { nome: "Série B", valor: "" }] });
    assert.match(h, new RegExp(`class="pn-vcapa\\s*" style="--c:${visCor("O Filme Inventado")}"[\\s\\S]*?<b>FI</b>`));
    // cartoes: the cards, in the columns of the page
    h = desenha({ titulo: "Ar-condicionado", estilo: "proprio", vis: "cartoes", colunas: 1, ic: "ligado", linhas: [{ nome: "Ar do quarto", valor: "23°" }] });
    assert.match(h, /class="pn-cards" style="--c:1"/);
  });
  it("1.197.0 (o dono: \"uns tão bonitos, outros tão podres\"): os desenhos próprios iguais aos do CorrerIA 1.135.0", () => {
    const app = new App();
    app._embedChat = true;
    const desenha = (q) => {
      app._quadro = cleanQuadro(q);
      return render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    };
    const li = (h, nome) => {
      const [antes, depois] = h.split(`>${nome}</span><b>`);
      return antes.split("<li").pop() + depois.split("</li>")[0];
    };
    // cleanQuadro: o de (maior que 0) e o ref (0 ou mais) só com o n; o tom tocando
    const q = cleanQuadro({ titulo: "E", linhas: [
      { nome: "a", valor: "1", n: 12, ref: 16 }, { nome: "b", valor: "1", n: 15, de: 100 }, { nome: "c", valor: "1", n: 1, de: 0, ref: -1 },
      { nome: "d", valor: "1", de: 100, ref: 3 }, { nome: "e", valor: "1", n: 2, de: "100", ref: Infinity }, { nome: "f", valor: "1", n: 0, ref: 0 },
      { nome: "Total", valor: "1", destaque: true, n: 9, de: 100, ref: 4 }, { nome: "g", valor: "Jornal", tom: "tocando" },
    ] });
    assert.deepEqual(q.linhas.map((l) => [l.n, l.de, l.ref]), [[12, undefined, 16], [15, 100, undefined], [1, undefined, undefined], [undefined, undefined, undefined], [2, undefined, undefined], [0, undefined, 0], [undefined, undefined, undefined], [undefined, undefined, undefined]]);
    assert.equal(q.linhas[7].tom, "tocando");
    assert.deepEqual(cleanQuadro({ titulo: "Promoções", linhas: [{ nome: "Nenhuma promoção agora", valor: "", nada: true }] }).linhas, [{ nome: "Nenhuma promoção agora", valor: "", destaque: false }], "o nada não muda o desenho");
    // barras: a marca de ontem entra na escala (um medidor só não enche a barra toda) e fica na barra
    let h = desenha({ titulo: "Energia de hoje", estilo: "proprio", vis: "barras", linhas: [{ nome: "Energia", valor: "12 kWh · ontem 16 kWh", n: 12, ref: 16 }] });
    assert.match(h, /width:75%"><\/i><u style="left:100%"><\/u><\/span>/);
    h = desenha({ titulo: "Água de hoje", estilo: "proprio", vis: "barras", linhas: [{ nome: "Água", valor: "300 L", n: 300, ref: 100 }, { nome: "Gás", valor: "1 m³", n: 1 }] });
    assert.match(li(h, "Água"), /width:100%"><\/i><u style="left:33%"><\/u>/, "ontem menos que hoje");
    assert.doesNotMatch(li(h, "Gás"), /<u /, "sem ref, sem marca");
    // a escala da linha (de): a bateria de 0 a 100, em vermelho; passou do de, a barra inteira
    h = desenha({ titulo: "Baterias fracas", estilo: "proprio", vis: "barras", linhas: [
      { nome: "Sensor da porta", valor: "15%", n: 15, de: 100, tom: "atrasado" }, { nome: "Controle", valor: "8%", n: 8, de: 100, tom: "atrasado", ref: 20 }, { nome: "Outro", valor: "120", n: 120, de: 100 },
    ] });
    assert.match(li(h, "Sensor da porta"), /var\(--rv-late\);width:15%/);
    assert.match(li(h, "Controle"), /var\(--rv-late\);width:8%"><\/i><u style="left:20%">/);
    assert.match(li(h, "Outro"), /width:100%/);
    h = desenha({ titulo: "Zeros", estilo: "proprio", vis: "barras", linhas: [{ nome: "Nada", valor: "0", n: 0 }] });
    assert.doesNotMatch(h, /pn-vb-t/, "tudo zero e sem de: sem escala, sem barra");
    // estado: o tom decide; sem ele, as palavras (o alerta, o seguro em verde, o resto na cor do app)
    h = desenha({ titulo: "Tocando agora", estilo: "proprio", vis: "estado", ic: "tocando", linhas: [{ nome: "TV da sala", valor: "Jornal da noite · TV aberta", tom: "tocando" }] });
    assert.match(h, /<li class=""><i class="pn-vdot"[\s\S]*?TV da sala/, "o nome do programa não é alerta");
    assert.ok(VIS_ALERTA.test("TV da sala Jornal da noite · TV aberta"), "sem o tom, seria");
    h = desenha({ titulo: "Segurança", estilo: "proprio", vis: "estado", ic: "trava", linhas: [
      { nome: "Porta da frente", valor: "trancada" }, { nome: "Porta dos fundos", valor: "destrancada" }, { nome: "Alarme", valor: "armado" }, { nome: "Alarme 2", valor: "desarmado" },
      { nome: "Pessoas", valor: "todos em casa" }, { nome: "Aspirador", valor: "parado" }, { nome: "Janela", valor: "aberta", tom: "hoje" },
    ] });
    assert.deepEqual([...h.matchAll(/<li class="([^"]*)"><i class="pn-vdot"/g)].map((m) => m[1]), ["ok", "alerta", "ok", "alerta", "ok", "", "ok"]);
    assert.ok(VIS_OK.test("Nenhum") && VIS_OK.test("tudo certo") && !VIS_OK.test("destrancado") && !VIS_OK.test("desarmado") && !VIS_OK.test("Desfechado"));
    // um só: a lista com um, que o CSS põe na largura toda; o resumo sozinho que não é alerta, em verde
    h = desenha({ titulo: "Campainha", estilo: "proprio", vis: "estado", linhas: [{ nome: "Campainha", valor: "tocou há 5 min" }] });
    assert.equal((h.match(/<li /g) || []).length, 1);
    const css = painelStyles.cssText;
    assert.match(css, /\.pn-vest li:only-child \{\s*grid-column: 1 \/ -1;/);
    assert.match(css, /\.pn-vh\.so:not\(\.alerta\) \{\s*background: color-mix\(in srgb, var\(--rv-ok, #1f9d63\) 14%, transparent\);/);
    assert.match(css, /\.pn-vh\.so:not\(\.alerta\) b,\s*\.pn-vh\.so:not\(\.alerta\) \.i \{\s*color: var\(--rv-ok-ink\);/);
    assert.match(css, /\.pn-vb-t \{\s*position: relative;/);
    assert.match(css, /\.pn-vb-t u \{\s*position: absolute;[^}]*width: 3px;[^}]*background: var\(--rv-text\);\s*opacity: 0\.55;/);
    // nada cortado com «…» nos desenhos próprios (da .pn-vh até as barras das linhas de sempre): o texto quebra entre as palavras
    const proprio = css.slice(css.indexOf(".pn-vh {"), css.indexOf(".pn-qd > .pn-qd-bar {"));
    assert.ok(proprio.length > 1000);
    assert.doesNotMatch(proprio, /ellipsis|line-clamp|nowrap/);
    assert.match(proprio, /\.pn-vc-n \{[^}]*overflow-wrap: anywhere;/);
  });
  it("1.124.0: the two blocks of the CorrerIA: the Placar on the left, a list with bars in the middle, the arrows", () => {
    const app = new App();
    app._embedChat = true;
    const placar = html`<div class="panel" id="placar-x">Placar de sempre</div>`;
    const painel = () => render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing, placar })).html;
    let h = painel();
    assert.match(h, /placar-x/, "nothing came yet: the panel of always, the Placar in the middle");
    app._renderPlacarNow = (nav) => html`<div class="panel" id="placar-agora">Placar${nav}</div>`;
    app._blocos = cleanBlocos({
      esquerda: { placar: true, titulo: "Placar", n: 1, de: 2 },
      meio: { titulo: "Energia agora", n: 2, de: 2, linhas: [{ nome: "Agora", valor: "1,29 kW", destaque: true, n: 5 }, { nome: "Chuveiro", valor: "1,20 kW", n: 1200 }, { nome: "Geladeira", valor: "92 W", n: 92 }] },
    });
    h = painel();
    const dia = h.indexOf("pn-col pn-day");
    assert.ok(h.indexOf("placar-agora") > 0 && h.indexOf("placar-agora") < dia, "the Placar in the left block");
    assert.ok(h.indexOf('id="quadro-meio"') > dia, "the energy in the middle block");
    assert.doesNotMatch(h, /placar-x/, "the Placar of always is not drawn again");
    assert.match(h, /class="pn-qd barras"/);
    assert.match(h, /width:100%;background:#3CCBDA/, "the biggest, the whole bar, in the first color");
    assert.match(h, /width:8%;background:#FFA23E/, "92 of 1200");
    assert.match(h, /<div class="big"><dt[^>]*>Agora/, "the total without a bar");
    assert.match(text(h), /Placar[\s\S]*1 de 2[\s\S]*Energia agora[\s\S]*2 de 2/);
    assert.equal((h.match(/aria-label="Próxima lista"/g) || []).length, 2, "the arrows in both");
    // the arrows tell the page around which block and where to go
    const enviados = [];
    const antes = globalThis.window.parent;
    const semLocal = !("location" in globalThis);
    if (semLocal) globalThis.location = { origin: "http://casa" };
    globalThis.window.parent = { postMessage: (m) => enviados.push(m) };
    try {
      const nav = app._pnNav("meio", { n: 2, de: 2 });
      const fns = nav.values.filter((v) => typeof v === "function");
      let parou = 0;
      fns.forEach((f) => f({ stopPropagation: () => (parou += 1) }));
      assert.deepEqual(enviados, [{ painel: "quadro", bloco: "meio", passo: -1 }, { painel: "quadro", bloco: "meio", passo: 1 }]);
      assert.equal(parou, 2, "the arrow does not fold the card");
      globalThis.window.parent = { postMessage: () => { throw new Error("fechou"); } };
      fns[0]({ stopPropagation: () => {} });
    } finally {
      globalThis.window.parent = antes;
      if (semLocal) delete globalThis.location;
    }
    assert.equal(app._pnNav("meio", { n: 1, de: 1 }), nothing, "one list: no arrows");
    // a block with nothing now, the Quadro off there (null: the panel of always), a list without numbers (no bars)
    app._blocos = { esquerda: null, meio: null };
    h = painel();
    assert.doesNotMatch(h, /placar-x|placar-agora|pn-quadro/);
    app._blocos = cleanBlocos(null);
    h = painel();
    assert.match(h, /placar-x/);
    assert.doesNotMatch(h, /pn-quadro/);
    app._blocos = cleanBlocos({ esquerda: { titulo: "Rede", linhas: [{ nome: "CPU", valor: "20%" }, { nome: "Porta", valor: "fechada" }] } });
    h = painel();
    assert.match(h, /class="pn-qd"/, "without numbers, no bars");
    assert.doesNotMatch(h, /pn-qd-t/);
    assert.equal(app._pnLista(null, "esquerda"), nothing);
    assert.equal(app._pnLista({ placar: true }, "esquerda"), nothing);
    app._blocos = { esquerda: null, meio: null };
    assert.equal(app._pnQuadro(), nothing, "the left block with nothing now");
  });
  it("1.145.0: the nine blocks of the CorrerIA 1.76.0: the fixed cards where it says, the Placar compact, the empty right column away", () => {
    const app = new App();
    app._embedChat = true;
    let compacto = null;
    app._renderPlacarNow = (nav, c) => ((compacto = c), html`<div class="panel" id="placar-agora">Placar</div>`);
    const memo = html`<div class="panel memo">Folha</div>`;
    const painel = (m = memo) => render(app._renderPainel({ head: nothing, events: EVENTS, memo: m, placar: nothing })).html;
    // the same as today: A seguir and Depois on the left, the list at the bottom; Tarefas do dia and the Placar in the middle; the sheet on the right
    const hoje = {
      esq_cima: { fixo: "aseguir", titulo: "A seguir" }, esq_meio: { fixo: "depois", titulo: "Depois" },
      esq_baixo: { titulo: "Energia agora", linhas: [{ nome: "Agora", valor: "1 kW" }] },
      meio_cima: { fixo: "tarefasdia", titulo: "Tarefas do dia" }, meio_baixo: { placar: true, titulo: "Placar", tamanho: "compacto" },
      dir_cima: { fixo: "folha", titulo: "Folha do MemorIA" },
    };
    app._blocos = cleanBlocos(hoje);
    assert.equal(app._blocos.nove, true);
    let h = painel();
    const meio = h.indexOf("pn-col nove pn-day");
    const dir = h.indexOf("pn-col nove  pn-dir") >= 0 ? h.indexOf("pn-col nove  pn-dir") : h.indexOf("pn-dir");
    assert.ok(h.indexOf("pn-hero") < h.indexOf('id="depois"') && h.indexOf('id="depois"') < h.indexOf('id="quadro-esq_baixo"') && h.indexOf('id="quadro-esq_baixo"') < meio,
      "on the left: A seguir, Depois and the list at the bottom");
    assert.ok(h.indexOf("pn-tasks") > meio && h.indexOf("placar-agora") > h.indexOf("pn-tasks") && h.indexOf("placar-agora") < dir, "in the middle: Tarefas do dia, then the Placar");
    assert.equal(compacto, true, "the Placar compact");
    assert.ok(h.indexOf("full-memo") > dir, "the sheet on the right");
    assert.match(h, /pn-cols three/);
    assert.equal((h.match(/pn-split-h/g) || []).length, 2, "the divider over the one at the bottom, where there is something above it");
    // they go anywhere: Tarefas do dia in the middle of the right; with nothing on the right (no sheet now), two columns
    app._blocos = cleanBlocos({ ...hoje, meio_cima: null, dir_meio: { fixo: "tarefasdia", titulo: "Tarefas do dia" } });
    h = painel();
    assert.ok(h.indexOf("pn-tasks") > h.indexOf("pn-dir"), "Tarefas do dia on the right");
    app._blocos = cleanBlocos({ ...hoje, dir_cima: null });
    h = painel(nothing);
    assert.match(h, /pn-cols two/);
    assert.doesNotMatch(h, /pn-dir/);
    // the Conversa open takes the place of the one on top of the right
    app._conv = { aberta: true };
    app._blocos = cleanBlocos({ ...hoje, dir_baixo: { titulo: "Rede", linhas: [{ nome: "CPU", valor: "20%" }] } });
    h = painel();
    assert.ok(h.indexOf("lugar-conversa") > h.indexOf("pn-dir") && h.indexOf("lugar-conversa") < h.indexOf('id="quadro-dir_baixo"'));
    assert.doesNotMatch(h, /full-memo/);
    app._conv = null;
    assert.equal(app._pnSlot("x", null), nothing);
  });
  it("1.145.0: cleanQuadro and cleanBlocos: the fixed ones, the Placar compact, the nine blocks", () => {
    assert.deepEqual(cleanQuadro({ fixo: "depois", titulo: "Depois", n: 1, de: 2 }), { fixo: "depois", titulo: "Depois", n: 1, de: 2 });
    assert.equal(cleanQuadro({ fixo: "outro", titulo: "X" }), null, "only the known ones");
    assert.deepEqual(cleanQuadro({ placar: true, tamanho: "compacto" }), { placar: true, titulo: "Placar", n: 1, de: 1, compacto: true });
    const b = cleanBlocos({ esq_cima: { fixo: "aseguir", titulo: "A seguir" }, dir_baixo: "x" });
    assert.equal(b.nove, true);
    assert.deepEqual(Object.keys(b).filter((k) => k !== "nove"), ["esq_cima", "esq_meio", "esq_baixo", "meio_cima", "meio_meio", "meio_baixo", "dir_cima", "dir_meio", "dir_baixo"]);
    assert.equal(b.dir_baixo, null);
  });
  it("1.148.0: the Acontecendo agora alone in a block (the CorrerIA 1.84.0); the A seguir with it only when it is not in view", () => {
    // o dono, com o print do A seguir: "separar o agora e o depois em itens separados para ser adicionado em diferentes quadros"
    assert.deepEqual(cleanQuadro({ fixo: "agora", titulo: "Acontecendo agora" }), { fixo: "agora", titulo: "Acontecendo agora", n: 1, de: 1 });
    const app = new App();
    app._embedChat = true;
    app._renderPlacarNow = () => nothing;
    const painel = () => render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing, placar: nothing })).html;
    const col = (h, nome) => {
      const i = h.indexOf(`data-col="${nome}"`);
      const fim = h.indexOf("data-col=", i + 10);
      return h.slice(i, fim < 0 ? h.length : fim);
    };
    // 17:20: the Plantão (16:00–18:30) and the Magnésio (17:15) go on now; the A seguir is the Treino and the Dentista at 18:00
    const base = { esq_cima: { fixo: "aseguir", titulo: "A seguir" }, esq_meio: { fixo: "depois", titulo: "Depois" }, meio_cima: { fixo: "tarefasdia", titulo: "Tarefas do dia" } };
    app._blocos = cleanBlocos({ ...base, meio_meio: { fixo: "agora", titulo: "Acontecendo agora" } });
    let h = painel();
    const esq = col(h, "esquerda");
    const meio = col(h, "meio");
    assert.equal((h.match(/class="pn-now varios"/g) || []).length, 1, "once");
    assert.doesNotMatch(esq, /pn-now|Acontecendo agora/, "the A seguir without it");
    assert.match(esq, /class="hero-ev ticket many pn-hero"/);
    assert.match(text(app._pnSlot("esq_cima", app._blocos.esq_cima, app._painelPlan(EVENTS), new Date(NOW), nothing, true)), /^A seguir/, "the A seguir first in its block");
    assert.ok(meio.indexOf('id="acontecendo-agora"') > meio.indexOf("pn-tasks"), "in the block of the CorrerIA: under the Tarefas do dia");
    assert.match(text(app._pnNow(app._painelPlan(EVENTS), new Date(NOW))), /Acontecendo agora\s*2\s*Magnésio[\s\S]*Plantão/);
    assert.equal(app._fixosTem().agora, true, "the CorrerIA is told it has something to show");
    // the CorrerIA of before (no agora), or the Acontecendo agora off there: the A seguir with it on top, as it was
    app._blocos = cleanBlocos(base);
    h = painel();
    const esq2 = col(h, "esquerda");
    assert.ok(esq2.indexOf("pn-now") >= 0 && esq2.indexOf("pn-now") < esq2.indexOf("pn-hero"), "Acontecendo agora, then A seguir, in the same block");
    assert.equal((h.match(/class="pn-now varios"/g) || []).length, 1);
    // nothing going on now (15:00): the block of the Acontecendo agora with nothing, and the CorrerIA is told (it skips it)
    app._now = at(2026, 11, 17, 15, 0).getTime();
    app._blocos = cleanBlocos({ ...base, meio_meio: { fixo: "agora", titulo: "Acontecendo agora" } });
    h = painel();
    assert.doesNotMatch(h, /pn-now/);
    assert.equal(app._pnSlot("meio_meio", app._blocos.meio_meio, app._painelPlan(EVENTS), new Date(app._now), nothing, true), nothing);
    assert.match(col(h, "esquerda"), /Nada mais com horário hoje|class="hero-ev ticket/, "the A seguir of always");
    assert.equal(app._pnAgoraTem, false);
    assert.equal(app._fixosTem().agora, false);
    // the nine blocks off in the CorrerIA (the panel of always, without it): the two together, as they were
    app._now = NOW.getTime();
    app._blocos = null;
    h = painel();
    const esq3 = col(h, "esquerda");
    assert.ok(esq3.indexOf("pn-now") >= 0 && esq3.indexOf("pn-now") < esq3.indexOf("pn-hero"), "the panel of always");
  });
  it("cleanQuadro and cleanBlocos: the Placar as a page, the number of the bars (1.124.0)", () => {
    assert.deepEqual(cleanQuadro({ placar: true, n: 2, de: 3 }), { placar: true, titulo: "Placar", n: 2, de: 3 });
    const q = cleanQuadro({ titulo: "E", linhas: [{ nome: "Agora", valor: "1", destaque: true, n: 9 }, { nome: "a", valor: "1", n: 3 }, { nome: "b", valor: "1", n: -1 }, { nome: "c", valor: "1", n: "4" }, { nome: "d", valor: "1", n: Infinity }] });
    assert.deepEqual(q.linhas.map((l) => l.n), [undefined, 3, undefined, undefined, undefined], "only a number, never negative, never on the total");
    assert.equal(cleanBlocos("x"), null);
    assert.deepEqual(cleanBlocos({ esquerda: { placar: true }, meio: "x" }), { esquerda: { placar: true, titulo: "Placar", n: 1, de: 1 }, meio: null });
  });
  it("cleanPedido: the answer of a quick request without the marks of the chat (1.125.0)", () => {
    assert.equal(cleanPedido(null), null);
    assert.equal(cleanPedido("x"), null);
    assert.deepEqual(cleanPedido({ enviando: true, texto: "liga a luz da sala", confirmar: true }), { enviando: true, texto: "liga a luz da sala", resposta: "", confirmar: false, erro: "" }, "no yes while it thinks");
    const p = cleanPedido({ resposta: "Vou fazer isto:\n- **Ligar** a luz da sala\n\n\n\nResponda *sim*.", confirmar: true, erro: null });
    assert.equal(p.resposta, "Vou fazer isto:\n· Ligar a luz da sala\n\nResponda sim.");
    assert.equal(p.confirmar, true);
    assert.equal(cleanPedido({ resposta: "x".repeat(900) }).resposta.length, 600);
    assert.equal(cleanPedido({ erro: "  A IA do CorrerIA está desligada.  " }).erro, "A IA do CorrerIA está desligada.");
  });
  it("1.127.0: the Tempo of the CorrerIA as a forecast", () => {
    const T = { un: "°C", agora: { cond: "partlycloudy", texto: "Parcialmente nublado", temp: 23.4 }, dias: [{ curto: "Hoje", cond: "rainy", texto: "Chuva", max: 26, min: 18, chuva: 80 }, { curto: "Dom", cond: "<x>", texto: "Sol", max: 29 }, null, ...Array.from({ length: 6 }, () => ({ curto: "Seg", cond: "cloudy" }))] };
    const t = cleanTempo(T);
    assert.deepEqual(t.agora, { cond: "partlycloudy", texto: "Parcialmente nublado", temp: 23 });
    assert.equal(t.dias.length, 5);
    assert.deepEqual(t.dias[1], { curto: "Dom", cond: "", texto: "Sol", max: 29, min: null, chuva: null }, "only a real condition becomes an icon");
    assert.equal(cleanTempo({ agora: {} }), null);
    assert.equal(cleanTempo(null), null);
    assert.equal(cleanTempo({ agora: { temp: 1e9 } }), null);
    const q = cleanQuadro({ titulo: "Tempo", n: 1, de: 2, linhas: [{ nome: "Agora", valor: "Parcialmente nublado · 23 °C", destaque: true }], tempo: T });
    assert.equal(q.tempo.agora.temp, 23);
    assert.equal(cleanQuadro({ titulo: "Tempo", linhas: [{ nome: "Agora", valor: "x" }], tempo: "x" }).tempo, undefined);
    const app = new App();
    app._embedChat = true;
    app._blocos = cleanBlocos({ esquerda: { titulo: "Tempo", n: 1, de: 2, linhas: [{ nome: "Agora", valor: "x" }], tempo: T }, meio: null });
    const v = app._renderPainel({ head: nothing, events: EVENTS, memo: nothing });
    const h = render(v).html;
    assert.match(h, /class="panel pn-quadro pn-tempo"/);
    assert.match(text(v), /23\s*°C\s*Parcialmente nublado/);
    assert.match(h, /class="pn-tp-dias" style="--n:5"/);
    assert.match(h, /<li class="chove"><span class="d"[^>]*>Hoje/, "80% of rain: blue");
    assert.match(text(v), /Hoje\s*26°\s*18°\s*80%/);
  });
  it("cleanQuadro: only text, a few lines; nothing to show is null (1.121.0)", () => {
    assert.equal(cleanQuadro(null), null);
    assert.equal(cleanQuadro({ titulo: "Rede", linhas: [] }), null);
    assert.equal(cleanQuadro({ titulo: "", linhas: [{ nome: "a", valor: "1" }] }), null);
    assert.equal(cleanQuadro({ titulo: "Rede", linhas: "x" }), null);
    const q = cleanQuadro({ titulo: "  Rede  da casa ", n: 9, de: 2, linhas: [null, { nome: { a: 1 }, valor: 3 }, ...Array.from({ length: 12 }, (_, i) => ({ nome: `S${i}`, valor: "x".repeat(90) }))] });
    assert.equal(q.titulo, "Rede da casa");
    assert.deepEqual([q.n, q.de], [1, 2], "a page out of range is the first");
    assert.equal(q.linhas.length, 8, "8 at most");
    assert.deepEqual(q.linhas[0], { nome: "[object Object]", valor: "3", destaque: false });
    assert.equal(q.linhas[1].valor.length, 80);
    // 1.197.1: a promoção do CorrerIA 1.135.0 chega inteira
    const promo = "R$ 15,99 · Mercado Exemplo · era R$ 19,90 (−20%)";
    assert.equal(cleanQuadro({ titulo: "Promoções", linhas: [{ nome: "Café em pó 500 g", valor: promo }] }).linhas[0].valor, promo);
    assert.deepEqual(cleanQuadro({ titulo: "A", linhas: [{ nome: "x", valor: "1" }] }), { titulo: "A", n: 1, de: 1, linhas: [{ nome: "x", valor: "1", destaque: false }] });
  });
  it("the buttons: Tomei for whoever uses it, Tomado for a pet, Paguei, the initials of who did it", () => {
    const app = new App();
    app._app_ = { who_pick: true };
    const h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="full-cols pn-cols two"/, "no sheet now: two columns");
    assert.match(h, /aria-label="Luna tomou: Magnésio"/);
    assert.match(h, /aria-label="Tomei: Vitamina D"/);
    assert.match(h, /Paguei/);
    assert.match(h, /aria-label="Davi fez Camas \(\+10\)"/);
  });
});

describe("the panel: every button of the lines", () => {
  it("Tomei, Feito, Concluir, Paguei, the initials of who did it and the text of each line ask the right thing", async () => {
    const app = new App();
    const pedidos = [];
    for (const m of ["_check", "_markDone", "_todoDone", "_maintDone", "_pay", "_openSheet", "_openEvent", "_openIndexItem"]) app[m] = (...a) => pedidos.push([m, a[0] && (a[0].summary || a[0].title || a[0])]);
    app._pickWho = () => true;
    const v = app._renderPainel({ head: nothing, events: EVENTS, memo: nothing, placar: nothing });
    const bts = controls(v).filter((c) => c.on.click);
    assert.ok(bts.length > 20, `the buttons of the panel (${bts.length})`);
    for (const b of bts) await b.on.click({ preventDefault() {}, stopPropagation() {}, currentTarget: {}, target: {} });
    const feito = (m) => pedidos.filter(([x]) => x === m).map(([, s]) => s);
    assert.deepEqual([...new Set(feito("_check"))], ["Magnésio", "Vitamina D", "Losartana", "Probiótico"], "Tomei on each dose not taken");
    assert.ok(["Lixo", "Banheiro da manhã", "Plantas", "Louça", "Camas"].every((r) => feito("_markDone").includes(r)), "the initials of who did each chore");
    assert.equal(feito("_markDone").filter((r) => r === "Lixo").length, 3, "one for each person (Ana, Davi) and for Todos");
    assert.deepEqual([...new Set(feito("_todoDone"))], ["Ligar para o banco", "Pagar o IPVA", "Ração da Luna"], "Concluir each task of the day");
    assert.deepEqual([...new Set(feito("_maintDone"))], ["Calhas", "Filtro do ar"], "Feito on the maintenance late and of today");
    assert.ok(feito("_pay").length >= 2, "Paguei on the bills of today and late");
    assert.ok(["Plantão", "Treino", "Dentista", "Reunião da escola", "Viagem"].every((e) => feito("_openEvent").includes(e)), "the text of each appointment opens it");
    assert.ok(feito("_openSheet").includes("todo") && feito("_openSheet").includes("bill"), "the text of a task and of a bill of the GerencIA open them");
  });
});

describe("1.180.0: the deméritos in the Procurar of the Tela cheia", () => {
  const DM = [{ id: "d1", title: "Deixar a toalha molhada na cama", points: 3 }, { id: "d2", title: "Não guardar o tênis", points: 2 }];
  it("buscaPainel: by the name, after the Anotações, with what it takes", () => {
    const now = new Date(2026, 10, 28, 19, 0);
    const r = buscaPainel({ demeritos: [...DM, null, { title: "Sem id toalha" }] }, "TOALHA", now);
    assert.deepEqual(r.grupos.map((g) => [g.nome, g.total]), [["Deméritos", 1]]);
    const x = r.grupos[0].lista[0];
    assert.deepEqual([x.kind, x.ref.summary, x.ref.key, x.ref.points], ["demerito", "Deixar a toalha molhada na cama", "demerito|d1", 3]);
    assert.equal(quandoPainel(x, now), "−3");
    assert.equal(buscaPainel({ demeritos: [{ id: "d3", title: "Tênis no sofá" }] }, "sofá", now).grupos[0].lista[0].ref.points, 0);
  });
  it("a tap asks who it was (−N, no «Ninguém»), takes the points and closes the window", async () => {
    const app = new App();
    app.api = fakeApi({ scoreDemerit: { key: "demerito|d2|x" } });
    app._sheetHead = (t) => html`<h2>${t}</h2>`;
    app._app_.demerits = DM;
    app._pnBuscaAberta = true;
    app._pnBusca = "tênis";
    const v = app._pnBuscaCampo();
    assert.match(text(v), /Deméritos 1 Não guardar o tênis Tira pontos −2/);
    click(v, /^Não guardar o tênis/);
    assert.deepEqual([app._sheet, app._form.demerito, app._form.points], ["who", true, 2]);
    assert.equal(app._pnBuscaAberta, false);
    const sheet = text(app._renderWhoSheet());
    assert.match(sheet, /Quem foi\?[\s\S]*Não guardar o tênis · −2 pontos/);
    assert.doesNotMatch(sheet, /Ninguém do placar/);
    assert.match(render(app._renderWhoSheet()).html, /aria-label="Foram todos: −2 para cada um"/);
    await app._form.run("Davi");
    assert.equal(app._sheet, null, "the window closes");
    assert.deepEqual(app.api.calls, [["scoreDemerit", "d2", "Davi"]]);
    assert.match(app.toasts.at(-1), /−2 para Davi: Não guardar o tênis/);
  });
  it("only with the placar on and out of the vacation, as the card of the Agora", () => {
    const app = new App();
    app._app_.demerits = DM;
    app._pnBuscaAberta = true;
    app._pnBusca = "tênis";
    app._awayNow = () => true;
    assert.match(text(app._pnBuscaCampo()), /Nada com esse nome/);
    app._awayNow = () => false;
    app._home = { ...app._home, score: { enabled: false, participants: [], rows: [], entries: [] } };
    assert.match(text(app._pnBuscaCampo()), /Nada com esse nome/);
  });
});
