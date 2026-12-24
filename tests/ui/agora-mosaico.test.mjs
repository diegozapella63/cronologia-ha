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
const { render, text, click, controls } = await import("../_lit.mjs");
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
    assert.match(css, /\.now-grade\.mosaico \{\s+grid-auto-rows: 2px;\s+grid-auto-flow: row dense;\s+row-gap: 0;\s+align-items: stretch;/);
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
      // uma coluna só: nada de mosaico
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

  // 1.160.3 (o dono, com o vão ao lado dos Remédios de hoje: "o card de tarefas caberia tranquilamente ali, pq não foi?")
  it("_mosaico: a later card that fits the hole before a wide one goes there (dense), and its stretch is of that stretch", async () => {
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade\.mosaico \{\s+grid-auto-rows: 2px;\s+grid-auto-flow: row dense;/);
    const app = await novoApp();
    app._desk = true;
    // na ordem: os Remédios, a Rotina da casa (larga), os Avisos e as Tarefas; o dense pôs as Tarefas ao lado dos Remédios
    const meds = caixa(rect(0, 0, 440, 400));
    const rotina = caixa(rect(0, 418, 900, 300));
    const avisos = caixa(rect(0, 736, 440, 500));
    const tarefas = caixa(rect(460, 0, 440, 250));
    const g = caixa(rect(0, 0, 900, 1300));
    g.children = [meds, rotina, avisos, tarefas];
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ gridTemplateColumns: "440px 440px" });
    try {
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade", g), configurable: true });
      app._mosaico();
      assert.equal(tarefas.props.get("--mos"), String(Math.ceil((250 + 18) / 2) + 75), "the Tarefas stretch to the bottom of the Remédios");
      assert.equal(meds.props.get("--mos"), String(Math.ceil((400 + 18) / 2)));
      assert.equal(avisos.props.get("--mos"), String(Math.ceil((500 + 18) / 2)), "alone under the wide one: not stretched by the Tarefas");
    } finally {
      globalThis.getComputedStyle = antes;
    }
  });

  // 1.221.0 (CR-T21, FA-V07: "sobra um vazio grande em volta da folhinha"; o PADROES.md, «sem buraco embaixo de um cartão baixo»)
  it("filaDoAgora: the order of the person, with the first group of half width right under the folhinha; one alone, across", async () => {
    const { filaDoAgora } = await import("../../frontend/src/agora-resumo.js");
    const sempre = ["meds", "bills", "gavisos", "now", "day", "memoria", "home", "todos"];
    assert.deepEqual(filaDoAgora(sempre), { fila: sempre, solo: false }, "the order of always stays");
    assert.deepEqual(filaDoAgora(["home", "todos", "day", "gavisos", "meds", "memoria"]), { fila: ["day", "home", "todos", "gavisos", "meds", "memoria"], solo: false });
    assert.deepEqual(filaDoAgora(["gavisos", "day", "memoria", "home"]).fila, ["day", "memoria", "gavisos", "home"], "the whole group goes up: none is left alone");
    assert.deepEqual(filaDoAgora(["home", "meds"]), { fila: ["home", "meds"], solo: true }, "one of half width: across the page, in the order of the person");
    assert.deepEqual([filaDoAgora(["home"]).solo, filaDoAgora([])], [true, { fila: [], solo: true }]);
  });

  it("_mosaico: the folhinha grows to the height of the Resumo when nothing goes under it; a card left alone goes across the page, not in the Relatório", async () => {
    const app = await novoApp();
    app._desk = true;
    const monta = () => {
      const folhinha = caixa(rect(0, 0, 440, 270));
      const resumo = caixa(rect(460, 0, 440, 400), ["panel", "home-resumo"]);
      const rotina = caixa(rect(0, 418, 900, 300));
      const memo = caixa(rect(0, 736, 440, 200));
      const tarefas = caixa(rect(0, 954, 900, 120));
      const g = caixa(rect(0, 0, 900, 1100));
      g.children = [folhinha, resumo, rotina, memo, tarefas];
      return { g, folhinha, resumo, memo };
    };
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ gridTemplateColumns: "440px 440px" });
    try {
      const a = monta();
      a.g.classList.add("solo");
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade", a.g), configurable: true });
      app._mosaico();
      assert.equal(a.folhinha.props.get("--mos"), String(Math.ceil((270 + 18) / 2) + 65), "130 px more: as tall as the Resumo, also with one card only");
      assert.equal(a.resumo.props.get("--mos"), String(Math.ceil((400 + 18) / 2)));
      assert.deepEqual([a.memo, a.folhinha, a.resumo].map((c) => c.classList.contains("larga")), [true, false, false]);
      assert.equal(a.memo.props.get("--mos"), String(Math.ceil((200 + 18) / 2)), "measured again in its new width");
      // (no próximo desenho, começa de novo: com companhia, volta à coluna dela)
      a.memo.r = rect(0, 0, 440, 200);
      a.memo.getBoundingClientRect = () => rect(0, 100, 440, 200);
      app._mosaico();
      assert.ok(!a.memo.classList.contains("larga"));
      const b = monta();
      Object.defineProperty(app, "renderRoot", { value: raizCom(".rep-grade", b.g), configurable: true });
      app._mosaico();
      assert.ok(!b.memo.classList.contains("larga"), "the Relatório stays in its columns");
    } finally {
      globalThis.getComputedStyle = antes;
    }
  });

  // 1.160.0 (o dono, com o MemorIA e os Remédios de hoje fechados lado a lado: "deixar do mesmo tamanho")
  it("_mosaico: every closed card with the height of the tallest closed one; one closed alone keeps its own", async () => {
    const app = await novoApp();
    app._desk = true;
    const memo = caixa(rect(0, 0, 440, 86), ["fechada"]);
    const meds = caixa(rect(460, 0, 440, 104), ["fechada"]);
    const aberto = caixa(rect(0, 104, 440, 300));
    const g = caixa(rect(0, 0, 900, 600));
    g.children = [memo, meds, aberto];
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ gridTemplateColumns: "440px 440px" });
    try {
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade", g), configurable: true });
      app._mosaico();
      assert.equal(g.props.get("--fechada-h"), "104px");
      assert.equal(memo.props.get("--mos"), String(Math.ceil((104 + 18) / 2)), "the low one takes the rows of the tall one");
      assert.equal(meds.props.get("--mos"), memo.props.get("--mos"));
      assert.equal(aberto.props.get("--mos"), String(Math.ceil((300 + 18) / 2)), "an open one keeps its height");
      memo.classList.remove("fechada");
      app._mosaico();
      assert.equal(g.props.get("--fechada-h"), undefined, "one closed alone: nothing to match");
    } finally {
      globalThis.getComputedStyle = antes;
    }
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.now-grade\.mosaico:not\(\.medindo\) > \.fechada \{\s+min-height: var\(--fechada-h, 0\);\s+display: flex;\s+flex-direction: column;\s+justify-content: center;/);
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

// 1.159.0 (o dono, com o print do cartão do MemorIA ao lado dos Remédios de hoje: "o caderno pode se expandir sempre ao
// maximo que der na borda que ele cabe e dai sim o ver mais no final")
describe("1.159.0: a folha do MemorIA enche o cartão", () => {
  /** O cartão de mentira: a folha com `tudo` px de texto num lugar de `cabe` px. */
  function cartao(tudo, cabe, cls = "memo-ink") {
    const ink = caixa(rect(0, 0, 400, cabe));
    ink.scrollHeight = tudo;
    ink.clientHeight = cabe;
    ink.matches = cls;
    const attrs = new Set();
    const p = {
      setAttribute: (k) => attrs.add(k),
      removeAttribute: (k) => attrs.delete(k),
      attrs,
      querySelector: (s) => (s === ".memo-ink:not(.open):not(.empty)" && cls === "memo-ink" ? ink : null),
    };
    return { p, ink };
  }

  it("_memoEncher: before measuring, the 6 lines of always; after stretching, the lines that fit, or no Ver mais", async () => {
    const app = await novoApp();
    const antes = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ lineHeight: "28px" });
    try {
      // o texto passa do lugar: 300 px de lugar são 10 linhas de 28 px
      let { p, ink } = cartao(900, 300);
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade .panel.memo", p), configurable: true });
      app._memoEncher(true);
      assert.equal(ink.props.get("--memo-linhas"), "10");
      assert.ok(!p.attrs.has("data-cabe"), "the Ver mais stays");
      app._memoEncher(false);
      assert.equal(ink.props.get("--memo-linhas"), undefined, "measured with the 6 lines of always");
      // o texto inteiro cabe: o Ver mais some
      ({ p, ink } = cartao(250, 300));
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade .panel.memo", p), configurable: true });
      app._memoEncher(true);
      assert.ok(p.attrs.has("data-cabe"));
      assert.equal(ink.props.get("--memo-linhas"), "none", "the whole text");
      app._memoEncher(false);
      assert.ok(!p.attrs.has("data-cabe"));
      // aberta (Ver menos) ou em branco: nada muda na folha
      ({ p, ink } = cartao(900, 300, "memo-ink open"));
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade .panel.memo", p), configurable: true });
      app._memoEncher(true);
      assert.equal(ink.props.size, 0);
      // sem a linha do CSS, 28 px
      globalThis.getComputedStyle = () => ({});
      ({ p, ink } = cartao(900, 56));
      Object.defineProperty(app, "renderRoot", { value: raizCom(".now-grade .panel.memo", p), configurable: true });
      app._memoEncher(true);
      assert.equal(ink.props.get("--memo-linhas"), "2");
    } finally {
      globalThis.getComputedStyle = antes;
    }
    Object.defineProperty(app, "renderRoot", { value: raizCom("x", null), configurable: true });
    app._memoEncher(true); // sem o cartão, nada
  });

  it("the CSS: in the mosaic the sheet fills the card, the Ver mais at the end and gone when the text fits", () => {
    const css = ler("frontend/src/memoria-card.js");
    assert.match(css, /\.now-grade\.mosaico > \.panel\.memo \{\s+display: flex;\s+flex-direction: column;/);
    assert.match(css, /\.now-grade\.mosaico > \.panel\.memo > \.memo-pad \{\s+flex: 1 1 auto;\s+min-height: 0;/);
    assert.match(css, /\.now-grade\.mosaico > \.panel\.memo \.memo-ink \{\s+flex: 1 1 auto;\s+min-height: 0;\s+-webkit-line-clamp: var\(--memo-linhas, 6\);/);
    assert.match(css, /\.now-grade\.mosaico > \.panel\.memo\[data-cabe\] > \.memo-more \{\s+display: none;/);
    // o _mosaico mede com as 6 linhas e enche depois de esticar
    const app = ler("frontend/src/cronologia-app.js");
    // 1.179.0: o mesmo mosaico no Relatório (o _mosaicoDe); a folha só no do Agora
    assert.match(app, /g\.classList\.remove\("mosaico"\);\s+if \(agora\) this\._memoEncher\(false\);/);
    assert.match(app, /trechos\(\)\.forEach\(fim\);\s+if \(agora\) this\._memoEncher\(true\);/);
    assert.match(app, /querySelector\("\.rep-grade"\);\s+if \(rel\) this\._mosaicoDe\(rel, false\);/);
  });
});

// 1.159.0 (o dono: "no modo lista em tela grande, quebra em 2 colunas, igual nos outros apps")
describe("1.159.0: a Lista em duas colunas", () => {
  it("each day in its block; on the computer two columns with the thin line between, a day never split", async () => {
    const app = await novoApp();
    const hoje = new Date();
    const de = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    app._cursor = de;
    app._store.ensure(de, new Date(de.getTime() + 31 * 864e5));
    for (let i = 0; i < 50 && !app._store.query(de, new Date(de.getTime() + 31 * 864e5)).length; i++) await espera(20);
    const html = render(app._renderList()).html;
    assert.match(html, /class="panel agenda lista"/);
    const dias = html.split('class="ag-dia"').length - 1;
    assert.ok(dias >= 2, `the preview has days ahead (${dias})`);
    assert.equal(dias, html.split('class="day-head').length - 1, "one day head in each block");
    const css = ler("frontend/src/cal-styles.js");
    // 1.160.0 (o dono: "hoje | amanha / depois de amanha | depois de depois de amanha"): uma grade, linha por linha
    assert.match(css, /@media \(min-width: 1000px\) \{\s+\.panel\.agenda\.lista \{\s+position: relative;\s+display: grid;\s+grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s+column-gap: 28px;\s+align-items: start;/);
    assert.doesNotMatch(css, /columns: 2;/, "never the columns that run top to bottom");
    assert.match(css, /\.panel\.agenda\.lista:has\(> \.ag-dia:only-child\) \{\s+grid-template-columns: minmax\(0, 1fr\);/, "one day: the whole width");
    assert.match(css, /\.panel\.agenda\.lista:has\(> \.ag-dia:nth-child\(2\)\)::before \{[^}]*left: 50%;\s+width: 1px;\s+background: var\(--rv-line\);/, "the thin line in the middle");
    assert.match(css, /\.panel\.agenda\.lista > \.ag-dia:nth-child\(-n \+ 2\) > \.day-head \{\s+margin-top: 0;\s+border-top: 0;/, "the first row without the line on top");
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
    assert.match(text(app._renderCalendarsTab()), /Nada com esse nome\. Tente outra palavra\. Limpar/);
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

  it("Mais › Recompensas: the Deméritos with Procurar (the + makes the Novo demérito), then Valem pontos", async () => {
    const app = await novoApp();
    const base = app._ix();
    const item = (summary, kind, points, who = "", more = {}) => ({ key: `k|${summary}|${who}`, cal: "calendar.casa", summary, kind, points, who, next: "2026-12-03", ...more });
    const catalog = [
      item("Tirar o lixo", "rotina", 5, "Beto", { next: "2026-12-02", time: "07:00" }),
      item("Lavar a louça", "rotina", 10),
      item("Lavar a louça", "rotina", 10),
      item("Trocar o filtro", "manutencao", 5, "", { next: "2026-11-28", late: true }),
      item("Sem pontos", "rotina", 0),
    ];
    // terça, 1º de dezembro de 2026
    app._now = new Date(2026, 11, 1, 10).getTime();
    app._ix = () => ({ ...base, catalog });
    app._score = () => ({ ...(base.score || {}), enabled: true, participants: ["Ana", "Beto"], entries: [] });
    let aberto = null;
    app._openIndexItem = (c) => (aberto = c.summary);
    const v = app._renderRewardsMais();
    const h = render(v).html;
    const t = text(v);
    assert.match(t, /^Deméritos/);
    // 1.179.0 (o dono: "tirar o novo demérito daqui, ele deve ir lá para o botão do topo de adicionar que já existe"):
    // com deméritos na lista, nada de Novo demérito no fim; o + da barra (o _addHere) abre a janela
    assert.ok(app._demerits().length > 0);
    assert.doesNotMatch(h, /cat-nova|Novo demérito/);
    const tela = { name: "more", tab: "recompensas" };
    assert.equal(app._addNome(tela), "Novo demérito");
    app._addHere(tela);
    assert.deepEqual([app._sheet, app._form.mode, app._form.title], ["demerit", "add", ""]);
    assert.equal(app._naDemeritos({ name: "more", tab: "avisos" }), false);
    assert.equal(app._addNome({ name: "more", tab: "avisos" }), "Nova pessoa ou pet");
    assert.equal(app._addNome({ name: "more", tab: "rotinas" }), "Nova rotina");
    assert.equal(app._addNome({ name: "now" }), "Adicionar");
    // 1.197.4 (o dono: «na verdade em todos os apps o botão de adicionar lá do topo não pode ficar sendo renomeado, deve
    // sempre se chamar Adicionar»): na tela, sempre Adicionar; o nome do botão começa por ele, e o title diz o que cria
    assert.equal(app._addRotulo(tela), "Adicionar: novo demérito");
    assert.equal(app._addRotulo({ name: "more", tab: "rotinas" }), "Adicionar: nova rotina");
    assert.equal(app._addRotulo({ name: "now" }), "Adicionar");
    const ver = app._view;
    for (const [tl, rot] of [[tela, "Adicionar: novo demérito"], [{ name: "more", tab: "avisos" }, "Adicionar: nova pessoa ou pet"], [{ name: "routines" }, "Adicionar: nova rotina"], [{ name: "now" }, "Adicionar"], [{ name: "calendar" }, "Adicionar"]]) {
      app._view = () => tl;
      const topo = render(app._renderTopActs()).html;
      const bt = topo.match(/<button class="btn nova sm"[^>]*>[\s\S]*?<\/button>/)[0];
      assert.equal(bt.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), "Adicionar", JSON.stringify(tl));
      assert.match(bt, new RegExp(`aria-label="${rot}"`));
    }
    app._view = ver;
    assert.match(h, /aria-label="Procurar nos deméritos e no que vale pontos"/);
    // a mais pontos primeiro; o repetido uma vez; o sem pontos fora
    // 1.179.0 (o dono: "colocar a data da próxima execução prevista da rotina"): o quando de cada uma depois de quem
    assert.match(t, /Valem pontos Lavar a louça Rotina · qui, 3 dez \+10 Tirar o lixo Rotina · Beto · amanhã às 07:00 \+5 Trocar o filtro Manutenção · venceu há 3 dias \+5/);
    assert.doesNotMatch(t, /Sem pontos/);
    app._busca = { rec: "filtro" };
    assert.match(text(app._renderValemPontos()), /Trocar o filtro/);
    assert.doesNotMatch(text(app._renderValemPontos()), /Lavar a louça/);
    app._busca = { rec: "zz nada" };
    assert.equal(render(app._renderValemPontos()).html.trim(), "", "nothing found: the card goes away");
    assert.match(text(app._renderRewardsMais()), /Nada com esse nome\. Tente outra palavra\. Limpar/);
    app._busca = {};
    click(app._renderValemPontos(), /Tirar o lixo/);
    assert.equal(aberto, "Tirar o lixo", "a tap opens the item");
    app._ix = () => ({ ...base, catalog: [] });
    assert.match(text(app._renderValemPontos()), /Nenhuma rotina vale pontos\. Escolha os pontos na ficha de cada rotina\./);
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

describe("1.159.0: a barra lateral", () => {
  // o dono: "pode tirar o botão de buscar"; "em telas grandes, deixa só o calendário do painel da direita, e nele coloca
  // as cores e regras que temos no painel principal"; "essa parte aqui de baixo do cronologia pode tirar fora"; "colocar a
  // aba de rotinas no painel da direita em telas grandes"
  it("no Buscar, Rotinas beside Recompensas, nothing under the month; the month with the colors of the Mês", async () => {
    const app = await novoApp();
    app._now = new Date(2026, 11, 3, 10, 0).getTime();
    app._cursor = new Date(2026, 11, 3);
    const ev = (summary, dia) => ({ key: `k|${summary}`, cal: "calendar.casa", summary, start: new Date(2026, 11, dia, 9), end: new Date(2026, 11, dia, 10), allDay: false });
    const eventos = [ev("Feito", 1), ev("Esquecido", 2), ev("Hoje", 3), ev("Depois", 9)];
    app._events = (a, b) => eventos.filter((e) => e.start < b && e.end > a);
    app._checkOf = (e) => e.summary === "Feito";
    app._awayDay = (d) => d.getDate() === 9 && d.getMonth() === 11;
    app._scoreOn = () => true;
    const v = app._renderSide({ name: "now" });
    const h = render(v).html;
    assert.doesNotMatch(h, /Buscar|side-h|Remédios|Compromissos|side-busca/);
    assert.deepEqual([...h.matchAll(/<span>([^<]+)<\/span><\/button>/g)].map((m) => m[1]).filter((x) => !/^\d|^IA$/.test(x)), ["Agora", "Calendário", "Rotinas", "Recompensas", "Gráficos", "Relatório", "Mais"]);
    assert.match(h, /class="sm-day  [^"]*all-done" aria-label="Terça, 1 de dezembro: 1 evento, tudo feito"/);
    assert.match(h, /class="sm-day  [^"]*left" aria-label="Ontem: 1 evento, algo ficou para trás"/);
    assert.match(h, /class="sm-day[^"]* away [^"]*" aria-label="Quarta, 9 de dezembro \(férias\): 1 evento"/);
    assert.match(h, /aria-label="Hoje: 1 evento"[^>]*><span class="num">3<\/span><span class="dots"><i style="background:/);
    let aberto = null;
    app._openDay = (d) => (aberto = d.getDate());
    click(v, /^Ontem: 1 evento/);
    assert.equal(aberto, 2);
    app._desk = true;
    assert.doesNotMatch(text(app._renderMenu()), /Rotinas Rotinas, remédios/, "the computer: Rotinas only on the sidebar");
    app._desk = false;
    assert.match(text(app._renderMenu()), /Rotinas Rotinas, remédios/);
    app._scoreOn = () => false;
    assert.equal((render(app._renderSide({ name: "now" })).html.match(/>Rotinas</g) || []).length, 1, "Recompensas off: Rotinas is the fourth tab, once");
    const css = ler("frontend/src/styles.js");
    assert.match(css, /@media \(min-width: 1000px\) \{\s+\.cal-page \.month \{\s+display: none;/);
    assert.match(css, /\.sm-day\.all-done:not\(\.sel\) \.num \{\s+color: var\(--rv-ok-ink\);/);
  });
});

describe("1.159.0: o mês da barra lateral com as regras do Mês", () => {
  it("green when all is done, red when something stayed behind, the vacation, the colors; the arrows and a tap", async () => {
    const app = await novoApp();
    const hoje = new Date(2026, 11, 3, 10);
    app._now = hoje.getTime();
    app._cursor = new Date(2026, 11, 3);
    app._sideMonth = null;
    const ev = (d, cor) => ({ summary: "Ana", start: new Date(2026, 11, d, 9), end: new Date(2026, 11, d, 10), _cor: cor });
    app._events = () => [ev(1, "#111"), ev(1, "#222"), ev(2, "#111"), ev(3, "#333")];
    app._colorOfEvent = (e) => ({ fill: e._cor });
    app._dayState = (list, d) => (!list.length ? "" : d.getDate() === 1 ? "all-done" : d.getDate() === 2 ? "left" : "");
    app._awayDay = (d) => d.getDate() === 10 && d.getMonth() === 11;
    const h = render(app._renderSideMonth({ name: "calendar" })).html;
    assert.match(h, /class="sm-day[^"]*all-done"[^>]*aria-label="[^"]*: 2 eventos, tudo feito"/);
    assert.match(h, /class="sm-day[^"]*left"[^>]*aria-label="[^"]*: 1 evento, algo ficou para trás"/);
    assert.match(h, /class="sm-day[^"]*away[^"]*"[^>]*aria-label="[^"]*\(férias\): 0 eventos"/);
    assert.match(h, /class="sm-day[^"]*today[^"]*sel/, "today, chosen in the Calendário");
    assert.match(h, /<i style="background:#111"><\/i><i style="background:#222"><\/i>/);
    assert.doesNotMatch(render(app._renderSideMonth({ name: "now" })).html, /\bsel\b/, "no chosen day outside the Calendário");
    const v = app._renderSideMonth({ name: "now" });
    click(v, "Próximo mês");
    assert.equal(app._sideMonth.getMonth(), 0);
    assert.match(text(app._renderSideMonth({ name: "now" })), /Janeiro 2027/, "another year says the year");
    click(app._renderSideMonth({ name: "now" }), "Mês anterior");
    assert.equal(app._sideMonth.getMonth(), 11);
    let aberto = null;
    app._openDay = (d) => (aberto = d);
    const dias = controls(app._renderSideMonth({ name: "now" })).filter((c) => /sm-day/.test(c.attrs));
    dias.find((c) => /today/.test(c.attrs)).on.click({});
    assert.equal(aberto.getDate(), 3);
    assert.equal(app._sideMonth, null, "the tap goes back to the month of the Calendário");
  });

  // 1.160.0 (o dono, com o mês da barra em outro mês: "ter opção de voltar a semana atual")
  it("Hoje only away from today: another month on view or another day chosen; it goes back to today", async () => {
    const app = await novoApp();
    const hoje = new Date(2026, 11, 3, 10);
    app._now = hoje.getTime();
    app._cursor = new Date(2026, 11, 3);
    app._sideMonth = null;
    const tem = () => /Voltar para hoje/.test(render(app._renderSideMonth({ name: "calendar" })).html);
    assert.equal(tem(), false, "today on view: no Hoje");
    click(app._renderSideMonth({ name: "calendar" }), "Próximo mês");
    assert.equal(tem(), true, "another month");
    click(app._renderSideMonth({ name: "calendar" }), "Voltar para hoje");
    assert.equal(app._sideMonth, null);
    assert.equal(tem(), false);
    app._cursor = new Date(2026, 11, 20);
    assert.equal(tem(), true, "another day of this month");
    click(app._renderSideMonth({ name: "calendar" }), "Voltar para hoje");
    assert.deepEqual(app._cursor, new Date(2026, 11, 3), "the Calendário back to today");
    app._cursor = new Date(2027, 1, 12);
    assert.match(text(app._renderSideMonth({ name: "now" })), /Fevereiro 2027 Hoje/, "the Hoje after the name of the month");
    const css = ler("frontend/src/styles.js");
    assert.match(css, /\.sm-hoje \{[^}]*background: none;[^}]*color: var\(--rv-accent-ink\);/);
  });
});

describe("1.160.0: a lista do dia do Mês em duas colunas", () => {
  it("the rows of the day go in .mes-linhas; from 1000 px, two columns with the line between them", async () => {
    const app = await novoApp();
    const hoje = new Date(2026, 11, 3, 10);
    app._now = hoje.getTime();
    app._cursor = new Date(2026, 11, 3);
    app._busca = {};
    app._events = () => [{ summary: "Ana no dentista", start: new Date(2026, 11, 3, 9), end: new Date(2026, 11, 3, 10), cal: "calendar.casa" }];
    const real = app._renderDayRows.bind(app);
    let pedido = null;
    app._renderDayRows = (l, d, op) => ((pedido = op), "LINHAS");
    assert.match(render(app._renderMonth()).html, /<div class="panel agenda day-panel">[\s\S]*<div class="mes-linhas" data-resultados>LINHAS<\/div>/);
    assert.deepEqual(pedido, { grupos: true });
    app._renderDayRows = real;
    app._events = () => [];
    assert.doesNotMatch(render(app._renderMonth()).html, /mes-linhas/, "nothing on the day: no list");
    // os compromissos e o resto, cada parte num .dia-grupo (na ordem: da esquerda para a direita, linha por linha)
    const ev = (h, kind) => ({ summary: `Ana ${h}`, start: new Date(2026, 11, 3, h), end: new Date(2026, 11, 3, h + 1), cal: "calendar.casa", kind });
    app._rowDone = () => false;
    app._partPickFor = () => nothing;
    app._renderRow = (e) => `[${e.summary}]`;
    const h = render(app._renderDayRows([ev(9), ev(11), ev(8, { kind: "rotina" })], new Date(2026, 11, 3), { grupos: true })).html;
    assert.match(h, /^(<!---->)*<div class="dia-grupo">(<!---->)*\[Ana 9\](<!---->)*\[Ana 11\](<!---->)*<\/div>[\s\S]*<div class="day-sep ">Rotinas, tarefas e lembretes<\/div>[\s\S]*<div class="dia-grupo">(<!---->)*\[Ana 8\]/);
    assert.doesNotMatch(render(app._renderDayRows([ev(9)], new Date(2026, 11, 3))).html, /dia-grupo/, "the Lista and the others: no groups");
    const css = ler("frontend/src/cal-styles.js");
    const bloco = css.slice(css.indexOf("@media (min-width: 1000px) {", css.indexOf(".panel.agenda.lista > .ag-dia:first-child")));
    assert.match(bloco, /^@media \(min-width: 1000px\) \{[\s\S]*?\.mes-linhas > \.dia-grupo \{\s+position: relative;\s+display: grid;\s+grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s+column-gap: 28px;/);
    assert.match(bloco, /\.mes-linhas > \.dia-grupo:has\(> :nth-child\(2\)\)::before \{[^}]*left: 50%;\s+width: 1px;\s+background: var\(--rv-line\);/);
  });
});

describe("1.209.5: no fim da página, a folga fica enquanto o título está preso", () => {
  it("_aparaFolga não tira a folga com o título preso; passado o 1 s, o _semPular solta e tira o que ficou abaixo da tela", async () => {
    const app = await novoApp();
    const st = {};
    const p = { scrollHeight: 2000, clientHeight: 900, scrollTop: 830, _folgaBase: 10, _folgaPx: 270,
      style: { set paddingBottom(v) { st.pb = v; }, get paddingBottom() { return st.pb || ""; }, removeProperty: () => (st.pb = "") } };
    app._folgaEm = p;
    const el = { isConnected: true, getBoundingClientRect: () => ({ top: 416 }), parentElement: null };
    app._segura = { el, y0: 416, ate: performance.now() + 1000 };
    app._aparaFolga();
    assert.equal(p._folgaPx, 270, "preso: a folga fica, mesmo com 270 px abaixo da tela");
    app._segura.ate = performance.now() - 1;
    app._semPular();
    assert.equal(app._segura, null, "passou o 1 s: o título solto");
    assert.deepEqual([p._folgaPx, app._folgaEm, st.pb], [0, null, ""], "e a folga que ficou abaixo da tela sai");
  });
});
