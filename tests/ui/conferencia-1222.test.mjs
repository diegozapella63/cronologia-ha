// 1.222.0: sem nada cadastrado, as Rotinas mostram um cartão só com o primeiro passo (CR-T38).
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { text, click } from "../_lit.mjs";
import { App } from "./_h_models.mjs";

describe("1.222.0: a primeira rotina", () => {
  it("um cartão só, e o Adicionar abre a Nova rotina", () => {
    const a = new App({ home: { catalog: [] } });
    const abertos = [];
    a._openKindForm = (x) => abertos.push(x);
    const v = a._renderCatalog();
    assert.match(text(v), /Cadastre a primeira rotina( Os exemplos abrem já preenchidos\.)? Adicionar/);
    assert.doesNotMatch(text(v), /Nenhuma rotina cadastrada/);
    click(v, "Adicionar");
    assert.deepEqual(abertos, [{ kind: "rotina" }]);
  });
});
