// CronologIA 1.219.0, o Outro em toda escolha de tempo (o dono: "todos esses casos deve ter uma opção 'Outros' para que a
// pessoa tenha a liberdade total de indicar a cada quantos dias ela quer fazer/ quantas horas"; "filtros por data também
// precisam de um Outro"): o botão, a linha com o número e a unidade, o que grava na hora (o placar, o Avisar de novo), as
// datas de um período, o Repete do compromisso e o período do Exportar. Tudo inventado.
import { registerHooks } from "node:module";
import { describe, it, mock, beforeEach, afterEach } from "node:test";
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
const { render, click, fire, controls, text } = await import("../_lit.mjs");
const { nothing } = await import("../../frontend/vendor/lit-all.min.js");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const { quanto, vale, faixa, outroBotao, outroLinha, outroNaHora, outroFecha, outroSai, ateDe, datasTexto, datasLinha } = await import("../../frontend/src/outro.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const NUMERO = "De quanto em quanto tempo";
const escreve = (view, value, rotulo = NUMERO) => fire(view, rotulo, "input", { target: { value } });
const sai = (view, rotulo = NUMERO) => fire(view, rotulo, "change");
/** Os botões marcados, pelo texto. */
const marcados = (view) => controls(view).filter((c) => /aria-(checked|pressed)="true"/.test(c.attrs)).map((c) => c.text);

describe("o Outro: o número e a unidade", () => {
  it("quanto: uma e várias; com o número apagado, as reticências", () => {
    assert.deepEqual(
      [{ n: 10, unit: "dias" }, { n: 1, unit: "meses" }, { n: "1", unit: "horas" }, { n: 0, unit: "minutos" }, { n: "", unit: "dias" }].map(quanto),
      ["10 dias", "1 mês", "1 hora", "0 minutos", "… dias"],
    );
  });

  it("vale: um número inteiro, dentro da faixa da unidade", () => {
    const max = { dias: 365, semanas: 52 };
    for (const [n, unit, sim] of [[1, "dias", true], ["365", "dias", true], [366, "dias", false], [0, "dias", false], ["", "dias", false], ["1.5", "dias", false], [-2, "dias", false], ["52", "semanas", true], [53, "semanas", false], [3, "meses", false]])
      assert.equal(vale({ n, unit }, max), sim, `${n} ${unit}`);
    assert.equal(vale({ n: 3, unit: "dias" }, max, 5), false, "o mínimo");
    assert.equal(faixa({ n: "", unit: "dias" }, max), "De 1 a 365 dias");
    assert.equal(faixa({ n: "", unit: "semanas" }, max, 2), "De 2 a 52 semanas");
  });

  it("o botão: o lápis e «Outro»; marcado, leva o escolhido, que o campo fechado mostra no lugar de «Outro»", () => {
    let abriu = 0;
    const barra = outroBotao({ seg: true, on: true, dito: "10 dias", abre: () => abriu++ });
    assert.match(render(barra).html, /^<button type="button" class="on" role="radio" aria-checked="true" data-valor="10 dias"/);
    click(barra, "Outro");
    assert.equal(abriu, 1);
    const pick = render(outroBotao({ on: false, dito: "10 dias", abre() {} })).html;
    assert.match(pick, /^<button type="button" class="pick " aria-pressed="false" data-valor=""/, "solto, sem o valor");
    assert.match(pick, /<svg class="i"[\s\S]*<span>Outro<\/span>/);
    assert.match(render(outroBotao({ on: true, abre() {} })).html, /class="pick on" aria-pressed="true" data-valor=""/, "marcado, com o número pela metade");
  });

  it("a linha: «A cada [10] dias semanas meses»; o número só com algarismos, e a mudança chega inteira", () => {
    const vistos = [];
    const linha = (e, o = {}) => outroLinha({ e, max: { dias: 365, semanas: 52, meses: 24 }, antes: "A cada", rotulo: NUMERO, muda: (x) => vistos.push(x), ...o });
    const v = linha({ n: 10, unit: "dias" });
    assert.equal(text(v), "A cada dias semanas meses");
    const h = render(v).html;
    assert.match(h, /^<div class="time-row outro-row" data-do-outro>/);
    assert.match(h, /inputmode="numeric" maxlength="3" class="num-input" aria-label="De quanto em quanto tempo" aria-invalid="false" value="10"/);
    assert.doesNotMatch(h, /type="number"|outro-faixa/);
    assert.deepEqual(marcados(v), ["dias"]);
    escreve(v, "1a2");
    click(v, "semanas");
    assert.deepEqual(vistos, [{ n: "12", unit: "dias" }, { n: 10, unit: "semanas" }]);
    sai(v); // sem o que gravar ao sair: nada
    const fora = linha({ n: 60, unit: "semanas" });
    assert.equal(text(fora), "A cada dias semanas meses De 1 a 52 semanas.");
    assert.match(render(fora).html, /aria-invalid="true"[\s\S]*class="field-hint outro-faixa" role="status"/);
  });

  it("com uma unidade só, ela é o texto ao lado do número", () => {
    const linha = (n, o) => text(outroLinha({ e: { n, unit: "dias" }, max: { dias: 365 }, rotulo: "Dias antes da data", muda() {}, ...o }));
    assert.equal(linha(45, { depois: "antes" }), "dias antes");
    assert.equal(linha(1, { depois: "antes" }), "dia antes");
    assert.equal(linha(3, { antes: "Depois de" }), "Depois de dias");
  });

  it("os minutos e as horas com o relógio; os dias em diante com o calendário", () => {
    const h = (max) => render(outroLinha({ e: { n: 1, unit: Object.keys(max)[0] }, max, rotulo: "x", muda() {} })).html.match(/<path[^>]*>|<circle[^>]*>|<svg\/>/g) || [];
    assert.equal(h({ minutos: 720, horas: 12 }).length, h({ dias: 365, semanas: 52 }).length, "um ícone em cada unidade");
  });
});

describe("o Outro que grava na hora (as configurações)", () => {
  beforeEach(() => mock.timers.enable({ apis: ["setTimeout"] }));
  afterEach(() => mock.timers.reset());

  /** Uma tela com um Outro: o que ela gravou, e v() como ela está. */
  const tela = (o = {}) => {
    const host = { gravou: [], pintou: 0, requestUpdate: () => host.pintou++ };
    const v = (agora = {}) =>
      outroNaHora(host, "placar", { seg: true, pronta: true, atual: { n: 7, unit: "dias" }, max: { dias: 365, semanas: 52 }, antes: "A cada", rotulo: NUMERO, base: "2026-12-14", grava: (e, base) => host.gravou.push([e, base]), ...o, ...agora });
    return { host, v };
  };

  it("abre com o que estava guardado, sem gravar; o número grava um instante depois da última tecla, uma vez só", () => {
    const { host, v } = tela();
    assert.deepEqual([v().on, v().linha], [false, nothing]);
    click(v().botao, "Outro");
    assert.equal(v().on, true);
    assert.match(render(v().linha).html, /value="7"/);
    assert.match(render(v().botao).html, /data-valor="7 dias"/);
    click(v().botao, "Outro"); // de novo: continua aberto
    mock.timers.tick(5000);
    assert.deepEqual(host.gravou, [], "abrir não muda nada");
    escreve(v().linha, "1");
    mock.timers.tick(500);
    escreve(v().linha, "10");
    mock.timers.tick(699);
    assert.deepEqual(host.gravou, [], "o 1 do caminho não grava");
    mock.timers.tick(1);
    assert.deepEqual(host.gravou, [[{ n: 10, unit: "dias" }, "2026-12-14"]]);
    sai(v().linha);
    mock.timers.tick(5000);
    assert.equal(host.gravou.length, 1, "o mesmo número não grava de novo");
    assert.ok(host.pintou > 0);
  });

  it("a base é a de quando ele abriu, também depois de gravar (o placar conta do começo do período que estava aberto)", () => {
    const { host, v } = tela();
    click(v().botao, "Outro");
    escreve(v().linha, "10");
    mock.timers.tick(700);
    escreve(v({ base: "2026-12-20" }).linha, "12");
    mock.timers.tick(700);
    assert.deepEqual(host.gravou.map(([e, base]) => [e.n, base]), [[10, "2026-12-14"], [12, "2026-12-14"]]);
  });

  it("trocar a unidade ou sair do número grava na hora", () => {
    const { host, v } = tela();
    click(v().botao, "Outro");
    escreve(v().linha, "2");
    click(v().linha, "semanas");
    assert.deepEqual(host.gravou.map(([e]) => quanto(e)), ["2 semanas"], "o 2 dias do caminho não");
    escreve(v().linha, "3");
    sai(v().linha);
    assert.deepEqual(host.gravou.map(([e]) => quanto(e)), ["2 semanas", "3 semanas"]);
    mock.timers.tick(5000);
    assert.equal(host.gravou.length, 2);
  });

  it("o que não vale fica na tela, com a faixa, e nada grava", () => {
    const { host, v } = tela();
    click(v().botao, "Outro");
    for (const n of ["", "0", "999"]) {
      escreve(v().linha, n);
      mock.timers.tick(700);
      sai(v().linha);
      assert.match(text(v().linha), /De 1 a 365 dias\.$/, `«${n}»`);
      assert.match(render(v().botao).html, /data-valor=""/, "o fechado não diz um número que não vale");
    }
    assert.deepEqual(host.gravou, []);
  });

  it("com o Não guardado, abre com o do começo e já grava", () => {
    const { host, v } = tela({ atual: null, inicio: { n: 45, unit: "minutos" }, max: { minutos: 720, horas: 12 } });
    click(v().botao, "Outro");
    assert.deepEqual(host.gravou, [[{ n: 45, unit: "minutos" }, "2026-12-14"]]);
  });

  it("um guardado fora das prontas abre marcado, e sair do número sem mexer não grava", () => {
    const { host, v } = tela({ pronta: false, atual: { n: 10, unit: "dias" }, dito: (e) => `A cada ${quanto(e)}` });
    assert.equal(v().on, true);
    assert.match(render(v().botao).html, /data-valor="A cada 10 dias"/);
    sai(v().linha);
    click(v().botao, "Outro");
    assert.deepEqual(host.gravou, []);
  });

  it("outroFecha: uma das prontas fecha o Outro, e o número que ia gravar não grava", () => {
    const { host, v } = tela();
    click(v().botao, "Outro");
    escreve(v().linha, "10");
    outroFecha(host, "placar");
    mock.timers.tick(5000);
    assert.deepEqual([v().on, host.gravou], [false, []]);
    const outra = { requestUpdate() {} };
    outroFecha(outra, "placar"); // sem nenhum aberto: nada
    assert.deepEqual(outra._outros, {});
  });

  it("outroSai: ao sair da tela, o que a pessoa acabou de escrever grava, e na volta ele abre com o guardado", () => {
    const { host, v } = tela();
    outroSai(host); // nenhum aberto
    click(v().botao, "Outro");
    escreve(v().linha, "10");
    outroSai(host);
    assert.deepEqual(host.gravou.map(([e]) => quanto(e)), ["10 dias"]);
    mock.timers.tick(5000);
    assert.equal(host.gravou.length, 1);
    assert.equal(v().on, false);
  });
});

describe("o Outro de um período: De e Até", () => {
  beforeEach(() => mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 23, 12).getTime() }));
  afterEach(() => mock.timers.reset());

  it("o Até acompanha o De: nunca antes dele nem depois do limite", () => {
    assert.equal(ateDe("2026-12-01", "2026-12-10", 365), "2026-12-10");
    assert.equal(ateDe("2026-12-20", "2026-12-10", 365), "2026-12-20");
    assert.equal(ateDe("2026-12-20", "", 365), "2026-12-20");
    assert.equal(ateDe("2026-01-01", "2027-12-10", 365), "2027-01-01");
  });

  it("as datas por extenso, curtas; com o ano, quando não é o de agora", () => {
    assert.equal(datasTexto("2026-12-01", "2026-12-15"), "1 a 15 de dez");
    assert.equal(datasTexto("2026-12-01", "2026-12-31"), "Dezembro");
    assert.equal(datasTexto("2026-11-20", "2026-12-05"), "20 nov a 5 dez");
    assert.equal(datasTexto("2026-12-05", "2026-12-05"), "5 de dez");
    assert.equal(datasTexto("2025-12-23", "2026-01-05"), "23 dez 2025 a 5 jan");
    assert.equal(datasTexto("2025-12-05", "2025-12-05"), "5 dez 2025");
  });

  it("o De empurra o Até; o Até vai do De ao limite; no limite, a frase", () => {
    const vistos = [];
    const linha = (de, ate) => datasLinha({ de, ate, max: 365, limite: "Até 1 ano por vez.", semana: 0, bid: "rel", muda: (d) => vistos.push(d) });
    const v = linha("2026-12-01", "2026-12-10");
    const [de, ate] = controls(v).filter((c) => c.tag === "date-pick");
    assert.match(de.attrs, /bid="rel-de"/);
    assert.match(ate.attrs, /min="2026-12-01" max="2027-12-01" weekStart="0" bid="rel-ate"/);
    de.on.pick({ detail: { value: "2026-12-20" } });
    ate.on.pick({ detail: { value: "2026-12-31" } });
    de.on.pick({ detail: { value: "" } });
    ate.on.pick({ detail: { value: "" } });
    assert.deepEqual(vistos, [{ de: "2026-12-20", ate: "2026-12-20" }, { de: "2026-12-01", ate: "2026-12-31" }], "uma data vazia não muda nada");
    assert.equal(text(v), "De Até");
    assert.equal(text(linha("2026-12-01", "2027-12-01")), "De Até Até 1 ano por vez.");
  });
});

/** O app inteiro, com a MockApi da prévia. */
async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  return app;
}

describe("o Repete do compromisso com o Outro", () => {
  const REPETE = "De quanto em quanto tempo se repete";
  // 1.235.0: o Avisar antes também tem o seu Outro; o do Repete é o da barra
  const outroDoRepete = (app) => controls(app._renderFormSheet()).find((c) => c.text === "Outro" && /role="radio"/.test(c.attrs)).on.click();
  const repetir = (app) => /<div class="seg seg-grid rep-seg"[\s\S]*?<\/div>/.exec(render(app._renderFormSheet()).html)[0];

  it("abre com a unidade da que estava, guarda os dias da semana e volta a uma pronta sem o «a cada»", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    const v = () => app._renderFormSheet();
    outroDoRepete(app);
    assert.deepEqual([app._form.cada, app._form.repeat, app._form.rrule], [{ n: 2, unit: "semanas" }, "WEEKLY", "FREQ=WEEKLY;INTERVAL=2"], "do Não: a cada 2 semanas");
    assert.match(repetir(app), /class="on" role="radio" aria-checked="true" data-valor=""[\s\S]*<span>Outro<\/span>/);
    assert.match(text(v()), /Repete · A cada 2 semanas Não Todo dia Toda semana Todo mês Todo ano Outro A cada dias semanas meses anos/);
    outroDoRepete(app); // já aberto: fica como está
    // os dias da semana, com o a cada 2
    const dom = controls(v()).find((c) => c.aria === "ter" || c.aria === "Ter" || /^T Terça$/.test(c.text));
    dom.on.click();
    assert.match(app._form.rrule, /^FREQ=WEEKLY;INTERVAL=2;BYDAY=/);
    const dias = /BYDAY=[^;]*/.exec(app._form.rrule)[0];
    escreve(v(), "3", REPETE);
    assert.equal(app._form.rrule, `FREQ=WEEKLY;INTERVAL=3;${dias}`, "os dias ficam");
    // um número que não vale: a regra de antes fica, e o Salvar recusa
    escreve(v(), "99", REPETE);
    assert.equal(app._form.rrule, `FREQ=WEEKLY;INTERVAL=3;${dias}`);
    assert.match(text(v()), /De 1 a 52 semanas\./);
    assert.throws(() => app._eventFromForm({ ...app._form, title: "Jantar" }), /^Error: Repete a cada: de 1 a 52 semanas$/);
    escreve(v(), "2", REPETE);
    click(v(), "Toda semana");
    assert.deepEqual([app._form.cada, app._form.repeat, app._form.rrule], [null, "WEEKLY", `FREQ=WEEKLY;${dias}`]);
    // de outra pronta, a unidade dela
    click(v(), "Todo mês");
    outroDoRepete(app);
    assert.deepEqual([app._form.cada, app._form.repeat, app._form.rrule], [{ n: 2, unit: "meses" }, "MONTHLY", "FREQ=MONTHLY;INTERVAL=2"], "os dias da semana saem com a unidade");
    const ev = app._eventFromForm({ ...app._form, title: "Jantar" });
    assert.equal(ev.rrule, "FREQ=MONTHLY;INTERVAL=2");
  });

  it("1.221.0: do dia 29 em diante, o último dia nos meses curtos, e a janela diz", async () => {
    const app = await novoApp();
    const FIM31 = ";BYMONTHDAY=28,29,30,31;BYSETPOS=-1";
    const salva = (muda = {}) => app._eventFromForm({ ...app._form, title: "Fechamento", ...muda }).rrule;
    app._openForm({ date: new Date(2026, 11, 31) });
    await espera(0);
    assert.equal(salva(), undefined);
    click(app._renderFormSheet(), "Todo mês");
    assert.equal(salva(), `FREQ=MONTHLY${FIM31}`);
    assert.match(text(app._renderFormSheet()), /Outro Nos meses curtos, no último dia\./);
    click(app._renderFormSheet(), "Todo ano");
    assert.equal(salva(), "FREQ=YEARLY");
    assert.doesNotMatch(text(app._renderFormSheet()), /meses curtos/);
    // a vez de 28 de fevereiro de um compromisso do dia 31: abre no Todo mês e continua dele; noutra data, é do dia novo
    app._openForm({ ev: toEvent("calendar.casa", { start: "2027-02-28", end: "2027-03-01", summary: "Fechamento", uid: "f", recurrence_id: "20270228", rrule: `FREQ=MONTHLY${FIM31}` }) });
    await espera(0);
    assert.deepEqual([app._form.repeat, app._form.cada, salva()], ["MONTHLY", null, `FREQ=MONTHLY${FIM31}`]);
    assert.equal(salva(app._repeteCada(app._form, { n: 2, unit: "meses" })), `FREQ=MONTHLY;INTERVAL=2${FIM31}`);
    assert.equal(salva({ date: "2027-03-10" }), "FREQ=MONTHLY");
    assert.equal(app._form.raw.rrule, `FREQ=MONTHLY${FIM31}`, "o de antes, que vai com o pedido");
  });

  it("um «a cada 1» é a pronta da unidade; o fim da repetição fica", async () => {
    const app = await novoApp();
    const f = { rrule: "FREQ=DAILY;UNTIL=20270131", repeat: "DAILY" };
    assert.deepEqual(app._repeteCada(f, { n: "1", unit: "meses" }), { cada: { n: "1", unit: "meses" }, repeat: "MONTHLY", rrule: "FREQ=MONTHLY;UNTIL=20270131" });
    assert.deepEqual(app._repeteCada(f, { n: "", unit: "dias" }), { cada: { n: "", unit: "dias" }, repeat: "DAILY", rrule: "FREQ=DAILY;UNTIL=20270131" });
    assert.deepEqual(app._repetePronta({ rrule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", repeat: "WEEKLY" }, "WEEKLY"), { repeat: "WEEKLY", cada: null, rrule: "FREQ=WEEKLY;BYDAY=MO" });
    assert.deepEqual(app._repetePronta({ rrule: "FREQ=WEEKLY;INTERVAL=2", repeat: "WEEKLY" }, ""), { repeat: "", cada: null }, "de outra unidade, a regra não muda aqui");
    assert.deepEqual(app._repetePronta({ rrule: "FREQ=WEEKLY", repeat: "WEEKLY" }, "WEEKLY"), { repeat: "WEEKLY", cada: null });
  });

  it("com o número fora da faixa, a frase da regra some: ela diria a de antes", async () => {
    const app = await novoApp();
    app._openForm({ date: new Date(2026, 11, 20) });
    await espera(0);
    const v = () => text(app._renderFormSheet());
    click(app._renderFormSheet(), "Toda semana");
    assert.match(v(), /Toda semana \(/, "o Toda semana diz os dias");
    outroDoRepete(app);
    assert.match(v(), /A cada 2 semanas \(/, "o Outro das semanas, também");
    for (const n of ["", "0", "99"]) {
      escreve(app._renderFormSheet(), n, REPETE);
      assert.match(v(), /De 1 a 52 semanas\./, `«${n}»`);
      assert.doesNotMatch(v(), /Toda semana \(|A cada \d+ semanas \(/, `«${n}»: sem a frase da regra de antes`);
    }
    // das outras unidades: a frase só aparece quando diz mais do que os botões (o fim da repetição)
    app._setForm({ cada: { n: "3", unit: "dias" }, repeat: "DAILY", rrule: "FREQ=DAILY;INTERVAL=3;UNTIL=20270131" });
    assert.match(v(), /até 31/, "com o fim, a frase");
    escreve(app._renderFormSheet(), "999", REPETE);
    assert.doesNotMatch(v(), /até 31/);
    escreve(app._renderFormSheet(), "4", REPETE);
    assert.match(v(), /até 31/);
  });
});

describe("as janelas: o nome primeiro e sempre aberto, as chaves em Opções", () => {
  // o dono: "os nomes principais de algo nunca podem ser retraidos, pois eles são o minimo básico"; "deixar o nome por
  // primeiro"; "pular feriado deve ser retraivel, colocar em um retraivel Opções no final da tela"
  it("em cada tipo, o nome vem antes do Trazer de mensagem ou foto; o Pular feriados é da rotina, no último campo", async () => {
    const app = await novoApp();
    app._ai = { ...app._ai, ready: true, images: true };
    const janelas = { evento: () => app._openForm({ date: new Date(2026, 11, 20) }), tarefa: () => app._openTodoForm() };
    for (const kind of ["remedio", "conta", "rotina", "manutencao"]) janelas[kind] = () => app._openKindForm({ kind });
    for (const [tipo, abre] of Object.entries(janelas)) {
      abre();
      await espera(0);
      const h = render(app.render()).html;
      const nome = h.indexOf("ev-title-input"), trazer = h.indexOf("Trazer de mensagem ou foto");
      assert.ok(nome > 0 && trazer > nome, `${tipo}: o nome primeiro (${nome}, ${trazer})`);
      assert.equal(/data-f="opcoes"/.test(h), ["rotina", "remedio"].includes(tipo), `${tipo}: o Opções (1.232.0: o Tenho em casa do remédio)`);
      assert.equal(/Informações médicas/.test(h), tipo === "remedio", `${tipo}: as Informações médicas são do remédio`);
      if (tipo === "rotina") {
        const janela = h.slice(h.indexOf("ev-title-input"), h.indexOf("sheet-actions", h.indexOf("ev-title-input")));
        const campos = janela.split(/<(?:div|label) class="field/).slice(1);
        assert.match(campos.at(-1), /data-f="opcoes"[\s\S]*Opções[\s\S]*aria-label="Pular feriados"/, "o último campo da janela");
      }
      await app._closeSheet();
    }
  });

  it("sem a chave Feriados das Configurações, o Opções da rotina só tem a etiqueta (1.236.0)", async () => {
    const app = await novoApp();
    app._saveAppPrefs({ feriados: false });
    app._openKindForm({ kind: "rotina" });
    await espera(0);
    const { html } = render(app.render());
    assert.match(html, /data-f="opcoes"[\s\S]*Etiqueta de encostar/);
    assert.doesNotMatch(html, /Pular feriados/);
  });
});

describe("o período do Exportar agenda com o Outro", () => {
  it("abre com as datas do que estava marcado e vai do De ao fim do Até", async () => {
    const app = await novoApp();
    app._openExport();
    const v = () => app._renderExportSheet();
    assert.match(text(v()), /Próximos 3 meses Próximos 12 meses Do ano passado ao ano que vem Outro O que se repete vai uma vez só, com a repetição\./);
    click(v(), "Próximos 3 meses");
    const [a, b] = app._exportRange("3m");
    click(v(), "Outro");
    const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const fim = new Date(b.getFullYear(), b.getMonth(), b.getDate() - 1);
    assert.deepEqual([app._form.range, app._form.de, app._form.ate], ["outro", ymd(a), ymd(fim)]);
    assert.match(render(v()).html, /data-valor="[^"]+"[\s\S]*<span>Outro<\/span>[\s\S]*class="per-datas" data-do-outro/);
    click(v(), "Outro"); // já aberto: as datas ficam
    controls(v()).filter((c) => c.tag === "date-pick")[0].on.pick({ detail: { value: "2026-01-01" } });
    controls(v()).filter((c) => c.tag === "date-pick")[1].on.pick({ detail: { value: "2026-06-30" } });
    assert.deepEqual(app._exportRange(app._form.range, app._form).map(ymd), ["2026-01-01", "2026-07-01"], "o último dia inteiro");
    click(v(), "Do ano passado ao ano que vem");
    assert.doesNotMatch(render(v()).html, /per-datas/);
  });
});
