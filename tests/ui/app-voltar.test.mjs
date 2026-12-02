// tests/ui: o Voltar do celular (o popstate) no app inteiro, com a MockApi da prévia, em cada estado: a janela do
// CorrerIA não mexe; o passo do Trazer eventos volta às opções; a janela aberta de dentro de outra volta para ela (não com
// a câmera); o microfone para sem fechar a janela; a Tela cheia sai (não dentro do CorrerIA); a seleção acaba; o caminho
// vira o canônico. E o Fechar de uma janela conta as entradas dela (a de baixo, o passo, a que sobrou, o microfone).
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

const voltar = (app, state) => {
  history.state = state;
  app._onPopState();
};

describe("the Back of the phone, each state", () => {
  it("the window of the CorrerIA: nothing; the step of Trazer eventos: back to the choices", async () => {
    const app = await abrir();
    app._janela = true;
    app._sheet = "form";
    voltar(app, {});
    assert.equal(app._sheet, "form", "the CorrerIA's own Back");
    app._janela = false;
    app._sheet = "import";
    app._form = { step: "paste", error: "x" };
    app._passo = true;
    voltar(app, { rvSheet: true });
    assert.equal(app._passo, false);
    assert.equal(app._sheet, "import");
    assert.equal(app._form.step, "pick");
    assert.equal(app._form.error, null);
    // the step of another window: only the flag goes, the rest of the Back goes on (the window closes)
    app._sheet = "form";
    app._form = {};
    app._passo = true;
    voltar(app, {});
    assert.equal(app._passo, false);
    assert.equal(app._sheet, null);
  });

  it("the window opened from another goes back to it; not with the camera, nor with no window", async () => {
    const app = await abrir();
    const pai = { sheet: "add", form: { a: 1 }, guarda: null };
    app._sheet = "import";
    app._form = { step: "pick" };
    app._parentSheet = pai;
    voltar(app, { rvSheet: true });
    assert.equal(app._sheet, "add");
    assert.deepEqual(app._form, { a: 1 });
    assert.equal(app._parentSheet, null);
    app._parentSheet = pai;
    app._cam = { stop() {} };
    app._closeCamera = () => (app._cam = null);
    voltar(app, { rvSheet: true, rvCam: true });
    assert.equal(app._parentSheet, pai, "the camera first");
    app._cam = null;
    app._sheet = null;
    voltar(app, { rvSheet: true });
    assert.equal(app._parentSheet, null, "no window: the parent is forgotten");
    assert.equal(app._sheet, null);
  });

  it("recording: the Back stops it and the window stays; the Tela cheia leaves, not inside the CorrerIA; the selection ends", async () => {
    const app = await abrir();
    app._sheet = "form";
    app._form = { step: "voice", rec: "on" };
    let parou = 0;
    app._rec = {};
    app._stopVoice = () => (parou++, (app._rec = null));
    voltar(app, { rvSheet: true });
    assert.equal(parou, 1);
    assert.equal(app._sheet, "form");
    assert.equal(app._form.rec, "off");
    app._sheet = null;
    const cheia = [];
    app._setFull = (on, popped) => cheia.push([on, popped]);
    app._full = true;
    app._embed = true;
    voltar(app, {});
    app._embed = false;
    voltar(app, { rvFull: true });
    voltar(app, {});
    assert.deepEqual(cheia, [[false, true]]);
    app._full = false;
    app._csel = { ids: [] };
    voltar(app, { rvSel: true });
    assert.ok(app._csel, "its entry is still there");
    voltar(app, {});
    assert.equal(app._csel, null);
  });

  it("the path of the entry becomes the canonical one", async () => {
    const app = await abrir();
    voltar(app, { rvPath: "/calendario" });
    assert.equal(app._path, "/calendario");
    voltar(app, { rvPath: "/config/integracoes" });
    assert.equal(app._path, "/config");
    assert.equal(history.state.rvPath, "/config", "the entry is fixed too");
    voltar(app, { rvPath: "/nada" });
    assert.equal(app._path, "", "a path that is no screen: the Agora");
    voltar(app, null);
    assert.equal(app._path, "");
  });

  it("closing a window goes back over its entries: the window under it, the step, the one left by the camera, the microphone", async () => {
    const app = await abrir();
    const idas = [];
    app._popEntry = (flag, n) => (idas.push(n), Promise.resolve());
    const fechar = (estado, st) => {
      Object.assign(app, { _sheet: "form", _form: {} }, estado);
      history.state = st;
      return app._closeSheet();
    };
    await fechar({}, { rvSheet: true });
    await fechar({ _parentSheet: { sheet: "add" } }, { rvSheet: true, rvSub: true, rvStep: true, rvOver: true });
    await fechar({ _parentSheet: { sheet: "add" }, _sobra: true }, { rvSheet: true, rvSub: true });
    await fechar({ _sobra: true }, { rvSheet: true });
    await fechar({}, null);
    assert.deepEqual(idas, [1, 4, 2, 2, 1]);
    assert.equal(app._sobra, false);
    app._sheet = null;
    await app._closeSheet();
    assert.equal(idas.length, 5, "nothing open: nothing to close");
  });
});

describe("a window opened from another, and opening an event", () => {
  it("with nothing open, it is a window of its own; over another: its entry, or the one left by the camera taken over; the CorrerIA window puts none", async () => {
    const app = await abrir();
    const pos = [];
    const troca = [];
    history.pushState = (st) => (pos.push(st), (history.state = st));
    history.replaceState = (st) => (troca.push(st), (history.state = st));
    app._sheet = null;
    history.state = {};
    await app._openSubSheet("import", { step: "pick" });
    assert.ok(!app._parentSheet, "nothing under it");
    assert.equal(app._sheet, "import");
    app._sheet = "form";
    app._form = { mode: "add" };
    await app._openSubSheet("import", { step: "pick" });
    assert.equal(app._parentSheet.sheet, "form");
    assert.equal(pos.at(-1).rvSub, true);
    app._sheet = "form";
    app._sobra = true;
    await app._openSubSheet("import", {});
    assert.equal(troca.at(-1).rvSub, true, "the entry left by the camera becomes this one");
    assert.equal(app._sobra, false);
    const antes = pos.length + troca.length;
    app._janela = true;
    app._sheet = "form";
    await app._openSubSheet("import", {});
    assert.equal(pos.length + troca.length, antes);
    app._janela = false;
    history.pushState = () => {
      throw new Error("sem histórico");
    };
    app._sheet = "form";
    await app._openSubSheet("import", {});
  });
  it("an event done on another day says when and by whom; today's opens the routine", async () => {
    const app = await abrir();
    let toast = "";
    let aberto = null;
    app._showToast = (t) => (toast = t);
    app._openIndexItem = (it) => (aberto = it);
    app._openEvent({ summary: "Cama", movedDone: { day: "2026-11-01", by: "Ana" } });
    assert.match(toast, /^Cama: feita .* por Ana$/);
    app._openEvent({ summary: "Cama", movedDone: { day: "2026-11-01" } });
    assert.doesNotMatch(toast, /por/);
    app._openEvent({ summary: "Cama", movedDone: { item: { key: "k" } } });
    assert.deepEqual(aberto, { key: "k" });
  });
});
