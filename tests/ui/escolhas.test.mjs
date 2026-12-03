// tests/ui: CronologIA 1.153.0, três pedidos do dono.
// - "se o ler com IA já aparece no adicionar, pode tirar daqui": o alto do computador (Conversar, Falar, Adicionar) sem o
//   Ler com IA, também com a IA pronta; ele continua nos quadrinhos do Novo › Evento.
// - "colocar os botões no modelo padrão… esse jeito sem borda não fica bom" (à pergunta, "Em todo lugar"): a barra de
//   escolhas (o .seg: O placar fecha, o Tema, o Agrupar por, o Onde…) é feita de botões com borda, como o .pick; a marcada
//   cheia na cor do app; nada da barra cinza com a escolhida em branco.
// - "o quem participa… não fica com os botões na largura grande da tela? revisar isto": as escolhas de pessoas numa grade
//   de dois por linha, na largura do campo; e as escolhas de uma grade (o De e o Até das Férias) esticam até a borda.
// - "se a unica coisa disponivel é os remédios de hoje, coloca em 2 colunas dai": no computador, a coluna do Agora sem
//   nada sai e a outra fica na largura toda (.now-cols.solo), com as doses em duas colunas.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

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
const { html, nothing } = await import("../../frontend/vendor/lit-all.min.js");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ler = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

/** As propriedades da primeira regra com exatamente este seletor. */
function regra(css, sel) {
  const re = new RegExp(`(^|[}\\s])${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "m");
  const m = re.exec(css);
  assert.ok(m, `the rule ${sel}`);
  return m[2];
}

describe("1.153.0: the top without Ler com IA", () => {
  it("with the AI ready, the top of the computer has Conversar, Falar and Adicionar, and no Ler com IA", async () => {
    const app = new defs["cronologia-app"]();
    if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
    app.api = new MockApi();
    await app._start();
    for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
    app._ai = { ready: true };
    assert.equal(app._aiOn(), true, "the AI on");
    const alto = render(app._renderTopActs()).html;
    assert.doesNotMatch(alto, /Ler com IA/);
    assert.match(text(app._renderTopActs()), /Adicionar/);
  });
});

describe("1.153.0: the choices as buttons with a border", () => {
  const css = ler("frontend/src/styles.js");
  it("the bar has no grey background nor padding: the buttons sit side by side, 8 px apart", () => {
    const seg = regra(css, ".seg");
    assert.doesNotMatch(seg, /background/);
    assert.doesNotMatch(seg, /padding/);
    assert.match(seg, /gap: 8px/);
  });
  it("each button has the border of the .pick, and the marked one is filled in the colour of the app", () => {
    const pick = regra(css, ".pick");
    const bt = regra(css, ".seg button");
    assert.match(pick, /border: 1\.5px solid var\(--rv-line-strong\)/);
    assert.match(bt, /border: 1\.5px solid var\(--rv-line-strong\)/);
    assert.match(bt, /border-radius: 12px/);
    const on = regra(css, ".seg button.on");
    assert.match(on, /background: var\(--rv-accent\)/);
    assert.match(on, /border-color: var\(--rv-accent\)/);
    assert.match(on, /color: var\(--rv-on-accent\)/);
    assert.doesNotMatch(css, /:host\(\[dark\]\) \.seg button\.on \{/, "no white pill in the dark theme either");
  });
  it("the Tema: the icon of the marked one follows the text (white on the colour of the app)", () => {
    assert.match(ler("frontend/src/look.js"), /\.seg\.themes button\.on \.i \{ color: inherit; \}/);
  });
});

describe("1.153.0: the choices of people across the width", () => {
  const css = ler("frontend/src/cal-styles.js");
  it("Quem participa, Quem faz, Quem recebe: a grid of two per line", () => {
    assert.match(css, /\.chip-row\.quem,\s+\.chip-row\.care-pick,\s+\.chip-row:has\(> \.pick\.person\) \{/);
    const g = css.slice(css.indexOf(".chip-row:has(> .pick.person) {"), css.indexOf("}", css.indexOf(".chip-row:has(> .pick.person) {")));
    assert.match(g, /display: grid/);
    assert.match(g, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    assert.match(regra(css, ".chip-row > .pick.person"), /justify-content: center/);
  });
  it("the Quem participa of Recompensas is one of them (the .pick.person in a .chip-row)", () => {
    const fonte = ler("frontend/src/rewards.js");
    assert.match(fonte, /<span class="flabel">Quem participa<\/span>\s*<div class="chip-row">\$\{names\.map\(\(n\) => \{[\s\S]{0,120}<button class="pick person/);
  });
});

describe("1.153.0: the grids of choices stretch to the edge", () => {
  it("auto-fit, never auto-fill (no empty columns at the right of the De and Até of the Férias)", () => {
    for (const f of ["frontend/src/styles.js", "frontend/src/cal-styles.js"]) {
      const css = ler(f);
      assert.doesNotMatch(css, /\.chip-row[^{]*\{[^}]*repeat\(auto-fill/, `${f}: the choices`);
    }
    assert.match(ler("frontend/src/cal-styles.js"), /\.chip-row\.grid \{\s+display: grid;\s+grid-template-columns: repeat\(auto-fit, minmax\(min\(100%, 9\.5em\), 1fr\)\);/);
  });
});

describe("1.153.0: the Agora on the computer with one column only", () => {
  async function agora() {
    const app = new defs["cronologia-app"]();
    if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
    app.api = new MockApi();
    await app._start();
    for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
    app._desk = true;
    return app;
  }
  it("with both sides, two columns as always", async () => {
    const app = await agora();
    app._renderMedsPanel = () => html`<section class="panel meds">Remédios de hoje</section>`;
    app._renderTodosPanel = () => html`<section class="panel todos">Tarefas</section>`;
    const html1 = render(app._renderNow()).html;
    assert.match(html1, /class="now-cols "/);
    assert.match(html1, /class="now-main"/);
    assert.match(html1, /class="now-side"/);
  });
  it("nothing on the left (no appointment, no MemorIA, no tasks): the right alone, across the page", async () => {
    const app = await agora();
    app._renderMedsPanel = () => html`<section class="panel meds">Remédios de hoje</section>`;
    app._renderMemoriaPanel = () => nothing;
    app._renderTodosPanel = () => nothing;
    const h = render(app._renderNow()).html;
    assert.match(h, /class="now-cols solo"/);
    assert.doesNotMatch(h, /class="now-main"/);
    assert.match(h, /class="now-side"/);
  });
  it("and the left alone when the right has nothing", async () => {
    const app = await agora();
    app._renderTodosPanel = () => html`<section class="panel todos">Tarefas</section>`;
    const h = render(app._renderNow()).html;
    assert.match(h, /class="now-cols solo"/);
    assert.match(h, /class="now-main"/);
    assert.doesNotMatch(h, /class="now-side"/);
  });
  it("the doses of the card alone: two columns, the name of each person and the rest across the card", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-cols\.solo \{\s+grid-template-columns: minmax\(0, 1fr\);/);
    assert.match(css, /\.now-cols\.solo \.panel\.meds \{\s+display: grid;\s+grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    assert.match(css, /\.now-cols\.solo \.panel\.meds > :not\(\.dose\) \{\s+grid-column: 1 \/ -1;/);
  });
});
