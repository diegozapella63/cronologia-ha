// CronologIA 1.231.0, Mais › Configurações › Dados: os Apagados (CR-R43, frontend/src/apagados.js: o cartão, a janela, o Trazer de
// volta, o calendário que não existe mais e o Desfazer de quem acabou de apagar) e as cópias antigas de rotinas no Google (CR-R48,
// frontend/src/copias.js). A casa é inventada.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const { render, text, click, controls, labels, fakeApi, hostOf } = await import("../_lit.mjs");
const { html } = await import("../../frontend/vendor/lit-all.min.js");
const { CASA, SAUDE } = await import("./_h_models.mjs");
const { DataMixin } = await import("../../frontend/src/datapanel.js");
const { DadosAvisoMixin } = await import("../../frontend/src/dados-aviso.js");
const { ApagadosMixin, oQueEra } = await import("../../frontend/src/apagados.js");
const { CopiasMixin } = await import("../../frontend/src/copias.js");

const EM = new Date(2026, 11, 20, 21, 40).getTime();
const LIXO = { id: "a1", em: EM, cal: CASA.id, calendario: "Casa", tipo: "rotina", summary: "Tirar o lixo", start: "2026-12-01T20:00:00", end: "2026-12-01T20:15:00", rrule: "FREQ=DAILY" };
const FESTA = { id: "b2", em: EM, cal: "calendar.chacara", calendario: "Chácara", sem: true, tipo: "evento", summary: "Festa da Carla", start: "2027-01-10T16:00:00", end: "2027-01-10T20:00:00" };
const VOLTOU = { voltaram: 1, haviam: 0, calendario: "Casa", cals: [CASA.id], falhas: [], faltou: [] };

class Tela extends DadosAvisoMixin(CopiasMixin(ApagadosMixin(hostOf(DataMixin)))) {
  constructor(respostas = {}, cals = [CASA, SAUDE]) {
    super(fakeApi({ apagados: () => [LIXO, FESTA], trazDeVolta: () => VOLTOU, ...respostas }));
    this.cals = cals;
    this.lidos = [];
    this.ix = {};
    this._entities = { [CASA.id]: { platform: "google" }, [SAUDE.id]: { platform: "google" } };
    this._store = { refresh: (c) => this.lidos.push(c) };
  }
  _ix() { return this.ix; }
  _writable() { return this.cals; }
  _cal(id) { return this.cals.find((c) => c.id === id) || null; }
  _defaultCal() { return this.cals[0].id; }
  _sheetHead(t, volta) { return html`<h3>${t}</h3>${volta ? html`<button aria-label="Voltar" @click=${volta}></button>` : ""}`; }
  _administra() { return this.adm !== false; }
}
const pedidos = (t, nome) => t.api.calls.filter((c) => c[0] === nome).map((c) => c.slice(1));
const aberta = async (...a) => {
  const t = new Tela(...a);
  await t._openApagados();
  return t;
};

describe("Dados › Apagados: o cartão", () => {
  it("entre o Backup e o Importar, também para quem não administra; o Ver apagados abre a janela", async () => {
    const t = new Tela();
    const titulos = () => [...render(t._renderDataPanel()).html.matchAll(/<h2>([^<]*)/g)].map((m) => m[1]);
    assert.deepEqual(titulos(), ["Exportar", "Backup na pasta share", "Apagados", "Importar", "Versões anteriores", "Onde ficam os dados", "Começar do zero"]);
    assert.match(text(t._renderDataPanel()), /Apagados Os itens apagados ficam aqui por 30 dias\. Ver apagados/);
    t.adm = false;
    assert.deepEqual(titulos(), ["Exportar", "Backup na pasta share", "Apagados", "Onde ficam os dados"]);
    await click(t._renderDataPanel(), "Ver apagados");
    assert.deepEqual([t._sheet, t._form.list.length], ["apagados", 2]);
  });
});

describe("a janela dos Apagados", () => {
  it("o que era cada um, com o dia em que saiu", () => {
    const era = (x) => oQueEra({ ...LIXO, ...x });
    assert.equal(era({}), "Rotina · todo dia às 20:00");
    assert.equal(era({ rrule: undefined, escopo: "vez" }), "Rotina · só 01/12/2026 às 20:00");
    assert.equal(era({ escopo: "proximos" }), "Rotina · todo dia às 20:00, desde 01/12/2026");
    assert.equal(era({ tipo: "conta", start: "2026-12-31", end: "2027-01-01", rrule: "FREQ=MONTHLY;BYMONTHDAY=-1" }), "Conta · todo mês, no último dia");
    assert.equal(era({ tipo: "remedio" }), "Remédio · todo dia às 20:00");
    assert.equal(era({ tipo: "manutencao", rrule: undefined, start: "2026-12-05", end: "2026-12-06" }), "Manutenção · 05/12/2026");
    assert.equal(oQueEra(FESTA), "Evento · 10/01/2027 às 16:00");
  });

  it("lendo, a lista (apagada, apagado), vazia e sem resposta", async () => {
    const t = new Tela({ apagados: () => new Promise(() => {}) });
    t._openApagados();
    assert.equal(text(t._renderApagados()), "Apagados Carregando…");
    const v = (await aberta({ apagados: () => ["rotina", "conta", "manutencao", "remedio", "evento"].map((tipo) => ({ ...LIXO, tipo, id: tipo })) }))._renderApagados();
    assert.deepEqual(text(v).match(/apagad[oa] em 20\/12\/2026/g), ["apagada em 20/12/2026", "apagada em 20/12/2026", "apagada em 20/12/2026", "apagado em 20/12/2026", "apagado em 20/12/2026"]);
    assert.equal(text((await aberta({ apagados: () => [] }))._renderApagados()), "Apagados Nada apagado nos últimos 30 dias.");
    const s = await aberta({ apagados: () => { throw Object.assign(new Error("x"), { code: "unknown" }); } });
    assert.match(text(s._renderApagados()), /O CronologIA não respondeu\. Tentar de novo/);
    s.api = fakeApi({ apagados: () => [LIXO] });
    await click(s._renderApagados(), "Tentar de novo");
    assert.match(text(s._renderApagados()), /Tirar o lixo Rotina · todo dia às 20:00 · apagada em 20\/12\/2026 Trazer de volta/);
    // fechada antes de a resposta chegar: não mexe na janela seguinte
    let chega;
    const f = new Tela({ apagados: () => new Promise((r) => (chega = r)) });
    const abrindo = f._openApagados();
    f._openSheet("outra", { a: 1 });
    chega([LIXO]);
    await abrindo;
    assert.deepEqual(f._form, { a: 1 });
  });

  it("Trazer de volta: um toque por vez, os calendários lidos de novo, o aviso e a lista como ficou", async () => {
    let solta;
    const t = await aberta({ trazDeVolta: () => new Promise((r) => (solta = r)) });
    const foi = click(t._renderApagados(), "Trazer de volta: Tirar o lixo");
    const botoes = controls(t._renderApagados()).filter((c) => /^Trazer de volta:/.test(c.aria));
    assert.deepEqual(botoes.map((b) => [b.text, /\bdisabled/.test(b.attrs)]), [["Trazendo…", true], ["Trazer de volta", true]]);
    await click(t._renderApagados(), "Trazer de volta: Tirar o lixo");
    assert.equal(pedidos(t, "trazDeVolta").length, 1, "o segundo toque, enquanto traz, não pede de novo");
    solta(VOLTOU);
    await foi;
    assert.deepEqual([pedidos(t, "trazDeVolta"), t.lidos, t.toasts, t.haptics, t._form.busy], [[[["a1"], ""]], [CASA.id], ["De volta no calendário Casa"], ["success"], ""]);
    assert.equal(pedidos(t, "apagados").length, 2);
  });

  it("o que o aviso diz: já estava lá, vários, o que falhou, os dias que não ficaram como eram, sem conexão", async () => {
    const diz = async (r, ids = ["a1"]) => {
      const t = await aberta({ trazDeVolta: r instanceof Error ? r : () => ({ ...VOLTOU, ...r }) });
      await t._trazDeVolta(ids);
      return [t.toasts.at(-1), t.haptics.at(-1)];
    };
    assert.deepEqual(await diz({ haviam: 1 }), ["Já estava no calendário Casa", "success"]);
    assert.deepEqual(await diz({ voltaram: 3, haviam: 3 }), ["Já estavam no calendário Casa", "success"]);
    assert.deepEqual(await diz({ voltaram: 3, haviam: 1 }), ["3 de volta no calendário Casa", "success"]);
    assert.deepEqual(await diz({ voltaram: 2, cals: [CASA.id, SAUDE.id] }), ["2 de volta", "success"]);
    assert.deepEqual(await diz({ cals: ["calendar.novo"], calendario: "Novo" }), ["De volta no calendário Novo", "success"]);
    const falha = { nome: "Regar as plantas", erro: "O Home Assistant não respondeu." };
    assert.deepEqual(await diz({ voltaram: 0, falhas: [falha] }), ["O Home Assistant não respondeu.", "warning"]);
    assert.deepEqual(await diz({ falhas: [falha] }), ["De volta no calendário Casa, menos “Regar as plantas”: O Home Assistant não respondeu.", "success"]);
    assert.deepEqual(await diz({ falhas: [falha, falha] }), ["De volta no calendário Casa, menos 2 itens: O Home Assistant não respondeu.", "success"]);
    assert.match((await diz({ faltou: [{ nome: "Casa", eventos: 1, motivo: "dia_a_mais", quais: ["Tirar o lixo em 05/12/2026"] }] }))[0], /^De volta no calendário Casa\. .*Tirar o lixo em 05\/12\/2026/);
    assert.equal((await diz(new TypeError("Failed to fetch")))[0], "Sem conexão com o Home Assistant. Tente de novo.");
    assert.equal((await diz(Object.assign(new Error("Já voltou, ou passou dos 30 dias."), { code: "not_found" })))[0], "Não consegui trazer de volta: Já voltou, ou passou dos 30 dias.");
  });

  it("o calendário que não existe mais: a pessoa escolhe outro, na mesma janela", async () => {
    const t = await aberta();
    click(t._renderApagados(), "Trazer de volta: Festa da Carla");
    const v = t._renderApagados();
    assert.match(text(v), /^Trazer de volta O calendário Chácara não está mais aqui\. Escolha outro para “Festa da Carla”\. Calendário Casa Saúde Trazer de volta$/);
    assert.match(controls(v).find((c) => c.text === "Casa").attrs, /pick list on/);
    click(v, "Voltar");
    assert.match(text(t._renderApagados()), /^Apagados Tirar o lixo/);
    click(t._renderApagados(), "Trazer de volta: Festa da Carla");
    click(t._renderApagados(), "Saúde");
    t.api = fakeApi({ apagados: () => [LIXO], trazDeVolta: () => ({ ...VOLTOU, cals: [SAUDE.id] }) });
    await click(t._renderApagados(), "Trazer de volta");
    assert.deepEqual([pedidos(t, "trazDeVolta"), t.toasts], [[[["b2"], SAUDE.id]], ["De volta no calendário Saúde"]]);
    assert.match(text(t._renderApagados()), /^Apagados Tirar o lixo/);
    // não deu: continua no passo, com a escolha
    const f = await aberta({ trazDeVolta: () => ({ ...VOLTOU, voltaram: 0, cals: [], falhas: [{ nome: "Festa da Carla", erro: "O Home Assistant não respondeu." }] }) });
    click(f._renderApagados(), "Trazer de volta: Festa da Carla");
    await click(f._renderApagados(), "Trazer de volta");
    assert.deepEqual([f._form.escolhe.id, f._form.cal, f.toasts], ["b2", CASA.id, ["O Home Assistant não respondeu."]]);
    // nenhum calendário deixa criar
    const n = await aberta({}, []);
    click(n._renderApagados(), "Trazer de volta: Festa da Carla");
    assert.equal(n._sheet, "nocal");
  });
});

describe("o Desfazer de quem acabou de apagar", () => {
  it("traz de volta o que o servidor guardou, sem abrir a janela; sem nada guardado, não há Desfazer", async () => {
    const t = new Tela({ trazDeVolta: () => ({ ...VOLTOU, voltaram: 2 }) });
    assert.deepEqual([t._desfazApagar(), t._desfazApagar([]), t._desfazApagar([undefined, ""])], [null, null, null]);
    const d = t._desfazApagar(["a1", undefined, "b2"]);
    assert.equal(d.label, "Desfazer");
    await d.run();
    assert.deepEqual([pedidos(t, "trazDeVolta"), t.toasts, t._sheet, pedidos(t, "apagados").length], [[[["a1", "b2"], ""]], ["2 de volta no calendário Casa"], null, 0]);
  });
});

describe("as cópias antigas de rotinas no Google", () => {
  const C = [
    { key: `${CASA.id}|c1|2026-10-24`, cal: CASA.id, summary: "Regar as plantas", dia: "2026-10-24" },
    { key: `${CASA.id}|c2|2026-11-02`, cal: CASA.id, summary: "Trocar os lençóis", dia: "2026-11-02" },
  ];
  const com = (respostas = {}, lista = C, cals) => {
    const t = new Tela({ copias: () => lista, tirarCopias: () => ({ sairam: lista.length, faltam: 0, erro: "" }), ...respostas }, cals);
    t.ix = { copias: lista.map((x) => x.key) };
    return t;
  };
  const cartao = (t) => text(t._cartaoCopias());

  it("o cartão só aparece quando há alguma que dá para tirar", () => {
    const sem = new Tela();
    assert.deepEqual([cartao(sem), /Limpeza/.test(text(sem._renderDataPanel()))], ["", false]);
    assert.equal(cartao(com()), "Limpeza do Google 2 cópias antigas de rotinas no Google. Ver as cópias Tirar do Google");
    assert.match(cartao(com({}, C.slice(0, 1))), /1 cópia antiga de uma rotina no Google\./);
    assert.match(text(com()._renderDataPanel()), /Ver apagados Limpeza do Google .* Tirar do Google Importar/);
    // num calendário que não deixa apagar, elas só ficam escondidas
    assert.equal(cartao(com({}, C, [{ ...CASA, canDelete: false }])), "");
    // fora do Google, a frase não diz Google
    const outro = com();
    outro._entities = { [CASA.id]: { platform: "ms365_calendar" } };
    assert.equal(cartao(outro), "Limpeza do calendário 2 cópias antigas de rotinas no calendário. Ver as cópias Tirar do calendário");
  });

  it("Ver as cópias: o nome e o dia; o calendário, só quando há mais de um", async () => {
    const abre = async (t) => (await click(t._cartaoCopias(), "Ver as cópias"), text(t._renderCopias()));
    assert.equal(await abre(com()), "Cópias antigas Ficaram no Google quando a rotina mudou de dia. O app já esconde todas. Regar as plantas 24/10/2026 Trocar os lençóis 02/11/2026");
    assert.match(await abre(com({}, [C[0], { ...C[1], cal: SAUDE.id }])), /Regar as plantas 24\/10\/2026 · Casa Trocar os lençóis 02\/11\/2026 · Saúde$/);
    assert.equal(await abre(com({ copias: () => [] })), "Cópias antigas Nenhuma cópia antiga.");
    const f = com({ copias: () => { throw new TypeError("Failed to fetch"); } });
    assert.match(await abre(f), /Sem conexão com o Home Assistant\. Tentar de novo/);
    f.api = fakeApi({ copias: () => C });
    await click(f._renderCopias(), "Tentar de novo");
    assert.match(text(f._renderCopias()), /Regar as plantas/);
    const lendo = com({ copias: () => new Promise(() => {}) });
    lendo._openCopias();
    assert.equal(text(lendo._renderCopias()), "Cópias antigas Carregando…");
  });

  it("Tirar do Google: a confirmação diz quantas; depois, quantas saíram, e quantas faltam se parou no meio", async () => {
    const tira = async (r) => {
      const t = com(r === undefined ? {} : { tirarCopias: r instanceof Error ? r : () => r });
      click(t._cartaoCopias(), "Tirar do Google");
      const f = t._form;
      assert.deepEqual([t._sheet, f.title, f.label, f.danger], ["confirm", "Tirar 2 cópias do Google?", "Tirar do Google", true]);
      assert.equal(f.text, "As rotinas de verdade e o que já foi feito ficam como estão.");
      const indo = t._form.run();
      assert.equal(t._form.andando, "Tirando…");
      await indo;
      return [t.toasts.at(-1), t._sheet, pedidos(t, "tirarCopias")];
    };
    assert.deepEqual(await tira(), ["2 cópias saíram do Google", null, [[C.map((x) => x.key)]]]);
    assert.equal((await tira({ sairam: 1, faltam: 1, erro: "O Home Assistant não respondeu. Espere um pouco e tente de novo." }))[0], "1 cópia saiu e 1 falta. O Home Assistant não respondeu. Espere um pouco e tente de novo.");
    assert.equal((await tira({ sairam: 0, faltam: 0, erro: "" }))[0], "As cópias já saíram do Google");
    const [aviso, janela] = await tira(new TypeError("Failed to fetch"));
    assert.deepEqual([aviso, janela], ["Sem conexão com o Home Assistant. Tente de novo.", "confirm"]);
    // fechada no meio: o aviso vem, e a janela que a pessoa abriu fica
    let solta;
    const t = com({ tirarCopias: () => new Promise((r) => (solta = r)) });
    click(t._cartaoCopias(), "Tirar do Google");
    const indo = t._form.run();
    t._openSheet("outra", { a: 1 });
    solta({ sairam: 2, faltam: 0, erro: "" });
    await indo;
    assert.deepEqual([t._sheet, t._form, t.toasts], ["outra", { a: 1 }, ["2 cópias saíram do Google"]]);
  });
});
