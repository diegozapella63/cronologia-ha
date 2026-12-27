// 1.242.0 (FA-S02): o dia da diarista (lib/diarista-regras.js, lib/diarista.js): por onde começar, o que falta comprar, a mensagem do
// WhatsApp, o aviso da véspera, o pagamento em Contas a pagar e a guia do eSocial. Com o relógio parado. Tudo inventado.
import { at, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { buildDescription } from "../cronologia/rootfs/app/lib/kinds.js";
import { Limpeza, porOndeComecar } from "../cronologia/rootfs/app/lib/diarista.js";
import { ehDela, foneBonito, foneLimpo, limpaDiarista, limpaFaxina, linkDoZap, mensagem, temGuia, venceGuia } from "../cronologia/rootfs/app/lib/diarista-regras.js";

const FONE = "5551999991234";
const [ANA, CASA] = ["calendar.ana", "calendar.casa"];
let dir;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: at(2026, 11, 2, 17, 0) });
  dir = tmpDir("cronologia-diarista-");
});
afterEach(() => {
  mock.timers.reset();
  fs.rmSync(dir, { recursive: true, force: true });
});
const dia = (d, m = 11) => `2026-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const vem = (d, extra = {}, m = 11) => ({ uid: `di-${m}-${d}`, summary: "Diarista", start: `${dia(d, m)}T08:00:00-03:00`, end: `${dia(d, m)}T16:00:00-03:00`, ...extra });
const rotina = (nome, comodo, d = 1) => ({ uid: `r-${nome}`, summary: nome, start: dia(d), end: dia(d + 1), rrule: "FREQ=DAILY", recurrence_id: dia(d), description: buildDescription({ kind: "rotina", room: comodo }) });

function casa({ eventos = [vem(3)], opcoes = {}, app = {}, produtos = ["Água sanitária", "Esponja"], gerencia = { ligado: false, contas: [] } } = {}) {
  const store = new Store(dir, makeLog());
  store.setApp({ diarista: { on: true, fone: FONE, ...opcoes }, ...app });
  const sent = [];
  const ha = { ready: true, send: async (msg) => (sent.push(msg), null), subscribe: () => ({ unsubscribe() {} }), on() {} };
  const estados = new Map([[ANA, "Ana"], [CASA, "Casa"]].map(([id, n]) => [id, { state: "off", attributes: { friendly_name: n, supported_features: 7 } }]));
  const pedidos = [];
  const g = { state: gerencia, act: async (acao, corpo) => (pedidos.push([acao, corpo]), g.falha ? Promise.reject(new Error(g.falha)) : { id: "x" }) };
  const log = makeLog();
  const home = new Home({ ha, store, log, rest: "http://ha/api", token: "", calState: () => estados, calReg: () => ({}), gerencia: g, odisseia: { state: {} }, todos: { state: { lists: [] }, items: () => [] }, onChange() {} });
  for (const id of [ANA, CASA]) home.tracked.set(id, { sub: null, poll: null, events: id === ANA ? eventos : [], day: "2026-11-02", lido: true });
  home.persons.set("person.ana", { id: "person.ana", name: "Ana", trackers: ["device_tracker.cel_ana"] });
  home.targets = new Set(["mobile_app_cel_ana"]);
  let vezes = 0;
  home.diarista.limpeza = produtos && { info: () => ({}), produtos: async () => (vezes++, typeof produtos === "string" ? Promise.reject(new Error(produtos)) : produtos) };
  home.rebuild();
  const em = async (d, h, m = 0) => {
    mock.timers.setTime(at(2026, 11, d, h, m).getTime());
    await home.diarista.tick();
    home.rebuild();
  };
  return { store, home, g, log, pedidos, em, vezes: () => vezes, cartao: () => home.index.diarista, avisos: () => sent.filter((x) => x.domain === "notify").map((x) => x.service_data) };
}

describe("lib/diarista-regras.js", () => {
  it("o telefone: com e sem o país, e o que não é telefone", () => {
    assert.deepEqual(["(51) 99999-1234", "+55 51 99999-1234", "051 99999 1234", "99999-1234", "", null, "1234567890123456"].map(foneLimpo), [FONE, FONE, FONE, "", "", "", ""]);
    assert.equal(foneBonito(FONE), "(51) 99999-1234");
    assert.equal(foneBonito(""), "");
  });
  it("as opções guardadas: só o que vale, e nada quando está tudo como no começo", () => {
    assert.deepEqual(limpaDiarista({ on: true }), { on: true, palavra: "Diarista", fone: "", avisar: false, conta: false, valor: 0 });
    assert.deepEqual(limpaDiarista({ palavra: "  Faxina   da casa ", valor: "180.505", conta: true, fone: "x" }), { on: false, palavra: "Faxina da casa", fone: "", avisar: false, conta: true, valor: 180.51 });
    assert.equal(limpaDiarista({ on: "sim", palavra: "…", valor: -3 }), null);
    assert.equal(limpaDiarista(null), null);
    assert.deepEqual(limpaFaxina({ guia: "2026-10", contas: { a: "2026-11-03", b: "ontem" } }), { guia: "2026-10", contas: { a: "2026-11-03" } });
    assert.deepEqual(limpaFaxina("x"), { guia: "", contas: {} });
  });
  it("o título que é dela", () => {
    assert.deepEqual(["Diarista", "diarista: Carla", "Dia da Diarista!", "Diaristas do bairro", "Dentista", ""].map((t) => ehDela(t, "Diarista")), [true, true, true, false, false, false]);
    assert.ok(ehDela("FAXINA da casa", "faxina"));
  });
  it("a mensagem e o link", () => {
    const comodos = [{ nome: "Banheiro", itens: ["Limpar o box", "TV do quarto"] }];
    assert.equal(mensagem({ hora: "08:00", comodos, falta: ["Esponja"] }), "Oi! Tudo certo para amanhã, às 08:00?\n\nSe puder, comece por aqui:\n- Banheiro: limpar o box, TV do quarto\n\nProdutos que estão faltando:\n- Esponja");
    assert.equal(mensagem({ hoje: true, hora: "08:00" }), "Oi! Tudo certo para hoje?\n\nA limpeza é a de sempre.");
    assert.equal(mensagem({}), "Oi! Tudo certo para amanhã?\n\nA limpeza é a de sempre.");
    assert.equal(linkDoZap(FONE, "Oi! A & B"), `https://wa.me/${FONE}?text=Oi!%20A%20%26%20B`);
    assert.equal(linkDoZap("", "Oi"), "https://wa.me/?text=Oi");
  });
  it("a guia vence no dia 20 do mês seguinte; no fim de semana e no feriado, antes", () => {
    assert.equal(venceGuia("2026-09"), "2026-10-20");
    assert.equal(venceGuia("2024-03"), "2024-04-19", "o dia 20 é sábado");
    assert.equal(venceGuia("2026-10"), "2026-11-19", "o dia 20 é o feriado da Consciência Negra");
    assert.equal(venceGuia("2026-12"), "2027-01-20", "a virada do ano");
  });
  it("tem guia quem vem mais de 2 dias por semana, em pelo menos 2 semanas", () => {
    const d = (...l) => l.map((x) => dia(x, 10));
    assert.equal(temGuia(d(5, 7, 9, 12, 14, 16)), true);
    assert.equal(temGuia(d(5, 7, 9, 12, 14)), false, "uma semana só");
    assert.equal(temGuia(d(5, 5, 7, 12, 14, 14)), false, "o mesmo dia não conta duas vezes");
    assert.equal(temGuia([]), false);
  });
});

describe("o cartão", () => {
  it("na véspera: por onde começar, o que falta e a mensagem; desligado, nada", async () => {
    const c = casa({ eventos: [vem(3), rotina("Limpar o box", "Banheiro"), rotina("Lavar o piso", "Banheiro"), rotina("Limpar o forno", "Cozinha"), rotina("Regar", "")] });
    await c.em(2, 17);
    const { visita: v, tem, guia } = c.cartao();
    assert.equal(tem, true);
    assert.equal(guia, undefined);
    assert.deepEqual([v.titulo, v.quando, v.hoje, v.cal], ["Diarista", "amanhã às 08:00", false, ANA]);
    assert.deepEqual(v.comodos.map((x) => [x.nome, [...x.itens].sort()]), [["Banheiro", ["Lavar o piso", "Limpar o box"]], ["Cozinha", ["Limpar o forno"]]]);
    assert.deepEqual(v.falta, ["Água sanitária", "Esponja"]);
    assert.match(v.texto, /^Oi! Tudo certo para amanhã, às 08:00\?/);
    assert.ok(v.link.startsWith(`https://wa.me/${FONE}?text=Oi!`));
    c.store.setApp({ diarista: null });
    c.home.rebuild();
    assert.equal(c.cartao(), null);
  });
  it("no dia vale até ela sair; o de hoje vem antes do de amanhã; o de dia todo, o dia inteiro", async () => {
    const c = casa({ eventos: [vem(3), vem(4, { start: dia(4), end: dia(5) })], produtos: null });
    await c.em(3, 9);
    assert.deepEqual([c.cartao().tem, c.cartao().visita.hoje, c.cartao().visita.quando], [false, true, "hoje às 08:00"]);
    await c.em(3, 16, 1);
    assert.equal(c.cartao().visita.quando, "amanhã, o dia todo");
    assert.match(c.cartao().visita.texto, /^Oi! Tudo certo para amanhã\?/);
    await c.em(4, 22);
    assert.equal(c.cartao().visita.hoje, true);
    await c.em(5, 8);
    assert.equal(c.cartao().visita, undefined);
  });
  it("outro nome na agenda, a casa vazia e uma rotina com o nome dela", async () => {
    const c = casa({ eventos: [vem(3, { summary: "Faxina: Carla" }), { ...rotina("Diarista", "Sala", 3), uid: "outra" }] });
    assert.equal(c.cartao().visita, undefined);
    c.store.setApp({ diarista: { on: true, palavra: "faxina" } });
    c.home.rebuild();
    assert.equal(c.cartao().visita.titulo, "Faxina: Carla");
    c.store.setApp({ away: { from: "2026-11-03", to: "2026-11-05" } });
    c.home.rebuild();
    assert.equal(c.cartao().visita, undefined);
  });
  it("os cômodos: os que têm mais primeiro, sem repetir, e a manutenção vencida entra", () => {
    const ix = {
      routines: [{ kind: "rotina", summary: "Varrer", late: 1, rooms: ["Sala"] }, { kind: "rotina", summary: "varrer", yesterday: true, rooms: ["Sala"] }, { kind: "rotina", summary: "Feita", late: 1, done: {}, rooms: ["Sala"] }],
      maint: [{ kind: "manutencao", summary: "Limpar o filtro", state: "vencida", rooms: ["Cozinha"] }, { kind: "manutencao", summary: "Lavar a coifa", state: "vencida", rooms: ["Cozinha"] }, { kind: "manutencao", summary: "Em dia", state: "ok", rooms: ["Cozinha"] }],
    };
    assert.deepEqual(porOndeComecar(ix, Date.now()), [{ nome: "Cozinha", itens: ["Limpar o filtro", "Lavar a coifa"] }, { nome: "Sala", itens: ["Varrer"] }]);
  });
  it("os produtos: de 10 em 10 minutos, só com ela para vir; o erro fica no registro e o que ele disse continua", async () => {
    const c = casa({ eventos: [vem(4)] });
    await c.em(2, 17);
    assert.equal(c.vezes(), 0);
    await c.em(3, 9);
    await c.em(3, 9, 5);
    assert.equal(c.vezes(), 1);
    c.home.diarista.limpeza.produtos = async () => Promise.reject(new Error("O EconomIA não respondeu."));
    await c.em(3, 9, 11);
    await c.em(3, 9, 22);
    assert.deepEqual(c.cartao().visita.falta, ["Água sanitária", "Esponja"]);
    assert.equal(c.log.lines.filter((l) => /não respondeu/.test(String(l))).length, 1);
  });
});

describe("o que muda no caminho", () => {
  it("ligou no EconomIA: os produtos vêm na volta seguinte; desligou, saem", async () => {
    const c = casa({ eventos: [vem(3, { end: undefined })] });
    c.home.diarista.limpeza.info = () => null;
    await c.em(2, 17);
    assert.deepEqual([c.cartao().tem, c.cartao().visita.falta, c.vezes()], [false, [], 0]);
    c.home.diarista.limpeza.info = () => ({});
    await c.em(2, 17, 1);
    assert.deepEqual([c.cartao().tem, c.cartao().visita.falta.length], [true, 2]);
    c.home.diarista.limpeza.info = () => null;
    await c.em(2, 17, 2);
    assert.deepEqual(c.cartao().visita.falta, []);
    c.home.diarista.busy = true;
    await c.em(2, 17, 3); // uma volta de cada vez
    assert.equal(c.vezes(), 1);
  });
  it("guarda as 60 contas mais novas; um GerencIA sem a lista também recebe a conta", async () => {
    const c = casa({ opcoes: { conta: true, valor: 100 }, gerencia: { ligado: true } });
    c.store.data.faxina.contas = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`velha-${i}`, "2026-10-01"]));
    await c.em(3, 9);
    assert.equal(c.pedidos.length, 1);
    const l = Object.keys(c.store.data.faxina.contas);
    assert.deepEqual([l.length, l[0]], [60, "velha-1"]);
  });
});

describe("o aviso da véspera", () => {
  it("às 18h, uma vez, com o WhatsApp no aviso; desligado, nada", async () => {
    const c = casa({ opcoes: { avisar: true }, eventos: [vem(3), rotina("Limpar o box", "Banheiro")] });
    await c.em(2, 17, 59);
    assert.equal(c.avisos().length, 0);
    await c.em(2, 18);
    await c.em(2, 18, 1);
    const [a, ...mais] = c.avisos();
    assert.equal(mais.length, 0);
    assert.match(a.title, /🧹 Diarista, amanhã às 08:00/);
    assert.equal(a.message, "Começar por: Banheiro.\nFalta: Água sanitária, Esponja.");
    assert.deepEqual(a.data.actions.map((x) => [x.action, x.title]), [["URI", "Mandar no WhatsApp"]]);
    assert.ok(a.data.actions[0].uri.startsWith("https://wa.me/"));
    const d = casa({});
    await d.em(2, 18);
    assert.equal(d.avisos().length, 0);
  });
  it("sem nada atrasado e sem produto, a frase curta", async () => {
    const c = casa({ opcoes: { avisar: true }, produtos: [] });
    await c.em(2, 19);
    assert.equal(c.avisos()[0].message, "Nenhum cômodo atrasado.");
  });
});

describe("o pagamento em Contas a pagar", () => {
  const paga = { conta: true, valor: 180 };
  it("no dia, uma vez; na véspera e sem o valor, nada", async () => {
    const c = casa({ opcoes: paga, gerencia: { ligado: true, contas: [] } });
    await c.em(2, 20);
    assert.deepEqual(c.pedidos, []);
    await c.em(3, 0, 1);
    await c.em(3, 9);
    assert.deepEqual(c.pedidos, [["nova", { descricao: "Diarista", valor: 180, vencimento: "2026-11-03", repete: "nao" }]]);
    assert.deepEqual(Object.values(c.store.data.faxina.contas), ["2026-11-03"]);
    const d = casa({ opcoes: { conta: true }, gerencia: { ligado: true, contas: [] } });
    await d.em(3, 9);
    assert.deepEqual(d.pedidos, []);
  });
  it("o GerencIA sem resposta: tenta de novo em 5 minutos; se a conta já está lá, não faz outra", async () => {
    const c = casa({ opcoes: paga, gerencia: { ligado: true, contas: [] } });
    c.g.falha = "sem resposta";
    await c.em(3, 9);
    await c.em(3, 9, 1);
    assert.equal(c.pedidos.length, 1);
    await c.em(3, 9, 6);
    assert.equal(c.pedidos.length, 2);
    c.g.state.contas = [{ descricao: "diarista", vencimento: "2026-11-03" }];
    await c.em(3, 9, 12);
    assert.equal(c.pedidos.length, 2);
    assert.equal(Object.keys(c.store.data.faxina.contas).length, 1);
    c.g.state = { ligado: false, contas: [] };
    c.store.data.faxina.contas = {};
    await c.em(3, 9, 30);
    assert.equal(c.pedidos.length, 2, "o GerencIA desligado");
  });
});

describe("a guia do eSocial", () => {
  const outubro = [5, 7, 9, 12, 14, 16].map((d) => vem(d, {}, 10));
  it("aparece 7 dias antes, avisa na véspera e sai quando paga; o Desfazer traz de volta", async () => {
    const c = casa({ eventos: outubro, opcoes: { avisar: true } });
    await c.em(11, 9);
    assert.equal(c.cartao().guia, undefined);
    await c.em(12, 9);
    assert.deepEqual(c.cartao().guia, { mes: "2026-10", vence: "2026-11-19", dias: 7 });
    await c.em(17, 18);
    assert.equal(c.avisos().length, 0);
    await c.em(18, 18);
    await c.em(18, 18, 1);
    assert.equal(c.avisos().length, 1);
    assert.equal(c.avisos()[0].message, "É a de 10/2026. Depois de pagar, marque no Agora.");
    await c.em(25, 9);
    assert.equal(c.cartao().guia.dias, -6, "vencida");
    c.home.diarista.pagouGuia("2026-10");
    c.home.rebuild();
    assert.equal(c.cartao().guia, undefined);
    c.home.diarista.pagouGuia("2026-10", false);
    c.home.rebuild();
    assert.equal(c.cartao().guia.mes, "2026-10");
    assert.throws(() => c.home.diarista.pagouGuia("ontem"), /Mês inválido/);
    await c.em(30, 9);
    assert.equal(c.cartao().guia, undefined, "10 dias depois, sai sozinha");
  });
  it("quem vem 2 dias por semana não tem guia", async () => {
    const c = casa({ eventos: [5, 7, 12, 14, 19, 21].map((d) => vem(d, {}, 10)) });
    await c.em(16, 9);
    assert.equal(c.cartao().guia, undefined);
  });
});

describe("os produtos de limpeza do EconomIA", () => {
  it("só com o endereço no arquivo de lá; a chave e o nome do app vão no pedido", async () => {
    const vistos = [];
    const srv = http.createServer((req, res) => {
      vistos.push([req.method, req.url, req.headers["x-app"], req.headers.authorization]);
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ produtos: [" Água   sanitária ", "Esponja", "Esponja", "", null] }));
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    try {
      const l = new Limpeza({ shareDir: dir, log: makeLog() });
      const grava = (j) => (fs.mkdirSync(path.join(dir, "economia"), { recursive: true }), fs.writeFileSync(path.join(dir, "economia", "integracao.json"), JSON.stringify({ chave: "k", url: `http://127.0.0.1:${srv.address().port}`, ...j })));
      grava({ compras: "/api/integracao/compras", compras_de: ["CronologIA"] });
      assert.equal(l.info(), null, "um EconomIA de antes");
      grava({ limpeza: "/api/integracao/limpeza" });
      mock.timers.reset();
      assert.deepEqual(await l.produtos(), ["Água sanitária", "Esponja"]);
      assert.deepEqual(vistos, [["GET", "/api/integracao/limpeza", "CronologIA", "Bearer k"]]);
    } finally {
      srv.close();
    }
  });
});
