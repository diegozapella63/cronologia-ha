// O texto dos botões que nunca corta (frontend/src/semcorte.js, igual em todos os apps; o PADROES.md, «O texto de um botão
// nunca é cortado»), numa página de mentira (tests/_pagina.mjs) com uma medida de mentira: a largura do texto é o número de
// letras vezes a letra, o ícone soma 20 px e, com a linha de baixo, conta a palavra mais comprida. O dono, com os prints do
// Lançamentos e do Recebimento: "os textos nunca devem cortar nos botões, em todos os apps, coloca no padrão".
// Igual nos três apps em Lit.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, Elemento } from "./_pagina.mjs";

let p = novaPagina();
await import("../frontend/src/semcorte.js");
const { semCorte } = window;

// ------------------------------------------------------------------ a medida de mentira
const letraDe = (b) => parseFloat(b.style.getPropertyValue("font-size")) || +(b.getAttribute("fs") || 16);
const largura = (t, fs) => t.length * fs * 0.6;
function medir(el) {
  const b = el.closest("button") || el;
  const fs = letraDe(b);
  const t = el.textContent.trim();
  const ic = el === b && b.querySelector("svg") && !b.classList.contains("sc-sem-ic") ? 20 : 0;
  if (b.classList.contains("sc-parte")) return 0;
  if (b.classList.contains("sc-quebra")) return Math.max(0, ...t.split(/\s+/).map((w) => largura(w, fs))) + ic;
  return largura(t, fs) + ic;
}
Object.defineProperties(Elemento.prototype, {
  clientWidth: { configurable: true, get() { return +(this.getAttribute("w") || (this.localName === "button" ? 100 : 0)); } },
  scrollWidth: { configurable: true, get() { const cw = this.clientWidth; return this.localName === "button" || this.hasAttribute("w") ? Math.max(cw, Math.ceil(medir(this))) : cw; } },
  clientHeight: { configurable: true, get() { return +(this.getAttribute("h") || 40); } },
  scrollHeight: { configurable: true, get() { return +(this.getAttribute("sh") || this.getAttribute("h") || 40); } },
  offsetHeight: { configurable: true, get() { return +(this.getAttribute("oh") ?? 40); } },
});
// o estilo de mentira guarda a prioridade (o !important)
const estiloDe = Object.getOwnPropertyDescriptor(Elemento.prototype, "style").get;
Object.defineProperty(Elemento.prototype, "style", {
  configurable: true,
  get() {
    const st = estiloDe.call(this);
    if (!st.getPropertyPriority) {
      const prio = {};
      const set = st.setProperty;
      st.setProperty = (k, v, pr) => { prio[k] = pr || ""; set(k, v); };
      st.getPropertyPriority = (k) => prio[k] || "";
    }
    return st;
  },
});

/** Uma página nova com o getComputedStyle que diz a letra do botão. */
function pagina() {
  p = novaPagina();
  const antes = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => ({ ...antes(el), fontSize: letraDe(el) + "px" });
  return p;
}
const fileira = (nomes, { w = 100, fs = 16, ic = true, attrs = "" } = {}) =>
  `<div class="seg">${nomes.map((n) => `<button w="${w}" fs="${fs}" ${attrs}>${ic ? "<svg></svg>" : ""}${n}</button>`).join("")}</div>`;
const botoes = (raiz) => raiz.querySelectorAll(".seg > button");
const cortados = (raiz) => botoes(raiz).filter((b) => semCorte.corta(b)).map((b) => b.textContent.trim());

describe("semcorte: o corte", () => {
  it("corta quando o texto passa da largura; escondido, sem texto ou com folga, não", () => {
    pagina();
    const b = p.html(`<button w="40" fs="16">Lançamentos</button>`);
    assert.equal(semCorte.corta(b), true);
    b.setAttribute("w", "200");
    assert.equal(semCorte.corta(b), false);
    b.hidden = true;
    assert.equal(semCorte.corta(b), false, "escondido");
    const alto = p.html(`<button w="200" h="40" sh="80">Oi</button>`);
    assert.equal(semCorte.corta(alto), true, "o texto passa da altura");
  });

  it("uma parte de dentro que corta (o «…»), menos o ícone e o que é marcado como fora", () => {
    pagina();
    const b = p.html(`<button w="300"><span w="20">Recebimento</span></button>`);
    assert.equal(semCorte.corta(b), true);
    const fora = p.html(`<button w="300"><span w="20" data-sc-fora>Recebimento</span><svg><g w="2">x</g></svg></button>`);
    assert.equal(semCorte.corta(fora), false);
  });
});

describe("semcorte: os passos da fileira", () => {
  it("1: sem o ícone, a fileira toda", () => {
    pagina();
    // «Fluxo» cabe com o ícone; «Recebimento» (11 × 16 × 0,6 = 105,6) não cabe em 120 com o ícone (125,6), cabe sem ele
    p.html(fileira(["Fluxo", "Recebimento"], { w: 120 }));
    assert.deepEqual(cortados(document), ["Recebimento"]);
    assert.equal(semCorte.conferir(document), 1);
    assert.deepEqual(cortados(document), []);
    assert.ok(botoes(document).every((b) => b.classList.contains("sc-sem-ic")), "a fileira toda sem o ícone");
    assert.ok(!botoes(document).some((b) => b.classList.contains("sc-quebra")));
    assert.ok(document.head.querySelector("style[data-semcorte]"), "o estilo no head");
  });

  it("2: a linha de baixo, com a altura de antes como mínima", () => {
    pagina();
    p.html(fileira(["A pagar e receber", "Tudo"], { w: 80 }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.ok(b.classList.contains("sc-quebra"));
    assert.equal(b.style.getPropertyValue("min-height"), "40px");
    assert.equal(b.style.getPropertyPriority("min-height"), "important");
    assert.equal(b.style.getPropertyValue("font-size"), "", "a letra fica");
    assert.deepEqual(cortados(document), []);
  });

  it("3: a letra diminui de 5% em 5% até caber", () => {
    pagina();
    // «Lançamentos» com 16 px: 105,6; em 96 cabe com 90% (95,04)
    p.html(fileira(["Lançamentos", "Fluxo"], { w: 96 }));
    semCorte.conferir(document);
    const [b, f] = botoes(document);
    assert.equal(b.style.getPropertyValue("font-size"), "14.40px");
    assert.equal(f.style.getPropertyValue("font-size"), "14.40px", "a fileira toda com a mesma letra");
    assert.deepEqual(cortados(document), []);
  });

  it("4: até 80%; se ainda não cabe, a palavra quebra", () => {
    pagina();
    p.html(fileira(["Lançamentos"], { w: 40 }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.equal(b.style.getPropertyValue("font-size"), "12.80px");
    assert.ok(b.classList.contains("sc-parte"));
    assert.deepEqual(cortados(document), []);
  });

  it("sem a altura e sem a letra medidas, sobe assim mesmo", () => {
    pagina();
    globalThis.getComputedStyle = () => ({ fontSize: "" });
    p.html(fileira(["Lançamentos"], { w: 40, attrs: 'oh="0"' }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.equal(b.style.getPropertyValue("min-height"), "");
    assert.equal(b.style.getPropertyValue("font-size"), "");
    assert.ok(b.classList.contains("sc-parte"));
  });

  it("do começo (a largura mudou): volta ao de antes, com o estilo de antes; sem ele, só sobe", () => {
    pagina();
    p.html(`<div class="seg"><button w="40" fs="16" style="font-size: 16px; min-height: 30px">Lançamentos</button></div>`);
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.ok(b.classList.contains("sc-parte"));
    b.setAttribute("w", "300");
    semCorte.conferir(document, false);
    assert.ok(b.classList.contains("sc-parte"), "sem o do começo, fica como estava");
    semCorte.conferir(document);
    assert.equal(b.className, "", "do começo, sem as classes");
    assert.equal(b.style.getPropertyValue("font-size"), "16px", "a letra de antes");
    assert.equal(b.style.getPropertyValue("min-height"), "30px", "a altura de antes");
  });

  it("um botão sem texto ou marcado como fora fica de fora (e volta ao de antes)", () => {
    pagina();
    p.html(fileira(["Lançamentos"], { w: 40 }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    b.setAttribute("data-sc-fora", "");
    semCorte.conferir(document, false);
    assert.equal(b.className, "");
    p.html(`<div class="seg"><button w="10"><svg></svg></button></div>`);
    assert.equal(semCorte.conferir(document), 0);
  });
});

describe("semcorte: observar", () => {
  it("no Shadow DOM: o estilo na raiz, a mudança na tela só sobe, a largura confere do começo", async () => {
    pagina();
    window.requestAnimationFrame = globalThis.requestAnimationFrame;
    let medida = null;
    globalThis.ResizeObserver = class {
      constructor(fn) { medida = (w) => fn([{ contentRect: { width: w } }]); }
      observe() {}
    };
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html(fileira(["Lançamentos", "Fluxo"], { w: 120 }), raiz);
    semCorte.observar(raiz, { botoes: ".seg > button" });
    semCorte.observar(raiz); // de novo: nada
    p.quadros();
    assert.ok(raiz.querySelector("style[data-semcorte]"), "o estilo dentro da raiz");
    assert.ok(botoes(raiz).every((b) => b.classList.contains("sc-sem-ic")));
    // a tela mudou (um botão novo, que corta): sobe, sem voltar
    p.html(fileira(["A pagar e receber"], { w: 80 }), raiz);
    await Promise.resolve();
    p.quadros();
    assert.deepEqual(cortados(raiz), []);
    assert.equal(raiz.querySelectorAll("style[data-semcorte]").length, 1, "o estilo uma vez só");
    // a largura mudou: do começo
    botoes(raiz).forEach((b) => b.setAttribute("w", "400"));
    medida(500);
    medida(500); // a mesma largura: nada
    p.quadros();
    assert.ok(botoes(raiz).every((b) => b.className === ""), "com lugar, todos ao de sempre");
    delete globalThis.ResizeObserver;
  });

  it("no documento: as folhas de estilo de construir, as letras carregadas e sem o requestAnimationFrame", async () => {
    pagina();
    delete window.requestAnimationFrame;
    let pronto;
    document.fonts = { ready: new Promise((r) => (pronto = r)) };
    const vezes = [];
    globalThis.MutationObserver = undefined;
    p.html(fileira(["Lançamentos"], { w: 96 }));
    const conferir = semCorte.conferir;
    semCorte.observar(document);
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(botoes(document)[0].style.getPropertyValue("font-size"), "14.40px", "pelo setTimeout");
    botoes(document)[0].setAttribute("w", "400");
    pronto();
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(botoes(document)[0].className, "", "as letras carregaram: do começo");
    assert.equal(conferir, semCorte.conferir);
    vezes.push(1);
  });

  it("a raiz com adoptedStyleSheets: a folha uma vez; se ela falha, a <style>", () => {
    pagina();
    globalThis.CSSStyleSheet = class { replaceSync(t) { this.t = t; } };
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    raiz.adoptedStyleSheets = [];
    p.html(fileira(["Oi"]), raiz);
    semCorte.conferir(raiz);
    semCorte.conferir(raiz);
    assert.equal(raiz.adoptedStyleSheets.length, 1);
    assert.match(raiz.adoptedStyleSheets[0].t, /sc-sem-ic/);
    globalThis.CSSStyleSheet = class { replaceSync() { throw new Error("não"); } };
    const host2 = p.html("<app-teste></app-teste>");
    const raiz2 = host2.attachShadow({ mode: "open" });
    raiz2.adoptedStyleSheets = [];
    p.html(fileira(["Oi"]), raiz2);
    semCorte.conferir(raiz2);
    assert.equal(raiz2.adoptedStyleSheets.length, 0);
    assert.ok(raiz2.querySelector("style[data-semcorte]"));
    delete globalThis.CSSStyleSheet;
  });

  it("sem a raiz, nada", () => {
    assert.equal(semCorte.observar(null), undefined);
    assert.equal(typeof semCorte.SELETOR, "string");
  });
});
