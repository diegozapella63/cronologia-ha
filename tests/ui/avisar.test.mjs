// CronologIA 1.235.0 (CR-N07): o Avisar antes na janela do compromisso, a linha dele na ficha, o «Bate com» e a chave das Opções.
// Tudo inventado (a prévia).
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
const { render, click, fire, controls, text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !(app._ready && app._home); i++) await espera(10);
  return app;
}
const campo = (app) => app._renderAvisarAntes(app._form);
const dito = (app) => text(campo(app));

describe("o Avisar antes na janela", () => {
  it("começa sem aviso; as prontas, o Outro com a faixa de cada unidade e quem recebe", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    assert.match(dito(app), /^Avisar antes · Não Não 10 minutos 1 hora 1 dia Outro$/);
    click(campo(app), "1 hora");
    assert.equal(app._form.avisar, 60);
    assert.match(dito(app), /^Avisar antes · 1 hora .*Outro .+\.$/, "e em que celular chega");
    click(campo(app), "Outro");
    assert.deepEqual(app._form.avisarOutro, { n: 1, unit: "horas" }, "parte da que estava");
    fire(campo(app), "Quanto antes avisar", "input", { target: { value: "99" } });
    assert.match(dito(app), /De 1 a 72 horas/);
    assert.throws(() => app._avisarDoForm(app._form), /^Error: Avisar antes: de 1 a 72 horas$/);
    fire(campo(app), "Quanto antes avisar", "input", { target: { value: "3" } });
    assert.match(dito(app), /^Avisar antes · 3 horas/);
    assert.deepEqual(app._avisarDoForm(app._form), { avisar: 180 });
    click(campo(app), "Não");
    assert.deepEqual([app._form.avisar, app._form.avisarOutro, app._avisarDoForm(app._form)], [null, null, {}], "sem aviso num novo: nada a mandar");
  });

  it("o Dia todo troca as escolhas: No dia, 1 dia e o Outro em dias, às 9h", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    click(campo(app), "10 minutos");
    app._setForm({ allDay: true, ...app._avisarDiaTodo(app._form, true) });
    assert.match(dito(app), /^Avisar antes · No dia Não No dia 1 dia Outro .*às 9h/);
    click(campo(app), "Outro");
    assert.match(dito(app), /^Avisar antes · 2 dias/);
    assert.doesNotMatch(dito(app), /horas|minutos/);
    app._setForm({ allDay: false, ...app._avisarDiaTodo({ ...app._form, avisar: 0, avisarOutro: null }, false) });
    assert.match(dito(app), /^Avisar antes · 1 hora/);
  });

  it("num calendário do Google, que já avisa, o campo não aparece", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    app._entities = { ...app._entities, [app._form.cal]: { ...(app._entities || {})[app._form.cal], platform: "google" } };
    assert.equal(render(campo(app)).html, "");
    assert.deepEqual(app._avisarDoForm({ ...app._form, avisar: 60 }), {});
    assert.equal(app._avisarDe({ uid: "x", cal: app._form.cal, key: "k" }), null);
  });

  it("salva junto do compromisso; a ficha diz, a edição abre marcada e o Não tira", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    const { cal } = app._form;
    app._setForm({ title: "Consulta da Ana", start: "15:00", end: "16:00", avisar: 1440 });
    await app._saveForm();
    const raw = app.api.model.calendars[cal].events.find((e) => e.summary === "Consulta da Ana");
    assert.equal(app.api.avisar[`${cal}|${raw.uid}`], 1440);
    app._home = { ...app._home, avisar: app.api.avisar };
    app._ixMemo = null;
    const ix = app._ix();
    app._ix = () => ({ ...ix, avisar: app.api.avisar });
    const e = toEvent(cal, raw);
    assert.equal(app._avisarDe(e), 1440);
    assert.equal(text(app._renderAvisarFato(e)), "Avisa 1 dia antes");
    app._openForm({ ev: e });
    await espera(0);
    assert.deepEqual([app._form.avisar, app._avisarDoForm(app._form)], [1440, {}], "sem mudar, nada vai");
    click(campo(app), "Não");
    assert.deepEqual(app._avisarDoForm(app._form), { avisar: null });
    // só este dia, sem aviso
    app._ix = () => ({ ...ix, avisar: { ...app.api.avisar, [e.key]: -1 } });
    assert.equal(app._avisarDe(e), null);
    assert.equal(render(app._renderAvisarFato(e)).html, "");
    app._ix = () => ({ ...ix, avisar: { [e.key]: 0 } });
    assert.equal(text(app._renderAvisarFato(e)), "Avisa no dia, às 9h");
  });
});

describe("Bate com", () => {
  it("diz o outro compromisso do mesmo calendário na mesma hora; ele mesmo, o de dia todo e outra hora, não", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    const { cal } = app._form;
    const nat = { uid: "nat", summary: "Natação", start: "2026-12-20T15:00:00-03:00", end: "2026-12-20T16:00:00-03:00" };
    const outros = [nat, { ...nat, uid: "vio", summary: "Violão", start: "2026-12-20T15:30:00-03:00" }, { ...nat, uid: "fer", summary: "Feira", start: "2026-12-20", end: "2026-12-21" }].map((r) => toEvent(cal, r));
    const pediu = [];
    app._store = { ensure: (...a) => pediu.push(a), query: (s, e, cals) => outros.filter((x) => cals.includes(x.cal) && x.start < e && x.end > s) };
    app._setForm({ date: "2026-12-20", start: "14:30", end: "15:30" });
    assert.equal(text(app._renderBateCom(app._form)), "Bate com Natação, 15:00");
    app._setForm({ end: "16:30" });
    assert.equal(text(app._renderBateCom(app._form)), "Bate com Natação, 15:00 e mais 1");
    assert.equal(text(app._renderBateCom({ ...app._form, mode: "edit", uid: "nat" })), "Bate com Violão, 15:30");
    for (const muda of [{ start: "10:00", end: "11:00" }, { allDay: true }, { date: "" }]) assert.equal(render(app._renderBateCom({ ...app._form, ...muda })).html, "", JSON.stringify(muda));
    assert.ok(pediu.length > 0, "o dia escolhido é pedido ao calendário");
    // passa da meia-noite
    assert.equal(app._bateCom({ ...app._form, date: "2026-12-19", start: "23:00", end: "15:10" }).length, 1);
  });
});

describe("a chave das Opções", () => {
  it("começa desligada; liga e desliga", async () => {
    const app = await novoApp();
    const foi = [];
    app._saveAppPrefs = (p) => foi.push(p);
    const v = app._renderAgendaAvisos();
    assert.match(text(v), /^Avisos da agenda no celular O Avisar antes fica em cada compromisso\. Avisar quando outra pessoa mudar Se alguém adiciona, muda ou apaga um compromisso seu, chega no seu celular\.$/);
    for (const checked of [true, false]) controls(v).find((c) => c.aria === "Avisar quando outra pessoa mudar").on.change({ target: { checked } });
    assert.deepEqual(foi, [{ agenda_mudou: true }, { agenda_mudou: null }]);
  });
});
