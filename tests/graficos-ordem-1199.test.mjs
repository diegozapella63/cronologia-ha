// CronologIA 1.199.0 (o dono: «em todos os apps na parte de gráficos ter a opção de ordem dos cards»; «no mesmo padrão do
// agora do correria»): a ordem dos cartões dos Gráficos e quais aparecem, nos ajustes do app (charts_order, charts_hidden).
// 1.199.2 (o dono: «Tem que ficar na aba no botão lá debaixo»): saiu de Configurações › Opções e foi para o botão Ordem
// dos cartões no fim dos Gráficos, a janela da Agora (ordem-cartoes.js). Uma casa inventada (Ana e Beto).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { render, fire, text, click } from "./_lit.mjs";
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
  _sheetHead: (t) => `<h3>${t}</h3>`,
  _openSheet(name) {
    this.opened = name;
  },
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
    assert.deepEqual(TODOS, ["resumo", "quem", "doses", "mensal", "pontos", "atrasadas", "remedios", "cotas"]);
    // sem chave AirLabs, o cartão cotas fica oculto
    assert.deepEqual(paineis(host()), ["resumo", "quem", "doses", "mensal", "pontos", "atrasadas", "remedios"]);
    // com chave AirLabs, o cartão cotas aparece no fim (no padrão de barras do CorrerIA)
    const comCota = host({}, { _voos: { tem_chave: true, cota: { usadas: 12, limite: 1000, restam: 988 }, voos: [] } });
    assert.deepEqual(paineis(comCota), TODOS);
    const htmlCota = render(renderCronologiaGraficos(comCota, ic)).html;
    assert.match(htmlCota, /Cotas das integrações/);
    assert.match(htmlCota, /Voos \(AirLabs\)/);
    assert.match(htmlCota, /12\/1\.000/);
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

describe("1.199.2 Gráficos › Ordem dos cartões (o botão no fim da aba, a janela da Agora)", () => {
  it("o botão Ordem dos cartões no fim dos Gráficos, como o da Agora; ele abre a janela", () => {
    const h = host();
    const t = render(renderCronologiaGraficos(h, ic)).html;
    assert.match(t, /<button class="add-line now-order"[^>]*>.*Ordem dos cartões<\/button>\s*<\/section>/s);
    assert.ok(t.lastIndexOf("g-grid") < t.indexOf("now-order"), "depois dos cartões");
    fire(renderCronologiaGraficos(h, ic), "Ordem dos cartões");
    assert.equal(h.opened, "graficos");
  });
  it("carregando, sem o botão; todos escondidos, o botão fica para mostrar de novo", () => {
    assert.doesNotMatch(render(renderCronologiaGraficos(host({}, { _grafData: null }), ic)).html, /now-order/);
    assert.match(render(renderCronologiaGraficos(host({ charts_hidden: TODOS }), ic)).html, /<div class="empty"><p>Todos os cartões estão escondidos\. Mostre algum em Ordem dos cartões\.<\/p><\/div><\/div>[\s\S]*now-order/);
  });
  it("a janela da Agora: o título, a frase, uma linha por cartão com a alça e a chave Mostrar", () => {
    const h = render(renderGraficosOrdem(host(), ic)).html;
    assert.match(h, /<h3>Ordem dos cartões<\/h3>/);
    assert.match(h, /A ordem dos Gráficos e quais cartões aparecem, para todos da casa\./);
    assert.match(h, /<ol class="now-cards">/);
    assert.deepEqual(linhas(host()), TODOS);
    assert.match(h, /aria-label="Arrastar Doses de remédio" title="Arrastar para mudar a ordem"/);
    assert.match(h, /aria-label="Mostrar Pontos por pessoa"/);
    assert.ok(!/Subir|Descer/.test(h));
    assert.match(h, /<\/ol>\s*<div class="sheet-actions">\s*<button class="btn outline" disabled[^>]*>[^V]*Voltar à ordem de sempre<\/button>\s*<\/div>\s*$/, "1.230.0: no pé da janela; 1.199.3: na ordem de sempre, desativado");
    const off = render(renderGraficosOrdem(host({ charts_hidden: ["pontos"] }), ic)).html;
    assert.match(off, /class="row nc-row off" data-card="pontos"/);
    assert.match(off, /checked="false"[^>]*aria-label="Mostrar Pontos por pessoa"/);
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
    assert.deepEqual(h.saved.at(-1).charts_order, ["remedios", "resumo", "quem", "doses", "mensal", "pontos", "atrasadas", "cotas"]);
  });
  it("com uma ordem própria (a guardada em Opções vale igual): o Voltar à ordem de sempre apaga a ordem", () => {
    const h = host({ charts_order: ["remedios"] });
    assert.deepEqual(linhas(h).slice(0, 2), ["remedios", "resumo"]);
    fire(renderGraficosOrdem(h, ic), "Voltar à ordem de sempre");
    assert.deepEqual(h.saved.at(-1), { charts_order: null });
  });
  it("saiu de Configurações › Opções; a Agora e os Gráficos usam a mesma janela", () => {
    assert.doesNotMatch(graficosRelatorioStyles.cssText, /g-ordem/);
    const app = readFileSync(new URL("../frontend/src/cronologia-app.js", import.meta.url), "utf8");
    assert.match(app, /_cardDragStart\(ev, soltar = \(id, to\) => this\._dropNowCard\(id, to\)\) \{/);
    assert.match(app, /if \(st\.target !== index\) soltar\(row\.dataset\.card, rows\[st\.target\]\.dataset\.card\);/);
    assert.doesNotMatch(app, /\$\{renderGraficosOrdem\(this, icon\)\}/);
    assert.match(app, /this\._sheet === "graficos"\) body = renderGraficosOrdem\(this, icon\)/);
    assert.match(app, /return ordemJanela\(this, icon, \{\r?\n\s+note: "A ordem do Agora e quais cartões aparecem, só para você\."/);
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

describe("1.224.0: os Gráficos da casa nova", () => {
  const vazio = (nova) => {
    const abriu = [];
    const h = host({}, { _casaNova: () => nova, _openKindForm: (x) => abriu.push(x.kind) });
    h._grafData = { ...h._grafData, resumo: { ...h._grafData.resumo, total: 0 } };
    return { v: renderCronologiaGraficos(h, ic), abriu };
  };
  it("a frase e o botão que resolve, no lugar dos cartões zerados", () => {
    const { v, abriu } = vazio(true);
    assert.match(text(v), /Nada para mostrar ainda Os gráficos aparecem com a primeira rotina ou o primeiro evento\./);
    assert.doesNotMatch(render(v).html, /id="cg-resumo"/);
    click(v, /Nova rotina/);
    assert.deepEqual(abriu, ["rotina"]);
  });
  it("quem já usa o app, num período sem nada, continua com o Resumo", () => {
    assert.match(render(vazio(false).v).html, /id="cg-resumo"/);
  });
});
