// tests/ui: cada linha da Tela cheia (painel.js: o _pnLine e o _pnBill), um caso de cada: o compromisso (o horário, o
// calendário, o lugar e quanto já passou), o remédio (atrasado em minutos ou em horas, na hora, o Tomei), a rotina (os
// pontos, o Quem fez rápido ou a marca), a tarefa do ResolvIA (venceu ontem, há dias, às tantas, hoje; os pontos com o
// Quem fez rápido para até 3 pessoas), a manutenção (o Feito, o Quem fez, ou nada quando não muda de data) e a conta
// (quando vence, o valor, o Paguei). E os quadros do CorrerIA (_pnLista, _pnTempo, _pnCartoes): as linhas com barras ou
// sem números, em colunas, em cartões, e a previsão do tempo com e sem o dia de hoje. Nomes inventados (Ana, Beto).
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { html, nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render } from "../_lit.mjs";
import { TempoMixin } from "../../frontend/src/tempo-ui.js";
import { PainelMixin, buscaTarefas, buscaPainel, cleanQuadro, cleanTempo } from "../../frontend/src/painel.js";

const NOW = at(2026, 11, 17, 17, 20);
class Casa {
  constructor({ placar = true, quemFez = false, pessoas = ["Ana", "Beto"] } = {}) {
    this.placar = placar;
    this.quemFez = quemFez;
    this.pessoas = pessoas;
    this._dark = false;
  }
  requestUpdate() {}
  _ix() {
    return { people: [{ name: "Rex", pet: true }] };
  }
  _pColor() {
    return { id: "azul", fill: "#4dabf7", ink: "#1c7ed6" };
  }
  _colorOfEvent() {
    return { id: "verde", fill: "#8BD45F", ink: "#3F7A17" };
  }
  _scoreOn() {
    return this.placar;
  }
  _score() {
    return { participants: this.pessoas };
  }
  _pickWho() {
    return this.quemFez;
  }
  _renderQuickWho(nome, n) {
    return html`<span class="qw">Quem fez ${nome} (${n})</span>`;
  }
  _renderChk(it) {
    return html`<span class="chk">marca ${it.summary}</span>`;
  }
  _cal(id) {
    return id === "calendar.ana" ? { name: "Pessoal (Ana)" } : null;
  }
  _panelHead(ic, tom, titulo, sub, { extra } = {}) {
    return html`<h2 data-ic=${ic}>${titulo}${extra}</h2>`;
  }
  _doseVerb(who, longo) {
    return longo ? `Marcar que ${who} tomou` : "Tomei";
  }
}
const Painel = PainelMixin(TempoMixin(Casa));
const limpo = (t) => t.replace(/\s+/g, " ").trim();
const linha = (p, x, o = {}) => limpo(text(p._pnLine(x, NOW, o)));
const ev = (over = {}) => ({ kind: "evento", at: at(2026, 11, 17, 17, 0), ref: { summary: "Reunião", cal: "calendar.ana", uid: "r", start: at(2026, 11, 17, 17, 0), end: at(2026, 11, 17, 18, 0), location: "Escola", ...over } });
const dose = (over = {}) => ({ kind: "remedio", at: null, ref: { key: "d", summary: "Losartana", who: "Ana", dose: "1", state: "atrasado", ...over } });

describe("each line of the Tela cheia", () => {
  it("an appointment: going on now (the bar of how much went by), as the next one, or until when", () => {
    const p = new Painel();
    assert.equal(linha(p, ev(), { live: true }), "Reunião até 18:00 · Pessoal (Ana) · Escola");
    assert.match(render(p._pnLine(ev(), NOW, { live: true })).html, /pn-went[\s\S]*width:33%/, "20 of 60 minutes");
    assert.equal(linha(p, ev(), { hero: true }), "Reunião 17:00 – 18:00 · Pessoal (Ana) · Escola");
    assert.equal(linha(p, ev({ cal: "calendar.x", location: "" }), { time: true }), "17:00 Reunião até 18:00");
    assert.doesNotMatch(render(p._pnLine(ev(), NOW, { hero: true })).html, /pn-went/, "only what is going on has the bar");
  });

  it("a medicine: late in minutes or in hours, now, the dose; Tomei only when it is not later; whose dose", () => {
    const p = new Painel();
    assert.equal(linha(p, dose({ late_min: 40 })), "Losartana Dose: 1 · atrasado 40 min A Tomei");
    assert.equal(linha(p, dose({ late_min: 150, dose: "" })), "Losartana atrasado 2 h A Tomei");
    assert.equal(linha(p, dose({ late_min: 0 })), "Losartana Dose: 1 · atrasado A Tomei");
    assert.equal(linha(p, dose({ state: "agora" })), "Losartana Dose: 1 · hora de tomar A Tomei");
    assert.equal(linha(p, dose({ state: "depois" }), { soon: true }), "Losartana Dose: 1 A");
  });

  it("a task of the ResolvIA: when it was due; the points with Quem fez for up to 3 people, else Concluir", () => {
    const tarefa = (over = {}) => ({ kind: "tarefa", at: null, ref: { key: "t", summary: "Regar", listName: "Casa", allDay: true, due: "2026-11-17", overdue: false, days: 0, points: 0, ...over } });
    const p = new Painel();
    assert.equal(linha(p, tarefa({ overdue: true, days: -1 })), "Regar venceu ontem · Casa · ResolvIA");
    assert.equal(linha(p, tarefa({ overdue: true, days: -4 })), "Regar venceu há 4 dias · Casa · ResolvIA");
    assert.equal(linha(p, tarefa({ overdue: true, allDay: false, due: at(2026, 11, 17, 9, 0).toISOString() })), "Regar venceu às 09:00 · Casa · ResolvIA");
    assert.equal(linha(p, tarefa({ overdue: true })), "Regar venceu hoje · Casa · ResolvIA");
    assert.equal(linha(p, tarefa({ allDay: false, due: at(2026, 11, 17, 19, 0).toISOString() })), "Regar até 19:00 · Casa · ResolvIA");
    const depois = { ...tarefa({ allDay: false, due: at(2026, 11, 17, 19, 0).toISOString() }), at: at(2026, 11, 17, 19, 0) };
    assert.equal(linha(p, depois, { soon: true, time: true }), "19:00 Regar Casa · ResolvIA", "later on: the time in front, no button");
    assert.equal(linha(p, tarefa({ points: 5 })), "Regar Casa · ResolvIA +5 Quem fez Regar (5)");
    const muitos = new Painel({ pessoas: ["Ana", "Beto", "Caio", "Duda"] });
    assert.equal(linha(muitos, tarefa({ points: 5 })), "Regar Casa · ResolvIA +5");
    assert.match(render(muitos._pnLine(tarefa({ points: 5 }), NOW)).html, /aria-label="Concluir Regar"/);
  });

  it("a maintenance: when it was due; Feito, or Quem fez, or nothing when it does not move", () => {
    const manut = (over = {}) => ({ kind: "manutencao", at: null, ref: { key: "m", summary: "Filtro", days: 0, canMove: true, points: 0, who: "Beto", ...over } });
    const p = new Painel();
    assert.match(linha(p, manut({ days: -3 })), /^Filtro venceu há 3 dias.*Feito$/);
    assert.match(linha(p, manut({ days: -1 })), /^Filtro venceu ontem/);
    assert.match(linha(p, manut()), /^Filtro é hoje/);
    assert.match(render(p._pnLine(manut({ days: -1 }), NOW)).html, /dose-btn atrasado/);
    assert.match(render(p._pnLine(manut(), NOW)).html, /dose-btn agora/);
    assert.doesNotMatch(linha(p, manut({ canMove: false })), /Feito/);
    assert.match(linha(new Painel({ quemFez: true }), manut({ points: 10 })), /\+10 Quem fez Filtro \(10\)$/);
  });

  it("a routine: the points and the mark, or Quem fez", () => {
    const rotina = { kind: "rotina", at: null, ref: { key: "r", summary: "Louça", who: "Ana", points: 10, period: "noite", time: "", done: null, part: null } };
    assert.match(linha(new Painel(), rotina), /\+10 marca Louça$/);
    assert.match(linha(new Painel({ quemFez: true }), rotina), /\+10 Quem fez Louça \(10\)$/);
    assert.doesNotMatch(linha(new Painel({ placar: false }), rotina), /\+10/, "no placar: no points");
  });

  it("a bill: when it is due, the value, Paguei; from the GerencIA or from the calendar", () => {
    const p = new Painel();
    const conta = (due, over = {}) => ({ id: "b", source: "gerencia", title: "Luz", value: 1245.9, due, paid: false, overdue: false, ...over });
    const t = (b) => limpo(text(p._pnBill(b, NOW)));
    assert.match(t(conta("2026-11-16", { overdue: true })), /^16 Luz · R\$\s1\.245,90 venceu ontem · GerencIA Paguei$/);
    assert.match(t(conta("2026-11-10", { overdue: true })), /venceu há 7 dias/);
    assert.match(t(conta("2026-11-17", { overdue: true })), /R\$\s1\.245,90 venceu · GerencIA/);
    assert.match(t(conta("2026-11-17")), /vence hoje/);
    assert.match(t(conta("2026-11-18")), /vence amanhã/);
    assert.match(t(conta("2026-11-25", { value: null, source: "calendario", item: { summary: "Luz" } })), /^25 Luz vence em 8 dias Paguei$/);
    assert.match(render(p._pnBill(conta("2026-11-17"), NOW)).html, /dose-btn agora/);
    assert.match(render(p._pnBill(conta("2026-11-16", { overdue: true }), NOW)).html, /dose-btn atrasado/);
    // 1.180.0: o dia em que vou pagar, ao lado do vencimento
    assert.match(t(conta("2026-11-25", { plan: "2026-11-17" })), /vence em 8 dias · pagar hoje · GerencIA/);
  });
});

describe("the quadros of the CorrerIA", () => {
  const p = new Painel();
  const html_ = (v) => render(v).html;
  it("the lines: bars from the numbers (the highlighted one without), none without numbers, in columns; ‹ › only with more lists", () => {
    const q = { titulo: "Energia", n: 1, de: 2, linhas: [{ nome: "Total", valor: "12 kWh", destaque: true, n: 12 }, { nome: "Geladeira", valor: "4 kWh", n: 4 }, { nome: "Forno", valor: "8 kWh", n: 8 }, { nome: "Nota", valor: "ok" }] };
    const h = html_(p._pnLista(q, "esquerda"));
    assert.match(h, /data-ic="activity"/);
    assert.match(h, /<div class="big"><dt>Total<\/dt>/);
    assert.match(h, /pn-qd-bar"><dt>Geladeira[^]*width:33%/, "of the biggest number, the total too");
    assert.match(h, /pn-qd-bar"><dt>Forno[^]*width:67%/);
    assert.match(h, /<div class=""><dt>Nota<\/dt><dd>ok<\/dd>/, "no number: a plain line");
    assert.match(h, /1 de 2[^]*Lista anterior[^]*Próxima lista/);
    const sem = html_(p._pnLista({ titulo: "Portas", n: 1, de: 1, colunas: 2, linhas: [{ nome: "Sala", valor: "fechada" }] }, "meio"));
    assert.match(sem, /<dl class="pn-qd cols" style="--c:2">/);
    assert.doesNotMatch(sem, /pn-nav/);
    const zero = html_(p._pnLista({ titulo: "Zeros", linhas: [{ nome: "A", valor: "0", n: 0 }] }, "meio"));
    assert.match(zero, /<dl class="pn-qd" style="">/, "all zero: no bars");
    // 1.197.0 (o CorrerIA 1.135.0): a linha com de vai na escala dela (a bateria de 0 a 100), sem passar da barra inteira
    const de = html_(p._pnLista({ titulo: "Celulares", linhas: [{ nome: "Beto", valor: "40%", n: 40, de: 100 }, { nome: "Geladeira", valor: "200 W", n: 200 }, { nome: "Outro", valor: "150", n: 150, de: 100 }] }, "meio"));
    assert.match(de, /pn-qd-bar"><dt>Beto[^]*?width:40%/);
    assert.match(de, /pn-qd-bar"><dt>Geladeira[^]*?width:100%/);
    assert.match(de, /pn-qd-bar"><dt>Outro[^]*?width:100%/);
    const deZero = html_(p._pnLista({ titulo: "Zeros", linhas: [{ nome: "Ana", valor: "0%", n: 0, de: 100 }, { nome: "Casa", valor: "0", n: 0 }] }, "meio"));
    assert.match(deZero, /<dl class="pn-qd barras" style="">/);
    assert.match(deZero, /pn-qd-bar"><dt>Ana[^]*?width:2%/, "zero de 100: o mínimo");
    assert.match(deZero, /<div class=""><dt>Casa<\/dt>/, "sem de e o maior zero: sem barra");
    assert.equal(p._pnLista(null), nothing);
    assert.equal(p._pnLista({ placar: true }), nothing);
  });
  it("in cards: the summary on top; the big text short, the long one small; the icon of the line, of the quadro or the sensor", () => {
    const q = { titulo: "Ar", estilo: "cartoes", ic: "ar", linhas: [{ nome: "Casa", valor: "24°", destaque: true }, { nome: "Sala", valor: "22°", cartao: { ic: "frio", titulo: "Frio" }, tom: "frio" }, { nome: "Quarto", valor: "desligado há duas horas" }, { nome: "Varanda", valor: "", cartao: { ic: "nada", grande: "30°", pequeno: "sol" } }] };
    const h = html_(p._pnLista(q, "meio"));
    assert.match(h, /<p class="pn-card-resumo"><span>Casa<\/span><b>24°<\/b><\/p>/);
    assert.match(h, /pn-cards" style="--c:2"/, "cards: two columns at first");
    assert.match(h, /pn-card ic-frio frio[^]*Sala[^]*pn-card-g">22°[^]*pn-card-t">Frio/);
    assert.match(h, /pn-card ic-ar [^]*Quarto[^]*pn-card-p">desligado há duas horas/);
    assert.doesNotMatch(h, /pn-card-g">desligado/);
    assert.match(h, /pn-card ic-ar [^]*Varanda[^]*pn-card-g">30°[^]*pn-card-p">sol/);
    const semIc = html_(p._pnCartoes({ linhas: [{ nome: "X", valor: "1" }] }, 3));
    assert.match(semIc, /pn-card ic-sensor/);
    assert.match(semIc, /--c:3/);
  });
  it("the weather: now, today's max and min, the days; without today or other days, only now; an unknown sky: the cloud", () => {
    const t = (tempo) => html_(p._pnLista({ titulo: "Tempo", tempo }, "esquerda"));
    const h = t({ un: "°C", agora: { cond: "rainy", temp: 21, texto: "Chuva" }, dias: [{ curto: "Hoje", cond: "rainy", max: 25, min: null, chuva: 80, texto: "Chuva" }, { curto: "Sex", cond: "?", max: null, min: 15, chuva: 10, texto: "?" }] });
    assert.match(h, /21<small>°C<\/small>/);
    assert.match(h, /aria-label="Máxima">[^]*25°<\/span><span class="mn" aria-label="Mínima">[^]*<\/span>/);
    assert.match(h, /--n:2/);
    assert.match(h, /<li class="chove">/);
    const so = t({ un: "°C", agora: { cond: "nada", temp: null, texto: "" }, dias: [{ curto: "Sáb", cond: "sunny", max: 30, min: 20 }] });
    assert.match(so, /<b>–<\/b>/, "no temperature now: a dash");
    assert.doesNotMatch(so, /pn-tp-hoje|pn-tp-dias/);
    const semMax = t({ un: "°C", agora: { cond: "sunny", temp: 30, texto: "Sol" }, dias: [{ curto: "Hoje", cond: "sunny", max: null, min: null }] });
    assert.doesNotMatch(semMax, /pn-tp-hoje/, "today without max and min: nothing");
    const vazio = t({ un: "°C", agora: { cond: "sunny", temp: 30, texto: "Sol" }, dias: [] });
    assert.doesNotMatch(vazio, /pn-tp-hoje/);
  });
});

describe("O dia todo, at the end of Depois", () => {
  it("up to 4 chips, then +N; one of several days says until when; one that ends today does not", () => {
    const p = new Painel();
    const NOWD = new Date(2026, 10, 17, 12);
    const dia = (summary, d1, d2, allDay = true) => ({ summary, cal: "calendar.casa", allDay, start: new Date(2026, 10, d1), end: new Date(2026, 10, d2) });
    assert.equal(p._pnAllDay([], NOWD), nothing);
    let t = text(p._pnAllDay([dia("Viagem", 16, 20), dia("Feriado", 17, 18), dia("Plantão", 17, 18, false)], NOWD)).replace(/\s+/g, " ");
    assert.match(t, /O dia todo Viagem · até [^F]+Feriado Plantão/);
    assert.doesNotMatch(t, /Feriado ·/);
    t = text(p._pnAllDay([1, 2, 3, 4, 5].map((i) => dia(`D${i}`, 17, 18)), NOWD)).replace(/\s+/g, " ");
    assert.match(t, /D1 D2 D3 \+2$/);
    t = text(p._pnAllDay([1, 2, 3, 4].map((i) => dia(`D${i}`, 17, 18)), NOWD)).replace(/\s+/g, " ");
    assert.match(t, /D1 D2 D3 D4$/, "exactly 4: all of them");
  });
});

describe("the Procurar of the panel: the other things it finds", () => {
  const now = new Date(2026, 10, 17, 12);
  it("a medicine at a later time is the same; a task with a time; nothing to look in", () => {
    const ix = {
      catalog: [
        { kind: "remedio", summary: "Losartana", cal: "c", who: "Ana", dose: "1", next: "2026-11-18", time: "08:00" },
        { kind: "remedio", summary: "Losartana", cal: "c", who: "Ana", dose: "1", next: "2026-11-18", time: "20:00" },
        { kind: "rotina", summary: "Lavar louça" },
      ],
      todos: { items: [{ summary: "Lavar o carro", due: "2026-11-18T09:30:00-03:00", allDay: false }] },
    };
    const r = buscaTarefas(ix, "la");
    assert.deepEqual(r.lista.map((x) => [x.ref.summary, x.when, x.time]), [["Lavar o carro", "2026-11-18", "09:30"], ["Lavar louça", "", ""]]);
    assert.equal(buscaTarefas(ix, "losartana").lista[0].time, "08:00", "one medicine: its first time");
    assert.equal(buscaTarefas(null, undefined), null);
    assert.deepEqual(buscaPainel({}, "xx", now), { grupos: [], total: 0 });
  });
  it("an appointment going on since yesterday is today, now; without uid by its name; a bill without due date; a sheet with only its block", () => {
    const ix = {
      events: [
        { summary: "Plantão da feira", cal: "c", start: new Date(2026, 10, 16, 20), end: new Date(2026, 10, 17, 14) },
        { summary: "Feira", cal: "c", start: new Date(2026, 10, 19, 8), end: new Date(2026, 10, 19, 9), location: "" },
        { summary: "Feira", cal: "c", start: new Date(2026, 10, 26, 8), end: new Date(2026, 10, 26, 9) },
      ],
      gerencia: { contas: [{ id: 1, descricao: "Feira do mês", valor: 300 }, { id: 2, descricao: "Feira paga", pago: true }] },
      memo: [null, { bloco: "Feira", bloco_id: "b", inicio: "07:00", texto: "**Feira**\n☐ comprar pão na feira", amanha: true }],
    };
    const r = buscaPainel(ix, "feira", now);
    const ev = r.grupos.find((g) => g.kind === "evento");
    assert.deepEqual(ev.lista.map((x) => [x.ref.summary, x.when, x.time, x.agora]), [["Plantão da feira", "2026-11-17", "", true], ["Feira", "2026-11-19", "08:00", false]]);
    const conta = r.grupos.find((g) => g.kind === "conta");
    assert.deepEqual([conta.total, conta.lista[0].when], [1, ""]);
    const nota = r.grupos.find((g) => g.kind === "anotacao").lista[0];
    assert.deepEqual([nota.ref.summary, nota.ref.linha, nota.when], ["Feira", "comprar pão na feira", "2026-11-18"]);
  });
});

describe("what comes from the CorrerIA, cleaned: the other cases", () => {
  it("a line without name nor value goes; the tom only late or today; a card with only an unknown icon is none; the big text of a card", () => {
    const q = cleanQuadro({ titulo: "Ar", n: 1, de: 1, linhas: [{ nome: "", valor: "" }, { nome: "Sala", valor: "22°", tom: "atrasado", cartao: { ic: "nada" } }, { nome: "Quarto", valor: "x", tom: "outro", cartao: { grande: "30°" } }] });
    assert.deepEqual(q.linhas.map((l) => [l.nome, l.tom, l.cartao]), [["Sala", "atrasado", undefined], ["Quarto", undefined, { grande: "30°" }]]);
  });
  it("the weather: no unit is °C; only a temperature now is enough; a sky unknown, none", () => {
    assert.deepEqual(cleanTempo({ agora: { temp: 21.4, cond: "nada" } }), { un: "°C", agora: { cond: "", texto: "", temp: 21 }, dias: [] });
    assert.equal(cleanTempo({ agora: { texto: " " } }), null);
    assert.equal(cleanTempo({ agora: "sol" }), null);
  });
});
