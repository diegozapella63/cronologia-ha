// 1.139.1 (o dono, com o print do painel na Tela cheia do CorrerIA: "o modo full screen mostra scrolls muito feios e o pedir
// algo deve ficar lá na direita, depois da hora e antes do conversar"; "colocar ao lado da hora a temperatura atual";
// "colocar um relógio na hora de ícone"): o alto do painel na ordem título, relógio, Pedir algo, Conversar e Sair; as listas
// sem a barra de rolagem à vista; o relógio com o ícone e a temperatura do weather.* do Home Assistant.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const painel = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../../frontend/src/cronologia-app.js", import.meta.url), "utf8");
const ordem = (sel) => Number((painel.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{\\s*order: (\\d+);")) || [])[1]);

describe("o alto do painel na Tela cheia", () => {
  it("a ordem: o relógio, o Pedir algo e os botões (Conversar, Sair)", () => {
    const relogio = ordem(".painel > .brand-head .full-clock");
    const pedir = ordem(".painel > .brand-head .pn-pedir");
    const botoes = ordem(".painel > .brand-head .full-btn");
    assert.ok(relogio < pedir && pedir < botoes, `${relogio} < ${pedir} < ${botoes}`);
    // 1.140.0: as Anotações do MemorIA entre o Pedir algo e o Conversar
    assert.match(app, /\$\{h1\}\$\{on \? this\._fullClock\(\) : nothing\}\$\{pedir\}\$\{memo\}\$\{chat\}/, "no HTML também, depois do relógio");
    assert.match(app, /this\._fullClock\(\) : nothing\}\$\{on \? this\._renderMemoBtn\(\) : nothing\}<button class="full-btn"/, "fora do CorrerIA, antes do Sair");
    assert.match(painel, /\.full-btn\.memo-btn \{\s*background: var\(--rv-accent-soft\);/, "com o fundo do Conversar");
  });
  it("as listas do painel rolam sem a barra à vista", () => {
    assert.match(painel, /\.painel \*::-webkit-scrollbar \{\s*display: none;/);
    assert.match(painel, /\.painel \* \{\s*scrollbar-width: none;/);
  });
  it("o relógio com o ícone e a temperatura do weather.* que responde", () => {
    assert.match(app, /_fullClock\(\) \{[\s\S]*?startsWith\("weather\."\)[\s\S]*?icon\("clock-3", "fc-ic"\)/);
  });
  it("1.142.1: fechado, o bloco de baixo fica só com o título (sem a altura da divisória, sem a divisória)", () => {
    assert.match(painel, /\.painel \.pn-col > \.pn-split-h:has\(\+ \.panel\.fechada\) \{\s*display: none;/);
    assert.match(painel, /\.painel \.pn-col > \.pn-split-h \+ \.panel\.fechada \{\s*margin-top: auto;/);
    assert.match(painel, /\.painel \.pn-col\.alto > \.pn-split-h \+ \.panel\.fechada \{\s*flex: none;\s*min-height: 0;/);
  });
  it("1.140.1: a temperatura do tamanho da hora (o dono: \"deixar no mesmo tamanho os dois\"), os ícones também", () => {
    assert.match(painel, /\.full-clock > \.full-temp \{[^}]*font-size: 1em;/);
    const ic = (sel) => (painel.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{\\s*width: ([\\d.]+em);")) || [])[1];
    assert.equal(ic(".full-clock > .full-temp .i"), ic(".full-clock > .fc-ic"));
  });
});
