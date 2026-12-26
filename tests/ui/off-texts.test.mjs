// tests/ui: tests that build the screen mixins (ModelsMixin, RewardsMixin, TasksMixin) to read what they show.
// They run in npm test and in their own CI step, but not in npm run test:coverage: a mixin built here makes
// every method of it count in the coverage (most are covered by the visual tests, not by these).
// What the screens say only when it is true: with Avisar no celular off (Mais › Avisos), Avisar de novo
// "Não", a medicine without its alert or the placar off, no line promises an alert, a phone or points.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { html } from "../../frontend/vendor/lit-all.min.js";
import { text, render, click, fakeApi, hostOf } from "../_lit.mjs";
import { ModelsMixin } from "../../frontend/src/models.js";
import { TituloDataMixin } from "../../frontend/src/titulo-data.js";
import { LembrarMixin } from "../../frontend/src/lembrar.js";
import { EtiquetaMixin } from "../../frontend/src/etiqueta-ui.js";
import { FolhaMixin } from "../../frontend/src/folha-ui.js";
import { EstoqueMixin } from "../../frontend/src/estoque-ui.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";
import { TasksMixin } from "../../frontend/src/tasks.js";

const NOW = at(2026, 11, 6, 10);
// the people of Home Assistant, each with a phone tied to them or not (1.54.0: no device names on the screens)
const DAVI = { name: "Davi", person: "person.davi", pet: false, phone: true, care: null, reach: true };
const ANA = { name: "Ana", person: "person.ana", pet: false, phone: true, care: null, reach: true };
const SCORE = { enabled: true, participants: ["Davi", "Ana"], entries: [], rows: [] };

class App extends hostOf(ModelsMixin, RewardsMixin, TasksMixin, EstoqueMixin, TituloDataMixin, LembrarMixin, EtiquetaMixin, FolhaMixin) {
  constructor({ home = {}, app = {} } = {}) {
    super(fakeApi());
    this._home = { meds: [], routines: [], bills: [], maint: [], checks: {}, people: [ANA, DAVI], caregivers: [], gerencia: { ligado: false, contas: [] }, score: null, ...home };
    this._app_ = { ...app };
    this._user = { person: "Davi" };
    this._now = NOW.getTime();
    this._dark = false;
  }
  _cals() {
    return [];
  }
  _cal() {
    return null;
  }
  _writable() {
    return [];
  }
  _sheetHead(t) {
    return html`<h3>${t}</h3>`;
  }
}

const dose = (over = {}) => ({ key: `d|${over.who || "Davi"}|${over.summary || "Losartana"}`, summary: "Losartana", who: "Davi", dose: "50 mg", time: "20:00", taken: null, state: "depois", late_min: 0, alert: true, phone: true, cal: "calendar.saude", uid: "u1", ...over });
/** An event of a model, ten days ahead (no Feito button). */
const modelEvent = (kind) => ({ key: `ev|${kind.kind}`, cal: "calendar.casa", uid: `u-${kind.kind}`, rid: null, rrule: null, summary: "Teste", start: at(2026, 11, 16), end: at(2026, 11, 17), allDay: true, kind });

// 1.74.0: the line at the bottom only when something needs doing (who gets the alerts is in Mais › Avisos)
describe("Agora › Remédios de hoje: the bell and the line at the bottom", () => {
  it("Avisar no celular off: no bell by the name and no line", () => {
    // the server sends alert: false with the alerts off; the phone of the person is still known
    const app = new App({ home: { meds: [dose({ alert: false })] }, app: { alerts: { meds: false } } });
    const view = app._renderMedsPanel();
    assert.doesNotMatch(render(view).html, /who-bell|panel-foot/);
  });
  it("on: the bell of whoever gets the alert, no line saying who", () => {
    const view = new App({ home: { meds: [dose()] } })._renderMedsPanel();
    assert.match(render(view).html, /who-bell/);
    assert.doesNotMatch(text(view), /Avisa no celular/);
    assert.doesNotMatch(render(view).html, /panel-foot/);
  });
  it("today's medicines all without their alert: no bell, no line", () => {
    const view = new App({ home: { meds: [dose({ alert: false })] } })._renderMedsPanel();
    assert.doesNotMatch(render(view).html, /who-bell|panel-foot/);
  });
  it("Quem cuida set and everyone with a phone: no line", () => {
    const care = { caregivers: ["Ana"] };
    assert.doesNotMatch(text(new App({ home: { meds: [dose()] }, app: { alerts: { ...care, late: 30 } } })._renderMedsPanel()), /Avisa no celular|quem cuida/);
  });
});

describe("the sheet of a medicine, a routine and a maintenance", () => {
  const med = modelEvent({ kind: "remedio", who: "Davi", dose: "50 mg", alert: true });
  it("remédio: the person whose phone gets it (never a device); with Avisar no celular off, no phone", () => {
    assert.match(text(new App()._renderKindFacts(med)), /Aviso no celular de Davi/);
    const off = text(new App({ app: { alerts: { meds: false } } })._renderKindFacts(med));
    assert.match(off, /Avisos no celular desligados/);
    assert.doesNotMatch(off, /Aviso no celular de/);
    assert.match(text(new App()._renderKindFacts({ ...med, kind: { ...med.kind, alert: false } })), /Sem aviso no celular/);
  });
  it("rotina and manutenção: the points for whoever does it only with the placar on", () => {
    const routine = modelEvent({ kind: "rotina", who: "Ana", points: 10 });
    const maint = modelEvent({ kind: "manutencao", points: 30, every: { n: 6, unit: "meses" }, warn: 7 });
    assert.match(text(new App({ home: { score: SCORE } })._renderKindFacts(routine)), /10 pontos para quem fizer/);
    assert.match(text(new App({ home: { score: SCORE } })._renderKindFacts(maint)), /30 pontos para quem fizer/);
    assert.doesNotMatch(text(new App()._renderKindFacts(routine)), /pontos/);
    assert.doesNotMatch(text(new App({ home: { score: { ...SCORE, enabled: false } } })._renderKindFacts(maint)), /pontos/);
  });
});

describe("Novo › Remédio: Aviso no celular", () => {
  const form = { mode: "add", kind: "remedio", title: "Losartana", dose: "", who: "Davi", times: ["08:00"], freq: "diario", byday: [5], interval: 3, date: "2026-11-06", dur: "sempre", until: "2026-12-06", days: 7, alert: true, notes: "" };
  const formText = (app) => {
    app._form = { ...form };
    return text(app._renderKindForm());
  };
  it("1.117.2: no switch here, whatever Mais › Avisos says (the alert follows Mais › Avisos)", () => {
    for (const alerts of [undefined, { late: 60 }, { late: 0 }]) assert.doesNotMatch(formText(new App(alerts ? { app: { alerts } } : {})), /Aviso no celular|Na hora/);
  });
  it("Avisar no celular off in Mais › Avisos: no alert to turn on here", () => {
    const t = formText(new App({ app: { alerts: { meds: false } } }));
    assert.doesNotMatch(t, /Aviso no celular|Na hora/);
    assert.match(t, /Dose/, "the rest of the form is there");
  });
});

describe("Mais › Avisos › Testar no meu celular (1.65.0: at the bottom, the whole width, like every app)", () => {
  it("with my phone: sends to me and says so", async () => {
    const app = new App();
    app.api = fakeApi({ testAlert: {} });
    const view = app._renderAlertsPanel("aviso");
    // 1.82.0: in the box under Avisar no celular, at its end (1.162.0: the alert in Opções; Pessoas e pets in Mais › Família)
    assert.match(text(view), /Avisar no celular Dá para desligar em cada remédio\. Avisar de novo se não tomar .* Testar no meu celular$/);
    assert.doesNotMatch(text(app._renderAlertsPanel()), /Testar no meu celular/);
    assert.match(render(view).html, /class="sub-op"><div class="sub-box"><div class="field">/);
    await click(view, "Testar no meu celular");
    assert.deepEqual(app.api.calls, [["testAlert", "Davi"]]);
    assert.match(app.toasts[0], /^Aviso de teste enviado para o seu celular\./);
  });
  it("without a phone tied to me: off, and says why; the alerts off: no button", () => {
    const h = render(new App({ home: { people: [ANA, { ...DAVI, phone: false, reach: false }] } })._renderAlertsPanel("aviso")).html;
    assert.match(h, /aviso-test"[^>]*disabled[\s\S]*Testar no meu celular[\s\S]*test-why[\s\S]*(Nenhum celular ligado a você|Sua conta não está ligada a uma pessoa) no Home Assistant\./);
    assert.doesNotMatch(text(new App({ app: { alerts: { meds: false } } })._renderAlertsPanel("aviso")), /Testar no meu celular/);
  });
});

describe("Mais › Avisos › Quem cuida", () => {
  const panel = (late) => text(new App({ app: { alerts: { late, caregivers: ["Ana"] } } })._renderAlertsPanel("aviso"));
  // 1.178.0 (o dono: "Recebe os atrasos de todos. comentário inutil"; o PADROES.md: embaixo de um campo de escolhas,
  // nada)
  it("has nothing under the people, with or without Avisar de novo", () => {
    assert.doesNotMatch(panel(30), /Recebe os/);
    assert.doesNotMatch(panel(0), /Recebe os/);
  });
});

describe("Placar › Lembrete diário: who gets it (the people, never a device)", () => {
  const s = { remind: "20:00", participants: ["Davi", "Beto"] };
  it("Quem recebe: a button for each player (1.65.0), who has no phone says so; no phone to choose in Avisos", () => {
    for (const app of [new App(), new App({ app: { alerts: { meds: false } } })]) {
      const t = text(app._renderScoreRemind(s));
      assert.match(t, /Quem recebe Davi Beto sem celular Sem celular para Beto: ligue o celular à pessoa no Home Assistant\. Testar no meu celular$/);
      assert.doesNotMatch(t, /escolha em Avisos|Galaxy|Pixel|mobile_app/);
    }
  });
  it("Quem recebe: all of them at first; a tap takes one out (and puts back); nobody: says to choose", () => {
    const app = new App({ home: { score: { enabled: true, participants: ["Davi", "Beto"], remind: "20:00" } } });
    const view = () => app._renderScoreRemind({ ...s, remind_to: (app._app_.score || {}).remind_to });
    assert.match(render(view()).html, /aria-pressed="true"[^>]*>.*Davi.*aria-pressed="true"/s);
    click(view(), /^Davi$/);
    assert.deepEqual(app._app_.score.remind_to, ["Beto"]);
    click(view(), /^Beto/);
    assert.deepEqual(app._app_.score.remind_to, []);
    assert.doesNotMatch(text(view()), /Escolha quem recebe/);
    click(view(), /^Davi$/);
    click(view(), /^Beto/);
    assert.equal(app._app_.score.remind_to, null, "everyone again: saved as everyone (a new player gets it too)");
  });
  it("Testar off without my phone says why: Home Assistant", () => {
    assert.match(render(new App({ home: { people: [] } })._renderScoreRemind(s)).html, /remind-test" disabled[\s\S]*test-why[\s\S]*Nenhum celular ligado a você no Home Assistant\./);
    assert.doesNotMatch(render(new App()._renderScoreRemind(s)).html, /title="Sem celular/);
  });
});

describe("Mais › Avisos: the people, never a device (1.54.0)", () => {
  const MIMI = { name: "Mimi", person: null, pet: true, phone: false, care: "Ana", reach: true };
  const LIA = { name: "Lia", person: "person.lia", pet: false, phone: false, care: null, reach: false };
  const panel = (home = {}, app = {}, parte) => new App({ home: { people: [ANA, DAVI, LIA, MIMI], ...home }, app })._renderAlertsPanel(parte);
  it("each person by name; one without a phone: who gets theirs (Quem cuida or a person with a phone)", () => {
    const view = panel();
    const t = text(view);
    assert.doesNotMatch(t, /Pixel|Galaxy|mobile_app|Automático/);
    // 1.221.0: o resumo diz para onde vai (Quem cuida está vazio: ninguém recebe os da Lia); as escolhas, na janela dela
    assert.match(t, /Ana Avisa no próprio celular .*Lia Sem celular para avisar .*Mimi Pet · Avisa no celular de Ana$/);
    const janela = (nome) => {
      const app = new App({ home: { people: [ANA, DAVI, LIA, MIMI] } });
      app._openPessoaEdit(app._home.people.find((p) => p.name === nome));
      return text(app._renderPessoaSheet());
    };
    assert.match(janela("Lia"), /Avisos no celular Quem cuida A Ana D Davi Quem cuida está vazio\. Escolha uma pessoa aqui ou em Configurações › Opções\. Cor/, "no phone gets hers yet: no test");
    assert.match(janela("Mimi"), /Avisos no celular Quem cuida A Ana D Davi Testar no celular de Ana Cor/, "the pet: tested on the phone of Ana");
    assert.match(janela("Davi"), /Avisos no celular Testar no celular de Davi Cor/, "a person with a phone: nothing to choose");
  });
  it("Quem cuida: the people with a phone", () => {
    const t = text(panel({}, { alerts: { caregivers: ["Ana"] } }, "aviso"));
    assert.match(t, /Quem cuida\s*Ana\s*Davi/);
  });
  it("nobody with a phone: says so; no choice, no Quem cuida", () => {
    const t = text(panel({ people: [LIA, { ...MIMI, care: null, reach: false }] }));
    assert.match(t, /Ninguém tem celular ligado no Home Assistant\. Ligue por lá, em Configurações › Pessoas\./);
    assert.doesNotMatch(t, /Quem cuida|Avisa no|para avisar/);
    assert.doesNotMatch(text(panel({ people: [LIA, { ...MIMI, care: null, reach: false }] }, {}, "aviso")), /Quem cuida/);
  });
  it("Avisar no celular off: no choices nor hints", () => {
    const t = text(panel({}, { alerts: { meds: false } }));
    assert.doesNotMatch(t, /celular|Quem cuida/);
  });
});

describe("Agora › Remédios de hoje: a pet goes by the person chosen for it", () => {
  it("the line names the person whose phone gets it; nothing reaches a phone: choose Quem cuida", () => {
    const mimi = dose({ who: "Mimi", summary: "Magnésio", phone: true });
    const people = [ANA, DAVI, { name: "Mimi", person: null, pet: true, phone: false, care: "Ana", reach: true }];
    assert.doesNotMatch(text(new App({ home: { meds: [mimi], people } })._renderMedsPanel()), /Avisa no celular/, "it reaches Ana's phone: no line");
    const lone = dose({ who: "Lia", phone: false });
    const view = new App({ home: { meds: [lone], people: [ANA] } })._renderMedsPanel();
    assert.match(text(view), /Sem celular para Lia: escolha quem cuida/);
    assert.match(render(view).html, /panel-foot warn/);
  });
});

describe("points only with the placar on", () => {
  it("_scorePoints: a routine and a ResolvIA task give nothing with the placar off (Qualquer hora)", () => {
    const routine = { kind: { kind: "rotina", points: 10 } };
    const task = { kind: null, todo: { points: 5 } };
    const on = new App({ home: { score: SCORE } });
    assert.equal(on._scorePoints(routine), 10);
    assert.equal(on._scorePoints(task), 5);
    assert.equal(on._scorePoints({ kind: { kind: "remedio" } }), 0);
    const off = new App();
    assert.equal(off._scorePoints(routine), 0);
    assert.equal(off._scorePoints(task), 0);
  });
  it("Levar para o ResolvIA: the points only with the placar on", () => {
    assert.match(text(new App({ home: { score: SCORE } })._renderMirrorSettings([])), /com a próxima data e os pontos\. Concluir lá vale como feito aqui, e os pontos vão para quem concluiu\./);
    const off = text(new App()._renderMirrorSettings([]));
    assert.match(off, /com a próxima data\. Concluir lá vale como feito aqui\. A tarefa volta/);
    assert.doesNotMatch(off, /pontos/);
  });
});

describe("Mais › Recompensas: Usar recompensas at the top (1.55.0; a row of Mais since 1.64.0)", () => {
  const on = { ...SCORE, period: "semana", remind: null, notify: true };
  it("off: only the switch, no deméritos nor Desligar o placar", () => {
    const app = new App({ home: { score: { ...on, enabled: false } } });
    const view = app._renderScoreSettings();
    const t = text(view);
    // 1.85.0: the card has its heading, Placar (not Recompensas, the name of the screen), so it closes like the others
    assert.match(t, /^\s*Placar\s*Usar recompensas\s*Placar da casa, prêmio e deméritos\./, "the heading Placar, then the switch");
    assert.doesNotMatch(t, /Deméritos|Quem participa|Desligar o placar|Ir para Recompensas/);
    assert.doesNotMatch(render(view).html, /aria-label="Usar recompensas"[^>]*checked/);
  });
  it("on: the switch first, then the settings; no Desligar o placar (1.155.0: the deméritos in Mais › Recompensas)", () => {
    const view = new App({ home: { score: on } })._renderScoreSettings();
    const t = text(view);
    assert.match(t, /^\s*Placar\s*Usar recompensas[\s\S]*Quem participa/);
    assert.doesNotMatch(t, /Deméritos/);
    assert.doesNotMatch(t, /Desligar o placar/);
  });
  it("nobody in Home Assistant: the switch can't be turned on, and says why", () => {
    const view = new App({ home: { score: null, people: [] } })._renderScoreSettings();
    assert.match(text(view), /Nenhuma pessoa da casa no Home Assistant\./);
    assert.match(render(view).html, /aria-label="Usar recompensas"[^>]*disabled|disabled[^>]*aria-label="Usar recompensas"/);
  });
});
