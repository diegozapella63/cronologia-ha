// memoria.js: the trechos of the MemorIA (its integration file and GET /api/integracao/agora), with fetch replaced
// by a fake and the file in a temp share folder: off asks nothing, the person goes along, the answer is checked
// (it is another app's data) and kept until the next start time.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, mock, afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Memoria, cleanTrecho, cleanBloco, nextChange } from "../cronologia/rootfs/app/lib/memoria.js";

let share;
beforeEach(() => {
  share = tmpDir("cronologia-share-");
});
afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  fs.rmSync(share, { recursive: true, force: true });
});
const writeInfo = (info) => {
  fs.mkdirSync(path.join(share, "memoria"), { recursive: true });
  fs.writeFileSync(path.join(share, "memoria", "integracao.json"), JSON.stringify(info));
};
const INFO = { app: "memoria", nome: "MemorIA", url: "http://a1b2c3d4-memoria:8099", ip_url: "http://172.30.33.9:8099", chave: "segredo", versao: "1.13.0", agora: "/api/integracao/agora", painel: "/app/a1b2c3d4_memoria" };
const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const T = (inicio, extra = {}) => ({ inicio, agora: false, ontem: false, amanha: false, bloco: "Diário", bloco_id: "b1", cor: "lilas", folha_id: `f${inicio}`, titulo: "Noite", texto: "Noite\n☐ Ler", tipo: "trecho", outros: 0, ...extra });
const ANSWER = { versao: "1.13.0", pessoa: "Ana", trechos: [T("18:00", { agora: true }), T("07:00", { amanha: true }), T("12:00", { amanha: true, bloco: "Cozinha", cor: "laranja" })] };

describe("Memoria", () => {
  it("off: nothing is asked (says whether it is installed)", async () => {
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => false });
    assert.deepEqual(await m.agora({ usuario: "u1" }), { ligado: false, encontrado: false, erro: null, trechos: [] });
    writeInfo(INFO);
    assert.equal((await m.agora({ usuario: "u1" })).encontrado, true);
    assert.equal(f.mock.callCount(), 0);
  });
  it("on, not installed (no file, or a file without the key): not found, nothing asked", async () => {
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    assert.deepEqual(await m.agora(), { ligado: true, encontrado: false, erro: null, trechos: [] });
    writeInfo({ url: "http://x:8099" });
    assert.equal((await m.agora()).encontrado, false);
    assert.equal(f.mock.callCount(), 0);
  });
  it("on: asks with the key, the user and the person; the answer and the address of the app", async () => {
    writeInfo(INFO);
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    const out = await m.agora({ usuario: "u-ana", pessoa: "Ana" });
    const [url, opts] = f.mock.calls[0].arguments;
    assert.equal(url, "http://a1b2c3d4-memoria:8099/api/integracao/agora?usuario=u-ana&pessoa=Ana");
    assert.equal(opts.headers.authorization, "Bearer segredo");
    assert.equal(opts.headers["x-app"], "CronologIA");
    assert.equal(out.ligado, true);
    assert.equal(out.encontrado, true);
    assert.equal(out.erro, null);
    assert.equal(out.versao, "1.13.0");
    assert.equal(out.painel, "/app/a1b2c3d4_memoria");
    assert.equal(out.pessoa, "Ana");
    assert.deepEqual(out.trechos.map((t) => [t.inicio, t.agora, t.amanha, t.bloco]), [["18:00", true, false, "Diário"], ["07:00", false, true, "Diário"], ["12:00", false, true, "Cozinha"]]);
  });
  it("1.98.0: proximos (the Tela cheia): asked of the MemorIA and kept apart; 2 or less, as before", async () => {
    writeInfo(INFO);
    const many = { ...ANSWER, trechos: Array.from({ length: 12 }, (_, i) => ({ ...ANSWER.trechos[0], agora: i === 0, inicio: `${String(10 + i).padStart(2, "0")}:00` })) };
    const f = mock.method(globalThis, "fetch", async () => reply(200, many));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    let out = await m.agora({ proximos: 8 });
    assert.equal(f.mock.calls[0].arguments[0], "http://a1b2c3d4-memoria:8099/api/integracao/agora?proximos=8&blocos=1");
    assert.equal(out.trechos.length, 9);
    out = await m.agora({});
    assert.equal(f.mock.callCount(), 2, "not the same answer");
    assert.equal(f.mock.calls[1].arguments[0], "http://a1b2c3d4-memoria:8099/api/integracao/agora");
    assert.equal(out.trechos.length, 3);
    await m.agora({ proximos: 2 });
    assert.equal(f.mock.callCount(), 2, "2: the same as without");
    await m.agora({ proximos: 99 });
    assert.match(f.mock.calls[2].arguments[0], /proximos=12&blocos=1$/);
  });
  it("without a person: no query", async () => {
    writeInfo(INFO);
    const f = mock.method(globalThis, "fetch", async () => reply(200, { trechos: [] }));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    assert.deepEqual((await m.agora()).trechos, []);
    assert.equal(f.mock.calls[0].arguments[0], "http://a1b2c3d4-memoria:8099/api/integracao/agora");
  });
  it("a painel that is not /app/<slug> is not a link; an odd route falls back to the known one", async () => {
    writeInfo({ ...INFO, painel: "javascript:alert(1)", agora: "https://outro.site/x" });
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    assert.equal((await m.agora({ usuario: "u1" })).painel, null);
    assert.match(f.mock.calls[0].arguments[0], /^http:\/\/a1b2c3d4-memoria:8099\/api\/integracao\/agora\?/);
  });
  it("kept per person until the next start time (at most the ttl); fresh asks again", async () => {
    mock.timers.enable({ apis: ["Date"], now: at(2026, 11, 8, 6, 59, 30).getTime() });
    writeInfo(INFO);
    const ans = { trechos: [T("18:00", { agora: true, ontem: true }), T("07:00"), T("12:00")] };
    const f = mock.method(globalThis, "fetch", async () => reply(200, ans));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    await m.agora({ usuario: "u1" });
    await m.agora({ usuario: "u1" });
    assert.equal(f.mock.callCount(), 1, "the same person within the minute: from the cache");
    await m.agora({ usuario: "u2" });
    assert.equal(f.mock.callCount(), 2, "another person asks on its own");
    mock.timers.tick(31000); // 07:00:01: the trecho of 07:00 starts, before the ttl
    await m.agora({ usuario: "u1" });
    assert.equal(f.mock.callCount(), 3, "at the next start time it asks again");
    await m.agora({ usuario: "u1" }, { fresh: true });
    assert.equal(f.mock.callCount(), 4, "fresh: past the cache");
    m.forget();
    await m.agora({ usuario: "u1" });
    assert.equal(f.mock.callCount(), 5, "forget (the switch): asks again");
  });
  it("1.62.0: the clock of the phone (hora, dia) goes along, one answer per minute of it; a wrong one is not sent", async () => {
    writeInfo(INFO);
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    await m.agora({ usuario: "u-ana", pessoa: "Ana", hora: "12:09", dia: "2026-11-09" });
    assert.equal(f.mock.calls[0].arguments[0], "http://a1b2c3d4-memoria:8099/api/integracao/agora?usuario=u-ana&pessoa=Ana&hora=12%3A09&dia=2026-11-09");
    await m.agora({ usuario: "u-ana", pessoa: "Ana", hora: "12:09", dia: "2026-11-09" });
    assert.equal(f.mock.callCount(), 1, "the same minute: from the cache");
    await m.agora({ usuario: "u-ana", pessoa: "Ana", hora: "12:10", dia: "2026-11-09" });
    assert.equal(f.mock.callCount(), 2, "another minute of the phone: asks again");
    await m.agora({ usuario: "u-ana", pessoa: "Ana", hora: "25:00", dia: "2026-11-09" });
    await m.agora({ usuario: "u-ana", pessoa: "Ana", hora: "12:10", dia: "amanhã" });
    assert.ok(f.mock.calls.slice(2).every((c) => !/hora=|dia=/.test(c.arguments[0])), "a wrong clock: the MemorIA uses its own");
  });
  it("two screens of the same person at once: one request", async () => {
    writeInfo(INFO);
    let release;
    const f = mock.method(globalThis, "fetch", () => new Promise((r) => (release = () => r(reply(200, ANSWER)))));
    const m = new Memoria({ shareDir: share, log: makeLog(), enabled: () => true });
    const a = m.agora({ usuario: "u1" });
    const b = m.agora({ usuario: "u1" });
    await new Promise((r) => setImmediate(r));
    release();
    assert.deepEqual(await a, await b);
    assert.equal(f.mock.callCount(), 1);
  });
  it("a refused key, an error or no answer: the reason, no trechos; the second address only when the first does not answer", async () => {
    writeInfo(INFO);
    const log = makeLog();
    let f = mock.method(globalThis, "fetch", async () => reply(401, { erro: "Chave inválida." }));
    const m = new Memoria({ shareDir: share, log, enabled: () => true });
    let out = await m.agora({ usuario: "u1" });
    assert.equal(out.erro, "O MemorIA recusou a chave.");
    assert.deepEqual(out.trechos, []);
    assert.equal(f.mock.callCount(), 1, "it answered: no second address");
    mock.restoreAll();
    f = mock.method(globalThis, "fetch", async (url) => {
      if (url.startsWith("http://a1b2c3d4")) throw Object.assign(new Error("getaddrinfo ENOTFOUND"), { name: "TypeError" });
      return reply(200, ANSWER);
    });
    out = await m.agora({ usuario: "u1" }, { fresh: true });
    assert.equal(out.erro, null);
    assert.equal(f.mock.calls[1].arguments[0].startsWith("http://172.30.33.9:8099/api/integracao/agora"), true);
    mock.restoreAll();
    mock.method(globalThis, "fetch", async () => {
      throw Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
    });
    out = await m.agora({ usuario: "u1" }, { fresh: true });
    const CALADO = "O MemorIA não respondeu. Confira se ele está ligado.";
    assert.equal(out.erro, CALADO);
    mock.restoreAll();
    // 1.232.4: closed, the error of the program («fetch failed») stays in the log
    f = mock.method(globalThis, "fetch", async () => {
      throw Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error("connect"), { code: "ECONNREFUSED" }) });
    });
    const fechado = new Memoria({ shareDir: share, log, enabled: () => true });
    assert.equal((await fechado.agora({ usuario: "u1" })).erro, CALADO);
    assert.equal(f.mock.callCount(), 2);
    assert.ok(log.lines.some((l) => l[1] === `MemorIA: ${CALADO} (ECONNREFUSED)`));
    assert.ok(log.lines.some((l) => /MemorIA: O MemorIA recusou a chave\./.test(l)));
  });
});

describe("cleanTrecho", () => {
  it("keeps only the known fields, with their sizes", () => {
    const t = cleanTrecho({ ...T("18:00", { agora: true }), texto: "x".repeat(3000), bloco: "  ", cor: "Lilás!", tipo: "outro", outros: 3.5, extra: "não" });
    assert.equal(t.texto.length, 1500);
    assert.equal(t.bloco, "Bloco");
    assert.equal(t.cor, "");
    assert.equal(t.tipo, "trecho");
    assert.equal(t.outros, 0);
    assert.equal("extra" in t, false);
    assert.equal(cleanTrecho({ ...T("25:00") }), null);
    assert.equal(cleanTrecho(null), null);
    assert.equal(cleanTrecho(T("18:00", { tipo: "periodo", periodo: "Noite" })).periodo, "Noite");
    assert.equal("periodo" in cleanTrecho(T("18:00")), false);
  });
  it("MemorIA 1.15.1: the paper of the block and the letters (an old MemorIA or something odd: lined paper, by hand)", () => {
    assert.deepEqual([cleanTrecho(T("18:00")).papel, cleanTrecho(T("18:00")).letra], ["pautado", "mao"]);
    const t = cleanTrecho(T("18:00", { papel: "quadriculado", letra: "normal" }));
    assert.deepEqual([t.papel, t.letra], ["quadriculado", "normal"]);
    assert.equal(cleanTrecho(T("18:00", { papel: "<b>", letra: "x" })).papel, "pautado");
    assert.equal(cleanTrecho(T("18:00", { letra: "x" })).letra, "mao");
  });
  it("MemorIA 1.32.0: the text with the marks of the bold, the bigger and the colors; too long or odd: none", () => {
    const f = "++{verde:Café da Tarde}++\n**Opção 1**";
    assert.equal(cleanTrecho(T("18:00", { texto_formatado: f })).texto_formatado, f);
    assert.equal("texto_formatado" in cleanTrecho(T("18:00")), false, "an old MemorIA");
    assert.equal("texto_formatado" in cleanTrecho(T("18:00", { texto_formatado: "x".repeat(4001) })), false, "cutting could split a mark");
    assert.equal("texto_formatado" in cleanTrecho(T("18:00", { texto_formatado: 42 })), false);
    assert.equal("texto_formatado" in cleanTrecho(T("18:00", { texto_formatado: "  " })), false);
  });
});

describe("nextChange", () => {
  it("the start of the next trecho, today or tomorrow; none: never", () => {
    const now = at(2026, 11, 8, 20, 50);
    assert.equal(nextChange([T("18:00", { agora: true }), T("07:00", { amanha: true })], now), at(2026, 11, 9, 7).getTime());
    assert.equal(nextChange([T("07:00", { agora: true }), T("12:00")], at(2026, 11, 8, 9)), at(2026, 11, 8, 12).getTime());
    assert.equal(nextChange([T("07:00", { agora: true })], now), Infinity);
  });
  it("MemorIA 1.14.0: the end of the one of now (fim) comes first; fim only on the one of now", () => {
    const now = at(2026, 11, 8, 20, 50);
    assert.equal(nextChange([T("18:00", { agora: true, fim: "22:00" }), T("07:00", { amanha: true })], now), at(2026, 11, 8, 22).getTime());
    assert.equal(nextChange([T("18:00", { agora: true, fim: "02:00" })], now), at(2026, 11, 9, 2).getTime(), "past midnight");
    assert.equal(cleanTrecho(T("18:00", { agora: true, fim: "22:00" })).fim, "22:00");
    assert.equal("fim" in cleanTrecho(T("18:00", { fim: "22:00" })), false);
    assert.equal("fim" in cleanTrecho(T("18:00", { agora: true, fim: "amanhã" })), false);
  });
});

describe("Memoria: the defaults and an answer that is not JSON", () => {
  it("without the switch (enabled), the trechos are off; a refusal that is not JSON says the status", async () => {
    writeInfo(INFO);
    const f = mock.method(globalThis, "fetch", async () => reply(200, ANSWER));
    const m = new Memoria({ shareDir: share, log: makeLog() });
    assert.equal((await m.agora({ usuario: "u1" })).ligado, false, "off by default");
    assert.equal(f.mock.callCount(), 0);
    mock.method(globalThis, "fetch", async () => ({ ok: false, status: 502, json: async () => { throw new Error("html"); } }));
    await assert.rejects(m.request(INFO, "/api/integracao/agora"), /O MemorIA respondeu 502/);
  });
  it("cleanTrecho e cleanBloco: inválidos, padrões e campos opcionais", () => {
    assert.equal(cleanTrecho(null), null);
    assert.equal(cleanTrecho({ inicio: "99:99" }), null);
    const t = cleanTrecho({ inicio: "08:00", bloco: "   ", cor: "123", folha_id: 42, tipo: "periodo", periodo: "Manhã", papel: "liso", letra: "normal", outros: 150, texto_formatado: "**ok**" });
    assert.equal(t.bloco, "Bloco");
    assert.equal(t.cor, "");
    assert.equal(t.folha_id, null);
    assert.equal(t.periodo, "Manhã");
    assert.equal(t.papel, "liso");
    assert.equal(t.letra, "normal");
    assert.equal(t.outros, 99);
    assert.equal(t.texto_formatado, "**ok**");
    assert.equal(cleanBloco(null), null);
    assert.equal(cleanBloco({}), null);
    const b = cleanBloco({ bloco_id: "b1", bloco: "", cor: "azul", folha_id: "f1", papel: "invalido", letra: "normal", texto_formatado: "++x++" });
    assert.equal(b.bloco, "Bloco");
    assert.equal(b.cor, "azul");
    assert.equal(b.papel, "pautado");
    assert.equal(b.letra, "normal");
    assert.equal(b.texto_formatado, "++x++");
    const b2 = cleanBloco({ bloco_id: "b2", cor: "NO!", folha_id: 9, papel: "pontilhado" });
    assert.equal(b2.cor, "");
    assert.equal(b2.folha_id, null);
    assert.equal(b2.papel, "pontilhado");
    assert.equal(b2.letra, "mao");
  });
});
