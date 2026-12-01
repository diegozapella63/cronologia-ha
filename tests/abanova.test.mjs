// A tela numa aba nova pelo botão do meio do mouse (frontend/src/abanova.js, igual em todos os apps): o endereço vem do
// painel do app na página em volta. O dono ("fizemos o recurso de com o clique do scroll abrir nova janela, não está
// funcionando"): pela barra lateral do Home Assistant o painel é /<slug>, e só o /app/<slug> valia.
// O arquivo roda pelo import, numa página de mentira (tests/_pagina.mjs), para a cobertura contar (o vm não conta).
import { test } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, Evento } from "./_pagina.mjs";

novaPagina();
await import("../frontend/src/abanova.js");
const { abaNova } = window;

// o app num quadro dentro de `paginas` (de cima para baixo: a página do Home Assistant, ...); null = outra origem
function noQuadro(...paginas) {
  const p = novaPagina();
  const janelas = paginas.map((u) => {
    if (u === null) return { get location() { throw new Error("outra origem"); } };
    const url = new URL(u);
    return { location: { origin: url.origin, pathname: url.pathname } };
  });
  p.win.location = { origin: "http://casa:8123", pathname: "/api/hassio_ingress/tok/" };
  p.win.top = janelas[0] || p.win;
  p.win.parent = janelas[janelas.length - 1] || p.win;
  return p;
}
const endereco = (...paginas) => (caminho) => (noQuadro(...paginas), abaNova.endereco(caminho));

test("pela barra lateral do Home Assistant (/<slug>): o mesmo painel, com o caminho", () => {
  noQuadro("http://casa:8123/a1b2c3d4_app");
  assert.equal(abaNova.endereco("/buscar"), "http://casa:8123/a1b2c3d4_app/buscar");
  assert.equal(abaNova.endereco("/"), "http://casa:8123/a1b2c3d4_app");
  assert.equal(abaNova.endereco(""), "http://casa:8123/a1b2c3d4_app");
  assert.equal(abaNova.endereco(" mais "), "http://casa:8123/a1b2c3d4_app/mais", "sem a barra, ela vem");
  assert.equal(endereco("http://casa:8123/a1b2c3d4_app/buscar/comodo/Sala")("mais"), "http://casa:8123/a1b2c3d4_app/mais", "o caminho de agora não vai junto");
  assert.equal(endereco("https://x.ui.nabu.casa/local_app")("/mais"), "https://x.ui.nabu.casa/local_app/mais");
});

test("pelo painel geral (/app/<slug>) e pelo de antes (/hassio/ingress/<slug>)", () => {
  assert.equal(endereco("http://casa:8123/app/a1b2c3d4_app/prazos")("/buscar"), "http://casa:8123/app/a1b2c3d4_app/buscar");
  assert.equal(endereco("http://casa:8123/hassio/ingress/a1b2c3d4_app")("/buscar"), "http://casa:8123/hassio/ingress/a1b2c3d4_app/buscar");
});

test("fora de um painel de app: nada abre", () => {
  assert.equal(endereco()("/buscar"), null, "o app sozinho, fora do Home Assistant");
  assert.equal(endereco("http://casa:8123/lovelace/0")("/buscar"), null, "num painel do Home Assistant");
  assert.equal(endereco("http://casa:8123/config/dashboard")("/buscar"), null);
  assert.equal(endereco(null)("/buscar"), null, "outra origem");
});

test("dentro de outro app (a Tela cheia do CorrerIA): não abre o outro app", () => {
  assert.equal(endereco("http://casa:8123/a1b2c3d4_correria", "http://casa:8123/api/hassio_ingress/outro/")("/buscar"), null);
});

test("um quadro a mais em volta (a página de cima tem o painel); a de cima de outra origem", () => {
  assert.equal(endereco("http://casa:8123/a1b2c3d4_app", "http://casa:8123/")("/buscar"), "http://casa:8123/a1b2c3d4_app/buscar");
  assert.equal(endereco(null, "http://casa:8123/a1b2c3d4_app")("/buscar"), "http://casa:8123/a1b2c3d4_app/buscar");
});

test("a janela em volta que nem deixa olhar (o parent e o top de outra origem): nada abre", () => {
  const p = novaPagina();
  for (const k of ["parent", "top"]) Object.defineProperty(p.win, k, { get() { throw new Error("outra origem"); } });
  assert.equal(abaNova.endereco("/buscar"), null);
});

// os eventos, numa barra lateral dentro do Shadow DOM do app
function barra(...paginas) {
  const p = noQuadro(...paginas);
  const host = p.html("<app-teste></app-teste>");
  const raiz = host.attachShadow({ mode: "open" });
  p.html('<nav class="lateral"><button id="buscar" data-caminho="/buscar"><span id="nome">Buscar</span></button><button id="agora">Agora</button></nav>', raiz);
  return { p, raiz, $: (s) => raiz.querySelector(s) };
}

test("o botão do meio e o Ctrl + clique abrem a aba; o clique comum fica no app", () => {
  const { p, raiz, $ } = barra("http://casa:8123/a1b2c3d4_app");
  abaNova.ligar(raiz);
  abaNova.ligar(raiz); // uma vez só
  const baixo = p.evento("mousedown", $("#nome"), { button: 1 });
  assert.ok(baixo.defaultPrevented, "sem a rolagem automática");
  const meio = p.evento("auxclick", $("#nome"), { button: 1 });
  assert.deepEqual(p.win.abertas, [["http://casa:8123/a1b2c3d4_app/buscar", "_blank", "noopener"]]);
  assert.ok(meio.defaultPrevented && meio._parou);
  p.evento("auxclick", $("#nome"), { button: 2 });
  assert.equal(p.evento("mousedown", $("#nome"), { button: 0 }).defaultPrevented, false);
  const comum = p.evento("click", $("#nome"), { button: 0 });
  assert.ok(!comum.defaultPrevented && !comum._parou, "o clique comum continua no app");
  const ctrl = p.evento("click", $("#buscar"), { button: 0, ctrlKey: true });
  assert.ok(ctrl.defaultPrevented && ctrl._parouJa, "nem o app vê o clique");
  p.evento("click", $("#agora"), { button: 0, metaKey: true }); // fora de uma linha com caminho: nada
  p.evento("click", $("#buscar"), { button: 1, ctrlKey: true });
  assert.equal(p.win.abertas.length, 2);
  const velho = new Evento("auxclick", { bubbles: true, composed: true, button: 1 });
  velho.composedPath = undefined; // um navegador sem o composedPath: nada
  $("#nome").dispatchEvent(velho);
  assert.equal(p.win.abertas.length, 2);
});

test("fora do Home Assistant, o botão do meio fica com o navegador; sem raiz, o documento", () => {
  const { p, $ } = barra();
  abaNova.ligar();
  const baixo = p.evento("mousedown", $("#nome"), { button: 1 });
  const meio = p.evento("auxclick", $("#nome"), { button: 1 });
  assert.ok(!baixo.defaultPrevented && !meio.defaultPrevented);
  assert.equal(p.win.abertas.length, 0);
  assert.equal(p.doc.__abaNova, true, "ligado no documento");
});
