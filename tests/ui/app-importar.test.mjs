// tests/ui: o Trazer eventos no app inteiro (com a MockApi da prévia): o arquivo .ics (nenhum, sem eventos, com eventos:
// a revisão com cada um marcado), o texto de espera da leitura (o PDF, várias fotos, uma foto; mais fotos na revisão) e
// o Colar (o aparelho recusa: o aviso e o Colar some; nada copiado; o texto copiado vai para o campo).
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

const ICS = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nSUMMARY:Festa da Lia\r\nDTSTART:20261205T150000\r\nDTEND:20261205T180000\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
const arquivo = (texto, name = "agenda.ics") => ({ target: { value: "x", files: texto == null ? [] : [{ name, text: async () => texto }] } });

describe("Trazer eventos", () => {
  it("an .ics file: none chosen, no events (a warning), or the review with each event on", async () => {
    const app = await abrir();
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    const nada = arquivo(null);
    await app._onIcsFile(nada);
    assert.equal(nada.target.value, "", "the same file can be chosen again");
    await app._onIcsFile(arquivo("isto não é um calendário"));
    assert.deepEqual(avisos, ["Não encontrei eventos nesse arquivo .ics"]);
    await app._onIcsFile(arquivo(ICS));
    assert.equal(app._sheet, "import");
    assert.equal(app._form.step, "review");
    assert.equal(app._form.provider, "ics");
    assert.equal(app._form.fileName, "agenda.ics");
    assert.deepEqual(app._form.items.map((i) => [i.title, i.on]), [["Festa da Lia", true]]);
  });

  it("the waiting text of the reading: the PDF, several photos, one photo; more photos on the review keep the others", async () => {
    const app = await abrir();
    const lidas = [];
    app._runExtract = (o) => lidas.push(o);
    app._readImages([{ url: "a" }]);
    assert.equal(lidas.length, 0, "only in Trazer eventos");
    await app._openImport("pick");
    app._readImages([]);
    app._readImages([{ pdf: true }], false);
    assert.equal(app._form.loadingText, "Lendo o PDF com IA…");
    app._readImages([{ url: "a" }, { url: "b" }], false);
    assert.equal(app._form.loadingText, "Lendo 2 fotos com IA…");
    app._readImages([{ url: "c" }], true);
    assert.equal(app._form.loadingText, "Lendo a foto com IA…");
    assert.equal(app._form.images.length, 3);
    assert.equal(app._form.prevStep, "review");
    assert.equal(lidas.length, 3);
  });

  it("Colar: refused (a warning, and no Colar from now on), nothing copied, or the text copied", async () => {
    const app = await abrir();
    await app._openImport("pick");
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    app._focusSheetText = () => {};
    const area = (readText) => Object.defineProperty(globalThis, "navigator", { value: { clipboard: { readText } }, configurable: true, writable: true });
    area(async () => Promise.reject(new Error("não")));
    await app._pasteClipboard();
    assert.equal(app._clipFailed, true);
    area(async () => "");
    await app._pasteClipboard();
    area(async () => "Dentista sexta 15h");
    await app._pasteClipboard();
    assert.equal(app._form.text, "Dentista sexta 15h");
    assert.match(avisos[0], /não deixa o app ler o que foi copiado/);
    assert.equal(avisos[1], "Não há nada copiado.");
  });
});

describe("Apagar an event and the ways into Trazer eventos", () => {
  it("Apagar: a single event asks, then Desfazer brings it back with its place and notes; one of a series asks which", async () => {
    const app = await abrir();
    const e = { summary: "Dentista", cal: "calendar.x", uid: "d1", start: new Date(2026, 10, 17, 15), end: new Date(2026, 10, 17, 16), location: "Clínica", description: "Levar o cartão", raw: { start: "2026-11-17T15:00:00-03:00", end: "2026-11-17T16:00:00-03:00" } };
    app._cal = () => null;
    const criados = [];
    let toast;
    app._showToast = (t, a) => (toast = { t, a });
    app.api.deleteEvent = async () => {};
    app.api.createEvent = async (cal, ev) => criados.push([cal, ev]);
    app._askDelete(e);
    assert.equal(app._sheet, "confirm");
    assert.match(app._form.text, /O evento sai do calendário \./, "no calendar name: empty");
    await app._form.run();
    assert.equal(toast.t, "Evento apagado");
    await toast.a.run();
    assert.deepEqual(criados, [["calendar.x", { summary: "Dentista", start: e.raw.start, end: e.raw.end, location: "Clínica", description: "Levar o cartão" }]]);
    app._sheet = null;
    app._askDelete({ ...e, rid: "20261117" });
    assert.equal(app._sheet, "scope");
    assert.equal(app._form.action, "delete");
  });
  it("Trazer eventos: without a calendar to create, says so; by photos, the .ics or the text, opens on its step", async () => {
    const app = await abrir();
    const feitos = [];
    app._pickFiles = (k) => feitos.push(k);
    app._focusSheetText = () => feitos.push("texto");
    app._defaultCal = () => null;
    await app._openImport("photos");
    assert.equal(app._sheet, "nocal");
    app._sheet = null;
    app._defaultCal = () => "calendar.casa";
    await app._openImport("photos");
    app._sheet = null;
    await app._openImport("ics");
    app._sheet = null;
    await app._openImport("text");
    assert.equal(app._form.step, "text");
    assert.deepEqual(feitos, ["photos", "ics", "texto"]);
  });
});
