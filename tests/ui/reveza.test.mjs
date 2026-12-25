// tests/ui: 1.232.0 (CR-R02), «Revezar» no Quem faz da rotina: os botões na ordem do toque, o «vez de Davi» das linhas, da agenda, da
// ficha, da Tela cheia e do Placar, no app inteiro com a MockApi da prévia. A casa é a inventada (Aurora, Davi e Mimi).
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
const { routineSub, afterSub } = await import("../../frontend/src/models.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { parseKind } = await import("../../cronologia/rootfs/app/lib/kinds.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const t = (v) => text(v).replace(/\s+/g, " ").trim();
const DICA = "Toque nas pessoas na ordem da vez. Quando a rotina fica feita, a vez passa para a próxima.";
const LOUCA = "Lavar a louça";

async function quando(fn, o) {
  for (let i = 0; i < 300; i++) {
    const v = fn();
    if (v) return v;
    await espera(10);
  }
  assert.fail(`não chegou: ${o}`);
}
/** O app da prévia; com `ordem`, a Lavar a louça (todo dia) com quem se reveza. */
async function abrir(ordem = null) {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  app.api.prefs.app.people = { ...app.api.prefs.app.people, Mimi: { pet: true } };
  if (ordem) for (const c of Object.values(app.api.model.calendars)) for (const e of c.events) if (e.summary === LOUCA) e.description = `#rotina\nPontos: 10\nReveza: ${ordem.join("; ")}`;
  await app._start();
  await quando(() => app._ready, "o app");
  await quando(() => (app._ix().routines || []).length, "o índice da casa");
  app._avisos = [];
  app._showToast = (msg, acao) => app._avisos.push(acao ? [msg, acao] : [msg]);
  return app;
}
const rotina = (app, nome = LOUCA) => app._ix().routines.find((r) => r.summary === nome);
const cadastro = (app, nome = LOUCA) => app._ix().catalog.find((r) => r.summary === nome);
/** Os botões do Quem faz: [o que diz, marcado]. */
const botoes = (app) => controls(app._whoField("Quem faz")).map((c) => [c.text, /aria-pressed="true"/.test(c.attrs)]);
const toca = (app, nome) => controls(app._whoField("Quem faz")).find((c) => c.text.endsWith(nome)).on.click();
const nova = async (app) => {
  app._openKindForm({ kind: "rotina" });
  await quando(() => app._sheet === "form", "a janela");
};

describe("a janela da rotina", () => {
  it("Revezar é o último botão; ligado, cada pessoa tem o número da ordem do toque", async () => {
    const app = await abrir();
    await nova(app);
    assert.deepEqual(botoes(app), [["A Aurora", false], ["D Davi", false], ["Revezar", false]], "os pets não fazem rotina");
    assert.doesNotMatch(t(app._whoField("Quem faz")), /ordem da vez/);
    toca(app, "Davi");
    toca(app, "Revezar");
    assert.deepEqual(botoes(app), [["A Aurora", false], ["1 Davi", true], ["Revezar", true]], "começa por quem estava escolhido");
    assert.ok(t(app._whoField("Quem faz")).endsWith(DICA));
    toca(app, "Aurora");
    assert.deepEqual(botoes(app), [["2 Aurora", true], ["1 Davi", true], ["Revezar", true]]);
    toca(app, "Davi");
    assert.deepEqual(botoes(app), [["1 Aurora", true], ["D Davi", false], ["Revezar", true]], "quem sai dá o lugar");
    toca(app, "Davi");
    toca(app, "Revezar");
    assert.deepEqual(botoes(app), [["A Aurora", true], ["D Davi", false], ["Revezar", false]], "desligado, fica a primeira");
  });
  it("Só uma vez não reveza, e a ordem volta com a repetição", async () => {
    const app = await abrir();
    await nova(app);
    toca(app, "Revezar");
    toca(app, "Davi");
    toca(app, "Aurora");
    app._setForm({ freq: "uma", title: "Pintar o portão" });
    assert.deepEqual(botoes(app), [["A Aurora", false], ["D Davi", false]]);
    assert.equal(parseKind(app._kindEvents(app._form)[0].description).reveza, undefined);
    app._setForm({ freq: "semana", byday: [1] });
    assert.deepEqual(botoes(app).slice(0, 2), [["2 Aurora", true], ["1 Davi", true]]);
    assert.deepEqual(parseKind(app._kindEvents(app._form)[0].description).reveza, ["Davi", "Aurora"]);
  });
  it("com uma pessoa só, não salva e diz o que falta", async () => {
    const app = await abrir();
    await nova(app);
    app._setForm({ title: "Pôr a mesa" });
    toca(app, "Aurora");
    toca(app, "Revezar");
    let campo = "";
    app._recusar = (c) => (campo = c);
    await app._saveKindForm();
    assert.deepEqual([app._avisos.at(-1), campo, app._sheet], [["Escolha 2 pessoas ou mais para revezar"], "who", "form"]);
  });
  it("salva a ordem no evento, e a do Editar abre com ela", async () => {
    const app = await abrir();
    await nova(app);
    app._setForm({ title: "Pôr a mesa" });
    for (const n of ["Revezar", "Davi", "Aurora"]) toca(app, n);
    let ev = null;
    const cria = app.api.createEvent.bind(app.api);
    app.api.createEvent = (cal, e, x) => ((ev = e), cria(cal, e, x));
    await app._saveKindForm();
    assert.match(ev.description, /^#rotina\nPontos: 10\nReveza: Davi; Aurora$/);
    const r = await quando(() => rotina(app, "Pôr a mesa"), "a rotina no Agora");
    assert.deepEqual([r.who, r.reveza], ["Davi", ["Davi", "Aurora"]]);
    app._openKindForm({ ev: app._eventOfItem(cadastro(app, "Pôr a mesa")) });
    assert.deepEqual([app._form.reveza, app._form.vez, app._form.who], [["Davi", "Aurora"], "Davi", ""]);
    app._guardaAbriu();
    toca(app, "Revezar");
    assert.equal(app._form.who, "Davi", "parando de revezar, fica com quem está na vez");
  });
  it("a manutenção e o remédio não têm Revezar", async () => {
    const app = await abrir();
    app._openKindForm({ kind: "manutencao" });
    assert.ok(!botoes(app).some(([n]) => n === "Revezar"));
  });
});

describe("de quem é a vez", () => {
  it("a linha do Agora, a de Mais › Rotinas, a do Placar e a da Tela cheia", async () => {
    const app = await abrir(["Aurora", "Davi"]);
    const r = rotina(app);
    assert.match(routineSub(r, new Date()), /vez de Aurora$/);
    const quer = `${LOUCA} vez de Aurora · todo dia`;
    assert.ok(t(app._renderCatalog()).includes(quer), t(app._renderCatalog()).slice(0, 900));
    app._catQ = "davi";
    assert.ok(t(app._renderCatalog()).includes(LOUCA), "o Procurar acha quem se reveza");
    app._catQ = "";
    guardado["cronologia-rotinas-agrupar"] = '"quem"';
    const grupos = t(app._renderCatalog());
    delete guardado["cronologia-rotinas-agrupar"];
    assert.equal(grupos.split(quer).length - 1, 2, "agrupado por Quem faz, no grupo de cada um");
    assert.ok(t(app._renderValemPontos()).includes(`${LOUCA} Rotina · vez de Aurora`));
    const linha = t(app._pnLine({ kind: "rotina", ref: r, at: null, title: r.summary }, Date.now(), {}));
    assert.match(linha, /vez de Aurora/);
  });
  it("na agenda, hoje é de um, amanhã é do outro; feita por qualquer um, passa; o Desfazer devolve", async () => {
    const app = await abrir(["Aurora", "Davi"]);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const mais = (n) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n);
    await app._store.ensure(mais(-3), mais(6));
    const evento = (n) => quando(() => app._events(mais(n), mais(n + 1)).find((e) => e.summary === LOUCA), `a do dia ${n}`);
    const vezes = async (ns) => {
      const out = [];
      for (const n of ns) out.push(app._quemDe(await evento(n)));
      return out;
    };
    assert.deepEqual(await vezes([-2, 0, 1, 2, 3]), ["", "vez de Aurora", "vez de Davi", "vez de Aurora", "vez de Davi"]);
    assert.match(t(app._renderAnyRow(await evento(1), mais(1))), /Lavar a louça vez de Davi/);
    await app.api.setCheck(rotina(app).key, true, "rotina", "Davi");
    await quando(() => rotina(app).done, "a marca");
    assert.deepEqual(await vezes([0, 1, 2]), ["vez de Aurora", "vez de Davi", "vez de Aurora"], "a feita diz de quem era; a de amanhã é a próxima");
    assert.equal(cadastro(app).who, "Davi");
    await app.api.setCheck(rotina(app).key, false, "rotina");
    await quando(() => !rotina(app).done, "o Desfazer");
    assert.deepEqual([cadastro(app).who, ...(await vezes([0, 1]))], ["Aurora", "vez de Aurora", "vez de Davi"]);
    await app.api.skipCheck(rotina(app).key);
    await quando(() => rotina(app).done, "o Pular");
    assert.deepEqual(await vezes([0, 1, 2]), ["", "vez de Aurora", "vez de Davi"], "a pulada não gasta a vez");
  });
  it("a ficha diz de quem é a vez e quem se reveza", async () => {
    const app = await abrir(["Aurora", "Davi"]);
    app._openIndexItem(rotina(app));
    assert.match(t(app._renderKindFacts(app._form.ev, "info")), /Vez de Aurora Revezam: Aurora, Davi/);
    await app.api.setCheck(rotina(app).key, true, "rotina", "Davi");
    await quando(() => rotina(app).done && cadastro(app).who === "Davi", "o Feito");
    app._openIndexItem(rotina(app));
    assert.match(t(app._renderKindFacts(app._form.ev, "info")), /Foi a vez de Aurora\. Agora é a vez de Davi Revezam: Aurora, Davi/);
    app._openIndexItem(rotina(app, "Regar as plantas"));
    assert.match(t(app._renderKindFacts(app._form.ev, "info")), /Quem faz: Davi/);
  });
  it("a que volta depois de feita, e a cópia do dia em que foi feita", async () => {
    const app = await abrir();
    assert.equal(afterSub({ late: 0, after: { n: 3, unit: "dias" }, who: "Davi", reveza: ["Davi", "Aurora"] }, new Date()), "hoje · vez de Davi · volta 3 dias depois");
    assert.equal(app._quemDe({ cal: "calendar.casa", summary: "Regar", start: new Date(), kind: { kind: "rotina", who: "Davi", reveza: ["Davi", "Aurora"] } }), "vez de Davi");
    assert.equal(app._quemDe({ cal: "calendar.casa", summary: "Dentista", start: new Date(), kind: null }), "");
    const e = { cal: "calendar.casa", uid: "fora", summary: "Regar", kind: { kind: "rotina", who: "", after: { n: 3, unit: "dias" } } };
    const linha = { cal: "calendar.casa", uid: "outro", summary: "Regar", who: "Davi", reveza: ["Davi", "Aurora"], after: { n: 3, unit: "dias" }, description: "" };
    app._ix = () => ({ routines: [linha] });
    assert.equal(app._linhaDela(e), linha, "a linha se acha pelo nome, com o Quem faz vazio do evento");
  });
});
