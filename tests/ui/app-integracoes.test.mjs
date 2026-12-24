// tests/ui: Mais › Configurações no app inteiro, com a MockApi da prévia: em Integrações, a IA de cada uso (Para conversar e
// Para ler fotos e PDFs) fica guardada e o Uso da IA é lido de novo (e sem ele, nada quebra); em Opções, o Atalho no celular: o Copiar
// copia o caminho, e sem a área de transferência (o http) o caminho fica selecionado para copiar com o dedo; o caminho até
// as configurações da IA, de uma janela.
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
const { text, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** O app aberto; a raiz dele acha só o campo do Atalho (o que o _copyShortcut procura). */
async function abrir(campo = null) {
  const app = new defs["cronologia-app"]();
  Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => (s === "#cr-atalho" ? campo : null), querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  const avisos = [];
  app._showToast = (t) => avisos.push(t);
  return { app, avisos };
}

describe("Integrações", () => {
  it("the AI of each use is kept: Para conversar and Para ler fotos e PDFs", async () => {
    const { app, avisos } = await abrir();
    app._path = "/config/integracoes";
    const prefs = [];
    const gravar = app._saveAppPrefs.bind(app);
    app._saveAppPrefs = async (p) => (prefs.push(p), gravar(p));
    const caixa = (nome) => controls(app.render()).find((c) => c.aria === nome && c.on.change);
    assert.ok(caixa("IA para conversar"), "the list of the AIs");
    await caixa("IA para conversar").on.change({ target: { value: "ai_task.google_ai_task" } });
    await caixa("IA para ler fotos e PDFs").on.change({ target: { value: "" } });
    assert.deepEqual(prefs, [{ ai_entity: "ai_task.google_ai_task" }, { ai_photos: null }]);
    assert.deepEqual(avisos, ["IA do app atualizada", "IA do app atualizada"]);
  });

  it("Uso da IA read again; failing, nothing is shown and nothing breaks; an api without it, nothing is asked", async () => {
    const { app } = await abrir();
    await app._loadUsage();
    assert.ok(app._usage, "the use of the AI");
    app.api.aiUsage = async () => {
      throw new Error("sem resposta");
    };
    const antes = app._usage;
    await app._loadUsage();
    assert.equal(app._usage, antes, "o que já tinha chegado continua");
    app._usage = null;
    await app._loadUsage();
    assert.match(text(app._renderUsage()), /O CronologIA não respondeu\. Tentar de novo/);
    app._usageErro = "";
    app.api = { ...app.api, aiUsage: undefined };
    app._usage = "antes";
    await app._loadUsage();
    assert.equal(app._usage, "antes");
  });

  it("Atalho no celular: Copiar copies the path; without the clipboard, the path is selected to copy by hand", async () => {
    const campo = { value: "/app/a1b2c3d4_cronologia", foco: 0, selecionado: 0, focus() { this.foco++; }, select() { this.selecionado++; } };
    const { app, avisos } = await abrir(campo);
    app._atalho = campo.value;
    app._path = "/config/opcoes";
    assert.match(text(app.render()), /Atalho no celular.*Caminho/s);
    const copiados = [];
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => copiados.push(t) }, configurable: true });
    try {
      await controls(app.render()).find((c) => c.text === "Copiar").on.click();
      assert.deepEqual(copiados, ["/app/a1b2c3d4_cronologia"]);
      assert.equal(avisos.at(-1), "Caminho copiado");
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
      await app._copyShortcut();
      assert.equal(avisos.at(-1), "Toque e segure no texto para copiar");
      assert.deepEqual([campo.foco, campo.selecionado], [1, 1]);
    } finally {
      delete navigator.clipboard;
    }
    app._atalho = null;
    assert.doesNotMatch(text(app.render()), /Atalho no celular/, "without the path, no card");
  });

  it("from a sheet, the way to the settings of the AI: the sheet closes and Configurações opens", async () => {
    const { app } = await abrir();
    app._path = "";
    app._openSheet("export", { cals: [], range: "12m" });
    app._goAiSettings();
    await espera(20);
    assert.equal(app._sheet, null);
    assert.equal(app._path, "/config");
  });

  it("Voos (AirLabs) em Integrações, Dias fora e banner de Férias no Agora", async () => {
    const { app, avisos } = await abrir();
    const estado = {
      tem_chave: false,
      cota: null,
      voos: [],
    };
    app.api.voosEstado = async () => structuredClone(estado);
    app.api.voosChave = async (key) => {
      estado.tem_chave = Boolean(key);
      estado.cota = key ? { mes: "2026-12", usadas: 1, limite: 1000, restam: 999, real: false } : null;
      return structuredClone(estado);
    };
    app.api.voosTestar = async () => ({ ok: true, msg: "Pronta: 1 de 1.000 consultas usadas neste mês (restam 999).", cota: estado.cota });
    app.api.voosAdicionar = async ({ codigo, data, nota }) => {
      estado.voos.push({
        id: "v1",
        codigo: codigo.toUpperCase(),
        data,
        nota,
        status: { situacao: "scheduled", situacao_txt: "Programado", origem: "TST", destino: "EXM", partida_prev: `${data} 14:30`, partida_est: `${data} 14:55`, terminal_partida: "2", portao_partida: "14", atraso_min: 25 },
      });
      return structuredClone(estado);
    };
    app.api.voosRemover = async (id) => {
      estado.voos = estado.voos.filter((v) => v.id !== id);
      return structuredClone(estado);
    };
    app.api.voosAtualizar = async () => structuredClone(estado);

    await app._loadVoos();
    app._path = "/config/integracoes";
    assert.match(text(app.render()), /Voos \(AirLabs\)/);

    // Salvar sem chave avisa
    await app._salvarChaveAirLabs();
    assert.match(avisos.at(-1), /Cole a chave/);

    // Salvar chave + testar
    app._airlabsKey = "chave-teste";
    await app._salvarChaveAirLabs();
    assert.equal(app._voos.tem_chave, true);
    assert.equal(app._airlabsKey, "");
    await app._testarAirLabs();
    assert.match(text(app.render()), /1 de 1\.000/);

    // Adicionar voo na mesma janela de Pessoa ou pet (Pessoas e férias) e sem formulário inline em Férias
    const hoje = new Date(app._now).toISOString().slice(0, 10);
    await app._saveAppPrefs({ away: { from: hoje, to: hoje } });
    app._path = "/mais/avisos";
    assert.doesNotMatch(text(app.render()), /Adicionar voo/);
    app._openVooForm();
    assert.equal(app._sheet, "pessoa");
    assert.match(text(app._renderPessoaSheet()), /Novo voo.*Pessoa ou pet.*Voo.*Código do voo.*Data do voo.*Observações.*Adicionar e abrir outro Adicionar/s);
    await app._saveVooForm(); // sem código
    assert.match(avisos.at(-1), /Escreva o código/);
    app._setForm({ codigo: "LA3021", date: hoje, nota: "Ida" });
    await app._saveVooForm();
    assert.match(text(app.render()), /LA3021.*TST → EXM.*Portão 14/s);

    // Card IA mostra seletor "Para pesquisar na internet"
    app._ai = {
      ready: true,
      images: true,
      using: { id: "ai_task.gemini", name: "Gemini" },
      entities: [
        { id: "ai_task.gemini", name: "Gemini", images: true, available: true },
        { id: "correria.claude", name: "Claude pelo CorrerIA", images: true, available: true, central: true, pesquisar: true },
      ],
      agents: [{ id: "conversation.perplexity", name: "Perplexity", available: true }],
    };
    app._path = "/config/integracoes";
    const iaTxt = text(app.render());
    assert.match(iaTxt, /Para pesquisar na internet/);
    assert.match(iaTxt, /Perplexity/);

    // Banner no Agora
    app._path = "";
    assert.match(text(app.render()), /LA3021.*Atrasado 25 min/s);

    // Atualizar, remover e apagar chave
    await app._atualizarVoos("v1");
    await app._removerVoo("v1");
    assert.equal(app._voos.voos.length, 0);
    await app._apagarAirLabs();
    assert.equal(app._voos.tem_chave, false);
  });
});
