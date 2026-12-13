// 1.185.0 (o dono: "nos relatórios pdf não tem os icones, igual da tela mesmo, pq? isso vale para todos os apps"): no PDF
// do Relatório da agenda, cada número do resumo e cada seção com o ícone num quadrado, como na tela, na cor do app, com o
// fundo da cor clarinha.
import test from "node:test";
import assert from "node:assert/strict";
import { cronologiaReportData, cronologiaReportPdf, IC, mixWhite } from "../cronologia/rootfs/app/lib/relatorio.js";
import { rgb } from "../cronologia/rootfs/app/lib/pdf.js";

const ICONES = /cm ([\d. ]+) RG \1 rg 2\.20 w 1 J 1 j/g;
const cores = (pdf) => [...pdf.toString("latin1").matchAll(ICONES)].map((m) => m[1]);
const evMed = { uid: "m1", start: "2026-12-05T08:00:00-03:00", end: "2026-12-05T08:15:00-03:00", summary: "Vitamina D", description: "#remédio\nDose: 1 gota\nQuem toma: Ana" };
const evRot = { uid: "r1", start: "2026-12-06", end: "2026-12-07", all_day: true, summary: "Lavar varanda", description: "#rotina\nQuem faz: Beto\nCômodo: Varanda" };
const evComp = { uid: "e1", start: "2026-12-07T15:00:00-03:00", end: "2026-12-07T16:00:00-03:00", summary: "Dentista" };
const dados = (scoreOn) => cronologiaReportData({
  calendars: [{ entity_id: "calendar.casa", name: "Casa", color: "azul", events: [evMed, evRot, evComp] }],
  checks: {}, score: { entries: [{ date: "2026-12-06", by: "Beto", points: 10, title: "Lavar varanda" }] }, scoreOn,
  startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8,
});

test("1.185.0: os ícones dos números e de cada seção, na cor do app", () => {
  const c = cores(cronologiaReportPdf(dados(true), { accent: "#4ED3A6" }));
  assert.equal(c.length, 4 + 6, "os 4 números e as 6 seções (por tipo, por calendário, remédios, rotinas, compromissos, pontos)");
  assert.ok(c.every((x) => x === rgb("#4ED3A6")), "na cor do app");
  assert.ok(cronologiaReportPdf(dados(true), { accent: "#4ED3A6" }).toString("latin1").includes(`${rgb(mixWhite("#4ED3A6", 0.16))} rg`), "o fundo clarinho");
  assert.equal(cores(cronologiaReportPdf(dados(false), {})).length, 9, "sem o placar, sem os pontos");
  assert.ok(cores(cronologiaReportPdf(dados(false), { accent: "nada" })).every((x) => x === rgb("#62B5FF")), "uma cor que não vale: a de sempre");
});

test("1.185.0: os ícones e a cor clarinha", () => {
  for (const [nome, svg] of Object.entries(IC)) assert.match(svg, /^<(path|rect|circle)/, nome);
  assert.equal(mixWhite("#000000", 0.16), "#d6d6d6");
  assert.equal(mixWhite("nada", 0.16), mixWhite("#62B5FF", 0.16), "uma cor que não vale vira a do app");
});
