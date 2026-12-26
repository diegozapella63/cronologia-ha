// 1.232.0 (CR-R03), «Quanto resta do remédio», no servidor: o que se grava, o Tomei que tira, o Desfazer e o Pular que devolvem, o nome
// que muda, a lista de compras do EconomIA (um de mentira) e a ferramenta do CorrerIA. A casa é inventada.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Ferramentas, lista } from "../cronologia/rootfs/app/lib/ferramentas.js";
import { Compras, NAO_COMPARTILHA, VALE } from "../cronologia/rootfs/app/lib/compras.js";
import { occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";
import { medKey } from "../cronologia/rootfs/app/lib/medinfo.js";

const CAL = "calendar.casa";
const NOW = at(2026, 11, 2, 14, 0).getTime();
const CALCIO = medKey("Cálcio", "Ana");
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-estoque-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

const p2 = (n) => String(n).padStart(2, "0");
/** As doses de um remédio, uma por dia desde hoje. */
const doses = (uid, h, n, { nome = "Cálcio", quem = "Ana", dose = "1 comprimido", desde = 0 } = {}) =>
  Array.from({ length: n }, (_, i) => {
    const d = at(2026, 11, 2 + desde + i);
    const dia = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    return { uid, summary: nome, start: `${dia}T${p2(h)}:00:00-03:00`, end: `${dia}T${p2(h)}:15:00-03:00`, rrule: "FREQ=DAILY", recurrence_id: `${dia.replace(/-/g, "")}T${p2(h)}0000`, description: `#remédio\n${dose ? `Dose: ${dose}\n` : ""}Quem toma: ${quem}` };
  });
const chaveDe = (raw) => occurrenceKey(CAL, raw);

function casa(events) {
  const store = new Store(dir, makeLog());
  const ha = { ready: true, send: async () => null, subscribe: () => ({ unsubscribe() {} }), on: () => {} };
  const calStates = new Map([[CAL, { state: "off", attributes: { friendly_name: "Casa", supported_features: 7 } }]]);
  const home = new Home({ ha, store, log: makeLog(), rest: "http://ha/api", token: "", calState: () => calStates, gerencia: { state: { ligado: false } }, todos: null, onChange: () => {} });
  home.tracked.set(CAL, { sub: null, poll: null, events, day: "2026-11-02" });
  const linhas = () => {
    home.rebuild();
    return home.index.estoque;
  };
  const f = new Ferramentas({ store, home, gerencia: { state: { ligado: false, contas: [] } }, calStates: () => calStates, fetchEvents: async () => events, createEvent: async () => {}, updateEvent: async () => {}, deleteEvent: async () => {}, log: makeLog() });
  const pede = async (nome, args = {}) => (await f.chamar(nome, args, { pessoa: { id: "person.ana", nome: "Ana" }, cliente: "Claude" }, new Date())).texto;
  const recusa = (args, re) => assert.rejects(pede("remedio_em_casa", args), (err) => (assert.equal(err.status, 400, err.message), assert.match(err.message, re), true));
  return { store, home, linhas, pede, recusa };
}

describe("o que se grava", () => {
  it("grava, muda, tira, e o arquivo aberto de novo confere campo a campo", () => {
    const store = new Store(dir, makeLog());
    assert.equal(store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: "30", sai: "2" }).tem, 30);
    assert.equal(store.setEstoque(medKey("Zinco"), { nome: "Zinco", tem: 0 }).tem, 0, "zero vale: acabou");
    assert.throws(() => store.setEstoque("sem barra", { nome: "A", tem: 1 }), /remédio inválido/);
    assert.throws(() => store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: "muitos" }), /só o número/);
    store.flush();
    const arq = path.join(dir, "cronologia.json");
    const j = JSON.parse(fs.readFileSync(arq, "utf8"));
    j.estoque["a|b|c"] = { nome: "x", tem: 1 };
    j.estoque[medKey("Ferro")] = { nome: "Ferro", tem: "xx" };
    fs.writeFileSync(arq, JSON.stringify(j));
    const outra = new Store(dir, makeLog());
    assert.deepEqual(Object.keys(outra.allEstoque()).sort(), [CALCIO, medKey("Zinco")].sort());
    assert.equal(outra.setEstoque(CALCIO, null), null);
    assert.equal(CALCIO in outra.allEstoque(), false);
    assert.equal(outra.tiraEstoque(CALCIO, 1), null);
    assert.equal(outra.somaEstoque(CALCIO, 1), null);
  });
  it("no máximo 200: sai o que está há mais tempo sem mexer", () => {
    const store = new Store(dir, makeLog());
    for (let i = 0; i < 202; i++) {
      mock.timers.setTime(NOW + i * 1000);
      store.setEstoque(medKey(`Remédio ${i}`), { nome: `Remédio ${i}`, tem: 1 });
    }
    const nomes = Object.keys(store.allEstoque());
    assert.equal(nomes.length, 200);
    assert.ok(!nomes.includes(medKey("Remédio 1")) && nomes.includes(medKey("Remédio 2")) && nomes.includes(medKey("Remédio 201")));
  });
});

describe("o Tomei tira, o Desfazer e o Pular devolvem", () => {
  it("sem o número preenchido, nada aparece e nada muda", async () => {
    const evs = doses("manha", 8, 10);
    const { store, home, linhas } = casa(evs);
    assert.deepEqual(linhas(), []);
    assert.equal(home.index.compras, false);
    await home.check(chaveDe(evs[0]), true, "Ana", "remedio");
    assert.equal("tirou" in store.data.checks[chaveDe(evs[0])], false);
    assert.deepEqual(store.allEstoque(), {});
  });
  it("os horários do mesmo remédio dividem a caixa; a dose marcada de novo não tira outra vez", async () => {
    const [manha, noite] = [doses("manha", 8, 30), doses("noite", 20, 30)];
    const { store, home, linhas } = casa([...manha, ...noite]);
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 10 });
    assert.deepEqual(linhas().map((e) => [e.nome, e.quem, e.tem, e.dias, e.acaba, e.uns]), [["Cálcio", "Ana", 10, 5, true, "comprimidos"]]);
    const [k1, k2] = [chaveDe(manha[0]), chaveDe(noite[0])];
    await home.check(k1, true, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 9);
    assert.deepEqual(store.data.checks[k1].tirou, { chave: CALCIO, n: 1 });
    await home.check(k1, true, "Beto", "remedio");
    assert.equal(linhas()[0].tem, 9, "outra pessoa marcou a mesma dose");
    await home.check(k2, true, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 8);
    await home.check(k1, false, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 9, "o Desfazer devolve");
    // o Pular de uma tomada devolve; pular de novo, ou desfazer o Pular, não mexe
    await home.skip(k2, "Ana");
    assert.equal(linhas()[0].tem, 10);
    await home.skip(k2, "Ana");
    await home.check(k2, false, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 10);
    // a pulada que a pessoa tomou depois tira
    await home.skip(k2, "Ana");
    await home.check(k2, true, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 9);
  });
  it("não passa de zero, e o Desfazer devolve só o que saiu; a que já estava tomada antes de contar não devolve nada", async () => {
    const evs = doses("manha", 8, 10, { dose: "2 comprimidos" });
    const { store, home, linhas } = casa(evs);
    const k = chaveDe(evs[0]);
    await home.check(k, true, "Ana", "remedio");
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 1 });
    await home.check(k, false, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 1);
    await home.check(k, true, "Ana", "remedio");
    assert.deepEqual([linhas()[0].tem, store.data.checks[k].tirou.n], [0, 1]);
    await home.check(k, false, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 1);
    // sem nada em casa, o Tomei não tira, e o Desfazer não inventa
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 0 });
    await home.check(k, true, "Ana", "remedio");
    await home.check(k, false, "Ana", "remedio");
    assert.equal(linhas()[0].tem, 0);
  });
  it("a dose sem quantidade tira o que a pessoa escreveu; parar de contar com uma dose marcada não quebra o Desfazer", async () => {
    const evs = doses("manha", 8, 10, { dose: "50 mg" });
    const { store, home, linhas } = casa(evs);
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 10, sai: 2 });
    await home.check(chaveDe(evs[0]), true, "Ana", "remedio");
    assert.deepEqual(linhas().map((e) => [e.tem, e.sai, e.dias]), [[8, 2, 5]]);
    store.setEstoque(CALCIO, null);
    await home.check(chaveDe(evs[0]), false, "Ana", "remedio");
    assert.deepEqual(store.allEstoque(), {});
  });
});

describe("o remédio que muda de nome ou de pessoa", () => {
  const novo = (summary, quem) => ({ summary, description: `#remédio\nDose: 1 comprimido\nQuem toma: ${quem}` });
  it("o que há em casa vai junto, e a dose já marcada devolve para o nome novo", async () => {
    const evs = doses("manha", 8, 10);
    const { store, home } = casa(evs);
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 10 });
    const k = chaveDe(evs[0]);
    await home.check(k, true, "Ana", "remedio");
    const para = medKey("Cálcio D", "Beto");
    home.remedioMudou(evs[0], novo("Cálcio D", "Beto"), "manha");
    assert.deepEqual(Object.entries(store.allEstoque()).map(([c, e]) => [c, e.nome, e.quem, e.tem]), [[para, "Cálcio D", "Beto", 9]]);
    await home.check(k, false, "Ana", "remedio");
    assert.equal(store.allEstoque()[para].tem, 10);
  });
  it("fica com o de antes quando outro horário ainda tem esse nome; e nada muda no que não é remédio ou não é contado", () => {
    const evs = [...doses("manha", 8, 10), ...doses("noite", 20, 10)];
    const { store, home } = casa(evs);
    home.remedioMudou(evs[0], novo("Cálcio D", "Ana"), "manha");
    assert.deepEqual(store.allEstoque(), {});
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 10 });
    home.remedioMudou(evs[0], novo("Cálcio D", "Ana"), "manha");
    home.remedioMudou(evs[0], novo("CALCIO", "ana"), "manha");
    home.remedioMudou(evs[0], { summary: "Cálcio", description: "#rotina" }, "manha");
    home.remedioMudou(null, novo("Cálcio D", "Ana"), "manha");
    assert.deepEqual(Object.keys(store.allEstoque()), [CALCIO]);
    // o nome novo já tem a caixa dele: fica a dele
    const { store: s2 } = casa([]);
    s2.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 10 });
    s2.setEstoque(medKey("Cálcio D", "Ana"), { nome: "Cálcio D", quem: "Ana", tem: 3 });
    s2.mudaEstoque(CALCIO, medKey("Cálcio D", "Ana"), "Cálcio D", "Ana");
    assert.deepEqual(Object.values(s2.allEstoque()).map((e) => e.tem), [3]);
    s2.mudaEstoque("nada|x", CALCIO, "", "");
    assert.equal(Object.keys(s2.allEstoque()).length, 1);
  });
});

// ------------------------------------------------------------------ a lista de compras

/** Um EconomIA de mentira: a lista dele, os pedidos que chegaram e, se pedido, uma resposta errada. */
async function economia({ de = ["InventarIA", "CronologIA"], url = null } = {}) {
  const e = { na: new Set(), pedidos: [], erro: null };
  const srv = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      const b = corpo ? JSON.parse(corpo) : null;
      e.pedidos.push([req.method, req.headers["x-app"], req.headers.authorization, decodeURIComponent(req.url), b]);
      const manda = (st, o) => (res.writeHead(st, { "content-type": "application/json" }), res.end(typeof o === "string" ? o : JSON.stringify(o)));
      if (e.erro) return manda(...e.erro);
      const nome = b ? b.nome : new URL(req.url, "http://x").searchParams.get("nome");
      if (b && b.acao === "lista") e.na.add(nome);
      if (b && b.acao === "tirar_lista") e.na.delete(nome);
      return manda(200, { versao: "1.151.0", nome, na_lista: e.na.has(nome), ...(b ? { texto: b.acao === "lista" ? `${nome} na lista Semanal.` : `${nome} saiu da lista.` } : {}) });
    });
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  e.fecha = () => new Promise((ok) => (srv.closeAllConnections(), srv.close(ok)));
  fs.mkdirSync(path.join(dir, "economia"), { recursive: true });
  e.arquivo = (mais = {}) => fs.writeFileSync(path.join(dir, "economia", "integracao.json"), JSON.stringify({ app: "economia", url: url || `http://127.0.0.1:${srv.address().port}/`, ip_url: `http://127.0.0.1:${srv.address().port}`, chave: "k".repeat(40), compras: "/api/integracao/compras", compras_de: de, ...mais }));
  e.arquivo();
  return e;
}

describe("a lista de compras do EconomIA", () => {
  beforeEach(() => mock.timers.reset()); // o fetch espera de verdade
  it("só com o EconomIA que aceita pedidos daqui", async () => {
    const c = new Compras({ shareDir: dir, log: makeLog() });
    assert.equal(c.info(), null, "sem o EconomIA");
    await assert.rejects(c.pedir("GET", "?nome=x"), { code: "economia_off", message: NAO_COMPARTILHA });
    const e = await economia();
    try {
      assert.ok(c.info());
      for (const mais of [{ compras_de: ["InventarIA"] }, { compras_de: undefined }, { chave: "" }, { compras: "http://fora" }, { url: "", ip_url: "" }]) {
        e.arquivo(mais);
        assert.equal(c.info(), null, JSON.stringify(mais));
      }
    } finally {
      await e.fecha();
    }
  });
  it("1.232.4: o Desfazer do Tirar pede o item como era; o Desfazer do Pôr só tira", async () => {
    const e = await economia();
    const c = new Compras({ shareDir: dir, log: makeLog() });
    try {
      await c.muda("Cálcio", false, true);
      await c.muda("Cálcio", true, true);
      assert.deepEqual(e.pedidos.map((p) => p[4]), [{ nome: "Cálcio", acao: "tirar_lista" }, { nome: "Cálcio", acao: "lista", desfazer: true }]);
    } finally {
      await e.fecha();
    }
  });
  it("põe, sabe que está, tira; vai só o nome do remédio, com o nome deste app", async () => {
    const e = await economia();
    let mudou = 0;
    const c = new Compras({ shareDir: dir, log: makeLog(), onChange: () => mudou++ });
    try {
      assert.deepEqual(await c.muda("Cálcio", true), { na_lista: true, texto: "Cálcio na lista Semanal." });
      assert.equal(c.naLista("calcio"), true);
      assert.deepEqual(e.pedidos[0], ["POST", "CronologIA", `Bearer ${"k".repeat(40)}`, "/api/integracao/compras", { nome: "Cálcio", acao: "lista" }]);
      assert.deepEqual(await c.muda("Cálcio", false), { na_lista: false, texto: "Cálcio saiu da lista." });
      assert.deepEqual([c.naLista("Cálcio"), mudou], [false, 2]);
    } finally {
      await e.fecha();
    }
  });
  it("olha: pergunta uma vez, de novo só depois de 10 minutos, e avisa quando muda por lá", async (t) => {
    const e = await economia();
    let mudou = 0;
    const c = new Compras({ shareDir: dir, log: makeLog(), onChange: () => mudou++ });
    try {
      e.na.add("Zinco");
      await Promise.all([c.olha(["Cálcio", "Zinco", "Zinco"]), c.olha(["Cálcio"])]);
      assert.deepEqual([e.pedidos.length, c.naLista("Zinco"), c.naLista("Cálcio"), mudou], [2, true, false, 1]);
      await c.olha(["Cálcio", "Zinco"]);
      assert.equal(e.pedidos.length, 2, "sabe há pouco");
      e.na.delete("Zinco"); // comprado por lá
      const agora = Date.now();
      t.mock.method(Date, "now", () => agora + VALE + 1);
      await c.olha(["Zinco"]);
      assert.deepEqual([e.pedidos.length, c.naLista("Zinco"), mudou], [3, false, 2]);
    } finally {
      await e.fecha();
    }
  });
  it("sem resposta: fica o que sabia, e o registro diz uma vez; o outro endereço é tentado", async (t) => {
    const e = await economia({ url: "http://127.0.0.1:9" });
    const log = makeLog();
    const c = new Compras({ shareDir: dir, log });
    try {
      await c.muda("Cálcio", true);
      assert.equal(c.naLista("Cálcio"), true, "pelo ip_url");
      e.erro = [500, "quebrou"];
      const agora = Date.now();
      let mais = VALE + 1;
      t.mock.method(Date, "now", () => agora + mais);
      await c.olha(["Cálcio"]);
      mais += VALE + 1;
      await c.olha(["Cálcio"]);
      assert.equal(c.naLista("Cálcio"), true);
      assert.deepEqual(log.lines.map(([n, m]) => [n, m]), [["warn", "EconomIA: O EconomIA não aceitou o pedido. Atualize o EconomIA."]]);
      e.erro = [400, { erro: "Mande nome." }];
      await assert.rejects(c.muda("x", true), { code: "economia_error", message: "Mande nome." });
      e.erro = [401, { erro: "não" }];
      await assert.rejects(c.muda("x", true), { code: "economia_off" });
    } finally {
      await e.fecha();
    }
    await assert.rejects(c.muda("Cálcio", true), { code: "economia_error", message: "O EconomIA não respondeu." });
  });
  it("no índice: o que está na lista de lá, para a tela", async () => {
    const e = await economia();
    e.na.add("Cálcio");
    const { store, home, linhas } = casa(doses("m", 8, 10));
    store.setEstoque(CALCIO, { nome: "Cálcio", quem: "Ana", tem: 90 });
    home.compras = new Compras({ shareDir: dir, log: makeLog(), onChange: () => home.rebuild() });
    try {
      linhas();
      await home.compras.busy;
      assert.deepEqual([home.index.compras, home.index.estoque.map((x) => [x.nome, x.na_lista])], [true, [["Cálcio", true]]]);
    } finally {
      await e.fecha();
    }
  });
});

describe("a ferramenta remedio_em_casa", () => {
  it("está na lista, e grava", () => {
    const t = lista().find((x) => x.nome === "remedio_em_casa");
    assert.equal(t.grava, true);
    assert.deepEqual(t.entrada.required, ["remedio"]);
  });
  it("diz, grava, soma, muda quanto sai e para de contar", async () => {
    const { store, pede, recusa } = casa([...doses("manha", 8, 30, { desde: 1 }), ...doses("fe", 9, 30, { nome: "Ferro", dose: "50 mg", desde: 1 })]);
    assert.equal(await pede("remedio_em_casa", { remedio: "calcio" }), "Cálcio (Ana): o CronologIA não conta quanto há em casa. Mande tem com o número.");
    await recusa({ remedio: "Cálcio", comprei: 30 }, /Mande tem com quantos há agora, já com a compra/);
    assert.equal(await pede("remedio_em_casa", { remedio: "Cálcio", tem: 4 }), "Gravado. Cálcio (Ana): 4 comprimidos, acaba em 5 dias.");
    assert.equal(await pede("remedio_em_casa", { remedio: "Cálcio", comprei: 30 }), "Somado. Cálcio (Ana): 34 comprimidos, dá para todas as doses.");
    assert.equal(await pede("remedio_em_casa", { remedio: "Ferro", tem: 6, sai: 2 }), "Gravado. Ferro (Ana): 6, acaba em 4 dias.");
    assert.equal(await pede("remedio_em_casa", { remedio: "Ferro", sai: 3 }), "Gravado. Ferro (Ana): 6, acaba em 3 dias.");
    assert.equal(store.allEstoque()[medKey("Ferro", "Ana")].sai, 3);
    await recusa({ remedio: "Cálcio", tem: -1 }, /de 0 a 99999/);
    await recusa({ remedio: "Cálcio", sai: 0 }, /mais que 0/);
    await recusa({ remedio: "Cálcio", comprei: 0 }, /mais que 0/);
    await recusa({ remedio: "Zinco" }, /Não achei o remédio Zinco/);
    await recusa({ remedio: " " }, /Falta o nome do remédio/);
    await recusa({ remedio: "Cálcio", na_lista: true }, /não está disponível/);
    assert.equal(await pede("remedio_em_casa", { remedio: "Cálcio", parar: true }), "Cálcio (Ana): o CronologIA não conta mais quanto resta.");
    assert.equal(CALCIO in store.allEstoque(), false);
  });
  it("1.232.4: com o EconomIA fechado, diz o que gravou e o que não mudou (com o erro sozinho, a compra era somada de novo)", async () => {
    const { store, home, pede } = casa(doses("manha", 8, 30, { desde: 1 }));
    await pede("remedio_em_casa", { remedio: "Cálcio", tem: 3 });
    const calado = () => Promise.reject(Object.assign(new Error("O EconomIA não respondeu."), { code: "economia_error" }));
    home.compras = { info: () => ({}), naLista: () => true, olha: async () => {}, muda: calado };
    assert.match(await pede("remedio_em_casa", { remedio: "Cálcio", comprei: 30, na_lista: false }), /^Somado\. A lista de compras não mudou: O EconomIA não respondeu\. Cálcio \(Ana\): 33 comprimidos/);
    assert.equal(store.allEstoque()[CALCIO].tem, 33);
    await assert.rejects(pede("remedio_em_casa", { remedio: "Cálcio", na_lista: false }), { code: "economia_error" }, "nothing recorded: the error alone, as before");
    home.compras = null;
    assert.match(await pede("remedio_em_casa", { remedio: "Cálcio", tem: 40, na_lista: true }), /^Gravado\. A lista de compras não mudou: A lista de compras do EconomIA não está disponível\. /);
  });
  it("o mesmo nome para duas pessoas pede quem toma; e o que resta sai no resumo, nos cadastros e no Agora do CorrerIA", async () => {
    const { store, home, pede, recusa } = casa([...doses("a", 20, 30), ...doses("b", 20, 30, { quem: "Beto" })]);
    await recusa({ remedio: "cálcio", tem: 3 }, /Mais de um remédio com esse nome: Cálcio \(Ana\), Cálcio \(Beto\)/);
    assert.equal(await pede("remedio_em_casa", { remedio: "Cálcio", quem: "beto", tem: 3 }), "Gravado. Cálcio (Beto): 3 comprimidos, acaba em 3 dias.");
    const resumo = JSON.parse(await pede("resumo"));
    assert.deepEqual(resumo.remedios_hoje.map((m) => [m.quem, m.em_casa]), [["Ana", undefined], ["Beto", "3 comprimidos, acaba em 3 dias"]]);
    const cad = JSON.parse(await pede("cadastros"));
    assert.deepEqual(cad.cadastrados.filter((c) => c.em_casa).map((c) => [c.nome, c.quem, c.em_casa]), [["Cálcio", "Beto", "3 comprimidos, acaba em 3 dias"]]);
    const linhas = async () => JSON.parse(await pede("agora")).linhas.filter((l) => /acab/.test(l.detalhe || ""));
    assert.deepEqual(await linhas(), [{ texto: "Cálcio", detalhe: "acaba em 3 dias · Beto", tom: "hoje", tipo: "remedio" }]);
    store.setEstoque(medKey("Cálcio", "Beto"), { nome: "Cálcio", quem: "Beto", tem: 0 });
    assert.deepEqual((await linhas()).map((l) => [l.detalhe, l.tom]), [["acabou · Beto", "atrasado"]]);
    // na lista de compras: nada a fazer, sai do Agora de lá
    home.compras = { info: () => ({}), naLista: () => true, olha: async () => {}, muda: async (nome, por) => ({ na_lista: por, texto: "" }) };
    assert.deepEqual(await linhas(), []);
    assert.equal(await pede("remedio_em_casa", { remedio: "Cálcio", quem: "Beto", na_lista: true }), "Na lista de compras do EconomIA. Cálcio (Beto): 0 comprimidos, acabou, na lista de compras.");
    assert.match(await pede("remedio_em_casa", { remedio: "Cálcio", quem: "Beto", na_lista: false }), /^Tirado da lista de compras\. /);
  });
});
