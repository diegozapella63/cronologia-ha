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
const { ymd, addDays, startOfDay, dateShort } = await import("../../frontend/src/util.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const dia = (n) => ymd(addDays(startOfDay(new Date()), n));
const CASA = "calendar.casa";

/**
 * O app aberto, com um evento novo (de Aurora), que a tela e o índice já conhecem, na janela dele; o que o app diz e manda fica
 * anotado. google: o Casa cria e apaga, não edita; vez: a janela aberta em qual das vezes de um que se repete.
 */
async function abrir(ev, { google = false, vez = 0, outros = [] } = {}) {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  const { model } = app.api;
  if (google) model.calendars[CASA].features = 3;
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  const avisos = [];
  app._showToast = (t) => avisos.push(t);
  const feito = [];
  for (const m of ["createEvent", "updateEvent", "deleteEvent"]) {
    const orig = app.api[m].bind(app.api);
    app.api[m] = async (...a) => (feito.push([m, ...a]), orig(...a));
  }
  for (const e of [ev, ...outros]) model.create(CASA, e);
  const agora = async () => (await app.api.listEvents(CASA, new Date(`${dia(0)}T00:00:00`).toISOString(), new Date(`${dia(30)}T00:00:00`).toISOString())).events;
  const raw = (await agora()).filter((e) => e.summary === ev.summary)[vez];
  assert.ok(raw && raw.uid);
  const semana = [startOfDay(new Date()), addDays(new Date(), 8)];
  app._store.ensure(...semana);
  app.api._changed(CASA);
  const conhecido = () => app._store.query(...semana).some((e) => e.uid === raw.uid) && (!/^#/.test(ev.description) || (app._ix().catalog || []).some((c) => c.uid === raw.uid));
  for (let i = 0; i < 100 && !conhecido(); i++) await espera(10);
  assert.ok(conhecido());
  app._openForm({ ev: toEvent(CASA, raw) });
  const outra = (event, opts = {}) => model.update(CASA, { uid: raw.uid, event: { summary: raw.summary, start: raw.start, end: raw.end, description: raw.description, ...event }, ...opts });
  /** O app do outro no calendário do Google: apaga e cria, com outro uid. */
  const refaz = (novo) => {
    model.remove(CASA, { uid: raw.uid });
    if (novo) model.create(CASA, { ...ev, ...novo });
  };
  /** Toca numa das opções da pergunta e espera a janela fechar (ou a outra abrir). */
  const escolhe = async (qual) => {
    click(app._renderMudou(), qual);
    for (let i = 0; i < 100 && app._sheet && app._sheet !== "scope"; i++) await espera(10);
  };
  const nomes = async (nome) => (await agora()).filter((e) => nome.test(e.summary)).map((e) => [e.summary, e.start.slice(0, 16)]);
  return { app, avisos, feito, raw, model, agora, outra, refaz, escolhe, nomes, tela: () => text(app.render()) };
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
    // 1.229.0: o outro mudou Só este: o calendário dá a vez dele sem a regra, e a série continua
    const vez = { ...a, uid: "u-1", recurrence_id: "20261228T150000" };
    assert.deepEqual(oQueMudou(vez, { ...vez, rrule: undefined, summary: "Consulta (Ana leva)" }), ["o nome"]);
    assert.deepEqual(oQueMudou(vez, { ...vez, rrule: "FREQ=DAILY" }), ["a repetição"]);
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
    // (1.222.0: a pergunta toma o lugar desta no histórico: um Voltar no meio chegava depois dela e a fechava)
    const { go } = history;
    let voltas = 0;
    history.go = () => voltas++;
    click(app._renderMudou(), /Salvar o meu/);
    await espera(20);
    history.go = go;
    assert.deepEqual([app._sheet, app._form.title, voltas], ["scope", "Pilates com o Beto", 0]);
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
    for (let i = 0; i < 100 && !solta; i++) await espera(0);
    fecha.app._sairDescartar();
    solta({ events: [] });
    await meio;
    assert.deepEqual([fecha.feito, fecha.app._sheet], [[], null]);
    app.api.listEvents = listEvents;
  });
});

describe("1.221.0: o mesmo compromisso com outro uid (o Google não edita: cada mudança cria um e apaga o de antes)", () => {
  const HORTA = { summary: "Regar a horta", start: dia(0), end: dia(1), description: "#rotina\nQuem faz: Ana\nVolta: 9 dias depois de feita" };
  const PILATES = { summary: "Pilates", start: `${dia(2)}T09:00:00`, end: `${dia(2)}T10:00:00`, rrule: "FREQ=WEEKLY" };
  const curta = (n) => dateShort(addDays(startOfDay(new Date()), n));

  it("o outro mudou o nome: é mudou, com o de agora, e não saiu; Salvar o meu deixa um só", async () => {
    const { app, refaz, escolhe, tela, nomes, avisos } = await abrir(CONSULTA, { google: true });
    app._setForm({ title: "Consulta da Ana às 15h" });
    refaz({ summary: "Consulta da Ana (Beto leva)" });
    await app._saveForm();
    assert.match(tela(), /Este evento mudou /);
    assert.ok(tela().includes(`Outra pessoa mudou o nome com a sua janela aberta. Agora é “Consulta da Ana (Beto leva)”, ${curta(3)}.`));
    await escolhe(/Salvar o meu/);
    assert.deepEqual([await nomes(/Consulta/), avisos.at(-1)], [[["Consulta da Ana às 15h", dia(3)]], "Evento salvo"]);
  });

  it("uma rotina feita pelo outro, que foi para daqui a 9 dias: mudou; Ver o novo abre a de agora; Salvar o meu deixa uma só", async () => {
    const feita = { start: dia(9), end: dia(10), description: `${HORTA.description}\nFeito em: 24/12/2026` };
    const um = await abrir(HORTA, { google: true });
    um.app._setForm({ notes: "com a mangueira" });
    um.refaz(feita);
    await um.app._saveForm();
    assert.match(um.tela(), /Esta rotina mudou /);
    assert.ok(um.tela().includes(`Outra pessoa mudou a data e os detalhes com a sua janela aberta. Agora é “Regar a horta”, ${curta(9)}.`));
    await um.escolhe(/Salvar o meu/);
    assert.deepEqual(await um.nomes(/horta/), [["Regar a horta", dia(0)]]);
    const dois = await abrir(HORTA, { google: true });
    dois.refaz(feita);
    await dois.app._saveForm();
    click(dois.app._renderMudou(), /Ver o novo/);
    assert.deepEqual([dois.app._sheet, dois.app._form.date, dois.app._form.uid === dois.raw.uid, dois.feito], ["form", dia(9), false, []]);
  });

  it("uma manutenção feita pelo outro, que foi para daqui a 3 anos: acha pelo índice", async () => {
    const { app, refaz, tela } = await abrir({ summary: "Trocar extintor", start: dia(1), end: dia(2), description: "#manutenção\nA cada: 3 anos" }, { google: true });
    refaz({ start: dia(1095), end: dia(1096), description: "#manutenção\nA cada: 3 anos\nFeito em: 24/12/2026" });
    app._home = { ...app._ix(), catalog: [{ cal: CASA, uid: "outro", rid: null, summary: "Trocar extintor", description: "#manutenção\nA cada: 3 anos\nFeito em: 24/12/2026", start: dia(1095), end: dia(1096) }] };
    await app._saveForm();
    assert.ok(tela().includes(`Outra pessoa mudou a data e os detalhes com a sua janela aberta. Agora é “Trocar extintor”, ${curta(1095)}.`));
  });

  for (const [que, ev, muda, nome] of [["um evento", CONSULTA, { title: "Consulta da Ana às 15h" }, /Consulta/], ["uma rotina", { ...HORTA, start: dia(3), end: dia(4) }, { title: "Regar a horta de cima" }, /horta/]])
    it(`${que} que o calendário recusou: o de antes nem saiu; o Salvar de novo salva, sem perguntar, e fica um só`, async () => {
      const { app, avisos, nomes } = await abrir(ev, { google: true });
      app._setForm(muda);
      const { updateEvent } = app.api;
      let n = 0;
      app.api.updateEvent = async (...a) => { if (++n === 1) throw new Error("O Google recusou"); return updateEvent(...a); };
      await app._saveForm();
      assert.deepEqual([app._sheet, app._form.title, await nomes(nome)], ["form", muda.title, [[ev.summary, dia(3)]]]);
      assert.match(avisos.at(-1), /Não consegui salvar/);
      await app._saveForm();
      assert.deepEqual([app._sheet, await nomes(nome)], [null, [[muda.title, dia(3)]]]);
      assert.match(avisos.at(-1), /^(Evento salvo|Rotina salva)$/);
    });

  it("1.222.0: a mudança desta janela que ficou sem resposta: o Salvar de novo é por cima dela, sem perguntar", async () => {
    for (const cal of [CASA, "calendar.pessoal"]) {
      const { app, avisos, model } = await abrir(CONSULTA, { google: true });
      const { updateEvent } = app.api;
      app._setForm({ title: "Consulta às 15h", cal });
      app.api.updateEvent = async (...a) => { await updateEvent(...a); throw Object.assign(new Error("O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança."), { code: "termina" }); };
      await app._saveForm();
      assert.deepEqual([app._sheet, avisos.at(-1)], ["form", "O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança."]);
      app.api.updateEvent = updateEvent;
      app._setForm({ title: "Consulta às 15h30" });
      await app._saveForm();
      assert.deepEqual([app._sheet, avisos.at(-1)], [null, "Evento salvo"]);
      const la = [CASA, "calendar.pessoal"].flatMap((c) => model.calendars[c].events.filter((e) => /^Consulta (às|da Ana)/.test(e.summary)).map((e) => [c, e.summary]));
      assert.deepEqual(la, [[cal, "Consulta às 15h30"]]);
    }
  });
  it("1.222.0: outro aparelho mudou o evento pelo app: a janela sabe qual é, também em outro calendário, e Salvar o meu não cria outro", async () => {
    const { app, raw, model, tela, escolhe } = await abrir(CONSULTA, { google: true });
    app._setForm({ title: "Consulta da Ana às 15h" });
    // o nome é outro, o dia é outro e o calendário é outro: pelo que o evento é, ninguém o acharia
    await MockApi.prototype.updateEvent.call(app.api, CASA, raw.uid, { summary: "Dermatologista", start: dia(6), end: dia(7) }, { para: "calendar.pessoal" });
    await app._saveForm();
    assert.ok(tela().includes(`Outra pessoa mudou o calendário, o nome, a data e as observações com a sua janela aberta. Agora é “Dermatologista”, ${curta(6)}.`), tela());
    await escolhe(/Salvar o meu/);
    const la = [CASA, "calendar.pessoal"].flatMap((c) => model.calendars[c].events.filter((e) => /Consulta da Ana|Dermatologista/.test(e.summary)).map((e) => [c, e.summary, ymd(new Date(e.start))]));
    assert.deepEqual(la, [["calendar.pessoal", "Consulta da Ana às 15h", dia(3)]]);
  });

  it("num calendário que edita, o outro mudou Este e os próximos: Salvar o meu pergunta na série nova, e não nasce uma segunda", async () => {
    const { app, raw, model, tela, escolhe, nomes } = await abrir(PILATES, { vez: 1 });
    app._setForm({ title: "Pilates da Ana" });
    model.update(CASA, { uid: raw.uid, recurrence_id: raw.recurrence_id, recurrence_range: "THISANDFUTURE", event: { summary: "Pilates", start: `${dia(9)}T10:00:00`, end: `${dia(9)}T11:00:00`, rrule: "FREQ=WEEKLY" } });
    await app._saveForm();
    assert.ok(tela().includes(`Outra pessoa mudou o horário com a sua janela aberta. Agora é “Pilates”, ${curta(9)} às 10:00.`));
    await escolhe(/Salvar o meu/);
    assert.equal(app._sheet, "scope");
    await app._applyScope("future");
    assert.deepEqual(await nomes(/Pilates/), [["Pilates", `${dia(2)}T09:00`], ...[9, 16, 23].map((d) => ["Pilates da Ana", `${dia(d)}T09:00`])]);
  });

  it("o outro mudou Só este: a pergunta diz o que mudou, e Salvar o meu, Só este, muda só ele, sem outra série", async () => {
    const { app, raw, model, tela, escolhe, nomes, agora } = await abrir(PILATES, { vez: 1 });
    app._setForm({ title: "Pilates da Ana" });
    model.update(CASA, { uid: raw.uid, recurrence_id: raw.recurrence_id, event: { summary: "Pilates (sala 2)", start: raw.start, end: raw.end } });
    await app._saveForm();
    assert.match(tela(), /Este evento mudou Outra pessoa mudou o nome com a sua janela aberta\. Ver o novo/);
    await escolhe(/Salvar o meu/);
    assert.equal(app._sheet, "scope");
    await app._applyScope("one");
    assert.deepEqual([app._sheet, await nomes(/Pilates/)], [null, [["Pilates", `${dia(2)}T09:00`], ["Pilates da Ana", `${dia(9)}T09:00`], ...[16, 23].map((d) => ["Pilates", `${dia(d)}T09:00`])]]);
    assert.ok(!(await agora()).find((e) => e.summary === "Pilates da Ana").rrule);
  });

  it("o mesmo uid no mesmo dia, com outro id da vez: mudou, e não saiu", async () => {
    const { app, raw, model, tela, escolhe, feito } = await abrir(PILATES, { vez: 1 });
    app._setForm({ title: "Pilates da Ana" });
    // o calendário do Home Assistant: Este e os próximos deixa duas séries com o mesmo uid
    const serie = model.calendars[CASA].events.find((e) => e.uid === raw.uid);
    model.update(CASA, { uid: raw.uid, recurrence_id: raw.recurrence_id, recurrence_range: "THISANDFUTURE", event: { summary: "Pilates", start: `${dia(9)}T10:00:00`, end: `${dia(9)}T11:00:00`, rrule: "FREQ=WEEKLY" } });
    model.calendars[CASA].events.at(-1).uid = serie.uid;
    await app._saveForm();
    assert.match(tela(), /Este evento mudou Outra pessoa mudou o horário com a sua janela aberta\. Ver o novo/);
    await escolhe(/Salvar o meu/);
    assert.deepEqual([app._sheet, app._form.uid, app._form.rid === raw.recurrence_id, feito], ["scope", raw.uid, false, []]);
  });

  for (const [que, ev, titulo, criado] of [
    ["um evento", PILATES, "Pilates da Ana", "Evento criado em Casa"],
    ["uma rotina", { ...PILATES, summary: "Varrer a varanda", description: "#rotina\nQuem faz: Ana" }, "Varrer a varanda e a área", "Rotina criada em Casa"],
    ["uma conta", { summary: "Mensalidade da natação", start: dia(2), end: dia(3), rrule: "FREQ=WEEKLY", description: "#conta\nValor: R$ 90,00" }, "Natação", "Conta criada em Casa"],
  ])
    it(`${que} que se repete, com Só este apagado pelo outro: Adicionar de novo cria só este dia, e a série continua a de antes`, async () => {
      const { app, raw, model, tela, escolhe, agora, avisos } = await abrir(ev, { vez: 1 });
      app._setForm({ title: titulo });
      model.remove(CASA, { uid: raw.uid, recurrence_id: raw.recurrence_id });
      await app._saveForm();
      assert.match(tela(), /saiu do calendário Outra pessoa apagou ou mudou de calendário com a sua janela aberta\. Ver o dia .*Adicionar de novo Cria só este dia, com o que está na sua janela\./);
      await escolhe(/Adicionar de novo/);
      const la = (await agora()).filter((e) => [ev.summary, titulo].includes(e.summary)).map((e) => [e.summary, e.start.slice(0, 10), !!e.rrule]);
      assert.deepEqual([la, avisos.at(-1)], [[[ev.summary, dia(2), true], [titulo, dia(9), false], [ev.summary, dia(16), true], [ev.summary, dia(23), true]], criado]);
    });

  it("o que já estava no calendário quando a janela abriu é outro: a dose das 20 h não é a das 8 h que o outro apagou", async () => {
    const dose = (h) => ({ summary: "Amoxicilina", start: `${dia(1)}T${h}:00:00`, end: `${dia(1)}T${h}:15:00`, description: "#remédio\nPara: Ana" });
    const { app, refaz, escolhe, tela, nomes } = await abrir(dose("08"), { google: true, outros: [dose("20")] });
    refaz();
    await app._saveForm();
    assert.match(tela(), /Este remédio saiu do calendário Outra pessoa apagou ou mudou de calendário com a sua janela aberta\. Ver o dia/);
    await escolhe(/Adicionar de novo/);
    assert.deepEqual(await nomes(/Amoxicilina/), [["Amoxicilina", `${dia(1)}T08:00`], ["Amoxicilina", `${dia(1)}T20:00`]]);
  });

  it("sem saber se ele já estava lá, a pergunta diz que pode ser ele, e o Ver o dia abre o dia dele; o mesmo com outro nome na mesma hora", async () => {
    const { app, refaz, tela } = await abrir(CONSULTA, { google: true });
    app._havia = null;
    refaz({ start: dia(12), end: dia(13) });
    await app._saveForm();
    assert.ok(tela().includes(`saiu do calendário Outra pessoa apagou ou mudou de calendário com a sua janela aberta. Talvez agora seja “Consulta da Ana”, ${curta(12)}.`));
    click(app._renderMudou(), /Ver o dia/);
    for (let i = 0; i < 50 && app._sheet; i++) await espera(10);
    assert.equal(ymd(app._cursor), dia(12));
    const outro = await abrir({ ...CONSULTA, start: `${dia(3)}T15:00:00`, end: `${dia(3)}T16:00:00` }, { google: true });
    outro.refaz({ summary: "Dentista do Beto", description: "" });
    await outro.app._saveForm();
    assert.ok(outro.tela().includes(`Talvez agora seja “Dentista do Beto”, ${curta(3)} às 15:00.`));
    // o nome e o dia mudados de uma vez, e outra pessoa em outro dia: pode ser, e não vale como o mesmo
    const os_dois = await abrir(CONSULTA, { google: true });
    os_dois.refaz({ summary: "Consulta da Ana (Beto leva)", start: dia(4), end: dia(5) });
    await os_dois.app._saveForm();
    assert.ok(os_dois.tela().includes(`Talvez agora seja “Consulta da Ana (Beto leva)”, ${curta(4)}.`));
    const passou = await abrir(HORTA, { google: true });
    passou.refaz({ start: dia(5), end: dia(6), description: "#rotina\nQuem faz: Beto\nVolta: 9 dias depois de feita" });
    await passou.app._saveForm();
    assert.match(passou.tela(), /Esta rotina saiu do calendário /);
    assert.ok(passou.tela().includes(`Talvez agora seja “Regar a horta”, ${curta(5)}.`));
  });

  it("aberta com o que a tela ainda não sabia que mudou: o novo já lido não passa por outro", async () => {
    const { app, raw, refaz, tela } = await abrir(CONSULTA, { google: true });
    refaz({ summary: "Consulta da Ana (Beto leva)" });
    app.api._changed(CASA);
    await espera(200);
    app._openForm({ ev: toEvent(CASA, raw) });
    await app._saveForm();
    assert.ok(tela().includes(`Talvez agora seja “Consulta da Ana (Beto leva)”, ${curta(3)}.`));
  });

  it("Adicionar de novo de uma manutenção guarda o dia e os dias feitos da janela", async () => {
    const { app, raw, model, escolhe, agora } = await abrir({ summary: "Trocar extintor", start: dia(1), end: dia(2), description: "#manutenção\nA cada: 3 anos\nFeito em: 01/12/2023" });
    app._setForm({ notes: "o da cozinha" });
    model.remove(CASA, { uid: raw.uid });
    await app._saveForm();
    await escolhe(/Adicionar de novo/);
    const novo = (await agora()).find((e) => e.summary === "Trocar extintor");
    assert.deepEqual([novo.start, /o da cozinha/.test(novo.description), /Feito em: 01\/12\/2023/.test(novo.description)], [dia(1), true, true]);
  });
});
