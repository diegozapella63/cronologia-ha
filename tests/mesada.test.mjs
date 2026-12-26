// lib/mesada.js (1.240.0): a mesada pelos pontos: os valores de cada pessoa, a conta do período, o que vai para o cofrinho do
// GerencIA quando o placar fecha (uma vez só, mesmo que ele esteja fechado na hora) e o que a tela mostra. Pessoas inventadas.
import { at, makeLog, tmpDir, flushPromises } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { mesadaLimpa, filaLimpa, valorDe } from "../cronologia/rootfs/app/lib/mesada.js";
import { scoreSettings } from "../cronologia/rootfs/app/lib/score.js";

const NOW = at(2026, 11, 2, 14, 0).getTime(); // segunda
const PASSADA = { key: "2026-10-26", start: "2026-10-26", end: "2026-11-02" };
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-mesada-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

const MESADA = { on: true, pessoas: { Davi: { fixo: 5, ponto: 0.5 } } };
function casa({ mesada = MESADA, ligado = true, cofrinhos = [], falha = null, score = {} } = {}) {
  const store = new Store(dir, makeLog());
  store.setApp({ gerencia_on: true, score: { enabled: true, participants: ["Davi", "Aurora"], period: "semana", mesada, ...score } });
  const log = makeLog();
  const sent = [];
  const ha = { ready: true, send: async (m) => sent.push(m), subscribe: () => ({ unsubscribe() {} }), on() {} };
  const g = { state: { ligado, contas: [], ...(cofrinhos ? { cofrinhos } : {}) }, pedidos: [], leu: 0, falha };
  g.request = async (metodo, rota, corpo) => {
    g.pedidos.push([metodo, rota, corpo]);
    if (g.falha) throw new Error(g.falha);
    return { ok: true };
  };
  g.refresh = async () => g.leu++;
  const home = new Home({ ha, store, log, rest: "", token: "", calState: () => new Map(), gerencia: g, todos: null, onChange: () => {} });
  home.persons.set("person.davi", { id: "person.davi", name: "Davi", user_id: "u", trackers: ["device_tracker.pixel_8"] });
  home.targets = new Set(["mobile_app_pixel_8"]);
  const pontos = (who, points, quando) => store.addPoints({ key: `k${Math.random()}`, who, points, title: "t", kind: "extra", at: quando.toISOString() });
  return { store, home, g, sent, log, pontos };
}

describe("mesada: o que se guarda", () => {
  it("só quem participa e só valores que contam", () => {
    assert.equal(mesadaLimpa(null, ["Davi"]), null);
    assert.equal(mesadaLimpa({ on: false, pessoas: { Davi: { fixo: 0 } } }, ["Davi"]), null);
    assert.deepEqual(mesadaLimpa({ on: true }, ["Davi"]), { on: true, pessoas: {} });
    assert.deepEqual(mesadaLimpa({ on: 1, pessoas: { Davi: { fixo: "5.005", ponto: -3 }, Visita: { fixo: 9 }, Aurora: "x" } }, ["Davi", "Aurora"]), { on: true, pessoas: { Davi: { fixo: 5.01, ponto: 0 } } });
    assert.deepEqual(mesadaLimpa({ pessoas: { Davi: { fixo: 1e9, ponto: 1e9 } } }, ["Davi"]), { on: false, pessoas: { Davi: { fixo: 10000, ponto: 1000 } } });
    assert.equal("mesada" in scoreSettings({}), false);
    assert.deepEqual(scoreSettings({ score: { mesada: MESADA } }).mesada, MESADA);
  });
  it("a fila e o dia pago ficam no arquivo", () => {
    assert.deepEqual(filaLimpa("x"), []);
    const m = { ref: "a|b|Davi", pessoa: "Davi", valor: 3, nome: "Mesada", data: "2026-11-02" };
    assert.deepEqual(filaLimpa([null, { ref: "x" }, { ...m, valor: 0 }, m, { ref: "c", pessoa: "Davi", valor: 2 }]), [m, { ref: "c", pessoa: "Davi", valor: 2, nome: "Mesada", data: "" }]);
    const { store } = casa();
    store.guardarMesadas([m], "2026-11-02");
    store.guardarMesadas([m], "2026-10-01"); // de novo não repete, e o dia pago não volta
    store.flush();
    const outra = new Store(dir, makeLog());
    outra.load?.();
    assert.deepEqual([outra.data.score.mesadas, outra.data.score.mesada_ate], [[m], "2026-11-02"]);
  });
  it("a conta: o fixo, os pontos e nunca abaixo de zero", () => {
    assert.equal(valorDe({ fixo: 5, ponto: 0.5 }, 13), 11.5);
    assert.equal(valorDe({ fixo: 5, ponto: 0.5 }, -40), 0);
    assert.equal(valorDe({ fixo: 20, ponto: 0 }, 0, 0.5), 10);
  });
});

describe("mesada: quando o placar fecha", () => {
  it("vai para o cofrinho, uma vez, e o celular diz quanto", async () => {
    const { store, home, g, sent, pontos } = casa();
    store.setCurrentPeriod(PASSADA);
    pontos("Davi", 30, at(2026, 10, 28));
    pontos("Davi", 100, at(2026, 11, 2, 9)); // já é desta semana
    await home.rollover();
    await flushPromises();
    assert.deepEqual(store.data.score.history[0].mesada, { Davi: 20 });
    assert.deepEqual(g.pedidos, [["POST", "/api/integracao/cofrinho", { ref: "2026-10-26|2026-11-02|Davi", pessoa: "Davi", valor: 20, nome: "Mesada de 26 out a 1 nov", data: "2026-11-02" }]]);
    assert.equal(g.leu, 1, "lê o cofrinho de novo");
    assert.deepEqual([store.data.score.mesadas, store.data.score.mesada_ate], [[], "2026-11-02"]);
    assert.match(sent.find((m) => m.domain === "notify").service_data.message, /^Davi venceu: 30 × 0\. Mesada: Davi R\$\u00a020,00\.$/);
    await home.rollover();
    await home.mesada.enviar();
    assert.equal(g.pedidos.length, 1);
  });
  it("com o GerencIA fechado, espera e vai depois", async () => {
    const { store, home, g, log, pontos } = casa({ falha: "O GerencIA não respondeu." });
    store.setCurrentPeriod(PASSADA);
    pontos("Davi", 1, at(2026, 10, 28));
    await home.rollover();
    await flushPromises();
    await home.mesada.enviar();
    assert.equal(store.data.score.mesadas.length, 1);
    assert.equal(JSON.stringify(log).split("Mesada: O GerencIA não respondeu.").length <= 2, true, "o mesmo erro, uma vez no registro");
    g.falha = null;
    assert.equal(await home.mesada.enviar(), true);
    assert.deepEqual([store.data.score.mesadas.length, g.pedidos.at(-1)[2].valor], [0, 5.5]);
    g.state = { ligado: false };
    store.guardarMesadas([{ ref: "x", pessoa: "Davi", valor: 1, nome: "Mesada", data: "2026-11-02" }], "2026-11-02");
    assert.equal(await home.mesada.enviar(), false, "sem o GerencIA, nem tenta");
  });
  it("dois pedidos ao mesmo tempo são um só", async () => {
    const { store, home, g } = casa();
    store.guardarMesadas([{ ref: "x", pessoa: "Davi", valor: 1, nome: "Mesada", data: "2026-11-02" }], "2026-11-02");
    const [a, b] = [home.mesada.enviar(), home.mesada.enviar()];
    assert.equal(a, b);
    await a;
    assert.equal(g.pedidos.length, 1);
  });
  it("sem valor nenhum, nada vai; desligada ou sem a integração, nada se conta", async () => {
    const a = casa({ mesada: { on: true, pessoas: { Davi: { fixo: 0, ponto: 1 } } } });
    a.store.setCurrentPeriod(PASSADA);
    await a.home.rollover();
    assert.deepEqual([a.store.data.score.history[0].mesada, a.g.pedidos], [{ Davi: 0 }, []]);
    const b = casa({ mesada: { on: false, pessoas: MESADA.pessoas } });
    b.store.setCurrentPeriod(PASSADA);
    await b.home.rollover();
    assert.equal("mesada" in b.store.data.score.history[0], false);
    assert.equal(b.store.data.score.mesada_ate, null);
    b.store.setApp({ gerencia_on: false, score: { enabled: true, participants: ["Davi"], mesada: MESADA } });
    assert.deepEqual(b.home.scoreIndex(NOW).mesada_agora, []);
  });
  it("o placar passou da semana para o mês: o que já foi pago não entra de novo", () => {
    const { store, home, pontos } = casa({ mesada: { on: true, pessoas: { Davi: { fixo: 30, ponto: 1 } } }, score: { period: "mes" } });
    pontos("Davi", 7, at(2026, 11, 3));
    pontos("Davi", 4, at(2026, 11, 20));
    const nov = { start: "2026-11-01", end: "2026-12-01" };
    assert.equal(home.mesada.contas(nov)[0].valor, 41);
    store.guardarMesadas([], "2026-11-16");
    assert.deepEqual(home.mesada.contas(nov), [{ nome: "Davi", pontos: 4, valor: 19 }], "15 dos 30 dias e os pontos do dia 20");
    store.guardarMesadas([], "2026-12-05");
    assert.equal(home.mesada.contas(nov)[0].valor, 0);
    assert.equal(home.mesada.fechar({ start: "2026-12-01", end: "2027-01-01" }).Davi > 0, true);
    assert.equal(store.data.score.mesadas[0].nome, "Mesada de dezembro");
  });
});

describe("mesada: o cofrinho e a tela", () => {
  it("quem ganhou uma mesada agora já tem o cofrinho aberto", async () => {
    const { home, g } = casa({ mesada: { on: true, pessoas: { Davi: { fixo: 5 }, Aurora: { fixo: 5 } } }, cofrinhos: [{ nome: "davi", saldo: 3 }] });
    await home.mesada.mudou();
    assert.deepEqual(g.pedidos.map((p) => p[2]), [{ pessoa: "Aurora", valor: 0 }]);
    assert.equal(await home.mesada.enviar(), false);
  });
  it("o que a tela mostra: quanto já dá, o cofrinho e o que falta", () => {
    const { home, pontos } = casa({ mesada: { on: true, pessoas: { Davi: { fixo: 5, ponto: 0.5 }, Aurora: { ponto: 1 } } }, cofrinhos: [{ nome: "Davi", saldo: 33.2, quer: "Patins", custa: 180, falta: 146.8 }] });
    pontos("Davi", 3, at(2026, 11, 2, 9));
    assert.deepEqual(home.scoreIndex(NOW).mesada_agora, [{ nome: "Davi", valor: 6.5, saldo: 33.2, quer: "Patins", custa: 180, falta: 146.8 }, { nome: "Aurora", valor: 0 }]);
    const velho = casa({ cofrinhos: null });
    assert.equal(velho.home.mesada.cofrinhos(), null, "um GerencIA de antes da 1.209.0");
    assert.deepEqual(velho.home.scoreIndex(NOW).mesada_agora, [{ nome: "Davi", valor: 5 }]);
  });
});
