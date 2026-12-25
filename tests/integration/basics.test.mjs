// Integration: the server against the fake Home Assistant — HTTP, bootstrap,
// settings, and plain calendar events through the WebSocket API.
import { startStack, day, isoAt, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseICS } from "../../frontend/src/ics.js";
import { CORES } from "../../cronologia/rootfs/app/lib/cores.js";

let stack;
let c;
before(async () => {
  stack = await startStack();
  c = await stack.client();
});
after(async () => {
  if (stack) await stack.stop();
});

describe("HTTP", () => {
  it("serves the app page and its script; anything else is 404", async () => {
    const page = await fetch(`${stack.url}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html/);
    assert.equal(page.headers.get("referrer-policy"), "same-origin");
    assert.equal(page.headers.get("cross-origin-resource-policy"), "same-origin");
    assert.match(String(page.headers.get("permissions-policy") || ""), /geolocation=\(\)/);
    assert.match(String(page.headers.get("content-security-policy") || ""), /frame-ancestors 'self'/);
    const etag = page.headers.get("etag");
    assert.ok(etag);
    const again = await fetch(`${stack.url}/index.html`, { headers: { "if-none-match": etag } });
    assert.equal(again.status, 304);
    const js = await fetch(`${stack.url}/cronologia.js`, { method: "HEAD" });
    assert.equal(js.status, 200);
    assert.match(js.headers.get("content-type"), /javascript/);
    // sem Accept-Encoding: gzip (cobre ramo sem compressão) e com gzip (cobre compressão em estático e JSON)
    const rawJs = await fetch(`${stack.url}/cronologia.js`, { headers: { "accept-encoding": "identity" } });
    assert.equal(rawJs.status, 200);
    assert.equal(rawJs.headers.get("content-encoding"), null);
    await rawJs.arrayBuffer();
    const gzJs = await fetch(`${stack.url}/cronologia.js`, { headers: { "accept-encoding": "gzip" } });
    assert.equal(gzJs.status, 200);
    assert.equal(gzJs.headers.get("content-encoding"), "gzip");
    assert.equal(gzJs.headers.get("vary"), "Accept-Encoding");
    await gzJs.arrayBuffer();
    assert.equal((await fetch(`${stack.url}/server.js`)).status, 404);
    assert.equal((await fetch(`${stack.url}/../server.js`)).status, 404);
    assert.equal((await fetch(`${stack.url}/`, { method: "POST" })).status, 404);
    assert.equal((await fetch(`${stack.url}/fonts/barlow-400.woff2`)).status, 200);
    assert.equal((await fetch(`${stack.url}/fonts/nada.woff2`)).status, 404);
  });
  it("serves /api/relatorio (JSON) and /api/relatorio.pdf (PDF)", async () => {
    const rj = await fetch(`${stack.url}/api/relatorio?periodo=30d`, { headers: { "accept-encoding": "gzip" } });
    assert.equal(rj.status, 200);
    const dados = await rj.json();
    assert.ok(dados.resumo && typeof dados.resumo.total === "number");
    const rp = await fetch(`${stack.url}/api/relatorio.pdf?periodo=7d&cal=calendar.casa&cor=%2362B5FF`);
    assert.equal(rp.status, 200);
    assert.match(rp.headers.get("content-type"), /application\/pdf/);
    const buf = Buffer.from(await rp.arrayBuffer());
    assert.equal(buf.subarray(0, 5).toString("ascii"), "%PDF-");
    // 1.219.0 (o dono: "tirar o de quem é do filtro de relatórios"): o relatório é da casa toda; um quem no endereço não conta
    const comQuem = Buffer.from(await (await fetch(`${stack.url}/api/relatorio.pdf?periodo=7d&quem=Beto`)).arrayBuffer()).toString("latin1");
    assert.ok(!comQuem.includes("Beto"), "sem o nome de uma pessoa no alto do PDF");
    // o Outro do período: o De e o Até no título
    const outro = await (await fetch(`${stack.url}/api/relatorio?periodo=outro&inicio=2026-01-01&fim=2026-01-15`)).json();
    assert.deepEqual([outro.periodo.startYmd, outro.periodo.endYmd], ["2026-01-01", "2026-01-15"]);
  });
  it("1.95.0: the address in the browser (X-Ingress-Path) goes to share/cronologia/integracao.json, for the CorrerIA", async () => {
    const file = path.join(stack.dirs.share, "cronologia", "integracao.json");
    await fetch(`${stack.url}/`, { headers: { "x-ingress-path": "/api/hassio_ingress/../../x" } });
    await fetch(`${stack.url}/`, { headers: { "x-ingress-path": "/api/hassio_ingress/AbC123_-xyz/" } });
    const j = await waitFor(() => {
      const x = JSON.parse(fs.readFileSync(file, "utf8"));
      return x.tela && x;
    }, { what: "the address in the integration file" });
    assert.equal(j.tela, "/api/hassio_ingress/AbC123_-xyz");
    assert.equal(fs.readFileSync(path.join(stack.dirs.data, "tela.txt"), "utf8"), "/api/hassio_ingress/AbC123_-xyz", "kept for the restarts");
  });
  it("1.213.0: as pessoas e os pets com a cor no pessoas do integracao.json (e no índice); a cor de Mais › Família vale", async () => {
    const file = path.join(stack.dirs.share, "cronologia", "integracao.json");
    const ler = () => JSON.parse(fs.readFileSync(file, "utf8"));
    const h = await stack.home(c);
    const j = await waitFor(() => {
      const x = ler();
      return (x.pessoas || []).some((p) => p.nome === "Davi") && x;
    }, { what: "as pessoas no integracao.json" });
    for (const p of j.pessoas) {
      assert.ok(CORES.includes(p.cor), `${p.nome}: a cor sempre preenchida, da paleta`);
      assert.deepEqual(Object.keys(p).sort(), ["cor", "nome", "pet"]);
    }
    await c.call("cronologia/prefs/set_app", { prefs: { people: { Rex: { pet: true, cor: "coral" }, Davi: { cor: "grafite" } } } });
    const k = await waitFor(() => {
      const x = ler();
      return (x.pessoas || []).some((p) => p.nome === "Rex" && p.cor === "coral") && x;
    }, { what: "o Rex em coral" });
    assert.deepEqual(k.pessoas.find((p) => p.nome === "Rex"), { nome: "Rex", pet: true, cor: "coral" });
    assert.deepEqual(k.pessoas.find((p) => p.nome === "Davi"), { nome: "Davi", pet: false, cor: "grafite" });
    assert.ok("placar" in k && "remedios" in k, "o resto do arquivo continua");
    const ix = await h.wait((x) => (x.people || []).some((p) => p.name === "Rex" && p.cor === "coral"), "o Rex em coral no índice");
    assert.equal(ix.people.find((p) => p.name === "Davi").cor, "grafite", "a tela recebe a mesma cor");
    await c.call("cronologia/prefs/set_app", { prefs: { people: null } });
  });
  it("the WebSocket only on /ws", async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${stack.appPort}/outro`);
    const outcome = await new Promise((r) => {
      ws.onopen = () => r("open");
      ws.onerror = () => r("error");
    });
    assert.equal(outcome, "error");
  });
});

describe("bootstrap and basics", () => {
  it("ping, and an unknown command is an error", async () => {
    assert.equal(await c.call("ping"), "pong");
    await assert.rejects(c.call("cronologia/nada"), { code: "unknown_command" });
  });
  it("bootstrap: version, the person of the HA user, time zone, calendars, registry, AI", async () => {
    const b = await c.call("cronologia/bootstrap");
    assert.match(b.version, /^\d+\.\d+\.\d+$/);
    assert.equal(b.user.id, "u-davi");
    assert.equal(b.user.person, "Davi");
    assert.equal(b.time_zone, "America/Sao_Paulo");
    assert.deepEqual(Object.keys(b.states).sort(), ["calendar.casa", "calendar.feriados", "calendar.giveaways", "calendar.pessoal", "calendar.remedios", "calendar.trabalho"]);
    assert.equal(b.states["calendar.casa"].attributes.supported_features, 7);
    assert.equal(b.entities["calendar.trabalho"].platform, "ms365_calendar");
    assert.equal(b.devices.dev_ms365.name, "Davi (Outlook)");
    assert.equal(b.ai.ready, true);
    assert.equal(b.ai.using.id, "ai_task.google_ai_task");
    // 1.130.2 (PADROES.md, «De início, o básico»): a new install starts with the alert of the doses off
    // 1.230.0: e olha se os calendários já tinham rotinas do app (ver; tinha, quando acha)
    const { de_antes, ...resto } = b.prefs.app;
    assert.ok(["ver", "tinha"].includes(de_antes), de_antes);
    assert.deepEqual(resto, { resolvia_on: true, gerencia_on: true, alerts: { meds: false, late: 30, caregivers: [] } });
  });
  it("the calendars with models were found and are followed", async () => {
    const h = await stack.home(c);
    const ix = await h.wait((x) => x.tracked.length >= 2, "the calendars with models");
    assert.deepEqual([...ix.tracked].sort(), ["calendar.casa", "calendar.remedios"]);
  });
});

describe("settings", () => {
  it("set_calendar validates and every open screen gets the new settings", async () => {
    const other = await stack.client();
    const pushed = [];
    await other.subscribe("cronologia/prefs/subscribe", {}, (p) => pushed.push(p));
    const prefs = await c.call("cronologia/prefs/set_calendar", { entity_id: "calendar.pessoal", prefs: { name: "  Minha agenda ", color: "rosa", hidden: true } });
    assert.deepEqual(prefs.calendars["calendar.pessoal"], { name: "Minha agenda", color: "rosa", hidden: true });
    await waitFor(() => pushed.length, { what: "the prefs pushed" });
    assert.deepEqual(pushed[0].calendars["calendar.pessoal"], { name: "Minha agenda", color: "rosa", hidden: true });
    await c.call("cronologia/prefs/set_calendar", { entity_id: "calendar.pessoal", prefs: { name: null, color: "nope", hidden: false } });
    const b = await c.call("cronologia/bootstrap");
    assert.equal("calendar.pessoal" in b.prefs.calendars, false);
    await assert.rejects(c.call("cronologia/prefs/set_calendar", { entity_id: "light.sala", prefs: {} }), { code: "invalid_format" });
  });
  it("set_app keeps only valid values", async () => {
    const p = await c.call("cronologia/prefs/set_app", { prefs: { accent: "azul", view: "ano", week_start: 0, default_calendar: "calendar.pessoal", hacker: true } });
    assert.equal(p.app.accent, "azul");
    assert.equal(p.app.week_start, 0);
    assert.equal(p.app.default_calendar, "calendar.pessoal");
    assert.equal("view" in p.app, false);
    assert.equal("hacker" in p.app, false);
    await assert.rejects(c.call("cronologia/prefs/set_app", { prefs: null }), { code: "invalid_format" });
  });
});

describe("calendar events through the server", () => {
  it("create, read, update and delete a plain event", async () => {
    await c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "Teste integração", start: isoAt(2, 10), end: isoAt(2, 11), location: "Sala 2", description: "Levar o notebook", extra: "ignored" } });
    let evs = await stack.events("calendar.pessoal", 0, 5);
    const ev = evs.find((e) => e.summary === "Teste integração");
    assert.ok(ev, "created");
    assert.equal(ev.location, "Sala 2");
    assert.equal(ev.start, isoAt(2, 10));
    assert.equal(ev.all_day, false);
    await c.call("calendar/event/update", { entity_id: "calendar.pessoal", uid: ev.uid, event: { summary: "Teste alterado", start: day(3), end: day(4) } });
    evs = await stack.events("calendar.pessoal", 0, 5);
    const up = evs.find((e) => e.uid === ev.uid);
    assert.equal(up.summary, "Teste alterado");
    assert.equal(up.start, day(3));
    assert.equal(up.all_day, true);
    await c.call("calendar/event/delete", { entity_id: "calendar.pessoal", uid: ev.uid });
    evs = await stack.events("calendar.pessoal", 0, 5);
    assert.equal(evs.some((e) => e.uid === ev.uid), false);
  });
  it("a repeating event: change one occurrence only", async () => {
    await c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "Aula", start: isoAt(1, 18), end: isoAt(1, 19), rrule: "FREQ=DAILY;COUNT=3" } });
    const occ = (await stack.events("calendar.pessoal", 0, 6)).filter((e) => e.summary === "Aula");
    assert.equal(occ.length, 3);
    assert.equal(occ[0].rrule, "FREQ=DAILY;COUNT=3");
    await c.call("calendar/event/delete", { entity_id: "calendar.pessoal", uid: occ[1].uid, recurrence_id: occ[1].recurrence_id });
    const left = (await stack.events("calendar.pessoal", 0, 6)).filter((e) => e.summary === "Aula");
    assert.deepEqual(
      left.map((e) => e.start.slice(0, 10)),
      [day(1), day(3)],
    );
  });
  it("refuses bad events, ids and ranges", async () => {
    await assert.rejects(c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "", start: day(1), end: day(2) } }), { code: "invalid_format" });
    await assert.rejects(c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "x", start: 5, end: day(2) } }), { code: "invalid_format" });
    await assert.rejects(c.call("calendar/event/create", { entity_id: "todo.casa", event: { summary: "x", start: day(1), end: day(2) } }), { code: "invalid_format" });
    await assert.rejects(c.call("calendar/event/update", { entity_id: "calendar.pessoal", uid: "", event: {} }), { code: "invalid_format" });
    await assert.rejects(c.call("calendar/event/create", { entity_id: "calendar.feriados", event: { summary: "x", start: day(1), end: day(2) } }), { code: "not_supported" });
    await assert.rejects(c.call("cronologia/events/list", { entity_id: "calendar.pessoal", start: isoAt(2, 0), end: isoAt(1, 0) }), { code: "invalid_format" });
    await assert.rejects(c.call("cronologia/events/list", { entity_id: "calendar.pessoal", start: isoAt(0, 0), end: isoAt(901, 0) }), { code: "invalid_format", message: "Período grande demais" });
    // 1.101.0: the window of the search (a year back, one ahead, the 62 days before and the week after) fits
    const big = await c.call("cronologia/events/list", { entity_id: "calendar.pessoal", start: isoAt(-427, 0), end: isoAt(374, 0) });
    assert.ok(Array.isArray(big.events));
  });
  it("live subscription of a calendar: the events, then the changes", async () => {
    const got = [];
    const id = await c.subscribe("calendar/event/subscribe", { entity_id: "calendar.trabalho", start: isoAt(0, 0), end: isoAt(10, 0) }, (ev) => got.push(ev));
    await waitFor(() => got.length, { what: "the first events" });
    assert.ok(got[0].events.some((e) => e.summary === "Reunião de planejamento"));
    await c.call("calendar/event/create", { entity_id: "calendar.trabalho", event: { summary: "Nova reunião", start: isoAt(1, 15), end: isoAt(1, 16) } });
    await waitFor(() => got.at(-1).events.some((e) => e.summary === "Nova reunião"), { what: "the change" });
    await c.call("unsubscribe_events", { subscription: id });
    await assert.rejects(c.call("unsubscribe_events", { subscription: id }), { code: "not_found" });
  });
  it("the .ics export is read back by the import screen", async () => {
    const res = await fetch(`${stack.url}/api/export/ics?calendars=calendar.trabalho,light.x&start=${encodeURIComponent(isoAt(0, 0))}&end=${encodeURIComponent(isoAt(10, 0))}`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/calendar/);
    assert.match(res.headers.get("content-disposition"), new RegExp(`cronologia-${day(0)}\\.ics`));
    const events = parseICS(await res.text());
    const r = events.find((e) => e.title === "Reunião de planejamento");
    assert.deepEqual([r.date, r.start, r.end, r.location], [day(1), "10:00", "11:00", "Microsoft Teams"]);
    const bad = await fetch(`${stack.url}/api/export/ics?calendars=light.x&start=a&end=b`);
    assert.equal(bad.status, 400);
  });
  it("registry and the AI status", async () => {
    const reg = await c.call("cronologia/registry");
    assert.equal(reg.entities["calendar.feriados"].platform, "holiday");
    const ai = await c.call("cronologia/ai/status");
    assert.equal(ai.ready, true);
    assert.equal(ai.images, true);
  });
});
