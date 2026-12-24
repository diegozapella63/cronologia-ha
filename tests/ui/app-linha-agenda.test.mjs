// tests/ui: uma linha da agenda (o _renderRow e o _evMark, no app inteiro com a MockApi da prévia): o horário (de um
// compromisso que começa antes ou segue depois, o que acaba à meia-noite, o dia todo de vários dias, a parte do dia de
// uma rotina, o Qualquer hora), o que vem embaixo (a dose e quem toma, o valor da conta, a lista do ResolvIA, os pontos e
// o que falta), a marca (feito, pulado, em parte, a dose não tomada) e o ícone de repetir (a agenda, a rotina que volta,
// a manutenção a cada N), e o Quem fez ao lado. Nomes inventados (Ana, Beto).
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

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
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}

const D = (d, h = 0, m = 0) => new Date(2026, 10, d, h, m);
const DIA = D(17);
/** The line of e on 17 Nov 2026 (now: 17 Nov, 12:00), with what the app says about it stubbed. */
function linha(app, e, { check = null, parte = null, placar = true, quem = null, cal = { name: "Casa" } } = {}) {
  app._now = D(17, 12).getTime();
  app._checkOf = () => check;
  app._partOfEvent = () => parte;
  app._scoreOn = () => placar;
  app._pickWho = () => !!quem;
  app._markerOf = () => quem;
  app._cal = () => cal;
  app._renderQuickWho = (nome, pts) => `Quem fez ${nome} ${pts}`;
  const v = app._renderRow({ cal: "calendar.casa", uid: "u", location: "", ...e }, DIA);
  return { t: text(v).replace(/\s+/g, " ").trim(), h: render(v).html };
}

describe("a line of the agenda", () => {
  it("the time: begins before, goes on after, ends at midnight; all day of several days; the part of the day; any time", async () => {
    const app = await abrir();
    assert.match(linha(app, { summary: "Plantão", start: D(16, 20), end: D(18, 8) }).t, /^… segue Plantão/);
    assert.match(linha(app, { summary: "Festa", start: D(17, 20), end: D(18, 0) }).t, /^20:00 00:00 Festa/);
    assert.match(linha(app, { summary: "Viagem", allDay: true, start: D(16), end: D(19) }).t, /^Dia 2\/3 Viagem/);
    assert.match(linha(app, { summary: "Feriado", allDay: true, start: D(17), end: D(18) }).t, /^Dia todo Feriado/);
    assert.match(linha(app, { summary: "Louça", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", period: "noite", who: "Ana" } }).t, /^Noite Louça Ana · Casa/);
    assert.match(linha(app, { summary: "Varrer", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", who: "Ana" } }).t, /^Qualquer hora Varrer/);
    assert.match(linha(app, { summary: "Luz", allDay: true, start: D(17), end: D(18), kind: { kind: "conta", value: 120 } }).t, /^Dia todo Luz R\$\s120,00 · Casa/);
  });

  it("under the title: the dose and whose; a task of a list; the points and what is left; no calendar: nothing", async () => {
    const app = await abrir();
    assert.match(linha(app, { summary: "Losartana", start: D(17, 8), end: D(17, 8, 15), kind: { kind: "remedio", dose: "1", who: "Ana" } }).t, /Losartana 1 · Ana · Casa/);
    let r = linha(app, { summary: "Regar", allDay: true, start: D(17), end: D(18), todo: { done: false, points: 5, listName: "Jardim" } }, { cal: null });
    assert.match(r.t, /Regar \+5 · Jardim · ResolvIA/);
    r = linha(app, { summary: "Luz", allDay: true, start: D(17), end: D(18), gerencia: { id: 1 } }, { cal: null });
    assert.match(r.t, /Luz GerencIA/);
    r = linha(app, { summary: "Louça", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", points: 10, who: "Ana" } }, { parte: { done: 0.5, points: 5 } });
    assert.match(r.t, /\+5 · falta 50% · Ana · Casa/);
    assert.match(r.h, /ev-done part" style="--f:50%" title="Feita em parte: falta 50%"/);
    r = linha(app, { summary: "Louça", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", points: 10, who: "Ana" } }, { placar: false });
    assert.doesNotMatch(r.t, /\+10/);
    r = linha(app, { summary: "Reunião", start: D(17, 15), end: D(17, 16) }, { cal: null });
    assert.doesNotMatch(r.h, /ev-sub/);
  });

  it("the mark: done, skipped (Pulado for a dose), done in part, a dose of a day that went by not taken; going on now", async () => {
    const app = await abrir();
    const louca = { summary: "Louça", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", who: "Ana" } };
    assert.match(linha(app, louca, { check: {} }).h, /ev-done  " title="Feito"/);
    assert.match(linha(app, louca, { check: { skipped: true } }).h, /title="Pulada"/);
    assert.match(linha(app, louca, { check: { part: { frac: 0.25 } } }).h, /title="Feita em parte \(25%\)"/);
    assert.match(linha(app, louca, { check: { part: { frac: 0.25 } }, parte: { done: 0.75 } }).h, /--f:75%/);
    const dose = { summary: "Losartana", start: D(16, 8), end: D(16, 8, 15), kind: { kind: "remedio", who: "Ana" } };
    assert.match(linha(app, dose).h, /missed" title="Não tomado"/);
    assert.match(linha(app, dose, { check: { skipped: true } }).h, /title="Pulado"/);
    assert.match(linha(app, { summary: "Regar", allDay: true, start: D(17), end: D(18), todo: { done: { at: 1 }, listName: "Jardim" } }).h, /ev-done sq/);
    assert.match(linha(app, { summary: "Filtro", allDay: true, start: D(17), end: D(18), kind: { kind: "manutencao", every: { n: 3, unit: "meses" } } }, { check: {} }).h, /class="ev-row  {2}"/, "a maintenance is never shown done here");
    assert.match(linha(app, { summary: "Reunião", start: D(17, 11), end: D(17, 13) }).h, /ev-row  live/);
  });

  it("it repeats: by the calendar, a routine that comes back, a maintenance every N; Quem fez beside it, without the icon", async () => {
    const app = await abrir();
    assert.match(linha(app, { summary: "Pilates", start: D(17, 18), end: D(17, 19), rrule: "FREQ=WEEKLY" }).h, /ev-rep" title="[^"]+"/);
    assert.match(linha(app, { summary: "Cama", allDay: true, start: D(17), end: D(18), kind: { kind: "rotina", after: { n: 2, unit: "dias" } } }).h, /title="Volta 2 dias depois de feita"/);
    assert.match(linha(app, { summary: "Filtro", allDay: true, start: D(17), end: D(18), kind: { kind: "manutencao", every: { n: 6, unit: "meses" } } }).h, /title="A cada 6 meses"/);
    const r = linha(app, { summary: "Cama", allDay: true, start: D(17), end: D(18), rrule: "FREQ=DAILY", kind: { kind: "rotina", points: 5 } }, { quem: { quick: true, pts: 5, mark() {} } });
    assert.match(r.h, /^<div class="ev-line" data-resultado>/);
    assert.match(r.t, /Quem fez Cama 5$/);
    assert.doesNotMatch(r.h, /ev-rep/);
  });
});

describe("how a line can be marked here (_markerOf)", () => {
  const marcador = async ({ check = null, parte = null, quem = false, placar = true, maint = [] } = {}) => {
    const app = await abrir();
    app._now = D(17, 12).getTime();
    app._checkOf = () => check;
    app._partOfEvent = () => parte;
    app._pickWho = () => quem;
    app._scoreOn = () => placar;
    const ix = app._ix();
    app._ix = () => ({ ...ix, maint });
    const feito = [];
    for (const f of ["_markDone", "_undoCheck", "_check", "_todoDone", "_maintDone"]) app[f] = (...a) => feito.push([f, ...a.filter((x) => typeof x !== "object" || x === null)]);
    return { app, feito, m: (e, dia = DIA) => app._markerOf({ cal: "calendar.casa", uid: "u", summary: "X", ...e }, dia) };
  };
  it("a routine or a dose: today or before, not later; done on another day: only shown", async () => {
    const { m, feito } = await marcador();
    const rot = { kind: { kind: "rotina", points: 10 } };
    m(rot).mark("Ana");
    m(rot).unmark();
    assert.equal(m(rot, D(18)).mark, null, "tomorrow: not yet");
    const dose = { kind: { kind: "remedio" } };
    m(dose).mark();
    m(dose).unmark();
    assert.equal(m(dose, D(18)).mark, null);
    assert.equal(m({ ...rot, movedDone: { day: "2026-11-16" } }).mark, null);
    assert.ok(m({ ...rot, movedDone: { item: {} } }).mark, "done here as an item of the list: it can be marked");
    assert.deepEqual(feito.map((x) => x[0]), ["_markDone", "_undoCheck", "_check", "_undoCheck"]);
  });
  it("a task any day; a maintenance only the one that moves; a bill: nothing here", async () => {
    const { m, feito } = await marcador({ maint: [{ cal: "calendar.casa", uid: "f", canMove: true }, { cal: "calendar.casa", uid: "g", canMove: false }] });
    const t = m({ todo: { done: false, points: 0 } }, D(20));
    t.mark("Beto");
    t.unmark();
    m({ uid: "f", kind: { kind: "manutencao" } }).mark("Ana");
    assert.equal(m({ uid: "g", kind: { kind: "manutencao" } }).mark, null);
    const conta = m({ gerencia: { id: 1 } });
    assert.deepEqual([conta.kind, conta.mark, conta.unmark], ["conta", null, null]);
    assert.deepEqual(feito.map((x) => x[0]), ["_todoDone", "_todoDone", "_maintDone"]);
  });
  it("Quem fez: a routine, a maintenance, a task with points; not done ones; the points of the rest or of what was done in part", async () => {
    const { m } = await marcador({ quem: true });
    assert.equal(m({ kind: { kind: "rotina", points: 10 } }).quick, true);
    assert.equal(m({ todo: { done: false, points: 0 } }).quick, false, "a task without points: the plain check");
    assert.equal(m({ todo: { done: false, points: 4 } }).quick, true);
    assert.equal(m({ kind: { kind: "remedio" } }).quick, false);
    const parte = await marcador({ quem: true, parte: { done: 0.5, points: 5 } });
    assert.equal(parte.m({ kind: { kind: "rotina", points: 10 } }).pts, 5, "what is left");
    const feita = await marcador({ check: {}, parte: { done: 1, points: 7 } });
    const r = feita.m({ kind: { kind: "rotina", points: 10 } });
    assert.deepEqual([r.done, r.quick, r.pts], [true, false, 7], "done: the points it got");
    const sem = await marcador({ placar: false });
    assert.equal(sem.m({ kind: { kind: "rotina", points: 10 } }).pts, 0);
  });
});
