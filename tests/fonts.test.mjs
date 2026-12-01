// As fontes do app (frontend/src/fonts.js): o @font-face não vale dentro do Shadow DOM, então vai no <head> do documento,
// uma vez só; os arquivos vêm com o app (funciona sem internet). Aqui o esbuild não monta: cada .woff2 vira só o nome.
import { registerHooks } from "node:module";
import { it } from "node:test";
import assert from "node:assert/strict";
import { novaPagina } from "./_pagina.mjs";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
const p = novaPagina();
const { ensureFonts, FONT_BODY, FONT_DISPLAY } = await import("../frontend/src/fonts.js");

it("as fontes vão uma vez no <head>: o texto (Barlow) e os títulos (Barlow Condensed), dos arquivos do app", () => {
  ensureFonts();
  ensureFonts();
  const estilos = p.doc.head.querySelectorAll("style");
  assert.equal(estilos.length, 1, "chamado de novo, não repete");
  assert.match(estilos[0].id, /^[a-z]+-fonts$/);
  const css = estilos[0].textContent;
  const faces = css.split("\n");
  assert.ok(faces.length >= 6);
  for (const f of faces) assert.match(f, /^@font-face\{font-family:"[^"]+";src:url\("file:[^"]+\.woff2"\) format\("woff2"\);font-weight:[\d ]+;font-style:normal;font-display:swap\}$/);
  const familia = (pilha) => /^"([^"]+)"/.exec(pilha)[1];
  for (const pilha of [FONT_BODY, FONT_DISPLAY]) {
    assert.ok(faces.some((f) => f.includes(`font-family:"${familia(pilha)}"`)), pilha);
    assert.match(pilha, /, system-ui, .*sans-serif$/, "sem a fonte, a do sistema");
  }
  assert.match(familia(FONT_BODY), / Barlow$/);
  assert.match(familia(FONT_DISPLAY), / Barlow Condensed$/);
});
