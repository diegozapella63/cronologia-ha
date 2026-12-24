// tests/ui: 1.151.0 («Adicionar pelo CorrerIA»): o app de verdade, com a MockApi da prévia, numa página de mentira
// (tests/_pagina.mjs) dentro de um quadro do CorrerIA, com ?novo=<tipo>&janela=1: só a janela de cadastro do tipo, os
// avisos para a página em volta ({novo: "pronto" | "salvo" | "fechou", tipo}, só para o window.parent, com a origem
// daqui), a ordem {novo: "fechar"} (com e sem mudança), nenhuma entrada no histórico, e o /novo/<tipo> do painel do Home
// Assistant (o app normal, com a janela aberta e a entrada de sempre).
import { registerHooks } from "node:module";
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const { novaPagina, Evento, Elemento, No } = await import("../_pagina.mjs");
let pg = novaPagina({ celular: true });
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
// o endereço que o CorrerIA abre no quadro (o JANELA é lido uma vez, quando o app carrega)
globalThis.location = new URL("http://localhost:8099/?novo=rotina&janela=1");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
Object.defineProperty(Elemento.prototype, "content", { get() { return this.localName === "template" ? this : undefined; } });
Object.defineProperty(No.prototype, "firstChild", { get() { return this.childNodes[0] || null; } });
const { render } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { tecladoComputador, dobrarTudo, abaNova } = pg.win;
const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const ORIGEM = "http://localhost:8099";

const abertos = [];
after(() => abertos.forEach((a) => a.isConnected && (a.remove(), a.disconnectedCallback())));

/** O histórico: cada chamada fica anotada (no quadro do CorrerIA, nenhuma). */
function historico() {
  const chamadas = [];
  for (const m of ["pushState", "replaceState", "back", "forward", "go"]) history[m] = (...a) => chamadas.push([m, ...a]);
  history.state = null;
  return chamadas;
}

/** A página do CorrerIA em volta: recebe os avisos (postMessage) e manda as ordens. */
function correria() {
  const avisos = [];
  const pai = { postMessage: (data, origem) => avisos.push({ data, origem }) };
  const ordem = (data, { source = pai, origin = ORIGEM } = {}) => pg.win.dispatchEvent(new Evento("message", { data, source, origin }));
  return { pai, avisos, ordem, novos: () => avisos.filter((a) => a.data && "novo" in a.data).map((a) => a.data) };
}

/** O app no quadro, ligado, com a MockApi; janela: o {tipo} do endereço (null: o app de sempre). */
async function montar(janela = { tipo: "rotina" }, { esperar = true } = {}) {
  for (const a of abertos.splice(0)) if (a.isConnected) (a.remove(), a.disconnectedCallback());
  pg = novaPagina({ celular: true });
  Object.assign(pg.win, { tecladoComputador, dobrarTudo, abaNova });
  const hist = historico();
  const cr = correria();
  pg.win.parent = cr.pai;
  const App = defs["cronologia-app"];
  const app = new App();
  assert.deepEqual(app._janela, { tipo: "rotina" }, "?novo=rotina&janela=1 read when the app loads");
  app._janela = janela;
  app.enableUpdating = () => {};
  Object.defineProperty(app, "updateComplete", { get: () => Promise.resolve(true), configurable: true });
  app.api = new MockApi();
  pg.doc.body.appendChild(app);
  app.connectedCallback();
  abertos.push(app);
  if (esperar) {
    for (let i = 0; i < 200 && !(app._ready && app._home); i++) await espera(10);
    assert.ok(app._ready && app._home, app._bootError || "the app and the index of the Agora came");
  }
  desenhar(app, true);
  await espera(0);
  return { app, hist, cr };
}

/** O render() na raiz do app, com cada @evento ligado, e o firstUpdated (a primeira vez) e o updated. */
function desenhar(app, primeira = false) {
  const { html, fns } = render(app.render());
  const raiz = app.renderRoot;
  for (const n of [...raiz.childNodes]) raiz.removeChild(n);
  pg.html(html, raiz);
  for (const el of raiz._todos)
    for (const [k, v] of el._attrs) if (k.startsWith("data-on-")) el.addEventListener(k.slice(8), (e) => fns[+v].call(app, e));
  if (primeira) app.firstUpdated();
  app.updated(new Map());
  pg.quadros();
  return raiz;
}

describe("1.183.0: ?editar=<calendário>|<uid>&janela=1, the Editar of a routine, for the ResolvIA and the InventarIA", () => {
  it("the Editar of the item of the index (the pencil of Mais › Rotinas), «pronto»; not in the index: «fechou» with erro «evento»", async () => {
    const { app, cr, hist } = await montar({ tipo: "editar", cal: "calendar.nada", uid: "nada" });
    assert.deepEqual(cr.novos(), [{ novo: "fechou", tipo: "editar", erro: "evento" }]);
    assert.equal(app._sheet, null);
    const c = (app._ix().catalog || []).find((x) => x.kind === "rotina" && x.uid && app._canEdit(x.cal));
    assert.ok(c, "a routine in the house of the preview");
    app._janelaFase = null;
    app._janela = { tipo: "editar", cal: c.cal, uid: c.uid };
    app._novoPasso();
    await espera(0);
    assert.equal(app._sheet, "form");
    assert.equal(app._form.title, c.summary);
    assert.deepEqual(cr.novos().at(-1), { novo: "pronto", tipo: "editar" });
    assert.deepEqual(hist, [], "no entry in the history");
    // the data still coming: waits
    app._janelaFase = null;
    const antes = app._home;
    app._home = null;
    app._novoPasso();
    assert.equal(app._janelaFase, null, "waits for the index");
    app._home = antes;
  });

  it("1.183.0: the window of a task of the ResolvIA with the height of inside it (no empty space under it)", async () => {
    const { app } = await montar({ tipo: "editar", cal: "", uid: "" });
    app._sheet = "rvtodo";
    app._rvq = { url: "/api/hassio_ingress/AbCd/?novo=item&janela=1", pronto: true, alt: 321 };
    assert.match(render(app._renderSheet()).html, /height:321px;/);
    app._rvq.alt = 0;
    assert.doesNotMatch(render(app._renderSheet()).html, /height:\d/);
    app._sheet = null;
    app._rvq = null;
  });
});

describe("1.151.0: ?novo=<tipo>&janela=1, only the window of the type, inside the CorrerIA", () => {
  it("only the window (no bar, no sidebar, no top, no dark background), the type's own; «pronto» to the page around", async () => {
    const { app, hist, cr } = await montar();
    assert.equal(app._sheet, "form");
    assert.equal(app._form.kind, "rotina");
    assert.equal(app._form.mode, "add");
    const raiz = desenhar(app);
    assert.ok(raiz.querySelector(".sheet"), "the window");
    assert.match(raiz.querySelector(".sheet").textContent, /Rotina/);
    for (const fora of ["nav", ".side", ".topbar", "main", ".tab.fab", ".scrim"]) assert.equal(raiz.querySelector(fora), null, `no ${fora}`);
    assert.ok(app.hasAttribute("janela"), "the host says it (the CSS: the page is the window)");
    assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo: "rotina" }]);
    assert.ok(cr.avisos.every((a) => a.origem === ORIGEM), "only to the origin of this app");
    assert.deepEqual(hist, [], "no entry in the history");
  });

  it("saved for real: the routine in the calendar, «salvo» with its name, the window closed; no entry in the history", async () => {
    const { app, hist, cr } = await montar();
    const criados = [];
    const criar = app.api.createEvent.bind(app.api);
    app.api.createEvent = (cal, ev) => (criados.push([cal, ev]), criar(cal, ev));
    app._setForm({ title: "Molhar a horta do Beto" });
    await app._saveKindForm();
    assert.equal(criados.length, 1);
    assert.equal(criados[0][1].summary, "Molhar a horta do Beto");
    assert.match(criados[0][1].description, /#rotina/);
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo: "rotina" }, { novo: "salvo", tipo: "rotina", nome: "Molhar a horta do Beto" }]);
    const raiz = desenhar(app);
    assert.equal(raiz.querySelector(".sheet"), null, "the page stays empty (the CorrerIA closes its frame)");
    assert.equal(raiz.querySelector("nav"), null);
    assert.deepEqual(hist, []);
  });

  it("the X without a change: «fechou»; the Salvar with the name empty refuses, the window stays", async () => {
    const { app, hist, cr } = await montar();
    await app._saveKindForm();
    assert.equal(app._sheet, "form", "no name: refused");
    assert.equal(cr.novos().length, 1);
    app._fechar();
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "fechou", tipo: "rotina" });
    app._fechar();
    assert.equal(cr.novos().length, 2, "told once");
    assert.deepEqual(hist, []);
  });

  it("the order «fechar»: without a change it closes; with a change, the question, and «fechar» again closes without saving", async () => {
    let { app, cr } = await montar();
    cr.ordem({ novo: "fechar" });
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "fechou", tipo: "rotina" });

    ({ app, cr } = await montar());
    const hist = historico();
    app._setForm({ title: "Limpar o forno" });
    cr.ordem({ novo: "fechar" });
    assert.equal(app._sheet, "form", "the window stays");
    assert.equal(app._sair, true, "«Salvar as mudanças?»");
    assert.match(desenhar(app).querySelector(".sair-caixa").textContent, /Salvar as mudanças\?/);
    assert.equal(cr.novos().length, 1, "nothing told yet");
    cr.ordem({ novo: "fechar" });
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "fechou", tipo: "rotina" });
    assert.deepEqual(hist, [], "the question puts no entry either");
  });

  it("the question's Salvar saves; an order from another page or origin is not taken", async () => {
    const { app, cr } = await montar();
    app._setForm({ title: "Trocar a lâmpada da garagem" });
    cr.ordem({ novo: "fechar" }, { source: {} });
    cr.ordem({ novo: "fechar" }, { origin: "http://outro.local" });
    cr.ordem({ outra: "coisa" });
    cr.ordem("fechar");
    assert.ok(!app._sair, "no question");
    assert.equal(app._sheet, "form");
    cr.ordem({ novo: "fechar" });
    assert.equal(app._sair, true);
    await app._sairSalvar();
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "rotina", nome: "Trocar a lâmpada da garagem" });
  });

  it("each type of the novos opens its window; the Compromisso, the Tarefa and the Conta save and say «salvo»", async () => {
    for (const tipo of ["remedio", "manutencao"]) {
      const { app, cr } = await montar({ tipo });
      assert.equal(app._form.kind, tipo);
      assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo }]);
    }
    let { app, cr } = await montar({ tipo: "evento" });
    assert.equal(app._sheet, "form");
    assert.equal(app._form.kind, undefined, "the Evento of the Tipo");
    app._setForm({ title: "Dentista da Ana" });
    await app._saveForm();
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "evento", nome: "Dentista da Ana" });

    ({ app, cr } = await montar({ tipo: "tarefa" }));
    assert.equal(app._form.kind, "tarefa");
    app._setForm({ title: "Comprar pilhas" });
    await app._saveTodoForm();
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "tarefa", nome: "Comprar pilhas" });
    assert.ok(app.api.todoModel.items(app._todoLists()[0].id).some((t) => t.summary === "Comprar pilhas") || [...app.api.todos.items.values()].flat().some((t) => t.summary === "Comprar pilhas"), "the task in the list");

    ({ app, cr } = await montar({ tipo: "conta" }));
    assert.equal(app._form.kind, "conta");
    app._setForm({ title: "Conta do gás do Beto", value: "120,50" });
    await app._saveKindForm();
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "conta", nome: "Conta do gás do Beto" });
  });

  it("a type this app doesn't have: «fechou» with erro «tipo» at once, nothing opens; the Tarefa without a list, too", async () => {
    let { app, cr } = await montar({ tipo: "consumivel" }, { esperar: false });
    assert.deepEqual(cr.novos(), [{ novo: "fechou", tipo: "consumivel", erro: "tipo" }]);
    for (let i = 0; i < 100 && !(app._ready && app._home); i++) await espera(10);
    desenhar(app);
    assert.equal(app._sheet, null);
    assert.equal(cr.novos().length, 1);

    ({ app, cr } = await montar({ tipo: "" }, { esperar: false }));
    assert.deepEqual(cr.novos(), [{ novo: "fechou", tipo: "", erro: "tipo" }]);

    // the ResolvIA off: no list of tasks
    for (const a of abertos.splice(0)) if (a.isConnected) (a.remove(), a.disconnectedCallback());
    pg = novaPagina({ celular: true });
    Object.assign(pg.win, { tecladoComputador, dobrarTudo, abaNova });
    historico();
    const c2 = correria();
    pg.win.parent = c2.pai;
    app = new defs["cronologia-app"]();
    app._janela = { tipo: "tarefa" };
    app.enableUpdating = () => {};
    Object.defineProperty(app, "updateComplete", { get: () => Promise.resolve(true), configurable: true });
    app.api = new MockApi();
    app.api.prefs.app.resolvia_on = false;
    pg.doc.body.appendChild(app);
    app.connectedCallback();
    abertos.push(app);
    for (let i = 0; i < 200 && !(app._ready && app._home); i++) await espera(10);
    desenhar(app, true);
    assert.equal(app._sheet, null);
    assert.deepEqual(c2.novos(), [{ novo: "fechou", tipo: "tarefa", erro: "tipo" }]);
  });

  it("the order «fechar» before the window opened (the data still coming): «fechou» at once, and it never opens", async () => {
    const { app, cr } = await montar({ tipo: "rotina" }, { esperar: false });
    cr.ordem({ novo: "fechar" });
    assert.deepEqual(cr.novos(), [{ novo: "fechou", tipo: "rotina" }]);
    for (let i = 0; i < 200 && !(app._ready && app._home); i++) await espera(10);
    desenhar(app);
    assert.equal(app._sheet, null);
    assert.equal(cr.novos().length, 1);
  });

  it("a window opened from it (the Trazer eventos of the Compromisso) goes back to it by the X, with no entry; then «fechou»", async () => {
    const { app, hist, cr } = await montar({ tipo: "evento" });
    await app._importDaqui();
    assert.equal(app._sheet, "import");
    assert.equal(app._parentSheet.sheet, "form");
    app._fechar();
    assert.equal(app._sheet, "form", "back to the Compromisso");
    assert.equal(cr.novos().length, 1, "only the «pronto»");
    app._fechar();
    assert.deepEqual(cr.novos().at(-1), { novo: "fechou", tipo: "evento" });
    assert.deepEqual(hist, []);
  });

  it("no way in the window touches the history: a Back, the camera, a step, a screen; the camera closes first on «fechar»", async () => {
    const { app, hist, cr } = await montar({ tipo: "evento" });
    pg.win.dispatchEvent(new Evento("popstate"));
    assert.equal(app._sheet, "form", "a Back of the page does nothing here (the CorrerIA has the Back)");
    app._camEntry(false);
    app._passoEntra();
    assert.equal(app._passo, undefined);
    app._cam = { status: "ready", shots: [], used: true };
    cr.ordem({ novo: "fechar" });
    assert.equal(app._cam, null, "«fechar» with the camera open: the camera closes");
    assert.equal(app._sheet, "form", "and the window stays");
    assert.equal(cr.novos().length, 1);
    await app._go("/calendario");
    assert.equal(app._sheet, null, "a screen (a link of the window): the window closes");
    assert.deepEqual(cr.novos().at(-1), { novo: "fechou", tipo: "evento" });
    assert.equal(desenhar(app).querySelector("nav"), null, "still only the window's page");
    assert.deepEqual(hist, []);
    cr.pai.postMessage = () => {
      throw new Error("the page around is gone");
    };
    assert.doesNotThrow(() => app._tellJanela("pronto"));
  });

  it("outside a frame (the page opened by itself): the window works, nothing is told", async () => {
    const { app, cr } = await montar();
    pg.win.parent = pg.win;
    app._setForm({ title: "Varrer a varanda" });
    await app._saveKindForm();
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo: "rotina" }], "the «salvo» goes nowhere");
  });
});

describe("1.151.0: /app/<slug>/novo/<tipo> (the CorrerIA without the tela): the app of always, with the window open", () => {
  it("the path from the panel of the Home Assistant opens the window of the type once the data came, with its entry", async () => {
    const { app, hist, cr } = await montar(null, { esperar: false });
    assert.ok(cr.avisos.some((a) => a.data && a.data.type === "home-assistant/subscribe-properties"), "it asks the panel for the path");
    cr.ordem({ type: "home-assistant/properties", route: { path: "/novo/remedio" } });
    for (let i = 0; i < 200 && !(app._ready && app._home); i++) await espera(10);
    const raiz = desenhar(app);
    assert.equal(app._sheet, "form");
    assert.equal(app._form.kind, "remedio");
    assert.ok(raiz.querySelector("nav"), "the app around it, as always");
    assert.equal(app.hasAttribute("janela"), false);
    assert.deepEqual(hist.filter((h) => h[0] === "pushState").map((h) => h[1]), [{ rvSheet: true }], "the entry of the window");
    assert.deepEqual(cr.novos(), [], "no messages of the window of the CorrerIA");
    desenhar(app);
    assert.equal(hist.filter((h) => h[0] === "pushState").length, 1, "opened once");
    // a path of a type it doesn't have: the app as it is
    app._closeSheet();
    cr.ordem({ type: "home-assistant/properties", route: { path: "/novo/consumivel" } });
    desenhar(app);
    assert.equal(app._sheet, null);
  });

  it("1.176.0: _relQuery e _loadGrafRel montam parâmetros, cacheiam, tratam erro e resposta obsoleta", async () => {
    const { app } = await montar();
    // padrão sem _relFiltro
    app._relFiltro = null;
    assert.match(app._relQuery(), /periodo=mes/);
    // filtro customizado completo
    app._relFiltro = { periodo: "outro", inicio: "2026-12-01", fim: "2026-12-08", cal: "calendar.casa" };
    const q = app._relQuery();
    assert.match(q, /inicio=2026-12-01/);
    assert.match(q, /fim=2026-12-08/);
    assert.doesNotMatch(q, /cal=/, "1.219.0: o Relatório é da casa toda");
    assert.doesNotMatch(q, /eventos=|rotinas=|remedios=|pontos=/, "1.180.0: sem as chaves do que entra");
    // sem api.reportData: volta sem erro
    const origApi = app.api;
    app.api = {};
    await app._loadGrafRel("graf");
    // sucesso, cache e force
    let n = 0;
    app.api = {
      reportData: async () => {
        n += 1;
        return { resumo: { total: n } };
      },
    };
    app._grafPeriodo = "30d";
    app._grafCal = "calendar.casa";
    await app._loadGrafRel("graf");
    assert.equal(app._grafData.resumo.total, 1);
    assert.equal(app._grafBusy, false);
    await app._loadGrafRel("graf");
    assert.equal(n, 1, "cache evita recarga igual");
    await app._loadGrafRel("graf", true);
    assert.equal(n, 2, "force recarrega");
    // resposta obsoleta ignorada (sucesso e erro)
    app.api = {
      reportData: async () => {
        app._relKey = "outra";
        return { resumo: { total: 99 } };
      },
    };
    await app._loadGrafRel("rel", true);
    assert.equal(app._relData, undefined);
    app.api = {
      reportData: async () => {
        app._relKey = "outra2";
        throw new Error("obsoleto");
      },
    };
    await app._loadGrafRel("rel", true);
    assert.equal(app._relErr, "");
    // 1.220.0: o que não carregou: a frase, sem o texto do navegador; voltar à tela pede de novo, e a volta da conexão também
    let erro = new TypeError("Failed to fetch");
    n = 0;
    app.api = {
      reportData: async () => {
        n++;
        if (erro) throw erro;
        return { resumo: { total: 3 } };
      },
    };
    await app._loadGrafRel("rel", true);
    assert.equal(app._relErr, "Sem conexão com o Home Assistant.");
    assert.equal(app._relBusy, false);
    erro = new Error("Erro 502");
    await app._loadGrafRel("rel");
    assert.equal(app._relErr, "O CronologIA não respondeu.");
    app._grafErr = "";
    erro = null;
    await app._voltou();
    await new Promise((r) => setImmediate(r));
    assert.equal(app._relErr, "");
    assert.equal(app._relData.resumo.total, 3);
    assert.equal(n, 3, "os Gráficos não tinham falhado: só o Relatório pede de novo");
    app._voltou();
    assert.equal(n, 3, "com tudo na tela, nada é pedido");
    app.api = origApi;
  });
});

describe("1.209.0: the Dias fora, the Família and the Demérito in the Adicionar of the CorrerIA", () => {
  it("Dias fora: the window with De and Até (the Até never before the De); Salvar keeps the away and says «salvo»", async () => {
    const { app, cr } = await montar({ tipo: "fora" });
    assert.equal(app._sheet, "fora");
    assert.equal(app._form.tinha, false, "no days away yet");
    let raiz = desenhar(app);
    assert.match(raiz.querySelector(".sheet").textContent, /Dias fora/);
    assert.ok(raiz.querySelector('[data-fora="salvar"]'));
    assert.equal(raiz.querySelector('[data-fora="tirar"]'), null, "nothing to take out");
    assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo: "fora" }]);
    app._foraDe("");
    app._foraAte(null);
    const antes = { ...app._form };
    app._foraDe("2027-03-10");
    assert.deepEqual([app._form.from, app._form.to], ["2027-03-10", "2027-03-10"], "the Até follows the De");
    app._foraAte("2027-03-02");
    assert.equal(app._form.to, "2027-03-10", "never before the De");
    app._foraAte("2027-03-14");
    app._foraDe("2027-03-12");
    assert.deepEqual([app._form.from, app._form.to], ["2027-03-12", "2027-03-14"]);
    assert.ok(antes.from && antes.to, "the empty pick changes nothing");
    raiz = desenhar(app);
    assert.match(raiz.querySelector(".sheet").textContent, /voltam em/);
    await app._saveFora({ from: app._form.from, to: app._form.to });
    assert.deepEqual(app._app("away", null), { from: "2027-03-12", to: "2027-03-14" });
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "fora" });
  });

  it("Dias fora already set: the window opens with them and the Tirar takes them out", async () => {
    const { app, cr } = await montar({ tipo: "fora" });
    await app._saveAppPrefs({ away: { from: "2027-04-01", to: "2027-04-05" } });
    app._openFora();
    assert.deepEqual([app._form.from, app._form.to, app._form.tinha], ["2027-04-01", "2027-04-05", true]);
    const raiz = desenhar(app);
    assert.ok(raiz.querySelector('[data-fora="tirar"]'));
    await app._saveFora(null);
    assert.equal(app._app("away", null), null);
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "fora" });
  });

  it("Família: the Nova pessoa ou pet, saved before the window closes, «salvo»", async () => {
    const { app, cr } = await montar({ tipo: "pessoa" });
    assert.equal(app._sheet, "pessoa");
    assert.deepEqual(cr.novos(), [{ novo: "pronto", tipo: "pessoa" }]);
    app._setForm({ name: "Tia Zuleica" });
    await app._savePessoa();
    assert.ok("Tia Zuleica" in (app._app("people", null) || {}), "the person kept");
    assert.equal(app._sheet, null);
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "pessoa" });
  });

  it("Demérito: with the placar on, the Novo demérito, saved before the window closes, «salvo» with the name; off, it does not open", async () => {
    const { app, cr } = await montar({ tipo: "demerito" });
    assert.equal(app._sheet, "demerit");
    app._setForm({ title: "Toalha no chão do banheiro", points: 5 });
    await app._saveDemeritForm();
    assert.ok(app._demerits().some((d) => d.title === "Toalha no chão do banheiro"));
    assert.deepEqual(cr.novos().at(-1), { novo: "salvo", tipo: "demerito", nome: "Toalha no chão do banheiro" });
    app._scoreOn = () => false;
    assert.equal(app._novoAbre("demerito"), false, "the placar off: no window");
  });
});
