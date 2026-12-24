// lib/administra.js (igual nos três apps em Node): só quem administra o Home Assistant importa, restaura e apaga tudo.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { administra, recusa, NAO_SEI, SO_QUEM } from "../cronologia/rootfs/app/lib/administra.js";

const CASA = [
  { id: "u-ana", is_owner: true, group_ids: ["system-admin"] },
  { id: "u-carla", is_owner: false, group_ids: ["system-admin"] },
  { id: "u-beto", is_owner: false, group_ids: ["system-users"] },
  { id: "u-davi" },
];
const casa = (lista = CASA) => {
  const pedidos = [];
  return { pedidos, send: async (m) => (pedidos.push(m), lista) };
};

describe("Só quem administra o Home Assistant", () => {
  it("quem é dono da casa e quem está no grupo dos administradores pode; os outros, não", async () => {
    const ha = casa();
    assert.equal(await administra(ha, "u-ana"), true);
    assert.equal(await administra(ha, "u-carla"), true);
    assert.equal(await administra(ha, "u-beto"), false);
    assert.equal(await administra(ha, "u-davi"), false, "sem os grupos");
    assert.equal(await administra(ha, "u-que-saiu"), false);
    assert.deepEqual(ha.pedidos[0], { type: "config/auth/list" });
  });

  it("sem ninguém identificado, só no modo de desenvolvimento, e sem perguntar ao Home Assistant", async () => {
    const ha = casa();
    assert.equal(await administra(ha, ""), false);
    assert.equal(await administra(ha, null, true), true);
    assert.equal(await administra(ha, "u-beto", true), false, "com alguém, vale quem é");
    assert.equal(ha.pedidos.length, 1);
  });

  it("sem a resposta do Home Assistant, não sabe: ninguém apaga na dúvida", async () => {
    assert.equal(await administra({ send: async () => Promise.reject(new Error("caiu")) }, "u-ana"), null);
    assert.equal(
      await administra(
        {
          send() {
            throw new Error("sem conexão");
          },
        },
        "u-ana",
      ),
      null,
    );
    assert.equal(await administra(casa(null), "u-ana"), null);
    assert.deepEqual(await recusa(casa(null), "u-ana", "zerar"), { code: "unavailable", status: 503, message: NAO_SEI });
  });

  it("a recusa diz o que só quem administra faz", async () => {
    assert.equal(await recusa(casa(), "u-ana", "zerar"), null);
    for (const [acao, frase] of [
      ["importar", "Só quem administra o Home Assistant importa dados."],
      ["restaurar", "Só quem administra o Home Assistant restaura uma cópia."],
      ["zerar", "Só quem administra o Home Assistant apaga tudo."],
      ["listas", "Só quem administra o Home Assistant cria listas."],
    ]) {
      assert.equal(SO_QUEM[acao], frase);
      assert.deepEqual(await recusa(casa(), "u-beto", acao), { code: "unauthorized", status: 403, message: frase });
    }
  });
});
