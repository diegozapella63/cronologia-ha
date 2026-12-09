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

test("routes.js reconhece /graficos e /relatorio", () => {
  assert.deepEqual(viewOf("/graficos"), { name: "graficos" });
  assert.deepEqual(viewOf("/relatorio"), { name: "relatorio" });
  assert.equal(pathOf({ name: "graficos" }), "/graficos");
  assert.equal(pathOf({ name: "relatorio" }), "/relatorio");
});
