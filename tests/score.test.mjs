// score.js: the Recompensas periods (week, two weeks, month), the tally and the winner.
import { at } from "./helpers.mjs";
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { scoreSettings, scoreEvery, periodOf, periodLabel, tally, winnerOf, PERIODS, ymdOf } from "../cronologia/rootfs/app/lib/score.js";

afterEach(() => mock.timers.reset());

describe("scoreSettings", () => {
  it("defaults", () => {
    assert.deepEqual(scoreSettings(), { enabled: false, participants: [], period: "semana", anchor: null, notify: true, manual: false, remind: null, remind_to: null, weekStart: 1 });
  });
  it("reads the app prefs; the week starts on Sunday only with week_start 0", () => {
    const s = scoreSettings({ week_start: 0, score: { enabled: true, participants: ["Davi"], period: "mes", anchor: "2026-01-05", notify: false, manual: true, remind: "09:30", remind_to: ["Davi"] } });
    assert.deepEqual(s, { enabled: true, participants: ["Davi"], period: "mes", anchor: "2026-01-05", notify: false, manual: true, remind: "09:30", remind_to: ["Davi"], weekStart: 0 });
    assert.equal(scoreSettings({ score: { remind_to: "Davi" } }).remind_to, null, "Quem recebe: a list, or everyone");
    assert.equal(scoreSettings({ score: { remind: "9h" } }).remind, null, "the reminder only with a real time");
    assert.equal(scoreSettings({ score: { period: "ano" } }).period, "semana");
    assert.equal(scoreSettings({ score: { participants: "Davi" } }).participants.length, 0);
  });
  it("PERIODS: the three lengths and, 1.219.0, the Outro", () => {
    assert.deepEqual(Object.keys(PERIODS), ["semana", "quinzena", "mes", "outro"]);
  });
});

describe("periodOf", () => {
  const week = (weekStart = 1) => ({ period: "semana", weekStart });
  it("a week from Monday (exclusive end)", () => {
    const p = periodOf(at(2026, 11, 4, 15), week());
    assert.deepEqual({ key: p.key, start: p.start, end: p.end }, { key: "2026-11-02", start: "2026-11-02", end: "2026-11-09" });
    assert.equal(p.label, "2 a 8 de nov");
  });
  it("Monday 00:00 and Sunday 23:59 belong to the same week", () => {
    assert.equal(periodOf(at(2026, 11, 2, 0, 0), week()).key, "2026-11-02");
    assert.equal(periodOf(at(2026, 11, 8, 23, 59), week()).key, "2026-11-02");
    assert.equal(periodOf(at(2026, 11, 9, 0, 0), week()).key, "2026-11-09");
  });
  it("a week from Sunday", () => {
    const p = periodOf(at(2026, 11, 4), week(0));
    assert.equal(p.start, "2026-11-01");
    assert.equal(p.end, "2026-11-08");
    assert.equal(periodOf(at(2026, 11, 1), week(0)).key, "2026-11-01");
    assert.equal(periodOf(at(2026, 11, 1), week(1)).key, "2026-10-26");
  });
  it("a week across two months and two years", () => {
    const p = periodOf(at(2026, 10, 28), week());
    assert.equal(p.label, "26 out a 1 nov");
    const y = periodOf(at(2026, 12, 31), week());
    assert.equal(y.start, "2026-12-28");
    assert.equal(y.end, "2027-01-04");
    assert.equal(y.label, "28 dez a 3 jan");
  });
  it("two weeks counted from the anchor's week, also before it", () => {
    const s = { period: "quinzena", weekStart: 1, anchor: "2026-10-28" }; // a Wednesday: its week starts 26 Oct
    assert.deepEqual([periodOf(at(2026, 10, 26), s).start, periodOf(at(2026, 10, 26), s).end], ["2026-10-26", "2026-11-09"]);
    assert.equal(periodOf(at(2026, 11, 8, 23), s).start, "2026-10-26");
    assert.equal(periodOf(at(2026, 11, 9), s).start, "2026-11-09");
    assert.equal(periodOf(at(2026, 11, 22), s).start, "2026-11-09");
    assert.equal(periodOf(at(2026, 11, 23), s).start, "2026-11-23");
    // before the anchor
    assert.equal(periodOf(at(2026, 10, 25), s).start, "2026-10-12");
    assert.equal(periodOf(at(2026, 10, 12), s).start, "2026-10-12");
    assert.equal(periodOf(at(2026, 10, 11), s).start, "2026-09-28");
  });
  it("two weeks without an anchor count from the week of 1 Jan 2024", () => {
    const s = { period: "quinzena", weekStart: 1, anchor: null };
    const p = periodOf(at(2026, 11, 2), s);
    // 2024-01-01 is a Monday; whole blocks of 14 days from there
    const days = Math.round((new Date(p.start + "T00:00:00") - new Date(2024, 0, 1)) / 86400000);
    assert.equal(days % 14, 0);
    assert.ok(p.start <= "2026-11-02" && p.end > "2026-11-02");
    assert.equal(Math.round((new Date(p.end + "T00:00:00") - new Date(p.start + "T00:00:00")) / 86400000), 14);
  });
  it("a month", () => {
    mock.timers.enable({ apis: ["Date"], now: at(2026, 11, 2).getTime() });
    const p = periodOf(at(2026, 2, 14), { period: "mes", weekStart: 1 });
    assert.deepEqual({ key: p.key, start: p.start, end: p.end, label: p.label }, { key: "2026-02-01", start: "2026-02-01", end: "2026-03-01", label: "Fevereiro" });
    const d = periodOf(at(2026, 12, 31, 23), { period: "mes", weekStart: 1 });
    assert.equal(d.end, "2027-01-01");
  });
  it("a month of another year says the year", () => {
    mock.timers.enable({ apis: ["Date"], now: at(2026, 11, 2).getTime() });
    assert.equal(periodOf(at(2025, 3, 10), { period: "mes", weekStart: 1 }).label, "Março de 2025");
    assert.equal(periodLabel("2027-01-01", "2027-02-01", "mes"), "Janeiro de 2027");
  });
  it("periodLabel takes strings or dates", () => {
    assert.equal(periodLabel("2026-11-02", "2026-11-09", "semana"), "2 a 8 de nov");
    assert.equal(periodLabel(at(2026, 11, 23), at(2026, 12, 7), "quinzena"), "23 nov a 6 dez");
  });
  it("ymdOf", () => {
    assert.equal(ymdOf(at(2026, 1, 5)), "2026-01-05");
  });
});

describe("1.219.0: O placar fecha, com o Outro (a cada N dias, semanas, meses ou anos)", () => {
  it("scoreEvery: um número inteiro, até 365 dias, 52 semanas, 24 meses ou 2 anos", () => {
    assert.deepEqual(scoreEvery({ n: 10, unit: "dias" }), { n: 10, unit: "dias" });
    assert.deepEqual(scoreEvery({ n: "3", unit: "semanas", x: 1 }), { n: 3, unit: "semanas" });
    assert.deepEqual(scoreEvery({ n: 1, unit: "anos" }), { n: 1, unit: "anos" });
    for (const e of [null, undefined, {}, { n: 0, unit: "dias" }, { n: 366, unit: "dias" }, { n: 53, unit: "semanas" }, { n: 25, unit: "meses" }, { n: 1.5, unit: "dias" }, { n: 3, unit: "anos" }, { n: 2, unit: "horas" }, { n: 2 }]) assert.equal(scoreEvery(e), null, JSON.stringify(e));
  });
  it("scoreSettings: o outro só com um número que vale; sem ele, a semana", () => {
    const s = (score) => scoreSettings({ score });
    assert.deepEqual([s({ period: "outro", every: { n: 10, unit: "dias" } }).period, s({ period: "outro", every: { n: 10, unit: "dias" } }).every], ["outro", { n: 10, unit: "dias" }]);
    assert.deepEqual([s({ period: "outro", every: { n: 0, unit: "dias" } }).period, "every" in s({ period: "outro" })], ["semana", false]);
    assert.equal("every" in s({ period: "mes", every: { n: 10, unit: "dias" } }), false, "o de antes não vai junto com outra pronta");
  });
  const p = (d, every, o = {}) => {
    const { start, end } = periodOf(d, { period: "outro", every, anchor: "2026-10-26", weekStart: 1, ...o });
    return [start, end];
  };
  it("em dias: blocos contados do começo do período em que o Outro foi escolhido, também para trás", () => {
    const dez = { n: 10, unit: "dias" };
    assert.deepEqual(p(at(2026, 10, 26), dez), ["2026-10-26", "2026-11-05"]);
    assert.deepEqual(p(at(2026, 11, 4, 23, 59), dez), ["2026-10-26", "2026-11-05"], "o último minuto");
    assert.deepEqual(p(at(2026, 11, 5), dez), ["2026-11-05", "2026-11-15"]);
    assert.deepEqual(p(at(2026, 10, 25), dez), ["2026-10-16", "2026-10-26"]);
    assert.deepEqual(p(at(2027, 1, 3), dez), ["2026-12-25", "2027-01-04"], "de um ano para o outro");
    assert.deepEqual(p(at(2026, 11, 2), { n: 1, unit: "dias" }), ["2026-11-02", "2026-11-03"]);
  });
  it("em semanas: do começo da semana (segunda ou domingo, como na agenda)", () => {
    const tres = { n: 3, unit: "semanas" };
    assert.deepEqual(p(at(2026, 11, 2), tres, { anchor: "2026-10-28" }), ["2026-10-26", "2026-11-16"]);
    assert.deepEqual(p(at(2026, 11, 2), tres, { anchor: "2026-10-28", weekStart: 0 }), ["2026-10-25", "2026-11-15"]);
  });
  it("em meses: meses inteiros, contados do mês em que o Outro foi escolhido", () => {
    const dois = { n: 2, unit: "meses" };
    assert.deepEqual(p(at(2026, 11, 30), dois), ["2026-10-01", "2026-12-01"]);
    assert.deepEqual(p(at(2026, 12, 1), dois), ["2026-12-01", "2027-02-01"]);
    assert.deepEqual(p(at(2026, 9, 30), dois), ["2026-08-01", "2026-10-01"]);
  });
  it("em anos: 12 meses inteiros cada, contados do mesmo jeito", () => {
    const um = { n: 1, unit: "anos" };
    assert.deepEqual(p(at(2027, 9, 30, 23), um), ["2026-10-01", "2027-10-01"]);
    assert.deepEqual(p(at(2027, 10, 1), um), ["2027-10-01", "2028-10-01"]);
    assert.deepEqual(p(at(2026, 9, 30), um), ["2025-10-01", "2026-10-01"]);
    assert.deepEqual(p(at(2028, 1, 15), { n: 2, unit: "anos" }), ["2026-10-01", "2028-10-01"]);
  });
  it("sem a data de começo, de 1 de janeiro de 2024", () => {
    const [start] = p(at(2026, 11, 2), { n: 10, unit: "dias" }, { anchor: null });
    assert.equal(Math.round((new Date(`${start}T12:00:00`) - new Date(2024, 0, 1, 12)) / 86400000) % 10, 0);
  });
  it("o nome do período sai das datas: um dia, um pedaço do mês, o mês inteiro, dois meses", () => {
    mock.timers.enable({ apis: ["Date"], now: at(2026, 11, 2).getTime() });
    assert.equal(periodLabel("2026-11-05", "2026-11-06"), "5 de nov");
    assert.equal(periodLabel("2026-11-05", "2026-11-15"), "5 a 14 de nov");
    assert.equal(periodLabel("2026-12-25", "2027-01-04"), "25 dez a 3 jan");
    assert.equal(periodLabel("2026-11-01", "2026-12-01"), "Novembro");
    assert.equal(periodLabel("2026-10-01", "2026-12-01"), "1 out a 30 nov");
    assert.equal(periodLabel("2025-12-01", "2026-01-01"), "Dezembro de 2025");
    // um ano ou mais: com o ano, para um não parecer o outro no Histórico
    assert.equal(periodLabel("2026-01-01", "2027-01-01"), "2026");
    assert.equal(periodLabel("2026-10-01", "2027-10-01"), "1 out 2026 a 30 set 2027");
    assert.equal(periodLabel("2026-12-22", "2027-12-22"), "22 dez 2026 a 21 dez 2027", "365 dias");
    assert.equal(periodLabel("2026-01-01", "2028-01-01"), "1 jan 2026 a 31 dez 2027");
    assert.equal(periodLabel("2026-01-01", "2026-12-01"), "1 jan a 30 nov");
  });
});

describe("tally", () => {
  const e = (who, points, when) => ({ who, points, at: when.toISOString(), key: Math.random().toString(36) });
  it("sums the points of each participant inside [start, end), most points first", () => {
    const entries = [
      e("Davi", 10, at(2026, 11, 2, 0, 0)),
      e("davi", 5, at(2026, 11, 3)), // case and accents do not matter
      e("Aurora", 20, at(2026, 11, 4)),
      e("AURÓRA", -5, at(2026, 11, 5)), // a demerit
      e("Davi", 100, at(2026, 11, 9, 0, 0)), // next period
      e("Davi", 100, at(2026, 11, 1, 23, 59)), // previous period
      e("Visita", 50, at(2026, 11, 4)), // not a participant
    ];
    const rows = tally(entries, ["Davi", "Auróra"], "2026-11-02", "2026-11-09");
    assert.deepEqual(rows, [
      { name: "Auróra", points: 15, count: 1, demerits: 1 },
      { name: "Davi", points: 15, count: 2, demerits: 0 },
    ]);
  });
  it("ties are by name; participants without points are listed with 0", () => {
    const rows = tally([], ["Zeca", "Ana"], "2026-11-02", "2026-11-09");
    assert.deepEqual(
      rows.map((r) => [r.name, r.points]),
      [
        ["Ana", 0],
        ["Zeca", 0],
      ],
    );
  });
  it("a non-numeric value counts as 0 points", () => {
    const rows = tally([e("Ana", "x", at(2026, 11, 3))], ["Ana"], "2026-11-02", "2026-11-09");
    assert.deepEqual(rows[0], { name: "Ana", points: 0, count: 1, demerits: 0 });
  });
});

describe("winnerOf", () => {
  const rows = (...pts) => pts.map((points, i) => ({ name: `P${i}`, points }));
  it("the one with most points", () => assert.equal(winnerOf(rows(30, 10)), "P0"));
  it("nobody on a tie", () => assert.equal(winnerOf(rows(30, 30, 5)), null));
  it("nobody when nobody scored (or only demerits)", () => {
    assert.equal(winnerOf(rows(0, 0)), null);
    assert.equal(winnerOf(rows(-5, -10)), null);
    assert.equal(winnerOf([]), null);
  });
  it("a single participant with points wins", () => assert.equal(winnerOf(rows(1)), "P0"));
});
