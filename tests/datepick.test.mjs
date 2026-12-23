// CronologIA 1.67.0: the date field of the family (frontend/src/datepick.js), the model being the Prazo of the ResolvIA:
// the shortcuts in buttons and Outra data, which opens the month right under them (calendar.js, the same file as in the
// ResolvIA), never the date window of the phone. Drawn without a browser (the template), as the other screen tests.
import "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { text, render, click, labels, controls } from "./_lit.mjs";
import { DatePick, datePickField, otherLabel } from "../frontend/src/datepick.js";
import { ymd } from "../frontend/src/util.js";
import { quickPicks, longDate, monthTitle, monthOf, renderCalendar } from "../frontend/src/calendar.js";
const dateText = (v) => otherLabel(v);

// dates of this year (the label of a date of another year has the year: the tests do not depend on the clock)
const Y = new Date().getFullYear();
// a date that is none of the shortcuts today: from 17 to 24 December, the 24th is the Sábado, the Amanhã or the Hoje
const XMAS = Math.abs(new Date(Y, 11, 24) - Date.now()) > 15 * 864e5 ? `${Y}-12-24` : `${Y}-07-24`;
const NOME = XMAS.slice(5, 7) === "12" ? "Dezembro" : "Julho";

/** A <date-pick> without the DOM: its properties, and what it sends (pick). */
function field(props = {}) {
  const sent = [];
  const dp = Object.assign(Object.create(DatePick.prototype), { value: "", kind: "futuro", min: "", max: "", weekStart: 1, bid: "", none: "", label: "Data", _month: null, _months: false }, props);
  dp.dispatchEvent = (e) => sent.push(e.detail.value);
  return { dp, sent, view: () => dp.render() };
}

describe("<date-pick>: the shortcuts and Outra data", () => {
  it("futuro: Hoje, Amanhã, Sábado, Próx. semana (those of calendar.js) and Outra data; today marked", () => {
    const today = ymd(new Date());
    const { view } = field({ value: today });
    const want = quickPicks("futuro").map((q) => q.label);
    assert.deepEqual(labels(view()), [...want, "Outra data"]);
    const on = controls(view()).filter((c) => /aria-pressed="true"/.test(c.attrs));
    assert.deepEqual(on.map((c) => c.text), ["Hoje"]);
  });
  it("a shortcut picks its date and closes the month", () => {
    const { dp, sent, view } = field({ _month: "2026-11" });
    click(view(), "Amanhã");
    assert.deepEqual(sent, [quickPicks("futuro")[1].date]);
    assert.equal(dp._month, null);
  });
  it("passado: Hoje and Ontem; nenhum: only Outra data; none: the button for no date, marked when there is none", () => {
    assert.deepEqual(labels(field({ kind: "passado" }).view()), ["Hoje", "Ontem", "Outra data"]);
    assert.deepEqual(labels(field({ kind: "nenhum" }).view()), ["Outra data"]);
    const { sent, view } = field({ kind: "nenhum", none: "Um dia", value: XMAS });
    assert.deepEqual(labels(view()), ["Um dia", dateText(XMAS)], "the date chosen, in Outra data");
    const on = controls(view()).filter((c) => /aria-pressed="true"/.test(c.attrs));
    assert.deepEqual(on.map((c) => c.text), [dateText(XMAS)]);
    click(view(), "Um dia");
    assert.deepEqual(sent, [""]);
    const empty = field({ kind: "nenhum", none: "Um dia" }).view();
    assert.deepEqual(controls(empty).filter((c) => /aria-pressed="true"/.test(c.attrs)).map((c) => c.text), ["Um dia"]);
  });
  it("min and max leave out the shortcuts beyond them", () => {
    const today = ymd(new Date());
    assert.deepEqual(labels(field({ kind: "passado", max: today, min: today }).view()), ["Hoje", "Outra data"]);
  });
  it("Outra data: the id and the date for the tests, and the month opens under it on the month of the date", () => {
    const { dp, view } = field({ value: XMAS, bid: "cr-date" });
    const other = controls(view()).find((c) => c.text === dateText(XMAS));
    assert.match(other.attrs, /id="cr-date"/);
    assert.match(other.attrs, new RegExp(`data-value="${XMAS}"`));
    assert.match(other.attrs, /aria-expanded="false"/);
    click(view(), dateText(XMAS));
    assert.equal(dp._month, XMAS.slice(0, 7));
    assert.match(text(view()), new RegExp(`${NOME} de ${Y} S T Q Q S S D`), "the week from Monday (weekStart 1)");
    click(view(), longDate(`${XMAS.slice(0, 7)}-31`));
    assert.equal(dp._month, null, "a day picks it and closes");
  });
  it("Outra data with no date opens on the month of the min (a date that can not be before it)", () => {
    const { dp, view } = field({ kind: "nenhum", min: "2027-03-10" });
    click(view(), "Outra data");
    assert.equal(dp._month, "2027-03");
    const days = controls(view()).filter((c) => /cal-day/.test(c.attrs));
    assert.equal(days.filter((c) => / disabled/.test(c.attrs)).length, 9, "1 to 9 March can not be picked");
    click(view(), "Outra data");
    assert.equal(dp._month, null, "Outra data again closes");
  });
  it("Outra data with no date and a max before today opens on the month of the max", () => {
    const { dp, view } = field({ kind: "nenhum", max: "2020-05-01" });
    click(view(), "Outra data");
    assert.equal(dp._month, "2020-05");
  });
  it("the name of the month shows the months of the year; a month goes back to its days", () => {
    const { dp, view } = field({ value: XMAS, _month: `${Y}-12` });
    click(view(), monthTitle(`${Y}-12`));
    assert.equal(dp._months, true);
    assert.match(text(view()), new RegExp(`${Y} jan fev mar abr mai jun jul ago set out nov dez$`));
    click(view(), "Próximo ano");
    assert.equal(dp._month, `${Y + 1}-12`);
    controls(view()).find((c) => c.text === "mar").on.click({});
    assert.deepEqual([dp._month, dp._months], [`${Y + 1}-03`, false]);
  });
  it("datePickField: the name of the field above, as the other fields", () => {
    const got = [];
    const v = datePickField("Prazo", "2026-11-20", (x) => got.push(x), { bid: "td-date", kind: "futuro" });
    const h = render(v).html;
    assert.match(h, /<div class="field dp-field">\s*<span class="flabel">Prazo<\/span>/);
    assert.match(h, /<date-pick value="2026-11-20" kind="futuro" min="" max="" weekStart="1" bid="td-date" none="" label="Prazo"/);
  });
  it("datePickField: the choice of the field goes to onPick", () => {
    const got = [];
    const v = datePickField("Prazo", "", (x) => got.push(x));
    render(v).fns[0]({ detail: { value: "2026-12-01" } });
    assert.deepEqual(got, ["2026-12-01"]);
    assert.match(render(v).html, /<date-pick value="" kind="futuro" min="" max="" weekStart="1" bid="" none="" label="Prazo"/, "what was not given: the defaults");
  });
  it("the element: its defaults, drawn in the screen that has it (no shadow), and the month scrolls into view when it opens", async () => {
    const dp = new DatePick();
    assert.deepEqual([dp.value, dp.kind, dp.min, dp.max, dp.weekStart, dp.bid, dp.none, dp.label, dp._month, dp._months], ["", "futuro", "", "", 1, "", "", "Data", null, false]);
    assert.equal(dp.createRenderRoot(), dp, "the styles of the screen (.chip-row, .pick, the calendar) apply to it");
    const sent = [];
    dp.dispatchEvent = (e) => sent.push([e.type, e.detail.value]);
    dp._month = "2026-11";
    dp._months = true;
    dp._pick("2026-11-30");
    assert.deepEqual([sent, dp._month, dp._months], [[["pick", "2026-11-30"]], null, false]);
    // opening: after the draw, the month is brought into view (smoothly); closing: nothing to scroll
    const seen = [];
    const cal = { scrollIntoView: (o) => seen.push(o) };
    const made = (props) => Object.defineProperty(Object.assign(Object.create(DatePick.prototype), props), "updateComplete", { value: Promise.resolve() });
    const el = made({ value: XMAS, min: "", max: "", _month: null, _months: true, querySelector: (q) => (q === ".cal" ? cal : null) });
    el._toggle();
    await el.updateComplete;
    assert.deepEqual([el._month, el._months, seen], [XMAS.slice(0, 7), false, [{ block: "nearest", behavior: "smooth" }]]);
    el._toggle();
    await el.updateComplete;
    assert.deepEqual([el._month, seen.length], [null, 1]);
    const gone = made({ value: XMAS, min: "", max: "", _month: null, querySelector: () => null });
    gone._toggle(); // the month is not on the page yet (or a browser without scrollIntoView): no error
    await gone.updateComplete;
    assert.equal(gone._month, XMAS.slice(0, 7));
  });
});

describe("calendar.js: the shortcuts and the month (1.181.1, the paths)", () => {
  it("quickPicks: passado, livre, and futuro on a Friday (Sábado is tomorrow) and on a Sunday (Próx. semana is tomorrow)", () => {
    assert.deepEqual(quickPicks("passado", new Date(2026, 10, 11)).map((q) => q.label), ["Hoje", "Ontem"]);
    assert.deepEqual(quickPicks("livre", new Date(2026, 10, 11)).map((q) => q.date), ["2026-11-11", "2026-11-10", "2026-11-12"]);
    assert.deepEqual(quickPicks("futuro", new Date(2026, 10, 13)).map((q) => q.label), ["Hoje", "Amanhã", "Próx. semana"]);
    assert.deepEqual(quickPicks("futuro", new Date(2026, 10, 15)).map((q) => q.label), ["Hoje", "Amanhã", "Sábado"]);
    assert.deepEqual(quickPicks(undefined, new Date(2026, 10, 11)).map((q) => q.label), ["Hoje", "Amanhã", "Sábado", "Próx. semana"]);
  });
  it("monthOf: the month of the date, or of today without one", () => {
    assert.equal(monthOf("2026-03-09"), "2026-03");
    assert.equal(monthOf("", new Date(2026, 0, 5)), "2026-01");
    assert.equal(monthOf(undefined, new Date(2026, 11, 31)), "2026-12");
  });
});

describe("calendar.js: the first and the last day allowed, and the week of the shortcuts", () => {
  const icon = (n) => n;
  const no = () => {};
  // the controls of the month: [text or aria-label, disabled]
  const estado = (v) => controls(v).map((c) => [c.aria || c.text, /\sdisabled(\s|$)/.test(c.attrs)]);

  it("on a Saturday the Sábado is the next one; on a Monday, the Próx. semana is the next Monday", () => {
    assert.deepEqual(quickPicks("futuro", new Date(2026, 10, 14)).map((q) => [q.label, q.date]),
      [["Hoje", "2026-11-14"], ["Amanhã", "2026-11-15"], ["Sábado", "2026-11-21"], ["Próx. semana", "2026-11-16"]]);
    assert.deepEqual(quickPicks("futuro", new Date(2026, 10, 16)).map((q) => [q.label, q.date]),
      [["Hoje", "2026-11-16"], ["Amanhã", "2026-11-17"], ["Sábado", "2026-11-21"], ["Próx. semana", "2026-11-23"]]);
  });

  it("the months of the year: only the ones between the first and the last day; no year before or after", () => {
    const v = renderCalendar({ icon, month: "2027-06", value: "2027-06-10", today: "2027-06-01", onPick: no, onMonth: no, min: "2027-03-15", max: "2027-09-10", months: true, onMonths: no });
    const e = estado(v);
    assert.deepEqual(e.slice(0, 3), [["Ano anterior", true], ["Voltar aos dias", false], ["Próximo ano", true]]);
    assert.deepEqual(e.slice(3).map(([, d]) => d), [true, true, false, false, false, false, false, false, false, true, true, true], "from March to September");
    const sem = estado(renderCalendar({ icon, month: "2027-06", value: "", today: "", onPick: no, onMonth: no, months: true, onMonths: no }));
    assert.ok(sem.every(([, d]) => !d), "without limits, all");
    const longe = estado(renderCalendar({ icon, month: "2027-06", value: "", today: "", onPick: no, onMonth: no, min: "2026-01-01", max: "2028-12-31", months: true, onMonths: no }));
    assert.deepEqual(longe.slice(0, 3).map(([, d]) => d), [false, false, false], "the years around are allowed");
  });

  it("the days: the month before and after only within the limits; the title opens the months", () => {
    const meses = [];
    const v = renderCalendar({ icon, month: "2027-03", value: "", today: "", onPick: no, onMonth: no, min: "2027-03-01", max: "2027-03-31", onMonths: (x) => meses.push(x) });
    const e = estado(v);
    assert.equal(e.find(([t]) => t === "Mês anterior")[1], true, "nothing before the first day");
    assert.equal(e.find(([t]) => t === "Próximo mês")[1], true, "nothing after the last day");
    click(v, /escolher o mês/);
    assert.deepEqual(meses, [true]);
    const livre = estado(renderCalendar({ icon, month: "2027-03", value: "", today: "", onPick: no, onMonth: no, min: "2027-02-10", max: "2027-04-02", onMonths: no }));
    assert.equal(livre.find(([t]) => t === "Mês anterior")[1], false);
    assert.equal(livre.find(([t]) => t === "Próximo mês")[1], false);
  });
});
