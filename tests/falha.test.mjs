// 1.232.1: quando é o programa que falha, a tela diz a frase do app, e não a mensagem dele, em inglês (lib/falha.js, igual no
// CronologIA e no MemorIA).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { falhaDoPrograma, NAO_DEU, DISCO_CHEIO } from "../cronologia/rootfs/app/lib/falha.js";

const erroDe = (fn) => {
  try {
    fn();
  } catch (e) {
    return e;
  }
  return null;
};

describe("a falha do programa", () => {
  it("o erro do programa e o do sistema viram a frase do app", () => {
    for (const fn of [() => null.nome, () => JSON.parse("{"), () => new Array(-1), () => fs.readFileSync("nao/existe/aqui.json")]) {
      const e = erroDe(fn);
      assert.ok(e, "falhou mesmo");
      assert.equal(falhaDoPrograma(e), NAO_DEU, e.message);
    }
    assert.equal(falhaDoPrograma(undefined), NAO_DEU);
  });

  it("sem espaço no disco, diz que nada foi salvo", () => {
    assert.equal(falhaDoPrograma(Object.assign(new Error("ENOSPC: no space left on device, write"), { code: "ENOSPC", syscall: "write" })), DISCO_CHEIO);
  });

  it("a frase que já é do app fica como está", () => {
    assert.equal(falhaDoPrograma(Object.assign(new Error("Esse bloco não existe mais."), { code: "not_found" })), "");
    assert.equal(falhaDoPrograma(new Error("O Home Assistant não respondeu.")), "");
  });

  it("nenhuma resposta do servidor leva a mensagem do erro sem passar pelo dizer", () => {
    const srv = fs.readFileSync(new URL("../cronologia/rootfs/app/server.js", import.meta.url), "utf8");
    const soltas = srv.split("\n").filter((l) => /(sendJson|this\.error)\(.*err\.message/.test(l) && !/falhaDoPrograma|err\.status === 40|instanceof (UnknownTool|ToolError)/.test(l));
    assert.deepEqual(soltas, []);
  });
});
