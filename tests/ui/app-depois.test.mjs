// tests/ui: o que o app faz depois de desenhar (o updated, no app inteiro com a MockApi da prévia): o foco no campo do
// Buscar (com o cursor no fim), a semana do Calendário rolada até a hora de agora (no dia de hoje) ou até as 7, a aba das
// Configurações à vista na barra de abas, e o que cada aba lê ao abrir (Integrações: a IA, o uso e a MemorIA; Dados: os
// backups). E o A seguir com vários compromissos na mesma hora (um por linha, cada um com até quando e o calendário).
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

/** The app with a page that has the elements asked for (the others: none). */
async function comPagina(els) {
  const app = await abrir();
  Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => els[s] || null, querySelectorAll: () => [] }, configurable: true });
  app.toggleAttribute = () => {};
  app.setAttribute = () => {};
  app.removeAttribute = () => {};
  return app;
}

describe("after drawing", () => {
  it("the field of the Buscar gets the focus with the cursor at the end, once; one that refuses the cursor too", async () => {
    const campo = { value: "dent", focos: 0, focus() { this.focos++; }, setSelectionRange(a, b) { this.sel = [a, b]; } };
    const app = await comPagina({ "input[data-q='buscar']": campo });
    app._focusSearch = true;
    app.updated(new Map());
    app.updated(new Map());
    assert.equal(campo.focos, 1);
    assert.deepEqual(campo.sel, [4, 4]);
    campo.setSelectionRange = () => { throw new Error("type=search"); };
    app._focusSearch = true;
    app.updated(new Map());
    assert.equal(app._focusSearch, false);
  });

  it("the week of the Calendário scrolls to an hour before now on today, else to 7:00; no grid yet: it waits", async () => {
    const grade = { scrollTop: 0 };
    const app = await comPagina({});
    app._scrollWeek = true;
    app.updated(new Map());
    assert.equal(app._scrollWeek, true, "no grid yet");
    Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => (s === ".tgrid-scroll" ? grade : null), querySelectorAll: () => [] }, configurable: true });
    app._path = "/calendario";
    app._cursor = new Date(2020, 0, 1);
    app.updated(new Map());
    assert.equal(app._scrollWeek, false);
    const sete = grade.scrollTop;
    assert.ok(sete > 0, "another day: 7:00");
    app._cursor = new Date();
    app._scrollWeek = true;
    app.updated(new Map());
    assert.equal(grade.scrollTop, (sete / 7) * Math.max(0, new Date().getHours() - 1), "today: an hour before now");
  });

  it("Configurações: the open tab comes into sight; Integrações reads the AI, the use and the MemorIA; Dados the backups", async () => {
    const on = { offsetLeft: 500, offsetWidth: 100 };
    const barra = { scrollLeft: 0, clientWidth: 300, querySelector: () => on };
    const app = await comPagina({ ".more-tabs": barra });
    const lidos = [];
    app._refreshAi = (f) => lidos.push(["ia", f]);
    app._loadUsage = () => lidos.push(["uso"]);
    app._loadMemoria = () => lidos.push(["memoria"]);
    app._loadBackups = () => lidos.push(["backups"]);
    app._memoriaOn = () => true;
    app._path = "/config/integracoes";
    app.updated(new Map([["_path", ""]]));
    assert.equal(barra.scrollLeft, 308, "the tab at the right comes in");
    on.offsetLeft = 100;
    app._path = "/config/dados";
    app.updated(new Map([["_path", ""]]));
    assert.equal(barra.scrollLeft, 92, "the tab at the left comes in");
    on.offsetLeft = 150;
    app.updated(new Map([["_path", ""]]));
    assert.equal(barra.scrollLeft, 92, "in sight: stays");
    app._memoriaOn = () => false;
    app._path = "/config/integracoes";
    app.updated(new Map([["_path", ""]]));
    assert.deepEqual(lidos, [["ia", false], ["uso"], ["memoria"], ["backups"], ["backups"], ["ia", false], ["uso"]]);
  });

  it("A seguir with several at the same time: the time once, each one on its line", async () => {
    const app = await abrir();
    const s = new Date(2026, 10, 17, 18, 0);
    const lista = [
      { summary: "Treino", cal: "calendar.casa", start: s, end: new Date(2026, 10, 17, 19, 30), location: "Clube" },
      { summary: "Dentista", cal: "calendar.nada", start: s, end: new Date(2026, 10, 17, 19, 0) },
    ];
    app._cal = (id) => (id === "calendar.casa" ? { name: "Casa" } : null);
    app._clock = () => "";
    const t = text(app._ticketMany(lista, { label: "A seguir", pill: "em 40 min", now: new Date(2026, 10, 17, 17, 20) })).replace(/\s+/g, " ");
    assert.match(t, /A seguir em 40 min 2 compromissos 18:00 · hoje/);
    assert.match(t, /Treino até 19:30 · Casa · Clube/);
    assert.match(t, /Dentista até 19:00/);
    assert.match(render(app._ticketMany(lista, { label: "A seguir", pill: "", now: s })).html, /aria-label="A seguir: 2 compromissos às 18:00"/);
  });
});

describe("inside the CorrerIA, after drawing; a calendar that changes; Agora with something going on", () => {
  it("the Placar and the fixed blocks are told to the page around only when they change", async () => {
    const app = await comPagina({});
    const ditos = [];
    app._embedChat = true;
    app._started = true;
    app._tellChatSlot = () => {};
    let placar = true;
    app._placarAqui = () => placar;
    app._fixosTem = () => ({ folha: placar });
    app._tellParent = (k, v) => ditos.push([k, v.tem]);
    app.updated(new Map());
    app.updated(new Map());
    placar = false;
    app.updated(new Map());
    assert.deepEqual(ditos, [["placar", true], ["fixos", { folha: true }], ["placar", false], ["fixos", { folha: false }]]);
  });
  it("a new calendar or one that went away: the names read again; a known one that changed: only its state", async () => {
    const app = await abrir();
    let lidas = 0;
    app.api.registry = async () => (lidas++, { entities: { "calendar.novo": {} } });
    const id = Object.keys(app._states).find((k) => k.startsWith("calendar."));
    assert.ok(id, "the preview has calendars");
    app._onCalendar({ entity_id: id, new_state: { state: "on", attributes: {} } });
    await new Promise((r) => setImmediate(r));
    assert.equal(lidas, 0, "a known one changed: no reading");
    assert.equal(app._states[id].state, "on");
    const antes = lidas;
    app._onCalendar({ entity_id: "calendar.novo", new_state: { state: "off", attributes: {} } });
    app._onCalendar({ entity_id: "calendar.novo", new_state: null });
    await new Promise((r) => setImmediate(r));
    assert.equal(lidas, antes + 2);
    assert.equal("calendar.novo" in app._states, false);
    assert.deepEqual(app._entities, { "calendar.novo": {} });
    app.api.registry = async () => Promise.reject(new Error("fora do ar"));
    app._onCalendar({ entity_id: "calendar.outro", new_state: null });
    await new Promise((r) => setImmediate(r));
  });
  it("Agora with an appointment going on: its card says until when, and what comes next", async () => {
    const app = await abrir();
    // meio-dia de hoje: perto da meia-noite, o Dentista (1 h depois) caía amanhã e saía do Depois
    const agora = new Date(); agora.setHours(12, 0, 0, 0);
    const ev = (summary, a, b) => ({ summary, cal: "calendar.casa", uid: summary, start: new Date(agora.getTime() + a * 60000), end: new Date(agora.getTime() + b * 60000), allDay: false });
    app._now = agora.getTime();
    app._events = () => [ev("Reunião", -30, 30), ev("Dentista", 60, 120)];
    const t = text(app._renderNow()).replace(/\s+/g, " ");
    assert.match(t, /Agora termina [^]*Reunião[^]*Depois \d\d:\d\d Dentista/);
  });
});
