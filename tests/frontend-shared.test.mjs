// frontend/src: usage-panel.js (Uso da IA), look.js (Aparência), swipe.js (arrastar para trocar de aba)
// (iguais no ResolvIA) and datapanel.js (Mais › Dados).
import "./_lit.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { html } from "../frontend/vendor/lit-all.min.js";
import { text, click, labels, controls, render, fakeApi, hostOf } from "./_lit.mjs";
import { usagePanel, kTokens, usageStyles } from "../frontend/src/usage-panel.js";
import { USO_NOMES } from "../frontend/src/uso-nomes.js";
import { themePicker, colorPicker, lookStyles, colorOfDay } from "../frontend/src/look.js";
import { swipeStart, swipeEnd, slideIn } from "../frontend/src/swipe.js";
import { DataMixin } from "../frontend/src/datapanel.js";
import { DadosAvisoMixin } from "../frontend/src/dados-aviso.js";
import { ApagadosMixin } from "../frontend/src/apagados.js";
import { CopiasMixin } from "../frontend/src/copias.js";
import { at as local } from "./helpers.mjs";

const NOW = local(2026, 11, 2, 15, 30); // a Monday
const icon = (n) => html`<i data-icon=${n}></i>`;

// ------------------------------------------------------------------ usage-panel.js

describe("usage panel", () => {
  beforeEach(() => mock.timers.enable({ apis: ["Date"], now: NOW }));
  afterEach(() => mock.timers.reset());
  const days = [
    { dia: "2026-10-27", chamadas: 0 },
    { dia: "2026-10-28", chamadas: 4, erros: 1 },
    { dia: "2026-10-29", chamadas: 2, cota: 2 },
    { dia: "2026-10-30", chamadas: 0 },
    { dia: "2026-10-31", chamadas: 1 },
    { dia: "2026-11-01", chamadas: 0 },
    { dia: "2026-11-02", chamadas: 8 },
  ];
  const U = (over = {}) => ({
    hoje: { chamadas: 8, tokens: 950 },
    semana: { chamadas: 15, tokens: 12345, erros: 1, tipos: { fotos: 3, mensagem: 10, outra: 2 }, ias: { "ai_task.google_ai_task": 15 } },
    mes: { chamadas: 40, tokens: 50000, cota: 2, ias: {} },
    dias: days,
    ultimas: [
      { tipo: "fotos", ia: "ai_task.google_ai_task", resultado: "ok", segundos: 3.25, tokens: 1500, imagens: 2, quando: "2026-11-02T14:05:00-03:00" },
      { tipo: "mensagem", ia: "ai_task.meu_ollama", resultado: "cota", segundos: 0.4, tokens: 0, quando: "2026-10-30T09:07:00-03:00" },
      { tipo: "sugestao", ia: "", resultado: "formato", segundos: 1, tokens: 800, imagens: 1, quando: "não é data" },
    ],
    ...over,
  });
  it("kTokens: up to 999 as is, then in thousands with a comma", () => {
    assert.deepEqual([0, 849.6, 999, 1000, 1250, 12345, undefined].map(kTokens), ["0", "850", "999", "1 mil", "1,3 mil", "12,3 mil", "0"]);
  });
  it("loading while there is no summary", () => {
    assert.equal(text(usagePanel({ u: null, head: html`<h2>Uso</h2>` })), "Uso Carregando…");
    assert.equal(text(usagePanel({ u: {}, head: "" })), "Carregando…");
  });
  it("today, 7 days and the month: tokens, errors or the quota", () => {
    const t = text(usagePanel({ u: U(), head: "", app: "ResolvIA" }));
    assert.match(t, /^Hoje 8 ≈ 950 tokens 7 dias 15 1 com erro Este mês 40 2 recusados pelo limite/);
  });
  it("a bar per day, today chosen; tapping another says that day", () => {
    let picked = null;
    const v = usagePanel({ u: U(), onDay: (d) => (picked = d), head: "" });
    assert.deepEqual(labels(v), ["ter: 0 pedidos", "qua: 4 pedidos", "qui: 2 pedidos", "sex: 0 pedidos", "sáb: 1 pedido", "dom: 0 pedidos", "hoje: 8 pedidos"]);
    const bars = controls(v);
    assert.match(bars[6].attrs, /aria-pressed="true"/);
    assert.match(bars[6].attrs, /class="uso-bar today"/);
    assert.match(render(v).html, /<i style="height:50%"><\/i>/, "4 of 8 calls: half the height");
    assert.match(render(v).html, /<i style="height:0%"><\/i>/);
    assert.doesNotMatch(render(v).html, /uso-cap/, "o dia de hoje já está no quadrinho Hoje");
    click(v, "qua: 4 pedidos");
    assert.equal(picked, "2026-10-28");
    assert.match(text(usagePanel({ u: U(), day: "2026-10-28", head: "" })), /qua, 28\/10: 4 pedidos, 1 com erro\./);
    assert.match(text(usagePanel({ u: U(), day: "2026-10-29", head: "" })), /qui, 29\/10: 2 pedidos, 2 recusados pelo limite\./);
  });
  it("sem o Em 7 dias (o dono: «agora que tem o agrupar que mostra token e número de pedidos, isso aqui me pareceu desnecessário … tirar fora esse em 7 dias de todos os apps»)", () => {
    assert.doesNotMatch(render(usagePanel({ u: U(), head: "" })).html, /Em 7 dias|uso-kinds|Nos últimos 7 dias/);
    assert.doesNotMatch(text(usagePanel({ u: U(), head: "" })), /Mensagens 10|Fotos 3|outra 2/, "nem os tipos da semana");
  });
  it("the last calls: kind, AI (friendly name or from the id), result, seconds, tokens, images, when", () => {
    const t = text(usagePanel({ u: U(), head: "", names: { "ai_task.google_ai_task": "Google AI Task" } }));
    assert.match(t, /Fotos Google AI Task 3,3 s · ≈ 1,5 mil tokens · 2 imagens · hoje 14:05/);
    assert.match(t, /Mensagens Meu Ollama recusado pelo limite 0,4 s · ≈ 0 tokens · 30\/10 09:07/);
    assert.match(t, /Sugestões padrão do Home Assistant resposta fora do formato 1 s · ≈ 800 tokens · 1 imagem ·/);
    assert.match(text(usagePanel({ u: U({ ultimas: [] }), head: "" })), /Nenhum pedido\./);
  });
  it("organized like the CorrerIA (o dono: \"organizar isso aqui, olha a zona\"): the day, the cost, the notes folded and Últimos pedidos at the end", () => {
    const u = U({ hoje: { chamadas: 8, tokens: 950, custo_usd: 0.004 }, semana: { ...U().semana, custo_usd: 0.09 }, mes: { ...U().mes, custo_usd: 1.234 } });
    const h = render(usagePanel({ u, day: "2026-10-28", head: "", using: "ai_task.google_ai_task" })).html;
    const at = ['class="uso-tiles"', 'class="uso-chart"', 'class="uso-days"', 'class="uso-cap"', "Custo pelo CorrerIA", 'class="uso-tile din"', 'class="uso-ult uso-onde"', 'class="uso-note"', 'class="uso-ult"'].map((s) => h.indexOf(s));
    assert.ok(at.every((x, i) => x >= 0 && (i === 0 || x > at[i - 1])), `in order (${at})`);
    assert.match(text(usagePanel({ u, head: "", using: "ai_task.google_ai_task" })), /Custo pelo CorrerIA Hoje US\$ 0 menos de 1 centavo 7 dias US\$ 0,09 Este mês US\$ 1,23 Onde ver o consumo e o saldo Gemini: /);
    assert.doesNotMatch(text(usagePanel({ u, head: "", using: "ai_task.google_ai_task" })), /estima o custo/, "o dono: «pode tirar fora esse comentário»");
    const sem = render(usagePanel({ u: U(), head: "" })).html;
    assert.ok(!sem.includes("Custo") && !sem.includes("Em 7 dias") && sem.includes('class="uso-ult"'), "no cost: no Custo");
  });
  it("where to see the exact use and the balance: a line for each provider of the AIs in use", () => {
    const panel = (using, ias = {}, names = {}) => usagePanel({ u: U({ semana: { chamadas: 0, ias }, mes: { chamadas: 0 } }), head: "", using, names });
    // the notes come before the Últimos pedidos, the last thing in the card
    const note = (...a) => text(panel(...a)).split("Últimos pedidos")[0];
    assert.match(note("ai_task.google_generative_ai"), /Gemini: veja o consumo e o limite no Google AI Studio, em Dashboard › Usage\. O saldo fica em Billing\./);
    assert.doesNotMatch(note("ai_task.google_generative_ai"), /Cloud Console/, "the Gemini API is in AI Studio, not in the Cloud Console");
    assert.match(note("", { "ai_task.openai_ai_task": 1 }), /OpenAI: veja o consumo e o custo em platform\.openai\.com\/usage\./);
    assert.match(note("ai_task.claude"), /Claude: veja o consumo e o custo no Claude Console\. O saldo fica em Billing\./);
    assert.doesNotMatch(render(panel("ai_task.ollama")).html, /class="uso-note"/, "T5: no note that does not say where");
    // one to chat and another to read photos: both, each with its link
    const dois = render(panel(["ai_task.google_conversa", "ai_task.claude_leitura"])).html;
    assert.equal((dois.match(/class="uso-note"/g) || []).length, 2);
    for (const href of ["https://aistudio.google.com/", "https://platform.claude.com/usage", "https://platform.claude.com/settings/billing"]) assert.ok(dois.includes(`href="${href}"`), href);
    assert.match(note(["ai_task.google_conversa", "ai_task.claude_leitura"]), /Gemini: .*Claude: /);
    // by the name of the entity too, and an empty one of the list does not count
    assert.match(note(["ai_task.minha", ""], {}, { "ai_task.minha": "Claude Leitura" }), /Claude Console/);
    assert.equal((render(panel(["ai_task.claude", "ai_task.claude_2"])).html.match(/class="uso-note"/g) || []).length, 1, "the same provider once");
    // the AIs in use all by the central of the CorrerIA (DIRETO): only its line, even with calls of before with the key of
    // the app (the owner: "quando coloquei as opções DIRETO na ia ele deixou somente aquele informativo lá embaixo, que é o certo")
    const direto = panel(["correria.claude", "correria.gemini"], { "ai_task.google_generative_ai": 3, "ai_task.claude": 2 });
    assert.equal((render(direto).html.match(/class="uso-note"/g) || []).length, 1, "only the CorrerIA line");
    assert.match(note(["correria.claude", "correria.gemini"], { "ai_task.google_generative_ai": 3 }), /Claude e Gemini pelo CorrerIA: o consumo e o custo ficam no Uso da IA do CorrerIA; o limite de cada app, em Chaves para os apps\./);
    assert.doesNotMatch(text(direto), /Google AI Studio|Claude Console/);
    assert.equal((render(panel("correria.gemini", { "ai_task.claude": 1 })).html.match(/class="uso-note"/g) || []).length, 1, "one, by the central");
    // one by the central and the other with the key of the app: its line and the CorrerIA's
    assert.match(note(["correria.claude", "ai_task.google_leitura"]), /Gemini: .*Claude e Gemini pelo CorrerIA/);
  });
  it("as notas de onde ver numa dobra fechada de início (o dono: «coloca isso dentro de uma sessão de informação retrátil para não aparecer sempre sem necessidade»)", () => {
    const v = () => usagePanel({ u: U(), head: "", using: ["ai_task.google_conversa", "ai_task.claude_leitura"] });
    const dobra = (h) => /<details class="uso-ult uso-onde"([^>]*)>([\s\S]*?)<\/details>/.exec(h);
    let d = dobra(render(v()).html);
    assert.ok(d, "a dobra");
    assert.doesNotMatch(d[1], /\bopen\b/, "fechada de início");
    assert.match(text(d[0]), /^Onde ver o consumo e o saldo Gemini: .*Claude: /);
    const abre = (open) => controls(v()).find((c) => c.on.toggle).on.toggle({ target: { open } });
    abre(true);
    d = dobra(render(v()).html);
    assert.match(d[1], /\bopen\b/, "aberta, a sessão lembra");
    for (const href of ["https://aistudio.google.com/", "https://platform.claude.com/usage"]) assert.ok(d[2].includes(`href="${href}"`), href);
    abre(false);
    assert.doesNotMatch(dobra(render(v()).html)[1], /\bopen\b/, "fechada de novo");
    assert.doesNotMatch(render(usagePanel({ u: U({ semana: { chamadas: 0 }, mes: { chamadas: 0 } }), head: "", using: "ai_task.ollama" })).html, /uso-onde/, "sem nota, sem dobra");
  });
  it("o nome de cada tipo vem do app, o que é e de onde vem (o dono: «sugestões do que? … precisa indicar corretamente em todos os cenários e apps com uso de IA»)", () => {
    const u = U({ semana: { ...U().semana, tipos: { sugestao: 2, anexo: 1, arquivo: 1, mensagem: 1 } }, ultimas: [{ tipo: "sugestao", ia: "", resultado: "ok", segundos: 1, tokens: 800, quando: "2026-11-02T14:05:00-03:00" }] });
    const t = text(usagePanel({ u, head: "", kinds: USO_NOMES }));
    assert.doesNotMatch(t, /Em 7 dias/);
    assert.match(t, /Últimos pedidos \(1\) Informações médicas padrão do Home Assistant/);
    assert.doesNotMatch(t, /(Sugestões|Mensagens|Fotos|Anexos|Arquivos pelo CorrerIA) (\d|padrão)|sugestao|\bmensagem \d|\bfotos \d/, "nem o nome genérico nem a chave crua");
    // cada tipo que o servidor deste app grava tem o seu nome
    assert.deepEqual(Object.keys(USO_NOMES).sort(), ["anexo", "arquivo", "conversa", "fotos", "mensagem", "sugestao", "voz"]);
    // sem o mapa do app, o nome genérico (os testes de cima); com um tipo desconhecido, a chave
    const novo = [{ tipo: "novo", ia: "", resultado: "ok", segundos: 1, tokens: 1, quando: "2026-11-02T14:05:00-03:00" }];
    assert.match(text(usagePanel({ u: U({ ultimas: novo }), head: "", kinds: USO_NOMES })), /Últimos pedidos \(1\) novo /);
  });
  it("o dono: «chamada» vira «pedido» e «cota» vira «limite» (só o texto)", () => {
    const v = usagePanel({ u: U(), day: "2026-10-29", head: "" });
    const t = text(v);
    assert.doesNotMatch(t, /chamada|\bcota\b/i, "nenhuma «chamada» nem «cota» na tela");
    assert.match(t, /Este mês 40 2 recusados pelo limite/);
    assert.match(t, /qui, 29\/10: 2 pedidos, 2 recusados pelo limite\./);
    assert.match(t, /Últimos pedidos \(\d+\)/);
    assert.match(render(v).html, /aria-label="Pedidos à IA nos últimos 7 dias"/);
    assert.match(text(usagePanel({ u: U({ ultimas: [] }), head: "" })), /Nenhum pedido\./);
  });

  it("Últimos pedidos: the last thing in the card, after the notes; the arrow then the clock, like the CorrerIA", () => {
    const h = render(usagePanel({ u: U(), head: "", using: "ai_task.claude" })).html;
    const det = h.search(/<details class="uso-ult"[\s>]/); // the owner: "separando histórico e consultas em 2 colunas": in the .uso-cons
    assert.ok(det > h.lastIndexOf('class="uso-note"') && h.lastIndexOf('class="uso-note"') > 0, "after the last note");
    assert.match(h.slice(det), /^<details class="uso-ult"[^>]*>\s*<summary><svg class="ic-s"[^>]*><path d="m9 18 6-6-6-6" \/><\/svg><svg class="ic-s"[^>]*><circle cx="12" cy="12" r="9" \/><path d="M12 7v5l3 2" \/><\/svg>Últimos pedidos \(3\)<\/summary>/);
    assert.match(h.slice(det), /<\/details>\s*<\/div><\/div>\s*<\/div>\s*$/, "nothing after it in the card");
    assert.equal((h.slice(det).match(/<svg/g) || []).length, 2, "no arrow at the end");
    assert.match(render(usagePanel({ u: U({ ultimas: [] }), head: "" })).html, /<\/svg>Últimos pedidos<\/summary>/, "none: no count");
    assert.match(usageStyles, /\.uso-ult\[open\] summary > \.ic-s:first-child \{ transform: rotate\(90deg\); \}/, "the arrow turns when open");
  });
  it("the styles are plain CSS", () => {
    assert.match(usageStyles, /\.uso-tiles \{/);
    // the owner: «o inventaria está certo»: the tiles with a border, the bars in gray and the chosen day in the app color
    assert.match(usageStyles, /\.uso-tile \{ background: var\(--rv-surface\); border: 1px solid var\(--rv-line\);/, "the tiles with a border");
    assert.match(usageStyles, /\.uso-bar i \{[^}]*background: color-mix\(in srgb, var\(--rv-muted\) 50%, transparent\)/, "the bars in gray");
    assert.match(usageStyles, /\.uso-bar\[aria-pressed="true"\] i \{ background: var\(--rv-accent\); \}/, "the chosen day in the app color");
    assert.doesNotMatch(usageStyles, /opacity: 0\.45|\.uso-bar\.today i/, "no faded app color on every bar");
    assert.match(lookStyles, /\.tag-swatches \{/);
  });
});

// ------------------------------------------------------------------ look.js

describe("look: Aparência", () => {
  it("three themes, the chosen one marked; a tap says which", () => {
    let got = null;
    const v = themePicker({ theme: "dark", onTheme: (k) => (got = k), icon });
    assert.deepEqual(labels(v), ["Sistema", "Claro", "Escuro"]);
    const c = controls(v);
    assert.deepEqual(c.map((x) => /aria-checked="true"/.test(x.attrs)), [false, false, true]);
    assert.match(c[2].attrs, /class="on"/);
    click(v, "Claro");
    assert.equal(got, "light");
    assert.match(render(v).html, /data-icon="smartphone".*data-icon="sun".*data-icon="moon"/s);
  });
  it("the colors as tags with their names; the chosen one checked", () => {
    let got = null;
    const palette = [
      { id: "vermelho", label: "Vermelho", fill: "#FF5A4F" },
      { id: "azul", label: "Azul", fill: "#2D8CFF" },
    ];
    const v = colorPicker({ palette, value: "azul", onPick: (id) => (got = id) });
    assert.deepEqual(labels(v), ["Vermelho", "Azul"]);
    const c = controls(v);
    assert.match(c[0].attrs, /style="--a:#FF5A4F"/);
    assert.match(c[1].attrs, /class="tsw on"/);
    assert.match(c[1].attrs, /aria-checked="true"/);
    click(v, "Vermelho");
    assert.equal(got, "vermelho");
  });
  describe("Cor do dia", () => {
    const palette = ["vermelho", "rosa", "grafite", "azul", "menta"].map((id) => ({ id }));
    const day = (y, m, d, h = 12, min = 0) => colorOfDay(palette, new Date(y, m - 1, d, h, min)).id;
    it("the same color all day, the next one tomorrow, round and round", () => {
      assert.equal(day(2026, 11, 3, 0, 0), day(2026, 11, 3, 23, 59));
      const week = [3, 4, 5, 6, 7, 8, 9].map((d) => day(2026, 11, d));
      const order = ["vermelho", "rosa", "azul", "menta"];
      const start = order.indexOf(week[0]);
      assert.deepEqual(week, week.map((_, i) => order[(start + i) % 4]));
      assert.notEqual(day(2026, 11, 3, 23, 59), day(2026, 11, 4, 0, 0), "it changes at midnight");
    });
    it("never the gray one, also across months, years and before 1970", () => {
      for (const [y, m, d] of [[2026, 12, 31], [2027, 1, 1], [2028, 2, 29], [1969, 12, 31], [1960, 1, 1]]) assert.notEqual(day(y, m, d), "grafite");
      const seen = new Set();
      for (let i = 0; i < 8; i++) seen.add(colorOfDay(palette, new Date(2026, 10, 28 + i)).id);
      assert.deepEqual([...seen].sort(), ["azul", "menta", "rosa", "vermelho"]);
    });
    it("a known day (the same on every device: by the local date only)", () => {
      // 2026-11-03 is day 20760 since 1970-01-01; 20760 % 4 = 0
      assert.equal(day(2026, 11, 3), "vermelho");
      assert.equal(day(2026, 11, 4), "rosa");
      assert.equal(colorOfDay(palette).id.length > 0, true, "today by default");
    });
  });
});

// ------------------------------------------------------------------ swipe.js

describe("swipe", () => {
  class El {
    constructor(matches = false, overflow = "visible", sw = 0, cw = 0) {
      Object.assign(this, { m: matches, st: { overflowX: overflow }, scrollWidth: sw, clientWidth: cw });
    }
    matches() {
      return this.m;
    }
  }
  const root = {};
  const touch = (x, y, path = []) => ({ touches: [{ clientX: x, clientY: y }], composedPath: () => [...path, root], currentTarget: root });
  beforeEach(() => {
    globalThis.Element = El;
    globalThis.getComputedStyle = (el) => el.st;
    globalThis.window.innerWidth = 390;
    globalThis.window.matchMedia = () => ({ matches: false });
    mock.timers.enable({ apis: ["Date"], now: 1000000 });
  });
  afterEach(() => {
    mock.timers.reset();
    delete globalThis.window.matchMedia;
  });
  it("starts with one finger away from the edges, on the phone", () => {
    assert.deepEqual(swipeStart(touch(200, 300)), { x: 200, y: 300, at: 1000000 });
    assert.equal(swipeStart({ touches: [{}, {}] }), null, "two fingers: zoom");
    assert.equal(swipeStart({}), null);
    assert.equal(swipeStart(touch(10, 300)), null, "left edge: the menu of the Home Assistant");
    assert.equal(swipeStart(touch(380, 300)), null, "right edge: Voltar of the phone");
    window.matchMedia = (q) => ({ matches: /min-width: 1000px/.test(q) });
    assert.equal(swipeStart(touch(200, 300)), null, "the computer has the side bar");
  });
  it("not on fields, the grip, data-noswipe, what was asked to skip, or a row that scrolls sideways", () => {
    assert.equal(swipeStart(touch(200, 300, [new El(true)])), null);
    assert.equal(swipeStart(touch(200, 300, [new El(false, "auto", 800, 390)])), null);
    assert.ok(swipeStart(touch(200, 300, [new El(false, "auto", 391, 390)])), "2 px of scroll don't count");
    assert.ok(swipeStart(touch(200, 300, [new El(false, "hidden", 800, 390), { not: "an element" }])));
    let asked = "";
    const el = new El();
    el.matches = (sel) => ((asked = sel), false);
    swipeStart(touch(200, 300, [el]), ".mes-grid");
    assert.match(asked, /input, textarea, select, \[contenteditable\], \.grip, \[data-noswipe\], \.mes-grid$/);
  });
  it("ends: 70 px sideways, mostly sideways, in under 0.8 s", () => {
    const s = { x: 200, y: 300, at: 1000000 };
    const end = (x, y) => swipeEnd({ changedTouches: [{ clientX: x, clientY: y }] }, s);
    assert.equal(end(100, 310), 1, "to the left: the next tab");
    assert.equal(end(290, 300), -1);
    assert.equal(end(150, 300), 0, "50 px is not a swipe");
    assert.equal(end(100, 360), 0, "too diagonal");
    assert.equal(swipeEnd({ changedTouches: [] }, s), 0);
    assert.equal(swipeEnd({ changedTouches: [{ clientX: 0, clientY: 300 }] }, null), 0);
    mock.timers.tick(900);
    assert.equal(end(100, 300), 0, "too slow");
  });
  it("slideIn: the new page comes from the side of the finger (unless motion is reduced)", async () => {
    const anims = [];
    const page = { animate: (k, o) => anims.push([k, o]) };
    const host = { _view: () => ({ name: "lista" }), updateComplete: Promise.resolve(), renderRoot: { querySelector: () => page } };
    await slideIn(host, "lista", 1);
    await slideIn(host, "lista", -1);
    assert.deepEqual(anims.map(([k]) => k[0].transform), ["translateX(40px)", "translateX(-40px)"]);
    assert.equal(anims[0][1].duration, 280);
    window.matchMedia = (q) => ({ matches: /reduce/.test(q) });
    await slideIn(host, "lista", 1);
    assert.equal(anims.length, 2);
    await slideIn({ ...host, renderRoot: { querySelector: () => null } }, "lista", 1);
  });
});

// ------------------------------------------------------------------ datapanel.js

describe("data panel: Mais › Dados", () => {
  class Base extends DadosAvisoMixin(hostOf(DataMixin, ApagadosMixin, CopiasMixin)) {
    constructor(api) {
      super(api);
      this.input = { value: "x", clicks: 0, click() { this.clicks++; } };
      this.renderRoot = { querySelector: (s) => (s === "#cr-data-import" ? this.input : null) };
      this.opened = [];
    }
    _writable() {
      return this.writable || [];
    }
    _ix() {
      return {};
    }
    _sheetHead(t) {
      return html`<h3>${t}</h3>`;
    }
    _openExport() {
      this.opened.push("export");
    }
    _openImport(k) {
      this.opened.push(k);
    }
  }
  const api = (over = {}) => fakeApi({
    dataUrl: (fmt) => `/api/export/${fmt}`,
    backups: { available: true, backups: [{ name: "cronologia-2026-11-01.zip", date: local(2026, 11, 1, 9, 5).getTime(), size: 3 * 1048576 }] },
    createBackup: { folder: "share/cronologia", name: "cronologia-novo.zip" },
    importData: { calendars: 2, points: 1 },
    restoreBackup: {},
    versions: [{ name: "v1", when: local(2026, 11, 2, 8, 0).getTime(), calendars: 1, points: 3, reason: "antes-de-restaurar" }],
    restoreVersion: {},
    ...over,
  });
  // dataUrl is synchronous in the app: the fake answers with a promise, so give it a plain function
  const P = (over = {}) => {
    const a = api(over);
    const url = "dataUrl" in over ? over.dataUrl : (fmt) => `/api/export/${fmt}`;
    return new Base(new Proxy(a, { get: (t, k) => (k === "dataUrl" ? url : t[k]) }));
  };

  it("exports, Agenda (.ics) opens its sheet, backups, import and versions", async () => {
    const p = P();
    await p._loadBackups();
    const v = p._renderDataPanel();
    assert.match(text(v), /Eventos \(CSV\).*Baixar CSV.*Agenda \(\.ics\).*Escolher.*Baixar JSON.*Baixar ZIP/);
    // 1.128.0 (PADROES.md): Criar backup and Ver backups side by side; the list in the window Backups
    assert.doesNotMatch(text(v), /cronologia-2026-11-01\.zip/);
    assert.match(text(v), /Criar backup Ver backups/);
    click(v, "Ver backups");
    assert.equal(p._sheet, "backups");
    await new Promise((r) => setTimeout(r, 0));
    assert.match(text(p._renderBackups()), /Backups 01\/11\/2026 às 09:05 3,0 MB · cronologia-2026-11-01\.zip Restaurar/);
    p._sheet = null;
    // Versões anteriores says when the copies are made, like the InventarIA (store.js: every 10 min of use, before import/restore/reset;
    // 1.176.16: the 3 automatic and, apart, the 3 of before)
    assert.match(text(v), /Versões anteriores O app guarda uma cópia sozinho enquanto você usa e antes de importar, restaurar ou começar do zero\. Ver versões/);
    // 1.176.16: Começar do zero takes out only what the app put in the calendars
    assert.match(text(v), /Começar do zero Apaga os remédios, rotinas, contas e manutenções do app nos calendários ligados aqui, as marcações e o placar\. As configurações ficam\. Antes, o app guarda uma cópia em Versões anteriores\./);
    // 1.107.0: the common sentences like the other apps
    assert.match(text(v), /Backup na pasta share Uma cópia completa do app, para restaurar quando precisar\./);
    assert.match(text(v), /Onde ficam os dados Os eventos ficam nos calendários\. Os backups do Home Assistant guardam os ajustes do app\./);
    // 1.64.0: the sections in the order of all the apps of the family
    const heads = [...render(v).html.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]);
    assert.deepEqual(heads, ["Exportar", "Backup na pasta share", "Apagados", "Importar", "Versões anteriores", "Onde ficam os dados", "Começar do zero"]);
    click(v, "Escolher");
    assert.deepEqual(p.opened, ["export"]);
    assert.match(controls(v).find((c) => c.text === "Escolher .ics").attrs, /disabled/, "no calendar to write to: Importar eventos off");
    p.writable = ["calendar.casa"];
    click(p._renderDataPanel(), "Escolher .ics");
    assert.deepEqual(p.opened, ["export", "ics"]);
  });
  it("the data did not open: Exportar and Criar backup are off, with the reason on top; the .ics and the rest work", () => {
    const p = P();
    p._dados = { voltou: "", nao_abriu: true, falha: "" };
    const v = p._renderDataPanel();
    assert.match(text(v), /^Os dados não abriram .*Até lá, o Exportar e o Criar backup ficam desligados, para não guardar uma casa vazia\. Exportar /);
    assert.doesNotMatch(render(v).html, /href="/, "no file to download");
    assert.match(controls(v).find((c) => c.text === "Criar backup").attrs, /disabled/);
    for (const b of ["Escolher", "Ver backups", "Ver versões"]) assert.doesNotMatch(controls(v).find((c) => c.text === b).attrs, /disabled/);
  });
  it("a download in the app says it is gathering the events (1.221.0: the JSON brings them too); in the preview, that it doesn't download", () => {
    const p = P();
    click(p._renderDataPanel(), "Baixar ZIP");
    click(p._renderDataPanel(), "Baixar JSON");
    assert.deepEqual(p.toasts, ["Juntando os eventos de todos os calendários…", "Juntando os eventos de todos os calendários…"]);
    const q = P({ dataUrl: () => "" });
    let prevented = false;
    click(q._renderDataPanel(), "Baixar CSV", { preventDefault: () => (prevented = true) });
    assert.deepEqual([prevented, q.toasts], [true, ["Na prévia os arquivos não são baixados."]]);
  });
  it("1.221.0: a download with no connection does not open an error page: it says so and what to do", () => {
    const p = P();
    p._semConexao = () => "o Home Assistant";
    let prevented = false;
    click(p._renderDataPanel(), "Baixar ZIP", { preventDefault: () => (prevented = true) });
    assert.deepEqual([prevented, p.toasts], [true, ["Sem conexão com o Home Assistant. Tente de novo."]]);
  });
  it("Ver backups (1.128.0): loading, none, the share unavailable", async () => {
    const p = P({ backups: { available: true, backups: [] } });
    const open = p._openBackups();
    assert.match(text(p._renderBackups()), /Backups Carregando…/);
    await open;
    assert.match(text(p._renderBackups()), /Nenhum backup\. Toque em Criar backup\./);
    const bad = P({ backups: new Error("sem share") });
    await bad._openBackups();
    assert.match(text(bad._renderBackups()), /O CronologIA não respondeu\. Tentar de novo/);
    const semPasta = P({ backups: { available: false, backups: [] } });
    await semPasta._openBackups();
    assert.match(text(semPasta._renderBackups()), /O app não consegue gravar na pasta do Home Assistant onde ficam os backups\./);
  });
  it("backups: none in the preview, an error, create (and a failure)", async () => {
    const none = new Base(fakeApi({}));
    await none._loadBackups();
    assert.equal(none._backups, undefined);
    const bad = P({ backups: { available: false, backups: [] } });
    await bad._loadBackups();
    assert.match(text(bad._renderDataPanel()), /O app não consegue gravar na pasta do Home Assistant onde ficam os backups\./);
    const p = P();
    const run = click(p._renderDataPanel(), "Criar backup");
    assert.match(text(p._renderDataPanel()), /Criando…/);
    await run;
    assert.deepEqual([p.toasts[0], p.haptics, p._busy], ["Backup criado", ["success"], null]);
    // 1.221.0: um calendário que não respondeu fica de fora do backup, e o aviso diz qual
    const sem = P({ createBackup: { name: "x.zip", fora: ["Casa"] } });
    await sem._createBackup();
    const sem2 = P({ createBackup: { name: "x.zip", fora: ["Casa", "Remédios", "Escola"] } });
    await sem2._createBackup();
    assert.deepEqual([sem.toasts, sem2.toasts], [["Backup criado sem Casa: o calendário não respondeu."], ["Backup criado sem Casa, Remédios e Escola: os calendários não responderam."]]);
    const q = P({ createBackup: new Error("disco cheio") });
    await q._createBackup();
    assert.deepEqual(q.toasts, ["Não consegui criar o backup. disco cheio"]);
  });
  it("import: asks first, then says it is done and how many events came back; a failure says why", async () => {
    const p = P();
    click(p._renderDataPanel(), "Escolher arquivo");
    assert.deepEqual([p.input.value, p.input.clicks], ["", 1]);
    p._onDataImport({ target: { files: [{ name: "agenda.zip" }], value: "x" } });
    assert.match(p._form.text, /passam a ser os de “agenda\.zip”\. Os remédios, rotinas, contas e manutenções que faltarem voltam aos calendários\. Os outros eventos não mudam\./);
    await p._form.run();
    assert.deepEqual([p.toasts, p._sheet], [["Dados importados"], null]);
    for (const [events, fim] of [[1, "1 evento voltou"], [12, "12 eventos voltaram"]]) {
      const v = P({ importData: { calendars: 2, points: 1, events, haviam: 3, faltou: [], traz_eventos: true } });
      v._onDataImport({ target: { files: [{ name: "agenda.zip" }] } });
      await v._form.run();
      assert.deepEqual(v.toasts, [`Dados importados. ${fim} aos calendários`]);
    }
    const q = P({ importData: new Error("arquivo inválido") });
    q._onDataImport({ target: { files: [{ name: "x.json" }] } });
    await q._form.run();
    assert.deepEqual(q.toasts, ["Não consegui importar. arquivo inválido"]);
    assert.deepEqual([q._sheet, q._form.andando], ["confirm", ""], "the window stays, to try again");
    P()._onDataImport({ target: { files: [] } });
  });
  it("1.221.0: the window stays open while it runs; closed in the middle, the error still shows", async () => {
    let falha;
    const p = P();
    p._confirmRestoreBackup({ name: "b", date: 0 });
    const anda = p._trocaDados(() => new Promise((_, no) => (falha = no)), { andando: "Restaurando…", pronto: "Backup restaurado", titulo: "Nem tudo voltou" });
    assert.deepEqual([p._sheet, p._form.andando], ["confirm", "Restaurando…"]);
    p._sheet = null;
    falha(new Error("caiu"));
    await anda;
    assert.deepEqual([p.toasts, p._form.andando], [["caiu"], "Restaurando…"]);
  });
  describe("1.221.0: a pergunta fechada enquanto o app restaura: o fim não mexe na janela que a pessoa abriu", () => {
    const recusou = { events: 3, faltou: [{ nome: "Casa", eventos: 1, motivo: "recusou", quais: ["Pia"] }] };
    /** Restaurar, fechar a pergunta e abrir outra janela no meio; a resposta (ou o erro) chega depois. */
    async function noMeio(resposta, abrir, pergunta = "_confirmRestoreBackup", api = "restoreBackup") {
      let fim;
      const p = P({ [api]: () => new Promise((ok, no) => (fim = () => (resposta instanceof Error ? no(resposta) : ok(resposta)))) });
      if (pergunta === "_onDataImport") p._onDataImport({ target: { files: [{ name: "x.zip" }] } });
      else p[pergunta]({ name: "b", date: 0, when: 0 });
      const anda = p._form.run();
      p._closeSheet();
      p._form = null;
      if (abrir) p._openSheet(...abrir);
      fim();
      await anda;
      return p;
    }
    const novo = () => ["form", { mode: "add", title: "Festa da Lia" }];
    it("nos quatro, o texto escrito fica, e o aviso diz o que voltou (ou o que falhou)", async () => {
      for (const [pergunta, api, resposta, aviso] of [
        ["_confirmRestoreBackup", "restoreBackup", { events: 3, faltou: [] }, "Backup restaurado. 3 eventos voltaram aos calendários"],
        ["_confirmRestoreVersion", "restoreVersion", { events: 0, faltou: [] }, "Versão restaurada"],
        ["_onDataImport", "importData", { events: 1, faltou: [] }, "Dados importados. 1 evento voltou aos calendários"],
        ["_confirmReset", "resetData", { events: 9, ficou: [] }, "Pronto: começou do zero"],
        ["_confirmRestoreBackup", "restoreBackup", new Error("caiu"), "caiu"],
      ]) {
        const p = await noMeio(resposta, novo(), pergunta, api);
        assert.deepEqual([p._sheet, p._form, p.toasts], ["form", novo()[1], [aviso]], `${pergunta} ${aviso}`);
      }
    });
    it("outra pergunta aberta no meio não é a dele: nem fecha, nem perde o andando", async () => {
      for (const resposta of [{ events: 0, faltou: [] }, new Error("caiu")]) {
        const p = await noMeio(resposta, ["confirm", { title: "Apagar evento?", andando: "Apagando…" }]);
        assert.deepEqual([p._sheet, p._form], ["confirm", { title: "Apagar evento?", andando: "Apagando…" }]);
      }
    });
    it("o que não voltou espera: o aviso diz, e a lista abre quando a janela da pessoa fecha", async () => {
      const p = await noMeio(recusou, novo());
      assert.deepEqual([p._sheet, p._form.title, p.toasts], ["form", "Festa da Lia", ["Backup restaurado. Nem tudo voltou: feche esta janela para ver."]]);
      mock.timers.reset();
      mock.timers.enable({ apis: ["setTimeout"] });
      p._faltouAbre(); // com a janela aberta, nada
      p._closeSheet();
      p._faltouAbre();
      p._openSheet("backups", {}); // a pessoa abriu outra em seguida
      mock.timers.tick(400);
      assert.equal(p._sheet, "backups");
      p._closeSheet();
      p._faltouAbre();
      p._faltouAbre();
      mock.timers.tick(400);
      assert.equal(p._sheet, "faltou");
      assert.match(text(p._renderFaltou()), /^Nem tudo voltou 3 eventos voltaram aos calendários\. O resto, não: Casa · 1 evento O calendário não aceitou Pia\./);
      p._closeSheet();
      p._faltouAbre();
      mock.timers.tick(400);
      assert.equal(p._sheet, null, "uma vez só");
    });
    it("sem outra janela, a lista abre em seguida, sem o aviso", async () => {
      mock.timers.reset();
      mock.timers.enable({ apis: ["setTimeout"] });
      const p = await noMeio({ events: 0, traz_eventos: false }, null);
      mock.timers.tick(400);
      assert.deepEqual([p._sheet, p._form.titulo, p.toasts], ["faltou", "Backup restaurado", []]);
    });
  });
  describe("1.221.0: o que já está no calendário em outro dia ou horário não volta sozinho", () => {
    const e = (start, extra = {}) => ({ summary: "Vitamina C", start, end: start, ...extra });
    const parecido = (serie, la, name = "Casa") => ({ entity_id: "calendar.casa", name, serie, la });
    const dose = parecido(e("2026-12-01T08:00:00", { uid: "a", rrule: "FREQ=DAILY" }), { start: "2026-12-20T09:00:00", end: "2026-12-20T09:15:00", rrule: "FREQ=DAILY" });
    const restaurado = async (over) => {
      const p = P(over);
      p._confirmRestoreBackup({ name: "b", date: 0 });
      await p._form.run();
      return p;
    };
    it("a janela diz quais, com os dois horários, de onde vieram e o que o Adicionar faz", async () => {
      const p = await restaurado({ restoreBackup: { events: 2, faltou: [], parecidos: [dose] } });
      assert.equal(p._sheet, "faltou");
      assert.equal(text(p._renderFaltou()), "Backup restaurado 2 eventos voltaram aos calendários. Este não voltou: já está no calendário em outro dia ou horário. Se você adicionar, ficam os dois. Vitamina C · Casa No backup: todo dia às 08:00. No calendário: todo dia às 09:00. Adicionar Entendi");
      const casos = [
        [e("2026-12-22T19:00:00", { rrule: "RRULE:FREQ=WEEKLY" }), e("2026-12-23T19:00:00", { rrule: "FREQ=WEEKLY;BYDAY=WE,FR" }), "toda semana (ter) às 19:00. No calendário: toda semana (qua, sex) às 19:00."],
        [e("2026-12-01T08:00:00", { rrule: "FREQ=DAILY;UNTIL=20261207T110000Z" }), e("2026-12-20T08:00:00", { rrule: "FREQ=DAILY;COUNT=10" }), "todo dia às 08:00 até 7/12/2026. No calendário: todo dia às 08:00, 10 vezes."],
        [e("2026-12-05", { rrule: "FREQ=MONTHLY" }), e("2026-12-10", { rrule: "FREQ=MONTHLY" }), "todo mês, desde 05/12/2026. No calendário: todo mês, desde 10/12/2026."],
        [e("2026-12-24T15:00:00"), e("2026-12-26"), "24/12/2026 às 15:00. No calendário: 26/12/2026."],
      ];
      const v = P({ restoreVersion: { events: 0, faltou: [], parecidos: casos.map(([a, b]) => parecido(a, b)) } });
      v._confirmRestoreVersion({ name: "v", when: 0 });
      await v._form.run();
      const t = text(v._renderFaltou());
      assert.match(t, /^Versão restaurada Estes não voltaram: já estão nos calendários em outro dia ou horário\. Se você adicionar, ficam os dois\. /);
      for (const [, , frase] of casos) assert.ok(t.includes(`Na versão: ${frase}`), `${frase}\n${t}`);
      const i = P({ importData: { events: 0, faltou: [{ nome: "Casa", eventos: 2, motivo: "dia_igual", quais: ["Pia em 01/01/2027", "Pia em 08/01/2027"] }, { nome: "Pets", eventos: 1, motivo: "dia_a_mais", quais: ["Banho em 02/01/2027"] }], parecidos: [dose] } });
      i._onDataImport({ target: { files: [{ name: "x.zip" }] } });
      await i._form.run();
      assert.match(text(i._renderFaltou()), /^Nem tudo voltou Casa · 2 dias Ficaram como nos outros dias: Pia em 01\/01\/2027 e Pia em 08\/01\/2027\. Mude de novo no Calendário\. Pets · 1 dia Ficou a mais: Banho em 02\/01\/2027\. Apague no Calendário\. Este também não voltou: já está no calendário em outro dia ou horário\..*No arquivo: todo dia às 08:00\./);
    });
    it("Adicionar põe um de cada vez, com os outros esperando; o que não foi diz por quê e pode tentar de novo", async () => {
      let resposta;
      const p = await restaurado({ restoreBackup: { events: 0, faltou: [], parecidos: [dose, parecido(e("2026-12-24", { summary: "Pia" }), e("2026-12-25"))] }, bringEvents: () => new Promise((ok, no) => (resposta = { ok, no })) });
      const botoes = () => controls(p._renderFaltou()).filter((c) => /^Adicion/.test(c.text)).map((c) => `${c.text}${/disabled/.test(c.attrs) ? " -" : ""}`);
      const tocar = (i) => controls(p._renderFaltou()).filter((c) => /^Adicion/.test(c.text))[i].on.click();
      let anda = tocar(0);
      assert.deepEqual(botoes(), ["Adicionando… -", "Adicionar -"]);
      resposta.ok({ events: 1, haviam: 0, faltou: [] });
      await anda;
      assert.deepEqual(p.api.calls.at(-1), ["bringEvents", [{ entity_id: "calendar.casa", name: "Casa", events: [dose.serie] }]]);
      assert.deepEqual([botoes(), p.haptics.at(-1)], [["Adicionado -", "Adicionar"], "success"]);
      anda = tocar(1);
      resposta.no(new Error("Sem conexão com o Home Assistant. Tente de novo."));
      await anda;
      assert.deepEqual([botoes(), p.haptics.at(-1)], [["Adicionado -", "Adicionar"], "warning"]);
      assert.match(text(p._renderFaltou()), /Pia · Casa Sem conexão com o Home Assistant\. Tente de novo\. Adicionar/);
      anda = tocar(1);
      resposta.ok({ events: 0, haviam: 0, faltou: [{ nome: "Casa", eventos: 1, motivo: "recusou", quais: ["Pia"] }] });
      await anda;
      assert.match(text(p._renderFaltou()), /Pia · Casa O calendário não aceitou Pia\. Crie de novo no Adicionar\. Adicionar/);
      assert.deepEqual(p.toasts, [], "tudo na própria linha");
    });
    it("fechada a lista no meio, o aviso diz, e a janela aberta não muda", async () => {
      for (const [r, aviso] of [[{ events: 1 }, "“Vitamina C” voltou ao calendário"], [{ faltou: [{ motivo: "sem_resposta", eventos: 1, quais: [] }] }, "O calendário não respondeu. Tente de novo daqui a pouco."]]) {
        let fim;
        const p = await restaurado({ restoreBackup: { parecidos: [dose] }, bringEvents: () => new Promise((ok) => (fim = () => ok(r))) });
        const anda = click(p._renderFaltou(), "Adicionar");
        p._closeSheet();
        p._openSheet("form", { title: "Festa da Lia" });
        fim();
        await anda;
        assert.deepEqual([p._sheet, p._form, p.toasts], ["form", { title: "Festa da Lia" }, [aviso]]);
      }
    });
  });
  it("1.221.0: what did not come back (or did not go) is listed with the reason and what to do", async () => {
    const x = (nome, eventos, motivo, quais = []) => ({ nome, eventos, motivo, quais });
    const p = P({ restoreBackup: { events: 3, faltou: [x("Sítio", 2, "sem_calendario"), x("Escola", 1, "sem_resposta"), x("Feriados", 1, "so_leitura"), x("Casa", 5, "recusou", ["Lavar a louça", "Regar as plantas", "Pia"]), x("Pets", 1, "outro_motivo")] } });
    p._confirmRestoreBackup({ name: "b", date: 0 });
    await p._form.run();
    assert.deepEqual([p._sheet, p.toasts], ["faltou", []]);
    const t = text(p._renderFaltou());
    assert.match(t, /^Nem tudo voltou 3 eventos voltaram aos calendários\. O resto, não: Sítio · 2 eventos Este calendário não existe mais\. Crie um com esse nome no Home Assistant e tente de novo\. Escola · 1 evento O calendário não respondeu\. Tente de novo daqui a pouco\./);
    assert.match(t, /Feriados · 1 evento O calendário só deixa ler\. Libere a edição no Home Assistant e tente de novo\./);
    assert.match(t, /Casa · 5 eventos O calendário não aceitou Lavar a louça, Regar as plantas, Pia e outros\. Crie de novo no Adicionar\./);
    assert.match(t, /Pets · 1 evento O calendário não respondeu\./, "um motivo que a tela não conhece");
    const muitos = P({ restoreBackup: { events: 2000, faltou: [x("Casa", 5, "limite", ["Pia"])] } });
    muitos._confirmRestoreBackup({ name: "b", date: 0 });
    await muitos._form.run();
    assert.match(text(muitos._renderFaltou()), /O resto, não: Casa · 5 eventos O app traz até 2\.000 de cada vez\. Faça de novo para trazer o resto\./, "1.222.0");
    click(p._renderFaltou(), "Entendi");
    assert.equal(p._sheet, null);
    const z = P({ resetData: { events: 9, ficou: [x("Casa", 1, "ficou", ["Pia"]), x("Escola", 0, "sem_resposta"), x("Remédios", 4, "ficou", ["Vitamina D", "Dipirona"])] } });
    z._confirmReset();
    await z._form.run();
    assert.match(text(z._renderFaltou()), /^Nem tudo saiu 9 eventos saíram dos calendários\. O resto, não: Casa · 1 evento Continua no calendário: Pia\. Toque em Apagar tudo de novo\. Escola O calendário não respondeu\. .*Remédios · 4 eventos Continuam no calendário: Vitamina D, Dipirona e outros\./);
  });
  it("1.221.0: an old backup has no events: the window says so; a version from before too, without the window", async () => {
    const p = P({ restoreBackup: { calendars: 2, traz_eventos: false }, restoreVersion: { calendars: 2, traz_eventos: false } });
    p._confirmRestoreBackup({ name: "b", date: 0 });
    await p._form.run();
    assert.match(text(p._renderFaltou()), /^Backup restaurado Este backup é antigo e não traz os remédios, rotinas, contas e manutenções\. Os que estão nos calendários continuam lá\. Se faltar algum, crie de novo no Adicionar\. Entendi$/);
    p._confirmRestoreVersion({ name: "v", when: 0 });
    await p._form.run();
    assert.deepEqual(p.toasts, ["Versão restaurada"], "a versão automática nunca tem os eventos: não é falta");
  });
  it("restore a backup or a version: asks first; errors show", async () => {
    const p = P();
    p._confirmRestoreBackup({ name: "b.zip", date: local(2026, 11, 1, 9, 5).getTime() });
    assert.match(p._form.text, /backup de 01\/11\/2026 às 09:05/);
    await p._form.run();
    p._confirmRestoreVersion({ name: "v1", when: local(2026, 11, 2, 8, 0).getTime() });
    await p._form.run();
    assert.deepEqual(p.toasts, ["Backup restaurado", "Versão restaurada"]);
    const q = P({ restoreBackup: new Error("corrompido"), restoreVersion: new Error("sumiu") });
    q._confirmRestoreBackup({ name: "b", date: 0 });
    await q._form.run();
    q._confirmRestoreVersion({ name: "v", when: 0 });
    await q._form.run();
    assert.deepEqual(q.toasts, ["corrompido", "sumiu"]);
  });
  it("Começar do zero: asks first (Apagar tudo, in red), then the server; a failure says why", async () => {
    const p = P({ resetData: { calendars: 3, points: 0, checks: 0, events: 12, ficou: [] } });
    click(p._renderDataPanel(), "Apagar tudo");
    assert.equal(p._sheet, "confirm");
    assert.deepEqual([p._form.title, p._form.label, p._form.danger], ["Começar do zero?", "Apagar tudo", true]);
    assert.match(p._form.text, /Apaga tudo, menos as configurações: os remédios, rotinas, contas e manutenções do app nos calendários ligados aqui, as marcações e o placar\. Os outros compromissos ficam\..*Versões anteriores; restaurar traz os eventos de volta\./);
    await p._form.run();
    assert.deepEqual([p.api.calls.map((c) => c[0]), p.toasts, p.haptics], [["resetData"], ["Pronto: começou do zero"], ["success"]]);
    const q = P({ resetData: new Error("sem disco") });
    q._confirmReset();
    await q._form.run();
    assert.deepEqual(q.toasts, ["Não consegui apagar. sem disco"]);
  });
  it("versions: loading, the list, none, an error", async () => {
    const p = P();
    const loading = p._openVersions();
    assert.match(text(p._renderVersions()), /Versões anteriores Carregando…/);
    await loading;
    assert.match(text(p._renderVersions()), /02\/11\/2026 às 08:00 1 agenda · 3 pontos · antes de restaurar Restaurar/);
    // 1.128.0: the copy of before Começar do zero says how many events it brings back
    p._form.list = [{ name: "v0", when: local(2026, 11, 2, 9, 0).getTime(), calendars: 2, points: 0, events: 12, reason: "antes-de-zerar" }];
    assert.match(text(p._renderVersions()), /2 agendas · 0 pontos · 12 eventos · antes de começar do zero Restaurar/);
    p._confirmRestoreVersion(p._form.list[0]);
    assert.match(p._form.text, /12 eventos voltam aos calendários\./);
    const none = P({ versions: [] });
    await none._openVersions();
    assert.match(text(none._renderVersions()), /Nenhuma versão anterior\./);
    const bad = P({ versions: new Error("sem dados") });
    await bad._openVersions();
    assert.match(text(bad._renderVersions()), /O CronologIA não respondeu\. Tentar de novo/);
  });
});

// ------------------------------------------------------------------ about.js (Mais › Sobre)

describe("about: Mais › Sobre", async () => {
  const { aboutPage, aboutStyles, PRODUCTS, GITHUB } = await import("../frontend/src/about.js");
  const page = () => render(aboutPage({ app: "CronologIA", version: "1.51.0" })).html;

  it("the eight apps of the family (CorrerIA since 1.60.1), each with its repository, an icon and one short line", () => {
    assert.deepEqual(PRODUCTS.map(([n]) => n), ["CronologIA", "ResolvIA", "GerencIA", "InventarIA", "EconomIA", "MemorIA", "OdisseIA", "CorrerIA"]);
    assert.equal(new Set(PRODUCTS.map(([, r]) => r)).size, PRODUCTS.length);
    for (const [name, repo, ic, line] of PRODUCTS) {
      assert.match(repo, /^[a-z]+(-ha)?$/, name);  // o OdisseIA não tem o -ha no nome do repositório
      // 1.198.1: o CorrerIA 1.138.1 diz «…na Conversa ou no WhatsApp.» (59 letras); uma linha curta continua
      assert.ok(ic && line.length <= 60 && line.endsWith("."), `${name}: ${line}`);
    }
    assert.equal(GITHUB, "https://github.com/diegozapella63");
    assert.ok(aboutStyles.cssText.includes(".about-hero"));
  });

  it("CorrerIA Code, the joke of the name, each app linking to its GitHub and this app marked", () => {
    const h = page();
    const t = h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.match(t, /Correr IA Code/);
    assert.match(t, /desenvolvimento de softwares/);
    assert.match(t, /programador sem tempo: vivo na correria\. Então eu uso a IA para rodar tudo isso aqui\./);
    for (const [, repo] of PRODUCTS) assert.ok(h.includes(`href="${GITHUB}/${repo}" target="_blank" rel="noopener"`), repo);
    assert.equal((h.match(/Este app · v1\.51\.0/g) || []).length, 1);
    assert.match(h, /class="ab-row here"[^>]*>[\s\S]*?<span class="ab-wm">Cronolog<span>IA<\/span><\/span>/);
    assert.match(h, new RegExp(`href="${GITHUB}" target="_blank" rel="noopener"[^>]*>[\\s\\S]*Meu GitHub`));
  });

  it("1.229.0: Novidades da versão: a de agora à vista, as de antes numa linha que dobra; sem elas, sem o cartão", () => {
    const com = (novidades) => render(aboutPage({ app: "CronologIA", version: "1.2.0", novidades }));
    for (const nada of [undefined, null, []]) assert.doesNotMatch(com(nada).html, /about-nov/);
    const v = (versao, ...itens) => ({ versao, itens });
    const so = com([v("1.2.0", "**Salvar**: fica à vista.", "Um ** sozinho")]).html;
    assert.match(so, /Novidades da versão<\/h2>/);
    assert.match(so.replace(/<!--[^>]*-->/g, ""), /Versão 1\.2\.0<\/h3>[\s\S]*<li><b>Salvar<\/b>: fica à vista\.<\/li>\s*<li>Um \*\* sozinho<\/li>/);
    assert.doesNotMatch(so, /Versões anteriores/, "só uma: nada para dobrar");
    const r = com([v("1.2.0", "a"), v("1.1.0", "b"), v("1.0.0", "c")]);
    const t = r.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.match(t, /Versão 1\.2\.0 a .*Versões anteriores .*Versão 1\.1\.0 b .*Versão 1\.0\.0 c .*Por que CorrerIA\?/);
    assert.match(r.html, /class="nov-antes fechado"[\s\S]*class="agrupar-l" tabindex="-1" aria-expanded="false"/);
  });
});

// ------------------------------------------------------------------ place-tags.js (Todos os cômodos)

describe("place-tags: every room of the house is one tag", async () => {
  const { placeTags, roomsShown, isAllRooms, ALL_ROOMS } = await import("../frontend/src/place-tags.js");
  const house = ["Cozinha", "Garagem", "Sala"];
  const txt = (v) => render(v).html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  it("isAllRooms: all of them (2 or more in the house), in any order", () => {
    assert.equal(isAllRooms(["Sala", "Cozinha", "Garagem"], house), true);
    assert.equal(isAllRooms(["Sala", "Cozinha"], house), false);
    assert.equal(isAllRooms(["Sala"], ["Sala"]), false, "a house of one room: just its name");
    assert.equal(isAllRooms(["Sala"], []), false, "without the list of the house: never");
  });

  it("roomsShown: Todos os cômodos, or the names", () => {
    assert.deepEqual(roomsShown(["Garagem", "Sala", "Cozinha"], house), [ALL_ROOMS]);
    assert.deepEqual(roomsShown(["Garagem", "", null], house), ["Garagem"]);
    assert.equal(ALL_ROOMS, "Todos os cômodos");
  });

  it("placeTags: one tag for the whole house (with the equipment), the rooms otherwise", () => {
    assert.equal(txt(placeTags(house, [], house)), "Todos os cômodos");
    assert.equal(txt(placeTags(house, ["Fogão"], house)), "Todos os cômodos Fogão");
    assert.equal(txt(placeTags(["Cozinha", "Sala"], [], house)), "Vários cômodos", "1.60.4: more than one room, one tag");
    assert.equal(txt(placeTags(["Cozinha"], ["Fogão"], house)), "Cozinha Fogão", "one room and one equipment: their names");
    assert.equal(txt(placeTags(house, ["Fogão", "Carro"], house)), "Vários equipamentos", "several equipments: one tag, no rooms");
    assert.equal(txt(placeTags(house, [])), "Vários cômodos", "without the list of the house: Vários cômodos");
  });

  it("1.60.3: the whole name (the grid ends it in …); 1.60.4: Vários with the names in the title", () => {
    const h = render(placeTags(["Banheiro de visitas"], ["Ar-condicionado Samsung WindFree"], house)).html;
    assert.equal((h.match(/class="tag room"/g) || []).length, 2);
    assert.match(h, /<span class="tt">Banheiro de visitas<\/span>/, "not cut in the text: the CSS ends it in …");
    assert.match(h, /<span class="tt">Ar-condicionado Samsung WindFree<\/span>/);
    const r = render(placeTags(["Cozinha", "Sala"], ["Fogão"], house)).html;
    assert.match(r, /title="Cozinha, Sala"/);
    const e = render(placeTags([], ["Ar-condicionado", "Fogão", "Carro"], house)).html;
    assert.equal((e.match(/class="tag room"/g) || []).length, 1, "several equipments: one tag");
    assert.match(e, /title="Ar-condicionado, Fogão, Carro"/);
  });
});
