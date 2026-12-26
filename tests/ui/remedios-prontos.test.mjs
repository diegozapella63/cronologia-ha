// tests/ui: Agora › Remédios de hoje fora da Tela cheia (models.js, o _renderMedsPanel): 1.159.0, em cima só o que falta
// (sem o «Ana tomou todos»; o dono: "no tomados já aparece quem tomou"), o título do cartão (Tudo tomado, Doses puladas, «N de M tomados»), o aviso de uma ou de várias atrasadas, e o
// Tomados (n), que abre e fecha a lista do que foi tomado (e fecha de novo quando nada mais está tomado). Nomes e
// remédios inventados.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render, fakeApi, hostOf } from "../_lit.mjs";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TituloDataMixin } from "../../frontend/src/titulo-data.js";
import { LembrarMixin } from "../../frontend/src/lembrar.js";
import { EtiquetaMixin } from "../../frontend/src/etiqueta-ui.js";
import { FolhaMixin } from "../../frontend/src/folha-ui.js";
import { EstoqueMixin } from "../../frontend/src/estoque-ui.js";
import { TasksMixin } from "../../frontend/src/tasks.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";

const NOW = at(2026, 11, 16, 12);
const iso = (h, m = 0) => at(2026, 11, 16, h, m).toISOString();
const PEOPLE = [
  { name: "Ana", person: "person.ana", pet: false, phone: true, care: null, reach: true },
  { name: "Rex", person: null, pet: true, phone: false, care: "Ana", reach: false },
];
class App extends hostOf(ModelsMixin, TasksMixin, RewardsMixin, EstoqueMixin, TituloDataMixin, LembrarMixin, EtiquetaMixin, FolhaMixin) {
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

describe("Remédios de hoje: on top, only what is left", () => {
  it("1.159.0: whoever has nothing left has no line (no «tomou todos»); the title and the count stay", () => {
    const tudo = new App([tomou("Losartana", 8), tomou("Vitamina D", 10), pulou("Magnésio", 9, { who: "Rex" }), dose("Melatonina", 21, { who: "Beto" })]);
    const h = render(tudo._renderMedsPanel()).html;
    assert.doesNotMatch(t(tudo), /tomou todos|Rex pulou|em dia/);
    assert.doesNotMatch(h, /ready-who|meds-ready/);
    assert.match(t(tudo), /Beto 0 de 1 21:00 Melatonina/);
    assert.match(t(tudo), /2 de 3 tomados/, "the skipped one leaves the count");
    const emDia = new App([tomou("Losartana", 8), pulou("Vitamina D", 10)]);
    assert.match(t(emDia), /Tudo tomado/);
    const puladas = new App([pulou("Losartana", 8)]);
    assert.match(t(puladas), /Doses puladas/);
    puladas._medsDoneOpen = true;
    const hp = render(puladas._renderMedsPanel()).html;
    assert.match(hp, /<div class="meds-tomados">/);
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

  it("Tomados (n) opens the list of what was taken below it and closes it; nothing taken any more: closed again", () => {
    const meds = [tomou("Losartana", 8), dose("Melatonina", 21)];
    const app = new App(meds);
    assert.match(t(app), /Tomados \(1\)/);
    assert.doesNotMatch(t(app), /Losartana/, "closed: only what is left");
    let botao = render(app._renderMedsPanel()).html;
    assert.match(botao, /aria-expanded="false"/);
    app._medsDoneOpen = true;
    // 1.159.0 (o dono: "ao clicar em tomados deve aparecer abaixo dele os tomados e não na parte de cima")
    assert.match(t(app), /Melatonina [^]*Tomados \(1\) [^]*Losartana/, "what was taken comes below Tomados");
    assert.doesNotMatch(t(app), /Losartana[^]*Tomados \(1\)/);
    botao = render(app._renderMedsPanel()).html;
    assert.match(botao, /aria-expanded="true"/);
    app._home.meds = [dose("Losartana", 8), dose("Melatonina", 21)];
    app._renderMedsPanel();
    assert.equal(app._medsDoneOpen, false, "nothing taken: the next one taken starts closed");
    app._home.meds = [];
    assert.equal(app._renderMedsPanel(), nothing, "no medicine: no card");
  });
});
