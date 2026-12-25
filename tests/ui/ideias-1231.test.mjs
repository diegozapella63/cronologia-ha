// CronologIA 1.231.0 (o dono: "Limite zerado pode iniciar sub agentes e fazer todos os apps e todas as ideias"), as telas: o
// Baixar PDF desligado sem nenhum cartão, e o último dia do mês e o último dia útil da conta e da rotina (CR-R41). A casa é inventada.
import { registerHooks } from "node:module";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const { render, text, click, controls, fakeApi } = await import("../_lit.mjs");
const { html } = await import("../../frontend/vendor/lit-all.min.js");
const { App, NOW } = await import("./_h_models.mjs");
const { renderCronologiaRelatorio } = await import("../../frontend/src/graficos-relatorio.js");
const { CARTOES_RELATORIO } = await import("../../cronologia/rootfs/app/lib/relatorio-textos.js");

const ic = (n) => html`<i data-ic=${n}></i>`;
beforeEach(() => mock.timers.enable({ apis: ["Date"], now: NOW.getTime() })); // quarta-feira, 18/11/2026, às 10h
afterEach(() => mock.timers.reset());

describe("o Baixar PDF com todos os cartões escondidos", () => {
  const st = (total = 3) => ({
    periodo: { startYmd: "2026-11-01", startBr: "01/11/2026", endBr: "30/11/2026", dias: 30, semana: 1 },
    notas: [],
    resumo: { total, mediaDia: 0.1, eventos: 1, eventosRealizados: 1, eventosPct: 100, rotinasTotal: 1, rotinasFeitas: 1, rotinasPct: 100, remediosTotal: 0, remediosTomados: 0, remediosPct: 0, pontosTotal: 0 },
    remedios: [], rotinas: [{ nome: "Regar as plantas", tipo: "rotina", quem: "Ana", comodos: [], feitas: 1, previstas: 1, pct: 100 }], compromissos: [], compromissosTotal: 0, pontos: [],
  });
  const tela = (app = {}, dados = st()) =>
    render(renderCronologiaRelatorio({
      _now: NOW.getTime(), _desk: true, _relData: dados, _cals: () => [], _scoreOn: () => false, _loadGrafRel() {}, requestUpdate() {}, _secHead: () => "", _renderHead: () => "", _app: (k, d) => app[k] ?? d, _openSheet() {},
    }, ic)).html;
  const todos = CARTOES_RELATORIO.map((c) => c.id);
  it("nada para baixar: o botão fica, desligado; com um cartão à vista, é o link de sempre", () => {
    const v = tela({ relatorio_ocultos: todos });
    assert.match(v, /<button type="button" class="btn primary rep-pdf" disabled/);
    assert.doesNotMatch(v, /<a class="btn primary rep-pdf"/);
    assert.match(tela({ relatorio_ocultos: todos.filter((id) => id !== "rotinas") }), /<a class="btn primary rep-pdf"[^>]*download="cronologia-relatorio-2026-11-01\.pdf"/);
    // os outros escondidos e só um cartão sem nada para mostrar: também não há o que baixar
    assert.match(tela({ relatorio_ocultos: todos.filter((id) => id !== "remedios") }), /rep-pdf" disabled/);
  });
  it("enquanto o relatório não veio, e no período sem nada registrado, o link continua", () => {
    assert.match(tela({ relatorio_ocultos: todos }, null), /<a class="btn primary rep-pdf"/);
    assert.match(tela({ relatorio_ocultos: todos }, st(0)), /<a class="btn primary rep-pdf"/);
  });
});

describe("CR-R41: o último dia do mês e o último dia útil", () => {
  const ULTIMO = "FREQ=MONTHLY;BYMONTHDAY=-1";
  const UTIL = "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1";
  const nova = (kind, muda = {}, o = {}) => {
    const a = new App(o);
    a._openKindForm({ kind });
    Object.assign(a._form, { title: "Nome", value: "10" }, muda);
    return a;
  };
  const CONTA = (extra) => ({ kind: { kind: "conta", value: 900, notes: "" }, cal: "calendar.casa", uid: "alu", rid: "20261231", summary: "Aluguel", start: new Date(2026, 11, 31), end: new Date(2027, 0, 1), allDay: true, rrule: ULTIMO, raw: {}, ...extra });
  const aberta = (ev) => {
    const a = new App();
    a._openKindForm({ ev });
    return a;
  };
  const tela = (a) => a._renderKindForm();
  const data = (a) => controls(tela(a)).find((c) => c.tag === "date-pick").attrs;
  const evento = (a, o) => a._kindEvents(a._form, o)[0];
  const marcado = (a) => [...render(tela(a)).html.matchAll(/data-valor="([^"]*)"/g)].map((m) => m[1]).filter((v) => /^no /.test(v));

  it("os três botões embaixo do Todo mês; o primeiro é o de sempre, no dia da data", () => {
    const a = nova("conta", { date: "2026-12-10" });
    assert.match(text(tela(a)), /Repete Não Todo mês Todo ano Outro No dia 10 Último dia do mês Último dia útil Calendário/);
    assert.match(render(tela(a)).html, /class="chip-row c3 no-mes" role="radiogroup" aria-label="Em que dia do mês"/);
    assert.deepEqual([marcado(a), evento(a).start, evento(a).rrule], [["no dia 10"], "2026-12-10", "FREQ=MONTHLY"]);
    // só na repetição em meses: no Todo ano, no Não e na rotina de todo dia, não
    for (const x of [nova("conta", { repeat: "anual" }), nova("conta", { repeat: "nao" }), nova("conta", { repeat: "outro", cada: { n: 2, unit: "semanas" } }), nova("rotina"), nova("rotina", { freq: "intervalo", intervalU: "dias" }), nova("remedio", { freq: "intervalo", interval: 2, intervalU: "meses" })]) assert.doesNotMatch(text(tela(x)), /Último dia/);
    for (const x of [nova("rotina", { freq: "mensal" }), nova("rotina", { freq: "intervalo", interval: 2, intervalU: "meses" }), nova("conta", { repeat: "outro", cada: { n: 2, unit: "meses" } })]) assert.match(text(tela(x)), /No dia 18 Último dia do mês Último dia útil/);
  });
  it("escolher leva a data para o dia certo do mês dela; o No dia devolve a de antes; outro mês, o fim dele", () => {
    const a = nova("conta", { date: "2027-01-31" });
    assert.match(text(tela(a)), /Nos meses curtos, no último dia\./);
    click(tela(a), "Último dia útil");
    assert.deepEqual([marcado(a), evento(a).start, evento(a).end, evento(a).rrule], [["no último dia útil"], "2027-01-29", "2027-01-30", UTIL]);
    assert.match(render(tela(a)).html, /date-pick[^>]*value="2027-01-29"|2027-01-29/, "a data da janela também");
    assert.doesNotMatch(text(tela(a)), /Nos meses curtos/);
    click(tela(a), "Último dia do mês");
    assert.deepEqual([evento(a).start, evento(a).rrule], ["2027-01-31", ULTIMO]);
    controls(tela(a)).find((c) => c.tag === "date-pick").on.pick({ detail: { value: "2027-02-10" } });
    assert.deepEqual([evento(a).start, text(tela(a)).includes("No dia 10")], ["2027-02-28", true]);
    click(tela(a), "No dia 10");
    assert.deepEqual([evento(a).start, evento(a).rrule], ["2027-02-10", "FREQ=MONTHLY"]);
    assert.ok(data(a));
  });
  it("na rotina, com a hora, o Até uma data e o «a cada 2 meses»; a de hoje que já passou começa no mês que vem", () => {
    const r = nova("rotina", { freq: "mensal", noMes: "ultimo", date: "2026-12-05", dur: "ate", until: "2027-12-31", points: 0 });
    assert.deepEqual([evento(r).start, evento(r).rrule], ["2026-12-31", `${ULTIMO};UNTIL=20271231`]);
    const h = nova("rotina", { freq: "intervalo", interval: 2, intervalU: "meses", noMes: "util", date: "2026-11-18", allDay: false, times: ["07:00"], points: 0 });
    assert.deepEqual([evento(h).start.slice(0, 16), evento(h).rrule], ["2026-11-30T07:00", "FREQ=MONTHLY;INTERVAL=2;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1"]);
    // no último dia do mês, às 10h: a das 7h é a do mês que vem, no dia certo dele
    mock.timers.setTime(new Date(2026, 10, 30, 10).getTime());
    assert.equal(evento(h).start.slice(0, 16), "2027-01-29T07:00");
  });
  it("aberta para editar: a escolha dela marcada; sem mexer na repetição, a regra fica como estava", () => {
    const a = aberta(CONTA({ rrule: `${UTIL};UNTIL=20281231` }));
    assert.deepEqual([a._form.repeat, a._form.noMes, marcado(a)], ["mensal", "util", ["no último dia útil"]]);
    a._form.value = "950";
    assert.equal(evento(a).rrule, `${UTIL};UNTIL=20281231`);
    const b = aberta(CONTA({ rrule: "FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=-1" }));
    assert.deepEqual([b._form.repeat, b._form.cada, b._form.noMes], ["outro", { n: 3, unit: "meses" }, "ultimo"]);
    click(tela(b), "Último dia útil");
    assert.deepEqual([evento(b).start, evento(b).rrule], ["2026-12-31", "FREQ=MONTHLY;INTERVAL=3;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1"]);
    click(tela(b), "No dia 31");
    assert.equal(evento(b).rrule, "FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=28,29,30,31;BYSETPOS=-1");
  });
  it("numa série que já era assim, a data desta vez fica livre; para os próximos, vai para o dia certo", () => {
    const a = aberta(CONTA());
    controls(tela(a)).find((c) => c.tag === "date-pick").on.pick({ detail: { value: "2026-12-28" } });
    assert.deepEqual([evento(a, { keepRrule: false }).start, evento(a, { keepRrule: false }).rrule], ["2026-12-28", undefined]);
    assert.deepEqual([evento(a).start, evento(a).rrule], ["2026-12-31", ULTIMO]);
    // a que passa a ser do fim do mês mostra e grava o dia certo também no «só este»
    const b = aberta(CONTA({ rrule: "FREQ=MONTHLY", start: new Date(2027, 0, 10), end: new Date(2027, 0, 11) }));
    click(tela(b), "Último dia útil");
    assert.equal(evento(b, { keepRrule: false }).start, "2027-01-29");
  });
  it("a conta que vai para o GerencIA: as escolhas só com o que ele diz que sabe, e o pedido leva o no_mes", async () => {
    const gerencia = (no_mes) => ({ home: { gerencia: { ligado: true, contas: [], categorias: [], repete: ["nao", "mensal", "anual", "meses"], ...(no_mes ? { no_mes: ["ultimo_dia", "ultimo_dia_util"] } : {}) } }, api: fakeApi({ newBill: null }) });
    assert.doesNotMatch(text(tela(nova("conta", {}, gerencia(false)))), /Último dia/);
    const pede = async (muda) => {
      const a = nova("conta", { date: "2027-01-10", ...muda }, gerencia(true));
      assert.match(text(tela(a)), /No dia 10 Último dia do mês Último dia útil/);
      await a._saveKindForm();
      const { vencimento, repete, cada, no_mes } = a.api.calls[0][1];
      return [vencimento, repete, cada, no_mes];
    };
    assert.deepEqual(await pede({ noMes: "ultimo" }), ["2027-01-31", "mensal", undefined, "ultimo_dia"]);
    assert.deepEqual(await pede({ noMes: "util", repeat: "outro", cada: { n: 2, unit: "meses" } }), ["2027-01-29", "meses", 2, "ultimo_dia_util"]);
    assert.deepEqual(await pede({ noMes: "util", repeat: "outro", cada: { n: 12, unit: "meses" } }), ["2027-01-29", "meses", 12, "ultimo_dia_util"], "a cada 12 meses, e não «todo ano», que perderia o último dia útil");
    assert.deepEqual(await pede({}), ["2027-01-10", "mensal", undefined, undefined]);
  });
});
