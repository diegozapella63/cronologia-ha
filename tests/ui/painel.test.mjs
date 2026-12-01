// tests/ui: 1.94.0, the Tela cheia as the panel of the house (painel.js): what has a time goes to A seguir (the next
// time, everything at that minute, from every calendar and app) and Depois (the rest of today, then Amanhã cedo); what
// has no time goes to Tarefas do dia, by when (Atrasadas, the parts of the day, Qualquer hora, Contas a pagar); the
// placar under the tasks; the sheet of the MemorIA on the right. Names, medicines and bills invented.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { html, nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render, fakeApi, hostOf } from "../_lit.mjs";
import { PainelMixin, painelPlan, periodsAhead, whatAt, cleanQuadro, cleanBlocos, cleanPedido, cleanTempo, buscaTarefas, quandoBusca, BUSCA_MAX, PARTE_IC, CARTAO_IC } from "../../frontend/src/painel.js";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TasksMixin } from "../../frontend/src/tasks.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";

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
  dose("Gardenal", 17, 15, { state: "agora", who: "Luna" }),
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
    assert.deepEqual(names(p.current), ["Plantão", "Gardenal"]);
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

class App extends hostOf(PainelMixin, TasksMixin, RewardsMixin, ModelsMixin) {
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
  it("Tarefas do dia by when, the bills last, then the placar; the sheet on the right", () => {
    const h = render(view()).html;
    const t = text(view());
    const i = (s) => t.indexOf(s);
    assert.ok(i("Tarefas do dia") < i("Atrasadas") && i("Atrasadas") < i("Tarde") && i("Tarde") < i("Noite") && i("Noite") < i("Qualquer hora") && i("Qualquer hora") < i("Contas a pagar") && i("Contas a pagar") < i("Placar"));
    assert.match(t, /até 18:00 · faltam 40 min/);
    assert.match(t, /Conta de luz · R\$\s*245,90/);
    assert.match(t, /GerencIA/);
    assert.doesNotMatch(t, /Aluguel|Sem prazo|Caixa d'água|Varrer|Ômega 3/);
    assert.match(h, /class="full-cols pn-cols three"/);
    assert.ok(h.indexOf("pn-day") < h.indexOf("full-memo"), "the sheet on the right");
  });
  it("1.127.0: the search of Tarefas do dia: the hint, the found ones (another day too), nothing found", () => {
    const app = new App();
    app._home = { ...app._home, catalog: [{ kind: "rotina", summary: "Regar a horta", next: "2026-12-12", time: "", cal: "calendar.casa", uid: "h1", who: "Ana" }] };
    let h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    // 1.144.0 (o dono: "coloca o buscar por padrão no topo da tela, acima do 25%, 50%"): the field always in sight, under
    // the title and above the groups; no lupa; the X only with something written
    assert.match(h, /id="pn-busca-q"/);
    assert.doesNotMatch(h, /pn-busca-bt/);
    assert.doesNotMatch(h, /pn-busca-x/);
    assert.ok(h.indexOf('id="pn-busca-q"') < h.indexOf("Atrasadas"), "the field above the groups");
    app._pnBusca = "h";
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="pn-busca-x" aria-label="Limpar a busca"/);
    assert.match(text(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })), /Digite parte do nome/);
    assert.doesNotMatch(h, /Atrasadas/, "the groups give way to the search");
    app._pnBusca = "horta";
    const t = text(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing }));
    assert.match(t, /Regar a horta\s*sáb, 12 dez · Ana/);
    app._pnBusca = "zzqq";
    assert.match(text(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })), /Nada com «zzqq»/);
  });
  it("Acontecendo agora: big, with the live dot and how much of the appointment went by (1.97.0)", () => {
    const h = render(view()).html;
    assert.match(h, /class="pn-now" role="group" aria-label="Acontecendo agora"/);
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
    // the lines of always, in 2 columns; a short valor is the big one in a card
    app._quadro = cleanQuadro({ titulo: "Luzes", colunas: 2, linhas: [{ nome: "Luz da sala", valor: "Sala" }, { nome: "Luz do quarto", valor: "Quarto" }] });
    h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="pn-qd cols" style="--c:2"/);
    assert.equal(cleanQuadro({ titulo: "X", colunas: 5, estilo: "animado", linhas: [{ nome: "a", valor: "1" }] }).estilo, undefined, "a style it doesn't know: the lines");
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
    // 17:20: the Plantão (16:00–18:30) and the Gardenal (17:15) go on now; the A seguir is the Treino and the Dentista at 18:00
    const base = { esq_cima: { fixo: "aseguir", titulo: "A seguir" }, esq_meio: { fixo: "depois", titulo: "Depois" }, meio_cima: { fixo: "tarefasdia", titulo: "Tarefas do dia" } };
    app._blocos = cleanBlocos({ ...base, meio_meio: { fixo: "agora", titulo: "Acontecendo agora" } });
    let h = painel();
    const esq = col(h, "esquerda");
    const meio = col(h, "meio");
    assert.equal((h.match(/class="pn-now"/g) || []).length, 1, "once");
    assert.doesNotMatch(esq, /pn-now|Acontecendo agora/, "the A seguir without it");
    assert.match(esq, /class="hero-ev ticket many pn-hero"/);
    assert.match(text(app._pnSlot("esq_cima", app._blocos.esq_cima, app._painelPlan(EVENTS), new Date(NOW), nothing, true)), /^A seguir/, "the A seguir first in its block");
    assert.ok(meio.indexOf('id="acontecendo-agora"') > meio.indexOf("pn-tasks"), "in the block of the CorrerIA: under the Tarefas do dia");
    assert.match(text(app._pnNow(app._painelPlan(EVENTS), new Date(NOW))), /Acontecendo agora\s*Plantão[\s\S]*Gardenal/);
    assert.equal(app._fixosTem().agora, true, "the CorrerIA is told it has something to show");
    // the CorrerIA of before (no agora), or the Acontecendo agora off there: the A seguir with it on top, as it was
    app._blocos = cleanBlocos(base);
    h = painel();
    const esq2 = col(h, "esquerda");
    assert.ok(esq2.indexOf("pn-now") >= 0 && esq2.indexOf("pn-now") < esq2.indexOf("pn-hero"), "Acontecendo agora, then A seguir, in the same block");
    assert.equal((h.match(/class="pn-now"/g) || []).length, 1);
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
    assert.equal(q.linhas[1].valor.length, 40);
    assert.deepEqual(cleanQuadro({ titulo: "A", linhas: [{ nome: "x", valor: "1" }] }), { titulo: "A", n: 1, de: 1, linhas: [{ nome: "x", valor: "1", destaque: false }] });
  });
  it("the buttons: Tomei for whoever uses it, Tomado for a pet, Paguei, the initials of who did it", () => {
    const app = new App();
    app._app_ = { who_pick: true };
    const h = render(app._renderPainel({ head: nothing, events: EVENTS, memo: nothing })).html;
    assert.match(h, /class="full-cols pn-cols two"/, "no sheet now: two columns");
    assert.match(h, /aria-label="Luna tomou: Gardenal"/);
    assert.match(h, /aria-label="Tomei: Vitamina D"/);
    assert.match(h, /Paguei/);
    assert.match(h, /aria-label="Davi fez Camas \(\+10\)"/);
  });
});
