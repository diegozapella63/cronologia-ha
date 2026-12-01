// Os arquivos da tela que põem uma função no window (teclas.js, dobrartudo.js e abanova.js, iguais em todos os apps)
// carregam uma vez só: carregados de novo (o pacote do app e uma página que também os traz), ficam os de antes, e os
// ouvintes do teclado, dos títulos e da barra lateral não dobram.
import { it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina } from "./_pagina.mjs";

it("carregados de novo, ficam os de antes", async () => {
  const p = novaPagina();
  const antes = { tecladoComputador() {}, dobrarTudo: { observar() {} }, abaNova: { ligar() {} } };
  Object.assign(p.win, antes);
  await import("../frontend/src/teclas.js");
  await import("../frontend/src/dobrartudo.js");
  await import("../frontend/src/abanova.js");
  for (const k of Object.keys(antes)) assert.equal(p.win[k], antes[k], k);
  assert.equal(p.win._ouvintes.length, 0, "nenhum ouvinte novo na janela");
});
