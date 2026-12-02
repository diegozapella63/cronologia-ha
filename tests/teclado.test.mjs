// teclado.js (o mesmo nos três apps em Lit): com o foco num campo de texto, as páginas em volta do app (a do Home
// Assistant) voltam para o começo; no celular, nada abre o teclado sozinho (o dono: "tira de todos os apps essa merda de
// recurso de abrir automático o teclado"); o campo obrigatório recusado ganha o foco só no computador (campoRecusado).
import { afterEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, Elemento, Evento } from "./_pagina.mjs";
import { tecladoCalmo, campoRecusado } from "../frontend/src/teclado.js";

const pagina = (scrollY = 0) => ({ scrollY, document: { scrollingElement: { scrollTop: scrollY } }, voltou: 0, scrollTo(x, y) { this.scrollY = y; this.document.scrollingElement.scrollTop = y; this.voltou++; } });
function janela({ parent = null, top = null, vv = true } = {}) {
  const ouvintes = {};
  const win = { addEventListener: (n, f) => (ouvintes[n] = f), setTimeout: (f, ms) => setTimeout(f, ms), ouvintes };
  win.parent = parent || win;
  win.top = top || win.parent;
  if (vv) win.visualViewport = { addEventListener: (n, f) => (ouvintes["vv-" + n] = f) };
  return win;
}

describe("teclado: as páginas em volta não ficam roladas", () => {
  it("o foco num campo de texto põe a página de fora no começo, e de novo enquanto a janela sobe", () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"] });
    const ha = pagina(80);
    const win = janela({ parent: ha });
    tecladoCalmo(win);
    win.ouvintes.focusin({ target: { tagName: "TEXTAREA" } });
    assert.equal(ha.scrollY, 0);
    ha.scrollY = 79; // o teclado abriu e o navegador rolou de novo
    mock.timers.tick(60);
    assert.equal(ha.scrollY, 0);
    mock.timers.tick(2000);
    const vezes = ha.voltou;
    ha.scrollY = 40;
    mock.timers.tick(2000);
    assert.equal(ha.voltou, vezes, "depois de 0,9 s, para de olhar");
    win.ouvintes["vv-resize"]();
    assert.equal(ha.scrollY, 0, "o teclado mudou a altura: volta");
    mock.timers.reset();
  });
  it("um botão não conta; o campo dentro de um componente (composedPath) conta", () => {
    const ha = pagina(50);
    const win = janela({ parent: ha, vv: false });
    tecladoCalmo(win);
    win.ouvintes.focusin({ target: { tagName: "BUTTON" } });
    win.ouvintes.focusin({ target: {} });
    win.ouvintes.focusin({ target: null });
    assert.equal(ha.scrollY, 50);
    win.ouvintes.focusin({ target: { tagName: "APP-PANEL" }, composedPath: () => [{ tagName: "INPUT" }] });
    assert.equal(ha.scrollY, 0);
  });
  it("sem página em volta, de outra origem ou chamado duas vezes: nada quebra, e a página do app não é tocada", () => {
    const so = janela();
    so.scrollTo = () => assert.fail("a página do app não rola");
    tecladoCalmo(so);
    tecladoCalmo(so);
    so.ouvintes.focusin({ target: { tagName: "INPUT" } });
    const fechada = { get document() { throw new Error("outra origem"); }, get scrollY() { throw new Error("outra origem"); } };
    const win = janela({ parent: fechada, vv: false });
    tecladoCalmo(win);
    win.ouvintes.focusin({ target: { tagName: "INPUT" } });
    tecladoCalmo(null);
  });
});

describe("teclado: no celular, nada abre o teclado sozinho", () => {
  const FOCO = Elemento.prototype.focus; // o foco do navegador, antes do tecladoCalmo
  afterEach(() => {
    Elemento.prototype.focus = FOCO;
    mock.timers.reset();
  });
  function celular(html) {
    const p = novaPagina({ celular: true });
    p.html(html);
    tecladoCalmo(p.win);
    return { p, $: (s) => p.doc.querySelector(s) };
  }
  const JANELA = '<div class="sheet"><input id="t"><textarea id="n"></textarea><button id="b">Ok</button><input id="d" disabled><input id="r" readonly><input id="c" type="checkbox"><input id="e" type="email"><div id="ce" contenteditable="true"></div></div>';

  it("o app abre uma janela e põe o foco no campo: o foco não vem (o teclado não abre); num botão, vem", () => {
    const { p, $ } = celular(JANELA);
    for (const id of ["t", "n", "e", "ce"]) {
      $(`#${id}`).focus();
      assert.equal(p.ativo(), p.doc.body, id);
    }
    $("#b").focus();
    assert.equal(p.ativo().id, "b");
    for (const id of ["r", "c"]) {
      $(`#${id}`).focus();
      assert.equal(p.ativo().id, id, `${id}: não é um campo onde se escreve`);
    }
    $("#d").focus();
    assert.equal(p.ativo().id, "c", "o inativo não pega o foco");
  });

  it("o toque no campo abre; enquanto a pessoa escreve, o app pode levar o foco a outro campo", () => {
    const { p, $ } = celular(JANELA);
    p.ponteiro("pointerdown", $("#t"), { pointerType: "touch" });
    $("#t").focus();
    assert.equal(p.ativo().id, "t");
    $("#n").focus();
    assert.equal(p.ativo().id, "n", "escrevendo: o Enter que leva ao campo seguinte");
  });

  it("o toque no rótulo do campo ou numa área de escrever (data-escrever) também abre", () => {
    const { p, $ } = celular('<label id="l">Nome <input id="i"></label><label for="x2" id="l2">Outro</label><input id="x2"><div data-escrever><p id="linha">Uma folha</p></div><textarea id="f"></textarea>');
    p.ponteiro("pointerdown", $("#l"));
    $("#i").focus();
    assert.equal(p.ativo().id, "i");
    $("#i").blur();
    p.ponteiro("pointerdown", $("#l2"));
    $("#x2").focus();
    assert.equal(p.ativo().id, "x2", "o rótulo com for=");
    $("#x2").blur();
    p.ponteiro("pointerdown", $("#linha"));
    $("#f").focus();
    assert.equal(p.ativo().id, "f", "a folha do MemorIA põe o cursor na caixa");
  });

  it("o toque fora do campo não conta; o foco que o navegador põe sozinho (a primeira caixa de uma janela) sai", () => {
    const { p, $ } = celular(`${JANELA}<label id="solto">Outro campo</label><label id="de-outro" for="zz">Outro</label>`);
    p.ponteiro("pointerdown", $("#b"));
    $("#t").focus();
    assert.equal(p.ativo(), p.doc.body);
    p.ponteiro("pointerdown", $("#solto"));
    $("#t").focus();
    assert.equal(p.ativo(), p.doc.body, "um rótulo solto");
    p.ponteiro("pointerdown", $("#de-outro"));
    $("#t").focus();
    assert.equal(p.ativo(), p.doc.body, "o rótulo de outro campo");
    FOCO.call($("#t"));
    assert.equal(p.ativo(), p.doc.body, "o navegador pôs o foco e ele saiu");
  });

  it("o foco que o navegador pôs e saiu não abre o prazo de 1 s para o app pôr o foco num campo", () => {
    // o bug achado na cobertura: o blur desse foco contava como «a pessoa saiu de um campo», e por 1 s o app abria o teclado
    mock.timers.enable({ apis: ["Date"], now: 2_000_000 });
    const { p, $ } = celular(JANELA);
    FOCO.call($("#t"));
    assert.equal(p.ativo(), p.doc.body, "saiu");
    mock.timers.tick(200);
    $("#n").focus();
    assert.equal(p.ativo(), p.doc.body, "o app não consegue pôr o foco logo depois");
  });

  it("um toque na página (fora de um elemento) não conta; num navegador sem o composedPath, o toque é o target", () => {
    const { p, $ } = celular(JANELA);
    p.doc.dispatchEvent(new Evento("pointerdown", { bubbles: true }));
    $("#t").focus();
    assert.equal(p.ativo(), p.doc.body);
    const velho = new Evento("pointerdown", { bubbles: true, composed: true });
    velho.composedPath = undefined;
    $("#t").dispatchEvent(velho);
    $("#t").focus();
    assert.equal(p.ativo().id, "t");
  });

  it("depois de sair de um campo, o app tem 1 s para pôr o foco noutro; um toque vale por 1,5 s", () => {
    mock.timers.enable({ apis: ["Date"], now: 1_000_000 });
    const { p, $ } = celular(JANELA);
    p.ponteiro("pointerdown", $("#t"));
    $("#t").focus();
    $("#b").focus(); // o Salvar
    mock.timers.tick(500);
    $("#n").focus();
    assert.equal(p.ativo().id, "n", "logo depois: a pessoa estava escrevendo");
    $("#b").focus();
    mock.timers.tick(1500);
    $("#t").focus();
    assert.equal(p.ativo().id, "b", "depois de 1 s, não");
    p.ponteiro("pointerdown", $("#t"));
    mock.timers.tick(1600);
    $("#t").focus();
    assert.equal(p.ativo().id, "b", "um toque de antes não vale");
  });

  it("dentro do Shadow DOM do app, o mesmo", () => {
    const p = novaPagina({ celular: true });
    const raiz = p.html("<app-teste></app-teste>").attachShadow({ mode: "open" });
    p.html('<input id="t">', raiz);
    tecladoCalmo(p.win);
    const t = raiz.querySelector("#t");
    t.focus();
    assert.equal(raiz.activeElement, null);
    p.ponteiro("pointerdown", t);
    t.focus();
    assert.equal(raiz.activeElement, t);
  });

  it("no computador (o mouse), o foco do app vale; um celular sem HTMLElement não quebra", () => {
    const p = novaPagina();
    const i = p.html('<input id="i">');
    tecladoCalmo(p.win);
    i.focus();
    assert.equal(p.ativo(), i);
    const win = janela({ vv: false });
    win.matchMedia = () => ({ matches: true });
    tecladoCalmo(win);
    assert.equal(Elemento.prototype.focus, FOCO);
  });
});

describe("teclado: campoRecusado, o campo obrigatório que o Salvar recusou", () => {
  it("no computador: o foco nele, já à vista", () => {
    const p = novaPagina();
    const t = p.html('<input id="t" pos="0 900 200 40">');
    assert.equal(campoRecusado(t), "foco");
    assert.equal(p.ativo(), t);
    assert.deepEqual(t.rolou, { block: "center" });
  });

  it("no celular: nunca o foco (abriria o teclado); fora da tela, só a rolagem até ele", () => {
    const p = novaPagina({ celular: true });
    const baixo = p.html('<input id="baixo" pos="0 900 200 40">');
    const perto = p.html('<input id="perto" pos="0 100 200 40">');
    const acima = p.html('<input id="acima" pos="0 -80 200 40">');
    assert.equal(campoRecusado(baixo, p.win), "rolou");
    assert.deepEqual(baixo.rolou, { block: "center" });
    assert.equal(campoRecusado(perto, p.win), "");
    assert.equal(perto.rolou, undefined, "à vista: nada");
    assert.equal(campoRecusado(acima, p.win), "rolou");
    assert.equal(p.ativo(), p.doc.body);
    assert.equal(campoRecusado(null, p.win), "");
  });

  it("uma janela sem matchMedia nem altura: a rolagem", () => {
    const p = novaPagina();
    const t = p.html('<input id="t" pos="0 10 200 40">');
    assert.equal(campoRecusado(t, {}), "rolou");
    assert.equal(p.ativo(), p.doc.body);
  });
});
