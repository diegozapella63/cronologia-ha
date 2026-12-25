// tests/ui: CronologIA 1.221.0, os consertos das telas (a revisão de dezembro): o título e a contagem dos cartões sem um por
// cima do outro (CR-T04), o nome com lugar ao lado dos botões de quem fez (CR-T05), os botões dos Voos dentro do cartão
// (CR-T06), os achados do Procurar da Tela cheia dentro da tela (CR-T07) e a linha do voo (CR-T09). As medidas, no navegador:
// tests/e2e/cr_telas_1221.py.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { achadosEsquerda, PainelMixin } = await import("../../frontend/src/painel.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");

const css = (f) => readFileSync(new URL(`../../frontend/src/${f}`, import.meta.url), "utf8").replace(/\s+/g, " ");
const CAL = css("cal-styles.js");
const EST = css("styles.js");
async function novoApp() {
  const app = new defs["cronologia-app"]();
  Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
  return app;
}

describe("1.221.0: os consertos das telas", () => {
  it("CR-T04: o título e a contagem de um cartão dividem a linha no .sec-tx; sem lugar, a contagem desce", async () => {
    const app = await novoApp();
    const h = render(app._panelHead("star", "accent", "Extrato", "12 marcações", { anel: [2, 5] })).html;
    assert.match(h, /<\/span><span class="sec-tx"><span class="overline">Extrato<\/span><small class=[^>]*>12 marcações<\/small><\/span><span class="head-anel"/);
    assert.match(render(app._panelHead("star", "accent", "Extrato")).html, /<span class="sec-tx"><span class="overline">Extrato<\/span><\/span>/);
    // o do MemorIA tem o mesmo desenho
    assert.match(css("memoria-card.js"), /<span class="sec-tx"><span class="overline">MemorIA<\/span><small>\$\{since\}<\/small><\/span>/);
    assert.match(CAL, /\.sec-tx \{ flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; \}/);
    // no celular, o Fechar tudo do Extrato tem a linha dele, e a seta fica na linha do título
    assert.match(CAL, /@media \(max-width: 699px\) \{ \.sec-head:has\(> \.dobrar-tudo:not\(\[hidden\]\)\) \{ display: grid; grid-template-columns: auto minmax\(0, 1fr\); row-gap: 0; \} \.sec-head:has\(> \.dobrar-tudo:not\(\[hidden\]\)\)::after \{ grid-row: 1 \/ 2; \} \.sec-head > \.dobrar-tudo \{ grid-column: 1 \/ -1; justify-self: end;/);
  });

  it("CR-T05: o nome com pelo menos 140 px ao lado dos botões de quem fez; sem lugar, eles descem", () => {
    assert.match(CAL, /\.ev-line \{ display: flex; flex-wrap: wrap;/);
    assert.match(CAL, /\.ev-line > \.ev-row \{ flex: 1 1 218px; min-width: 0; \}/); // 46 da hora, 4 da barra, os espaços e 140
    assert.match(CAL, /\.chore:has\(> \.qwho\), \.maint:has\(> \.qwho\) \{ flex-wrap: wrap;/);
    assert.match(CAL, /\.chore:has\(> \.qwho\) > \.chore-tx \{ flex-basis: 140px; \}/);
    assert.match(CAL, /\.maint:has\(> \.qwho\) > \.maint-main \{ flex-basis: 196px; \}/);
    assert.match(CAL, /\.dm-top \{ display: flex; flex-wrap: wrap;/);
    assert.match(CAL, /\.dm-tx \{ flex: 1 1 140px;/);
    assert.match(CAL, /\.qwho \{ flex: none; display: flex; gap: \d+px; margin-left: auto; \}/, "à direita, também quando descem");
  });

  it("CR-T06: os botões dos Voos, do tamanho dos outros cartões e dentro dele", async () => {
    const app = await novoApp();
    app._voos = { tem_chave: true, cota: { usadas: 3, limite: 1000 }, voos: [] };
    const h = render(app._renderAirLabsPanel()).html;
    assert.match(h, /<div class="ai-actions"><button type="button" class="btn primary"[^>]*>.*?Salvar e testar<\/button><\/div>\s*<div class="ai-actions two">\s*<button type="button" class="btn outline"[^>]*>.*?Testar<\/button>\s*<button type="button" class="btn danger"[^>]*>.*?Apagar<\/button>\s*<\/div>/s);
    app._voos = { tem_chave: false, cota: null, voos: [] };
    assert.doesNotMatch(render(app._renderAirLabsPanel()).html, /ai-actions two/, "sem a chave, só o Salvar");
    assert.doesNotMatch(CAL + EST, /airlabs-acts/, "sem uma classe só dele");
    assert.match(EST, /\.ai-actions \.btn \{ flex: none; width: 280px; max-width: 100%; \}/);
    assert.match(EST, /\.ai-actions\.two \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 8px;/);
  });

  it("CR-T07: os achados da Tela cheia abrem junto do campo; sem lugar à direita, para a esquerda; nunca fora da tela", () => {
    const campo = (left, right) => ({ left, right });
    assert.equal(achadosEsquerda(campo(100, 420), 520, 1920), -1, "junto da borda esquerda (o campo tem 1 px de borda)");
    assert.equal(achadosEsquerda(campo(808, 1128), 520, 1280), 608 - 808 - 1, "junto da borda direita");
    assert.equal(achadosEsquerda(campo(200, 380), 520, 540), 16 - 200 - 1, "estreita: a 16 px da borda da tela");
    assert.equal(achadosEsquerda(campo(744, 1064), 520, 1280), -1, "cabe justo, com a margem");
    assert.equal(achadosEsquerda(campo(745, 1065), 520, 1280), 545 - 745 - 1, "um pixel a mais");
    assert.match(css("painel.js"), /\.pn-achados \{ position: absolute; top: calc\(100% \+ 8px\); left: var\(--achados-x, -1px\);/);
    assert.match(css("cronologia-app.js"), /this\._placarCabe\(\); (\/\/ [^;]*?)?this\._achadosCabem\(\);/, "medido depois de desenhar e na largura nova");
    // o método: mede o campo e a lista e só escreve quando muda
    const app = new (PainelMixin(class {}))();
    app._achadosCabem(); // sem a tela
    app.renderRoot = { querySelector: () => null };
    app._achadosCabem(); // sem a lista
    const escritos = [];
    const v = {};
    const lista = { offsetWidth: 520, parentElement: { getBoundingClientRect: () => ({ left: 808, right: 1128 }) }, style: { getPropertyValue: (k) => v[k] || "", setProperty: (k, x) => (escritos.push(x), (v[k] = x)) } };
    app.renderRoot = { querySelector: (s) => (s === "#pn-achados" ? lista : null) };
    const antes = document.documentElement.clientWidth;
    document.documentElement.clientWidth = 1280;
    try {
      app._achadosCabem();
      app._achadosCabem();
      assert.deepEqual(escritos, ["-201px"]);
    } finally {
      document.documentElement.clientWidth = antes;
    }
  });

  it("CR-T09: o voo numa linha curta: o código e a rota em cima; a observação, o dia e a situação embaixo", async () => {
    const app = await novoApp();
    const voo = (v) => {
      app._voos = { tem_chave: true, cota: null, voos: [{ id: "v1", codigo: "LA3021", data: "2027-03-05", nota: "Ida", status: null, ...v }] };
      return render(app._renderVoosBox()).html;
    };
    const s = { situacao: "scheduled", situacao_txt: "Programado", origem: "TST", destino: "EXM", partida_prev: "2027-03-05 14:30", partida_est: "2027-03-05 14:55", terminal_partida: "2", portao_partida: "14", atraso_min: 25 };
    const cheio = voo({ status: s });
    assert.match(cheio, /<div class="voo-title"><b>LA3021<\/b><span>TST → EXM<\/span><\/div>/);
    const meta = (h) => text(h.match(/<div class="voo-meta">([\s\S]*?)<\/div>/)[1]);
    const puro = (h) => h.match(/<div class="voo-meta">([\s\S]*?)<\/div>/)[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    void meta;
    assert.match(puro(cheio), /^Ida · .*5.* · Programado · 14:55 · Terminal 2 · Portão 14 Atrasado 25 min$/);
    assert.match(puro(voo({ nota: "", status: { ...s, atraso_min: 5, terminal_partida: "", portao_partida: "", partida_est: "", partida_prev: "" } })), /^[^·]*5[^·]* · Programado$/, "sem observação, começa pelo dia");
    const espera = voo({});
    assert.match(espera, /<div class="voo-title"><b>LA3021<\/b><\/div>/);
    assert.match(puro(espera), /^Ida · .* · Aguardando dados do voo$/);
    // no celular, os botões na linha do código, o texto na largura toda; o atraso não quebra
    assert.match(CAL, /@media \(max-width: 699px\) \{ \.voo-row \{ display: grid; grid-template-columns: minmax\(0, 1fr\) auto; gap: 4px 10px; \} \.voo-ic \{ display: none; \} \.voo-info \{ display: contents; \} \.voo-acts \{ grid-area: 1 \/ 2;/);
    assert.match(CAL, /\.aw-voo-atraso \{[^}]*white-space: nowrap;/);
    assert.match(CAL, /\.voos-head \.label \{ display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500;/);
  });

  it("CR-T18: na grade de horas, o nome em linhas inteiras e a hora embaixo; num bloco estreito, só o nome", async () => {
    const app = await novoApp();
    app._go("/calendario");
    app._setMode("dia");
    const dia = new Date(app._cursor);
    const ev = (summary, h, min) => {
      const start = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h);
      return { cal: "calendar.casa", uid: summary, key: summary, summary, start, end: new Date(start.getTime() + min * 60000), allDay: false, description: "", location: "" };
    };
    app._events = () => [ev("Buscar o Davi", 8, 30), ev("Ligar para o banco", 9, 45), ev("Reunião do condomínio", 10, 60), ev("Almoço com a equipe do projeto", 12, 90)];
    const blocos = [...render(app.render()).html.matchAll(/<button class="tg-ev ([^"]*)"[^>]*title="([^"]*)"[^>]*style="[^"]*--ln:(\d);--ls:(\d);[^>]*>([\s\S]*?)<\/button>/g)].map(([, classe, nome, ln, ls, dentro]) => [nome, /\buma\b/.test(classe), ln, ls, /<small>\d\d:\d\d<\/small>/.test(dentro)]);
    assert.deepEqual(blocos, [
      ["Buscar o Davi", true, "1", "1", false],
      ["Ligar para o banco", true, "1", "1", true],
      ["Reunião do condomínio", true, "1", "2", true],
      ["Almoço com a equipe do projeto", false, "2", "4", true],
    ]);
    assert.match(CAL, /\.tg-ev b \{ flex: none;[^}]*-webkit-line-clamp: var\(--ln, 1\);/, "o nome não encolhe embaixo da hora");
    assert.match(CAL, /\.tg-ev \{[^}]*container-type: inline-size;/);
    assert.match(CAL, /@container \(max-width: 52px\) \{ \.tg-ev b, \.tg-ev\.uma b \{ display: block; max-height: calc\(var\(--ls, 1\) \* 14\.4px\);[^}]*\} \.tg-ev small \{ display: none; \} \.tg-ev\.med b \{ word-break: break-all; \} \.tg-ev\.med b \.i \{ width: 10px;/, "o ícone do remédio fica, com o nome ao lado");
  });

  it("CR-T22: as letras com 4,5 de contraste, no claro e no escuro; o cinza mais claro, só em ícones e riscos", () => {
    const semCodigo = (s) => s.replace(/\$\{[^}]*\}/g, "");
    const tema = (escuro) => {
      const v = {};
      for (const s of [EST, CAL].map(semCodigo))
        for (const [, sel, corpo] of s.matchAll(/(:host|:host\(\[dark\]\)) \{([^{}]*)\}/g))
          if (sel === ":host" || escuro) for (const [, nome, cor] of corpo.matchAll(/--rv-([\w-]+): ([^;]+);/g)) v[nome] = (/#[0-9a-f]{6}|rgba\([^)]*\)/.exec(cor) || [""])[0];
      return v;
    };
    const rgba = (c) => (c[0] === "#" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).concat(1) : c.match(/[\d.]+/g).map(Number));
    const sobre = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const luz = (c) => [0.2126, 0.7152, 0.0722].reduce((s, k, i) => s + k * (c[i] / 255 <= 0.03928 ? c[i] / 255 / 12.92 : ((c[i] / 255 + 0.055) / 1.055) ** 2.4), 0);
    const contraste = (a, b) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);
    for (const escuro of [false, true]) {
      const t = tema(escuro);
      for (const fundo of ["bg", "surface"]) {
        const f = rgba(t[fundo]);
        for (const [letra, tinta] of [["ok-ink", "ok-soft"], ["late", "late-soft"], ["warn", "warn-soft"], ["muted", null], ["text-2", null]]) {
          const c = contraste(rgba(t[letra]), tinta ? sobre(rgba(t[tinta]), f) : f);
          assert.ok(c >= 4.5, `${escuro ? "escuro" : "claro"}, --rv-${letra} em ${tinta || fundo}: ${c.toFixed(2)}`);
        }
      }
    }
    // nenhuma letra no cinza mais claro (2,3) nem no verde dos fundos (2,9 num dia do mês)
    const tudo = ["styles.js", "cal-styles.js", "painel.js", "memoria-card.js", "about.js", "agora-resumo.js", "graficos-relatorio.js"].map((f) => semCodigo(css(f))).join(" ");
    let claros = 0;
    for (const [, sel, corpo] of tudo.matchAll(/([^{};]+) \{([^{}]*)\}/g)) {
      if (/(^|[; ])color: var\(--rv-faint\)/.test(corpo)) {
        claros++;
        assert.match(sel.replace(/\/\*.*?\*\//g, "").trim(), /(\.i|\.grip|\.ev-rep|\.gav-chev|\.icon-btn\.mini)$/, `${sel}: só ícones`);
      }
      if (/(^|[; ])color: var\(--(ci, var\(--)?rv-ok[,)]/.test(corpo)) assert.match(sel.trim(), /(\.i|-ic|\.sec-ic\.ok)$/, `${sel}: o verde das letras é o --rv-ok-ink`);
    }
    assert.ok(claros >= 6);
    // a linha feita: as letras no cinza médio, inteiras; só a barra e os ícones ficam mais fracos
    assert.match(CAL, /\.ev-row\.done > \.ev-time > b \{ color: var\(--rv-muted\); \} \.ev-row\.done > \.ev-bar, \.ev-row\.done > \.ev-rep, \.ev-row\.done \.kind-ic \{ opacity: 0\.6; \}/);
    assert.match(css("painel.js"), /\.pn-line\.soon \.pn-t, \.pn-line\.soon \.pn-tx b \{ color: var\(--rv-muted\); \} \.pn-line\.soon \.pn-dot, \.pn-line\.soon \.pn-ic \{ opacity: 0\.6; \}/);
  });

  it("CR-T23: o círculo de marcar, os botões de quem fez e os outros pequenos com 44 px de área do toque, sem mudar o desenho", () => {
    const area = /button\.chk::before, \.qw-btn::before, \.dose-done::before, \.hist-gift::before, \.ext-row \.icon-btn\.mini::before \{ content: ""; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; transform: translate\(-50%, -50%\); \}/;
    assert.match(CAL, area);
    assert.match(CAL, /button\.chk, \.qw-btn, \.dose-done, \.hist-gift, \.ext-row \.icon-btn\.mini \{ position: relative; \}/);
    assert.match(CAL, /\.chk \{ width: 30px; height: 30px;/, "o círculo é o mesmo");
    // entre os de quem fez, uma área acaba onde a outra começa: 38 + 6 = 44
    assert.match(CAL, /\.qwho \{ flex: none; display: flex; gap: 6px;/);
    assert.match(CAL, /\.qw-btn \{ width: 38px; height: 38px;/);
    // o Abrir tudo da janela, só com o ícone (22 px) numa tela estreita: 14 à esquerda e 8 à direita, antes do X (10 px)
    assert.match(EST, /\.sheet-head > \.dobrar-tudo\.dt-cab, \.ev-head > \.dobrar-tudo\.dt-cab \{ position: relative; min-height: 44px; margin-block: -2px; padding-right: 10px; margin-right: -8px; \}/);
    assert.match(EST, /\.sheet-head > \.dobrar-tudo\.dt-cab::before, \.ev-head > \.dobrar-tudo\.dt-cab::before \{ content: ""; position: absolute; inset: 0 0 0 -14px; \}/);
    assert.match(EST, /\.sheet-head \{ display: flex;[^}]*gap: 10px;/);
  });

  it("CR-T24: um nome para cada coisa, em toda janela: Rotina, Começa, Repete (Todo dia, Toda semana…) e Observações", async () => {
    const app = await novoApp();
    for (let i = 0; i < 200 && !(app._home && app._todoLists().length); i++) await new Promise((r) => setTimeout(r, 10)); // o índice e as listas do ResolvIA
    app._app = ((antes) => (k, d) => (k === "event_details" ? true : antes.call(app, k, d)))(app._app); // Local e observações ligado
    const texto = (v) => render(v).html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const campos = (v) => [...render(v).html.matchAll(/class="flabel"[^>]*>(?:\s|<svg[\s\S]*?<\/svg>)*([^<]+)/g)].map((m) => m[1].replace(/\s*·.*$/, "").trim());
    const abre = async (kind) => { kind === "tarefa" ? (app._openTodoForm({}), app._setForm({ list: app._todoLists().find((l) => l.features & 64).id })) : kind ? app._openKindForm({ kind }) : app._openForm({}); await new Promise((r) => setTimeout(r, 0)); return app._renderFormSheet(); };
    const janelas = {};
    for (const kind of ["", "tarefa", "remedio", "conta", "rotina", "manutencao"]) janelas[kind || "evento"] = await abre(kind);
    const nomes = Object.fromEntries(Object.entries(janelas).map(([k, v]) => [k, campos(v)]));
    for (const [k, c] of Object.entries(nomes)) {
      assert.doesNotMatch(texto(janelas[k]), /Repetir|Frequência|Diário|Semanal|Mensal|Anual|Notas|Quando/, k);
      if (k !== "conta") assert.ok(c.includes("Observações"), `${k}: Observações (${c})`);
    }
    for (const k of ["evento", "remedio", "rotina"]) assert.ok(c2(nomes[k]), `${k}: Começa e Repete (${nomes[k]})`);
    function c2(c) { return c.includes("Começa") && c.includes("Repete"); }
    assert.ok(nomes.conta.includes("Repete"));
    assert.deepEqual([nomes.rotina[1], nomes.tarefa[1], nomes.remedio[1], nomes.conta[1]], ["Rotina", "Tarefa", "Remédio", "Conta"], "o nome do que se cria é o do tipo");
    for (const p of ["Todo dia", "Todo mês"]) assert.ok(texto(janelas.evento).includes(p) && texto(janelas.rotina).includes(p), p);
    // o mesmo nos arquivos: nenhum outro nome volta por outra tela, nem no que a IA lê
    for (const f of ["cronologia-app.js", "models.js", "tasks.js", "anexos-ui.js"])
      assert.doesNotMatch(css(f).replace(/\/\*.*?\*\//g, ""), /flabel">(Repetir|Frequência|Notas|Quando|Data)\b|aria-label="(Repetir|Frequência|Notas)"|>Local e notas</, f);
    const lib = (f) => readFileSync(new URL(`../../cronologia/rootfs/app/lib/${f}`, import.meta.url), "utf8");
    for (const f of ["chat.js", "ferramentas.js", "medinfo.js", "data.js"]) assert.doesNotMatch(lib(f), /Local e notas|[(· ]notas: \$|`Frequência:|"Notas"/, f);
  });

  it("o X de toda busca diz «Limpar a busca», e o título que abre uma lista (Tomados, Pausadas, Ver mais) fica fora do Tab", () => {
    const src = (f) => readFileSync(new URL(`../../frontend/src/${f}`, import.meta.url), "utf8");
    let xis = 0;
    let dobras = 0;
    for (const f of ["cronologia-app.js", "models.js", "painel.js", "busca.js", "selectsheet.js", "rewards.js", "memoria-card.js", "offfold.js", "tasks.js"]) {
      const s = src(f);
      assert.doesNotMatch(s, /aria-label="Limpar"/, f);
      xis += (s.match(/aria-label="Limpar a busca"/g) || []).length;
      for (const m of s.matchAll(/class="add-line done-fold[^"]*"([^>]{0,20})/g)) {
        dobras++;
        assert.match(m[1], /^ tabindex="-1"/, `${f}: ${m[0]}`);
      }
    }
    assert.ok(xis >= 5 && dobras >= 5, `${xis} e ${dobras}`);
  });

  it("em 320 px, o «2 de 5 tomados» do cartão dos remédios com a letra da contagem, e não a do título", () => {
    assert.match(CAL, /@media \(max-width: 359px\) \{ \.meds-tt b \{ font-family: inherit; font-size: 15px; font-weight: 400; line-height: 1\.3; color: var\(--rv-muted\); \} \}/);
  });

  it("nas Recompensas de 320 px, o Entregue embaixo do nome de quem venceu, e o placar do Histórico inteiro", () => {
    assert.match(CAL, /@media \(max-width: 360px\) \{ \.result-card \{ flex-wrap: wrap; \} \.result-card > \.dose-btn \{ flex: 1 0 100%; \} \}/);
    assert.match(CAL, /\.hist-tx b \{ white-space: normal; \}/);
    assert.match(CAL, /\.result-score \{ white-space: nowrap; color: var\(--rv-muted\); font-weight: 500; \}/, "o placar que desce não fica 4 px para dentro");
  });

  it("não gravou: o aviso, a janela com o que foi escrito, e ninguém diz que salvou", async () => {
    const app = await novoApp();
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    const falha = () => Promise.reject(new Error("O app não respondeu."));
    app.api.setAppPrefs = falha;
    app.api.setCalendarPrefs = falha;
    const nao = async (nome, abre, salva, janela) => {
      avisos.length = 0;
      await abre();
      await salva();
      assert.deepEqual(avisos, ["Não consegui salvar: O app não respondeu."], nome);
      if (janela) assert.equal(app._sheet, janela, nome);
      assert.ok(!app._form || !app._form.busy, `${nome}: dá para tentar de novo`);
      if (app._sheet) await app._closeSheet();
    };
    const nada = () => {};
    await nao("Novo demérito", () => app._openDemeritForm(), () => (app._setForm({ title: "Toalha molhada na cama" }), app._saveDemeritForm()), "demerit");
    await nao("Novo demérito, abrir outro", () => app._openDemeritForm(), () => (app._setForm({ title: "Louça suja na pia" }), app._saveDemeritForm(true)), "demerit");
    await nao("a sugestão de demérito", nada, () => app._addDemerit("Luz acesa sem ninguém", 2));
    await nao("Apagar o demérito", () => (app._openDemeritForm({ id: "d1", title: "Toalha", points: 5 }), app._deleteDemerit()), () => app._form.run(), "confirm");
    await nao("Nova pessoa", () => app._openSheet("pessoa", { name: "Beto", mode: "add" }), () => app._savePessoa(), "pessoa");
    await nao("Nova pessoa, abrir outra", () => app._openSheet("pessoa", { name: "Beto", mode: "add" }), () => app._savePessoa(true), "pessoa");
    await nao("Dias fora", () => app._openSheet("fora", { from: "2026-12-26", to: "2026-12-30" }), () => app._saveFora({ from: "2026-12-26", to: "2026-12-30" }), "fora");
    await nao("Calendário", () => app._openCalSheet(app._cals()[0]), () => app._saveCalSheet(), "calendar");
    await nao("Fala para texto", nada, () => app._chooseVoice("stt.outra"));
    await nao("IA do app", nada, () => app._chooseAi("ai_task.outra"));
    await nao("Pagar hoje", nada, () => app._pagarQuando({ id: "b1", title: "Internet" }, "2026-12-08"));
    await nao("Trechos do MemorIA", nada, () => app._saveMemoria(true));
  });

  it("dois toques no Adicionar: um demérito só", async () => {
    const app = await novoApp();
    const pedidos = [];
    const vai = app.api.setAppPrefs.bind(app.api);
    app.api.setAppPrefs = (ch) => (pedidos.push(ch), vai(ch));
    app._openDemeritForm();
    app._setForm({ title: "Toalha molhada na cama" });
    await Promise.all([app._saveDemeritForm(), app._saveDemeritForm()]);
    assert.equal(pedidos.length, 1);
    app._openSheet("pessoa", { name: "Beto", mode: "add" });
    await Promise.all([app._savePessoa(), app._savePessoa()]);
    assert.equal(pedidos.length, 2);
  });

  it("o Restaurar que termina com outra janela aberta não mexe nela: o que a pessoa escreveu fica, e o que faltou abre quando ela fechar", async () => {
    const app = await novoApp();
    app.toggleAttribute = app.setAttribute = app.removeAttribute = () => {};
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    const espera = async (pronto) => {
      for (let i = 0; i < 100 && !pronto(); i++) await new Promise((r) => setTimeout(r, 10));
      assert.ok(pronto());
    };
    /** Restaura, fecha a pergunta no meio, abre o Adicionar e escreve; só então o servidor responde. */
    const noMeio = async (resposta) => {
      let responde;
      app.api.restoreBackup = () => new Promise((ok) => (responde = () => ok(resposta)));
      app._confirmRestoreBackup({ name: "cronologia.json", date: Date.now() });
      const fim = app._form.run();
      assert.equal(app._form.andando, "Restaurando…");
      app._closeSheet();
      await espera(() => !app._sheet);
      app._openForm();
      await espera(() => app._sheet === "form");
      app._setForm({ title: "Aniversário do Beto", notes: "levar o bolo" });
      responde();
      await fim;
      assert.deepEqual([app._sheet, app._form.title, app._form.notes], ["form", "Aniversário do Beto", "levar o bolo"]);
    };
    await noMeio({ events: 3, faltou: [] });
    assert.deepEqual(avisos, ["Backup restaurado. 3 eventos voltaram aos calendários"]);
    app._sairDescartar();
    await espera(() => !app._sheet);
    await noMeio({ events: 3, faltou: [{ nome: "Casa", eventos: 1, motivo: "recusou", quais: ["Pia"] }] });
    assert.equal(avisos.at(-1), "Backup restaurado. Nem tudo voltou: feche esta janela para ver.");
    app.updated(new Map());
    await new Promise((r) => setTimeout(r, 500));
    assert.equal(app._sheet, "form");
    app._sairDescartar();
    await espera(() => !app._sheet);
    app.updated(new Map()); // a tela sem a janela
    await espera(() => app._sheet === "faltou");
    assert.match(render(app._renderFaltou()).html, /Casa · 1 evento/);
  });

  it("o Placar compacto dos blocos do CorrerIA com o respiro de baixo igual ao de cima", () => {
    assert.match(CAL, /\.now-board\.compacto \.ranking \{ gap: 6px; padding-bottom: 16px;/);
  });
});
