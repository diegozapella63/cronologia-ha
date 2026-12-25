// tests/ui: CronologIA 1.154.0, os pedidos do dono.
// - "tela de férias, tela de avisos, tela de recompensas, opção de abrir e fechar tudo no padrão geral"; "aba de rotinas
//   também opção para abrir e retrair tudo"; "aba calendários, opção de abrir e fechar tudo": o .dobrar-tudo em Mais ›
//   Calendários, Recompensas, Avisos e Férias (numa linha fina) e nas Rotinas (na linha da contagem, antes do Selecionar).
// - "o apagar do editar demérito deixa só o botão sem label": a lixeira sozinha, vermelha.
// - "tira esse comentário mover": o Calendário e o De quem do Editar sem o «(mover)».
// - "na parte de calendários, poder vincular um calendário com a pessoa, e daí nas partes gerais do cronologia ao invés de
//   mostrar o calendário, mostrar o nome da pessoa": o De quem na janela do calendário (o `cal` da pessoa) e o nome dela
//   no lugar do calendário.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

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
const { render, text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ler = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  // as pessoas da casa (inventadas): Ana e Beto, e o Rex, um pet
  app._home = { ...(app._home || {}), people: [{ name: "Ana" }, { name: "Beto" }, { name: "Rex", pet: true }] };
  return app;
}

/** Salva a janela do calendário com o dono escolhido (e o nome, se vier) e zera o que foi guardado para o render. */
async function salvarDono(app, id, dono, nome) {
  app._donosMemo = null;
  app._openCalSheet(app._cal(id));
  app._setForm({ dono, ...(nome !== undefined ? { name: nome } : {}) });
  await app._saveCalSheet();
  await espera(20);
  app._donosMemo = null;
}

describe("1.154.0: Abrir tudo e Fechar tudo nas telas do Mais", () => {
  // 1.155.0: em Calendários, com a busca, o botão vai na linha dela (o teste do «1.155.0» no tests/ui/agora-mosaico.test.mjs)
  // 1.159.0: em Pontuação, o botão vai na linha do Procurar dos deméritos (o «1.155.0: o Placar» no agora-mosaico)
  for (const tab of ["avisos", "ferias"]) {
    it(`${tab}: the button at the end of a thin line, for the cards of the page, already with one`, async () => {
      const app = await novoApp();
      app._view = () => ({ name: "more", tab });
      const h = render(app._renderMore()).html;
      assert.match(h, /<div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas="\.panel\.dobra > \.fold-head" data-escopo="\.page" data-min="1"/);
    });
  }
  it("rotinas: (1.162.0) in the line of Procurar, right of the field, and no thin line", async () => {
    const app = await novoApp();
    app._view = () => ({ name: "more", tab: "rotinas" });
    assert.doesNotMatch(render(app._renderMore()).html, /dobrar-linha/);
    // a linha do Procurar só existe com cadastros (o MockApi daqui não tem): o que o _renderCatalog desenha nela
    const js = ler("frontend/src/models.js");
    assert.match(js, /<div class="busca-linha cat-busca">\s*<label class="search-box cat-search">[\s\S]*?<\/label>\s*\$\{sel \? nothing : html`<button type="button" class="dobrar-tudo" data-cabecas="\.panel\.cat-sec > \.fold-head" data-escopo="\.page" data-min="1" hidden><\/button>`\}\s*<\/div>/);
    assert.doesNotMatch(js, /res-n">\$\{plural\(nShown[^\n]*dobrar-tudo/);
    assert.match(ler("frontend/src/cal-styles.js"), /\.busca-linha\.cat-busca > \.cat-search \{\s*flex: 1;/);
  });
  // 1.222.2 (o dono: "cade o botão de retrair igual os outros 'sobres'?"): o Sobre fecha de novo, com o Fechar tudo
  it("sobre: the button, as in the other screens", async () => {
    const app = await novoApp();
    app._view = () => ({ name: "more", tab: "sobre" });
    assert.match(render(app._renderMore()).html, /<div class="dobrar-linha"><button type="button" class="dobrar-tudo"/);
  });
  it("Férias: the card has a heading (Dias fora), so it folds", async () => {
    const app = await novoApp();
    const h = render(app._renderAwayOptions("tela")).html;
    assert.match(h, /class="mais-head"/);
    assert.match(text(app._renderAwayOptions("tela")), /Dias fora/);
  });
});

describe("1.154.0: Apagar do demérito e o (mover)", () => {
  it("the Apagar of the demérito is the trash alone, red, with the name for the screen reader", () => {
    const src = ler("frontend/src/rewards.js");
    assert.match(src, /<button class="btn danger" @click=\$\{\(\) => this\._deleteDemerit\(\)\} aria-label="Apagar" title="Apagar">\$\{icon\("trash"\)\}<\/button>/);
    assert.doesNotMatch(src, /_deleteDemerit\(\)\}>\$\{icon\("trash"\)\}Apagar/);
  });
  it("no screen says (mover)", () => {
    for (const f of readdirSync(new URL("../../frontend/src/", import.meta.url)).filter((x) => x.endsWith(".js")))
      assert.doesNotMatch(ler(`frontend/src/${f}`), /\(mover\)/, f);
  });
});

describe("1.154.0: o calendário de uma pessoa", () => {
  it("De quem in the window of a calendar: the people (no pets) and Ninguém; a read-only one has none", async () => {
    const app = await novoApp();
    const pessoas = app._ix().people.filter((p) => !p.pet).map((p) => p.name);
    assert.ok(pessoas.length >= 2, "the mock has people");
    app._openCalSheet(app._cal("calendar.pessoal"));
    const t = text(app._renderCalDono(app._cal("calendar.pessoal")));
    assert.match(t, /De quem/);
    for (const n of pessoas) assert.match(t, new RegExp(n));
    assert.match(t, /Ninguém/);
    const so = app._cals().find((c) => !c.canCreate);
    assert.ok(so, "the mock has a read-only calendar");
    assert.equal(render(app._renderCalDono(so)).html, "");
  });

  it("linking: the name of the person takes the place of the calendar; switching and Ninguém", async () => {
    const app = await novoApp();
    const [a, b] = app._ix().people.filter((p) => !p.pet).map((p) => p.name);
    app._donosMemo = null;
    assert.equal(app._calLabel("calendar.pessoal"), app._cal("calendar.pessoal").name, "no owner: the name of the calendar");

    await salvarDono(app, "calendar.pessoal", a);
    assert.equal(app._app("people", null)[a].cal, "calendar.pessoal");
    assert.equal(app._calLabel("calendar.pessoal"), a);
    assert.equal(app._calLabel(app._cal("calendar.casa")), app._cal("calendar.casa").name);
    assert.equal(app._emCal(app._cal("calendar.pessoal")), `para ${a}`);
    assert.equal(app._emCal(app._cal("calendar.casa")), `em ${app._cal("calendar.casa").name}`);
    assert.equal(app._emCal(app._cal("calendar.casa"), 24, "para"), `para ${app._cal("calendar.casa").name}`);
    const op = app._calOpcoes(app._writable());
    assert.equal(op.pessoas, true);
    assert.deepEqual(op.lista[0], { c: app._cal("calendar.pessoal"), label: a }, "the people first");
    // o Novo evento: De quem, com a pessoa
    app._openForm({});
    app._setForm({ cal: "calendar.pessoal" });
    const quem = text(app._renderWhoseField(app._form, app._writable()));
    assert.match(quem, new RegExp(`De quem\\s*· ${a}`));
    assert.doesNotMatch(quem, /mover/);

    await salvarDono(app, "calendar.pessoal", b);
    const people = app._app("people", null);
    assert.equal(people[b].cal, "calendar.pessoal");
    assert.equal(people[a].cal, false, "who owned it is left without a calendar");
    assert.equal(app._calLabel("calendar.pessoal"), b);

    await salvarDono(app, "calendar.pessoal", "");
    assert.equal(app._app("people", null)[b].cal, false);
    assert.equal(app._calLabel("calendar.pessoal"), app._cal("calendar.pessoal").name);
    assert.equal(app._calOpcoes(app._writable()).pessoas, false);
  });

  it("the calendar named after the person is theirs without choosing (Pessoal (Nome)), and the window says so", async () => {
    const app = await novoApp();
    const [a] = app._ix().people.filter((p) => !p.pet).map((p) => p.name);
    await salvarDono(app, "calendar.pessoal", "", `Pessoal (${a})`);
    assert.equal(app._cal("calendar.pessoal").name, `Pessoal (${a})`);
    assert.equal(app._calLabel("calendar.pessoal"), a);
    app._openCalSheet(app._cal("calendar.pessoal"));
    assert.equal(app._form.dono, a);
    app._view = () => ({ name: "more", tab: "calendarios" });
    assert.match(text(app._renderCalendarsTab()), new RegExp(`de ${a}`));
  });
});

describe("1.154.0: a barra lateral e o ícone do app", () => {
  it("the sidebar has no calendars nor Ocultos (1.155.0: the Remédios in their place)", async () => {
    const app = await novoApp();
    const h = render(app._renderSide({ name: "now" })).html;
    assert.doesNotMatch(h, /Ocultos|side-cal|Calendários/);
  });
  it("the icon and the name of the app, on top and in the sidebar, are a button to the Agora", async () => {
    const app = await novoApp();
    let foi = null;
    app._goTab = (p) => (foi = p);
    const side = render(app._renderSide({ name: "calendar" })).html;
    assert.match(side, /<button type="button" class="side-brand marca" tabindex="-1" aria-label="Ir para o Agora"/);
    assert.match(render(app._renderHead("Agora")).html, /<button type="button" class="brand marca" tabindex="-1" aria-label="Ir para o Agora"/);
    const r = render(app._marca("brand"));
    r.html.match(/data-on-click="(\d+)"/);
    app._marca("brand").values.find((v) => typeof v === "function")();
    assert.equal(foi, "", "the Agora");
    assert.match(ler("frontend/src/styles.js"), /button\.marca \{\s*background: none;\s*border: 0;\s*cursor: pointer;/);
  });
});

describe("1.154.0: os Avisos do GerencIA em duas colunas", () => {
  // 1.181.0: sempre no computador, não só com um cartão (o teste no tests/agora-1181.test.mjs)
  it("the Avisos of the GerencIA in two columns, the title across", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade \.panel\.gavisos,\s*\.now-grade \.panel\.todos \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    assert.match(css, /\.now-grade \.panel\.gavisos > :not\(\.bill\),\s*\.now-grade \.panel\.todos > :not\(\.chore\) \{\s*grid-column: 1 \/ -1;/);
  });
});
