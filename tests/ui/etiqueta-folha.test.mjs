// CronologIA 1.236.0: a Etiqueta de encostar no Opções da rotina e do remédio (CR-N06) e o Levar para o médico (CR-N03). Tudo
// inventado (a prévia).
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render, click, text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { Api } = await import("../../frontend/src/api.js");
const { etiquetaDo } = await import("../../cronologia/rootfs/app/lib/etiqueta.js");
const { toEvent } = await import("../../frontend/src/events.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !(app._ready && app._home); i++) await espera(10);
  return app;
}
const linha = (app) => app._renderEtiqueta(app._form);
const dito = (app) => text(linha(app));
/** Uma leitura que a gente responde: ler() devolve a promessa; chega(r) a cumpre. */
const leitor = (app) => {
  const l = { pedidos: [], parou: [] };
  app.api.lerEtiqueta = (pedido) => (l.pedidos.push(pedido), new Promise((ok, no) => Object.assign(l, { chega: ok, cai: no })));
  app.api.pararEtiqueta = async (pedido) => l.parou.push(pedido);
  return l;
};
/** Um remédio ou uma rotina da casa da prévia, aberto no Editar. */
const edita = (app, kind) => {
  const cat = app._ix().catalog.find((c) => c.kind === kind && !c.off);
  const raw = app.api.model.calendars[cat.cal].events.find((e) => e.uid === cat.uid) || app.api.model.calendars[cat.cal].events.find((e) => e.summary === cat.title);
  app._openKindForm({ ev: toEvent(cat.cal, raw) });
  return { raw, cal: cat.cal };
};

describe("a Etiqueta de encostar", () => {
  it("no Adicionar: Ler agora, Cancelar, ligada e Tirar; vai junto ao salvar", async () => {
    const app = await novoApp();
    const l = leitor(app);
    app._openKindForm({ kind: "rotina" });
    app._setForm({ title: "Molhar a horta" });
    assert.match(dito(app), /para marcar Feito\. Ler agora$/);
    click(linha(app), "Ler agora");
    assert.match(dito(app), /Encoste o celular na etiqueta\..*Cancelar$/);
    click(linha(app), "Cancelar");
    assert.deepEqual([l.parou, /Ler agora$/.test(dito(app))], [l.pedidos, true]);
    l.chega({});
    await espera(0);
    assert.equal(app._toast, null, "quem cancelou não ouve mais nada");
    click(linha(app), "Ler agora");
    assert.notEqual(l.pedidos[0], l.pedidos[1]);
    l.chega({ tag: "t1", de: "Dipirona" });
    await espera(5);
    assert.equal(app._toast.text, "Etiqueta ligada; antes era de Dipirona");
    assert.match(dito(app), /marca Feito em nome de quem encostou\. Tirar$/);
    let foi;
    app.api.createEvent = async (cal, ev, extra) => (foi = extra);
    await app._saveKindForm();
    assert.equal(foi.etiqueta, "t1");
  });
  it("no Editar vale na hora; o Tirar tem Desfazer; ninguém encostou e a falha são ditos", async () => {
    const app = await novoApp();
    const { raw } = edita(app, "remedio");
    const l = leitor(app);
    assert.match(dito(app), /para marcar a dose\. Ler agora$/);
    click(linha(app), "Ler agora");
    l.chega({ tag: "t7" });
    await espera(30);
    assert.deepEqual(app.api.etiquetas, { [etiquetaDo(raw)]: "t7" });
    assert.deepEqual([app._toast.text, app._toast.action], ["Etiqueta ligada", null]);
    assert.match(dito(app), /marca a dose em nome de quem encostou\. Tirar$/);
    assert.equal(app._mudou(), false, "não pergunta ao fechar: já está guardada");
    click(linha(app), "Tirar");
    await espera(30);
    assert.deepEqual([app.api.etiquetas, app._toast.text], [{}, "Etiqueta tirada"]);
    app._toast.action.run();
    await espera(30);
    assert.deepEqual(Object.values(app.api.etiquetas), ["t7"]);
    app.api.guardarEtiqueta = async () => Promise.reject(new Error("sem rede"));
    click(linha(app), "Tirar");
    await espera(5);
    assert.match(app._toast.text, /^Não consegui guardar a etiqueta/);
  });
  it("sem ninguém encostar, e com a conexão que caiu no meio", async () => {
    const app = await novoApp();
    app._openKindForm({ kind: "remedio" });
    const l = leitor(app);
    click(linha(app), "Ler agora");
    l.cai(new Error("caiu"));
    await espera(1050);
    assert.deepEqual([l.pedidos.length, l.pedidos[0] === l.pedidos[1]], [2, true], "o mesmo pedido, de novo");
    l.chega({});
    await espera(5);
    assert.equal(app._toast.text, "Nenhuma etiqueta encostada em 1 minuto");
    click(linha(app), "Ler agora");
    app._etq.ate = 0;
    l.cai(new Error("sem rede"));
    await espera(5);
    assert.match(app._toast.text, /^Não consegui ler a etiqueta/);
    click(linha(app), "Ler agora");
    app._closeSheet();
    assert.equal(l.parou.length, 1, "fechar a janela para a leitura");
  });
});

describe("Levar para o médico", () => {
  const janela = (app) => app._renderFolhaSheet();
  const arquivo = (nome, mime = "application/pdf") => ({ hash: "h", id: nome, nome, mime, tamanho: 2048, em: "2026-12-01T10:00:00.000Z", rotulo: "receita" });
  it("o botão fica nos Remédios; a pessoa, o período com Outro, as receitas e o PDF", async () => {
    const app = await novoApp();
    app.api.folhaMedica = async () => ({ pessoas: [{ nome: "Ana", receitas: [arquivo("receita.pdf"), arquivo("foto.jpg", "image/jpeg")] }, { nome: "Mimi", receitas: [] }], fora: ["Casa"] });
    const pedidos = [];
    app.api.folhaPdfUrl = (q) => (pedidos.push(q), "http://x/folha.pdf");
    click(app._renderFolhaBotao(), "Levar para o médico");
    assert.equal(app._sheet, "medico");
    assert.match(text(janela(app)), /Lendo os remédios…/);
    await espera(5);
    assert.match(text(janela(app)), /Falta o que está em Casa: o calendário não respondeu\./);
    assert.equal(pedidos.length, 0, "sem pessoa, sem PDF");
    click(janela(app), /Ana$/);
    assert.match(text(janela(app)), /receita\.pdf PDF · 2 KB · 01\/12\/2026 Baixar foto\.jpg JPG/);
    assert.deepEqual([pedidos.at(-1).quem, pedidos.at(-1).dias], ["Ana", 30]);
    click(janela(app), "4 meses");
    janela(app);
    assert.equal(pedidos.at(-1).dias, 120);
    click(janela(app), "Outro");
    janela(app);
    assert.equal(pedidos.at(-1).dias, 42, "6 semanas");
    const antes = pedidos.length;
    app._setForm({ outro: { n: "18", unit: "semanas" } });
    janela(app);
    assert.equal(pedidos.length, antes, "mais de 4 meses: sem PDF");
    assert.match(render(janela(app)).html, /<button[^>]*disabled[^>]*>(?:<svg.*?<\/svg>)?Baixar PDF/s);
    click(janela(app), /Mimi$/);
    assert.doesNotMatch(text(janela(app)), /Receitas/);
  });
  it("uma pessoa só já vem marcada; ninguém com remédio; e o erro com o Tentar de novo", async () => {
    const app = await novoApp();
    app.api.folhaMedica = async () => ({ pessoas: [{ nome: "Ana", receitas: [] }], fora: [] });
    app._abreFolha();
    await espera(5);
    assert.equal(app._form.quem, "Ana");
    app.api.folhaMedica = async () => ({ pessoas: [], fora: [] });
    app._abreFolha();
    await espera(5);
    assert.match(text(janela(app)), /Nenhum remédio nos últimos 4 meses\./);
    app.api.folhaMedica = async () => Promise.reject(new Error("Sem resposta do Home Assistant"));
    app._abreFolha();
    await espera(5);
    assert.match(text(janela(app)), /Sem resposta do Home Assistant/);
    app.api.folhaMedica = async () => ({ pessoas: [{ nome: "Ana", receitas: [] }], fora: [] });
    click(janela(app), "Tentar de novo");
    await espera(5);
    assert.match(text(janela(app)), /Quem A Ana Período/);
  });
  it("os pedidos ao servidor", async () => {
    const api = Object.create(Api.prototype);
    const idas = [];
    api.conn = { sendMessagePromise: async (m) => idas.push(m) };
    await api.lerEtiqueta("abc123");
    await api.pararEtiqueta("abc123");
    await api.guardarEtiqueta("calendar.casa", "u1", "t1");
    await api.createEvent("calendar.casa", {}, { etiqueta: "t1" });
    await api.createEvent("calendar.casa", {}, { etiqueta: "" });
    assert.deepEqual(idas.map((m) => [m.type.split("/").slice(-1)[0], m.etiqueta]), [["ler", undefined], ["parar", undefined], ["guardar", "t1"], ["create", "t1"], ["create", undefined]]);
    assert.equal(api.folhaPdfUrl({ quem: "Ana Júlia", dias: 60, cor: "#62B5FF" }), "http://localhost:8099/api/folha-medica.pdf?quem=Ana+J%C3%BAlia&dias=60&cor=%2362B5FF");
    const era = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ pessoas: [] }) });
    assert.deepEqual(await api.folhaMedica(), { pessoas: [] });
    globalThis.fetch = async () => ({ ok: false, status: 502, json: async () => Promise.reject(new Error()) });
    await assert.rejects(api.folhaMedica(), /Erro 502/);
    globalThis.fetch = era;
  });
});
