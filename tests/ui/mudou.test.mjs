// tests/ui: 1.221.0, dois editando o mesmo compromisso (mudou.js), no app inteiro (com a MockApi da prévia): o Salvar de um que
// já existe pergunta quando outra pessoa mudou, moveu ou apagou com a janela aberta; nada do que foi escrito se perde sem a
// pessoa escolher. Antes valia o último Salvar, sem aviso.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render, text, click } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const { oQueMudou, ESPERA_MS } = await import("../../frontend/src/mudou.js");
const { ymd, addDays, startOfDay } = await import("../../frontend/src/util.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const dia = (n) => ymd(addDays(startOfDay(new Date()), n));
const CASA = "calendar.casa";

/** O app aberto, com um evento novo (de Aurora) e o que ele diz e manda anotado. */
async function abrir(ev) {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  const avisos = [];
  app._showToast = (t) => avisos.push(t);
  const feito = [];
  for (const m of ["createEvent", "updateEvent", "deleteEvent"]) {
    const orig = app.api[m].bind(app.api);
    app.api[m] = async (...a) => (feito.push([m, ...a]), orig(...a));
  }
  const { model } = app.api;
  model.create(CASA, ev);
  const agora = async () => (await app.api.listEvents(CASA, new Date(`${dia(0)}T00:00:00`).toISOString(), new Date(`${dia(30)}T00:00:00`).toISOString())).events;
  const raw = (await agora()).find((e) => e.summary === ev.summary);
  assert.ok(raw && raw.uid);
  app._openForm({ ev: toEvent(CASA, raw) });
  const outra = (event, opts = {}) => model.update(CASA, { uid: raw.uid, event: { summary: raw.summary, start: raw.start, end: raw.end, description: raw.description, ...event }, ...opts });
  return { app, avisos, feito, raw, model, agora, outra, tela: () => text(app.render()) };
}
const CONSULTA = { summary: "Consulta da Ana", start: dia(3), end: dia(4), description: "Levar o exame" };

describe("oQueMudou", () => {
  it("diz o que mudou, com as palavras da janela; o mesmo escrito de outro jeito não é mudança", () => {
    const a = { summary: "Consulta", start: "2026-12-28T15:00:00-03:00", end: "2026-12-28T16:00:00-03:00", description: "Levar\nexame", rrule: "FREQ=WEEKLY", location: "" };
    const muda = (o) => oQueMudou(a, { ...a, ...o });
    assert.deepEqual(muda({ start: "2026-12-28T18:00:00Z", end: "2026-12-28T19:00:00Z", rrule: "RRULE:FREQ=WEEKLY", description: "Levar\r\nexame ", location: null }), []);
    assert.deepEqual(muda({ summary: "Consulta (Ana leva)" }), ["o nome"]);
    assert.deepEqual(muda({ start: "2026-12-29T15:00:00-03:00", end: "2026-12-29T16:00:00-03:00" }), ["a data"]);
    assert.deepEqual(muda({ end: "2026-12-28T17:00:00-03:00" }), ["o horário"]);
    assert.deepEqual(muda({ rrule: undefined, location: "Clínica Sorriso", description: "" }), ["a repetição", "o local", "as observações"]);
    assert.deepEqual(muda({ start: "2026-12-28", end: "2026-12-29" }), ["o horário"]);
    const dois = { summary: "Viagem", start: "2026-12-28", end: "2026-12-30" };
    assert.deepEqual(oQueMudou(dois, { ...dois, end: "2026-12-31" }), ["a data"]);
    assert.deepEqual(oQueMudou({ ...dois, description: "#rotina\nPontos: 5" }, { ...dois, description: "#rotina\nPontos: 10" }), ["os detalhes"]);
  });
});

describe("1.221.0: outra pessoa mudou com a janela aberta", () => {
  it("nada mudou: salva, sem perguntar", async () => {
    const { app, avisos, feito } = await abrir(CONSULTA);
    app._setForm({ title: "Consulta às 15h" });
    await app._saveForm();
    assert.deepEqual([feito.map((f) => f[0]), avisos.at(-1), app._sheet], [["updateEvent"], "Evento salvo", null]);
  });

  it("mudou: diz o que, e nada é salvo; a seta volta com o que foi escrito; Salvar o meu salva por cima", async () => {
    const { app, avisos, feito, outra, tela, agora } = await abrir(CONSULTA);
    app._setForm({ title: "Consulta às 15h" });
    outra({ summary: "Consulta da Ana (Beto leva)", description: "Levar o exame e o cartão" });
    await app._saveForm();
    assert.deepEqual([app._sheet, feito], ["mudou", []]);
    assert.match(tela(), /Este evento mudou .*Outra pessoa mudou o nome e as observações com a sua janela aberta\. .*Ver o novo Abre como está agora\. O que você escreveu se perde\. .*Salvar o meu Vale o que está na sua janela\./);
    history.state = { ...history.state, rvSub: true };
    app._fechar();
    assert.deepEqual([app._sheet, app._form.title, app._form.saving, app._mudou()], ["form", "Consulta às 15h", false, true]);
    await app._saveForm();
    assert.equal(app._sheet, "mudou", "e pergunta de novo");
    click(app._renderMudou(), /Salvar o meu/);
    for (let i = 0; i < 100 && app._sheet; i++) await espera(10);
    assert.deepEqual([feito.map((f) => [f[0], f[3].summary]), avisos.at(-1)], [[["updateEvent", "Consulta às 15h"]], "Evento salvo"]);
    assert.ok((await agora()).some((e) => e.summary === "Consulta às 15h"));
  });

  it("Ver o novo: a janela com o de agora, sem nada para salvar", async () => {
    const { app, feito, outra } = await abrir(CONSULTA);
    app._setForm({ title: "Consulta às 15h" });
    outra({ summary: "Consulta da Ana (Beto leva)" });
    await app._saveForm();
    click(app._renderMudou(), /Ver o novo/);
    assert.deepEqual([app._sheet, app._form.title, app._mudou(), app._parentSheet, feito], ["form", "Consulta da Ana (Beto leva)", false, null, []]);
    app._setForm({ title: "Consulta da Ana (Beto leva) às 15h" });
    await app._saveForm();
    assert.deepEqual(feito.map((f) => [f[0], f[3].summary]), [["updateEvent", "Consulta da Ana (Beto leva) às 15h"]]);
  });

  it("uma rotina feita por outra pessoa, que foi para outro dia: acha no dia novo e pergunta", async () => {
    const { app, feito, outra, tela } = await abrir({ summary: "Regar a horta", start: dia(1), end: dia(2), description: "#rotina\nQuem faz: Ana\nVolta: 9 dias depois de feita" });
    assert.equal(app._form.kind, "rotina");
    app._setForm({ title: "Regar a horta de cima" });
    outra({ start: dia(9), end: dia(10), description: `#rotina\nQuem faz: Ana\nVolta: 9 dias depois de feita\nFeito em: 01/01/2026` });
    await app._saveForm();
    assert.deepEqual([app._sheet, feito], ["mudou", []]);
    assert.match(tela(), /Esta rotina mudou .*Outra pessoa mudou a data e os detalhes com a sua janela aberta\./);
  });

  it("uma manutenção feita por outra pessoa, que foi para daqui a 3 anos: acha pelo que o app já sabe, não diz que saiu", async () => {
    const { app, feito, raw, outra, tela } = await abrir({ summary: "Trocar extintor", start: dia(1), end: dia(2), description: "#manutenção\nA cada: 3 anos" });
    outra({ start: dia(1095), end: dia(1096) });
    app._home = { ...app._ix(), catalog: [{ cal: CASA, uid: raw.uid, start: dia(1095), end: dia(1096) }] };
    await app._saveForm();
    assert.deepEqual([app._sheet, app._form.saiu, feito], ["mudou", false, []]);
    assert.match(tela(), /Esta manutenção mudou .*Outra pessoa mudou a data com a sua janela aberta\./);
  });

  it("apagado: Adicionar de novo cria com o que está na janela; Ver o dia fecha", async () => {
    const { app, avisos, feito, raw, model, tela } = await abrir(CONSULTA);
    app._setForm({ title: "Consulta às 16h" });
    model.remove(CASA, { uid: raw.uid });
    await app._saveForm();
    assert.match(tela(), /Este evento saiu do calendário .*Outra pessoa apagou ou mudou de calendário com a sua janela aberta\. .*Ver o dia .*Adicionar de novo Cria com o que está na sua janela\./);
    click(app._renderMudou(), /Adicionar de novo/);
    for (let i = 0; i < 100 && app._sheet; i++) await espera(10);
    assert.deepEqual([feito.map((f) => [f[0], f[2].summary, f[2].start]), avisos.at(-1)], [[["createEvent", "Consulta às 16h", dia(3)]], "Evento criado em Casa"]);
    const outro = await abrir(CONSULTA);
    outro.model.remove(CASA, { uid: outro.raw.uid });
    await outro.app._saveForm();
    click(outro.app._renderMudou(), /Ver o dia/);
    for (let i = 0; i < 50 && outro.app._sheet; i++) await espera(10);
    assert.deepEqual([outro.app._sheet, outro.app._path, ymd(outro.app._cursor), outro.feito], [null, "/calendario", dia(3), []]);
  });

  it("um que se repete: a pergunta vem antes de Só este ou Este e os próximos; o segundo toque não muda de novo", async () => {
    const { app, feito, outra } = await abrir({ ...CONSULTA, summary: "Pilates", rrule: "FREQ=WEEKLY" });
    app._setForm({ title: "Pilates com o Beto" });
    outra({ summary: "Pilates (sala 2)", rrule: "FREQ=WEEKLY" });
    await app._saveForm();
    assert.equal(app._sheet, "mudou");
    click(app._renderMudou(), /Salvar o meu/);
    await espera(20);
    assert.deepEqual([app._sheet, app._form.title], ["scope", "Pilates com o Beto"]);
    const [um, dois] = [app._applyScope("one"), app._applyScope("one")];
    assert.equal((render(app._renderScope()).html.match(/<button class="imp-opt[^>]*disabled/g) || []).length, 2);
    await Promise.all([um, dois]);
    assert.deepEqual(feito.map((f) => [f[0], f[3].summary]), [["updateEvent", "Pilates com o Beto"]]);
  });

  it("sem resposta do calendário, o Salvar segue; a janela fechada no meio não salva", async (t) => {
    const { app, avisos, feito } = await abrir(CONSULTA);
    const { listEvents } = app.api;
    app.api.listEvents = async () => { throw new Error("O Home Assistant não respondeu."); };
    app._setForm({ title: "Consulta às 15h" });
    await app._saveForm();
    assert.deepEqual([feito.length, avisos.at(-1)], [1, "Evento salvo"]);
    // um que nunca responde: não segura quem está salvando
    const lento = await abrir(CONSULTA);
    lento.app.api.listEvents = () => new Promise(() => {});
    lento.app._setForm({ title: "Consulta às 15h" });
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const salvar = lento.app._saveForm();
    assert.equal(lento.app._form.saving, true);
    t.mock.timers.tick(ESPERA_MS);
    t.mock.timers.reset();
    await salvar;
    assert.equal(lento.feito.length, 1);
    // fechada no meio
    const fecha = await abrir(CONSULTA);
    let solta;
    fecha.app.api.listEvents = () => new Promise((r) => (solta = r));
    const meio = fecha.app._saveForm();
    fecha.app._sairDescartar();
    solta({ events: [] });
    await meio;
    assert.deepEqual([fecha.feito, fecha.app._sheet], [[], null]);
    app.api.listEvents = listEvents;
  });
});
