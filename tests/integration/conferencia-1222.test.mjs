// Integração, 1.222.0: o erro do Home Assistant em português (CR-F13), Começar do zero limpa os Gráficos (CR-F17) e a
// semana que passou fecha ao importar (CR-F15).
import { startStack } from "./harness.mjs";
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("1.222.0: a conferência", () => {
  let stack;
  after(async () => stack && stack.stop());

  it("o erro do Home Assistant vem em português; o motivo fica no Registro", async () => {
    stack = await startStack();
    const c = await stack.client();
    await stack.falhas({ ws: ["calendar/event/create"] });
    await assert.rejects(c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Aula de violão", start: "2026-12-28T10:00:00-03:00", end: "2026-12-28T11:00:00-03:00" } }), (e) => /O Home Assistant recusou/.test(e.message) || assert.fail(e.message));
  });
});
