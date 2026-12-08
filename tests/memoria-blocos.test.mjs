import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { cleanBloco } from "../cronologia/rootfs/app/lib/memoria.js";

const root = path.resolve(import.meta.dirname, "..");
const cardSrc = fs.readFileSync(path.join(root, "frontend/src/memoria-card.js"), "utf8");

test("cleanBloco higieniza um bloco do MemorIA", () => {
  assert.equal(cleanBloco(null), null);
  assert.equal(cleanBloco({ bloco: "Sem id" }), null);
  const b = cleanBloco({
    bloco_id: "b1",
    bloco: "  Receitas  ",
    cor: "verde",
    folha_id: "p1",
    titulo: "Jantar",
    texto: "Sopa de legumes",
    texto_formatado: "**Jantar**\nSopa",
    papel: "quadriculado",
    letra: "normal",
  });
  assert.deepEqual(b, {
    bloco_id: "b1",
    bloco: "Receitas",
    cor: "verde",
    folha_id: "p1",
    titulo: "Jantar",
    texto: "Sopa de legumes",
    texto_formatado: "**Jantar**\nSopa",
    papel: "quadriculado",
    letra: "normal",
  });
});

test("Tela cheia tem seletor de blocos no título e volta automática por inatividade", () => {
  assert.match(cardSrc, /_memoToggleBlocos\(\)/);
  assert.match(cardSrc, /_memoEscolherBloco\(b\)/);
  assert.match(cardSrc, /_memoArmarVolta\(\)/);
  assert.match(cardSrc, /class="memo-name memo-name-btn"/);
  assert.match(cardSrc, /class="memo-picker"/);
  assert.match(cardSrc, /Voltar para o horário/);
});
