// 1.238.0 (CR-N02): a Hora de sair (lib/sair.js, lib/hora-de-sair.js): o celular avisa quando sair para um compromisso com Local, com
// o trânsito que o EconomIA pergunta ao Google. Com um EconomIA e um Home Assistant de mentira e o relógio parado. Tudo inventado.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { HoraDeSair, Rotas, NAO_SAIR, duracao } from "../cronologia/rootfs/app/lib/hora-de-sair.js";
import { chegarPedido, chegarTexto, cleanChegar, podeSair } from "../cronologia/rootfs/app/lib/sair.js";

const MIN = 60000;
const NOW = at(2026, 11, 2, 8, 0).getTime();
const [ANA, GOOGLE] = ["calendar.ana", "calendar.google_ana"];
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-sair-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});
const as = (h, m = 0, d = 2) => `2026-11-${String(d).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00-03:00`;
const hora = (h, m = 0) => at(2026, 11, 2, h, m).getTime();
const dentista = (extra = {}) => ({ uid: "dent", summary: "Dentista", start: as(15), end: as(16), location: "Clínica Boa Vista", ...extra });

/** O EconomIA de mentira: responde os minutos da vez (o último vale para as seguintes); um texto é o erro. */
function casa({ eventos = [dentista()], minutos = [35], voos = [], app = {}, tem = true } = {}) {
  const store = new Store(dir, makeLog());
  store.setApp({ sair_on: true, ...app });
  const sent = [];
  const ha = { ready: true, sent, falha: null, subscribe: () => ({ unsubscribe() {} }), on() {} };
  ha.send = async (msg) => (sent.push(msg), ha.falha && ha.falha(msg) ? Promise.reject(new Error("sem rede")) : null);
  const nomes = { [ANA]: "Ana", [GOOGLE]: "Trabalho" };
  const estados = new Map(Object.keys(nomes).map((id) => [id, { state: "off", attributes: { friendly_name: nomes[id], supported_features: 7 } }]));
  const log = makeLog();
  const home = new Home({ ha, store, log, rest: "http://ha/api", token: "", calState: () => estados, calReg: () => ({ [GOOGLE]: { platform: "google" }, [ANA]: { platform: "local_calendar" } }), gerencia: { state: { ligado: false } }, todos: null, onChange: () => {} });
  for (const id of Object.keys(nomes)) home.tracked.set(id, { sub: null, poll: null, events: id === ANA ? eventos : [], day: "2026-11-02", lido: true });
  home.persons.set("person.ana", { id: "person.ana", name: "Ana", trackers: ["device_tracker.cel_ana"] });
  home.targets = new Set(["mobile_app_cel_ana"]);
  const pedidos = [];
  const sair = home.sair;
  sair.voos = () => voos;
  sair.rotas = {
    info: () => (tem ? {} : null),
    viagem: async (local, { sair: quando }) => {
      pedidos.push([local, quando]);
      const m = minutos.length > 1 ? minutos.shift() : minutos[0];
      if (typeof m === "string") throw new Error(m);
      return { lugar: "Clínica Boa Vista", endereco: "Rua das Flores, 120", lat: 1, lon: 2, minutos: m, sem_transito: 20, km: 12 };
    },
  };
  home.rebuild();
  const avisos = () => sent.filter((m) => m.domain === "notify").map((m) => m.service_data);
  /** O relógio anda de 20 em 20 segundos, com o tick de cada volta. */
  const ate = async (fim) => {
    while (Date.now() < fim) {
      mock.timers.setTime(Math.min(fim, Date.now() + 20000));
      await sair.tick(Date.now());
    }
  };
  return { store, home, ha, log, sair, pedidos, avisos, ate, minutos };
}
const titulo = (a) => String(a.title || a.message).replace("CronologIA · ", "");

describe("lib/sair.js", () => {
  it("o que serve, em palavras e no pedido do CorrerIA", () => {
    assert.deepEqual([0, 10, 720, 721, -1, 1.5, "10", null].map(cleanChegar), [0, 10, 720, null, null, null, null, null]);
    assert.deepEqual([0, 10, 120].map(chegarTexto), ["na hora", "10 minutos antes", "2 horas antes"]);
    assert.deepEqual(["na hora", "Na Hora", "10 minutos antes", "2 horas", "nao"].map(chegarPedido), [0, 0, 10, 120, null]);
    for (const v of ["", "no dia", "2 dias", "logo"]) assert.equal(chegarPedido(v), undefined, v);
    assert.deepEqual([{ location: "Clínica" }, { location: "Clínica", allDay: true }, { location: " " }, { location: "https://meet.google.com/abc" }, {}].map(podeSair), [true, false, false, false, false]);
    assert.deepEqual([1, 35, 60, 95].map(duracao), ["1 minuto", "35 minutos", "1 h", "1 h 35 min"]);
  });
});

describe("a hora de sair", () => {
  it("meia hora antes, a contagem na tela bloqueada; na hora, o aviso com o mapa, e a contagem sai", async () => {
    const { sair, avisos, ate, pedidos, home, store } = casa();
    sair.guarda(ANA, "dent", 0);
    await ate(hora(13, 54));
    assert.deepEqual(avisos(), [], "sai às 14:25: a contagem começa às 13:55");
    assert.equal(pedidos[0][1], hora(14, 15), "a primeira pergunta supõe 45 minutos");
    assert.deepEqual(home.sair.indice(), { tem: true, de: { [`${ANA}|dent`]: 0 }, agora: { [`${ANA}|dent|${as(15)}`]: { sai: hora(14, 25), min: 35 } } });
    await ate(hora(13, 55));
    const [vivo] = avisos();
    assert.deepEqual([titulo(vivo), vivo.message], ["🚗 Saia às 14:25: Dentista", "35 minutos até Clínica Boa Vista"]);
    assert.deepEqual([vivo.data.live_update, vivo.data.chronometer, vivo.data.when, vivo.data.silent], [true, true, hora(14, 25) / 1000, undefined]);
    assert.match(vivo.data.tag, /^cronologia-saindo-\w+$/);
    await ate(hora(14, 26));
    const [, sai, limpa, ...mais] = avisos();
    assert.deepEqual([titulo(sai), sai.message], ["🚗 Hora de sair: Dentista", "35 minutos até Clínica Boa Vista, para chegar às 15:00."]);
    assert.deepEqual(sai.data.actions, [{ action: "URI", title: "Abrir o mapa", uri: "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=Cl%C3%ADnica%20Boa%20Vista%2C%20Rua%20das%20Flores%2C%20120" }]);
    assert.deepEqual(limpa, { message: "clear_notification", data: { tag: vivo.data.tag } });
    await ate(hora(15, 5));
    assert.deepEqual(mais, []);
    assert.equal(avisos().length, 3, "uma vez só");
    assert.ok(pedidos.length <= 10, `${pedidos.length} consultas`);
    assert.deepEqual(Object.keys(store.data.sent), [`sair|${ANA}|dent|${as(15)}|${hora(15)}`]);
  });

  it("chegar antes, o trânsito que muda (calado; 5 minutos a mais tocam) e o voo com o portão", async () => {
    const voos = [
      { codigo: "LA3021", data: "2026-11-02", status: { partida_prev: "2026-11-02 17:00", partida_est: "2026-11-02 17:20", terminal_partida: "2", portao_partida: "214" } },
      { codigo: "G31000", data: "2026-11-02", status: { partida_prev: "2026-11-02 08:00" } },
      { codigo: "AD2000", data: "2026-11-03", status: null },
    ];
    const { sair, avisos, ate, minutos } = casa({ eventos: [dentista({ summary: "Aeroporto", location: "Aeroporto" })], voos });
    sair.guarda(ANA, "dent", 10);
    await ate(hora(13, 50));
    assert.deepEqual([titulo(avisos()[0]), avisos()[0].message], ["🚗 Saia às 14:15: Aeroporto", "35 minutos até Clínica Boa Vista · Voo LA3021 às 17:20, terminal 2, portão 214"]);
    minutos.splice(0, 9, 38);
    await ate(hora(14, 5));
    const calado = avisos().at(-1);
    assert.deepEqual([titulo(calado), calado.data.silent, calado.data.alert_once, calado.data.push["interruption-level"]], ["🚗 Saia às 14:12: Aeroporto", true, true, "passive"]);
    minutos.splice(0, 9, 44);
    voos[0].status.portao_partida = "";
    await ate(hora(14, 8));
    const [alto, limpa] = avisos().slice(-2);
    assert.match(alto.message, /^44 minutos até Clínica Boa Vista, para chegar às 14:50\. Voo LA3021 às 17:20, terminal 2\.$/);
    assert.equal(limpa.message, "clear_notification");
  });

  it("o trânsito piora 5 minutos com tempo sobrando: toca de novo", async () => {
    const { sair, avisos, ate, minutos } = casa({ minutos: [35] });
    sair.guarda(ANA, "dent", 0);
    await ate(hora(13, 56));
    minutos.splice(0, 9, 43);
    await ate(hora(14, 12));
    const a = avisos().at(-1);
    assert.deepEqual([titulo(a), a.data.silent], ["🚗 Saia às 14:17: Dentista", undefined]);
  });

  it("sem o trânsito até uma hora antes, um aviso diz; e o registro, uma vez", async () => {
    const { sair, avisos, ate, log, pedidos } = casa({ minutos: ["O Google não achou este lugar."] });
    sair.guarda(ANA, "dent", 0);
    await ate(hora(14, 30));
    assert.deepEqual(avisos().map((a) => [titulo(a), a.message]), [["📅 Dentista", "Não consegui ver o trânsito até lá. Hoje às 15:00 · Clínica Boa Vista"]]);
    assert.equal(log.lines.filter((l) => /Hora de sair para «Dentista»/.test(l.join ? l.join(" ") : l)).length, 1);
    assert.ok(pedidos.length <= 10);
  });

  it("mudou o horário ou perdeu o aviso com a contagem na tela: ela sai; feito, férias, desligada e sem EconomIA: nada", async () => {
    const c = casa();
    c.sair.guarda(ANA, "dent", 0);
    await c.ate(hora(14, 0));
    assert.equal(c.avisos().length, 1);
    c.home.tracked.get(ANA).events = [dentista({ start: as(18), end: as(19) })];
    await c.ate(hora(14, 1));
    assert.equal(c.avisos().at(-1).message, "clear_notification");
    await c.ate(hora(17, 0));
    assert.equal(titulo(c.avisos().at(-1)), "🚗 Saia às 17:25: Dentista");
    c.ha.falha = (m) => m.service_data.message === "clear_notification";
    c.sair.guarda(ANA, "dent", null);
    await c.ate(hora(17, 1));
    assert.equal(c.avisos().at(-1).message, "clear_notification");
    assert.equal(c.sair.viagens.size, 0);
    for (const [app, tem] of [[{ sair_on: null }, true], [{ away: { from: "2026-11-01", to: "2026-11-05" } }, true], [{}, false]]) {
      const d = casa({ app, tem });
      d.sair.guarda(ANA, "dent", 0);
      await d.sair.tick(hora(14, 30));
      assert.deepEqual([d.avisos(), d.pedidos], [[], []], JSON.stringify(app));
    }
  });

  it("não vale no de dia todo, na reunião pela internet, num remédio nem num calendário que sumiu; vale no do Google", async () => {
    const eventos = [
      dentista({ uid: "dia", start: "2026-11-02", end: "2026-11-03" }), dentista({ uid: "web", location: "https://zoom.us/j/1" }),
      dentista({ uid: "rem", description: "[cronologia]\ntipo: remedio" }), dentista({ uid: "longe", start: as(9, 0, 9), end: as(10, 0, 9) }),
    ];
    const { sair, pedidos, home, store } = casa({ eventos });
    for (const e of eventos.filter((x) => x.uid !== "rem")) sair.guarda(ANA, e.uid, 0);
    store.data.sair["calendar.sumiu|x"] = { min: 0, em: "2026-11-01T10:00:00.000Z" };
    await sair.tick(hora(14, 0));
    assert.deepEqual(pedidos, []);
    home.tracked.get(GOOGLE).events = [dentista({ uid: "g" })];
    sair.achar = async () => `${GOOGLE}|g`;
    await sair.guardaNovo(GOOGLE, dentista(), 120);
    assert.equal(store.data.sair[`${GOOGLE}|g`].min, 120);
    await sair.tick(hora(12, 0));
    assert.equal(pedidos.length, 1);
    sair.achar = async () => Promise.reject(new Error("não achei no calendário"));
    await sair.guardaNovo(GOOGLE, dentista(), 0);
  });

  it("uma volta de cada vez; e o que fica guardado segue o evento", async () => {
    const { sair, store } = casa();
    sair.busy = true;
    await sair.tick(hora(14));
    assert.equal(sair.viagens.size, 0);
    sair.guarda(ANA, "dent", 15);
    store.seguir(new Map([[`${ANA}|dent`, { para: `${GOOGLE}|novo`, vezes: new Map() }]]));
    store.flush();
    assert.deepEqual(Object.keys(new Store(dir, makeLog()).data.sair), [`${GOOGLE}|novo`]);
    assert.deepEqual(new HoraDeSair({ store, log: makeLog(), home: {} }).tem(), false);
  });
});

describe("o EconomIA", () => {
  it("o pedido leva só o Local; o erro dele chega como veio; e a recusa diz o caminho", async () => {
    mock.timers.reset();
    const chegou = [];
    let responde = [200, { lugar: "Clínica", endereco: "Rua A", minutos: 12 }];
    const srv = http.createServer((req, res) => {
      let b = "";
      req.on("data", (x) => (b += x)).on("end", () => {
        chegou.push([req.method, req.url, req.headers["x-app"], JSON.parse(b)]);
        res.writeHead(responde[0], { "content-type": "application/json" }).end(JSON.stringify(responde[1]));
      });
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    try {
      const rotas = new Rotas({ shareDir: dir, log: makeLog() });
      await assert.rejects(rotas.viagem("Clínica"), { message: NAO_SAIR });
      fs.mkdirSync(path.join(dir, "economia"));
      const grava = (mais) => fs.writeFileSync(path.join(dir, "economia", "integracao.json"), JSON.stringify({ url: `http://127.0.0.1:${srv.address().port}`, chave: "k".repeat(40), compras: "/api/integracao/compras", compras_de: [], ...mais }));
      grava({});
      assert.equal(rotas.info(), null);
      grava({ sair: "/api/integracao/sair" });
      assert.equal((await rotas.viagem(" Clínica \n Boa Vista ", { sair: NOW + 500 })).minutos, 12);
      await rotas.viagem("Clínica", { soLugar: true });
      assert.deepEqual(chegou, [["POST", "/api/integracao/sair", "CronologIA", { local: "Clínica Boa Vista", sair_em: NOW / 1000 + 1 }], ["POST", "/api/integracao/sair", "CronologIA", { local: "Clínica", so_lugar: true }]]);
      responde = [400, { erro: "O Google não achou este lugar." }];
      await assert.rejects(rotas.viagem("xx"), { message: "O Google não achou este lugar." });
      responde = [401, { erro: "não" }];
      await assert.rejects(rotas.viagem("xx"), { message: NAO_SAIR });
    } finally {
      srv.closeAllConnections();
      srv.close();
    }
  });
});
