// 1.241.0 (FA-S01): O ano da casa: o que a casa fez num ano (lib/ano.js) e a ferramenta indicadores com o ano. Nomes inventados.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { anoDaCasa } from "../cronologia/rootfs/app/lib/ano.js";

const NOW = new Date(2026, 11, 26, 20, 0);
const mes = (e, f, pes = {}, d = {}) => ({ e, f, pes, d: { t: 0, a: 0, p: 0, min: 0, ...d } });
const h = {
  desde: "2025-11-20",
  meses: {
    "2025-12": { "calendar.casa": mes(10, 10, { Ana: { r: 10, m: 0 } }) },
    "2026-02": { "calendar.casa": mes(20, 15, { Ana: { r: 9, m: 1 }, Beto: { r: 5, m: 0 } }, { t: 50, a: 5, p: 5 }), "calendar.oculto": mes(30, 30, { Beto: { r: 30, m: 0 } }) },
    "2026-07": { "calendar.casa": mes(20, 20, { Ana: { r: 12, m: 0 }, Todos: { r: 6, m: 0 }, "Sem nome": { r: 2, m: 0 } }) },
    "2026-08": { "calendar.casa": mes(5, 0) },
  },
};

describe("1.241.0: o ano da casa", () => {
  it("as feitas do ano por mês e por pessoa, sem os calendários ocultos, e as doses no horário", () => {
    assert.deepEqual(anoDaCasa({ h, fora: new Set(["calendar.oculto"]), ano: 2026, now: NOW }), {
      app: "cronologia",
      ano: 2026,
      desde: "2026-01-01",
      ate: "2026-12-26",
      feito: { n: 35, um: "rotina feita", muitos: "rotinas feitas" },
      pessoas: { Ana: 22, Beto: 5 },
      meses: { "2026-02": 15, "2026-07": 20 },
      mais: ["A casa fez 78% das rotinas e manutenções que esperava.", "50 de 60 doses de remédio no horário."],
    });
  });
  it("o ano que passou vai até o fim dele; o histórico que começou no meio diz desde quando; sem nada, sem frase", () => {
    const antes = anoDaCasa({ h, ano: 2025, now: NOW });
    assert.deepEqual([antes.feito.n, antes.desde, antes.ate], [10, "2025-12-01", "2025-12-31"]);
    const novo = anoDaCasa({ h: { desde: "2026-09-13", meses: { "2026-09": {} } }, ano: 2026, now: NOW });
    assert.deepEqual([novo.desde, novo.feito.n, novo.mais], ["2026-09-13", 0, []]);
    assert.equal(anoDaCasa({ h: { meses: {} }, ano: 2026, now: NOW }).desde, "2026-12-26");
  });
});
