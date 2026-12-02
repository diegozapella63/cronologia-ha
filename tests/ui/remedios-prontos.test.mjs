// tests/ui: Agora › Remédios de hoje fora da Tela cheia (models.js, o _renderMedsPanel): quem já tomou tudo vira uma
// linha («tomou todos», «em dia» com uma pulada, «pulou» só com puladas; sem pessoa, «Tomados todos»; um pet com a
// pata), o título do cartão (Tudo tomado, Doses puladas, «N de M tomados»), o aviso de uma ou de várias atrasadas, e o
// Tomados (n), que abre e fecha a lista do que foi tomado (e fecha de novo quando nada mais está tomado). Nomes e
// remédios inventados.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render, fakeApi, hostOf } from "../_lit.mjs";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TasksMixin } from "../../frontend/src/tasks.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";

const NOW = at(2026, 11, 16, 12);
const iso = (h, m = 0) => at(2026, 11, 16, h, m).toISOString();
const PEOPLE = [
  { name: "Ana", person: "person.ana", pet: false, phone: true, care: null, reach: true },
  { name: "Rex", person: null, pet: true, phone: false, care: "Ana", reach: false },
];
class App extends hostOf(ModelsMixin, TasksMixin, RewardsMixin) {
  constructor(meds) {
    super(fakeApi());
    this._home = { meds, routines: [], bills: [], maint: [], checks: {}, people: PEOPLE, caregivers: [], gerencia: { ligado: false, contas: [] }, score: null };
    this._app_ = { alerts: { meds: false } };
    this._user = { person: "Ana" };
    this._now = NOW.getTime();
    this._dark = false;
  }
  _fullOn() {
    return false;
  }
  _cals() {
    return [];
  }
}
const dose = (summary, h, over = {}) => ({ key: `d|${over.who ?? "Ana"}|${summary}`, summary, who: "Ana", dose: "1", time: `${String(h).padStart(2, "0")}:00`, start: iso(h), allDay: false, state: "depois", ...over });
const tomou = (summary, h, over = {}) => dose(summary, h, { state: "tomado", taken: { at: iso(h, 5), by: "Ana" }, ...over });
const pulou = (summary, h, over = {}) => dose(summary, h, { state: "pulado", taken: { at: iso(h, 5), by: "Ana", skipped: true }, ...over });
const t = (app) => text(app._renderMedsPanel()).replace(/\s+/g, " ").trim();

describe("Remédios de hoje: who has nothing left is one line", () => {
  it("took all; up to date with a skipped one; skipped all; without a person; a pet with the paw", () => {
    const tudo = new App([tomou("Losartana", 8), tomou("Vitamina D", 10), pulou("Gardenal", 9, { who: "Rex" }), dose("Melatonina", 21, { who: "Beto" })]);
    const h = render(tudo._renderMedsPanel()).html;
    assert.match(t(tudo), /Ana tomou todos/);
    assert.match(t(tudo), /Rex pulou/);
    assert.match(h, /ready-who skipped"><span class="avatar"><svg[^]*?<\/span><b>Rex<\/b>/, "the pet: the paw, not the initial");
    assert.match(h, /<span class="avatar">A<\/span><b>Ana<\/b><span>tomou todos/, "a person: the initial");
    assert.match(t(tudo), /2 de 3 tomados/, "the skipped one leaves the count");
    const emDia = new App([tomou("Losartana", 8), pulou("Vitamina D", 10)]);
    assert.match(t(emDia), /Ana em dia/);
    assert.match(t(emDia), /Tudo tomado/);
    const semNinguem = new App([tomou("Losartana", 8, { who: "" }), tomou("Vitamina D", 10, { who: "" })]);
    assert.match(t(semNinguem), /Tomados todos/);
    const puladas = new App([pulou("Losartana", 8)]);
    assert.match(t(puladas), /Doses puladas/);
    assert.match(t(puladas), /Ana pulou/);
  });

  it("the warning: one late dose with whose it is, or how many", () => {
    const uma = new App([dose("Losartana", 8, { state: "atrasado", late_min: 240 })]);
    assert.match(t(uma), /Losartana de Ana está atrasado/);
    const sem = new App([dose("Losartana", 8, { who: "", state: "atrasado", late_min: 30 })]);
    assert.doesNotMatch(t(sem), / de  /);
    assert.match(t(sem), /Losartana está atrasado/);
    const duas = new App([dose("Losartana", 8, { state: "atrasado", late_min: 240 }), dose("Vitamina D", 10, { state: "atrasado", late_min: 120 })]);
    assert.match(t(duas), /2 doses atrasadas: Losartana, Vitamina D/);
  });

  it("Tomados (n) opens the list of what was taken and closes it; nothing taken any more: closed again", () => {
    const meds = [tomou("Losartana", 8), dose("Melatonina", 21)];
    const app = new App(meds);
    assert.match(t(app), /Tomados \(1\)/);
    assert.doesNotMatch(t(app), /Losartana/, "closed: only what is left");
    let botao = render(app._renderMedsPanel()).html;
    assert.match(botao, /aria-expanded="false"/);
    app._medsDoneOpen = true;
    assert.match(t(app), /Losartana/);
    botao = render(app._renderMedsPanel()).html;
    assert.match(botao, /aria-expanded="true"/);
    app._home.meds = [dose("Losartana", 8), dose("Melatonina", 21)];
    app._renderMedsPanel();
    assert.equal(app._medsDoneOpen, false, "nothing taken: the next one taken starts closed");
    app._home.meds = [];
    assert.equal(app._renderMedsPanel(), nothing, "no medicine: no card");
  });
});
