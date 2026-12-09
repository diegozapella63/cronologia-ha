import test from "node:test";
import assert from "node:assert/strict";
import { rangeFromKey, cronologiaReportData, cronologiaReportPdf } from "../cronologia/rootfs/app/lib/relatorio.js";
import { occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";
import { viewOf, pathOf } from "../frontend/src/routes.js";

test("rangeFromKey calcula períodos padrão e customizados", () => {
  const ref = new Date(2026, 11, 8, 12, 0);
  const r7 = rangeFromKey("7d", ref);
  assert.equal(r7.startYmd, "2026-12-02");
  assert.equal(r7.endYmd, "2026-12-08");
  assert.equal(r7.dias, 7);

  const rMes = rangeFromKey("mes", ref);
  assert.equal(rMes.startYmd, "2026-12-01");
  assert.equal(rMes.endYmd, "2026-12-31");

  const rOutro = rangeFromKey("outro", ref, { inicio: "2026-11-01", fim: "2026-11-10" });
  assert.equal(rOutro.dias, 10);
  assert.equal(rOutro.label, "01/11/2026 a 10/11/2026");
});

test("cronologiaReportData agrega compromissos, rotinas, remédios, cômodos e pontos e gera PDF válido", () => {
  const evMed1 = { uid: "m1", start: "2026-12-05T08:00:00-03:00", end: "2026-12-05T08:15:00-03:00", summary: "Vitamina D", description: "#remédio\nDose: 1 gota\nQuem toma: Ana" };
  const evMed2 = { uid: "m2", start: "2026-12-06T08:00:00-03:00", end: "2026-12-06T08:15:00-03:00", summary: "Vitamina D", description: "#remédio\nDose: 1 gota\nQuem toma: Ana" };
  const evRot = { uid: "r1", start: "2026-12-06", end: "2026-12-07", all_day: true, summary: "Lavar varanda", description: "#rotina\nQuem faz: Beto\nCômodo: Varanda\nPeríodo: manhã" };
  const evComp = { uid: "e1", start: "2026-12-07T15:00:00-03:00", end: "2026-12-07T16:00:00-03:00", summary: "Dentista", location: "Centro" };

  const checks = {
    [occurrenceKey("calendar.casa", evMed1)]: { at: Date.now() },
    [occurrenceKey("calendar.casa", evRot)]: { at: Date.now() },
  };
  const score = {
    entries: [
      { date: "2026-12-06", by: "Beto", points: 10, title: "Lavar varanda" },
      { date: "2026-12-07", by: "Ana", points: 15, title: "Organizar sala" },
    ],
  };

  const rep = cronologiaReportData({
    calendars: [{ entity_id: "calendar.casa", name: "Casa", color: "azul", events: [evMed1, evMed2, evRot, evComp] }],
    checks,
    score,
    scoreOn: true,
    startYmd: "2026-12-01",
    endYmd: "2026-12-08",
    dias: 8,
  });

  assert.equal(rep.resumo.total, 4);
  assert.equal(rep.resumo.eventos, 1);
  assert.equal(rep.resumo.remediosTotal, 2);
  assert.equal(rep.resumo.remediosTomados, 1);
  assert.equal(rep.resumo.remediosPct, 50);
  assert.equal(rep.resumo.rotinasTotal, 1);
  assert.equal(rep.resumo.rotinasFeitas, 1);
  assert.equal(rep.resumo.pontosTotal, 25);
  assert.equal(rep.porComodo[0].nome, "Varanda");
  assert.equal(rep.compromissos[0].resumo, "Dentista");

  const pdf = cronologiaReportPdf(rep, { periodLabel: "Dezembro 2026", accent: "#62B5FF" });
  assert.ok(Buffer.isBuffer(pdf) && pdf.length > 500);
  assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");
});

import { render } from "./_lit.mjs";
import { renderCronologiaGraficos, renderCronologiaRelatorio } from "../frontend/src/graficos-relatorio.js";

test("routes.js reconhece /graficos e /relatorio", () => {
  assert.deepEqual(viewOf("/graficos"), { name: "graficos" });
  assert.deepEqual(viewOf("/relatorio"), { name: "relatorio" });
  assert.equal(pathOf({ name: "graficos" }), "/graficos");
  assert.equal(pathOf({ name: "relatorio" }), "/relatorio");
});

test("renderCronologiaGraficos e renderCronologiaRelatorio cobrem filtros, estados e seções", () => {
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
    ...extra,
  });

  // erro e carregando
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafErr: "Falha" }), ic)).html, /Falha/);
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafBusy: true }), ic)).html, /Carregando/);
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relErr: "Erro rel" }), ic)).html, /Erro rel/);
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relBusy: true }), ic)).html, /Montando/);

  // dados vazios
  const vazio = {
    periodo: { startBr: "01/12/2026", endBr: "08/12/2026", dias: 8 },
    resumo: { total: 0, mediaDia: 0, eventos: 0, rotinasTotal: 0, rotinasFeitas: 0, rotinasPct: 0, remediosTotal: 0, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
    porTipo: [], porCal: [], porDiaSemana: [{ label: "Seg", total: 0 }], porPeriodo: [], remedios: [], rotinas: [], compromissos: [], compromissosTotal: 0, pontos: [], porComodo: [],
  };
  assert.match(render(renderCronologiaGraficos(makeHost({ _grafData: vazio }), ic)).html, /Nada registrado/);
  assert.match(render(renderCronologiaRelatorio(makeHost({ _relData: vazio }), ic)).html, /CorrerIA Code/);

  // dados completos com 2+ itens por grupo para exercitar gSplit, gRow e listas
  const cheio = {
    periodoLabel: "Dezembro 2026",
    periodo: { startBr: "01/12/2026", endBr: "31/12/2026", dias: 31 },
    resumo: { total: 12, mediaDia: 0.4, eventos: 4, rotinasTotal: 4, rotinasFeitas: 3, rotinasPct: 75, remediosTotal: 4, remediosTomados: 4, remediosPct: 100, pontosTotal: 30 },
    porTipo: [{ id: "evento", label: "Compromissos", total: 4, color: "#62B5FF" }, { id: "rotina", label: "Rotinas", total: 8, color: "#4ED3A6" }],
    porCal: [{ nome: "Casa", total: 7, cor: "#62B5FF" }, { nome: "Ana", total: 5, cor: "#FF5A4F" }],
    porDiaSemana: [{ label: "Seg", total: 6 }, { label: "Ter", total: 0 }],
    porPeriodo: [{ id: "manha", label: "Manhã", total: 6 }, { id: "noite", label: "Noite", total: 6 }],
    remedios: [{ nome: "Vitamina D", quem: "Ana", dose: "1 gota", horarios: ["08:00"], tomadas: 4, previstas: 4, pct: 100 }, { nome: "Ferro", quem: "", dose: "1 comp", horarios: ["20:00"], tomadas: 1, previstas: 4, pct: 25 }],
    rotinas: [{ nome: "Lavar", tipo: "rotina", quem: "Beto", comodos: ["Varanda"], feitas: 2, previstas: 2, pct: 100 }, { nome: "Filtro", tipo: "manutencao", quem: "", comodos: [], feitas: 1, previstas: 2, pct: 50 }],
    compromissos: [{ resumo: "Dentista", calendario: "Casa", local: "Centro", dataBr: "07/12/2026", hora: "15:00" }],
    compromissosTotal: 1,
    pontos: [{ nome: "Ana", pontos: 20 }, { nome: "Beto", pontos: 10 }],
    porComodo: [{ nome: "Varanda", total: 3 }],
  };
  const hGraf = makeHost({ _grafData: cheio });
  const rGraf = render(renderCronologiaGraficos(hGraf, ic));
  assert.match(rGraf.html, /Por tipo/);
  assert.match(rGraf.html, /Por cômodo/);
  assert.match(rGraf.html, /Pontos e recompensas/);
  for (const fn of rGraf.fns) fn({ target: { value: "calendar.ana" } });

  const hRel = makeHost({ _relData: cheio, _relFiltro: { periodo: "outro", inicio: "2026-12-01", fim: "2026-12-31", cal: "", eventos: true, rotinas: true, remedios: true, pontos: true } });
  const rRel = render(renderCronologiaRelatorio(hRel, ic));
  assert.match(rRel.html, /Dentista/);
  assert.match(rRel.html, /Vitamina D/);
  for (const fn of rRel.fns) fn({ target: { value: "7d", checked: false } });
  assert.ok(calls.length > 0);
});
