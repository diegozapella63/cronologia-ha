// CronologIA 1.230.0 (o dono: "Limite zerado pode iniciar sub agentes e fazer todos os apps e todas as ideias"), o que roda no
// servidor: Criar backup sozinho (CR-R42), a instalação nova numa casa que já usava o app (CR-R46), a Ordem dos cartões do
// Relatório no PDF e a conta do GerencIA paga num dia que já passou (CR-R47). A casa é inventada.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Backups } from "../cronologia/rootfs/app/lib/data.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Gerencia, pagarCom } from "../cronologia/rootfs/app/lib/gerencia.js";
import { cronologiaReportPdf } from "../cronologia/rootfs/app/lib/relatorio.js";
import { CARTOES_RELATORIO, ordemDosCartoes, cartoesDoRelatorio } from "../cronologia/rootfs/app/lib/relatorio-textos.js";

const NOW = at(2026, 12, 16, 14, 0).getTime(); // uma quarta-feira
const DIA = 86400000;
const CASA = "calendar.casa";
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: NOW });
  dir = tmpDir("cronologia-1230-");
});
afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("Criar backup sozinho: quando falta um", () => {
  const cria = (b, nome, diasAtras) => {
    fs.mkdirSync(b.dir, { recursive: true });
    const f = path.join(b.dir, nome);
    fs.writeFileSync(f, "x");
    fs.utimesSync(f, (NOW - diasAtras * DIA) / 1000, (NOW - diasAtras * DIA) / 1000);
  };
  it("sem nenhum ou só com os de mais de 7 dias, falta; com um desta semana, não", () => {
    const b = new Backups({ dir: path.join(dir, "share") });
    assert.equal(b.falta(), true, "a pasta vazia");
    cria(b, "cronologia-2026-12-08_1400.zip", 8);
    assert.equal(b.falta(), true, "o de 8 dias atrás");
    cria(b, "cronologia-2026-12-10_1400.zip", 6);
    assert.equal(b.falta(), false, "o de 6 dias atrás");
    assert.equal(b.falta(NOW + DIA), true, "amanhã ele faz 7 dias");
  });
  it("a pasta que não grava: não falta nada (não há onde pôr)", () => {
    const arquivo = path.join(dir, "arquivo");
    fs.writeFileSync(arquivo, "x");
    assert.equal(new Backups({ dir: path.join(arquivo, "share") }).falta(), false);
  });
  it("menos de 2 GB livres é pouco espaço, e a lista diz; sem resposta do sistema, vale que há", () => {
    const com = (livre) => new Backups({ dir: path.join(dir, "share"), livre });
    const [pouco, bastante] = [com(() => 2e9 - 1), com(() => 2e9)];
    assert.deepEqual([pouco.semEspaco(), pouco.list().sem_espaco], [true, true]);
    assert.deepEqual([bastante.semEspaco(), "sem_espaco" in bastante.list()], [false, false]);
    assert.equal(com(() => { throw new Error("ENOSYS"); }).semEspaco(), false);
    assert.ok(new Backups({ dir }).livre(dir) > 0, "o espaço livre de verdade");
  });
  it("a chave guarda só o desligado; ligar de novo tira", () => {
    const s = new Store(dir, makeLog());
    s.setApp({ backup_auto: true });
    assert.equal(s.data.app.backup_auto, undefined, "ligado é o de início");
    s.setApp({ backup_auto: false });
    assert.equal(s.data.app.backup_auto, false);
    s.setApp({ backup_auto: null });
    assert.equal(s.data.app.backup_auto, undefined);
  });
  it("a casa vazia: sem marcação, sem pessoa e sem calendário mexido", () => {
    const s = new Store(dir, makeLog());
    assert.deepEqual([s.vazia(), s.temMarcas()], [true, false]);
    s.setApp({ week_start: 0 });
    assert.equal(s.vazia(), true, "um ajuste só não é a casa");
    s.setCalendar(CASA, { color: "verde" });
    assert.deepEqual([s.vazia(), s.temMarcas()], [false, false]);
    s.setCheck("k", { at: new Date(NOW).toISOString(), by: "Ana", kind: "rotina" });
    assert.equal(s.temMarcas(), true);
    const p = new Store(path.join(dir, "outra"), makeLog());
    p.setApp({ people: { Ana: { cor: "rosa" } } });
    assert.deepEqual([p.vazia(), p.temMarcas()], [false, false]);
    p.addPoints({ key: "a", at: new Date(NOW).toISOString(), who: "Ana", points: 5, title: "Regar", kind: "rotina" });
    assert.equal(p.temMarcas(), true, "um ponto já é marcação");
  });
});

describe("CR-R46: a instalação nova e as rotinas que já estavam nos calendários", () => {
  const ROTINA = { uid: "regar", summary: "Regar as plantas", start: "2026-12-14", end: "2026-12-15", description: "#rotina\nQuem faz: Ana" };
  /** Uma casa com um calendário; antes: o de_antes guardado ("ver" é o que o servidor põe numa instalação nova). */
  function casa({ eventos = [ROTINA], antes = "ver", sub = "casa" } = {}) {
    const store = new Store(path.join(dir, sub), makeLog());
    if (antes) store.setApp({ de_antes: antes });
    const avisos = [];
    const ha = { ready: true, send: async () => null, subscribe: () => ({ unsubscribe() {} }), on() {} };
    const estados = new Map([[CASA, { state: "off", attributes: { supported_features: 7 } }]]);
    const home = new Home({ ha, store, log: makeLog(), rest: "http://ha/api", token: "", calState: () => estados, gerencia: { state: { ligado: false } }, todos: null, onChange() {} });
    home.onPrefs = () => avisos.push(store.data.app.de_antes ?? null);
    mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => eventos }));
    return { store, home, avisos };
  }

  it("achou uma rotina do app que não foi criada aqui: oferece o backup e avisa as telas", async () => {
    const { store, home, avisos } = casa();
    await home.discover();
    assert.equal(store.data.app.de_antes, "tinha");
    assert.deepEqual(avisos, ["tinha"]);
    assert.deepEqual(store.data.kind_cals, [CASA], "e o calendário passa a ser acompanhado");
  });
  it("só compromissos nos calendários: fica olhando, sem oferecer nada", async () => {
    const { store, home, avisos } = casa({ eventos: [{ uid: "x", summary: "Dentista", start: "2026-12-14", end: "2026-12-15", description: "levar o exame" }] });
    await home.discover();
    assert.deepEqual([store.data.app.de_antes, avisos], ["ver", []]);
  });
  it("quem cria a primeira rotina aqui nunca vê, mesmo com ela no calendário", async () => {
    const { store, home } = casa();
    home.comecouAqui();
    assert.equal(store.data.app.de_antes, undefined);
    await home.discover();
    assert.equal(store.data.app.de_antes, undefined);
    home.comecouAqui();
    assert.equal(store.data.app.de_antes, undefined, "de novo, nada muda");
  });
  it("criar uma rotina com a pergunta já aberta não a fecha: a casa continua sendo a de antes", async () => {
    const { store, home } = casa();
    await home.discover();
    home.comecouAqui();
    assert.equal(store.data.app.de_antes, "tinha");
  });
  it("a casa que já usava o app (sem o de_antes) nunca vê", async () => {
    const { store, home, avisos } = casa({ antes: null });
    await home.discover();
    assert.deepEqual([store.data.app.de_antes, avisos], [undefined, []]);
  });
  it("o primeiro Feito encerra; sem marcação, continua", async () => {
    const { store, home } = casa();
    await home.discover();
    home.tracked.set(CASA, { sub: null, poll: null, events: [ROTINA], day: "2026-12-16" });
    home.rebuild();
    assert.equal(store.data.app.de_antes, "tinha", "nada marcado");
    store.setCheck(`${CASA}|regar|2026-12-14`, { at: new Date(NOW).toISOString(), by: "Ana", kind: "rotina" });
    home.rebuild();
    assert.equal(store.data.app.de_antes, undefined);
  });
  it("só um valor conhecido fica guardado; e o arquivo restaurado não traz a pergunta de volta", () => {
    const s = new Store(dir, makeLog());
    s.setApp({ de_antes: "sim" });
    assert.equal(s.data.app.de_antes, undefined);
    s.setApp({ de_antes: "tinha" });
    s.replaceAll({ app: { de_antes: "tinha", week_start: 0 } }, "restaurar");
    assert.deepEqual([s.data.app.de_antes, s.data.app.week_start], [undefined, 0]);
  });
});

describe("a Ordem dos cartões do Relatório", () => {
  const sempre = CARTOES_RELATORIO.map((c) => c.id);
  it("a ordem guardada, com os que faltam no fim e sem os que não existem", () => {
    assert.deepEqual(ordemDosCartoes(null, sempre), sempre);
    assert.deepEqual(ordemDosCartoes(["pontos", "nada", "resumo"], sempre).slice(0, 2), ["pontos", "resumo"]);
    assert.equal(ordemDosCartoes(["pontos"], sempre).length, sempre.length);
    assert.deepEqual(cartoesDoRelatorio(null, null), sempre);
    assert.deepEqual(cartoesDoRelatorio(["remedios"], sempre.filter((x) => x !== "remedios" && x !== "pontos")), ["remedios", "pontos"]);
  });
  it("os ajustes guardam só ids; vazio tira", () => {
    const s = new Store(dir, makeLog());
    s.setApp({ relatorio_ordem: ["pontos", "pontos", "Não vale", 3], relatorio_ocultos: ["doses"] });
    assert.deepEqual([s.data.app.relatorio_ordem, s.data.app.relatorio_ocultos], [["pontos"], ["doses"]]);
    s.setApp({ relatorio_ordem: null, relatorio_ocultos: [] });
    assert.deepEqual([s.data.app.relatorio_ordem, s.data.app.relatorio_ocultos], [undefined, undefined]);
  });

  const rep = (extra = {}) => ({
    periodo: { startYmd: "2026-12-01", startBr: "01/12/2026", endBr: "31/12/2026", dias: 31, ate: "até o dia 31", semana: 1 },
    notas: [],
    resumo: { total: 3, mediaDia: 0.1, eventos: 1, eventosRealizados: 1, eventosPorVir: 0, eventosPct: 100, rotinasTotal: 1, rotinasFeitas: 1, rotinasPct: 100, remediosTotal: 1, remediosTomados: 1, remediosPct: 100, pontosTotal: 40 },
    remedios: [{ nome: "Losartana", quem: "Ana", dose: "", horarios: ["08:00"], tomadas: 1, previstas: 1, pct: 100 }],
    rotinas: [{ nome: "Regar as plantas", tipo: "rotina", quem: "Ana", comodos: [], feitas: 1, previstas: 1, pct: 100 }],
    compromissos: [{ nome: "Aula de inglês", calendario: "Casa", local: "", quando: "05/12 · 10:00", realizados: 1, total: 1, porVir: 0, pct: 100 }],
    compromissosTotal: 1,
    pontos: [{ nome: "Ana", pontos: 40, cor: "rosa" }],
    pontosFrase: { frase: "Ana na frente.", sinal: "bom" },
    ...extra,
  });
  /** Os textos do PDF, na ordem. */
  const textos = (r, cartoes) =>
    [...cronologiaReportPdf(r, { now: new Date(NOW), ...(cartoes ? { cartoes } : {}) }).toString("latin1").matchAll(/\(((?:\\[\s\S]|[^\\)])*)\) Tj/g)].map((m) => m[1].replace(/\\(\d{3}|[\s\S])/g, (_, x) => (x.length === 3 ? String.fromCharCode(parseInt(x, 8)) : x)));
  const onde = (t, nome) => t.findIndex((x) => x === nome);

  it("o PDF segue a da tela: o Resumo no alto, sem título; os Remédios no fim", () => {
    const t = textos(rep());
    assert.equal(onde(t, "Resumo"), -1);
    const vez = ["Tudo na agenda", "Pontos por pessoa", "Aula de inglês", "Regar as plantas", "Losartana"].map((x) => onde(t, x));
    assert.ok(vez[0] > 0, t.join("|"));
    assert.deepEqual(vez, vez.toSorted((a, b) => a - b));
  });
  it("na ordem da pessoa e sem os escondidos; o Resumo fora do alto ganha o título", () => {
    const t = textos(rep(), ["remedios", "resumo"]);
    assert.ok(onde(t, "Losartana") > 0 && onde(t, "Losartana") < onde(t, "Resumo"));
    assert.ok(onde(t, "Resumo") < onde(t, "Tudo na agenda"));
    for (const nome of ["Pontos por pessoa", "Regar as plantas", "Aula de inglês"]) assert.equal(onde(t, nome), -1, nome);
  });
  it("com o Resumo escondido, o que vale para o período inteiro continua no alto", () => {
    const nota = "Remédios não respondeu.";
    const t = textos(rep({ notas: [nota] }), ["pontos"]);
    assert.ok(onde(t, nota) > 0 && onde(t, nota) < onde(t, "Pontos por pessoa"));
    const vazio = rep({ resumo: { ...rep().resumo, total: 0 }, remedios: [], rotinas: [], compromissos: [], pontos: [] });
    assert.ok(textos(vazio, ["pontos"]).some((x) => x.startsWith("Nada registrado nesse per")));
  });
  it("tudo escondido: a folha diz isso", () => {
    const t = textos(rep(), []);
    assert.ok(t.includes("Todos os cartões estão escondidos. Mostre algum em Ordem dos cartões."), t.join("|"));
  });
});

describe("CR-R47: a conta do GerencIA paga num dia que já passou", () => {
  const agora = new Date(NOW);
  const com = { paga_com_data: true };
  it("de hoje até 60 dias atrás, com o GerencIA que guarda o dia", () => {
    assert.deepEqual(pagarCom(com, { id: "luz", data: "2026-12-12" }, agora), { id: "luz", data: "2026-12-12" });
    assert.deepEqual(pagarCom(com, { id: "luz", valor: "120.5", data: "2026-10-17" }, agora), { id: "luz", valor: 120.5, data: "2026-10-17" });
    assert.deepEqual(pagarCom(com, { id: "luz" }, agora), { id: "luz" }, "sem o dia, como antes");
    for (const data of ["2026-12-17", "2026-10-16", "12/12/2026", "ontem"]) assert.throws(() => pagarCom(com, { id: "luz", data }, agora), { code: "invalid_format", message: "O dia do pagamento vai de hoje até 60 dias atrás." }, data);
  });
  it("com um GerencIA de antes: hoje vale como sempre; um dia que já passou é recusado, em vez de dar baixa em hoje", () => {
    assert.deepEqual(pagarCom({}, { id: "luz", data: "2026-12-16" }, agora), { id: "luz" });
    assert.throws(() => pagarCom({}, { id: "luz", data: "2026-12-12" }, agora), { code: "gerencia_error", message: /não guarda o dia do pagamento/ });
  });
  it("o paga_com_data do integracao.json chega às telas", async () => {
    const share = path.join(dir, "share");
    fs.mkdirSync(path.join(share, "gerencia"), { recursive: true });
    const info = (extra) => fs.writeFileSync(path.join(share, "gerencia", "integracao.json"), JSON.stringify({ url: "http://g", chave: "k", ...extra }));
    mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ contas: [] }), { status: 200, headers: { "content-type": "application/json" } }));
    const g = new Gerencia({ shareDir: share, log: makeLog(), enabled: () => true, onChange() {} });
    info({ paga_com_data: true });
    await g.refresh();
    assert.deepEqual([g.state.ligado, g.state.paga_com_data], [true, true]);
    info({});
    await g.refresh();
    assert.equal(g.state.paga_com_data, undefined);
    info({ paga_com_data: "sim" });
    await g.refresh();
    assert.equal(g.state.paga_com_data, undefined, "só o true");
  });
});
