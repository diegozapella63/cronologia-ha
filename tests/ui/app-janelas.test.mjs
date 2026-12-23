// tests/ui: as janelas e os passos que o app-telas.test.mjs e o app-eventos.test.mjs não abrem, no app inteiro com a
// MockApi da prévia: a pergunta Só este / Este e os próximos / Toda a série (ao salvar e ao apagar), a confirmação do
// Apagar, o Ler com IA no texto, procurando e na revisão dos eventos achados, o Qualquer hora, o Personalizar de um
// calendário, o Quem fez, o Feito em parte, uma conta do GerencIA, o Outlook e a janela sem calendário. Em cada uma, cada
// botão e cada campo (o toque, o que se escreve, as teclas): nenhum quebra o app, e ele continua desenhando. E o que cada
// passo mostra.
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
const { render, text, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const QUEBRADO = /is not a function|Cannot read properties of (undefined|null)|is not iterable|is not defined/;

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  const hoje = new Date();
  const de = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1), ate = new Date(hoje.getFullYear(), hoje.getMonth() + 2, 1);
  app._store.ensure(de, ate);
  // cada calendário chega por si: espera os eventos que os testes usam (no GitHub, mais lento, só alguns tinham chegado)
  const prontos = () => { const evs = app._store.query(de, ate); return evs.length && simples(app, evs, true) && simples(app, evs, false); };
  for (let i = 0; i < 150 && !prontos(); i++) await espera(20);
  return { app, evs: app._store.query(de, ate) };
}
const desenha = (app, onde) => {
  const html = render(app.render()).html;
  assert.doesNotMatch(html, /Abrindo a agenda/, onde);
  return html;
};
// o alvo e o evento de mentira: o bastante para o que os handlers leem
const alvo = (extra = {}) => ({
  value: "Ana", checked: true, files: [], dataset: {}, style: { setProperty() {} }, closest: () => null, querySelector: () => null,
  getAttribute: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 50 }), focus() {}, blur() {}, select() {},
  q: { value: "Pilates" }, ...extra,
});
const evento = (tipo, extra = {}) => {
  const t = alvo();
  return { type: tipo, target: t, currentTarget: t, key: "a", detail: { value: "2026-12-09" }, clientX: 10, clientY: 10, button: 0,
    touches: [{ clientX: 10, clientY: 10 }], changedTouches: [{ clientX: 200, clientY: 12 }], // um arrasto para o lado
    composedPath: () => [t], preventDefault() {}, stopPropagation() {}, ...extra };
};
const VARIANTES = { click: [{}], keydown: [{ key: "Enter" }, { key: "Escape" }], input: [{}, { target: alvo({ value: "" }) }], change: [{}, { target: alvo({ checked: false, value: "" }) }] };

/** Cada controle do que `abre` desenha, cada evento dele com cada variante, de novo a partir da janela recém-aberta. */
async function cadaControle(app, onde, abre, tela = false) {
  const quebrados = [];
  let n = 0;
  const ver = async () => {
    app._sheet = null;
    app._sair = false;
    app._form = null;
    await abre();
    // só os controles da janela (os da tela de trás, o app-telas.test.mjs aperta); com `tela`, os da tela
    return controls(tela ? app.render() : app._renderSheet()).filter((c) => Object.keys(c.on).length);
  };
  const total = (await ver()).length;
  for (let i = 0; i < total; i++) {
    const tipos = Object.keys(((await ver())[i] || { on: {} }).on);
    for (const tipo of tipos)
      for (const v of VARIANTES[tipo] || [{}]) {
        const c = (await ver())[i];
        if (!c || !c.on[tipo]) continue;
        n++;
        const anota = (e) => {
          if (QUEBRADO.test(String(e && e.message))) quebrados.push(`${onde} › ${c.text || c.aria || c.tag} (${tipo}): ${e.message}`);
        };
        try {
          const r = c.on[tipo].call(app, evento(tipo, v));
          if (r && typeof r.then === "function") r.catch(anota);
          await Promise.race([r, espera(60)]);
        } catch (e) {
          anota(e);
        }
        desenha(app, `${onde} after ${tipo} on «${c.text || c.aria || c.tag}»`);
      }
  }
  return { n, quebrados };
}
const simples = (app, evs, repete) =>
  evs.find((e) => {
    const c = app._cal(e.cal);
    return c && c.canCreate && c.canUpdate && c.canDelete && !e.kind && !e.gerencia && !e.todo && !e.movedDone && !/#/.test(e.description || "") && !!e.rid === repete && !e.allDay;
  });

describe("the sheets and steps the other screen tests do not open", () => {
  it("1.209.1 (o dono: «as cores devem mudar somente do botão … o tema é o que prevalece»): a janela fica com a cor do app; a cor do calendário só no que o mostra", async () => {
    const { app, evs } = await abrir();
    const e = simples(app, evs, false) || simples(app, evs, true);
    const cor = app._cal(e.cal).color.fill;
    const tagJanela = (h) => /<div class="sheet[^>]*>/.exec(h)[0];
    app._openEvent(e);
    let h = render(app._renderSheet()).html;
    assert.doesNotMatch(tagJanela(h), /--rv-accent|--c:/, "a ficha do evento sem a cor do calendário");
    assert.match(h, new RegExp(`class="sheet-head ev-head" style="--c:${cor};`), "o pontinho do calendário na cor dele");
    assert.match(h, /<svg class="i sh-ic"[^]*?<h3 class="display">[^]*?<p class="ev-cal"><span class="ev-swatch"><\/span>/, "o ícone no quadrado, como nas outras janelas");
    app._openForm({ ev: e });
    h = render(app._renderSheet()).html;
    assert.doesNotMatch(tagJanela(h), /--rv-accent|--c:/, "o Editar sem a cor do calendário");
  });
  it("what each one shows", async () => {
    const { app, evs } = await abrir();
    const pilates = simples(app, evs, true);
    app._askDelete(pilates);
    assert.match(text(app.render()), /Só este.*Este e os próximos.*Toda a série/s);
    app._openForm({ ev: pilates });
    await app._saveForm();
    assert.equal(app._sheet, "scope");
    assert.doesNotMatch(text(app.render()), /Toda a série/, "editing: only this one or this and the next ones");
    app._ai = { ...app._ai, ready: true };
    await app._openImport("text", { text: "Dentista sexta às 15h" });
    assert.match(text(app.render()), /Encontrar eventos/);
    app._setForm({ step: "loading", loadingText: "Procurando eventos com IA…", prevStep: "text" });
    assert.match(text(app.render()), /Procurando eventos com IA/);
    app._openSheet("nocal", {});
    assert.ok(text(app.render()).length > 0);
    app._openSheet("outlook", {});
    assert.match(text(app.render()), /Outlook/);
  });

  it("every control of each one: nothing breaks the app", async () => {
    globalThis.innerWidth = 390;
    const { app, evs } = await abrir();
    app._ai = { ...app._ai, ready: true };
    const pilates = simples(app, evs, true);
    const plano = simples(app, evs, false);
    const achados = (await app.api.extract({ text: "x" })).events.map((e) => ({ ...e, on: true }));
    const conta = evs.find((e) => e.gerencia);
    const casos = [
      ["scope (edit)", async () => (app._openForm({ ev: pilates }), await app._saveForm())],
      ["scope (delete)", () => app._askDelete(pilates)],
      ["confirm (delete)", () => app._askDelete(plano)],
      ["Ler com IA › text", () => app._openImport("text", { text: "Dentista sexta às 15h" })],
      ["Ler com IA › loading", async () => (await app._openImport("text"), app._setForm({ step: "loading", prevStep: "text", loadingText: "Procurando…" }))],
      ["Ler com IA › review", async () => (await app._openImport("pick"), app._setForm({ step: "review", items: achados.map((x) => ({ ...x })), provider: "IA" }))],
      ["Ler com IA › review, nothing chosen", async () => (await app._openImport("pick"), app._setForm({ step: "review", items: achados.map((x) => ({ ...x, on: false })), note: "Nada novo" }))],
      ["Qualquer hora", () => ((app._path = "/calendario"), app._openAnyDay(new Date()))],
      ["Personalizar", () => app._openCalSheet(app._writable()[0])],
      ["Quem fez", () => app._openSheet("who", { points: 10, title: "Lavar a louça", run: async () => {} })],
      ["Feito em parte", () => app._openSheet("parte", { it: { key: "k", summary: "Regar as plantas", points: 10, part: null }, frac: 0.5, by: null })],
      ["Outlook", () => app._openSheet("outlook", {})],
      ["no calendar", () => app._openSheet("nocal", {})],
    ];
    if (conta) casos.push(["a bill of the GerencIA", () => app._openSheet("bill", { b: { id: conta.gerencia.id, c: conta.gerencia } })]);
    // editing what is there: each model, a plain event all day, one that repeats every week; and the new event repeating
    for (const [kind, tag] of [["remedio", "#remédio"], ["conta", "#conta"], ["rotina", "#rotina"], ["manutencao", "#manutenção"]]) {
      const e = evs.find((x) => (x.description || "").toLowerCase().startsWith(tag));
      if (e) casos.push([`editing a ${kind}`, () => app._openKindForm({ kind, ev: e })]);
    }
    casos.push(
      ["editing an event, all day", () => (app._openForm({ ev: plano }), app._setForm({ allDay: true }))],
      ["editing one that repeats", () => app._openForm({ ev: pilates })],
      ["a new event every week, until a day", () => (app._openForm({}), app._setForm({ repeat: "WEEKLY", until: "2027-01-31", title: "Aula" }))],
      ["the prize of now and of the next one", () => app._openPrize("current")],
      ["the prize of the next one", () => app._openPrize("next")],
      ["the backups", async () => (await app._openBackups(), await espera(120))],
      ["the versions", async () => (await app._openVersions(), await espera(200))],
      ["bring tasks", () => app._openBring()],
      ["Ler com IA › the choices", () => app._openImport("pick")],
      ["export", () => app._openSheet("export", { cals: app._visible().map((c) => c.id), range: "12m" })],
    );
    const hist = (app._score().history || [])[0];
    if (hist) casos.push(["a closed period", async () => (await app._openPeriodLog(hist), await espera(50))]);
    let total = 0;
    const quebrados = [];
    for (const [onde, abre] of casos) {
      const r = await cadaControle(app, onde, abre);
      total += r.n;
      quebrados.push(...r.quebrados);
    }
    await espera(300);
    assert.ok(total > 50, `many controls (${total})`);
    assert.deepEqual(quebrados, [], "no control breaks the app");
  });

  it("the calendar in each mode: every button and every touch (the days, the weeks, Hoje, ‹ ›, the events, Qualquer hora)", async () => {
    globalThis.innerWidth = 390;
    const { app } = await abrir();
    let total = 0;
    const quebrados = [];
    for (const modo of ["mes", "semana", "3dias", "dia", "lista"]) {
      const r = await cadaControle(app, `calendar ${modo}`, () => {
        app._path = "/calendario";
        app._setMode(modo);
        app._cursor = new Date();
        app._query = "";
      }, true);
      total += r.n;
      quebrados.push(...r.quebrados);
    }
    await espera(300);
    assert.ok(total > 50, `many controls (${total})`);
    assert.deepEqual(quebrados, [], "no control breaks the app");
  });
});
