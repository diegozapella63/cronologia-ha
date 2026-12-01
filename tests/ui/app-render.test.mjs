// tests/ui: 1.146.1, the whole app drawn without a browser, and no method written over by a this.<name> = …
//
// 1.145.0 put `this._memoTem = memoFull !== nothing` in the render (for the _fixosTem of rewards.js), and _memoTem was a
// method of memoria-card.js: the next render called this._memoTem() in _renderMemoBtn, a TypeError, and Lit kept the
// first drawing, «Abrindo a agenda…» (the app and the Tela cheia, also inside the CorrerIA). The tests of the mixins
// use a Host of their own and never met the two together: here, (1) every file of frontend/src is read and no
// `this.<name> =` may write over a method of the same class (for the app, of itself and of all its mixins), and (2) the
// real app, with the preview's MockApi, in the panel of the CorrerIA (?painel=1&conversa=1), is drawn three times.
import { registerHooks } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

// before the app loads: the address of the panel (EMBED and EMBED_CHAT are read once), the element it defines, the fonts
// that esbuild inlines (here only a name) and the storage of the device
registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/?painel=1&conversa=1");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
const { render } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");

const SRC = new URL("../../frontend/src/", import.meta.url);
const NAO_METODO = new Set(["if", "for", "while", "switch", "catch", "function", "return", "with", "do", "else", "try"]);

/** The classes of the files ({file: text}): where, whether a mixin or the app, the methods and the this.<name> = …. */
export function classes(arquivos) {
  const out = [];
  for (const [arquivo, texto] of Object.entries(arquivos)) {
    const linhas = texto.split(/\r?\n/);
    linhas.forEach((cab, i) => {
      const c = /^(\s*)(?:export\s+)?class\b.*\{\s*$/.exec(cab);
      if (!c) return;
      const fim = new RegExp(`^${c[1]}\\}`);
      const met = new RegExp(`^${c[1]}  (?:static\\s+|async\\s+|get\\s+|set\\s+|\\*\\s*)*([A-Za-z_$][\\w$]*)\\s*\\(.*\\)\\s*\\{`);
      const cls = { arquivo, linha: i + 1, mixin: /class extends Base\b/.test(cab), app: /extends \w+Mixin\(/.test(cab), metodos: new Set(), atribui: [] };
      for (let j = i + 1; j < linhas.length && !fim.test(linhas[j]); j++) {
        const m = met.exec(linhas[j]);
        if (m && !NAO_METODO.has(m[1])) cls.metodos.add(m[1]);
        for (const a of linhas[j].matchAll(/this\.([A-Za-z_$][\w$]*)\s*(?:\|\||&&|\?\?)?=(?![=>])\s*([^;]*)/g)) cls.atribui.push({ nome: a[1], linha: j + 1, resto: a[2] });
      }
      out.push(cls);
    });
  }
  return out;
}

/** Every this.<name> = … over a method: of the same class or, in the app, of the app or of any of its mixins. */
export function sobrescritos(arquivos) {
  const grupo = (c) => (c.mixin || c.app ? "app" : `${c.arquivo}:${c.linha}`);
  const cs = classes(arquivos);
  const metodos = {};
  for (const c of cs) for (const m of c.metodos) (metodos[grupo(c)] ||= new Set()).add(m);
  const achados = [];
  for (const c of cs)
    for (const a of c.atribui)
      // this._x = this._x.bind(this): the method itself, bound once
      if (metodos[grupo(c)].has(a.nome) && !a.resto.startsWith(`this.${a.nome}.bind(this)`)) achados.push(`${c.arquivo}:${a.linha} this.${a.nome} =`);
  return achados;
}

const fontes = () => Object.fromEntries(readdirSync(SRC).filter((n) => n.endsWith(".js")).map((n) => [n, readFileSync(new URL(n, SRC), "utf8")]));

describe("1.146.1: no this.<name> = … writes over a method", () => {
  it("catches the 1.145.0 bug: a mixin's method, written over in the app; the bound method is fine", () => {
    const bug = {
      "card.js": "export const CardMixin = (Base) =>\n  class extends Base {\n    _tem() {\n      return true;\n    }\n  };\n",
      "app.js": "class App extends CardMixin(LitElement) {\n  constructor() {\n    super();\n    this._x = this._x.bind(this);\n  }\n  render() {\n    this._tem = 1;\n    this._temNada = 2;\n  }\n  _x() {\n    return 0;\n  }\n}\n",
      "outra.js": "class Outra {\n  constructor(fn) {\n    this.render = fn;\n  }\n}\n",
    };
    assert.deepEqual(sobrescritos(bug), ["app.js:7 this._tem ="], "only the method of the app's own chain");
  });

  it("frontend/src: none (the app and its mixins, and each other class by itself)", () => {
    const todas = classes(fontes());
    assert.ok(todas.some((c) => c.app) && todas.filter((c) => c.mixin).length >= 10, "the app and its mixins were found");
    assert.ok(todas.find((c) => c.arquivo === "memoria-card.js" && c.mixin).metodos.has("_memoTem"));
    assert.deepEqual(sobrescritos(fontes()), []);
  });
});

describe("1.146.1: the whole app, in the panel of the CorrerIA (?painel=1&conversa=1)", () => {
  it("draws again and again without an error, never back to «Abrindo a agenda…»", async () => {
    const App = defs["cronologia-app"];
    assert.ok(App, "the element was defined");
    const app = new App();
    assert.equal(app._embedChat, true);
    app.api = new MockApi();
    await app._start();
    for (let i = 0; i < 100 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
    assert.equal(app._ready, true, app._bootError || "the app opened");
    for (const vez of [1, 2, 3]) {
      const html = render(app.render()).html;
      assert.doesNotMatch(html, /Abrindo a agenda/, `draw ${vez}`);
      assert.match(html, /<section class="page now-page full-page painel">/, `draw ${vez}: the panel`);
    }
    assert.equal(typeof app._memoTem, "function", "the method of memoria-card.js is still a method");
    assert.equal(typeof app._fixosTem().folha, "boolean");
    assert.equal(app._fixosTem().folha, app._folhaTem, "the sheet of the MemorIA, as the last draw saw it");
  });
});
