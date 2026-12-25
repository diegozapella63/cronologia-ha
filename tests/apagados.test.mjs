// lib/apagados.js (1.231.0): o que a pessoa apaga pelo app fica 30 dias nos Apagados, e o Trazer de volta põe tudo de novo no
// calendário: a repetição com os dias tirados e os mudados, quem faz, os pontos, as notas, os anexos e o que já estava marcado. A
// casa é a inventada (tests/casa-viva.mjs).
import fs from "node:fs";
import path from "node:path";
import { ymd, addDaysYmd, makeLog, tmpDir } from "./helpers.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { casaViva } from "./casa-viva.mjs";
import { Apagados, GUARDA, MAX_ITENS } from "../cronologia/rootfs/app/lib/apagados.js";

const CASA = "calendar.casa";
const hoje = ymd(new Date());
const dia = (n) => addDaysYmd(hoje, n);
const as = (d, h, m = 0) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), h, m).toISOString();
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(64)]);
const lixo = (extra = {}) => ({ summary: "Tirar o lixo", start: as(dia(-10), 20), end: as(dia(-10), 20, 15), rrule: "FREQ=DAILY", description: "#rotina\nQuem faz: Ana\nPontos: 5\nLevar para a rua", location: "Garagem", ...extra });

/** A casa com os Apagados ligados, como o server.js faz. */
function casaDos(opcoes = {}) {
  const casa = casaViva(opcoes);
  const abre = casa.abre;
  casa.relogio = 0;
  casa.abre = () => {
    abre();
    casa.apagados = casa.home.trocas.apagados = new Apagados({ dir: casa.dir, log: casa.log, home: casa.home, arquivos: casa.arquivos, nome: (id) => casa.modelo.calendars[id].name, agora: () => Date.now() + casa.relogio, espera: 200 });
  };
  casa.abre();
  casa.apagar = (nome, { quando = "", ...mais } = {}) => {
    const raw = casa.vez(nome, quando) || casa.vez(nome);
    return casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, ...(mais.rid ? { rid: raw.recurrence_id } : {}), ...(mais.proximos ? { proximos: true } : {}) });
  };
  /** O que o calendário mostra, sem os uids: o Home Assistant dá outros aos eventos criados. */
  casa.mostra = (id = CASA) => {
    casa.sincroniza();
    return casa.home.tracked.get(id).events.map((e) => [e.start, e.end, e.summary, e.rrule || "", e.description || "", e.location || ""].join(" · ")).sort();
  };
  casa.anexar = (e) => casa.arquivos.adicionar(`${CASA}|${e.uid}`, { tipo: "manutencao", nome: "nota.pdf", titulo: e.summary, buf: PDF }).id;
  return casa;
}
const pontos = (casa) => casa.store.data.score.entries.map((e) => [e.key, e.who, e.points]);

for (const google of [true, false]) {
  describe(`apagar e trazer de volta${google ? ", no calendário do Google" : ""}`, () => {
    it("a série inteira: os dias tirados, o mudado, os anexos, o Feito e os pontos", async () => {
      const casa = casaDos({ google });
      casa.criar(lixo());
      casa.modelo.remove(CASA, { uid: casa.eventos()[0].uid, recurrence_id: casa.vez("Tirar o lixo", as(dia(2), 20).slice(0, 10)).recurrence_id });
      casa.modelo.calendars[CASA].features = 7;
      const outro = casa.vez("Tirar o lixo", as(dia(3), 20).slice(0, 10));
      casa.modelo.update(CASA, { uid: outro.uid, recurrence_id: outro.recurrence_id, event: { ...lixo(), rrule: undefined, start: as(dia(3), 21), end: as(dia(3), 21, 15) } });
      casa.modelo.calendars[CASA].features = google ? 3 : 7;
      casa.sincroniza();
      const era = casa.eventos()[0].uid;
      const nota = casa.anexar({ uid: era, summary: "Tirar o lixo" });
      const vez = casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10));
      await casa.home.check(casa.chave(vez), true, "App", "rotina", "Ana");
      const antes = casa.mostra();
      const foi = await casa.apagar("Tirar o lixo");
      assert.match(foi.apagado, /^[a-f0-9]{12}$/);
      assert.deepEqual([casa.mostra(), casa.arquivos.contagens()], [[], {}], "saiu do calendário, e os anexos com ele");
      const [x] = casa.apagados.lista();
      assert.deepEqual([x.id, x.summary, x.tipo, x.calendario, x.rrule, x.escopo, x.sem], [foi.apagado, "Tirar o lixo", "rotina", casa.modelo.calendars[CASA].name, "FREQ=DAILY", undefined, undefined]);
      casa.abre(); // o app reinicia: está no disco
      const r = await casa.apagados.voltar([foi.apagado]);
      assert.deepEqual([r.voltaram, r.haviam, r.falhas, r.faltou, r.calendario], [1, 0, [], [], casa.modelo.calendars[CASA].name]);
      assert.deepEqual(casa.mostra(), antes);
      const la = casa.eventos().find((e) => e.rrule);
      assert.notEqual(la.uid, era);
      const chave = casa.chave(casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10)));
      assert.ok(chave.startsWith(`${CASA}|${la.uid}|`));
      assert.deepEqual([Object.keys(casa.store.data.checks), pontos(casa)], [[chave], [[chave, "Ana", 5]]]);
      assert.deepEqual(casa.arquivos.lista(`${CASA}|${la.uid}`).map((a) => a.id), [nota]);
      assert.deepEqual([casa.apagados.lista(), fs.readdirSync(path.join(casa.dir, "apagados"))], [[], []], "saiu dos Apagados");
      // o botão de um aviso que já está no celular tem a chave de antes
      assert.equal(casa.home.trocas.chave(casa.chave(vez)), chave);
      await assert.rejects(casa.apagados.voltar([foi.apagado]), { code: "not_found", message: "Já voltou, ou passou dos 30 dias." });
    });

    it("só um dia da série: volta como um evento só daquele dia, com o Feito dele e uma cópia dos anexos", async () => {
      const casa = casaDos({ google });
      casa.criar(lixo());
      casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
      const vez = casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10));
      await casa.home.check(casa.chave(vez), true, "App", "rotina", "Beto");
      const quantos = casa.mostra().length;
      const { apagado } = await casa.apagar("Tirar o lixo", { quando: as(hoje, 20).slice(0, 10), rid: true });
      assert.equal(casa.mostra().length, quantos - 1);
      const [x] = casa.apagados.lista();
      assert.deepEqual([x.escopo, x.rrule, x.start], ["vez", undefined, vez.start]);
      assert.equal(casa.arquivos.contagens()[`${CASA}|${vez.uid}`], 1, "os anexos continuam com a série");
      assert.equal((await casa.apagados.voltar(apagado)).voltaram, 1);
      assert.equal(casa.mostra().length, quantos);
      const solto = casa.eventos().find((e) => e.uid !== vez.uid);
      assert.deepEqual([solto.rrule || "", solto.summary, casa.arquivos.contagens()[`${CASA}|${solto.uid}`]], ["", "Tirar o lixo", 1]);
      const chave = casa.chave(casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10)));
      assert.deepEqual([Object.keys(casa.store.data.checks), pontos(casa)], [[chave], [[chave, "Beto", 5]]]);
      assert.ok(chave.startsWith(`${CASA}|${solto.uid}|`), chave);
      assert.equal(casa.arquivos.contagens()[`${CASA}|${vez.uid}`], 1);
    });

    it("este e os próximos (o do Selecionar): volta de lá em diante, com o fim da série", async () => {
      const casa = casaDos({ google });
      casa.criar(lixo({ rrule: "FREQ=DAILY;COUNT=20" }));
      const antes = casa.mostra().map((l) => l.replace(/ · FREQ[^·]*/, ""));
      const lidas = [];
      const perto = casa.home.trocas.casa().perto;
      const deles = casa.home.trocas.casa;
      casa.home.trocas.casa = () => ({ ...deles(), perto: (...a) => (lidas.push(a), perto(...a)) });
      const { apagado } = await casa.apagar("Tirar o lixo", { quando: as(dia(4), 20).slice(0, 10), rid: true, proximos: true });
      assert.deepEqual(lidas, [], "o que o app já tem lido basta");
      assert.equal(casa.mostra().length, 14);
      const [x] = casa.apagados.lista();
      assert.deepEqual([x.escopo, new Date(x.start).toISOString(), /UNTIL=/.test(x.rrule)], ["proximos", as(dia(4), 20), true]);
      await casa.apagados.voltar([apagado]);
      assert.deepEqual(casa.mostra().map((l) => l.replace(/ · FREQ[^·]*/, "")), antes);
      assert.equal(casa.eventos().length, 2, "a parte de antes e a que voltou");
    });
  });
}

describe("o que volta, quando nem tudo é como antes", () => {
  it("um evento comum, só com o que a tela sabe dele: o calendário não respondeu a tempo", async () => {
    const casa = casaDos({ google: false });
    casa.criar({ summary: "Festa da Carla", start: as(dia(500), 16), end: as(dia(500), 20), location: "Salão", description: "Levar o bolo" });
    const [e] = casa.eventos();
    const raw = { uid: e.uid, summary: "Festa da Carla", start: as(dia(500), 16), end: as(dia(500), 20), location: "Salão", description: "Levar o bolo" };
    const deles = casa.home.trocas.casa;
    casa.home.trocas.casa = () => ({ ...deles(), perto: () => new Promise(() => {}) });
    await casa.home.trocas.mudar({ cal: CASA, uid: e.uid, raw });
    casa.home.trocas.casa = () => ({ ...deles(), perto: () => Promise.reject(new Error("caiu")) });
    const [x] = casa.apagados.lista();
    assert.deepEqual([x.tipo, x.summary, x.start], ["evento", "Festa da Carla", raw.start]);
    casa.home.trocas.casa = deles;
    await casa.apagados.voltar([x.id]);
    assert.deepEqual(casa.eventos().map((v) => [v.summary, v.location, v.description]), [["Festa da Carla", "Salão", "Levar o bolo"]]);
  });

  it("ninguém sabe como ele era: sai do mesmo jeito, e os anexos com ele", async () => {
    const casa = casaDos({ google: false });
    casa.criar({ summary: "Sumido", start: as(dia(500), 16), end: as(dia(500), 17) });
    const [e] = casa.eventos();
    const deles = casa.home.trocas.casa;
    casa.home.trocas.casa = () => ({ ...deles(), perto: async () => { throw new Error("caiu"); } });
    casa.anexar(e);
    assert.deepEqual(await casa.home.trocas.mudar({ cal: CASA, uid: e.uid }), { entity_id: CASA, uid: e.uid });
    assert.deepEqual([casa.eventos(), casa.apagados.lista(), casa.arquivos.contagens()], [[], [], {}]);
    // nem um erro daqui segura o pedido
    casa.criar({ summary: "Outro", start: as(dia(1), 16), end: as(dia(1), 17) });
    casa.home.trocas.casa = deles;
    casa.home.eventosDe = () => { throw new Error("quebrou"); };
    await casa.home.trocas.mudar({ cal: CASA, uid: casa.eventos()[0].uid });
    assert.deepEqual([casa.eventos(), casa.apagados.lista(), casa.log.lines.at(-1)[0]], [[], [], "warn"]);
  });

  it("o calendário recusou, ou o Home Assistant caiu: continua nos Apagados, com o porquê; depois volta uma vez só", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    const { apagado } = await casa.apagar("Tirar o lixo");
    for (const [como, porque] of [["recusa", "o Home Assistant: failed"], ["cai", "o Home Assistant: disconnected"]]) {
      casa.falhar = () => como;
      const r = await casa.apagados.voltar([apagado]);
      assert.deepEqual([r.voltaram, r.falhas], [0, [{ nome: "Tirar o lixo", erro: porque }]]);
      assert.equal(casa.apagados.lista().length, 1);
      casa.falhar = () => {};
      await casa.volta();
    }
    // criou, e a resposta se perdeu: o toque de novo acha o que entrou
    casa.falhar = () => "demora";
    const r = await casa.apagados.voltar([apagado]);
    assert.deepEqual([r.voltaram, r.falhas, casa.eventos().length, casa.apagados.lista().length], [1, [], 1, 0]);
  });

  it("o calendário não existe mais: diz, e a pessoa escolhe outro", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
    const { apagado } = await casa.apagar("Tirar o lixo");
    const nome = casa.modelo.calendars[CASA].name;
    const estados = casa.home.calState;
    casa.home.calState = () => new Map([...estados()].filter(([id]) => id !== CASA));
    const [x] = casa.apagados.lista();
    assert.deepEqual([x.sem, x.calendario], [true, nome]);
    assert.deepEqual((await casa.apagados.voltar([apagado])).falhas, [{ nome: "Tirar o lixo", erro: `O calendário ${nome} não está mais aqui. Escolha outro.` }]);
    const r = await casa.apagados.voltar([apagado], "calendar.remedios");
    assert.deepEqual([r.voltaram, r.calendario, r.cals], [1, casa.modelo.calendars["calendar.remedios"].name, ["calendar.remedios"]]);
    const [e] = casa.eventos("calendar.remedios");
    assert.deepEqual([e.summary, casa.arquivos.contagens()], ["Tirar o lixo", { [`calendar.remedios|${e.uid}`]: 1 }]);
    // o que só deixa ler também: não há onde criar
    casa.home.calState = () => new Map([[CASA, { state: "off", attributes: { supported_features: 0 } }]]);
    assert.equal(casa.apagados.aceita(CASA), false);
    casa.home.calState = () => new Map();
    assert.equal(casa.apagados.aceita(CASA), true, "o Home Assistant acabou de abrir: ainda não se sabe");
  });

  it("criou, e o calendário demora a mostrar: o Feito, os pontos e os anexos seguem quando ele mostrar", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    const nota = casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
    await casa.home.check(casa.chave(casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10))), true, "App", "rotina", "Ana");
    const { apagado } = await casa.apagar("Tirar o lixo");
    casa.quieto = true;
    assert.equal((await casa.apagados.voltar([apagado])).voltaram, 1);
    assert.deepEqual([casa.apagados.lista(), casa.store.data.trocas.map((t) => t.passo)], [[], ["seguir"]]);
    casa.quieto = false;
    await casa.volta();
    const [e] = casa.eventos();
    const chave = casa.chave(casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10)));
    assert.deepEqual([casa.store.data.trocas, Object.keys(casa.store.data.checks), pontos(casa)], [[], [chave], [[chave, "Ana", 5]]]);
    assert.deepEqual(casa.arquivos.lista(`${CASA}|${e.uid}`).map((a) => a.id), [nota]);
  });

  it("já está no calendário (um backup o trouxe, ou alguém o criou de novo): não entra em dobro", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    const nota = casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
    const { apagado } = await casa.apagar("Tirar o lixo");
    casa.criar(lixo());
    const r = await casa.apagados.voltar([apagado]);
    assert.deepEqual([r.voltaram, r.haviam, casa.eventos().length, casa.arquivos.lista(`${CASA}|${casa.eventos()[0].uid}`).map((a) => a.id)], [1, 1, 1, [nota]]);
    // os anexos que não voltam (o disco) não seguram a série
    const sem = await casa.apagar("Tirar o lixo");
    casa.apagados.arquivos = { porDe() { throw new Error("sem espaço"); } };
    assert.deepEqual([(await casa.apagados.voltar([sem.apagado])).voltaram, casa.log.lines.some(([, l]) => /não voltaram: sem espaço/.test(l))], [1, true]);
    casa.apagados.arquivos = casa.arquivos;
    casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
    // um dia só
    const vez = as(dia(1), 20).slice(0, 10);
    const um = await casa.apagar("Tirar o lixo", { quando: vez, rid: true });
    casa.criar(lixo({ rrule: undefined, start: as(dia(1), 20), end: as(dia(1), 20, 15) }));
    assert.deepEqual([(await casa.apagados.voltar([um.apagado])).haviam, casa.eventos().length], [1, 2]);
    // o mesmo, trazido por fora daqui (a lixeira do Google): o uid não mudou
    const era = casa.eventos()[0];
    const { apagado: outra } = await casa.apagar("Tirar o lixo", { quando: as(dia(5), 20).slice(0, 10) });
    casa.modelo.calendars[CASA].events.push(era);
    casa.sincroniza();
    assert.deepEqual([(await casa.apagados.voltar([outra])).haviam, casa.arquivos.contagens()[`${CASA}|${era.uid}`]], [1, 1]);
  });

  it("um dia que saiu de uma série que depois trocou de uid: o Feito dele segue assim mesmo", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    const vez = casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10));
    await casa.home.check(casa.chave(vez), true, "App", "rotina", "Ana");
    const { apagado } = await casa.apagar("Tirar o lixo", { quando: as(hoje, 20).slice(0, 10), rid: true });
    // no Google, mudar a série é criar outra
    const la = casa.vez("Tirar o lixo", as(dia(1), 20).slice(0, 10));
    await casa.home.trocas.mudar({ cal: CASA, uid: la.uid, raw: la, event: lixo({ start: la.start, end: la.end, location: "Quintal" }) });
    await casa.apagados.voltar([apagado]);
    const chave = casa.chave(casa.vez("Tirar o lixo", as(hoje, 20).slice(0, 10)));
    assert.deepEqual([Object.keys(casa.store.data.checks), pontos(casa)], [[chave], [[chave, "Ana", 5]]]);
  });

  it("vários de uma vez (o Desfazer do Selecionar): uma leitura por calendário, e o que falhou fica", async () => {
    const casa = casaDos({ google: false });
    const nomes = ["Regar as plantas", "Varrer a varanda", "Dar comida ao Rex"];
    for (const summary of nomes) casa.criar(lixo({ summary }));
    const ids = [];
    for (const n of nomes) ids.push((await casa.apagar(n)).apagado);
    assert.deepEqual(casa.apagados.lista().map((x) => x.summary), [...nomes].reverse(), "o mais novo primeiro");
    casa.falhar = (msg) => msg.type.endsWith("create") && msg.event.summary === "Varrer a varanda" && "recusa";
    const r = await casa.apagados.voltar(ids);
    assert.deepEqual([r.voltaram, r.falhas.map((f) => f.nome), casa.apagados.lista().map((x) => x.summary)], [2, ["Varrer a varanda"], ["Varrer a varanda"]]);
    assert.deepEqual(casa.eventos().map((e) => e.summary).sort(), ["Dar comida ao Rex", "Regar as plantas"]);
  });

  it("um dia da série que não sai do calendário escolhido: é dito", async () => {
    const casa = casaDos({ google: false });
    casa.criar(lixo());
    casa.modelo.remove(CASA, { uid: casa.eventos()[0].uid, recurrence_id: casa.vez("Tirar o lixo", as(dia(2), 20).slice(0, 10)).recurrence_id });
    casa.sincroniza();
    const { apagado } = await casa.apagar("Tirar o lixo");
    casa.modelo.calendars["calendar.remedios"].features = 1; // só cria
    const r = await casa.apagados.voltar([apagado], "calendar.remedios");
    assert.deepEqual([r.voltaram, r.faltou.map((f) => [f.motivo, f.eventos, f.quais])], [1, [["dia_a_mais", 1, [`Tirar o lixo em ${dia(2).split("-").reverse().join("/")}`]]]]);
  });
});

describe("o que entra e o que sai dos Apagados", () => {
  it("o que o app apaga por conta própria não entra: a troca do Feito e a do Salvar, no Google", async () => {
    const casa = casaDos();
    casa.criar({ summary: "Arrumar a cama", start: hoje, end: dia(1), description: `#rotina\nQuem faz: Ana\nVolta: 2 dias depois de feita` });
    await casa.home.check(casa.chave(casa.vez("Arrumar a cama")), true, "App", "rotina", "Ana");
    const e = casa.vez("Arrumar a cama");
    await casa.home.trocas.mudar({ cal: CASA, uid: e.uid, raw: e, event: { ...e, summary: "Arrumar as camas" } });
    assert.equal(casa.mandadas.filter((m) => m.type.endsWith("delete")).length, 2);
    assert.deepEqual([casa.apagados.lista(), fs.existsSync(path.join(casa.dir, "apagados.json"))], [[], false]);
  });

  it("o calendário não deixou apagar: não entra", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    casa.falhar = () => "recusa";
    await assert.rejects(casa.apagar("Tirar o lixo"));
    assert.deepEqual([casa.apagados.lista(), casa.eventos().length], [[], 1]);
  });

  it("30 dias, os 300 mais novos, o Restaurar e o Começar do zero", async () => {
    const casa = casaDos();
    casa.criar(lixo());
    casa.anexar({ uid: casa.eventos()[0].uid, summary: "Tirar o lixo" });
    const era = casa.eventos()[0].uid;
    const { apagado } = await casa.apagar("Tirar o lixo");
    const pasta = path.join(casa.dir, "apagados");
    if (process.platform !== "win32") assert.equal(fs.statSync(path.join(casa.dir, "apagados.json")).mode & 0o777, 0o600);
    fs.mkdirSync(path.join(pasta, "de-ninguem"));
    casa.apagados.limpa();
    assert.deepEqual([casa.apagados.lista().length, fs.readdirSync(pasta)], [1, [apagado]], "fica o de quem está aqui");
    casa.relogio = GUARDA + 1000;
    assert.deepEqual(casa.apagados.lista(), []);
    await assert.rejects(casa.apagados.voltar([apagado]), { code: "not_found" });
    casa.apagados.limpa();
    assert.deepEqual([casa.apagados.itens, fs.readdirSync(pasta)], [[], []]);
    casa.relogio = 0;
    // o Restaurar trouxe a série: ela sai daqui; o dia que saiu dela, não
    casa.apagados.saiu({ cal: CASA, uid: era, series: [lixo()] });
    casa.apagados.saiu({ cal: CASA, uid: era, rid: "20261225", escopo: "vez", series: [lixo({ rrule: undefined })] });
    casa.apagados.voltou(new Map([[`${CASA}|${era}`, {}]]));
    assert.deepEqual(casa.apagados.lista().map((x) => x.escopo), ["vez"]);
    casa.apagados.zerar();
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(casa.dir, "apagados.json"), "utf8")), { versao: 1, itens: [] });
    for (let i = 0; i < MAX_ITENS + 5; i++) casa.apagados.itens.push({ id: `x${i}`, em: Date.now(), cal: CASA, uid: "u", series: [lixo()] });
    casa.apagados.saiu({ cal: CASA, uid: era, series: [lixo({ summary: "O mais novo" })] });
    assert.deepEqual([casa.apagados.lista().length, casa.apagados.lista()[0].summary], [MAX_ITENS, "O mais novo"]);
  });

  it("o arquivo estragado, o que não parece um item e o disco cheio: só no log", () => {
    const dir = tmpDir();
    const log = makeLog();
    const home = { calState: () => new Map(), features: () => 7 };
    fs.mkdirSync(path.join(dir, "apagados", "abc"), { recursive: true });
    fs.writeFileSync(path.join(dir, "apagados.json"), "{estragado");
    const a = new Apagados({ dir, log, home });
    assert.deepEqual(a.lista(), []);
    a.limpa();
    assert.ok(fs.existsSync(path.join(dir, "apagados", "abc")), "os anexos ficam até alguém ver");
    fs.writeFileSync(path.join(dir, "apagados.json"), JSON.stringify({ itens: [null, { id: "a" }, { id: "b", em: Date.now(), cal: CASA, uid: "u", series: [] }, { id: "c", em: Date.now(), cal: CASA, uid: "u", series: [{ summary: "X", start: hoje, end: dia(1) }] }] }));
    const b = new Apagados({ dir, log, home });
    assert.deepEqual(b.lista().map((x) => [x.id, x.calendario, x.tipo]), [["c", CASA, "evento"]]);
    b.arq = path.join(dir, "nao", "existe", "apagados.json");
    b.zerar();
    assert.deepEqual(b.lista(), []);
    b.pastas = path.join(dir, "apagados.json"); // não é uma pasta
    b.limpa();
    b.arquivos = { tirarPara() { throw new Error("sem espaço"); }, porDe() { throw new Error("sem espaço"); } };
    assert.ok(b.saiu({ cal: CASA, uid: "u", series: [{ summary: "X", start: hoje, end: dia(1) }] }));
    assert.equal(log.lines.filter(([como]) => como === "warn").length, 5, JSON.stringify(log.lines));
  });
});
