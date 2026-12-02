// tests/ui: os gestos e as entradas do que abre por cima de uma janela, no app inteiro (com a MockApi da prévia): arrastar
// para o lado passa de aba (não antes da primeira nem depois da última, nem com uma janela aberta; dentro do Mais, para
// a direita volta ao menu e para a esquerda não faz nada; um toque curto ou em pé não conta); o microfone e o menu do clipe
// ganham a entrada deles no histórico e a perdem quando fecham (não na janela do CorrerIA, sem janela ou com a câmera).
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

/** A finger from x 300 to x+dx (and dy) in t ms. */
const arrastar = (app, dx, { dy = 0, ms = 100 } = {}) => {
  app._sw = { x: 300, y: 300, at: Date.now() - ms };
  app._onSwipeEnd({ changedTouches: [{ clientX: 300 + dx, clientY: 300 + dy }] });
};

describe("swiping between the tabs", () => {
  it("to the next or the one before, not past the ends, not with a window; a short, slow or upright one does not count", async () => {
    const app = await abrir();
    const abas = [];
    app._goTab = (p) => abas.push(p);
    app._path = "";
    arrastar(app, -150);
    arrastar(app, 150);
    app._path = "/calendario";
    arrastar(app, 150);
    app._path = "/mais";
    arrastar(app, -150);
    assert.deepEqual(abas, ["/calendario", ""], "past the first and the last: nothing");
    arrastar(app, 150);
    assert.equal(abas.length, 3);
    app._path = "";
    arrastar(app, -40);
    arrastar(app, -150, { dy: 120 });
    arrastar(app, -150, { ms: 1000 });
    app._sheet = "form";
    arrastar(app, -150);
    app._sheet = null;
    app._sw = null;
    app._onSwipeEnd({ changedTouches: [] });
    assert.equal(abas.length, 3, "none of these");
    assert.equal(app._sw, null);
  });
  it("inside Mais: to the right goes back to the menu; to the left nothing", async () => {
    const app = await abrir();
    let menu = 0;
    app._goMenu = () => (menu++, Promise.resolve());
    app._goTab = () => assert.fail("not a tab");
    app._path = "/config";
    arrastar(app, -150);
    assert.equal(menu, 0);
    arrastar(app, 150);
    assert.equal(menu, 1);
  });
});

describe("the entry of what opens over a window", () => {
  it("recording: its entry; stopped: the entry goes once; not for the CorrerIA window, without a window or with the camera", async () => {
    const app = await abrir();
    const pos = [];
    let voltas = 0;
    history.pushState = (s) => (pos.push(s), (history.state = s));
    history.back = () => voltas++;
    app._novoPasso = () => {};
    history.state = { rvSheet: true };
    app._sheet = "form";
    app._rec = {};
    for (const [k, v] of [["_janela", true], ["_cam", {}]]) {
      app[k] = v;
      app._overSync();
      app[k] = k === "_janela" ? false : null;
    }
    assert.equal(pos.length, 0);
    app._overSync();
    assert.deepEqual(pos, [{ rvSheet: true, rvOver: true }]);
    app._overSync();
    assert.equal(pos.length, 1, "it has its entry already");
    app._rec = null;
    app._overSync();
    app._overSync();
    assert.equal(voltas, 1, "one Back, not one per render");
    assert.equal(app._overPop, true);
    app._overPop = false;
    history.state = {};
    app._overSync();
    assert.equal(voltas, 1, "nothing wanted, nothing there");
    app._rec = {};
    history.state = null;
    history.pushState = () => {
      throw new Error("no history here");
    };
    app._overSync();
    app._sheet = null;
    app._overSync();
  });
});
