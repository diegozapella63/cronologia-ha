// lib/repeticao.js: a regra de repetição da agenda em dias. Os exemplos são os da RFC 5545 (3.8.5.3), a que o Home Assistant segue.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { diasDaSerie, lerRegra, fimDaRegra, partesDaRegra, regraDoMes, diaDoFim, noDiaCerto, fimDoMes, comFimDoMes, noFimDoMes, fimDoMesTexto, MAX_VEZES } from "../cronologia/rootfs/app/lib/repeticao.js";

const dias = (inicio, regra, n = 12, ate) => diasDaSerie(inicio, regra, { max: n, ...(ate ? { ate } : {}) });

describe("a repetição da agenda: os exemplos da RFC 5545", () => {
  const casos = [
    ["todo dia, 5 vezes", "1997-09-02", "FREQ=DAILY;COUNT=5", 12, ["1997-09-02", "1997-09-03", "1997-09-04", "1997-09-05", "1997-09-06"]],
    ["dia sim, dia não", "1997-09-02", "FREQ=DAILY;INTERVAL=2", 4, ["1997-09-02", "1997-09-04", "1997-09-06", "1997-09-08"]],
    ["todo dia de janeiro", "1998-01-30", "FREQ=DAILY;BYMONTH=1", 4, ["1998-01-30", "1998-01-31", "1999-01-01", "1999-01-02"]],
    ["semana sim, semana não, segunda, quarta e sexta", "1997-09-01", "FREQ=WEEKLY;INTERVAL=2;UNTIL=19971010T000000Z;WKST=SU;BYDAY=MO,WE,FR", 12, ["1997-09-01", "1997-09-03", "1997-09-05", "1997-09-15", "1997-09-17", "1997-09-19", "1997-09-29", "1997-10-01", "1997-10-03"]],
    ["a semana que começa na segunda", "1997-08-05", "FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=TU,SU;WKST=MO", 12, ["1997-08-05", "1997-08-10", "1997-08-19", "1997-08-24"]],
    ["a semana que começa no domingo", "1997-08-05", "FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=TU,SU;WKST=SU", 12, ["1997-08-05", "1997-08-17", "1997-08-19", "1997-08-31"]],
    ["a primeira sexta do mês", "1997-09-05", "FREQ=MONTHLY;COUNT=10;BYDAY=1FR", 12, ["1997-09-05", "1997-10-03", "1997-11-07", "1997-12-05", "1998-01-02", "1998-02-06", "1998-03-06", "1998-04-03", "1998-05-01", "1998-06-05"]],
    ["o primeiro e o último domingo, mês sim, mês não", "1997-09-07", "FREQ=MONTHLY;INTERVAL=2;COUNT=6;BYDAY=1SU,-1SU", 12, ["1997-09-07", "1997-09-28", "1997-11-02", "1997-11-30", "1998-01-04", "1998-01-25"]],
    ["o antepenúltimo dia do mês", "1997-09-28", "FREQ=MONTHLY;BYMONTHDAY=-3", 6, ["1997-09-28", "1997-10-29", "1997-11-28", "1997-12-29", "1998-01-29", "1998-02-26"]],
    ["dias 15 e 30: fevereiro fica sem o 30", "2007-01-15", "FREQ=MONTHLY;BYMONTHDAY=15,30;COUNT=5", 12, ["2007-01-15", "2007-01-30", "2007-02-15", "2007-03-15", "2007-03-30"]],
    ["toda sexta-feira 13", "1997-09-02", "FREQ=MONTHLY;BYDAY=FR;BYMONTHDAY=13", 5, ["1998-02-13", "1998-03-13", "1998-11-13", "1999-08-13", "2000-10-13"]],
    ["o terceiro dos dias terça, quarta e quinta do mês", "1997-09-04", "FREQ=MONTHLY;COUNT=3;BYDAY=TU,WE,TH;BYSETPOS=3", 12, ["1997-09-04", "1997-10-07", "1997-11-06"]],
    ["o penúltimo dia útil do mês", "1997-09-29", "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-2", 5, ["1997-09-29", "1997-10-30", "1997-11-27", "1997-12-30", "1998-01-29"]],
    ["todo ano, em junho e julho", "1997-06-10", "FREQ=YEARLY;COUNT=4;BYMONTH=6,7", 12, ["1997-06-10", "1997-07-10", "1998-06-10", "1998-07-10"]],
    ["toda quinta de março", "1997-03-13", "FREQ=YEARLY;BYMONTH=3;BYDAY=TH", 5, ["1997-03-13", "1997-03-20", "1997-03-27", "1998-03-05", "1998-03-12"]],
    ["a eleição, de 4 em 4 anos", "1996-11-05", "FREQ=YEARLY;INTERVAL=4;BYMONTH=11;BYDAY=TU;BYMONTHDAY=2,3,4,5,6,7,8", 3, ["1996-11-05", "2000-11-07", "2004-11-02"]],
  ];
  for (const [nome, inicio, regra, n, quer] of casos) it(nome, () => assert.deepEqual(dias(inicio, regra, n), quer));
});

describe("a repetição da agenda: o que o app grava", () => {
  it("todo mês no dia 31: a regra simples pula os meses curtos, e a do fim do mês cai no último dia", () => {
    assert.deepEqual(dias("2027-01-31", "FREQ=MONTHLY", 6), ["2027-01-31", "2027-03-31", "2027-05-31", "2027-07-31", "2027-08-31", "2027-10-31"]);
    assert.deepEqual(dias("2027-01-31", `FREQ=MONTHLY${regraDoMes(31)}`, 6), ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30", "2027-05-31", "2027-06-30"]);
    assert.deepEqual(dias("2027-12-30", `FREQ=MONTHLY${regraDoMes(30)}`, 4), ["2027-12-30", "2028-01-30", "2028-02-29", "2028-03-30"]);
    assert.deepEqual(dias("2027-01-29", `FREQ=MONTHLY${regraDoMes(29)}`, 3), ["2027-01-29", "2027-02-28", "2027-03-29"]);
    assert.deepEqual(dias("2027-01-31", `FREQ=MONTHLY;INTERVAL=3${regraDoMes(31)}`, 4), ["2027-01-31", "2027-04-30", "2027-07-31", "2027-10-31"]);
  });
  it("a regra do fim do mês só do dia 29 em diante, e o dia dela é lido de volta", () => {
    assert.equal(regraDoMes(28), "");
    assert.equal(regraDoMes(31), ";BYMONTHDAY=28,29,30,31;BYSETPOS=-1");
    for (const d of [29, 30, 31]) assert.equal(diaDoFim(`FREQ=MONTHLY${regraDoMes(d)}`), d);
    assert.equal(diaDoFim("RRULE:BYSETPOS=-1;FREQ=MONTHLY;INTERVAL=2;BYMONTHDAY=31,30,29,28;UNTIL=20281231"), 31, "em qualquer ordem, com o resto da regra");
    for (const outra of ["", "FREQ=MONTHLY", "FREQ=MONTHLY;BYMONTHDAY=31", "FREQ=MONTHLY;BYMONTHDAY=30,31;BYSETPOS=-1", "FREQ=YEARLY;BYMONTHDAY=28,29;BYSETPOS=-1", "FREQ=MONTHLY;BYDAY=FR;BYMONTHDAY=28,29;BYSETPOS=-1"]) assert.equal(diaDoFim(outra), 0, outra);
  });
  it("a regra no dia certo: do dia 29 em diante, o último dos meses curtos; em outra data, o dia dela", () => {
    const FIM31 = ";BYMONTHDAY=28,29,30,31;BYSETPOS=-1";
    assert.equal(noDiaCerto("FREQ=MONTHLY", "2027-01-31"), `FREQ=MONTHLY${FIM31}`);
    assert.equal(noDiaCerto("FREQ=MONTHLY;INTERVAL=2;UNTIL=20281231", "2027-04-30"), "FREQ=MONTHLY;INTERVAL=2;UNTIL=20281231;BYMONTHDAY=28,29,30;BYSETPOS=-1");
    assert.equal(noDiaCerto("FREQ=MONTHLY", "2027-01-28"), "FREQ=MONTHLY");
    // a conta do dia 31 aberta na vez de 28 de fevereiro: continua do 31; mudada para o dia 10, é do dia 10
    assert.equal(noDiaCerto(`FREQ=MONTHLY${FIM31}`, "2027-02-28", 31), `FREQ=MONTHLY${FIM31}`);
    assert.equal(noDiaCerto(`FREQ=MONTHLY${FIM31};UNTIL=20281231`, "2027-02-10"), "FREQ=MONTHLY;UNTIL=20281231");
    // todo ano em 29 de fevereiro: nos anos sem ele, no dia 28
    const bissexto = noDiaCerto("FREQ=YEARLY", "2028-02-29");
    assert.deepEqual(dias("2028-02-29", bissexto, 5), ["2028-02-29", "2029-02-28", "2030-02-28", "2031-02-28", "2032-02-29"]);
    assert.equal(diaDoFim(bissexto), 29);
    assert.equal(noDiaCerto(bissexto, "2029-02-28", 29), bissexto);
    assert.equal(noDiaCerto(bissexto, "2029-03-01"), "FREQ=YEARLY");
    assert.equal(noDiaCerto("FREQ=YEARLY", "2027-01-31"), "FREQ=YEARLY");
    // o que tem outros dias fica como está
    for (const r of ["FREQ=DAILY", "FREQ=WEEKLY;BYDAY=MO", "FREQ=MONTHLY;BYDAY=2TU", "FREQ=MONTHLY;BYMONTHDAY=5,20", "FREQ=MONTHLY;BYMONTHDAY=-1", "FREQ=YEARLY;BYMONTH=6,7", ""]) assert.equal(noDiaCerto(r, "2027-01-31"), r, r);
  });
  it("o fim: até um dia (incluído), até um instante, tantas vezes, até onde se quer ver", () => {
    assert.deepEqual(dias("2026-12-01", "FREQ=DAILY;UNTIL=20261203"), ["2026-12-01", "2026-12-02", "2026-12-03"]);
    assert.deepEqual(dias("2026-12-01T19:00:00-03:00", "FREQ=DAILY;UNTIL=20261203"), ["2026-12-01", "2026-12-02", "2026-12-03"], "com hora, o dia do fim vale inteiro");
    const as19 = new Date(2026, 11, 1, 19);
    const ate = (h) => `FREQ=DAILY;UNTIL=${new Date(2026, 11, 3, h).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`;
    assert.equal(diasDaSerie(as19.toISOString(), ate(19)).length, 3, "o instante do fim ainda vale");
    assert.equal(diasDaSerie(as19.toISOString(), ate(18)).length, 2, "uma hora antes, não");
    assert.deepEqual(dias("2026-12-01", "FREQ=DAILY;UNTIL=20261202T235959Z"), ["2026-12-01", "2026-12-02"], "o dia todo conta pelo dia");
    assert.deepEqual(dias("2026-12-01", "FREQ=WEEKLY;COUNT=2"), ["2026-12-01", "2026-12-08"]);
    assert.deepEqual(dias("2026-12-01", "FREQ=WEEKLY", 12, "2026-12-15"), ["2026-12-01", "2026-12-08", "2026-12-15"]);
    assert.equal(diasDaSerie("2026-12-01", "FREQ=DAILY").length, MAX_VEZES, "sem fim, um limite");
  });
  it("os dias da semana e o mês dentro de todo dia, e todo ano num dia do mês", () => {
    assert.deepEqual(dias("2026-12-01", "FREQ=DAILY;BYDAY=TU,TH", 3), ["2026-12-01", "2026-12-03", "2026-12-08"]);
    assert.deepEqual(dias("2026-12-01", "FREQ=DAILY;BYMONTHDAY=-1", 2), ["2026-12-31", "2027-01-31"]);
    assert.deepEqual(dias("2026-12-28", "FREQ=WEEKLY;BYMONTH=12", 2), ["2026-12-28", "2027-12-06"]);
    assert.deepEqual(dias("2026-12-01", "FREQ=YEARLY", 2), ["2026-12-01", "2027-12-01"]);
    assert.deepEqual(dias("2028-02-29", "FREQ=YEARLY", 2), ["2028-02-29", "2032-02-29"]);
    assert.deepEqual(dias("2026-01-10", "FREQ=YEARLY;BYMONTHDAY=10", 3), ["2026-01-10", "2026-02-10", "2026-03-10"]);
    assert.deepEqual(dias("2026-12-01", "FREQ=MONTHLY;BYDAY=-5MO", 2), ["2027-03-01", "2027-05-03"], "a quinta de trás para a frente só nos meses com cinco");
  });
  it("a regra que nunca acontece não prende o app; a que ele não sabe contar é null", () => {
    assert.deepEqual(diasDaSerie("2026-12-01", "FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=31"), []);
    for (const r of ["", null, "FREQ=HOURLY", "FREQ=DAILY;BYHOUR=9", "FREQ=YEARLY;BYWEEKNO=20", "FREQ=YEARLY;BYDAY=20MO", "FREQ=WEEKLY;BYDAY=XX", "FREQ=WEEKLY;BYDAY=1MO", "FREQ=DAILY;UNTIL=amanhã", "FREQ=MONTHLY;BYMONTHDAY=x", "FREQ=MONTHLY;BYSETPOS=0"]) {
      assert.equal(lerRegra(r), null, String(r));
      assert.equal(diasDaSerie("2026-12-01", r), null, String(r));
    }
  });
  it("as partes da regra e o fim dela", () => {
    assert.deepEqual(partesDaRegra("RRULE:FREQ=WEEKLY;BYDAY=MO,WE"), { FREQ: "WEEKLY", BYDAY: "MO,WE" });
    assert.equal(fimDaRegra(""), null);
    assert.equal(fimDaRegra("20261203T120000Z").ms, Date.UTC(2026, 11, 3, 12));
    assert.equal(fimDaRegra("20261203T120000").ms, new Date(2026, 11, 3, 12).getTime());
    assert.equal(fimDaRegra("20261203").dia, "2026-12-03");
  });
});

describe("1.231.0: o último dia do mês e o último dia útil", () => {
  const ULTIMO = "FREQ=MONTHLY;BYMONTHDAY=-1";
  const UTIL = "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1";
  it("os dias: o útil volta para a sexta quando o mês acaba no sábado ou no domingo", () => {
    assert.deepEqual(dias("2026-12-31", ULTIMO, 5), ["2026-12-31", "2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
    assert.deepEqual(dias("2026-12-31", UTIL, 6), ["2026-12-31", "2027-01-29", "2027-02-26", "2027-03-31", "2027-04-30", "2027-05-31"]);
    assert.deepEqual(dias("2026-12-31", "FREQ=MONTHLY;INTERVAL=2;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", 3), ["2026-12-31", "2027-02-26", "2027-04-30"]);
  });
  it("a regra é conhecida em qualquer ordem, com o resto dela, e como o iPhone escreve", () => {
    for (const x of [ULTIMO, `RRULE:${ULTIMO}`, "BYMONTHDAY=-1;FREQ=MONTHLY;INTERVAL=2;UNTIL=20281231", "FREQ=MONTHLY;BYMONTHDAY=-1;BYSETPOS=-1", "FREQ=MONTHLY;BYDAY=SU,MO,TU,WE,TH,FR,SA;BYSETPOS=-1"]) assert.equal(fimDoMes(x), "ultimo", x);
    for (const x of [UTIL, "BYSETPOS=-1;BYDAY=FR,TH,WE,TU,MO;FREQ=MONTHLY;COUNT=5"]) assert.equal(fimDoMes(x), "util", x);
    // o último sábado, o dia 31 e o penúltimo dia útil são outras regras
    for (const x of ["", null, "FREQ=MONTHLY", "FREQ=DAILY;BYMONTHDAY=-1", "FREQ=MONTHLY;BYDAY=SA;BYSETPOS=-1", "FREQ=MONTHLY;BYDAY=-1SA", `FREQ=MONTHLY${regraDoMes(31)}`, "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-2", "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR", "FREQ=MONTHLY;BYMONTHDAY=-1;BYDAY=FR", "FREQ=MONTHLY;BYMONTH=6;BYMONTHDAY=-1", "FREQ=MONTHLY;BYMONTHDAY=-1;BYSETPOS=2"]) assert.equal(fimDoMes(x), "", String(x));
    assert.deepEqual([fimDoMesTexto(ULTIMO), fimDoMesTexto(UTIL), fimDoMesTexto("FREQ=MONTHLY")], ["no último dia", "no último dia útil", ""]);
  });
  it("pôr, trocar e tirar o fim do mês de uma regra; o «no dia certo» não mexe nela", () => {
    assert.deepEqual([comFimDoMes("FREQ=MONTHLY", "ultimo"), comFimDoMes("FREQ=MONTHLY", "util")], [ULTIMO, UTIL]);
    assert.equal(comFimDoMes("RRULE:FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=-1;UNTIL=20281231", "util"), "FREQ=MONTHLY;INTERVAL=3;UNTIL=20281231;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1");
    assert.equal(comFimDoMes(UTIL, "dia"), "FREQ=MONTHLY");
    for (const x of [ULTIMO, UTIL]) assert.equal(noDiaCerto(x, "2027-02-10"), x);
  });
  it("a data vai para o dia certo do mês dela; na série nova, o que já passou fica para o mês que vem", () => {
    assert.deepEqual([noFimDoMes("2027-02-10", "ultimo"), noFimDoMes("2027-02-10", "util"), noFimDoMes("2028-02-29", "util")], ["2027-02-28", "2027-02-26", "2028-02-29"]);
    assert.equal(noFimDoMes("2027-02-10", ""), "2027-02-10");
    // sábado, 31/10/2026: o último dia útil foi ontem
    assert.equal(noFimDoMes("2026-10-31", "util"), "2026-10-30");
    assert.equal(noFimDoMes("2026-10-31", "util", "2026-10-31"), "2026-11-30");
    assert.equal(noFimDoMes("2026-10-31", "ultimo", "2026-10-31"), "2026-10-31", "hoje ainda vale");
    assert.equal(noFimDoMes("2022-12-31", "util", "2022-12-31"), "2023-01-31", "do ano que vem");
    assert.equal(noFimDoMes("2026-09-10", "util", "2026-10-31"), "2026-09-30", "a data que a pessoa escolheu num mês que passou fica nele");
  });
});
