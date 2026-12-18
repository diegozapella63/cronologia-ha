// 1.139.1 (o dono, com o print do painel na Tela cheia do CorrerIA: "o modo full screen mostra scrolls muito feios e o pedir
// algo deve ficar lá na direita, depois da hora e antes do conversar"; "colocar ao lado da hora a temperatura atual";
// "colocar um relógio na hora de ícone"): o alto do painel na ordem título, relógio, Pedir algo, Conversar e Sair; as listas
// sem a barra de rolagem à vista; o relógio com o ícone e a temperatura do weather.* do Home Assistant. 1.149.0: o Procurar
// logo depois do relógio, e os botões com o nome só acima de 1280 px.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const painel = readFileSync(new URL("../../frontend/src/painel.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../../frontend/src/cronologia-app.js", import.meta.url), "utf8");
const ordem = (sel) => Number((painel.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{\\s*order: (\\d+);")) || [])[1]);

describe("1.151.1: a linha do Depois não espreme o nome", () => {
  it("quem fez, os pontos e o botão descem para uma segunda linha, à direita, quando não cabem", () => {
    // o dono, com o print do Depois: o nome espremido a uma letra («L», «E») pelos botões de quem fez e dos pontos
    assert.match(painel, /<span class="pn-main"><button class="pn-tx"[^\n]*<span class="pn-act">\$\{who \? this\._pnWho\(who\) : nothing\}\$\{act\}<\/span>` : nothing\}<\/span>/, "o nome e o que vem depois dele num bloco só");
    assert.match(painel, /\n  \.pn-main \{[^}]*flex-wrap: wrap;/, "o bloco quebra; o horário e o ícone ficam na primeira linha");
    assert.doesNotMatch(painel, /\n  \.pn-line \{[^}]*flex-wrap/, "a linha inteira não quebra");
    assert.match(painel, /\n  \.pn-tx \{\s*flex: 1 1 140px;/, "o nome com pelo menos 140 px");
    assert.match(painel, /\n  \.pn-act \{\s*flex: none;[^}]*margin-left: auto;[^}]*flex-wrap: wrap;/, "os botões à direita, também na segunda linha");
  });
});

describe("o alto do painel na Tela cheia", () => {
  it("a ordem: o relógio, o Procurar, o Pedir algo e os botões (Conversar, Sair)", () => {
    const relogio = ordem(".painel > .brand-head .full-clock");
    const busca = ordem(".painel > .brand-head .pn-busca");
    const pedir = ordem(".painel > .brand-head .pn-pedir");
    const botoes = ordem(".painel > .brand-head .full-btn");
    // 1.149.0 (o dono: "colocar ao lado do pedir algo o buscar"; "pode seguir" a deixar sempre logo depois do relógio): o
    // Procurar com a ordem do Pedir algo, antes dele no HTML
    assert.ok(relogio < busca && busca === pedir && pedir < botoes, `${relogio} < ${busca} = ${pedir} < ${botoes}`);
    assert.doesNotMatch(painel, /\.pn-busca\.antes/, "sem o Pedir algo, o Procurar não vai mais para antes do relógio");
    // 1.140.0: as Anotações do MemorIA entre o Pedir algo e o Conversar; 1.193.0: o YouTube do CorrerIA entre as duas
    assert.match(app, /\$\{h1\}\$\{on \? this\._fullClock\(\) : nothing\}\$\{on \? this\._pnBuscaCampo\(\) : nothing\}\$\{pedir\}\$\{memo\}\$\{yt\}\$\{chat\}/, "no HTML também, depois do relógio");
    assert.match(app, /this\._fullClock\(\) : nothing\}\$\{on \? this\._pnBuscaCampo\(\) : nothing\}\$\{on \? this\._renderMemoBtn\(\) : nothing\}<button class="full-btn"/, "fora do CorrerIA, o Procurar depois do relógio e as Anotações antes do Sair");
    assert.match(painel, /\.full-btn\.memo-btn \{\s*background: var\(--rv-accent-soft\);/, "com o fundo do Conversar");
  });
  it("1.149.0: os botões do alto com o nome só acima de 1280 px; com o Procurar e o Pedir algo, a partir de 1400 px", () => {
    // o dono: "somente acima de 1280, abaixo você tira o label e deixa somente os botões sem label"
    const bloco = (q) => {
      const i = painel.indexOf(`@media ${q} {`);
      assert.ok(i >= 0, q);
      return painel.slice(i, painel.indexOf("\n  }\n", i));
    };
    const ate1280 = bloco("(max-width: 1280px)");
    // o Conversar (.full-btn.conv, com o width: auto dele) também: antes, abaixo de 1100 px, ficava com 22 px
    assert.match(ate1280, /\.painel > \.brand-head \.full-btn,\s*\.painel > \.brand-head \.full-btn\.conv \{\s*width: 44px;\s*padding: 0;/);
    assert.match(ate1280, /\.painel > \.brand-head \.full-btn \.top-lbl \{\s*display: none;/);
    assert.doesNotMatch(painel, /@media \(max-width: 1099px\) \{\s*\.painel > \.brand-head \.full-btn \{/, "o limite de antes (1100 px) saiu");
    // com o Pedir algo, os dois campos com 240 px ou mais com o nome nos botões: medido na prévia, a partir de 1400 px
    const meio = bloco("(min-width: 1281px) and (max-width: 1399px)");
    assert.match(meio, /\.painel > \.brand-head:has\(\.pn-pedir\) \.full-btn \.top-lbl \{\s*display: none;/);
    assert.match(bloco("(min-width: 1400px)"), /\.pn-busca,\s*\.painel > \.brand-head \.pn-pedir \{\s*min-width: 240px;/);
  });
  it("1.149.0: o Procurar saiu das Tarefas do dia", () => {
    const tarefas = painel.slice(painel.indexOf("    _pnTasks(p, now) {"), painel.indexOf("    _pnBuscaCampo() {"));
    assert.doesNotMatch(tarefas, /_pnBuscaCampo\(|_pnBuscaCorpo/);
    assert.doesNotMatch(painel, /_pnBuscaCorpo/);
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
  it("1.183.1: o placar depois da divisória segue as regras dela (colado embaixo da divisória, com a altura arrastada)", () => {
    // o dono: "o splitter tá lá no meio e não fuinciona e o placar está fixo lá embaixo": a regra do placar, com o id, passava
    // por cima das da divisória (o margin-top: auto dividia o vão e o flex: none não deixava a altura mudar)
    assert.match(painel, /\.painel \.pn-col\.pn-time > #placar-agora:not\(\.pn-split-h \+ \*\) \{\s*margin-top: auto;/);
    assert.doesNotMatch(painel, /\.painel \.pn-col\.pn-time > #placar-agora \{/, "sem a regra que vale também depois da divisória");
    assert.match(painel, /\.painel \.pn-col\.alto > \.pn-split-h \+ \.panel \{\s*flex: 0 0 var\(--pn-alto\);/);
  });
  it("1.183.1: a linha fina entre o nome do período (Manhã, Tarde, Noite) e o horário", () => {
    assert.match(painel, /\n  \.pn-grp::after \{\s*content: "";\s*flex: 1;\s*order: 1;\s*height: 1px;\s*background: var\(--rv-line\);/);
    assert.match(painel, /\n  \.pn-grp small \{\s*order: 2;/, "o horário depois da linha, na direita");
    assert.doesNotMatch(painel, /\n  \.pn-grp small \{[^}]*margin-left: auto/, "a linha ocupa o vão");
  });
  it("1.211.0: sem maiúsculas espaçadas: o O dia todo, o Amanhã cedo e os períodos como título de grupo; «seg» e o dia da semana em frase normal", () => {
    const regra = (src, sel) => (src.match(new RegExp("\\n  " + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{([^}]*)\\}")) || [])[1] || "";
    const resumo = readFileSync(new URL("../../frontend/src/agora-resumo.js", import.meta.url), "utf8");
    const cal = readFileSync(new URL("../../frontend/src/cal-styles.js", import.meta.url), "utf8");
    for (const [src, sel] of [[painel, ".pn-sep"], [painel, ".pn-grp"], [painel, ".pn-grp small"], [resumo, ".fl-sem"], [cal, ".dh-cal small"]]) {
      const r = regra(src, sel);
      assert.ok(r, sel);
      assert.doesNotMatch(r, /text-transform|letter-spacing/, `${sel}: sem maiúsculas nem letras espaçadas`);
    }
    for (const sel of [".pn-sep", ".pn-grp"]) assert.match(regra(painel, sel), /color: var\(--rv-text-2\);\s*font-size: 14px;\s*font-weight: 500;\s*line-height: 1\.3;/, `${sel}: o título de grupo`);
    assert.match(regra(resumo, ".fl-sem"), /font-size: 15px;\s*font-weight: 500;/);
    assert.match(resumo, /<span class="fl-sem">\$\{cap\(WEEKDAYS\[now\.getDay\(\)\]\)\}<\/span>/, "«Sexta»");
    assert.match(regra(cal, ".dh-cal small"), /font-size: 12px;/);
  });
  it("1.140.1: a temperatura do tamanho da hora (o dono: \"deixar no mesmo tamanho os dois\"), os ícones também", () => {
    assert.match(painel, /\.full-clock > \.full-temp \{[^}]*font-size: 1em;/);
    const ic = (sel) => (painel.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{\\s*width: ([\\d.]+em);")) || [])[1];
    assert.equal(ic(".full-clock > .full-temp .i"), ic(".full-clock > .fc-ic"));
  });
});

describe("1.152.1: o Procurar do alto não cresce", () => {
  it("escrevendo ou com algo escrito, o campo fica do mesmo tamanho", () => {
    // o dono: "quando eu clico em procurar ele aumenta de tamanho o campo, não faz sentido, pode deixar padrão"
    assert.doesNotMatch(painel, /\.pn-busca:focus-within,?[^{]*\{[^}]*flex/, "o foco não muda o flex");
    assert.doesNotMatch(painel, /\.pn-busca\.tem[^{]*\{[^}]*flex/, "algo escrito também não");
    assert.match(painel, /\.painel > \.brand-head \.pn-busca \{\s*order: 4;\s*flex: 0 1 320px;/, "o tamanho de sempre");
  });
});

describe("1.178.0: o Adicionar do CorrerIA em laranja", () => {
  it("o #c83c0a do Nova e do Adicionar, com o texto branco", () => {
    // o dono, no CorrerIA: "padroniza o adicionar igual nos outros apps, cor em vermelho" (a 1.174.1 o pôs na cor do app)
    const add = (painel.match(/\.painel > \.brand-head \.full-btn\.add \{([^}]*)\}/) || [])[1] || "";
    assert.match(add, /background: var\(--nova, #c83c0a\);/);
    assert.match(add, /color: #fff;/);
    assert.doesNotMatch(add, /--rv-accent/);
  });
});
