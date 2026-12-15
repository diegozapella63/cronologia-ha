// O Ctrl+V na Conversa (frontend/src/chat.js, igual nos três apps em Lit): o dono, "nas conversas não tem como o CTRL V
// anexar a foto que está no clipboard?". A foto e o PDF colados vão como os do clipe; o texto colado vai para a caixa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chatColados } from "../frontend/src/chat.js";

const ev = (files) => ({ prevented: 0, clipboardData: { files }, preventDefault() { this.prevented++; } });

test("a foto e o PDF colados vão como os do clipe; o texto, para a caixa", () => {
  const foto = { name: "image.png", type: "image/png" };
  const pdf = { name: "nota.pdf", type: "application/pdf" };
  const xls = { name: "a.xlsx", type: "application/vnd.ms-excel" };
  const so = ev([]);
  assert.equal(chatColados(so), null, "só um texto: nada a pegar");
  assert.equal(so.prevented, 0, "o texto segue para a caixa");
  assert.equal(chatColados(ev([xls])), null, "nem foto nem PDF: nada");
  assert.equal(chatColados(null), null);
  const dois = ev([foto, xls, pdf]);
  assert.deepEqual(chatColados(dois), [foto, pdf]);
  assert.equal(dois.prevented, 1);
});

test("a Conversa ouve o colar só aberta, livre e sem gravar", () => {
  const src = readFileSync(new URL("../frontend/src/chat-panel.js", import.meta.url), "utf8");
  assert.match(src, /document\.addEventListener\?\.\("paste", this\._colar\)/);
  assert.match(src, /if \(this\._sheet !== "chat" \|\| c\.busy \|\| c\.rec\) return;/);
  assert.match(src, /if \(l\) this\._chatAddFiles\(l\);/);
});

test("o F3 de novo fecha a Conversa, pelo X dela; fechada, o F3 é do teclas.js (abre)", () => {
  // o dono: "se eu aperto f3 ele abre o conversa, mas quando aperto f3 de novo ele não fecha a conversa, ajustar, para todos os apps"
  const src = readFileSync(new URL("../frontend/src/chat-panel.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.match(src, /document\.addEventListener\?\.\("keydown", this\._f3\)/);
  assert.match(src, /onClose: \(\) => this\._closeSheet\(\),/, "o X da Conversa: o mesmo _closeSheet");
  const i = src.indexOf("this._f3 = (ev) => {");
  const f3 = new Function("ev", src.slice(src.indexOf("{", i) + 1, src.indexOf("\n        };\n", i)));
  let fechou = 0;
  const app = (sheet) => ({ _sheet: sheet, _closeSheet() { fechou++; this._sheet = null; } });
  const tecla = (o = {}) => ({ key: "F3", feito: 0, preventDefault() { this.feito++; }, stopPropagation() { this.feito++; }, ...o });
  const c = app("chat");
  for (const o of [{ key: "F2" }, { shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { repeat: true }, { defaultPrevented: true }]) {
    const e = tecla(o);
    f3.call(c, e);
    assert.equal(e.feito, 0, JSON.stringify(o));
  }
  const e = tecla();
  f3.call(c, e);
  assert.deepEqual([fechou, e.feito, c._sheet], [1, 2, null], "aberta: fecha, e a tecla para aí");
  const outra = tecla();
  f3.call(app("import"), outra);
  f3.call(app(null), outra);
  assert.deepEqual([fechou, outra.feito], [1, 0], "outra janela ou nenhuma: nada aqui");
});
