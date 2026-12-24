// tests/ui: CronologIA 1.182.0 (o dono: "no agora do cronologia faltou a parte de resumos e um card bonitinho algo para
// ficar aparecendo, igual o resolvia, inventaria, etc..."): o caderno (o olá e o que falta hoje; sem nada, o carimbo EM
// DIA) no alto do Agora e, no computador, ao lado dele, a busca e o cartão Resumo. Na Tela cheia, nada disso.
// Os dados são de uma casa inventada (Ana, Beto).
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render, text } = await import("../_lit.mjs");
const { nothing } = await import("../../frontend/vendor/lit-all.min.js");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { nomes, hojeFalta } = await import("../../frontend/src/agora-resumo.js");
const { MONTHS, WEEKDAYS } = await import("../../frontend/src/util.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ler = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  return app;
}

// 10/03/2026, 10:00 (terça)
const AGORA = new Date(2026, 2, 10, 10, 0);
const casa = (mais = {}) => ({
  meds: [
    { key: "m1", summary: "Vitamina D", who: "Ana", state: "atrasado", taken: false, start: "2026-03-10T08:00:00" },
    { key: "m2", summary: "Ômega 3", who: "Beto", state: "tomado", taken: true, start: "2026-03-10T08:00:00" },
    { key: "m3", summary: "Colírio", who: "Ana", state: "pulado", taken: false, start: "2026-03-10T09:00:00" },
  ],
  routines: [
    { key: "r1", summary: "Regar as plantas", done: null, period: "noite" },
    { key: "r2", summary: "Varrer a varanda", done: { by: "Beto" }, period: "manha" },
  ],
  bills: [
    { key: "b1", summary: "Internet", value: 99.9, due: "2026-03-08", paid: false, overdue: true, cal: "calendar.x" },
    { key: "b2", summary: "Água", value: 50, due: "2026-03-15", paid: false, overdue: false, cal: "calendar.x" },
  ],
  maint: [],
  checks: {},
  people: [],
  caregivers: [],
  gerencia: { ligado: false, contas: [] },
  todos: {
    lists: [],
    items: [
      { key: "t1", summary: "Trocar a lâmpada", done: false, overdue: true, days: -2 },
      { key: "t2", summary: "Pagar o boleto", done: false, overdue: false, days: 0 },
      { key: "t3", summary: "Lavar o carro", done: false, overdue: false, days: 3 },
      { key: "t4", summary: "Arrumar a gaveta", done: false, undated: true },
    ],
  },
  ...mais,
});

describe("1.182.0: o caderno e o Resumo do Agora", () => {
  it("hojeFalta: the doses not taken (not the skipped), the routines not done, the tasks of today or late, the bills due", async () => {
    const app = await novoApp();
    app._now = AGORA.getTime();
    app._home = casa();
    const f = hojeFalta(app, AGORA);
    assert.deepEqual(f.medsFalta.map((m) => m.key), ["m1"]);
    assert.equal(f.meds.length, 2, "the skipped dose leaves the count");
    assert.deepEqual(f.rotFalta.map((r) => r.key), ["r1"]);
    assert.deepEqual(f.todos.map((t) => t.key), ["t1", "t2"]);
    assert.deepEqual(f.contas.map((b) => b.id), ["b1"]);
    assert.equal(f.total, 5);
    assert.deepEqual(f.atrasados.map((a) => a.nome), ["Vitamina D", "Trocar a lâmpada", "Internet"]);
    // nas férias, a casa e as tarefas descansam
    app._awayNow = () => true;
    const fe = hojeFalta(app, AGORA);
    assert.equal(fe.rot.length + fe.todos.length, 0);
    assert.equal(fe.total, 2);
  });

  it("1.183.0, the tear-off calendar (the signature of the CronologIA): the month, the day, the hello, how many for today and what they are; nothing left: EM DIA", async () => {
    const app = await novoApp();
    app._now = AGORA.getTime();
    app._home = casa();
    const v = app._renderNowHero(AGORA);
    const h = render(v).html;
    assert.match(h, /<div class="folhinha now-hero">/);
    assert.equal((h.match(/class="fl-argola"/g) || []).length, 2, "the two rings of a desk calendar");
    assert.equal((h.match(/class="fl-baixo/g) || []).length, 2, "the pages of the next days underneath");
    assert.doesNotMatch(h, /class="ring"|hero-card/, "not the notebook of the ResolvIA");
    // 1.211.0: o dia da semana em frase normal («Terça»), sem as maiúsculas espaçadas
    const dia = WEEKDAYS[AGORA.getDay()];
    assert.match(text(v), new RegExp(`^${MONTHS[AGORA.getMonth()]}\\s*${AGORA.getFullYear()}\\s*${AGORA.getDate()}\\s*${dia[0].toUpperCase() + dia.slice(1)}\\s*Bom dia`));
    assert.match(text(v), /5\s*para hoje/);
    assert.match(text(v), /3 atrasados · 1 remédio · 1 rotina · 2 tarefas · 1 conta/);
    assert.doesNotMatch(h, /class="fl-carimbo"/);
    app._home = casa({ meds: [], routines: [], bills: [], todos: { lists: [], items: [] } });
    const t = text(app._renderNowHero(AGORA));
    assert.match(t, /Tudo\s*em dia/);
    assert.match(t, /Nada pendente hoje\. Aproveita\./);
    assert.match(render(app._renderNowHero(AGORA)).html, /<div class="fl-carimbo">EM DIA<\/div>/);
    // before the index arrives: nothing (it would say «em dia» for nothing)
    app._home = null;
    assert.equal(app._renderNowHero(AGORA), nothing);
    assert.equal(app._renderNowResumo(AGORA), nothing);
  });

  it("the Resumo: one row per subject, the late first, each one leads to its card", async () => {
    const app = await novoApp();
    app._now = AGORA.getTime();
    app._home = casa();
    const proximo = { summary: "Dentista", start: new Date(2026, 2, 10, 15, 0), end: new Date(2026, 2, 10, 16, 0) };
    const linhas = app._resumoLinhas(AGORA, { next: proximo });
    assert.deepEqual(linhas.map((l) => l.nome), ["Atrasados", "A seguir", "Remédios", "Rotinas", "Tarefas", "Contas"]);
    assert.deepEqual(linhas.map((l) => l.lado), ["3", "15:00", "1/2", "1/2", "2", "R$ 99,90"]);
    assert.equal(linhas[0].valor, "Vitamina D, Trocar a lâmpada e mais 1");
    assert.equal(linhas[2].valor, "Vitamina D · Ana");
    assert.equal(linhas[5].valor, "Internet · atrasada");
    assert.equal(linhas[0].tom, "late");
    const v = app._renderNowResumo(AGORA, { next: proximo });
    const h = render(v).html;
    assert.match(h, /<section class="panel home-resumo" id="agora-resumo">\s*<div class="chores-head sec-head ">/);
    assert.match(text(v), /^Resumo/);
    assert.equal((h.match(/class="fact-row go"/g) || []).length, 6);
    assert.match(h, /<dd class="fv late">3<\/dd>/);
    // the row leads to its card: opens it when closed and scrolls to it
    const visto = [];
    const head = {};
    const cartao = { classList: { contains: (c) => c === "fechada" }, querySelector: () => head, scrollIntoView: (o) => visto.push(o) };
    Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => (s === "#remedios-hoje" ? cartao : null), querySelectorAll: () => [] }, configurable: true });
    const dobrou = [];
    app._toggleFold = (el) => dobrou.push(el);
    linhas[2].ir();
    assert.deepEqual(dobrou, [head]);
    assert.deepEqual(visto, [{ behavior: "smooth", block: "start" }]);
    linhas[3].ir(); // #casa não está na tela: nada
    assert.equal(visto.length, 1);
    // the appointment opens
    const abertos = [];
    app._openEvent = (e) => abertos.push(e);
    linhas[1].ir();
    assert.deepEqual(abertos, [proximo]);
  });

  it("the Resumo with everything done and with nothing", async () => {
    const app = await novoApp();
    app._now = AGORA.getTime();
    app._home = casa({
      meds: [{ key: "m2", summary: "Ômega 3", who: "", state: "tomado", taken: true }],
      routines: [{ key: "r2", summary: "Varrer a varanda", done: { by: "Beto" } }],
      bills: [{ key: "b2", summary: "Água", value: null, due: "2026-03-11", paid: false, overdue: false, cal: "calendar.x" }],
      todos: { lists: [], items: [] },
    });
    const agoraEv = { summary: "Reunião", start: new Date(2026, 2, 10, 9, 30), end: new Date(2026, 2, 10, 10, 30) };
    const l = app._resumoLinhas(AGORA, { current: agoraEv });
    assert.deepEqual(l.map((x) => [x.nome, x.valor, x.lado, !!x.ir]), [
      ["Agora", "Reunião", "até 10:30", true],
      ["Remédios", "Todos tomados", "1/1", false],
      ["Rotinas", "Tudo feito hoje", "1/1", false],
      ["Contas", "Água · vence amanhã", "1", true],
    ]);
    app._home = casa({ meds: [], routines: [], bills: [], todos: { lists: [], items: [] } });
    const vazio = app._resumoLinhas(AGORA);
    assert.deepEqual(vazio.map((x) => [x.nome, x.valor, x.lado, x.ir]), [["Hoje", "Nada pendente", "Em dia", null]]);
    const h = render(app._renderNowResumo(AGORA)).html;
    assert.match(h, /class="fact-row " role="group" tabindex="-1"/);
    assert.equal(nomes(["A", "B"]), "A, B");
  });

  it("the row keys: Enter leads (not while composing, not another key); a row without a card binds nothing", async () => {
    const app = await novoApp();
    app._now = AGORA.getTime();
    // a routine of yesterday (late), a task of today (not late) and a bill due today
    app._home = casa({
      meds: [],
      routines: [{ key: "r1", summary: "Regar as plantas", done: null, yesterday: true }],
      bills: [{ key: "b3", summary: "Luz", value: 80, due: "2026-03-10", paid: false, overdue: false, cal: "calendar.x" }],
      todos: { lists: [], items: [{ key: "t2", summary: "Pagar o boleto", done: false, overdue: false, days: 0 }] },
    });
    const l = app._resumoLinhas(AGORA);
    assert.deepEqual(l.map((x) => [x.nome, x.tom, x.valor]), [
      ["Atrasados", "late", "Regar as plantas"],
      ["Rotinas", "late", "Regar as plantas"],
      ["Tarefas", "violet", "Pagar o boleto"],
      ["Contas", "gold", "Luz · vence hoje"],
    ]);
    const idas = [];
    app._irCartao = (id) => idas.push(id);
    const r = render(app._renderNowResumo(AGORA));
    const teclas = r.fns.filter((_, i) => r.html.includes(`data-on-keydown="${i}"`));
    assert.equal(teclas.length, 4);
    teclas[2]({ key: "Enter", isComposing: false, keyCode: 13 });
    teclas[2]({ key: "Enter", isComposing: true, keyCode: 229 });
    teclas[2]({ key: "Enter", isComposing: false, keyCode: 229 });
    teclas[2]({ key: "Escape", isComposing: false, keyCode: 27 });
    assert.deepEqual(idas, ["tarefas"]);
    // with nothing pending: the one row is a group, with no click and no keydown
    app._home = casa({ meds: [], routines: [], bills: [], todos: { lists: [], items: [] } });
    const v = render(app._renderNowResumo(AGORA));
    assert.equal(v.fns.length, 2);
    assert.ok(v.fns.every((f) => f === nothing), "no click and no keydown (lit binds nothing)");
  });

  it("Agora: the search in a line of its own, the notebook and the Resumo on top of the cards on the computer; the notebook alone on the phone; none in Tela cheia", async () => {
    const app = await novoApp();
    app._home = casa();
    app._desk = true;
    const h = render(app._renderNow()).html;
    // 1.221.0 (CR-T21, FA-V07: a folhinha solta no meio de um vazio): o Procurar em cima, e a folhinha e o Resumo, os dois
    // primeiros da grade dos cartões
    assert.match(h, /<div class="busca-linha now-busca">[\s\S]*?<div class="now-grade "><div class="folhinha now-hero">[\s\S]*?<\/div><section class="panel home-resumo" id="agora-resumo">[\s\S]*?<\/section>\s*<div class="panel meds/);
    assert.equal((h.match(/now-busca/g) || []).length, 1);
    assert.doesNotMatch(h, /home-top|home-side/);
    app._desk = false;
    const c = render(app._renderNow()).html;
    assert.match(c, /<div class="folhinha now-hero">/);
    assert.doesNotMatch(c, /agora-resumo|now-grade/);
    app._fullOn = () => true;
    const t = render(app._renderNow()).html;
    assert.doesNotMatch(t, /now-hero|agora-resumo/);
  });

  it("the CSS: the Resumo only on the computer, beside the notebook, as in the ResolvIA", () => {
    const css = ler("frontend/src/agora-resumo.js");
    assert.match(css, /\.facts \{\s+display: none;/);
    // 1.202.0 (o dono: "deixar alinhado"): as colunas dos cartões; 1.221.0: na própria grade deles, a folhinha à esquerda, o
    // Resumo à direita e o primeiro cartão embaixo da folhinha; para a altura do Resumo, quem cresce é a folha do dia
    assert.match(css, /@media \(min-width: 1000px\) \{[\s\S]*?\.now-grade > \.folhinha \{\s+grid-column: 1;\s+display: flex;\s+flex-direction: column;/);
    assert.match(css, /\.now-grade > \.folhinha > \.fl-folha \{\s+flex: 1 0 auto;/);
    assert.match(css, /\.now-grade > \.panel\.home-resumo \{\s+grid-column: 2;[\s\S]*?\.now-grade > \.home-resumo \+ \* \{\s+grid-column: 1;/);
    assert.match(ler("frontend/src/styles.js"), /\.now-page > \.now-busca \{\s+margin-bottom: 18px;/);
    assert.match(css, /\.fact-row \{\s+display: grid;\s+grid-template-columns: 150px minmax\(0, 1fr\) auto;/);
    assert.match(css, /\.fact-row:last-child \{\s+border-bottom: 0;/);
    assert.doesNotMatch(css, /:hover/, "passing the mouse paints nothing");
    // 1.183.0: the tear-off calendar, its own drawing (the band in the color of the app, the day in it, the perforation);
    // the notebook of the ResolvIA is gone from here
    assert.match(css, /\.fl-topo \{[\s\S]*?background: var\(--rv-accent\);/);
    assert.match(css, /\.fl-num \{[\s\S]*?color: var\(--rv-accent-ink\);/);
    assert.match(css, /\.fl-folha \{[\s\S]*?background-image: radial-gradient\(/);
    assert.doesNotMatch(ler("frontend/src/styles.js"), /\.hero-card|\.rings \{/);
    assert.match(ler("frontend/src/cronologia-app.js"), /agoraResumoStyles, anexosStyles, unsafeCSS\(medInfoStyles\)\];/); // 1.193.0 + 1.204.0
  });
});
