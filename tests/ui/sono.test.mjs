// tests/ui: 1.232.0 (CR-R49), «A noite»: o cartão do Agora, a ficha e o Google Health das Integrações (sono-ui.js), no app
// inteiro com a MockApi da prévia. A casa é a inventada: a pulseira de Davi e o relógio de Aurora.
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
const { noiteHoras, noiteMedidas } = await import("../../frontend/src/sono-ui.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const t = (v) => text(v).replace(/\s+/g, " ").trim();

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}
const NOITES = [
  { quem: "Aurora", dormiu: 480, fim: "07:10" },
  { quem: "Davi", dormiu: 440, inicio: "23:10", fim: "06:45", profundo: 70, leve: 260, rem: 110, acordado: 15, cama: 455, batimentos: 58, variacao: 42.5, oxigenio: 96, respiracao: 14.2 },
];
const APARELHOS = [{ id: "d1", nome: "Pulseira Davi" }, { id: "d2", nome: "Relógio da Aurora" }];
const PESSOAS = [{ quem: "Aurora", aparelho: "" }, { quem: "Davi", aparelho: "d1" }];
/** O app com um índice do sono escolhido aqui. */
async function com(sono, prefs = { sono_on: true }) {
  const app = await abrir();
  app._ix = () => ({ sono });
  app._app = (k, padrao) => (k in prefs ? prefs[k] : padrao);
  app._salvos = [];
  app._saveAppPrefs = (p) => app._salvos.push(p);
  return app;
}
const picks = (v) => controls(v).filter((c) => /class="pick /.test(c.attrs));
const botoes = (v) => picks(v).map((c) => [c.text, /aria-pressed="(\w+)"/.exec(c.attrs)[1]]);
const chaves = (v) => controls(v).filter((c) => /type="checkbox"/.test(c.attrs));

describe("A noite: as horas e as medidas", () => {
  it("das 23:10 às 06:45; sem a hora de dormir, até as 07:10", () => {
    assert.deepEqual(NOITES.map(noiteHoras), ["até as 07:10", "das 23:10 às 06:45"]);
  });
  it("só o que o aparelho mediu, na ordem, com a unidade", () => {
    assert.deepEqual(noiteMedidas(NOITES[0]), [["moon", "Dormiu", "8 h"]]);
    assert.deepEqual(noiteMedidas(NOITES[1]).map(([, nome, valor]) => `${nome}: ${valor}`), [
      "Dormiu: 7 h 20 min", "Sono profundo: 1 h 10 min", "Sono leve: 4 h 20 min", "Sono REM: 1 h 50 min", "Sem dormir: 15 min", "Na cama: 7 h 35 min",
      "Batimentos em repouso: 58 por minuto", "Variação dos batimentos: 42,5 ms", "Oxigênio no sangue: 96%", "Respiração: 14,2 por minuto",
    ]);
  });
});

describe("A noite no Agora", () => {
  it("uma linha por pessoa, com as horas embaixo; o toque abre a ficha dela", async () => {
    const app = await com({ ligado: true, tem: true, noites: NOITES });
    const linhas = controls(app._renderNoite());
    assert.deepEqual(linhas.map((c) => c.text), ["A Aurora dormiu 8 h Até as 07:10", "D Davi dormiu 7 h 20 min Das 23:10 às 06:45"]);
    const abertas = [];
    app._openSheet = (...a) => abertas.push(a);
    linhas[1].on.click();
    assert.deepEqual(abertas, [["noite", { quem: "Davi" }]]);
  });
  it("desligada, sem índice ou sem noite nenhuma: nenhum cartão", async () => {
    for (const s of [undefined, { ligado: false, tem: true }, { ligado: true, tem: true }, { ligado: true, tem: true, noites: [] }]) assert.equal(t((await com(s))._renderNoite()), "", JSON.stringify(s));
  });
  it("a ficha: o que há da noite; a noite que saiu com a janela aberta", async () => {
    const app = await com({ ligado: true, tem: true, noites: NOITES });
    app._form = { quem: "Davi" };
    const r = t(app._renderNoiteSheet());
    assert.match(r, /A noite de Davi Google Health · das 23:10 às 06:45 .*Sono REM: 1 h 50 min/);
    app._form = { quem: "Beto" };
    assert.match(t(app._renderNoiteSheet()), /A noite de Beto Google Health Nada da noite de hoje\./);
  });
});

describe("Integrações › Google Health", () => {
  it("sem a integração no Home Assistant, sem cartão; com ela e desligado, só a chave", async () => {
    assert.equal(t((await com({ ligado: false, tem: false }, {}))._renderSonoPanel()), "");
    const app = await com({ ligado: false, tem: true }, {});
    const v = app._renderSonoPanel();
    assert.equal(t(v), "Google Health A noite no Agora Quanto cada pessoa da casa dormiu.");
    const [chave] = chaves(v);
    for (const checked of [true, false]) chave.on.change({ target: { checked } });
    assert.deepEqual(app._salvos, [{ sono_on: true }, { sono_on: null }]);
  });
  it("ligado: quantas noites, e o aparelho de cada pessoa em botões", async () => {
    const app = await com({ ligado: true, tem: true, aparelhos: APARELHOS, pessoas: PESSOAS, noites: NOITES }, { sono_on: true, sono_de: { Beto: "d9" } });
    const v = app._renderSonoPanel();
    assert.match(t(v), /Conectado ao Google Health 2 noites de hoje no Agora\./);
    assert.deepEqual(botoes(v), [
      ["Pulseira Davi", "false"], ["Relógio da Aurora", "false"], ["Não mostrar", "true"],
      ["Pulseira Davi", "true"], ["Relógio da Aurora", "false"], ["Não mostrar", "false"],
    ]);
    const bs = picks(v);
    bs[1].on.click();
    bs[5].on.click();
    assert.deepEqual(app._salvos, [{ sono_de: { Beto: "d9", Aurora: "d2" } }, { sono_de: { Beto: "d9", Davi: false } }], "a escolha dos outros fica");
  });
  it("sem noite hoje; e a integração que saiu do Home Assistant com a chave ligada", async () => {
    const nada = await com({ ligado: true, tem: true, aparelhos: APARELHOS, pessoas: PESSOAS, noites: [] });
    assert.match(t(nada._renderSonoPanel()), /Conectado ao Google Health Nada da noite de hoje\./);
    const saiu = await com({ ligado: true, tem: false, aparelhos: [], pessoas: PESSOAS, noites: [] });
    const v = saiu._renderSonoPanel();
    assert.match(t(v), /Google Health não encontrado Configure a integração Google Health no Home Assistant\./);
    assert.deepEqual(botoes(v), []);
    assert.equal(chaves((await com(undefined))._renderSonoPanel()).length, 1, "antes do índice, a chave continua à vista");
  });
});

describe("com a prévia inteira", () => {
  it("a Ordem dos cartões tem A noite, com o motivo quando não aparece; ligada, a noite de hoje de cada um", async () => {
    const app = await abrir();
    const linha = () => render(app._renderNowCardsSheet()).html.split("<li ").map((x) => t(`<li ${x}`)).find((x) => x.includes("A noite"));
    for (let i = 0; i < 100 && !app._sono().tem; i++) await espera(20); // o índice da casa chega logo depois de abrir
    assert.match(linha(), /Integração desligada/);
    await app._saveAppPrefs({ sono_on: true });
    for (let i = 0; i < 100 && !(app._sono().noites || []).length; i++) await espera(20);
    assert.match(t(app._renderNoite()), /Aurora dormiu 8 h .*Davi dormiu 7 h 20 min/);
    assert.doesNotMatch(linha(), /desligada|Sem nada/);
    await app._saveAppPrefs({ sono_de: { Davi: false, Aurora: false } });
    for (let i = 0; i < 100 && (app._sono().noites || []).length; i++) await espera(20);
    assert.match(linha(), /Sem nada agora/);
    // sem o Google Health no Home Assistant e desligada: fora da janela
    app._ix = () => ({ sono: { ligado: false, tem: false } });
    app._app = (k, d) => d;
    assert.equal(linha(), undefined);
  });
});
