// lib/voos.js e ferramentas voos/gerenciar_voo/cotas (AirLabs API v9 nas Férias).
// Dados inventados (Ana, Beto, LA3021, G31234, TST -> EXM).
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { tmpDir, makeLog, at } from "./helpers.mjs";
import { Voos, limparCodigo, limparData, horaDe, normalizarStatus, MAX_VOOS } from "../cronologia/rootfs/app/lib/voos.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Ferramentas } from "../cronologia/rootfs/app/lib/ferramentas.js";

let dir;
beforeEach(() => {
  dir = tmpDir("cronologia-voos-");
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

function fakeFetch(rotas) {
  return async (url) => {
    const u = new URL(url);
    const rota = u.pathname.split("/").pop();
    const fn = rotas[rota];
    if (!fn) return { ok: false, status: 404, json: async () => ({ error: { code: "not_found", message: "Not found" } }) };
    const r = await fn(u);
    const status = r.status ?? 200;
    return { ok: status >= 200 && status < 300, status, json: async () => r.body ?? r };
  };
}

describe("lib/voos.js — utilitários", () => {
  it("normaliza código IATA, data e hora", () => {
    assert.equal(limparCodigo(" la-3021 "), "LA3021");
    assert.equal(limparCodigo("g3 1234"), "G31234");
    assert.equal(limparCodigo("TP88"), "TP88");
    assert.equal(limparCodigo("invalido!"), "");
    assert.equal(limparCodigo(""), "");

    assert.equal(limparData("2026-12-20"), "2026-12-20");
    assert.equal(limparData("2026-02-30"), "");
    assert.equal(limparData("20/12/2026"), "");

    assert.equal(horaDe("2026-12-20 14:35"), "14:35");
    assert.equal(horaDe("2026-12-20T08:05:00Z"), "08:05");
    assert.equal(horaDe("sem hora"), "");
  });

  it("normaliza status da AirLabs (incluindo en-route e desconhecido)", () => {
    assert.equal(normalizarStatus(null), null);
    const st = normalizarStatus(
      {
        status: "en-route",
        airline_iata: "la",
        dep_iata: "tst",
        arr_iata: "exm",
        dep_time: "2026-12-20 14:00",
        dep_estimated: "2026-12-20 14:25",
        dep_terminal: "2",
        dep_gate: "14",
        dep_delayed: 25,
        arr_time: "2026-12-20 15:30",
      },
      "2026-12-20T13:00:00.000Z",
    );
    assert.equal(st.situacao, "active");
    assert.equal(st.situacao_txt, "Em voo");
    assert.equal(st.origem, "TST");
    assert.equal(st.destino, "EXM");
    assert.equal(st.atraso_min, 25);
    assert.equal(st.portao_partida, "14");

    const desc = normalizarStatus({ status: "outro", delayed: -5 });
    assert.equal(desc.situacao, "unknown");
    assert.equal(desc.atraso_min, 0);
  });
});

describe("lib/voos.js — Voos (chaves, CRUD, AirLabs e alertas)", () => {
  it("salva e apaga chave sem vazar no estado e valida CRUD", () => {
    const v = new Voos({ dir, log: makeLog() });
    assert.equal(v.estado().tem_chave, false);
    assert.equal(v.estado().cota, null);

    const e1 = v.salvarChave("chave-secreta-123");
    assert.equal(e1.tem_chave, true);
    assert.equal(e1.cota.limite, 1000);
    assert.equal(e1.cota.usadas, 0);
    assert.ok(!JSON.stringify(e1).includes("chave-secreta-123"));

    assert.throws(() => v.adicionar({ codigo: "xx", data: "2026-12-20" }), { code: "invalid_code" });
    assert.throws(() => v.adicionar({ codigo: "LA3021", data: "ruim" }), { code: "invalid_date" });

    const f1 = v.adicionar({ codigo: "la 3021", data: "2026-12-20", nota: "Ida" });
    assert.equal(f1.codigo, "LA3021");
    // duplicado atualiza nota
    const f1b = v.adicionar({ codigo: "LA3021", data: "2026-12-20", nota: "Ida manhã" });
    assert.equal(f1b.id, f1.id);
    assert.equal(f1b.nota, "Ida manhã");
    assert.equal(v.listar().length, 1);

    assert.equal(v.remover(f1.id), true);
    assert.equal(v.remover("inexistente"), false);
    assert.equal(v.remover(""), false);

    // limite máximo
    for (let i = 1; i <= MAX_VOOS; i += 1) v.adicionar({ codigo: `LA${1000 + i}`, data: "2026-12-20" });
    assert.throws(() => v.adicionar({ codigo: "LA9999", data: "2026-12-20" }), { code: "limit" });

    const e2 = v.salvarChave(null);
    assert.equal(e2.tem_chave, false);
    assert.equal(e2.cota, null);
  });

  it("testa chave e trata erros de autenticação, cota, rede e API", async () => {
    const agora = at(2026, 12, 16, 10, 0);
    let modo = "ok";
    const v = new Voos({
      dir,
      log: makeLog(),
      fetchFn: fakeFetch({
        ping: async () => {
          if (modo === "net") throw new Error("ECONNREFUSED");
          if (modo === "auth") return { status: 401, body: { error: { code: "unknown_api_key", message: "bad" } } };
          if (modo === "quota") return { status: 429, body: { error: { code: "month_limit_exceeded", message: "limit" } } };
          if (modo === "api") return { status: 500, body: { error: { code: "internal", message: "Falha interna" } } };
          return { status: 200, body: { request: { key: { limits_by_month: 1000 } }, response: { pong: true } } };
        },
      }),
    });

    assert.equal((await v.testar(agora)).ok, false);
    v.salvarChave("k-test");

    const ok = await v.testar(agora);
    assert.equal(ok.ok, true);
    assert.equal(ok.cota.usadas, 1);
    assert.equal(ok.cota.restam, 999);

    // mês seguinte zera a cota
    assert.equal(v.cota(at(2027, 1, 2, 10, 0)).usadas, 0);

    modo = "auth";
    const rAuth = await v.testar(agora);
    assert.equal(rAuth.ok, false);
    assert.match(rAuth.msg, /recusou a chave/i);

    modo = "quota";
    const rQuota = await v.testar(agora);
    assert.equal(rQuota.ok, false);
    assert.match(rQuota.msg, /limite/i);

    modo = "net";
    const rNet = await v.testar(agora);
    assert.equal(rNet.ok, false);
    assert.match(rNet.msg, /Não consegui falar/i);

    modo = "api";
    const rApi = await v.testar(agora);
    assert.equal(rApi.ok, false);
    assert.match(rApi.msg, /Falha interna/);
  });

  it("consulta /flight, faz reserva em /schedules, respeita cache e envia alertas sem repetir", async () => {
    const agora = at(2026, 12, 20, 12, 0);
    const avisos = [];
    let liveResp = {
      status: "scheduled",
      airline_iata: "LA",
      dep_iata: "TST",
      arr_iata: "EXM",
      dep_time: "2026-12-20 14:00",
      dep_estimated: "2026-12-20 14:20",
      dep_terminal: "2",
      dep_gate: "12",
      dep_delayed: 20,
    };
    let schedResp = [
      { status: "scheduled", dep_iata: "TST", arr_iata: "EXM", dep_time: "2026-12-20 18:00" },
    ];
    let falharNotify = false;
    const v = new Voos({
      dir,
      log: makeLog(),
      notify: async (t, m, tag) => {
        if (falharNotify) throw new Error("ha off");
        avisos.push({ t, m, tag });
      },
      fetchFn: fakeFetch({
        flight: async (u) => {
          const cod = u.searchParams.get("flight_iata");
          if (cod === "G31234") return { status: 404, body: { error: { code: "not_found" } } };
          if (cod === "AD9999") return { status: 404, body: { error: { code: "not_found" } } };
          return { status: 200, body: { request: { key: { limits_by_month: 1000 } }, response: liveResp } };
        },
        schedules: async (u) => {
          const cod = u.searchParams.get("flight_iata");
          if (cod === "AD9999") return { status: 200, body: { request: { key: { limits_by_month: 1000 } }, response: [] } };
          return { status: 200, body: { request: { key: { limits_by_month: 1000 } }, response: schedResp } };
        },
      }),
    });

    v.salvarChave("k-voo");
    const f1 = v.adicionar({ codigo: "LA3021", data: "2026-12-20", nota: "Ida" });
    const f2 = v.adicionar({ codigo: "G31234", data: "2026-12-20", nota: "Conexão" });
    const f3 = v.adicionar({ codigo: "TP88", data: "2026-12-30", nota: "Distante" });

    // soAtivos atualiza só f1 e f2 (dentro de ontem..amanhã), pula f3
    const r1 = await v.atualizarTodos({ soAtivos: true, agora });
    assert.equal(r1.atualizados, 2);
    assert.equal(avisos.length, 2); // atraso + portão do LA3021
    assert.match(avisos[0].t, /atrasado/i);
    assert.match(avisos[1].t, /Portão/i);

    // segunda chamada dentro de 10 min usa cache e não avisa de novo
    const rCache = await v.atualizarVoo(f1.id, { agora: at(2026, 12, 20, 12, 5) });
    assert.equal(rCache.cache, true);
    assert.equal(avisos.length, 2);

    // portão muda e voo é cancelado -> avisa só os novos
    liveResp = { ...liveResp, status: "cancelled", dep_gate: "15", dep_delayed: 20 };
    const r2 = await v.atualizarVoo(f1.id, { forcar: true, agora: at(2026, 12, 20, 12, 20) });
    assert.equal(r2.alertas.length, 2);
    assert.match(r2.alertas[0].titulo, /cancelado/i);
    assert.match(r2.alertas[1].titulo, /Mudou o portão/i);

    // voo não encontrado em nenhum endpoint devolve null
    assert.equal(await v.consultarCodigo("AD9999", { data: "2026-12-20", agora }), null);

    // falha no notify não quebra atualização
    falharNotify = true;
    liveResp = { ...liveResp, dep_gate: "20" };
    await v.atualizarVoo(f1.id, { forcar: true, agora: at(2026, 12, 20, 12, 40) });

    // voo inexistente
    await assert.rejects(() => v.atualizarVoo("v-nao-existe"), { code: "not_found" });
    // f3 continua sem status
    assert.equal(v.listar().find((x) => x.id === f3.id).status, null);
  });
});

describe("Ferramentas do CorrerIA + Home.notifyFlight", () => {
  it("expõe voos, gerenciar_voo e cotas no Ferramentas e envia notifyFlight", async () => {
    const agora = at(2026, 12, 20, 10, 0);
    const store = new Store(dir, makeLog());
    const sent = [];
    const ha = {
      ready: true,
      send: async (m) => {
        sent.push(m);
        return null;
      },
      subscribe: () => ({ unsubscribe() {} }),
    };
    const home = new Home({ store, ha, log: makeLog(), calState: () => new Map() });
    home.persons.set("person.ana", { id: "person.ana", name: "Ana", trackers: ["device_tracker.ana"] });
    home.targets.add("mobile_app_ana");

    const nSent = await home.notifyFlight("✈️ Voo LA3021", "Portão 14", "cronologia-voo-1");
    assert.equal(nSent, 1);
    assert.equal(sent[0].domain, "notify");
    assert.equal(sent[0].service, "mobile_app_ana");
    assert.match(sent[0].service_data.title, /^CronologIA · /);

    const voos = new Voos({
      dir,
      log: makeLog(),
      notify: (t, m, tag) => home.notifyFlight(t, m, tag),
      fetchFn: fakeFetch({
        flight: async () => ({
          status: 200,
          body: {
            request: { key: { limits_by_month: 1000 } },
            response: { status: "active", dep_iata: "TST", arr_iata: "EXM", dep_time: "2026-12-20 14:00", dep_gate: "9" },
          },
        }),
      }),
    });
    voos.salvarChave("k-ferr");

    const ferr = new Ferramentas({
      voos,
      store,
      home,
      gerencia: null,
      calStates: () => new Map(),
      fetchEvents: async () => [],
      createEvent: async () => {},
      updateEvent: async () => {},
      deleteEvent: async () => {},
      log: makeLog(),
    });

    const add = await ferr.chamar("gerenciar_voo", { acao: "adicionar", codigo: "LA3021", data: "2026-12-20", nota: "Ida" }, {}, agora);
    assert.match(add.texto, /LA3021/);

    const lst = JSON.parse((await ferr.chamar("voos", {}, {}, agora)).texto);
    assert.equal(lst.voos.length, 1);
    assert.equal(lst.voos[0].status.portao_partida, "9");

    const one = JSON.parse((await ferr.chamar("voos", { codigo: "LA3021" }, {}, agora)).texto);
    assert.equal(one.encontrado, true);

    const cotas = JSON.parse((await ferr.chamar("cotas", {}, {}, agora)).texto);
    assert.equal(cotas.app, "CronologIA");
    assert.equal(cotas.apis[0].nome, "AirLabs");
    assert.ok(cotas.apis[0].usadas >= 1);

    const rem = await ferr.chamar("gerenciar_voo", { acao: "remover", codigo: "LA3021" }, {}, agora);
    assert.match(rem.texto, /removido/);
    await assert.rejects(() => ferr.chamar("gerenciar_voo", { acao: "remover", codigo: "LA3021" }, {}, agora));
    await assert.rejects(() => ferr.chamar("gerenciar_voo", { acao: "outra" }, {}, agora));
    await assert.rejects(() => ferr.chamar("voos", { codigo: "xx" }, {}, agora));
    const upd = JSON.parse((await ferr.chamar("voos", { atualizar: true }, {}, agora)).texto);
    assert.equal(upd.tem_chave, true);

    // sem módulo voos: respostas limpas
    const ferrSem = new Ferramentas({
      store,
      home,
      gerencia: null,
      calStates: () => new Map(),
      fetchEvents: async () => [],
      createEvent: async () => {},
      updateEvent: async () => {},
      deleteEvent: async () => {},
      log: makeLog(),
    });
    assert.equal(JSON.parse((await ferrSem.chamar("voos", {}, {}, agora)).texto).tem_chave, false);
    assert.deepEqual(JSON.parse((await ferrSem.chamar("cotas", {}, {}, agora)).texto), { app: "CronologIA", apis: [] });
    await assert.rejects(() => ferrSem.chamar("gerenciar_voo", { acao: "adicionar", codigo: "LA3021", data: "2026-12-20" }, {}, agora));

    // atualizarTodos interrompe em erro de autenticação
    const vAuth = new Voos({
      dir,
      log: makeLog(),
      fetchFn: fakeFetch({ flight: async () => ({ status: 401, body: { error: { code: "unknown_api_key" } } }) }),
    });
    vAuth.salvarChave("k-ruim");
    vAuth.adicionar({ codigo: "LA3021", data: "2026-12-20" });
    vAuth.adicionar({ codigo: "G31234", data: "2026-12-20" });
    const rStop = await vAuth.atualizarTodos({ forcar: true, agora });
    assert.equal(rStop.atualizados, 0);
  });
});
