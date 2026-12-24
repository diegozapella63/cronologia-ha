// CronologIA 1.201.0 (o dono, com o print das escolhas da Duração estimada de outro app, sem ícone: "nao temos algum padrão
// que todos os botões tem que ter icones?"; "revisar todos os apps"; o PADROES.md, «Seções e ícones» e «O texto de um botão
// nunca é cortado»: todo botão com texto tem o ícone, também as escolhas em botões). Cada janela desenhada aqui não tem um
// botão com texto sem o ícone (as letras dos dias, a bolinha de cor, o avatar e a pizza ficam de fora); nenhum CSS esconde o
// ícone por falta de lugar (só nas abas; o semcorte.js tira, e só no fim). No app inteiro, com a MockApi da prévia; tudo
// inventado (Ana e Beto).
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
const { text, render, labels } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { ICONS } = await import("../../frontend/src/icons.js");
const { DatePick, quickIc } = await import("../../frontend/src/datepick.js");
const { ROTULOS, ROTULO_IC } = await import("../../frontend/src/anexos-ui.js");
const { FREQ_IC, DUR_IC } = await import("../../frontend/src/models.js");
const { renderCronologiaGraficos } = await import("../../frontend/src/graficos-relatorio.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ler = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

/** Os nomes dos botões com texto e sem o ícone. Ficam de fora as letras dos dias, a bolinha de cor, o avatar e a pizza, o
    campo de hora e de data (o .pickf, que é o campo, com o ícone no título) e a linha de uma lista com a caixa de marcar. */
function semIcone(view) {
  const fora = [];
  for (const [, attrs, dentro] of render(view).html.matchAll(/<button\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/button>/g)) {
    const nome = text(dentro);
    if (!nome || /class="[^"]*\b(?:wdp|pickf)\b/.test(attrs) || /class="(?:dot|cat-dot|avatar[^"]*|pie|chk[^"]*)"/.test(dentro)) continue;
    if (!/^\s*<svg\b/.test(dentro) && !/<span class="avatar[^"]*">\s*<svg\b/.test(dentro)) fora.push(nome);
  }
  return fora;
}
/** Quantos botões com texto a janela tem (para o teste não passar por não achar nenhum). */
const comTexto = (view) => [...render(view).html.matchAll(/<button\b(?:[^>"']|"[^"]*"|'[^']*')*>([\s\S]*?)<\/button>/g)].filter(([, d]) => text(d)).length;

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  for (let i = 0; i < 100 && !app._home; i++) await espera(10); // o índice da Agora (o placar)
  app._showToast = () => {};
  return app;
}

describe("1.201.0: o ícone em todo botão e escolha", () => {
  it("o evento: o Repete (o Não com o x, os outros com o repeat), também o dia todo", async () => {
    const app = await abrir();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    assert.deepEqual(semIcone(app._renderFormSheet()), []);
    const rep = render(app._renderFormSheet()).html.match(/<div class="seg seg-grid rep-seg"[\s\S]*?<\/div>/)[0];
    assert.equal((rep.match(/role="radio"[^>]*>\s*<svg/g) || []).length, 6, "as seis do Repete com o ícone (1.219.0: com o Outro)");
    assert.deepEqual([...rep.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]), ["Não", "Todo dia", "Toda semana", "Todo mês", "Todo ano", "Outro"], "1.221.0: as palavras da rotina, do remédio e da conta");
    app._setForm({ allDay: true });
    assert.deepEqual(semIcone(app._renderFormSheet()), []);
  });

  it("os cadastros: Repete, Por quanto tempo e Até quando, os Horários, o A cada, o Mostrar antes", async () => {
    const app = await abrir();
    for (const kind of ["rotina", "remedio", "manutencao", "conta"]) {
      app._openKindForm({ kind });
      await espera(0);
      for (const dur of kind === "remedio" ? ["sempre", "dias", "ate"] : ["sempre", "ate"]) {
        app._setForm({ dur });
        const v = app._renderKindForm();
        assert.ok(comTexto(v) > 5, `${kind}: os botões desenhados`);
        assert.deepEqual(semIcone(v), [], `${kind}, ${dur}`);
      }
    }
    app._openKindForm({ kind: "rotina" });
    await espera(0);
    assert.deepEqual(labels(app._renderKindForm()).filter((l) => /Todo dia|Dia sim|Dias da semana|A cada…|Todo mês|Depois de feita|Só uma vez/.test(l)), ["Todo dia", "Dia sim, dia não", "Dias da semana", "A cada…", "Todo mês", "Depois de feita", "Só uma vez"], "os nomes não mudam");
    app._openKindForm({ kind: "manutencao" });
    await espera(0);
    app._setForm({ everyOutro: true, warnOutro: true }); // 1.219.0: a unidade fica na linha do Outro
    const h = render(app._renderKindForm()).html;
    assert.match(h, /<svg[^>]*>[\s\S]*?<\/svg><span>1 dia<\/span>/, "o Mostrar antes com o sino, antes do nome");
    assert.match(h, /<svg[^>]*>[\s\S]*?<\/svg><span>meses<\/span>/, "a unidade do A cada com o ícone");
  });

  it("no celular, as sete do Repete da rotina em três colunas (3 + 3 + 1), para o nome caber ao lado do ícone", async () => {
    const app = await abrir();
    app._openKindForm({ kind: "rotina" });
    await espera(0);
    assert.match(render(app._renderKindForm()).html, /<div class="seg seg-grid" role="radiogroup" aria-label="Repete" data-n="7" style="grid-template-columns:repeat\(4,1fr\)">/);
    app._openKindForm({ kind: "remedio" });
    await espera(0);
    assert.match(render(app._renderKindForm()).html, /<div class="seg seg-grid" role="radiogroup" aria-label="Repete" data-n="5" style="grid-template-columns:repeat\(3,1fr\)">/);
    assert.match(ler("frontend/src/styles.js"), /@media \(max-width: 560px\) \{\s*\.seg\.seg-grid\[data-n="7"\] \{\s*grid-template-columns: repeat\(3, 1fr\) !important;\s*\}\s*\.seg\.seg-grid\[data-n="7"\] > button:last-child \{\s*grid-column: 1 \/ -1 !important;/);
  });

  it("cada frequência e cada duração com um ícone que existe; o Só uma vez com o x, como o Não do Repete", () => {
    for (const k of ["diario", "alternado", "semana", "intervalo", "mensal", "depois", "uma"]) assert.ok(ICONS[FREQ_IC[k]], `frequência ${k}`);
    for (const k of ["sempre", "dias", "ate"]) assert.ok(ICONS[DUR_IC[k]], `duração ${k}`);
    assert.deepEqual([FREQ_IC.uma, FREQ_IC.diario, DUR_IC.dias, DUR_IC.ate], ["x", "repeat", "hourglass", "calendar"]);
  });

  it("o placar: o tipo de prêmio, os pontos do demérito e os pontos avulsos", async () => {
    const app = await abrir();
    app._openPrize("current");
    await espera(0);
    for (const mode of ["todos", "cada"]) {
      app._setForm({ mode });
      assert.deepEqual(semIcone(app._renderPrizeSheet()), [], mode);
    }
    assert.match(render(app._renderPrizeSheet()).html, /<svg[^>]*>[\s\S]*?<\/svg><span>O mesmo para todos<\/span>[\s\S]*?<svg[^>]*>[\s\S]*?<\/svg><span>Um para cada pessoa<\/span>/);
    app._openDemeritForm();
    await espera(0);
    assert.deepEqual(semIcone(app._renderDemeritSheet()), []);
    assert.match(text(app._renderDemeritSheet()), /−2 −3 −5 −10 −20 Outro/, "os nomes não mudam");
    app._openSheet("extra", { who: "Aurora", points: 10, title: "" });
    await espera(0);
    assert.deepEqual(semIcone(app._renderExtraSheet()), []);
    assert.match(text(app._renderExtraSheet()), /\+5 \+10 \+20 \+30 \+50/);
  });

  it("Trazer do ResolvIA: o Marcar todas com o check e o Desmarcar todas com o x", async () => {
    const app = await abrir();
    const items = [
      { uid: "a1", summary: "Regar as plantas", date: "2026-12-20", every: 2 },
      { uid: "b2", summary: "Tirar o lixo", date: "2026-12-21" },
    ];
    app._form = { step: "review", preview: { name: "Casa", items }, chosen: [] };
    let h = render(app._renderBringSheet()).html;
    assert.match(h, /class="text-btn"[^>]*>\s*<svg[^>]*>[\s\S]*?<\/svg><span>Marcar todas<\/span>/);
    assert.deepEqual(semIcone(app._renderBringSheet()), []);
    app._form = { ...app._form, chosen: ["a1", "b2"] };
    h = render(app._renderBringSheet()).html;
    assert.match(h, /class="text-btn"[^>]*>\s*<svg[^>]*>[\s\S]*?<\/svg><span>Desmarcar todas<\/span>/);
  });

  it("os anexos: o que é o arquivo, cada rótulo com o ícone dele", async () => {
    const app = await abrir();
    for (const [tipo, lista] of Object.entries(ROTULOS)) {
      const v = app._anxRotulos(tipo, lista[0][0], () => {});
      assert.equal(comTexto(v), lista.length);
      assert.deepEqual(semIcone(v), [], tipo);
      for (const [k] of lista) assert.ok(ICONS[ROTULO_IC[k]], `${tipo}: ${k}`);
    }
    assert.deepEqual([ROTULO_IC.boleto, ROTULO_IC.comprovante, ROTULO_IC.garantia, ROTULO_IC.manual, ROTULO_IC.bula], ["receipt", "circle-check", "shield", "book-open", "pill"]);
  });

  it("o campo de data: os atalhos com o ícone do Prazo do ResolvIA, e o nenhuma data (Um dia) com o x", () => {
    const campo = (props) => Object.assign(Object.create(DatePick.prototype), { value: "", kind: "futuro", min: "", max: "", weekStart: 1, bid: "", none: "", label: "Data", _month: null, _months: false }, props).render();
    for (const kind of ["futuro", "passado", "livre"]) assert.deepEqual(semIcone(campo({ kind })), [], kind);
    const v = campo({ kind: "nenhum", none: "Um dia" });
    assert.deepEqual([comTexto(v), semIcone(v)], [2, []], "o Um dia e o Outra data");
    assert.deepEqual(["Hoje", "Amanhã", "Ontem", "Sábado", "Próx. semana"].map(quickIc), ["sun", "sunrise", "undo-2", "calendar-days", "calendar-days"]);
    for (const n of ["sun", "sunrise", "undo-2", "calendar-days"]) assert.ok(ICONS[n], n);
    // o mesmo do ResolvIA (o quickIc de lá)
    const rv = (() => {
      try {
        return readFileSync(new URL("../../../resolvia-ha/frontend/src/resolvia-panel.js", import.meta.url), "utf8");
      } catch {
        return "";
      }
    })();
    if (rv) assert.match(rv, /const quickIc = \(label\) => \(\{ Hoje: "sun", "Amanhã": "sunrise", Ontem: "undo-2" \}\)\[label\] \|\| "calendar-days";/);
  });

  it("os Gráficos: cada período com o calendar-range e, 1.219.0, o Outro com o lápis", () => {
    localStorage.setItem("cronologia-graficos-filtros-fechado", "false"); // aberto (no celular, a primeira vez é fechado)
    const ic = (name) => `<svg data-ic="${name}"></svg>`;
    const host = {
      app: {},
      _desk: false,
      _grafData: null,
      _cals: () => [],
      _app(k, d) {
        return this.app[k] === undefined ? d : this.app[k];
      },
      _saveAppPrefs() {},
      _secHead: (i, t) => `<h3>${t}</h3>`,
      _renderHead: (t) => `<h1>${t}</h1>`,
      _loadGrafRel() {},
      requestUpdate() {},
    };
    const h = render(renderCronologiaGraficos(host, ic)).html;
    const linha = h.match(/<div class="field per-field"[\s\S]*?<\/div>/)[0];
    assert.deepEqual([...linha.matchAll(/<button[^>]*>\s*<svg data-ic="([\w-]+)"><\/svg><span>([^<]+)<\/span>/g)].map((m) => `${m[1]} ${m[2]}`), ["Esta semana", "Últimos 7 dias", "Este mês", "Mês passado", "Últimos 30 dias", "Últimos 3 meses", "Último ano"].map((n) => `calendar-range ${n}`));
    assert.match(linha, /<button[^>]*>\s*<svg class="i"[^>]*>(?:(?!<\/button>)[\s\S])*<span>Outro<\/span><\/button>\s*<\/div>$/, "o Outro no fim, com o ícone");
  });

  it("o +N o dia todo da Agora e o +N da manutenção no placar com o ícone", () => {
    assert.match(ler("frontend/src/cronologia-app.js"), /<button class="ad-chip more" @click=\$\{[^}]*\}>\$\{icon\("chevron-down"\)\}<span>\+\$\{allDay\.length - shownAllDay\.length\} o dia todo<\/span><\/button>/);
    assert.match(ler("frontend/src/rewards.js"), /<button class="pts btn-pts" @click=\$\{[^}]*\}>\$\{icon\("check"\)\}<span>\+\$\{m\.points\}<\/span><\/button>/);
    const css = ler("frontend/src/cal-styles.js");
    assert.match(css, /\.btn-pts \{\s*display: inline-flex;\s*align-items: center;\s*justify-content: center;\s*gap: 4px;/);
    assert.match(css, /\.ad-chip\.more > \.i \{\s*width: 16px;\s*height: 16px;/);
  });

  it("nenhum CSS esconde o ícone de um botão por falta de lugar: só nas abas (Configurações e as vistas do Calendário)", () => {
    const escondem = [];
    for (const f of ["frontend/src/styles.js", "frontend/src/cal-styles.js", "frontend/src/anexos-ui.js", "frontend/src/graficos-relatorio.js"])
      for (const [, sel] of ler(f).matchAll(/([^{}]+)\{\s*display:\s*none;?\s*\}/g)) {
        const s = sel.replace(/\/\*[\s\S]*?\*\//g, "").trim();
        if (/(^|[\s>])(\.i|svg)(\s*,|$)|> \.i$|\s\.i$/.test(s)) escondem.push(s);
      }
    assert.deepEqual(escondem.sort(), [".more-tabs .i"]); // 1.215.0: as abas do Calendário com o ícone no celular (o dono: "Faltou ícone nos botões")
  });
});
