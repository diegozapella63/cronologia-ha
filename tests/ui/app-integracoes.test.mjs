// tests/ui: Mais › Configurações no app inteiro, com a MockApi da prévia: em Integrações, a IA de cada uso (Para conversar e
// Para ler fotos e PDFs) fica guardada e o Uso da IA é lido de novo (e sem ele, nada quebra); em Opções, o Atalho no celular: o Copiar
// copia o caminho, e sem a área de transferência (o http) o caminho fica selecionado para copiar com o dedo; o caminho até
// as configurações da IA, de uma janela.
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
const { text, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** O app aberto; a raiz dele acha só o campo do Atalho (o que o _copyShortcut procura). */
async function abrir(campo = null) {
  const app = new defs["cronologia-app"]();
  Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => (s === "#cr-atalho" ? campo : null), querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  const avisos = [];
  app._showToast = (t) => avisos.push(t);
  return { app, avisos };
}

describe("Integrações", () => {
  it("the AI of each use is kept: Para conversar and Para ler fotos e PDFs", async () => {
    const { app, avisos } = await abrir();
    app._path = "/config/integracoes";
    const prefs = [];
    const gravar = app._saveAppPrefs.bind(app);
    app._saveAppPrefs = async (p) => (prefs.push(p), gravar(p));
    const caixa = (nome) => controls(app.render()).find((c) => c.aria === nome && c.on.change);
    assert.ok(caixa("IA para conversar"), "the list of the AIs");
    await caixa("IA para conversar").on.change({ target: { value: "ai_task.google_ai_task" } });
    await caixa("IA para ler fotos e PDFs").on.change({ target: { value: "" } });
    assert.deepEqual(prefs, [{ ai_entity: "ai_task.google_ai_task" }, { ai_photos: null }]);
    assert.deepEqual(avisos, ["IA do app atualizada", "IA do app atualizada"]);
  });

  it("Uso da IA read again; failing, nothing is shown and nothing breaks; an api without it, nothing is asked", async () => {
    const { app } = await abrir();
    await app._loadUsage();
    assert.ok(app._usage, "the use of the AI");
    app.api.aiUsage = async () => {
      throw new Error("sem resposta");
    };
    await app._loadUsage();
    assert.equal(app._usage, null);
    app.api = { ...app.api, aiUsage: undefined };
    app._usage = "antes";
    await app._loadUsage();
    assert.equal(app._usage, "antes");
  });

  it("Atalho no celular: Copiar copies the path; without the clipboard, the path is selected to copy by hand", async () => {
    const campo = { value: "/app/a1b2c3d4_cronologia", foco: 0, selecionado: 0, focus() { this.foco++; }, select() { this.selecionado++; } };
    const { app, avisos } = await abrir(campo);
    app._atalho = campo.value;
    app._path = "/config/opcoes";
    assert.match(text(app.render()), /Atalho no celular.*Caminho/s);
    const copiados = [];
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => copiados.push(t) }, configurable: true });
    try {
      await controls(app.render()).find((c) => c.text === "Copiar").on.click();
      assert.deepEqual(copiados, ["/app/a1b2c3d4_cronologia"]);
      assert.equal(avisos.at(-1), "Caminho copiado");
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
      await app._copyShortcut();
      assert.equal(avisos.at(-1), "Toque e segure no texto para copiar");
      assert.deepEqual([campo.foco, campo.selecionado], [1, 1]);
    } finally {
      delete navigator.clipboard;
    }
    app._atalho = null;
    assert.doesNotMatch(text(app.render()), /Atalho no celular/, "without the path, no card");
  });

  it("from a sheet, the way to the settings of the AI: the sheet closes and Configurações opens", async () => {
    const { app } = await abrir();
    app._path = "";
    app._openSheet("export", { cals: [], range: "12m" });
    app._goAiSettings();
    await espera(20);
    assert.equal(app._sheet, null);
    assert.equal(app._path, "/config");
  });
});
