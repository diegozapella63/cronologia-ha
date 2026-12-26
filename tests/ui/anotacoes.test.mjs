// 1.150.0 (o dono, no CorrerIA: "no correria tem que ter do lado esquerdo do botão conversa o botão de Anotações, ele deve abrir
// a anotação atual do memoria ou a última que estava aberta, essa opção deve considerar o tempo para retrair automático e também
// deve ter o botão de fixar, igual o modo conversa"): o Anotações do alto da Tela cheia dentro do CorrerIA (?painel=1&conversa=1).
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it, mock, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { html, nothing } from "../../frontend/vendor/lit-all.min.js";
import { text, render, click, fakeApi, hostOf } from "../_lit.mjs";
import { MemoriaMixin, memoAbrirEm, recolherMs, MEMO_ULTIMA_KEY, MEMO_FIXA_KEY, memoriaStyles } from "../../frontend/src/memoria-card.js";
import { TempoMixin } from "../../frontend/src/tempo-ui.js";
import { PainelMixin, cleanBlocos } from "../../frontend/src/painel.js";
import { TasksMixin } from "../../frontend/src/tasks.js";
import { RewardsMixin } from "../../frontend/src/rewards.js";
import { ModelsMixin } from "../../frontend/src/models.js";

// the storage of the device (the Fixar and the last sheet opened), in memory
const disco = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  writable: true,
  value: { getItem: (k) => (disco.has(k) ? disco.get(k) : null), setItem: (k, v) => disco.set(k, String(v)), removeItem: (k) => disco.delete(k) },
});

const NOW = at(2026, 11, 8, 20, 50);
const T = (inicio, extra = {}) => ({ inicio, agora: false, ontem: false, amanha: false, bloco: "Diário", bloco_id: "b1", cor: "lilas", folha_id: `f${inicio}`, titulo: "", texto: `Folha das ${inicio}`, tipo: "trecho", outros: 0, ...extra });
const OK = (trechos, extra = {}) => ({ ligado: true, encontrado: true, erro: null, versao: "1.73.1", painel: null, pessoa: "", trechos, ...extra });
const AGORA = [T("18:00", { agora: true }), T("07:00", { amanha: true }), T("12:00", { amanha: true, bloco: "Cozinha", bloco_id: "b2", folha_id: "fc" })];
const DEPOIS = [T("07:00", { amanha: true }), T("12:00", { amanha: true, bloco: "Cozinha", bloco_id: "b2", folha_id: "fc" })];

class App extends hostOf(MemoriaMixin) {
  constructor({ app = { memoria_on: true }, memo = OK(AGORA), conv = { aberta: false, recolher_ms: 60000 } } = {}) {
    super(fakeApi({ memoriaNow: memo }));
    this._app_ = { ...app };
    this._memo = memo;
    this._now = NOW.getTime();
    this._dark = false;
    this._ready = true;
    this._embedChat = true;
    this._conv = conv;
  }
  _accent() {
    return { id: "turquesa", fill: "#3CCBDA", ink: "#0B7285" };
  }
  _view() {
    return { name: "now" };
  }
}

describe("1.150.0: Anotações dentro do CorrerIA", () => {
  // os tempos da folha aberta nunca de verdade (o teste não espera um minuto)
  beforeEach(() => (disco.clear(), mock.timers.enable({ apis: ["setTimeout"] })));
  afterEach(() => mock.timers.reset());

  it("o botão sempre com o MemorIA ligado e respondendo, também sem folha agora; nunca desligado ou sem resposta", () => {
    const tem = (o) => render(new App(o)._renderMemoBtn()).html.includes("memo-btn");
    assert.ok(tem({}), "com a folha de agora");
    assert.ok(tem({ memo: OK(DEPOIS) }), "só com as próximas");
    assert.ok(tem({ memo: OK([]) }), "sem bloco que abre sozinho");
    assert.ok(!tem({ app: {} }), "Trechos no Agora desligado");
    assert.ok(!tem({ memo: OK([], { erro: "O MemorIA não respondeu." }) }), "o MemorIA sem responder");
    assert.ok(!tem({ memo: { ligado: true, encontrado: false, erro: null, trechos: [] } }), "o MemorIA não achado");
    assert.ok(!tem({ memo: null }), "antes da resposta");
    const app = new App();
    assert.match(text(app._renderMemoBtn()), /Anotações/);
    assert.match(render(app._renderMemoBtn()).html, /aria-pressed="false"/, "fechada no começo, também com a folha de agora");
  });

  it("abre a folha de agora; sem ela, a última aberta aqui; sem nenhuma, a próxima", () => {
    let app = new App();
    click(app._renderMemoBtn(), "Anotações");
    assert.equal(app._memoForce, true);
    assert.match(text(app._renderMemoriaPanel(true)), /Folha das 18:00/, "a de agora");
    assert.match(render(app._renderMemoBtn()).html, /class="full-btn memo-btn on"/);
    // sem folha agora e nada guardado: a próxima
    app = new App({ memo: OK(DEPOIS) });
    click(app._renderMemoBtn(), "Anotações");
    assert.match(text(app._renderMemoriaPanel(true)), /Folha das 07:00/);
    // andou até a da Cozinha: ela fica guardada no aparelho
    app._memoStep(1);
    assert.deepEqual(JSON.parse(disco.get(MEMO_ULTIMA_KEY)), { folha_id: "fc", bloco_id: "b2" });
    app._memoAbrir(false);
    click(app._renderMemoBtn(), "Anotações");
    assert.match(text(app._renderMemoriaPanel(true)), /Cozinha[\s\S]*Folha das 12:00/, "volta na última que estava aberta");
    // a regra, por si
    assert.equal(memoAbrirEm(AGORA, { folha_id: "fc" }), 0, "com a de agora, ela");
    assert.equal(memoAbrirEm(DEPOIS, { folha_id: "fc" }), 1);
    assert.equal(memoAbrirEm(DEPOIS, { folha_id: "outra", bloco_id: "b2" }), 1, "outra folha do mesmo bloco: o bloco");
    assert.equal(memoAbrirEm(DEPOIS, { folha_id: "sumiu", bloco_id: "zz" }), 0, "a de antes não está mais: a próxima");
    assert.equal(memoAbrirEm(DEPOIS, null), 0);
    assert.equal(memoAbrirEm([], null), 0);
    // de novo no botão: fecha
    click(app._renderMemoBtn(), "Anotações");
    assert.equal(app._memoForce, false);
  });

  it("sem bloco que abre sozinho: diz isso no lugar da folha", () => {
    const app = new App({ memo: OK([]) });
    click(app._renderMemoBtn(), "Anotações");
    assert.match(text(app._renderMemoriaPanel(true)), /Nenhum bloco do MemorIA abre sozinho\./);
    assert.equal(render(new App({ memo: OK([]) })._renderMemoriaPanel(true)).html.trim(), "", "fechada: nada");
  });

  it("1.221.0: o Recolher do CorrerIA vale de 1 a 120 minutos (acima de 1 hora, a folha fechava em 3 minutos)", () => {
    for (const [v, ms] of [[60000, 60000], [3600000, 3600000], [3600001, 3600001], [7200000, 7200000], ["90000", 90000], [59999, 0], [7200001, 0], [0, 0], ["x", 0], [undefined, 0]])
      assert.equal(recolherMs(v), ms, String(v));
    const app = new App({ conv: { aberta: false, recolher_ms: 120 * 60000 } });
    click(app._renderMemoBtn(), "Anotações");
    mock.timers.tick(119 * 60000);
    assert.equal(app._memoForce, true, "119 minutos: ainda aberta");
    mock.timers.tick(60000);
    assert.equal(app._memoForce, false, "120 minutos sem mexer: fecha");
  });

  it("fecha sozinha no tempo do Recolher da Conversa do CorrerIA, sem mexer nela; o Fixar segura", () => {
    {
      const app = new App({ conv: { aberta: false, recolher_ms: 60000 } });
      click(app._renderMemoBtn(), "Anotações");
      mock.timers.tick(59000);
      assert.equal(app._memoForce, true);
      app._memoArmar(); // um toque na folha conta de novo
      mock.timers.tick(59000);
      assert.equal(app._memoForce, true, "mexeu: conta de novo");
      mock.timers.tick(1000);
      assert.equal(app._memoForce, false, "1 minuto sem mexer: fecha");
      // sem o recolher_ms (um CorrerIA de antes): o Voltar para a folha de agora daqui (3 minutos)
      app._conv = { aberta: false };
      click(app._renderMemoBtn(), "Anotações");
      mock.timers.tick(179000);
      assert.equal(app._memoForce, true);
      mock.timers.tick(1000);
      assert.equal(app._memoForce, false);
      // o Fixar, no alto da folha aberta: não fecha mais
      app._conv = { aberta: false, recolher_ms: 60000 };
      click(app._renderMemoBtn(), "Anotações");
      const folha = app._renderMemoriaPanel(true);
      assert.match(render(folha).html, /class="memo-fixar\s*" aria-pressed="false"/);
      // 1.152.2 (o dono: "o modo fixar das anotações deixar o mesmo botão da conversa"): só o alfinete, como o Fixar da
      // Conversa do CorrerIA; o nome fica no aria-label e no title
      assert.match(render(folha).html, /class="memo-fixar\s*"[^>]*title="Fixar a folha aberta"[^>]*>\s*(?:<!--[^>]*-->\s*)*<svg/);
      assert.doesNotMatch(text(folha), /Fixar/, "sem o nome escrito ao lado");
      assert.match(memoriaStyles.cssText, /\.memo-fixar \{[^}]*width: 40px;[^}]*height: 40px;[^}]*border-radius: 50%;/, "o círculo de 40 px da Conversa na Tela cheia");
      click(folha, "Fixar a folha aberta");
      assert.equal(disco.get(MEMO_FIXA_KEY), "1", "guardado no aparelho");
      assert.match(render(app._renderMemoriaPanel(true)).html, /class="memo-fixar on" aria-pressed="true"/);
      mock.timers.tick(10 * 60000);
      assert.equal(app._memoForce, true, "fixada: fica");
      app._memoStep(1);
      mock.timers.tick(10 * 60000);
      assert.match(text(app._renderMemoriaPanel(true)), /amanhã 07:00/, "fixada, fica também na que a pessoa escolheu");
      click(app._renderMemoriaPanel(true), "Soltar a folha");
      assert.equal(disco.has(MEMO_FIXA_KEY), false);
      mock.timers.tick(60000);
      assert.equal(app._memoForce, false, "solta: fecha no tempo");
      assert.doesNotMatch(render(new App()._renderMemoriaPanel(true)).html, /memo-fixar/, "a folha de agora sem o botão: o Fixar é da aberta pelo Anotações");
    }
  });

  it("uma ou a outra: o Anotações com a Conversa aberta fecha a Conversa; a Conversa abrindo fecha a folha", () => {
    const app = new App({ conv: { aberta: true, recolher_ms: 60000 } });
    let fechou = 0;
    const bt = app._renderMemoBtn(true, () => fechou++);
    assert.match(render(bt).html, /aria-pressed="false"/);
    click(bt, "Anotações");
    assert.equal(fechou, 1, "a Conversa fecha");
    assert.equal(app._memoForce, true);
    // o CorrerIA conta que a Conversa fechou: a folha fica
    app._memoConversa({ aberta: true, recolher_ms: 60000 }, { aberta: false, recolher_ms: 60000 });
    assert.equal(app._memoForce, true);
    // a pessoa abre a Conversa: a folha sai
    app._memoConversa({ aberta: false, recolher_ms: 60000 }, { aberta: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, false);
  });

  it("1.184.0: com a Conversa fixada, o Anotações abre a folha embaixo dela, sem fechá-la", () => {
    const app = new App({ conv: { aberta: true, fixa: true, recolher_ms: 60000 } });
    let fechou = 0;
    const bt = app._renderMemoBtn(true, () => fechou++);
    assert.match(render(bt).html, /aria-pressed="false"/);
    click(bt, "Anotações");
    assert.equal(fechou, 0, "a Conversa fixada fica");
    assert.equal(app._memoForce, true);
    // as duas abertas: o botão marcado, e outro toque fecha só a folha
    const bt2 = app._renderMemoBtn(true, () => fechou++);
    assert.match(render(bt2).html, /aria-pressed="true"/);
    click(bt2, "Anotações");
    assert.equal(app._memoForce, false);
    assert.equal(fechou, 0);
  });

  it("1.184.0: com a folha fixada, a Conversa abrindo não a fecha (as duas, uma embaixo da outra); solta, fecha como antes", () => {
    const app = new App();
    app._memoAbrir(true);
    app._memoFixar(true);
    app._memoConversa({ aberta: false, recolher_ms: 60000 }, { aberta: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, true, "fixada: fica");
    app._memoFixar(false);
    app._memoConversa({ aberta: false, recolher_ms: 60000 }, { aberta: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, false, "solta: sai");
  });

  it("1.197.3 (o dono: «quando nenhum esta pinado, o youtube deve seguir o mesmo padrao de clicar em anotacoes ou conversar»): o YouTube abrindo tira a folha; fixada, ela fica embaixo", () => {
    const app = new App();
    app._memoAbrir(true);
    app._memoConversa({ aberta: false, youtube_aberto: false, recolher_ms: 60000 }, { aberta: false, youtube_aberto: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, false, "nada fixado: só o YouTube à direita");
    app._memoAbrir(true);
    app._memoConversa({ aberta: false, youtube_aberto: true, recolher_ms: 60000 }, { aberta: false, youtube_aberto: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, true, "o YouTube que já estava aberto não tira a folha aberta depois");
    app._memoFixar(true);
    app._memoConversa({ aberta: false, youtube_aberto: false, recolher_ms: 60000 }, { aberta: false, youtube_aberto: true, recolher_ms: 60000 });
    assert.equal(app._memoForce, true, "a folha fixada fica, embaixo do YouTube");
    app._memoFixar(false);
  });

  it("o aparelho que não guarda (modo privado, ou sem o armazenamento): abre e fixa só por agora; o guardado quebrado vale nada", () => {
    const antes = globalThis.localStorage;
    const falha = () => {
      throw new Error("sem acesso");
    };
    try {
      for (const ls of [{ getItem: falha, setItem: falha, removeItem: falha }, undefined]) {
        globalThis.localStorage = ls;
        const app = new App({ memo: OK(DEPOIS) });
        click(app._renderMemoBtn(), "Anotações");
        assert.equal(app._memoForce, true);
        assert.match(text(app._renderMemoriaPanel(true)), /Folha das 07:00/);
        app._memoFixar(true);
        app._memoFixar(false);
        assert.equal(app._memoFixa(), false);
      }
    } finally {
      globalThis.localStorage = antes;
    }
    disco.set(MEMO_ULTIMA_KEY, "{quebrado");
    const app = new App({ memo: OK(DEPOIS) });
    click(app._renderMemoBtn(), "Anotações");
    assert.match(text(app._renderMemoriaPanel(true)), /Folha das 07:00/, "a próxima");
  });

  it("fora do CorrerIA, como era: só com alguma folha e o tempo do Voltar para a folha de agora", () => {
    const app = new App({ memo: OK([]) });
    app._embedChat = false;
    assert.equal(render(app._renderMemoBtn()).html.trim(), "");
    app._memo = OK(DEPOIS);
    app._app_.memo_back = 5;
    assert.equal(app._memoBackMs(), 5 * 60000);
  });
});

class Painel extends hostOf(PainelMixin, TempoMixin, TasksMixin, RewardsMixin, ModelsMixin) {
  constructor() {
    super(fakeApi());
    this._home = { meds: [], routines: [], bills: [], maint: [], checks: {}, people: [], caregivers: [], gerencia: { ligado: false, contas: [] }, score: { enabled: false, participants: [], rows: [], entries: [] } };
    this._now = NOW.getTime();
    this._embedChat = true;
    this._user = { person: "Ana" };
  }
  _todos() {
    return { items: [] };
  }
  _billsList() {
    return [];
  }
  _cals() {
    return [];
  }
  _renderPlacarNow() {
    return nothing;
  }
  _clock() {
    return html`<svg></svg>`;
  }
  _ticket(e, o) {
    return html`<div class="hero-ev ticket">${o.label} ${e.summary}</div>`;
  }
}

describe("1.150.1: o Procurar abre a folha achada, não a última aberta", () => {
  class Busca extends hostOf(PainelMixin, TempoMixin, MemoriaMixin) {
    constructor() {
      super(fakeApi());
      this._app_ = { memoria_on: true };
      this._memo = OK(DEPOIS);
      this._embedChat = true;
      this._conv = { aberta: false, recolher_ms: 60000 };
      this.avisos = [];
    }
    _tellParent(acao) {
      this.avisos.push(acao);
    }
    _accent() {
      return { id: "turquesa", fill: "#3CCBDA", ink: "#0B7285" };
    }
  }
  beforeEach(() => (disco.clear(), mock.timers.enable({ apis: ["setTimeout"] })));
  afterEach(() => mock.timers.reset());
  it("com a Cozinha guardada como a última, achar a das 07:00 abre a das 07:00", () => {
    disco.set(MEMO_ULTIMA_KEY, JSON.stringify({ folha_id: "fc", bloco_id: "b2" }));
    const app = new Busca();
    assert.equal(app._pnAbreFolha(DEPOIS[0]), true);
    assert.equal(app._memoForce, true);
    assert.match(text(app._renderMemoriaPanel(true)), /Diário[\s\S]*Folha das 07:00/);
    assert.deepEqual(JSON.parse(disco.get(MEMO_ULTIMA_KEY)), { folha_id: "f07:00", bloco_id: "b1" }, "a achada vira a última aberta");
    // a outra (a segunda) também, e com a Conversa aberta ela fecha antes
    app._conv = { aberta: true };
    assert.equal(app._pnAbreFolha(DEPOIS[1]), true);
    assert.deepEqual(app.avisos, ["conversa"]);
    assert.match(text(app._renderMemoriaPanel(true)), /Cozinha[\s\S]*Folha das 12:00/);
    assert.equal(app._pnAbreFolha(T("09:00")), false, "uma que não está mais na lista");
  });
});

describe("1.150.0: a folha aberta pelo Anotações no lugar da Conversa", () => {
  const memo = html`<div class="panel memo">Folha</div>`;
  const nove = { esq_cima: { fixo: "aseguir", titulo: "A seguir" }, meio_cima: { fixo: "tarefasdia", titulo: "Tarefas do dia" }, dir_cima: { titulo: "Rede", linhas: [{ nome: "CPU", valor: "20%" }] }, dir_baixo: { fixo: "folha", titulo: "Folha do MemorIA" } };
  it("no de cima da direita, onde a Conversa abre; a do bloco Folha não aparece duas vezes", () => {
    const app = new Painel();
    app._blocos = cleanBlocos(nove);
    const painel = () => render(app._renderPainel({ head: nothing, events: [], memo, placar: nothing })).html;
    let h = painel();
    assert.ok(h.indexOf('id="quadro-dir_cima"') > 0 && h.indexOf("full-memo") > h.indexOf('id="quadro-dir_cima"'), "fechada: a folha de agora no bloco dela, embaixo");
    app._memoForce = true;
    h = painel();
    assert.equal((h.match(/full-memo/g) || []).length, 1, "uma vez só");
    assert.doesNotMatch(h, /quadro-dir_cima/, "no lugar do de cima da direita");
    assert.ok(h.indexOf("full-memo") > h.indexOf("pn-dir"));
    // 1.184.0: a Conversa aberta com a folha (uma das duas fixada): a Conversa em cima e a folha embaixo, na coluna da direita
    app._conv = { aberta: true };
    h = painel();
    assert.equal((h.match(/full-memo/g) || []).length, 1);
    assert.ok(h.indexOf("pn-dir") < h.indexOf("lugar-conversa") && h.indexOf("lugar-conversa") < h.indexOf("full-memo"), "a Conversa em cima, a folha embaixo");
    // a folha fechada: a Conversa no de cima, e a de agora no bloco Folha, embaixo
    app._memoForce = false;
    h = painel();
    assert.doesNotMatch(h, /quadro-dir_cima/);
    assert.ok(h.indexOf("lugar-conversa") > 0 && h.indexOf("full-memo") > h.indexOf("lugar-conversa"));
    app._memoForce = true;
    // sem os nove blocos (o Quadro desligado no CorrerIA): as duas juntas na coluna da direita (.pn-junto)
    app._blocos = null;
    assert.match(painel(), /pn-col pn-junto[\s\S]*lugar-conversa[\s\S]*full-memo/);
    app._memoForce = false;
    h = painel();
    assert.doesNotMatch(h, /pn-junto|full-memo/, "só a Conversa");
    assert.match(h, /lugar-conversa/);
    app._memoForce = true;
    // e sem a Conversa: na coluna da direita, como sempre
    app._conv = null;
    assert.match(painel(), /pn-cols three[\s\S]*full-memo/);
  });
});
