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
// 1.194.0: o histórico dos gráficos (quem faz o quê, as doses, o mês)
const historico = { versao: 1, desde: "2026-11-01", fechado: "2026-12-07", dias: { "2026-12-06": { "calendar.casa": { e: 2, f: 1, pes: { Beto: { r: 1, m: 0 } }, d: { t: 1, a: 0, p: 1, min: 0 } } } }, meses: {} };
// 1.195.0: o índice de agora, com uma rotina com cômodo (as Rotinas atrasadas por cômodo)
const ix = { catalog: [{ kind: "rotina", cal: "calendar.casa", rooms: ["Varanda"] }], routines: [{ kind: "rotina", cal: "calendar.casa", rooms: ["Varanda"], yesterday: true, done: null }], maint: [] };
const dados = (scoreOn, comHistorico = false, comIndice = false) => cronologiaReportData({
  calendars: [{ entity_id: "calendar.casa", name: "Casa", color: "azul", events: [evMed, evRot, evComp] }],
  checks: {}, score: { entries: [{ key: "x", at: "2026-12-06T12:00:00-03:00", who: "Beto", points: 10, title: "Lavar varanda", kind: "rotina" }] }, scoreOn,
  startYmd: "2026-12-01", endYmd: "2026-12-08", dias: 8, ...(comHistorico ? { historico, hoje: "2026-12-08" } : {}), ...(comIndice ? { ix } : {}),
});

test("1.185.0: os ícones dos números e de cada seção, na cor do app", () => {
  const c = cores(cronologiaReportPdf(dados(true), { accent: "#4ED3A6" }));
  // 1.194.0: sem o Por calendário (só contava); os Pontos por pessoa no lugar dos Pontos e recompensas; 1.195.0: sem o
  // Por tipo (só contava)
  assert.equal(c.length, 4 + 4, "os 4 números e as 4 seções (remédios, rotinas, compromissos, pontos)");
  assert.equal(cores(cronologiaReportPdf(dados(true, true), { accent: "#4ED3A6" })).length, 4 + 4 + 3, "com o histórico: quem faz o quê, as doses e o mês");
  assert.equal(cores(cronologiaReportPdf(dados(true, false, true), { accent: "#4ED3A6" })).length, 4 + 4 + 1, "com o índice: as Rotinas atrasadas por cômodo");
  assert.ok(c.every((x) => x === rgb("#4ED3A6")), "na cor do app");
  assert.ok(cronologiaReportPdf(dados(true), { accent: "#4ED3A6" }).toString("latin1").includes(`${rgb(mixWhite("#4ED3A6", 0.16))} rg`), "o fundo clarinho");
  assert.equal(cores(cronologiaReportPdf(dados(false), {})).length, 7, "sem o placar, sem os pontos");
  assert.ok(cores(cronologiaReportPdf(dados(false), { accent: "nada" })).every((x) => x === rgb("#62B5FF")), "uma cor que não vale: a de sempre");
});

test("1.185.0: os ícones e a cor clarinha", () => {
  for (const [nome, svg] of Object.entries(IC)) assert.match(svg, /^<(path|rect|circle)/, nome);
  assert.equal(mixWhite("#000000", 0.16), "#d6d6d6");
  assert.equal(mixWhite("nada", 0.16), mixWhite("#62B5FF", 0.16), "uma cor que não vale vira a do app");
});
