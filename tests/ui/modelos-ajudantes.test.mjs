// tests/ui: os ajudantes das rotinas de models.js, sem tela: os pontos que faltam (partLeft) e os que uma feita deu
// (donePoints: uma parte, o resto, tudo), a segunda linha de uma rotina (routineSub: feita em parte, pulada, feita por
// alguém, a hora, a parte do dia, de ontem), a parte do dia de uma rotina (periodOf) e o verbo da dose (doseVerb).
// Nomes inventados (Ana, Beto).
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { partLeft, donePoints, routineSub, periodOf, doseVerb } from "../../frontend/src/models.js";

const NOW = new Date(2026, 10, 17, 15, 0);

describe("the helpers of the routines", () => {
  it("partLeft: all without a part, the rest with one, never below zero; no points: zero", () => {
    assert.equal(partLeft({ points: 10 }), 10);
    assert.equal(partLeft({ points: 10, part: { points: 4 } }), 6);
    assert.equal(partLeft({ points: 3, part: { points: 5 } }), 0);
    assert.equal(partLeft({ part: {} }), 0);
  });

  it("donePoints: a part (its share), done in fractions, the rest after parts, or all", () => {
    assert.equal(donePoints({ points: 10, done: { part: { frac: 0.25 } } }), 3);
    assert.equal(donePoints({ points: 10, done: { frac: 0.5 } }), 5);
    assert.equal(donePoints({ points: 10, done: { parts: { list: [{ points: 3 }, { points: 2 }] } } }), 5);
    assert.equal(donePoints({ points: 4, done: { parts: { list: [{ points: 5 }] } } }), 0);
    assert.equal(donePoints({ points: 10, done: {} }), 10);
    assert.equal(donePoints({}), 0);
  });

  it("routineSub: done in part today (by whom), what was done, skipped; the time, the part of the day, from yesterday", () => {
    assert.equal(routineSub({ done: { part: { frac: 0.5 }, by: "Ana" } }, NOW), "50% feito por Ana · o resto amanhã");
    assert.equal(routineSub({ done: { part: { frac: 0.5 } }, part: { done: 0.75 } }, NOW), "75% feito · o resto amanhã");
    assert.match(routineSub({ done: { skipped: true }, who: "Beto" }, NOW), /^pulada/);
    assert.match(routineSub({ done: { by: "Ana", frac: 0.5 }, period: "manha" }, NOW), /feito 50% por Ana/);
    assert.match(routineSub({ done: {} }, NOW), /^feito/);
    assert.match(routineSub({ time: "07:30", who: "Ana" }, NOW), /^07:30 · Ana/);
    assert.match(routineSub({ yesterday: true }, NOW), /^ficou de ontem/);
    assert.match(routineSub({ part: { done: 0.25 }, who: "Ana" }, NOW), /falta 75%/);
  });

  it("periodOf: the one chosen, or the one of its time, or none", () => {
    assert.equal(periodOf({ period: "tarde", time: "07:00" }), "tarde");
    assert.equal(periodOf({ time: "07:00" }), "manha");
    assert.equal(periodOf({ time: "20:00" }), "noite");
    assert.equal(periodOf({}), "");
  });

  it("doseVerb: whose dose it is decides the word", () => {
    assert.notEqual(doseVerb("Ana", "Ana"), doseVerb("Beto", "Ana"), "mine and someone else's are said apart");
    assert.match(doseVerb("Beto", "Ana", true), /Beto/);
  });
});
