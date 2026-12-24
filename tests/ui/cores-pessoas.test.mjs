// tests/ui: CronologIA 1.213.0 (o dono: "igual fizemos nas cores dos comodos, também termos cores para as pessoas e pets e
// os botões se entenderem nessas cores em todos os apps"; "o tema é o que prevalece, as cores das categorias, listas, etc..
// serve somente para o botão"): a cor de cada pessoa e pet (a do índice, que o servidor dá: a escolhida em Mais › Família,
// a do calendário ou a livre) no avatar e no botão de cada escolha de pessoa; a cor na janela da pessoa; a Nova pessoa ou pet
// com o campo Cor, na menos usada; o De quem (da janela de compromisso e dos Gráficos) na cor da pessoa do calendário.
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
const { render, text, click } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { colorById, colorVars } = await import("../../frontend/src/util.js");
const { corPessoa, corCal } = await import("../../frontend/src/donos.js");
const { deQuemField } = await import("../../frontend/src/graficos-relatorio.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const icon = (n) => `<svg data-i="${n}"/>`;

// as pessoas da casa (inventadas): a Ana em rosa, o Beto em menta e o Rex, um pet, em ouro
const PEOPLE = [
  { name: "Ana", person: "person.ana", cor: "rosa" },
  { name: "Beto", person: "person.beto", cor: "menta" },
  { name: "Rex", pet: true, cor: "ouro" },
];
const cor = (id) => colorVars(colorById(id), false);

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  app._home = { ...(app._home || {}), people: PEOPLE.map((p) => ({ ...p })) };
  app._dark = false;
  return app;
}

describe("1.213.0: a cor das pessoas e dos pets", () => {
  it("a cor vem do índice, achada pelo nome como nos outros apps; fora da lista, a de antes", async () => {
    const app = await novoApp();
    assert.equal(app._pColor("Ana").id, "rosa");
    assert.equal(app._pColor("ana").id, "rosa");
    assert.equal(app._pColor("Beto Lima").id, "menta", "o primeiro nome, de uma pessoa só");
    assert.ok(app._pColor("Zeca"), "fora da lista: a cor de antes (a do calendário ou a livre)");
    assert.equal(corPessoa(app, "Rex"), cor("ouro"));
    assert.equal(corPessoa(app, ""), "", "sem nome: neutro");
    assert.equal(corPessoa({}, "Ana"), "", "fora do app: neutro");
  });

  it("Mais › Família: o avatar na cor; na janela da pessoa, o campo Cor com a de hoje marcada", async () => {
    const app = await novoApp();
    const v = app._renderAlertsPanel();
    const h = render(v).html;
    assert.ok(h.includes(`<span class="avatar pc" style="${cor("rosa")}" aria-hidden="true">A</span>`), "o avatar da Ana em rosa");
    assert.ok(h.includes(`class="avatar pc" style="${cor("ouro")}" aria-hidden="true">`), "o do Rex em ouro");
    click(v, /^A Ana /);
    assert.equal(app._sheet, "pessoa");
    assert.deepEqual([app._form.mode, app._form.name, app._form.cor, app._form.era.cor], ["edit", "Ana", "rosa", "rosa"]);
    const janela = app._renderPessoaSheet();
    assert.match(text(janela), /^Editar Ana .* Cor Vermelho Coral Laranja Ouro Verde Menta Turquesa Azul Índigo Lilás Rosa Grafite Salvar$/, "cada cor com o nome escrito");
    const jh = render(janela).html;
    assert.equal((jh.match(/class="tsw /g) || []).length, 12, "as 12 da paleta");
    assert.match(jh, /class="tsw on" role="radio" aria-checked="true" style="--a:#FF77A9"/);
    click(janela, "Azul");
    assert.equal(app._form.cor, "azul");
    assert.equal(app._guardaSalvar("pessoa"), "_savePessoa", "fechar sem salvar pergunta, como nas outras janelas");
    assert.equal(app._mudou(), true);
    await app._savePessoa();
    await espera(20);
    assert.deepEqual(app._app("people", null).Ana, { cor: "azul" }, "só a cor, que foi o que mudou");
    assert.equal(app._sheet, null);
  });

  it("a cor de um pet do app vai junto com o que já tinha", async () => {
    const app = await novoApp();
    await app._saveAppPrefs({ people: { Rex: { pet: true, care: "Ana" } } });
    app._openPessoaEdit({ name: "rex", pet: true, care: "Ana", cor: "ouro" });
    assert.equal(app._form.daqui, true, "a chave de antes (Rex), com outra maiúscula");
    app._setForm({ cor: "coral" });
    await app._savePessoa();
    await espera(20);
    assert.deepEqual(app._app("people", null), { Rex: { pet: true, care: "Ana", cor: "coral" } });
    app._pColor = undefined;
    app._openPessoaEdit({ name: "Beto", cor: "menta" });
    assert.equal(app._form.cor, "menta", "sem o _pColor: a cor do índice");
    app._openPessoaEdit({ name: "Zé" });
    assert.equal(app._form.cor, "", "sem nada: nenhuma marcada");
  });

  it("Nova pessoa ou pet: o campo Cor, já na menos usada, vai junto ao salvar", async () => {
    const app = await novoApp();
    app._openPessoa();
    assert.equal(app._form.cor, "turquesa", "rosa, menta e ouro estão tomadas: a primeira livre");
    const v = app._renderPessoaSheet();
    assert.match(text(v), /Perfil .* Cor Vermelho Coral Laranja Ouro Verde Menta Turquesa Azul Índigo Lilás Rosa Grafite Adicionar e abrir outro Adicionar$/);
    click(v, "Lilás");
    app._setForm({ name: "Caio" });
    await app._savePessoa();
    await espera(20);
    assert.deepEqual(app._app("people", null).Caio, { cor: "lilas" });
    app._openPessoa({ fromAvisos: true });
    assert.equal(app._form.cor, "turquesa", "também pelo Adicionar do alto de Família");
  });

  it("as escolhas de pessoa: o botão na cor dela (o pontinho é o avatar; marcado, o fundo tingido), o Todos e o Ninguém neutros", async () => {
    const app = await novoApp();
    // Quem toma, num remédio
    app._openKindForm({ kind: "remedio" });
    const quem = render(app._whoField("Quem toma", { pets: true })).html;
    assert.ok(quem.includes(`class="pick person list " style="${cor("rosa")}"`), "a Ana");
    assert.ok(quem.includes(`style="${cor("ouro")}"`), "o Rex, pet, no remédio");
    app._setForm({ who: "Beto" });
    assert.ok(render(app._whoField("Quem toma", { pets: true })).html.includes(`class="pick person list on" style="${cor("menta")}"`), "marcado: o .pick.list.on");
    // Alterar várias de uma vez: Quem faz
    app._cselPicked = () => [{ kind: "rotina" }, { kind: "rotina" }];
    app._openSheet("catbulk", { kind: "rotina", quem: undefined, pontos: undefined, comodos: undefined, saving: false });
    const alt = render(app._renderCatBulkSheet()).html;
    assert.ok(alt.includes(`class="pick person list " style="${cor("rosa")}"`), "Quem faz, no Alterar");
    assert.doesNotMatch(alt, /pick person list [^"]*" style="[^"]*#F2C14E/, "o pet fora do Quem faz");
    // De quem é o calendário: as pessoas na cor delas, Ninguém neutro
    const cal = app._cals().find((c) => c.canCreate);
    app._openCalSheet(cal);
    const dono = render(app._renderCalDono(cal)).html;
    assert.ok(dono.includes(`class="pick person list " style="${cor("rosa")}"`));
    assert.match(dono, /class="pick person  on" style="" data-on-click="\d+"><span class="avatar sm"><svg[\s\S]*?<\/svg><\/span><span>Ninguém/, "Ninguém neutro (e marcado: o calendário sem dono)");
  });

  it("Quem cuida e o placar (Quem fez, Quem participa, Quem recebe o lembrete): o ícone e o fundo na cor da pessoa", async () => {
    const app = await novoApp();
    app._home.people = app._home.people.map((p) => ({ ...p, phone: !p.pet }));
    await app._saveAppPrefs({ alerts: { meds: true, caregivers: ["Ana"] } });
    const avisos = render(app._renderAlertsPanel("aviso")).html;
    assert.ok(avisos.includes(`class="pick quem-p list on" style="${cor("rosa")}"`), "a Ana, marcada");
    assert.ok(avisos.includes(`class="pick quem-p list " style="${cor("menta")}"`));
    assert.match(avisos, /quem-p list on"[^>]*><svg class="i dot-ic"/, "o ícone da pessoa na cor (.dot-ic)");
  });

  it("o De quem do compromisso e dos Gráficos: o calendário de uma pessoa na cor dela; o de ninguém, na cor dele", async () => {
    const app = await novoApp();
    const [pessoal, outro] = app._writable();
    await app._saveAppPrefs({ people: { Ana: { cal: pessoal.id } } });
    app._donosMemo = null;
    assert.equal(corCal(app, pessoal), cor("rosa"), "o calendário da Ana, em rosa");
    assert.equal(corCal(app, outro), colorVars(outro.color, false), "sem dono: a cor do calendário");
    assert.equal(corCal({}, outro), colorVars(outro.color, undefined), "fora do app: a do calendário");
    assert.equal(corCal(app, { id: "calendar.x" }), "", "sem cor nenhuma: neutro");
    assert.equal(corCal(app, null), "");
    app._openForm({});
    const quem = render(app._renderWhoseField(app._form, app._writable())).html;
    assert.ok(quem.includes(`style="${cor("rosa")}"`), "a janela de compromisso");
    const graf = render(deQuemField(app, icon, app._cals().filter((c) => !c.hidden), "", () => {})).html;
    assert.ok(graf.includes(`class="pick list " style="${cor("rosa")}"`), "o De quem é dos Gráficos e do Relatório");
  });

  // 1.221.0 (CR-T12): o mesmo nome tinha uma cor na janela do compromisso e outra no remédio, no Trazer e no Exportar
  it("1.221.0: o calendário da Ana na cor dela em toda escolha: o remédio, o Trazer eventos, o Trazer uma lista e o Exportar", async () => {
    const app = await novoApp();
    const [pessoal, outro] = app._writable();
    await app._saveAppPrefs({ people: { Ana: { cal: pessoal.id } } });
    app._donosMemo = null;
    const botao = (h, c, nome) => {
      const b = h.split("<button").find((x) => new RegExp(`class="pick list[^>]*>(?:<span class="dot"></span>)<span>${nome}</span>`).test(x));
      assert.ok(b, `o botão ${nome}`);
      assert.ok(b.includes(`style="${c}"`), `${nome}: ${b.slice(0, 200)}`);
    };
    const ana = (h) => botao(h, cor("rosa"), "Ana");
    const semDono = (h) => botao(h, colorVars(outro.color, false), app._calLabel(outro));
    app._openKindForm({ kind: "remedio" });
    ana(render(app._renderFormSheet()).html);
    for (const [janela, form, desenho] of [
      ["export", { cals: [], range: "12m" }, "_renderExportSheet"],
      ["import", { step: "review", items: [], images: [], provider: "ics", fileName: "agenda.ics", target: pessoal.id }, "_renderImportSheet"],
      ["bring", { step: "review", preview: { name: "Casa", items: [], canDelete: false }, chosen: [], cal: "" }, "_renderBringSheet"],
    ]) {
      app._openSheet(janela, form);
      const h = render(app[desenho]()).html.replace(/class="pick list on"/g, 'class="pick list "');
      ana(h);
      semDono(h);
    }
    // e nenhum botão de escolha novo lê a cor do calendário direto
    const { readdirSync, readFileSync } = await import("node:fs");
    const pasta = new URL("../../frontend/src/", import.meta.url);
    const errados = readdirSync(pasta).filter((f) => f.endsWith(".js")).flatMap((f) => (readFileSync(new URL(f, pasta), "utf8").match(/class="pick[^`]*?style=\$\{colorVars\((c|cal|x)\.color/g) || []).map((x) => `${f}: ${x.slice(0, 60)}`));
    assert.deepEqual(errados, [], "num botão de escolha, a cor de um calendário vem do corCal (donos.js)");
  });

  it("os Remédios de hoje: o avatar de quem toma na cor dela", async () => {
    const app = await novoApp();
    const dose = (key, who) => ({ key, who, summary: "Cálcio", state: "depois", taken: false, allDay: false, start: new Date(app._now + 7200000).toISOString(), end: new Date(app._now + 7260000).toISOString() });
    app._home.meds = [dose("k1", "Ana"), dose("k2", "Rex"), dose("k3", "")];
    const h = render(app._renderMedsPanel()).html;
    assert.ok(h.includes(`<span class="avatar pc" style="${cor("rosa")}">A</span><b>Ana</b>`), "a Ana em rosa");
    assert.ok(h.includes(`<span class="avatar pc" style="${cor("ouro")}">`), "o Rex em ouro");
    assert.ok(h.includes(`<span class="avatar " style="">`), "Sem pessoa: neutro");
  });
});
