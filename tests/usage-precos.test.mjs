// O mês da tabela de preços do CorrerIA na nota do custo do Uso da IA (o dono: «Pode colocar o mês»; «E a tela d uso da
// IA do CronologIA?»). Igual nos três apps em Node (ResolvIA, CronologIA, MemorIA), só muda o caminho do app.
import "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { text } from "./_lit.mjs";
import { AiUsage } from "../cronologia/rootfs/app/lib/usage.js";
import { usagePanel, precosDe } from "../frontend/src/usage-panel.js";

describe("Uso da IA: o mês dos preços do CorrerIA", () => {
  it("precosDe: «com os preços de novembro de 2026»; nada quando não veio ou veio errado", () => {
    assert.equal(precosDe("2026-11"), " com os preços de novembro de 2026");
    assert.equal(precosDe("2027-01"), " com os preços de janeiro de 2027");
    for (const p of [undefined, "", "2026-13", "novembro", "26-11"]) assert.equal(precosDe(p), "", String(p));
  });

  it("o servidor guarda o mês que veio com o custo e o mês leva o último", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "uso-precos-"));
    try {
      const usage = new AiUsage({ dir, sensor: "sensor.x_ia_hoje", label: "App", log: { warn() {} } });
      usage.record({ kind: "conversa", entity: "correria.claude", input: 40, uso: { entrada: 100, saida: 20, custo_usd: 0.001, precos_de: "2026-10" } });
      usage.record({ kind: "conversa", entity: "correria.claude", input: 40, uso: { entrada: 100, saida: 20, custo_usd: 0.001, precos_de: "2026-11" } });
      usage.record({ kind: "conversa", entity: "correria.claude", input: 40, uso: { entrada: 100, saida: 20, custo_usd: 0.001, precos_de: "<b>" } });
      const r = usage.summary();
      assert.equal(r.mes.precos_de, "2026-11");
      assert.equal(r.hoje.precos_de, undefined, "só o mês leva");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("a tela: a nota embaixo dos quadros do custo, com o mês; sem o mês, só a frase", () => {
    const u = { hoje: { chamadas: 1, custo_usd: 0.5 }, semana: { chamadas: 1, custo_usd: 0.5 }, mes: { chamadas: 1, custo_usd: 0.5, precos_de: "2026-11" }, dias: [], ultimas: [] };
    assert.match(text(usagePanel({ u, head: "" })), /Este mês US\$ 0,50.*O CorrerIA estima o custo com os preços de novembro de 2026\./s);
    const sem = text(usagePanel({ u: { ...u, mes: { chamadas: 1, custo_usd: 0.5 } }, head: "" }));
    assert.match(sem, /O CorrerIA estima o custo\./);
    const nada = text(usagePanel({ u: { ...u, mes: { chamadas: 1, custo_usd: 0 } }, head: "" }));
    assert.doesNotMatch(nada, /estima o custo/, "sem custo, sem a nota");
  });
});
