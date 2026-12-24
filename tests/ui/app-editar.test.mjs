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
  for (const m of ["createEvent", "updateEvent", "deleteEvent"]) {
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
  // na máquina lenta do GitHub os calendários chegam aos poucos: espera os eventos simples e os que se repetem
  const prontos = () => {
    const q = app._store.query(de, ate);
    return todos(app, q, false).length > 1 && todos(app, q, true).length > 0;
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
  it("another calendar: created in the new one, deleted from the old one", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    assert.ok(e, "a plain event in the preview");
    app._openForm({ ev: e });
    assert.equal(app._form.mode, "edit");
    const outro = app._writable().find((c) => c.id !== e.cal && c.canUpdate && c.canDelete);
    app._setForm({ cal: outro.id, title: "Consulta" });
    await app._saveForm();
    assert.deepEqual(feito.map((f) => [f[0], f[1]]), [["createEvent", outro.id], ["deleteEvent", e.cal]]);
    assert.equal(feito[0][2].summary, "Consulta");
    assert.match(avisos.at(-1)[0], /^Evento movido para /);
    assert.equal(app._sheet, null, "the sheet closes");
  });

  it("revisão: created in the new calendar and the old one did not go: it closes and says so; the Enter again while saving does nothing", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    app._openForm({ ev: e });
    const outro = app._writable().find((c) => c.id !== e.cal && c.canUpdate && c.canDelete);
    app._setForm({ cal: outro.id, title: "Consulta" });
    app.falha = { deleteEvent: "fora do ar" };
    await app._saveForm();
    app.falha = null;
    assert.deepEqual(feito.map((f) => f[0]), ["createEvent", "deleteEvent"]);
    assert.match(avisos.at(-1)[0], /^Evento copiado para .* · não consegui apagar o de antes$/);
    assert.equal(app._sheet, null, "the sheet closes: saving again would create another");
    feito.length = 0;
    app._openForm({ ev: e });
    app._setForm({ title: "Outra", saving: true });
    await app._saveForm();
    assert.deepEqual(feito, []);
  });

  it("a calendar that only creates and deletes (the Google one): deleted and created again; if creating fails, the old one comes back", async () => {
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
    assert.deepEqual(feito.map((f) => f[0]), ["deleteEvent", "createEvent"], "deleted first: a failure never leaves two");
    assert.equal(avisos.at(-1)[0], "Evento salvo");
    feito.length = 0;
    app._openForm({ ev: e2 });
    app._setForm({ title: "Outra" });
    app.falha = { createEvent: "sem conexão" };
    await app._saveForm();
    app.falha = null;
    assert.deepEqual(feito.map((f) => f[0]), ["deleteEvent", "createEvent", "createEvent"], "the one before, put back");
    assert.equal(feito[2][2].summary, e2.summary);
    assert.equal(avisos.at(-1)[0], "Não consegui salvar: sem conexão");
    assert.equal(app._sheet, "form", "the sheet stays, with what was written");
    assert.equal(app._form.saving, false);
  });

  it("1.221.0: sem conexão, a frase da família e o que foi escrito na janela; o que saiu do calendário antes da queda, o Salvar de novo cria", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const [e, e2] = todos(app, evs, false);
    const queda = async () => { throw Object.assign(new Error("Sem conexão com o Home Assistant. Tente de novo."), { code: "ha_fora" }); };
    const { createEvent, updateEvent } = app.api;
    app._openForm({ ev: e });
    app._setForm({ title: "Consulta nova", notes: "Levar o exame" });
    app.api.updateEvent = queda;
    await app._saveForm();
    app.api.updateEvent = updateEvent;
    assert.equal(avisos.at(-1)[0], "Sem conexão com o Home Assistant. Tente de novo.");
    assert.deepEqual([app._sheet, app._form.saving, app._form.title, app._form.notes], ["form", false, "Consulta nova", "Levar o exame"]);
    // o Google: o de antes sai, a conexão cai, e nem o novo nem o de antes entram
    permite(app, e2.cal, 3);
    app._openForm({ ev: e2 });
    app._setForm({ title: "Outra" });
    app.api.createEvent = queda;
    await app._saveForm();
    app.api.createEvent = createEvent;
    assert.deepEqual([feito.map((f) => f[0]), app._sheet], [["deleteEvent"], "form"]);
    feito.length = 0;
    await app._saveForm();
    assert.deepEqual([feito.map((f) => [f[0], f[2].summary]), avisos.at(-1)[0]], [[["createEvent", "Outra"]], "Evento salvo"]);
  });

  it("a calendar that changes nothing: it says so", async () => {
    const { app, avisos, feito, evs } = await abrir();
    const e = simples(app, evs, false);
    app._openForm({ ev: e });
    permite(app, e.cal, 1);
    assert.equal(app._canEdit(e.cal), false);
    app._setForm({ title: "Nada" });
    await app._saveForm();
    assert.deepEqual(feito, []);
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
    assert.deepEqual(um.slice(0, 4), ["deleteEvent", e.cal, e.uid, { recurrenceId: e.rid, range: undefined }]);
    assert.equal(avisos.at(-1)[0], "Evento apagado");
    assert.deepEqual((await apaga("future", 2))[3], { recurrenceId: oc[2].rid, range: "THISANDFUTURE" });
    assert.equal(avisos.at(-1)[0], "Este e os próximos foram apagados");
    assert.deepEqual((await apaga("all", 1))[3], {});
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
    assert.equal(feito[1][0], "createEvent");
    assert.equal(feito[1][2].summary, e.summary);
    app._askDelete(e);
    app.falha = { deleteEvent: "sem conexão" };
    await app._form.run();
    assert.equal(avisos.at(-1)[0], "Não consegui apagar: sem conexão");
  });
});
