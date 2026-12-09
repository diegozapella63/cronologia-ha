// O teclado no computador (frontend/src/teclas.js, igual em todos os apps; o PADROES.md, «Teclado no computador»), numa
// página de mentira (tests/_pagina.mjs) com o app dentro de um Shadow DOM, como nos apps em Lit. O dono: "fui tentando
// usar tab, mas o tab foca em expandir/retrair, quando nunca deveria… a seta para o lado não mexe… muda da tela atrás";
// "tecla para cima e para baixo deveria de fato subir e descer a linha"; "quando eu escrevo tipo balança e aperto para
// seta para baixo, deveria navegar entre os itens"; "se eu apertar f2 ele abrir o adicionar, f4 ele clica no salvar";
// "percebi que o foco em vários campos fica muito estranho" (o data-foco).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina } from "./_pagina.mjs";

novaPagina();
await import("../frontend/src/teclas.js");
const { tecladoComputador, withScopedTransition, realcarBusca, safeSetHTML, agendarTarefa, aoFimDaRolagem, moverSemPerderEstado, dataSemFuso, somarMesesSemFuso, mesAnoComparar, iniciarRolagemUI } = window;

const OPCOES = { janelas: ".sheet, .sair-caixa", adicionar: ".tab.fab" };
const VERDE = 'style="background-color: rgb(30, 142, 62)"';

/** O app: um host com Shadow DOM na página, o HTML dentro e o teclado ligado como nos apps. */
function app(html, opcoes = OPCOES, pagina = {}) {
  const p = novaPagina(pagina);
  const host = p.html("<app-teste></app-teste>");
  const raiz = host.attachShadow({ mode: "open" });
  p.html(html, raiz);
  tecladoComputador({ raiz: () => raiz, ...opcoes });
  const $ = (s) => raiz.querySelector(s);
  return { p, host, raiz, $, foco: () => p.ativo().id || p.ativo().localName };
}

describe("teclas: o Tab fica dentro da janela aberta", () => {
  const JANELA = `
    <nav class="lateral"><button id="lado">Agora</button></nav>
    <div class="sheet" role="dialog">
      <div class="sheet-head"><h2>Nova tarefa</h2><button id="x" tabindex="-1" aria-label="Fechar">x</button></div>
      <label class="field"><span class="flabel" tabindex="-1" aria-expanded="true">Título</span><input id="titulo"></label>
      <div class="field"><span class="flabel" tabindex="-1" aria-expanded="true">Onde</span>
        <div class="chip-row"><button id="nenhum">Nenhum</button><button id="casa" class="on">Casa</button><button id="bens">Bens</button></div>
      </div>
      <button id="pulado" data-sem-tab>Ajuda</button>
      <div inert><button id="inerte">Inerte</button></div>
      <button id="escondido" hidden>Escondido</button>
      <button id="fantasma" style="visibility: hidden">Fantasma</button>
      <button id="salvar" class="btn primary">Salvar</button>
    </div>`;

  it("da última parada volta à primeira, e o contrário; o campo de escolhas é uma parada só, na escolhida", () => {
    const { p, $, foco } = app(JANELA);
    $("#salvar").focus();
    const ev = p.tecla("Tab");
    assert.ok(ev.defaultPrevented, "o navegador não leva o foco para a tela de trás");
    assert.equal(foco(), "titulo");
    p.tecla("Tab");
    assert.equal(foco(), "casa", "no Onde, a escolhida (Casa), não a primeira");
    p.tecla("Tab");
    assert.equal(foco(), "salvar", "o X, os títulos que fecham, o data-sem-tab, o inert e o escondido ficam fora");
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "casa");
    p.tecla("Tab", { shiftKey: true });
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "salvar", "com o Shift, da primeira para a última");
  });

  it("de uma opção que não é a escolhida, o Tab sai do campo; sem nenhuma escolhida, a parada é a primeira", () => {
    const { p, $, foco } = app(JANELA.replace(' class="on"', ""));
    $("#bens").focus();
    p.tecla("Tab");
    assert.equal(foco(), "salvar");
    $("#bens").focus();
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "titulo");
    p.tecla("Tab");
    assert.equal(foco(), "nenhum");
  });

  it("com o foco na tela de trás, o Tab entra na janela (pelo começo; com o Shift, pelo fim)", () => {
    const { p, $, foco } = app(JANELA);
    $("#lado").focus();
    p.tecla("Tab");
    assert.equal(foco(), "titulo");
    $("#lado").focus();
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "salvar");
  });

  it("a pergunta de salvar por cima da janela: o Tab fica nela", () => {
    const { p, $, foco } = app(`${JANELA}<div class="sair-caixa"><button id="descartar">Descartar</button><button id="sim">Salvar</button></div>`);
    $("#sim").focus();
    p.tecla("Tab");
    assert.equal(foco(), "descartar");
    p.tecla("Tab");
    assert.equal(foco(), "sim");
  });

  it("sem janela aberta (ou fechada, escondida), o Tab é o do navegador", () => {
    const { p, $, foco } = app(JANELA.replace('class="sheet"', 'class="sheet" hidden'));
    $("#lado").focus();
    assert.equal(p.tecla("Tab").defaultPrevented, false);
    assert.equal(foco(), "lado");
    const vazia = app(`<div class="sheet"><p>Nada para focar</p></div><button id="b">B</button>`);
    vazia.$("#b").focus();
    assert.equal(vazia.p.tecla("Tab").defaultPrevented, false, "uma janela sem nada que pegue o foco");
  });

  it("um atalho que o app já tratou, o Ctrl, o Alt e o ⌘ ficam com o app; uma caixa de seleção aberta cuida das teclas dela", () => {
    const { p, $, foco } = app(JANELA);
    $("#salvar").focus();
    for (const mods of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }]) assert.equal(p.tecla("Tab", mods).defaultPrevented, false);
    p.html('<div class="ss-wrap"><button>Opção</button></div>');
    assert.equal(p.tecla("Tab").defaultPrevented, false);
    assert.equal(foco(), "salvar");
    p.doc.querySelector(".ss-wrap").remove();
    p.tecla("Tab");
    assert.equal(foco(), "titulo", "fechada a caixa, o Tab volta a valer");
  });

  it("uma tecla que outro já tratou (antes, na janela) fica com ele", () => {
    const p = novaPagina();
    p.win.addEventListener("keydown", (e) => e.preventDefault(), true);
    p.html(JANELA);
    tecladoComputador({ raiz: () => p.doc, janelas: ".sheet" });
    p.doc.getElementById("salvar").focus();
    p.tecla("Tab");
    assert.equal(p.ativo().id, "salvar");
  });
});

describe("teclas: as setas nos campos de escolhas", () => {
  // duas linhas de dois botões (pos="x y largura altura"), e um inativo
  const GRADE = `
    <section class="panel">
      <div class="seg">
        <button id="a" pos="0 0 100 40">A</button><button id="b" pos="110 0 100 40">B</button>
        <button id="c" pos="0 50 100 40">C</button><button id="d" pos="110 50 100 40">D</button>
        <button id="off" disabled pos="220 0 100 40">Inativo</button>
      </div>
      <div class="seg"><button id="so" pos="0 100 100 40">Sozinho</button><button id="sumido" hidden>Sumido</button></div>
      <div class="seg"><input id="nota" pos="0 150 100 40"><button id="n2" pos="110 150 100 40">Ok</button></div>
    </section>`;

  it("para o lado, a opção do lado (no fim da linha, a primeira da de baixo); Home e End, a primeira e a última", () => {
    const { p, $, foco } = app(GRADE);
    $("#a").focus();
    const ev = p.tecla("ArrowRight");
    assert.ok(ev.defaultPrevented && ev._parou, "a tela de trás não se mexe");
    assert.equal(foco(), "b");
    p.tecla("ArrowRight");
    assert.equal(foco(), "c");
    p.tecla("End");
    assert.equal(foco(), "d", "o inativo fica de fora");
    p.tecla("ArrowRight");
    assert.equal(foco(), "d", "na última, fica");
    p.tecla("Home");
    assert.equal(foco(), "a");
    assert.ok(p.tecla("ArrowLeft").defaultPrevented, "na primeira, fica, sem rolar a página");
    assert.equal(foco(), "a");
  });

  it("para cima e para baixo, a opção da linha de cima ou de baixo, a mais perto na mesma coluna", () => {
    const { p, $, foco } = app(GRADE);
    $("#b").focus();
    p.tecla("ArrowDown");
    assert.equal(foco(), "d");
    p.tecla("ArrowLeft");
    p.tecla("ArrowUp");
    assert.equal(foco(), "a", "de C, a de cima na mesma coluna");
    $("#d").focus();
    const fim = p.tecla("ArrowDown");
    assert.equal(fim.defaultPrevented, false, "sem linha embaixo e fora de uma janela, a página rola como sempre");
    assert.equal(foco(), "d");
  });

  it("num campo de texto, numa escolha sozinha ou fora de uma escolha, as setas ficam com o navegador", () => {
    const { p, $ } = app(`${GRADE}<button id="solto">Solto</button>`);
    for (const id of ["nota", "so", "solto"]) {
      $(`#${id}`).focus();
      assert.equal(p.tecla("ArrowRight").defaultPrevented, false, id);
    }
    $("#a").focus();
    assert.equal(p.tecla("Enter").defaultPrevented, false, "o Enter escolhe pelo próprio botão");
  });

  it("com uma janela aberta, as escolhas da tela de trás não andam", () => {
    const { p, $ } = app(`${GRADE}<div class="sheet"><button id="ok">Ok</button></div>`);
    $("#a").focus();
    assert.equal(p.tecla("ArrowRight").defaultPrevented, false);
  });

  // numa janela: o título, o Onde (duas linhas) e o Prazo (uma linha)
  const JANELA = `
    <div class="sheet">
      <input id="t" pos="0 0 300 40">
      <div class="chip-row">
        <button id="s1" pos="0 50 100 40">Nenhum</button><button id="s2" class="on" pos="110 50 100 40">Casa</button>
        <button id="s3" pos="0 100 100 40">Bens</button>
      </div>
      <div class="chip-row" role="radiogroup">
        <button id="p1" pos="0 150 100 40" role="radio">Hoje</button><button id="p2" pos="110 150 100 40" role="radio" aria-checked="false">Amanhã</button>
      </div>
    </div>`;

  it("numa janela, sem linha ali, o campo de antes ou o seguinte (sem dar a volta)", () => {
    const { p, $, foco } = app(JANELA);
    $("#s2").focus();
    p.tecla("ArrowDown");
    assert.equal(foco(), "s3", "a linha de baixo do Onde");
    p.tecla("ArrowDown");
    assert.equal(foco(), "p1", "depois do Onde, o Prazo");
    p.tecla("ArrowRight");
    const fim = p.tecla("ArrowDown");
    assert.ok(fim.defaultPrevented, "no último campo, fica, sem rolar a tela de trás");
    assert.equal(foco(), "p2");
    p.tecla("ArrowUp");
    assert.equal(foco(), "s2", "de volta ao Onde, na escolhida");
    $("#s1").focus();
    p.tecla("ArrowUp");
    assert.equal(foco(), "t", "antes do Onde, o título");
  });

  it("no primeiro campo da janela, a seta para cima fica nele", () => {
    const { p, $, foco } = app(JANELA.replace('<input id="t" pos="0 0 300 40">', ""));
    $("#s1").focus();
    assert.ok(p.tecla("ArrowUp").defaultPrevented);
    assert.equal(foco(), "s1");
  });
});

describe("teclas: a busca e a lista de resultados", () => {
  const BUSCA = `
    <div class="sheet">
      <div class="busca"><input type="search" id="q" value="bal"></div>
      <ul data-resultados>
        <li><button id="r1">Balança</button><button id="r1x" aria-label="Apagar">x</button></li>
        <li><button id="r2">Balde</button></li>
        <li><button id="r3" disabled>Balão</button></li>
        <li><span class="grp-h" tabindex="-1">Cozinha</span><button id="r4">Bala</button></li>
      </ul>
      <button id="depois">Limpar</button>
      <button id="salvar" class="btn primary">Salvar</button>
    </div>`;

  it("a seta para baixo vai do campo ao primeiro resultado; as setas andam entre eles; para cima no primeiro, o campo", () => {
    const { p, host, $, foco } = app(BUSCA);
    $("#q").focus();
    p.ponteiro("pointerdown", $("#q"));
    const ev = p.tecla("ArrowDown");
    assert.ok(ev.defaultPrevented);
    assert.equal(foco(), "r1");
    assert.equal(host.getAttribute("data-foco"), "teclado", "do campo à lista, agora é o teclado que anda");
    p.tecla("ArrowDown");
    assert.equal(foco(), "r2");
    p.tecla("ArrowDown");
    assert.equal(foco(), "r4", "o inativo fica de fora");
    p.tecla("ArrowDown");
    assert.equal(foco(), "r4", "no último, fica");
    p.tecla("Home");
    assert.equal(foco(), "r1");
    p.tecla("End");
    assert.equal(foco(), "r4");
    p.tecla("ArrowUp");
    p.tecla("ArrowUp");
    assert.equal(foco(), "r1");
    p.tecla("ArrowUp");
    assert.equal(foco(), "q", "para cima no primeiro, volta ao campo");
  });

  it("o Tab pula a lista: do campo ou de um resultado, o que vem depois dela; com o Shift, de um resultado, o campo", () => {
    const { p, $, foco } = app(BUSCA);
    $("#q").focus();
    p.tecla("Tab");
    assert.equal(foco(), "depois");
    for (const id of ["r1", "r1x", "r2", "r4"]) {
      assert.equal($(`#${id}`).tabIndex, -1, `${id} fora do Tab`);
      assert.ok($(`#${id}`).hasAttribute("data-res"));
    }
    $("#r2").focus();
    p.tecla("Tab");
    assert.equal(foco(), "depois");
    $("#r2").focus();
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "q");
  });

  it("um botão que não é o primeiro da linha não anda; sem resultados, a seta fica no campo", () => {
    const { p, $, foco } = app(BUSCA);
    $("#r1x").focus();
    assert.equal(p.tecla("ArrowDown").defaultPrevented, false);
    const vazia = app(`<input type="search" id="q"><ul data-resultados></ul><ul data-resultados><li><span>Nada</span></li></ul>`);
    vazia.$("#q").focus();
    assert.equal(vazia.p.tecla("ArrowDown").defaultPrevented, false);
    assert.equal(vazia.foco(), "q");
  });

  it("fora de uma janela, com data-busca: o Shift + Tab volta ao campo; o Tab, o navegador (os resultados já estão fora dele)", () => {
    const { p, $, foco } = app(`
      <ul data-resultados><li><button id="antes">Antes do campo</button></li></ul>
      <div data-busca><input id="q2"></div>
      <ol data-resultados><li><button id="r1">Um</button></li><li><button id="r2">Dois</button></li></ol>
      <button id="fim">Fim</button>`);
    $("#q2").focus();
    p.tecla("ArrowDown");
    assert.equal(foco(), "r1", "a lista depois do campo, não a de antes");
    assert.equal(p.tecla("Tab").defaultPrevented, false);
    $("#r2").focus();
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "q2");
    $("#antes").focus();
    p.tecla("Tab", { shiftKey: true });
    assert.equal(foco(), "antes", "uma lista sem campo antes dela");
  });
});

describe("teclas: o F2 e o F4", () => {
  const TELA = `
    <main>
      <section class="panel" id="card"><input id="nome"><button class="btn primary" id="verde" ${VERDE}>Salvar</button></section>
      <section class="panel" id="card2"><input id="outro"><button class="btn primary" id="azul">Salvar</button></section>
      <nav><button class="tab fab" aria-label="Adicionar" id="mais" hidden>+</button><button class="tab fab" aria-label="Adicionar" id="mais2"><span id="cruz">+</span></button></nav>
    </main>`;
  const toques = (raiz) => {
    const l = [];
    raiz.addEventListener("click", (e) => l.push(e.target.id));
    return l;
  };

  it("o F2 toca no Adicionar à vista (sem ele, no da barra escondida); com uma janela aberta, nada", () => {
    const { p, raiz } = app(TELA);
    const l = toques(raiz);
    assert.ok(p.tecla("F2").defaultPrevented);
    assert.deepEqual(l, ["mais2"]);
    raiz.querySelector("#mais2").remove();
    p.tecla("F2");
    assert.deepEqual(l, ["mais2", "mais"], "no computador, a barra de baixo fica escondida");
    for (const mods of [{ shiftKey: true }, { repeat: true }, { ctrlKey: true }]) p.tecla("F2", mods);
    raiz.querySelector("#mais").remove();
    assert.ok(p.tecla("F2").defaultPrevented, "sem o botão, só não faz nada");
    p.html('<div class="sheet"><button id="j">Ok</button></div>', raiz);
    raiz.querySelector("#j").focus();
    assert.equal(p.tecla("F2").defaultPrevented, false);
    assert.deepEqual(l, ["mais2", "mais"]);
  });

  it("o F2 com uma função; sem a opção adicionar, nada", () => {
    let n = 0;
    const { p } = app("<main></main>", { ...OPCOES, adicionar: () => n++ });
    p.tecla("F2");
    assert.equal(n, 1);
    const sem = app("<main></main>", { janelas: ".sheet" });
    assert.equal(sem.p.tecla("F2").defaultPrevented, false);
  });

  it("o F4 sem janela: o botão verde do cartão do foco, depois de o campo entregar o que foi escrito", async () => {
    const { p, raiz, $, foco } = app(TELA);
    const l = toques(raiz);
    let saiu = 0;
    $("#nome").addEventListener("focusout", () => saiu++);
    $("#nome").focus();
    const ev = p.tecla("F4");
    assert.ok(ev.defaultPrevented && ev._parou);
    assert.equal(saiu, 1, "o blur antes do toque (o change)");
    assert.notEqual(foco(), "nome");
    assert.deepEqual(l, [], "o toque vem logo depois");
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(l, ["verde"]);
    $("#outro").focus();
    assert.equal(p.tecla("F4").defaultPrevented, false, "fora de uma janela, só o verde");
    $("#outro").blur();
    assert.equal(p.tecla("F4").defaultPrevented, false, "sem foco, nenhum cartão");
    for (const mods of [{ shiftKey: true }, { repeat: true }]) assert.equal(p.tecla("F4", mods).defaultPrevented, false);
  });

  it("o F4 numa janela: o verde de cima (sem verde, o último principal); o inativo e o inert não contam", async () => {
    const { p, raiz, $ } = app(`
      <section class="panel"><button class="btn primary" id="atras" ${VERDE}>Salvar</button></section>
      <div class="sheet"><input id="t">
        <button class="btn primary" id="p1">Criar</button><button class="btn pri" id="p2">Adicionar</button>
        <button class="btn primary" id="p3" disabled>Inativo</button><button class="btn primary" id="p4" aria-disabled="true">Inativo</button>
        <div inert><button class="btn primary" id="p5">Inerte</button></div>
      </div>`);
    const l = toques(raiz);
    $("#t").focus();
    p.tecla("F4");
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(l, ["p2"]);
    p.html(`<div class="sheet"><button data-principal id="v1" ${VERDE}>Salvar</button><button class="btn primary" id="v2">Outro</button></div>`, raiz);
    p.tecla("F4");
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(l, ["p2", "v1"], "a janela de cima, o verde");
    p.html('<div class="sheet"><button id="nada">Fechar</button></div>', raiz);
    assert.equal(p.tecla("F4").defaultPrevented, false, "uma janela sem botão principal");
  });

  it("o F4 quando a tela é desenhada de novo antes do toque: o botão novo; sem ele, nenhum", async () => {
    const { p, raiz } = app(`<div class="sheet"><button class="btn primary" id="velho" ${VERDE}>Salvar</button></div>`);
    const l = toques(raiz);
    p.tecla("F4");
    raiz.querySelector(".sheet").innerHTML = `<button class="btn primary" id="novo" ${VERDE}>Salvar</button>`;
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(l, ["novo"]);
    p.tecla("F4");
    raiz.querySelector(".sheet").remove();
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(l, ["novo"], "o botão que saiu da tela não é tocado");
  });

  it("passando o mouse, o Adicionar e o verde dizem a tecla; o dedo e o que não é botão, nada", () => {
    const { p, $ } = app(`${TELA}<p id="texto">Oi</p><section class="panel"><input id="sem"><button class="btn primary" id="vazio" ${VERDE}></button></section>`);
    p.ponteiro("pointerover", $("#cruz"));
    assert.equal($("#mais2").title, "Adicionar (F2)", "o nome (aria-label) e a tecla");
    $("#nome").focus();
    p.ponteiro("pointerover", $("#verde"));
    assert.equal($("#verde").title, "Salvar (F4)");
    p.ponteiro("pointerover", $("#azul"));
    assert.equal($("#azul").title, "", "um botão que o F4 não toca");
    $("#sem").focus();
    p.ponteiro("pointerover", $("#vazio"));
    assert.equal($("#vazio").title, "F4", "sem nome, só a tecla");
    $("#mais2").title = "";
    p.ponteiro("pointerover", $("#mais2"), { pointerType: "touch" });
    assert.equal($("#mais2").title, "");
    p.ponteiro("pointerover", $("#texto"));
    p.ponteiro("pointerover", $("#mais2"), { pointerType: undefined });
    assert.equal($("#mais2").title, "Adicionar (F2)", "sem o tipo do ponteiro, o mouse");
  });
});

describe("teclas: o data-foco (o contorno só com o teclado)", () => {
  it("o mouse e o dedo marcam «ponteiro»; o Tab e as teclas que andam, «teclado», no <html> e no host do app", () => {
    const { p, host, $ } = app('<input id="campo"><button id="bt">Ok</button><textarea id="nota"></textarea>');
    const html = p.doc.documentElement;
    p.ponteiro("pointerdown", $("#bt"));
    assert.deepEqual([html.getAttribute("data-foco"), host.getAttribute("data-foco")], ["ponteiro", "ponteiro"]);
    $("#campo").focus();
    for (const k of ["ArrowDown", "ArrowLeft", "Home", "End", "PageDown", "a"]) p.tecla(k);
    assert.equal(host.getAttribute("data-foco"), "ponteiro", "num campo de texto, as setas andam no texto");
    p.tecla("Tab");
    assert.deepEqual([html.getAttribute("data-foco"), host.getAttribute("data-foco")], ["teclado", "teclado"]);
    p.ponteiro("pointerdown", $("#bt"));
    $("#bt").focus();
    p.tecla("PageDown");
    assert.equal(host.getAttribute("data-foco"), "teclado");
    p.ponteiro("pointerdown", $("#nota"));
    $("#nota").focus();
    p.tecla("ArrowUp");
    assert.equal(html.getAttribute("data-foco"), "ponteiro");
  });

  it("sem opções: a raiz é o documento, sem janelas nem Adicionar; as escolhas com role", () => {
    const p = novaPagina();
    p.html('<div role="radiogroup"><button id="u" role="radio" aria-checked="true">Um</button><button id="d" role="radio">Dois</button></div>');
    tecladoComputador();
    p.doc.getElementById("u").focus();
    p.tecla("ArrowRight");
    assert.equal(p.ativo().id, "d");
    assert.equal(p.tecla("Tab").defaultPrevented, false, "sem janelas, o Tab é o do navegador");
    assert.equal(p.tecla("F2").defaultPrevented, false);
    assert.equal(p.doc.documentElement.getAttribute("data-foco"), "teclado");
  });

  it("uma raiz que ainda não existe não quebra", () => {
    const p = novaPagina();
    tecladoComputador({ raiz: () => null, janelas: ".sheet", adicionar: ".fab" });
    p.ponteiro("pointerdown", p.doc.body);
    assert.equal(p.doc.documentElement.getAttribute("data-foco"), "ponteiro");
    for (const k of ["Tab", "F4", "ArrowDown"]) assert.equal(p.tecla(k).defaultPrevented, false, k);
    assert.ok(p.tecla("F2").defaultPrevented, "o F2 é do app, mesmo sem o botão à vista");
    p.html('<input type="search" id="q"><ul data-resultados><li><button id="r">Um</button></li></ul>');
    p.doc.getElementById("q").focus();
    assert.equal(p.tecla("ArrowDown").defaultPrevented, false, "a busca sem a raiz: nenhuma lista");
    p.doc.getElementById("r").focus();
    assert.ok(p.tecla("ArrowUp").defaultPrevented, "o resultado anda, mas sem o campo para voltar");
    assert.equal(p.ativo().id, "r");
  });

  it("uma lista de resultados sem campo de busca, numa janela sem mais nada: o Tab fica com o navegador", () => {
    const { p, $ } = app('<div class="sheet"><ul data-resultados><li><button id="so">Um</button></li></ul></div>');
    $("#so").focus();
    assert.equal(p.tecla("Tab").defaultPrevented, false);
    assert.equal($("#so").tabIndex, -1);
  });

  it("o Adicionar por uma função não ganha a dica; sem janelas, o F4 só toca no verde", () => {
    const { p, $ } = app('<section class="panel"><input id="i"><button class="btn primary" id="azul">Salvar</button></section><button id="mais">+</button>', { adicionar: () => {} });
    p.ponteiro("pointerover", $("#mais"));
    assert.equal($("#mais").title, "");
    $("#i").focus();
    assert.equal(p.tecla("F4").defaultPrevented, false);
  });
});

describe("teclas: anúncio acessível de erros e pausa fora da tela", () => {
  it("sincroniza aria-invalid, aria-describedby e live region com :user-invalid, blur, input, change, invalid e reset", async () => {
    const { p, raiz, $ } = app(`<form id="f">
      <input id="nome" data-error="err-nome" aria-describedby="dica">
      <span id="dica">Ajuda</span>
      <span id="err-nome">Informe o nome.</span>
      <input id="sem-erro">
      <input id="srv" aria-invalid="true">
      <input id="vazio" data-error="err-vazio">
      <span id="err-vazio">   </span>
      <input id="inexistente" data-error="nao-existe">
    </form>`);
    const nome = $("#nome");
    const semErro = $("#sem-erro");
    const srv = $("#srv");
    const vazio = $("#vazio");
    const inexistente = $("#inexistente");
    assert.equal(nome.getAttribute("aria-invalid"), "false");
    assert.equal(srv.getAttribute("aria-invalid"), "true", "mantém erro vindo do servidor");

    let inv = false;
    const origMatches = nome.matches.bind(nome);
    nome.matches = (s) => (s === ":user-invalid" ? inv : origMatches(s));
    const mockInv = (el) => {
      const m = el.matches.bind(el);
      el.matches = (s) => (s === ":user-invalid" ? true : m(s));
    };

    // blur inválido anuncia erro e vincula aria-describedby
    inv = true;
    p.evento("blur", nome, { bubbles: false });
    assert.equal(nome.getAttribute("aria-invalid"), "true");
    assert.equal(nome.getAttribute("aria-describedby"), "dica err-nome");
    // segundo evento no mesmo campo já anunciado não reprograma
    p.evento("change", nome);
    await new Promise((r) => setTimeout(r, 540));
    const ann = p.doc.querySelector("[data-erro-anuncio]");
    assert.ok(ann);
    assert.equal(ann.getAttribute("aria-live"), "polite");
    assert.equal(ann.textContent, "Informe o nome.");

    // input válido limpa erro, desvincula aria-describedby e limpa o anúncio
    inv = false;
    p.evento("input", nome);
    assert.equal(nome.getAttribute("aria-invalid"), "false");
    assert.equal(nome.getAttribute("aria-describedby"), "dica");
    assert.equal(ann.textContent, "");

    // erro sem outros ids remove aria-describedby quando corrige
    nome.removeAttribute("aria-describedby");
    inv = true;
    p.evento("invalid", nome, { bubbles: false });
    assert.equal(nome.getAttribute("aria-describedby"), "err-nome");
    inv = false;
    p.evento("reset", $("#f"));
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(nome.getAttribute("aria-invalid"), "false");
    assert.equal(nome.getAttribute("aria-describedby"), null);

    // casos sem texto de erro ou sem elemento de erro não quebram
    mockInv(semErro);
    mockInv(vazio);
    mockInv(inexistente);
    p.evento("blur", semErro, { bubbles: false });
    p.evento("blur", vazio, { bubbles: false });
    p.evento("blur", inexistente, { bubbles: false });
    assert.equal(semErro.getAttribute("aria-invalid"), "true");

    // contentvisibilityautostatechange e visibilitychange
    const card = p.html('<section class="panel" id="c1"></section>', raiz);
    p.evento("contentvisibilityautostatechange", card, { bubbles: false, skipped: true });
    assert.equal(card.getAttribute("data-offscreen"), "true");
    p.evento("contentvisibilityautostatechange", card, { bubbles: false, skipped: false });
    assert.equal(card.getAttribute("data-offscreen"), "false");

    p.doc.hidden = true;
    p.evento("visibilitychange", p.doc, { bubbles: false });
    assert.equal(p.doc.documentElement.getAttribute("data-oculto"), "true");
    p.doc.hidden = false;
    p.evento("visibilitychange", p.doc, { bubbles: false });
    assert.equal(p.doc.documentElement.getAttribute("data-oculto"), "false");

    // withScopedTransition (com suporte, reduced-motion e fallback)
    const prevMm = globalThis.matchMedia;
    let ran = 0;
    try {
      globalThis.matchMedia = () => ({ matches: false });
      assert.equal(withScopedTransition(null, () => ++ran), 1);
      const sc = { startViewTransition(fn) { fn(); return { ready: Promise.reject(new Error("skip")) }; } };
      assert.ok(withScopedTransition(sc, () => ++ran).ready);
      globalThis.matchMedia = () => ({ matches: true });
      assert.equal(withScopedTransition(sc, () => ++ran), 3);
    } finally {
      if (prevMm === undefined) delete globalThis.matchMedia; else globalThis.matchMedia = prevMm;
    }

    // realcarBusca (sem suporte, com suporte, acentos e disparo ao digitar em busca)
    const box = p.html('<div id="res"><input id="q" type="search"><p id="t">Ação e outra ação</p><p id="v">  </p></div>', raiz);
    assert.equal(realcarBusca(box, "acao"), 0);
    const sv = { CSS: globalThis.CSS, Highlight: globalThis.Highlight, Range: globalThis.Range };
    const map = new Map();
    const origW = p.doc.createTreeWalker;
    try {
      globalThis.CSS = { highlights: map };
      globalThis.Highlight = class { constructor(...rs) { this.ranges = rs; } };
      globalThis.Range = class { setStart(n, s) { this.n = n; this.s = s; } setEnd(n, e) { this.e = e; } };
      const qEl = $("#q");
      const nodes = [
        { nodeValue: "acao", parentElement: qEl },
        { nodeValue: "  ", parentElement: $("#v") },
        { nodeValue: "Ação e outra ação", parentElement: $("#t") },
      ];
      p.doc.createTreeWalker = () => { let i = 0; return { nextNode: () => nodes[i++] || null }; };
      qEl.value = "acao";
      p.evento("input", qEl);
      p.quadros();
      assert.equal(map.get("busca-rapida").ranges.length, 2);
      assert.equal(realcarBusca(box, "nada"), 0);
      assert.equal(realcarBusca(box, ""), 0);
    } finally {
      p.doc.createTreeWalker = origW;
      for (const [k, v] of Object.entries(sv)) if (v === undefined) delete globalThis[k]; else globalThis[k] = v;
    }

    // safeSetHTML (nativo setHTML, fallback DOMParser + trustedTypes, fallback regex)
    safeSetHTML(null, "<p>x</p>");
    let setHtmlArg = "";
    safeSetHTML({ setHTML(h) { setHtmlArg = h; } }, "<p>ok</p>");
    assert.equal(setHtmlArg, "<p>ok</p>");
    const div1 = { innerHTML: "" };
    safeSetHTML(div1, '<p onclick="evil()">Oi</p><script>x()</script><a href="javascript:alert(1)">link</a>');
    assert.doesNotMatch(div1.innerHTML, /<script|onclick|javascript:/i);
    assert.match(div1.innerHTML, /Oi/);
    p.win.trustedTypes = { createPolicy() { throw new Error("dup"); } };
    safeSetHTML(div1, null);
    assert.equal(div1.innerHTML, "");
    p.win.trustedTypes = { createPolicy: (_n, r) => ({ createHTML: (s) => r.createHTML(s) }) };
    safeSetHTML(div1, "<b>ok</b>");
    assert.equal(div1.innerHTML, "<b>ok</b>");
    safeSetHTML(div1, "<i>cached</i>");
    assert.equal(div1.innerHTML, "<i>cached</i>");
    const origDP = globalThis.DOMParser;
    try {
      globalThis.DOMParser = class {
        parseFromString() {
          const fakeScript = { removed: false, remove() { this.removed = true; } };
          const fakeLink = {
            attributes: [{ name: "onclick", value: "x()" }, { name: "href", value: "javascript:void(0)" }, { name: "class", value: "ok" }],
            removed: [],
            removeAttribute(n) { this.removed.push(n); },
          };
          return {
            body: {
              querySelectorAll(sel) { return sel.includes("script") ? [fakeScript] : [fakeLink]; },
              get innerHTML() { return fakeScript.removed && fakeLink.removed.length === 2 ? "<a class=\"ok\">ok</a>" : "bad"; },
            },
          };
        }
      };
      const div2 = { innerHTML: "" };
      safeSetHTML(div2, "<p>via parser</p>");
      assert.equal(div2.innerHTML, '<a class="ok">ok</a>');
    } finally {
      if (origDP === undefined) delete globalThis.DOMParser; else globalThis.DOMParser = origDP;
    }

    // agendarTarefa (scheduler.postTask nativo + fallback setTimeout com AbortSignal e erro)
    const origSched = globalThis.scheduler;
    try {
      globalThis.scheduler = { postTask: (fn, opts) => Promise.resolve([fn(), opts]) };
      const r1 = await agendarTarefa(() => 42, { priority: "user-blocking" });
      assert.deepEqual(r1, [42, { priority: "user-blocking" }]);
      const ac0 = new AbortController();
      const r2 = await agendarTarefa(() => 7, { signal: ac0.signal });
      assert.equal(r2[0], 7);
      globalThis.scheduler = undefined;
      assert.equal(await agendarTarefa(() => 99), 99);
      const ac = new AbortController();
      ac.abort(new Error("cancelado"));
      await assert.rejects(() => agendarTarefa(() => 1, { signal: ac.signal }), /cancelado/);
      await assert.rejects(() => agendarTarefa(() => { throw new Error("boom"); }), /boom/);
    } finally {
      if (origSched === undefined) delete globalThis.scheduler; else globalThis.scheduler = origSched;
    }

    // aoFimDaRolagem (scrollend nativo + fallback debounced em scroll)
    assert.equal(typeof aoFimDaRolagem(null, () => {}), "function");
    let fired = 0;
    const scEl = p.html('<div id="sc"></div>', raiz);
    const off1 = aoFimDaRolagem(scEl, () => fired++, 10);
    p.evento("scroll", scEl);
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(fired, 1);
    off1();
    p.win.onscrollend = null;
    const off2 = aoFimDaRolagem(scEl, () => fired++);
    p.evento("scrollend", scEl);
    assert.equal(fired, 2);
    off2();

    // commandfor/command fallback (show-modal, close, popover) + closedby="any" backdrop fallback
    const dlg = p.html('<dialog id="dm" closedby="any" pos="100 100 200 100"></dialog>', raiz);
    dlg.open = false;
    dlg.showModal = () => { dlg.open = true; };
    dlg.close = () => { dlg.open = false; };
    const pop = p.html('<div id="pm" popover></div>', raiz);
    let popState = "";
    pop.togglePopover = () => { popState = "toggle"; };
    pop.showPopover = () => { popState = "show"; };
    pop.hidePopover = () => { popState = "hide"; };
    const b1 = p.html('<button id="c1" commandfor="dm" command="show-modal">Abrir</button>', raiz);
    const b2 = p.html('<button id="c2" commandfor="dm" command="close">Fechar</button>', raiz);
    const b3 = p.html('<button id="c3" commandfor="pm" command="toggle-popover">T</button>', raiz);
    const b4 = p.html('<button id="c4" commandfor="pm" command="show-popover">S</button>', raiz);
    const b5 = p.html('<button id="c5" commandfor="pm" command="hide-popover">H</button>', raiz);
    const b6 = p.html('<button id="c6" commandfor="nao-existe" command="close">X</button>', raiz);
    const b7 = p.html('<button id="c7" commandfor="dm" command="outro">O</button>', raiz);
    const b8 = p.html('<button id="c8" commandfor="dm" command="show-modal" disabled>D</button>', raiz);
    b8.disabled = true;
    p.evento("click", b8);
    assert.equal(dlg.open, false);
    p.evento("click", b1);
    assert.equal(dlg.open, true);
    p.evento("click", b7);
    // clique dentro do dialog não fecha; clique fora (backdrop) dispara cancel cancelável antes de fechar
    p.evento("click", dlg, { clientX: 150, clientY: 150 });
    assert.equal(dlg.open, true);
    let cancelBlocked = true;
    dlg.addEventListener("cancel", (ev) => { if (cancelBlocked) ev.preventDefault(); });
    p.evento("click", dlg, { clientX: 10, clientY: 10 });
    assert.equal(dlg.open, true, "cancel preventDefault preserva formulário não salvo");
    cancelBlocked = false;
    p.evento("click", dlg, { clientX: 10, clientY: 10 });
    assert.equal(dlg.open, false);
    p.evento("click", b1);
    p.evento("click", b2);
    assert.equal(dlg.open, false);
    p.evento("click", b3); assert.equal(popState, "toggle");
    p.evento("click", b4); assert.equal(popState, "show");
    p.evento("click", b5); assert.equal(popState, "hide");
    p.evento("click", b6);

    // caminhos nativos (commandForElement e closedBy presentes) retornam cedo
    const origBtn = globalThis.HTMLButtonElement, origDlg = globalThis.HTMLDialogElement;
    try {
      globalThis.HTMLButtonElement = { prototype: { commandForElement: null } };
      globalThis.HTMLDialogElement = { prototype: { closedBy: "" } };
      p.evento("click", b1);
      assert.equal(dlg.open, false);
      dlg.open = true;
      p.evento("click", dlg, { clientX: 10, clientY: 10 });
      assert.equal(dlg.open, true);
    } finally {
      globalThis.HTMLButtonElement = origBtn;
      globalThis.HTMLDialogElement = origDlg;
    }

    // moverSemPerderEstado (moveBefore nativo, erro no moveBefore e fallback insertBefore)
    assert.equal(moverSemPerderEstado(null, null), null);
    let moved = "";
    moverSemPerderEstado({ moveBefore() { moved = "mb"; }, insertBefore() { moved = "ib"; } }, { id: 1 });
    assert.equal(moved, "mb");
    moverSemPerderEstado({ moveBefore() { throw new Error("fail"); }, insertBefore() { moved = "ib-catch"; } }, { id: 1 });
    assert.equal(moved, "ib-catch");
    moverSemPerderEstado({ insertBefore() { moved = "ib-only"; } }, { id: 1 });
    assert.equal(moved, "ib-only");

    // Temporal helpers (nativo + fallback puro sem desvio de fuso + validação de mês)
    const origT = globalThis.Temporal;
    try {
      globalThis.Temporal = undefined;
      assert.equal(dataSemFuso("2026-01-31").toString(), "2026-01-31");
      assert.throws(() => dataSemFuso("2026-02-30"), RangeError);
      assert.throws(() => dataSemFuso(""), RangeError);
      assert.equal(somarMesesSemFuso("2024-01-31"), "2024-02-29");
      assert.equal(somarMesesSemFuso("2026-01-31", 1), "2026-02-28");
      assert.equal(somarMesesSemFuso("2026-01-31", 0), "2026-01-31");
      assert.equal(mesAnoComparar("2025-12", "2026-01"), -1);
      assert.equal(mesAnoComparar("2026-03", "2026-02"), 1);
      assert.equal(mesAnoComparar("2026-05", "2026-05"), 0);
      assert.throws(() => mesAnoComparar("2026-13", "2026-05"), RangeError);
      assert.throws(() => mesAnoComparar("", "2026-05"), RangeError);
      globalThis.Temporal = {
        PlainDate: { from: (s) => ({ toString: () => s, add: () => ({ toString: () => "2026-02-28" }) }) },
        PlainYearMonth: { from: (s) => s, compare: (a, b) => (a < b ? -1 : a > b ? 1 : 0) },
      };
      assert.equal(dataSemFuso("2026-01-31").toString(), "2026-01-31");
      assert.equal(somarMesesSemFuso("2026-01-31", 1), "2026-02-28");
      assert.equal(mesAnoComparar("2026-02", "2026-03"), -1);
    } finally {
      if (origT === undefined) delete globalThis.Temporal; else globalThis.Temporal = origT;
    }

    // iniciarRolagemUI: Light DOM + Shadow DOM (<main>) + teardown sem vazamento + focusout
    const origHead = document.head, origIO = globalThis.IntersectionObserver, origScrollTo = window.scrollTo, origCSS = globalThis.CSS, origMM = globalThis.matchMedia;
    try {
      let ioCb = null, scrolledTo = null, ioDisconn = 0;
      globalThis.CSS = { supports: () => false };
      globalThis.IntersectionObserver = class { constructor(cb) { ioCb = cb; } observe() {} disconnect() { ioDisconn++; } };
      window.scrollTo = (arg) => { scrolledTo = arg; };
      const stopLight = iniciarRolagemUI(document);
      assert.equal(typeof iniciarRolagemUI(document), "function"); // idempotente
      const btn = document.body.querySelector(".mwg-topo");
      assert.ok(btn);
      assert.ok(document.body.querySelector(".mwg-prog"));
      ioCb([{ isIntersecting: false }]);
      assert.equal(document.documentElement.getAttribute("data-rolado"), "1");
      ioCb([{ isIntersecting: true }]);
      assert.equal(document.documentElement.getAttribute("data-rolado"), "0");
      globalThis.matchMedia = () => ({ matches: false });
      p.evento("click", btn);
      assert.deepEqual(scrolledTo, { top: 0, behavior: "smooth" });
      globalThis.matchMedia = () => ({ matches: true });
      p.evento("click", btn);
      assert.deepEqual(scrolledTo, { top: 0, behavior: "auto" });
      p.evento("focusout", btn, { relatedTarget: null });
      p.evento("focusout", btn, { relatedTarget: btn });
      stopLight();
      assert.equal(document.body.querySelector(".mwg-topo"), null);

      // Shadow DOM (Lit): escopado em <main>, sem vazar no document.body
      const mainEl = p.html("<main></main>", raiz);
      let mainScroll = null;
      mainEl.scrollTo = (arg) => { mainScroll = arg; };
      const stopShadow = iniciarRolagemUI(raiz);
      const sBtn = mainEl.querySelector(".mwg-topo");
      assert.ok(sBtn);
      ioCb([{ isIntersecting: false }]);
      assert.equal(mainEl.getAttribute("data-rolado"), "1");
      globalThis.matchMedia = () => ({ matches: false });
      p.evento("click", sBtn);
      assert.deepEqual(mainScroll, { top: 0, behavior: "smooth" });
      p.evento("focusout", sBtn, { relatedTarget: null });
      assert.equal(mainEl.getAttribute("tabindex"), "-1");
      stopShadow();
      assert.ok(ioDisconn >= 2);
      assert.equal(mainEl.querySelector(".mwg-topo"), null);

      // teardown completo de tecladoComputador + proteção XSS avançada + prioridade com signal + aoFimDaRolagem sem N²
      const stopAll = tecladoComputador({ raiz: () => document });
      assert.equal(typeof stopAll, "function");
      stopAll();
      const xssBox = p.html("<div></div>");
      safeSetHTML(xssBox, '<a href="java\tscript:alert(1)">a</a><button formaction="javascript:x">b</button><template><script>1</script></template><svg><onload></svg>');
      assert.ok(!/javascript:|<script|<template|<svg/i.test(xssBox.innerHTML));
      let postOpts = null;
      const origSched = globalThis.scheduler;
      try {
        globalThis.scheduler = { postTask: (fn, opts) => { postOpts = opts; return Promise.resolve(fn()); } };
        const ac = new AbortController();
        await agendarTarefa(() => 7, { priority: "background", signal: ac.signal });
        assert.deepEqual(postOpts, { priority: "background", signal: ac.signal });
      } finally {
        if (origSched === undefined) delete globalThis.scheduler; else globalThis.scheduler = origSched;
      }
      const sc = p.html("<div></div>");
      const hadSE = "onscrollend" in window;
      const origSE = window.onscrollend;
      delete window.onscrollend;
      let c1 = 0, c2 = 0;
      const off1 = aoFimDaRolagem(sc, () => c1++, 5);
      const off2 = aoFimDaRolagem(sc, () => c2++, 5);
      p.evento("scroll", sc);
      await new Promise((r) => setTimeout(r, 25));
      assert.equal(c1, 1);
      assert.equal(c2, 1);
      off1(); off2();
      if (hadSE) window.onscrollend = origSE;
    } finally {
      document.head = origHead;
      if (origIO === undefined) delete globalThis.IntersectionObserver; else globalThis.IntersectionObserver = origIO;
      window.scrollTo = origScrollTo;
      if (origCSS === undefined) delete globalThis.CSS; else globalThis.CSS = origCSS;
      if (origMM === undefined) delete globalThis.matchMedia; else globalThis.matchMedia = origMM;
    }
  });
});
