// tests/ui: 1.232.0 (CR-R03), «Quanto resta do remédio» na tela (estoque-ui.js): o Tenho em casa do cadastro, a ficha, o Comprei mais e os
// Remédios acabando do Agora, no app inteiro com a MockApi da prévia. A casa é a inventada (Aurora, Davi e Mimi).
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
const { restaTexto, soQuantidade } = await import("../../frontend/src/estoque-ui.js");
const { agoraAtencao } = await import("../../frontend/src/models.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const t = (v) => text(v).replace(/\s+/g, " ").trim();
const OMEGA = { nome: "Ômega 3", quem: "Davi" };
const CALCIO = { nome: "Cálcio", quem: "Aurora" };

/** O app da prévia; `casa`, o que há em casa de cada remédio. */
async function abrir(casa = []) {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "o app abriu");
  await quando(app, () => (app._ix().meds || []).length, "o índice da casa");
  for (const e of casa) await app.api.estoqueSave(e);
  if (casa.length) await quando(app, () => (app._ix().estoque || []).length === casa.length, "o que há em casa");
  app._avisos = [];
  app._showToast = (msg, acao) => app._avisos.push(acao ? [msg, acao] : [msg]);
  return app;
}
async function quando(app, fn, o) {
  for (let i = 0; i < 200; i++) {
    if (fn()) return;
    await espera(10);
  }
  assert.fail(`não chegou: ${o}`);
}
const botao = (v, nome) => controls(v).find((c) => c.text === nome || c.aria === nome);
const campo = (v, nome) => controls(v).find((c) => c.aria === nome && /inputmode="decimal"/.test(c.attrs));
const escreve = (c, value) => {
  const target = { value };
  c.on.input({ target });
  return target.value;
};
const dose = (app, x) => app._ix().meds.find((m) => m.summary === x.nome);
/** O evento da ficha de um remédio da prévia. */
const ficha = (app, x) => {
  app._openIndexItem(dose(app, x));
  return app._form.ev;
};
/** A janela do Editar aberta num remédio da prévia. */
async function editar(app, x) {
  app._openKindForm({ ev: ficha(app, x) });
  await quando(app, () => app._sheet === "form", "o Editar");
  app._guardaAbriu();
  return app._form;
}

describe("as frases e o campo", () => {
  it("quanto há e quando acaba; com as doses que acabam antes, só o número", () => {
    assert.equal(restaTexto({ tem: 12, un: "comprimido", uns: "comprimidos", dias: 12 }), "12 comprimidos, acaba em 12 dias");
    assert.equal(restaTexto({ tem: 0, un: "gota", uns: "gotas", dias: 0 }), "0 gotas, acabou");
    assert.equal(restaTexto({ tem: 7.5, dias: null }), "7,5");
  });
  it("só entram números e uma vírgula; o ponto vira vírgula", () => {
    for (const [de, fica] of [["12", "12"], ["7.5", "7,5"], ["7,5,3", "7,53"], ["3 caixas", "3"], ["-4", "4"], ["", ""]]) {
      const target = { value: de };
      assert.equal(soQuantidade({ target }), fica);
      assert.equal(target.value, fica, de);
    }
  });
});

describe("o cadastro: Opções › Tenho em casa", () => {
  it("vem vazio; a dose que diz a quantidade não pergunta quanto sai", async () => {
    const app = await abrir();
    const f = await editar(app, OMEGA);
    assert.equal(t(app._renderEstoqueForm(f)), "Opções Tocar no silencioso Se ninguém marcar Tomei, o segundo aviso toca como um despertador. Tenho em casa O Agora avisa 5 dias antes de acabar. Cada dose tomada desconta daqui. Etiqueta de encostar Encoste o celular numa etiqueta NFC para marcar a dose. Ler agora");
    assert.equal(escreve(campo(app._renderEstoqueForm(f), "Tenho em casa"), "3x"), "3");
    assert.match(t(app._renderEstoqueForm(app._form)), /^Opções · 3 cápsulas em casa Tocar no silencioso .* Tenho em casa/);
    assert.equal(campo(app._renderEstoqueForm(app._form), "Sai a cada dose"), undefined);
    assert.match(t(app._renderEstoqueForm({ ...app._form, dose: "15 gotas" })), /1 ml tem cerca de 20 gotas\./);
  });
  it("1.235.0: o Tocar no silencioso: grava no remédio, a linha fechada diz, e some com os avisos desligados", async () => {
    const app = await abrir();
    const f = await editar(app, OMEGA);
    const chave = controls(app._renderEstoqueForm(f)).find((c) => c.aria === "Tocar no silencioso");
    chave.on.change({ target: { checked: true } });
    assert.equal(app._form.alto, true);
    assert.match(t(app._renderEstoqueForm(app._form)), /^Opções · Toca no silencioso Tocar/);
    assert.match(app._kindEvents(app._form)[0].description, /\nTocar no silencioso: sim/);
    app._setForm({ tem: "3" });
    assert.match(t(app._renderEstoqueForm(app._form)), /^Opções · Toca no silencioso, 3 cápsulas em casa Tocar/);
    assert.equal(app._soEstoque(app._form), false, "com a chave mudada, o remédio também muda na agenda");
    assert.doesNotMatch(t(app._renderEstoqueForm({ ...app._form, alert: false })), /Tocar no silencioso/, "sem o aviso no celular, não há o que tocar");
  });
  it("«50 mg» não diz quantos: aparece o Sai a cada dose, com 1, e só com o Tenho em casa preenchido", async () => {
    const app = await abrir();
    const f = { ...(await editar(app, OMEGA)), dose: "50 mg" };
    assert.equal(campo(app._renderEstoqueForm(f), "Sai a cada dose"), undefined);
    const c = campo(app._renderEstoqueForm({ ...f, tem: "4" }), "Sai a cada dose");
    assert.match(c.attrs, / value="1"/);
    escreve(c, "2");
    assert.equal(app._form.sai, "2");
  });
  it("o Editar mostra o que foi gravado, e o que passa do limite não salva", async () => {
    const app = await abrir([{ ...CALCIO, tem: 7.5 }]);
    const f = await editar(app, CALCIO);
    assert.match(campo(app._renderEstoqueForm(f), "Tenho em casa").attrs, / value="7,5"/);
    for (const [muda, re] of [[{ tem: "9999999" }, /^Tenho em casa: de 0 a 99\.999$/], [{ tem: "3", dose: "50 mg", sai: "0" }, /^Sai a cada dose: mais que 0, até 999$/]]) {
      app._setForm(muda);
      assert.match(app._estoqueErro(app._form), re);
      await app._saveKindForm();
      assert.match(app._avisos.at(-1)[0], re);
      assert.equal(app._sheet, "form", "a janela continua aberta");
    }
    assert.equal(app._estoqueErro({ kind: "rotina", tem: "xx" }), "");
    assert.equal(app._estoqueErro({ kind: "remedio", tem: null, sai: null }), "");
  });
  it("só o número mudou: grava sem mexer na agenda nem perguntar «só este dia?»", async () => {
    const app = await abrir();
    await editar(app, OMEGA);
    assert.equal(app._soEstoque(app._form), false, "sem mudança nenhuma");
    app._setForm({ tem: "3" });
    assert.equal(app._soEstoque(app._form), true);
    const mudou = [];
    app.api.updateEvent = async (...a) => mudou.push(a);
    await app._saveKindForm();
    assert.deepEqual(mudou, []);
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi"), "o número gravado");
    assert.equal(app._estoqueDe("ômega 3", "davi").tem, 3);
    assert.equal(app._avisos.at(-1)[0], "Remédio salvo");
    // com outra mudança junto, é o Salvar de sempre
    await editar(app, OMEGA);
    app._setForm({ tem: "9", notes: "com água" });
    assert.equal(app._soEstoque(app._form), false);
  });
  it("sem conseguir gravar, a frase diz o que faltou; sem o número, para de contar", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    const f = await editar(app, OMEGA);
    const salva = app.api.estoqueSave;
    app.api.estoqueSave = async () => {
      throw new Error("Sem espaço no disco.");
    };
    app._setForm({ tem: "8" });
    assert.match(await app._saveEstoqueFromForm({ ...f, tem: "8" }), /^Não consegui gravar quanto há em casa/);
    await app._saveKindForm();
    assert.match(app._avisos.at(-1)[0], /^Não consegui gravar quanto há em casa/);
    assert.equal(app._form.saving, false);
    app.api.estoqueSave = salva;
    app._setForm({ tem: "" });
    await app._saveKindForm();
    await quando(app, () => !app._estoqueDe("Ômega 3", "Davi"), "sem contar");
    // vazio de quem não conta: nada para gravar
    app.api.estoqueSave = async () => assert.fail("nada para gravar");
    assert.equal(await app._saveEstoqueFromForm({ kind: "remedio", title: "Ômega 3", who: "Davi", dose: "", tem: "", sai: null }), "");
    assert.equal(await app._saveEstoqueFromForm({ kind: "conta", tem: "3" }), "");
  });
  it("o Adicionar grava junto; «Só este dia» grava no remédio da série", async () => {
    const app = await abrir();
    app._openKindForm({ kind: "remedio" });
    app._setForm({ title: "Zinco", who: "Davi", dose: "20 mg", tem: "4", sai: "2" });
    await app._saveKindForm();
    await quando(app, () => app._estoqueDe("Zinco", "Davi"), "o Zinco");
    assert.deepEqual([app._estoqueDe("Zinco", "Davi").tem, app._estoqueDe("Zinco", "Davi").sai], [4, 2]);
    const serie = { raw: { summary: "Cálcio", description: "#remédio\nDose: 1 comprimido\nQuem toma: Aurora" }, title: "Cálcio forte", who: "Davi" };
    assert.deepEqual(app._estoqueDaSerie(serie), { nome: "Cálcio", quem: "Aurora" });
    assert.deepEqual(app._estoqueDaSerie({ title: "Avulso" }), { nome: "Avulso", quem: "" });
  });
});

describe("a ficha", () => {
  it("só de quem conta: quanto há, o Comprei mais e, acabando, o Pôr na lista", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    const e = ficha(app, OMEGA);
    assert.deepEqual(app._estoqueFato(e), ["package", "Em casa: 3 cápsulas, acaba em 2 dias"]);
    assert.match(t(app._renderKindFacts(e, "info")), /Em casa: 3 cápsulas, acaba em 2 dias/);
    assert.deepEqual(controls(app._renderEstoqueAcoes(e)).map((c) => [c.text, c.aria]), [["Pôr na lista", "Pôr na lista de compras: Ômega 3"], ["Comprei mais", "Comprei mais: Ômega 3"]]);
    app.api.compras = false;
    await app.api.estoqueSoma({ ...OMEGA, n: 0 });
    await quando(app, () => !app._ix().compras, "sem o EconomIA");
    assert.deepEqual(controls(app._renderEstoqueAcoes(e)).map((c) => c.text), ["Comprei mais"], "sem o EconomIA, sem o botão da lista");
    const outro = ficha(app, CALCIO);
    assert.equal(app._estoqueFato(outro), null);
    assert.equal(t(app._renderEstoqueAcoes(outro)), "");
  });
  it("com muito em casa, só o Comprei mais; o que está na lista continua com o botão que tira", async () => {
    const app = await abrir([{ ...OMEGA, tem: 80 }]);
    const e = ficha(app, OMEGA);
    assert.deepEqual(controls(app._renderEstoqueAcoes(e)).map((c) => c.text), ["Comprei mais"]);
    await app.api.estoqueLista({ nome: "Ômega 3", por: true });
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").na_lista, "na lista");
    assert.deepEqual(controls(app._renderEstoqueAcoes(e)).map((c) => c.text), ["Na lista", "Comprei mais"]);
  });
});

describe("o Comprei mais", () => {
  it("soma ao que há em casa, mostra com quantos fica, e o Desfazer tira", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    app._sheet = "comprei";
    app._form = { chave: app._estoqueDe("Ômega 3", "Davi").chave, ...OMEGA, n: "" };
    app._closeSheet = () => (app._sheet = null);
    const pediu = [];
    app._recusar = (c) => pediu.push(c);
    assert.match(t(app._renderCompreiSheet()), /Comprei mais .*Ômega 3 de Davi: 3 cápsulas em casa Salvar/);
    await app._saveComprei();
    assert.deepEqual([app._avisos.at(-1)[0], pediu], ["Escreva quantos você comprou", ["n"]]);
    const c = controls(app._renderCompreiSheet()).find((x) => /inputmode="decimal"/.test(x.attrs));
    assert.equal(escreve(c, "60 un"), "60");
    assert.match(t(app._renderCompreiSheet()), /Ômega 3 de Davi: fica com 63 cápsulas/);
    await app._saveComprei();
    assert.equal(app._sheet, null);
    const [msg, desfaz] = app._avisos.at(-1);
    assert.deepEqual([msg, desfaz.label], ["Ômega 3: 63 cápsulas em casa", "Desfazer"]);
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").tem === 63, "63 em casa");
    await desfaz.run();
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").tem === 3, "de volta a 3");
  });
  it("o que não deu: a janela continua com o número; salvando, o segundo toque não soma de novo", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    app._sheet = "comprei";
    app._form = { chave: "x|y", nome: "Ômega 3", quem: "", n: "10", saving: true };
    app.api.estoqueSoma = async () => assert.fail("não soma duas vezes");
    await app._saveComprei();
    assert.match(t(app._renderCompreiSheet()), /Ômega 3: fica com 10 Salvando…/, "o remédio que saiu da conta com a janela aberta");
    app._form = { ...app._form, saving: false };
    app.api.estoqueSoma = async () => {
      throw new Error("Sem conexão com o CronologIA.");
    };
    await app._saveComprei();
    assert.match(app._avisos.at(-1)[0], /^Não consegui gravar/);
    assert.deepEqual([app._sheet, app._form.n, app._form.saving], ["comprei", "10", false]);
  });
});

describe("os Remédios acabando no Agora", () => {
  it("uma linha por remédio, com os dois botões; o toque no nome abre a ficha", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }, { ...CALCIO, tem: 0 }]);
    const v = app._renderAcabando(true);
    assert.equal(t(v), "Remédios acabando Cálcio Acabou · Aurora Pôr na lista Comprei mais Ômega 3 Acaba em 2 dias · 3 cápsulas · Davi Pôr na lista Comprei mais");
    assert.match(t(app._renderMedsPanel(new Date())), /Remédios de hoje .*Remédios acabando Cálcio Acabou/);
    const abriu = [];
    app._openIndexItem = (x) => abriu.push(x.summary);
    controls(v)[0].on.click();
    app._abreEstoque({ chave: "não|existe" });
    assert.deepEqual(abriu, ["Cálcio"]);
    const janelas = [];
    app._openSubSheet = (...a) => janelas.push(a);
    botao(v, "Comprei mais: Cálcio").on.click();
    assert.deepEqual(janelas, [["comprei", { chave: app._estoqueDe("Cálcio", "Aurora").chave, nome: "Cálcio", quem: "Aurora", n: "" }]]);
  });
  it("Pôr na lista: o aviso é o do EconomIA; o mesmo botão tira, e o Desfazer volta", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    const antes = app._agoraAtencao();
    await botao(app._renderAcabando(true), "Pôr na lista de compras: Ômega 3").on.click();
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").na_lista, "na lista");
    const [msg, desfaz] = app._avisos.at(-1);
    assert.deepEqual([msg, desfaz.label], ["Ômega 3 na lista Semanal.", "Desfazer"]);
    assert.equal(app._agoraAtencao(), antes - 1, "na lista de compras, não pede mais nada");
    const b = botao(app._renderAcabando(true), "Tirar da lista de compras: Ômega 3");
    assert.match(b.attrs, /aria-pressed="true"/);
    assert.equal(b.text, "Na lista");
    await desfaz.run();
    await quando(app, () => !app._estoqueDe("Ômega 3", "Davi").na_lista, "fora da lista");
    assert.equal(app._avisos.at(-1).length, 1, "o aviso do Desfazer não tem outro Desfazer");
    // sem a frase do EconomIA, a daqui; e o que não deu
    const pedidos = [];
    app.api.estoqueLista = async (p) => (pedidos.push(p), { na_lista: p.por });
    await app._naLista(app._estoqueDe("Ômega 3", "Davi"), true);
    await app._naLista(app._estoqueDe("Ômega 3", "Davi"), false);
    // 1.232.4: o Desfazer do Tirar diz que é um Desfazer: o item volta como era
    const avisos = app._avisos.length;
    await app._avisos.at(-1)[1].run();
    app._avisos.length = avisos;
    assert.deepEqual(pedidos, [{ nome: "Ômega 3", por: true }, { nome: "Ômega 3", por: false }, { nome: "Ômega 3", por: true, desfazer: true }]);
    app.api.estoqueLista = async () => {
      throw new Error("O EconomIA não respondeu.");
    };
    await app._naLista(app._estoqueDe("Ômega 3", "Davi"), true);
    await app._naLista(app._estoqueDe("Ômega 3", "Davi"), false);
    assert.deepEqual(app._avisos.slice(-4).map((x) => x[0].split(":")[0] + (x[0].includes(": na") ? " na" : x[0].includes(": saiu") ? " saiu" : "")), ["Ômega 3 na", "Ômega 3 saiu", "Não consegui pôr na lista", "Não consegui tirar da lista"]);
    // um pedido por vez
    app._naListaIndo = "x";
    app.api.estoqueLista = async () => assert.fail("espera o outro pedido");
    await app._naLista(app._estoqueDe("Ômega 3", "Davi"), true);
  });
  it("no dia sem dose nenhuma, o cartão aparece só com o que acaba; na Tela cheia e sem nada acabando, não", async () => {
    const app = await abrir([{ ...OMEGA, tem: 1 }]);
    const ix = app._ix();
    app._ix = () => ({ ...ix, meds: [] });
    assert.match(t(app._renderMedsPanel(new Date())), /^Remédios acabando Ômega 3/);
    app._fullOn = () => true;
    assert.deepEqual(app._acabando(), []);
    delete app._fullOn;
    app._ix = () => ({ ...ix, meds: [], estoque: [] });
    assert.equal(t(app._renderMedsPanel(new Date())), "");
    app._ix = () => ({});
    assert.deepEqual([app._acabando(), app._estoqueDe("", "")], [[], null]);
  });
  it("conta no número vermelho, menos o que já está na lista", () => {
    assert.equal(agoraAtencao({ acabando: [{ na_lista: false }, { na_lista: true }, {}] }), 2);
  });
});

describe("a dose que sai da caixa, na prévia", () => {
  it("o Tomei tira, o Desfazer devolve", async () => {
    const app = await abrir([{ ...OMEGA, tem: 3 }]);
    const m = dose(app, OMEGA);
    await app.api.setCheck(m.key, true, "remedio", "Davi");
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").tem === 1, "2 cápsulas a menos");
    await app.api.setCheck(m.key, false, "remedio", "Davi");
    await quando(app, () => app._estoqueDe("Ômega 3", "Davi").tem === 3, "de volta");
  });
});
