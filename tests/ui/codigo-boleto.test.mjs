// tests/ui: 1.239.0, o Copiar código do boleto e do Pix nas Contas a pagar e na ficha da conta: só o que o GerencIA manda e falta
// pagar; o aviso do que não bate; sem a área de transferência, o campo escondido. Códigos, nomes e valores inventados.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { text, render, fakeApi, hostOf } from "../_lit.mjs";
import { ModelsMixin } from "../../frontend/src/models.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";

const COD = "0019" + "1".repeat(43);
const conta = (mais) => ({ id: "l1", tipo: "conta", descricao: "Curso de violão", valor: 120, vencimento: "2026-11-12", pago: false, categoria: "Lazer", conta: "", ...mais });
class App extends hostOf(ModelsMixin, RewardsMixin) {
  constructor(c) {
    super(fakeApi());
    this._home = { meds: [], routines: [], bills: [], maint: [], checks: {}, people: [], caregivers: [], gerencia: { ligado: true, contas: [c] }, score: null };
    this._app_ = {};
    this._now = at(2026, 11, 11, 9).getTime();
    this._form = { b: { id: c.id, source: "gerencia", c } };
    this.avisos = [];
  }
  _showToast(t) { this.avisos.push(t); }
  _fichaHead(_ic, titulo) { return titulo; }
}
const guarda = { navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator"), window: globalThis.window, document: globalThis.document };
afterEach(() => {
  if (guarda.navigator) Object.defineProperty(globalThis, "navigator", guarda.navigator);
  globalThis.window = guarda.window;
  globalThis.document = guarda.document;
});
const por = (nome, value) => Object.defineProperty(globalThis, nome, { value, configurable: true, writable: true });

describe("Copiar código do boleto", () => {
  it("shows the button and the warning only for what is still to pay and has a code", () => {
    const app = new App(conta({ codigo: COD, codigo_aviso: "Confira antes de pagar: o código é de R$ 123,45." }));
    assert.match(text(app._renderBillSheet()), /Confira antes de pagar: o código é de R\$ 123,45\.[\s\S]*Copiar código/);
    assert.match(render(app._renderCodigo(app._form.b.c, "bill-cod")).html, /bill-cod/);
    const certo = text(new App(conta({ codigo: COD }))._renderBillSheet());
    assert.match(certo, /Copiar código/);
    assert.doesNotMatch(certo, /Confira/);
    for (const c of [conta(), conta({ codigo: COD, pago: true })]) assert.doesNotMatch(text(new App(c)._renderBillSheet()), /Copiar código/);
  });

  it("copies with the clipboard and, over http, with a hidden field", async () => {
    const app = new App(conta({ codigo: COD }));
    const copiou = [];
    por("window", { isSecureContext: true });
    por("navigator", { clipboard: { writeText: async (t) => copiou.push(t) } });
    await app._copiaCodigo(COD);
    let dentro = 0;
    let vai = true;
    por("window", { isSecureContext: false });
    por("document", {
      createElement: () => ({ style: {}, select() { copiou.push(this.value); }, remove() { dentro -= 1; } }),
      body: { append() { dentro += 1; } },
      execCommand: () => vai,
    });
    await app._copiaCodigo(COD);
    assert.deepEqual([copiou, dentro], [[COD, COD], 0]);
    vai = false;
    await app._copiaCodigo(COD);
    assert.deepEqual(app.avisos, ["Código copiado. Cole no app do banco.", "Código copiado. Cole no app do banco.", "Não consegui copiar. Copie o código na conta, no GerencIA."]);
  });
});
