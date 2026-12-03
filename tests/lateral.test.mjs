// 1.159.0: a janela da busca da Lista (14 dias atrás, 90 à frente).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BUSCA_LISTA, janelaBusca } from "../frontend/src/lateral.js";

describe("1.159.0: janelaBusca", () => {
  it("from the start of the day 14 days back to the end of the day 90 days ahead", () => {
    const { start, end } = janelaBusca(new Date(2026, 11, 3, 10, 0));
    assert.deepEqual(start, new Date(2026, 10, 19));
    assert.deepEqual(end, new Date(2026, 11, 3 + 91));
    assert.equal(BUSCA_LISTA, "dos últimos 14 dias aos próximos 90");
  });
});
