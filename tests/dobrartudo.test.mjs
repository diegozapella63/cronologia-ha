// O Abrir tudo e o Fechar tudo (frontend/src/dobrartudo.js, igual em todos os apps; o PADROES.md, «Abrir tudo e Fechar
// tudo»), numa página de mentira (tests/_pagina.mjs) com o app num Shadow DOM. O dono: "Em todas as telas de
// configurações, algum atalho para expandir e retrair TUDO"; "faltou o abrir tudo e fechar tudo dentro das telas de
// cadastro"; "vale para todas as abas e não só a aba selecionada"; "o tab nunca deve focar nestes caras".
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina } from "./_pagina.mjs";

novaPagina();
await import("../frontend/src/dobrartudo.js");
const { dobrarTudo } = window;
const tique = () => new Promise((r) => setTimeout(r, 0));

/** O app: o HTML num Shadow DOM; o toque num título fecha ou abre (como o _toggleFold), e cada toque fica contado. */
function app(html, opcoes) {
  const p = novaPagina();
  const host = p.html("<app-teste></app-teste>");
  const raiz = host.attachShadow({ mode: "open" });
  p.html(html, raiz);
  const toques = [];
  raiz.addEventListener("click", (e) => {
    const h = e.target.closest && e.target.closest("[aria-expanded]");
    if (!h || h.classList.contains("dobrar-tudo")) return;
    toques.push(h.textContent.trim());
    h.setAttribute("aria-expanded", h.getAttribute("aria-expanded") === "false" ? "true" : "false");
  });
  dobrarTudo.observar(raiz, opcoes);
  p.quadros();
  const $ = (s) => raiz.querySelector(s);
  const abertos = () => raiz.querySelectorAll("[aria-expanded]").filter((h) => !h.classList.contains("dobrar-tudo") && h.getAttribute("aria-expanded") !== "false").map((h) => h.textContent.trim());
  return { p, raiz, $, toques, abertos };
}
const rotulo = (b) => b.textContent.trim();

const CONFIG = `
  <div class="page">
    <div class="busca-linha"><input type="search"><button class="dobrar-tudo" data-cabecas=".panel > .fold-head" data-escopo=".page" hidden></button></div>
    <section class="panel"><div class="fold-head" aria-expanded="true">Integrações</div><p>…</p></section>
    <section class="panel"><div class="fold-head" aria-expanded="false">Dados</div></section>
    <section class="panel"><div class="fold-head" aria-expanded="true">Aparência</div></section>
    <section class="panel" hidden><div class="fold-head" aria-expanded="true">Escondido</div></section>
  </div>
  <section class="panel"><div class="fold-head" aria-expanded="true">Fora da tela</div></section>`;

describe("dobrartudo: o rótulo", () => {
  it("com algum aberto, «Fechar tudo»; o ícone, o nome no title e fora do Tab", () => {
    const { $ } = app(CONFIG);
    const b = $(".dobrar-tudo");
    assert.equal(b.hidden, false);
    assert.equal(rotulo(b), "Fechar tudo");
    assert.equal(b.title, "Fechar tudo");
    assert.equal(b.getAttribute("data-estado"), "fechar");
    assert.ok(b.querySelector("svg.dt-ic"), "o ícone");
    assert.equal(b.getAttribute("tabindex"), "-1", "o Tab não para nele");
    assert.equal(b.tabIndex, -1);
  });

  // o dono: "se tem expandir, o abrir tudo e fechar DEVE APARECER SEMPRE"
  it("com todos fechados, «Abrir tudo»; com um título à vista, já aparece; data-min=2 pede dois", () => {
    const fechados = app(CONFIG.replace(/aria-expanded="true"/g, 'aria-expanded="false"'));
    assert.equal(rotulo(fechados.$(".dobrar-tudo")), "Abrir tudo");
    assert.equal(fechados.$(".dobrar-tudo").getAttribute("data-estado"), "abrir");
    const um = `<button class="dobrar-tudo" data-cabecas=".grp-h"></button><button class="dobrar-tudo" id="min" data-cabecas=".grp-h" data-min="2"></button>
      <div class="grp-h" aria-expanded="true">Cozinha</div><div class="grp-h" aria-expanded="true" hidden>Sala</div>`;
    const { p, $, abertos } = app(um);
    assert.equal($(".dobrar-tudo").hidden, false, "um título só: já aparece");
    assert.equal($("#min").hidden, true, "data-min=2: com um, escondido");
    p.evento("click", $(".dobrar-tudo"));
    assert.deepEqual(abertos(), ["Sala"], "o escondido fica como está");
  });

  it("sem data-cabecas, todo título com aria-expanded (menos o próprio botão); o escopo que não existe é a tela toda", () => {
    const { $ } = app(`<button class="dobrar-tudo" aria-expanded="false" data-escopo=".nao-existe"></button>
      <div aria-expanded="false">Um</div><div aria-expanded="false">Dois</div>`);
    assert.equal(rotulo($(".dobrar-tudo")), "Abrir tudo", "o botão não conta como um título aberto");
    const longe = app('<button class="dobrar-tudo" data-escopo="^.grupo"></button><div aria-expanded="true">Um</div><div aria-expanded="true">Dois</div>');
    assert.equal(longe.$(".dobrar-tudo").hidden, true, "«^»: nenhum em volta do botão");
  });

  it("a pessoa fecha um título: o rótulo muda no quadro seguinte (o MutationObserver), um quadro só para várias mudanças", async () => {
    const { p, $ } = app(CONFIG);
    let quadros = 0;
    const raf = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = (fn) => (quadros++, raf(fn));
    $(".panel .fold-head").click();
    await tique();
    [...$(".page").querySelectorAll(".fold-head")][2].click();
    await tique();
    assert.equal(quadros, 1, "o quadro já pedido serve");
    assert.equal(rotulo($(".dobrar-tudo")), "Fechar tudo", "antes do quadro, como estava");
    p.quadros();
    assert.equal(rotulo($(".dobrar-tudo")), "Abrir tudo");
  });
});

describe("dobrartudo: o toque", () => {
  it("fecha cada título aberto do escopo (uma vez cada) e vira «Abrir tudo»; de novo, abre todos", async () => {
    const { p, $, toques, abertos } = app(CONFIG);
    const ev = p.evento("click", $(".dobrar-tudo"));
    assert.ok(ev.defaultPrevented);
    assert.deepEqual(toques, ["Integrações", "Aparência"], "o fechado, o escondido e o de fora da .page ficam");
    assert.deepEqual(abertos(), ["Escondido", "Fora da tela"]);
    assert.equal(rotulo($(".dobrar-tudo")), "Abrir tudo");
    p.evento("click", $(".dobrar-tudo .dt-l"));
    assert.deepEqual(toques.slice(2), ["Integrações", "Dados", "Aparência"]);
    assert.equal(rotulo($(".dobrar-tudo")), "Fechar tudo");
    await new Promise((r) => setTimeout(r, 100)); // e o rótulo de novo, depois de o app desenhar
    assert.equal(rotulo($(".dobrar-tudo")), "Fechar tudo");
  });

  it("alternar(b, quer): o Ctrl+> abre os fechados e o Ctrl+< fecha os abertos, pelo que se quer e não pelo rótulo", async () => {
    const { $, toques, abertos } = app(CONFIG);
    assert.equal(rotulo($(".dobrar-tudo")), "Fechar tudo");
    await dobrarTudo.alternar($(".dobrar-tudo"), "abrir");
    assert.deepEqual(toques, ["Dados"], "com algum aberto, o «abrir» abre o fechado (o toque fecharia)");
    assert.deepEqual(abertos(), ["Integrações", "Dados", "Aparência", "Escondido", "Fora da tela"]);
    await dobrarTudo.alternar($(".dobrar-tudo"), "abrir");
    assert.deepEqual(toques, ["Dados"], "tudo aberto: nada a fazer");
    await dobrarTudo.alternar($(".dobrar-tudo"), "fechar");
    assert.deepEqual(toques.slice(1), ["Integrações", "Dados", "Aparência"]);
    assert.equal(rotulo($(".dobrar-tudo")), "Abrir tudo");
  });

  it("um toque fora do botão (ou na própria raiz) não faz nada", () => {
    const { p, raiz, toques } = app(CONFIG);
    p.evento("click", raiz.querySelector("p"));
    raiz.dispatchEvent(new CustomEvent("click"));
    assert.deepEqual(toques, []);
  });

  it("observar duas vezes a mesma raiz não liga o toque duas vezes; sem raiz, nada", () => {
    const { p, raiz, $, abertos } = app(CONFIG);
    dobrarTudo.observar(raiz);
    p.evento("click", $(".dobrar-tudo"));
    assert.deepEqual(abertos(), ["Escondido", "Fora da tela"], "fechou uma vez (duas abririam de novo)");
    dobrarTudo.observar(null);
    dobrarTudo.rotular(null);
    dobrarTudo.rotular({});
  });

  it("data-todas: o app desenha as outras abas antes (detail.espera) e volta depois; fecha os cartões de todas", async () => {
    const { p, raiz, $, abertos } = app(`
      <div class="page"><div class="busca-linha"><button class="dobrar-tudo" data-todas data-cabecas=".panel > .fold-head" data-escopo=".page"></button></div>
        <section class="panel"><div class="fold-head" aria-expanded="true">IA</div></section>
        <section class="panel"><div class="fold-head" aria-expanded="true">Falar</div></section>
        <section class="panel outra" hidden><div class="fold-head" aria-expanded="true">Tema</div></section>
        <section class="panel outra" hidden><div class="fold-head" aria-expanded="false">Cor</div></section>
      </div>`);
    const avisos = [];
    raiz.addEventListener("dobrartudo-todas", (e) => {
      avisos.push(e.detail.liga);
      e.detail.espera = tique().then(() => raiz.querySelectorAll(".outra").forEach((s) => (s.hidden = !e.detail.liga)));
    });
    await dobrarTudo.alternar($(".dobrar-tudo")); // o mesmo do toque, esperando o fim
    assert.deepEqual(avisos, [true, false]);
    assert.deepEqual(abertos(), [], "as abas que não estavam à vista também");
    assert.ok(raiz.querySelectorAll(".outra").every((s) => s.hidden), "e voltam a ficar escondidas");
    assert.equal(rotulo($(".dobrar-tudo")), "Abrir tudo");
  });

  it("data-todas num app que não responde: só o que está à vista", async () => {
    const { p, $, abertos } = app(`<div class="page"><button class="dobrar-tudo" data-todas data-escopo=".page"></button>
      <div aria-expanded="true">Um</div><div aria-expanded="true">Dois</div><div aria-expanded="true" hidden>Três</div></div>`);
    await dobrarTudo.alternar($(".dobrar-tudo"));
    assert.deepEqual(abertos(), ["Três"]);
  });
});

describe("dobrartudo: as janelas", () => {
  const REGRA = { janelas: [{ janela: ".sheet", cabeca: ".sheet-head", cabecas: ".field.dobravel > [aria-expanded]" }] };
  const campos = (...nomes) => nomes.map((n) => `<div class="field dobravel"><span class="flabel" aria-expanded="true">${n}</span><div class="chip-row"><button>A</button></div></div>`).join("");
  const X = '<button class="x" aria-label="Fechar">x</button>';

  // o dono, com as duas linhas no alto de uma janela (a do cabeçalho e a fina do botão): "gostei da ideia 1, pode seguir"
  it("o botão no cabeçalho de cada janela, antes do X, já com um campo que fecha; sem a linha fina", () => {
    const { $, raiz } = app(`
      <div class="sheet" id="nova"><div class="sheet-head"><h2>Nova tarefa</h2>${X}</div>${campos("Onde", "Prazo")}</div>
      <div class="sheet" id="um"><div class="sheet-head"><h2>Um campo</h2>${X}</div>${campos("Onde")}</div>`, REGRA);
    const cab = $("#nova .sheet-head");
    const b = cab.querySelector(".dobrar-tudo");
    assert.ok(b.classList.contains("dt-cab"));
    assert.equal(b.nextElementSibling, cab.querySelector(".x"), "logo antes do X");
    assert.equal(b.getAttribute("data-escopo"), "^.sheet");
    assert.equal(b.getAttribute("data-cabecas"), ".field.dobravel > [aria-expanded]");
    assert.equal(b.type, "button");
    assert.equal(b.tabIndex, -1);
    assert.equal(rotulo(b), "Fechar tudo");
    assert.equal(b.getAttribute("aria-label"), "Fechar tudo", "só o ícone numa tela estreita: o nome no aria-label");
    assert.equal($("#um .dobrar-tudo").hidden, false, "um campo só: o botão aparece");
    assert.equal(raiz.querySelectorAll(".dt-janela").length, 0, "nenhuma linha fina");
  });

  it("um cabeçalho sem o X: o botão no fim dele", () => {
    const { $ } = app(`<div class="sheet"><div class="sheet-head"><h2>Nova</h2><span>3</span></div>${campos("Onde", "Prazo")}</div>`, REGRA);
    const cab = $(".sheet-head");
    assert.equal(cab.children[cab.children.length - 1].className, "dobrar-tudo dt-cab");
  });

  it("o toque fecha só os campos da janela do botão", () => {
    const { p, $, abertos } = app(`
      <div class="sheet" id="a"><div class="sheet-head">A${X}</div>${campos("Onde", "Prazo")}</div>
      <div class="sheet" id="b"><div class="sheet-head">B${X}</div>${campos("Quem", "Cor")}</div>`, REGRA);
    p.evento("click", $("#b .dobrar-tudo"));
    assert.deepEqual(abertos(), ["Onde", "Prazo"]);
    assert.equal(rotulo($("#b .dobrar-tudo")), "Abrir tudo");
    assert.equal(rotulo($("#a .dobrar-tudo")), "Fechar tudo");
  });

  it("o cabeçalho ao lado da janela (topo): o botão nele, e o toque acha a janela no mesmo pai", () => {
    const { p, $, abertos } = app(`
      <div class="dlg" id="d1"><div class="dlg-h"><h2>Item</h2>${X}</div><form class="dlg-b">${campos("Onde", "Prazo")}</form></div>
      <div class="dlg" id="d2"><div class="dlg-h"><h2>Outro</h2>${X}</div><form class="dlg-b">${campos("Quem", "Cor")}</form></div>`,
      { janelas: [{ janela: ".dlg-b", topo: ".dlg-h", cabecas: ".field.dobravel > [aria-expanded]" }] });
    const b = $("#d2 .dlg-h .dobrar-tudo");
    assert.equal(b.getAttribute("data-escopo"), "^.dlg-b");
    assert.equal($("#d2 .dlg-b .dobrar-tudo"), null, "nada dentro do corpo");
    p.evento("click", b);
    assert.deepEqual(abertos(), ["Onde", "Prazo"], "só a janela do botão");
    assert.equal(rotulo(b), "Abrir tudo");
  });

  it("a janela com data-sem-dobrar ou com o botão dela fica como está; sem o título, a linha vai no começo", () => {
    const { $ } = app(`
      <div class="sheet" id="sem" data-sem-dobrar><div class="sheet-head">Sem${X}</div>${campos("Um", "Dois")}</div>
      <div class="sheet" id="dela"><div class="sheet-head">Dela${X}</div><div class="dobrar-linha"><button class="dobrar-tudo" data-escopo="^.sheet" data-cabecas=".flabel"></button></div>${campos("Um", "Dois")}</div>
      <div class="sheet" id="nocab"><div class="sheet-head">No cabeçalho<button class="dobrar-tudo" data-escopo="^.sheet" data-cabecas=".flabel"></button>${X}</div>${campos("Um", "Dois")}</div>
      <div class="sheet" id="solta">${campos("Um", "Dois")}</div>`, REGRA);
    assert.equal($("#sem .dobrar-tudo"), null);
    assert.equal($("#dela").querySelectorAll(".dobrar-tudo").length, 1);
    assert.equal($("#dela .dt-cab"), null);
    assert.equal($("#nocab").querySelectorAll(".dobrar-tudo").length, 1, "o botão que o app pôs no cabeçalho: nenhum outro");
    assert.ok($("#solta").firstElementChild.classList.contains("dt-janela"));
  });

  it("o app desenha a janela de novo: o botão volta para o cabeçalho, um só; a linha de antes sai", async () => {
    const { p, $ } = app(`<div class="sheet" id="j"><div class="sheet-head">Nova${X}</div><div class="dobrar-linha dt-janela"><button class="dobrar-tudo"></button></div>${campos("Onde", "Prazo")}</div>
      <div class="sheet" id="solta">${campos("Um", "Dois")}</div>`, REGRA);
    assert.equal($("#j .dt-janela"), null, "a linha fina de antes saiu");
    $("#j .sheet-head").innerHTML = `Nova de novo${X}`;
    const linha = $("#solta .dt-janela");
    $("#solta").appendChild(linha); // a linha da janela sem título, fora do lugar, continua dela
    await tique();
    p.quadros();
    assert.equal($("#j").querySelectorAll(".dobrar-tudo").length, 1);
    assert.ok($("#j .sheet-head .dobrar-tudo.dt-cab"));
    // o botão que foi parar fora do cabeçalho sai, e o cabeçalho ganha um
    $("#j").appendChild($("#j .dt-cab"));
    await tique();
    p.quadros();
    assert.equal($("#j").querySelectorAll(".dobrar-tudo").length, 1);
    assert.equal($("#j .dt-cab").parentElement, $("#j .sheet-head"));
    assert.equal($("#solta").querySelectorAll(".dt-janela").length, 1);
    assert.equal($("#solta .dt-janela"), linha);
  });

  it("a linha de uma janela sem título que foi parar dentro de outra coisa: sai, e a janela ganha uma no começo", async () => {
    const { p, $ } = app(`<div class="sheet" id="solta">${campos("Um", "Dois")}<div class="fundo"></div></div>`, REGRA);
    const linha = $("#solta .dt-janela");
    $("#solta .fundo").appendChild(linha);
    await tique();
    p.quadros();
    assert.equal(linha.isConnected, false);
    assert.ok($("#solta").firstElementChild.classList.contains("dt-janela"));
    assert.equal($("#solta").querySelectorAll(".dt-janela").length, 1);
  });

  it("uma janela que o app desenha de novo a cada toque: a janela é achada de novo pela posição", async () => {
    const { p, raiz, $, abertos } = app(`<div class="sheet" id="fixa"><div class="sheet-head">Fixa${X}</div>${campos("Fixo 1", "Fixo 2")}</div><div id="lugar"></div>`, REGRA);
    const estado = { Onde: true, Prazo: true, Quando: false, Quem: true };
    const desenhar = () => {
      $("#lugar").innerHTML = `<div class="sheet"><div class="sheet-head">Nova${X}</div>${Object.entries(estado)
        .map(([n, on]) => `<div class="field dobravel"><span class="flabel" data-n="${n}" aria-expanded="${on}">${n}</span></div>`)
        .join("")}</div>`;
    };
    raiz.addEventListener("click", (e) => {
      const n = e.target.getAttribute && e.target.getAttribute("data-n");
      if (!n) return;
      estado[n] = !estado[n];
      desenhar(); // o título tocado já virou no toque; a janela inteira é nova
    }, true);
    desenhar();
    await tique();
    p.quadros();
    const b = $("#lugar .dobrar-tudo");
    assert.equal(rotulo(b), "Fechar tudo");
    p.evento("click", b);
    assert.equal(b.isConnected, false, "o botão saiu com a janela de antes");
    assert.deepEqual(estado, { Onde: false, Prazo: false, Quando: false, Quem: false });
    assert.deepEqual(abertos(), ["Fixo 1", "Fixo 2"], "a outra janela fica");
    assert.equal(rotulo($("#lugar .dobrar-tudo")), "Abrir tudo", "a janela nova ganha o botão");
  });

  it("a janela de cima some no meio do toque: para", () => {
    const { p, raiz, $, abertos } = app(`<div class="sheet"><div class="sheet-head">Nova${X}</div>${campos("Onde", "Prazo")}</div>`, REGRA);
    raiz.addEventListener("click", (e) => {
      if (e.target.classList && e.target.classList.contains("flabel")) raiz.querySelector(".sheet").remove();
    });
    p.evento("click", $(".dobrar-tudo"));
    assert.deepEqual(abertos(), []);
    assert.equal($(".sheet"), null);
  });

  it("observar de novo com outras janelas soma as regras; uma regra sem o cabeçalho ao lado: a linha no começo", () => {
    const { p, raiz, $ } = app(`<div class="sheet"><div class="sheet-head">A${X}</div>${campos("Um", "Dois")}</div>
      <div class="caixa"><h3>B</h3>${campos("Três", "Quatro")}</div>`, REGRA);
    assert.equal($(".caixa .dobrar-tudo"), null);
    dobrarTudo.observar(raiz, { janelas: [{ janela: ".caixa", cabeca: "h3", cabecas: ".flabel" }, { janela: ".painel", topo: ".nao-ha", cabecas: ".flabel" }] });
    p.quadros();
    assert.equal(rotulo($(".caixa h3 .dobrar-tudo")), "Fechar tudo");
    assert.ok($(".sheet .dobrar-tudo"));
    p.html(`<div class="painel">${campos("Cinco", "Seis")}</div>`, raiz);
    dobrarTudo.rotular(raiz);
    assert.ok($(".painel").firstElementChild.classList.contains("dt-janela"), "uma regra sem o título: no começo");
  });
});

// O teste de antes (padroes-campos): o Abrir tudo e o Fechar tudo fora do Tab, também na linha que o arquivo põe
it("1.146.0: o Abrir tudo e o Fechar tudo ficam fora do Tab, também o que o app desenha com tabindex", () => {
  const { $ } = app('<button class="dobrar-tudo" tabindex="0"></button><div aria-expanded="true">Um</div><div aria-expanded="true">Dois</div>');
  assert.equal($(".dobrar-tudo").getAttribute("tabindex"), "-1");
});

it("hidden=until-found: beforematch abre a seção fechada correspondente", () => {
  const { p, raiz, $, toques } = app(`<div class="panel dobra fechada"><h2 aria-expanded="false">Dados</h2><div hidden="until-found"><p id="alvo">Texto</p></div></div>`);
  p.evento("beforematch", $("#alvo"));
  assert.deepEqual(toques, ["Dados"]);
  raiz.dispatchEvent(new CustomEvent("beforematch"));
  assert.deepEqual(toques, ["Dados"]);
});
