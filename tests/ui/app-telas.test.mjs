// tests/ui: every screen and the main sheets of the whole app, drawn without a browser (the app-render.test.mjs does the
// panel of the CorrerIA; here, the app as it opens in the Home Assistant).
//
// The owner, after the 1.145.0 left the app on «Abrindo a agenda…» (a TypeError in one draw keeps Lit on the first one):
// "não tem testes para evitar isso?". The tests of each mixin use a Host of their own; here the real app, with the
// preview's MockApi, goes through every path of routes.js (Agora, Calendário, Recompensas, Rotinas, each screen of Mais
// and each tab of Configurações), on the phone and on the computer, and opens the sheets that create things (an event,
// each model, the Ler com IA), drawing each three times: an error, or the boot message, fails here before it reaches
// anyone. It also counts toward the coverage of cronologia-app.js, which the GitHub measures.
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
const { render } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { MENU, CONFIG_TABS, viewOf } = await import("../../frontend/src/routes.js");

const PATHS = ["", "/calendario", "/recompensas", "/rotinas", "/agendas", "/mais", "/config",
  ...MENU.map(([, p]) => p), ...CONFIG_TABS.map(([k]) => `/config/${k}`)];

async function abrir() {
  const App = defs["cronologia-app"];
  const app = new App();
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}

// three draws in a row, as Lit would do after each change: none may throw nor go back to the boot message
function desenha(app, onde) {
  let html = "";
  for (const vez of [1, 2, 3]) {
    html = render(app.render()).html;
    assert.doesNotMatch(html, /Abrindo a agenda/, `${onde}: draw ${vez}`);
  }
  return html;
}

describe("every screen of the app, drawn again and again", () => {
  for (const largura of [390, 1280]) {
    it(`each path of routes.js, ${largura} px`, async () => {
      globalThis.innerWidth = largura;
      const app = await abrir();
      for (const p of PATHS) {
        app._path = p;
        const v = viewOf(p);
        const html = desenha(app, p || "/");
        assert.ok(html.length > 500, `${p || "/"}: something drawn (${v.name}${v.tab ? ` › ${v.tab}` : ""})`);
      }
    });
  }
});

describe("the sheets that create things, drawn again and again", () => {
  it("a new event, each model, the Ler com IA", async () => {
    const app = await abrir();
    app._path = "";
    app._openForm({});
    assert.ok(app._sheet, "the new event opened");
    desenha(app, "new event");
    for (const kind of ["remedio", "conta", "rotina", "manutencao"]) {
      app._closeSheet && app._closeSheet();
      app._sheet = null;
      app._openKindForm({ kind });
      assert.ok(app._sheet, `${kind}: the sheet opened`);
      desenha(app, `new ${kind}`);
    }
    app._sheet = null;
    app._openImport("pick");
    assert.ok(app._sheet, "the Ler com IA opened");
    desenha(app, "Ler com IA");
  });
});
