// O Tab nas escolhas, no Voltar e no Ver mais (frontend/src/teclas.js, igual em todos os apps; o PADROES.md, «Teclado no
// computador»). O dono: "o tab aqui deve ir para o proximo item (no caso o adicionar) e não para cada cor, alem disso setas
// para baixo e cima devem permitir navegar nas cores, vale para todos os apps"; "o tab nesses campos deve ir para a proxima
// parte e não ir para a direita… isso vale para TODOS os APPS"; "tab nunca deve focar nesse botão de voltar"; "foco no tab
// nunca deve ir para esses ver mais aqui, em todos os apps".
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina } from "./_pagina.mjs";

novaPagina();
await import("../frontend/src/teclas.js");
const { tecladoComputador } = window;

function app(html, opcoes = { janelas: ".sheet" }) {
  const p = novaPagina();
  const host = p.html("<app-teste></app-teste>");
  const raiz = host.attachShadow({ mode: "open" });
  p.html(html, raiz);
  tecladoComputador({ raiz: () => raiz, ...opcoes });
  const $ = (s) => raiz.querySelector(s);
  return { p, raiz, $, foco: () => p.ativo().id || p.ativo().localName };
}

// as cores: rádios de mesmo nome, duas linhas de três (pos="x y largura altura")
const CORES = `
  <div class="sheet" role="dialog">
    <div class="sheet-head"><button id="voltar" aria-label="Voltar">‹</button><h2>Nova categoria</h2></div>
    <input id="nome">
    <div class="field"><span>Cor</span><div class="cores">
      <label><input type="radio" name="cor" id="c1" pos="0 0 40 40"></label><label><input type="radio" name="cor" id="c2" pos="50 0 40 40" checked></label><label><input type="radio" name="cor" id="c3" pos="100 0 40 40"></label>
      <label><input type="radio" name="cor" id="c4" pos="0 50 40 40"></label><label><input type="radio" name="cor" id="c5" pos="50 50 40 40"></label><label><input type="radio" name="cor" id="c6" pos="100 50 40 40" disabled></label>
    </div></div>
    <button id="mais">Ver mais (13)</button>
    <button id="add" class="btn primary">Adicionar</button>
  </div>`;

describe("teclas: as escolhas que são rádios", () => {
  it("o Tab para uma vez nas cores (na escolhida) e vai para o que vem depois; o ‹ Voltar e o Ver mais ficam fora", () => {
    const { p, $, foco } = app(CORES);
    $("#nome").focus();
    p.tecla("Tab");
    assert.equal(foco(), "c2", "a cor escolhida, não a primeira");
    p.tecla("Tab");
    assert.equal(foco(), "add", "das cores, o Adicionar: nem cada cor, nem o Ver mais");
    p.tecla("Tab");
    assert.equal(foco(), "nome", "o ‹ Voltar do alto da janela fica fora (o Esc faz o mesmo)");
    assert.equal($("#voltar").tabIndex, -1);
    assert.equal($("#mais").tabIndex, -1);
    p.tecla("Tab", { shiftKey: true });
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "c2");
  });

  it("as setas andam nas cores e já escolhem (a de baixo e a de cima na mesma coluna); a inativa fica de fora", () => {
    const { p, $, foco } = app(CORES);
    const tocadas = [];
    for (const r of ["#c1", "#c3", "#c5"]) $(r).addEventListener("click", (e) => { tocadas.push(e.target.id); e.target.checked = true; });
    $("#c2").focus();
    const ev = p.tecla("ArrowDown");
    assert.ok(ev.defaultPrevented);
    assert.equal(foco(), "c5", "a de baixo, na mesma coluna");
    assert.deepEqual(tocadas, ["c5"], "a seta escolhe, como no navegador");
    p.tecla("ArrowRight");
    assert.equal(foco(), "c5", "a inativa não conta: na última, fica");
    p.tecla("ArrowUp");
    p.tecla("ArrowRight");
    assert.equal(foco(), "c3");
    p.tecla("Home");
    assert.equal(foco(), "c1");
    assert.deepEqual(tocadas, ["c5", "c3", "c1"]);
    $("#c1").focus();
    p.tecla("ArrowLeft");
    assert.deepEqual(tocadas, ["c5", "c3", "c1"], "a já escolhida não é tocada de novo");
  });

  it("um rádio sem nome ou fora de um grupo é uma parada como as outras", () => {
    const { p, $, foco } = app(`<div class="sheet"><input id="a"><input type="radio" id="solto"><button id="b">B</button></div>`);
    $("#a").focus();
    p.tecla("Tab");
    assert.equal(foco(), "solto");
    p.tecla("Tab");
    assert.equal(foco(), "b");
    $("#solto").focus();
    assert.equal(p.tecla("ArrowRight").defaultPrevented, false, "sem campo, a seta é a do navegador");
  });

  it("os rádios de um campo do app (o seletor das escolhas) também", () => {
    const { p, $, foco } = app(`<div class="sheet"><input id="a"><div class="seg"><label><input type="radio" name="d" id="d1"></label><label><input type="radio" name="d" id="d2"></label></div><button id="b">B</button></div>`);
    $("#a").focus();
    p.tecla("Tab");
    assert.equal(foco(), "d1", "sem nenhuma escolhida, a primeira");
    p.tecla("Tab");
    assert.equal(foco(), "b");
  });
});

describe("teclas: fora de uma janela, uma parada por campo de escolhas", () => {
  const TELA = `
    <input id="busca">
    <div class="seg"><button id="t1">Tipo</button><button id="t2" aria-pressed="true">Quem</button><button id="t3" tabindex="0">Cômodo</button></div>
    <div class="seg"><button id="s1">Sozinho</button></div>
    <button id="mais">Mais 53</button>
    <button id="depois">Depois</button>`;

  it("o Tab do navegador para só na escolhida: as outras ganham tabindex=-1, e voltam como eram quando o foco chega nelas", () => {
    const { p, $ } = app(TELA);
    $("#busca").focus();
    assert.equal(p.tecla("Tab").defaultPrevented, false, "fora de uma janela, o Tab continua do navegador");
    assert.equal($("#t2").tabIndex, 0);
    assert.equal($("#t1").tabIndex, -1);
    assert.equal($("#t3").tabIndex, -1);
    assert.equal($("#s1").tabIndex, 0, "um campo de uma opção só fica como está");
    assert.equal($("#mais").tabIndex, -1, "o «Mais N» de uma lista fica fora");
    // a seta leva o foco ao Cômodo; o Tab seguinte sai do campo dele
    $("#t2").focus();
    p.tecla("ArrowRight");
    assert.equal(p.ativo().id, "t3");
    p.tecla("Tab");
    assert.equal($("#t3").getAttribute("tabindex"), "0", "o tabindex de antes volta");
    assert.equal($("#t2").tabIndex, -1);
    $("#t1").focus();
    p.tecla("Tab");
    assert.equal($("#t1").hasAttribute("tabindex"), false, "sem tabindex antes, sem tabindex agora");
    assert.equal($("#t1").hasAttribute("data-rod"), false);
  });

  it("sem escolhida, a parada é a primeira; o ‹ Voltar fora de uma janela fica no Tab", () => {
    const { p, $ } = app(`<button id="v" aria-label="Voltar">‹</button><div class="seg"><button id="a">A</button><button id="b">B</button></div>`);
    $("#v").focus();
    p.tecla("Tab");
    assert.equal($("#a").tabIndex, 0);
    assert.equal($("#b").tabIndex, -1);
    assert.equal($("#v").tabIndex, 0, "o ‹ Mais de uma tela continua no Tab");
  });

  it("sem a opção janelas, o ‹ Voltar fica no Tab; sem a raiz do app (antes do primeiro desenho), o Tab não quebra", () => {
    const { p, $ } = app(`<button id="v" aria-label="Voltar">‹</button><button id="m">Ver menos</button>`, {});
    $("#v").focus();
    p.tecla("Tab");
    assert.equal($("#v").tabIndex, 0);
    assert.equal($("#m").tabIndex, -1);
    const q = novaPagina();
    const b = q.html('<button id="x">X</button>');
    tecladoComputador({ raiz: () => null });
    b.focus();
    assert.equal(q.tecla("Tab").defaultPrevented, false);
  });
});
