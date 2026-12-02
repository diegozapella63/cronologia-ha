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
