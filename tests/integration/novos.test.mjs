// Integration (1.151.0, «Adicionar pelo CorrerIA»): with Mais › Configurações › Integrações › CorrerIA on, the
// share/cronologia/correria.json carries the `tela` (the address of the screen in the browser, from the X-Ingress-Path of
// a request through the ingress; kept in /data/tela.txt) and the `novos` (what the + of this app creates; the Tarefa only
// with a list of tasks, so not with the ResolvIA off), written again when they change. The screen can open inside a frame
// of the same origin (no X-Frame-Options, no frame-ancestors).
import { startStack, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { tmpDir } from "../helpers.mjs";

const TELA = "/api/hassio_ingress/Ana_Beto-123abc";
const TODOS = ["evento", "tarefa", "remedio", "conta", "rotina", "manutencao", "fora", "pessoa"]; // 1.209.0: Dias fora e Família (o Demérito, com o placar)
const SEM_TAREFA = TODOS.filter((t) => t !== "tarefa");

describe("1.151.0: the tela and the novos of the correria.json", () => {
  let stack;
  let c;
  const file = () => path.join(stack.dirs.share, "cronologia", "correria.json");
  const ler = () => {
    try {
      return JSON.parse(fs.readFileSync(file(), "utf8"));
    } catch {
      return null;
    }
  };
  const tipos = (j) => ((j && j.novos) || []).map((n) => n.tipo).join(",");

  before(async () => {
    // the ResolvIA on (CRONOLOGIA_DEV_INTEGRATIONS): the to-do lists of the fake Home Assistant take new tasks
    stack = await startStack({ data: { app: { correria_on: true } } });
    c = await stack.client();
  });
  after(async () => {
    if (stack) await stack.stop();
  });

  // no Windows, com a bateria inteira rodando junto, a leitura das listas do HA simulado passa de 12 s às vezes
  it("before the screen was opened: no tela; the novos in the order of the Tipo, the Tarefa once the lists are read", async () => {
    await waitFor(() => tipos(ler()) === TODOS.join(","), { what: "the novos with the Tarefa", timeout: 30000 });
    const j = ler();
    assert.equal("tela" in j, false, "never opened: no tela");
    assert.deepEqual(j.novos[0], { tipo: "evento", nome: "Compromisso", ic: "calendar-plus" });
    assert.deepEqual(Object.keys(j).slice(0, 8), ["app", "nome", "assunto", "url", "ip_url", "novos", "recursos", "chave"]);
    // 1.192.0 (a revisão: «Sim, todos»): o que está ligado, para o CorrerIA
    assert.deepEqual(j.recursos, { recompensas: false, remedios: true, manutencao: true, contas: true, feriados: true, resolvia: true, ia: true, anexos: true }, "the dev turns the ResolvIA on (1.193.0: os anexos, sempre)");
    assert.ok(!fs.existsSync(path.join(stack.dirs.data, "tela.txt")));
  });

  it("a request through the ingress: the tela in the correria.json, in the integracao.json and in /data/tela.txt", async () => {
    const res = await fetch(`${stack.url}/`, { headers: { "x-ingress-path": TELA } });
    assert.equal(res.status, 200);
    await waitFor(() => ler() && ler().tela === TELA, { what: "the tela in the correria.json" });
    assert.equal(fs.readFileSync(path.join(stack.dirs.data, "tela.txt"), "utf8"), TELA);
    const integ = JSON.parse(fs.readFileSync(path.join(stack.dirs.share, "cronologia", "integracao.json"), "utf8"));
    assert.equal(integ.tela, TELA);
    assert.deepEqual(Object.keys(ler()).slice(0, 7), ["app", "nome", "assunto", "url", "ip_url", "tela", "novos"]);
    // another path in the header (not the ingress of the Home Assistant) changes nothing
    await fetch(`${stack.url}/`, { headers: { "x-ingress-path": "/outro/caminho" } });
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(ler().tela, TELA);
  });

  it("the page opens inside a frame of the same origin: no X-Frame-Options, frame-ancestors 'self'", async () => {
    const res = await fetch(`${stack.url}/?novo=evento&janela=1`, { headers: { "x-ingress-path": TELA } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-frame-options"), null);
    assert.match(String(res.headers.get("content-security-policy") || ""), /frame-ancestors 'self'/);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("referrer-policy"), "same-origin");
    assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
    assert.match(String(res.headers.get("permissions-policy") || ""), /camera=\(self\)/);
    assert.ok((await res.text()).includes('src="./cronologia.js"'), "the page of the app (the window is drawn by it)");
  });

  it("1.176.3: /api/relatorio, /api/relatorio.pdf e estáticos com gzip/ETag respondem com segurança", async () => {
    const r1 = await fetch(`${stack.url}/api/relatorio?periodo=30d`, { headers: { "accept-encoding": "gzip" } });
    assert.equal(r1.status, 200);
    const j1 = await r1.json();
    assert.ok(j1 && j1.resumo && typeof j1.resumo.total === "number");
    const r2 = await fetch(`${stack.url}/api/relatorio?periodo=outro&inicio=2026-12-01&fim=2026-12-08&cal=calendar.nao_ha`);
    assert.equal(r2.status, 200);
    const p1 = await fetch(`${stack.url}/api/relatorio.pdf?periodo=30d&cor=%2362B5FF`);
    assert.equal(p1.status, 200);
    const pdf1 = Buffer.from(await p1.arrayBuffer());
    assert.equal(pdf1.subarray(0, 5).toString("ascii"), "%PDF-");
    const p2 = await fetch(`${stack.url}/api/relatorio.pdf?cal=calendar.nao_ha`);
    assert.equal(p2.status, 200);
    const js = await fetch(`${stack.url}/cronologia.js`, { headers: { "accept-encoding": "gzip" } });
    assert.equal(js.status, 200);
    const etag = js.headers.get("etag");
    if (etag) {
      const r304 = await fetch(`${stack.url}/cronologia.js`, { headers: { "if-none-match": etag } });
      assert.equal(r304.status, 304);
    }
  });

  it("the ResolvIA off: no list of tasks, no Tarefa; on again, it comes back", async () => {
    await c.call("cronologia/prefs/set_app", { prefs: { resolvia_on: false } });
    await waitFor(() => tipos(ler()) === SEM_TAREFA.join(","), { what: "the novos without the Tarefa", timeout: 30000 });
    assert.equal(ler().tela, TELA, "the tela stays");
    assert.equal(ler().recursos.resolvia, false, "1.192.0: the recursos follow the switch");
    // 1.192.0: the placar, the Feriados and the Usar IA, too
    await c.call("cronologia/prefs/set_app", { prefs: { score: { enabled: true, participants: ["Davi"] }, feriados: false, ai_off: true } });
    const rec = () => (ler() || {}).recursos || {};
    await waitFor(() => rec().recompensas && rec().feriados === false && rec().ia === false, { what: "the recursos of the placar, the Feriados and the IA" });
    await c.call("cronologia/prefs/set_app", { prefs: { score: { enabled: false, participants: ["Davi"] }, feriados: null, ai_off: null } });
    await waitFor(() => rec().recompensas === false && rec().feriados && rec().ia, { what: "back" });
    await c.call("cronologia/prefs/set_app", { prefs: { resolvia_on: true } });
    await waitFor(() => tipos(ler()) === TODOS.join(","), { what: "the Tarefa back", timeout: 30000 });
  });

  it("the CorrerIA off: the file goes away (the tela stays kept for the integracao.json)", async () => {
    await c.call("cronologia/prefs/set_app", { prefs: { correria_on: null } });
    await waitFor(() => !fs.existsSync(file()), { what: "the correria.json removed" });
    assert.equal(fs.readFileSync(path.join(stack.dirs.data, "tela.txt"), "utf8"), TELA);
  });
});

describe("1.151.0: after a restart, the tela kept in /data goes in the correria.json at start", () => {
  let stack;
  let dados;
  after(async () => {
    if (stack) await stack.stop();
    if (dados) fs.rmSync(dados, { recursive: true, force: true });
  });

  it("the tela.txt of before, without opening the screen again; the ResolvIA off from the start: no Tarefa", async () => {
    dados = tmpDir("cronologia-novos-");
    fs.writeFileSync(path.join(dados, "tela.txt"), `${TELA}\n`);
    fs.writeFileSync(path.join(dados, "cronologia.json"), JSON.stringify({ app: { correria_on: true, resolvia_on: false, gerencia_on: false } }));
    stack = await startStack({ env: { DATA_DIR: dados } });
    const file = path.join(stack.dirs.share, "cronologia", "correria.json");
    await waitFor(() => fs.existsSync(file), { what: "the correria.json" });
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(j.tela, TELA);
    assert.deepEqual(j.novos.map((n) => n.tipo), SEM_TAREFA);
  });
});
