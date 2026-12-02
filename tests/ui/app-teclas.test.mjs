// tests/ui: as teclas do app inteiro (com a MockApi da prévia) na Tela cheia da Agora: o Esc sai (não com uma janela,
// a câmera ou dentro do CorrerIA; o Esc de dentro de uma janela fica nela), as setas passam as folhas do MemorIA (não com
// Ctrl, Alt, Shift ou Meta, nem escrevendo), o Ctrl+Espaço abre a Conversa e o «/» vai ao Buscar (não escrevendo,
// nem com uma janela aberta, nem na Tela cheia).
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
await import("../_lit.mjs");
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

/** A key on the page: what it is, where it came from (the element of composedPath) and whether the app took it. */
const tecla = (key, mais = {}, alvo = null) => {
  const ev = { key, code: key === " " ? "Space" : key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...mais, tomada: false };
  ev.preventDefault = () => (ev.tomada = true);
  ev.composedPath = () => (alvo ? [alvo] : []);
  return ev;
};
const dentro = (sel) => ({ closest: (s) => (s.split(",").some((x) => sel.includes(x.trim())) ? {} : null) });

describe("the keys of the app", () => {
  it("Tela cheia: Esc leaves it, but not with a window, the camera, inside the CorrerIA or from inside a window", async () => {
    const app = await abrir();
    app._wide = true;
    app._path = "";
    const fora = [];
    app._setFull = (on) => fora.push(on);
    app._full = true;
    for (const [estado, alvo] of [[{ _sheet: { name: "form" } }, null], [{ _cam: {} }, null], [{ _embed: true }, null], [{}, dentro(".sheet")]]) {
      Object.assign(app, estado);
      app._onKey(tecla("Escape", {}, alvo));
      for (const k of Object.keys(estado)) app[k] = k === "_embed" ? false : null;
    }
    assert.deepEqual(fora, [], "nothing left the Tela cheia");
    app._onKey(tecla("Escape", {}, dentro("div")));
    app._onKey(tecla("Escape"));
    assert.deepEqual(fora, [false, false]);
  });

  it("Tela cheia: → and ← step the sheets of the MemorIA; not with a modifier, a window or while typing", async () => {
    const app = await abrir();
    app._wide = true;
    app._path = "";
    app._full = true;
    const passos = [];
    app._memoStep = (n) => (passos.push(n), n > 0);
    const direita = tecla("ArrowRight");
    app._onKey(direita);
    const esquerda = tecla("ArrowLeft");
    app._onKey(esquerda);
    assert.deepEqual(passos, [1, -1]);
    assert.equal(direita.tomada, true, "a step taken: the key does not scroll the page");
    assert.equal(esquerda.tomada, false, "no step back: the key goes on");
    for (const m of ["ctrlKey", "metaKey", "altKey", "shiftKey"]) app._onKey(tecla("ArrowRight", { [m]: true }));
    app._onKey(tecla("ArrowRight", {}, dentro("input")));
    app._sheet = { name: "form" };
    app._onKey(tecla("ArrowRight"));
    app._sheet = null;
    app._wide = false;
    app._onKey(tecla("ArrowRight"));
    assert.deepEqual(passos, [1, -1], "none of these stepped");
  });

  it("Ctrl+Space: the Conversa; «/»: the Buscar, but not while typing, with a modifier, a window or the Tela cheia", async () => {
    const app = await abrir();
    let conversa = 0;
    app._toggleChatKey = () => (++conversa, conversa === 1);
    const ctrl = tecla(" ", { ctrlKey: true });
    app._onKey(ctrl);
    assert.equal(ctrl.tomada, true);
    const ctrl2 = tecla(" ", { ctrlKey: true });
    app._onKey(ctrl2);
    assert.equal(ctrl2.tomada, false, "nothing to toggle: the key goes on");
    app._onKey(tecla(" ", { ctrlKey: true, altKey: true }));
    assert.equal(conversa, 2);
    let busca = 0;
    app._toSearch = () => busca++;
    app._onKey(tecla("/", {}, dentro("textarea")));
    app._onKey(tecla("/", { ctrlKey: true }));
    app._sheet = { name: "form" };
    app._onKey(tecla("/"));
    app._sheet = null;
    app._wide = true;
    app._path = "";
    app._full = true;
    app._onKey(tecla("/"));
    app._full = false;
    app._onKey(tecla("a"));
    assert.equal(busca, 0);
    const barra = tecla("/");
    app._onKey(barra);
    assert.equal(busca, 1);
    assert.equal(barra.tomada, true);
  });
});
