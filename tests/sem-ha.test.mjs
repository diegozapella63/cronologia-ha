// O app sem o Home Assistant (lib/ha.js, igual nos três apps em Lit): o pedido de uma tela desiste em 8 s com uma frase
// clara, o trabalho do app espera o quanto for, e as telas abertas ouvem quando ele cai e quando volta. Antes, a tarefa
// concluída sem ele sumia da lista e ninguém dizia nada. O mesmo arquivo nos três.
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { EventEmitter } from "node:events";

const nome = ["resolvia", "cronologia", "memoria"].find((a) => existsSync(new URL(`../${a}/rootfs/app/server.js`, import.meta.url)));
const { HAClient, HA_FORA, ESPERA_DA_TELA, pedidoDaTela } = await import(`../${nome}/rootfs/app/lib/ha.js`);

afterEach(() => mock.timers.reset());
const respiro = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

/** O cliente com uma conexão de mentira: liga() (o Home Assistant responde) e cai(). */
function cliente({ ligado = true } = {}) {
  mock.timers.enable({ apis: ["setTimeout"] });
  const avisos = [];
  const c = new HAClient("ws://ha/api/websocket", "tok", { info() {}, error() {}, debug() {}, warn: (m) => avisos.push(m) });
  c._scheduleReconnect = () => {};
  const liga = () => {
    c.ws = { send: (t) => idas.push(JSON.parse(t)), close: () => c._onClose() };
    c._onMessage({ type: "auth_ok", ha_version: "2026.12.1" });
  };
  const idas = [];
  if (ligado) liga();
  return { c, avisos, idas, liga, cai: () => c._onClose(), tipos: () => idas.map((m) => m.type) };
}

/** Uma tela aberta: o websocket dela, com o que ouviu. */
class Tela extends EventEmitter {
  ouviu = [];
  send(texto) {
    this.ouviu.push(JSON.parse(texto));
  }
}

describe("sem o Home Assistant: o pedido de uma tela", () => {
  it("desiste em 8 s com a frase para a pessoa e não vai depois; o trabalho do app espera ele voltar", async () => {
    const { c, liga, tipos } = cliente({ ligado: false });
    let falha = null;
    pedidoDaTela(() => c.send({ type: "concluir" })).catch((err) => (falha = err));
    c.send({ type: "trabalho" });
    await respiro();
    mock.timers.tick(ESPERA_DA_TELA - 1);
    await respiro();
    assert.equal(falha, null);
    mock.timers.tick(1);
    await respiro();
    assert.deepEqual([falha.code, falha.message], ["ha_fora", HA_FORA]);
    assert.equal(HA_FORA, "O Home Assistant não respondeu. Espere um pouco e tente de novo.");
    mock.timers.tick(3600000);
    liga();
    await respiro();
    assert.deepEqual(tipos(), ["trabalho"], "o que a tela ouviu como falha não vai depois");
  });

  it("uma queda curta não se nota: o pedido vai quando ele volta", async () => {
    const { c, cai, liga, tipos, idas } = cliente();
    cai();
    const p = pedidoDaTela(() => c.send({ type: "adicionar" }));
    await respiro();
    mock.timers.tick(3000);
    liga();
    await respiro();
    assert.deepEqual(tipos(), ["adicionar"]);
    c._onMessage({ id: idas[0].id, type: "result", success: true, result: "ok" });
    assert.equal(await p, "ok");
    mock.timers.tick(ESPERA_DA_TELA); // o limite que não venceu não recusa mais nada
  });

  it("o que segue por trás depois da resposta espera como o trabalho do app", async () => {
    const { c, liga, tipos } = cliente({ ligado: false });
    let falha = null;
    const resposta = await pedidoDaTela(async () => {
      setTimeout(() => c.send({ type: "depois" }).catch((err) => (falha = err)), 10);
      return "salvo";
    });
    assert.equal(resposta, "salvo");
    mock.timers.tick(10);
    await respiro();
    mock.timers.tick(60000);
    await respiro();
    assert.equal(falha, null);
    liga();
    await respiro();
    assert.deepEqual(tipos(), ["depois"]);
  });

  it("a abertura da tela espera o quanto for (0); um limite pedido vale também fora de um pedido", async () => {
    const { c, liga } = cliente({ ligado: false });
    let abriu = false;
    pedidoDaTela(() => c.whenReady(0)).then(() => (abriu = true));
    const importar = c.whenReady(ESPERA_DA_TELA);
    mock.timers.tick(ESPERA_DA_TELA);
    await assert.rejects(importar, { code: "ha_fora", message: HA_FORA });
    mock.timers.tick(600000);
    await respiro();
    assert.equal(abriu, false);
    liga();
    await respiro();
    assert.equal(abriu, true);
    await c.whenReady(1);
  });

  it("sem resposta no tempo e com a conexão perdida: a mesma frase; o que foi pedido fica no registro", async () => {
    const { c, avisos, cai } = cliente();
    const lento = c.sendNow({ type: "lento" }, 5000);
    mock.timers.tick(5000);
    await assert.rejects(lento, { code: "timeout", message: HA_FORA });
    assert.match(avisos[0], /\(lento\)/);
    const perdido = c.sendNow({ type: "x" });
    cai();
    await assert.rejects(perdido, { code: "disconnected", message: HA_FORA });
    await assert.rejects(c.sendNow({ type: "x" }), { code: "disconnected", message: HA_FORA });
  });
});

describe("sem o Home Assistant: as telas abertas", () => {
  it("ouvem quando ele cai e quando volta; a que abre sem ele ouve na hora; a que fechou, nada", () => {
    const { c, cai, liga } = cliente();
    const ana = new Tela();
    const beto = new Tela();
    c.avisar(ana);
    c.avisar(beto);
    assert.deepEqual(ana.ouviu, [], "com ele, nada a dizer");
    cai();
    assert.deepEqual(ana.ouviu, [{ type: "ha", up: false }]);
    beto.emit("close");
    const nova = new Tela();
    c.avisar(nova);
    assert.deepEqual(nova.ouviu, [{ type: "ha", up: false }]);
    cai(); // caiu de novo antes de voltar: já foi dito
    liga();
    assert.deepEqual(ana.ouviu, [{ type: "ha", up: false }, { type: "ha", up: true }]);
    assert.deepEqual(nova.ouviu.at(-1), { type: "ha", up: true });
    assert.deepEqual(beto.ouviu, [{ type: "ha", up: false }]);
  });
});
