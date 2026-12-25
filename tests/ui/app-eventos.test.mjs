// tests/ui: o app inteiro, sem navegador (como o app-telas.test.mjs), agora com o que não é um clique: o que a pessoa
// escreve (input), escolhe (change, a data do date-pick), as teclas (o Enter, o Esc, uma letra), o dedo e o mouse
// (pointerdown, touch, a roda, os dois cliques, o menu do botão direito), o arrastar e o enviar de um formulário, em cada
// tela e em cada janela. Nenhum desses pode quebrar o app (um método que não existe, uma propriedade de undefined: o tipo
// do erro da 1.145.0), e o app continua desenhando depois de cada um. O que a página de teste não tem (a câmera, a área de
// transferência) não conta. E o efeito de cada tipo, num caso de cada: o que se escreve fica no formulário, a escolha
// muda o formulário, o Enter num campo de uma linha salva.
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
const { render, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { MENU, CONFIG_TABS } = await import("../../frontend/src/routes.js");

const PATHS = ["", "/calendario", "/recompensas", "/rotinas", "/agendas", "/mais", "/config", ...MENU.map(([, p]) => p), ...CONFIG_TABS.map(([k]) => `/config/${k}`)];
const QUEBRADO = /is not a function|Cannot read properties of (undefined|null)|is not iterable|is not defined/;

async function abrir() {
  const App = defs["cronologia-app"];
  const app = new App();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}
const desenha = (app, onde) => {
  const html = render(app.render()).html;
  assert.doesNotMatch(html, /Abrindo a agenda/, onde);
  return html;
};

// um elemento de mentira, o bastante para o que os handlers leem do alvo
const alvo = (extra = {}) => ({
  value: "Ana",
  checked: true,
  files: [],
  dataset: {},
  scrollTop: 0,
  scrollLeft: 0,
  clientWidth: 300,
  scrollWidth: 600,
  offsetLeft: 0,
  offsetWidth: 100,
  selectionStart: 3,
  selectionEnd: 3,
  style: { setProperty() {}, removeProperty() {} },
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  closest: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  getAttribute: () => null,
  setAttribute() {},
  hasAttribute: () => false,
  getBoundingClientRect: () => ({ left: 0, top: 0, right: 300, bottom: 50, width: 300, height: 50 }),
  setPointerCapture() {},
  releasePointerCapture() {},
  hasPointerCapture: () => false,
  focus() {},
  blur() {},
  select() {},
  setSelectionRange() {},
  reportValidity: () => true,
  q: { value: " Dentista " }, // o campo q de um <form> de busca (form.q)
  ...extra,
});
const evento = (tipo, extra = {}) => {
  const t = alvo();
  return {
    type: tipo,
    target: t,
    currentTarget: t,
    key: "a",
    code: "KeyA",
    detail: { value: "2026-12-09" },
    clientX: 20,
    clientY: 20,
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    deltaY: 30,
    touches: [{ clientX: 20, clientY: 20 }],
    changedTouches: [{ clientX: 200, clientY: 20 }],
    dataTransfer: { setData() {}, getData: () => "", effectAllowed: "", dropEffect: "", files: [] },
    clipboardData: { getData: () => "Dentista sexta às 15h", items: [], files: [] },
    composedPath: () => [t],
    preventDefault() {},
    stopPropagation() {},
    stopImmediatePropagation() {},
    ...extra,
  };
};
// o que cada tipo de evento leva para o handler (as teclas: o Enter, o Esc e uma letra)
const VARIANTES = {
  keydown: [{ key: "Enter" }, { key: "Escape" }, { key: "a" }],
  input: [{}, { target: alvo({ value: "" }) }],
  change: [{}, { target: alvo({ value: "", checked: false }) }],
  // a alça de uma linha que se arrasta (a linha sozinha na lista: nada a trocar); o arrastar de verdade, mais abaixo
  pointerdown: [{ currentTarget: alvo({ closest: () => ({ parentElement: { querySelectorAll: () => [] } }) }) }],
};

/** Cada handler que não é de clique, de cada controle do que está aberto agora, uma vez com cada variante. */
async function cadaEvento(app, onde, prepara, soJanela = false) {
  const quebrados = [];
  let n = 0;
  const ver = () => {
    prepara();
    return controls(soJanela ? app._renderSheet() : app.render()).filter((c) => Object.keys(c.on).some((t) => t !== "click"));
  };
  const total = ver().length;
  for (let i = 0; i < total; i++) {
    const tipos = Object.keys((ver()[i] || { on: {} }).on).filter((t) => t !== "click");
    for (const tipo of tipos)
      for (const v of VARIANTES[tipo] || [{}]) {
        const c = ver()[i];
        if (!c || !c.on[tipo]) continue;
        n++;
        const anota = (e) => {
          if (QUEBRADO.test(String(e && e.message))) quebrados.push(`${onde} › ${c.text || c.aria || c.tag} (${tipo} ${JSON.stringify(v.key || "")}): ${e.message}`);
        };
        try {
          const r = c.on[tipo].call(app, evento(tipo, v));
          if (r && typeof r.then === "function") r.catch(anota);
          await Promise.race([r, new Promise((ok) => setTimeout(ok, 50))]);
        } catch (e) {
          anota(e);
        }
        desenha(app, `${onde} after ${tipo} on «${c.text || c.aria || c.tag}»`);
      }
  }
  return { n, quebrados };
}

describe("every field of every screen and sheet: typing, choosing, the keys, the finger and the mouse", () => {
  for (const largura of [390, 1280]) {
    it(`each screen, ${largura} px`, async () => {
      globalThis.innerWidth = largura;
      const app = await abrir();
      let total = 0;
      const quebrados = [];
      for (const p of PATHS) {
        const r = await cadaEvento(app, p || "/", () => {
          app._path = p;
          app._sheet = null;
          app._sair = false;
          app._busca = {};
        });
        total += r.n;
        quebrados.push(...r.quebrados);
      }
      await new Promise((ok) => setTimeout(ok, 300));
      assert.ok(total > 20, `many events (${total})`);
      assert.deepEqual(quebrados, [], "no event breaks the app");
    });
  }

  it("each sheet", async () => {
    globalThis.innerWidth = 390;
    const app = await abrir();
    const agora = new Date();
    const de = new Date(agora.getFullYear(), agora.getMonth() - 1, 1), ate = new Date(agora.getFullYear(), agora.getMonth() + 2, 1);
    app._store.ensure(de, ate);
    for (let i = 0; i < 50 && !app._store.query(de, ate).length; i++) await new Promise((r) => setTimeout(r, 20));
    const casos = [
      ["new event", () => app._openForm({})],
      ...["remedio", "conta", "rotina", "manutencao"].map((kind) => [`new ${kind}`, () => app._openKindForm({ kind })]),
      ["Ler com IA", () => app._openImport("pick")],
      ["Colar mensagem", () => app._openImport("text")],
      ["export", () => app._openSheet("export", { cals: app._visible().map((c) => c.id), range: "12m" })],
      ["order of the cards", () => app._openSheet("nowcards")],
      ["extra points", () => ((app._path = "/recompensas"), app._openSheet("extra", { who: "", points: 10, title: "" }))],
      ["demerit", () => ((app._path = "/mais/recompensas"), app._openSheet("demerit", { id: null, title: "", points: 5, mode: "add" }))],
      ["a new task", () => app._openSheet("todo", {})],
    ];
    const vistos = new Set();
    for (const e of app._store.query(de, ate)) {
      const tipo = String((e.description || "").match(/#[a-zçã]+/i) || "simples");
      if (vistos.has(tipo) || e.gerencia || e.movedDone) continue;
      vistos.add(tipo);
      casos.push([`the sheet of ${tipo}`, () => ((app._path = "/calendario"), app._openEvent(e))]);
      const kind = { "#remédio": "remedio", "#conta": "conta", "#rotina": "rotina", "#manutenção": "manutencao" }[tipo.toLowerCase()];
      casos.push([`editing ${tipo}`, () => (kind ? app._openKindForm({ kind, ev: e }) : app._openForm({ ev: e }))]);
    }
    let total = 0;
    const quebrados = [];
    for (const [onde, abre] of casos) {
      const r = await cadaEvento(app, onde, () => {
        app._sheet = null;
        app._sair = false;
        app._path = app._path || "";
        abre();
      }, true); // só a janela (a tela de trás, o teste das telas)
      total += r.n;
      quebrados.push(...r.quebrados);
    }
    await new Promise((ok) => setTimeout(ok, 300));
    assert.ok(total > 25, `many events inside the sheets (${total})`);
    assert.deepEqual(quebrados, [], "no event inside a sheet breaks the app");
  });
});

describe("what each kind of event does, in one place each", () => {
  const campo = (app, re) => controls(app.render()).find((c) => re.test(c.attrs) && (c.on.input || c.on.change || c.on.keydown));

  it("typing the title of a new event keeps it in the form; Enter in it saves; Shift + Enter does not", async () => {
    const app = await abrir();
    app._path = "";
    app._openForm({});
    const t = campo(app, /ev-title-input/);
    assert.ok(t, "the title field");
    t.on.input.call(app, evento("input", { target: alvo({ value: "Dentista" }) }));
    assert.equal(app._form.title, "Dentista");
    const salvar = app._saveForm;
    let salvou = 0;
    app._saveForm = async () => salvou++;
    const k = campo(app, /ev-title-input/);
    let semPadrao = 0;
    k.on.keydown.call(app, evento("keydown", { key: "Enter", shiftKey: true, preventDefault: () => semPadrao++ }));
    assert.deepEqual([salvou, semPadrao], [0, 0], "Shift + Enter: a new line");
    k.on.keydown.call(app, evento("keydown", { key: "Enter", preventDefault: () => semPadrao++ }));
    app._saveForm = salvar;
    assert.deepEqual([salvou, semPadrao], [1, 1], "Enter saves, without the new line");
  });

  it("the order of the cards: dragging the handle of the first card past the third puts it there, saved", async () => {
    const app = await abrir();
    const antes = app._nowOrder();
    assert.ok(antes.length >= 4);
    const ouvintes = {};
    const classes = antes.map(() => new Set());
    // a janela cabe inteira na tela: não rola (o que rola: ideias-1230.test.mjs)
    const janela = { scrollTop: 0, clientHeight: 300, scrollHeight: 300, getBoundingClientRect: () => ({ top: 0, bottom: 300 }), querySelector: (q) => ({ getBoundingClientRect: () => (/head/.test(q) ? { bottom: -60 } : { top: 300 }) }) };
    const quadros = [];
    globalThis.requestAnimationFrame = (f) => quadros.push(f);
    globalThis.cancelAnimationFrame = (n) => quadros.splice(n - 1);
    const linhas = antes.slice(0, 4).map((id, i) => ({
      dataset: { card: id },
      closest: () => janela,
      classList: { add: (...c) => c.forEach((x) => classes[i].add(x)), remove: (...c) => c.forEach((x) => classes[i].delete(x)) },
      style: {},
      getBoundingClientRect: () => ({ top: i * 60, height: 60 }),
    }));
    const pai = { querySelectorAll: () => linhas };
    linhas.forEach((l) => (l.parentElement = pai));
    const alca = { closest: () => linhas[0], setPointerCapture() {}, addEventListener: (t, f) => (ouvintes[t] = f), removeEventListener: (t) => delete ouvintes[t] };
    app._cardDragStart({ button: 0, preventDefault() {}, currentTarget: alca, clientY: 25, pointerId: 1 });
    assert.ok(classes[0].has("dragging") && classes[1].has("shifting"), "the card goes with the finger, the others make room");
    ouvintes.pointermove({ clientY: 25 + 130 });
    quadros.pop()();
    assert.equal(janela.scrollTop, 0);
    assert.equal(linhas[0].style.transform, "translateY(130px)");
    assert.equal(linhas[1].style.transform, "translateY(-60px)", "the second goes up to the place of the first");
    ouvintes.pointerup({});
    assert.deepEqual(app._nowOrder().slice(0, 3), [antes[1], antes[2], antes[0]]);
    assert.deepEqual([Object.keys(ouvintes), quadros.length], [[], 0], "the handle lets go");
    assert.ok(!classes[0].has("dragging"));
    app._cardDragStart({ button: 2, preventDefault: () => assert.fail("the right button does not drag"), currentTarget: alca });
  });

  it("the search of the Configurações filters as one types, and the X clears it", () => {
    return abrir().then((app) => {
      app._path = "/config";
      const busca = controls(app.render()).find((c) => /type="search"/.test(c.attrs) && c.on.input);
      assert.ok(busca, "the Procurar of the Configurações");
      busca.on.input.call(app, evento("input", { target: alvo({ value: "tema" }) }));
      assert.equal(app._busca.config, "tema");
      const x = controls(app.render()).find((c) => c.aria === "Limpar a busca");
      x.on.click();
      assert.equal(app._busca.config, undefined);
    });
  });
});
