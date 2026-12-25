// 1.232.0 (CR-R02), «Revezar» nas rotinas: a ordem escrita no evento, de quem é a vez, os próximos dias da agenda, o Feito que passa,
// o Pular e o Feito em parte que não passam, o Desfazer que devolve, e as ferramentas do CorrerIA. A casa é inventada.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Ferramentas, lista } from "../cronologia/rootfs/app/lib/ferramentas.js";
import { parseKind, buildDescription, occurrenceKey, MAX_REVEZA } from "../cronologia/rootfs/app/lib/kinds.js";
import { dadosSeguem } from "../cronologia/rootfs/app/lib/series.js";
import { revezam, ordemDaCasa, vezAgora, depoisDe, aVez, turnosDe, vezNoDia, idDaVez, limpaVez, dizQuem } from "../cronologia/rootfs/app/lib/reveza.js";
import { cronologiaReportData } from "../cronologia/rootfs/app/lib/relatorio.js";

const CAL = "calendar.casa";
const NOW = at(2026, 12, 2, 14, 0).getTime(); // uma quarta-feira
const TRES = ["Ana", "Beto", "Carla"];
const p2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dia = (n) => ymd(at(2026, 12, 2 + n));
const descr = (k = {}) => buildDescription({ kind: "rotina", points: 10, reveza: TRES, ...k });

describe("a ordem escrita no evento", () => {
  it("vai no último campo e volta igual; uma versão antiga lê o resto e a tem como observação", () => {
    const texto = buildDescription({ kind: "rotina", who: "", points: 10, period: "noite", skipHolidays: true, reveza: ["Ana", "Beto"], notes: "Com o detergente azul" });
    assert.equal(texto, "#rotina\nPontos: 10\nPeríodo: Noite\nFeriados: pular\nReveza: Ana; Beto\nCom o detergente azul");
    const k = parseKind(texto);
    assert.deepEqual([k.reveza, k.who, k.points, k.skipHolidays, k.notes], [["Ana", "Beto"], "", 10, true, "Com o detergente azul"]);
  });
  it("uma pessoa só, repetida ou vazia, não reveza; o ponto e vírgula no nome não divide", () => {
    for (const l of [["Ana"], ["Ana", "ana "], [], null]) assert.ok(!buildDescription({ kind: "rotina", reveza: l }).includes("Reveza"), JSON.stringify(l));
    assert.equal(parseKind("#rotina\nReveza: Ana").reveza, undefined);
    assert.deepEqual(parseKind(buildDescription({ kind: "rotina", reveza: ["Ana; mãe", "Beto"] })).reveza, ["Ana, mãe", "Beto"]);
    assert.equal(parseKind(buildDescription({ kind: "rotina", reveza: Array.from({ length: 20 }, (_, i) => `Pessoa ${i}`) })).reveza.length, MAX_REVEZA);
    assert.equal(revezam(parseKind(descr())), true);
    for (const k of [null, parseKind("#rotina"), parseKind("#remédio\nQuem toma: Ana")]) assert.equal(revezam(k), false);
  });
});

describe("de quem é a vez", () => {
  it("do primeiro, de quem está guardado, e de quem vem depois", () => {
    assert.equal(vezAgora(TRES, null), "Ana");
    assert.equal(vezAgora(TRES, { nome: "beto", i: 1 }), "Beto");
    assert.deepEqual(TRES.map((n) => depoisDe(TRES, n)), ["Beto", "Carla", "Ana"]);
    assert.deepEqual([aVez(TRES, "Carla"), aVez(TRES, "Davi")], [{ nome: "Carla", i: 2 }, { nome: "Davi", i: 0 }]);
  });
  it("quem saiu da casa sai da ordem, e a vez vai a quem vinha depois", () => {
    assert.deepEqual(ordemDaCasa(TRES, ["beto"]), ["Ana", "Carla"]);
    assert.equal(vezAgora(TRES, { nome: "Beto", i: 1 }, ["Beto"]), "Carla");
    assert.equal(vezAgora(TRES, { nome: "Carla", i: 2 }, ["Carla"]), "Ana");
    assert.equal(vezAgora(TRES, null, ["Ana"]), "Beto");
    // se todos saíram, a ordem inteira
    assert.deepEqual([ordemDaCasa(TRES, TRES), ordemDaCasa(TRES, ["Davi"])], [TRES, TRES]);
  });
  it("quem foi tirado da rotina, na janela, dá a vez a quem ficou no lugar", () => {
    assert.equal(vezAgora(["Ana", "Carla"], { nome: "Beto", i: 1 }), "Carla");
    assert.equal(vezAgora(["Ana", "Beto"], { nome: "Carla", i: 2 }), "Ana");
  });
  it("o que se guarda, conferido campo a campo", () => {
    assert.deepEqual(limpaVez({ nome: " Ana ", i: "2", rotina: "lixo", em: "2026-12-02T10:00:00Z", x: 1 }), { nome: "Ana", i: 2, rotina: "lixo", em: "2026-12-02T10:00:00Z" });
    assert.deepEqual(limpaVez({ nome: "Ana", i: -3, em: "ontem" }), { nome: "Ana", i: 0, rotina: "" });
    for (const v of [null, "Ana", {}, { nome: 3 }, { nome: " " }]) assert.equal(limpaVez(v), null);
  });
  it("como a tela diz", () => {
    assert.deepEqual([{ who: "Ana" }, { who: "Ana", reveza: TRES }, { reveza: TRES }, {}].map(dizQuem), ["Ana", "vez de Ana", "", ""]);
  });
});

/** Uma rotina de todo dia (ou de `cada` em `cada` dias) às 20h, de `desde` a `ate`. */
const serie = (uid = "louca", { desde = -3, ate = 12, cada = 1, k = {}, nome = "Lavar a louça", rrule = "FREQ=DAILY" } = {}) => {
  const out = [];
  for (let n = desde; n <= ate; n += cada) out.push({ uid, summary: nome, start: `${dia(n)}T20:00:00-03:00`, end: `${dia(n)}T20:30:00-03:00`, rrule, recurrence_id: `${dia(n).replace(/-/g, "")}T200000`, description: descr(k) });
  return out;
};
const ocorrencias = (events) => events.map((raw) => ({ cal: CAL, raw, k: parseKind(raw.description), key: occurrenceKey(CAL, raw), start: Date.parse(raw.start) || at(2026, 12, 2).getTime() }));
const turno = (events, mais = {}) => turnosDe({ ocorrencias: ocorrencias(events), now: NOW, ...mais }).get(`${CAL}|${events[0].uid}`);
const dias = (t, ns) => ns.map((n) => vezNoDia(t, dia(n)));

describe("a agenda", () => {
  it("hoje é de quem está na vez, e os dias seguintes seguem a ordem", () => {
    const t = turno(serie(), { vezes: { [`${CAL}|louca`]: { nome: "Beto", i: 1 } }, marcaDe: (o) => (o.raw.start.startsWith(dia(-1)) ? { by: "Ana" } : null) });
    assert.deepEqual([t.vez, t.de, t.ate, t.ordem], ["Beto", dia(0), dia(0), TRES]);
    assert.deepEqual(dias(t, [-2, -1, 0, 1, 2, 3, 4]), ["", "", "Beto", "Carla", "Ana", "Beto", "Carla"]);
  });
  it("a de ontem que ninguém fez é da mesma pessoa que a de hoje", () => {
    const t = turno(serie());
    assert.deepEqual([t.de, t.ate], [dia(-1), dia(0)]);
    assert.deepEqual(dias(t, [-2, -1, 0, 1]), ["", "Ana", "Ana", "Beto"]);
  });
  it("feita ou pulada hoje: a vez é da próxima; a pulada adiante não conta", () => {
    const marcas = new Map([[dia(-1), { by: "Ana" }], [dia(0), { skipped: true }], [dia(2), { skipped: true }]]);
    const t = turno(serie(), { marcaDe: (o) => marcas.get(o.raw.start.slice(0, 10)) || null });
    assert.deepEqual([t.de, t.ate], [dia(1), dia(1)]);
    assert.deepEqual(dias(t, [0, 1, 2, 3, 4]), ["", "Ana", "", "Beto", "Carla"]);
  });
  it("o resto de uma feita em parte continua de quem está na vez", () => {
    const t = turno(serie(), { marcaDe: (o) => (o.raw.start.startsWith(dia(-3)) ? { part: { frac: 0.5 } } : o.start < NOW ? { by: "Ana" } : null) });
    assert.equal(t.de, dia(-3));
    assert.deepEqual(dias(t, [-3, 0, 1]), ["Ana", "Ana", "Beto"]);
  });
  it("o feriado e as férias não gastam a vez de ninguém", () => {
    const natal = turnosDe({ ocorrencias: ocorrencias(serie("n", { desde: 0, ate: 30, k: { skipHolidays: true } })), now: NOW }).get(`${CAL}|n`);
    assert.equal(vezNoDia(natal, "2026-12-25"), "");
    assert.equal(vezNoDia(natal, "2026-12-26"), vezNoDia(turno(serie("n", { desde: 0, ate: 30 })), "2026-12-25"));
    const desligado = turnosDe({ ocorrencias: ocorrencias(serie("n", { desde: 0, ate: 30, k: { skipHolidays: true } })), now: NOW, feriados: false }).get(`${CAL}|n`);
    assert.notEqual(vezNoDia(desligado, "2026-12-25"), "");
    const fora = turno(serie(), { away: { from: dia(1), to: dia(5) } });
    assert.deepEqual(dias(fora, [0, 1, 5, 6]), ["Ana", "", "", "Beto"]);
  });
  it("a que volta depois de feita: a da agenda é sempre de quem está na vez; uma de outro tipo, sem vez", () => {
    const volta = [{ uid: "v", summary: "Regar", start: dia(4), end: dia(5), description: descr({ after: { n: 4, unit: "dias" }, history: [dia(0)] }) }];
    const t = turno(volta);
    assert.deepEqual(t, { ordem: TRES, vez: "Ana" });
    assert.equal(vezNoDia(t, dia(4)), "Ana");
    assert.equal(vezNoDia(null, dia(4)), "");
    assert.equal(turnosDe({ ocorrencias: ocorrencias(serie("fixa", { k: { reveza: [], who: "Ana" } })), now: NOW }).size, 0);
  });
  it("uma de vez em quando, sem outra na agenda: a vez continua dita", () => {
    const t = turno(serie("so", { desde: -5, ate: -5 }));
    assert.deepEqual([t.vez, t.de, t.dias], ["Ana", dia(0), []]);
  });
  it("a parte nova de uma série dividida segue a vez da outra; duas do mesmo nome, cada uma a sua", () => {
    const guardada = { [`${CAL}|louca`]: { nome: "Carla", i: 2, rotina: "lavar a louca", em: "2026-12-01T10:00:00Z" }, [`${CAL}|antiga`]: { nome: "Beto", i: 1, rotina: "lavar a louca", em: "2026-10-01T10:00:00Z" } };
    const duas = (rrule) => turnosDe({ ocorrencias: ocorrencias([...serie("louca", { ate: 3, rrule }), ...serie("nova", { desde: 4 })]), vezes: guardada, now: NOW });
    assert.equal(duas("FREQ=DAILY;UNTIL=20261205T235959Z").get(`${CAL}|nova`).vez, "Carla");
    delete guardada[`${CAL}|antiga`];
    assert.equal(duas("FREQ=DAILY").get(`${CAL}|nova`).vez, "Ana", "a outra continua para sempre: não é a mesma");
  });
  it("a vez segue com o evento que troca de uid", () => {
    const data = { checks: {}, sent: {}, score: { entries: [], log: [] }, vez: { [`${CAL}|a`]: { nome: "Beto", i: 1 }, [`${CAL}|b`]: { nome: "Ana", i: 0 } } };
    dadosSeguem(data, new Map([[`${CAL}|a`, { para: "calendar.outro|z", vezes: new Map() }]]));
    assert.deepEqual(Object.keys(data.vez), ["calendar.outro|z", `${CAL}|b`]);
    assert.equal(idDaVez(CAL, { summary: "Sem uid" }), `${CAL}|Sem uid`);
  });
});

// ------------------------------------------------------------------ no servidor

let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-reveza-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

function casa(events, { pessoas = TRES } = {}) {
  const store = new Store(dir, makeLog());
  const ha = { ready: true, send: async () => null, subscribe: () => ({ unsubscribe() {} }), on: () => {} };
  const calStates = new Map([[CAL, { state: "off", attributes: { friendly_name: "Casa", supported_features: 7 } }]]);
  const home = new Home({ ha, store, log: makeLog(), rest: "http://ha/api", token: "", calState: () => calStates, gerencia: { state: { ligado: false } }, todos: null, onChange: () => {} });
  for (const n of pessoas) home.persons.set(`person.${n.toLowerCase()}`, { id: `person.${n.toLowerCase()}`, name: n, user_id: `u-${n.toLowerCase()}`, trackers: [] });
  home.tracked.set(CAL, { sub: null, poll: null, events, day: "2026-12-02" });
  const linha = (n = 0) => {
    home.rebuild();
    return home.index.routines.find((r) => r.start.startsWith(dia(n)));
  };
  const chave = (n = 0, uid = "louca") => occurrenceKey(CAL, events.find((e) => e.uid === uid && e.start.startsWith(dia(n))));
  return { store, home, linha, chave, vez: () => (home.rebuild(), home.index.vezes[`${CAL}|louca`].vez) };
}

describe("o Feito passa a vez", () => {
  it("faça quem fizer; marcar de novo não passa outra vez; o Desfazer devolve", () => {
    const { store, home, linha, chave, vez } = casa(serie());
    store.setApp({ score: { enabled: true, participants: TRES } });
    assert.deepEqual([linha().who, linha().reveza], ["Ana", TRES]);
    assert.equal(home.index.catalog[0].who, "Ana");
    home.check(chave(), true, "Beto", "rotina", "Beto");
    assert.equal(vez(), "Beto", "a vez era da Ana: passou, com o Beto fazendo");
    assert.deepEqual(store.data.checks[chave()].vez, { nome: "Ana", i: 0 });
    assert.equal(linha().who, "Ana", "a de hoje, feita, continua sendo a vez de quem era");
    assert.equal(store.pointsByKey(chave()).who, "Beto", "os pontos são de quem fez");
    home.check(chave(), true, "Carla", "rotina", "Carla"); // Quem fez?
    assert.equal(vez(), "Beto");
    assert.equal(store.data.checks[chave()].by, "Carla");
    home.check(chave(), false, "Beto", "rotina");
    assert.equal(vez(), "Ana");
    assert.equal(store.data.checks[chave()], undefined);
  });
  it("dá a volta, e a próxima da agenda é de quem vem depois", () => {
    const { home, chave, vez } = casa(serie());
    for (const [n, quem] of [[-1, "Beto"], [0, "Carla"], [1, "Ana"]]) {
      home.check(chave(n), true, "Ana", "rotina", "Ana");
      assert.equal(vez(), quem);
      mock.timers.setTime(NOW + (n + 1) * 86400000);
    }
  });
  it("o Pular e o Feito em parte não passam; o resto passa, e o Desfazer dele devolve", async () => {
    const { home, chave, vez, linha, store } = casa(serie("louca", { desde: 0 }));
    await home.skip(chave(), "Ana");
    assert.equal(vez(), "Ana");
    assert.equal(linha().done.skipped, true);
    home.check(chave(), true, "Ana", "rotina", "Ana");
    assert.equal(vez(), "Beto", "a pulada, feita depois");
    home.check(chave(), false, "Ana", "rotina");
    assert.equal(vez(), "Ana");
    await home.part(chave(), 0.5, "Ana", "Ana");
    assert.equal(vez(), "Ana");
    mock.timers.setTime(NOW + 86400000);
    home.check(chave(), true, "Beto", "rotina", "Beto");
    assert.equal(vez(), "Beto");
    home.check(chave(), false, "Beto", "rotina");
    assert.equal(vez(), "Ana");
    assert.equal(store.data.parts[chave()].done, 0.5, "e a parte de antes volta");
  });
  it("feita antes do dia, com a de hoje por fazer: a de hoje continua de quem está na vez", () => {
    const { home, chave, vez, store } = casa(serie());
    home.check(chave(1), true, "Beto", "rotina", "Beto");
    assert.equal(vez(), "Ana");
    assert.equal(store.data.checks[chave(1)].vez, undefined);
  });
  it("quem saiu da casa não entra mais; sem o Home Assistant dizer as pessoas, a ordem inteira", () => {
    const c = casa(serie());
    assert.deepEqual(c.linha().reveza, TRES);
    c.home.persons.delete("person.beto");
    assert.deepEqual(c.linha().reveza, ["Ana", "Carla"]);
    assert.ok(!c.home.index.people.some((p) => p.name === "Beto"));
    c.home.check(c.chave(), true, "Ana", "rotina", "Ana");
    assert.equal(c.vez(), "Carla");
    c.home.persons.clear();
    assert.deepEqual(c.linha().reveza, TRES);
    // quem nunca foi do Home Assistant nem de Mais › Família (a pessoa que ajuda na casa) fica na ordem
    const outra = casa(serie(), { pessoas: ["Ana"] });
    assert.deepEqual(outra.linha().reveza, TRES);
    assert.ok(outra.home.index.people.some((p) => p.name === "Carla"));
  });
  it("de quem é a vez fica no arquivo e no backup; Começar do zero volta ao primeiro", () => {
    const { store, home, chave } = casa(serie());
    home.check(chave(), true, "Ana", "rotina", "Ana");
    store.flush();
    const outra = new Store(dir, makeLog());
    assert.equal(outra.data.vez[`${CAL}|louca`].nome, "Beto");
    outra.setVez(`${CAL}|x`, { nome: "" });
    assert.equal(outra.data.vez[`${CAL}|x`], undefined);
    assert.throws(() => outra.setVez("", { nome: "Ana" }), /item inválido/);
    for (let i = 0; i < 310; i++) outra.setVez(`${CAL}|r${i}`, { nome: "Ana" });
    assert.equal(Object.keys(outra.data.vez).length, 300);
    outra.resetAll();
    assert.deepEqual(outra.data.vez, {});
  });
});

describe("onde mais aparece", () => {
  it("o Relatório e as Esquecidas dizem «vez de», pela vez de agora", () => {
    const events = serie("louca", { desde: -60 });
    const { home, chave, store } = casa(events);
    home.check(chave(-40), true, "Ana", "rotina", "Ana");
    home.check(chave(), true, "Ana", "rotina", "Ana");
    home.rebuild();
    const rep = cronologiaReportData({ calendars: [{ entity_id: CAL, name: "Casa", events }], checks: store.data.checks, startYmd: dia(-3), endYmd: dia(3), agora: NOW, ix: home.index });
    const vez = home.index.vezes[`${CAL}|louca`].vez;
    assert.notEqual(vez, "Ana");
    assert.deepEqual(rep.rotinas.map((r) => [r.nome, r.quem]), [["Lavar a louça", `vez de ${vez}`]]);
    const sem = cronologiaReportData({ calendars: [{ entity_id: CAL, name: "Casa", events }], checks: {}, startYmd: dia(-3), endYmd: dia(3), agora: NOW });
    assert.equal(sem.rotinas[0].quem, "", "sem o índice, ninguém, e não um nome errado");
    store.data.checks = {};
    home.rebuild();
    const { puladas, esquecidas } = home.index.esquecidas;
    assert.deepEqual([...puladas, ...esquecidas].map((x) => [x.nome, x.quem]), [["Lavar a louça", `vez de ${vez}`]]);
  });
  it("numa automação (a etiqueta NFC), «quem» escolhe a rotina de quem está na vez, e o Feito passa a vez", async () => {
    const { home, store, chave, vez } = casa([...serie("louca", { desde: 0 }), ...serie("outra", { desde: 0, k: { reveza: ["Beto", "Carla"] } })]);
    home.rebuild();
    home.onFeito({ nome: "lavar a louça", quem: "Beto" });
    await new Promise((r) => setImmediate(r));
    assert.deepEqual([!!store.data.checks[chave()], !!store.data.checks[chave(0, "outra")]], [false, true]);
    assert.deepEqual([vez(), home.index.vezes[`${CAL}|outra`].vez], ["Ana", "Carla"]);
    home.onFeito({ nome: "lavar a louça" });
    await new Promise((r) => setImmediate(r));
    assert.equal(vez(), "Beto");
  });
});

describe("as ferramentas do CorrerIA", () => {
  const abre = (events) => {
    const c = casa(events);
    const feitos = [];
    const calStates = new Map([[CAL, { state: "off", attributes: { friendly_name: "Casa", supported_features: 7 } }]]);
    const f = new Ferramentas({
      log: makeLog(),
      store: c.store, home: c.home, gerencia: { state: { ligado: false, contas: [] } }, calStates: () => calStates, fetchEvents: async () => events,
      createEvent: async (cal, ev) => feitos.push(["criar", ev]), updateEvent: async (cal, uid, ev) => (feitos.push(["mudar", ev]), { entity_id: cal, uid }), deleteEvent: async () => {},
    });
    c.home.rebuild();
    const pede = async (nome, args = {}) => (await f.chamar(nome, args, { pessoa: { id: "person.ana", nome: "Ana" }, cliente: "Claude" }, new Date())).texto;
    const recusa = (nome, args, re) => assert.rejects(pede(nome, args), (err) => (assert.equal(err.status, 400, err.message), assert.match(err.message, re), true));
    return { ...c, f, feitos, pede, recusa };
  };
  it("dizem de quem é a vez e quem se reveza", async () => {
    const { pede } = abre(serie());
    const resumo = JSON.parse(await pede("resumo"));
    const hoje = resumo.rotinas_hoje.find((r) => r.situacao !== "de ontem, não feita");
    assert.deepEqual([hoje.vez_de, hoje.revezam, hoje.quem], ["Ana", TRES, undefined]);
    const [c] = JSON.parse(await pede("cadastros")).cadastrados;
    assert.deepEqual([c.vez_de, c.revezam], ["Ana", TRES]);
    const agenda = JSON.parse(await pede("agenda", { de: dia(1), ate: dia(2) }));
    const evs = (agenda.eventos || agenda.dias.flatMap((d) => d.eventos)).filter((e) => e.titulo === "Lavar a louça");
    assert.deepEqual(evs.map((e) => e.vez_de), ["Beto", "Carla"]);
    const agora = await pede("agora");
    assert.match(agora, /vez de Ana/);
  });
  it("criam, mudam e param de revezar", async () => {
    const { pede, recusa, feitos, chave } = abre(serie());
    assert.ok(["criar_compromisso", "editar_compromisso", "alterar_rotinas"].every((n) => lista({ placar: true }).find((x) => x.nome.endsWith(n)).entrada.properties.revezam));
    await pede("criar_compromisso", { titulo: "Pôr a mesa", data: dia(1), tipo: "rotina", revezam: ["beto", "Ana"] });
    assert.deepEqual(parseKind(feitos.at(-1)[1].description).reveza, ["Beto", "Ana"]);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), tipo: "rotina", revezam: ["Ana"] }, /duas pessoas ou mais/);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), tipo: "rotina", revezam: "Ana" }, /a lista das pessoas/);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), tipo: "rotina", revezam: ["Ana", "Davi"] }, /não é uma pessoa da casa/);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), tipo: "rotina", quem: "Ana", revezam: ["Ana", "Beto"] }, /quem ou revezam/);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), tipo: "rotina", repete: "nao", revezam: ["Ana", "Beto"] }, /se repete/);
    await recusa("criar_compromisso", { titulo: "X", data: dia(1), revezam: ["Ana", "Beto"] }, /só vale para rotina/);
    await pede("editar_compromisso", { id: chave(), revezam: ["Carla", "Beto"], escopo: "este_e_proximos" });
    assert.deepEqual(parseKind(feitos.at(-1)[1].description).reveza, ["Carla", "Beto"]);
    await pede("editar_compromisso", { id: chave(), quem: "Beto", escopo: "este_e_proximos" });
    assert.deepEqual([parseKind(feitos.at(-1)[1].description).reveza, parseKind(feitos.at(-1)[1].description).who], [undefined, "Beto"]);
    await pede("editar_compromisso", { id: chave(), revezam: [], escopo: "este_e_proximos" });
    assert.equal(parseKind(feitos.at(-1)[1].description).reveza, undefined);
    await recusa("editar_compromisso", { id: chave(), quem: "Ana", revezam: ["Ana", "Beto"], escopo: "este_e_proximos" }, /quem ou revezam/);
  });
  it("mudam várias, e o Desfazer da tela devolve a ordem", async () => {
    const { f, chave, feitos } = abre(serie());
    const r = await f.lote("alterar", [{ id: chave(), campos: { quem: "Ana" } }], { nome: "Ana" });
    assert.equal(r.feitos, 1, JSON.stringify(r.falhas));
    assert.deepEqual(r.desfazer[0].campos, { revezam: TRES });
    await f.lote("alterar", r.desfazer, { nome: "Ana" });
    assert.deepEqual(parseKind(feitos.at(-1)[1].description).reveza, TRES);
  });
});
