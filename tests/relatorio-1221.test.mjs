// CronologIA 1.221.0 (o dono: "Tudo que é [bug] e padrão pode ajustar"): o Relatório, o PDF e os Gráficos com as mesmas contas.
// As porcentagens contam até agora (o que falta do período vem à parte), os pontos aparecem, o que mudou de data ao ficar
// pronto conta, o Último ano soma o histórico às marcações, cada pessoa tem a cor dela e o calendário das doses diz que dia é
// cada quadrado. Uma casa inventada (Ana, Beto), com o relógio parado no meio de um mês.
import { makeLog, tmpDir, at, isoLocal, ymd } from "./helpers.mjs";
import { render, text, controls } from "./_lit.mjs";
import { describe, it, test } from "node:test";
import assert from "node:assert/strict";
import { cronologiaReportData, cronologiaReportPdf, fraseDosPontos, PALETTE_HEX } from "../cronologia/rootfs/app/lib/relatorio.js";
import { Historico, resumoDosDias, acertado, somaDosDias, diaDaMarca, deOutraVez, voltou, foraDoDia, somaDias, graficosDoHistorico, DIAS_MARCAS } from "../cronologia/rootfs/app/lib/historico.js";
import { contaDe, restoDe, cartoesDoResumo, letrasDaSemana, semanasDasDoses, datasDoTopo, estadoDoDia, textoDoDia, diasEsquecidos } from "../cronologia/rootfs/app/lib/relatorio-textos.js";
import { coresDosNomes } from "../cronologia/rootfs/app/lib/cores.js";
import { occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";
import { Store, KEEP_CHECKS_DAYS } from "../cronologia/rootfs/app/lib/store.js";
import { renderCronologiaGraficos, renderCronologiaRelatorio, graficosRelatorioStyles } from "../frontend/src/graficos-relatorio.js";
import path from "node:path";

const CASA = "calendar.casa";
const REM = "calendar.remedios";
const HOJE = "2026-12-16"; // uma quarta-feira
const AGORA = at(2026, 12, 16, 14, 0).getTime();
const br = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const as = (dia, h, m = 0) => isoLocal(new Date(Number(dia.slice(0, 4)), Number(dia.slice(5, 7)) - 1, Number(dia.slice(8, 10)), h, m));
const dias = (de, ate) => {
  const out = [];
  for (let d = de; d <= ate; d = somaDias(d, 1)) out.push(d);
  return out;
};
const rotina = (dia, extra = {}) => ({ uid: "regar", summary: "Regar as plantas", start: dia, end: somaDias(dia, 1), recurrence_id: dia.replace(/-/g, ""), rrule: "FREQ=DAILY", description: "#rotina\nQuem faz: Ana\nCômodo: Varanda", ...extra });
const dose = (dia, h) => ({ uid: `los${h}`, summary: "Losartana", start: as(dia, h), end: as(dia, h, 15), recurrence_id: `${dia.replace(/-/g, "")}T${h}`, rrule: "FREQ=DAILY", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });
const feito = (cal, ev, by, extra = {}) => [occurrenceKey(cal, ev), { at: as(String(ev.start).slice(0, 10), 9), by, kind: "rotina", ...extra }];
const PESSOAS = [{ name: "Ana", cor: "rosa" }, { name: "Beto", cor: "turquesa" }];

/** A casa do mês: o Regar as plantas de cada dia, a Losartana das 8 h e das 20 h, a caixa de areia, o filtro e a aula. */
function casa() {
  const mes = dias("2026-12-01", "2026-12-31");
  const regar = mes.map((d) => rotina(d));
  const doses = mes.flatMap((d) => [dose(d, 8), dose(d, 20)]);
  const areia = { uid: "areia", summary: "Trocar a areia", start: "2026-12-17", end: "2026-12-18", description: "#rotina\nQuem faz: Beto\nVolta: 7 dias depois de feita\nFeito em: 10/12/2026" };
  const aula = [1, 8, 15, 22, 29].map((d) => ({ uid: "aula", recurrence_id: `a${d}`, summary: "Aula de inglês", location: "Escola", start: as(`2026-12-${String(d).padStart(2, "0")}`, 19), end: as(`2026-12-${String(d).padStart(2, "0")}`, 20) }));
  const checks = Object.fromEntries([
    // do dia 1 ao 15, menos o 5 (esquecido) e o 7 (pulado)
    ...regar.slice(0, 15).filter((e) => !["2026-12-05", "2026-12-07"].includes(e.start)).map((e) => feito(CASA, e, "Ana")),
    feito(CASA, regar[6], "Ana", { skipped: true }),
    // as doses até a das 8 h de hoje, menos a das 20 h do dia 12; a das 8 h do dia 13, 90 minutos depois
    ...doses.filter((e) => Date.parse(e.start) < AGORA && e.start !== as("2026-12-12", 20)).map((e) => [occurrenceKey(REM, e), { at: e.start === as("2026-12-13", 8) ? as("2026-12-13", 9, 30) : e.start, by: "Ana", kind: "remedio" }]),
    // a areia vencia no dia 10 e foi feita nele; o filtro vencia no dia 8 e foi feito no 9: os eventos já estão na próxima data
    [`${CASA}|areia|2026-12-10`, { at: as("2026-12-10", 18), by: "Beto", kind: "rotina", moved: { cal: CASA, uid: "areia", start: "2026-12-10", end: "2026-12-11", day: "2026-12-10", summary: "Trocar a areia" } }],
    [`maint|${CASA}|filtro|2026-12-09`, { at: as("2026-12-09", 10), by: "Beto", kind: "manutencao", moved: { cal: CASA, uid: "filtro", start: "2026-12-08", end: "2026-12-09", day: "2026-12-09", summary: "Trocar o filtro" } }],
  ]);
  const ix = {
    catalog: [{ kind: "rotina", cal: CASA, uid: "areia", summary: "Trocar a areia", who: "Beto", rooms: ["Lavanderia"] }, { kind: "manutencao", cal: CASA, uid: "filtro", summary: "Trocar o filtro", who: "Beto", rooms: ["Cozinha"] }],
    routines: [],
    maint: [{ kind: "manutencao", cal: CASA, uid: "filtro", summary: "Trocar o filtro", state: "ok", history: ["2026-12-09", "2026-06-09"] }],
  };
  return { calendars: [{ entity_id: CASA, name: "Casa", color: "azul", events: [...regar, areia, ...aula] }, { entity_id: REM, name: "Remédios", color: "rosa", events: doses }], checks, ix };
}

/** O histórico fechado até ontem com o que a casa diz (o fecharHistorico do servidor). */
function historicoDe({ calendars, checks }, desde = "2026-12-01") {
  const h = new Historico({ arquivo: path.join(tmpDir("cr-rel1221-"), "historico.json") });
  const ate = somaDias(HOJE, -1);
  h.fechar(resumoDosDias({ calendars, checks, desde, ate, late: 30 }), desde, ate);
  return h;
}

const ic = (n) => `<i data-ic="${n}"></i>`;
const host = (extra = {}) => ({
  _desk: true,
  _now: AGORA,
  _cals: () => [],
  _secHead: (i, t, sub = "") => `<h3>${t}</h3><p>${sub}</p>`,
  _renderHead: (t) => `<h1>${t}</h1>`,
  _loadGrafRel() {},
  requestUpdate() { this.vezes = (this.vezes || 0) + 1; },
  _openSheet() {},
  ...extra,
});
const telaGraf = (d, extra) => renderCronologiaGraficos(host({ _grafData: d, ...extra }), ic);
const telaRel = (d, extra) => renderCronologiaRelatorio(host({ _relData: d, ...extra }), ic);
/** Um cartão de uma tela, do id dele até o próximo cartão. */
const cartao = (v, id) => {
  const { html } = render(v);
  const i = html.indexOf(`id="${id}"`);
  if (i < 0) return "";
  const j = html.slice(i + 10).search(/id="c[gr]-/);
  return html.slice(i, j < 0 ? undefined : i + 10 + j);
};
/** Os textos do PDF, na ordem (o que está entre parênteses antes de cada Tj). */
const textosDoPdf = (pdf) => [...pdf.toString("latin1").matchAll(/\(((?:\\[\s\S]|[^\\)])*)\) Tj/g)].map((m) => m[1].replace(/\\(\d{3}|[\s\S])/g, (_, x) => (x.length === 3 ? String.fromCharCode(parseInt(x, 8)) : x)));

const MES = { startYmd: "2026-12-01", endYmd: "2026-12-31", dias: 31, agora: AGORA, hoje: HOJE, late: 30 };

describe("os Gráficos, o Relatório e o PDF: a mesma casa, no meio do mês (CR-T01, CR-F05, CR-F11, CR-F02)", () => {
  const c = casa();
  const store = new Store(tmpDir("cr-rel1221-"), makeLog());
  // os pontos como o app guarda: pelo addPoints de verdade
  store.addPoints({ key: "a", at: as("2026-12-03", 9), who: "Ana", points: 40, title: "Regar as plantas", kind: "rotina" });
  store.addPoints({ key: "b", at: as("2026-12-10", 18), who: "Beto", points: 25, title: "Trocar a areia", kind: "rotina" });
  store.addPoints({ key: "c", at: as("2026-12-11", 23, 30), who: "Beto", points: -5, title: "Luz acesa", kind: "demerito" });
  store.addPoints({ key: "d", at: as("2026-11-30", 23, 30), who: "Ana", points: 99, title: "Do mês passado", kind: "rotina" });
  const h = historicoDe(c);
  const rep = cronologiaReportData({ ...c, ...MES, historico: h.ler(), score: store.data.score, scoreOn: true, pessoas: PESSOAS });
  const pdf = cronologiaReportPdf(rep, { periodLabel: "Dezembro de 2026", now: new Date(AGORA) });
  const doPdf = textosDoPdf(pdf);

  it("conta até agora, e o que falta do mês vem à parte", () => {
    // Regar: 15 dias vencidos menos o pulado, 13 feitos; a areia e o filtro pela marcação deles. Por vir: de hoje ao dia 31 e a areia
    assert.deepEqual([rep.resumo.rotinasFeitas, rep.resumo.rotinasTotal, rep.resumo.rotinasPorVir, rep.resumo.rotinasPct], [15, 16, 17, 94]);
    // 31 doses até a das 8 h de hoje, 30 tomadas; a das 20 h de hoje e as dos outros dias, por vir
    assert.deepEqual([rep.resumo.remediosTomados, rep.resumo.remediosTotal, rep.resumo.remediosPorVir, rep.resumo.remediosPct], [30, 31, 31, 97]);
    assert.deepEqual([rep.resumo.eventosRealizados, rep.resumo.eventosPorVir, rep.resumo.eventosPct], [3, 2, 100]);
    assert.equal(rep.periodo.ate, "até o dia 31");
    assert.deepEqual(rep.notas, []);
  });

  it("os quatro cartões dizem o mesmo nos Gráficos, no Relatório e no PDF", () => {
    const cartoes = cartoesDoResumo(rep.resumo, rep.periodo);
    assert.deepEqual(cartoes.map((x) => [x.nome, x.valor, ...x.linhas]), [
      ["Tudo na agenda", String(rep.resumo.total), "3,3 por dia"],
      ["Compromissos", "100%", "3 de 3 realizados", "mais 2 até o dia 31"],
      ["Rotinas", "94%", "15 de 16 feitas", "mais 17 até o dia 31"],
      ["Remédios", "97%", "30 de 31 tomados", "mais 31 até o dia 31"],
    ]);
    assert.equal(rep.resumo.total, 31 + 62 + 5 + 1 + 2, "as plantas, as doses, as aulas, a areia que vem e as duas feitas que mudaram de data");
    const graf = text(cartao(telaGraf(rep), "cg-resumo"));
    const rel = text(cartao(telaRel(rep), "cr-resumo"));
    for (const { nome, valor, linhas } of cartoes) {
      const lido = [valor, nome, ...linhas].join(" ");
      assert.ok(graf.includes(lido), `Gráficos: ${lido} | ${graf}`);
      assert.ok(rel.includes(lido), `Relatório: ${lido} | ${rel}`);
      const i = doPdf.indexOf(nome);
      assert.deepEqual(doPdf.slice(i, i + 2 + linhas.length), [nome, valor, ...linhas], "PDF");
    }
  });

  it("cada linha soma o Resumo, e é a mesma na tela e no PDF", () => {
    const soma = (l, k) => l.reduce((s, x) => s + x[k], 0);
    assert.deepEqual([soma(rep.rotinas, "feitas"), soma(rep.rotinas, "previstas"), soma(rep.rotinas, "porVir")], [15, 16, 17]);
    assert.deepEqual([soma(rep.remedios, "tomadas"), soma(rep.remedios, "previstas"), soma(rep.remedios, "porVir")], [30, 31, 31]);
    assert.deepEqual([soma(rep.compromissos, "realizados"), soma(rep.compromissos, "porVir")], [3, 2]);
    const rel = text(telaRel(rep));
    for (const [nome, conta, falta] of [
      ["Regar as plantas", "13 de 14 feitas (93%)", "Rotina · Ana · Varanda · mais 16 até o dia 31"],
      ["Trocar a areia", "1 de 1 feitas (100%)", "Rotina · Beto · Lavanderia · mais 1 até o dia 31"],
      ["Trocar o filtro", "1 de 1 feitas (100%)", "Manutenção · Beto · Cozinha"],
      ["Losartana", "30 de 31 tomadas (97%)", "Ana · 1 comprimido · 08:00, 20:00 · mais 31 até o dia 31"],
      ["Aula de inglês", "3 de 3 realizados (100%)", "Casa · de 01/12 a 29/12 · Escola · mais 2 até o dia 31"],
    ]) {
      assert.ok(rel.includes(`${nome} ${falta} ${conta}`), `${nome} | ${rel}`);
      const i = doPdf.lastIndexOf(nome);
      assert.deepEqual(doPdf.slice(i, i + 3), [nome, conta, falta], `PDF: ${nome}`);
    }
  });

  it("os do histórico contam o mesmo: quem fez, as doses e o mês", () => {
    assert.deepEqual(rep.quemFaz.pessoas.map((p) => [p.nome, p.rotinas, p.manutencoes]), [["Ana", 13, 0], ["Beto", 1, 1]]);
    assert.equal(rep.quemFaz.pessoas.reduce((s, p) => s + p.total, 0), rep.resumo.rotinasFeitas);
    assert.deepEqual([rep.doses.t, rep.doses.a, rep.doses.p], [28, 1, 1], "as 30 doses até ontem");
    assert.equal(rep.doses.t + rep.doses.a, rep.resumo.remediosTomados - 1, "e a das 8 h de hoje");
    assert.deepEqual(rep.mensal.meses.map((m) => [m.mes, m.pct, m.dosesPct]), [["2026-12", 94, 97]]);
  });

  it("os pontos aparecem, na hora da casa, com o nome e a cor de quem ganhou (CR-F02, FA-X09)", () => {
    assert.deepEqual(rep.pontos, [{ nome: "Ana", pontos: 40, cor: "rosa" }, { nome: "Beto", pontos: 20, cor: "turquesa" }]);
    assert.deepEqual([rep.resumo.pontosTotal, rep.resumo.demeritosTotal, rep.demeritos], [60, 1, [{ nome: "Luz acesa", vezes: 1 }]]);
    for (const [v, id] of [[telaGraf(rep), "cg-pontos"], [telaRel(rep), "cr-pontos"]]) {
      const html = cartao(v, id);
      assert.match(html, /60 pontos no período\./);
      assert.match(html, new RegExp(`--c:${PALETTE_HEX.rosa}[\\s\\S]*<b>Ana</b>[\\s\\S]*<span class="g-n">40</span>[\\s\\S]*--c:${PALETTE_HEX.turquesa}[\\s\\S]*<b>Beto</b>[\\s\\S]*<span class="g-n">20</span>`));
    }
    const i = doPdf.indexOf("Pontos por pessoa");
    assert.deepEqual(doPdf.slice(i + 2, i + 6), ["Ana", "40 pontos", "Beto", "20 pontos"]);
    // a mesma cor no Quem faz o quê
    assert.deepEqual(rep.quemFaz.pessoas.map((p) => p.cor), ["rosa", "turquesa"]);
    assert.match(cartao(telaRel(rep), "cr-quem"), new RegExp(`--c:${PALETTE_HEX.turquesa}[\\s\\S]*<b>Beto</b>`));
  });

  it("no último dia, na semana e no período que já acabou", () => {
    const ate = (de, fim) => cronologiaReportData({ ...c, ...MES, startYmd: de, endYmd: fim }).periodo.ate;
    assert.deepEqual([ate("2026-12-14", "2026-12-20"), ate("2026-11-20", HOJE), ate("2026-12-20", "2027-01-05")], ["até o dia 20", "hoje", "até 05/01"]);
    const hojeSo = cronologiaReportData({ ...c, ...MES, startYmd: HOJE, endYmd: HOJE, dias: 1 });
    const porNome = Object.fromEntries(cartoesDoResumo(hojeSo.resumo, hojeSo.periodo).map((x) => [x.nome, [x.valor, ...x.linhas]]));
    assert.deepEqual(porNome.Rotinas, ["—", "1 por vir hoje"], "a rotina de hoje sem o período do dia: até a meia-noite");
    assert.deepEqual(porNome.Remédios, ["100%", "1 de 1 tomado", "mais 1 hoje"]);
    assert.deepEqual(porNome.Compromissos, ["—", "Nenhum"]);
    const antes = cronologiaReportData({ ...c, ...MES, startYmd: "2026-12-01", endYmd: "2026-12-06", dias: 6 });
    assert.deepEqual(cartoesDoResumo(antes.resumo, antes.periodo).map((x) => x.linhas.length), [1, 1, 1, 1], "nada mais por vir");
  });
});

describe("o que já venceu hoje", () => {
  const uma = (ev, agora, extra = {}) => {
    const r = cronologiaReportData({ calendars: [{ entity_id: CASA, name: "Casa", events: [ev] }], ...MES, agora, ...extra }).resumo;
    return [r.rotinasTotal + r.remediosTotal, r.rotinasPorVir + r.remediosPorVir];
  };
  it("a dose, com a hora e a tolerância passadas; a do dia todo, só amanhã", () => {
    const d = dose(HOJE, 14);
    assert.deepEqual(uma(d, at(2026, 12, 16, 14, 29).getTime()), [0, 1]);
    assert.deepEqual(uma(d, at(2026, 12, 16, 14, 30).getTime()), [1, 0]);
    assert.deepEqual(uma(d, at(2026, 12, 16, 14, 30).getTime(), { late: 60 }), [0, 1], "a tolerância escolhida nos Avisos");
    assert.deepEqual(uma({ ...d, start: HOJE, end: "2026-12-17" }, at(2026, 12, 16, 23, 59).getTime()), [0, 1]);
  });
  it("a rotina, com o período do dia dela passado; a manutenção, só amanhã", () => {
    const manha = rotina(HOJE, { description: "#rotina\nPeríodo: Manhã" });
    assert.deepEqual(uma(manha, at(2026, 12, 16, 9, 0).getTime()), [0, 1]);
    assert.deepEqual(uma(manha, at(2026, 12, 16, 15, 0).getTime()), [1, 0]);
    assert.deepEqual(uma(rotina(HOJE, { description: "#manutenção\nA cada: 6 meses" }), at(2026, 12, 16, 23, 0).getTime()), [0, 1]);
  });
  it("feita antes da hora, conta", () => {
    const ev = rotina("2026-12-20");
    const r = cronologiaReportData({ calendars: [{ entity_id: CASA, name: "Casa", events: [ev] }], ...MES, checks: Object.fromEntries([feito(CASA, ev, "Ana")]) });
    assert.deepEqual([r.resumo.rotinasFeitas, r.resumo.rotinasTotal, r.resumo.rotinasPorVir], [1, 1, 0]);
  });
});

describe("a pulada, as férias e o feriado não contam", () => {
  it("no Relatório e no histórico, como no Agora", () => {
    const evs = dias("2026-12-01", "2026-12-08").map((d) => rotina(d, { description: "#rotina\nQuem faz: Ana\nPular feriados" }));
    const checks = Object.fromEntries([feito(CASA, evs[0], "Ana"), feito(CASA, evs[1], "Ana", { skipped: true })]);
    const calendars = [{ entity_id: CASA, name: "Casa", events: evs }];
    const conta = (x) => {
      const r = cronologiaReportData({ calendars, checks, ...MES, ...x }).resumo;
      const d = resumoDosDias({ calendars, checks, desde: "2026-12-01", ate: "2026-12-08", ...x });
      const soma = Object.values(d).reduce((s, p) => [s[0] + p[CASA].f, s[1] + p[CASA].e], [0, 0]);
      assert.deepEqual([r.rotinasFeitas, r.rotinasTotal], soma, "a mesma conta nos dois");
      return soma;
    };
    const ferias = { from: "2026-12-04", to: "2026-12-06" };
    assert.deepEqual(conta({}), [1, 7], "a pulada não conta");
    assert.deepEqual(conta({ ferias }), [1, 4], "nem os três dias fora");
    assert.deepEqual([foraDoDia({ kind: "rotina", skipHolidays: true }, "2026-12-25"), foraDoDia({ kind: "rotina", skipHolidays: true }, "2026-12-25", { feriados: false }), foraDoDia({ kind: "rotina" }, "2026-12-25"), foraDoDia({ kind: "manutencao", skipHolidays: true }, "2026-12-25")], [true, false, false, false]);
    // feita num dia fora: conta (a pessoa fez)
    const feitaNasFerias = { ...checks, ...Object.fromEntries([feito(CASA, evs[4], "Ana")]) };
    assert.equal(cronologiaReportData({ calendars, checks: feitaNasFerias, ...MES, ferias }).resumo.rotinasFeitas, 2);
  });
});

describe("o Último ano (CR-T01)", () => {
  const ANO = { startYmd: "2025-12-17", endYmd: HOJE, dias: 365, agora: AGORA, hoje: HOJE };
  const corte = somaDias(HOJE, 1 - DIAS_MARCAS);
  const evs = dias(ANO.startYmd, somaDias(HOJE, -1)).map((d) => dose(d, 8));
  const calendars = [{ entity_id: REM, name: "Remédios", events: evs }];
  // as marcações ficam 120 dias; o histórico guarda os números dos dias de antes
  const checks = Object.fromEntries(evs.filter((e) => e.start.slice(0, 10) >= corte).map((e) => [occurrenceKey(REM, e), { at: e.start, by: "Ana", kind: "remedio" }]));
  const cheio = (desde) => ({ versao: 1, desde, fechado: somaDias(HOJE, -1), dias: Object.fromEntries(dias(desde, somaDias(HOJE, -1)).map((d) => [d, { [REM]: { e: 0, f: 0, pes: {}, d: { t: 1, a: 0, p: 0, min: 0 } } }])), meses: {} });

  it("o remédio tomado todo dia dá 100%, com o histórico antes das marcações", () => {
    assert.equal(KEEP_CHECKS_DAYS, 120);
    const rep = cronologiaReportData({ calendars, checks, ...ANO, historico: cheio(ANO.startYmd) });
    assert.deepEqual([rep.resumo.remediosTomados, rep.resumo.remediosTotal, rep.resumo.remediosPct], [364, 364, 100]);
    assert.deepEqual(rep.notas, []);
    assert.equal(rep.periodo.listas, br(corte), "as linhas de cada remédio, desde as marcações");
    assert.deepEqual([rep.remedios[0].tomadas, rep.remedios[0].previstas], [119, 119]);
    assert.match(cartao(telaGraf(rep), "cg-remedios"), new RegExp(`Doses tomadas sobre as previstas, desde ${br(corte)}\\.`));
    assert.match(cartao(telaRel(rep), "cr-remedios"), new RegExp(`1 remédio, desde ${br(corte)}\\.`));
    assert.ok(textosDoPdf(cronologiaReportPdf(rep)).includes(`Desde ${br(corte)}.`));
  });

  it("sem tudo isso guardado, diz desde quando conta, na tela e no PDF", () => {
    const nota = (d) => `Rotinas e remédios contam desde ${br(d)}: antes disso, o app não tem as marcas.`;
    const curto = cronologiaReportData({ calendars, checks, ...ANO, historico: cheio("2026-06-01") });
    assert.deepEqual(curto.notas, [nota("2026-06-01")]);
    assert.equal(curto.resumo.remediosPct, 100);
    assert.match(cartao(telaGraf(curto), "cg-resumo"), new RegExp(nota("2026-06-01")));
    assert.match(cartao(telaRel(curto), "cr-resumo"), new RegExp(nota("2026-06-01")));
    assert.ok(textosDoPdf(cronologiaReportPdf(curto)).join(" ").includes(nota("2026-06-01")));
    const nenhum = cronologiaReportData({ calendars, checks, ...ANO });
    assert.deepEqual([nenhum.notas, nenhum.resumo.remediosTotal, nenhum.resumo.remediosPct], [[nota(corte)], 119, 100]);
    // com duas notas, um ponto só entre elas; sem nenhuma, o período sem ponto
    const alto = (notas) => cartao(telaGraf({ ...curto, notas }), "cg-resumo").match(/17\/12\/2025 a.*?(?=<)/)[0].trim();
    assert.equal(alto(["Uma nota.", "Outra nota."]), "17/12/2025 a 16/12/2026. Uma nota. Outra nota.");
    assert.equal(alto([]), "17/12/2025 a 16/12/2026");
  });

  it("um período todo de antes das marcas: sem registro, e não 0%", () => {
    const r = cronologiaReportData({ calendars, checks, ...ANO, startYmd: "2026-01-01", endYmd: "2026-02-28", dias: 59, historico: cheio("2026-06-01") });
    assert.deepEqual(r.notas, ["O app não tem as marcas das rotinas e dos remédios desse período."]);
    assert.deepEqual(cartoesDoResumo(r.resumo, r.periodo).slice(2).map((x) => [x.valor, x.anel, ...x.linhas]), [["—", null, "Sem registro"], ["—", null, "Sem registro"]]);
    assert.equal(r.periodo.listas, "");
    assert.deepEqual(r.remedios, []);
    // com o histórico desses dias, conta
    const com = cronologiaReportData({ calendars, checks, ...ANO, startYmd: "2026-01-01", endYmd: "2026-02-28", dias: 59, historico: cheio(ANO.startYmd) });
    assert.deepEqual([com.resumo.remediosTotal, com.resumo.remediosPct, com.notas], [59, 100, []]);
  });

  it("os calendários ocultos não entram na soma do histórico nem nos gráficos dele", () => {
    const h = cheio(ANO.startYmd);
    for (const d of Object.values(h.dias)) d["calendar.oculto"] = { e: 5, f: 0, pes: {}, d: { t: 0, a: 0, p: 3, min: 0 } };
    const rep = cronologiaReportData({ calendars, checks, ...ANO, historico: h, ocultos: ["calendar.oculto"] });
    assert.deepEqual([rep.resumo.remediosTotal, rep.resumo.rotinasTotal, rep.doses.p], [364, 0, 0]);
    assert.equal(somaDosDias(h, { de: "2026-01-01", ate: "2026-01-02" }).d.p, 6, "sem o fora, todos");
    assert.deepEqual(somaDosDias({ dias: {}, desde: "" }, { de: "2026-01-01", ate: "2026-01-02" }).desde, "");
    assert.equal(graficosDoHistorico(h, { inicio: ANO.startYmd, fim: HOJE, hoje: HOJE }).doses.p > 0, true);
  });
});

describe("o que mudou de data ao ficar pronto (CR-F05)", () => {
  const marca = (m, extra = {}) => ({ at: as(m.day, 12), by: "Beto", kind: "manutencao", moved: { cal: CASA, uid: "filtro", end: "", summary: "Trocar o filtro", ...m }, ...extra });
  it("o dia de um feito: o que vencia; feito antes, ou mais de 30 dias depois, o dia em que foi feito", () => {
    assert.equal(diaDaMarca("k", marca({ start: "2026-12-08", day: "2026-12-09" })), "2026-12-08");
    assert.equal(diaDaMarca("k", marca({ start: "2026-12-08", day: "2026-12-05" })), "2026-12-05");
    assert.equal(diaDaMarca("k", marca({ start: "2026-10-08", day: "2026-12-09" })), "2026-12-09");
    assert.equal(diaDaMarca("k", marca({ start: "2026-12-08T08:00:00-03:00", day: "" })), "2026-12-08");
    assert.equal(diaDaMarca(`${CASA}|u|2026-12-20`, { at: "", kind: "rotina" }), "2026-12-20", "sem o moved: o da chave");
    assert.equal(diaDaMarca(`${CASA}|u|2026-12-20`, { moved: { day: "2026-12-21" } }), "2026-12-20", "sem saber quando vencia: o da chave");
    // 1.220.1: a que o calendário deixou parada no dia em que foi feita diz quando vencia
    assert.equal(diaDaMarca("k", marca({ start: "2026-12-03", due: "2026-12-10", day: "2026-12-11" })), "2026-12-10");
  });

  // com a 1.220.1, a marcação debaixo da chave de um evento pode ser de outra vez
  const areia = (start, feita) => ({ uid: "areia", summary: "Trocar a areia", start, end: somaDias(start, 1), description: `#rotina\nQuem faz: Beto\nVolta: 7 dias depois de feita\nFeito em: ${br(feita)}` });
  const daAreia = (m) => marca({ uid: "areia", summary: "Trocar a areia", ...m }, { kind: "rotina" });
  const osDias = (events, checks, extra = {}) => {
    const calendars = [{ entity_id: CASA, name: "Casa", events }];
    const d = resumoDosDias({ calendars, checks, desde: "2026-12-01", ate: "2026-12-15", ...extra });
    const r = cronologiaReportData({ calendars, checks, ...MES, ix: { copias: extra.copias } }).resumo;
    return [Object.fromEntries(Object.entries(d).map(([dia, c]) => [dia, [c[CASA].f, c[CASA].e]])), r.rotinasFeitas, r.rotinasTotal, r.total];
  };
  it("a rotina feita antes da hora que cai na mesma data: conta no dia em que foi feita, e a de agora falta fazer", () => {
    const checks = { [`${CASA}|areia|2026-12-10`]: daAreia({ start: "2026-12-10", day: "2026-12-03" }) };
    assert.deepEqual(osDias([areia("2026-12-10", "2026-12-03")], checks), [{ "2026-12-03": [1, 1], "2026-12-10": [0, 1] }, 1, 2, 2]);
    assert.deepEqual([deOutraVez("k", checks[`${CASA}|areia|2026-12-10`], "2026-12-10"), deOutraVez("k", undefined, "2026-12-10"), deOutraVez("k", { at: "" }, "2026-12-10")], [true, false, false]);
  });
  it("a que o calendário deixou parada no dia em que foi feita: cada vez no dia dela, e nenhuma por fazer", () => {
    const checks = {
      [`${CASA}|areia|2026-12-03|2026-12-03`]: daAreia({ start: "2026-12-03", day: "2026-12-03" }),
      [`${CASA}|areia|2026-12-03`]: daAreia({ start: "2026-12-03", due: "2026-12-10", day: "2026-12-11" }),
    };
    assert.deepEqual(osDias([areia("2026-12-03", "2026-12-11")], checks), [{ "2026-12-03": [1, 1], "2026-12-10": [1, 1] }, 2, 2, 2]);
  });
  it("a cópia antiga que sobrou no calendário não é uma vez que faltou", () => {
    const evs = [areia("2026-12-04", "2026-12-03"), areia("2026-12-24", "2026-12-14")];
    const copias = [`${CASA}|areia|2026-12-04`];
    assert.deepEqual(osDias(evs, {}), [{ "2026-12-04": [0, 1] }, 0, 1, 2]);
    assert.deepEqual(osDias(evs, {}, { copias }), [{}, 0, 0, 1]);
  });

  const rep = (checks, extra = {}) => cronologiaReportData({ calendars: [{ entity_id: CASA, name: "Casa", events: [] }], checks, ...MES, ...extra }).resumo;
  it("vencia no mês passado e foi feito neste: conta neste", () => {
    const m = marca({ start: "2026-11-28", day: "2026-12-02" });
    assert.deepEqual([rep({ k: m }).rotinasFeitas, rep({ k: m }).total], [1, 1]);
    assert.equal(rep({ k: m }, { startYmd: "2026-11-01", endYmd: "2026-11-30", dias: 30 }).rotinasFeitas, 1, "e no mês dele também aparece, no dia em que vencia");
  });
  it("a pulada, a de outro calendário, a de um que não respondeu e a que alguém pôs de volta: não contam", () => {
    const m = marca({ start: "2026-12-08", day: "2026-12-09" });
    assert.equal(rep({ k: { ...m, skipped: true } }).rotinasFeitas, 0);
    assert.equal(rep({ k: { ...m, moved: { ...m.moved, cal: "calendar.outro" } } }).rotinasFeitas, 0);
    assert.equal(rep({ k: m }, { calendars: [{ entity_id: CASA, name: "Casa", events: [], semResposta: true }] }).rotinasFeitas, 0);
    const deVolta = { uid: "filtro", summary: "Trocar o filtro", start: "2026-12-08", end: "2026-12-09", description: "#manutenção\nA cada: 6 meses" };
    const r = rep({ k: m }, { calendars: [{ entity_id: CASA, name: "Casa", events: [deVolta] }] });
    assert.deepEqual([r.rotinasFeitas, r.rotinasTotal], [0, 1], "está por fazer");
    assert.equal(voltou({ moved: null }, new Set()), false);
  });
  it("a feita antes da 1.221.0, sem marcação: o «Feito em» dela; com a marcação, uma vez só", () => {
    const ix = { catalog: [], maint: [
      { kind: "manutencao", cal: CASA, uid: "filtro", summary: "Trocar o filtro", history: ["2026-12-09", "2026-12-20", "2026-06-01"] },
      { kind: "manutencao", cal: CASA, uid: "ar", summary: "Limpar o ar", repeating: true, history: ["2026-12-03"] }, // a que se repete na agenda conta pelo evento
      { kind: "manutencao", cal: "calendar.outro", uid: "z", summary: "Outra", history: ["2026-12-03"] },
      { kind: "manutencao", cal: CASA, uid: "nova", summary: "Sem histórico" },
    ] };
    assert.deepEqual([rep({}, { ix }).rotinasFeitas, rep({}, { ix }).rotinasTotal], [1, 1]);
    assert.equal(rep({ k: marca({ start: "2026-12-08", day: "2026-12-09" }) }, { ix }).rotinasFeitas, 1);
    // o calendário que recria o evento: outro uid, o mesmo nome
    assert.equal(rep({ k: marca({ start: "2026-12-08", day: "2026-12-09", uid: "outro", recreated: true }) }, { ix }).rotinasFeitas, 1);
  });
});

describe("o histórico se acerta enquanto as marcações existem (CR-F11)", () => {
  const D = "2026-12-10";
  const base = () => ({ versao: 1, desde: "2026-12-01", fechado: "2026-12-15", dias: { [D]: { [CASA]: { e: 3, f: 1, pes: { Ana: { r: 1, m: 0 } }, d: { t: 1, a: 0, p: 2, min: 0 } } } }, meses: { "2026-12": { [CASA]: { e: 30, f: 20, pes: { Ana: { r: 20, m: 0 } }, d: { t: 10, a: 2, p: 5, min: 60 } } } } });
  const dia = (x) => ({ [D]: { [CASA]: { e: 3, f: 1, pes: { Ana: { r: 1, m: 0 } }, d: { t: 1, a: 0, p: 2, min: 0 }, ...x } } });

  it("a rotina e a dose marcadas depois do dia entram, no dia e no mês", () => {
    const h = base();
    const novo = acertado(h, dia({ f: 2, pes: { Ana: { r: 1, m: 0 }, Beto: { r: 0, m: 1 } }, d: { t: 1, a: 1, p: 1, min: 45 } }));
    assert.deepEqual(novo.dias[D][CASA], { e: 3, f: 2, pes: { Ana: { r: 1, m: 0 }, Beto: { r: 0, m: 1 } }, d: { t: 1, a: 1, p: 1, min: 45 } });
    assert.deepEqual(novo.meses["2026-12"][CASA], { e: 30, f: 21, pes: { Ana: { r: 20, m: 0 }, Beto: { r: 0, m: 1 } }, d: { t: 10, a: 3, p: 4, min: 105 } });
    assert.deepEqual(h, base(), "o de antes fica como estava");
  });
  it("só para mais: a série que mudou ou saiu do calendário não apaga o que foi feito", () => {
    const h = base();
    assert.equal(acertado(h, dia({})), h, "nada novo: o mesmo");
    assert.equal(acertado(h, dia({ e: 1, f: 0, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } })), h);
    assert.equal(acertado(h, { "2026-12-01": dia({ f: 3 })[D] }), h, "um dia que o histórico não fechou");
    // o esperado também não encolhe quando o feito sobe
    assert.equal(acertado(h, dia({ e: 2, f: 2, pes: { Ana: { r: 2, m: 0 } } })).dias[D][CASA].e, 3);
  });
  it("trocou só quem fez: a pessoa certa, sem sobrar a outra no mês", () => {
    const h = base();
    h.meses["2026-12"][CASA].pes = { Ana: { r: 1, m: 0 } };
    const novo = acertado(h, dia({ pes: { Beto: { r: 1, m: 0 } } }));
    assert.deepEqual([novo.dias[D][CASA].pes, novo.meses["2026-12"][CASA].pes], [{ Beto: { r: 1, m: 0 } }, { Beto: { r: 1, m: 0 } }]);
  });
  it("o arquivo guarda o acerto, e diz quantos dias mudaram", () => {
    const h = historicoDe(casa());
    const c = casa();
    assert.equal(h.acertar(resumoDosDias({ ...c, desde: "2026-12-01", ate: "2026-12-15" })), 0);
    const regar5 = rotina("2026-12-05");
    c.checks[occurrenceKey(CASA, regar5)] = { at: as("2026-12-07", 9), by: "Beto", kind: "rotina" };
    assert.equal(h.acertar(resumoDosDias({ ...c, desde: "2026-12-01", ate: "2026-12-15" })), 1);
    const lido = new Historico({ arquivo: h.arquivo }).ler();
    assert.deepEqual([lido.dias["2026-12-05"][CASA].f, lido.meses["2026-12"][CASA].pes.Beto], [1, { r: 2, m: 1 }]);
  });
  it("e os gráficos mostram na hora, sem esperar o dia fechar", () => {
    const c = casa();
    const h = historicoDe(c).ler();
    c.checks[occurrenceKey(CASA, rotina("2026-12-05"))] = { at: as(HOJE, 9), by: "Beto", kind: "rotina" };
    const rep = cronologiaReportData({ ...c, ...MES, historico: h });
    assert.deepEqual(rep.quemFaz.pessoas.map((p) => [p.nome, p.total]), [["Ana", 13], ["Beto", 3]]);
    assert.equal(h.dias["2026-12-05"][CASA].f, 0, "o guardado não muda ao ler o relatório");
  });
  it("a dose marcada noutro dia: os minutos param na meia-noite do dia dela", () => {
    const ev = dose("2026-12-10", 20);
    const d = resumoDosDias({ calendars: [{ entity_id: REM, events: [ev] }], checks: { [occurrenceKey(REM, ev)]: { at: as("2026-12-12", 9), by: "Ana", kind: "remedio" } }, desde: D, ate: D, late: 30 });
    assert.deepEqual(d[D][REM].d, { t: 0, a: 1, p: 0, min: 240 });
  });
});

test("um calendário que não respondeu: a nota diz qual, na tela e no PDF", () => {
  const c = casa();
  c.calendars[1] = { ...c.calendars[1], events: [], semResposta: true };
  const um = cronologiaReportData({ ...c, ...MES });
  assert.deepEqual(um.notas, ["Remédios: o calendário não respondeu e ficou de fora."]);
  assert.match(cartao(telaRel(um), "cr-resumo"), /Remédios: o calendário não respondeu e ficou de fora\./);
  assert.ok(textosDoPdf(cronologiaReportPdf(um)).includes(um.notas[0]));
  c.calendars[0] = { ...c.calendars[0], events: [], semResposta: true };
  assert.deepEqual(cronologiaReportData({ ...c, ...MES }).notas, ["Casa, Remédios: os calendários não responderam e ficaram de fora."]);
});

test("as barras dos remédios mostram a porcentagem: 0% vazia, 50% pela metade (CR-T02)", () => {
  const med = (nome, tomadas, previstas, porVir = 0) => ({ nome, quem: "Ana", dose: "", horarios: [], tomadas, previstas, porVir, pct: previstas ? Math.round((tomadas / previstas) * 100) : null });
  const rep = cronologiaReportData({ ...MES });
  rep.remedios = [med("Cálcio", 0, 4), med("Ferro", 2, 4, 3), med("Zinco", 4, 4), med("Ômega", 0, 0, 2)];
  const html = cartao(telaGraf(rep), "cg-remedios");
  const linhas = [...html.matchAll(/<b>([^<]+)<\/b>(?:<small>([^<]*)<\/small>)?<\/span>\s*<span class="g-n">([^<]*)<\/span>\s*<span class="g-bar"><i style="width:(\d+)%"><\/i><\/span>\s*(?:<span class="g-pct">(\d+)%<\/span>)?/g)].map((m) => m.slice(1));
  assert.deepEqual(linhas, [["Cálcio", "Ana", "0/4", "0", "0"], ["Ferro", "Ana", "2/4", "50", "50"], ["Zinco", "Ana", "4/4", "100", "100"], ["Ômega", "Ana", "2 por vir", "0", undefined]]);
  // no PDF, 0 pontos: sem a barra colorida
  rep.pontos = [{ nome: "Ana", pontos: 10, cor: "rosa" }, { nome: "Beto", pontos: 0, cor: "turquesa" }];
  assert.ok(textosDoPdf(cronologiaReportPdf(rep)).includes("0 pontos"));
});

test("no PDF, o título de uma parte nunca fica sozinho no pé da página", () => {
  const c = casa();
  const h = historicoDe(c).ler();
  // de 0 a 40 rotinas a mais empurram as partes de uma página para a outra
  for (let n = 0; n <= 40; n += 2) {
    const rep = cronologiaReportData({ ...c, ...MES, historico: h, score: { entries: [{ key: "a", at: as(HOJE, 9), who: "Ana", points: 5, title: "x", kind: "rotina" }] }, scoreOn: true });
    rep.quemFaz.pessoas = [...rep.quemFaz.pessoas, ...Array.from({ length: n }, (_, i) => ({ nome: `Pessoa ${i}`, rotinas: 1, manutencoes: 0, total: 1, pct: 1, cor: "azul" }))];
    rep.mensal = { ...rep.mensal, ainda: false, frase: "Novembro: 80% do esperado." };
    const t = textosDoPdf(cronologiaReportPdf(rep));
    const partes = ["Quem faz o quê", "Doses de remédio", "Feito × esperado por mês", "Pontos por pessoa", "Remédios", "Rotinas e manutenções", "Compromissos"];
    for (const p of partes) {
      const i = t.lastIndexOf(p);
      const pe = t.indexOf("DESENVOLVIMENTO DE SOFTWARES", i);
      assert.ok(i > 0 && pe - i > 5, `${p} com ${n} a mais: ${t.slice(i, pe).join(" | ")}`);
    }
  }
});

test("a cor de cada pessoa: a de Mais › Família; quem não está lá, uma que ninguém usa (FA-X09)", () => {
  const cores = coresDosNomes(["Ana", "Todos", "Beto", "Visita"], PESSOAS);
  assert.deepEqual([cores.get("Ana"), cores.get("Beto")], ["rosa", "turquesa"]);
  assert.ok(!["rosa", "turquesa"].includes(cores.get("Todos")) && cores.get("Todos") !== cores.get("Visita") && !["rosa", "turquesa"].includes(cores.get("Visita")));
  assert.ok([...cores.values()].every((id) => PALETTE_HEX[id]));
  const muitos = coresDosNomes(Array.from({ length: 30 }, (_, i) => `P${i}`));
  assert.equal(muitos.size, 30, "mais gente que cores: repete");
  assert.ok([...muitos.values()].every((id) => PALETTE_HEX[id]));
});

describe("o calendário das doses diz que dia é cada quadrado (CR-T20)", () => {
  const D = (dia, t = 0, a = 0, p = 0) => ({ dia, t, a, p });

  it("as semanas na ordem da opção Semana, com as letras e as datas em cima", () => {
    const mes = dias("2026-12-01", "2026-12-15").map((d) => D(d, 1)); // o dia 1 é uma terça
    assert.deepEqual(letrasDaSemana(1).join(""), "STQQSSD");
    assert.deepEqual(letrasDaSemana(0).join(""), "DSTQQSS");
    const seg = semanasDasDoses(mes, 1);
    assert.deepEqual(seg.map((w) => w.map((c) => (c ? c.dia.slice(8) : "")).join(" ").trim()), ["01 02 03 04 05 06", "07 08 09 10 11 12 13", "14 15"]);
    assert.equal(seg[0].indexOf(null), 0, "a segunda, fora");
    assert.equal(semanasDasDoses(mes, 0)[0].filter((c) => !c).length, 2, "de domingo: dois fora");
    assert.deepEqual(datasDoTopo(seg), ["01/12", "", "15/12"]);
    assert.deepEqual(datasDoTopo(semanasDasDoses(mes.slice(0, 8), 1)), ["01/12 a 08/12", ""], "duas semanas: as duas datas juntas");
    assert.deepEqual(datasDoTopo(semanasDasDoses(mes.slice(0, 1), 1)), ["01/12"]);
  });

  it("um dia em palavras, e os dias das esquecidas", () => {
    assert.deepEqual([D("2026-12-01", 2), D("2026-12-02", 1, 1), D("2026-12-03", 2, 0, 1), D("2026-12-04"), { dia: "2026-12-05", sem: true }].map((c) => [estadoDoDia(c), textoDoDia(c)]), [
      ["ok", "01/12: 2 no horário"], ["atraso", "02/12: 1 com atraso, 1 no horário"], ["esquecida", "03/12: 1 esquecida, 2 no horário"], ["nada", "04/12: nenhuma dose"], ["sem", "05/12: sem registro"],
    ]);
    const esq = (n) => dias("2026-11-01", somaDias("2026-11-01", n - 1)).map((d) => D(d, 0, 0, 1));
    assert.equal(diasEsquecidos([D("2026-12-01", 1)]), "");
    assert.equal(diasEsquecidos(esq(1)), "Esquecidas em 01/11.");
    assert.equal(diasEsquecidos(esq(3)), "Esquecidas em 01/11, 02/11 e 03/11.");
    assert.equal(diasEsquecidos(esq(4), 3), "Esquecidas em 01/11, 02/11, 03/11 e mais 1 dia.");
    assert.equal(diasEsquecidos(esq(9), 2), "Esquecidas em 01/11, 02/11 e mais 7 dias.");
  });

  const c = casa();
  const rep = cronologiaReportData({ ...c, ...MES, historico: historicoDe(c).ler() });

  it("na tela: o toque num dia diz as doses dele, e outro toque tira", () => {
    const h = host({ _grafData: rep });
    const v = () => cartao(renderCronologiaGraficos(h, ic), "cg-doses");
    assert.match(v(), /<b>S<\/b><b>T<\/b><b>Q<\/b><b>Q<\/b><b>S<\/b><b>S<\/b><b>D<\/b>/);
    assert.match(v(), /<span class="">01\/12<\/span>[\s\S]*<span class="fim">15\/12<\/span>/);
    assert.match(v(), /<p class="g-legenda g-dia" aria-live="polite">Toque num dia para ver as doses\.<\/p>/);
    assert.match(v(), /aria-label="Doses: 28 no horário, 1 com atraso, 1 esquecida\. Esquecidas em 12\/12\."/);
    const toca = (dataset) => controls(renderCronologiaGraficos(h, ic)).find((x) => /aria-label="Doses:/.test(x.attrs)).on.click({ target: { dataset } });
    toca({ dia: "2026-12-12" });
    assert.match(v(), /<i class="esquecida sel" data-dia="2026-12-12" title="12\/12: 1 esquecida, 1 no horário"><\/i>/);
    assert.match(v(), /aria-live="polite">12\/12: 1 esquecida, 1 no horário<\/p>/);
    toca({});
    assert.equal(h._doseDia, "2026-12-12", "fora de um dia: nada muda");
    toca({ dia: "2026-12-12" });
    assert.equal(h._doseDia, "");
    assert.equal(h.vezes, 2);
  });

  it("no PDF: as letras, as datas, a legenda e que dias foram", () => {
    const t = textosDoPdf(cronologiaReportPdf(rep));
    const i = t.indexOf("Doses de remédio");
    assert.deepEqual(t.slice(i + 2, i + 15), ["01/12", "15/12", "S", "T", "Q", "Q", "S", "S", "D", "No horário", "Com atraso", "Esquecida", "Esquecidas em 12/12."]);
  });

  it("mais de meio ano: dois pedaços iguais, um embaixo do outro, com metade das letras", () => {
    const longo = { ...rep, doses: { ...rep.doses, dias: dias("2025-12-17", "2026-12-15").map((d) => D(d, 1)), p: 0 } };
    const html = cartao(telaGraf(longo), "cg-doses");
    assert.equal((html.match(/class="g-dosecal longo"/g) || []).length, 2);
    assert.equal((html.match(/data-dia=/g) || []).length, 364);
    // as mesmas colunas nos dois: os quadrados não crescem no pedaço com menos semanas
    const sem = (h) => (h.match(/--sem:\d+/g) || []).join();
    assert.equal(sem(html), "--sem:27,--sem:27");
    const meio = { ...rep, doses: { ...rep.doses, dias: dias("2026-06-01", "2026-12-15").map((d) => D(d, 1)), p: 0 } };
    assert.equal(sem(cartao(telaGraf(meio), "cg-doses")), "--sem:15,--sem:15", "29 semanas: 15 e 14, e não 27 e 2");
  });
});

describe("muitas colunas e números grandes", () => {
  const c = casa();
  const rep = cronologiaReportData({ ...c, ...MES, historico: historicoDe(c).ler(), pessoas: PESSOAS });
  const css = graficosRelatorioStyles.cssText;
  it("num cartão estreito, o nome de uma coluna sim, uma não: antes, um encostava no outro", () => {
    const tempo = (rotulos) => {
      const r = { ...rep, quemFaz: { ...rep.quemFaz, serie: rotulos.map((rotulo) => ({ rotulo, valores: { Ana: 1 } })) } };
      return /class="g-cols (g-tempo[^"]*)"/.exec(cartao(telaGraf(r), "cg-quem"))[1];
    };
    const n = (q, f) => Array.from({ length: q }, (_, i) => f(i + 1));
    assert.deepEqual([tempo(n(13, (i) => `${i}/10`)), tempo(n(13, () => "jan")), tempo(n(5, (i) => `${i}/10`)), tempo(n(4, () => "jan"))], ["g-tempo muitas datas", "g-tempo muitas", "g-tempo datas", "g-tempo"]);
    const meses = n(12, (i) => ({ rotulo: `m${i}`, pct: i === 1 ? null : 80, dosesPct: 90 }));
    const html = cartao(telaGraf({ ...rep, mensal: { meses, frase: "Novembro: 80%.", sinal: "bom" } }), "cg-mensal");
    assert.match(html, /class="g-cols g-meses muitas"/);
    assert.match(html, /<b>—<\/b>/);
    assert.match(html, /<b>80<i>%<\/i><\/b>/);
    const dentro = (larg) => new RegExp(`@container \\(max-width: ${larg}px\\) \\{([\\s\\S]*?)\\n  \\}`).exec(css)[1];
    assert.match(dentro(400), /\.muitas\.datas \.g-col:nth-last-child\(even\) > span \{\s*visibility: hidden/);
    assert.match(dentro(300), /\.muitas \.g-col:nth-last-child\(even\) > span \{\s*visibility: hidden[\s\S]*\.g-meses \.g-col b i \{\s*display: none/);
  });
  it("os milhares com ponto, na tela, no PDF e nas frases", () => {
    const r = { ...rep, resumo: { ...rep.resumo, total: 2452, pontosTotal: 1115 }, pontos: [{ nome: "Ana", pontos: 1115, cor: "rosa" }], compromissosTotal: 1204 };
    r.pontosFrase = fraseDosPontos(r.pontos);
    assert.match(cartao(telaGraf(r), "cg-pontos"), /<p>1\.115 pontos no período\.<\/p>[\s\S]*Só Ana fez pontos: 1\.115\.[\s\S]*class="g-n">1\.115</);
    assert.match(render(telaRel(r)).html, /2\.452 registros/);
    assert.match(cartao(telaRel(r), "cr-eventos"), /<p>1\.204 compromissos\.<\/p>/);
    const t = textosDoPdf(cronologiaReportPdf(r, { now: new Date(AGORA) }));
    assert.ok(t.some((x) => x.includes("2.452 registros")));
    assert.ok(t.includes("1.115 pontos"));
    const p = (a, b) => fraseDosPontos([{ nome: "Ana", pontos: a }, { nome: "Beto", pontos: b }]).frase;
    assert.deepEqual([p(1420, 1000), p(1420, 1400), p(20, -1200)], ["Ana está na frente, com 1.420 pontos; Beto tem 1.000.", "Disputa apertada: Ana com 1.420 e Beto com 1.400.", "Beto ficou negativo (-1.200): os deméritos pesaram mais que o feito."]);
  });
});

test("as contas em palavras", () => {
  assert.deepEqual([contaDe(8, 9, 89), contaDe(0, 0, null, 1), contaDe(0, 0, null, 3), contaDe(1, 2, 50, 3)], ["8 de 9 feitas (89%)", "por vir", "3 por vir", "1 de 2 feitas (50%)"]);
  assert.deepEqual([restoDe(9, 8, "até o dia 31"), restoDe(0, 8, "hoje"), restoDe(9, 0, "hoje")], ["mais 8 até o dia 31", "", ""]);
  // um servidor de antes (a tela nova com os dados velhos num instante da atualização): sem quebrar
  const velho = cartoesDoResumo({ total: 1234, mediaDia: 1.5, rotinasTotal: 1, rotinasFeitas: 1, rotinasPct: 100 }, undefined);
  assert.deepEqual(velho.map((x) => [x.valor, ...x.linhas]), [["1.234", "1,5 por dia"], ["—", "Nenhum"], ["100%", "1 de 1 feita"], ["—", "Nenhum"]]);
  assert.equal(ymd(new Date(AGORA)), HOJE);
});
