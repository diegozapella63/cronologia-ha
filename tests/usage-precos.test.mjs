// O mês da tabela de preços do CorrerIA no Uso da IA (o dono: «Pode colocar o mês»; «E a tela d uso da IA do CronologIA?»):
// o servidor ainda guarda o mês, mas a nota embaixo do custo saiu (o dono: «A lista é deste mês. Estimado com os preços de
// novembro de 2026. pode tirar fora esse comentário»). Igual nos três apps em Node (ResolvIA, CronologIA, MemorIA), só muda
// o caminho do app.
import "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { text } from "./_lit.mjs";
import { AiUsage } from "../cronologia/rootfs/app/lib/usage.js";
import { usagePanel } from "../frontend/src/usage-panel.js";

describe("Uso da IA: o mês dos preços do CorrerIA", () => {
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

  it("a tela: os quadros do custo sem a nota embaixo, com o mês ou sem ele", () => {
    const u = { hoje: { chamadas: 1, custo_usd: 0.5 }, semana: { chamadas: 1, custo_usd: 0.5 }, mes: { chamadas: 1, custo_usd: 0.5, precos_de: "2026-11" }, dias: [], ultimas: [] };
    const com = text(usagePanel({ u, head: "" }));
    assert.match(com, /Custo pelo CorrerIA Hoje US\$ 0,50 7 dias US\$ 0,50 Este mês US\$ 0,50/, "o custo continua");
    assert.doesNotMatch(com, /estima o custo|preços de|deste mês\./, "sem a nota");
    const sem = text(usagePanel({ u: { ...u, mes: { chamadas: 1, custo_usd: 0.5 } }, head: "" }));
    assert.doesNotMatch(sem, /estima o custo/, "sem o mês, também sem a nota");
    const nada = text(usagePanel({ u: { ...u, mes: { chamadas: 1, custo_usd: 0 } }, head: "" }));
    assert.doesNotMatch(nada, /Custo pelo CorrerIA|estima o custo/, "sem custo, sem os quadros");
  });
});
