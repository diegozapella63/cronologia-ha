// lib/longe.js (1.221.0): a manutenção e a rotina que volta depois de feita fora dos dias que o app acompanha (de 200 atrás a 800
// à frente): antes, a de 3 em 3 anos sumia da lista logo depois do Feito, e a vencida, aos 200 dias.
import { makeLog, flushPromises } from "./helpers.mjs";
import { describe, it, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { Longe } from "../cronologia/rootfs/app/lib/longe.js";
import { ymdOf } from "../cronologia/rootfs/app/lib/kinds.js";

const CAL = "calendar.casa";
const hoje = new Date();
const dia = (n) => ymdOf(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n));
const EXTINTOR = "#manutenção\nA cada: 3 anos";
const manut = (n, over = {}) => ({ uid: "extintor", summary: "Trocar extintor", start: dia(n), end: dia(n + 1), description: EXTINTOR, ...over });
const noHA = ({ start, end, ...e }) => ({ ...e, dtstart: start, dtend: end });
const espera = (ms = 5) => new Promise((r) => setTimeout(r, ms));
afterEach(() => mock.timers.reset());

/** Um calendário de mentira (os eventos podem mudar) e o Longe dele; varrido: a procura já foi feita. */
function casa({ eventos = [], dias = [], varrido = "2026-12-01", store = null, pausa = 0 } = {}) {
  const c = { eventos, lidas: [], cai: null, mudou: 0, log: makeLog(), store: store || { data: { longe: { [CAL]: { dias, varrido } } }, saves: 0, save: () => c.store.saves++ } };
  c.ler = async (cal, de, ate) => {
    c.lidas.push([ymdOf(de), ymdOf(ate)]);
    if (c.cai && c.cai(ymdOf(de))) throw new Error("HTTP 502");
    return c.eventos.filter((e) => e.start < ymdOf(ate) && e.end > ymdOf(de)).map((e) => ({ ...e }));
  };
  c.longe = new Longe({ store: c.store, log: c.log, pausa, ler: (...a) => c.ler(...a), mudou: () => c.mudou++ });
  /** A janela do dia n chega, com os eventos dela. */
  c.chega = (n = 0, antes = []) => {
    const [de, ate] = [dia(n - 200), dia(n + 800)];
    return c.longe.chegou(CAL, { de, ate, antes, eventos: c.eventos.filter((e) => e.start < ate && e.end > de) });
  };
  c.lista = () => c.longe.eventos(CAL).map((e) => [e.uid, e.start.slice(0, 10)]);
  c.dias = () => c.store.data.longe[CAL].dias;
  c.procurou = async () => {
    while (!c.longe.sabe(CAL)) await espera();
  };
  return c;
}

describe("Longe: a próxima vez fora da janela", () => {
  it("o Feito leva para daqui a 3 anos: na lista já, sem esperar leitura nenhuma; e de novo quando o app reabre", async () => {
    const c = casa({ eventos: [manut(0), manut(2, { uid: "festa", description: "Levar o bolo" }), manut(3, { uid: "toda", rrule: "FREQ=YEARLY" })] });
    await c.chega();
    assert.deepEqual([c.lista(), c.dias(), c.lidas, c.longe.sabe(CAL)], [[], [dia(0)], [], true], "só as que esperam o Feito");
    c.eventos = [manut(1095, { description: `${EXTINTOR}\nFeito em: 24/12/2026` })];
    c.longe.mandou({ type: "calendar/event/update", entity_id: CAL, uid: "extintor", event: noHA(c.eventos[0]) });
    assert.deepEqual([c.lista(), c.dias(), c.mudou, c.lidas], [[["extintor", dia(1095)]], [dia(0), dia(1095)], 1, []]);
    await c.chega(); // o calendário avisa que mudou: ela não está mais na janela
    assert.deepEqual([c.lista(), c.dias(), c.lidas], [[["extintor", dia(1095)]], [dia(1095)], [[dia(1095), dia(1096)]]]);
    const depois = casa({ eventos: c.eventos, store: c.store });
    await depois.chega();
    assert.deepEqual([depois.lista(), depois.lidas, depois.longe.sabe(CAL)], [[["extintor", dia(1095)]], [[dia(1095), dia(1096)]], true], "um dia só é lido");
  });

  it("a vencida que completa 200 dias continua na lista, sem piscar; e a que volta para a janela sai da de longe", async () => {
    const c = casa({ eventos: [manut(-199)] });
    await c.chega();
    const antes = [...c.eventos];
    const lendo = c.chega(2, antes);
    assert.deepEqual(c.lista(), [["extintor", dia(-199)]], "antes mesmo da leitura");
    await lendo;
    assert.deepEqual([c.lista(), c.mudou], [[["extintor", dia(-199)]], 0]);
    c.eventos = [manut(5)]; // Fazer noutro dia, num app de fora
    await c.chega(2, []);
    assert.deepEqual([c.lista(), c.dias()], [[], [dia(-199), dia(5)]], "a janela diz onde ela está");
  });

  it("criada já longe, ou recriada (o Google não muda eventos): lida no dia dela, com o uid novo; apagada, sai na hora", async () => {
    const c = casa();
    await c.chega();
    c.eventos = [manut(1000, { uid: "novo", start: `${dia(1000)}T09:00:00-03:00`, end: `${dia(1000)}T10:00:00-03:00` })];
    c.longe.mandou({ type: "calendar/event/create", entity_id: CAL, event: noHA({ ...c.eventos[0], uid: undefined }) });
    await c.longe.fila;
    assert.deepEqual([c.lista(), c.mudou], [[["novo", dia(1000)]], 2]);
    c.longe.mandou({ type: "calendar/event/delete", entity_id: CAL, uid: "novo", recurrence_id: "x" });
    c.longe.mandou({ type: "call_service", entity_id: CAL, uid: "novo" });
    assert.equal(c.lista().length, 1, "um dia só de um que se repete, ou outro pedido: nada muda");
    c.longe.mandou({ type: "calendar/event/delete", entity_id: CAL, uid: "novo" });
    assert.deepEqual([c.lista(), c.dias(), c.mudou], [[], [], 3]);
    // num calendário que o app nem seguia: o dia fica anotado, para quando a janela dele chegar
    const s = casa({ eventos: [manut(1000)], dias: [] });
    s.longe.mandou({ type: "calendar/event/create", entity_id: CAL, event: noHA(manut(1000)) });
    assert.deepEqual([s.dias(), s.lidas], [[dia(1000)], []]);
    await s.chega();
    assert.deepEqual(s.lista(), [["extintor", dia(1000)]]);
  });

  it("sem resposta, nada sai da lista: lê de novo em 5 minutos; e dois avisos seguidos do calendário não leem duas vezes", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.now() });
    const c = casa({ eventos: [manut(1095), manut(-300, { uid: "caldeira" })], dias: [dia(-300), dia(1095)] });
    await c.chega();
    assert.deepEqual(c.lista(), [["caldeira", dia(-300)], ["extintor", dia(1095)]]);
    await c.chega();
    assert.equal(c.lidas.length, 2, "os mesmos dias, só depois de 5 minutos");
    c.cai = (d) => d === dia(1095);
    mock.timers.tick(5 * 60000);
    await flushPromises();
    assert.deepEqual([c.lidas.length, c.lista().length, c.longe.sabe(CAL)], [4, 2, false]);
    assert.match(JSON.stringify(c.log.lines || c.log), /calendar\.casa não respondeu \(HTTP 502\)/);
    // 1.229.0: uma linha no registro por queda, com quantos dias e quantas leituras forem
    const avisos = () => (JSON.stringify(c.log.lines || c.log).match(/não respondeu/g) || []).length;
    c.cai = () => true;
    mock.timers.tick(5 * 60000);
    await flushPromises();
    assert.deepEqual([c.lidas.length, avisos()], [6, 1]);
    c.lidas.length = 4;
    c.cai = null;
    mock.timers.tick(5 * 60000);
    await flushPromises();
    assert.deepEqual([c.lidas.length, c.lista().length, c.longe.sabe(CAL), c.dias()], [6, 2, true, [dia(-300), dia(1095)]]);
    c.cai = () => true;
    await c.longe.reler(CAL);
    assert.equal(avisos(), 2, "voltou a responder e caiu de novo: outra linha");
  });

  it("um Feito no meio de uma leitura vale mais do que ela", async () => {
    const c = casa({ eventos: [manut(-300)], dias: [dia(-300)] });
    let solta;
    const { ler } = c;
    c.ler = async (...a) => {
      const antes = await ler(...a);
      if (!solta) await new Promise((r) => (solta = r));
      return antes;
    };
    const lendo = c.chega();
    await flushPromises();
    c.eventos = [manut(1095)];
    c.longe.mandou({ type: "calendar/event/update", entity_id: CAL, uid: "extintor", event: noHA(c.eventos[0]) });
    solta();
    await lendo;
    assert.deepEqual(c.lista(), [["extintor", dia(1095)]]);
  });
});

describe("Longe: a procura das que já tinham sumido", () => {
  it("uma vez por calendário, de 3 anos atrás a 10 à frente, em pedaços de 200 dias, sem reler a janela", async () => {
    const c = casa({ varrido: "", eventos: [manut(-900, { uid: "caldeira" }), manut(3), manut(3600, { uid: "telhado", description: "#manutenção\nA cada: 10 anos" }), manut(1500, { uid: "sofa", description: "#rotina\nVolta: 5 anos depois de feita" }), manut(1500, { uid: "bodas", description: "" })] });
    await c.chega();
    assert.deepEqual([c.lista(), c.longe.sabe(CAL)], [[], false]);
    await c.procurou();
    assert.deepEqual(c.lista(), [["caldeira", dia(-900)], ["sofa", dia(1500)], ["telhado", dia(3600)]]);
    assert.deepEqual([c.longe.sabe(CAL), c.store.data.longe[CAL].varrido, c.dias()], [true, dia(0), [dia(-900), dia(3), dia(1500), dia(3600)]]);
    const pedacos = c.lidas.slice(0, -3);
    assert.ok(pedacos.length < 25 && pedacos.every(([de, ate]) => (ate <= dia(-200) || de >= dia(800)) && (Date.parse(ate) - Date.parse(de)) / 86400000 <= 201));
    assert.ok(pedacos[0][0] < dia(-1000) && pedacos.at(-1)[1] > dia(3650));
    const n = c.lidas.length;
    await c.chega(1);
    await espera(50);
    assert.equal(c.lidas.length, n + 3, "depois, só os dias delas");
  });

  it("outro app a mudou de dia ou apagou: procura uma vez para onde foi", async () => {
    const c = casa({ eventos: [manut(1095)], dias: [dia(1095)] });
    await c.chega();
    c.eventos = [manut(1300)];
    await c.chega(1);
    assert.deepEqual(c.lista(), []);
    await c.procurou();
    assert.deepEqual([c.lista(), c.dias()], [[["extintor", dia(1300)]], [dia(1300)]]);
    c.eventos = [];
    await c.chega(2);
    await c.procurou();
    const n = c.lidas.length;
    assert.deepEqual([c.lista(), c.dias(), c.longe.sabe(CAL)], [[], [], true], "apagada: saiu, e não procura para sempre");
    await c.chega(3);
    await espera(100);
    assert.equal(c.lidas.length, n);
  });

  it("o backup não espera: procura na hora, sem as pausas; sem resposta, tenta de novo em 1 hora", async () => {
    const c = casa({ varrido: "", pausa: 60000, eventos: [manut(-400)] });
    assert.equal(await c.longe.garante(CAL), true);
    await c.longe.procura(CAL);
    assert.equal(c.lidas.length, 0, "um calendário que o app não acompanha");
    await c.chega();
    assert.deepEqual(await Promise.all([c.longe.garante(CAL), c.longe.garante(CAL)]), [true, true]);
    assert.deepEqual(c.lista(), [["extintor", dia(-400)]]);
    const n = c.lidas.length;
    await c.longe.garante(CAL);
    assert.equal(c.lidas.length, n, "já procurou");
    mock.timers.enable({ apis: ["setTimeout"] });
    const f = casa({ varrido: "", eventos: [manut(-400)] });
    f.cai = () => true;
    await f.chega();
    assert.equal(await f.longe.garante(CAL), false, "1.222.0: quem pediu fica sabendo que falta");
    assert.deepEqual([f.lista(), f.longe.sabe(CAL), f.store.data.longe[CAL].varrido], [[], false, ""]);
    assert.match(JSON.stringify(f.log.lines || f.log), /não consegui procurar em calendar\.casa/);
  });
});
