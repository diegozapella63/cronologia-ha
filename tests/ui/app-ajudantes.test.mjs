// tests/ui: os ajudantes do app inteiro (com a MockApi da prévia): a entrada que sobrou da câmera sai no Voltar; escrever
// no campo recusado tira o vermelho; o Abrir no Home Assistant e a vibração só com a ponte do app; o relógio da Tela
// cheia com a temperatura (a primeira weather.* que responde, sem ela nada); o primeiro nome de quem usa e se é
// administrador, do app ou do Home Assistant em volta.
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


describe("the helpers of the app", () => {
  it("the entry left by the camera goes back only on the window's own entry", async () => {
    const app = await abrir();
    let voltas = 0;
    history.back = () => voltas++;
    app._sobraSai();
    app._sobra = true;
    history.state = { rvSheet: true, rvStep: true };
    app._sobraSai();
    app._sobra = true;
    history.state = { rvSheet: true, rvSub: true };
    app._sobraSai();
    app._sobra = true;
    history.state = null;
    app._sobraSai();
    assert.equal(voltas, 0);
    app._sobra = true;
    history.state = { rvSheet: true };
    app._sobraSai();
    assert.equal(voltas, 1);
    assert.equal(app._sobra, false);
  });

  it("writing in the refused field takes the red away; another field keeps it", async () => {
    const app = await abrir();
    app._form = {};
    app._falta = "title";
    app._setForm({ notes: "x" });
    assert.equal(app._falta, "title");
    app._setForm({ title: "Dentista" });
    assert.equal(app._falta, "");
    assert.equal(app._form.title, "Dentista");
  });

  it("Abrir no Home Assistant and the vibration go through the bridge of the app, when there is one", async () => {
    const app = await abrir();
    const visto = [];
    app.env = null;
    app._openInHA("/config");
    app._haptic("light");
    app.env = {};
    app._openInHA("/config");
    app._haptic("light");
    app.env = { openInHA: (p) => visto.push(["abrir", p]), haptic: (t) => visto.push(["vibrar", t]) };
    app._openInHA("/config/areas");
    app._haptic("success");
    assert.deepEqual(visto, [["abrir", "/config/areas"], ["vibrar", "success"]]);
  });

  it("the clock of the Tela cheia: the temperature of the first weather that answers; none: only the hour", async () => {
    const app = await abrir();
    const casa = (states, user) => (globalThis.parent = { document: { querySelector: () => ({ hass: { states, user } }) } });
    casa({
      "weather.b": { entity_id: "weather.b", state: "rainy", attributes: { temperature: 18.6, friendly_name: "Casa" } },
      "weather.a": { entity_id: "weather.a", state: "unavailable", attributes: { temperature: 30 } },
      "sensor.x": { entity_id: "sensor.x", state: "1", attributes: {} },
    });
    let h = render(app._fullClock()).html;
    assert.match(h, /full-temp" title="Casa">[^]*19°/);
    casa({ "weather.c": { entity_id: "weather.c", state: "sunny", attributes: { temperature: 25 } } });
    assert.match(render(app._fullClock()).html, /title="Tempo">[^]*25°/, "no name: Tempo");
    casa({ "weather.c": { entity_id: "weather.c", state: "sunny" } });
    assert.doesNotMatch(render(app._fullClock()).html, /full-temp/, "no attributes: no temperature");
    casa({ "weather.c": { entity_id: "weather.c", state: "sunny", attributes: { temperature: "?" } } });
    assert.doesNotMatch(render(app._fullClock()).html, /full-temp/);
    casa(undefined);
    h = render(app._fullClock()).html;
    assert.doesNotMatch(h, /full-temp/);
    assert.match(h, /full-clock/);
  });

  it("the first name and the admin: from the app, else the Home Assistant around, else nobody (and admin)", async () => {
    const app = await abrir();
    const casa = (user) => (globalThis.parent = { document: { querySelector: () => ({ hass: { user } }) } });
    app._user = { name: "Ana Maria" };
    casa({ name: "Beto", is_admin: false });
    assert.equal(app._userName(), "Ana");
    assert.equal(app._isAdmin(), false);
    app._user = {};
    assert.equal(app._userName(), "Beto");
    casa({ is_admin: 1 });
    assert.equal(app._userName(), "");
    assert.equal(app._isAdmin(), true);
    globalThis.parent = globalThis;
    assert.equal(app._isAdmin(), true, "no Home Assistant around: the screen shows what is of the admin");
  });
});

describe("the form as a Home Assistant event (_eventFromForm)", () => {
  it("no date; all day of several days; weekly with days starts on the first chosen one; the time ends after midnight or too soon; notes and place", async () => {
    const app = await abrir();
    assert.throws(() => app._eventFromForm({ title: "Festa", date: "" }), /Escolha a data/);
    assert.throws(() => app._eventFromForm({ title: "  ", date: "2026-11-17" }), (e) => e.campo === "title");
    assert.deepEqual(app._eventFromForm({ title: "Viagem", date: "2026-11-17", endDate: "2026-11-19", allDay: true }), { summary: "Viagem", start: "2026-11-17", end: "2026-11-20" });
    assert.deepEqual(app._eventFromForm({ title: "Feriado", date: "2026-11-17", endDate: "2026-11-10", allDay: true }), { summary: "Feriado", start: "2026-11-17", end: "2026-11-18" }, "an end before the start: one day");
    // 17/11/2026 is a Tuesday: weekly on Thursdays starts on the 19th, and its end moves with it
    const sem = app._eventFromForm({ title: "Pilates", date: "2026-11-17", endDate: "2026-11-18", allDay: true, repeat: "WEEKLY", rrule: "FREQ=WEEKLY;BYDAY=TH" });
    assert.deepEqual([sem.start, sem.end, sem.rrule], ["2026-11-19", "2026-11-21", "FREQ=WEEKLY;BYDAY=TH"]);
    const um = app._eventFromForm({ title: "Pilates", date: "2026-11-17", allDay: true, repeat: "WEEKLY", rrule: "FREQ=WEEKLY;BYDAY=TH", rid: "20261117" });
    assert.equal(um.start, "2026-11-17", "one day of the series: where it is");
    const noite = app._eventFromForm({ title: "Plantão", date: "2026-11-17", start: "22:00", end: "06:00", location: " Hospital ", notes: " levar crachá " });
    assert.match(noite.start, /^2026-11-17T22:00/);
    assert.match(noite.end, /^2026-11-18T06:00/);
    assert.deepEqual([noite.location, noite.description, noite.rrule], ["Hospital", "levar crachá", undefined]);
    const igual = app._eventFromForm({ title: "X", date: "2026-11-17", start: "10:00", end: "10:00", endDate: "2026-11-16" });
    assert.match(igual.end, /T10:00/);
    assert.match(igual.end, /^2026-11-18/, "ends when it starts: the next day");
    const padrao = app._eventFromForm({ title: "X", date: "2026-11-17", repeat: "DAILY", rrule: "FREQ=WEEKLY" }, {});
    assert.equal(padrao.rrule, "FREQ=DAILY", "the repetition changed: the new one");
    assert.match(padrao.start, /T09:00/);
    assert.equal(app._eventFromForm({ title: "X", date: "2026-11-17", repeat: "DAILY" }, { keepRrule: false }).rrule, undefined);
  });
});
