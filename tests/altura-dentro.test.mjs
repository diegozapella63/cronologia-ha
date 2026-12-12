// 1.183.0 (o dono, com a janela de uma tarefa do ResolvIA: "pq esse espaço gigante aqui?"): o alturaDentro do util.js mede o
// que a janela de outro app tem dentro (a .sheet dos apps em Lit, que ocupa a página toda), num quadro da mesma origem.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { alturaDentro } from "../frontend/src/util.js";

const folha = (scrollHeight, clientHeight, fundos, padB = 0, visivel = true) => ({
  scrollHeight,
  clientHeight,
  getClientRects: () => (visivel ? [1] : []),
  getBoundingClientRect: () => ({ top: 10 }),
  children: fundos.map((b) => ({ getBoundingClientRect: () => ({ height: b ? 5 : 0, bottom: b }) })),
  _padB: padB,
});
const doc = (folhas, sombra = true) => {
  const raiz = { querySelectorAll: () => folhas };
  return sombra ? { body: { children: [{}, { shadowRoot: raiz }] } } : { body: { children: [{}] }, ...raiz };
};

describe("1.183.0: alturaDentro", () => {
  const antes = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => ({ paddingBottom: `${el._padB}px`, borderBottomWidth: el._borda || "" });

  it("a janela que cabe: até o fim do último filho, com o recuo de baixo; a de cima é a que vale", () => {
    assert.equal(alturaDentro({ contentDocument: doc([folha(900, 900, [50, 228, 0], 22)]) }), 240);
    assert.equal(alturaDentro({ contentDocument: doc([folha(900, 900, [400], 0), folha(900, 900, [110], 10)]) }), 110);
    const comBorda = folha(900, 900, [100], 10);
    comBorda._borda = "1px";
    assert.equal(alturaDentro({ contentDocument: doc([comBorda]) }), 101);
  });

  it("a que rola: a altura toda; sem a sombra (a página sem um app em Lit), procura na página", () => {
    assert.equal(alturaDentro({ contentDocument: doc([folha(1500, 800, [790])]) }), 1500);
    assert.equal(alturaDentro({ contentDocument: doc([folha(900, 900, [300], 20)], false) }), 310);
  });

  it("nada para medir: 0 (o CSS diz a altura)", () => {
    assert.equal(alturaDentro(null), 0);
    assert.equal(alturaDentro({}), 0);
    assert.equal(alturaDentro({ contentDocument: {} }), 0);
    assert.equal(alturaDentro({ contentDocument: doc([]) }), 0);
    assert.equal(alturaDentro({ contentDocument: doc([folha(900, 900, [300], 0, false)]) }), 0, "escondida");
    const outra = {};
    Object.defineProperty(outra, "contentDocument", { get: () => { throw new Error("outra origem"); } });
    assert.equal(alturaDentro(outra), 0);
    globalThis.getComputedStyle = antes;
  });
});
