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
