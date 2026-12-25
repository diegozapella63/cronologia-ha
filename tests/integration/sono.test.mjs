// Integration (1.232.0, CR-R49), «A noite»: o Google Health do Home Assistant no índice da casa, no servidor de verdade contra o Home
// Assistant de mentira (FAKE_SONO=1: a pulseira de Davi e o relógio de Aurora, com a noite de hoje inventada).
import { startStack } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

const poe = (c, prefs) => c.call("cronologia/prefs/set_app", { prefs });

describe("CR-R49: a noite de cada pessoa", () => {
  let stack;
  let c;
  let h;
  const muda = (tk, state) => fetch(`${stack.ha}/dev/sono`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ entity_id: `sensor.dev_sono_davi_${tk}`, state }) });
  const noite = (ix, quem) => ((ix.sono || {}).noites || []).find((n) => n.quem === quem);
  before(async () => {
    stack = await startStack({ fakeEnv: { FAKE_SONO: "1" } });
    c = await stack.client();
    h = await stack.home(c);
  });
  after(async () => {
    if (stack) await stack.stop();
  });

  it("desligado de início: a tela só sabe que a integração existe", async () => {
    const ix = await h.wait((x) => x.sono && x.sono.tem, "o Google Health encontrado");
    assert.deepEqual(ix.sono, { ligado: false, tem: true });
  });
  it("ligado: o aparelho de cada um pelo nome, e a noite de hoje na hora", async () => {
    await poe(c, { sono_on: true });
    const ix = await h.wait((x) => noite(x, "Davi") && noite(x, "Aurora"), "as duas noites");
    assert.deepEqual(ix.sono.aparelhos.map((a) => a.nome), ["Pulseira Davi", "Relógio da Aurora"]);
    assert.equal(ix.sono.pessoas.find((p) => p.quem === "Davi").aparelho, "dev_sono_davi");
    const davi = noite(ix, "Davi");
    assert.deepEqual([davi.dormiu, davi.profundo, davi.leve, davi.rem, davi.acordado, davi.cama, davi.batimentos, davi.variacao, davi.oxigenio, "respiracao" in davi], [440, 70, 260, 110, 15, 455, 58, 42.5, 96, false]);
    assert.match(`${davi.inicio} ${davi.fim}`, /^\d\d:\d\d \d\d:\d\d$/);
    assert.equal(noite(ix, "Aurora").dormiu, 480, "sem o total, o tempo entre as duas horas");
  });
  it("um sensor que muda chega à tela; sem a hora de acordar, a noite sai", async () => {
    await muda("sleep_asleep", "6.5");
    assert.equal(noite(await h.wait((x) => (noite(x, "Davi") || {}).dormiu === 390, "a leitura nova"), "Davi").dormiu, 390);
    await muda("sleep_end_time", "unavailable");
    await h.wait((x) => x.sono.noites.length === 1, "só a noite de Aurora");
  });
  it("cada pessoa escolhe o aparelho ou não mostra a noite dela; o que não é id de aparelho não entra", async () => {
    const r = await poe(c, { sono_de: { Aurora: false, Davi: "dev_sono_aurora", "": "x", Beto: "../nada", Mimi: 3 } });
    assert.deepEqual(r.app.sono_de, { Aurora: false, Davi: "dev_sono_aurora" });
    const ix = await h.wait((x) => noite(x, "Davi") && !noite(x, "Aurora"), "a escolha de cada um");
    assert.equal(noite(ix, "Davi").dormiu, 480);
    assert.equal("sono_de" in (await poe(c, { sono_de: {} })).app, false);
    await h.wait((x) => noite(x, "Aurora"), "de volta ao nome");
  });
  it("reaberto, lê de novo; desligado, nenhum número fica", async () => {
    await stack.reabrirApp();
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => noite(x, "Aurora"), "a noite depois de reabrir");
    await poe(c, { sono_on: false });
    const ix = await h.wait((x) => x.sono && !x.sono.ligado, "desligado");
    assert.deepEqual(ix.sono, { ligado: false, tem: true });
    assert.equal("sono_on" in (await c.call("cronologia/bootstrap")).prefs.app, false);
  });
});

describe("CR-R49: sem o Google Health no Home Assistant", () => {
  it("nem o cartão das Integrações tem o que mostrar", async () => {
    const stack = await startStack();
    try {
      const h = await stack.home(await stack.client());
      const ix = await h.wait((x) => x.sono && x.tracked.length, "o índice");
      assert.deepEqual(ix.sono, { ligado: false, tem: false });
    } finally {
      await stack.stop();
    }
  });
});
