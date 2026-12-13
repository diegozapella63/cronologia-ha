// tests/ui: o Ler com IA › Colar mensagem do app inteiro (com a MockApi da prévia, como o app-telas.test.mjs): a mensagem
// colada, o Encontrar eventos (a IA da MockApi acha os eventos), a revisão (desmarcar um, mudar o título de outro) e o
// Adicionar, que cria só os marcados no calendário escolhido; sem texto, sem IA, sem nada achado e com a IA falhando, o que
// a pessoa lê.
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
const { render, text, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
  assert.equal(app._ready, true, app._bootError || "the app opened");
  app._path = "";
  return app;
}
const tocar = (app, re) => {
  const c = controls(app.render()).find((x) => re.test(x.text) || re.test(x.aria));
  assert.ok(c, `the button ${re}`);
  return c.on.click({ preventDefault() {}, stopPropagation() {}, target: {}, currentTarget: {} });
};
const ate = async (cond, ms = 4000) => {
  for (let t = 0; t < ms && !cond(); t += 20) await new Promise((r) => setTimeout(r, 20));
  assert.ok(cond(), "in time");
};

describe("Ler com IA › Colar mensagem", () => {
  it("the message pasted, the events found, one left out and one renamed, and only the chosen ones added", async () => {
    const app = await abrir();
    app._ai = { ...app._ai, ready: true };
    app._openImport("text");
    assert.equal(app._sheet, "import");
    assert.equal(app._form.step, "text");
    app._setForm({ text: "Dentista sexta às 15h e a reunião da escola segunda às 19h" });
    tocar(app, /^Encontrar eventos$/);
    assert.equal(app._form.step, "loading");
    assert.match(text(app.render()), /Procurando eventos com IA/);
    await ate(() => app._form.step === "review");
    const itens = app._form.items;
    assert.ok(itens.length >= 2, `events found (${itens.length})`);
    assert.ok(itens.every((i) => i.on), "all chosen at first");
    // the first one left out, the second renamed
    controls(app.render()).filter((c) => c.aria === "Incluir")[0].on.click();
    assert.equal(app._form.items[0].on, false);
    controls(app.render()).filter((c) => c.aria === "Título" && c.on.input)[1].on.input({ target: { value: "Reunião na escola" } });
    assert.equal(app._form.items[1].title, "Reunião na escola");
    const criados = [];
    const criar = app.api.createEvent.bind(app.api);
    app.api.createEvent = async (cal, ev) => (criados.push([cal, ev.summary]), criar(cal, ev));
    await app._importAdd();
    const esperados = app._form ? app._form.items.filter((i) => i.on).length : itens.length - 1;
    assert.equal(criados.length, esperados, "only the chosen ones");
    assert.ok(criados.some(([, s]) => s === "Reunião na escola"), "with the title changed");
    assert.ok(!criados.some(([, s]) => s === itens[0].title && itens[0].title !== "Reunião na escola"), "not the one left out");
    assert.match(app.toasts ? app.toasts.join(" ") : text(app.render()), /adicionad/);
  });

  it("1.188.3 (o dono: \"Já falei 200x que vale pra tudo\"): o Adicionar e abrir outro adiciona e volta para as opções, limpo, no mesmo calendário; a janela fica", async () => {
    const app = await abrir();
    app._ai = { ...app._ai, ready: true };
    app._openImport("text");
    app._setForm({ text: "Dentista sexta às 15h e a reunião da escola segunda às 19h" });
    tocar(app, /^Encontrar eventos$/);
    await ate(() => app._form.step === "review");
    const cal = app._form.target;
    const n = app._form.items.length;
    const toasts = [];
    app._showToast = (t) => toasts.push(t);
    const botoes = controls(app.render()).map((c) => c.text.replace(/\s+/g, " ").trim());
    const k = botoes.indexOf("Adicionar e abrir outro");
    assert.ok(k >= 0 && /^Adicionar \d+ eventos?/.test(botoes[k + 1]), `o outro logo antes do Adicionar (${botoes})`);
    const criados = [];
    const criar = app.api.createEvent.bind(app.api);
    app.api.createEvent = async (c, ev) => (criados.push(ev.summary), criar(c, ev));
    await app._importAdd(true);
    assert.equal(criados.length, n);
    assert.equal(app._sheet, "import", "a janela fica");
    assert.equal(app._form.step, "pick");
    assert.equal(app._form.text, "");
    assert.deepEqual(app._form.items, []);
    assert.equal(app._form.target, cal, "o mesmo calendário");
    assert.deepEqual(toasts, ["Adicionado. Pode adicionar o próximo."]);
  });

  it("without text, the button waits; without an AI, it says how; nothing found or the AI failing, it says so and keeps the text", async () => {
    const app = await abrir();
    app._ai = { ...app._ai, ready: false };
    app._openImport("text");
    app._readText();
    assert.equal(app._form.step, "text", "nothing written: nothing to read");
    app._setForm({ text: "amanhã às 10h" });
    app._readText();
    assert.match(app._form.error, /configure uma IA no Home Assistant/);
    app._ai = { ...app._ai, ready: true };
    app.api.extract = async () => ({ events: [] });
    app._readText();
    await ate(() => app._form.step === "text" && !!app._form.error);
    assert.match(app._form.error, /Não encontrei eventos com data nessa mensagem/);
    assert.equal(app._form.text, "amanhã às 10h", "the text stays");
    app.api.extract = async () => {
      throw new Error("A IA não respondeu");
    };
    app._readText();
    await ate(() => app._form.error === "A IA não respondeu");
    assert.equal(app._form.step, "text");
    app.api.extract = async () => {
      throw new Error("");
    };
    app._readText();
    await ate(() => app._form.error === "Algo deu errado");
  });

  it("closed in the middle of the reading: what comes back later is not shown", async () => {
    const app = await abrir();
    app._ai = { ...app._ai, ready: true };
    let solta;
    app.api.extract = () => new Promise((r) => (solta = r));
    app._openImport("text");
    app._setForm({ text: "sexta às 15h" });
    app._readText();
    app._closeSheet();
    solta({ events: [{ title: "Tarde demais", start: "2026-12-04T15:00:00" }] });
    await new Promise((r) => setTimeout(r, 20));
    assert.notEqual(app._sheet, "import");
  });
});
