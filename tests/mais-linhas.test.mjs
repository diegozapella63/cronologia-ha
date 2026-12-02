// 1.151.3 (a lista de pendências; o dono: "pode fazer todos aqui"; achado ao alinhar o Mais do ResolvIA 2.125.1): o botão
// «Abrir na tela padrão do HA» da janela do calendário usava a classe .menu-row, e a regra dele (padding, sem a linha na
// primeira, o ícone cinza) passava por cima das linhas do Mais: sem a linha fina entre as opções e com os ícones dos
// quadrados em cinza. Agora ele é o .ha-row, e o Mais tem uma regra .menu-row só.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../frontend/src/styles.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../frontend/src/cronologia-app.js", import.meta.url), "utf8");

describe("o Mais com a linha fina entre as opções e os ícones na cor do app", () => {
  it("uma regra .menu-row só, a do Mais, com a linha em cima de cada linha menos a primeira", () => {
    assert.equal(css.match(/\n {2}\.menu-row \{/g).length, 1);
    assert.match(css, /\n {2}\.menu-row \{[^}]*border-top: 1px solid var\(--rv-line\);/);
    assert.match(css, /\n {2}\.menu-list > li:first-child > \.menu-row \{\s*border-top: 0;/);
    assert.doesNotMatch(css, /\.menu-row:first-of-type/, "o :first-of-type tirava a linha de todas (cada botão é o primeiro do seu li)");
    assert.doesNotMatch(css, /\n {2}\.menu-row \.i \{\s*color: var\(--rv-muted\);/, "o ícone do quadrado não fica cinza");
  });
  it("o botão da janela do calendário com a classe dele", () => {
    assert.match(app, /<button class="ha-row" @click=\$\{\(\) => this\._openInHA\(`\/calendar\?entity_id=/);
    assert.match(css, /\n {2}\.ha-row \{/);
    assert.doesNotMatch(app, /class="menu-row" @click=\$\{\(\) => this\._openInHA/);
  });
});
