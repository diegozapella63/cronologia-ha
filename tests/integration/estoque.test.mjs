// Integration (1.232.0, CR-R03), «Quanto resta do remédio»: o Tenho em casa pela tela, o Tomei que desconta, o Desfazer que devolve, o nome que
// muda e a lista de compras do EconomIA (um de mentira, com a lista dele), no servidor de verdade contra o Home Assistant de mentira.
import { startStack } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const CHAVE = "k".repeat(40);
describe("CR-R03: quanto resta do remédio", () => {
  let stack;
  let c;
  let h;
  let eco;
  let fora = false; // o EconomIA que não responde
  const lista = new Set();
  const pedidos = [];
  const doEstoque = (ix, nome) => (ix.estoque || []).find((e) => e.nome === nome);
  const integracao = (de) => fs.writeFileSync(path.join(stack.dirs.share, "economia", "integracao.json"), JSON.stringify({ app: "economia", url: `http://127.0.0.1:${eco.address().port}`, ip_url: "", chave: CHAVE, compras: "/api/integracao/compras", compras_de: de }));
  const falha = (tipo, dados, re) => assert.rejects(c.call(tipo, dados), (err) => (assert.match(err.message, re), true));
  before(async () => {
    eco = http.createServer((req, res) => {
      let corpo = "";
      req.on("data", (x) => (corpo += x));
      req.on("end", () => {
        const p = corpo ? JSON.parse(corpo) : { nome: new URL(req.url, "http://x").searchParams.get("nome") };
        pedidos.push([req.method, req.headers["x-app"], req.headers.authorization, p]);
        const json = (st, o) => (res.writeHead(st, { "content-type": "application/json" }), res.end(JSON.stringify(o)));
        if (fora) return json(503, { erro: "Abra o EconomIA uma vez." });
        if (p.acao === "lista") lista.add(p.nome);
        if (p.acao === "tirar_lista") lista.delete(p.nome);
        json(200, { nome: p.nome, na_lista: lista.has(p.nome), ...(p.acao ? { texto: p.acao === "lista" ? `${p.nome} na lista Semanal.` : `${p.nome} saiu da lista.` } : {}) });
      });
    });
    await new Promise((r) => eco.listen(0, "127.0.0.1", r));
    stack = await startStack({ share: { "economia/integracao.json": { app: "economia", url: `http://127.0.0.1:${eco.address().port}`, ip_url: "", chave: CHAVE, compras: "/api/integracao/compras", compras_de: ["InventarIA"] } } });
    c = await stack.client();
    h = await stack.home(c);
  });
  after(async () => {
    if (stack) await stack.stop();
    if (eco) eco.close();
  });

  it("ninguém conta de início, e o que não é contado não vai para a lista", async () => {
    const ix = await h.wait((x) => (x.meds || []).some((m) => m.summary === "Ômega 3"), "os remédios de hoje");
    assert.deepEqual([ix.estoque, ix.compras], [[], false]);
    await falha("cronologia/estoque/lista", { nome: "Ômega 3", por: true }, /não está sendo contado/);
  });
  it("o Tenho em casa: grava, conta os dias, e o que não é número não entra", async () => {
    assert.deepEqual(await c.call("cronologia/estoque/save", { nome: "Ômega 3", quem: "Davi", tem: "5" }), { tem: 5 });
    const e = doEstoque(await h.wait((x) => doEstoque(x, "Ômega 3"), "o que há em casa"), "Ômega 3");
    assert.deepEqual([e.tem, e.un, e.uns, e.dias, e.acaba, e.quem], [5, "cápsula", "cápsulas", 4, true, "Davi"], "2 cápsulas a cada 2 dias: hoje e depois de amanhã");
    await falha("cronologia/estoque/save", { nome: "Ômega 3", quem: "Davi", tem: "umas" }, /só o número/);
    await falha("cronologia/estoque/save", { nome: "", quem: "", tem: "3" }, /remédio/i);
    await falha("cronologia/estoque/soma", { nome: "Cálcio", quem: "Aurora", n: 3 }, /não está sendo contado/);
    await falha("cronologia/estoque/soma", { nome: "Ômega 3", quem: "Davi", n: 0 }, /só o número/);
    // o EconomIA daqui aceita só o InventarIA: sem o botão na tela, e nenhum pedido sai
    await falha("cronologia/estoque/lista", { nome: "Ômega 3", por: true }, /EconomIA/);
    assert.deepEqual([h.latest.compras, pedidos], [false, []]);
  });
  it("o Tomei tira as duas cápsulas, o Desfazer devolve, e o Pular não mexe", async () => {
    const m = h.latest.meds.find((x) => x.summary === "Ômega 3");
    const marca = (tipo, dados) => c.call(tipo, { key: m.key, ...dados });
    await marca("cronologia/check/set", { done: true, kind: "remedio" });
    await h.wait((x) => doEstoque(x, "Ômega 3").tem === 3, "3 depois da dose");
    await marca("cronologia/check/set", { done: false, kind: "remedio" });
    await h.wait((x) => doEstoque(x, "Ômega 3").tem === 5, "5 de volta");
    await marca("cronologia/check/set", { skip: true });
    const ix = await h.wait((x) => x.meds.find((y) => y.key === m.key).state === "pulado", "pulada");
    assert.equal(doEstoque(ix, "Ômega 3").tem, 5);
    await marca("cronologia/check/set", { done: false, kind: "remedio" });
  });
  it("o Comprei mais soma, e o Desfazer dele tira", async () => {
    assert.deepEqual(await c.call("cronologia/estoque/soma", { nome: "Ômega 3", quem: "Davi", n: 60 }), { tem: 65 });
    assert.deepEqual(await c.call("cronologia/estoque/soma", { nome: "Ômega 3", quem: "Davi", n: -60 }), { tem: 5 });
  });
  it("com o CronologIA aceito no EconomIA: põe na lista, mostra e tira, e só o nome sai", async () => {
    integracao(["InventarIA", "CronologIA"]);
    const r = await c.call("cronologia/estoque/lista", { nome: "Ômega 3", por: true });
    assert.deepEqual(r, { na_lista: true, texto: "Ômega 3 na lista Semanal." });
    await h.wait((x) => x.compras && doEstoque(x, "Ômega 3").na_lista, "na lista, no índice");
    assert.deepEqual(pedidos.filter((x) => x[0] === "POST"), [["POST", "CronologIA", `Bearer ${CHAVE}`, { nome: "Ômega 3", acao: "lista" }]]);
    assert.equal((await c.call("cronologia/estoque/lista", { nome: "Ômega 3", por: false })).na_lista, false);
    await h.wait((x) => !doEstoque(x, "Ômega 3").na_lista, "fora da lista");
    await c.call("cronologia/estoque/lista", { nome: "Ômega 3", por: true, desfazer: true }); // o Desfazer do Tirar
    assert.deepEqual(pedidos.at(-1)[3], { nome: "Ômega 3", acao: "lista", desfazer: true });
    await c.call("cronologia/estoque/lista", { nome: "Ômega 3", por: false });
    fora = true;
    await falha("cronologia/estoque/lista", { nome: "Ômega 3", por: true }, /EconomIA/);
    fora = false;
  });
  it("o remédio que muda de nome leva o que há em casa; reaberto, tudo continua", async () => {
    const ev = (await stack.events("calendar.remedios", 0, 3)).find((y) => y.summary === "Ômega 3");
    await c.call("calendar/event/update", { entity_id: "calendar.remedios", uid: ev.uid, event: { summary: "Ômega 3 forte", description: ev.description, start: ev.start, end: ev.end, rrule: ev.rrule } });
    const ix = await h.wait((y) => doEstoque(y, "Ômega 3 forte"), "com o nome novo");
    assert.equal(doEstoque(ix, "Ômega 3 forte").tem, 5);
    assert.equal(doEstoque(ix, "Ômega 3"), undefined);
    await stack.reabrirApp();
    c = await stack.client();
    h = await stack.home(c);
    assert.equal(doEstoque(await h.wait((y) => doEstoque(y, "Ômega 3 forte"), "depois de reabrir"), "Ômega 3 forte").tem, 5);
  });
  it("sem o número, para de contar", async () => {
    assert.deepEqual(await c.call("cronologia/estoque/save", { nome: "Ômega 3 forte", quem: "Davi", tem: "" }), { tem: null });
    await h.wait((x) => !(x.estoque || []).length, "ninguém conta");
  });
});
