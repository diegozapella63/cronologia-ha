// CronologIA 1.199.0 (o dono: «em todos os apps na parte de gráficos ter a opção de ordem dos cards»; «no mesmo padrão do
// agora do correria»): Configurações › Opções › Gráficos, a ordem dos cartões dos Gráficos e quais aparecem, nos ajustes
// do app (charts_order, charts_hidden). Uma casa inventada (Ana e Beto).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fire } from "./_lit.mjs";
import { CARTOES_GRAFICOS, ordemGraficos, moverGrafico, renderGraficosOrdem, renderCronologiaGraficos, renderCronologiaRelatorio, graficosRelatorioStyles } from "../frontend/src/graficos-relatorio.js";
import { readFileSync } from "node:fs";

const TODOS = CARTOES_GRAFICOS.map((c) => c.id);
const ic = (name) => `<i data-ic="${name}"></i>`;
const juntando = { frase: "", sinal: "neutro", ainda: false };
const ST = {
  periodo: { startBr: "01/12/2026", endBr: "31/12/2026", dias: 31 },
  resumo: { total: 3, mediaDia: 0.1, eventos: 1, rotinasTotal: 1, rotinasFeitas: 1, rotinasPct: 100, remediosTotal: 1, remediosTomados: 1, remediosPct: 100, pontosTotal: 10 },
  remedios: [{ nome: "Vitamina D", quem: "Ana", dose: "1 gota", horarios: ["08:00"], tomadas: 4, previstas: 4, pct: 100 }],
  rotinas: [], compromissos: [], compromissosTotal: 0,
  pontos: [{ nome: "Beto", pontos: 10 }],
  pontosFrase: { frase: "Só Beto fez pontos: 10.", sinal: "neutro" },
  atrasadas: { frase: "Nenhuma rotina ou manutenção atrasada.", sinal: "bom", total: 0, comodos: [] },
  quemFaz: { ...juntando, pessoas: [{ nome: "Ana", rotinas: 1, manutencoes: 0, total: 1, pct: 100 }], serie: [] },
  doses: { ...juntando, dias: [{ dia: "2026-12-01", t: 1, a: 0, p: 0 }], t: 1, a: 0, p: 0, total: 1, media: 100 },
  mensal: { ...juntando, meses: [{ mes: "2026-12", rotulo: "dez", pct: 100, dosesPct: 100 }] },
};
const host = (app = {}, extra = {}) => ({
  saved: [],
  app: { ...app },
  _desk: false,
  _grafData: ST,
  _cals: () => [],
  _app(k, d) {
    return this.app[k] === undefined ? d : this.app[k];
  },
  _saveAppPrefs(c) {
    this.saved.push(c);
    Object.assign(this.app, c);
  },
  _cardDragStart(e, soltar) {
    this.drag = soltar;
  },
  _secHead: (i, t, sub = "") => `<h3>${i}:${t}:${sub}</h3>`,
  _renderHead: (t) => `<h1>${t}</h1>`,
  _loadGrafRel() {},
  requestUpdate() {},
  ...extra,
});
const paineis = (h) => [...render(renderCronologiaGraficos(h, ic)).html.matchAll(/id="cg-([a-z]+)"/g)].map((m) => m[1]).filter((id) => id !== "filtros");
const linhas = (h) => [...render(renderGraficosOrdem(h, ic)).html.matchAll(/data-card="([^"]+)"/g)].map((m) => m[1]);

describe("1.199.0 Gráficos: a ordem dos cartões", () => {
  it("sem nada guardado: a ordem de sempre, a dos Gráficos de antes", () => {
    assert.deepEqual(ordemGraficos(null), TODOS);
    assert.deepEqual(TODOS, ["resumo", "quem", "doses", "mensal", "pontos", "atrasadas", "remedios"]);
    assert.deepEqual(paineis(host()), TODOS);
  });
  it("a guardada primeiro; um id que não existe mais sai; repetido, só a primeira vez; um novo, no fim", () => {
    assert.deepEqual(ordemGraficos(["remedios", "sumiu", "remedios", "resumo"]).slice(0, 3), ["remedios", "resumo", "quem"]);
    assert.deepEqual(ordemGraficos({}), TODOS);
    assert.deepEqual(ordemGraficos(["b", "a"], ["a", "b", "novo"]), ["b", "a", "novo"]);
  });
  it("moverGrafico: o solto vai para o lugar do outro", () => {
    assert.deepEqual(moverGrafico(["a", "b", "c"], "c", "a"), ["c", "a", "b"]);
    assert.deepEqual(moverGrafico(["a", "b"], "a", "a"), ["a", "b"]);
    assert.deepEqual(moverGrafico(["a", "b"], "x", "a"), ["a", "b"]);
  });
  it("os Gráficos na ordem guardada, sem os escondidos", () => {
    assert.deepEqual(paineis(host({ charts_order: ["remedios", "pontos"], charts_hidden: ["resumo", "doses"] })), ["remedios", "pontos", "quem", "mensal", "atrasadas"]);
    assert.deepEqual(paineis(host({ charts_hidden: TODOS })), []);
  });
  it("um servidor de antes (sem o histórico): os três do histórico não aparecem, em nenhuma ordem", () => {
    const h = host({ charts_order: ["mensal", "doses", "quem"] }, { _grafData: { ...ST, quemFaz: undefined } });
    assert.deepEqual(paineis(h), ["resumo", "pontos", "atrasadas", "remedios"]);
  });
  it("o Relatório segue com tudo, na ordem dele", () => {
    const r = render(renderCronologiaRelatorio(host({ charts_hidden: TODOS }, { _relData: ST }), ic)).html;
    assert.deepEqual([...r.matchAll(/id="cr-(quem|doses|mensal)"/g)].map((m) => m[1]), ["quem", "doses", "mensal"]);
  });
});

describe("1.199.0 Configurações › Opções › Gráficos", () => {
  it("uma linha por cartão, com a alça e a chave Mostrar", () => {
    const h = render(renderGraficosOrdem(host(), ic)).html;
    assert.match(h, /<h3>chart-column:Gráficos:A ordem e quais cartões aparecem nos Gráficos\.<\/h3>/);
    assert.deepEqual(linhas(host()), TODOS);
    assert.match(h, /aria-label="Arrastar Doses de remédio" title="Arrastar para mudar a ordem"/);
    assert.match(h, /aria-label="Mostrar Pontos por pessoa"/);
    assert.ok(!/Subir|Descer/.test(h));
    assert.match(render(renderGraficosOrdem(host({ charts_hidden: ["pontos"] }), ic)).html, /class="row nc-row off" data-card="pontos"/);
  });
  it("a chave Mostrar guarda e tira o escondido; sem nenhum, apaga o ajuste", () => {
    const h = host();
    fire(renderGraficosOrdem(h, ic), "Mostrar Pontos por pessoa", "change", { target: { checked: false } });
    assert.deepEqual(h.saved.at(-1), { charts_hidden: ["pontos"] });
    fire(renderGraficosOrdem(h, ic), "Mostrar Pontos por pessoa", "change", { target: { checked: true } });
    assert.deepEqual(h.saved.at(-1), { charts_hidden: null });
  });
  it("a alça usa o arrastar da Ordem dos cartões e, solto, guarda a ordem inteira", () => {
    const h = host();
    fire(renderGraficosOrdem(h, ic), "Arrastar Remédios", "pointerdown");
    h.drag("remedios", "resumo");
    assert.deepEqual(h.saved.at(-1).charts_order, ["remedios", "resumo", "quem", "doses", "mensal", "pontos", "atrasadas"]);
  });
  it("o estilo da lista; o arrastar aceita quem recebe o solto (o Agora segue com o dele)", () => {
    assert.match(graficosRelatorioStyles.cssText.replace(/\s+/g, " "), /\.g-ordem \{ list-style: none;/);
    const app = readFileSync(new URL("../frontend/src/cronologia-app.js", import.meta.url), "utf8");
    assert.match(app, /_cardDragStart\(ev, soltar = \(id, to\) => this\._dropNowCard\(id, to\)\) \{/);
    assert.match(app, /if \(st\.target !== index\) soltar\(row\.dataset\.card, rows\[st\.target\]\.dataset\.card\);/);
    assert.match(app, /\$\{renderGraficosOrdem\(this, icon\)\}\r?\n\s+\$\{this\._renderShortcut\(\)\}/);
  });
});

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Store } from "../cronologia/rootfs/app/lib/store.js";

describe("1.199.0 o servidor guarda a ordem e os escondidos", () => {
  it("só ids curtos, sem repetir; vazia ou inválida apaga; um backup importado leva junto", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-graf-"));
    const store = new Store(dir, { info() {}, warn() {}, error() {}, debug() {} });
    store.setApp({ charts_order: ["remedios", "remedios", "Resumo", 3, "resumo"], charts_hidden: ["pontos"] });
    assert.deepEqual(store.prefs.app.charts_order, ["remedios", "resumo"]);
    assert.deepEqual(store.prefs.app.charts_hidden, ["pontos"]);
    store.replaceAll(JSON.parse(JSON.stringify(store.data)), "teste");
    assert.deepEqual(store.prefs.app.charts_order, ["remedios", "resumo"], "importado (o normalize estrito)");
    store.setApp({ charts_order: "remedios", charts_hidden: [] });
    assert.equal(store.prefs.app.charts_order, undefined);
    assert.equal(store.prefs.app.charts_hidden, undefined);
    if (store.timer) clearTimeout(store.timer);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
