// tests/ui: o Trazer eventos no app inteiro (com a MockApi da prévia): o arquivo .ics (nenhum, sem eventos, com eventos:
// a revisão com cada um marcado), o texto de espera da leitura (o PDF, várias fotos, uma foto; mais fotos na revisão) e
// o Colar (o aparelho recusa: o aviso e o Colar some; nada copiado; o texto copiado vai para o campo).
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
const { render, text, click, controls } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const { toICS } = await import("../../cronologia/rootfs/app/lib/events.js");
const { seriesDe } = await import("../../cronologia/rootfs/app/lib/series.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}

const ICS = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nSUMMARY:Festa da Lia\r\nDTSTART:20261205T150000\r\nDTEND:20261205T180000\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
const arquivo = (texto, name = "agenda.ics") => ({ target: { value: "x", files: texto == null ? [] : [{ name, text: async () => texto }] } });

describe("Trazer eventos", () => {
  it("an .ics file: none chosen, no events (a warning), or the review with each event on", async () => {
    const app = await abrir();
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    const nada = arquivo(null);
    await app._onIcsFile(nada);
    assert.equal(nada.target.value, "", "the same file can be chosen again");
    await app._onIcsFile(arquivo("isto não é um calendário"));
    assert.deepEqual(avisos, ["Não encontrei eventos nesse arquivo .ics"]);
    await app._onIcsFile(arquivo(ICS));
    assert.equal(app._sheet, "import");
    assert.equal(app._form.step, "review");
    assert.equal(app._form.provider, "ics");
    assert.equal(app._form.fileName, "agenda.ics");
    assert.deepEqual(app._form.items.map((i) => [i.title, i.on]), [["Festa da Lia", true]]);
  });

  it("1.221.0: a repetição do arquivo vai como está nele; mudando a data na revisão, ela é do dia novo", async () => {
    const app = await abrir();
    const fim = ";BYMONTHDAY=28,29,30,31;BYSETPOS=-1";
    const evento = (uid, nome, dia, regra) => `BEGIN:VEVENT\r\nUID:${uid}\r\nSUMMARY:${nome}\r\nDTSTART;VALUE=DATE:${dia}\r\nRRULE:${regra}\r\nEND:VEVENT\r\n`;
    await app._onIcsFile(arquivo(`BEGIN:VCALENDAR\r\n${evento("1", "Aluguel", "20301231", `FREQ=MONTHLY${fim}`)}${evento("2", "Fechamento", "20301231", "FREQ=MONTHLY")}END:VCALENDAR\r\n`));
    const regras = () => app._form.items.map((it) => app._itemEvent(it).rrule);
    assert.deepEqual(regras(), [`FREQ=MONTHLY${fim}`, "FREQ=MONTHLY"], "o de outro app pode pular os meses curtos de propósito");
    app._setItem(0, { date: "2030-12-10" });
    app._setItem(1, { date: "2030-12-30" });
    assert.deepEqual(regras(), ["FREQ=MONTHLY", "FREQ=MONTHLY;BYMONTHDAY=28,29,30;BYSETPOS=-1"]);
    // 1.231.0: a do último dia útil continua dele, e a data vai para o dia certo do mês escolhido
    await app._onIcsFile(arquivo(`BEGIN:VCALENDAR\r\n${evento("3", "Fechar o caixa", "20301231", "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1")}END:VCALENDAR\r\n`));
    app._setItem(0, { date: "2031-08-05" });
    assert.deepEqual([app._form.items[0].date, regras()], ["2031-08-29", ["FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1"]]);
    // o que a IA leu («todo mês»), no dia 31
    assert.equal(app._itemEvent({ title: "Aluguel", date: "2030-12-31", repeat: "monthly" }).rrule, `FREQ=MONTHLY${fim}`);
  });

  it("the waiting text of the reading: the PDF, several photos, one photo; more photos on the review keep the others", async () => {
    const app = await abrir();
    const lidas = [];
    app._runExtract = (o) => lidas.push(o);
    app._readImages([{ url: "a" }]);
    assert.equal(lidas.length, 0, "only in Trazer eventos");
    await app._openImport("pick");
    app._readImages([]);
    app._readImages([{ pdf: true }], false);
    assert.equal(app._form.loadingText, "Lendo o PDF com IA…");
    app._readImages([{ url: "a" }, { url: "b" }], false);
    assert.equal(app._form.loadingText, "Lendo 2 fotos com IA…");
    app._readImages([{ url: "c" }], true);
    assert.equal(app._form.loadingText, "Lendo a foto com IA…");
    assert.equal(app._form.images.length, 3);
    assert.equal(app._form.prevStep, "review");
    assert.equal(lidas.length, 3);
  });

  it("Colar: refused (a warning, and no Colar from now on), nothing copied, or the text copied", async () => {
    const app = await abrir();
    await app._openImport("pick");
    const avisos = [];
    app._showToast = (t) => avisos.push(t);
    app._focusSheetText = () => {};
    const area = (readText) => Object.defineProperty(globalThis, "navigator", { value: { clipboard: { readText } }, configurable: true, writable: true });
    area(async () => Promise.reject(new Error("não")));
    await app._pasteClipboard();
    assert.equal(app._clipFailed, true);
    area(async () => "");
    await app._pasteClipboard();
    area(async () => "Dentista sexta 15h");
    await app._pasteClipboard();
    assert.equal(app._form.text, "Dentista sexta 15h");
    assert.match(avisos[0], /não deixa o app ler o que foi copiado/);
    assert.equal(avisos[1], "Não há nada copiado.");
  });
});

describe("1.221.0: trazer de novo o .ics de um calendário não dobra o que já está nele (antes, cada dia de uma rotina virava outro cadastro)", () => {
  const daqui = (n) => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
  };
  const dia = (n) => `${daqui(n).getFullYear()}-${String(daqui(n).getMonth() + 1).padStart(2, "0")}-${String(daqui(n).getDate()).padStart(2, "0")}`;
  const evento = (uid, nome, d, regra = "") => `BEGIN:VEVENT\r\nUID:${uid}\r\nSUMMARY:${nome}\r\nDTSTART;VALUE=DATE:${d.replace(/-/g, "")}\r\n${regra ? `RRULE:${regra}\r\n` : ""}END:VEVENT\r\n`;
  const ics = (...x) => `BEGIN:VCALENDAR\r\n${x.join("")}END:VCALENDAR\r\n`;
  const doApp = async (app, id) => {
    const { events } = await app.api.listEvents(id, daqui(-60).toISOString(), daqui(200).toISOString());
    return toICS([{ name: "Casa", series: seriesDe(events) }]);
  };
  const alto = (app) => text(app._renderImportSheet());

  it("o que o próprio app exportou: tudo já está no calendário, nada marcado; o que a pessoa marca ou muda vai", async () => {
    const app = await abrir();
    await app._openImport("pick");
    app._form.target = "calendar.casa";
    await app._onIcsFile(arquivo(await doApp(app, "calendar.casa"), "casa.ics"));
    const f = app._form;
    assert.ok(f.items.length >= 8, `${f.items.length} cadastros, um por série`);
    assert.deepEqual([...new Set(f.items.map((i) => `${i.la} ${i.on}`))], ["true false"]);
    assert.match(alto(app), /\d+ eventos encontrados · do arquivo casa\.ics\. Todos já estão no calendário Casa\./);
    assert.match(alto(app), / · já está no calendário /);
    assert.match(controls(app._renderImportSheet()).find((c) => c.text === "Nada marcado").attrs, /disabled/);
    app._setItem(0, { on: true, mexido: true });
    app._setItem(1, { title: "Outro nome" });
    assert.deepEqual(app._form.items.slice(0, 3).map((i) => [i.la, i.on]), [[true, true], [false, true], [true, false]]);
    // trocar o calendário confere de novo; o que a pessoa tocou fica como ela deixou
    app._setItem(2, { on: false, mexido: true });
    app._form.target = "calendar.pessoal";
    await app._icsConfere();
    assert.deepEqual(app._form.items.slice(0, 4).map((i) => [i.la, i.on]), [[false, true], [false, true], [false, false], [false, true]]);
    assert.doesNotMatch(alto(app), /já está/);
  });

  it("um de dois já está, um só que já está, e o aniversário de 1950 que se repete", async () => {
    const app = await abrir();
    await app._openImport("pick");
    app._form.target = "calendar.pessoal";
    await app.api.createEvent("calendar.pessoal", { summary: "Aniversário da vó", start: "1950-03-10", end: "1950-03-11", rrule: "FREQ=YEARLY" });
    await app.api.createEvent("calendar.pessoal", { summary: "Remédio da vó", start: "1990-03-10", end: "1990-03-11", rrule: "FREQ=DAILY" });
    await app._onIcsFile(arquivo(ics(evento("a", "Aniversário da vó", "1950-03-10", "FREQ=YEARLY"), evento("b", "Remédio da vó", "1990-03-10", "FREQ=DAILY"), evento("c", "Festa da Lia", dia(3)))));
    assert.deepEqual(app._form.items.map((i) => [i.title, !!i.la, i.on]), [["Festa da Lia", false, true], ["Aniversário da vó", true, false], ["Remédio da vó", true, false]].sort((x, y) => app._form.items.findIndex((i) => i.title === x[0]) - app._form.items.findIndex((i) => i.title === y[0])));
    assert.match(alto(app), /3 eventos encontrados · do arquivo agenda\.ics\. 2 já estão no calendário/);
    app._setForm({ items: app._form.items.filter((i) => i.title !== "Remédio da vó") });
    assert.match(alto(app), /2 eventos encontrados · do arquivo agenda\.ics\. 1 já está no calendário/);
    app._setForm({ items: app._form.items.filter((i) => i.la) });
    assert.match(alto(app), /1 evento encontrado · do arquivo agenda\.ics\. Já está no calendário/);
  });

  it("o calendário que não responde: tudo marcado, e a tela diz para conferir; enquanto lê, o Adicionar espera", async () => {
    const app = await abrir();
    await app._openImport("pick");
    app._form.target = "calendar.casa";
    app.api.listEvents = async () => Promise.reject(new Error("HTTP 500"));
    await app._onIcsFile(arquivo(ics(evento("a", "Festa da Lia", dia(3)))));
    assert.deepEqual(app._form.items.map((i) => i.on), [true]);
    assert.match(alto(app), /Não consegui ver o que já está no calendário Casa\. Confira antes de adicionar\./);
    let soltar;
    app.api.listEvents = () => new Promise((r) => (soltar = () => r({ events: [] })));
    const lendo = app._icsConfere();
    const espera = controls(app._renderImportSheet()).filter((c) => /Conferindo|Adicionar e abrir/.test(c.text));
    assert.deepEqual(espera.map((c) => c.text), ["Adicionar e abrir outro", "Conferindo o calendário…"]);
    for (const c of espera) assert.match(c.attrs, /disabled/);
    const mandados = [];
    app.api.createEvent = async (id, ev) => mandados.push([id, ev]);
    await app._importAdd();
    assert.equal(mandados.length, 0);
    soltar();
    await lendo;
    assert.equal(app._form.conferindo, false);
    app._done = () => {};
    await app._importAdd();
    assert.deepEqual(mandados.map(([id, ev]) => [id, ev.summary]), [["calendar.casa", "Festa da Lia"]]);
  });

  describe("1.222.0: um que não entra não some atrás dos que entraram", () => {
    const tres = async (falha) => {
      const app = await abrir();
      await app._openImport("pick");
      app._form.target = "calendar.casa";
      app.api.listEvents = async () => ({ events: [] });
      await app._onIcsFile(arquivo(ics(evento("a", "Consulta", dia(3)), evento("b", "Vacina do Téo", dia(4)), evento("c", "Reunião", dia(5)))));
      const [avisos, mandados] = [[], []];
      app._showToast = (t) => avisos.push(t);
      app.api.createEvent = async (id, ev, mais) => {
        mandados.push([id, ev.summary, mais]);
        const erro = falha(ev.summary, mandados.length);
        if (erro) throw erro;
      };
      return { app, avisos, mandados, nomes: () => (app._form ? app._form.items.map((i) => i.title) : null) };
    };
    const recusou = (nome) => /Vacina/.test(nome) && new Error("O calendário recusou");

    it("o calendário recusa um: a janela fica com ele e o porquê, e o aviso diz quantos entraram; o segundo toque só manda o que faltou", async () => {
      let porque = recusou;
      const { app, avisos, mandados, nomes } = await tres((n) => porque(n));
      await app._importAdd();
      assert.deepEqual(avisos, ["2 de 3 eventos adicionados em Casa"]);
      assert.deepEqual([app._sheet, app._form.step, app._form.adding, nomes()], ["import", "review", false, ["Vacina do Téo"]]);
      const tela = text(app._renderImportSheet()).replace(/\s+/g, " ");
      assert.match(tela, /1 evento não entrou\./);
      assert.match(tela, /O calendário recusou/);
      porque = () => null;
      await app._importAdd();
      assert.deepEqual([app._sheet, avisos.at(-1)], [null, "1 evento adicionado em Casa"]);
      assert.deepEqual(mandados.map((m) => m[1]), ["Consulta", "Vacina do Téo", "Reunião", "Vacina do Téo"]);
      // o mesmo pedido de novo: se a resposta é que se perdeu, o servidor acha o que entrou em vez de criar outro
      const [, primeira, , segunda] = mandados.map((m) => m[2]);
      assert.deepEqual([primeira.deNovo, segunda.deNovo, segunda.pedido === primeira.pedido], [false, true, true]);
      assert.equal(new Set(mandados.map((m) => m[2].pedido)).size, 3, "cada evento, um número");
    });

    it("nenhum entra: a janela fica com todos e diz por quê; em outro calendário, o porquê de antes sai", async () => {
      const { app, avisos, nomes } = await tres(() => new Error("Esse calendário não deixa criar eventos"));
      await app._importAdd(true);
      assert.deepEqual([app._sheet, nomes(), avisos], ["import", ["Consulta", "Vacina do Téo", "Reunião"], ["Não consegui adicionar: Esse calendário não deixa criar eventos"]]);
      const outro = controls(app._renderImportSheet()).find((c) => c.on.click && /Pessoal/.test(c.text));
      outro.on.click();
      assert.deepEqual(app._form.items.map((i) => i.erro), ["", "", ""]);
    });

    it("ninguém responde: para ali, e o que faltou fica para tentar de novo; o Adicionar e abrir outro também espera", async () => {
      const caiu = Object.assign(new Error("O Home Assistant não respondeu"), { code: "disconnected" });
      const { app, avisos, mandados, nomes } = await tres((_, n) => n === 2 && caiu);
      await app._importAdd(true);
      assert.deepEqual([app._sheet, nomes(), mandados.length, avisos], ["import", ["Vacina do Téo", "Reunião"], 2, ["1 de 3 eventos adicionados em Casa"]]);
      assert.match(text(app._renderImportSheet()), /Sem conexão com o Home Assistant\. Tente de novo\./);
      const { app: nada, avisos: outros } = await tres(() => caiu);
      await nada._importAdd();
      assert.deepEqual([outros, nada._form.items.length], [["Sem conexão com o Home Assistant. Tente de novo."], 3]);
    });

    it("com a janela já fechada, o aviso diz o nome do que não entrou", async () => {
      const { app, avisos } = await tres((nome) => {
        app._sheet = null;
        app._form = null;
        return recusou(nome);
      });
      await app._importAdd();
      assert.deepEqual([app._sheet, avisos], [null, ["2 de 3 eventos adicionados em Casa. Não entrou: Vacina do Téo"]]);
    });
  });

  it("outro calendário no meio da leitura vale a última; um tirado no meio lê de novo; a janela fechada não muda nada", async () => {
    const app = await abrir();
    await app._openImport("pick");
    app._form.target = "calendar.casa";
    await app._onIcsFile(arquivo(ics(evento("a", "Festa da Lia", dia(3)), evento("b", "Festa do Téo", dia(4)))));
    const espera = [];
    app.api.listEvents = (id) => new Promise((r) => espera.push([id, r]));
    const primeira = app._icsConfere();
    app._form.target = "calendar.pessoal";
    const segunda = app._icsConfere();
    espera[0][1]({ events: [{ uid: "a", summary: "Festa da Lia", start: dia(3), end: dia(4) }] });
    await primeira;
    assert.deepEqual([app._form.conferindo, app._form.items.map((i) => !!i.la)], [true, [false, false]], "a de antes não vale mais");
    app._setForm({ items: app._form.items.slice(1) });
    espera[1][1]({ events: [] });
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(espera.length, 3, "leu de novo, com um a menos");
    espera[2][1]({ events: [{ uid: "b", summary: "Festa do Téo", start: dia(4), end: dia(5) }] });
    await segunda;
    assert.deepEqual(app._form.items.map((i) => [i.title, i.la, i.on]), [["Festa do Téo", true, false]]);
    const terceira = app._icsConfere();
    app._sheet = null;
    espera[3][1]({ events: [] });
    await terceira;
    assert.equal(app._form.items[0].la, true);
  });

  it("sem título, sem calendário para escrever: nada quebra", async () => {
    const app = await abrir();
    await app._openImport("pick");
    app._form.target = "calendar.casa";
    await app._onIcsFile(arquivo(ics(evento("a", "", dia(3)), evento("b", "Festa da Lia", dia(3)))));
    app._setItem(0, { title: "", date: "" });
    await app._icsConfere();
    assert.equal(app._form.conferindo, false);
    app._form.target = "";
    app.api.listEvents = () => assert.fail("não há calendário para ler");
    await app._icsConfere();
  });

  it("a rotina que teve um dia tirado e outro mudado vai com a repetição e as exceções", async () => {
    const app = await abrir();
    const mandados = [];
    app.api.createEvent = async (id, ev) => mandados.push(ev);
    app._done = () => {};
    await app._openImport("pick");
    app._form.target = "calendar.pessoal";
    const [d1, d2] = [dia(2), dia(3)].map((x) => x.replace(/-/g, ""));
    await app._onIcsFile(arquivo(ics(
      `BEGIN:VEVENT\r\nUID:p\r\nSUMMARY:Pilates\r\nDTSTART:${dia(1).replace(/-/g, "")}T080000\r\nDTEND:${dia(1).replace(/-/g, "")}T090000\r\nRRULE:FREQ=DAILY\r\nEXDATE:${d1}T080000\r\nEND:VEVENT\r\n`,
      `BEGIN:VEVENT\r\nUID:p\r\nRECURRENCE-ID:${d2}T080000\r\nSUMMARY:Pilates\r\nDTSTART:${d2}T100000\r\nDTEND:${d2}T110000\r\nEND:VEVENT\r\n`,
    )));
    await app._importAdd();
    assert.equal(mandados.length, 1);
    const [ev] = mandados;
    assert.deepEqual([ev.summary, ev.rrule, ev.fora, ev.mudadas.map((m) => [m.de, m.summary, m.start.slice(0, 16), m.end.slice(0, 16)])], ["Pilates", "FREQ=DAILY", [dia(2)], [[dia(3), "Pilates", `${dia(3)}T10:00`, `${dia(3)}T11:00`]]]);
  });
});

describe("Apagar an event and the ways into Trazer eventos", () => {
  it("Apagar: a single event asks, then Desfazer brings it back (1.231.0: from the Apagados); one of a series asks which", async () => {
    const app = await abrir();
    const e = { summary: "Dentista", cal: "calendar.x", uid: "d1", start: new Date(2026, 10, 17, 15), end: new Date(2026, 10, 17, 16), location: "Clínica", description: "Levar o cartão", raw: { start: "2026-11-17T15:00:00-03:00", end: "2026-11-17T16:00:00-03:00" } };
    app._cal = () => null;
    const pedidos = [];
    let toast;
    app._showToast = (t, a) => (toast = { t, a });
    app.api.deleteEvent = async (...a) => (pedidos.push(a), { apagado: "x1" });
    app.api.trazDeVolta = async (...a) => (pedidos.push(a), { voltaram: 1, haviam: 0, calendario: "X", cals: ["calendar.x"], falhas: [], faltou: [] });
    app._askDelete(e);
    assert.equal(app._sheet, "confirm");
    assert.match(app._form.text, /O evento sai do calendário \./, "no calendar name: empty");
    await app._form.run();
    assert.equal(toast.t, "Evento apagado");
    await toast.a.run();
    assert.deepEqual(pedidos, [["calendar.x", "d1", { antes: e.raw }], [["x1"], ""]]);
    assert.equal(toast.t, "De volta no calendário X");
    // o servidor não guardou (não soube como ele era): sem Desfazer
    app.api.deleteEvent = async () => null;
    app._askDelete(e);
    await app._form.run();
    assert.deepEqual([toast.t, toast.a], ["Evento apagado", null]);
    app._sheet = null;
    app._askDelete({ ...e, rid: "20261117" });
    assert.equal(app._sheet, "scope");
    assert.equal(app._form.action, "delete");
  });
  it("Trazer eventos: without a calendar to create, says so; by photos, the .ics or the text, opens on its step", async () => {
    const app = await abrir();
    const feitos = [];
    app._pickFiles = (k) => feitos.push(k);
    app._focusSheetText = () => feitos.push("texto");
    app._defaultCal = () => null;
    await app._openImport("photos");
    assert.equal(app._sheet, "nocal");
    app._sheet = null;
    app._defaultCal = () => "calendar.casa";
    await app._openImport("photos");
    app._sheet = null;
    await app._openImport("ics");
    app._sheet = null;
    await app._openImport("text");
    assert.equal(app._form.step, "text");
    assert.deepEqual(feitos, ["photos", "ics", "texto"]);
  });
});
