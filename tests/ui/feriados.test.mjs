// tests/ui: CronologIA 1.190.0 (o dono: «os feriados aparecem no calendário, e a rotina pode pular o feriado»): o
// feriado nacional com o nome na folhinha do Agora e no Calendário (Mês, Semana, Dia e Lista), sem ir para os
// calendários do Home Assistant; a chave Pular feriados da rotina. Dados de uma casa inventada (Ana, Beto).
import { registerHooks } from "node:module";
import { describe, it, after } from "node:test";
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
const { nothing } = await import("../../frontend/vendor/lit-all.min.js");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const { definir, feriado } = await import("../../cronologia/rootfs/app/lib/feriados.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  return app;
}
const FINADOS = new Date(2026, 10, 2, 10, 0); // segunda
after(() => definir({}));

describe("os feriados na tela", () => {
  it("a folhinha do Agora: o feriado de hoje, o próximo em até 7 dias, com o nome; longe, nada", async () => {
    const app = await novoApp();
    app._now = FINADOS.getTime();
    app._home = { meds: [], routines: [], bills: [], maint: [], checks: {}, todos: { lists: [], items: [] } };
    assert.match(text(app._renderNowHero(FINADOS)), /Hoje é feriado: Finados/);
    const dia10 = new Date(2026, 10, 10, 10);
    assert.match(text(app._feriadoFolhinha(dia10)), /^Feriado domingo, 15 de nov: Proclamação da República$/);
    assert.match(render(app._feriadoFolhinha(dia10)).html, /class="fl-feriado"/);
    assert.equal(app._feriadoFolhinha(new Date(2026, 7, 3, 10)), nothing, "agosto: o próximo está a mais de 7 dias");
  });
  it("o índice traz os da BrasilAPI: valem no lugar da conta", async () => {
    const app = await novoApp();
    app._home = null;
    // what the server sends, in the index (the app reads it as it comes)
    definir({ 2026: { "2026-11-02": "Dia de Finados" } });
    assert.equal(feriado("2026-11-02"), "Dia de Finados");
    definir({});
  });
  it("o Calendário: o número em vermelho, a linha do feriado no dia e na semana, o nome na Lista", async () => {
    globalThis.innerWidth = 1280;
    const app = await novoApp();
    app._now = FINADOS.getTime();
    app._path = "/calendario";
    app._cursor = new Date(2026, 10, 2);
    app._setMode("mes");
    app._cursor = new Date(2026, 10, 2);
    let h = render(app.render()).html;
    assert.match(h, /class="cell [^"]*\bfer\b[^"]*" title="Finados"/);
    assert.match(h, /aria-label="Hoje, feriado: Finados/);
    assert.match(h, /<div class="fer-linha">.*Feriado · Finados/s);
    for (const modo of ["semana", "3dias", "dia"]) {
      app._setMode(modo);
      app._cursor = new Date(2026, 10, 2);
      h = render(app.render()).html;
      assert.match(h, /class="ws-day [^"]*\bfer\b/, modo);
      assert.match(h, /Feriado · (seg 2 )?Finados/, modo);
    }
    app._setMode("semana");
    app._cursor = new Date(2026, 10, 25);
    assert.doesNotMatch(render(app.render()).html, /fer-linha/, "a week without a holiday: no line");
    assert.equal(app._feriadosLinha([new Date(2026, 10, 9), new Date(2026, 10, 10)]), nothing);
    assert.match(text(app._feriadosLinha([new Date(2026, 10, 14), new Date(2026, 10, 15), new Date(2026, 10, 20)])), /Feriado · dom 15 Proclamação da República · sex 20 Dia da consciência negra/);
    assert.match(text(app._dayHead(new Date(2026, 10, 15), 2, () => {})), /Proclamação da República/);
    assert.doesNotMatch(text(app._dayHead(new Date(2026, 10, 16), 2, () => {})), /Feriado|Proclamação/);
  });
  it("o dia que passou: a rotina que pula os feriados não deixa o feriado em vermelho", async () => {
    const app = await novoApp();
    const dia5 = new Date(2026, 10, 5, 10);
    const pula = toEvent("calendar.casa", { start: "2026-11-02", end: "2026-11-03", summary: "Regar", uid: "u-regar", description: "#rotina\nQuem faz: Ana\nFeriados: pular" });
    const outra = toEvent("calendar.casa", { start: "2026-11-02", end: "2026-11-03", summary: "Varrer", uid: "u-varrer", description: "#rotina\nQuem faz: Beto" });
    app._checkOf = () => null;
    assert.equal(app._dayState([pula], new Date(2026, 10, 2), dia5), "", "only the one that skips: nothing to say");
    assert.equal(app._dayState([pula, outra], new Date(2026, 10, 2), dia5), "left", "another one not done: left");
    assert.equal(app._dayState([pula], new Date(2026, 10, 4), dia5), "left", "not a holiday: it counts");
  });
  it("a rotina: a chave Pular feriados, gravada como Feriados: pular, lida de volta e mostrada na ficha", async () => {
    const app = await novoApp();
    app._openKindForm({ kind: "rotina" });
    Object.assign(app._form, { title: "Regar" });
    assert.equal(app._form.skipHolidays, false);
    const chave = controls(app._renderKindForm()).find((c) => c.tag === "input" && /aria-label="Pular feriados"/.test(c.attrs));
    assert.ok(chave, "the switch");
    assert.match(text(app._renderKindForm()), /Pular feriados No feriado nacional, não fica pendente nem atrasada\./);
    chave.on.change({ target: { checked: true } });
    assert.equal(app._form.skipHolidays, true);
    const [ev] = app._kindEvents(app._form);
    assert.match(ev.description, /\nFeriados: pular$/);
    app._form.skipHolidays = false;
    assert.doesNotMatch(app._kindEvents(app._form)[0].description, /Feriados/);
    // editing one that skips: the switch comes on; its sheet says so
    const e = toEvent("calendar.casa", { start: "2026-11-02", end: "2026-11-03", summary: "Regar", uid: "u-regar", description: "#rotina\nQuem faz: Ana\nFeriados: pular" });
    app._openKindForm({ kind: "rotina", ev: e });
    assert.equal(app._form.skipHolidays, true);
    assert.match(text(app._renderKindFacts(e)), /Pula os feriados/);
  });
  it("1.192.0 (a revisão: «Sim, todos»): Opções › Feriados, ligado de início; desligado, nenhum feriado na tela nem a chave da rotina", async () => {
    const app = await novoApp();
    app._now = FINADOS.getTime();
    app._home = { meds: [], routines: [], bills: [], maint: [], checks: {}, todos: { lists: [], items: [] } };
    const salvos = [];
    app._saveAppPrefs = (p) => salvos.push(p);
    const chave = () => controls(app._renderOptions()).find((c) => c.tag === "input" && /aria-label="Feriados"/.test(c.attrs));
    assert.match(text(app._renderOptions()), /Feriados Feriados Os feriados nacionais no Agora e no Calendário, e o Pular feriados das rotinas\./);
    assert.ok(chave(), "the switch");
    chave().on.change({ target: { checked: false } });
    chave().on.change({ target: { checked: true } });
    assert.deepEqual(salvos, [{ feriados: false }, { feriados: null }]);
    const e = toEvent("calendar.casa", { start: "2026-11-02", end: "2026-11-03", summary: "Regar", uid: "u-regar", description: "#rotina\nQuem faz: Ana\nFeriados: pular" });
    app._prefs = { ...app._prefs, app: { ...(app._prefs.app || {}), feriados: false } };
    app.render();
    assert.equal(app._feriadoFolhinha(FINADOS), nothing);
    assert.equal(app._feriadoLinha(new Date(2026, 10, 2)), nothing);
    app._openKindForm({ kind: "rotina", ev: e });
    assert.equal(app._form.skipHolidays, true, "the value stays, for when it comes back on");
    assert.doesNotMatch(text(app._renderKindForm()), /Pular feriados/);
    assert.doesNotMatch(text(app._renderKindFacts(e)), /Pula os feriados/);
    app._prefs = { ...app._prefs, app: { ...app._prefs.app, feriados: undefined } };
    app.render();
    assert.match(text(app._feriadoLinha(new Date(2026, 10, 2))), /Feriado · Finados/);
    assert.match(text(app._renderKindForm()), /Pular feriados/);
  });
});
