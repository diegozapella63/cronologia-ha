// tests/ui: cada linha da Tela cheia (painel.js: o _pnLine e o _pnBill), um caso de cada: o compromisso (o horário, o
// calendário, o lugar e quanto já passou), o remédio (atrasado em minutos ou em horas, na hora, o Tomei), a rotina (os
// pontos, o Quem fez rápido ou a marca), a tarefa do ResolvIA (venceu ontem, há dias, às tantas, hoje; os pontos com o
// Quem fez rápido para até 3 pessoas), a manutenção (o Feito, o Quem fez, ou nada quando não muda de data) e a conta
// (quando vence, o valor, o Paguei). Nomes inventados (Ana, Beto).
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { html } from "../../frontend/vendor/lit-all.min.js";
import { text, render } from "../_lit.mjs";
import { PainelMixin } from "../../frontend/src/painel.js";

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
  _doseVerb(who, longo) {
    return longo ? `Marcar que ${who} tomou` : "Tomei";
  }
}
const Painel = PainelMixin(Casa);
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
  });
});
