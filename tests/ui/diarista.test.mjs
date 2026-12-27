// CronologIA 1.242.0 (FA-S02): o dia da diarista na tela: o cartão do Agora (a visita e a guia do eSocial) e as opções. Tudo inventado
// (a prévia).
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
const { click, fire, text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { guiaQuando } = await import("../../frontend/src/diarista-ui.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const FONE = "5551999991234";

async function novoApp(diarista, api = {}) {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = Object.assign(new MockApi(), api);
  if (diarista) app.api.prefs.app.diarista = diarista;
  await app._start();
  for (let i = 0; i < 100 && !(app._ready && app._home); i++) await espera(10);
  app.avisos = [];
  app._showToast = (frase, desfazer) => app.avisos.push([frase, desfazer]);
  return app;
}
const LIGADO = { on: true, palavra: "Diarista", fone: FONE, avisar: false, conta: false, valor: 0 };

describe("o cartão do Agora", () => {
  it("desligado não aparece, nem na Ordem dos cartões", async () => {
    const app = await novoApp();
    assert.equal(text(app._renderDiarista()), "");
    assert.doesNotMatch(text(app._renderNowCardsSheet()), /Dia da diarista/);
    const b = await novoApp(LIGADO);
    assert.match(text(b._renderNowCardsSheet()), /Dia da diarista/);
    b._home = { ...b._home, diarista: { tem: true } };
    assert.match(text(b._renderNowCardsSheet()), /Dia da diarista Só na véspera e no dia/);
  });

  it("a visita: os cômodos, o que falta, o WhatsApp e o copiar", async () => {
    const app = await novoApp(LIGADO);
    assert.match(text(app._renderDiarista()), /^Diarista amanhã às 08:00 Banheiro Limpar o box · Lavar o piso Cozinha Limpar o forno Falta comprar Água sanitária · Esponja Mandar no WhatsApp Copiar mensagem Guia do eSocial vence amanhã É a guia de 11\/2026/);
    const copiados = [];
    app._copiaTexto = (...a) => copiados.push(a);
    click(app._renderDiarista(), "Copiar mensagem");
    assert.equal(copiados[0][1], "Mensagem copiada");
    assert.match(copiados[0][0], /^Oi! Tudo certo para amanhã, às 08:00\?/);
    app._home = { ...app._home, diarista: { tem: false, visita: { ...app._home.diarista.visita, comodos: [], falta: [] } } };
    assert.match(text(app._renderDiarista()), /Nenhum cômodo atrasado\. Mandar no WhatsApp/);
    assert.doesNotMatch(text(app._renderDiarista()), /Falta comprar|eSocial/);
  });

  it("a guia: Já paguei, com o Desfazer; sem a visita, sozinha; a frase do vencimento", async () => {
    const app = await novoApp(LIGADO);
    const pedidos = [];
    app.api.guiaPaga = async (...a) => (pedidos.push(a), a[1] ? null : Promise.reject(new Error("Sem resposta.")));
    const { guia } = app._home.diarista;
    app._home = { ...app._home, diarista: { tem: true, guia: { ...guia, dias: -2 } } };
    assert.match(text(app._renderDiarista()), /^Guia do eSocial venceu /);
    click(app._renderDiarista(), "Já paguei");
    await espera(5);
    assert.equal(app.avisos[0][0], "Guia do eSocial: paga");
    await app.avisos[0][1].run();
    assert.deepEqual(pedidos, [["2026-11", true], ["2026-11", false]]);
    assert.equal(app.avisos[1][0], "Sem resposta.");
    assert.deepEqual([0, 1, 4, -1].map((dias) => guiaQuando({ vence: "2026-12-18", dias })), ["vence hoje", "vence amanhã", "vence sexta, 18/12", "venceu sexta, 18/12"]);
  });

  it("não marcou: diz o erro e não diz que pagou", async () => {
    const app = await novoApp(LIGADO);
    app.api.guiaPaga = async () => Promise.reject(new Error("Sem resposta."));
    await app._pagouGuia("2026-11");
    assert.deepEqual(app.avisos.map((a) => a[0]), ["Sem resposta."]);
  });
});

describe("Opções › Dia da diarista", () => {
  const campo = (value) => ({ target: { value } });
  it("desligado, só a chave; ligado, os campos", async () => {
    const app = await novoApp();
    const salvou = [];
    app._saveAppPrefs = (p) => salvou.push(p.diarista);
    assert.doesNotMatch(text(app._renderDiaristaOpcoes()), /Nome na agenda/);
    fire(app._renderDiaristaOpcoes(), "Preparar a mensagem", "change", { target: { checked: true } });
    assert.deepEqual(salvou[0], { ...LIGADO, fone: "" });
  });

  it("o nome, o telefone e o valor", async () => {
    const app = await novoApp({ ...LIGADO, conta: true, valor: 180.5 });
    const salvou = [];
    app._saveAppPrefs = (p) => salvou.push(p.diarista);
    const tela = () => app._renderDiaristaOpcoes();
    assert.match(text(tela()), /Nome na agenda.*WhatsApp da diarista.*Avisar na véspera.*Pôr o pagamento no GerencIA.*Valor do dia/);
    fire(tela(), "Nome na agenda", "change", campo("  "));
    fire(tela(), "Nome na agenda", "change", campo("Faxina"));
    assert.deepEqual(salvou.splice(0).map((x) => x.palavra), ["Diarista", "Faxina"]);
    const outro = campo("51 98888-1234");
    fire(tela(), "WhatsApp da diarista", "change", outro);
    assert.equal(outro.target.value, "(51) 98888-1234");
    fire(tela(), "WhatsApp da diarista", "change", campo("(51) 99999-1234")); // o de antes
    fire(tela(), "WhatsApp da diarista", "change", campo("1234"));
    assert.match(app.avisos[0][0], /telefone com o DDD/);
    fire(tela(), "WhatsApp da diarista", "change", campo(""));
    assert.deepEqual(salvou.splice(0).map((x) => x.fone), ["5551988881234", ""]);
    fire(tela(), "Valor do dia", "change", campo("200"));
    fire(tela(), "Valor do dia", "change", campo(""));
    assert.deepEqual(salvou.map((x) => x.valor), [200, 0]);
  });

  it("sem o GerencIA e sem o EconomIA: o que ligar antes", async () => {
    const app = await novoApp(LIGADO, { semEconomia: true });
    app._home = { ...app._home, gerencia: { ligado: false } };
    assert.match(text(app._renderDiaristaOpcoes()), /Ligue antes o GerencIA em Integrações\./);
    assert.match(text(app._renderDiaristaOpcoes()), /ligue no EconomIA: Mais › Configurações › Opções › Reposição › Remédios do CronologIA/);
  });
});
