// CronologIA 1.147.0, dois padrões da família (o PADROES.md) e o Abrir tudo do Agora:
// - «O contorno do foco só com o teclado» (o dono: "percebi que o foco em vários campos fica muito estranho"): o teclas.js
//   marca o jeito da última mexida no data-foco (do <html> e do host do app); o CSS só desenha o contorno com o teclado, e
//   nas linhas por dentro; a escolha do dia e da hora (whenpick.js, no documento) também.
// - «Passar o mouse não pinta nada» (o dono: "olha a borda quando passo com mouse… revisar todos os apps"): nenhum :hover
//   do CSS da tela pinta, fora as linhas da barra lateral.
// - No Agora, o Abrir tudo e o Fechar tudo dos cartões que fecham, à direita do Procurar (o InventarIA 1.138.0: "opção
//   para abrir e retrair tudo aqui").
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const SRC = readdirSync(new URL("../frontend/src/", import.meta.url)).filter((f) => f.endsWith(".js"));

/** Cada regra com :hover de um texto de CSS: [seletor, [propriedades]]. */
function hovers(css) {
  const out = [];
  for (const m of css.matchAll(/:hover/g)) {
    const i = m.index;
    const a = Math.max(css.lastIndexOf("}", i), css.lastIndexOf("{", i), css.lastIndexOf(";", i), css.lastIndexOf("`", i));
    const b = css.indexOf("{", i);
    const c = css.indexOf("}", b);
    const sel = css.slice(a + 1, b).replace(/\s+/g, " ").trim();
    const props = css.slice(b + 1, c).split(";").filter((p) => p.includes(":")).map((p) => p.split(":")[0].trim());
    out.push([sel, props]);
  }
  return out;
}
const PODE = new Set(["cursor", "text-decoration", "text-decoration-line", "text-underline-offset", "opacity"]);
const LATERAL = /^\.side-link:hover, \.side-list:hover, \.side-cal:hover$/;

test("1.147.0: o teclas.js marca o jeito da última mexida (o teclado ou o ponteiro)", () => {
  const t = ler("frontend/src/teclas.js");
  assert.ok(t.includes('window.addEventListener("pointerdown", () => marcarFoco("ponteiro"), true);'));
  assert.ok(t.includes('if (e.key === "Tab" || (/^(Arrow|Page)|^(Home|End)$/.test(e.key) && !escrevendo(ativo()))) marcarFoco("teclado");'));
});

test("1.147.0: o contorno do foco só com o teclado, na cor do app, por dentro nas linhas", () => {
  const css = ler("frontend/src/styles.js");
  assert.match(css, /:focus-visible \{\s*outline: 2px solid var\(--rv-accent-ink\);\s*outline-offset: 2px;\s*\}/);
  assert.match(css, /:host\(:not\(\[data-foco="teclado"\]\)\) :focus-visible,\s*:host\(:not\(\[data-foco="teclado"\]\)\) \.switch input:focus-visible \+ \.track \{\s*outline: none !important;\s*\}/);
  assert.match(css, /\.row:focus-visible,\s*\.menu-row:focus-visible,[^{]*\.tk-row:focus-visible,[^{]*\{\s*outline-offset: -2px;/);
  const wp = ler("frontend/src/whenpick.js");
  assert.ok(wp.includes('html:not([data-foco="teclado"]) .wp :focus-visible{outline:none}'));
  assert.ok(ler("frontend/src/selectsheet.js").includes('html[data-foco="teclado"] .ss-opt:focus-visible{background:var(--ss-soft2)}'));
});

test("1.147.0: passar o mouse não pinta nada (fora a barra lateral)", () => {
  for (const f of SRC) {
    for (const [sel, props] of hovers(ler(`frontend/src/${f}`))) {
      if (sel.startsWith("@media") || LATERAL.test(sel)) continue;
      assert.deepEqual(props.filter((p) => !PODE.has(p)), [], `${f}: ${sel}`);
    }
  }
});

test("1.147.0: no Agora, o Abrir tudo e o Fechar tudo dos cartões, à direita do Procurar", () => {
  const app = ler("frontend/src/cronologia-app.js");
  assert.ok(app.includes('search: html`<div class="busca-linha now-busca">${this._renderNowSearch()}<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div> ${hidden}`,'));
  assert.match(ler("frontend/src/styles.js"), /:host\(\[full\]\) \.now-busca \{\s*display: none;/);
});
