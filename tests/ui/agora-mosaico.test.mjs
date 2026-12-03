// tests/ui: CronologIA 1.155.0, os pedidos do dono.
// - "rotinas deixa em duas colunas, faz os cards se organizarem, igual fizemos na parte das rondas, no correria": o Agora
//   do computador numa grade só, em mosaico (_mosaico), com a Rotina da casa na largura toda e as rotinas em duas colunas.
// - "nao entendi o botão tela cheia do nada ficou embaixo": o Tela cheia no alto, com as ações (_fullTopBtn).
// - "botão de procurar nos deméritos… ou ficar no mesmo padrão dos outros apps": o Procurar e o Novo demérito (.cat-nova).
// - "mostrar na agenda e abrir tela padrao devem estar dentro de uma sessão de opções": o campo Opções da janela do
//   calendário. "e na aba calendários, criar campo de procurar".
// - "essa parte do recompensas deve ir para as configurações": o Placar em Configurações › Opções; "na aba de recompensas
//   deve aparecer os demértos configurados e os itens com recompensas": os Deméritos e o Valem pontos.
// - "está torto o '>'": a seta de cada cartão que fecha a SETA_BORDA px da borda (_setas).
// - "aqui substituir a seleção do calendário pelos remédios": os Remédios na barra lateral, com o Procurar (_sideMeds).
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
const { render, text, click } = await import("../_lit.mjs");
const { nothing } = await import("../../frontend/vendor/lit-all.min.js");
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
  return app;
}

/** Um elemento de mentira: as classes, o style e a caixa na tela. */
function caixa(r, cls = []) {
  const props = new Map();
  const classes = new Set(cls);
  return {
    r,
    style: { setProperty: (k, v) => props.set(k, String(v)), removeProperty: (k) => props.delete(k), getPropertyValue: (k) => props.get(k) || "" },
    classList: { add: (...c) => c.forEach((x) => classes.add(x)), remove: (...c) => c.forEach((x) => classes.delete(x)), contains: (c) => classes.has(c) },
    getBoundingClientRect: () => r,
    props,
  };
}
const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const raizCom = (sel, el) => ({ querySelector: (s) => (s === sel ? el : null), querySelectorAll: (s) => (s === sel ? el : []) });

describe("1.155.0: o Agora do computador em mosaico", () => {
  it("one grid with the cards in the order of the person; the Rotina da casa across, its rows in two columns", () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade \{\s+display: grid;\s+grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s+gap: 0 18px;/);
    assert.match(css, /\.now-grade\.mosaico \{\s+grid-auto-rows: 2px;\s+row-gap: 0;\s+align-items: stretch;/);
    assert.match(css, /\.now-grade\.mosaico > \* \{\s+margin: 0 0 18px;\s+grid-row-end: span var\(--mos, 1\);/);
    assert.match(css, /\.now-grade\.mosaico > \.fechada \{\s+align-self: start;/);
    assert.match(css, /\.now-grade > \.panel\.chores \{\s+grid-column: 1 \/ -1;/);
    assert.match(css, /\.now-grade \.panel\.chores \{\s+display: grid;\s+grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    // a linha fina em pé entre as duas colunas
    assert.match(css, /\.chore:nth-child\(odd of \.chore:not\(\.done\)\)[\s\S]{0,200}box-shadow: inset -1px 0 0 var\(--rv-line\);/);
    assert.doesNotMatch(css, /now-cols|now-main|now-side/);
  });

  it("_mosaico: each card spans its height; the last of each column stretches to the longest, a closed one never", async () => {
    const app = await novoApp();
    app._desk = true;
    // duas colunas: à esquerda 100 e 300 de altura, à direita 200 (fechado, não estica) e um largo por cima
    const largo = caixa(rect(0, 0, 900, 50));
    const a = caixa(rect(0, 70, 440, 100));
    const b = caixa(rect(460, 70, 440, 200), ["fechada"]);
    const c = caixa(rect(0, 190, 440, 300));
    const d = caixa(rect(460, 290, 440, 80));
    const g = caixa(rect(0, 0, 900, 600));
    g.children = [largo, a, b, c, d];
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ gridTemplateColumns: "440px 440px" });
    try {
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade", g), configurable: true });
      app._mosaico();
      assert.ok(g.classList.contains("mosaico"));
      assert.ok(!g.classList.contains("medindo"), "measured, then released");
      assert.equal(a.props.get("--mos"), String(Math.ceil((100 + 18) / 2)));
      assert.equal(largo.props.get("--mos"), String(Math.ceil((50 + 18) / 2)));
      // a coluna da direita termina em 370 (o d), a da esquerda em 490: o d estica 60 linhas de 2 px
      assert.equal(d.props.get("--mos"), String(Math.ceil((80 + 18) / 2) + 60));
      assert.equal(c.props.get("--mos"), String(Math.ceil((300 + 18) / 2)), "the longest stays");
      assert.equal(b.props.get("--mos"), String(Math.ceil((200 + 18) / 2)), "a closed card is not stretched");
      // uma coluna só (o celular, ou o .solo): nada de mosaico
      globalThis.getComputedStyle = () => ({ gridTemplateColumns: "900px" });
      app._mosaico();
      assert.ok(!g.classList.contains("mosaico"));
      assert.equal(a.props.get("--mos"), undefined);
      app._desk = false;
      globalThis.getComputedStyle = () => ({ gridTemplateColumns: "440px 440px" });
      app._mosaico();
      assert.ok(!g.classList.contains("mosaico"), "the phone");
    } finally {
      globalThis.getComputedStyle = antes;
    }
    Object.defineProperty(app, "renderRoot", { value: raizCom("x", null), configurable: true });
    app._mosaico(); // sem a grade, nada
  });

  it("_mosaicoDepois: once per frame, the mosaic and the arrows", async () => {
    const app = await novoApp();
    const quadros = [];
    const antes = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = (f) => quadros.push(f);
    let n = 0;
    app._mosaico = () => n++;
    app._setas = () => n++;
    try {
      app._mosaicoDepois();
      app._mosaicoDepois();
      assert.equal(quadros.length, 1);
      quadros[0]();
      assert.equal(n, 2);
      app._mosaicoDepois();
      assert.equal(quadros.length, 2, "again after the frame");
    } finally {
      globalThis.requestAnimationFrame = antes;
    }
  });
});

describe("1.155.0: a seta dos cartões que fecham", () => {
  it("_setas: each arrow SETA_BORDA px from the right edge of its card, whatever the padding", async () => {
    const app = await novoApp();
    const cabeca = (cartao, fim, w = 300) => Object.assign(caixa(rect(fim - w, 0, w, 40)), { parentElement: caixa(cartao) });
    const comRespiro = cabeca(rect(0, 0, 500, 200), 482); // o cartão com 18 px de respiro
    const semRespiro = cabeca(rect(0, 0, 500, 200), 500); // o .chores, sem
    const escondida = cabeca(rect(0, 0, 500, 200), 500, 0);
    Object.defineProperty(app, "renderRoot", { value: raizCom(".panel.dobra > .fold-head", [comRespiro, semRespiro, escondida]), configurable: true });
    app._setas();
    assert.equal(comRespiro.props.get("--seta-x"), "1px");
    assert.equal(semRespiro.props.get("--seta-x"), "19px");
    assert.equal(escondida.props.get("--seta-x"), undefined);
    const css = ler("frontend/src/cal-styles.js");
    assert.match(css, /\.panel\.dobra > \.fold-head::after \{[^}]*right: var\(--seta-x, 0px\);/);
    assert.match(css, /padding-right: calc\(30px \+ max\(var\(--seta-x, 0px\), 0px\)\) !important;/);
    Object.defineProperty(app, "renderRoot", { value: null, configurable: true });
    app._setas();
  });
});

describe("1.155.0: o Tela cheia no alto", () => {
  it("in the actions of the top, on the Agora of a wide screen; not on other screens, in the Tela cheia nor inside the CorrerIA", async () => {
    const app = await novoApp();
    app._wide = true;
    app._view = () => ({ name: "now" });
    let foi = null;
    app._setFull = (on) => (foi = on);
    const v = app._fullTopBtn();
    assert.match(render(v).html, /<button class="mic-top full-top"[^>]*aria-label="Tela cheia"/);
    assert.equal(text(v), "Tela cheia");
    v.values.find((x) => typeof x === "function")();
    assert.equal(foi, true);
    assert.match(render(app._renderTopActs()).html, /full-top/);
    app._view = () => ({ name: "calendar" });
    assert.equal(app._fullTopBtn(), nothing);
    app._view = () => ({ name: "now" });
    app._wide = false;
    assert.equal(app._fullTopBtn(), nothing);
    app._wide = true;
    app._fullOn = () => true;
    assert.equal(app._fullTopBtn(), nothing);
  });
});

describe("1.155.0: Mais › Calendários e a janela do calendário", () => {
  it("Procurar on top, with Abrir tudo in its line; nothing found says so", async () => {
    const app = await novoApp();
    const linha = app._renderCalendarsTab("lado");
    assert.match(render(linha).html, /<div class="busca-linha"><div class="busca-rapida">/);
    app._view = () => ({ name: "more", tab: "calendarios" });
    assert.match(render(app._renderMore()).html, /<div class="busca-linha">[\s\S]*?<button type="button" class="dobrar-tudo" data-cabecas="\.panel\.dobra > \.fold-head" data-escopo="\.page" data-min="1"/);
    const um = app._cals()[0];
    app._busca = { cals: um.name };
    assert.match(text(app._renderCalendarsTab()), new RegExp(um.name));
    app._busca = { cals: "nada assim zz" };
    assert.match(text(app._renderCalendarsTab()), /Nenhum calendário com isso\./);
  });

  it("the window: Mostrar na agenda and Abrir na tela padrão do HA inside the field Opções", async () => {
    const app = await novoApp();
    app._isAdmin = () => true;
    app._openCalSheet(app._cals()[0]);
    const h = render(app._renderCalSheet()).html;
    assert.match(h, /<div class="field" data-f="opcoes">\s*<span class="flabel">Opções<\/span>\s*<div class="opt-rows">\s*<div class="row">[\s\S]*?Mostrar na agenda[\s\S]*?<button class="ha-row"[^>]*>[\s\S]*?Abrir na tela padrão do HA<\/button>\s*<\/div>\s*<\/div>/);
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.sheet \.opt-rows \{\s+margin-left: 26px;/);
  });
});

describe("1.155.0: o Placar nas Opções e Mais › Recompensas", () => {
  it("Configurações › Opções has the Placar (Usar recompensas)", async () => {
    const app = await novoApp();
    assert.match(text(app._renderOptions()), /Placar Usar recompensas/);
    assert.match(ler("frontend/src/routes.js"), /Deméritos e o que vale pontos\./);
  });

  it("Mais › Recompensas: the Deméritos with Procurar and Novo demérito across, then Valem pontos", async () => {
    const app = await novoApp();
    const base = app._ix();
    const item = (summary, kind, points, who = "") => ({ key: `k|${summary}|${who}`, cal: "calendar.casa", summary, kind, points, who, next: "2026-12-03" });
    const catalog = [item("Tirar o lixo", "rotina", 5, "Beto"), item("Lavar a louça", "rotina", 10), item("Lavar a louça", "rotina", 10), item("Trocar o filtro", "manutencao", 5), item("Sem pontos", "rotina", 0)];
    app._ix = () => ({ ...base, catalog });
    app._score = () => ({ ...(base.score || {}), enabled: true, participants: ["Ana", "Beto"], entries: [] });
    let aberto = null;
    app._openIndexItem = (c) => (aberto = c.summary);
    const v = app._renderRewardsMais();
    const h = render(v).html;
    const t = text(v);
    assert.match(t, /^Deméritos/);
    assert.match(h, /<div class="cat-nova">\s*<button class="btn nova"/);
    assert.match(h, /aria-label="Procurar nos deméritos"/);
    // a mais pontos primeiro; o repetido uma vez; o sem pontos fora
    assert.match(t, /Valem pontos Lavar a louça Rotina \+10 Tirar o lixo Rotina · Beto \+5 Trocar o filtro Manutenção \+5/);
    assert.doesNotMatch(t, /Sem pontos/);
    app._busca = { pts: "filtro" };
    assert.match(text(app._renderValemPontos()), /Trocar o filtro/);
    assert.doesNotMatch(text(app._renderValemPontos()), /Lavar a louça/);
    app._busca = { pts: "zz nada" };
    assert.match(text(app._renderValemPontos()), /Nada com isso\./);
    app._busca = {};
    click(app._renderValemPontos(), /Tirar o lixo/);
    assert.equal(aberto, "Tirar o lixo", "a tap opens the item");
    app._ix = () => ({ ...base, catalog: [] });
    assert.match(text(app._renderValemPontos()), /Nenhuma rotina com pontos ainda\./);
  });

  it("the placar off: says where to turn it on, and opens Configurações › Opções", async () => {
    const app = await novoApp();
    app._scoreOn = () => false;
    app._score = () => ({ enabled: false });
    let foi = null;
    app._go = (p) => (foi = p);
    const v = app._renderRewardsMais();
    assert.match(text(v), /Placar desligado Ligue o Usar recompensas em Configurações › Opções\. Abrir as Opções/);
    const r = render(v);
    const bt = [...r.html.matchAll(/data-on-click="(\d+)"/g)];
    assert.ok(bt.length >= 1);
    v.values.flat(Infinity).forEach((x) => typeof x === "function" && x());
    assert.equal(foi, "/config/opcoes");
  });
});

describe("1.155.0: os Remédios na barra lateral", () => {
  it("one per name, person and dose, with the times; Procurar on top; a tap opens the item", async () => {
    const app = await novoApp();
    const base = app._ix();
    const dose = (summary, who, time, dosagem = "") => ({ key: `r|${summary}|${who}|${time}`, cal: "calendar.remedios", summary, kind: "remedio", who, time, dose: dosagem, next: "2026-12-03" });
    const catalog = [dose("Vitamina D", "Ana", "20:00"), dose("Vitamina D", "Ana", "08:00"), dose("Vitamina D", "Ana", "08:00"), dose("Vitamina D", "Beto", "09:00"), dose("Antipulgas", "Rex", ""), { key: "x", kind: "rotina", summary: "Tirar o lixo" }];
    app._ix = () => ({ ...base, catalog });
    const meds = app._sideMeds();
    assert.deepEqual(meds.map((m) => [m.c.summary, m.c.who, m.times]), [["Antipulgas", "Rex", []], ["Vitamina D", "Ana", ["08:00", "20:00"]], ["Vitamina D", "Beto", ["09:00"]]]);
    const v = app._renderSide({ name: "now" });
    const h = render(v).html;
    assert.match(h, /<div class="side-h"><span>Remédios<\/span><small>3<\/small><\/div>/);
    assert.match(h, /<div class="side-busca"><div class="busca-rapida">/);
    assert.match(h, /<div class="side-lists" data-resultados>/);
    assert.match(text(v), /Vitamina D Ana · 08:00 · 20:00/);
    assert.doesNotMatch(h, /side-cal|Calendários/);
    let aberto = null;
    app._openIndexItem = (c) => (aberto = `${c.summary} ${c.who}`);
    click(v, /Antipulgas/);
    assert.equal(aberto, "Antipulgas Rex");
    app._busca = { lateral: "beto" };
    assert.equal((render(app._renderSide({ name: "now" })).html.match(/class="side-med"/g) || []).length, 1);
    app._busca = { lateral: "zz" };
    assert.match(text(app._renderSide({ name: "now" })), /Nenhum remédio com isso\./);
    app._busca = {};
    app._ix = () => ({ ...base, catalog: [] });
    assert.doesNotMatch(render(app._renderSide({ name: "now" })).html, /side-busca|Remédios/);
    assert.match(ler("frontend/src/styles.js"), /\.side-med \{\s+display: flex;/);
  });
});
