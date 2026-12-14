// 1.190.0 (o dono: «os feriados aparecem no calendário, e a rotina pode pular o feriado»): os feriados nacionais pela
// conta (lib/feriados.js) e pela BrasilAPI guardada em /data (lib/feriados-api.js), com uma BrasilAPI de mentira.
import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pascoa, calculados, definir, daApiAgora, doAno, feriado, diaUtil, entre, proximos } from "../cronologia/rootfs/app/lib/feriados.js";
import { FeriadosApi, daApi, anosPrecisa, TENTAR_HORAS } from "../cronologia/rootfs/app/lib/feriados-api.js";
import { tmpDir } from "./helpers.mjs";

describe("feriados pela conta", () => {
  beforeEach(() => definir({}));
  it("a Páscoa de vários anos", () => {
    const certas = { 2019: "2019-04-21", 2024: "2024-03-31", 2025: "2025-04-20", 2026: "2026-04-05", 2027: "2027-03-28", 2030: "2030-04-21", 2038: "2038-04-25" };
    for (const [a, d] of Object.entries(certas)) assert.equal(pascoa(Number(a)), d, a);
  });
  it("2026: as datas fixas e as da Páscoa, em ordem; a Consciência negra só de 2024 em diante", () => {
    const l = calculados(2026);
    assert.deepEqual(Object.keys(l), ["2026-01-01", "2026-02-16", "2026-02-17", "2026-04-03", "2026-04-05", "2026-04-21", "2026-05-01", "2026-06-04", "2026-09-07", "2026-10-12", "2026-11-02", "2026-11-15", "2026-11-20", "2026-12-25"]);
    assert.equal(l["2026-06-04"], "Corpus Christi");
    assert.equal(calculados(2026), l, "guardado");
    assert.equal(calculados(2023)["2023-11-20"], undefined);
    assert.equal(calculados(2030)["2030-04-21"], "Tiradentes", "Tiradentes vence a Páscoa no mesmo dia");
  });
  it("feriado e diaUtil, por Date ou texto; o que não é data, nada", () => {
    assert.equal(feriado("2026-11-02"), "Finados");
    assert.equal(feriado(new Date(2026, 11, 25)), "Natal");
    assert.equal(feriado("2026-11-03T10:00"), "");
    assert.equal(feriado("amanhã"), "");
    assert.equal(feriado(null), "");
    assert.equal(diaUtil("2026-11-02"), false, "Finados, segunda");
    assert.equal(diaUtil("2026-11-03"), true);
    assert.equal(diaUtil(new Date(2026, 10, 7)), false, "sábado");
    assert.equal(diaUtil(new Date(2026, 10, 8)), false, "domingo");
  });
  it("entre e proximos", () => {
    assert.deepEqual(entre("2026-12-20", "2027-01-02"), [{ data: "2026-12-25", nome: "Natal" }, { data: "2027-01-01", nome: "Confraternização mundial" }]);
    assert.deepEqual(entre("2026-12-20", "2026-12-01"), []);
    assert.deepEqual(entre("x", "2026-12-01"), []);
    assert.deepEqual(entre(undefined, undefined), []);
    assert.deepEqual(proximos("2026-11-02", 2).map((f) => f.nome), ["Finados", "Proclamação da República"]);
    assert.equal(proximos(new Date(2026, 11, 26), 1)[0].data, "2027-01-01");
    assert.equal(proximos("2026-12-26", -1).length, 0);
    assert.ok(proximos().length === 5);
  });
  it("definir: os da BrasilAPI valem no lugar da conta; o que não é uma lista de datas fica de fora", () => {
    const anos = definir({ 2026: { "2026-11-02": " Dia de Finados ", "2026-11-03": "", "2025-01-01": "Outro ano", x: "y", "2026-12-25": 5 }, 2027: [], abc: {}, 2028: null, 2029: { "2029-01-01": "Ano novo" } });
    assert.deepEqual(anos.sort(), [2026, 2029]);
    assert.deepEqual(doAno(2026), { "2026-11-02": "Dia de Finados" });
    assert.equal(feriado("2026-12-25"), "", "o ano da API manda");
    assert.equal(feriado("2027-12-25"), "Natal", "o ano sem API: a conta");
    assert.deepEqual(Object.keys(daApiAgora()).sort(), ["2026", "2029"]);
    assert.deepEqual(definir("nada"), []);
    assert.deepEqual(definir(null), []);
  });
});

// ---------------------------------------------------------------- a BrasilAPI de mentira

const LISTA = (a) => [
  { date: `${a}-01-01`, name: "Confraternização mundial", type: "national" },
  { date: `${a}-04-21`, name: "Tiradentes", type: "national" },
  { date: `${a}-05-01`, name: "Dia do trabalho", type: "national" },
  { date: `${a}-09-07`, name: "Independência do Brasil", type: "national" },
  { date: `${a}-11-02`, name: "Finados", type: "national" },
  { date: `${a}-11-02`, name: "Repetido", type: "national" },
  { date: `${a}-12-25`, name: "Natal", type: "national" },
  { date: "2001-01-01", name: "De outro ano" },
  { date: `${a}-03-03` },
  null,
];

describe("a BrasilAPI (lib/feriados-api.js)", () => {
  let srv;
  let base;
  const pedidos = [];
  let modo = "ok";
  before(async () => {
    srv = http.createServer((req, res) => {
      pedidos.push({ url: req.url, ua: req.headers["user-agent"] });
      const a = Number(req.url.split("/").pop());
      if (modo === "erro" || (modo === "so2026" && a !== 2026)) return res.writeHead(500).end("{}");
      if (modo === "curta") return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(LISTA(a).slice(0, 2)));
      if (modo === "objeto") return res.writeHead(200, { "content-type": "application/json" }).end("{}");
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(LISTA(a)));
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${srv.address().port}/api`;
  });
  after(() => srv.close());
  beforeEach(() => {
    pedidos.length = 0;
    modo = "ok";
    definir({});
  });
  const pasta = () => tmpDir("cronologia-fer-");
  const logs = () => {
    const l = { info: [], warn: [] };
    return { l, log: { info: (m) => l.info.push(m), warn: (m) => l.warn.push(m) } };
  };

  it("daApi: o ano pedido, sem repetidos nem outros anos, com o nome do app no pedido", async () => {
    const l = await daApi(2026, { base, app: "Teste" });
    assert.deepEqual(Object.keys(l), ["2026-01-01", "2026-04-21", "2026-05-01", "2026-09-07", "2026-11-02", "2026-12-25"]);
    assert.equal(l["2026-11-02"], "Finados");
    assert.equal(pedidos[0].url, "/api/feriados/v1/2026");
    assert.match(pedidos[0].ua, /^Teste\/1\.0/);
    modo = "erro";
    await assert.rejects(daApi(2026, { base }), /BrasilAPI: 500/);
    modo = "curta";
    await assert.rejects(daApi(2026, { base }), /não trouxe/);
    modo = "objeto";
    await assert.rejects(daApi(2026, { base }), /não trouxe/);
  });
  it("anosPrecisa: o ano de hoje e, em dezembro, o que vem", () => {
    assert.deepEqual(anosPrecisa(new Date(2026, 10, 2)), [2026]);
    assert.deepEqual(anosPrecisa(new Date(2026, 11, 13)), [2026, 2027]);
    assert.ok(anosPrecisa().length >= 1);
  });
  it("atualizar: busca os anos que faltam uma vez, grava em /data e põe na conta; de novo, nada", async () => {
    const dir = pasta();
    const { l, log } = logs();
    const f = new FeriadosApi({ dir, log, base });
    assert.deepEqual(await f.atualizar(new Date(2026, 11, 13)), [2026, 2027]);
    assert.equal(feriado("2026-12-25"), "Natal");
    assert.equal(feriado("2026-11-20"), "", "o ano veio da API (de mentira, sem a Consciência negra)");
    assert.deepEqual(Object.keys(f.paraTela(new Date(2026, 11, 13))), ["2026", "2027"]);
    assert.match(l.info[0], /2026, 2027/);
    const c = JSON.parse(fs.readFileSync(path.join(dir, "feriados.json"), "utf8"));
    assert.ok(c.buscado_em && !c.falhou_em);
    assert.deepEqual(await f.atualizar(new Date(2026, 11, 13)), []);
    assert.equal(pedidos.length, 2, "um pedido por ano");
    // o app reiniciado lê o que guardou
    definir({});
    assert.deepEqual(new FeriadosApi({ dir, base }).carregar().sort(), [2026, 2027]);
  });
  it("falhou: segue com a conta, espera TENTAR_HORAS e guarda o que veio; uma busca de cada vez", async () => {
    const dir = pasta();
    const { l, log } = logs();
    const f = new FeriadosApi({ dir, log, base });
    modo = "so2026";
    const [a, b] = [f.atualizar(new Date(2026, 11, 13)), f.atualizar(new Date(2026, 11, 13))];
    assert.equal(a, b, "a mesma busca");
    assert.deepEqual(await a, [2026]);
    assert.match(l.warn[0], /Feriados de 2027: BrasilAPI: 500/);
    assert.equal(feriado("2027-12-25"), "Natal", "2027 pela conta");
    modo = "ok";
    assert.deepEqual(await f.atualizar(new Date(2026, 11, 13)), [], "esperando");
    const c = JSON.parse(fs.readFileSync(path.join(dir, "feriados.json"), "utf8"));
    c.falhou_em = new Date(Date.now() - (TENTAR_HORAS + 1) * 3600000).toISOString();
    fs.writeFileSync(path.join(dir, "feriados.json"), JSON.stringify(c));
    assert.deepEqual(await f.atualizar(new Date(2026, 11, 13)), [2027]);
    assert.equal(l.info.length, 2);
  });
  it("o arquivo estragado ou de outro formato: como vazio; guarda só os últimos 6 anos", async () => {
    const dir = pasta();
    const arq = path.join(dir, "feriados.json");
    const f = new FeriadosApi({ dir, base });
    fs.writeFileSync(arq, "{nada");
    assert.deepEqual(f.ler(), {});
    fs.writeFileSync(arq, "[1]");
    assert.deepEqual(f.ler(), {});
    assert.deepEqual(f.carregar(), []);
    fs.writeFileSync(arq, JSON.stringify({ anos: [1, 2] }));
    assert.deepEqual(await f.atualizar(new Date(2026, 5, 1)), [2026]);
    const velhos = Object.fromEntries([2018, 2019, 2020, 2021, 2022, 2023, 2024].map((a) => [a, { [`${a}-01-01`]: "Ano novo" }]));
    fs.writeFileSync(arq, JSON.stringify({ anos: { ...velhos, 2026: {} } }));
    await f.atualizar(new Date(2026, 5, 1));
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(arq, "utf8")).anos), ["2020", "2021", "2022", "2023", "2024", "2026"]);
    assert.ok(new FeriadosApi({ dir }).base.startsWith("http"), "a BrasilAPI de verdade, sem base");
  });
});
