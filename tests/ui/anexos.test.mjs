// tests/ui: CronologIA 1.193.0 (os Anexos, o dono: «Pode fazer conforme todas suas sugestões»): a seção Anexos na janela
// da conta, da manutenção e do remédio (e nada na rotina e no evento), no Editar e no Adicionar (os escolhidos vão depois
// de salvar), Baixar, Apagar com a confirmação, Ler com a IA (só com o Usar IA; as sugestões marcadas uma a uma, sem as
// observações), Mandar ao Gemini Notebook (só com o CorrerIA conectado; a receita só com a chave de Opções), o comprovante
// do Paguei e a chave de Opções › Anexos. Dados de uma casa inventada (Ana, Beto); arquivos de poucos bytes feitos aqui.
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
const { render, text, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toEvent } = await import("../../frontend/src/events.js");
const { chaveDaVez, tamanhoTexto, formatoDe, notebookTexto, arquivoRecusado, sugestoesDe, ROTULOS } = await import("../../frontend/src/anexos-ui.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const pdf = (nome = "boleto.pdf") => new File([Buffer.from("%PDF-1.4\n%%EOF\n")], nome, { type: "application/pdf" });
const foto = (nome = "foto.jpg") => new File([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])], nome, { type: "image/jpeg" });
const escolher = (...files) => ({ target: { files, value: "x" } });

async function novoApp() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  app.toasts = [];
  const toast = app._showToast.bind(app);
  app._showToast = (t, a) => (app.toasts.push(t), toast(t, a));
  return app;
}
const CONTA = toEvent("calendar.casa", { start: "2026-12-20", end: "2026-12-21", summary: "Conta de luz", uid: "u-luz", description: "#conta\nValor: R$ 180,50" });
const FILTRO = toEvent("calendar.casa", { start: "2026-12-20", end: "2026-12-21", summary: "Trocar o filtro", uid: "u-filtro", description: "#manutenção\nA cada: 6 meses" });
const CALCIO = toEvent("calendar.remedios", { start: "2026-12-20T08:00:00", end: "2026-12-20T08:15:00", summary: "Cálcio", uid: "u-calcio", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });
const REGAR = toEvent("calendar.casa", { start: "2026-12-20", end: "2026-12-21", summary: "Regar", uid: "u-regar", description: "#rotina\nQuem faz: Beto" });
const JANTAR = toEvent("calendar.casa", { start: "2026-12-20T20:00:00", end: "2026-12-20T21:00:00", summary: "Jantar", uid: "u-jantar" });
// 1.202.0 (o dono: "os anexos devem aparecer somente no editar e não aqui"): a janela do item não tem mais os Anexos; a
// seção (a mesma do Editar) é desenhada sozinha, com o item da janela
const folha = (app, e) => {
  app._sheet = "event";
  app._form = { ev: e };
  const ctx = app._anexosDoEvento(e);
  return ctx ? app._renderAnexos(ctx) : app._renderEventSheet();
};
const janela = (app, e) => {
  app._sheet = "event";
  app._form = { ev: e };
  return app._renderEventSheet();
};
const acha = (tpl, re) => controls(tpl).find((c) => re.test(c.text || "") || re.test(c.aria || ""));

describe("os Anexos: as peças", () => {
  it("o key da vez, o tamanho, o formato, o estado no Gemini Notebook e o arquivo recusado", () => {
    assert.deepEqual(chaveDaVez("calendar.casa|u-luz|2026-12-20"), { chave: "calendar.casa|u-luz", cal: "calendar.casa", dia: "2026-12-20" });
    assert.deepEqual(chaveDaVez("calendar.casa|u-luz|20261220T080000"), { chave: "calendar.casa|u-luz", cal: "calendar.casa", dia: "2026-12-20" });
    assert.equal(chaveDaVez("calendar.casa|u-cond|").dia, "");
    assert.equal(chaveDaVez("nada"), null);
    assert.deepEqual([tamanhoTexto(300), tamanhoTexto(20480), tamanhoTexto(3 * 1048576)], ["1 KB", "20 KB", "3,0 MB"]);
    assert.deepEqual(["application/pdf", "image/jpeg", "image/png", "image/webp"].map(formatoDe), ["PDF", "JPG", "PNG", "WEBP"]);
    assert.equal(notebookTexto({ estado: "na_fila" }), "Na fila do Gemini Notebook");
    assert.equal(notebookTexto({ estado: "enviado", em: "2026-12-13T21:40:00-03:00" }), "Enviado ao Gemini Notebook em 13/12");
    assert.equal(notebookTexto({ estado: "repetido" }), "Já estava no Gemini Notebook");
    assert.equal(notebookTexto({ estado: "erro", motivo: "limite" }), "O Gemini Notebook não recebeu: limite");
    assert.equal(notebookTexto(null), "");
    assert.equal(arquivoRecusado(pdf()), "");
    assert.equal(arquivoRecusado(new File([Buffer.from("x")], "nota.docx", { type: "application/vnd.openxmlformats" })), "só PDF, JPG, PNG ou WebP");
    assert.equal(arquivoRecusado({ name: "grande.pdf", type: "application/pdf", size: 16 * 1024 * 1024 }), "grande demais (até 15 MB)");
    assert.equal(arquivoRecusado(null), "Nenhum arquivo");
    assert.deepEqual(Object.keys(ROTULOS), ["conta", "manutencao", "remedio"]);
  });
  it("as sugestões: os campos do tipo, sem as observações; no Editar, a próxima vez; os lembretes da garantia e da receita", () => {
    const conta = sugestoesDe("conta", { title: "Luz", value: 187.4, date: "2026-12-10", repeat: "monthly", notes: "Código 123" }, { titulo: "Luz" }, { mode: "edit", title: "Luz" });
    assert.deepEqual(conta.map((x) => [x.label, x.texto]), [["Valor", "R$ 187,40"], ["Vencimento", "10/12/2026"], ["Repete", "Todo mês"]]);
    assert.ok(!conta.some((x) => x.muda && "notes" in x.muda), "o que está escrito no arquivo não vai para as observações");
    const m = sugestoesDe("manutencao", { title: "Trocar o filtro", every_n: 6, every_unit: "meses", last: "2026-06-01", warranty_until: "2028-01-10" }, { titulo: "Trocar o filtro" }, { mode: "edit", title: "Trocar o filtro", every: { n: 6, unit: "meses" } }, "2026-12-13");
    assert.deepEqual(m.map((x) => x.label), ["A cada", "Próxima vez", "Garantia até"]);
    assert.deepEqual(m[1].muda, { date: "2026-12-01" });
    assert.deepEqual(m[2].lembrete, { summary: "Fim da garantia: Trocar o filtro", date: "2028-01-10" });
    const novo = sugestoesDe("manutencao", { title: "Filtro", every_n: 6, every_unit: "meses", last: "2026-06-01", warranty_until: "2026-01-01" }, {}, { mode: "add", title: "" }, "2026-12-13");
    assert.deepEqual(novo.map((x) => x.label), ["Nome", "A cada", "Feito pela última vez"], "a garantia vencida: sem lembrete");
    const r = sugestoesDe("remedio", { title: "Cálcio", dose: "1 comprimido", times: ["08:00"], days: 30, valid_until: "2027-02-01" }, { titulo: "Cálcio" }, null, "2026-12-13");
    assert.deepEqual(r.map((x) => x.label), ["Dose", "Por quanto tempo", "Receita vale até"]);
    assert.equal(r[2].lembrete.summary, "Renovar a receita: Cálcio");
    assert.deepEqual(sugestoesDe("conta", null), []);
  });
});

describe("os Anexos na janela do item", () => {
  it("só na conta, na manutenção e no remédio; guardar, a lista, Baixar e Apagar com a confirmação", async () => {
    const app = await novoApp();
    assert.doesNotMatch(text(folha(app, REGAR)), /Anexos/);
    assert.doesNotMatch(text(folha(app, JANTAR)), /Anexos/);
    for (const e of [CONTA, FILTRO, CALCIO]) assert.doesNotMatch(text(janela(app, e)), /Anexos|Escolher arquivo/, "1.202.0: só no Editar");
    let v = folha(app, CONTA);
    assert.match(text(v), /Anexos Carregando…/);
    await espera(5);
    v = folha(app, CONTA);
    assert.equal(text(v), "Anexos Boleto Fatura Comprovante Escolher arquivo Tirar foto", "1.202.0: sem «PDF, JPG, PNG ou WebP, até 15 MB»");
    assert.match(render(v).html, /accept="application\/pdf,image\/jpeg,image\/png,image\/webp"/);
    assert.match(render(v).html, /capture="environment"/);
    acha(v, /^Fatura$/).on.click();
    await app._anxEscolheu(escolher(pdf("fatura dezembro.pdf"), new File([Buffer.from("x")], "nota.docx", { type: "application/msword" })), app._anexosDoEvento(CONTA));
    assert.ok(app.toasts.includes("nota.docx: só PDF, JPG, PNG ou WebP"));
    v = folha(app, CONTA);
    assert.match(text(v), /Anexos · 1 fatura dezembro\.pdf Fatura · PDF · 1 KB · \d{2}\/\d{2}\/\d{4} Baixar Ler com a IA/);
    const [a] = (await app.api.anexos("calendar.casa|u-luz")).anexos;
    assert.equal(a.rotulo, "fatura");
    assert.equal(a.dia, "2026-12-20");
    assert.match(render(v).html, /download="fatura dezembro\.pdf"/);
    // Apagar: pergunta antes
    acha(v, /^Apagar fatura dezembro\.pdf$/).on.click();
    v = folha(app, CONTA);
    assert.match(text(v), /Apagar fatura dezembro\.pdf\? Não volta\. Cancelar Apagar/);
    acha(v, /^Cancelar$/).on.click();
    assert.match(text(folha(app, CONTA)), /fatura dezembro\.pdf Fatura/);
    acha(folha(app, CONTA), /^Apagar fatura dezembro\.pdf$/).on.click();
    await controls(folha(app, CONTA)).find((c) => c.text === "Apagar" && /danger/.test(c.attrs)).on.click();
    assert.deepEqual((await app.api.anexos("calendar.casa|u-luz")).anexos, []);
    assert.ok(app.toasts.includes("fatura dezembro.pdf: apagado"));
    // até 6
    for (let i = 0; i < 6; i++) await app._anxEscolheu(escolher(foto(`foto ${i}.jpg`)), app._anexosDoEvento(CONTA));
    v = folha(app, CONTA);
    assert.match(text(v), /Anexos · 6/);
    assert.equal(acha(v, /^Escolher arquivo$/), undefined, "cheio: sem o escolher");
    await app._anxEscolheu(escolher(foto()), app._anexosDoEvento(CONTA));
    assert.ok(app.toasts.includes("Até 6 anexos por item: apague um antes"));
  });

  it("Ler com a IA: só com o Usar IA; as sugestões marcadas uma a uma; Usar abre o Editar com elas; o lembrete vira evento", async () => {
    const app = await novoApp();
    const ctx = app._anexosDoEvento(FILTRO);
    app._anxEstado(ctx);
    await espera(5);
    await app._anxEscolheu(escolher(pdf("nota.pdf")), ctx);
    app.api.prefs.app.ai_off = true;
    app._prefs = { ...(app._prefs || {}), app: { ...((app._prefs || {}).app || {}), ai_off: true } };
    assert.doesNotMatch(text(folha(app, FILTRO)), /Ler com a IA/, "Usar IA desligado: sem o botão");
    app._prefs.app.ai_off = false;
    const ler = acha(folha(app, FILTRO), /^Ler com a IA$/);
    assert.ok(ler);
    await ler.on.click();
    let v = folha(app, FILTRO);
    assert.match(text(v), /A IA sugere \(marque o que usar\): Nome Trocar o filtro de água A cada 6 meses Próxima vez .* Garantia até .* criar um lembrete no dia Agora não Usar a marcada/);
    assert.doesNotMatch(text(v), /Refil/, "sem as observações");
    const usar = () => controls(folha(app, FILTRO)).find((c) => /^Usar/.test(c.text || ""));
    assert.match(usar().attrs, /disabled/, "nada marcado: o Usar não vai");
    const caixas = controls(v).filter((c) => c.tag === "input" && /checkbox/.test(c.attrs));
    caixas[1].on.change({ target: { checked: true } });
    caixas[3].on.change({ target: { checked: true } });
    assert.match(text(folha(app, FILTRO)), /Usar as 2/);
    const criados = [];
    app.api.createEvent = async (cal, ev) => criados.push([cal, ev]);
    await usar().on.click();
    assert.equal(criados.length, 1);
    assert.equal(criados[0][0], "calendar.casa");
    assert.match(criados[0][1].summary, /^Fim da garantia: Trocar o filtro$/);
    assert.equal(app._sheet, "form", "o Editar, para conferir e salvar");
    assert.deepEqual(app._form.every, { n: 6, unit: "meses" });
    assert.ok(app.toasts.some((t) => /Lembrete criado; confira e salve/.test(t)));
  });

  it("Mandar ao Gemini Notebook: só com o CorrerIA conectado; a receita só com a chave de Opções › Anexos", async () => {
    const app = await novoApp();
    const conta = app._anexosDoEvento(CONTA);
    app._anxEstado(conta);
    await espera(5);
    await app._anxEscolheu(escolher(pdf()), conta);
    assert.doesNotMatch(text(folha(app, CONTA)), /Mandar ao Gemini Notebook/);
    app.api.notebook = true;
    app._anxSt = null;
    folha(app, CONTA);
    await espera(5);
    const mandar = acha(folha(app, CONTA), /^Mandar ao Gemini Notebook$/);
    assert.ok(mandar);
    await mandar.on.click();
    assert.match(text(folha(app, CONTA)), /Na fila do Gemini Notebook/);
    // a receita
    const rem = app._anexosDoEvento(CALCIO);
    app._anxEstado(rem);
    await espera(5);
    await app._anxEscolheu(escolher(foto("receita.jpg")), rem);
    let v = folha(app, CALCIO);
    assert.match(text(v), /Anexos · 1 receita\.jpg Receita · JPG/);
    assert.doesNotMatch(text(v), /Mandar ao Gemini Notebook/);
    assert.match(text(v), /Para mandar a receita ao Gemini Notebook: Mais › Configurações › Opções › Anexos\./);
    app.api.prefs.app.notebook_receitas = true;
    app._anxSt = null;
    folha(app, CALCIO);
    await espera(5);
    v = folha(app, CALCIO);
    assert.ok(acha(v, /^Mandar ao Gemini Notebook$/));
  });
});

describe("os Anexos no formulário e no Paguei", () => {
  it("no Adicionar: os escolhidos ficam na janela e vão depois de salvar, para o item novo", async () => {
    const app = await novoApp();
    app._openKindForm({ kind: "conta" });
    Object.assign(app._form, { title: "IPTU", value: "300,00", cal: "calendar.casa", date: "2027-01-10" });
    app._anxNovos(escolher(pdf("iptu.pdf")));
    assert.match(text(app._renderKindForm()), /Anexos · 1 iptu\.pdf Boleto · 1 KB · vai junto ao salvar/);
    acha(app._renderKindForm(), /^Tirar iptu\.pdf$/).on.click();
    assert.deepEqual(app._form.anexosNovos, []);
    acha(app._renderKindForm(), /^Comprovante$/).on.click();
    app._anxNovos(escolher(pdf("pago.pdf")));
    assert.equal(app._form.anexosNovos[0].rotulo, "comprovante");
    const pedidos = [];
    const anexar = app.api.anexar.bind(app.api);
    app.api.anexar = (q, f) => (pedidos.push(q), anexar(q, f));
    await app._saveKindForm();
    for (let i = 0; i < 50 && !pedidos.length; i++) await espera(5);
    await espera(5);
    assert.equal(pedidos[0].cal, "calendar.casa");
    assert.equal(pedidos[0].titulo, "IPTU");
    assert.equal(pedidos[0].rotulo, "comprovante");
    assert.ok(app.toasts.includes("Anexo salvo"));
    // rotina: sem a seção
    app._openKindForm({ kind: "rotina" });
    assert.doesNotMatch(text(app._renderKindForm()), /Anexos/);
  });

  it("no Editar: a seção do item; mudar de calendário leva os anexos", async () => {
    const app = await novoApp();
    app._openKindForm({ ev: FILTRO });
    const ctx = app._anexosDoForm(app._form);
    assert.equal(ctx.chave, "calendar.casa|u-filtro");
    app._renderKindForm();
    await espera(5);
    await app._anxEscolheu(escolher(pdf("manual.pdf")), ctx);
    assert.match(text(app._renderKindForm()), /Anexos · 1 manual\.pdf Nota · PDF/);
    const movidos = [];
    app.api.moverAnexos = async (q) => (movidos.push(q), { movidos: 1 });
    assert.equal(await app._moverAnexos({ ...app._form, cal: "calendar.pessoal" }, { summary: "Trocar o filtro", start: "2026-12-20" }), 1);
    assert.deepEqual(movidos, [{ de: "calendar.casa|u-filtro", cal: "calendar.pessoal", titulo: "Trocar o filtro", inicio: "2026-12-20" }]);
    assert.equal(await app._moverAnexos({ origCal: "calendar.casa", uid: "outro" }, {}), 0, "sem anexos: nada a mover");
  });

  it("o Paguei de uma conta do calendário: anexar o comprovante? (Agora não pula)", async () => {
    const app = await novoApp();
    await app._check({ key: "calendar.casa|u-luz|2026-12-20", summary: "Conta de luz" }, "conta");
    assert.equal(app._sheet, "comprovante");
    let v = app._renderComprovanteSheet();
    assert.match(text(v), /Comprovante Conta de luz está paga\. Quer anexar o comprovante\? Escolher arquivo Tirar foto Agora não/);
    await app._anxComprovante(escolher(pdf("pix.pdf")));
    const [a] = (await app.api.anexos("calendar.casa|u-luz")).anexos;
    assert.deepEqual([a.nome, a.rotulo, a.dia], ["pix.pdf", "comprovante", "2026-12-20"]);
    assert.ok(app.toasts.includes("Comprovante anexado"));
    assert.notEqual(app._sheet, "comprovante");
    // o remédio não pergunta; Agora não fecha
    await app._check({ key: "calendar.casa|u-luz|2026-12-21", summary: "Conta de luz" }, "conta");
    v = app._renderComprovanteSheet();
    await acha(v, /^Agora não$/).on.click();
    assert.notEqual(app._sheet, "comprovante");
  });

  it("Opções › Anexos: Permitir mandar receitas ao Gemini Notebook, desligado de início", async () => {
    const app = await novoApp();
    const v = app._renderOptions();
    assert.match(text(v), /Anexos Permitir mandar receitas ao Gemini Notebook Envia a receita e a bula dos remédios ao Gemini Notebook, pelo CorrerIA\./);
    const chave = controls(v).find((c) => c.tag === "input" && /aria-label="Permitir mandar receitas ao Gemini Notebook"/.test(c.attrs));
    assert.ok(chave);
    const salvos = [];
    app._saveAppPrefs = (p) => salvos.push(p);
    chave.on.change({ target: { checked: true } });
    chave.on.change({ target: { checked: false } });
    assert.deepEqual(salvos, [{ notebook_receitas: true }, { notebook_receitas: null }]);
  });
});

describe("os Anexos quando algo falha, e os cantos", () => {
  it("as peças com o que falta: sem tamanho, sem tipo, sem data, sem motivo", () => {
    assert.equal(tamanhoTexto(undefined), "1 KB");
    assert.equal(formatoDe(undefined), "");
    assert.equal(notebookTexto({ estado: "enviado" }), "Enviado ao Gemini Notebook");
    assert.equal(notebookTexto({ estado: "erro" }), "O Gemini Notebook não recebeu");
    assert.equal(chaveDaVez(undefined), null);
    assert.equal(arquivoRecusado({ name: "receita.JPG", type: "", size: 10 }), "", "sem o tipo, vale o nome");
    assert.equal(arquivoRecusado({ name: "", type: "", size: 10 }), "só PDF, JPG, PNG ou WebP");
    const conta = sugestoesDe("conta", { repeat: "yearly" }, {}, null);
    assert.deepEqual(conta.map((x) => x.texto), ["Todo ano"]);
    const rem = sugestoesDe("remedio", { title: "Ômega", times: ["08:00", "20:00"], date: "2026-12-20" }, {}, { mode: "add" }, "2026-12-13");
    assert.deepEqual(rem.map((x) => x.label), ["Nome", "Horários", "Começa em"]);
    const m = sugestoesDe("manutencao", { last: "2026-06-01" }, { every: { n: 1, unit: "anos" } }, { mode: "edit" }, "2026-12-13");
    assert.deepEqual(m.map((x) => [x.label, x.texto]), [["Próxima vez", "01/06/2027 (a última foi em 01/06/2026)"]]);
  });

  it("a lista que não vem, guardar, apagar, ler, usar e mandar que falham: a mensagem, e a janela segue", async () => {
    const app = await novoApp();
    const ctx = app._anexosDoEvento(CONTA);
    const falha = (msg, code) => async () => {
      const e = new Error(msg);
      if (code) e.code = code;
      throw e;
    };
    const anexos = app.api.anexos.bind(app.api);
    app.api.anexos = falha("sem rede");
    app._anxEstado(ctx);
    await espera(5);
    assert.match(text(folha(app, CONTA)), /Anexos Não abri os anexos: sem rede Boleto/);
    app.api.anexos = anexos;
    app._anxSt = null;
    app._anxEstado(ctx);
    app._anxSt = null; // a resposta chega para uma janela que já fechou: nada muda
    await espera(5);
    assert.equal(app._anxSt, null);
    app._anxEstado(ctx);
    await espera(5);
    await app._anxEscolheu({ target: null }, ctx);
    await app._anxEscolheu(escolher({ name: "", type: "text/plain", size: 3 }), ctx);
    assert.ok(app.toasts.includes("Arquivo: só PDF, JPG, PNG ou WebP"));
    const anexar = app.api.anexar.bind(app.api);
    app.api.anexar = falha("cheio");
    await app._anxEscolheu(escolher(pdf()), ctx);
    assert.ok(app.toasts.some((t) => /cheio/.test(t)));
    app.api.anexar = anexar;
    await app._anxEscolheu(escolher(pdf()), ctx);
    const [a] = app._anxSt.lista;
    app.api.apagarAnexo = falha("ocupado");
    await app._anxApagar(a);
    assert.ok(app.toasts.includes("Não apaguei: ocupado"));
    assert.equal(app._anxSt.lista.length, 1);
    const lerAnexo = app.api.lerAnexo.bind(app.api);
    app.api.lerAnexo = falha("desligada", "ai_off");
    await app._anxLer(a, ctx);
    assert.ok(app.toasts.includes("A IA está desligada em Mais › Configurações › Integrações"));
    app.api.lerAnexo = falha("a IA não respondeu");
    await app._anxLer(a, ctx);
    assert.ok(app.toasts.includes("Não li: a IA não respondeu"));
    app.api.lerAnexo = async () => ({ item: { notes: "só isto" } });
    await app._anxLer(a, ctx);
    assert.ok(app.toasts.includes("Não achei nada para sugerir nesse arquivo"));
    app.api.anexoNotebook = falha("o CorrerIA não está conectado");
    await app._anxMandar(a);
    assert.ok(app.toasts.includes("Não consegui mandar ao Gemini Notebook: o CorrerIA não está conectado"));
    // a garantia que não vira lembrete
    app.api.lerAnexo = lerAnexo;
    const filtro = app._anexosDoEvento(FILTRO);
    app._anxEstado(filtro);
    await espera(5);
    await app._anxEscolheu(escolher(pdf("nota.pdf")), filtro);
    app._prefs.app = { ...(app._prefs.app || {}), ai_off: false };
    await app._anxLer(app._anxSt.lista[0], filtro);
    const sug = app._anxSt.sug;
    const i = sug.itens.findIndex((x) => x.lembrete);
    let v = folha(app, FILTRO);
    const caixa = () => controls(folha(app, FILTRO)).filter((c) => c.tag === "input" && /checkbox/.test(c.attrs))[i];
    caixa().on.change({ target: { checked: true } });
    caixa().on.change({ target: { checked: false } });
    assert.equal(sug.marcados.size, 0, "desmarcar tira");
    caixa().on.change({ target: { checked: true } });
    app.api.createEvent = falha("calendário só de leitura");
    await controls(folha(app, FILTRO)).find((c) => /^Usar/.test(c.text || "")).on.click();
    assert.ok(app.toasts.includes("O lembrete não foi: calendário só de leitura"));
    // Agora não: as sugestões saem
    await app._anxLer(app._anxSt.lista[0], filtro);
    v = folha(app, FILTRO);
    acha(v, /^Agora não$/).on.click();
    assert.equal(app._anxSt.sug, null);
  });

  it("no formulário: o arquivo recusado, o sétimo, o anexo que não sobe, a mudança de calendário que falha, o comprovante que falha", async () => {
    const app = await novoApp();
    app._openKindForm({ kind: "remedio" });
    app._anxNovos({ target: null });
    app._anxNovos(escolher(new File([Buffer.from("x")], "bula.txt", { type: "text/plain" })));
    assert.ok(app.toasts.includes("bula.txt: só PDF, JPG, PNG ou WebP"));
    app._anxNovos(escolher(...Array.from({ length: 7 }, (_, i) => foto(`r${i}.jpg`))));
    assert.equal(app._form.anexosNovos.length, 6);
    assert.ok(app.toasts.includes("Até 6 anexos por item"));
    assert.equal(acha(app._renderKindForm(), /^Escolher arquivo$/), undefined, "cheio: sem o escolher");
    assert.equal(app._form.anexosNovos[0].rotulo, "receita");
    // o anexo que não sobe
    const anexar = app.api.anexar.bind(app.api);
    app.api.anexar = async () => {
      throw new Error("grande demais");
    };
    app._form.anexosNovos = app._form.anexosNovos.slice(0, 1);
    await app._anexarNovos(app._form, { summary: "Cálcio", start: "2026-12-20T08:00:00" });
    assert.ok(app.toasts.includes("Anexei 0 de 1: grande demais"));
    assert.equal(await app._anexarNovos({ anexosNovos: [] }, {}), 0);
    // o Editar sem anexos mostra a seção; a mudança que falha avisa
    app.api.anexar = anexar;
    app._openKindForm({ ev: FILTRO });
    const ctx = app._anexosDoForm(app._form);
    app._renderKindForm();
    await espera(5);
    await app._anxEscolheu(escolher(pdf("manual.pdf")), ctx);
    app.api.moverAnexos = async () => {
      throw new Error("sem rede");
    };
    assert.equal(await app._moverAnexos({ ...app._form, cal: "calendar.pessoal" }, { summary: "Trocar o filtro", start: "2026-12-20" }), 0);
    assert.ok(app.toasts.includes("Os anexos ficaram no item de antes: sem rede"));
    app.api.moverAnexos = async () => ({});
    app._anxEstado(ctx);
    await espera(5);
    assert.equal(await app._moverAnexos({ ...app._form, cal: "calendar.pessoal" }, { summary: "Trocar o filtro", start: "2026-12-20" }), 0);
    // o comprovante: na janela (o Paguei de dentro do app em janela) não pergunta; o arquivo recusado; o que falha
    app._janela = true;
    app._pedirComprovante({ key: "calendar.casa|u-luz|2026-12-20" });
    app._janela = false;
    app._pedirComprovante({ key: "nada" });
    assert.notEqual(app._sheet, "comprovante");
    app._pedirComprovante({ key: "calendar.casa|u-luz|2026-12-20" });
    assert.match(text(app._renderComprovanteSheet()), /A conta está paga\./);
    await app._anxComprovante({ target: { files: [] } });
    await app._anxComprovante(escolher({ name: "", type: "text/plain", size: 2 }));
    assert.ok(app.toasts.includes("Arquivo: só PDF, JPG, PNG ou WebP"));
    app.api.anexar = async () => {
      throw new Error("grande demais");
    };
    await app._anxComprovante(escolher(pdf()));
    assert.ok(app.toasts.includes("Não anexei: grande demais"));
    assert.equal(app._sheet, "comprovante");
    assert.equal(app._form.enviando, false);
  });
});

// 1.194.0 (o CI: «94.98% branch coverage does not meet threshold of 95%»): os caminhos que faltavam, cada um com o que
// a pessoa vê.
describe("os Anexos: os caminhos que faltavam", () => {
  it("o item sem dia, sem título e sem repetição; a lista que vem vazia; o rótulo que não é do tipo; sem a data", async () => {
    const app = await novoApp();
    const semDia = app._anexosDoEvento({ kind: { kind: "conta" }, uid: "u-x", cal: "calendar.casa", summary: "Água", start: "2026-12-21T08:00:00" });
    assert.deepEqual([semDia.dia, semDia.every], ["2026-12-21", null]);
    assert.equal(app._anexosDoEvento({ kind: { kind: "conta" }, uid: "u-x", cal: "calendar.casa", summary: "Água" }).dia, "");
    assert.equal(app._anexosDoEvento({ kind: { kind: "conta" }, uid: "u-x", cal: "calendar.casa", day: "2026-12-22", start: new Date() }).dia, "2026-12-22");
    assert.deepEqual(app._anexosDoForm({ kind: "conta", mode: "edit", uid: "u-x", origCal: "calendar.casa", title: "Água" }), { chave: "calendar.casa|u-x", tipo: "conta", titulo: "Água", dia: "", cal: "calendar.casa", every: null });
    app.api.anexos = async () => ({});
    const ctx = { chave: "calendar.casa|u-x", tipo: "conta", cal: "calendar.casa" };
    app._anxEstado(ctx);
    await espera(5);
    assert.deepEqual([app._anxSt.lista, app._anxSt.erro, app._anxSt.notebook], [[], "", false]);
    app._anxSt.lista = [{ id: "a1", hash: "h", nome: "velho.pdf", mime: "application/pdf", tamanho: 900, rotulo: "outro" }];
    app._aiOn = null; // sem o Usar IA: sem o Ler com a IA
    const t = text(app._renderAnexos(ctx));
    assert.match(t, /velho\.pdf PDF · 1 KB Baixar/, "sem o rótulo que não é do tipo e sem a data");
    assert.ok(!/Ler com a IA/.test(t));
    delete app._aiOn;
  });

  it("guardar antes de a lista chegar, sem dia nem título; o que falha sem nome; o Anexando…", async () => {
    const app = await novoApp();
    const ctx = { chave: "calendar.casa|u-y", tipo: "conta", cal: "calendar.casa" };
    app._anxSt = { chave: ctx.chave, lista: null, notebook: false, receitas: false, rotulo: "boleto", apagar: null, lendo: null, sug: null, mandando: null, enviando: 0 };
    const pedidos = [];
    app.api.anexar = async (meta) => (pedidos.push(meta), { anexo: { id: "n1", hash: "h", nome: "x.pdf", mime: "application/pdf", tamanho: 10 } });
    await app._anxEscolheu(escolher(pdf()), ctx);
    assert.deepEqual([pedidos[0].dia, pedidos[0].titulo, app._anxSt.lista.length], ["", "", 1]);
    app.api.anexar = async () => {
      throw new Error("sem espaço");
    };
    await app._anxEscolheu(escolher({ name: "", type: "application/pdf", size: 5 }), ctx);
    assert.ok(app.toasts.includes("Não anexei o arquivo: sem espaço"));
    assert.match(text(app._anxBotoes(() => {}, true)), /Anexando… Tirar foto/);
  });

  it("apagar antes de a lista chegar; apagar o que tem as sugestões abertas (elas fecham) e o outro (elas ficam)", async () => {
    const app = await novoApp();
    const ctx = { chave: "calendar.casa|u-z", tipo: "conta", cal: "calendar.casa" };
    app._anxSt = { chave: ctx.chave, lista: null, rotulo: "boleto", sug: null, enviando: 0 };
    app.api.apagarAnexo = async () => ({ ok: true });
    await app._anxApagar({ id: "a1", nome: "a.pdf" });
    assert.deepEqual(app._anxSt.lista, []);
    app._anxSt.lista = [{ id: "a1", nome: "a.pdf" }, { id: "a2", nome: "b.pdf" }];
    app._anxSt.sug = { id: "a1", itens: [], marcados: new Set() };
    await app._anxApagar({ id: "a2", nome: "b.pdf" });
    assert.equal(app._anxSt.sug.id, "a1", "as sugestões do outro ficam");
    await app._anxApagar({ id: "a1", nome: "a.pdf" });
    assert.equal(app._anxSt.sug, null);
    assert.ok(app.toasts.includes("b.pdf: apagado"));
  });

  it("Usar: só lembretes (um e dois), os campos com dois lembretes; Mandar sem o estado de volta", async () => {
    const app = await novoApp();
    const ctx = { chave: "calendar.casa|u-w", tipo: "manutencao", cal: "calendar.casa", ev: FILTRO };
    const criados = [];
    app.api.createEvent = async (cal, e) => criados.push([cal, e.summary]);
    const usar = async (itens, f = null) => {
      app._anxSt = { chave: ctx.chave, lista: [], sug: { id: "a1", itens, marcados: new Set(itens.map((_, i) => i)) } };
      await app._anxUsar(ctx, f);
    };
    const lem = (n) => ({ label: "Garantia até", texto: "10/01/2028", lembrete: { summary: `Fim da garantia ${n}`, date: "2028-01-10" } });
    await usar([lem(1)]);
    assert.equal(app.toasts.at(-1), "Lembrete criado");
    await usar([lem(1), lem(2)]);
    assert.equal(app.toasts.at(-1), "2 lembretes criados");
    await usar([lem(1), lem(2), { label: "A cada", texto: "6 meses", muda: { every_n: 6 } }]);
    assert.equal(app.toasts.at(-1), "2 lembretes criados; confira e salve");
    await usar([{ label: "A cada", texto: "6 meses", muda: { every_n: 6 } }]);
    assert.equal(app.toasts.at(-1), "confira e salve", "só os campos: sem lembrete");
    assert.equal(criados.length, 5);
    app._anxSt = { lista: [], mandando: null };
    app.api.anexoNotebook = async () => ({});
    const a = { id: "a1", nome: "nota.pdf" };
    await app._anxMandar(a);
    assert.deepEqual(a.notebook, { estado: "na_fila" });
  });

  it("o Lendo… no botão; no Adicionar, o escolhido sem tipo e o de foto", async () => {
    const app = await novoApp();
    const ctx = { chave: "calendar.casa|u-v", tipo: "conta", cal: "calendar.casa" };
    app._anxSt = { chave: ctx.chave, lista: [{ id: "a1", hash: "h", nome: "conta.pdf", mime: "application/pdf", tamanho: 10, em: "2026-12-10T10:00:00-03:00" }], notebook: false, receitas: false, rotulo: "boleto", apagar: null, lendo: "a1", sug: null, mandando: null, enviando: 0 };
    app._aiOn = () => true;
    assert.match(text(app._renderAnexos(ctx)), /Lendo…/);
    delete app._aiOn;
    const semTipo = { name: "carne.pdf", type: "", size: 2048 };
    const t = text(app._renderAnexosNovos({ kind: "conta", anexosNovos: [{ file: semTipo, rotulo: "boleto" }, { file: foto("pix.jpg"), rotulo: "comprovante" }] }));
    assert.match(t, /carne\.pdf Boleto · 2 KB · vai junto ao salvar/);
    assert.match(t, /pix\.jpg Comprovante/);
  });

  it("depois do Salvar: nada escolhido; dois que vão para o mesmo item; o servidor sem a chave; um de dois que falha", async () => {
    const app = await novoApp();
    const ev = { summary: "IPTU", start: "2027-02-10" };
    assert.equal(await app._anexarNovos({ kind: "conta", cal: "calendar.casa" }, ev), 0);
    const onde = [];
    app.api.anexar = async (meta) => (onde.push(meta.chave || `${meta.cal}+${meta.titulo}`), onde.length === 1 ? { chave: "calendar.casa|u-iptu" } : {});
    const dois = { kind: "conta", cal: "calendar.casa", anexosNovos: [{ file: pdf("a.pdf"), rotulo: "boleto" }, { file: pdf("b.pdf"), rotulo: "boleto" }, { file: pdf("c.pdf"), rotulo: "boleto" }] };
    assert.equal(await app._anexarNovos(dois, ev), 3);
    assert.deepEqual(onde, ["calendar.casa+IPTU", "calendar.casa|u-iptu", "calendar.casa|u-iptu"], "o segundo e o terceiro vão para o item achado");
    assert.equal(app.toasts.at(-1), "3 anexos salvos");
    app.api.anexar = async () => ({ chave: "calendar.casa|u-iptu" });
    await app._anexarNovos({ ...dois, anexosNovos: dois.anexosNovos.slice(0, 1) }, ev);
    assert.equal(app.toasts.at(-1), "Anexo salvo");
  });

  it("mudar de calendário: sem anexos abertos, de outro item ou a lista vazia não pede nada; o servidor sem o número", async () => {
    const app = await novoApp();
    let pedidos = 0;
    app.api.moverAnexos = async () => (pedidos++, {});
    const f = { origCal: "calendar.casa", uid: "u-m", cal: "calendar.pessoal" };
    const ev = { summary: "Filtro", start: "2026-12-20" };
    app._anxSt = null;
    assert.equal(await app._moverAnexos(f, ev), 0);
    app._anxSt = { chave: "calendar.casa|outro", lista: [{ id: "a" }] };
    assert.equal(await app._moverAnexos(f, ev), 0);
    app._anxSt = { chave: "calendar.casa|u-m", lista: null };
    assert.equal(await app._moverAnexos(f, ev), 0);
    assert.equal(pedidos, 0);
    app._anxSt = { chave: "calendar.casa|u-m", lista: [{ id: "a" }] };
    assert.equal(await app._moverAnexos(f, ev), 0);
    assert.deepEqual([pedidos, app._anxSt], [1, null]);
  });

  it("o comprovante: sem lista aberta, a de outra conta e a da mesma (fechar a janela relê); a janela sem formulário", async () => {
    const app = await novoApp();
    app.api.anexar = async () => ({ anexo: {} });
    for (const st of [null, { chave: "calendar.casa|u-agua", lista: [] }]) {
      app._pedirComprovante({ key: "calendar.casa|u-luz|2026-12-20", summary: "Conta de luz" });
      app._anxSt = st;
      await app._anxComprovante(escolher(pdf("pix.pdf")));
      assert.deepEqual([app._anxSt, app._sheet], [null, null]);
    }
    app._pedirComprovante({ key: "calendar.casa|u-luz|2026-12-20", summary: "Conta de luz" });
    app._anxSt = { chave: "calendar.casa|u-luz", lista: [] };
    await app._anxComprovante(escolher(pdf("pix.pdf")));
    assert.equal(app._anxSt, null);
    app._form = null;
    assert.match(text(app._renderComprovanteSheet()), /A conta está paga\./);
  });
});
