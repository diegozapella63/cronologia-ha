// tests/ui: o app dentro do CorrerIA (?painel=1&conversa=1), com a MockApi da prévia: o que a página em volta manda (a
// Conversa aberta, o quadro, os blocos, a resposta do Pedir algo) e o que o app conta para ela (pronto, conversa, sair,
// pedir), só com a página de cima e da mesma origem. O Pedir algo: o texto vai para a Conversa do CorrerIA sem abri-la, a
// resposta aparece embaixo, com Sim e Não quando a IA espera o sim, Abrir na Conversa e o X; a resposta sem o Sim some em
// 40 s. O Ctrl + Espaço, ali dentro, abre e fecha a Conversa de lá.
import { registerHooks } from "node:module";
import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/?painel=1&conversa=1");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
// a página em volta (o CorrerIA): o que o app manda para ela
const ditos = [];
const correria = { postMessage: (m, origem) => ditos.push([m, origem]) };
window.parent = correria;
const { render, text, controls } = await import("../_lit.mjs");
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
  ditos.length = 0;
  return app;
}
/** Uma mensagem da página em volta (de cima e da mesma origem, salvo o que vier em `de`). */
const manda = (app, data, de = {}) => app._onParentMsg({ origin: location.origin, source: correria, data, ...de });
const ultimo = () => ditos.at(-1)[0];

describe("inside the CorrerIA: what the page around says and what the app tells it", () => {
  it("the Conversa of the CorrerIA open or closed, with something new: the button shows it; another origin or page is not heard", async () => {
    const app = await abrir();
    manda(app, { conversa: { aberta: true, novidade: true, pedir: true } });
    assert.deepEqual([app._conv.aberta, app._conv.novidade, app._conv.pedir], [true, true, true]);
    const antes = app._conv;
    manda(app, { conversa: { aberta: true, novidade: true, pedir: true } });
    assert.equal(app._conv, antes, "the same: nothing to draw again");
    manda(app, { conversa: { aberta: false } }, { origin: "http://outro:8099" });
    manda(app, { conversa: { aberta: false } }, { source: {} });
    manda(app, { conversa: "sim" });
    manda(app, null);
    assert.equal(app._conv.aberta, true, "only the page on top, of the same origin, with an object");
    const conv = controls(app.render()).find((c) => c.aria === "Conversar");
    assert.ok(conv, "the Conversar of the CorrerIA at the top");
    assert.match(conv.attrs, /aria-pressed="true"/);
    assert.match(conv.attrs, /novo/);
    conv.on.click();
    assert.deepEqual(ultimo(), { painel: "conversa" });
    assert.equal(ditos.at(-1)[1], location.origin, "only to this origin");
    controls(app.render()).find((c) => c.aria === "Sair da tela cheia").on.click();
    assert.deepEqual(ultimo(), { painel: "sair" });
    // 1.184.0: a Conversa fixada lá (o alfinete) chega como fixa; mudar só ela também desenha de novo
    assert.equal(app._conv.fixa, false);
    manda(app, { conversa: { aberta: true, novidade: true, pedir: true, fixa: true } });
    assert.notEqual(app._conv, antes);
    assert.equal(app._conv.fixa, true);
  });

  it("1.221.0: quantas mensagens da Conversa a pessoa não leu, no botão Conversar; zero, sem número; um CorrerIA de antes, o ponto", async () => {
    const app = await abrir();
    const conv = () => controls(app.render()).find((c) => /full-btn conv/.test(c.attrs));
    manda(app, { conversa: { aberta: false, novidade: true, novas: 3 } });
    assert.equal(app._conv.novas, 3);
    assert.equal(conv().aria, "Conversar: 3 mensagens não lidas");
    assert.match(render(app.render()).html, /<span class="top-lbl">Conversar<\/span><span class="side-badge" aria-hidden="true">3<\/span>/, "com o desenho do número do Agora");
    assert.doesNotMatch(conv().attrs, /novo/, "com o número, sem o ponto");
    // só o número mudou: desenha de novo; o mesmo, não
    const antes = app._conv;
    manda(app, { conversa: { aberta: false, novidade: true, novas: 3 } });
    assert.equal(app._conv, antes);
    manda(app, { conversa: { aberta: false, novidade: true, novas: 1 } });
    assert.notEqual(app._conv, antes);
    assert.equal(conv().aria, "Conversar: 1 mensagem não lida");
    manda(app, { conversa: { aberta: false, novidade: true, novas: 120 } });
    assert.match(render(app.render()).html, /class="side-badge" aria-hidden="true">99\+</);
    for (const novas of [0, -2, "x", undefined]) {
      manda(app, { conversa: { aberta: false, novidade: false, novas } });
      assert.deepEqual([app._conv.novas, conv().aria], [0, "Conversar"], `novas ${novas}`);
      assert.doesNotMatch(conv().attrs, /novo/);
    }
    // um CorrerIA de antes da 1.158.0: só a novidade
    manda(app, { conversa: { aberta: false, novidade: true } });
    assert.match(conv().attrs, /class="full-btn conv\s+novo"/);
    const css = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8").replace(/\s+/g, " ");
    assert.equal((css.match(/\.full-btn\.conv > \.side-badge \{ position: absolute; top: -6px; right: -6px;/g) || []).length, 2, "sem o nome no botão, no canto dele");
  });

  it("1.152.0: o Adicionar do CorrerIA no alto, depois do Sair, só quando ele diz que há o que criar; o toque manda o lugar dele", async () => {
    const app = await abrir();
    manda(app, { conversa: { aberta: false } });
    const doAlto = () => controls(app.render()).find((c) => c.aria === "Adicionar" && /full-btn/.test(c.attrs));
    assert.equal(doAlto(), undefined, "sem o adicionar: sem o botão");
    manda(app, { conversa: { aberta: false, adicionar: true } });
    assert.equal(app._conv.adicionar, true);
    const bts = controls(app.render()).filter((c) => /full-btn/.test(c.attrs)).map((c) => c.aria);
    assert.ok(bts.indexOf("Adicionar") > bts.indexOf("Sair da tela cheia"), `depois do Sair (${bts})`);
    const add = doAlto();
    assert.match(add.attrs, /class="full-btn add"/);
    add.on.click({ currentTarget: { getBoundingClientRect: () => ({ left: 900.4, top: 12, width: 130.6, height: 44 }) } });
    assert.deepEqual(ultimo(), { painel: "adicionar", x: 900, y: 12, w: 131, h: 44 });
    assert.equal(ditos.at(-1)[1], location.origin);
  });

  it("1.193.0: o YouTube do CorrerIA 1.120.0 entre as Anotações e o Conversar; o toque manda youtube; aberto, ocupa o lugar da Conversa", async () => {
    const app = await abrir();
    app._fullOn = () => true;
    app._app_ = undefined;
    manda(app, { conversa: { aberta: false } });
    const yt = () => controls(app.render()).find((c) => c.aria === "YouTube");
    assert.equal(yt(), undefined, "sem o youtube do CorrerIA: sem o botão");
    manda(app, { conversa: { aberta: false, youtube: true } });
    assert.equal(app._conv.youtube, true);
    const bts = controls(app.render()).filter((c) => /full-btn/.test(c.attrs)).map((c) => c.aria);
    assert.ok(bts.indexOf("YouTube") >= 0 && bts.indexOf("YouTube") < bts.indexOf("Conversar"), `antes do Conversar (${bts})`);
    if (bts.includes("Anotações")) assert.ok(bts.indexOf("Anotações") < bts.indexOf("YouTube"), "depois das Anotações");
    assert.match(yt().attrs, /aria-pressed="false"/);
    yt().on.click();
    assert.deepEqual(ultimo(), { painel: "youtube" });
    assert.equal(ditos.at(-1)[1], location.origin);
    // aberto lá: o botão marcado e o lugar da Conversa no painel (o YouTube ocupa o lugar dela)
    const antes = app._conv;
    manda(app, { conversa: { aberta: false, youtube: true, youtube_aberto: true } });
    assert.notEqual(app._conv, antes, "só o youtube_aberto mudou: desenha de novo");
    assert.match(yt().attrs, /aria-pressed="true"/);
    // 1.197.3 (o dono: «na tela cheia quando clico em youtube ele não altera a cor do botão igual faz com anotações e
    // conversar»): a classe do YouTube, aberto cheio na cor do app como as Anotações (o .memo-btn.on) e o Conversar
    assert.match(yt().attrs, /class="full-btn yt-btn on"/);
    const css = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8").replace(/\s+/g, " ");
    const regra = (sel) => (css.match(new RegExp(`\\.painel > \\.brand-head \\.full-btn${sel} \\{([^}]*)\\}`, "g")) || []).map((r) => r.replace(/^[^{]*\{|\}$/g, "").trim());
    assert.deepEqual(regra("\\.yt-btn\\.on"), regra("\\.memo-btn\\.on"), "aberto: o mesmo cheio das Anotações");
    assert.deepEqual(regra("\\.yt-btn"), regra("\\.memo-btn"), "fechado: o mesmo claro das Anotações");
    assert.match(regra("\\.yt-btn\\.on")[0], /background: var\(--rv-accent\); color: var\(--rv-on-accent\);/);
    assert.match(render(app.render()).html, /id="lugar-conversa"/);
    manda(app, { conversa: { aberta: false, youtube: true, youtube_aberto: false } });
    assert.doesNotMatch(render(app.render()).html, /id="lugar-conversa"/);
  });

  it("the quadro and the blocos of the CorrerIA; its own message (with painel) is not read as blocos", async () => {
    const app = await abrir();
    manda(app, { quadro: { titulo: "Clima da casa", linhas: [{ nome: "Sala", valor: "24 °C" }], n: 1, de: 2 } });
    assert.equal(app._quadro.titulo, "Clima da casa");
    manda(app, { quadro: null });
    assert.equal(app._quadro, null);
    manda(app, { painel: "pronto", blocos: 9 });
    assert.equal(app._blocos, undefined);
    manda(app, { blocos: null });
    assert.equal(app._blocos, null, "null: the panel of always");
  });

  it("Pedir algo: the text goes to the Conversa of the CorrerIA; the answer with Sim and Não; Abrir na Conversa; the X", async () => {
    const app = await abrir();
    manda(app, { conversa: { aberta: false, pedir: true } });
    let v = render(app.render()).html;
    assert.match(v, /placeholder="Pedir algo…"/);
    const form = () => controls(app.render()).find((c) => c.on.submit && /pn-pedir/.test(c.attrs));
    const campo = { value: "  Ligar as luzes da sala  " };
    form().on.submit({ preventDefault() {}, currentTarget: { querySelector: () => campo } });
    assert.deepEqual(ultimo(), { painel: "pedir", texto: "Ligar as luzes da sala" });
    assert.equal(campo.value, "", "the line is clear for the next one");
    assert.match(text(app.render()), /Pensando…/);
    form().on.submit({ preventDefault() {}, currentTarget: { querySelector: () => ({ value: "outra" }) } });
    assert.equal(ditos.length, 1, "while thinking, nothing else goes");
    manda(app, { pedido: { resposta: "Ligo as 3 luzes da sala?", confirmar: true } });
    assert.match(text(app.render()), /Ligo as 3 luzes da sala\?/);
    controls(app.render()).find((c) => c.text === "Sim").on.click();
    assert.deepEqual(ultimo(), { painel: "pedir", texto: "Sim" });
    manda(app, { pedido: { resposta: "Quer mesmo?", confirmar: true } });
    controls(app.render()).find((c) => c.text === "Não").on.click();
    assert.deepEqual(ultimo(), { painel: "pedir", texto: "Não" });
    manda(app, { pedido: { erro: "A IA do CorrerIA não respondeu" } });
    assert.match(text(app.render()), /A IA do CorrerIA não respondeu/);
    controls(app.render()).find((c) => c.text === "Abrir na Conversa").on.click();
    assert.equal(app._pedido, null);
    assert.deepEqual(ultimo(), { painel: "conversa" });
    manda(app, { pedido: { resposta: "Feito." } });
    controls(app.render()).find((c) => c.aria === "Fechar a resposta").on.click();
    assert.equal(app._pedido, null);
    form().on.submit({ preventDefault() {}, currentTarget: { querySelector: () => ({ value: "   " }) } });
    assert.equal(app._pedido, null, "nothing written: nothing goes");
  });

  it("an answer without the Sim goes away in 40 s; one waiting for the Sim stays", async () => {
    const app = await abrir();
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      app._setPedido({ resposta: "Feito." });
      mock.timers.tick(39999);
      assert.ok(app._pedido);
      mock.timers.tick(1);
      assert.equal(app._pedido, null);
      app._setPedido({ resposta: "Ligo?", confirmar: true });
      mock.timers.tick(60000);
      assert.ok(app._pedido, "waits for the yes");
    } finally {
      mock.timers.reset();
    }
  });

  it("Ctrl + Espaço inside the CorrerIA asks it to open or close its Conversa; nothing around: nothing breaks", async () => {
    const app = await abrir();
    let parou = 0;
    app._onKey({ ctrlKey: true, code: "Space", key: " ", preventDefault: () => parou++ });
    assert.deepEqual(ultimo(), { painel: "conversa" });
    assert.equal(parou, 1);
    window.parent = {};
    try {
      app._tellParent("sair");
    } finally {
      window.parent = correria;
    }
  });
});
