// tests/ui: Agora › MemorIA (1.61.0) — the sheet of now (block, since when, the text folded with Ver mais, the boxes
// ticked struck through), drawn like a sheet of the MemorIA (1.62.0: its paper and letters), and only it: nothing now,
// no card; nothing when off, not found, failing or empty; and Mais › Configurações › Integrações › MemorIA › Trechos no
// Agora (off by default) with how it is going.
import { at } from "../helpers.mjs";
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { text, render, fire, click, fakeApi, hostOf } from "../_lit.mjs";
import { MemoriaMixin, memoLong, memoNextChange, memoParts, memoKey, MEMO_BACK_MS } from "../../frontend/src/memoria-card.js";
import { mock } from "node:test";

const NOW = at(2026, 11, 8, 20, 50);
const T = (inicio, extra = {}) => ({ inicio, agora: false, ontem: false, amanha: false, bloco: "Diário", bloco_id: "b1", cor: "lilas", folha_id: `f${inicio}`, titulo: "Noite", texto: "Noite\n☐ Ler 20 páginas\n☑ Conferir a agenda", tipo: "trecho", outros: 0, ...extra });
const OK = (trechos, extra = {}) => ({ ligado: true, encontrado: true, erro: null, versao: "1.13.0", painel: "/app/a1b2c3d4_memoria", pessoa: "Ana", trechos, ...extra });
const THREE = [T("18:00", { agora: true }), T("07:00", { amanha: true, titulo: "Manhã" }), T("12:00", { amanha: true, bloco: "Cozinha", cor: "framboesa", titulo: "" , tipo: "periodo", periodo: "Tarde" })];

class App extends hostOf(MemoriaMixin) {
  constructor({ app = { memoria_on: true }, memo = undefined, answer = OK(THREE) } = {}) {
    super(fakeApi({ memoriaNow: answer, setAppPrefs: (p) => p }));
    this._app_ = { ...app };
    this._memo = memo;
    this._now = NOW.getTime();
    this._dark = false;
    this._ready = true;
    this.view = "now";
  }
  _accent() {
    return { id: "turquesa", fill: "#3CCBDA", ink: "#0B7285" };
  }
  _view() {
    return { name: this.view };
  }
}

describe("Agora › MemorIA", () => {
  it("the sheet of now: the block, since when and the text, and only it (1.62.0); it opens the MemorIA", () => {
    const view = new App({ memo: OK(THREE) })._renderMemoriaPanel();
    const t = text(view);
    assert.match(t, /MemorIA/);
    assert.match(t, /desde 18:00/);
    assert.match(t, /Diário/);
    assert.match(t, /Ler 20 páginas/);
    assert.doesNotMatch(t, /amanhã|07:00|Cozinha|Manhã/, "not the next ones");
    const h = render(view).html;
    assert.equal((h.match(/href="\/app\/a1b2c3d4_memoria"/g) || []).length, 1, "the sheet opens the MemorIA");
    assert.match(h, /target="_top"/);
    assert.match(h, /class="ck done"/, "a ticked box is struck through");
    assert.match(h, /class="memo-leaf pautado"/, "like the MemorIA: the paper of the block");
    assert.match(h, /class="memo-spiral"/, "and the spiral");
    assert.doesNotMatch(t, /Ver mais/, "a short text is not folded");
    const raspberry = render(new App({ memo: OK([T("12:00", { agora: true, bloco: "Cozinha", cor: "framboesa" })]) })._renderMemoriaPanel()).html;
    assert.match(raspberry, /#E8508A/i, "framboesa: the MemorIA color, not the accent");
  });
  it("1.62.0: the paper and the letters of the MemorIA (Letra de mão off: the letters of the app)", () => {
    const h = render(new App({ memo: OK([T("12:00", { agora: true, papel: "quadriculado", letra: "normal" })]) })._renderMemoriaPanel()).html;
    assert.match(h, /class="memo-leaf quadriculado"/);
    assert.match(h, /class="memo-ink normal\s*"/);
    assert.match(render(new App({ memo: OK([T("12:00", { agora: true })]) })._renderMemoriaPanel()).html, /class="memo-ink\s+"/, "by hand: no class normal");
  });
  it("started yesterday: desde ontem às; another block at the same time: +1; no painel: no links", () => {
    const view = new App({ memo: OK([T("22:00", { agora: true, ontem: true, outros: 1 })], { painel: null }) })._renderMemoriaPanel();
    const t = text(view);
    assert.match(t, /desde ontem às 22:00/);
    assert.match(t, /\+1/);
    assert.doesNotMatch(render(view).html, /href=/);
  });
  it("a long text is folded: Ver mais opens it, Ver menos closes it", () => {
    const long = Array.from({ length: 10 }, (_, i) => `☐ Item ${i + 1}`).join("\n");
    const app = new App({ memo: OK([T("18:00", { agora: true, texto: long })]) });
    assert.match(render(app._renderMemoriaPanel()).html, /class="memo-ink\s+"/);
    // 1.160.1 (o dono: "o ver mais deve ficar igual o tomados"): o botão do Tomados (n), com a seta para o lado
    assert.match(render(app._renderMemoriaPanel()).html, /<button class="add-line done-fold memo-more"[^>]*>\s*<svg[^>]*><svg\/><\/svg><span>Ver mais<\/span>/);
    click(app._renderMemoriaPanel(), "Ver mais");
    assert.match(render(app._renderMemoriaPanel()).html, /class="memo-ink\s+open"/);
    assert.match(render(app._renderMemoriaPanel()).html, /class="add-line done-fold memo-more"[^>]*>\s*<svg[^>]*><svg\/><\/svg><span>Ver menos<\/span>/);
    const src = readFileSync(new URL("../../frontend/src/memoria-card.js", import.meta.url), "utf8");
    assert.match(src, /memo-more"[^\n]*icon\(open \? "chevron-down" : "chevron-right"\)/, "a seta para o lado fechada, para baixo aberta");
    click(app._renderMemoriaPanel(), "Ver menos");
    assert.doesNotMatch(render(app._renderMemoriaPanel()).html, /memo-ink\s+open/);
  });
  it("MemorIA 1.32.0: the bold, the bigger and the colors, as there, without the marks", () => {
    const texto_formatado = "++{verde:Café da Tarde}++\n**Opção 1**\n☐ Iogurte {azul:zero lactose}\nAveia {sol:x} **";
    const view = new App({ memo: OK([T("15:30", { agora: true, texto: "Café da Tarde\nOpção 1\n☐ Iogurte zero lactose\nAveia {sol:x} **", texto_formatado })]) })._renderMemoriaPanel();
    const h = render(view).html;
    assert.match(h, /class="fmt\s+big\s+c-verde"[^>]*>Café da Tarde</, "bigger and green");
    assert.match(h, /class="fmt b\s+"[^>]*>Opção 1</, "bold");
    assert.match(h, /class="fmt\s+c-azul"[^>]*>zero lactose</, "a color inside a box line");
    assert.match(h, /class="ck /, "the box stays");
    const t = text(view);
    assert.doesNotMatch(t, /\+\+|\{verde:|\*\*Opção/, "the marks don't show");
    assert.match(t, /Aveia \{sol:x\} \*\*/, "not a mark of the MemorIA: as written");
    // an old MemorIA: the plain text
    assert.doesNotMatch(render(new App({ memo: OK([T("15:30", { agora: true })]) })._renderMemoriaPanel()).html, /class="fmt/);
    assert.deepEqual(memoParts("**a {lilas:b}** c"), [{ text: "a ", bold: true, big: false, color: "" }, { text: "b", bold: true, big: false, color: "lilas" }, { text: " c", bold: false, big: false, color: "" }]);
  });
  it("1.167.0: each line break inside its line (loose between two spans, the -webkit-box of the sheet dropped it)", () => {
    const h = render(new App({ memo: OK([T("18:00", { agora: true, texto: "Almoço\n* Alface\n☐ Ler\nFim", texto_formatado: "{verde:++Almoço++}\n* Alface\n☐ Ler\nFim" })]) })._renderMemoriaPanel()).html;
    const ink = h.slice(h.indexOf('class="memo-ink'), h.indexOf('class="memo-spiral'));
    assert.doesNotMatch(ink, /<\/span>\n<span/, "no loose break between the lines");
    assert.match(ink, /Almoço<\/span>\n<\/span>/, "the break inside the first line");
    assert.match(ink, /\* Alface\n<\/span>/);
    assert.match(ink, /Ler<\/span>\n<\/span>/, "and inside a box line");
    assert.match(ink, /Fim<\/span>/, "none after the last");
    assert.doesNotMatch(ink, /Fim\n/);
  });
  it("1.93.0: in the Tela cheia, only the sheet (no heading MemorIA), the whole text", () => {
    const long = Array.from({ length: 10 }, (_, i) => `☐ Item ${i + 1}`).join("\n");
    const view = new App({ memo: OK([T("18:00", { agora: true, fim: "20:00", texto: long })]) })._renderMemoriaPanel(true);
    const h = render(view).html;
    assert.match(h, /class="panel memo memo-full"/);
    assert.doesNotMatch(h, /sec-head|memo-ic/, "no heading");
    assert.doesNotMatch(text(view), /MemorIA|Ver mais/);
    assert.match(text(view), /Diário/, "the sheet says the block");
    assert.match(text(view), /18:00/, "and the time");
    assert.match(h, /aria-label="Diário: a folha de agora, desde 18:00 até 20:00"/);
    assert.match(h, /class="memo-ink\s+open"/);
  });
  it("1.98.0: in the Tela cheia, › and ‹ step through the next times (not a link: it would leave it); 3 minutes, back to now", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const app = new App({ memo: OK(THREE) });
      let h = render(app._renderMemoriaPanel(true)).html;
      assert.doesNotMatch(h, /<a class="memo-pad"/, "no link in the Tela cheia");
      assert.match(h, /aria-label="Horário anterior"[^>]*hidden|hidden[^>]*aria-label="Horário anterior"/, "now: no ‹");
      assert.match(render(app._renderMemoriaPanel(false)).html, /<a class="memo-pad"/, "the card of Agora still opens the MemorIA");
      assert.equal(app._memoStep(-1), false, "nothing before now");
      assert.equal(app._memoStep(1), true);
      assert.equal(app._memoPick, memoKey(THREE[1]));
      let view = app._renderMemoriaPanel(true);
      h = render(view).html;
      assert.match(text(view), /amanhã 07:00/);
      assert.match(h, /class="memo-pin next"/);
      assert.match(h, /aria-label="Diário: a folha de amanhã às 07:00"/);
      assert.match(h, /memo-full memo-ahead/);
      app._memoStep(1);
      view = app._renderMemoriaPanel(true);
      assert.match(text(view), /Cozinha[\s\S]*amanhã 12:00/);
      assert.match(render(view).html, /aria-label="Próximo horário"[^>]*hidden|hidden[^>]*aria-label="Próximo horário"/, "the last: no ›");
      assert.equal(app._memoStep(1), false);
      app._memoStep(-1);
      assert.equal(app._memoPick, memoKey(THREE[1]));
      mock.timers.tick(MEMO_BACK_MS - 1000);
      assert.equal(app._memoPick, memoKey(THREE[1]), "a step counts the time again");
      mock.timers.tick(1000);
      assert.equal(app._memoPick, null, "3 minutes: back to now");
      assert.match(text(app._renderMemoriaPanel(true)), /Diário[\s\S]*18:00/);
      // the one shown is gone from the answer (its time came): the one of now
      app._memoStep(1);
      app._memo = OK([T("07:00", { agora: true })]);
      assert.match(text(app._renderMemoriaPanel(true)), /07:00/);
      assert.doesNotMatch(text(app._renderMemoriaPanel(true)), /amanhã/);
      // the card of Agora (not the Tela cheia) always shows now
      app._memo = OK(THREE);
      app._memoStep(1);
      assert.doesNotMatch(text(app._renderMemoriaPanel(false)), /amanhã/);
    } finally {
      mock.timers.reset();
    }
  });
  it("1.175.0: the title of the block chooses another block, with Procurar from 6 on, and goes back to the time", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const B = (id, bloco, extra = {}) => ({ bloco_id: id, bloco, cor: "menta", ...extra });
      const blocos = [B("b1", "Diário"), B("b2", "Compras", { titulo: "Lista da semana", texto: "Pão\nLeite" }), B("b3", "Ideias"), B("b4", "Viagem"), B("b5", "Leituras"), B("b6", "Casa")];
      const app = new App({ memo: OK(THREE, { blocos }) });
      let view = app._renderMemoriaPanel(true);
      assert.match(render(view).html, /aria-haspopup="listbox" aria-expanded="false"/, "the title is a button");
      click(view, "Escolher outro bloco");
      view = app._renderMemoriaPanel(true);
      let h = render(view).html;
      assert.match(h, /role="listbox"/);
      assert.match(h, /aria-label="Procurar bloco"/, "6 blocks: Procurar");
      assert.match(text(view), /Diário\s*agora/, "the block of now says agora");
      assert.match(text(view), /Compras\s*Lista da semana/, "another one, its title");
      assert.doesNotMatch(text(view), /Voltar para o horário/, "on the time: no way back");
      fire(view, "Procurar bloco", "input", { target: { value: "zzz" } });
      assert.match(text(app._renderMemoriaPanel(true)), /Nada com esse nome\. Tente outra palavra\./);
      fire(app._renderMemoriaPanel(true), "Procurar bloco", "input", { target: { value: "compr" } });
      view = app._renderMemoriaPanel(true);
      assert.doesNotMatch(text(view), /Ideias/);
      click(view, /^Compras/);
      assert.equal(app._memoBloco, "b2");
      assert.equal(app._memoPicker, false, "chosen: the list closes");
      view = app._renderMemoriaPanel(true);
      assert.match(text(view), /Compras[\s\S]*Pão/, "the chosen block on the sheet");
      assert.match(render(view).html, /memo-ahead/);
      click(view, "Escolher outro bloco");
      view = app._renderMemoriaPanel(true);
      assert.match(text(view), /Voltar para o horário\s*Diário · 18:00/, "back: the block and the time of now");
      mock.timers.tick(MEMO_BACK_MS);
      assert.equal(app._memoBloco, null, "minutes without use: back to the time");
      assert.equal(app._memoPicker, false);
      app._memoEscolherBloco(blocos[1]);
      view = app._renderMemoriaPanel(true);
      click(view, "Voltar para o horário");
      assert.equal(app._memoBloco, null);
      // only one block: the title is not a button; a block list without the MemorIA list: the blocks of the sheets
      assert.doesNotMatch(render(new App({ memo: OK([T("18:00", { agora: true })]) })._renderMemoriaPanel(true)).html, /memo-name-btn/);
      assert.deepEqual(new App({ memo: OK(THREE) })._memoBlocos().map((b) => b.bloco_id), ["b1"]);
    } finally {
      mock.timers.reset();
    }
  });
  it("1.140.0: the Anotações of the top of the Tela cheia open the sheet outside its time, and it leaves by itself", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const NEXT = [T("07:00", { amanha: true }), T("12:00", { amanha: true, bloco: "Cozinha" })];
      const app = new App({ memo: OK(NEXT) });
      assert.equal(render(app._renderMemoriaPanel(true)).html.trim(), "", "outside its time: no sheet");
      let h = render(app._renderMemoBtn()).html;
      assert.match(h, /class="full-btn memo-btn\s+"/, "the button, not pressed");
      assert.match(h, /aria-pressed="false"/);
      assert.match(text(app._renderMemoBtn()), /Anotações/);
      click(app._renderMemoBtn(), "Anotações");
      assert.equal(app._memoForce, true);
      let view = app._renderMemoriaPanel(true);
      h = render(view).html;
      assert.match(text(view), /Diário[\s\S]*amanhã 07:00/, "the next sheet");
      assert.match(h, /memo-full memo-ahead memo-aberta/);
      assert.match(h, /class="memo-pin next"/);
      assert.match(render(app._renderMemoBtn()).html, /aria-pressed="true"/, "pressed while it shows");
      assert.equal(app._memoStep(1), true, "› to the next ones, also opened by the button");
      assert.match(text(app._renderMemoriaPanel(true)), /Cozinha/);
      assert.equal(render(app._renderMemoriaPanel(false)).html.trim(), "", "the card of Agora (not the Tela cheia) still only now");
      mock.timers.tick(MEMO_BACK_MS - 1000);
      assert.equal(app._memoForce, true, "the step counted the time again");
      mock.timers.tick(1000);
      assert.equal(app._memoForce, false, "3 minutes without a touch: it leaves by itself");
      assert.equal(render(app._renderMemoriaPanel(true)).html.trim(), "");
      // the button again closes it
      click(app._renderMemoBtn(), "Anotações");
      click(app._renderMemoBtn(), "Anotações");
      assert.equal(app._memoForce, false);
      // Voltar para a folha de agora (memo_back) also counts here
      app._app_.memo_back = 1;
      click(app._renderMemoBtn(), "Anotações");
      mock.timers.tick(60000);
      assert.equal(app._memoForce, false, "1 minute");
      // the Conversa of the CorrerIA open: the button closes it and shows the sheet
      let fechou = 0;
      const comChat = app._renderMemoBtn(true, () => fechou++);
      assert.match(render(comChat).html, /aria-pressed="false"/);
      click(comChat, "Anotações");
      assert.equal(fechou, 1);
      assert.equal(app._memoForce, true);
      // at its time, the sheet shows by itself and the button is pressed
      const now = new App({ memo: OK(THREE) });
      assert.match(render(now._renderMemoBtn()).html, /aria-pressed="true"/);
      assert.equal(render(new App({ app: {}, memo: OK(THREE) })._renderMemoBtn()).html.trim(), "", "MemorIA off: no button");
      assert.equal(render(new App({ memo: OK([]) })._renderMemoBtn()).html.trim(), "", "no sheet at all: no button");
    } finally {
      mock.timers.reset();
    }
  });
  it("an empty sheet: Folha em branco", () => {
    assert.match(text(new App({ memo: OK([T("18:00", { agora: true, texto: "", titulo: "", folha_id: null })]) })._renderMemoriaPanel()), /Folha em branco\./);
  });
  it("nothing when off, before the answer, not found, failing or with nothing at a set time", () => {
    const empty = (o) => assert.equal(render(new App(o)._renderMemoriaPanel()).html.trim(), "");
    empty({ app: {}, memo: OK(THREE) });
    empty({ memo: undefined });
    empty({ memo: { ligado: true, encontrado: false, erro: null, trechos: [] } });
    empty({ memo: OK([], { erro: "O MemorIA não respondeu." }) });
    empty({ memo: OK([]) });
    empty({ memo: OK([T("07:00", { amanha: true }), T("12:00", { amanha: true })]) }, "nothing holds now: no card (1.62.0)");
  });
  it("asks once a minute while Agora is open, again when the next one starts; not elsewhere nor off", async () => {
    const app = new App();
    app._memoriaTick();
    await new Promise((r) => setImmediate(r));
    assert.equal(app.api.calls.length, 1);
    assert.equal(app._memo.trechos.length, 3);
    app._memoriaTick();
    assert.equal(app.api.calls.length, 1, "within the minute: no new ask");
    app._memoUntil = Date.now() - 1; // the next one started
    app._memoriaTick();
    await new Promise((r) => setImmediate(r));
    assert.equal(app.api.calls.length, 2);
    app._memoAt = 0;
    app.view = "calendar";
    app._memoriaTick();
    app.view = "now";
    app._app_ = {};
    app._memoriaTick();
    assert.equal(app.api.calls.length, 2, "another screen, or off: nothing");
  });
  it("a failed ask keeps the reason (for Configurações) and shows nothing", async () => {
    const app = new App({ answer: new Error("Sem conexão") });
    await app._loadMemoria();
    assert.equal(app._memo.erro, "Sem conexão");
    assert.equal(render(app._renderMemoriaPanel()).html.trim(), "");
  });
});

describe("Integrações › MemorIA", () => {
  it("off by default: the switch and Desligado, nothing else", () => {
    const t = text(new App({ app: {} })._renderMemoriaSettings());
    assert.match(t, /MemorIA/);
    assert.match(t, /Trechos no Agora/);
    assert.match(t, /A folha de agora do MemorIA, de cada pessoa\./);
    assert.doesNotMatch(t, /Conectado|não encontrado/);
  });
  it("the switch saves true / null and asks the MemorIA at once", async () => {
    const app = new App({ app: {} });
    await fire(app._renderMemoriaSettings(), "Trechos do MemorIA no Agora", "change", { target: { checked: true } });
    assert.deepEqual(app.prefs.at(-1), { memoria_on: true });
    const last = app.api.calls.at(-1);
    assert.deepEqual([last[0], last[1], last[3]], ["memoriaNow", true, false], "fresh; the person's (not the house's of the Tela cheia)");
    const t = text(app._renderMemoriaSettings());
    assert.match(t, /A folha de agora do MemorIA, de cada pessoa\./);
    assert.match(t, /Conectado ao MemorIA 1\.13\.0/);
    assert.match(t, /Agora: Diário, desde 18:00\./);
    await fire(app._renderMemoriaSettings(), "Trechos do MemorIA no Agora", "change", { target: { checked: false } });
    assert.deepEqual(app.prefs.at(-1), { memoria_on: null });
    assert.equal(app._memo, null);
  });
  it("1.219.0: Voltar para a folha de agora, com o Outro: de 1 a 120 minutos; 3 é o de início", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const app = new App({ memo: OK(THREE) });
      const v = () => app._renderMemoriaSettings();
      assert.match(text(v()), /1 min 3 min 5 min 10 min Outro/);
      click(v(), "Outro");
      assert.equal(app.prefs.length, 0);
      fire(v(), "Minutos até voltar", "input", { target: { value: "45" } });
      mock.timers.tick(700);
      assert.deepEqual(app.prefs.at(-1), { memo_back: 45 });
      assert.match(render(v()).html, /data-valor="45 minutos"/);
      fire(v(), "Minutos até voltar", "input", { target: { value: "500" } });
      mock.timers.tick(700);
      assert.match(text(v()), /De 1 a 120 minutos\./);
      assert.equal(app.prefs.length, 1);
      click(v(), "3 min");
      assert.deepEqual([app.prefs.at(-1), /Depois de/.test(text(v()))], [{ memo_back: null }, false]);
      click(v(), "10 min");
      assert.deepEqual(app.prefs.at(-1), { memo_back: 10 });
    } finally {
      mock.timers.reset();
    }
  });
  it("not found, failing, or nothing at a set time", () => {
    const st = (memo) => text(new App({ memo })._renderMemoriaSettings());
    assert.match(st({ ligado: true, encontrado: false, erro: null, trechos: [] }), /MemorIA não encontrado.*Instale o MemorIA 1\.13\.0 ou mais novo no mesmo Home Assistant\./s);
    assert.match(st(OK([], { erro: "O MemorIA recusou a chave." })), /Não consegui falar com o MemorIA.*O MemorIA recusou a chave\./s);
    assert.match(st(OK([])), /Nada agora\./);
  });
});

describe("helpers", () => {
  it("memoLong: more than six lines on a phone", () => {
    assert.equal(memoLong("a\nb\nc"), false);
    assert.equal(memoLong(Array(7).fill("x").join("\n")), true);
    assert.equal(memoLong("x".repeat(36 * 6)), false);
    assert.equal(memoLong("x".repeat(36 * 6 + 1)), true);
    assert.equal(memoLong(""), false);
  });
  it("memoNextChange: the next start, today or tomorrow", () => {
    assert.equal(memoNextChange(THREE, NOW), at(2026, 11, 9, 7).getTime());
    assert.equal(memoNextChange([T("07:00", { agora: true })], NOW), Infinity);
    assert.equal(memoNextChange(null, NOW), Infinity);
  });
  it("MemorIA 1.14.0: until when (fim), and nothing now: no card (1.62.0); it changes when the one of now ends", () => {
    let view = new App({ memo: OK([T("18:00", { agora: true, fim: "22:00" }), T("07:00", { amanha: true })]) })._renderMemoriaPanel();
    assert.match(text(view), /desde 18:00 até 22:00/);
    assert.equal(memoNextChange([T("18:00", { agora: true, fim: "22:00" }), T("07:00", { amanha: true })], NOW), at(2026, 11, 8, 22).getTime(), "the end comes before the next");
    const none = [T("07:00", { amanha: true, titulo: "Manhã" }), T("12:00", { amanha: true }), T("18:00", { amanha: true })];
    view = new App({ memo: OK(none) })._renderMemoriaPanel();
    assert.equal(render(view).html.trim(), "", "nothing now: no card, not the next ones");
    assert.equal(memoNextChange(none, NOW), at(2026, 11, 9, 7).getTime(), "but it asks again when the next one starts");
    const st = new App({ memo: OK(none) })._renderMemoriaSettings();
    assert.match(text(st), /Nada agora\./);
  });
});
