// tests/ui: Calendário › Semana ou Dia › Qualquer hora, no app inteiro (com a MockApi da prévia): as rotinas, as tarefas,
// as manutenções e as contas do dia sem horário, para marcar; marcar uma rotina de hoje põe ela entre as feitas (o
// «n de m feitas» sobe) e desmarcar tira; um dia sem nada diz «Nada sem horário neste dia».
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
const { text, controls, render } = await import("../_lit.mjs");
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
  app._path = "/calendario";
  const hoje = new Date();
  const de = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 7), ate = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 8);
  app._store.ensure(de, ate);
  for (let i = 0; i < 50 && !app._store.query(de, ate).length; i++) await espera(20);
  return app;
}
// o «n de m feitas» da janela (logo depois do título dela)
const feitas = (app) => {
  const t = text(app.render());
  return Number((/· (\d+) de \d+ feitas?/.exec(t.slice(t.lastIndexOf("Qualquer hora"))) || [])[1]);
};

describe("Qualquer hora", () => {
  it("today's routines without a time, to mark: marking one counts it as done; unmarking takes it back", async () => {
    const app = await abrir();
    app._openAnyDay(new Date());
    assert.equal(app._sheet, "anyday");
    const t = text(app.render());
    assert.match(t, /Qualquer hora/);
    assert.match(t, /Hoje/i, "the day, as people say it");
    // o que já foi feito hoje chega com o índice da casa, um instante depois: espera ficar parado
    let antes = feitas(app);
    for (let i = 0; i < 10; i++) {
      await espera(150);
      const agora = feitas(app);
      if (agora === antes && i >= 2) break;
      antes = agora;
    }
    assert.ok(Number.isFinite(antes), t.slice(0, 200));
    const checks = (on) => controls(app.render()).filter((c) => (on ? /^Desmarcar /.test(c.aria) : /^Marcar /.test(c.aria)) && c.on.click);
    const marcar = checks(false);
    assert.ok(marcar.length > 0, "the house of the preview has something to mark today");
    await marcar[0].on.click({ preventDefault() {}, stopPropagation() {} });
    await espera(50);
    if (app._sheet === "who") {
      // a rotina com pontos pergunta quem fez (com duas pessoas ou mais)
      assert.match(text(app.render()), /Quem fez/);
      const quem = controls(app.render()).filter((c) => /who-btn/.test(c.attrs) && !/todos/.test(c.attrs));
      assert.ok(quem.length >= 2, "a button for each person");
      await quem[0].on.click({ preventDefault() {}, stopPropagation() {} });
      await espera(50);
      app._openAnyDay(new Date());
    }
    for (let i = 0; i < 100 && feitas(app) === antes; i++) await espera(20);
    assert.equal(feitas(app), antes + 1, "one more done");
    const desmarcar = checks(true);
    assert.ok(desmarcar.length > 0, "the one done can be unmarked");
    await desmarcar[0].on.click({ preventDefault() {}, stopPropagation() {} });
    await espera(50);
    if (app._sheet !== "anyday") app._openAnyDay(new Date());
    for (let i = 0; i < 100 && feitas(app) !== antes; i++) await espera(20);
    assert.equal(feitas(app), antes, "back as it was");
  });

  // 1.159.0 (o dono, com o print do Qualquer hora: "opção de procurar aqui")
  it("Procurar on top filters the lines; nothing found says so; opening again starts clean", async () => {
    const app = await abrir();
    app._openAnyDay(new Date());
    for (let i = 0; i < 50 && !/Marcar /.test(controls(app.render()).map((c) => c.aria).join(" ")); i++) await espera(20);
    const linhas = () => controls(app.render()).filter((c) => /^(Des)?[Mm]arcar /.test(c.aria || "")).map((c) => c.aria.replace(/^(Des)?[Mm]arcar /, ""));
    const todas = linhas();
    assert.ok(todas.length >= 2, `the preview has lines today (${todas})`);
    assert.match(render(app.render()).html, /aria-label="Procurar no Qualquer hora"/);
    const alvo = todas[0].split(" ")[0];
    app._busca = { qhora: alvo };
    const achadas = linhas();
    assert.ok(achadas.length >= 1 && achadas.length < todas.length + 1 && achadas.every((l) => text(app.render()).includes(l)), `${alvo}: ${achadas}`);
    app._busca = { qhora: "zzzz nada" };
    assert.equal(linhas().length, 0);
    assert.match(text(app.render()), /Nada com esse nome\. Tente outra palavra\./);
    assert.doesNotMatch(text(app.render()), /Nada sem horário/);
    app._openAnyDay(new Date());
    assert.equal(linhas().length, todas.length, "a new opening, no search");
  });

  // 1.159.0 (o dono: "a opção procurar também deve aparecer quando eu pesquiso por mês, não só por dia")
  it("Mês: Procurar on top of the list of the chosen day; nothing found says so; a day with nothing has no Procurar", async () => {
    const app = await abrir();
    app._cursor = new Date();
    const linhas = () => (render(app._renderMonth()).html.match(/class="ev-row/g) || []).length;
    for (let i = 0; i < 50 && !linhas(); i++) await espera(20);
    const todas = linhas();
    assert.ok(todas >= 2, `the preview has events today (${todas})`);
    assert.match(render(app._renderMonth()).html, /<div class="day-busca">[\s\S]*aria-label="Procurar neste dia"/);
    const h0 = new Date(new Date().setHours(0, 0, 0, 0));
    const visto = text(app._renderMonth());
    const titulo = ((app._events(h0, new Date(h0.getTime() + 864e5)).find((e) => e.summary && visto.includes(e.summary)) || {}).summary || "").split(" ")[0];
    assert.ok(titulo, "a title to look for");
    app._busca = { mesdia: titulo };
    const achadas = linhas();
    assert.ok(achadas >= 1 && achadas <= todas, `${titulo}: ${achadas} of ${todas}`);
    app._busca = { mesdia: "zzzz nada" };
    assert.equal(linhas(), 0);
    const t = text(app._renderMonth());
    assert.match(t, /Nada com esse nome\. Tente outra palavra\./);
    assert.doesNotMatch(t, /Nada marcado/);
    app._busca = {};
    const longe = new Date();
    longe.setFullYear(longe.getFullYear() + 3);
    app._cursor = longe;
    assert.doesNotMatch(render(app._renderMonth()).html, /Procurar neste dia/);
  });

  // 1.161.0 (o dono: "não tá mostrando titulo aqui de calendários"; "procurar deve estar acima do hoje, igual o modo lista")
  it("1.161.0: Calendário has the title of every screen, the month below it; the Procurar of Mês sits above the day card", async () => {
    const app = await abrir();
    app._cursor = new Date();
    app._mode = "mes";
    const h = render(app._renderCalendar()).html;
    assert.match(h, /<h1 class="page-title"><span class="mais-ic page-ic"[^>]*><svg[\s\S]*?<\/svg><\/span>Calendário<\/h1>/, "the title with its icon");
    assert.match(h, /<header class="brand-head">/, "the top of every screen");
    assert.match(h, /<h2 class="cal-mes">[A-ZÇ][a-zç]+/, "the month below, smaller");
    assert.doesNotMatch(h, /class="cal-title"/, "not the class of the date picker (calendar.js), that centers it");
    for (let i = 0; i < 50 && !/day-busca/.test(render(app._renderMonth()).html); i++) await espera(20);
    const m = render(app._renderMonth()).html;
    const busca = m.indexOf('class="day-busca"'), cartao = m.indexOf('class="panel agenda day-panel"');
    assert.ok(busca > 0 && cartao > busca, `the Procurar before the day card (${busca}, ${cartao})`);
    assert.doesNotMatch(m.slice(cartao), /Procurar neste dia/, "and not inside it");
  });

  it("a day far away has nothing without a time", async () => {
    const app = await abrir();
    const longe = new Date();
    longe.setFullYear(longe.getFullYear() + 3);
    app._openAnyDay(longe);
    assert.match(text(app.render()), /Nada sem horário neste dia\./);
    assert.match(text(app.render()), /· 0 de 0 feitas/);
  });
});
