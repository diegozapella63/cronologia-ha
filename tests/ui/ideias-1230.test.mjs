// CronologIA 1.230.0 (o dono: "Limite zerado pode iniciar sub agentes e fazer todos os apps e todas as ideias"), as telas: os três
// exemplos da lista vazia das Rotinas (CR-R45), o Outro dia da conta do GerencIA (CR-R47), o backup oferecido na instalação nova
// (CR-R46), a chave Criar backup sozinho (CR-R42), a Ordem dos cartões do Relatório e o arrastar que rola a janela. A casa é inventada.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const nome of ["pushState", "replaceState", "back", "forward", "go"]) if (typeof history[nome] !== "function") history[nome] = () => {};
const { render, text, click, controls, fakeApi, hostOf } = await import("../_lit.mjs");
const { App, NOW, CASA, LEITURA, tick } = await import("./_h_models.mjs");
const { DataMixin } = await import("../../frontend/src/datapanel.js");
const { DadosAvisoMixin } = await import("../../frontend/src/dados-aviso.js");
const { ApagadosMixin } = await import("../../frontend/src/apagados.js");
const { CopiasMixin } = await import("../../frontend/src/copias.js");
const { html } = await import("../../frontend/vendor/lit-all.min.js");
const { renderCronologiaRelatorio, renderRelatorioOrdem } = await import("../../frontend/src/graficos-relatorio.js");
const { CARTOES_RELATORIO } = await import("../../cronologia/rootfs/app/lib/relatorio-textos.js");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const Tela = defs["cronologia-app"];

describe("CR-R45: três exemplos na lista vazia das Rotinas", () => {
  const vazia = (extra = {}) => Object.assign(new App({ home: { catalog: [] }, ...extra }), { guardou: 0, _guardaAbriu() { this.guardou++; } });
  /** Toca num exemplo e devolve o formulário que abriu e o evento que o Salvar criaria. */
  const abre = (nome) => {
    const a = vazia();
    click(a._renderCatalog(), nome);
    assert.equal(a._sheet, "form", nome);
    assert.equal(a.guardou, 1, "fechar sem mudar nada não pergunta");
    return { f: a._form, ev: a._kindEvents(a._form)[0] };
  };

  it("o primeiro passo e os três, cada um com a frase que diz o que acontece", () => {
    const v = vazia()._renderCatalog();
    assert.match(text(v), /Cadastre a primeira rotina Os exemplos abrem já preenchidos\. Adicionar Tirar o lixo Trocar o filtro Vitamina D/);
    assert.equal(render(v).html.match(/btn primary/g).length, 1, "um botão cheio só");
  });
  it("Tirar o lixo: rotina na segunda, na quarta e na sexta", () => {
    const { f, ev } = abre("Tirar o lixo");
    assert.deepEqual([f.kind, f.title, f.freq, f.byday, f.mode], ["rotina", "Tirar o lixo", "semana", [1, 3, 5], "add"]);
    assert.equal(ev.rrule, "FREQ=WEEKLY;BYDAY=MO,WE,FR");
    assert.ok([1, 3, 5].includes(new Date(`${ev.start}T12:00:00`).getDay()), `começa num dos dias dela (${ev.start})`);
    assert.match(ev.description, /^#rotina/);
  });
  it("Trocar o filtro: manutenção a cada 6 meses; Vitamina D: remédio uma vez por dia", () => {
    const m = abre("Trocar o filtro");
    assert.deepEqual([m.f.kind, m.f.title, m.f.every], ["manutencao", "Trocar o filtro", { n: 6, unit: "meses" }]);
    assert.match(m.ev.description, /^#manutenção[\s\S]*A cada: 6 meses/);
    const r = abre("Vitamina D");
    assert.deepEqual([r.f.kind, r.f.title, r.f.times, r.f.freq], ["remedio", "Vitamina D", ["08:00"], "diario"]);
    assert.equal(r.ev.rrule, "FREQ=DAILY");
  });
  it("um exemplo não muda o outro nem o próximo", () => {
    const a = vazia();
    click(a._renderCatalog(), "Tirar o lixo");
    a._form.byday.push(6);
    a._sheet = null;
    click(a._renderCatalog(), "Tirar o lixo");
    assert.deepEqual(a._form.byday, [1, 3, 5]);
  });
  it("nunca numa busca sem resultado, nem com algo cadastrado, nem sem um calendário onde criar", () => {
    const busca = vazia();
    busca._catQ = "nada disso";
    assert.doesNotMatch(text(busca._renderCatalog()), /Tirar o lixo/);
    const so = vazia({ cals: [{ ...LEITURA, canCreate: false }] });
    const t = text(so._renderCatalog());
    assert.match(t, /Cadastre a primeira rotina Adicionar/);
    assert.doesNotMatch(t, /exemplos|Tirar o lixo/);
  });
});

describe("CR-R47: Outro dia na conta do GerencIA", () => {
  const conta = (extra = {}) => ({ id: "gas", descricao: "Gás", valor: 100, vencimento: "2026-11-25", tipo: "conta", categoria: "Casa", pago: false, ...extra });
  const nova = ({ paga_com_data = true, app = {}, c = conta() } = {}) => {
    const a = new App({ home: { gerencia: { ligado: true, contas: [c], ...(paga_com_data ? { paga_com_data } : {}) } }, form: { b: { id: c.id } }, app, api: fakeApi({ payBill: null, unpayBill: null }) });
    a._sheet = "bill";
    return a;
  };
  const dias = (v) => controls(v).filter((c) => /^\d{1,2}$/.test(c.text));
  const toca = async (a, quem) => (await click(a._renderBillSheet(), quem), await tick());

  it("abre o mês embaixo; um dia que vem marca o dia de pagar e fecha o mês, com o Desfazer", async () => {
    const a = nova();
    assert.match(render(a._renderBillSheet()).html, /aria-expanded="false"/);
    assert.equal(dias(a._renderBillSheet()).length, 0);
    await toca(a, "Outro dia");
    assert.match(render(a._renderBillSheet()).html, /aria-expanded="true"/);
    assert.ok(dias(a._renderBillSheet()).length >= 28, "o mês aberto");
    await toca(a, "24");
    assert.deepEqual(a.prefs.at(-1), { pagar_em: { gas: "2026-11-24" } });
    assert.equal(a.toasts.at(-1), "Gás: pagar terça, 24 de nov");
    assert.equal(a._sheet, "bill", "a janela continua aberta");
    assert.equal(dias(a._renderBillSheet()).length, 0, "o mês fechou");
    const v = a._renderBillSheet();
    assert.match(text(v), /Pagar hoje Pagar amanhã Terça, 24 de nov Paguei/, "o botão diz o dia");
    assert.match(render(v).html, /pagar-quando on" aria-pressed="true"/);
    await a.undos.at(-1).run();
    assert.equal(a._app_.pagar_em, null);
    assert.match(text(a._renderBillSheet()), /Pagar amanhã Outro dia Paguei/);
  });
  it("um dia que já passou dá baixa nele, no GerencIA, com o Desfazer", async () => {
    const a = nova();
    await toca(a, "Outro dia");
    assert.match(text(a._renderBillSheet()), /Se a conta já foi paga, toque no dia do pagamento\./);
    await toca(a, "14");
    assert.deepEqual(a.api.calls, [["payBill", "gas", 0, "2026-11-14"]]);
    assert.equal(a.toasts.at(-1), "Gás: paga sábado, 14 de nov");
    assert.deepEqual([a._sheet, a.prefs], [null, []], "a janela fecha e nenhum dia fica marcado");
    await a.undos.at(-1).run();
    assert.deepEqual(a.api.calls.at(-1), ["unpayBill", "gas"]);
  });
  it("com um GerencIA que não guarda o dia, os que passaram não dão para escolher", async () => {
    const a = nova({ paga_com_data: false });
    await toca(a, "Outro dia");
    const v = a._renderBillSheet();
    assert.doesNotMatch(text(v), /já passou/);
    assert.match(render(v).html, /disabled[^>]*>\s*(<[^>]+>\s*)*17\b/, "ontem apagado");
    assert.doesNotMatch(render(v).html, /disabled[^>]*>\s*(<span[^>]*>\s*)*19\b/, "amanhã, não");
  });
  it("de novo no mesmo dia tira; e de novo no botão fecha o mês", async () => {
    const a = nova({ app: { pagar_em: { gas: "2026-11-24" } } });
    const nome = "Terça, 24 de nov";
    await toca(a, nome);
    assert.ok(a._form.mes, "o mês do dia marcado");
    await toca(a, nome);
    assert.equal(a._form.mes, null);
    await toca(a, nome);
    await toca(a, "24");
    assert.equal(a._app_.pagar_em, null);
    assert.equal(a.toasts.at(-1), "Gás: sem dia para pagar");
  });
  it("um dia do ano que vem, no botão, sem o ano (cabe numa linha); o calendário vai até um ano na frente", async () => {
    const a = nova({ app: { pagar_em: { gas: "2027-01-06" } } });
    assert.match(text(a._renderBillSheet()), /Pagar amanhã Quarta, 6 de jan Paguei/);
    a._form = { ...a._form, mes: "2027-11" };
    const { html: h } = render(a._renderBillSheet());
    assert.match(h, /disabled[^>]*>\s*(<[^>]+>\s*)*18\b/, "daqui a um ano, apagado");
    assert.doesNotMatch(h, /disabled[^>]*>\s*(<[^>]+>\s*)*17\b/);
  });
  it("à vista ao abrir: a janela rola até o mês", async () => {
    const a = nova();
    const rolou = [];
    a.found = { scrollIntoView: (o) => rolou.push(o.block) };
    await toca(a, "Outro dia");
    assert.deepEqual([rolou, a.asked], [["nearest"], ".pagar-mes"]);
  });
  it("a conta paga não tem o Outro dia", () => {
    const a = nova({ c: conta({ pago: true }) });
    assert.doesNotMatch(text(a._renderBillSheet()), /Outro dia/);
  });
});

describe("CR-R46 e CR-R42: o backup na instalação nova e o que se cria sozinho", () => {
  const CARTAO = "Vamos começar Os calendários já têm rotinas do app. Um backup traz de volta as marcações, os pontos e os ajustes. Restaurar um backup Agora não";
  const agora = ({ de_antes = "tinha", administra = true } = {}) => {
    const feitos = [];
    const a = Object.assign(Object.create(Tela.prototype), { _prefs: { app: { de_antes } }, _administra: () => administra, _openBackups: () => feitos.push("backups"), _saveAppPrefs: (p) => feitos.push(p) });
    return { a, feitos };
  };
  it("o cartão do Agora: Restaurar um backup e o Agora não, que vale para a casa toda", () => {
    const { a, feitos } = agora();
    const v = a._renderDeAntes();
    assert.equal(text(v), CARTAO);
    click(v, "Restaurar um backup");
    click(v, "Agora não");
    assert.deepEqual(feitos, ["backups", { de_antes: null }]);
  });
  it("só para quem administra, e só enquanto o servidor pergunta", () => {
    for (const x of [{ administra: false }, { de_antes: "ver" }, { de_antes: null }]) assert.equal(text(agora(x).a._renderDeAntes()), "", JSON.stringify(x));
  });
  it("no Agora de verdade, logo embaixo do título, no celular e no computador; e some ao dispensar", async () => {
    for (const largura of [390, 1280]) {
      globalThis.innerWidth = largura;
      const app = new Tela();
      if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
      app.api = new MockApi();
      await app._start();
      for (let i = 0; i < 200 && !app._ready; i++) await new Promise((r) => setTimeout(r, 10));
      assert.equal(app._ready, true, app._bootError);
      app._path = "";
      assert.doesNotMatch(text(app.render()), /Um backup traz de volta/, "numa casa de sempre, nunca");
      await app._saveAppPrefs({ de_antes: "tinha" });
      const { html: h } = render(app.render());
      const i = h.indexOf("Um backup traz de volta");
      assert.ok(i > 0, `${largura} px`);
      assert.ok(i < h.indexOf("now-hero") || h.indexOf("now-hero") < 0, `${largura} px: antes dos cartões`);
      await click(app.render(), "Agora não");
      assert.doesNotMatch(text(app.render()), /Um backup traz de volta/);
    }
  });

  const Dados = class extends DadosAvisoMixin(hostOf(DataMixin, ApagadosMixin, CopiasMixin)) {
    _writable() { return [CASA]; }
    _ix() { return {}; }
    _sheetHead(t) { return html`<h3>${t}</h3>`; }
    _go(p) { (this.foi ||= []).push(p); }
  };
  it("a janela dos backups vazia diz onde procurar; na casa de sempre, o Criar backup", () => {
    const d = new Dados();
    d._backups = { available: true, backups: [] };
    assert.equal(text(d._renderBackups()), "Backups Nenhum backup. Toque em Criar backup.");
    d._app_.de_antes = "tinha";
    assert.equal(text(d._renderBackups()), "Backups Nenhum backup na pasta share. Se você tem o arquivo, importe. Importar backup");
    click(d._renderBackups(), "Importar backup");
    assert.deepEqual(d.foi, ["/config/dados"]);
  });
  it("Criar backup sozinho: ligado de início; desligar e ligar guardam", async () => {
    const d = new Dados();
    d._backups = { available: true, backups: [] };
    const v = d._renderDataPanel();
    assert.match(text(v), /Criar backup sozinho Um por semana\. Ficam os 10 últimos\./);
    const daChave = () => /Criar backup sozinho[\s\S]*?checked="(\w+)"/.exec(render(d._renderDataPanel()).html)[1];
    assert.equal(daChave(), "true");
    const { html: h, fns } = render(v);
    const muda = fns[Number(/Criar backup sozinho[\s\S]*?data-on-change="(\d+)"/.exec(h)[1])];
    await muda({ target: { checked: false } });
    assert.deepEqual([d.prefs.at(-1), daChave()], [{ backup_auto: false }, "false"]);
    await muda({ target: { checked: true } });
    assert.deepEqual([d.prefs.at(-1), daChave()], [{ backup_auto: null }, "true"]);
  });
  it("com pouco espaço livre, a tela diz que o backup sozinho está parado; com ele desligado, não", () => {
    const PARADO = "O backup sozinho está parado: há menos de 2 GB livres no Home Assistant. Libere espaço.";
    const diz = (sem_espaco, app = {}) => {
      const d = new Dados();
      Object.assign(d._app_, app);
      d._backups = { available: true, backups: [], ...(sem_espaco ? { sem_espaco } : {}) };
      return text(d._renderDataPanel()).includes(PARADO);
    };
    assert.deepEqual([diz(true), diz(true, { backup_auto: false }), diz(false)], [true, false, false]);
  });
});

describe("a Ordem dos cartões: arrastar até a borda rola a janela (como no ResolvIA 2.185.0)", () => {
  /** A janela com as linhas (c0, c1…, uma embaixo da outra), vista do título (top) ao pé (bottom), que ficam presos. */
  const janelaDe = (altos, top, bottom) => {
    const inteira = altos.reduce((n, a) => n + a, 0);
    const janela = {
      scrollTop: 0,
      clientHeight: bottom - top,
      scrollHeight: Math.max(bottom - top, inteira),
      getBoundingClientRect: () => ({ top: top - 60, bottom: bottom + 80 }),
      querySelector: (q) => ({ getBoundingClientRect: () => (/sheet-head/.test(q) ? { bottom: top } : { top: bottom }) }),
    };
    const pai = { querySelectorAll: () => linhas };
    const linhas = altos.map((height, k) => ({
      dataset: { card: `c${k}` },
      style: {},
      parentElement: pai,
      closest: () => janela,
      classList: { add() {}, remove() {} },
      getBoundingClientRect: () => ({ top: top + altos.slice(0, k).reduce((n, a) => n + a, 0) - janela.scrollTop, height }),
    }));
    return { janela, linhas };
  };
  /** Os quadros da tela, à mão (o Node não tem): roda(n) faz n; espera() diz se há um pedido. */
  const quadros = (t) => {
    const antes = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame];
    let prox = null;
    globalThis.requestAnimationFrame = (f) => ((prox = f), 1);
    globalThis.cancelAnimationFrame = () => (prox = null);
    t.after(() => ([globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = antes));
    const roda = (n) => {
      for (let f = prox; n-- > 0 && f; f = prox) {
        prox = null;
        f();
      }
    };
    return { roda, espera: () => !!prox };
  };
  /** Segura a alça da linha; solta() acaba o gesto (o pointerup). soltos: o que foi solto e no lugar de quem. */
  const pega = (linha, clientY, soltos) => {
    const on = {};
    const alca = { closest: () => linha, setPointerCapture() {}, addEventListener: (n, f) => (on[n] = f), removeEventListener: (n) => delete on[n] };
    Tela.prototype._cardDragStart.call({}, { button: 0, preventDefault() {}, currentTarget: alca, clientY, pointerId: 1 }, (id, no) => soltos.push([id, no]));
    return { leva: (y) => on.pointermove({ clientY: y }), solta: () => on.pointerup() };
  };

  it("a última linha chega ao alto num gesto só; pegar a que já está na borda não rola nada", (t) => {
    const q = quadros(t);
    const soltos = [];
    // 12 linhas de 40 px numa janela que mostra 260 px delas, do título (em 160) ao pé (em 420)
    const { janela, linhas } = janelaDe(Array(12).fill(40), 160, 420);
    janela.scrollTop = 220; // no fim
    let g = pega(linhas[11], 400, soltos);
    q.roda(3);
    assert.deepEqual([janela.scrollTop, linhas[11].style.transform], [220, undefined], "encostada no pé, parada");
    g.leva(300);
    q.roda(3);
    assert.equal(janela.scrollTop, 220, "no meio, nada rola");
    g.leva(190);
    q.roda(1);
    assert.deepEqual([janela.scrollTop, linhas[11].style.transform], [217, "translateY(-213px)"], "18 px dentro da borda: 3 por quadro, e a linha embaixo do dedo");
    g.leva(100);
    q.roda(1);
    assert.equal(janela.scrollTop, 207, "em cima do título: no máximo 10");
    q.roda(40);
    assert.equal(janela.scrollTop, 0);
    g.solta();
    assert.deepEqual([soltos, q.espera()], [[["c11", "c0"]], false], "solta no alto, e a janela para");
    // para baixo, em cima dos botões do pé: até o fim de antes (a linha que passa do pé faria a janela crescer)
    g = pega(linhas[0], 180, soltos);
    g.leva(460);
    janela.scrollHeight += 60;
    q.roda(60);
    assert.equal(janela.scrollTop, 220);
    g.solta();
    assert.deepEqual(soltos.at(-1), ["c0", "c11"]);
  });
  it("os outros abrem o espaço da altura da linha levada, não o do vizinho", (t) => {
    quadros(t);
    const soltos = [];
    const { linhas } = janelaDe([40, 64, 40, 64], 0, 208);
    const g = pega(linhas[3], 176, soltos);
    g.leva(10);
    assert.deepEqual(linhas.slice(0, 3).map((l) => l.style.transform), Array(3).fill("translateY(64px)"));
    g.solta();
    assert.deepEqual(soltos, [["c3", "c0"]]);
  });
});

describe("a Ordem dos cartões do Relatório", () => {
  const ic = (n) => html`<i data-ic=${n}></i>`;
  const st = (extra = {}) => ({
    periodo: { startYmd: "2026-12-01", startBr: "01/12/2026", endBr: "31/12/2026", dias: 31, semana: 1 },
    notas: [],
    resumo: { total: 3, mediaDia: 0.1, eventos: 1, eventosRealizados: 1, eventosPct: 100, rotinasTotal: 1, rotinasFeitas: 1, rotinasPct: 100, remediosTotal: 1, remediosTomados: 1, remediosPct: 100, pontosTotal: 0 },
    remedios: [{ nome: "Losartana", quem: "Ana", dose: "", horarios: ["08:00"], tomadas: 1, previstas: 1, pct: 100 }],
    rotinas: [{ nome: "Regar as plantas", tipo: "rotina", quem: "Ana", comodos: [], feitas: 1, previstas: 1, pct: 100 }],
    compromissos: [{ nome: "Aula de inglês", calendario: "Casa", local: "", quando: "05/12 · 10:00", realizados: 1, total: 1, pct: 100 }],
    compromissosTotal: 1,
    pontos: [],
    ...extra,
  });
  const casa = (app = {}, dados = st()) => {
    const h = {
      abriu: [], salvou: [], _app_: app, _now: NOW.getTime(), _desk: true, _relData: dados, _cals: () => [], _scoreOn: () => false, _loadGrafRel() {}, requestUpdate() {},
      _secHead: (i, t, sub = "") => html`<h2>${t}</h2><p>${sub}</p>`, _renderHead: (t) => html`<h1>${t}</h1>`, _sheetHead: (t) => html`<h3>${t}</h3>`,
      _app: (k, d) => h._app_[k] ?? d, _openSheet: (n) => h.abriu.push(n), _saveAppPrefs: (p) => (h.salvou.push(p), Object.assign(h._app_, p)),
      renderRoot: { querySelector: () => null, querySelectorAll: () => [] },
    };
    return h;
  };
  const vezes = (v) => ["cr-resumo", "cr-eventos", "cr-rotinas", "cr-remedios"].map((id) => [id, render(v).html.indexOf(`id="${id}"`)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([id]) => id);

  it("na ordem de sempre, com o botão no fim, que abre a janela", () => {
    const h = casa();
    const v = renderCronologiaRelatorio(h, ic);
    assert.deepEqual(vezes(v), ["cr-resumo", "cr-eventos", "cr-rotinas", "cr-remedios"]);
    click(v, "Ordem dos cartões");
    assert.deepEqual(h.abriu, ["relatorio"]);
  });
  it("na ordem da pessoa, sem os escondidos", () => {
    const v = renderCronologiaRelatorio(casa({ relatorio_ordem: ["remedios", "resumo"], relatorio_ocultos: ["rotinas"] }), ic);
    assert.deepEqual(vezes(v), ["cr-remedios", "cr-resumo", "cr-eventos"]);
  });
  it("com o Resumo escondido, a nota do período fica no alto; com tudo escondido, a tela diz onde mostrar", () => {
    const nota = "Remédios não respondeu.";
    const v = renderCronologiaRelatorio(casa({ relatorio_ocultos: ["resumo"] }, st({ notas: [nota] })), ic);
    const { html: h } = render(v);
    assert.ok(h.indexOf(nota) > 0 && h.indexOf(nota) < h.indexOf('id="cr-eventos"'));
    const todos = CARTOES_RELATORIO.map((c) => c.id);
    const t = text(renderCronologiaRelatorio(casa({ relatorio_ocultos: todos }), ic));
    assert.match(t, /Todos os cartões estão escondidos\. Mostre algum em Ordem dos cartões\./);
    assert.match(t, /Ordem dos cartões$/);
  });
  it("a janela: os nove, a chave Mostrar guarda o escondido, e a ordem de sempre volta", () => {
    const h = casa({ relatorio_ordem: ["remedios"] });
    const v = renderRelatorioOrdem(h, ic);
    const t = text(v);
    assert.match(t, /A ordem do Relatório e do PDF e quais cartões aparecem, para todos da casa\./);
    for (const c of CARTOES_RELATORIO) assert.ok(t.includes(c.titulo), c.titulo);
    assert.ok(t.indexOf("Remédios") < t.indexOf("Resumo"), "na ordem guardada");
    const chaves = controls(v).filter((c) => c.on.change);
    assert.equal(chaves.length, CARTOES_RELATORIO.length);
    chaves[1].on.change({ target: { checked: false } });
    assert.deepEqual(h.salvou.at(-1), { relatorio_ocultos: ["resumo"] });
    chaves[1].on.change({ target: { checked: true } });
    assert.deepEqual(h.salvou.at(-1), { relatorio_ocultos: null });
    click(v, "Voltar à ordem de sempre");
    assert.deepEqual(h.salvou.at(-1), { relatorio_ordem: null });
  });
});
