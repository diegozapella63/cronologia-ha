// 1.191.0 (o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e outro card no final das rotinas
// menos realizadas»): as Mais puladas e as Esquecidas (lib/esquecidas.js), das marcas de Feito e Pular, com um `now` fixo.
// Rotinas e pessoas inventadas.
import { at, addDaysYmd } from "./helpers.mjs";
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { rotinasEsquecidas, diasDe, freqTexto, haTexto, feitaTexto, puladaTexto, JANELA, MIN_PULOS, MIN_TAXA, RAZAO, GUARDA } from "../cronologia/rootfs/app/lib/esquecidas.js";
import { occurrenceKey, buildDescription } from "../cronologia/rootfs/app/lib/kinds.js";
import { definir } from "../cronologia/rootfs/app/lib/feriados.js";

const NOW = at(2026, 12, 13, 10, 0).getTime(); // domingo
const CAL = "calendar.casa";
const ROT = (extra = {}) => buildDescription({ kind: "rotina", who: "Ana", ...extra });
const rid = (day) => day.replaceAll("-", "");

/** A série da agenda: uma ocorrência (o dia todo) a cada `passo` dias, de `de` a `ate`. */
const serie = (summary, de, ate, passo = 7, { uid = `u-${summary}`, rrule = "FREQ=WEEKLY", desc = ROT(), cal = CAL } = {}) => {
  const out = [];
  for (let d = de; d <= ate; d = addDaysYmd(d, passo)) out.push({ cal, raw: { ...(uid ? { uid } : {}), summary, start: d, end: addDaysYmd(d, 1), rrule, recurrence_id: rid(d), description: desc } });
  return out;
};
const keyDe = (occs, day) => {
  const o = occs.find((x) => x.raw.start === day);
  return occurrenceKey(o.cal, o.raw);
};
const marca = (day, extra = {}) => ({ at: at(...day.split("-").map(Number), 12).toISOString(), by: "Beto", kind: "rotina", ...extra });
const calc = (occurrences, checks = {}, away = null) => rotinasEsquecidas({ occurrences, checks, away, now: NOW });
const de = (l, nome) => l.find((x) => x.nome === nome);

describe("rotinas esquecidas: os textos", () => {
  it("a frequência em dias e em palavras", () => {
    assert.equal(diasDe({ rrule: "FREQ=DAILY" }), 1);
    assert.equal(diasDe({ rrule: "RRULE:FREQ=WEEKLY;INTERVAL=2" }), 14);
    assert.equal(diasDe({ rrule: "FREQ=WEEKLY;BYDAY=MO,TH" }), 3.5);
    assert.equal(diasDe({ rrule: "FREQ=MONTHLY;INTERVAL=x" }), 30);
    assert.equal(diasDe({ rrule: "FREQ=YEARLY" }), 365);
    assert.equal(diasDe({ rrule: "FREQ=HOURLY" }), 0);
    assert.equal(diasDe({ after: { n: 30, unit: "dias" } }), 30);
    assert.equal(diasDe({ after: { n: 2, unit: "meses" } }), 60);
    assert.equal(diasDe({ after: { n: 0, unit: "dias" } }), 0);
    assert.equal(diasDe({ after: { n: 2, unit: "horas" } }), 0);
    assert.equal(diasDe({}), 0);
    assert.equal(freqTexto({ after: { n: 30, unit: "dias" } }), "A cada 30 dias");
    assert.equal(freqTexto({ after: { n: 1, unit: "semanas" } }), "Toda semana");
    assert.equal(freqTexto({ rrule: "FREQ=DAILY" }), "Todo dia");
    assert.equal(freqTexto({ rrule: "FREQ=MONTHLY;INTERVAL=3" }), "A cada 3 meses");
    assert.equal(freqTexto({ rrule: "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1" }), "Todo mês, no último dia útil"); // 1.231.0
    assert.equal(freqTexto({ rrule: "FREQ=WEEKLY;BYDAY=MO,TH,XX" }), "Toda semana (seg, qui, XX)");
    assert.equal(freqTexto({ rrule: "FREQ=HOURLY" }), "Repete");
    assert.equal(freqTexto({ after: { n: 1, unit: "horas" } }), "");
  });
  it("há quanto tempo, quando foi feita e quantas vezes pulada", () => {
    assert.deepEqual([0, 1, 5, 13, 14, 45, 59, 60, 125, 364, 365, 800].map(haTexto), ["hoje", "ontem", "há 5 dias", "há 13 dias", "há 2 semanas", "há 6 semanas", "há 8 semanas", "há 2 meses", "há 4 meses", "há 12 meses", "há 1 ano", "há 2 anos"]);
    assert.equal(feitaTexto({ feita: "2026-08-10", dias: 125 }), "feita há 4 meses");
    assert.equal(feitaTexto({ feita: null, nunca: true, dias: 70 }), "nunca feita");
    assert.equal(feitaTexto({ feita: null, sem_registro: true, dias: 120 }), "não feita há mais de 4 meses");
    // 1.191.1: com a taxa
    assert.equal(puladaTexto({ puladas: 18, vezes: 20, taxa: 90 }), `pulada 18 de 20 vezes (90%) em ${JANELA} dias`);
    assert.deepEqual([JANELA, MIN_PULOS, MIN_TAXA, RAZAO, GUARDA], [90, 2, 80, 2, 120]);
  });
});

describe("rotinas esquecidas: Mais puladas", () => {
  beforeEach(() => definir({}));
  const regar = serie("Regar plantas", "2026-05-31", "2027-01-31");
  const pulos = (dias) => Object.fromEntries(dias.map((d) => [keyDe(regar, d), marca(d, { skipped: true })]));

  it("conta os Pular e os Feito dos últimos 90 dias (a taxa); a que foi pulada uma vez só fica de fora", () => {
    const filtro = serie("Limpar filtro", "2026-06-02", "2027-01-31", 7, { rrule: "FREQ=WEEKLY;BYDAY=TU" });
    const checks = {
      ...pulos(["2026-11-29", "2026-11-22", "2026-10-11", "2026-10-04", "2026-09-06"]),
      [keyDe(regar, "2026-12-06")]: marca("2026-12-06"),
      [keyDe(filtro, "2026-12-08")]: marca("2026-12-08", { skipped: true }),
      [keyDe(filtro, "2026-12-01")]: marca("2026-12-01"),
      // a marca de um remédio com o mesmo começo de chave não conta
      [`${CAL}|u-Regar plantas|x`]: marca("2026-12-01", { kind: "remedio", skipped: true }),
      // nem uma marca sem data
      [`${CAL}|u-Regar plantas|y`]: { by: "Ana", kind: "rotina", skipped: true, at: "ontem" },
    };
    const r = calc([...regar, ...filtro], checks);
    assert.equal(r.janela, 90);
    assert.deepEqual(r.puladas.map((x) => [x.nome, x.puladas]), [["Regar plantas", 4]], "a de 06/09 ficou antes da janela");
    const x = r.puladas[0];
    // 4 puladas e 1 feita: 80%, o mínimo
    assert.deepEqual([x.vezes, x.taxa], [5, 80]);
    assert.equal(x.feita, "2026-12-06");
    assert.equal(x.dias, 7);
    assert.equal(x.razao, 1);
    assert.equal(x.freq, "Toda semana");
    assert.equal(x.quem, "Ana");
    assert.equal(x.uid, "u-Regar plantas");
    // nos últimos 90 dias, os domingos de 20/09 a 06/12 (o de hoje, não feito, não conta)
    assert.deepEqual([x.feitas, x.esperadas], [1, 12]);
    assert.deepEqual(r.esquecidas, []);
  });

  it("o feriado (na que pula feriados) e as férias não contam, nem como pulada nem como feita na taxa", () => {
    const lixo = (desc) => serie("Tirar o lixo", "2026-09-07", "2027-01-25", 7, { rrule: "FREQ=WEEKLY;BYDAY=MO", desc });
    // pulada em 09/11, 16/11 e 23/11; feita em 12/10 (Nossa Senhora Aparecida, segunda-feira); com Finados (02/11) pulado
    const marcas = (occs, finados = false) => ({
      ...Object.fromEntries([...(finados ? ["2026-11-02"] : []), "2026-11-09", "2026-11-16", "2026-11-23"].map((d) => [keyDe(occs, d), marca(d, { skipped: true })])),
      [keyDe(occs, "2026-10-12")]: marca("2026-10-12"),
    });
    const taxa = (r) => r.puladas.map((x) => [x.puladas, x.vezes, x.taxa]);
    const pula = lixo(ROT({ skipHolidays: true }));
    assert.deepEqual(taxa(calc(pula, marcas(pula))), [[3, 3, 100]], "a feita no feriado não conta");
    assert.deepEqual(taxa(calc(pula, marcas(pula, true))), [[3, 3, 100]], "nem a pulada (Finados)");
    // 1.192.0: Opções › Feriados desligado: o Pular feriados não vale, o feriado conta como um dia qualquer
    const semFeriados = rotinasEsquecidas({ occurrences: pula, checks: marcas(pula, true), now: NOW, feriados: false });
    assert.deepEqual(taxa(semFeriados), [[4, 5, 80]]);
    const naoPula = lixo(ROT());
    assert.deepEqual(calc(naoPula, marcas(naoPula)).puladas, [], "sem o Pular feriados, a feita conta: 3 de 4, 75%");
    assert.deepEqual(taxa(calc(naoPula, marcas(naoPula, true))), [[4, 5, 80]]);
    // as férias de outubro: a feita não conta; as de novembro: nenhuma pulada
    assert.deepEqual(taxa(calc(naoPula, marcas(naoPula, true), { from: "2026-10-01", to: "2026-10-31" })), [[4, 4, 100]]);
    assert.deepEqual(calc(naoPula, marcas(naoPula, true), { from: "2026-11-01", to: "2026-11-30" }).puladas, []);
  });

  it("1.191.1 (o dono: «se eu pulei menos de 80% então não tem porque aparecer»): 80% aparece, 79% não; uma pulada só, nem com 100%", () => {
    // todo dia desde 01/10; as vezes sem marca (nem pulada nem feita) não entram na taxa
    const dias = (ini, n) => Array.from({ length: n }, (_, i) => addDaysYmd(ini, i));
    const diaria = (nome) => serie(nome, "2026-10-01", "2027-01-31", 1, { rrule: "FREQ=DAILY" });
    const marcas = (occs, pul, fez = []) => Object.fromEntries([...pul.map((d) => [keyDe(occs, d), marca(d, { skipped: true })]), ...fez.map((d) => [keyDe(occs, d), marca(d)])]);
    const louca = diaria("Lavar a louça");
    const fez = dias("2026-11-10", 9);
    // 36 puladas e 9 feitas: 80%
    const x = calc(louca, marcas(louca, dias("2026-10-01", 36), fez)).puladas[0];
    assert.deepEqual([x.puladas, x.vezes, x.taxa], [36, 45, 80]);
    assert.equal(`${puladaTexto(x)} · ${feitaTexto(x)}`, "pulada 36 de 45 vezes (80%) em 90 dias · feita há 3 semanas");
    // 34 puladas e 9 feitas: 79%
    assert.deepEqual(calc(louca, marcas(louca, dias("2026-10-01", 34), fez)).puladas, []);
    // pulada uma vez, nunca feita (100%): fica de fora; duas, aparece
    assert.deepEqual(calc(louca, marcas(louca, ["2026-12-01"])).puladas, []);
    assert.deepEqual(calc(louca, marcas(louca, ["2026-12-01", "2026-12-02"])).puladas.map((y) => [y.puladas, y.vezes, y.taxa]), [[2, 2, 100]]);
    // a de maior taxa primeiro (100% com 2 antes de 83% com 10); na mesma taxa, a mais pulada
    const varrer = diaria("Varrer a casa");
    const aspirar = diaria("Aspirar");
    const r = calc([...louca, ...varrer, ...aspirar], {
      ...marcas(louca, ["2026-12-01", "2026-12-02"]),
      ...marcas(aspirar, dias("2026-11-01", 5), ["2026-11-20"]),
      ...marcas(varrer, dias("2026-11-01", 10), ["2026-11-20", "2026-11-21"]),
    });
    assert.deepEqual(r.puladas.map((y) => [y.nome, y.taxa, y.puladas]), [["Lavar a louça", 100, 2], ["Varrer a casa", 83, 10], ["Aspirar", 83, 5]]);
  });

  it("a mesma rotina partida em duas séries pelas férias soma as duas; a que volta N dias depois de feita, pelo nome", () => {
    const antes = serie("Varrer a casa", "2026-10-04", "2026-10-25", 7, { uid: "v1" });
    const depois = serie("Varrer a casa", "2026-12-06", "2027-01-31", 7, { uid: "v2" });
    const horta = { cal: CAL, k: { kind: "rotina", who: "Beto", after: { n: 3, unit: "dias" }, history: [] }, raw: { uid: "h2", summary: "Regar a horta", start: "2026-12-14", end: "2026-12-15", description: "" } };
    const checks = {
      ...Object.fromEntries(["2026-10-11", "2026-10-18", "2026-10-25"].map((d) => [keyDe(antes, d), marca(d, { skipped: true })])),
      [keyDe(depois, "2026-12-06")]: marca("2026-12-06", { skipped: true }),
      [keyDe(depois, "2026-12-13")]: marca("2026-12-13"),
      // um calendário que não muda eventos (Google): cada vez, um uid novo; vale o nome
      [`${CAL}|h0|2026-12-10`]: marca("2026-12-10", { skipped: true, moved: { cal: CAL, uid: "h0", start: "2026-12-10", day: "2026-12-10", summary: "Regar a horta" } }),
      [`${CAL}|h1|2026-12-11`]: marca("2026-12-11", { skipped: true, moved: { cal: CAL, uid: "h1", start: "2026-12-11", day: "2026-12-11", summary: "regar a HORTA" } }),
      [`${CAL}|h3|2026-12-12`]: marca("2026-12-12", { skipped: true, moved: { cal: CAL, uid: "h3", start: "2026-12-12", day: "2026-12-12", summary: "Regar a horta" } }),
      [`${CAL}|h4|2026-12-08`]: marca("2026-12-08", { skipped: true, moved: { cal: CAL, uid: "h4", start: "2026-12-08", day: "2026-12-08", summary: "Regar a horta" } }),
      [`${CAL}|hx|2026-12-05`]: marca("2026-12-05", { moved: { cal: CAL, uid: "hx", start: "2026-12-05", day: "2026-12-05", summary: "Regar a horta" } }),
      // a mesma em outro calendário não é esta
      [`calendar.outro|h9|2026-12-12`]: marca("2026-12-12", { skipped: true, moved: { cal: "calendar.outro", uid: "h9", start: "2026-12-12", day: "2026-12-12", summary: "Regar a horta" } }),
    };
    const r = calc([...antes, ...depois, horta], checks);
    // 4 puladas e 1 feita, as duas: o empate (na taxa e nas puladas), a mais atrasada primeiro
    assert.deepEqual(r.puladas.map((x) => [x.nome, x.puladas, x.taxa]), [["Regar a horta", 4, 80], ["Varrer a casa", 4, 80]], "o empate: a mais atrasada primeiro");
    const v = de(r.puladas, "Varrer a casa");
    assert.equal(v.uid, "v2");
    assert.deepEqual([v.feita, v.dias, v.razao], ["2026-12-13", 0, 0]);
    const h = de(r.puladas, "Regar a horta");
    assert.deepEqual([h.feita, h.dias, h.razao, h.freq], ["2026-12-05", 8, 2.7, "A cada 3 dias"]);
    // criada no dia em que foi feita (antes do Pular): de 05/12 a hoje, 9 dias, 3 vezes
    assert.deepEqual([h.feitas, h.esperadas], [1, 3]);
    assert.deepEqual(r.esquecidas.map((x) => x.nome), ["Regar a horta"]);
  });
});

describe("rotinas esquecidas: Esquecidas", () => {
  beforeEach(() => definir({}));
  const filtro = (history, start = "2026-09-09", extra = {}) => ({ cal: CAL, raw: { uid: "f1", summary: "Limpar filtro", start, end: addDaysYmd(start, 1), description: ROT({ who: "Beto", after: { n: 30, unit: "dias" }, history, ...extra }) } });

  it("a cada 30 dias e feita há 4 meses: 4,2 vezes o tempo; a que nunca foi feita conta da criação; a pior primeiro", () => {
    const carro = serie("Lavar o carro", "2026-10-04", "2027-02-28", 14, { rrule: "FREQ=WEEKLY;INTERVAL=2" });
    const lencois = serie("Trocar lençóis", "2026-05-31", "2027-01-31");
    const r = calc([filtro(["2026-08-10", "2026-07-10"]), ...carro, ...lencois]);
    assert.deepEqual(r.esquecidas.map((x) => [x.nome, x.razao]), [["Trocar lençóis", 17.1], ["Lavar o carro", 5], ["Limpar filtro", 4.2]]);
    const f = de(r.esquecidas, "Limpar filtro");
    assert.equal(f.freq, "A cada 30 dias");
    assert.equal(feitaTexto(f), "feita há 4 meses");
    assert.deepEqual([f.feita, f.dias, f.a_cada, f.quem, f.nunca, f.sem_registro], ["2026-08-10", 125, 30, "Beto", false, false]);
    // nos últimos 90 dias: 3 vezes esperadas, nenhuma feita
    assert.deepEqual([f.feitas, f.esperadas], [0, 3]);
    const c = de(r.esquecidas, "Lavar o carro");
    assert.deepEqual([c.feita, c.nunca, c.desde, c.dias, c.feitas, c.esperadas], [null, true, "2026-10-04", 70, 0, 5]);
    assert.equal(feitaTexto(c), "nunca feita");
    // a primeira vez antes das marcas guardadas (120 dias): não se sabe; conta dali
    const l = de(r.esquecidas, "Trocar lençóis");
    assert.deepEqual([l.sem_registro, l.nunca, l.desde, l.dias, l.esperadas], [true, false, "2026-08-15", 120, 12]);
    assert.equal(feitaTexto(l), "não feita há mais de 4 meses");
    assert.deepEqual(r.puladas, []);
  });

  it("os dias das férias e os feriados (na que pula) não contam como atraso", () => {
    assert.equal(de(calc([filtro(["2026-08-10"])], {}, { from: "2026-11-01", to: "2026-11-30" }).esquecidas, "Limpar filtro").razao, 3.2);
    // de 10/08 a hoje, 5 feriados nacionais (07/09, 12/10, 02/11, 15/11 e 20/11): 120 dias
    assert.equal(de(calc([filtro(["2026-08-10"], "2026-09-09", { skipHolidays: true })]).esquecidas, "Limpar filtro").razao, 4);
  });

  it("menos de 2 vezes o tempo, a que ainda não começou, a que acabou e a de uma vez só ficam de fora", () => {
    const occs = [
      filtro(["2026-11-01"], "2026-12-01"), // 42 dias: 1,4
      ...serie("Regar plantas", "2026-12-20", "2027-01-31"), // começa depois
      ...serie("Podar", "2026-06-07", "2026-11-29"), // acabou
      ...serie("Hora a hora", "2026-12-01", "2026-12-31", 1, { rrule: "FREQ=HOURLY" }),
      { cal: CAL, raw: { uid: "o1", summary: "Montar a árvore", start: "2026-09-01", end: "2026-09-02", description: ROT() } },
      { cal: CAL, raw: { uid: "m1", summary: "Vitamina", start: "2026-09-01", end: "2026-09-02", rrule: "FREQ=DAILY", description: "#remédio\nDose: 1" } },
      { cal: CAL, raw: { uid: "e1", summary: "Aniversário", start: "2026-09-01", end: "2026-09-02", rrule: "FREQ=YEARLY", description: "" } },
    ];
    assert.deepEqual(calc(occs), { janela: 90, puladas: [], esquecidas: [] });
    assert.deepEqual(rotinasEsquecidas({ now: NOW }), { janela: 90, puladas: [], esquecidas: [] });
  });

  it("a que volta N dias depois de feita: as feitas pelo app, a cópia que ficou para trás e o histórico cheio", () => {
    // o histórico cheio (8 datas): a criação não se sabe; a janela toda
    const cheio = ["2026-12-01", "2026-11-28", "2026-11-25", "2026-11-22", "2026-11-19", "2026-11-16", "2026-11-13", "2026-11-10"];
    const occs = [
      { cal: CAL, raw: { uid: "g1", summary: "Regar a grama", start: "2026-12-04", end: "2026-12-05", description: ROT({ after: { n: 3, unit: "dias" }, history: cheio }) } },
      // a cópia de antes (o mesmo nome, mais cedo) não vale
      { cal: CAL, raw: { uid: "g0", summary: "Regar a grama", start: "2026-11-01", end: "2026-11-02", description: ROT({ after: { n: 30, unit: "dias" }, history: [] }) } },
    ];
    const checks = {
      // feita pelo app, numa marca sem o dia (de antes): vale o dia da marca
      [`${CAL}|g1|2026-09-20`]: marca("2026-09-20", { moved: { cal: CAL, uid: "g1", summary: "Regar a grama" } }),
      // e outra marca sem o moved
      [`${CAL}|g1|2026-09-25`]: { at: at(2026, 9, 25, 9).toISOString(), by: "Ana" },
    };
    const g = de(calc(occs, checks).esquecidas, "Regar a grama");
    assert.deepEqual([g.feita, g.dias, g.razao, g.freq], ["2026-12-01", 12, 4, "A cada 3 dias"]);
    assert.deepEqual([g.feitas, g.esperadas], [10, 30]);
  });

  it("a série sem uid (pelo nome) e o empate de atraso, pelo nome", () => {
    const a = serie("Arrumar a sala", "2026-11-01", "2027-01-31", 7, { uid: "" });
    // com a chave pronta (o key das ocorrências do home.js)
    const b = serie("Aspirar", "2026-11-01", "2027-01-31", 7).map((o) => ({ ...o, key: occurrenceKey(o.cal, o.raw) }));
    const pulou = (occs, d) => [keyDe(occs, d), marca(d, { skipped: true })];
    const r = calc([...a, ...b], Object.fromEntries([pulou(a, "2026-11-08"), pulou(a, "2026-11-15"), pulou(b, "2026-11-08"), pulou(b, "2026-11-22")]));
    assert.deepEqual(r.esquecidas.map((x) => [x.nome, x.razao, x.uid]), [["Arrumar a sala", 6, null], ["Aspirar", 6, "u-Aspirar"]]);
    assert.deepEqual(r.puladas.map((x) => [x.nome, x.puladas]), [["Arrumar a sala", 2], ["Aspirar", 2]]);
  });
});

describe("1.229.0: duas rotinas com o mesmo nome, e a que mudou de hora", () => {
  // 25 dias atrás para cá, todo dia, com hora: a mesma rotina, de quem faz ou da hora que for
  const horas = (uid, hora, { de: ini = 40, ate = 0, desc = ROT(), rrule = "FREQ=DAILY", nome = "Dar comida aos gatos" } = {}) => {
    const out = [];
    for (let n = -ini; n <= ate; n++) {
      const d = at(2026, 12, 13 + n, hora);
      out.push({ cal: CAL, raw: { uid, summary: nome, start: d.toISOString(), end: new Date(+d + 3600000).toISOString(), rrule, recurrence_id: `${uid}-${n}`, description: desc } });
    }
    return out;
  };
  const marcar = (occs, by, extra = {}) => Object.fromEntries(occs.map((o) => [occurrenceKey(o.cal, o.raw), { at: o.raw.start, by, kind: "rotina", ...extra }]));

  it("de duas pessoas, ou em dois cômodos: a que ninguém faz aparece, mesmo com a outra em dia", () => {
    for (const [a, b] of [[ROT(), ROT({ who: "Beto" })], [ROT({ room: "Suíte" }), ROT({ room: "Lavabo" })]]) {
      const [feita, parada] = [horas("u-1", 9, { desc: a }), horas("u-2", 9, { desc: b })];
      const { esquecidas } = calc([...feita, ...parada], marcar(feita, "Ana"));
      assert.deepEqual(esquecidas.map((x) => x.uid), ["u-2"]);
    }
  });
  it("a da manhã e a da noite: cada uma com as marcações dela; pulada de noite não é pulada de manhã", () => {
    const [manha, noite] = [horas("u-m", 8), horas("u-n", 20)];
    const checks = { ...marcar(manha, "Ana"), ...marcar(noite.slice(0, -1), "Ana", { skipped: true }) };
    const { puladas, esquecidas } = calc([...manha, ...noite], checks);
    assert.deepEqual(puladas.map((x) => [x.uid, x.taxa]), [["u-n", 100]]);
    assert.equal(esquecidas.some((x) => x.uid === "u-m"), false);
  });
  it("a hora que mudou (a série de antes acabou, e a nova começou) é uma rotina só, com o que já foi feito", () => {
    const antes = horas("u-1", 8, { ate: -1, rrule: "FREQ=DAILY;UNTIL=20261212T235959Z" });
    const agora = horas("u-2", 9, { de: 0 });
    const { puladas, esquecidas } = calc([...antes, ...agora], marcar(antes, "Ana"));
    assert.deepEqual([puladas, esquecidas], [[], []], "feita todo dia, até ontem");
    const nunca = calc([...antes, ...agora]).esquecidas;
    assert.deepEqual(nunca.map((x) => [x.uid, x.nome]), [["u-2", "Dar comida aos gatos"]], "uma linha, não duas");
  });
  it("a cópia que uma troca deixou para trás não conta; a marca de um evento recriado, só a da mesma pessoa e do mesmo lugar", () => {
    const volta = (uid, dia, desc) => ({ cal: CAL, raw: { uid, summary: "Trocar os lençóis", start: dia, end: addDaysYmd(dia, 1), description: desc } });
    const desc = (who, feito) => ROT({ who, after: { n: 7, unit: "dias" }, history: feito });
    const occs = [volta("u-a", "2026-12-15", desc("Ana", ["2026-12-08", "2026-09-24"])), volta("u-b", "2026-11-01", desc("Beto", []))];
    const marcaDe = (who) => ({ "x|u-0|2026-12-08": { at: at(2026, 12, 8, 12).toISOString(), by: who, kind: "rotina", moved: { cal: CAL, uid: "u-0", summary: "Trocar os lençóis", day: "2026-12-08", who, onde: "" } } });
    assert.deepEqual(calc(occs, marcaDe("Ana")).esquecidas.map((x) => x.uid), ["u-b"], "a da Ana não conta para a do Beto");
    assert.deepEqual(calc(occs, marcaDe("Beto")).esquecidas, [], "a do Beto conta para ele");
    const copia = volta("u-velha", "2026-10-01", desc("Ana", ["2026-09-24"]));
    assert.deepEqual(calc([occs[0], copia], {}).esquecidas, [], "a cópia de antes, da mesma pessoa, fica escondida");
  });
});
