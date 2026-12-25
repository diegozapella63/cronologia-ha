// 1.224.0 (o começo igual nos 8 apps): a casa nova, no Agora, tem só o «Vamos começar»: uma frase, a Nova rotina, o Novo evento e o
// Importar backup de quem administra. Some com o primeiro cadastro ou o primeiro evento, e quem já usa o app não o vê num dia vazio.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const nome of ["pushState", "replaceState", "back", "forward", "go"]) if (typeof history[nome] !== "function") history[nome] = () => {};
const { text, click } = await import("../_lit.mjs");
const { comeco } = await import("../../frontend/src/comeco.js");
await import("../../frontend/src/cronologia-app.js");
const App = defs["cronologia-app"];

describe("1.224.0: o «Vamos começar»", () => {
  it("o cartão: a frase, o passo certo primeiro e as opções; sem botões, só a frase", () => {
    const feitos = [];
    const v = comeco("Crie a primeira.", [["plus", "Nova", () => feitos.push("nova"), "nova"], ["upload", "Importar backup", () => feitos.push("importar")]]);
    assert.equal(text(v), "Vamos começar Crie a primeira. Nova Importar backup");
    click(v, "Nova");
    click(v, "Importar backup");
    assert.deepEqual(feitos, ["nova", "importar"]);
    assert.equal(text(comeco("Só a frase.")), "Vamos começar Só a frase.");
  });

  it("a casa nova: nada cadastrado e nenhum evento em volta de hoje", () => {
    const nova = ({ catalog = [], eventos = [], lendo = false, naoAbriu = false } = {}) => {
      const a = Object.create(App.prototype);
      Object.assign(a, { _dadosNaoAbriu: () => naoAbriu, _ix: () => ({ catalog }), _events: () => eventos, _store: { loading: () => lendo } });
      return a._casaNova(new Date(2026, 11, 25));
    };
    assert.equal(nova(), true);
    assert.equal(nova({ catalog: [{ uid: "r1" }] }), false, "com uma rotina");
    assert.equal(nova({ eventos: [{ uid: "e1" }] }), false, "com um evento por perto");
    assert.equal(nova({ lendo: true }), false, "lendo os calendários");
    assert.equal(nova({ naoAbriu: true }), false, "os dados que não abriram têm o cartão deles");
  });

  it("no Agora: os três botões abrem a Nova rotina, o Novo evento e a aba Dados; quem não administra não importa", () => {
    const abriu = [];
    const tela = (administra) => Object.assign(Object.create(App.prototype), {
      _now: new Date(2026, 11, 25, 10).getTime(), _dadosNaoAbriu: () => false, _administra: () => administra, _cals: () => [{ id: "calendar.casa" }], _visible: () => [],
      _ix: () => ({ catalog: [], meds: [] }), _events: () => [], _store: { loading: () => false }, _checkOf: () => null, _awayNow: () => null, _renderHead: (t) => t,
      _openKindForm: (x) => abriu.push(x.kind), _openForm: (x) => abriu.push(x.date.getDate()), _go: (x) => abriu.push(x),
    });
    const v = tela(true)._renderNow();
    assert.equal(text(v), "Agora Vamos começar Cadastre a primeira rotina da casa ou o primeiro evento. Nova rotina Novo evento Importar backup");
    for (const b of ["Nova rotina", "Novo evento", "Importar backup"]) click(v, b);
    assert.deepEqual(abriu, ["rotina", 25, "/config/dados"]);
    assert.doesNotMatch(text(tela(false)._renderNow()), /Importar/);
  });
});
