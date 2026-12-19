// CronologIA 1.187.0 (o dono, com o Novo investimento do GerencIA: "Esse adicionar e abrir outro é muito legal, faz para todos
// os apps"): nas janelas de adicionar (o evento, os cadastros e a tarefa), o Adicionar e abrir outro adiciona e deixa a mesma
// janela aberta, limpa: o mesmo calendário e o mesmo dia (o evento), o mesmo tipo e calendário (os cadastros), a mesma lista e
// o mesmo dia (a tarefa). Sem fechar, nenhuma entrada nova no histórico. Editando, e na janela aberta por outro app, não.
// No app inteiro, com a MockApi da prévia; tudo inventado.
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

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  const avisos = [];
  app._showToast = (t) => avisos.push(t);
  const criados = [];
  const orig = app.api.createEvent.bind(app.api);
  app.api.createEvent = async (cal, ev) => (criados.push([cal, ev.summary]), orig(cal, ev));
  let entradas = 0;
  const push = history.pushState;
  history.pushState = (...a) => ((entradas++), push.apply(history, a));
  return { app, avisos, criados, entradas: () => entradas };
}

describe("1.187.0: Adicionar e abrir outro", () => {
  it("o evento: adiciona e a janela fica, limpa, no mesmo calendário e no mesmo dia, sem entrada nova no histórico", async () => {
    const { app, avisos, criados, entradas } = await abrir();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    const cal = app._form.cal, n = entradas();
    assert.match(text(app._renderFormSheet()), /Adicionar e abrir outro Adicionar$/);
    app._setForm({ title: "Feira de bairro" });
    await app._saveForm(true);
    assert.deepEqual(criados, [[cal, "Feira de bairro"]]);
    assert.deepEqual([app._sheet, app._form.mode, app._form.title, app._form.cal, app._form.date], ["form", "add", "", cal, "2026-12-20"]);
    assert.equal(entradas(), n, "a janela não fechou: nenhuma entrada nova");
    assert.equal(avisos.at(-1), "Adicionado. Pode adicionar o próximo.");
  });

  it("os cadastros: o mesmo tipo e o mesmo calendário", async () => {
    const { app, avisos, criados } = await abrir();
    app._openKindForm({ kind: "rotina" });
    await espera(0);
    const outro = app._writable().find((c) => c.id !== app._form.cal);
    if (outro) app._setForm({ cal: outro.id });
    const cal = app._form.cal;
    app._setForm({ title: "Regar as plantas" });
    await app._saveKindForm(true);
    assert.equal(criados.length >= 1 && criados[0][1].startsWith("Regar as plantas"), true, JSON.stringify(criados));
    assert.deepEqual([app._sheet, app._form.kind, app._form.title, app._form.cal], ["form", "rotina", "", cal]);
    assert.equal(app._mudou(), false, "a janela nova sem mudança: fecha sem perguntar");
    assert.equal(avisos.at(-1), "Adicionado. Pode adicionar o próximo.");
  });

  it("editando e no Duplicar, sem o botão; 1.188.0: na janela aberta por outro app, com ele", async () => {
    const { app } = await abrir();
    app._openForm({});
    await espera(0);
    app._form = { ...app._form, mode: "edit" };
    assert.doesNotMatch(text(app._renderFormSheet()), /abrir outro/);
    app._form = { ...app._form, mode: "add" };
    app._janela = { tipo: "evento" };
    assert.match(text(app._renderFormSheet()), /Adicionar e abrir outro Adicionar$/);
    app._form = { ...app._form, dup: true };
    assert.doesNotMatch(text(app._renderFormSheet()), /abrir outro/, "o Duplicar cria, mas sem o abrir outro");
    app._janela = null;
    app._openKindForm({ kind: "rotina" });
    await espera(0);
    assert.match(text(app._renderKindForm()), /Adicionar e abrir outro Adicionar$/);
    app._janela = { tipo: "rotina" };
    assert.match(text(app._renderKindForm()), /Adicionar e abrir outro Adicionar$/);
    app._form = { ...app._form, dup: true };
    assert.doesNotMatch(text(app._renderKindForm()), /abrir outro/);
    app._janela = null;
    // a tarefa: o mesmo botão, fora da janela de outro app
    const { readFileSync } = await import("node:fs");
    const tasks = readFileSync(new URL("../../frontend/src/tasks.js", import.meta.url), "utf8");
    assert.match(tasks, /\$\{html`<button class="btn outline outro" \?disabled=\$\{f\.saving \|\| !l\} @click=\$\{\(\) => this\._saveTodoForm\(true\)\}>/);
  });
});

describe("1.188.0: Adicionar e abrir outro também no Duplicar (não), na Nova pessoa, no Novo demérito e na janela do CorrerIA", () => {
  // o dono: "Cadê os adicionar e abrir outra? Tem um monte de lugar faltando"
  it("o Duplicar de um evento e de um cadastro abre com o dup, sem o botão", async () => {
    const { app } = await abrir();
    const ev = { uid: "u1", cal: app._writable()[0].id, summary: "Feira de bairro", start: new Date(2026, 11, 20, 9), end: new Date(2026, 11, 20, 10), allDay: false };
    app._openForm({ ev, copy: true });
    await espera(0);
    assert.deepEqual([app._form.mode, app._form.dup], ["add", true]);
    assert.doesNotMatch(text(app._renderFormSheet()), /abrir outro/);
  });

  it("a Nova pessoa: adiciona e a janela fica, limpa, com o mesmo tipo", async () => {
    const { app, avisos } = await abrir();
    app._openPessoa();
    await espera(0);
    assert.match(text(app._renderPessoaSheet()), /Adicionar e abrir outro Adicionar$/);
    app._setForm({ name: "Mimi", pet: true });
    await app._savePessoa(true);
    assert.deepEqual((app._app("people", null) || {}).Mimi, { pet: true, cor: "turquesa" }, "a Mimi na lista, como pet, com a cor menos usada (1.213.0)");
    assert.deepEqual([app._sheet, app._form.name, app._form.pet], ["pessoa", "", true]);
    assert.equal(avisos.at(-1), "Adicionado. Pode adicionar o próximo.");
  });

  it("o Novo demérito: adiciona e a janela fica, limpa, com os mesmos pontos; editando, sem o botão", async () => {
    const { app, avisos } = await abrir();
    app._openDemeritForm();
    await espera(0);
    assert.match(text(app._renderDemeritSheet()), /Adicionar e abrir outro Adicionar$/);
    app._setForm({ title: "Deixar a toalha no chão", points: 3 });
    await app._saveDemeritForm(true);
    assert.ok(app._demerits().some((d) => d.title === "Deixar a toalha no chão"));
    assert.deepEqual([app._sheet, app._form.title, app._form.points, app._form.mode], ["demerit", "", 3, "add"]);
    assert.equal(avisos.at(-1), "Adicionado. Pode adicionar o próximo.");
    app._openDemeritForm(app._demerits()[0]);
    await espera(0);
    assert.doesNotMatch(text(app._renderDemeritSheet()), /abrir outro/);
  });

  it("na janela do CorrerIA, cada um adicionado avisa o adicionado com o nome, e a janela fica", async () => {
    const { app } = await abrir();
    const ditos = [];
    app._tellJanela = (acao, extra) => ditos.push([acao, extra]);
    app._janela = { tipo: "evento" };
    app._openForm({ date: new Date(2026, 11, 21) });
    await espera(0);
    app._setForm({ title: "Aula de violão" });
    await app._saveForm(true);
    assert.deepEqual(ditos, [["adicionado", { nome: "Aula de violão" }]]);
    assert.equal(app._sheet, "form");
    app._janela = null;
  });
});

