// CronologIA 1.194.0 (o dono, sobre os gráficos: «Gostei de todas as sugestões, faça todas»; «Pode seguir em todas»): o
// histórico dos gráficos que importam (lib/historico.js): o dia fechado (as rotinas e manutenções esperadas e feitas, quem
// fez, as doses no horário, atrasadas e esquecidas), o contador do mês, o arquivo (600, trocado de uma vez, podado), os
// gráficos com a frase de boa ou má notícia, a ferramenta indicadores e o PDF. Uma casa inventada (Ana, Beto).
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Historico, resumoDosDias, graficosDoHistorico, indicadores, diaDaChave, somaDias, DIAS_GUARDA, MESES_GUARDA } from "../cronologia/rootfs/app/lib/historico.js";
import { cronologiaReportData, cronologiaReportPdf, fraseDosPontos } from "../cronologia/rootfs/app/lib/relatorio.js";
import { tmpDir } from "./helpers.mjs";

const HOJE = "2026-12-13";
const rotina = (uid, start, extra = {}) => ({ uid, summary: "Regar as plantas", start, end: start, description: "#rotina\nQuem faz: Ana", ...extra });
// 1.221.0: os pontos como o store.js guarda (o exemplo de antes, com date e by, escondia que eles nunca apareciam)
const ponto = (dia, who, points) => ({ key: `x|${dia}|${who}`, at: new Date(`${dia}T12:00:00`).toISOString(), who, points, title: "Lavar", kind: "rotina" });
const remedio = (uid, start) => ({ uid, summary: "Cálcio", start, end: start, description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });

let dir;
beforeEach(() => {
  dir = tmpDir("cronologia-historico-");
});

describe("o dia fechado", () => {
  it("rotinas e manutenções esperadas e feitas, com quem fez; as doses no horário, atrasadas e esquecidas; o Pular não conta", () => {
    const calendars = [
      {
        entity_id: "calendar.casa",
        events: [
          rotina("r1", "2026-12-10", { recurrence_id: "20261210" }),
          rotina("r1", "2026-12-11", { recurrence_id: "20261211" }),
          rotina("r1", "2026-12-12", { recurrence_id: "20261212" }),
          rotina("r1", "2026-12-20", { recurrence_id: "20261220" }), // fora do período
          { uid: "jantar", summary: "Jantar", start: "2026-12-10T20:00:00-03:00", end: "2026-12-10T21:00:00-03:00" }, // compromisso: não conta
          { uid: "luz", summary: "Conta de luz", start: "2026-12-10", end: "2026-12-11", description: "#conta\nValor: R$ 10,00" },
          { uid: "x", summary: "Sem data", start: "amanhã" },
        ],
      },
      {
        entity_id: "calendar.remedios",
        events: [
          remedio("m1", "2026-12-10T08:00:00-03:00"),
          remedio("m2", "2026-12-10T20:00:00-03:00"),
          remedio("m3", "2026-12-11T08:00:00-03:00"),
          remedio("m4", "2026-12-11T20:00:00-03:00"),
          remedio("m5", "2026-12-12"),
        ],
      },
    ];
    const checks = {
      "calendar.casa|r1|20261210": { at: "2026-12-10T09:00:00-03:00", by: "Ana", kind: "rotina" },
      "calendar.casa|r1|20261211": { at: "2026-12-11T09:00:00-03:00", by: "Beto", kind: "rotina", skipped: true },
      // a manutenção que voltou depois de feita: o evento já foi para a próxima data
      "calendar.casa|filtro|2026-12-11": { at: "2026-12-11T10:00:00-03:00", by: "Beto", kind: "manutencao", moved: { day: "2027-06-11" } },
      "calendar.casa|filtro2|20261212T080000": { at: "2026-12-12T10:00:00-03:00", by: "", kind: "manutencao" },
      "calendar.casa|velha|2026-11-01": { at: "2026-11-01T10:00:00-03:00", by: "Ana", kind: "rotina" }, // fora do período
      "calendar.outro|r9|2026-12-11": { at: "2026-12-11T10:00:00-03:00", by: "Ana", kind: "rotina" }, // calendário que não foi lido
      "calendar.casa|luz|2026-12-10": { at: "2026-12-10T10:00:00-03:00", by: "Ana", kind: "conta" },
      "calendar.remedios|m1|2026-12-10T08:00:00-03:00": { at: "2026-12-10T08:20:00-03:00", by: "Ana", kind: "remedio" },
      "calendar.remedios|m2|2026-12-10T20:00:00-03:00": { at: "2026-12-10T21:30:00-03:00", by: "Ana", kind: "remedio" },
      "calendar.remedios|m4|2026-12-11T20:00:00-03:00": { at: "2026-12-11T20:00:00-03:00", by: "Ana", kind: "remedio", skipped: true },
      "calendar.remedios|m5|2026-12-12": { at: "2026-12-12T23:00:00-03:00", by: "Ana", kind: "remedio" },
    };
    const d = resumoDosDias({ calendars, checks, desde: "2026-12-10", ate: "2026-12-12", late: 30 });
    assert.deepEqual(Object.keys(d).sort(), ["2026-12-10", "2026-12-11", "2026-12-12"]);
    assert.deepEqual(d["2026-12-10"]["calendar.casa"], { e: 1, f: 1, pes: { Ana: { r: 1, m: 0 } }, d: { t: 0, a: 0, p: 0, min: 0 } });
    assert.deepEqual(d["2026-12-10"]["calendar.remedios"].d, { t: 1, a: 1, p: 0, min: 90 });
    assert.deepEqual(d["2026-12-11"]["calendar.casa"], { e: 1, f: 1, pes: { Beto: { r: 0, m: 1 } }, d: { t: 0, a: 0, p: 0, min: 0 } }, "a pulada não conta; a que voltou, sim");
    assert.deepEqual(d["2026-12-11"]["calendar.remedios"].d, { t: 0, a: 0, p: 1, min: 0 }, "a esquecida; a pulada não conta");
    assert.deepEqual(d["2026-12-12"]["calendar.casa"], { e: 2, f: 1, pes: { "Sem nome": { r: 0, m: 1 } }, d: { t: 0, a: 0, p: 0, min: 0 } });
    assert.deepEqual(d["2026-12-12"]["calendar.remedios"].d, { t: 1, a: 0, p: 0, min: 0 }, "o remédio do dia todo: sem atraso");
  });

  it("1.220.1: a cópia antiga que ficou no calendário não é uma vez que faltou; marcada, conta", () => {
    const calendars = [{ entity_id: "calendar.casa", events: [rotina("velha", "2026-12-10"), rotina("nova", "2026-12-10")] }];
    const dias = (checks, copias) => resumoDosDias({ calendars, checks, desde: "2026-12-10", ate: "2026-12-10", copias })["2026-12-10"]["calendar.casa"];
    assert.deepEqual([dias({}, undefined).e, dias({}, ["calendar.casa|velha|2026-12-10"]).e], [2, 1]);
    const feita = dias({ "calendar.casa|velha|2026-12-10": { at: "2026-12-10T10:00:00-03:00", by: "Ana", kind: "rotina" } }, ["calendar.casa|velha|2026-12-10"]);
    assert.deepEqual([feita.e, feita.f], [2, 1]);
    const rep = (ix) => cronologiaReportData({ calendars, checks: {}, startYmd: "2026-12-10", endYmd: "2026-12-10", ix }).resumo.rotinasTotal;
    assert.deepEqual([rep(null), rep({ copias: ["calendar.casa|velha|2026-12-10"] })], [2, 1], "nem no Relatório");
  });

  it("o dia de uma marcação pela chave", () => {
    assert.equal(diaDaChave("calendar.casa|u|2026-12-20"), "2026-12-20");
    assert.equal(diaDaChave("calendar.casa|u|2026-12-20T08:00:00-03:00"), "2026-12-20");
    assert.equal(diaDaChave("calendar.casa|u|20261220T080000"), "2026-12-20");
    assert.equal(diaDaChave("calendar.casa|u|qualquer"), "");
    assert.equal(diaDaChave(undefined), "");
  });
});

describe("o arquivo do histórico", () => {
  const dia = (e, f, pes = {}, d = {}) => ({ "calendar.casa": { e, f, pes, d: { t: 0, a: 0, p: 0, min: 0, ...d } } });

  it("na primeira vez, os 90 dias de antes; depois, só o que falta; os meses somam; 600 e trocado de uma vez", () => {
    const arquivo = path.join(dir, "historico.json");
    const h = new Historico({ arquivo });
    assert.deepEqual(h.falta(HOJE), [somaDias(HOJE, -90), "2026-12-12"]);
    h.fechar({ "2026-12-11": dia(2, 1, { Ana: { r: 1, m: 0 } }), "2026-12-12": dia(3, 3, { Ana: { r: 1, m: 0 }, Beto: { r: 1, m: 1 } }, { t: 2, p: 1 }) }, "2026-11-30", "2026-12-12");
    assert.equal(h.falta(HOJE), null, "em dia");
    assert.deepEqual(h.falta("2026-12-15"), ["2026-12-13", "2026-12-14"]);
    assert.deepEqual(h.falta("2027-06-01"), [somaDias("2027-06-01", -90), "2027-05-31"], "parado muito tempo: só os 90 dias (as marcações ficam 120)");
    if (process.platform !== "win32") assert.equal(fs.statSync(arquivo).mode & 0o777, 0o600);
    assert.equal(fs.existsSync(`${arquivo}.tmp`), false);
    const lido = new Historico({ arquivo }).ler();
    assert.equal(lido.desde, "2026-11-30");
    assert.equal(lido.fechado, "2026-12-12");
    assert.deepEqual(lido.dias["2026-12-01"], {}, "o dia sem nada fica, vazio: fechado");
    assert.deepEqual(lido.meses["2026-12"]["calendar.casa"], { e: 5, f: 4, pes: { Ana: { r: 2, m: 0 }, Beto: { r: 1, m: 1 } }, d: { t: 2, a: 0, p: 1, min: 0 } });
    // fechar de novo o mesmo dia não soma duas vezes
    h.fechar({ "2026-12-12": dia(9, 9) }, "2026-12-12", "2026-12-12");
    assert.equal(h.ler().meses["2026-12"]["calendar.casa"].e, 5);
  });

  it("o arquivo estragado ou mexido: só os números que valem", () => {
    const arquivo = path.join(dir, "historico.json");
    fs.writeFileSync(arquivo, "não é json");
    assert.deepEqual(new Historico({ arquivo }).ler(), { versao: 1, desde: "", fechado: "", dias: {}, meses: {} });
    fs.writeFileSync(arquivo, JSON.stringify({ desde: "ontem", fechado: "2026-12-12", dias: { "2026-12-12": { "calendar.casa": { e: -3, f: 5, pes: { " Ana ": { r: 2, m: "x" }, Beto: null }, d: { t: 1.4, a: "2" } }, "sensor.x": { e: 1 } }, ruim: {}, "2026-12-11": null }, meses: { "2026-12": { "calendar.casa": null }, dez: {}, "2026-11": 3 } }));
    const h = new Historico({ arquivo }).ler();
    assert.equal(h.desde, "");
    assert.deepEqual(h.dias, { "2026-12-12": { "calendar.casa": { e: 0, f: 0, pes: { Ana: { r: 2, m: 0 } }, d: { t: 1, a: 0, p: 0, min: 0 } } } });
    assert.deepEqual(h.meses, { "2026-12": { "calendar.casa": { e: 0, f: 0, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } } } });
    fs.writeFileSync(arquivo, JSON.stringify([]));
    assert.deepEqual(new Historico({ arquivo }).ler().dias, {});
  });

  it("guarda 400 dias e 36 meses", () => {
    const h = new Historico({ arquivo: path.join(dir, "historico.json") });
    const dias = {};
    const inicio = "2022-01-01";
    const fim = somaDias(inicio, 1300);
    for (let d = inicio; d <= fim; d = somaDias(d, 7)) dias[d] = dia(1, 1);
    h.fechar(dias, inicio, fim);
    const x = h.ler();
    assert.ok(Object.keys(x.dias).length <= DIAS_GUARDA);
    assert.ok(Object.keys(x.dias).every((d) => d > somaDias(fim, -DIAS_GUARDA)));
    assert.equal(x.desde, somaDias(fim, -DIAS_GUARDA + 1));
    assert.equal(Object.keys(x.meses).length, MESES_GUARDA);
    assert.equal(Object.keys(x.meses).sort().at(-1), fim.slice(0, 7));
  });
});

describe("os gráficos do histórico", () => {
  // um histórico de 60 dias até ontem: Ana e Beto, as doses e dois meses inteiros
  const feito = (pes) => Object.values(pes).reduce((s, x) => s + x.r + x.m, 0);
  function casa({ pes = { Ana: { r: 2, m: 0 }, Beto: { r: 1, m: 1 } }, esp = 5, d = { t: 3, a: 0, p: 0, min: 0 }, desde = somaDias(HOJE, -60), meses = null } = {}) {
    const h = { versao: 1, desde, fechado: somaDias(HOJE, -1), dias: {}, meses: {} };
    for (let x = desde; x < HOJE; x = somaDias(x, 1)) {
      h.dias[x] = { "calendar.casa": { e: esp, f: feito(pes), pes, d }, "calendar.pessoal": { e: 1, f: 0, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } } };
    }
    h.meses = meses || {
      "2026-10": { "calendar.casa": { e: 100, f: 70, pes: {}, d: { t: 50, a: 0, p: 10, min: 0 } } },
      "2026-11": { "calendar.casa": { e: 100, f: 85, pes: {}, d: { t: 58, a: 1, p: 1, min: 40 } } },
      "2026-12": { "calendar.casa": { e: 40, f: 20, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } } },
    };
    return h;
  }

  it("quem faz o quê: cada pessoa, a parte de cada uma e o período em colunas; a frase", () => {
    const g = graficosDoHistorico(casa(), { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE });
    assert.equal(g.ate, somaDias(HOJE, -1), "até ontem: hoje não fechou");
    assert.deepEqual(g.quemFaz.pessoas.map((p) => [p.nome, p.rotinas, p.manutencoes, p.total, p.pct]), [["Ana", 58, 0, 58, 50], ["Beto", 29, 29, 58, 50]]);
    assert.equal(g.quemFaz.serie.length, 5, "29 dias: em semanas");
    assert.deepEqual(g.quemFaz.serie.at(-1), { de: somaDias(HOJE, -7), ate: somaDias(HOJE, -1), rotulo: "6/12", valores: { Ana: 14, Beto: 14 } });
    assert.deepEqual([g.quemFaz.frase, g.quemFaz.sinal], ["Bem dividido: Ana fez 50% e Beto, 50%.", "bom"]);
    assert.deepEqual(g.feitas, { e: 174, f: 116, pct: 67 }, "os dois calendários");
    const so = graficosDoHistorico(casa(), { inicio: somaDias(HOJE, -29), fim: HOJE, cal: "calendar.pessoal", hoje: HOJE });
    assert.deepEqual([so.quemFaz.frase, so.quemFaz.sinal, so.feitas.pct], ["Ninguém marcou rotina ou manutenção feita no período.", "ruim", 0]);
    // pesando para um
    const pesado = graficosDoHistorico(casa({ pes: { Ana: { r: 8, m: 1 }, Beto: { r: 1, m: 0 }, Todos: { r: 1, m: 0 } } }), { inicio: somaDias(HOJE, -6), fim: somaDias(HOJE, -1), hoje: HOJE });
    assert.deepEqual([pesado.quemFaz.frase, pesado.quemFaz.sinal], ["Ana fez 90% do que foi feito: a casa está pesando para Ana.", "ruim"]);
    assert.equal(pesado.quemFaz.serie.length, 6, "até 14 dias: dia a dia");
    assert.equal(pesado.quemFaz.pessoas.find((p) => p.nome === "Todos").pct, null);
    const um = graficosDoHistorico(casa({ pes: { Ana: { r: 1, m: 0 }, Todos: { r: 1, m: 0 } } }), { inicio: somaDias(HOJE, -6), fim: HOJE, hoje: HOJE });
    assert.equal(um.quemFaz.frase, "Só Ana marcou feito no período.");
    const ninguem = graficosDoHistorico(casa({ pes: { "Sem nome": { r: 1, m: 0 } } }), { inicio: somaDias(HOJE, -6), fim: HOJE, hoje: HOJE });
    assert.equal(ninguem.quemFaz.frase, "Os feitos do período não dizem quem fez.");
    // um ano: em meses
    const ano = graficosDoHistorico(casa({ desde: somaDias(HOJE, -200) }), { inicio: somaDias(HOJE, -364), fim: HOJE, hoje: HOJE });
    assert.deepEqual(ano.quemFaz.serie.map((b) => b.rotulo), ["mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], "do começo do histórico, mês a mês");
    assert.deepEqual([ano.quemFaz.serie[0].de, ano.quemFaz.serie.at(-1).ate], [somaDias(HOJE, -200), somaDias(HOJE, -1)]);
    const curto = graficosDoHistorico(casa(), { inicio: somaDias(HOJE, -364), fim: HOJE, hoje: HOJE });
    assert.equal(curto.quemFaz.serie[0].de, somaDias(HOJE, -60), "o período começa onde começa o histórico: em semanas");
    // período no futuro: nada
    const depois = graficosDoHistorico(casa(), { inicio: "2027-01-01", fim: "2027-01-31", hoje: HOJE });
    assert.deepEqual([depois.quemFaz.serie, depois.doses.dias], [[], []]);
  });

  it("menos de 2 semanas de histórico: a frase de juntando dados, nunca um gráfico vazio", () => {
    const g = graficosDoHistorico(casa({ desde: somaDias(HOJE, -5) }), { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE });
    assert.equal(g.temDias, 5);
    for (const x of [g.quemFaz, g.doses]) {
      assert.equal(x.ainda, true);
      assert.equal(x.frase, "Ainda juntando dados: o gráfico aparece com 2 semanas de histórico (5 dias até agora).");
    }
    const nada = graficosDoHistorico({ versao: 1, desde: "", fechado: "", dias: {}, meses: {} }, { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE });
    assert.match(nada.quemFaz.frase, /\(0 dias até agora\)/);
    assert.equal(nada.mensal.ainda, true);
    assert.deepEqual(nada.doses.dias.slice(0, 1), [{ dia: somaDias(HOJE, -29), t: 0, a: 0, p: 0, sem: true }]);
  });

  it("as doses: o calendário dos dias e a frase (esquecidas, atrasadas, todas no horário, nenhuma)", () => {
    const g = (d) => graficosDoHistorico(casa({ d }), { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE }).doses;
    const esq = g({ t: 2, a: 1, p: 1, min: 45 });
    assert.equal(esq.dias.length, 29);
    assert.deepEqual(esq.dias[0], { dia: somaDias(HOJE, -29), t: 2, a: 1, p: 1, sem: false });
    assert.deepEqual([esq.t, esq.a, esq.p, esq.total, esq.media], [58, 29, 29, 116, 45]);
    assert.deepEqual([esq.frase, esq.sinal], ["29 doses esquecidas e 29 atrasadas de 116: veja os remédios abaixo.", "ruim"]);
    assert.deepEqual([g({ t: 9, a: 0, p: 1, min: 0 }).frase], ["29 doses esquecidas de 290: veja os remédios abaixo."]);
    const atr = g({ t: 3, a: 1, p: 0, min: 50 });
    assert.deepEqual([atr.frase, atr.sinal], ["Nenhuma esquecida, mas 29 doses tomadas com atraso (em média 50 min).", "ruim"]);
    assert.equal(g({ t: 19, a: 1, p: 0, min: 40 }).sinal, "neutro", "até 10% com atraso");
    assert.deepEqual([g({ t: 3, a: 0, p: 0, min: 0 }).frase, g({ t: 3, a: 0, p: 0, min: 0 }).sinal], ["Todas as 87 doses no horário.", "bom"]);
    assert.deepEqual([g({ t: 0, a: 0, p: 0, min: 0 }).frase, g({ t: 0, a: 0, p: 0, min: 0 }).sinal], ["Nenhuma dose de remédio no período.", "neutro"]);
    const um = graficosDoHistorico(casa({ desde: somaDias(HOJE, -20), d: { t: 0, a: 0, p: 0, min: 0 } }), { inicio: somaDias(HOJE, -20), fim: HOJE, hoje: HOJE });
    um.doses; // sem dose
    const h1 = casa({ d: { t: 0, a: 0, p: 0, min: 0 } });
    h1.dias[somaDias(HOJE, -3)]["calendar.casa"].d = { t: 0, a: 1, p: 1, min: 70 };
    const x = graficosDoHistorico(h1, { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE }).doses;
    assert.equal(x.frase, "1 dose esquecida e 1 atrasada de 2: veja os remédios abaixo.");
    h1.dias[somaDias(HOJE, -3)]["calendar.casa"].d = { t: 9, a: 1, p: 0, min: 70 };
    assert.equal(graficosDoHistorico(h1, { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE }).doses.frase, "Nenhuma esquecida, mas 1 dose tomada com atraso (em média 70 min).");
  });

  it("feito × esperado por mês: os 12 últimos e a frase do último mês inteiro contra o de antes", () => {
    const g = (meses) => graficosDoHistorico(casa({ meses }), { inicio: somaDias(HOJE, -29), fim: HOJE, hoje: HOJE }).mensal;
    const m = g(null);
    assert.deepEqual(m.meses.map((x) => [x.rotulo, x.pct, x.dosesPct]), [["out", 70, 83], ["nov", 85, 98], ["dez", 50, null]]);
    assert.deepEqual([m.frase, m.sinal, m.ainda], ["Novembro: 85% do esperado, melhor que outubro (70%).", "bom", false]);
    const pior = g({ "2026-10": { "calendar.casa": { e: 10, f: 9 } }, "2026-11": { "calendar.casa": { e: 10, f: 6 } } });
    assert.deepEqual([pior.frase, pior.sinal], ["Novembro: 60% do esperado, pior que outubro (90%).", "ruim"]);
    const igual = g({ "2026-10": { "calendar.casa": { e: 10, f: 9 } }, "2026-11": { "calendar.casa": { e: 10, f: 9 } } });
    assert.deepEqual([igual.frase, igual.sinal], ["Novembro: 90% do esperado, como outubro (90%).", "bom"]);
    assert.equal(g({ "2026-10": { "calendar.casa": { e: 10, f: 5 } }, "2026-11": { "calendar.casa": { e: 10, f: 5 } } }).sinal, "neutro");
    const um = g({ "2026-11": { "calendar.casa": { e: 10, f: 9 } }, "2026-12": { "calendar.casa": { e: 10, f: 9 } } });
    assert.deepEqual([um.ainda, um.frase], [true, "Ainda juntando dados: o gráfico compara os meses quando houver 2 meses fechados com rotinas ou manutenções."]);
    const muitos = {};
    for (let i = 1; i <= 15; i++) muitos[`${2025 + Math.floor((i + 8) / 12)}-${String(((i + 8) % 12) + 1).padStart(2, "0")}`] = { "calendar.casa": { e: 10, f: i % 10 } };
    assert.equal(g(muitos).meses.length, 12);
  });
});

describe("a ferramenta indicadores", () => {
  const h = {
    versao: 1,
    desde: somaDias(HOJE, -40),
    fechado: somaDias(HOJE, -1),
    dias: {},
    meses: { "2026-11": { "calendar.casa": { e: 100, f: 85, pes: {}, d: { t: 58, a: 1, p: 1, min: 40 } } }, "2026-12": { "calendar.casa": { e: 40, f: 30, pes: {}, d: { t: 20, a: 2, p: 0, min: 0 } } } },
  };
  for (let x = h.desde; x < HOJE; x = somaDias(x, 1)) h.dias[x] = { "calendar.casa": { e: 3, f: 2, pes: { Ana: { r: 1, m: 0 }, Beto: { r: 0, m: 1 } }, d: { t: 2, a: 1, p: x === somaDias(HOJE, -2) ? 1 : 0, min: 40 } } };
  const ix = {
    routines: [{ late: 2 }, { late: 0 }, { late: 3, done: "x" }],
    maint: [{ state: "vencida", days: -2 }, { state: "perto", days: 3, due: somaDias(HOJE, 3), summary: "Trocar o filtro" }, { state: "ok", days: 40, due: somaDias(HOJE, 40), summary: "Dedetização" }],
    bills: [{ paid: false, overdue: true, due: "2026-12-01", value: 50 }, { paid: false, overdue: false, due: "2026-12-20", value: 180.5 }, { paid: false, overdue: false, due: "2027-02-01", value: 9 }, { paid: true, due: "2026-12-15", value: 1 }],
  };

  it("os números com o sinal, o mês e as pessoas; sem o placar, nada de pontos", () => {
    const r = indicadores({ hoje: HOJE, h, ix });
    assert.equal(r.app, "cronologia");
    assert.equal(r.em, HOJE);
    const it = Object.fromEntries(r.itens.map((i) => [i.id, i]));
    assert.deepEqual(Object.keys(it), ["feito_esperado", "rotinas_atrasadas", "manutencoes_vencidas", "manutencoes_14_dias", "doses_esquecidas", "doses_atrasadas", "contas_atrasadas", "contas_14_dias"]);
    // 1.195.0: a que vence em 14 dias, pelo nome (a vencida já está em manutencoes_vencidas); sem os compromissos (a
    // ferramenta lê na hora), sem o item deles
    assert.deepEqual([it.manutencoes_14_dias.valor, it.manutencoes_14_dias.sinal, it.manutencoes_14_dias.detalhe], [1, "neutro", "Trocar o filtro em 16/12"]);
    assert.deepEqual([it.feito_esperado.valor, it.feito_esperado.sinal, it.feito_esperado.detalhe], [67, "neutro", "60 de 90"]);
    assert.deepEqual([it.rotinas_atrasadas.valor, it.rotinas_atrasadas.sinal], [1, "ruim"]);
    assert.deepEqual([it.manutencoes_vencidas.valor, it.manutencoes_vencidas.sinal], [1, "ruim"]);
    assert.deepEqual([it.doses_esquecidas.valor, it.doses_esquecidas.detalhe], [1, "de 91"]);
    assert.deepEqual([it.doses_atrasadas.valor, it.doses_atrasadas.sinal, it.doses_atrasadas.detalhe], [30, "ruim", "em média 40 min"]);
    assert.deepEqual([it.contas_atrasadas.valor, it.contas_14_dias.valor, it.contas_14_dias.detalhe], [1, 1, "R$ 180,50"]);
    assert.deepEqual(r.mensal, [{ mes: "2026-11", feito_esperado: 85, doses_esquecidas: 1, doses_atrasadas: 1, doses_no_horario: 58 }, { mes: "2026-12", feito_esperado: 75, doses_esquecidas: 0, doses_atrasadas: 2, doses_no_horario: 20 }]);
    assert.deepEqual(r.pessoas, { Ana: { feitas_30_dias: 30 }, Beto: { feitas_30_dias: 30 } });
    assert.equal(r.graficos, undefined);
  });

  it("com graficos: as séries curtas de cada gráfico, com a frase; com o placar, os pontos; pequeno", () => {
    const pontos = cronologiaReportData({ score: { entries: [ponto("2026-12-10", "Ana", 20), ponto("2026-12-11", "Beto", 5), ponto("2026-12-12", "Carla", 3)] }, scoreOn: true, startYmd: somaDias(HOJE, -29), endYmd: HOJE });
    const r = indicadores({ hoje: HOJE, h, ix, pontos, comGraficos: true });
    assert.deepEqual(r.graficos.map((g) => g.id), ["quem_faz", "doses", "feito_esperado", "pontos"]);
    const [quem, doses, mes, pts] = r.graficos;
    assert.deepEqual(quem.serie, [{ nome: "Ana", rotinas: 30, manutencoes: 0 }, { nome: "Beto", rotinas: 0, manutencoes: 30 }]);
    assert.equal(quem.frase, "Bem dividido: Ana fez 50% e Beto, 50%.");
    assert.equal(doses.serie.length, 24);
    assert.deepEqual(doses.serie.at(-2), { dia: somaDias(HOJE, -2), no_horario: 2, atrasadas: 1, esquecidas: 1 });
    assert.deepEqual(mes.serie, [{ mes: "2026-11", pct: 85, doses_pct: 98 }, { mes: "2026-12", pct: 75, doses_pct: 100 }]);
    assert.equal(mes.ainda, "Ainda juntando dados: o gráfico compara os meses quando houver 2 meses fechados com rotinas ou manutenções.");
    assert.deepEqual(pts.serie, [{ nome: "Ana", n: 20 }, { nome: "Beto", n: 5 }, { nome: "Carla", n: 3 }]);
    assert.deepEqual(r.pessoas.Carla, { feitas_30_dias: 0, pontos_30_dias: 3 });
    assert.equal(r.pessoas.Ana.pontos_30_dias, 20);
    assert.ok(JSON.stringify(r).length < 6000, `pequeno (${JSON.stringify(r).length})`);
  });

  it("sem histórico nem índice: o de agora, sem as doses; juntando dados no detalhe", () => {
    const r = indicadores({ hoje: HOJE, h: { versao: 1, desde: "", fechado: "", dias: {}, meses: {} }, comGraficos: true });
    assert.deepEqual(r.itens.map((i) => [i.id, i.valor, i.sinal]), [["rotinas_atrasadas", 0, "bom"], ["manutencoes_vencidas", 0, "bom"], ["manutencoes_14_dias", 0, "neutro"], ["contas_atrasadas", 0, "bom"], ["contas_14_dias", 0, "neutro"]]);
    assert.equal(r.itens.find((i) => i.id === "manutencoes_14_dias").detalhe, undefined, "nenhuma: sem detalhe");
    assert.equal(r.pessoas, undefined);
    assert.match(r.graficos[0].ainda, /^Ainda juntando dados/);
    const curto = { versao: 1, desde: somaDias(HOJE, -3), fechado: somaDias(HOJE, -1), dias: { [somaDias(HOJE, -1)]: { "calendar.casa": { e: 2, f: 2, pes: {}, d: { t: 1, a: 0, p: 0, min: 0 } } } }, meses: {} };
    const c = indicadores({ hoje: HOJE, h: curto });
    assert.deepEqual([c.itens[0].sinal, c.itens[0].detalhe], ["bom", "2 de 2 (juntando dados: 3 dias de histórico)"]);
    assert.equal(c.itens.find((i) => i.id === "doses_atrasadas").sinal, "bom");
    assert.equal(c.itens.find((i) => i.id === "doses_atrasadas").detalhe, undefined);
    const ruim = { ...curto, dias: { [somaDias(HOJE, -1)]: { "calendar.casa": { e: 10, f: 2, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } } } } };
    assert.equal(indicadores({ hoje: HOJE, h: ruim }).itens[0].sinal, "ruim");
  });
});

describe("os Pontos por pessoa e o PDF", () => {
  it("a frase dos pontos", () => {
    assert.deepEqual(fraseDosPontos([]), { frase: "Ninguém fez pontos no período.", sinal: "neutro" });
    assert.deepEqual(fraseDosPontos([{ nome: "Ana", pontos: 30 }, { nome: "Beto", pontos: -10 }]).sinal, "ruim");
    assert.equal(fraseDosPontos([{ nome: "Ana", pontos: 30 }, { nome: "Beto", pontos: -10 }]).frase, "Beto ficou negativo (-10): os deméritos pesaram mais que o feito.");
    assert.equal(fraseDosPontos([{ nome: "Ana", pontos: 30 }]).frase, "Só Ana fez pontos: 30.");
    assert.deepEqual(fraseDosPontos([{ nome: "Ana", pontos: 100 }, { nome: "Beto", pontos: 92 }]), { frase: "Disputa apertada: Ana com 100 e Beto com 92.", sinal: "bom" });
    assert.deepEqual(fraseDosPontos([{ nome: "Ana", pontos: 100 }, { nome: "Beto", pontos: 60 }]), { frase: "Ana está na frente, com 100 pontos; Beto tem 60.", sinal: "neutro" });
  });

  it("o relatório leva os do histórico e o PDF desenha os mesmos (e só a frase quando ainda junta dados)", () => {
    const h = { versao: 1, desde: "2026-09-01", fechado: "2026-12-12", dias: {}, meses: { "2026-10": { "calendar.casa": { e: 10, f: 7, pes: {}, d: { t: 9, a: 0, p: 1, min: 0 } } }, "2026-11": { "calendar.casa": { e: 10, f: 9, pes: {}, d: { t: 10, a: 0, p: 0, min: 0 } } } } };
    for (let x = "2026-11-13"; x <= "2026-12-12"; x = somaDias(x, 1)) h.dias[x] = { "calendar.casa": { e: 2, f: 2, pes: { Ana: { r: 1, m: 0 }, Beto: { r: 0, m: 1 } }, d: { t: 1, a: x.endsWith("5") ? 1 : 0, p: x.endsWith("7") ? 1 : 0, min: 35 } } };
    const rep = cronologiaReportData({ calendars: [], score: { entries: [ponto("2026-12-01", "Ana", 10)] }, scoreOn: true, startYmd: "2026-11-13", endYmd: HOJE, dias: 31, historico: h, hoje: HOJE });
    assert.equal(rep.porCal, undefined);
    assert.equal(rep.porDiaSemana, undefined);
    assert.equal(rep.porPeriodo, undefined);
    assert.equal(rep.quemFaz.pessoas.length, 2);
    assert.equal(rep.doses.dias.length, 30);
    assert.equal(rep.mensal.sinal, "bom");
    assert.equal(rep.pontosFrase.frase, "Só Ana fez pontos: 10.");
    const pdf = cronologiaReportPdf(rep, { periodLabel: "30 dias" });
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.ok(pdf.includes(Buffer.from("Quem faz o qu")));
    assert.ok(pdf.includes(Buffer.from("Doses de rem")));
    assert.ok(pdf.includes(Buffer.from("Pontos por pessoa")));
    assert.ok(!pdf.includes(Buffer.from("Por calend")));
    // ainda juntando: só as frases
    const cedo = cronologiaReportData({ calendars: [], startYmd: "2026-12-01", endYmd: HOJE, dias: 13, historico: { versao: 1, desde: "2026-12-10", fechado: "2026-12-12", dias: {}, meses: {} }, hoje: HOJE });
    const p2 = cronologiaReportPdf(cedo, {});
    assert.ok(p2.includes(Buffer.from("Ainda juntando dados")));
    // sem o histórico (um relatório de antes): sem os gráficos dele
    const antes = cronologiaReportData({ calendars: [], startYmd: "2026-12-01", endYmd: HOJE, dias: 13 });
    assert.equal(antes.quemFaz, undefined);
    assert.ok(!cronologiaReportPdf(antes, {}).includes(Buffer.from("Quem faz")));
  });
});

// 1.194.0 (o CI: «94.98% branch coverage does not meet threshold of 95%»): os caminhos que faltavam.
describe("o histórico: os caminhos que faltavam", () => {
  it("o calendário sem eventos e o evento sem início não contam; o mês sem chave e as pessoas que não são lista saem do arquivo", () => {
    const d = resumoDosDias({ calendars: [{ entity_id: "calendar.vazio" }, { entity_id: "calendar.casa", events: [{ uid: "z", summary: "Sem início", description: "#rotina" }] }], checks: {}, desde: "2026-12-10", ate: "2026-12-10", late: 30 });
    assert.deepEqual(d, {}, "nada no dia (o fechar guarda o dia vazio)");
    const arquivo = path.join(dir, "historico.json");
    fs.writeFileSync(arquivo, JSON.stringify({ desde: "2026-12-01", fechado: "2026-12-10", dias: { "2026-12-10": { "calendar.casa": { e: 1, f: 1, pes: 5 } } }, meses: { "": { "calendar.casa": { e: 1 } }, "2026-12": { "calendar.casa": { e: 1, f: 1, pes: "Ana" } } } }));
    const h = new Historico({ arquivo }).ler();
    assert.deepEqual(h.dias["2026-12-10"]["calendar.casa"].pes, {});
    assert.deepEqual(Object.keys(h.meses), ["2026-12"]);
  });

  it("um mês que veio vazio não quebra os gráficos", () => {
    const g = graficosDoHistorico({ versao: 1, desde: "2026-10-01", fechado: "2026-12-12", dias: {}, meses: { "2026-10": { "calendar.casa": { e: 10, f: 8 } }, "2026-11": null } }, { inicio: "2026-11-14", fim: HOJE, hoje: HOJE });
    assert.deepEqual(g.mensal.meses.map((m) => [m.mes, m.pct]), [["2026-10", 80], ["2026-11", null]]);
  });

  it("indicadores: poucas atrasadas são neutras; a conta sem valor soma zero", () => {
    const h = { versao: 1, desde: somaDias(HOJE, -30), fechado: somaDias(HOJE, -1), dias: {}, meses: {} };
    for (let x = h.desde; x < HOJE; x = somaDias(x, 1)) h.dias[x] = { "calendar.casa": { e: 1, f: 1, pes: {}, d: { t: 10, a: x === somaDias(HOJE, -1) ? 1 : 0, p: 0, min: 35 } } };
    const r = indicadores({ hoje: HOJE, h, ix: { bills: [{ paid: false, overdue: false, due: somaDias(HOJE, 3) }, { paid: false, overdue: false, due: somaDias(HOJE, 5), value: "R$ x" }] } });
    const it = Object.fromEntries(r.itens.map((i) => [i.id, i]));
    assert.deepEqual([it.doses_atrasadas.valor, it.doses_atrasadas.sinal], [1, "neutro"]);
    assert.deepEqual([it.contas_14_dias.valor, it.contas_14_dias.detalhe], [2, undefined], "sem valor: sem o total");
  });

  // 1.195.0 (o dono: «pode fazer o 1, 2, 3, 4, 5, 6»; o 4, mais dados para o CorrerIA): o que vem logo, para o «vence logo»
  // de lá (os ids em _7_dias e _14_dias), com os próximos pelo nome
  it("indicadores: os compromissos dos 7 dias e as manutenções dos 14, com os próximos pelo nome", () => {
    const h = { versao: 1, desde: "", fechado: "", dias: {}, meses: {} };
    const compromissos = [
      { titulo: "Viagem para a praia com a família toda", dia: somaDias(HOJE, -1), hora: "09:00" },
      { titulo: "Dentista", dia: HOJE, hora: "15:00" },
      { titulo: "Natação", dia: somaDias(HOJE, 1), hora: "" },
      { titulo: "", dia: somaDias(HOJE, 3), hora: "20:00" },
      { titulo: "Cinema", dia: somaDias(HOJE, 7), hora: "20:00" },
    ];
    const ix = { maint: [
      { state: "ok", days: 14, due: somaDias(HOJE, 14), summary: "Dedetização" },
      { state: "perto", days: 0, due: HOJE, summary: "Limpar a calha" },
      { state: "ok", days: 15, due: somaDias(HOJE, 15), summary: "Trocar a bateria" },
      { state: "perto", days: 2, due: somaDias(HOJE, 2), summary: "" },
      { state: "perto", days: 1, due: somaDias(HOJE, 1), summary: "Revisar o extintor" },
      { state: "vencida", days: -3, due: somaDias(HOJE, -3), summary: "Limpar o ar" },
    ] };
    const r = indicadores({ hoje: HOJE, h, ix, compromissos });
    const it = Object.fromEntries(r.itens.map((i) => [i.id, i]));
    assert.deepEqual(it.compromissos_7_dias, { id: "compromissos_7_dias", titulo: "Compromissos nos próximos 7 dias", valor: 5, unidade: "compromissos", sinal: "neutro", detalhe: "Viagem para a praia com a famí hoje; Dentista hoje às 15:00; Natação amanhã e mais 2" });
    assert.deepEqual(it.manutencoes_14_dias, { id: "manutencoes_14_dias", titulo: "Manutenções nos próximos 14 dias", valor: 4, unidade: "manutenções", sinal: "neutro", detalhe: "Limpar a calha hoje; Revisar o extintor amanhã; (sem título) em 15/12 e mais 1" });
    assert.equal(r.itens.at(-1).id, "compromissos_7_dias", "depois das contas");
    // os ids que o CorrerIA lê no «vence logo»
    assert.ok(["compromissos_7_dias", "manutencoes_14_dias", "contas_14_dias"].every((id) => /_(7|14)_dias$/.test(id) && it[id]));
    // um compromisso sem nome e um calendário que não respondeu: ditos no detalhe; nenhum, só a falta de resposta
    assert.equal(indicadores({ hoje: HOJE, h, compromissos: [compromissos[3]], semResposta: ["Trabalho"] }).itens.at(-1).detalhe, "(sem título) em 16/12 às 20:00 · sem resposta: Trabalho");
    const nada = indicadores({ hoje: HOJE, h, compromissos: [] }).itens.at(-1);
    assert.deepEqual([nada.valor, nada.detalhe], [0, undefined]);
    assert.equal(indicadores({ hoje: HOJE, h, compromissos: [], semResposta: ["Trabalho", "Escola"] }).itens.at(-1).detalhe, "sem resposta: Trabalho, Escola");
  });
});
