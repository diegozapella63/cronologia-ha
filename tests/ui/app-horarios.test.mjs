// tests/ui: os horários e as datas das janelas do app inteiro (com a MockApi da prévia), escolhidos como a pessoa escolhe:
// o toque no campo abre a janela do app (whenpick.js, nunca a do celular), a hora e os minutos (ou o dia) são tocados nela,
// e o campo mostra o que foi escolhido. Em cada janela que tem esses campos: o novo evento, a edição de um evento, cada
// modelo (novo e editado), a tarefa e a revisão do Ler com IA.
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
const { El, installDom } = await import("../_dom.mjs");
const dom = installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render, click, controls } = await import("../_lit.mjs");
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
  app._path = "";
  const hoje = new Date();
  const de = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1), ate = new Date(hoje.getFullYear(), hoje.getMonth() + 2, 1);
  app._store.ensure(de, ate);
  for (let i = 0; i < 50 && !app._store.query(de, ate).length; i++) await espera(20);
  return { app, evs: app._store.query(de, ate) };
}
/** A janela do app aberta agora (a última posta no body) e o que ela desenha. */
const janela = () => dom.doc.body.children.filter((c) => c.classes.has("wp")).pop();
const vista = () => janela().children[1].view;
/** Os campos de horário e de data da janela aberta no app: [{tipo: "t"|"d", aria, valor, abre}]. */
let naTela = false; // os campos de uma tela (não de uma janela)
const campos = (app) =>
  controls(naTela ? app.render() : app._renderSheet())
    .filter((c) => /class="pickf (t|d)\b/.test(c.attrs) && c.on.click)
    .map((c) => ({ tipo: /class="pickf (t|d)\b/.exec(c.attrs)[1], aria: c.aria, valor: (/data-value="([^"]*)"/.exec(c.attrs) || [])[1] || "", abre: c.on.click }));

/** Toca no campo i, escolhe na janela (a hora 07 e os 35 minutos; ou o dia 15 do mês que aparece) e devolve o escolhido. */
async function escolhe(app, i) {
  const f = campos(app)[i];
  const p = f.abre({ currentTarget: new El("button"), preventDefault() {}, stopPropagation() {} });
  assert.ok(window.__whenPick.isOpen(), `${f.aria}: the window of the app opened`);
  let escolhido;
  if (f.tipo === "t") {
    click(vista(), "07");
    click(vista(), "35");
    escolhido = "07:35";
  } else {
    const dia = controls(vista()).find((c) => /data-d="\d{4}-\d{2}-15"/.test(c.attrs) && !/\boff\b/.test(c.attrs));
    escolhido = /data-d="([^"]+)"/.exec(dia.attrs)[1];
    dia.on.click();
  }
  await p;
  await espera(5);
  if (window.__whenPick.isOpen()) window.__whenPick.close();
  return { f, escolhido };
}

/** Em cada campo de horário e de data da janela que `abre` abre: escolher muda o campo. */
async function cadaCampo(app, onde, abre) {
  app._sheet = null;
  await abre();
  const n = campos(app).length;
  const mudou = [];
  for (let i = 0; i < n; i++) {
    app._sheet = null;
    await abre();
    const { f, escolhido } = await escolhe(app, i);
    // what is saved by the server (the reminder of the placar) comes back a moment later: on a busy machine, more
    const viu = () => (campos(app)[i] || {}).valor === escolhido || render(app._renderSheet()).html.includes(escolhido) || JSON.stringify(app._form).includes(escolhido);
    for (let k = 0; k < 100 && !viu(); k++) await espera(10);
    const agora = campos(app)[i];
    if (agora && agora.valor === escolhido) mudou.push(f.aria);
    else if (render(app._renderSheet()).html.includes(escolhido) || JSON.stringify(app._form).includes(escolhido)) mudou.push(f.aria);
    else assert.fail(`${onde} › ${f.aria}: chose ${escolhido}, the field shows ${agora && agora.valor}`);
  }
  return { n, mudou };
}

describe("the times and the dates, chosen in the window of the app", () => {
  it("each sheet with them: the field shows what was chosen", async () => {
    globalThis.innerWidth = 390;
    const { app, evs } = await abrir();
    const plano = evs.find((e) => !e.kind && !e.gerencia && !e.todo && !e.movedDone && !e.allDay && !/#/.test(e.description || ""));
    const casos = [
      ["new event", () => app._openForm({})],
      ["new event, all day until another day", () => (app._openForm({}), app._setForm({ allDay: true }))],
      ["editing an event", () => app._openForm({ ev: plano })],
      ...["remedio", "conta", "rotina", "manutencao"].map((kind) => [`new ${kind}`, () => app._openKindForm({ kind })]),
      ["a new task", () => app._openSheet("todo", {})],
    ];
    for (const [kind, tag] of [["remedio", "#remédio"], ["rotina", "#rotina"], ["manutencao", "#manutenção"], ["conta", "#conta"]]) {
      const e = evs.find((x) => (x.description || "").toLowerCase().startsWith(tag));
      if (e) casos.push([`editing a ${kind}`, () => app._openKindForm({ kind, ev: e })]);
    }
    const achados = (await app.api.extract({ text: "x" })).events.map((e) => ({ ...e, on: true }));
    casos.push(["Ler com IA › review", async () => (await app._openImport("pick"), app._setForm({ step: "review", items: achados.map((x) => ({ ...x })) }))]);
    let total = 0;
    for (const [onde, abre] of casos) {
      const r = await cadaCampo(app, onde, abre);
      total += r.n;
      assert.equal(r.mudou.length, r.n, onde);
    }
    assert.ok(total >= 8, `many fields (${total})`);
  });

  it("a new task with a time; and on a screen, the time of the reminder of the placar", async () => {
    const { app } = await abrir();
    let r = await cadaCampo(app, "a new task with a time", () => (app._openSheet("todo", {}), app._setForm({ timed: true })));
    assert.equal(r.mudou.length, r.n);
    app._sheet = null;
    await app._scorePrefs({ enabled: true, participants: ["Davi", "Aurora"], remind: "20:00" });
    naTela = true;
    try {
      // o índice da casa de novo, com o placar ligado (as preferências chegam um instante depois)
      for (let i = 0; i < 100 && !(app._score() && app._score().enabled && app._score().remind); i++) {
        app.api._pushHome();
        await espera(20);
      }
      // 1.155.0: o Placar foi para Configurações › Opções
      r = await cadaCampo(app, "Configurações › Opções", () => (app._path = "/config/opcoes"));
      assert.ok(r.n >= 1, "the time of the reminder");
      assert.equal(app._app("score", {}).remind, "07:35", "kept for the house");
    } finally {
      naTela = false;
    }
  });
});
