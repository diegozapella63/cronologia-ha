// CronologIA 1.145.1 (o dono: "esses scrolls dos apps são muito feios, não tem como melhorar?"; o PADROES.md, «Rolagem fina»):
// no computador (o mouse), a rolagem fina, sem as setas, na cor do texto bem clara e sem mudar ao passar o mouse; no
// celular, a do aparelho. Nenhum scrollbar-width: thin fora do @supports: no Chrome 121 ou mais novo, ele passa por cima
// do ::-webkit-scrollbar e as setas voltam.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const raiz = new URL("../", import.meta.url);
const ler = (p) => readFileSync(new URL(p, raiz), "utf8");
const SUPPORTS = /@supports not selector\(::-webkit-scrollbar\)\s*\{\s*\*\s*\{[^}]*\}\s*\}/;

test("1.145.1: a rolagem fina no app e nas páginas", () => {
  for (const arq of ["frontend/src/styles.js", "cronologia/rootfs/app/www/index.html", "frontend/preview/preview.template.html"]) {
    const css = ler(arq);
    assert.match(css, /@media \(hover: ?hover\) and \(pointer: ?fine\)/, arq);
    assert.match(css, /\*::-webkit-scrollbar\s*\{\s*width:\s*10px;\s*height:\s*10px/, arq);
    assert.match(css, /\*::-webkit-scrollbar-thumb\s*\{[^}]*color-mix\(in srgb,\s*currentColor 22%/, arq);
    assert.match(css, /\*::-webkit-scrollbar-button\s*\{\s*display:\s*none/, arq);
    assert.match(css, SUPPORTS, arq);
    assert.doesNotMatch(css, /::-webkit-scrollbar-thumb:hover/, arq);
  }
});

test("1.145.1: nenhum scrollbar-width fino fora do @supports (o que rola sem barra de propósito fica com o none)", () => {
  const src = readdirSync(new URL("frontend/src/", raiz)).filter((f) => f.endsWith(".js")).map((f) => `frontend/src/${f}`);
  for (const arq of [...src, ...["frontend/src/styles.js", "cronologia/rootfs/app/www/index.html", "frontend/preview/preview.template.html"]]) {
    const fora = ler(arq).replace(new RegExp(SUPPORTS.source, "g"), "");
    assert.doesNotMatch(fora, /scrollbar-width:\s*(thin|auto)/, arq);
    assert.doesNotMatch(fora, /scrollbar-color:/, arq);
  }
});
