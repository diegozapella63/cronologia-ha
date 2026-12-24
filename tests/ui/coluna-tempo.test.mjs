// 1.221.0 (CR-T17: "o primeiro perde o topo e o segundo mostra só o começo do nome… o Depois mostra uma linha e um pedaço da
// outra"; CO-T22: "o Depois mostra só um pedaço de linha"): a coluna do tempo da Tela cheia em linhas inteiras, na ordem do
// que importa (frontend/src/coluna-tempo.js).
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { repartir, medeColuna, arrumaColuna, DEPOIS_ANTES } from "../../frontend/src/coluna-tempo.js";

const lista = (cab, ...linhas) => ({ cab, linhas });
const PLACAR = { grande: 320, baixo: 200 };
const soma = (r, l) => (r == null ? l.cab + l.linhas.reduce((a, h) => a + h, 0) : r);

describe("repartir: quanto cada cartão da coluna do tempo ganha", () => {
  it("cabe tudo: todas as linhas à vista e o placar grande", () => {
    const l = { agora: lista(24, 60), seguir: lista(100, 90), depois: lista(70, 50, 50) };
    assert.deepEqual(repartir({ livre: 24 + 60 + 100 + 90 + 70 + 100 + 320, ...l, placar: PLACAR }), { agora: null, seguir: null, depois: null, grande: true });
    // um pixel a menos: quem cede é o placar, que fica mais baixo, e não as linhas
    assert.deepEqual(repartir({ livre: 24 + 60 + 100 + 90 + 70 + 100 + 319, ...l, placar: PLACAR }), { agora: null, seguir: null, depois: null, grande: false });
  });

  it("dois compromissos ao mesmo tempo aparecem inteiros antes de qualquer linha do Depois", () => {
    const l = { agora: lista(24, 65, 65), seguir: lista(100, 110), depois: lista(70, 90, 90, 50) };
    const livre = 24 + 130 + 210 + 70 + 200 + 95; // sobra lugar para uma linha do Depois
    const r = repartir({ livre, ...l, placar: PLACAR });
    assert.deepEqual(r, { agora: null, seguir: null, depois: 70 + 90, grande: false });
    assert.ok(soma(r.agora, l.agora) + soma(r.seguir, l.seguir) + r.depois + PLACAR.baixo <= livre);
  });

  it("o Depois só mostra linhas inteiras; sem lugar para uma, só o título", () => {
    const l = { seguir: lista(100, 110), depois: lista(70, 90, 90) };
    for (const [sobra, altura] of [[0, 70], [89, 70], [90, 160], [179, 160], [180, null]])
      assert.equal(repartir({ livre: 280 + 200 + sobra, ...l, placar: { grande: 900, baixo: 200 } }).depois, altura, `sobra ${sobra}`);
  });

  it(`${DEPOIS_ANTES} linhas do Depois vêm antes do placar grande; o resto delas, depois dele`, () => {
    const depois = lista(70, 50, 50, 50, 50, 50);
    const com = (livre) => repartir({ livre, depois, placar: PLACAR });
    assert.deepEqual(com(70 + 150 + 320), { agora: null, seguir: null, depois: 220, grande: true }, "três linhas e o placar grande");
    assert.deepEqual(com(70 + 150 + 319), { agora: null, seguir: null, depois: null, grande: false }, "sem lugar para o grande, o resto do Depois aproveita");
    assert.deepEqual(com(70 + 149 + 200), { agora: null, seguir: null, depois: 170, grande: false }, "duas linhas: o placar mais baixo, e nada cortado");
    assert.deepEqual(com(70 + 200 + 320), { agora: null, seguir: null, depois: 270, grande: true }, "sobrou: a quarta linha");
  });

  it("muitos no A seguir na mesma hora (1.194.1): a primeira linha sempre, as outras depois de três do Depois", () => {
    const l = { seguir: lista(100, 80, 80, 80), depois: lista(70, 50, 50, 50, 50) };
    const r = repartir({ livre: 100 + 80 + 70 + 150 + 80 + 200, ...l, placar: PLACAR });
    assert.deepEqual(r, { agora: null, seguir: 260, depois: 220, grande: false });
  });

  it("a tela mais baixa que o mínimo: a primeira linha do que acontece agora e a do A seguir aparecem assim mesmo", () => {
    const r = repartir({ livre: 100, agora: lista(24, 65, 65), seguir: lista(100, 110, 110), depois: lista(70, 50), placar: PLACAR });
    assert.deepEqual(r, { agora: 89, seguir: 210, depois: 70, grande: false });
  });

  it("sem o placar (os blocos do CorrerIA) e sem uma das listas", () => {
    assert.deepEqual(repartir({ livre: 170, depois: lista(70, 50, 50, 50) }), { agora: null, seguir: null, depois: 170, grande: false });
    assert.deepEqual(repartir({ livre: 10, depois: lista(70) }), { agora: null, seguir: null, depois: null, grande: false }, "sem linhas: nada a cortar");
  });
});

// ---- os cartões de mentira: a altura vem das linhas; a lista rola dentro do cartão
const estilo = (x) => ({ display: "block", overflowY: "visible", minHeight: "auto", flexShrink: "0", marginTop: "0px", marginBottom: "0px", ...(x.estilo || {}) });
function el(classe, alto, { id = "", ...est } = {}) {
  const at = new Set();
  return {
    id,
    offsetHeight: alto,
    children: [],
    estilo: est,
    classList: { contains: (c) => classe.split(" ").includes(c) },
    toggleAttribute: (n, v) => (v ? at.add(n) : at.delete(n)),
    hasAttribute: (n) => at.has(n),
    querySelector: () => null,
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
  };
}
/** Um cartão com a lista dentro: `cab` é o que ele tem além das linhas; cortado em `max`, a lista mostra menos (e rola). */
function cartao(classe, dentro, cab, linhas, est = {}) {
  const c = el(classe, 0, est);
  const ln = linhas.map((l) => (typeof l === "number" ? el("pn-line", l) : l));
  const inteira = Math.round(ln.reduce((a, x) => a + (x.classList.contains("pn-now-head") ? 0 : (x.exata || x.offsetHeight) + (parseFloat(x.estilo.marginTop) || 0) + (parseFloat(x.estilo.marginBottom) || 0)), 0));
  const lst = el(dentro, 0);
  lst.children = ln;
  // onde cada linha começa, com as margens dela (e com as frações, como o navegador as arredonda)
  let y = 0;
  for (const x of ln) {
    y += parseFloat(x.estilo.marginTop) || 0;
    x.offsetTop = Math.round(y);
    y += (x.exata || x.offsetHeight) + (parseFloat(x.estilo.marginBottom) || 0);
  }
  const max = () => (c.style["--pn-max"] ? parseFloat(c.style["--pn-max"]) : cab + inteira);
  Object.defineProperty(c, "offsetHeight", { get: () => Math.min(max(), cab + inteira) });
  Object.defineProperty(lst, "offsetHeight", { get: () => c.offsetHeight - cab });
  Object.defineProperty(lst, "scrollHeight", { get: () => inteira });
  c.querySelector = (s) => (s === `.${dentro}` ? lst : null);
  return c;
}
const agora = (cab, linhas, est) => cartao("pn-now", "pn-now-body", cab, linhas, est);
const seguir = (cab, linhas, est) => cartao("hero-ev ticket many", "tk-list", cab, linhas, est);
const depois = (cab, linhas, est) => cartao("panel pn-later", "pn-tl", cab, linhas, est);
function placar(classe = "panel board now-board") {
  const p = el(classe, 0, { id: "placar-agora" });
  Object.defineProperty(p, "offsetHeight", { get: () => (p.fixa ? p.fixa : p.hasAttribute("data-apertado") ? 200 : 320) });
  Object.defineProperty(p, "clientHeight", { get: () => p.offsetHeight - 2 });
  Object.defineProperty(p, "scrollHeight", { get: () => Math.max(p.clientHeight, (p.hasAttribute("data-apertado") ? 200 : 320) - 2) });
  return p;
}
function coluna(alto, filhos, { classe = "pn-col pn-time", overflowY = "hidden" } = {}) {
  const c = el(classe, alto, { overflowY });
  c.clientHeight = alto;
  c.children = filhos;
  return c;
}

describe("medeColuna: o que a coluna tem agora", () => {
  it("as linhas, com o traço «Amanhã cedo» junto da de baixo; o resto do cartão; o que não é lista sai do lugar livre", () => {
    const traco = el("pn-sep", 18, { marginTop: "8px", marginBottom: "2px" });
    const d = depois(70, [90, 51, traco, 51, el("pn-line", 0)]);
    const quadro = el("panel pn-quadro", 150, { marginBottom: "20px" });
    const sumido = el("panel", 400, { display: "none" });
    const folha = el("full-memo", 500, { flexShrink: "1", minHeight: "220px" });
    const m = medeColuna(coluna(900, [d, sumido, folha, quadro]), null, estilo);
    assert.deepEqual([m.listas.depois.cab, m.listas.depois.linhas], [70, [90, 51, 79]], "a linha sem altura não conta");
    assert.equal(m.livre, 900 - 220 - 150 - 20, "a folha encolhe: conta com a altura mínima");
    assert.deepEqual([m.listas.agora, m.listas.seguir], [null, null]);
  });

  it("linhas de 50,75 px: o erro de arredondar não se soma (o título do cartão saía 5 px mais baixo com vinte linhas)", () => {
    const linhas = Array.from({ length: 20 }, () => Object.assign(el("pn-line", 51), { exata: 50.75 }));
    const c = depois(70, linhas);
    c.style.setProperty("--pn-max", "300px");
    const { cab, linhas: ls } = medeColuna(coluna(900, [c]), null, estilo).listas.depois;
    assert.ok(Math.abs(cab - 70) <= 1, `o título: ${cab}`);
    for (const n of [1, 3, 12, 20]) assert.ok(Math.abs(ls.slice(0, n).reduce((a, h) => a + h, 0) - 50.75 * n) <= 1, `${n} linhas`);
  });

  it("um cartão já cortado é medido inteiro; o título do Acontecendo agora não é uma linha", () => {
    const a = agora(30, [el("pn-now-head", 22), 65, 65]);
    a.style.setProperty("--pn-max", "95px");
    const m = medeColuna(coluna(600, [a]), null, estilo);
    assert.deepEqual([m.listas.agora.cab, m.listas.agora.linhas], [30, [65, 65]]);
  });

  it("um cartão fechado não é lista: conta com a altura dele", () => {
    const f = el("panel pn-later dobra fechada", 78);
    const m = medeColuna(coluna(600, [f, el("hero-ev ticket", 180, { marginBottom: "16px" })]), null, estilo);
    assert.equal(m.livre, 600 - 78 - 180 - 16, "o A seguir de um só compromisso também é fixo");
    assert.deepEqual(m.listas, { agora: null, seguir: null, depois: null });
  });
});

describe("arrumaColuna: o que fica na tela", () => {
  it("três ao mesmo tempo: o que acontece agora inteiro, o Depois em linhas inteiras e o placar mais baixo", () => {
    const a = agora(24, [65, 89, 65], { marginBottom: "16px" });
    const s = seguir(100, [110], { marginBottom: "16px" });
    const d = depois(70, [90, 90, 50]);
    const pl = placar();
    const col = coluna(860, [a, s, d, el("pn-split", 20), pl]);
    arrumaColuna(col, estilo);
    assert.equal(a.style["--pn-max"], undefined, "inteiro");
    assert.equal(s.style["--pn-max"], undefined);
    assert.equal(d.style["--pn-max"], "70px", "não cabe uma linha inteira: só o título, e não um pedaço");
    assert.ok(pl.hasAttribute("data-apertado") && col.hasAttribute("data-medida"));
    // uma tela mais alta: as linhas voltam, e o Depois mostra as que cabem
    col.clientHeight = 1000;
    arrumaColuna(col, estilo);
    assert.equal(d.style["--pn-max"], "250px", "duas inteiras");
    col.clientHeight = 1300;
    arrumaColuna(col, estilo);
    assert.equal(d.style["--pn-max"], undefined, "coube tudo");
    assert.equal(pl.hasAttribute("data-apertado"), false, "e o placar grande de volta");
  });

  it("a altura escolhida na divisória vale: o duelo grande só se couber nela, e as listas ficam com o resto", () => {
    const d = depois(70, [90, 90, 90]);
    const pl = placar();
    pl.fixa = 330;
    const col = coluna(640, [d, el("pn-split", 20), pl], { classe: "pn-col pn-time alto" });
    arrumaColuna(col, estilo);
    assert.equal(pl.hasAttribute("data-apertado"), false, "330 px: o grande cabe, mesmo sem três linhas do Depois");
    assert.equal(d.style["--pn-max"], "250px");
    pl.fixa = 240;
    arrumaColuna(col, estilo);
    assert.equal(pl.hasAttribute("data-apertado"), true, "240 px: o mais baixo");
  });

  it("nos blocos do CorrerIA: o placar compacto não muda; a coluna sem as listas ou com as Tarefas do dia fica com o CSS", () => {
    const comp = placar("panel board now-board compacto");
    const d = depois(70, [90, 90]);
    const col = coluna(420, [d, comp], { classe: "pn-col nove pn-time" });
    arrumaColuna(col, estilo);
    assert.equal(comp.hasAttribute("data-apertado"), false);
    assert.equal(d.style["--pn-max"], "70px");
    const so = coluna(500, [el("panel pn-quadro", 200)], { classe: "pn-col nove" });
    arrumaColuna(so, estilo);
    assert.equal(so.hasAttribute("data-medida"), false);
    // com as Tarefas do dia: as duas dividem o lugar (a altura mínima de cada uma), e o placar completo ainda se ajusta
    const enc = { flexShrink: "1", minHeight: "120px" };
    const d2 = depois(70, [90, 90, 90], enc);
    const pl = placar();
    const junto = coluna(120 + 120 + 321, [d2, el("panel pn-tasks", 600, enc), pl], { classe: "pn-col nove pn-time" });
    arrumaColuna(junto, estilo);
    assert.equal(junto.hasAttribute("data-medida"), false);
    assert.equal(d2.style["--pn-max"], undefined);
    assert.equal(pl.hasAttribute("data-apertado"), true, "um pixel a menos");
    junto.clientHeight = 120 + 120 + 320 + 2;
    arrumaColuna(junto, estilo);
    assert.equal(pl.hasAttribute("data-apertado"), false);
  });

  it("empilhadas (a tela estreita): nada é cortado, e o placar fica grande", () => {
    const d = depois(70, [90, 90]);
    const pl = placar();
    pl.toggleAttribute("data-apertado", true);
    const col = coluna(200, [d, pl], { overflowY: "visible" });
    col.toggleAttribute("data-medida", true);
    arrumaColuna(col, estilo);
    assert.deepEqual([col.hasAttribute("data-medida"), pl.hasAttribute("data-apertado"), d.style["--pn-max"]], [false, false, undefined]);
  });
});

describe("a coluna do tempo no desenho", () => {
  const p = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8").replace(/\s+/g, " ");
  const estreita = p.slice(p.indexOf("@container pn-col (max-width: 380px)"), p.indexOf("@media (min-width: 1100px) and (max-height: 960px)"));

  it("a coluna medida: cada lista com a altura dela, rolando dentro do cartão, com o título parado", () => {
    assert.match(p, /\.painel \.pn-col\[data-medida\] > \.panel\.pn-later \{ flex: none; min-height: 0; max-height: var\(--pn-max, none\); overflow: hidden; \}/);
    assert.match(p, /\.painel \.pn-col\[data-medida\] > \.pn-later > \.pn-tl \{ overflow-y: auto; overscroll-behavior: contain; \}/);
  });

  it("CO-T22: na coluna estreita, o «1 de 3» sai de cima do título, e quem fez desce para a linha de baixo", () => {
    assert.match(p, /\.pn-cols > \.pn-col \{ container: pn-col \/ inline-size; \} @media \(min-width: 1100px\)/, "também empilhadas, no celular");
    assert.match(estreita, /\.pn-now-badge, \.pn-nav small \{ display: none; \}/);
    assert.match(estreita, /\.pn-tl \.pn-act \{ flex: 1 0 100%; \}[^@]*\.pn-act \.qwho \{ margin-left: 0; \}/, "numa linha só, com os pontos junto");
    assert.match(p, /\.pn-big small \{ font-size: 18px; color: var\(--rv-text-2\); white-space: nowrap; \}/, "«1 remédio» não quebra no meio");
  });

  it("o nome do que acontece agora em até duas linhas; dois ou mais, cada um numa linha mais baixa", () => {
    assert.match(p, /\.pn-line\.big \.pn-tx b \{ display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal;/);
    assert.match(p, /\.pn-now\.varios \.pn-line\.big \.pn-tx b \{ font-size: 21px; \}/);
  });

  it("CO-T32: a chuva com o azul mais escuro no claro e o de antes no escuro", () => {
    assert.match(p, /\.painel \{ --pn-chuva: #1d6aa8; \} :host\(\[dark\]\) \.painel \{ --pn-chuva: #4a9fe0; \}/);
    assert.equal((p.match(/#4a9fe0/g) || []).length, 1);
    assert.equal((p.match(/color: var\(--pn-chuva\)/g) || []).length, 2);
  });
});
