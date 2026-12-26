// tests/ui: editar e apagar um evento no app inteiro (com a MockApi da prévia, como o app-telas.test.mjs), conferindo o que
// vai para o Home Assistant e o que a pessoa lê:
// - mudar o calendário: cria no novo e apaga do antigo («Evento movido para …»);
// - um calendário que não muda eventos, só cria e apaga (o Google no Home Assistant): apaga e cria de novo; se criar falha,
//   o de antes volta; um que nem isso: «Esse calendário não deixa mudar eventos»;
// - um que se repete (o Pilates): a pergunta Só este, Este e os próximos ou Toda a série, ao salvar e ao apagar;
// - um que não se repete: a confirmação, o Apagar e o Desfazer, que cria de novo.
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
const { text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** O app aberto, com o que ele diz (os avisos) e o que manda ao Home Assistant (criar, mudar, apagar) anotados. */
async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  app._path = "/calendario";
  const avisos = [];
  app._showToast = (t, acao) => avisos.push([t, acao]);
  const feito = [];
  for (const m of ["createEvent", "updateEvent", "deleteEvent", "trazDeVolta"]) {
    const orig = app.api[m].bind(app.api);
    app.api[m] = async (...a) => {
      feito.push([m, ...a]);
      if (app.falha && app.falha[m]) throw new Error(app.falha[m]);
      return orig(...a);
    };
  }
  const hoje = new Date();
  const de = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1), ate = new Date(hoje.getFullYear(), hoje.getMonth() + 2, 1);
  app._store.ensure(de, ate);
  // na máquina lenta do GitHub os calendários chegam aos poucos: espera os eventos simples, os que se repetem e o dos remédios
  const prontos = () => {
    const q = app._store.query(de, ate);
    return todos(app, q, false).length > 1 && todos(app, q, true).length > 0 && q.some((x) => x.kind && x.kind.kind === "remedio" && x.rid && app._cal(x.cal).canUpdate);
  };
  for (let i = 0; i < 250 && !prontos(); i++) await espera(20);
  const evs = app._store.query(de, ate);
  return { app, avisos, feito, evs };
}
/** Um evento simples (sem modelo), que se repete ou não, num calendário que cria, muda e apaga (não um de feriados). */
const todos = (app, evs, repete) =>
  evs.filter((e) => {
    const c = app._cal(e.cal);
    return c && c.canCreate && c.canUpdate && c.canDelete && !e.kind && !e.gerencia && !e.todo && !e.movedDone && !/#/.test(e.description || "") && !!e.rid === repete && !e.allDay;
  });
const simples = (app, evs, repete) => todos(app, evs, repete)[0];
/** As ocorrências de uma série (o Pilates de cada semana), cada uma para um caso. */
const serie = (app, evs) => {
  const um = simples(app, evs, true);
  return todos(app, evs, true).filter((e) => e.uid === um.uid);
};
/** O que o calendário deixa fazer (1 criar, 2 apagar, 4 mudar), como o Home Assistant diz. */
function permite(app, cal, features) {
  const st = app._states[cal];
  app._states = { ...app._states, [cal]: { ...st, attributes: { ...st.attributes, supported_features: features } } };
}

describe("editing an event", () => {
  it("another calendar: one order, with where it was and where it goes (1.222.0)", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    assert.ok(e, "a plain event in the preview");
    app._openForm({ ev: e });
    assert.equal(app._form.mode, "edit");
    const outro = app._writable().find((c) => c.id !== e.cal && c.canUpdate && c.canDelete);
    app._setForm({ cal: outro.id, title: "Consulta" });
    await app._saveForm();
    assert.deepEqual(feito.map((f) => [f[0], f[1], f[2], f[3].summary, f[4].para, f[4].antes.uid]), [["updateEvent", e.cal, e.uid, "Consulta", outro.id, e.uid]]);
    assert.match(avisos.at(-1)[0], /^Evento movido para /);
    assert.equal(app._sheet, null, "the sheet closes");
  });

  it("revisão: the calendar refuses the change: it says so, and the sheet stays with what was written; the Enter again while saving does nothing", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    app._openForm({ ev: e });
    const outro = app._writable().find((c) => c.id !== e.cal && c.canUpdate && c.canDelete);
    app._setForm({ cal: outro.id, title: "Consulta" });
    app.falha = { updateEvent: "fora do ar" };
    await app._saveForm();
    app.falha = null;
    assert.deepEqual([feito.map((f) => f[0]), avisos.at(-1)[0]], [["updateEvent"], "Não consegui salvar: fora do ar"]);
    assert.deepEqual([app._sheet, app._form.title, app._form.saving], ["form", "Consulta", false]);
    feito.length = 0;
    app._openForm({ ev: e });
    app._setForm({ title: "Outra", saving: true });
    await app._saveForm();
    assert.deepEqual(feito, []);
  });

  it("a calendar that only creates and deletes (the Google one): one order too, and the server does the rest; refused, the sheet stays", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const l = todos(app, evs, false);
    const e = l[0];
    const e2 = l.find((x) => x.uid !== e.uid);
    assert.ok(e && e2, "two plain events");
    permite(app, e.cal, 3);
    permite(app, e2.cal, 3);
    assert.equal(app._canEdit(e.cal), true, "it can still be edited");
    app._openForm({ ev: e });
    app._setForm({ title: "Consulta nova" });
    await app._saveForm();
    assert.deepEqual(feito.map((f) => [f[0], f[4].para, f[4].antes.uid]), [["updateEvent", undefined, e.uid]]);
    assert.equal(avisos.at(-1)[0], "Evento salvo");
    feito.length = 0;
    app._openForm({ ev: e2 });
    app._setForm({ title: "Outra" });
    app.falha = { updateEvent: "sem conexão" };
    await app._saveForm();
    app.falha = null;
    assert.deepEqual(feito.map((f) => f[0]), ["updateEvent"]);
    assert.equal(avisos.at(-1)[0], "Não consegui salvar: sem conexão");
    assert.equal(app._sheet, "form", "the sheet stays, with what was written");
    assert.equal(app._form.saving, false);
  });

  it("1.221.0: sem conexão, a frase da família e o que foi escrito na janela; a mudança que o app ainda vai terminar diz isso, e o Salvar de novo não repete", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const [e, e2] = todos(app, evs, false);
    const queda = async () => { throw Object.assign(new Error("Sem conexão com o Home Assistant. Tente de novo."), { code: "ha_fora" }); };
    const { updateEvent } = app.api;
    app._openForm({ ev: e });
    app._setForm({ title: "Consulta nova", notes: "Levar o exame" });
    app.api.updateEvent = queda;
    await app._saveForm();
    app.api.updateEvent = updateEvent;
    assert.equal(avisos.at(-1)[0], "Sem conexão com o Home Assistant. Tente de novo.");
    assert.deepEqual([app._sheet, app._form.saving, app._form.title, app._form.notes], ["form", false, "Consulta nova", "Levar o exame"]);
    // 1.222.0: o Google: o Home Assistant caiu no meio da troca, e o app a terminou quando ele voltou
    permite(app, e2.cal, 3);
    app._openForm({ ev: e2 });
    app._setForm({ title: "Outra" });
    const frase = "O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança.";
    app.api.updateEvent = async (...a) => { await updateEvent(...a); throw Object.assign(new Error(frase), { code: "termina" }); };
    await app._saveForm();
    app.api.updateEvent = updateEvent;
    assert.deepEqual([avisos.at(-1)[0], app._sheet, app._form.title, app._form.uid], [frase, "form", "Outra", e2.uid]);
    app._setForm({ notes: "Levar o exame" });
    await app._saveForm();
    assert.deepEqual([app._sheet, avisos.at(-1)[0]], [null, "Evento salvo"], "sem perguntar: quem mudou foi esta janela");
    const la = app.api.model.calendars[e2.cal].events.filter((x) => ["Outra", e2.summary].includes(x.summary) && !x.rrule);
    assert.deepEqual(la.map((x) => [x.summary, x.description]), [["Outra", "Levar o exame"]]);
  });

  it("1.222.0: o Adicionar sem resposta: o Salvar de novo é o mesmo pedido, com o mesmo número; outra janela tem outro", async () => {
    const { app, feito } = await abrir();
    const feira = async () => {
      app._openForm({ date: new Date() });
      app._setForm({ title: "Feira" });
      await app._saveForm();
    };
    app.falha = { createEvent: "O Home Assistant não respondeu. Espere um pouco e tente de novo." };
    await feira();
    app.falha = null;
    await app._saveForm();
    await feira();
    const [a, b, c] = feito.map((f) => f[3]);
    assert.match(a.pedido, /^\d+-0\.\d+$/);
    assert.deepEqual([a.deNovo, b, c.deNovo, c.pedido === a.pedido], [false, { pedido: a.pedido, deNovo: true }, false, false]);
  });

  it("a calendar that changes nothing: it says so", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    app._openForm({ ev: e });
    permite(app, e.cal, 1);
    app.api.model.calendars[e.cal].features = 1;
    assert.equal(app._canEdit(e.cal), false);
    app._setForm({ title: "Nada" });
    await app._saveForm();
    assert.equal(feito.length, 1);
    assert.equal(avisos.at(-1)[0], "Não consegui salvar: Esse calendário não deixa mudar eventos");
  });

  it("one that repeats: Só este changes only this one; Este e os próximos, from here on", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const [e, depois] = serie(app, evs);
    assert.ok(e && e.rid && depois, "the Pilates, every week");
    app._openForm({ ev: e });
    app._setForm({ title: "Pilates com a Ana" });
    await app._saveForm();
    assert.equal(app._sheet, "scope", "it asks what to change");
    assert.match(text(app.render()), /Só este/);
    await app._applyScope("one");
    assert.equal(feito[0][0], "updateEvent");
    assert.deepEqual(feito[0][4], { recurrenceId: e.rid, range: undefined });
    assert.equal(feito[0][3].rrule, undefined, "this one no longer repeats");
    assert.equal(avisos.at(-1)[0], "Só este evento foi alterado");
    app._openForm({ ev: depois });
    app._setForm({ title: "Pilates novo" });
    await app._saveForm();
    await app._applyScope("future");
    assert.deepEqual(feito[1][4], { recurrenceId: depois.rid, range: "THISANDFUTURE" });
    assert.equal(avisos.at(-1)[0], "Este e os próximos foram alterados");
  });
});

describe("1.222.0: o X da pergunta «Mudar evento que se repete»", () => {
  const fecha = (app) => {
    const antes = history.state;
    history.state = { ...antes, rvSheet: true, rvSub: true }; // a entrada da pergunta (o histórico de mentira não guarda)
    app._fechar();
    history.state = antes;
  };
  it("volta para a janela com o que foi escrito, e o Salvar pergunta de novo; o calendário que não muda deixa a pergunta aberta", async () => {
    const { app, feito, evs } = await abrir();
    const [e] = serie(app, evs);
    app._openForm({ ev: e });
    app._setForm({ title: "Pilates com a Ana", notes: "Levar a toalha" });
    await app._saveForm();
    assert.equal(app._sheet, "scope");
    fecha(app);
    assert.deepEqual([app._sheet, app._form.title, app._form.notes, !!app._form.saving], ["form", "Pilates com a Ana", "Levar a toalha", false]);
    assert.equal(app._mudou(), true, "fechar a janela agora pergunta pelo que foi escrito");
    app._setForm({ title: "Pilates com o Beto" });
    await app._saveForm();
    assert.deepEqual([app._sheet, app._form.title], ["scope", "Pilates com o Beto"]);
    app.falha = { updateEvent: "o Home Assistant não respondeu" };
    await app._applyScope("one");
    assert.deepEqual([app._sheet, app._form.saving], ["scope", false]);
    fecha(app);
    assert.deepEqual([app._sheet, app._form.title], ["form", "Pilates com o Beto"]);
    app.falha = {};
    await app._saveForm();
    await app._applyScope("one");
    assert.deepEqual([app._sheet, app._parentSheet, feito.at(-1)[3].summary], [null, null, "Pilates com o Beto"]);
  });

  it("um remédio que se repete também", async () => {
    const { app, evs } = await abrir();
    const e = evs.find((x) => x.kind && x.kind.kind === "remedio" && x.rid && app._cal(x.cal).canUpdate);
    assert.ok(e, "um remédio que se repete");
    app._openForm({ ev: e });
    app._setForm({ title: "Remédio novo" });
    await app._saveForm();
    assert.equal(app._sheet, "scope");
    fecha(app);
    assert.deepEqual([app._sheet, app._form.title], ["form", "Remédio novo"]);
  });
});

describe("deleting an event", () => {
  it("one that repeats: only this one, this and the next ones, or the whole series", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const oc = serie(app, evs);
    assert.ok(oc.length >= 4, "a few weeks of Pilates");
    let e;
    const apaga = async (escolha, i) => {
      e = oc[i];
      app._askDelete(e);
      assert.equal(app._sheet, "scope");
      await app._applyScope(escolha);
      return feito.at(-1);
    };
    const um = await apaga("one", 0);
    assert.deepEqual(um.slice(0, 4), ["deleteEvent", e.cal, e.uid, { recurrenceId: e.rid, range: undefined, antes: e.raw }]);
    assert.deepEqual([avisos.at(-1)[0], avisos.at(-1)[1].label], ["Evento apagado", "Desfazer"]);
    assert.deepEqual((await apaga("future", 2))[3], { recurrenceId: oc[2].rid, range: "THISANDFUTURE", antes: oc[2].raw });
    assert.equal(avisos.at(-1)[0], "Este e os próximos foram apagados");
    // 1.231.0: o Desfazer é o Trazer de volta dos Apagados
    const quando = oc[2].start.getTime();
    const la = () => app.api.model.occurrences(oc[2].cal, quando, quando + 1).filter((x) => x.summary === oc[2].summary).length;
    assert.equal(la(), 0);
    await avisos.at(-1)[1].run();
    assert.deepEqual([feito.at(-1)[0], la()], ["trazDeVolta", 1]);
    assert.match(avisos.at(-1)[0], /^De volta no calendário /);
    assert.deepEqual((await apaga("all", 1))[3], { antes: oc[1].raw });
    assert.equal(avisos.at(-1)[0], "A série toda foi apagada");
    app.falha = { deleteEvent: "o Home Assistant não respondeu" };
    await apaga("one", 3);
    assert.equal(avisos.at(-1)[0], "Não consegui: o Home Assistant não respondeu");
    assert.equal(app._sheet, "scope", "the question stays");
  });

  it("one that does not repeat: the confirmation, Apagar, and Desfazer creates it again", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    app._askDelete(e);
    assert.equal(app._sheet, "confirm");
    assert.match(app._form.title, /^Apagar “/);
    assert.match(app._form.text, /O evento sai do calendário/);
    await app._form.run();
    assert.deepEqual(feito.map((f) => f[0]), ["deleteEvent"]);
    const [t, desfazer] = avisos.at(-1);
    assert.equal(t, "Evento apagado");
    assert.equal(desfazer.label, "Desfazer");
    await desfazer.run();
    assert.equal(feito[1][0], "trazDeVolta");
    assert.match(avisos.at(-1)[0], /^De volta no calendário /);
    app._askDelete(e);
    app.falha = { deleteEvent: "sem conexão" };
    await app._form.run();
    assert.equal(avisos.at(-1)[0], "Não consegui apagar: sem conexão");
  });
});
