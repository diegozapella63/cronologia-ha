// tests/ui: as divisórias da Tela cheia (1.135.0; o dono: "Criar no modo Full screen splitters entre os cards, para poder
// aumentar ou diminuir o tamanho deles (deve salvar o tamanho definido)"), numa página de mentira (tests/_pagina.mjs): a
// divisória entre duas colunas e a de cima do bloco de baixo de uma coluna; arrastar muda o tamanho (com os mínimos), as
// setas do teclado também, dois cliques voltam ao de sempre, e o aparelho guarda o tamanho.
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, desenhar, Evento } from "../_pagina.mjs";

novaPagina();
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { PainelMixin, pnTamanhos, pnGuardar, PN_TAM_KEY } = await import("../../frontend/src/painel.js");

class Casa {
  constructor() {
    this.desenhos = 0;
    this.lugares = 0;
  }
  requestUpdate() {
    this.desenhos++;
  }
}
const Painel = PainelMixin(Casa);
beforeEach(() => delete guardado[PN_TAM_KEY]);

/** O modelo do Lit de uma divisória como elemento da página, com os eventos dela ligados ao painel. */
function divisoria(painel, modelo) {
  const { html, fns } = desenhar(modelo);
  const tmp = globalThis.document.createElement("div");
  tmp.innerHTML = html;
  const el = tmp.firstElementChild;
  for (const [k, v] of el._attrs) if (k.startsWith("data-on-")) el.addEventListener(k.slice(8), (e) => fns[+v].call(painel, e));
  el.setPointerCapture = () => {};
  return el;
}
const ev = (tipo, extra = {}) => new Evento(tipo, { bubbles: true, cancelable: true, button: 0, pointerId: 1, ...extra });

describe("Tela cheia: the divider between two columns", () => {
  function colunas() {
    const pg = novaPagina();
    const painel = new Painel();
    painel.renderRoot = pg.doc;
    painel._tellChatSlot = () => painel.lugares++; // o lugar da Conversa do CorrerIA, contado
    const cx = pg.html('<div class="pn-cols"><div class="pn-col" pos="0 0 400 600"></div><div class="pn-col" pos="410 0 400 600"></div><div class="pn-col" pos="820 0 400 600"></div></div>');
    const barra = divisoria(painel, painel._pnSplitV(0, "three"));
    cx.insertBefore(barra, cx.children[1]);
    return { pg, painel, cx, barra };
  }
  const larguras = (cx) => [1, 2, 3].map((k) => cx.style[`--pn-c${k}`]);

  it("dragging to the right widens the left column and narrows the next one; letting go keeps the widths", () => {
    const { painel, cx, barra } = colunas();
    barra.dispatchEvent(ev("pointerdown", { clientX: 405 }));
    assert.ok(barra.classList.contains("on"));
    barra.dispatchEvent(ev("pointermove", { clientX: 505 }));
    assert.deepEqual(larguras(cx), ["500fr", "300fr", "400fr"]);
    assert.ok(painel.lugares >= 1, "the Conversa of the CorrerIA follows");
    barra.dispatchEvent(ev("pointerup"));
    assert.equal(barra.classList.contains("on"), false);
    assert.deepEqual(pnTamanhos().three, [500, 300, 400]);
    barra.dispatchEvent(ev("pointermove", { clientX: 900 }));
    assert.deepEqual(larguras(cx), ["500fr", "300fr", "400fr"], "let go: the mouse does not move it more");
  });

  it("each column keeps at least 220 px; the right button does not drag", () => {
    const { cx, barra } = colunas();
    barra.dispatchEvent(ev("pointerdown", { clientX: 405 }));
    barra.dispatchEvent(ev("pointermove", { clientX: 2000 }));
    assert.deepEqual(larguras(cx), ["580fr", "220fr", "400fr"]);
    barra.dispatchEvent(ev("pointermove", { clientX: -2000 }));
    assert.deepEqual(larguras(cx), ["220fr", "580fr", "400fr"]);
    barra.dispatchEvent(ev("pointercancel"));
    const { barra: b2 } = colunas();
    const d = ev("pointerdown", { button: 2, clientX: 405 });
    b2.dispatchEvent(d);
    assert.equal(d.defaultPrevented, false);
  });

  it("the arrows move it 24 px; other keys nothing; two clicks go back to the widths of always", () => {
    const { painel, cx, barra } = colunas();
    const k = ev("keydown", { key: "ArrowRight" });
    barra.dispatchEvent(k);
    assert.ok(k.defaultPrevented);
    assert.deepEqual(larguras(cx), ["424fr", "376fr", "400fr"]);
    barra.dispatchEvent(ev("keydown", { key: "ArrowLeft" }));
    assert.deepEqual(larguras(cx), ["376fr", "424fr", "400fr"], "from the widths on the screen");
    assert.deepEqual(pnTamanhos().three, [376, 424, 400]);
    barra.dispatchEvent(ev("keydown", { key: "Enter" }));
    barra.dispatchEvent(ev("dblclick"));
    assert.equal(pnTamanhos().three, undefined);
    assert.deepEqual(larguras(cx), [undefined, undefined, undefined]);
    assert.ok(painel.desenhos >= 3);
  });
});

describe("Tela cheia: the divider over the block at the bottom of a column", () => {
  function coluna({ comAntes = true } = {}) {
    const pg = novaPagina();
    const painel = new Painel();
    painel.renderRoot = pg.doc;
    const col = pg.html(`<div class="pn-col" pos="0 0 400 800">${comAntes ? '<div class="panel" pos="0 0 400 500"></div>' : ""}<div class="panel" pos="0 520 400 280"></div></div>`);
    const barra = divisoria(painel, painel._pnSplitH("esquerda"));
    col.insertBefore(barra, col.children[comAntes ? 1 : 0]);
    barra.setAttribute("pos", "0 510 400 10");
    return { painel, col, barra };
  }

  it("dragging up makes the block at the bottom taller; the list above keeps 120 px; letting go keeps the height", () => {
    const { col, barra } = coluna();
    barra.dispatchEvent(ev("pointerdown", { clientY: 515 }));
    barra.dispatchEvent(ev("pointermove", { clientY: 415 }));
    assert.ok(col.classList.contains("alto"));
    assert.equal(col.style["--pn-alto"], "380px");
    barra.dispatchEvent(ev("pointermove", { clientY: -1000 }));
    assert.equal(col.style["--pn-alto"], `${280 + (510 - 136)}px`, "up to the 120 px of the list above");
    barra.dispatchEvent(ev("pointermove", { clientY: 2000 }));
    assert.equal(col.style["--pn-alto"], "100px", "at least 100 px");
    barra.dispatchEvent(ev("pointerup"));
    assert.equal(pnTamanhos().esquerda, 100);
  });

  it("the arrows move it 24 px; two clicks go back; without a list above, the top of the column is the limit", () => {
    const { col, barra } = coluna({ comAntes: false });
    barra.dispatchEvent(ev("keydown", { key: "ArrowUp" }));
    assert.equal(col.style["--pn-alto"], "304px");
    barra.dispatchEvent(ev("keydown", { key: "ArrowDown" }));
    assert.equal(col.style["--pn-alto"], "256px", "from the height on the screen");
    barra.dispatchEvent(ev("keydown", { key: "ArrowLeft" }));
    barra.dispatchEvent(ev("dblclick"));
    assert.equal(col.classList.contains("alto"), false);
    assert.equal(col.style["--pn-alto"], undefined);
    assert.equal(pnTamanhos().esquerda, undefined);
    const d = ev("pointerdown", { button: 1 });
    barra.dispatchEvent(d);
    assert.equal(d.defaultPrevented, false, "only the main button drags");
  });
});

describe("the sizes kept in the device", () => {
  it("only positive numbers; anything else takes the size away; a broken storage gives nothing", () => {
    pnGuardar("three", [1, 2, 3]);
    pnGuardar("esquerda", 300);
    pnGuardar("meio", -5);
    pnGuardar("two", [1, 0]);
    assert.deepEqual(pnTamanhos(), { three: [1, 2, 3], esquerda: 300 });
    pnGuardar("three", null);
    assert.deepEqual(pnTamanhos(), { esquerda: 300 });
    guardado[PN_TAM_KEY] = "[1,2]";
    assert.deepEqual(pnTamanhos(), {});
    guardado[PN_TAM_KEY] = "{quebrado";
    assert.deepEqual(pnTamanhos(), {});
    const set = globalThis.localStorage.setItem;
    globalThis.localStorage.setItem = () => {
      throw new Error("cheio");
    };
    try {
      pnGuardar("esquerda", 10);
    } finally {
      globalThis.localStorage.setItem = set;
    }
  });
});
