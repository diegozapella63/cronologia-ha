// CronologIA 1.202.0, a janela do compromisso e o Editar (o dono, com os prints de uma rotina e de um remédio):
// - "essas informações deixa dentro de uma sessão retraivel tbm"; "mesma coisa aqui": a hora, o Repete e o resto numa seção
//   Detalhes, que fecha como os outros campos; os botões (Feito, Quem fez?, Pular) embaixo dela;
// - "espaçamentos fora de padrão aqui, padronizar": os botões com o mesmo vão de 10 px entre as linhas;
// - "o volta 1 dia depois de feita ali pode ficar do lado do botão em telas grandes": com uma escolha só no Repete;
// - "em telas grandes não precisa abreviar o nome da semana": Domingo, Segunda… na tela grande, a letra no celular;
// - "deve se chamar Relatório só." (o relatório da tela e o do PDF).
// No app inteiro, com a MockApi da prévia; tudo inventado (Ana e Beto).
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
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const css = readFileSync(new URL("../../frontend/src/cal-styles.js", import.meta.url), "utf8").replace(/\s+/g, " ");

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  return app;
}
const p2 = (n) => String(n).padStart(2, "0"), hoje = new Date(), HOJE = `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}-${p2(hoje.getDate())}`;
const CALCIO = toEvent("calendar.remedios", { start: `${HOJE}T08:00:00`, end: `${HOJE}T08:15:00`, summary: "Cálcio", uid: "u-calcio", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });
const JANTAR = toEvent("calendar.casa", { start: "2026-12-20T20:00:00", end: "2026-12-20T21:00:00", summary: "Jantar", uid: "u-jantar", location: "Rua das Flores, 10" });
const janela = (app, e) => {
  app._sheet = "event";
  app._form = { ev: e };
  return render(app._renderEventSheet()).html;
};

describe("a janela do compromisso", () => {
  it("as informações na seção Detalhes; os botões embaixo dela, fora da seção; sem os Anexos", async () => {
    const app = await novoApp();
    const h = janela(app, CALCIO);
    const det = h.indexOf('<div class="field ev-info">'), acts = h.indexOf('<div class="ev-acts">');
    assert.ok(det >= 0 && acts > det, "a seção Detalhes e, depois dela, os botões");
    // 1.202.1 (o print: «Detalhes · Nenhum»): a .fl-val vazia deixa o título fechado sem o «Nenhum» do paintFieldVals
    assert.match(h.slice(det, acts), /<span class="flabel">Detalhes<span class="fl-val" hidden><\/span><\/span>/);
    for (const t of ["Dose: 1 comprimido", "Quem toma: Ana", "08:00"]) assert.ok(h.slice(det, acts).includes(t), `${t} nos Detalhes`);
    assert.match(h.slice(acts), /Pular/, "o Pular nos botões");
    assert.doesNotMatch(h.slice(det, acts), /Pular|kind-act/, "nenhum botão dentro dos Detalhes");
    assert.doesNotMatch(h, /Anexos|Escolher arquivo/, "os Anexos só no Editar");
    const j = janela(app, JANTAR);
    assert.match(j, /<span class="flabel">Detalhes<span class="fl-val" hidden><\/span><\/span>[\s\S]*Rua das Flores, 10[\s\S]*<div class="ev-acts">/);
  });
  it("1.202.1: o Editar com o contorno, como o Duplicar; o verde só na ação principal", async () => {
    // o dono, com o print do remédio: "editar deixa em cor normal, não em verde"
    const app = await novoApp();
    for (const e of [CALCIO, JANTAR]) {
      const acoes = janela(app, e).split('<div class="sheet-actions">')[1] || "";
      assert.match(acoes, /<button class="btn outline"[^>]*>[\s\S]*?Editar<\/button>/, `${e.title}: o Editar com o contorno`);
      assert.doesNotMatch(acoes, /btn primary/, `${e.title}: nenhum botão verde no pé da janela`);
    }
    assert.match(janela(app, CALCIO), /class="btn primary kind-act"/, "o verde fica no Tomou");
  });
  it("_renderKindFacts: as linhas, os botões ou os dois", async () => {
    const app = await novoApp();
    const info = text(app._renderKindFacts(CALCIO, "info")), acoes = text(app._renderKindFacts(CALCIO, "acoes"));
    assert.match(info, /Dose: 1 comprimido Quem toma: Ana/);
    assert.doesNotMatch(info, /Pular/);
    assert.match(acoes, /Pular/);
    assert.doesNotMatch(acoes, /Dose/);
    assert.equal(text(app._renderKindFacts(CALCIO)), `${info} ${acoes}`);
  });
  it("os vãos: 10 px entre as linhas de botões, sem as margens de antes", () => {
    assert.match(css, /\.ev-info > \.ev-facts \{ margin-bottom: 0; \}/);
    assert.match(css, /\.ev-acts \{ display: grid; gap: 10px; margin-bottom: 10px; \}/);
    assert.match(css, /\.ev-acts > \.field\.who-act, \.ev-acts > \.btn\.kind-act, \.ev-acts > \.btn\.lembrar, \.ev-acts > \.btn\.kind-skip, \.ev-acts > \.btn\.ev-done-btn, \.ev-acts > \.kind-later, \.ev-acts > \.kind-state \{ margin: 0; \}/);
    assert.match(css, /\.ev-acts \+ \.sheet-actions, \.ev-acts \+ \.sheet-note \{ margin-top: 0; \}/);
    assert.match(css, /grid-template-columns: 50px calc\(50% - 65px\) 1fr;/);
  });
});

describe("o Editar", () => {
  it("na tela grande, as escolhas e o número, os horários ou a data na mesma linha (Repete, Horários, A cada, Por quanto tempo)", async () => {
    const app = await novoApp();
    app._form = { kind: "rotina", mode: "edit", wasAfter: true, freq: "depois", afterN: 1, byday: [] };
    assert.match(render(app._freqField("Repete")).html, /<\/div>\s*<div class="time-row outro-row" data-do-outro>\s*<span class="tl">Volta em<\/span>/, "o Volta em logo depois das escolhas");
    app._form = { kind: "rotina", mode: "add", freq: "intervalo", interval: 3, afterN: 1, byday: [] };
    assert.match(render(app._freqField("Repete")).html, /<\/div>\s*<div class="time-row outro-row" data-do-outro>\s*<span class="tl">A cada<\/span>/);
    app._form = { kind: "remedio", mode: "add", freq: "diario", dur: "dias", days: 7, byday: [] };
    assert.match(render(app._durField("Por quanto tempo")).html, /<\/div>\s*<div class="time-row" data-do-outro><span class="tl">Por<\/span>/);
    app._form = { kind: "remedio", mode: "add", freq: "diario", dur: "ate", until: "", date: "2026-12-16", byday: [] };
    assert.match(render(app._durField("Por quanto tempo")).html, /<\/div>\s*<date-pick class="dp-until"/);
    const m = readFileSync(new URL("../../frontend/src/models.js", import.meta.url), "utf8");
    assert.match(m, /<div class="chip-row com-baixo">\$\{DOSE_PRESETS/, "os Horários: a margem numa classe, não no style");
    assert.match(m, /<div class="chip-row cinco">\$\{EVERY_PRESETS/, "1.219.0: com o Outro no fim, cinco numa linha");
    assert.doesNotMatch(m, /style="margin-bottom:10px">\$\{(DOSE|EVERY)_PRESETS/);
    // 1.219.0: a linha do Outro (o número e as unidades em botões) é larga: embaixo das escolhas; só o Volta em da rotina que
    // volta depois de feita, com uma escolha só, fica ao lado do botão (o pedido dele da 1.202.0)
    const lado = ".sheet .field:has(> :is(.seg, .chip-row) + :is(.time-row:not(.outro-row), .times, .dp-until))";
    const q = lado.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(css, /\.chip-row\.com-baixo \{ margin-bottom: 10px; \}/);
    assert.match(css, new RegExp(`@media \\(min-width: 1000px\\) \\{ ${q} \\{ display: grid; grid-template-columns: minmax\\(0, 1fr\\) auto; align-items: end; column-gap: 14px; \\}`));
    assert.match(css, new RegExp(`${q} > :is\\(\\.seg, \\.chip-row\\) \\+ :is\\(\\.time-row, \\.times, \\.dp-until\\) \\{ grid-column: 2; grid-row: 2; margin: 0; \\}`));
    const um = '.sheet .field:has(> .seg-grid[data-n="1"] + .outro-row)'.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(css, new RegExp(`@media \\(min-width: 1000px\\) \\{ ${um} \\{ flex-flow: row wrap; column-gap: 14px; \\} ${um} > \\* \\{ flex: 0 0 100%; \\}`));
    assert.match(css, new RegExp(`${um} > \\.seg-grid \\{ flex: 1 1 180px; \\} ${um} > \\.outro-row \\{ flex: 2 1 534px; margin: 0; \\}`), "sem lugar (com a Conversa do lado), embaixo");
  });
  it("os dias da semana: a letra e o nome inteiro (só um aparece)", async () => {
    const app = await novoApp();
    app._form = { kind: "rotina", mode: "add", freq: "semana", afterN: 1, byday: [1] };
    const h = render(app._freqField("Repete")).html;
    assert.match(h, /<span class="wdp-l">D<\/span><span class="wdp-n">Domingo<\/span>/);
    assert.match(h, /<span class="wdp-l">S<\/span><span class="wdp-n">Sábado<\/span>/);
    assert.match(css, /\.wdp-n \{ display: none; \} @media \(min-width: 1000px\) \{ \.wdp \{ padding-inline: 2px; font-size: 14px; \} \.wdp-l \{ display: none; \} \.wdp-n \{ display: inline; \} \}/);
  });
});

describe("o relatório e a conta", () => {
  it("o título é só Relatório, na tela e no PDF", () => {
    const tela = readFileSync(new URL("../../frontend/src/graficos-relatorio.js", import.meta.url), "utf8");
    const pdf = readFileSync(new URL("../../cronologia/rootfs/app/lib/relatorio.js", import.meta.url), "utf8");
    assert.match(tela, /<h2 class="rep-tit">Relatório<\/h2>/);
    assert.doesNotMatch(tela + pdf, /Relatório da agenda/);
  });
  it("a conta do GerencIA: sem a explicação do Paguei", () => {
    const m = readFileSync(new URL("../../frontend/src/models.js", import.meta.url), "utf8");
    assert.doesNotMatch(m, /dá baixa no GerencIA|marca todas as compras desta fatura/);
    assert.match(m, /Já está paga no GerencIA\./);
  });
});
