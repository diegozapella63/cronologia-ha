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
const { tecladoComputador, realcarBusca } = window;

const OPCOES = { janelas: ".sheet, .sair-caixa", adicionar: ".tab.fab" };
const VERDE = 'style="background-color: rgb(26, 127, 55)"';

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

  it("para os lados, os outros botões da linha; deles, para baixo e para cima, a linha seguinte e a de antes", () => {
    const { p, $, foco } = app(BUSCA);
    $("#q").focus();
    p.tecla("ArrowDown");
    assert.ok(p.tecla("ArrowRight").defaultPrevented);
    assert.equal(foco(), "r1x");
    assert.equal(p.tecla("ArrowRight").defaultPrevented, false, "no último, a página fica com a tecla");
    p.tecla("ArrowDown");
    assert.equal(foco(), "r2", "a linha seguinte, no botão que a abre");
    p.tecla("ArrowUp");
    p.tecla("ArrowRight");
    p.tecla("ArrowLeft");
    assert.equal(foco(), "r1");
    p.tecla("ArrowRight");
    p.tecla("ArrowUp");
    assert.equal(foco(), "q", "da primeira linha, o campo");
  });

  it("o data-abre: o botão que abre a linha vem antes do primeiro (o círculo de resolver fica para o lado)", () => {
    const { p, $, foco } = app(`
      <input type="search" id="q">
      <div data-resultados>
        <div data-resultado><button id="c1">✓</button><div role="button" tabindex="0" data-abre id="n1">Balança</div></div>
        <div data-resultado><button id="c2">✓</button><div role="button" tabindex="0" data-abre id="n2">Balde</div></div>
      </div>`);
    $("#q").focus();
    p.tecla("ArrowDown");
    assert.equal(foco(), "n1");
    p.tecla("ArrowLeft");
    assert.equal(foco(), "c1");
    p.tecla("ArrowDown");
    assert.equal(foco(), "n2");
    p.tecla("Tab");
    for (const id of ["c1", "n1", "c2", "n2"]) assert.equal($(`#${id}`).tabIndex, -1, `${id} fora do Tab`);
  });

  it("os resultados em vários cartões, um por grupo: a seta passa de um para o outro; a lista de outra busca fica de fora", () => {
    const { p, $, foco } = app(`
      <aside><input type="search" id="lado"><div data-resultados><button data-resultado id="l1">Casa</button></div></aside>
      <input type="search" id="q">
      <section data-resultados><h2>Sala</h2><button data-resultado id="a1">Um</button></section>
      <section data-resultados></section>
      <section data-resultados><h2>Cozinha</h2><button data-resultado id="b1">Dois</button><button data-resultado id="b2">Três</button></section>
      <input type="search" id="q2">
      <section data-resultados><button data-resultado id="o1">Outra</button></section>`);
    $("#q").focus();
    for (const id of ["a1", "b1", "b2", "b2"]) {
      p.tecla("ArrowDown");
      assert.equal(foco(), id);
    }
    p.tecla("Home");
    assert.equal(foco(), "a1");
    p.tecla("ArrowUp");
    assert.equal(foco(), "q");
    $("#lado").focus();
    p.tecla("ArrowDown");
    p.tecla("ArrowDown");
    assert.equal(foco(), "l1", "a da barra lateral é só dela");
  });

  it("uma lista marcada dentro de outra conta uma vez; um campo sem lista dele vai à primeira depois", () => {
    const { p, $, foco } = app(`
      <input type="search" id="q1"><input type="search" id="q">
      <div data-resultados><div data-resultados><button data-resultado id="a1">Um</button></div><button data-resultado id="a2">Dois</button></div>`);
    $("#q").focus();
    for (const id of ["a1", "a2", "a2"]) {
      p.tecla("ArrowDown");
      assert.equal(foco(), id);
    }
    $("#q1").focus();
    p.tecla("ArrowDown");
    assert.equal(foco(), "a1");
  });

  it("sem resultados, a seta fica no campo", () => {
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

  it("o F1 põe o foco no Procurar: o da janela de cima, senão o da tela (antes que o da barra lateral); sem busca, nada", () => {
    const { p, raiz } = app(`
      <aside class="side"><input id="lado" type="search" aria-label="Procurar nas listas"></aside>
      <main><input id="nome"><input id="tela" type="search" aria-label="Procurar nos itens" hidden><input id="tela2" type="search" aria-label="Procurar nos itens"></main>`);
    const $ = (s) => raiz.querySelector(s);
    $("#tela2").value = "lei";
    let sel = 0;
    $("#tela2").select = () => sel++;
    const ev = p.tecla("F1");
    assert.ok(ev.defaultPrevented, "o F1 do navegador (a ajuda) não abre");
    assert.equal(p.ativo().id, "tela2", "o da tela à vista, não o escondido nem o da lateral");
    assert.equal(sel, 1, "o texto já escolhido");
    assert.equal(document.documentElement.getAttribute("data-foco"), "teclado");
    $("#nome").focus();
    for (const mods of [{ shiftKey: true }, { repeat: true }, { ctrlKey: true }]) p.tecla("F1", mods);
    assert.equal(p.ativo().id, "nome", "com Shift, repetido ou Ctrl, nada");
    $("#tela2").remove();
    p.tecla("F1");
    assert.equal(p.ativo().id, "lado", "a tela sem busca: o da barra lateral");
    // passando o mouse, o campo diz a tecla
    p.ponteiro("pointerover", $("#lado"));
    assert.equal($("#lado").title, "Procurar nas listas (F1)");
    // com uma janela aberta, a busca dela; a janela sem busca, nada
    p.html('<div class="sheet"><button id="ok">Ok</button></div>', raiz);
    $("#ok").focus();
    assert.equal(p.tecla("F1").defaultPrevented, false);
    assert.equal(p.ativo().id, "ok");
    p.html('<div data-busca><input id="jan"></div>', $(".sheet"));
    p.tecla("F1");
    assert.equal(p.ativo().id, "jan");
    p.ponteiro("pointerover", $("#lado"));
    assert.equal($("#lado").title, "Procurar nas listas (F1)", "o da tela de trás não muda (já dizia)");
    $("#lado").title = "";
    p.ponteiro("pointerover", $("#lado"));
    assert.equal($("#lado").title, "", "com a janela aberta, o F1 é o da janela");
    $(".sheet").remove();
    $("#lado").remove();
    $("#nome").focus();
    assert.equal(p.tecla("F1").defaultPrevented, false, "sem busca nenhuma");
    assert.equal(p.ativo().id, "nome");
  });

  it("o F3 toca no Conversar à vista; com uma janela aberta ou sem ele, nada; a opção pode ser uma função", () => {
    const { p, raiz } = app(`
      <main><button aria-label="Conversar com a IA" id="esc" hidden>c</button><button aria-label="Conversar com a IA" id="conv">c</button><input id="nome"></main>`);
    const l = toques(raiz);
    raiz.querySelector("#nome").focus();
    assert.ok(p.tecla("F3").defaultPrevented, "o F3 do navegador (procurar de novo) não age");
    assert.deepEqual(l, ["conv"], "o que está à vista, também escrevendo num campo");
    for (const mods of [{ shiftKey: true }, { repeat: true }, { ctrlKey: true }]) p.tecla("F3", mods);
    assert.deepEqual(l, ["conv"]);
    p.ponteiro("pointerover", raiz.querySelector("#conv"));
    assert.equal(raiz.querySelector("#conv").title, "Conversar com a IA (F3)");
    p.html('<div class="sheet"><button id="ok">Ok</button></div>', raiz);
    assert.equal(p.tecla("F3").defaultPrevented, false, "com uma janela aberta, nada");
    raiz.querySelector(".sheet").remove();
    raiz.querySelector("#conv").remove();
    assert.equal(p.tecla("F3").defaultPrevented, false, "sem o Conversar à vista (o Usar IA desligado), nada");
    assert.deepEqual(l, ["conv"]);
    let n = 0;
    const f = app("<main></main>", { ...OPCOES, conversar: () => n++ });
    assert.ok(f.p.tecla("F3").defaultPrevented);
    assert.equal(n, 1, "o CorrerIA: a Conversa é uma tela");
    assert.equal(app("<main></main>", { ...OPCOES, conversar: "" }).p.tecla("F3").defaultPrevented, false);
  });

  it("o Ctrl+> abre tudo, o Ctrl+< fecha tudo e o F6 toca no botão: o da janela, o do cartão do foco ou o primeiro da tela", () => {
    const { p, raiz, $ } = app(`
      <aside class="side"><button class="dobrar-tudo" id="lado" data-estado="fechar">Fechar tudo</button></aside>
      <main>
        <button class="dobrar-tudo" id="oculto" hidden>Abrir tudo</button>
        <button class="dobrar-tudo" id="tela" data-estado="fechar">Fechar tudo</button>
        <section class="panel"><input id="campo"><button class="dobrar-tudo" id="cartao" data-estado="abrir">Abrir tudo</button></section>
      </main>`);
    const pedidos = [];
    window.dobrarTudo = { alternar: (b, quer) => pedidos.push([b.id, quer]) };
    const l = toques(raiz);
    const ev = p.tecla(">", { ctrlKey: true, shiftKey: true, code: "Period" });
    assert.ok(ev.defaultPrevented);
    assert.deepEqual(pedidos, [["tela", "abrir"]], "sem foco num cartão: o primeiro da tela, não o escondido nem o da lateral");
    p.tecla("<", { ctrlKey: true, shiftKey: true, code: "Comma" });
    p.tecla(",", { metaKey: true, code: "Comma" });
    assert.deepEqual(pedidos.slice(1), [["tela", "fechar"], ["tela", "fechar"]], "com o Shift ou sem ele, e o ⌘ do Mac");
    $("#campo").focus();
    p.tecla(".", { ctrlKey: true, code: "Period" });
    assert.deepEqual(pedidos.at(-1), ["cartao", "abrir"], "o do cartão onde está o foco");
    p.tecla("F6");
    assert.deepEqual(l, ["cartao"], "o F6 faz o que o botão diz");
    for (const mods of [{ shiftKey: true }, { repeat: true }]) p.tecla("F6", mods);
    p.tecla(">", { ctrlKey: true, repeat: true, code: "Period" });
    p.tecla("c", { ctrlKey: true, code: "KeyC" });
    assert.equal(pedidos.length, 4, "repetido ou outra tecla com o Ctrl, nada");
    p.ponteiro("pointerover", $("#cartao"));
    assert.equal($("#cartao").title, "Abrir tudo (F6 ou Ctrl+>)");
    // a janela: só o dela
    p.html('<div class="sheet"><div class="dobrar-linha"><button class="dobrar-tudo" id="jan" data-estado="fechar">Fechar tudo</button></div><button id="ok">Ok</button></div>', raiz);
    $("#ok").focus();
    p.tecla("<", { ctrlKey: true, code: "Comma" });
    assert.deepEqual(pedidos.at(-1), ["jan", "fechar"]);
    p.ponteiro("pointerover", $("#jan"));
    assert.equal($("#jan").title, "Fechar tudo (F6 ou Ctrl+<)");
    $("#jan").remove();
    assert.equal(p.tecla("F6").defaultPrevented, false, "a janela sem o botão: nada (o da tela de trás fica)");
    assert.equal(p.tecla(">", { ctrlKey: true, code: "Period" }).defaultPrevented, false);
    delete window.dobrarTudo;
    raiz.querySelector(".sheet").remove();
    assert.equal(p.tecla(">", { ctrlKey: true, code: "Period" }).defaultPrevented, false, "sem o dobrartudo.js, nada");
  });

  it("no computador, o clique numa aba põe o foco no Procurar da tela nova (não no da lateral); no celular, nunca", async () => {
    const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
    const { p, raiz, $ } = app(`
      <aside class="side"><input id="lado" type="search"><button class="side-link" data-caminho="/buscar" id="aba"><span id="dentro">Buscar</span></button></aside>
      <main id="tela"><div class="seg more-tabs" role="tablist"><button role="tab" id="t2">Dados</button></div><button class="tab fab" id="mais" data-caminho="/novo">+</button><button id="outro">Ok</button></main>`);
    p.evento("click", $("#dentro"), { detail: 1 });
    p.html('<input id="busca" type="search">', $("#tela"));
    await espera(80);
    assert.equal(p.ativo().id, "busca", "a tela chega depois: espera por ela");
    $("#outro").focus();
    p.evento("click", $("#t2"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().id, "outro", "a pessoa já está em outro botão: fica");
    $("#outro").blur();
    p.evento("click", $("#t2"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().id, "busca", "as abas das Configurações também");
    $("#busca").blur();
    p.evento("click", $("#aba"));
    p.evento("click", $("#mais"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().localName, "body", "o Enter numa aba (sem o detail) e o Adicionar não mexem no foco");
    p.html('<div class="sheet"><button role="tab" id="tj">Aba</button></div>', raiz);
    p.evento("click", $("#tj"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().localName, "body", "com uma janela aberta, nada");
    raiz.querySelector(".sheet").remove();
    $("#busca").remove();
    p.evento("click", $("#aba"), { detail: 1 });
    await espera(700);
    assert.equal(p.ativo().localName, "body", "a tela sem Procurar: o da barra lateral não conta");
    const cel = app('<nav class="side"><button data-caminho="/buscar" id="a">Buscar</button></nav><main><input id="b" type="search"></main>', OPCOES, { celular: true });
    cel.p.evento("click", cel.$("#a"), { detail: 1 });
    await espera(80);
    assert.equal(cel.p.ativo().localName, "body", "no celular o teclado abriria");
  });

  it("sem a raiz do app (antes do primeiro desenho), o F1, o F3, o F6, o Ctrl+> e o clique numa aba não fazem nada", async () => {
    const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
    const { p, $ } = app(
      '<main><input id="b" type="search"><button aria-label="Conversar com a IA" id="c">c</button><button class="dobrar-tudo" id="d">Abrir tudo</button><button role="tab" id="t">Aba</button></main>',
      { ...OPCOES, raiz: () => null },
    );
    window.dobrarTudo = { alternar: () => assert.fail("sem a raiz, nada") };
    for (const [k, m] of [["F1"], ["F3"], ["F6"], [">", { ctrlKey: true, code: "Period" }]]) assert.equal(p.tecla(k, m).defaultPrevented, false, k);
    delete window.dobrarTudo;
    p.evento("click", $("#t"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().localName, "body");
  });

  it("o F3 como função: passando o mouse, nenhum botão diz o F3", () => {
    const { p, $ } = app('<main><button aria-label="Conversar com a IA" id="c">c</button></main>', { ...OPCOES, conversar: () => {} });
    p.ponteiro("pointerover", $("#c"));
    assert.equal($("#c").title, "", "a Conversa é uma tela (o CorrerIA), não um botão");
  });

  it("o F6 com o Abrir tudo só na barra lateral, e o foco num cartão sem ele: o da barra lateral", () => {
    const { p, raiz, $ } = app(`
      <aside class="side"><button class="dobrar-tudo" id="lado" data-estado="abrir">Abrir tudo</button></aside>
      <main><section class="panel"><input id="campo"></section></main>`);
    const l = toques(raiz);
    $("#campo").focus();
    assert.ok(p.tecla("F6").defaultPrevented);
    assert.deepEqual(l, ["lado"]);
  });

  it("o clique numa aba: a que é o Adicionar (a opção adicionar) não mexe no foco; dois cliques seguidos procuram uma vez só", async () => {
    const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
    const p = novaPagina();
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html('<main><input id="busca" type="search"><div role="tablist"><button role="tab" id="a1">Uma</button><button role="tab" id="a2">Outra</button><button role="tab" id="novo">Nova</button></div></main>', raiz);
    let vezes = 0;
    tecladoComputador({ ...OPCOES, adicionar: "#novo", raiz: () => (vezes++, raiz) });
    const $ = (s) => raiz.querySelector(s);
    p.evento("click", $("#novo"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().localName, "body", "a aba do Adicionar abre a janela: o foco fica com ela");
    let v = vezes;
    p.evento("click", $("#a1"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().id, "busca");
    const umClique = vezes - v;
    $("#busca").blur();
    v = vezes;
    p.evento("click", $("#a1"), { detail: 1 });
    p.evento("click", $("#a2"), { detail: 1 });
    await espera(10);
    assert.equal(p.ativo().id, "busca");
    assert.equal(vezes - v, umClique, "o primeiro clique desiste: só o último procura");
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

  it("uma lista marcada sem o campo de busca à vista (um item só) é uma lista comum: o Tab passa por ela", () => {
    const { p, $, raiz, foco } = app(`<div class="sheet"><input type="search" id="q">
      <ul data-resultados><li><div role="button" tabindex="0" id="n">Um</div><button id="x">x</button></li></ul><button id="fim">Fim</button></div>`);
    $("#q").focus();
    p.tecla("Tab");
    assert.equal(foco(), "fim");
    assert.equal($("#n").tabIndex, -1);
    raiz.querySelector("#q").remove();
    p.tecla("Tab");
    assert.equal(foco(), "n");
    assert.equal($("#n").getAttribute("tabindex"), "0", "volta o que era");
    p.tecla("Tab");
    assert.equal(foco(), "x");
    assert.equal($("#x").hasAttribute("tabindex"), false);
    assert.equal($("#x").hasAttribute("data-res"), false);
  });

  it("a busca da barra lateral não vale para a lista da tela", () => {
    const { p, $, foco } = app('<aside><input type="search" id="lado"></aside><ul data-resultados><li><button id="r">Um</button></li></ul>');
    $("#r").focus();
    p.tecla("Tab");
    assert.equal($("#r").tabIndex, 0);
    p.tecla("ArrowUp");
    assert.equal(foco(), "r");
  });

  it("o Adicionar por uma função não ganha a dica; sem janelas, o F4 só toca no verde", () => {
    const { p, $ } = app('<section class="panel"><input id="i"><button class="btn primary" id="azul">Salvar</button></section><button id="mais">+</button>', { adicionar: () => {} });
    p.ponteiro("pointerover", $("#mais"));
    assert.equal($("#mais").title, "");
    $("#i").focus();
    assert.equal(p.tecla("F4").defaultPrevented, false);
  });
});

describe("teclas: fora da tela, o realce da busca e o toque fora da janela", () => {
  it("o data-offscreen segue o content-visibility", () => {
    const { p, raiz } = app("<div></div>");
    const card = p.html('<section class="panel" id="c1"></section>', raiz);
    p.evento("contentvisibilityautostatechange", card, { bubbles: false, skipped: true });
    assert.equal(card.getAttribute("data-offscreen"), "true");
    p.evento("contentvisibilityautostatechange", card, { bubbles: false, skipped: false });
    assert.equal(card.getAttribute("data-offscreen"), "false");
    p.evento("contentvisibilityautostatechange", p.doc, { bubbles: false, skipped: true });
  });

  it("realcarBusca marca o termo sem acento nem maiúscula, fora dos campos, da barra lateral e do alto", () => {
    const { p, raiz, $ } = app('<div id="res"><input id="q" type="search"><p id="t">Ação e outra ação</p><nav id="n">ação</nav><p id="v">  </p></div>');
    const box = $("#res");
    assert.equal(realcarBusca(box, "acao"), 0, "sem o CSS Custom Highlight, nada");
    const sv = { CSS: globalThis.CSS, Highlight: globalThis.Highlight, Range: globalThis.Range };
    const map = new Map();
    const origW = p.doc.createTreeWalker;
    try {
      globalThis.CSS = { highlights: map };
      globalThis.Highlight = class { constructor(...rs) { this.ranges = rs; } };
      globalThis.Range = class { setStart(n, s) { this.n = n; this.s = s; } setEnd(n, e) { this.e = e; } };
      const nodes = [
        { nodeValue: "acao", parentElement: $("#q") },
        { nodeValue: "ação", parentElement: $("#n") },
        { nodeValue: "  ", parentElement: $("#v") },
        { nodeValue: "ac", parentElement: $("#t") },
        { nodeValue: "Ação e outra ação", parentElement: $("#t") },
        { nodeValue: "ação", parentElement: null },
      ];
      p.doc.createTreeWalker = () => { let i = 0; return { nextNode: () => nodes[i++] || null }; };
      assert.equal(realcarBusca(box, "  Acao "), 2);
      assert.equal(map.get("busca-rapida").ranges.length, 2);
      assert.equal(map.get("busca-rapida").ranges[1].s, 13);
      assert.equal(realcarBusca(box, "nada"), 0);
      assert.equal(map.has("busca-rapida"), false, "sem nada achado, o realce sai");
      assert.equal(realcarBusca(box, ""), 0);
      assert.equal(realcarBusca(null, "acao"), 0);
      assert.equal(realcarBusca(box, "acao", "outro"), 2);
      assert.ok(map.has("outro"));
    } finally {
      p.doc.createTreeWalker = origW;
      for (const [k, v] of Object.entries(sv)) if (v === undefined) delete globalThis[k]; else globalThis[k] = v;
    }
  });

  it("ao escrever na busca, espera 150 ms sem tecla e só refaz quando o termo muda; com realce: false, nada", async () => {
    const sv = { CSS: globalThis.CSS, Highlight: globalThis.Highlight, Range: globalThis.Range };
    let vezes = 0;
    try {
      globalThis.CSS = { highlights: { delete() { vezes++; }, set() {} } };
      globalThis.Highlight = class {};
      globalThis.Range = class {};
      const { p, $ } = app('<input id="q" type="search"><input id="outro"><p>Leite</p>');
      p.doc.createTreeWalker = () => ({ nextNode: () => null });
      const q = $("#q");
      q.value = "le";
      p.evento("input", q);
      q.value = "lei";
      p.evento("input", q);
      p.evento("input", $("#outro"));
      assert.equal(vezes, 0, "ainda escrevendo");
      await new Promise((r) => setTimeout(r, 180));
      assert.equal(vezes, 1, "uma vez só, com o último termo");
      p.evento("search", q);
      await new Promise((r) => setTimeout(r, 180));
      assert.equal(vezes, 1, "o mesmo termo não refaz");
      q.value = "";
      p.evento("input", q);
      await new Promise((r) => setTimeout(r, 180));
      assert.equal(vezes, 2);

      const sem = app('<input id="q" type="search">', { ...OPCOES, realce: false });
      sem.p.doc.createTreeWalker = () => ({ nextNode: () => null });
      const q2 = sem.$("#q");
      q2.value = "x";
      sem.p.evento("input", q2);
      await new Promise((r) => setTimeout(r, 180));
      assert.equal(vezes, 2, "o app em Lit marca sozinho");
    } finally {
      for (const [k, v] of Object.entries(sv)) if (v === undefined) delete globalThis[k]; else globalThis[k] = v;
    }
  });

  it("a marca da busca volta quando a tela se desenha de novo, e sai quando o campo esvazia ou some", async () => {
    const sv = { CSS: globalThis.CSS, Highlight: globalThis.Highlight, Range: globalThis.Range };
    let marcado = false, vezes = 0; // vezes: quantas a tela foi marcada ou limpa
    try {
      globalThis.CSS = { highlights: { set() { marcado = true; }, delete() { marcado = false; vezes++; } } };
      globalThis.Highlight = class {};
      globalThis.Range = class { setStart() {} setEnd() {} };
      const { p, raiz, $ } = app('<div id="tela"><input id="q" type="search"><p>Leite</p></div>');
      p.doc.createTreeWalker = () => {
        const ns = [...raiz.querySelectorAll("p")].map((e) => ({ nodeValue: e.textContent, parentElement: e }));
        let i = 0;
        return { nextNode: () => ns[i++] || null };
      };
      const quadro = async () => { await new Promise((r) => setTimeout(r, 0)); p.quadros(); };
      const tela = (h, v) => { $("#tela").remove(); p.html(`<div id="tela">${h}</div>`, raiz); if ($("#q")) $("#q").value = v; };
      $("#q").value = "leite";
      p.evento("input", $("#q"));
      await new Promise((r) => setTimeout(r, 180));
      assert.deepEqual([marcado, vezes], [true, 1]);
      // chega um dado: a lista ganha uma linha
      p.html("<p>Leite de coco</p>", $("#tela"));
      await quadro();
      assert.deepEqual([marcado, vezes], [true, 2], "no quadro seguinte, marcada de novo");
      await quadro();
      assert.deepEqual([marcado, vezes], [true, 2], "sem mudança, nada");
      // a tela inteira de novo: outro campo, com o mesmo id e o termo escrito
      tela('<input id="q" type="search"><p>Leite</p>', "leite");
      await quadro();
      assert.deepEqual([marcado, vezes], [true, 3]);
      // o Limpar esvazia o campo e desenha a tela: a marca sai, e ninguém mais vigia
      tela('<input id="q" type="search"><p>Leite</p><p>Café</p>', "");
      await quadro();
      assert.deepEqual([marcado, vezes], [false, 4]);
      p.html("<p>Pão</p>", $("#tela"));
      await quadro();
      assert.deepEqual([marcado, vezes], [false, 4]);
      // a janela da busca fecha com o termo escrito: a marca sai também
      $("#q").value = "leite";
      p.evento("input", $("#q"));
      await new Promise((r) => setTimeout(r, 180));
      assert.deepEqual([marcado, vezes], [true, 5]);
      tela("<p>Leite</p>");
      await quadro();
      assert.deepEqual([marcado, vezes], [false, 6]);
    } finally {
      for (const [k, v] of Object.entries(sv)) if (v === undefined) delete globalThis[k]; else globalThis[k] = v;
    }
  });

  it("closedby=any onde falta: o toque fora passa pelo cancel (que pode segurar); dentro, nada; com o nativo, nada", () => {
    const { p, raiz } = app("<div></div>");
    const dlg = p.html('<dialog id="dm" closedby="any"></dialog>', raiz);
    dlg.open = true;
    dlg.close = () => { dlg.open = false; };
    dlg.getBoundingClientRect = () => ({ top: 100, left: 100, width: 200, height: 100 });
    p.evento("click", dlg, { clientX: 150, clientY: 150 });
    assert.equal(dlg.open, true, "dentro da janela");
    let segura = true;
    dlg.addEventListener("cancel", (ev) => { if (segura) ev.preventDefault(); });
    p.evento("click", dlg, { clientX: 10, clientY: 10 });
    assert.equal(dlg.open, true, "o cancel segurou: a pergunta de salvar vale");
    segura = false;
    p.evento("click", dlg, { clientX: 10, clientY: 10 });
    assert.equal(dlg.open, false);
    dlg.open = true;
    const ev = p.evento("click", dlg, { clientX: 10, clientY: 10 });
    assert.equal(dlg.open, false);
    void ev;
    const outro = p.html('<dialog id="d2"></dialog>', raiz);
    outro.open = true;
    outro.close = () => { outro.open = false; };
    p.evento("click", outro, { clientX: 1, clientY: 1 });
    assert.equal(outro.open, true, "sem o closedby=any");
    const origDlg = globalThis.HTMLDialogElement;
    try {
      globalThis.HTMLDialogElement = { prototype: { closedBy: "" } };
      dlg.open = true;
      p.evento("click", dlg, { clientX: 10, clientY: 10 });
      assert.equal(dlg.open, true, "o navegador cuida");
    } finally {
      if (origDlg === undefined) delete globalThis.HTMLDialogElement; else globalThis.HTMLDialogElement = origDlg;
    }
  });
});

describe("teclas: o Ir para o começo", () => {
  function comRolagem(fn) {
    const sv = { IO: globalThis.IntersectionObserver, CSS: globalThis.CSS, MM: globalThis.matchMedia, ST: window.scrollTo };
    const io = { cb: null, desligou: 0 };
    globalThis.CSS = { supports: () => false };
    globalThis.IntersectionObserver = class { constructor(cb) { io.cb = cb; } observe() {} disconnect() { io.desligou++; } };
    try {
      return fn(io);
    } finally {
      if (sv.IO === undefined) delete globalThis.IntersectionObserver; else globalThis.IntersectionObserver = sv.IO;
      if (sv.CSS === undefined) delete globalThis.CSS; else globalThis.CSS = sv.CSS;
      globalThis.matchMedia = sv.MM;
      window.scrollTo = sv.ST;
    }
  }

  it("página comum: a barra e o botão de 44 px no body; aparece depois de rolar; o toque sobe e põe o foco no título", () => comRolagem((io) => {
    const p = novaPagina();
    p.html('<main id="view"><h1 id="tit">Agora</h1><p>…</p></main>');
    const parar = tecladoComputador({ raiz: () => document });
    const btn = document.body.querySelector(".mwg-topo");
    assert.ok(btn);
    assert.equal(btn.getAttribute("aria-label"), "Ir para o começo");
    assert.ok(document.body.querySelector(".mwg-prog"));
    const css = document.getElementById("mwg-rolagem-css").textContent;
    assert.match(css, /width:44px;height:44px/);
    assert.doesNotMatch(css.match(/\.mwg-topo\{[^}]*\}/)[0], /transparent/, "o botão sem transparência");
    assert.match(css, /body:has\(dialog\[open\]/, "some com uma janela aberta");
    io.cb([{ isIntersecting: false }]);
    assert.equal(document.documentElement.getAttribute("data-rolado"), "1");
    io.cb([{ isIntersecting: true }]);
    assert.equal(document.documentElement.getAttribute("data-rolado"), "0");
    let subiu = null;
    window.scrollTo = (a) => { subiu = a; };
    globalThis.matchMedia = () => ({ matches: false });
    p.evento("click", btn);
    assert.deepEqual(subiu, { top: 0, behavior: "smooth" });
    assert.equal(p.ativo().id, "tit", "o foco no título da tela");
    assert.equal(document.getElementById("tit").getAttribute("tabindex"), "-1");
    globalThis.matchMedia = () => ({ matches: true });
    p.evento("click", btn);
    assert.deepEqual(subiu, { top: 0, behavior: "auto" });
    assert.equal(tecladoComputador({ raiz: () => document })(), undefined, "uma vez só por página");
    parar();
    assert.equal(document.body.querySelector(".mwg-topo"), null);
    assert.equal(document.getElementById("mwg-rolagem-css"), null);
    assert.ok(io.desligou >= 1);
  }));

  it("sem título, o foco vai para o <main>; o foco que fica no botão escondido não se perde", () => comRolagem(() => {
    const p = novaPagina();
    p.html('<main id="view" tabindex="0"><p>…</p></main><button id="outro">x</button>');
    const parar = tecladoComputador({ raiz: () => document });
    const btn = document.body.querySelector(".mwg-topo");
    window.scrollTo = () => {};
    p.evento("click", btn);
    assert.equal(p.ativo().id, "view");
    assert.equal(document.getElementById("view").getAttribute("tabindex"), "0", "o tabindex do app fica");
    btn.focus();
    p.evento("focusout", btn, { relatedTarget: document.getElementById("outro") });
    assert.equal(p.ativo(), btn, "foi para outro lugar: nada");
    p.evento("focusout", btn, { relatedTarget: null });
    assert.equal(p.ativo().id, "view");
    parar();
  }));

  it("sem <main> nem título, o foco que sobra vai para o body; sem IntersectionObserver, só o CSS", () => comRolagem(() => {
    delete globalThis.IntersectionObserver;
    const p = novaPagina();
    const parar = tecladoComputador({ raiz: () => document });
    const btn = document.body.querySelector(".mwg-topo");
    window.scrollTo = () => {};
    p.evento("click", btn);
    p.evento("focusout", btn, { relatedTarget: null });
    assert.equal(document.documentElement.getAttribute("data-rolado"), null);
    parar();
  }));

  it("app em Lit: dentro do <main> do Shadow DOM, some com a janela aberta (.root:has), o foco no h1 de dentro", () => comRolagem((io) => {
    const p = novaPagina();
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html('<div class="root"><div class="app"><main><h1 id="t2">Listas</h1></main></div></div>', raiz);
    const mainEl = raiz.querySelector("main");
    let subiu = null;
    mainEl.scrollTo = (a) => { subiu = a; };
    const parar = tecladoComputador({ raiz: () => raiz });
    const btn = mainEl.querySelector(".mwg-topo");
    assert.ok(btn);
    assert.equal(document.body.querySelector(".mwg-topo"), null, "nada no body da página");
    const css = raiz.querySelector("#mwg-rolagem-css").textContent;
    assert.match(css, /\.root:has\(\.sheet,\.sair-caixa,dialog\[open\]\) \.mwg-topo/);
    assert.doesNotMatch(css, /:host\(:has/);
    io.cb([{ isIntersecting: false }]);
    assert.equal(mainEl.getAttribute("data-rolado"), "1");
    globalThis.matchMedia = () => ({ matches: false });
    p.evento("click", btn);
    assert.deepEqual(subiu, { top: 0, behavior: "smooth" });
    assert.equal(p.ativo().id, "t2");
    parar();
    assert.equal(mainEl.querySelector(".mwg-topo"), null);
    assert.equal(raiz.querySelector("#mwg-rolagem-css"), null);
  }));

  it("na Conversa (data-rolagem=\"fim\"), o Ir para o fim: a seta para baixo, só longe do fim, acima da caixa de escrever", () => comRolagem(() => {
    const p = novaPagina();
    p.html('<main id="view"><h1 id="tit">Conversa</h1></main>');
    const parar = tecladoComputador({ raiz: () => document });
    const btn = document.body.querySelector(".mwg-topo");
    const html = document.documentElement;
    const css = document.getElementById("mwg-rolagem-css").textContent;
    assert.match(css, /html\[data-rolagem-modo='fim'\]:not\(\[data-longe='1'\]\) \.mwg-topo\{visibility:hidden/, "perto do fim, escondido");
    assert.match(css, /html\[data-rolagem-modo='fim'\]\[data-longe='1'\] \.mwg-topo\{visibility:visible/);
    assert.match(css, /left:calc\(var\(--mwg-fim-x,50%\) - 22px\);right:auto;bottom:var\(--mwg-fim-y,24px\)/);
    p.quadros();
    assert.equal(html.getAttribute("data-rolagem-modo"), null, "fora da Conversa, o de sempre");
    assert.equal(btn.getAttribute("aria-label"), "Ir para o começo");
    // a Conversa chega (a tela desenhada de novo): a lista e a caixa de escrever
    const lista = p.html('<div id="ch-lista" data-rolagem="fim" pos="100 80 600 2000"></div>', document.getElementById("view"));
    p.html('<div class="ch-pe" data-rolagem-pe pos="0 680 1280 120"></div>');
    html.scrollHeight = 3000;
    window.scrollY = 2200;
    window.innerHeight = 800;
    p.evento("scroll", window);
    p.quadros();
    assert.equal(html.getAttribute("data-rolagem-modo"), "fim");
    assert.equal(btn.getAttribute("aria-label"), "Ir para o fim");
    assert.equal(btn.getAttribute("title"), "Ir para o fim");
    assert.equal(btn.querySelector("path").getAttribute("d"), "M12 5v14M19 12l-7 7-7-7", "a seta para baixo");
    assert.equal(html.getAttribute("data-longe"), "0", "no fim: escondido");
    assert.equal(btn.style.getPropertyValue("--mwg-fim-x"), "400px", "no meio da lista");
    assert.equal(btn.style.getPropertyValue("--mwg-fim-y"), "132px", "12 px acima da caixa de escrever");
    // a pessoa sobe
    window.scrollY = 1000;
    p.evento("scroll", window);
    p.quadros();
    assert.equal(html.getAttribute("data-longe"), "1");
    let foi = null;
    window.scrollTo = (a) => { foi = a; };
    globalThis.matchMedia = () => ({ matches: false });
    p.evento("click", btn);
    assert.deepEqual(foi, { top: 3000, behavior: "smooth" }, "vai até o fim");
    assert.equal(p.ativo(), lista, "o foco na lista, não no título");
    // sem a caixa de escrever, 24 px do fundo; a Conversa sai, o de sempre volta
    document.querySelector(".ch-pe").remove();
    p.evento("resize", window);
    p.quadros();
    assert.equal(btn.style.getPropertyValue("--mwg-fim-y"), "24px");
    lista.remove();
    p.evento("resize", window);
    p.quadros();
    assert.equal(html.getAttribute("data-rolagem-modo"), null);
    assert.equal(html.getAttribute("data-longe"), null);
    assert.equal(btn.getAttribute("aria-label"), "Ir para o começo");
    assert.equal(btn.querySelector("path").getAttribute("d"), "M12 19V5M5 12l7-7 7 7");
    p.html('<div data-rolagem="fim" pos="0 0 10 10"></div>');
    p.evento("resize", window);
    p.quadros();
    assert.equal(html.getAttribute("data-rolagem-modo"), "fim");
    parar();
    assert.equal(html.getAttribute("data-rolagem-modo"), null, "o desligar limpa");
  }));

  it("a lista da Conversa que rola dentro dela (o CorrerIA no computador): o longe e o Ir para o fim são dela", () => comRolagem(() => {
    const p = novaPagina();
    p.html('<main id="view"><div id="ch-lista" data-rolagem="fim" style="overflow-y: auto" pos="300 0 700 600"></div></main>');
    const lista = document.getElementById("ch-lista");
    Object.assign(lista, { scrollHeight: 3000, clientHeight: 600, scrollTop: 2400 });
    const parar = tecladoComputador({ raiz: () => document });
    const btn = document.body.querySelector(".mwg-topo");
    const html = document.documentElement;
    html.scrollHeight = 800;
    window.scrollY = 0;
    p.quadros();
    assert.equal(html.getAttribute("data-longe"), "0", "no fim da lista (a página não rola)");
    lista.scrollTop = 900;
    p.evento("scroll", lista, { bubbles: false }); // não sobe: a captura no documento pega
    p.quadros();
    assert.equal(html.getAttribute("data-longe"), "1");
    let foi = null;
    lista.scrollTo = (a) => { foi = a; };
    globalThis.matchMedia = () => ({ matches: false });
    p.evento("click", btn);
    assert.deepEqual(foi, { top: 3000, behavior: "smooth" }, "a lista vai até o fim, não a página");
    // sem a rolagem de dentro (overflow visível), a da página
    lista.style.overflowY = "visible";
    p.evento("resize", window);
    p.quadros();
    assert.equal(html.getAttribute("data-longe"), "0", "a página está no fim");
    parar();
  }));

  it("na Conversa dentro do <main> do Lit, a rolagem é a do <main>; sem requestAnimationFrame, na hora", () => comRolagem(() => {
    const p = novaPagina();
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html('<div class="root"><main><div data-rolagem="fim" pos="0 0 390 900"></div></main></div>', raiz);
    const mainEl = raiz.querySelector("main");
    mainEl.scrollHeight = 2000;
    mainEl.clientHeight = 700;
    mainEl.scrollTop = 1300;
    const raf = globalThis.requestAnimationFrame;
    delete globalThis.requestAnimationFrame;
    try {
      const parar = tecladoComputador({ raiz: () => raiz });
      const btn = mainEl.querySelector(".mwg-topo");
      assert.equal(mainEl.getAttribute("data-rolagem-modo"), "fim");
      assert.equal(mainEl.getAttribute("data-longe"), "0");
      mainEl.scrollTop = 200;
      p.evento("scroll", mainEl);
      assert.equal(mainEl.getAttribute("data-longe"), "1");
      assert.match(raiz.querySelector("#mwg-rolagem-css").textContent, /main\[data-rolagem-modo='fim'\]\[data-longe='1'\] \.mwg-topo/);
      p.evento("click", btn);
      assert.equal(mainEl.scrollTop, 2000);
      parar();
    } finally {
      globalThis.requestAnimationFrame = raf;
    }
  }));

  it("app em Lit: o <main> que chega depois (sem o Home Assistant ainda) ou que é trocado ganha o botão", async () => {
    const sv = { IO: globalThis.IntersectionObserver, CSS: globalThis.CSS };
    globalThis.CSS = { supports: () => false };
    globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
    const vez = () => new Promise((r) => setTimeout(r, 0));
    try {
      const p = novaPagina();
      const host = p.html("<app-teste></app-teste>");
      const raiz = host.attachShadow({ mode: "open" });
      const parar = tecladoComputador({ raiz: () => raiz });
      assert.equal(raiz.querySelector(".mwg-topo"), null, "sem o <main>, nada ainda");
      p.html('<div class="root"><main id="m1"><p>Abrindo…</p></main></div>', raiz);
      await vez();
      assert.ok(raiz.querySelector("#m1 > .mwg-topo"), "o <main> chegou: o botão nele");
      raiz.querySelector(".root").remove();
      p.html('<div class="root"><main id="m2"><h1>Agora</h1></main></div>', raiz);
      await vez();
      assert.ok(raiz.querySelector("#m2 > .mwg-topo"), "o <main> novo: o botão foi junto");
      assert.equal(raiz.querySelectorAll(".mwg-topo").length, 1);
      assert.equal(raiz.querySelectorAll("#mwg-rolagem-css").length, 1, "o estilo uma vez só");
      p.html("<p>mais</p>", raiz.querySelector("#m2"));
      await vez();
      assert.equal(raiz.querySelectorAll(".mwg-topo").length, 1, "o mesmo <main>: nada muda");
      assert.equal(raiz.querySelector("#m2").children[0].className, "mwg-prog", "no começo do <main>, antes do que o Lit desenha");
      // o Lit troca a tela e limpa o <main> depois da marca dele (o botão e a barra iam junto)
      for (const el of raiz.querySelectorAll("#m2 > .mwg-topo, #m2 > .mwg-prog, #m2 > .mwg-sentinela")) el.remove();
      p.evento("resize", window);
      p.quadros();
      assert.deepEqual([...raiz.querySelector("#m2").children].slice(0, 3).map((x) => x.className), ["mwg-prog", "mwg-sentinela", "mwg-topo"], "voltam para o começo do <main>");
      raiz.querySelector(".root").remove();
      await vez();
      assert.equal(raiz.querySelector("#mwg-rolagem-css"), null, "sem <main>, sem o estilo");
      p.html('<div class="root"><main id="m3"></main></div>', raiz);
      await vez();
      parar();
      assert.equal(raiz.querySelector(".mwg-topo"), null);
      assert.equal(raiz.querySelector("#mwg-rolagem-css"), null);
    } finally {
      if (sv.IO === undefined) delete globalThis.IntersectionObserver; else globalThis.IntersectionObserver = sv.IO;
      if (sv.CSS === undefined) delete globalThis.CSS; else globalThis.CSS = sv.CSS;
    }
  });

  it("app em Lit sem o <main> ainda: nada, e o desligar não quebra", () => comRolagem(() => {
    const p = novaPagina();
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    const parar = tecladoComputador({ raiz: () => raiz });
    assert.equal(raiz.querySelector(".mwg-topo"), null);
    parar();
  }));
  it("o lugar embaixo (o dono: \"bem no finalzinho\"): no Lit, 12 px acima da barra de baixo; sem barra, o de sempre", () => comRolagem(() => {
    const p = novaPagina();
    const host = p.html("<app-teste></app-teste>");
    const raiz = host.attachShadow({ mode: "open" });
    p.html('<div class="root"><div class="app"><main pos="0 0 390 740"><h1>Listas</h1></main></div></div>', raiz);
    p.win.innerHeight = 800;
    const parar = tecladoComputador({ raiz: () => raiz });
    p.quadros();
    const mainEl = raiz.querySelector("main");
    const btn = mainEl.querySelector(".mwg-topo");
    assert.equal(btn.style.getPropertyValue("--mwg-baixo"), "72px", "a barra de 60 px e mais 12");
    const css = raiz.querySelector("#mwg-rolagem-css").textContent;
    assert.match(css, /bottom:var\(--mwg-baixo,calc\(16px \+ env\(safe-area-inset-bottom,0px\)\)\)/, "sem barra, 16 px do fim");
    assert.doesNotMatch(css, /78px/, "nada do lugar fixo de antes");
    mainEl.getBoundingClientRect = () => {
      throw new Error("não");
    };
    p.evento("resize", p.win);
    p.quadros();
    assert.equal(btn.style.getPropertyValue("--mwg-baixo"), "72px", "a conta que dá erro: o botão fica onde estava");
    delete mainEl.getBoundingClientRect;
    mainEl.setAttribute("pos", "0 0 390 800");
    p.evento("resize", p.win);
    p.quadros();
    assert.equal(btn.style.getPropertyValue("--mwg-baixo"), "", "o <main> até o fim da tela: sem barra");
    parar();
  }));
});
