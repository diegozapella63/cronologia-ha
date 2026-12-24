// tests/ui: o app de verdade numa página de mentira (tests/_pagina.mjs), com o Shadow DOM, o histórico e o teclado: o que
// o app faz depois de desenhar (o firstUpdated e o updated) e o que ele ouve na janela (o connectedCallback). O Lit não
// desenha aqui (não há navegador): o teste escreve o HTML do render() na raiz do app e liga cada @evento ao elemento dele,
// como o Lit faria, e chama o firstUpdated e o updated depois de cada desenho.
// - o F2 abre o Adicionar e a «/» abre a busca do Calendário, com o cursor nela;
// - o toque no título de um cartão fecha e abre (e o aparelho lembra); o Enter também; o de um campo de uma janela, idem,
//   com o escolhido ao lado do título fechado; os títulos ganham o ícone;
// - o Voltar do celular fecha a janela; o Ctrl + Espaço abre e fecha a Conversa;
// - ao sair da página, o app tira o que pôs na janela.
import { registerHooks } from "node:module";
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const { novaPagina, Evento, Elemento, No } = await import("../_pagina.mjs");
let pg = novaPagina({ celular: true });
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
// o <template> do svgNode (o ícone dos títulos)
Object.defineProperty(Elemento.prototype, "content", { get() { return this.localName === "template" ? this : undefined; } });
Object.defineProperty(No.prototype, "firstChild", { get() { return this.childNodes[0] || null; } });
// o histórico do navegador: as entradas, o Voltar e o popstate depois (um por página)
function historico() {
  const pilha = [{ state: null }];
  let pos = 0;
  Object.assign(history, {
    state: null,
    pushState(s) {
      pilha.splice(pos + 1);
      pilha.push({ state: s });
      pos++;
      history.state = s;
    },
    replaceState(s) {
      pilha[pos] = { state: s };
      history.state = s;
    },
    back() {
      if (pos === 0) return;
      pos--;
      history.state = pilha[pos].state;
      setTimeout(() => window.dispatchEvent(new Evento("popstate")), 0);
    },
    forward() {
      if (pos >= pilha.length - 1) return;
      pos++;
      history.state = pilha[pos].state;
      setTimeout(() => window.dispatchEvent(new Evento("popstate")), 0);
    },
    go() {},
  });
}
historico();
const { render } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
// o teclas.js, o dobrartudo.js e o abanova.js carregam uma vez (na primeira página): cada página nova recebe as funções
const { tecladoComputador, dobrarTudo, abaNova } = pg.win;
const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));

const abertos = [];
after(() => abertos.forEach((a) => a.isConnected && (a.remove(), a.disconnectedCallback())));
const dbg = (app) => app.renderRoot.querySelectorAll(".panel").slice(0, 4).map((c) => `${c.className} > ${c.firstElementChild && c.firstElementChild.className}`).join(" | ");

/** O app na página, ligado (connectedCallback), com a MockApi da prévia; o Lit não desenha sozinho. */
async function montar() {
  for (const a of abertos.splice(0)) if (a.isConnected) (a.remove(), a.disconnectedCallback());
  pg = novaPagina({ celular: true }); // uma página nova: o teclado e os títulos de um app não ouvem os do outro
  Object.assign(pg.win, { tecladoComputador, dobrarTudo, abaNova });
  historico();
  const App = defs["cronologia-app"];
  const app = new App();
  app.enableUpdating = () => {}; // o Lit não desenha: o teste desenha
  Object.defineProperty(app, "updateComplete", { get: () => Promise.resolve(true), configurable: true });
  app.api = new MockApi();
  pg.doc.body.appendChild(app);
  app.connectedCallback();
  abertos.push(app);
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  // os cartões da Agora chegam um instante depois (o índice da MockApi)
  for (let i = 0; i < 150 && (render(app.render()).html.match(/class="panel /g) || []).length < 3; i++) await espera(20);
  desenhar(app, true);
  return app;
}

/** O render() na raiz do app, com cada @evento ligado ao elemento, e o firstUpdated (a primeira vez) e o updated. */
function desenhar(app, primeira = false, mudou = []) {
  const { html, fns } = render(app.render());
  const raiz = app.renderRoot;
  for (const n of [...raiz.childNodes]) raiz.removeChild(n);
  pg.html(html, raiz);
  for (const el of raiz._todos)
    for (const [k, v] of el._attrs) if (k.startsWith("data-on-")) el.addEventListener(k.slice(8), (e) => fns[+v].call(app, e));
  if (primeira) app.firstUpdated();
  app.updated(new Map(mudou.map((k) => [k, undefined])));
  pg.quadros();
  return raiz;
}

describe("the app in a page: what it does after drawing", () => {
  it("the titles of the cards fold and unfold by a touch or Enter, and the device remembers", async () => {
    const app = await montar();
    const raiz = app.renderRoot;
    const cabecas = raiz.querySelectorAll(".panel.dobra > .fold-head");
    assert.ok(cabecas.length >= 2, `the cards of the Agora fold (${cabecas.length}): ${dbg(app)}`);
    for (const h of cabecas) {
      assert.equal(h.getAttribute("role"), "button");
      assert.equal(h.getAttribute("tabindex"), "-1", "out of the Tab");
      assert.equal(h.getAttribute("aria-expanded"), "true");
    }
    const h = cabecas[0];
    h.click();
    assert.equal(h.getAttribute("aria-expanded"), "false");
    assert.ok(h.parentElement.classList.contains("fechada"));
    const chave = JSON.parse(guardado["cronologia-fechadas"])[0];
    assert.ok(chave, "kept in the device");
    desenhar(app);
    const deNovo = raiz.querySelectorAll(".panel.dobra > .fold-head")[0];
    assert.equal(deNovo.getAttribute("aria-expanded"), "false", "drawn again: still closed");
    const ev = pg.evento("keydown", deNovo, { key: "Enter" });
    assert.ok(ev.defaultPrevented);
    assert.equal(deNovo.getAttribute("aria-expanded"), "true", "Enter opens it");
    assert.deepEqual(JSON.parse(guardado["cronologia-fechadas"]), []);
    pg.evento("keydown", deNovo, { key: "a" });
    assert.equal(deNovo.getAttribute("aria-expanded"), "true", "another key: nothing");
  });

  it("in a sheet, each field with a title folds (not the name of what is created); closed, what is chosen next to the title", async () => {
    const app = await montar();
    app._openForm({});
    const raiz = desenhar(app);
    const campos = raiz.querySelectorAll(".sheet .field.dobravel");
    assert.ok(campos.length >= 2, `the fields of the new event fold (${campos.length})`);
    assert.equal(raiz.querySelector(".sheet .field > .ev-title-input")?.parentElement.classList.contains("dobravel") ?? false, false, "the Título does not fold");
    const lab = campos[0].querySelector(":scope > .flabel, :scope > .flabel-row");
    assert.ok(lab.querySelector("svg.lbl-ic") || lab.querySelector(".flabel > svg") || lab.querySelector("svg"), "the title has its icon");
    pg.evento("click", lab.matches(".flabel") ? lab : lab.querySelector(".flabel"));
    assert.ok(campos[0].classList.contains("shut"), "closed");
    assert.ok(JSON.parse(guardado["cronologia-campos"]).length >= 1, "kept in the device");
    const titulo = lab.matches(".flabel") ? lab : lab.querySelector(".flabel");
    assert.ok(titulo.getAttribute("data-val") || titulo.querySelector(".fl-val"), "what is chosen, next to the title");
    pg.evento("click", lab.matches(".flabel") ? lab : lab.querySelector(".flabel"));
    assert.equal(campos[0].classList.contains("shut"), false, "open again");
  });

  it("1.221.0: a field that changed its name stays closed in the device that closed it (Repetir, Notas, Quando)", async () => {
    guardado["cronologia-campos"] = JSON.stringify(["Repetir", "Nota", "Quando", "Horário"]);
    const app = await montar();
    app._openForm({});
    app._setForm({ details: true });
    const fechados = () => desenhar(app).querySelectorAll(".sheet .field.dobravel.shut").map((c) => c.querySelector(".flabel").textContent.trim().replace(/\s*[·].*$/, ""));
    assert.deepEqual(fechados(), ["Começa", "Horário", "Repete", "Observações"]);
    // aberto de novo, o aparelho guarda só os nomes novos
    app._toggleFold(app.renderRoot.querySelectorAll(".sheet .field.dobravel.shut")[0].querySelector(".flabel"), true);
    assert.deepEqual(JSON.parse(guardado["cronologia-campos"]).sort(), ["Horário", "Observaçõe", "Repete"]);
    delete guardado["cronologia-campos"];
    app._closeSheet();
  });

  it("F2 opens the Adicionar (the + of the bar)", async () => {
    const app = await montar();
    assert.equal(app._sheet, null);
    assert.ok(app.renderRoot.querySelector(".tab.fab"), "the + of the bar");
    pg.tecla("F2");
    await espera(0);
    assert.ok(app._sheet, `the Adicionar opened (${app._sheet})`);
    app._closeSheet();
  });

  it("«/» opens the search of the Calendário, with the cursor in it; not while writing", async () => {
    const app = await montar();
    const ev = pg.tecla("/");
    assert.ok(ev.defaultPrevented);
    assert.equal(app._path, "/calendario");
    assert.equal(app._mode, "lista");
    desenhar(app, false, ["_path"]);
    const q = app.renderRoot.querySelector("input[data-q='buscar']");
    assert.ok(q, "the search of the Lista");
    assert.equal(pg.ativo(), q, "the cursor in it");
    assert.equal(pg.tecla("/").defaultPrevented, false, "typing a / in the search");
    app._path = "";
  });

  it("the Voltar of the phone closes the sheet, and the Ctrl + Espaço opens and closes the Conversa", async () => {
    const app = await montar();
    await app._openSheet("export", { cals: [], range: "12m" });
    desenhar(app);
    assert.equal(app._sheet, "export");
    history.back();
    await espera(5);
    assert.equal(app._sheet, null, "the Voltar closed it");
    app._ai = { ...app._ai, ready: true };
    if (app._aiOn()) {
      const ev = pg.tecla(" ", { ctrlKey: true, code: "Space" });
      assert.ok(ev.defaultPrevented);
      assert.equal(app._sheet, "chat");
      pg.tecla(" ", { ctrlKey: true, code: "Space" });
      assert.equal(app._sheet, null);
    }
  });

  it("back to the page: the time and the theme are read again; leaving the page, the app takes its listeners away", async () => {
    const app = await montar();
    app._now = 0;
    pg.doc.visibilityState = "visible";
    pg.doc.dispatchEvent(new Evento("visibilitychange"));
    assert.ok(app._now > 0);
    const conta = (t) => pg.win._ouvintes.filter((o) => o.tipo === t).length;
    const antes = conta("popstate");
    app.remove();
    app.disconnectedCallback();
    assert.equal(conta("popstate"), antes - 1);
    assert.equal(pg.win._ouvintes.filter((o) => o.fn === app._onKey).length, 0);
  });
});
