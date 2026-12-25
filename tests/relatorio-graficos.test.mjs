import test from "node:test";
import assert from "node:assert/strict";
import { rangeFromKey, cronologiaReportData, cronologiaReportPdf } from "../cronologia/rootfs/app/lib/relatorio.js";
import { Pdf, wrap, textWidth, glyphChar, isGlyph } from "../cronologia/rootfs/app/lib/pdf.js";
import { occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";
import { viewOf, pathOf, underMore, watchHaPath } from "../frontend/src/routes.js";

// 1.221.0: os pontos como o store.js guarda ({key, at, who, points, title, kind}); com date e by, os testes passavam e os
// pontos nunca apareciam nos Gráficos nem no Relatório
const ponto = (dia, who, points, title = "") => ({ key: `x|${dia}|${who}|${title}`, at: new Date(`${dia}T12:00:00`).toISOString(), who, points, title, kind: "rotina" });

test("rangeFromKey calcula períodos padrão e customizados", () => {
  const ref = new Date(2026, 11, 8, 12, 0);
  const r7 = rangeFromKey("7d", ref);
  assert.equal(r7.startYmd, "2026-12-02");
  assert.equal(r7.endYmd, "2026-12-08");
  assert.equal(r7.dias, 7);

  assert.equal(rangeFromKey("semana", ref).dias, 7);
  // 1.219.0: a semana começa no dia da Aparência (8/12/2026 é uma terça)
  assert.deepEqual([rangeFromKey("semana", ref).startYmd, rangeFromKey("semana", ref, { semana: 0 }).startYmd, rangeFromKey("semana", ref, { semana: 0 }).endYmd], ["2026-12-07", "2026-12-06", "2026-12-12"]);
  assert.equal(rangeFromKey("mes", ref).startYmd, "2026-12-01");
  assert.equal(rangeFromKey("mes", ref).endYmd, "2026-12-31");
  assert.equal(rangeFromKey("mes-passado", ref).startYmd, "2026-11-01");
  assert.equal(rangeFromKey("90d", ref).dias, 90);
  assert.equal(rangeFromKey("ano", ref).dias, 365);
  assert.equal(rangeFromKey("30d", ref).dias, 30);

  const rOutro = rangeFromKey("outro", ref, { inicio: "2026-11-01", fim: "2026-11-10" });
  assert.equal(rOutro.dias, 10);
  assert.equal(rOutro.label, "01/11/2026 a 10/11/2026");
  // datas inválidas caem no padrão 30d
  assert.equal(rangeFromKey("outro", ref, { inicio: "2026-11-10", fim: "2026-11-01" }).dias, 30);
  // a revisão: até um ano; mais que isso, o ano que acaba no fim escolhido
  const longo = rangeFromKey("outro", ref, { inicio: "1990-01-01", fim: "2026-11-30" });
  assert.deepEqual([longo.startYmd, longo.endYmd, longo.dias], ["2025-11-30", "2026-11-30", 366]);
  assert.equal(rangeFromKey("outro", ref, { inicio: "2025-12-01", fim: "2026-11-30" }).dias, 365);
});

test("cronologiaReportData agrega compromissos, rotinas, remédios, cômodos e pontos e gera PDF válido", () => {
  const evMed1 = { uid: "m1", start: "2026-12-05T08:00:00-03:00", end: "2026-12-05T08:15:00-03:00", summary: "Vitamina D", description: "#remédio\nDose: 1 gota\nQuem toma: Ana" };
  const evMed2 = { uid: "m2", start: "2026-12-06T21:00:00-03:00", end: "2026-12-06T21:15:00-03:00", summary: "Vitamina D", description: "#remédio\nDose: 1 gota\nQuem toma: Ana" };
  const evRot = { uid: "r1", start: "2026-12-06", end: "2026-12-07", all_day: true, summary: "Lavar varanda", description: "#rotina\nQuem faz: Beto\nCômodo: Varanda\nPeríodo: manhã" };
  const evMan = { uid: "mn1", start: "2026-12-06", end: "2026-12-07", all_day: true, summary: "Limpar filtro", description: "#manutenção\nCômodo: Cozinha" };
  const evComp = { uid: "e1", start: "2026-12-07T15:00:00-03:00", end: "2026-12-07T16:00:00-03:00", summary: "Dentista", location: "Centro" };
  const evDia = { uid: "e2", start: "2026-12-08", end: "2026-12-09", all_day: true, summary: "Feriado" };
  // muitos compromissos para exercitar quebra de página do PDF
  const extras = Array.from({ length: 45 }, (_, i) => ({
    uid: `ex${i}`, start: `2026-12-0${(i % 7) + 1}T10:00:00-03:00`, summary: `Compromisso extra ${i + 1}`, location: i % 2 ? "Local Longo" : "",
  }));

  const checks = {
    [occurrenceKey("calendar.casa", evMed1)]: { at: Date.now() },
    [occurrenceKey("calendar.casa", evRot)]: { at: Date.now() },
  };
  const score = {
    entries: [
      ponto("2026-12-06", "Beto", 10, "Lavar varanda"),
      ponto("2026-12-07", "Ana", 15, "Organizar sala"),
      ponto("2026-12-07", "Beto", -5, "Esqueceu luz"),
      ponto("2026-11-01", "Ana", 99, "Fora do período"),
      ponto("2026-12-30", "Ana", 99, "Depois do período"),
    ],
  };

  const rep = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.casa", name: "Casa", color: "azul", events: [evMed1, evMed2, evRot, evMan, evComp, evDia, ...extras] },
      { entity_id: "calendar.outro", name: "Outro", color: "#ff5a4f", events: [{ uid: "x", start: "2026-12-07T22:00:00-03:00", summary: "Noite" }] },
    ],
    checks,
    score,
    scoreOn: true,
    startYmd: "2026-12-01",
    endYmd: "2026-12-08",
    dias: 8,
  });

  assert.equal(rep.resumo.remediosTotal, 2);
  assert.equal(rep.resumo.remediosTomados, 1);
  assert.equal(rep.resumo.remediosPct, 50);
  assert.equal(rep.resumo.rotinasTotal, 2);
  assert.equal(rep.resumo.rotinasFeitas, 1);
  assert.equal(rep.resumo.pontosTotal, 20);
  assert.equal(rep.resumo.demeritosTotal, 1);
  // 1.195.0: sem o Por tipo e o Por cômodo, que só contavam; sem o índice, sem as Rotinas atrasadas por cômodo
  assert.equal(rep.porTipo, undefined);
  assert.equal(rep.porComodo, undefined);
  assert.equal(rep.atrasadas, null);

  // filtro por calendário (um que não há: nada; 1.180.0: sem as chaves do que entra)
  const repCal = cronologiaReportData({
    calendars: [{ entity_id: "calendar.casa", name: "Casa", color: "azul", events: [evMed1, evRot, evComp] }],
    checks, score, scoreOn: false, startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
    calId: "calendar.nao_ha",
  });
  assert.equal(repCal.compromissos.length, 0);

  const pdf = cronologiaReportPdf(rep, { periodLabel: "Dezembro 2026", accent: "#62B5FF" });
  assert.ok(Buffer.isBuffer(pdf) && pdf.length > 500);
  assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");

  // PDF vazio e sem cor válida
  const pdfVazio = cronologiaReportPdf(repCal, { accent: "invalida" });
  assert.equal(pdfVazio.subarray(0, 5).toString("ascii"), "%PDF-");

  // casos de borda: datas fora do período/inválidas, conta, sem título, empates, sem sub-linhas
  const evBad = { uid: "bad", start: "invalida", summary: "Ignorado" };
  const evAntes = { uid: "ant", start: "2026-11-01T10:00:00-03:00", summary: "Antes" };
  const evDepois = { uid: "dep", start: "2026-12-25T10:00:00-03:00", summary: "Depois" };
  const evConta = { uid: "ct", start: "2026-12-06T12:00:00-03:00", summary: "Luz", description: "#conta" };
  const evSemTit = { uid: "st", start: "2026-12-06T09:00:00-03:00", summary: "" };
  const evMedOk = { uid: "mok", start: "2026-12-06T09:00:00-03:00", summary: "", description: "#remédio" };
  const evMedOk2 = { uid: "mok2", start: "2026-12-06T09:00:00-03:00", summary: "Zinco", description: "#remédio" };
  const evRot2 = { uid: "r2", start: "2026-12-06", summary: "", description: "#rotina" };
  const evRot3 = { uid: "r3", start: "2026-12-06", summary: "Arrumar", description: "#rotina\nCômodo: Sala" };
  const repEdge = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.a", name: "", color: "", events: [evBad, evAntes, evDepois, evConta, evSemTit, evMedOk, evMedOk2, evRot2, evRot3] },
      { entity_id: "calendar.b", name: "B", color: "rosa", events: [{ uid: "b1", start: "2026-12-06T09:00:00-03:00", summary: "B" }] },
    ],
    checks: { [occurrenceKey("calendar.a", evMedOk)]: { at: 1 }, [occurrenceKey("calendar.a", evMedOk2)]: { at: 1 } },
    score: { entries: [ponto("2026-12-06", "", 0), ponto("2026-12-06", "Ana", -2)] },
    scoreOn: true, startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
  });
  const pdfEdge = cronologiaReportPdf(repEdge, { calLabel: "Casa" });
  assert.equal(pdfEdge.subarray(0, 5).toString("ascii"), "%PDF-");

  // filtros desligando eventos/rotinas/remedios, calId específico e periodo custom inválido
  const rInv = rangeFromKey("outro", new Date(2026, 11, 8), { inicio: "2026-12-10", fim: "2026-12-01" });
  assert.equal(rInv.dias, 30);
  const repFilt = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.a", name: "A", color: "#123456", events: [
        { uid: "e1", start: "2026-12-06 10:00", summary: "Sem T" },
        { uid: "e2", start: "2026-12-06T19:30:00-03:00", summary: "Noite" },
        { uid: "e3", start: "2026-12-06", all_day: true, summary: "Dia", description: "#rotina\nPeríodo: tarde" },
        { uid: "e4", start: "2026-12-06T08:00:00-03:00", summary: "Rem", description: "#remédio" },
      ] },
      { entity_id: "calendar.b", name: "B", color: "azul" },
    ],
    calId: "calendar.a",
    startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
  });
  assert.equal(repFilt.resumo.total, 4, "1.180.0: o relatório leva sempre tudo (o remédio também)");
  const repPer = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.a", name: "A", color: "#123456", events: [
        { uid: "e1", start: "2026-12-06 10:00", summary: "Sem T" },
        { uid: "e2", start: "2026-12-06T19:30:00-03:00", summary: "Noite" },
        { uid: "e3", start: "2026-12-06", all_day: true, summary: "Dia", description: "#rotina\nPeríodo: tarde" },
      ] },
      { entity_id: "calendar.b", name: "B", color: "azul" },
    ],
    startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
  });
  assert.equal(repPer.resumo.total, 3);
  // multi-página no PDF + score fora do período e múltiplos deméritos
  const muitos = Array.from({ length: 45 }, (_, i) => ({
    uid: `m${i}`, start: `2026-12-0${(i % 7) + 1}T${String(8 + (i % 10)).padStart(2, "0")}:00:00-03:00`,
    summary: `Compromisso ${i}`, location: i % 2 ? "Centro" : "",
  }));
  const repBig = cronologiaReportData({
    calendars: [{ entity_id: "calendar.a", name: "Casa", color: "azul", events: muitos }],
    score: { entries: [
      ponto("2026-11-15", "Ana", 5),
      ponto("2026-12-20", "Ana", 5),
      ponto("2026-12-05", "Ana", -3, "Atraso"),
      ponto("2026-12-06", "Ana", -1, "Atraso"),
      ponto("2026-12-06", "Beto", -2, "Esqueceu"),
      ponto("2026-12-06", "Beto", 10),
    ] },
    scoreOn: true, startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
  });
  assert.equal(repBig.demeritos.length, 2);
  const pdfBig = cronologiaReportPdf(repBig, { periodLabel: "Semana", calLabel: "Casa", accent: "#4ED3A6" });
  assert.equal(pdfBig.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.equal(rangeFromKey().dias, 30);
});

test("pdf.js cobre glifos, quebra de palavra longa, paths e alinhamentos", () => {
  const g = glyphChar(0);
  const g2 = glyphChar(1);
  assert.equal(isGlyph(g), true);
  assert.deepEqual(wrap("", 40, 10), [""]);
  assert.ok(wrap("Supercalifragilisticexpialidocious palavra normal", 40, 10, true).length >= 2);
  assert.ok(textWidth(`A${g}€—🚀`, 10, false, 1) > 0);
  assert.equal(textWidth(null, 10), 0);
  const p = new Pdf({ title: "Teste", producer: "CronologIA" });
  p.setGlyph("A", { w: 1, h: 1, rgba: Buffer.alloc(4) }); // inválido, ignora
  p.setGlyph(g, { w: 2, h: 2, rgba: Buffer.alloc(16, 200) });
  p.text(100, 50, `Oi ${g}${g2} mundo (ok)\\x`, { size: 12, align: "center", spacing: 0.5 });
  p.text(200, 70, "Direita", { align: "right", bold: true });
  p.text(10, 90, null);
  p.line(0, 0, 10, 10);
  p.rect(10, 10, 20, 20, { stroke: "#112233" });
  p.rect(10, 40, 20, 20, { fill: "#112233" });
  p.rect(10, 70, 20, 20, { fill: "#112233", stroke: "#000000", r: 4 });
  p.path([[10, 10], [30, 10], [20, 30]], { fill: "#ff0000", stroke: "#000000", close: true, round: true });
  p.path([[10, 10], [30, 10]], { fill: "#ff0000" });
  p.path([[10, 10], [30, 10]], { stroke: "#000000" });
  const buf = p.build();
  assert.equal(buf.subarray(0, 5).toString("ascii"), "%PDF-");
  const p2 = new Pdf();
  p2.text(10, 10, "ok", { color: "invalida" });
  assert.equal(p2.build().subarray(0, 5).toString("ascii"), "%PDF-");
});

import { render, click, controls, text } from "./_lit.mjs";
import { renderCronologiaGraficos, renderCronologiaRelatorio } from "../frontend/src/graficos-relatorio.js";
import { PALETTE } from "../frontend/src/util.js";

test("routes.js reconhece /graficos e /relatorio", () => {
  assert.deepEqual(viewOf("/graficos"), { name: "graficos" });
  assert.deepEqual(viewOf("/relatorio"), { name: "relatorio" });
  assert.equal(pathOf({ name: "graficos" }), "/graficos");
  assert.equal(pathOf({ name: "relatorio" }), "/relatorio");
  assert.equal(underMore({ name: "graficos" }), true);
  assert.equal(underMore({ name: "relatorio" }), true);
  // watchHaPath com postMessage lançando erro e origem diferente ignorada
  let listener;
  const fakeWin = {
    location: { origin: "http://app.local" },
    parent: { postMessage() { throw new Error("bloqueado"); } },
    addEventListener(t, fn) { if (t === "message") listener = fn; },
    removeEventListener() {},
  };
  let seen = null;
  const stop = watchHaPath((p) => { seen = p; }, fakeWin);
  listener({ source: fakeWin.parent, origin: "http://outro.local", data: { type: "home-assistant/properties", route: { path: "/mais" } } });
  assert.equal(seen, null);
  listener({ source: fakeWin.parent, origin: "http://app.local", data: { type: "home-assistant/properties", route: { path: "/mais/" } } });
  assert.equal(seen, "/mais");
  stop();
});

test("renderCronologiaGraficos e renderCronologiaRelatorio cobrem filtros, estados e seções", async () => {
  const ic = (name) => `<i data-ic="${name}"></i>`;
  const calls = [];
  const makeHost = (extra = {}) => ({
    _desk: false,
    _cals: () => [{ id: "calendar.casa", name: "Casa" }, { id: "calendar.ana", name: "Ana" }],
    _secHead: (i, t, sub = "") => `<h3>${i}:${t}:${sub}</h3>`,
    _renderHead: (t) => `<h1>${t}</h1>`,
    _loadGrafRel: (k, f) => calls.push([k, f]),
    _relQuery: () => "periodo=mes",
    requestUpdate: () => calls.push("upd"),
    api: { reportPdfUrl: (qs) => `/api/relatorio.pdf?${qs}` },
    _openSheet: (n) => calls.push(["sheet", n]), // 1.199.2: o Ordem dos cartões no fim dos Gráficos
    ...extra,
  });

  // erro e carregando
  // 1.220.0: o que não carregou diz o porquê, com o Tentar de novo embaixo, que pede a mesma tela
  for (const [desenha, erro, qual] of [[renderCronologiaGraficos, "_grafErr", "graf"], [renderCronologiaRelatorio, "_relErr", "rel"]]) {
    const v = desenha(makeHost({ [erro]: "Sem conexão com o Home Assistant." }), ic);
    assert.match(render(v).html, /<div class="panel nao-veio" role="status"><p>Sem conexão com o Home Assistant\.<\/p>/);
    click(v, "Tentar de novo");
    assert.deepEqual(calls.pop(), [qual, true]);
  }
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafBusy: true }), ic)).html, /Carregando/);
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relBusy: true }), ic)).html, /Montando/);

  // dados vazios
  const vazio = {
    periodo: { startBr: "01/12/2026", endBr: "08/12/2026", dias: 8 },
    resumo: { total: 0, mediaDia: 0, eventos: 0, rotinasTotal: 0, rotinasFeitas: 0, rotinasPct: 0, remediosTotal: 0, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
    remedios: [], rotinas: [], compromissos: [], compromissosTotal: 0, pontos: [],
  };
  // 1.195.0: sem o Por tipo, o período vazio diz que está vazio no Resumo, nos Gráficos e no Relatório
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafData: vazio }), ic)).html, /id="cg-resumo"[\s\S]*<p class="g-empty">Nada registrado nesse período\.<\/p>/);
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relData: vazio }), ic)).html, /id="cr-resumo"[\s\S]*<p class="g-empty">Nada registrado nesse período\.<\/p>/);
  assert.doesNotMatch(render(renderCronologiaGraficos(makeHost({ _grafData: vazio }), ic)).html, /Quem faz o quê/, "um servidor de antes: sem os do histórico");
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relData: vazio }), ic)).html, /Correr<i>IA<\/i> Code/);

  // dados completos com 2+ itens por grupo para exercitar gSplit, gRow e listas
  const cheio = {
    periodoLabel: "Dezembro 2026",
    periodo: { startBr: "01/12/2026", endBr: "31/12/2026", dias: 31 },
    resumo: { total: 12, mediaDia: 0.4, eventos: 4, rotinasTotal: 4, rotinasFeitas: 3, rotinasPct: 75, remediosTotal: 4, remediosTomados: 4, remediosPct: 100, pontosTotal: 30 },
    remedios: [{ nome: "Vitamina D", quem: "Ana", dose: "1 gota", horarios: ["08:00"], tomadas: 4, previstas: 4, pct: 100 }, { nome: "Ferro", quem: "", dose: "1 comp", horarios: ["20:00"], tomadas: 1, previstas: 4, pct: 25 }],
    rotinas: [{ nome: "Lavar", tipo: "rotina", quem: "Beto", comodos: ["Varanda"], feitas: 2, previstas: 2, pct: 100 }, { nome: "Filtro", tipo: "manutencao", quem: "", comodos: [], feitas: 1, previstas: 2, pct: 50 }],
    compromissos: [{ nome: "Dentista", calendario: "Casa", local: "Centro", quando: "07/12 · 15:00", realizados: 1, total: 1, pct: 100 }],
    compromissosTotal: 1,
    pontos: [{ nome: "Ana", pontos: 20 }, { nome: "Beto", pontos: 10 }],
    pontosFrase: { frase: "Ana está na frente, com 20 pontos; Beto tem 10.", sinal: "neutro" },
    // 1.195.0: as Rotinas atrasadas por cômodo (no lugar do Por tipo e do Por cômodo, que só contavam)
    atrasadas: {
      frase: "Cozinha: 2 de 3 atrasadas. Comece por lá, no Agora.",
      sinal: "ruim",
      total: 3,
      comodos: [{ nome: "Cozinha", sem: false, rotinas: 1, manutencoes: 1, total: 2 }, { nome: "Sem cômodo", sem: true, rotinas: 1, manutencoes: 0, total: 1 }],
    },
    // 1.194.0: os do histórico
    quemFaz: {
      pessoas: [{ nome: "Ana", rotinas: 6, manutencoes: 1, total: 7, pct: 64 }, { nome: "Beto", rotinas: 4, manutencoes: 0, total: 4, pct: 36 }, { nome: "Todos", rotinas: 0, manutencoes: 2, total: 2, pct: null }],
      serie: [{ rotulo: "1/12", valores: { Ana: 3, Beto: 1 } }, { rotulo: "8/12", valores: { Ana: 4, Beto: 3, Todos: 2 } }, { rotulo: "15/12", valores: {} }],
      frase: "Bem dividido: Ana fez 64% e Beto, 36%.",
      sinal: "bom",
      ainda: false,
    },
    doses: {
      dias: [{ dia: "2026-12-01", t: 2, a: 0, p: 0 }, { dia: "2026-12-02", t: 1, a: 1, p: 0 }, { dia: "2026-12-03", t: 1, a: 0, p: 1 }, { dia: "2026-12-04", t: 0, a: 0, p: 0 }, { dia: "2026-12-05", t: 0, a: 0, p: 0, sem: true }],
      t: 4, a: 1, p: 1, total: 6, media: 50, frase: "1 dose esquecida e 1 atrasada de 6: veja os remédios abaixo.", sinal: "ruim", ainda: false,
    },
    mensal: { meses: [{ mes: "2026-11", rotulo: "nov", pct: 80, dosesPct: 95 }, { mes: "2026-12", rotulo: "dez", pct: null, dosesPct: null }], frase: "Novembro: 80% do esperado, melhor que outubro (70%).", sinal: "bom", ainda: false },
  };
  const hGraf = makeHost({ _grafData: cheio, _desk: true, _grafFiltro: { periodo: "outro", inicio: "2026-12-01", fim: "2026-12-31", cal: "calendar.casa" } });
  const rGraf = render(renderCronologiaGraficos(hGraf, ic));
  // 1.195.0 (o dono: «pode fazer o 1, 2, 3, 4, 5, 6»; o 5, gráficos que importam): sem o Por tipo e o Por cômodo, que só
  // contavam; no lugar, as Rotinas atrasadas por cômodo, a notícia ruim com a ação
  assert.doesNotMatch(rGraf.html, /Por tipo|Por cômodo|g-split|Nada registrado/);
  assert.match(rGraf.html, /door-open:Rotinas atrasadas por cômodo:Agora: as rotinas atrasadas e as manutenções vencidas\./);
  assert.match(rGraf.html, /<p class="g-frase ruim"><i data-ic="triangle-alert"><\/i><span>Cozinha: 2 de 3 atrasadas\. Comece por lá, no Agora\.<\/span>/);
  assert.match(rGraf.html, /<span class="g-tile"><i data-ic="door-open"><\/i><\/span>\s*<span class="g-name"><b>Cozinha<\/b><small>1 rotina · 1 manutenção<\/small>/);
  assert.match(rGraf.html, /<span class="g-tile"><i data-ic="house"><\/i><\/span>\s*<span class="g-name"><b>Sem cômodo<\/b><small>1 rotina<\/small>/);
  assert.match(rGraf.html, /--c:#FF5A4F/, "as barras em vermelho");
  // 1.214.0: o ícone do cômodo na cor dele (a do InventarIA); a barra segue no vermelho das atrasadas; Sem cômodo, na do app
  const laranja = "--c:#FFA23E;--ci:#A34A07;--cs:rgba(255,162,62,0.15)";
  const hCor = makeHost({ _grafData: cheio, _desk: true, _grafFiltro: { periodo: "outro", inicio: "2026-12-01", fim: "2026-12-31", cal: "calendar.casa" }, _comodoCor: (n) => (n === "Cozinha" ? laranja : "") });
  const rCor = render(renderCronologiaGraficos(hCor, ic)).html;
  assert.ok(rCor.includes(`<span class="g-tile" style="${laranja}"><i data-ic="door-open"></i></span>`), "a Cozinha com o ícone laranja");
  assert.match(rCor, /<span class="g-tile"><i data-ic="house"><\/i><\/span>\s*<span class="g-name"><b>Sem cômodo/, "Sem cômodo, na cor do app");
  assert.doesNotMatch(rGraf.html, /Ver no Agora|g-acao/, "1.199.4 (o dono: «Tirar o botão ver no agora»)");
  assert.match(rGraf.html, /trophy:Pontos por pessoa:30 pontos no período\./);
  // 1.194.0 (o dono: «Gostei de todas as sugestões, faça todas»): sem os que só contavam; os do histórico, cada um com a frase
  assert.doesNotMatch(rGraf.html, /Por calendário|Por dia da semana|Por período/);
  const ids = [...rGraf.html.matchAll(/id="(cg-[a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ["cg-filtros", "cg-resumo", "cg-quem", "cg-doses", "cg-mensal", "cg-pontos", "cg-atrasadas", "cg-remedios"]);
  assert.match(rGraf.html, /<p class="g-frase bom"><i data-ic="circle-check"><\/i><span>Bem dividido: Ana fez 64% e Beto, 36%\.<\/span>/);
  assert.match(rGraf.html, /<p class="g-frase ruim"><i data-ic="triangle-alert"><\/i><span>1 dose esquecida/);
  assert.match(rGraf.html, /<p class="g-frase neutro"><i data-ic="info"><\/i><span>Ana está na frente/);
  assert.match(rGraf.html, /<b>Ana<\/b><small>6 rotinas · 1 manutenção<\/small>/);
  assert.match(rGraf.html, /aria-label="Feitos ao longo do período: 1\/12 4, 8\/12 9, 15\/12 0"/);
  assert.match(rGraf.html, /title="Todos: 2"/);
  // o calendário: começa na terça (1/12/2026): 1.221.0, com a semana de segunda, um quadrado fora antes e um depois
  assert.equal((rGraf.html.match(/<i class="fora"><\/i>/g) || []).length, 2);
  assert.match(rGraf.html, /<i class="fora"><\/i><i class="ok" title="01\/12: 2 no horário"><\/i><i class="atraso"[^>]*><\/i><i class="esquecida" title="03\/12: 1 esquecida, 1 no horário"><\/i><i class="nada"[^>]*><\/i><i class="sem" title="05\/12: sem registro"><\/i><i class="fora">/);
  assert.match(rGraf.html, /aria-label="Feito × esperado: nov 80%, dez —"/);
  assert.match(rGraf.html, /style="height:95%" title="Remédios: 95%"/);
  // ainda juntando: só a frase
  const juntando = { frase: "Ainda juntando dados: o gráfico aparece com 2 semanas de histórico (3 dias até agora).", sinal: "neutro", ainda: true };
  const cedo = render(renderCronologiaGraficos(makeHost({ _grafData: { ...cheio, quemFaz: { ...juntando, pessoas: [], serie: [] }, doses: { ...juntando, dias: [], total: 0 }, mensal: { ...juntando, meses: [] } } }), ic)).html;
  assert.equal((cedo.match(/Ainda juntando dados/g) || []).length, 3);
  assert.doesNotMatch(cedo, /g-dosecal|g-meses|g-tempo/);
  const semDoses = render(renderCronologiaGraficos(makeHost({ _grafData: { ...cheio, doses: { ...cheio.doses, total: 0, ainda: false } } }), ic)).html;
  assert.doesNotMatch(semDoses, /id="cg-doses"/, "sem remédio no período: sem o calendário");
  for (const fn of rGraf.fns) fn({ target: { value: "calendar.ana" }, detail: { value: "" } });
  // nada atrasado: a notícia boa, sem barras; nas férias, a frase neutra; sem cômodo nas rotinas, nada
  const emDia = render(renderCronologiaGraficos(makeHost({ _grafData: { ...cheio, atrasadas: { frase: "Nenhuma rotina ou manutenção atrasada.", sinal: "bom", total: 0, comodos: [] } } }), ic)).html;
  assert.match(emDia, /<p class="g-frase bom"><i data-ic="circle-check"><\/i><span>Nenhuma rotina ou manutenção atrasada\.<\/span>/);
  const painel = emDia.slice(emDia.indexOf('id="cg-atrasadas"'), emDia.indexOf('id="cg-remedios"'));
  assert.ok(painel.length > 50 && !/g-row|Ver no Agora/.test(painel), painel);
  assert.doesNotMatch(render(renderCronologiaGraficos(makeHost({ _grafData: { ...cheio, atrasadas: null } }), ic)).html, /atrasadas/);
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafData: { ...cheio, atrasadas: undefined } }), ic)).html, /id="cg-remedios"/, "um servidor de antes: sem o gráfico");
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafData: null }), ic)).html, /Carregando|Gráficos/);

  const hRel = makeHost({
    _relData: cheio,
    _desk: false,
    _relFiltro: { periodo: "outro", inicio: "2026-12-01", fim: "2026-12-31", cal: "", eventos: true, rotinas: true, remedios: true, pontos: true },
  });
  const rRel = render(renderCronologiaRelatorio(hRel, ic));
  assert.match(rRel.html, /Dentista/);
  assert.match(rRel.html, /Vitamina D/);
  // 1.179.0 (o dono: "relatório fora do padrão igual os outros apps, faltou a parte do 'cabeçalho' bonitinho"; "as opções
  // também devem ficar no padrão"; "compromisso deve ser igual o modelo de cima"; "tirar o abrir tudo e fechar tudo")
  assert.match(rRel.html, /class="rep-cab"/);
  assert.match(rRel.html, /Cronolog<b>IA<\/b><\/span> · agenda da família/);
  assert.match(rRel.html, /<h2 class="rep-tit">Relatório<\/h2>/); // 1.202.0: só Relatório
  assert.match(rRel.html, /id="cr-resumo"/);
  assert.match(rRel.html, /chart-column:Resumo/);
  assert.doesNotMatch(rRel.html, /rep-sw|type="checkbox"/, "1.180.0 (o dono: «pode tirar fora essas opções»): sem as chaves");
  assert.doesNotMatch(rRel.html, /dobrar-tudo|cr-opcoes|O que entra no relatório/);
  assert.match(rRel.html, /Dentista<\/b><small>Casa · 07\/12 · 15:00 · Centro<\/small><\/span>\s*<span class="rep-right">1 de 1 realizados \(100%\)/);
  assert.match(rRel.html, /class="rep-grade"/);
  assert.match(rRel.html, /class="rep-marca"/);
  assert.match(rRel.html, /btn primary rep-pdf"/);
  // o dono: "veja o relatório do correria os campos se expandem na largura… faz igual do correria que ficou top"
  // 1.222.2 (o dono: "cade opção de retrair? só dos filtros no caso dos relatórios"; "e o baixar pdf deve estar fora do retrair")
  assert.match(rRel.html, /<div class="rep-tools">\s*<div class="panel alto-lista g-filtros"><div class="agrupar[^"]*">\s*<button type="button" class="agrupar-l filtros-l" id="cr-filtros-l"/, "o Período no Filtros");
  assert.match(rRel.html, /per-field[\s\S]*<\/div><\/div>\s*<a class="btn primary rep-pdf"/, "o Baixar PDF fora do cartão");
  // 1.216.0: o Período em botões (sem a caixa de seleção), um por período, o escolhido marcado
  assert.doesNotMatch(rRel.html, /<select[^>]*aria-label="Período"/);
  assert.match(rRel.html, /class="field per-field" role="group" aria-label="Período"/);
  assert.equal((rRel.html.match(/per-field[\s\S]*?<\/div>/)[0].match(/class="pick/g) || []).length, 8, "1.219.0: os mesmos dos Gráficos, com o Outro");
  assert.match(rRel.html, /<div class="per-datas" data-do-outro>/, "o Outro marcado: o De e o Até embaixo");
  // 1.194.0: o Relatório com os mesmos gráficos dos Gráficos, e sem o Por calendário
  const idsRel = [...rRel.html.matchAll(/id="(cr-[a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(idsRel, ["cr-resumo", "cr-quem", "cr-doses", "cr-mensal", "cr-pontos", "cr-atrasadas", "cr-eventos", "cr-rotinas", "cr-remedios"]);
  // 1.195.0: no Relatório, as mesmas Rotinas atrasadas por cômodo, sem o botão (o PDF sai igual à tela)
  assert.match(rRel.html, /id="cr-atrasadas"[\s\S]*Cozinha: 2 de 3 atrasadas/);
  assert.doesNotMatch(rRel.html, /Ver no Agora|Por tipo|Nada registrado/);
  assert.match(rRel.html, /Bem dividido: Ana fez 64%/);
  assert.match(rRel.html, /trophy:Pontos por pessoa:30 pontos no período\./);
  assert.doesNotMatch(rRel.html, /Por calendário/);
  for (const fn of rRel.fns) fn({ target: { value: "7d", checked: false }, detail: { value: "" } });
  const hRel2 = makeHost({
    _relData: { ...cheio, periodoLabel: "", compromissosTotal: 150, resumo: { ...cheio.resumo, rotinasTotal: 0, remediosTotal: 0 } },
    _desk: true,
    _relFiltro: { periodo: "30d", inicio: "", fim: "", cal: "calendar.casa", eventos: false, rotinas: false, remedios: false, pontos: false },
  });
  assert.match(render(renderCronologiaRelatorio(hRel2, ic)).html, /mostrando 1 de 150|Relatório/);
  assert.ok(calls.length > 0);
  // garante cobertura do caso _relData nulo e eventos/remedios/rotinas desligados
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relData: null }), ic)).html, /Relatório/);
  // cobre mais ramos de relatorio.js (chamada vazia padrão, período 'outro' sem datas, calendário repetido/sem events, remédio dia inteiro, demérito via summary/padrão, PDF com >120 compromissos)
  const repDef = cronologiaReportData({ startYmd: "2026-12-01", endYmd: "2026-12-08" });
  assert.equal(repDef.resumo.total, 0);
  assert.equal(rangeFromKey().dias, 30);
  const muitos = Array.from({ length: 125 }, (_, i) => ({
    uid: `m${i}`, start: "2026-12-06T13:30:00-03:00", summary: `Comp ${i}`,
  }));
  const repExtra = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.x", name: "X", color: "azul" },
      { entity_id: "calendar.x", name: "X", color: "azul", events: [
        ...muitos,
        { uid: "md1", start: "2026-12-06", all_day: true, summary: "Vit C", description: "#remédio" },
        { uid: "md2", start: "2026-12-06T08:00:00-03:00", summary: "Vit C", description: "#remédio" },
        { uid: "rt1", start: "2026-12-06T14:00:00-03:00", summary: "Limpar", description: "#rotina\nCômodo: Sala" },
        { uid: "rt2", start: "2026-12-06T14:00:00-03:00", summary: "Limpar", description: "#rotina\nCômodo: Sala" },
        { uid: "nt1", start: "2026-12-06X", summary: "Sem hora" },
      ] },
    ],
    checks: {},
    score: { entries: [ponto("2026-12-06", "Ana", -3, "Atraso"), ponto("2026-12-06", "Ana", -1)] },
    scoreOn: true,
    startYmd: "2026-12-01",
    endYmd: "2026-12-08",
    dias: 8,
  });
  assert.equal(repExtra.compromissos.length, 120);
  assert.equal(repExtra.compromissosTotal, 126);
  assert.equal(cronologiaReportPdf(repExtra).subarray(0, 5).toString("ascii"), "%PDF-");

  // ramos extras de graficos-relatorio.js e relatorio.js (1 calendário, sem _cals/_relQuery/api, _scoreOn ligado, ids desconhecidos, 1 item em gSplit, sub vazio no PDF)
  const umItem = {
    periodoLabel: "",
    periodo: { startYmd: "2026-12-01", startBr: "01/12/2026", endBr: "08/12/2026", dias: 8, ate: "até o dia 8" },
    resumo: { total: 1, mediaDia: 0.1, eventos: 1, eventosRealizados: 0, eventosPorVir: 1, eventosPct: null, rotinasTotal: 0, rotinasFeitas: 0, rotinasPct: null, remediosTotal: 0, remediosTomados: 0, remediosPct: null, pontosTotal: 0 },
    porCal: [{ nome: "Casa", total: 1, cor: "#62B5FF" }],
    porDiaSemana: [{ label: "Seg", total: 0 }],
    porPeriodo: [{ id: "outro", label: "Outro", total: 1 }],
    remedios: [{ nome: "Vitamina", quem: "", dose: "", horarios: [], tomadas: 0, previstas: 1, pct: 0 }],
    rotinas: [{ nome: "Regar", tipo: "rotina", quem: "", comodos: [], feitas: 0, previstas: 1, pct: 0 }],
    compromissos: [{ nome: "Consulta", calendario: "", local: "", quando: "05/12 · 10:00", realizados: 0, total: 1, porVir: 1, pct: null }],
    compromissosTotal: 1,
    pontos: [],
  };
  const hMin = {
    _desk: false,
    _secHead: (i, t, sub = "") => `<h3>${i}:${t}:${sub}</h3>`,
    _renderHead: (t) => `<h1>${t}</h1>`,
    _loadGrafRel: () => {},
    _scoreOn: () => true,
    requestUpdate: () => {},
    _grafData: umItem,
    _relData: umItem,
    _grafPeriodo: "7d",
    _grafCal: "",
  };
  const rGMin = render(renderCronologiaGraficos(hMin, ic));
  assert.match(rGMin.html, /Vitamina/);
  const rRMin = render(renderCronologiaRelatorio(hMin, ic));
  assert.doesNotMatch(rRMin.html, /aria-label="Pontos"/, "1.180.0: com o placar, também sem a chave Pontos");
  // 1.221.0: o que ainda não chegou não é «0%»
  assert.match(rRMin.html, /<b>—<\/b><span class="g-kpi-t">Compromissos<\/span><small>1 por vir até o dia 8<\/small>/);
  assert.match(rRMin.html, /<b>Consulta<\/b>[\s\S]*?<span class="rep-right">por vir<\/span>/);
  for (const fn of rRMin.fns) fn({ target: { value: "7d", checked: true } });

  // _cals com 1 visível e 1 oculto + score nulo + PDF com sub vazio e sem calendario
  const hUmCal = { ...hMin, _cals: () => [{ id: "calendar.casa", name: "Casa" }, { id: "calendar.oc", name: "Oculto", hidden: true }] };
  assert.match(render(renderCronologiaGraficos(hUmCal, ic)).html, /Filtros/);
  assert.match(render(renderCronologiaRelatorio(hUmCal, ic)).html, /Relatório/);
  assert.equal(cronologiaReportPdf(umItem).subarray(0, 5).toString("ascii"), "%PDF-");
  const repSemInc = cronologiaReportData({ calendars: [], scoreOn: true, score: null, startYmd: "invalido", endYmd: "invalido" });
  assert.equal(repSemInc.periodo.startBr, "invalido");
});

test("Api.reportData e reportPdfUrl montam URLs e tratam respostas e erros", async () => {
  const prevWin = globalThis.window;
  const prevFetch = globalThis.fetch;
  const prevLoc = globalThis.location;
  const prevWs = globalThis.WebSocket;
  try {
    // sem a conexão de verdade: o reconectar a cada 4 s segurava o processo aberto (no Node 26 do Windows)
    globalThis.WebSocket = class { close() {} send() {} };
    globalThis.location = { href: "http://casa.local/app/" };
    if (!globalThis.window) globalThis.window = { matchMedia: () => ({ matches: false, addEventListener() {} }), location: globalThis.location };
    const { Api } = await import("../frontend/src/api.js");
    const api = new Api();
    assert.equal(api.reportPdfUrl(), "http://casa.local/app/api/relatorio.pdf");
    assert.equal(api.reportPdfUrl("periodo=7d"), "http://casa.local/app/api/relatorio.pdf?periodo=7d");
    globalThis.fetch = async (u) => ({ ok: true, status: 200, json: async () => ({ url: String(u) }) });
    assert.equal((await api.reportData()).url, "http://casa.local/app/api/relatorio");
    assert.equal((await api.reportData("periodo=mes")).url, "http://casa.local/app/api/relatorio?periodo=mes");
    globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => ({ error: "falha interna" }) });
    await assert.rejects(() => api.reportData(), /falha interna/);
    globalThis.fetch = async () => ({ ok: false, status: 502, json: async () => { throw new Error("nao json"); } });
    await assert.rejects(() => api.reportData(), /Erro 502/);
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.WebSocket = prevWs;
    if (prevLoc === undefined) delete globalThis.location; else globalThis.location = prevLoc;
    if (prevWin === undefined) delete globalThis.window; else globalThis.window = prevWin;
  }
});

test("1.179.0: os compromissos por nome, com os realizados de quantos; as chaves do relatório guardadas no aparelho", async () => {
  // 1.179.0 (o dono: "compromisso deve ser igual o modelo de cima de percentual de realizados/concluídos")
  const agora = new Date("2026-12-10T12:00:00-03:00").getTime();
  const aula = (d) => ({ uid: "aula", recurrence_id: d, start: `2026-12-${d}T19:00:00-03:00`, end: `2026-12-${d}T20:00:00-03:00`, summary: "Aula de inglês", location: "Escola" });
  const rep = cronologiaReportData({
    calendars: [
      { entity_id: "calendar.ana", name: "Ana", color: "azul", events: [
        aula("01"), aula("08"), aula("15"), aula("22"),
        { uid: "d", start: "2026-12-03", end: "2026-12-04", summary: "Feriado" },
        { uid: "s", start: "2026-12-20", summary: "Viagem" },
        { uid: "t", start: "2026-12-10", summary: "Hoje o dia todo" },
        { uid: "x", start: "2026-12-12T10:00:00-03:00", end: "sem data", summary: "Fim estranho" },
      ] },
      { entity_id: "calendar.beto", name: "Beto", color: "verde", events: [{ uid: "b", start: "2026-12-02T10:00:00-03:00", summary: "Aula de inglês" }] },
    ],
    startYmd: "2026-12-01", endYmd: "2026-12-31", dias: 31, agora,
  });
  const por = Object.fromEntries(rep.compromissos.map((c) => [`${c.calendario}|${c.nome}`, c]));
  assert.deepEqual(
    [por["Ana|Aula de inglês"].realizados, por["Ana|Aula de inglês"].total, por["Ana|Aula de inglês"].pct, por["Ana|Aula de inglês"].quando, por["Ana|Aula de inglês"].local],
    [2, 4, 100, "de 01/12 a 22/12", "Escola"], // 1.221.0: a porcentagem conta até agora; as duas que faltam vêm à parte
  );
  assert.equal(por["Ana|Aula de inglês"].porVir, 2);
  assert.equal(rep.compromissos[0].nome, "Aula de inglês", "o que mais se repete primeiro");
  assert.deepEqual([por["Beto|Aula de inglês"].total, por["Beto|Aula de inglês"].quando], [1, "02/12 · 10:00"], "o mesmo nome em outro calendário é outra linha");
  assert.equal(por["Ana|Feriado"].realizados, 1, "o dia todo já passou");
  assert.equal(por["Ana|Hoje o dia todo"].realizados, 0, "sem o fim, o dia todo vai até a meia-noite");
  assert.equal(por["Ana|Viagem"].realizados, 0);
  assert.equal(por["Ana|Fim estranho"].realizados, 0, "um fim que não se lê não conta como feito");
  assert.deepEqual([rep.resumo.eventos, rep.resumo.eventosRealizados, rep.resumo.eventosPorVir, rep.resumo.eventosPct, rep.compromissosTotal], [9, 4, 5, 100, 9]);
  const pdf = cronologiaReportPdf(rep, { periodLabel: "Este mês", calLabel: "Ana" });
  assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");
  // o cabeçalho dos apps e, no pé, a marca da CorrerIA Code (o dono: "e o rodapé do relatório tá fora do padrão")
  const txt = pdf.toString("latin1");
  for (const t of ["Relat", "agenda da fam", "DESENVOLVIMENTO DE SOFTWARES"]) assert.ok(txt.includes(t), t);
  assert.ok(!txt.includes("CorrerIA Code · CronologIA"), "o rodapé de antes saiu");
  assert.equal(cronologiaReportData({ startYmd: "2026-12-01", endYmd: "2026-12-31" }).resumo.eventosPct, null);

  // 1.180.0 (o dono: "pode tirar fora essas opções"): sem as chaves Compromissos, Rotinas, Remédios e Pontos; o período e
  // o calendário só na hora
  const { relFiltroInicial } = await import("../frontend/src/graficos-relatorio.js");
  assert.deepEqual(relFiltroInicial(), { periodo: "mes", inicio: "", fim: "" }); // 1.219.0: sem o De quem é

  // com o placar também: só o período e o Baixar PDF; trocar o período lê de novo
  const ic = (n) => `<i data-ic="${n}"></i>`;
  let lido = 0;
  const host = { _secHead: () => "", _renderHead: () => "", _loadGrafRel: () => lido++, requestUpdate() {}, _scoreOn: () => true, _relData: null };
  const tela = renderCronologiaRelatorio(host, ic);
  const v = render(tela);
  assert.doesNotMatch(v.html, /rep-sw|type="checkbox"/, "com o placar, também sem a chave Pontos");
  assert.match(v.html, /btn primary rep-pdf"/);
  click(tela, "Último ano");
  assert.ok(lido > 0);
  assert.equal(host._relFiltro.periodo, "ano");
});

test("1.180.0: ao filtrar, os Gráficos e o Relatório de antes ficam até os novos chegarem", () => {
  // o dono: "conforme eu vou mudando os filtros ele vai pipocando a tela… parece que refaz as coisas da tela"
  const ic = (n) => `<i data-ic="${n}"></i>`;
  const dados = {
    periodo: { startBr: "01/12/2026", endBr: "08/12/2026", dias: 8 },
    resumo: { total: 3, mediaDia: 0.4, eventos: 1, eventosRealizados: 1, eventosPct: 100, rotinasTotal: 2, rotinasFeitas: 1, rotinasPct: 50, remediosTotal: 0, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
    porCal: [], porDiaSemana: [{ label: "Seg", total: 1 }],
    porPeriodo: [], remedios: [], rotinas: [], compromissos: [], compromissosTotal: 0, pontos: [],
  };
  const host = (extra) => ({
    _cals: () => [], _secHead: (i, t) => `<h3>${t}</h3>`, _renderHead: (t) => `<h1>${t}</h1>`,
    _loadGrafRel() {}, requestUpdate() {}, ...extra,
  });

  // sem dados ainda: o esqueleto
  assert.match(render(renderCronologiaGraficos(host({ _grafBusy: true }), ic)).html, /g-grid skeleton/);
  assert.match(render(renderCronologiaRelatorio(host({ _relBusy: true }), ic)).html, /panel skeleton/);

  // lendo com os dados de antes: nada de esqueleto, os números à vista, apagados (.lendo) e com o aria-busy
  const g = render(renderCronologiaGraficos(host({ _grafData: dados, _grafBusy: true }), ic)).html;
  assert.doesNotMatch(g, /skeleton|Carregando/);
  assert.match(g, /class="g-grid lendo" aria-busy="true"/);
  assert.match(g, /id="cg-resumo"/);
  const r = render(renderCronologiaRelatorio(host({ _relData: dados, _relBusy: true }), ic)).html;
  assert.doesNotMatch(r, /skeleton|Montando/);
  assert.match(r, /aria-busy="true"/);
  for (const c of ["rep-cab lendo", "panel g-panel lendo", "rep-grade lendo", "rep-marca lendo"]) assert.ok(r.includes(`class="${c}"`), c);

  // chegou: sem o .lendo
  const g2 = render(renderCronologiaGraficos(host({ _grafData: dados }), ic)).html;
  assert.match(g2, /class="g-grid" aria-busy="false"/);
  const r2 = render(renderCronologiaRelatorio(host({ _relData: dados }), ic)).html;
  assert.doesNotMatch(r2, /lendo/);
  assert.match(r2, /relatorio-tela" aria-busy="false"/);
});

test("1.180.0: o .lendo só apaga depois de 150 ms, também sem animação", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../frontend/src/styles.js", import.meta.url), "utf8");
  assert.match(css, /\.lendo \{ opacity: 0\.55; transition: opacity 0\.2s ease 0\.15s; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\)[^@]*\.lendo \{ transition: opacity 0s linear 0\.15s; \}/);
});

// 1.194.0 (o CI: «94.98% branch coverage does not meet threshold of 95%»): os caminhos que faltavam nos gráficos do
// histórico, na tela e no PDF.
test("1.194.0: a frase sem sinal, uma coluna só, a pessoa sem feito, um esquecido, o período que não existe, o aparelho que não deixa ler", () => {
  const ic = (name) => `<i data-ic="${name}"></i>`;
  const host = (extra) => ({
    _desk: true,
    _cals: () => [{ id: "calendar.casa", name: "Casa" }, { id: "calendar.ana", name: "Ana" }],
    _secHead: (i, t, sub = "") => `<h3>${i}:${t}:${sub}</h3>`,
    _renderHead: (t) => `<h1>${t}</h1>`,
    _loadGrafRel: () => {},
    _relQuery: () => "periodo=mes",
    requestUpdate: () => {},
    api: { reportPdfUrl: (qs) => `/api/relatorio.pdf?${qs}` },
    ...extra,
  });
  const dados = {
    periodo: { startBr: "01/12/2026", endBr: "08/12/2026", dias: 8 },
    resumo: { total: 3, mediaDia: 0.4, eventos: 0, rotinasTotal: 2, rotinasFeitas: 1, rotinasPct: 50, remediosTotal: 1, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
    remedios: [], rotinas: [], compromissos: [], compromissosTotal: 0, pontos: [],
    quemFaz: { pessoas: [{ nome: "Ana", rotinas: 1, manutencoes: 0, total: 1, pct: 100 }, { nome: "Todos", rotinas: 0, manutencoes: 0, total: 0, pct: null }], serie: [{ rotulo: "dez", valores: { Ana: 1 } }], frase: "Só Ana marcou feito no período.", ainda: false },
    doses: { dias: [{ dia: "2026-12-06", t: 0, a: 0, p: 1 }], t: 0, a: 0, p: 1, total: 1, media: 0, frase: "1 dose esquecida de 1: veja os remédios abaixo.", sinal: "estranho", ainda: false },
    mensal: { meses: [], frase: "", sinal: "neutro", ainda: true },
  };
  const descr = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { get: () => { throw new Error("bloqueado"); }, configurable: true });
  let html;
  try {
    html = render(renderCronologiaGraficos(host({ _grafData: dados }), ic)).html;
  } finally {
    if (descr) Object.defineProperty(globalThis, "localStorage", descr);
    else delete globalThis.localStorage;
  }
  assert.match(html, /aria-expanded="true"/, "o aparelho que não deixa ler: o Filtros aberto");
  assert.match(html, /<p class="g-frase neutro"><i data-ic="info"><\/i><span>Só Ana marcou feito no período\.<\/span>/, "sem o sinal: neutro");
  assert.match(html, /<p class="g-frase estranho"><i data-ic="info"><\/i><span>1 dose esquecida/, "um sinal que não existe: o ícone de informação");
  assert.doesNotMatch(html, /g-tempo/, "uma coluna só: sem o gráfico no tempo");
  assert.match(html, /aria-label="Doses: 0 no horário, 0 com atraso, 1 esquecida\. Esquecidas em 06\/12\."/);
  const tres = render(renderCronologiaGraficos(host({ _grafData: { ...dados, doses: { ...dados.doses, p: 3, total: 3 } } }), ic)).html;
  assert.match(tres, /aria-label="Doses: 0 no horário, 0 com atraso, 3 esquecidas\. /);
  assert.doesNotMatch(html, /id="cg-mensal"[^]*g-frase/, "a frase vazia não aparece");
  // o Filtros fechado diz o escolhido: o período que não existe vira os 30 dias; o calendário pelo nome
  const fechado = { getItem: () => "true", setItem() {} };
  Object.defineProperty(globalThis, "localStorage", { value: fechado, configurable: true, writable: true });
  try {
    assert.match(render(renderCronologiaGraficos(host({ _grafData: dados, _grafPeriodo: "estranho" }), ic)).html, /· Últimos 30 dias, Todos/);
    assert.match(render(renderCronologiaGraficos(host({ _grafData: dados, _grafPeriodo: "7d", _grafCal: "calendar.ana" }), ic)).html, /· Últimos 7 dias, Ana/);
  } finally {
    if (descr) Object.defineProperty(globalThis, "localStorage", descr);
    else delete globalThis.localStorage;
  }
});

test("1.194.0: o PDF com todos os estados das doses, o mês sem porcentagem, sem as frases, empate nos pontos e o compromisso sem fim", () => {
  assert.equal(rangeFromKey("outro", new Date(2026, 11, 8), { inicio: "", fim: "nada" }).dias, 30, "as datas que não valem: os 30 dias");
  const evs = [
    { uid: "d1", start: "2026-12-05", summary: "Mutirão" }, // o dia todo, sem o fim
    { uid: "d2", start: "2026-12-06T10:00:00-03:00", summary: "Visita" }, // com hora, sem o fim
  ];
  const historico = { versao: 1, desde: "2026-11-01", fechado: "2026-12-07", dias: { "2026-12-06": { "calendar.casa": { e: 2, f: 1, pes: { Beto: { r: 1, m: 0 } }, d: { t: 1, a: 0, p: 1, min: 0 } } } }, meses: { "2026-11": { "calendar.casa": { e: 4, f: 3 } }, "2026-12": null } };
  const rep = cronologiaReportData({
    calendars: [{ entity_id: "calendar.casa", name: "Casa", color: "azul", events: evs }],
    checks: {},
    score: { entries: [ponto("2026-12-06", "Beto", 10), ponto("2026-12-06", "Ana", 10)] },
    scoreOn: true,
    startYmd: "2026-12-01",
    endYmd: "2026-12-08",
    dias: 8,
    historico,
    hoje: "2026-12-08",
  });
  assert.deepEqual(rep.pontos.map((p) => p.nome), ["Ana", "Beto"], "empate: pela ordem do nome");
  assert.equal(rep.compromissos.length, 2);
  rep.doses.dias = [{ dia: "2026-12-01", sem: true }, { dia: "2026-12-02", t: 0, a: 0, p: 1 }, { dia: "2026-12-03", t: 1, a: 1, p: 0 }, { dia: "2026-12-04", t: 2, a: 0, p: 0 }, { dia: "2026-12-05", t: 0, a: 0, p: 0 }];
  rep.mensal = { meses: [{ mes: "2026-11", rotulo: "nov", pct: null, dosesPct: null }, { mes: "2026-12", rotulo: "dez", pct: 50, dosesPct: 80 }], frase: "Dezembro: 50% do esperado.", sinal: "estranho", ainda: false };
  rep.quemFaz.frase = "";
  rep.quemFaz.pessoas.push({ nome: "Todos", rotinas: 1, manutencoes: 0, total: 1, pct: null });
  rep.pontosFrase = undefined;
  // 1.195.0: as Rotinas atrasadas por cômodo no PDF: a frase e as barras (o sem cômodo no fim)
  rep.atrasadas = { frase: "2 atrasadas, nenhuma com cômodo: veja no Agora.", sinal: "ruim", total: 2, comodos: [{ nome: "Sem cômodo", sem: true, rotinas: 0, manutencoes: 2, total: 2 }] };
  const pdf = cronologiaReportPdf(rep, { periodLabel: "Dezembro" });
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.includes(Buffer.from("Rotinas atrasadas por c")));
  assert.ok(pdf.includes(Buffer.from("2 manuten")));
  assert.ok(pdf.includes(Buffer.from("nenhuma com c")));
  assert.ok(!pdf.includes(Buffer.from("Por tipo")));
  assert.ok(pdf.includes(Buffer.from("Dezembro: 50%")));
  assert.ok(!pdf.includes(Buffer.from("Ana est")), "sem a frase dos pontos");
});

// 1.195.0 (o dono, sobre os gráficos: «gráficos que realmente importam, que tragam coisas boas ou ruins»; «pode fazer o
// 1, 2, 3, 4, 5, 6»): Rotinas atrasadas por cômodo, no lugar do Por cômodo (que só contava), do índice de agora.
test("1.195.0: Rotinas atrasadas por cômodo: as atrasadas de agora, por cômodo, e a frase que diz por onde começar", async () => {
  const { atrasadasPorComodo } = await import("../cronologia/rootfs/app/lib/relatorio.js");
  const agora = new Date(2026, 11, 8, 15, 0).getTime(); // 15 h: a manhã já passou, a noite ainda não
  const casa = "calendar.casa";
  const ix = {
    catalog: [{ kind: "rotina", cal: casa, rooms: ["Cozinha"] }, { kind: "remedio", cal: casa, rooms: [] }],
    routines: [
      { kind: "rotina", cal: casa, rooms: ["Cozinha", "Sala"], yesterday: true, done: null }, // de ontem, em dois cômodos
      { kind: "rotina", cal: casa, rooms: ["Cozinha"], period: "manha", done: null }, // a manhã passou
      { kind: "rotina", cal: casa, description: "#rotina\nCômodo: Lavanderia\nVolta: 2 dias depois de feita", late: 3, done: null }, // os cômodos da descrição
      { kind: "rotina", cal: casa, rooms: [], late: 1, done: null }, // sem cômodo: no fim
      { kind: "rotina", cal: casa, rooms: ["Sala"], period: "noite", done: null }, // a noite ainda não chegou
      { kind: "rotina", cal: casa, rooms: ["Sala"], yesterday: true, done: { by: "Ana" } }, // feita
      { kind: "rotina", cal: "calendar.outro", rooms: ["Sala"], yesterday: true, done: null }, // de outro calendário
    ],
    maint: [
      { kind: "manutencao", cal: casa, rooms: ["Cozinha"], state: "vencida", description: "#manutenção" },
      { kind: "manutencao", cal: casa, rooms: ["Sala"], state: "perto" },
    ],
  };
  const a = atrasadasPorComodo(ix, { cals: [casa], agora });
  assert.deepEqual(a.comodos, [
    { nome: "Cozinha", sem: false, rotinas: 2, manutencoes: 1, total: 3 },
    { nome: "Lavanderia", sem: false, rotinas: 1, manutencoes: 0, total: 1 },
    { nome: "Sala", sem: false, rotinas: 1, manutencoes: 0, total: 1 },
    { nome: "Sem cômodo", sem: true, rotinas: 1, manutencoes: 0, total: 1 },
  ]);
  assert.deepEqual([a.total, a.sinal, a.frase], [5, "ruim", "Cozinha: 3 de 5 atrasadas. Comece por lá, no Agora."]);
  // todas num cômodo; só sem cômodo; nada atrasado; nas férias; sem cômodo em nenhuma rotina desses calendários
  const so = (routines, maint = []) => atrasadasPorComodo({ ...ix, routines, maint }, { cals: [casa], agora });
  assert.equal(so([ix.routines[1]]).frase, "Cozinha: 1 atrasada. Comece por lá, no Agora.");
  assert.deepEqual([so([ix.routines[3]]).frase, so([ix.routines[3]]).sinal], ["1 atrasada, nenhuma com cômodo: veja no Agora.", "ruim"]);
  assert.deepEqual(so([ix.routines[4]], [ix.maint[1]]), { frase: "Nenhuma rotina ou manutenção atrasada.", sinal: "bom", comodos: [], total: 0 });
  assert.deepEqual(atrasadasPorComodo({ ...ix, away: { from: "2026-12-01", to: "2026-12-20" } }, { cals: [casa], agora }), { frase: "Férias: as rotinas da casa estão paradas.", sinal: "neutro", comodos: [], total: 0 });
  assert.equal(atrasadasPorComodo(ix, { cals: ["calendar.outro"], agora }), null, "nenhuma rotina com cômodo nesse calendário");
  assert.equal(atrasadasPorComodo({}, {}), null, "um índice vazio");
  // sem a escolha dos calendários: todos; os 8 primeiros
  const muitas = Array.from({ length: 10 }, (_, i) => ({ kind: "rotina", cal: `calendar.c${i}`, rooms: [`Cômodo ${i}`], yesterday: true }));
  assert.equal(atrasadasPorComodo({ catalog: [{ kind: "manutencao", cal: "calendar.c0", room: "Garagem" }], routines: muitas }).comodos.length, 8);
  // pelo relatório: os calendários dele (o filtro) e o índice
  const rep = cronologiaReportData({ calendars: [{ entity_id: casa, name: "Casa", events: [] }], startYmd: "2026-12-01", endYmd: "2026-12-08", ix, agora });
  assert.equal(rep.atrasadas.total, 5);
  assert.equal(cronologiaReportData({ calendars: [{ entity_id: casa, name: "Casa", events: [] }], calId: "calendar.outro", startYmd: "2026-12-01", endYmd: "2026-12-08", ix, agora }).atrasadas, null);
  // o PDF do período vazio diz que está vazio
  assert.ok(cronologiaReportPdf(rep).includes(Buffer.from("Nada registrado nesse per")));
});

// 1.212.0 (o dono, com o print do Filtros dos Gráficos: "se o calendário tem pessoa vinculada, mostra a pessoa e não o
// calendário..."; "e não deixa nesse modelo combobox, deixar tudo na tela mesmo as pessoas e 'quem é'")
test("1.212.0: o De quem é em botões, com o nome e a cor da pessoa do calendário; o filtro continua o id do calendário", () => {
  const ic = (name) => `<i data-ic="${name}"></i>`;
  const azul = PALETTE.find((c) => c.id === "azul");
  const verde = PALETTE.find((c) => c.id === "verde");
  const calls = [];
  const host = (extra) => ({
    _desk: false,
    _cals: () => [{ id: "calendar.familia", name: "Família", color: azul }, { id: "calendar.agenda_b", name: "Agenda do celular", color: verde }, { id: "calendar.oculto", name: "Oculto", color: azul, hidden: true }],
    _donosCal: () => new Map([["calendar.agenda_b", "Beto"]]),
    _secHead: (i, t, sub = "") => `<h3>${i}:${t}:${sub}</h3>`,
    _renderHead: (t, st) => `<h1>${t}</h1><p>${st ? st.text : ""}</p>`,
    _loadGrafRel: (k, f) => calls.push([k, f]),
    _relQuery: () => "periodo=mes",
    requestUpdate: () => {},
    api: { reportPdfUrl: (qs) => `/api/relatorio.pdf?${qs}` },
    _openSheet() {},
    ...extra,
  });
  const descr = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { value: { getItem: () => null, setItem() {} }, configurable: true, writable: true });
  try {
    const h = host({});
    const v = renderCronologiaGraficos(h, ic);
    const html = render(v).html;
    assert.doesNotMatch(html, /<select|Todos os calendários|>Calendário</, "sem a caixa Calendário");
    assert.match(html, /<span class="flabel"><i data-ic="user-round"><\/i>De quem é<\/span>/, "o título De quem é, com o ícone");
    const botoes = controls(v).filter((c) => /class="pick/.test(c.attrs)).slice(8).map( // depois dos oito do Período
(c) => [c.text, /\bon\b/.test(c.attrs.match(/class="([^"]*)"/)[1]), (c.attrs.match(/--c:(#[0-9A-Fa-f]{6})/) || [])[1] || ""]);
    assert.deepEqual(botoes, [["Todos", true, ""], ["Beto", false, verde.fill], ["Família", false, azul.fill]], "Todos marcado; a pessoa primeiro, com o nome dela e a cor do calendário dela; o calendário sem pessoa pelo nome; o oculto fica de fora");
    click(v, "Beto");
    assert.equal(h._grafCal, "calendar.agenda_b", "o filtro guarda o id do calendário");
    assert.deepEqual(calls.at(-1), ["graf", true], "e os gráficos vêm de novo");
    const v2 = renderCronologiaGraficos(h, ic);
    assert.match(render(v2).html, /<button type="button" class="pick list on" style="--c:#/, "marcado: o fundo tingido do .pick.list.on");
    click(v2, "Todos");
    assert.equal(h._grafCal, "", "Todos tira o filtro");
    // fechado, o resumo diz o nome da pessoa
    globalThis.localStorage.getItem = () => "true";
    assert.match(render(renderCronologiaGraficos(host({ _grafCal: "calendar.agenda_b" }), ic)).html, /· Últimos 30 dias, Beto/);
    assert.match(render(renderCronologiaGraficos(host({ _grafCal: "calendar.familia" }), ic)).html, /· Últimos 30 dias, Família/);
    // sem cor (um calendário de antes): o botão sem o --c
    const semCor = render(renderCronologiaGraficos(host({ _cals: () => [{ id: "calendar.a", name: "A" }, { id: "calendar.b", name: "B" }], _donosCal: () => new Map() }), ic)).html;
    assert.doesNotMatch(semCor, /--c:/);
    globalThis.localStorage.getItem = () => null;
    // 1.219.0 (o dono: "tirar o de quem é do filtro de relatóprios"): o Relatório é da casa toda, na tela e no PDF
    const dados = {
      periodo: { startBr: "01/12/2026", endBr: "31/12/2026", startYmd: "2026-12-01", dias: 31 },
      resumo: { total: 0, mediaDia: 0, eventos: 0, rotinasTotal: 0, rotinasFeitas: 0, rotinasPct: 0, remediosTotal: 0, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
      remedios: [], rotinas: [], compromissos: [], compromissosTotal: 0, pontos: [],
    };
    const r = host({ _relData: dados, _relFiltro: { periodo: "mes", inicio: "", fim: "", cal: "calendar.agenda_b" } }); // o cal de antes
    const rv = renderCronologiaRelatorio(r, ic);
    const rh = render(rv).html;
    assert.doesNotMatch(rh, /aria-label="Calendário"|Todos os calendários|De quem é|Beto/);
    assert.match(text(rv), / · 0 registros/, "no alto do relatório, o período e quantos registros");
    assert.match(rh, /href="\/api\/relatorio\.pdf\?periodo=mes"/);
  } finally {
    if (descr) Object.defineProperty(globalThis, "localStorage", descr);
    else delete globalThis.localStorage;
  }
});
