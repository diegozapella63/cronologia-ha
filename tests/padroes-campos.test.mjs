// CronologIA 1.146.0, três padrões da família (o PADROES.md):
// - «Toda busca igual» (o dono: "o buscar deve ser aquele com fundo mais cinza, isso vale para todos os apps"; "o padrão
//   pode ser sempre procurar, não precisa ser procurar XXXXX"): dentro de todo campo de busca, só «Procurar»; o fundo
//   cinza, a borda e os cantos do Procurar das Configurações.
// - «Campo obrigatório» (o dono: "campos obrigatórios deve ter talvez uma borda diferente"; "o foco deve ir para o campo
//   obrigatório quando rodado em desktop, no celular nunca ir para o campo automático"): o título de um evento, de um
//   cadastro e de uma tarefa, o valor de uma conta, o demérito e o que foi feito dos pontos extras.
// - O Tab não para no Abrir tudo e no Fechar tudo, no X da janela, na alça de arrastar nem na lixeira de uma linha.
import "./_lit.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { render } from "./_lit.mjs";
import { BuscaMixin, buscaStyles } from "../frontend/src/busca.js";
import { campoRecusado } from "../frontend/src/teclado.js";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const SRC = readdirSync(new URL("../frontend/src/", import.meta.url)).filter((f) => f.endsWith(".js"));
const TAG = (inicio) => new RegExp(`${inicio}(?:=>|[^>])*>`, "g");
const regra = (fonte, sel) => {
  const i = fonte.indexOf(`${sel} {`);
  assert.ok(i >= 0, `sem a regra ${sel}`);
  return fonte.slice(i, fonte.indexOf("}", i));
};

test("1.146.0: a busca rápida diz só «Procurar» dentro; o nome diz o quê", () => {
  const B = BuscaMixin(class {});
  const b = new B();
  b._busca = {};
  const { html } = render(b._buscaCampo("mem", "Procurar na memória"));
  assert.match(html, /placeholder="Procurar"/);
  assert.match(html, /aria-label="Procurar na memória"/);
});

test("1.146.0: nenhum campo de busca com outro texto dentro, e cada um diz o quê", () => {
  let n = 0;
  for (const f of SRC) {
    const s = ler(`frontend/src/${f}`);
    for (const m of s.matchAll(TAG('<input\\b(?=(?:=>|[^>])*type="search")'))) {
      n++;
      assert.match(m[0], /placeholder="Procurar"/, `${f}: ${m[0].slice(0, 140)}`);
      assert.match(m[0], /aria-label=("Procurar[^"]+"|"?\$\{)/, `${f}: o nome diz o quê`);
    }
    assert.doesNotMatch(s, /placeholder=[^\s>]*(Buscar|Filtrar)/, f);
  }
  assert.ok(n >= 6, `os campos de busca (${n})`);
});

test("1.146.0: toda busca com o fundo cinza, a borda fina e os cantos do Procurar das Configurações", () => {
  const ref = regra(buscaStyles, ".busca-rapida input");
  for (const [fonte, sel] of [[ler("frontend/src/styles.js"), ".search-box"], [ler("frontend/src/painel.js"), ".pn-busca"]]) {
    const r = regra(fonte, sel);
    assert.match(r, /background: var\(--rv-surface-2\)/, sel);
    assert.match(r, /border: 1px solid var\(--rv-line-strong\)/, sel);
    assert.match(r, /border-radius: 12px/, sel);
    assert.match(ref, /background: var\(--rv-surface-2\)/);
  }
  assert.match(regra(ler("frontend/src/styles.js"), ".search-box"), /min-height: 50px/);
});

test("1.146.0: os campos obrigatórios: a borda na cor do app; recusado, a vermelha, até escrever", () => {
  const obrig = (arq, campo) => {
    const s = ler(`frontend/src/${arq}`);
    const r = new RegExp(`data-obrigatorio="${campo}" aria-required="true" aria-invalid=\\$\\{this\\._falta === "${campo}" \\? "true" : "false"\\}`, "g");
    return (s.match(r) || []).length;
  };
  // 1.233.0: o nome do evento, da tarefa e dos cadastros (remédio, rotina, conta, manutenção) é um campo só
  assert.equal(obrig("titulo-data.js", "title"), 1, "o campo do nome");
  for (const arq of ["cronologia-app.js", "models.js", "tasks.js"]) assert.match(ler(`frontend/src/${arq}`), /\$\{this\._campoTitulo\(/, arq);
  assert.equal(obrig("models.js", "value"), 1, "o valor de uma conta");
  assert.equal((ler("frontend/src/rewards.js").match(/aria-required="true"/g) || []).length, 2, "o demérito e o que foi feito");
  const app = ler("frontend/src/cronologia-app.js");
  assert.match(app, /if \(this\._falta && this\._falta in changes\) this\._falta = "";/, "escrever tira o vermelho");
  assert.match(app, /this\._falta = "";\s+this\._guardaAbriu\(\);/, "uma janela nova começa sem o vermelho");
  assert.match(app, /this\._showToast\(err\.message\);\s+this\._recusar\(err\.campo\);/);
  assert.match(app, /throw Object\.assign\(new Error\("Dê um nome ao evento"\), \{ campo: "title" \}\)/);
  const css = ler("frontend/src/styles.js");
  assert.match(css, /\.money:has\(> input\[aria-required="true"\]\) \{\s*border-color: color-mix\(in srgb, var\(--rv-accent\) 55%, var\(--rv-line-strong\)\);/);
  assert.match(css, /\.money:has\(> input\[aria-invalid="true"\]:focus\) \{\s*border-color: var\(--rv-late\);/);
  assert.ok(css.indexOf('.field input[aria-invalid="true"]:focus') > css.indexOf('.field input[aria-required="true"]:focus'), "o vermelho vale também com o foco");
});

test("1.146.0: campoRecusado: o foco só no computador; no celular, só a rolagem, e só fora da tela", () => {
  const campo = (top, bottom) => {
    const feito = [];
    return { feito, focus: (o) => feito.push(["foco", o]), scrollIntoView: (o) => feito.push(["rolou", o]), getBoundingClientRect: () => ({ top, bottom }) };
  };
  const win = (fino) => ({ innerHeight: 800, matchMedia: (q) => ({ matches: q === "(hover: hover) and (pointer: fine)" && fino }) });
  const pc = campo(100, 150);
  assert.equal(campoRecusado(pc, win(true)), "foco");
  assert.deepEqual(pc.feito, [["foco", { preventScroll: true }], ["rolou", { block: "center" }]]);
  const cel = campo(100, 150);
  assert.equal(campoRecusado(cel, win(false)), "");
  assert.deepEqual(cel.feito, []);
  const fora = campo(900, 950);
  assert.equal(campoRecusado(fora, win(false)), "rolou");
  assert.deepEqual(fora.feito, [["rolou", { block: "center" }]]);
});

// 1.146.0: o Abrir tudo e o Fechar tudo fora do Tab: no tests/dobrartudo.test.mjs (pelo import, que a cobertura conta).

test("1.146.0: o X da janela, a alça de arrastar e a lixeira de uma linha ficam fora do Tab", () => {
  const app = ler("frontend/src/cronologia-app.js");
  let x = 0;
  for (const f of SRC) {
    const s = ler(`frontend/src/${f}`);
    // o X de toda janela (o Esc fecha): o _sheetHead, o _fichaHead (o evento, a conta e a tarefa), os horários e as datas
    for (const m of s.matchAll(TAG('<button(?=(?:=>|[^>])*aria-label="Fechar")(?=(?:=>|[^>])*(?:_fechar|_closeSheet|close\\(null\\)|onClose))'))) {
      x++;
      assert.match(m[0], /tabindex="-1"/, `${f}: ${m[0]}`);
    }
    for (const g of s.matchAll(TAG('<button class="(?:icon-btn )?grip"'))) assert.match(g[0], /tabindex="-1"/, `${f}: ${g[0]}`);
  }
  assert.ok(x >= 4, `os X das janelas (${x})`);
  assert.match(app, /_sheetHead\(title, back, ic = ""\) \{[\s\S]{0,400}<button class="icon-btn" tabindex="-1" @click=\$\{\(\) => this\._fechar\(\)\} aria-label="Fechar">/);
  // 1.199.2: a janela da Ordem dos cartões (a da Agora e a dos Gráficos) foi para o ordem-cartoes.js
  assert.match(ler("frontend/src/ordem-cartoes.js"), /<button class="icon-btn grip" tabindex="-1"/, "a Ordem dos cartões");
  assert.match(ler("frontend/src/memoria-ia.js"), /<button class="mem-del" tabindex="-1" aria-label="Apagar"/);
  assert.match(ler("frontend/src/selectsheet.js"), /class="ss-x" tabindex="-1" aria-label="Fechar"/);
  assert.match(ler("frontend/src/whenpick.js"), /class="ss-x" tabindex="-1" aria-label="Fechar"/);
});

// 1.172.0 (o dono: "criar opção de pesquisar no componente do medidor de energia… esse componente deve ter esse padrão
// de pesquisar em todos os apps"): a caixa de seleção (o selectsheet.js, igual em todos) com 8 opções ou mais tem o
// Procurar no alto, como toda busca: «Procurar» dentro, o que procura no nome, a lupa e o X; sem acento nem maiúscula.
test("1.172.0: o Procurar nas caixas de seleção longas", () => {
  const s = ler("frontend/src/selectsheet.js");
  assert.match(s, /const BUSCA_MIN = 8;/);
  assert.match(s, /<input type="search" placeholder="Procurar" aria-label="\$\{nome\}"/);
  assert.match(s, /const nome = \(title \? `Procurar em \$\{title\}` : "Procurar"\)/);
  assert.match(s, /class="ss-limpa" tabindex="-1" aria-label="Limpar a busca" hidden/);
  assert.match(s, /"Nada com esse nome\. Tente outra palavra\."/);
  assert.match(s, /normalize\("NFD"\)\.replace\(\/\[\\u0300-\\u036f\]\/g, ""\)\.toLowerCase\(\)/);
});
