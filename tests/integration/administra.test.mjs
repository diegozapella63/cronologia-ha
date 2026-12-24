// Integração, 1.222.0: só quem administra o Home Assistant importa, restaura e apaga tudo (o Beto não; a Ana sim).
import { startStack } from "./harness.mjs";
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { SO_QUEM, NAO_SEI } from "../../cronologia/rootfs/app/lib/administra.js";

describe("1.222.0: só quem administra", () => {
  const stacks = [];
  after(async () => {
    for (const s of stacks) await s.stop();
  });
  const casa = async (id) => {
    const stack = await startStack({ env: { CRONOLOGIA_DEV_USER_ID: id } });
    stacks.push(stack);
    const c = await stack.client();
    const importar = async (corpo) => {
      // o usuário vai no cabeçalho, como o Home Assistant manda
      const r = await fetch(`${stack.url}/api/import`, { method: "POST", body: corpo, headers: { "x-file-name": "casa.json", "x-remote-user-id": id } });
      return { status: r.status, ...(await r.json()) };
    };
    return { stack, c, importar };
  };
  const recusa = async (promessa, frase) => assert.rejects(promessa, (e) => String(e.message).includes(frase));

  it("o Beto é recusado nos quatro, nada muda, e o Exportar e o Criar backup funcionam", async () => {
    const { stack, c, importar } = await casa("u-beto");
    const { name } = await c.call("cronologia/backups/create");
    const antes = await c.call("cronologia/versions/list");
    await recusa(c.call("cronologia/data/reset"), SO_QUEM.zerar);
    await recusa(c.call("cronologia/backups/restore", { name }), SO_QUEM.restaurar);
    await recusa(c.call("cronologia/versions/restore", { name: "x.json" }), SO_QUEM.restaurar);
    const r = await importar("isto nem é lido");
    assert.deepEqual([r.status, r.error], [403, SO_QUEM.importar]);
    assert.deepEqual(await c.call("cronologia/versions/list"), antes, "nenhuma cópia nova");
    assert.equal((await fetch(`${stack.url}/api/export/json`)).status, 200);
    // sem a resposta do Home Assistant: 503, e nada muda
    await stack.falhas({ ws: ["config/auth/list"] });
    await recusa(c.call("cronologia/data/reset"), NAO_SEI);
    assert.equal((await importar("x")).status, 503);
  });

  it("a Ana faz os quatro", async () => {
    const { c, importar, stack } = await casa("u-ana");
    const { name } = await c.call("cronologia/backups/create");
    await c.call("cronologia/data/reset");
    await c.call("cronologia/backups/restore", { name });
    const [v] = await c.call("cronologia/versions/list");
    await c.call("cronologia/versions/restore", { name: v.name });
    const json = await (await fetch(`${stack.url}/api/export/json`)).text();
    assert.equal((await importar(json)).status, 200);
  });
});
