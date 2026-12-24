// O texto dos botões que nunca corta (frontend/src/semcorte.js, igual em todos os apps; o PADROES.md, «O texto de um botão
// nunca é cortado»), numa página de mentira (tests/_pagina.mjs) com uma medida de mentira: a largura do texto é o número de
// letras vezes a letra, o ícone soma 20 px e, com a linha de baixo, conta a palavra mais comprida. O dono, com os prints do
// Lançamentos e do Recebimento: "os textos nunca devem cortar nos botões, em todos os apps, coloca no padrão"; e, com o
// print do Adicionar e abrir outro sem o ícone: "Botões devem ter ícone" (o ícone sai só depois da letra até 80%).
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
function alturaPropria(el) {
  const q = el.classList && el.classList.contains("sc-quebra") && !el.style.getPropertyValue("font-size") ? el.getAttribute("ohq") : null;
  return +(naLinha(el, "ohl") ?? q ?? el.getAttribute("oh") ?? 40);
}
// numa linha só (.sc-linha no pai): a largura wl e a altura ohl, quando vierem
const naLinha = (el, a) => (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains("sc-linha") ? el.getAttribute(a) : null);
Object.defineProperties(Elemento.prototype, {
  clientWidth: { configurable: true, get() { return +(naLinha(this, "wl") || this.getAttribute("w") || (this.localName === "button" ? 100 : 0)); } },
  scrollWidth: { configurable: true, get() { const cw = this.clientWidth; return this.localName === "button" || this.hasAttribute("w") ? Math.max(cw, Math.ceil(medir(this))) : cw; } },
  clientHeight: { configurable: true, get() { return +(this.getAttribute("h") || 40); } },
  scrollHeight: { configurable: true, get() { return +(this.getAttribute("sh") || this.getAttribute("h") || 40); } },
  // ohq: a altura na linha de baixo com a letra de sempre (o nome pede mais linhas do que cabem); numa fileira com
  // «estica» (a grade que estica a linha), cada botão tem a altura do mais alto
  offsetHeight: { configurable: true, get() {
    const pai = this.parentNode;
    if (this.localName === "button" && pai && pai.hasAttribute && pai.hasAttribute("estica")) return Math.max(...pai.children.map(alturaPropria));
    return alturaPropria(this);
  } },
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
  it("1: a linha de baixo, com o ícone e a altura de antes como mínima", () => {
    pagina();
    // «Pagar e receber» (15 × 9,6 + 20 = 164) não cabe em 100; na linha de baixo, a palavra maior com o ícone (87,2) cabe
    p.html(fileira(["Pagar e receber", "Tudo"], { w: 100 }));
    assert.deepEqual(cortados(document), ["Pagar e receber"]);
    assert.equal(semCorte.conferir(document), 1);
    const [b] = botoes(document);
    assert.ok(b.classList.contains("sc-quebra"));
    assert.ok(!botoes(document).some((x) => x.classList.contains("sc-sem-ic")), "o ícone fica");
    assert.equal(b.style.getPropertyValue("min-height"), "40px");
    assert.equal(b.style.getPropertyPriority("min-height"), "important");
    assert.equal(b.style.getPropertyValue("font-size"), "", "a letra fica");
    assert.deepEqual(cortados(document), []);
    assert.ok(document.head.querySelector("style[data-semcorte]"), "o estilo no head");
  });

  it("2: a letra diminui de 5% em 5% até caber, com o ícone", () => {
    pagina();
    // «Lançamentos» com 16 px e o ícone: 125,6; em 120 cabe com 95% (100,32 + 20)
    p.html(fileira(["Lançamentos", "Fluxo"], { w: 120 }));
    semCorte.conferir(document);
    const [b, f] = botoes(document);
    assert.equal(b.style.getPropertyValue("font-size"), "15.20px");
    assert.equal(f.style.getPropertyValue("font-size"), "15.20px", "a fileira toda com a mesma letra");
    assert.ok(!botoes(document).some((x) => x.classList.contains("sc-sem-ic")), "o ícone fica");
    assert.deepEqual(cortados(document), []);
  });

  it("2: na linha de baixo, mais linhas do que a altura de antes também é cortar", () => {
    pagina();
    // na linha de baixo com a letra de sempre, o botão iria a 60 px: a letra diminui até voltar aos 40
    p.html(fileira(["Pagar e receber"], { w: 100, attrs: 'ohq="60"' }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.equal(b.style.getPropertyValue("font-size"), "15.20px");
    assert.ok(!b.classList.contains("sc-sem-ic"));
    assert.equal(semCorte.corta(b), false);
  });

  it("1: as alturas de antes medidas antes de mudar um botão, também numa fileira esticada", () => {
    pagina();
    // o dono: "Botões devem ter ícone". Na grade que estica, o «Pagar e receber» na linha de baixo vai a 56 px e leva o
    // «Banco» junto: o Banco guardava 56 como a altura de antes, a fileira ficava presa em 56 e o Pagar e receber, sempre
    // «mais alto que antes», perdia o ícone e a palavra. Medidas antes, as duas ficam com 40, e a letra resolve.
    p.html(`<div class="seg" estica><button w="100" fs="16" ohq="56"><svg></svg>Pagar e receber</button><button w="100" fs="16"><svg></svg>Banco</button></div>`);
    semCorte.conferir(document);
    const [a, b] = botoes(document);
    assert.equal(a.style.getPropertyValue("min-height"), "40px");
    assert.equal(b.style.getPropertyValue("min-height"), "40px", "a altura de antes do Banco");
    assert.equal(a.style.getPropertyValue("font-size"), "15.20px");
    assert.ok(!botoes(document).some((x) => x.classList.contains("sc-sem-ic") || x.classList.contains("sc-parte")), "o ícone e a palavra ficam");
    assert.deepEqual(cortados(document), []);
  });

  it("3: sem o ícone, a fileira toda, só depois da letra em 80%; sem ele, a letra volta ao maior tamanho que cabe", () => {
    pagina();
    // «Categoria» em 88: com o ícone, nem com 80% (69,12 + 20); sem ele, cabe com a letra de sempre (86,4)
    const cat = p.html(fileira(["Categoria", "Cômodo"], { w: 88 }));
    // «Lançamentos» em 96: com o ícone, nem com 80% (84,48 + 20); sem ele, cabe com 90% (95,04)
    const lan = p.html(fileira(["Lançamentos", "Fluxo"], { w: 96 }));
    semCorte.conferir(document);
    const letras = (f) => f.querySelectorAll("button").map((b) => b.style.getPropertyValue("font-size"));
    assert.deepEqual(letras(cat), ["16.00px", "16.00px"], "a letra de sempre: ficava em 12,8 px sem precisar");
    assert.deepEqual(letras(lan), ["14.40px", "14.40px"]);
    assert.ok(botoes(document).every((x) => x.classList.contains("sc-sem-ic")), "a fileira toda sem o ícone");
    assert.ok(!botoes(document).some((x) => x.classList.contains("sc-parte")));
    assert.deepEqual(cortados(document), []);
    // só subindo: um nome maior entrou na fileira sem os ícones: a letra desce de novo antes de a palavra quebrar
    p.html(`<button w="96" fs="16"><svg></svg>Recebimentos</button>`, lan);
    semCorte.conferir(document, false);
    assert.deepEqual(letras(lan), ["12.80px", "12.80px", "12.80px"], "a 12,8 px, «Recebimentos» (92,16) cabe");
    assert.ok(lan.querySelectorAll("button").every((x) => x.classList.contains("sc-sem-ic") && !x.classList.contains("sc-parte")));
    assert.deepEqual(cortados(document), []);
  });

  it("2: com o ícone, a letra para nos 12 px; sem ele, só passa disso para não partir uma palavra", () => {
    pagina();
    // «Lançamentos» com 14 px: 92,4, mais 20 do ícone. Em 100, cabe com o ícone e 12 px (99,2)
    const um = p.html(fileira(["Lançamentos", "Fluxo"], { w: 100, fs: 14 }));
    // em 95 cabia com o ícone e 11,2 px (93,92): agora o ícone sai, e a letra volta aos 14
    const dois = p.html(fileira(["Lançamentos", "Fluxo"], { w: 95, fs: 14 }));
    // em 75, nem sem o ícone cabe com 12 (79,2): vai a 11,2 (73,92), e a palavra fica inteira
    const tres = p.html(fileira(["Lançamentos", "Fluxo"], { w: 75, fs: 14 }));
    // a letra que já é de 12 px não diminui com o ícone
    const quatro = p.html(fileira(["Lançamentos", "Fluxo"], { w: 95, fs: 12 }));
    semCorte.conferir(document);
    const como = (f) => f.querySelectorAll("button").map((b) => [b.style.getPropertyValue("font-size"), b.classList.contains("sc-sem-ic"), b.classList.contains("sc-parte")]);
    assert.deepEqual(como(um), [["12.00px", false, false], ["12.00px", false, false]]);
    assert.deepEqual(como(dois), [["14.00px", true, false], ["14.00px", true, false]]);
    assert.deepEqual(como(tres), [["11.20px", true, false], ["11.20px", true, false]]);
    assert.deepEqual(como(quatro), [["", true, false], ["", true, false]]);
    assert.deepEqual(cortados(document), []);
  });

  it("4: até 80% e sem o ícone; se ainda não cabe, a palavra quebra", () => {
    pagina();
    p.html(fileira(["Lançamentos"], { w: 40 }));
    semCorte.conferir(document);
    const [b] = botoes(document);
    assert.equal(b.style.getPropertyValue("font-size"), "12.80px");
    assert.ok(b.classList.contains("sc-sem-ic"));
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

// O dono: "será que não valeria a pena, em telas maiores, onde esses botões cabem em uma linha só?… isso vale para todos os
// botões de todos os apps"
describe("semcorte: numa linha quando cabe", () => {
  const grade = (n, { extra = "", attrs = "", d = "grid" } = {}) =>
    `<div class="chip-row" style="display: ${d}" ${extra}>${Array.from({ length: n }, (_, i) =>
      `<button class="pick" fs="10" pos="${(i % 4) * 110} ${Math.floor(i / 4) * 50} 100 40" ${attrs}>Opção ${i + 1}</button>`).join("")}</div>`;
  const grande = () => { pagina(); window.midias.push("(min-width: 1000px)"); };

  it("com 1000 px ou mais, a grade que quebrou vira uma linha só, sem contar como ajudada", () => {
    grande();
    const g = p.html(grade(6));
    assert.equal(semCorte.conferir(document), 0);
    assert.ok(g.classList.contains("sc-linha"));
    assert.equal(g.style.getPropertyValue("--sc-n"), "6");
    assert.equal(g.querySelector("button").className, "pick", "os botões como estão");
  });

  it("não vai: um nome que corta, um botão mais alto, já numa linha, mais de 8, outra coisa no meio, sem grade, de fora", () => {
    grande();
    const corta = p.html(grade(6, { attrs: 'wl="20"' }));
    const alto = p.html(grade(6, { attrs: 'ohl="80"' }));
    const umaSo = p.html(grade(3));
    const muitos = p.html(grade(9));
    const misto = p.html(`<div class="chip-row" style="display: grid"><button class="pick" pos="0 0 100 40">A</button><input><button class="pick" pos="0 50 100 40">B</button></div>`);
    const bloco = p.html(grade(6, { d: "block" }));
    const fora = p.html(grade(6, { extra: "data-sc-grade" }));
    const flex = p.html(grade(6, { d: "inline-grid" }));
    semCorte.conferir(document);
    for (const [g, nome] of [[corta, "corta"], [alto, "alto"], [umaSo, "uma só"], [muitos, "9"], [misto, "misto"], [bloco, "bloco"], [fora, "fora"]])
      assert.ok(!g.classList.contains("sc-linha"), nome);
    assert.equal(corta.style.getPropertyValue("--sc-n"), "", "voltou");
    assert.ok(flex.classList.contains("sc-linha"), "inline-grid também");
  });

  it("no celular, não; a largura mudou: confere do começo", () => {
    pagina();
    const g = p.html(grade(6));
    semCorte.conferir(document);
    assert.ok(!g.classList.contains("sc-linha"));
    window.midias.push("(min-width: 1000px)");
    semCorte.conferir(document);
    assert.ok(g.classList.contains("sc-linha"));
    window.midias.pop();
    semCorte.conferir(document);
    assert.ok(!g.classList.contains("sc-linha"), "a tela ficou pequena: sai");
  });

  it("só subindo: fica enquanto cabe, acompanha um botão novo e sai se um corta ou se não pode mais", () => {
    grande();
    const g = p.html(grade(5));
    semCorte.conferir(document);
    assert.ok(g.classList.contains("sc-linha"));
    p.html(`<button class="pick" fs="10" pos="0 0 100 40">Mais</button>`, g);
    semCorte.conferir(document, false);
    assert.equal(g.style.getPropertyValue("--sc-n"), "6");
    g.querySelector("button").setAttribute("wl", "10");
    semCorte.conferir(document, false);
    assert.ok(!g.classList.contains("sc-linha"), "um nome cortou");
    const h = p.html(grade(5));
    semCorte.conferir(document, false);
    assert.ok(h.classList.contains("sc-linha"));
    h.setAttribute("data-sc-grade", "");
    semCorte.conferir(document, false);
    assert.ok(!h.classList.contains("sc-linha"), "não pode mais");
  });

  it("sem o matchMedia e com os botões soltos na raiz, nada", () => {
    pagina();
    window.matchMedia = undefined;
    const g = p.html(grade(6));
    semCorte.conferir(document);
    assert.ok(!g.classList.contains("sc-linha"));
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html(`<button class="pick" pos="0 0 100 40">A</button><button class="pick" pos="0 50 100 40">B</button>`, raiz);
    window.matchMedia = () => ({ matches: true });
    assert.equal(semCorte.conferir(raiz), 0);
  });
});

// O dono: "botões devem ocupar a largura inteira da tela."
describe("semcorte: a última sozinha", () => {
  // quatro por linha, com 110 px de uma a outra
  const grade = (n, { extra = "", d = "grid", cls = "pick" } = {}) =>
    `<div style="display: ${d}" ${extra}>${Array.from({ length: n }, (_, i) =>
      `<button class="${cls}" fs="10" pos="${(i % 4) * 110} ${Math.floor(i / 4) * 50} 100 40">Opção ${i + 1}</button>`).join("")}</div>`;
  const so = (g) => g.querySelectorAll("button").map((b, i) => (b.classList.contains("sc-so") ? i + 1 : 0)).filter(Boolean);

  it("a escolha que sobra sozinha na última linha vai até a borda; com duas, ou numa linha só, não", () => {
    pagina();
    const cinco = p.html(grade(5)), nove = p.html(grade(9, { d: "inline-grid" })), seis = p.html(grade(6)), quatro = p.html(grade(4));
    semCorte.conferir(document);
    assert.deepEqual([so(cinco), so(nove), so(seis), so(quatro)], [[5], [9], [], []]);
    assert.match(document.head.querySelector("style[data-semcorte]").textContent, /\.sc-so \{ grid-column: 1 \/ -1 !important; \}/);
  });

  it("não: os botões de ação, a grade marcada, as abas, sem grade, uma por linha, outra coisa no meio", () => {
    pagina();
    const gs = [grade(5, { cls: "btn" }), grade(5, { cls: "pick ghost" }), grade(5, { extra: "data-sc-grade" }), grade(5, { extra: 'role="tablist"' }), grade(5, { d: "block" }),
      `<div style="display: grid">${[0, 1, 2].map((i) => `<button class="pick" pos="0 ${i * 50} 100 40">Uma ${i}</button>`).join("")}</div>`,
      grade(5).replace("</div>", "<input></div>")].map((h) => p.html(h));
    semCorte.conferir(document);
    assert.deepEqual(gs.map(so), gs.map(() => []));
  });

  it("um botão novo na mesma linha: a última volta ao tamanho das outras; a largura que muda confere do começo", () => {
    pagina();
    const g = p.html(grade(5));
    semCorte.conferir(document);
    semCorte.conferir(document, false);
    assert.deepEqual(so(g), [5], "com os mesmos botões, fica");
    p.html(`<button class="pick" fs="10" pos="110 50 100 40">Nova</button>`, g);
    semCorte.conferir(document, false);
    assert.deepEqual(so(g), []);
    p.html(["220 50", "330 50", "0 100"].map((o, i) => `<button class="pick" fs="10" pos="${o} 100 40">Mais ${i}</button>`).join(""), g);
    semCorte.conferir(document, false);
    assert.deepEqual(so(g), [9]);
    // numa linha só (o computador): sai
    window.midias.push("(min-width: 1000px)");
    g.querySelectorAll("button").slice(6).forEach((b) => b.remove());
    semCorte.conferir(document);
    assert.deepEqual([so(g), g.classList.contains("sc-linha")], [[], true]);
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
    assert.ok(botoes(raiz).every((b) => b.style.getPropertyValue("font-size") === "15.20px" && !b.classList.contains("sc-sem-ic")));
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

  it("a conta que dá erro: nada escapa, e a próxima mudança confere do começo", async () => {
    pagina();
    window.requestAnimationFrame = globalThis.requestAnimationFrame;
    const raiz = p.html("<app-teste></app-teste>").attachShadow({ mode: "open" });
    p.html(fileira(["Lançamentos", "Fluxo"], { w: 120 }), raiz);
    const certa = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => { throw new Error("não"); };
    semCorte.observar(raiz, { botoes: ".seg > button" });
    assert.doesNotThrow(() => p.quadros());
    assert.ok(botoes(raiz).every((b) => b.style.getPropertyValue("font-size") !== "15.20px"), "a letra não chegou a mudar");
    globalThis.getComputedStyle = certa;
    p.html("<p>mudou</p>", raiz);
    await Promise.resolve();
    p.quadros();
    assert.ok(botoes(raiz).every((b) => b.style.getPropertyValue("font-size") === "15.20px"), "agora ajudados");
  });

  it("no documento: as folhas de estilo de construir, as letras carregadas e sem o requestAnimationFrame", async () => {
    pagina();
    delete window.requestAnimationFrame;
    let pronto;
    document.fonts = { ready: new Promise((r) => (pronto = r)) };
    const vezes = [];
    globalThis.MutationObserver = undefined;
    p.html(fileira(["Lançamentos"], { w: 120 }));
    const conferir = semCorte.conferir;
    semCorte.observar(document);
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(botoes(document)[0].style.getPropertyValue("font-size"), "15.20px", "pelo setTimeout");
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
