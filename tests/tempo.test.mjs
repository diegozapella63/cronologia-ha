// 1.237.0 (CR-N04): o tempo na agenda: a previsão do Home Assistant na hora do compromisso, a chuva na véspera e os avisos do INMET.
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REGIOES, lerAvisos, linkDoAviso, nomeDoAviso, quandoAviso, ufDe } from "../cronologia/rootfs/app/lib/inmet.js";
import { pelaInternet, tempoDoEvento, tempoTexto } from "../cronologia/rootfs/app/lib/tempo-evento.js";
import { Tempo, acharTempo } from "../cronologia/rootfs/app/lib/tempo.js";
import { AgendaAvisa } from "../cronologia/rootfs/app/lib/agenda-avisa.js";
import { buildDescription } from "../cronologia/rootfs/app/lib/kinds.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";

const H = 3600000;
const no = (dia, h, m = 0) => new Date(2026, 11, dia, h, m).getTime();
const iso = (t) => new Date(t).toISOString();
const linha = (th, td) => `<tr><th align="left">${th}</th><td>${td}</td></tr>`;
const aviso = ({ id = 1, evento = "Tempestade", grau = "Perigo", de = "2026-12-28 14:00:00.0", ate = "2026-12-28 23:59:00.0", area = "Norte Catarinense, Vale do Itajaí", status = "Alert", texto = "INMET publica aviso iniciando em: 28/12/2026 14:00. Chuva entre 30 e 60 mm/h &amp; ventos." } = {}) =>
  `<item><title>x</title><link>https://apiprevmet3.inmet.gov.br/avisos/rss/${id}</link><description><![CDATA[<table>${linha("Status", status)}${linha("Evento", evento)}${linha("Severidade", grau)}${linha("Início", de)}${linha("Fim", ate)}${linha("Descrição", texto)}${linha("Área", `Aviso para as Áreas: ${area}`)}</table>]]></description></item>`;
const rss = (...l) => `<rss><channel>${l.map(aviso).join("")}</channel></rss>`;

describe("os avisos do INMET", () => {
  it("lê o evento, a gravidade, a hora de Brasília, o texto sem a abertura e as regiões", () => {
    const [a] = lerAvisos(rss({ id: 77 }));
    assert.deepEqual(a, { id: "77", evento: "Tempestade", grau: 2, inicio: Date.parse("2026-12-28T17:00:00Z"), fim: Date.parse("2026-12-29T02:59:00Z"), texto: "Chuva entre 30 e 60 mm/h & ventos.", regioes: ["Norte Catarinense", "Vale do Itajaí"] });
    assert.equal(nomeDoAviso(a), "Tempestade: perigo");
    assert.equal(linkDoAviso(a), "https://avisos.inmet.gov.br/77");
  });
  it("o cancelado e o que veio pela metade ficam de fora; nada, nada", () => {
    assert.deepEqual(lerAvisos(rss({ status: "Cancel" }, { grau: "Outro" }, { evento: "" }, { de: "ontem" }, { de: "2026-12-29 14:00:00.0" }, { area: "" })), []);
    assert.deepEqual(lerAvisos(""), []);
    assert.deepEqual(lerAvisos(null), []);
    assert.deepEqual(lerAvisos("<item><description></description></item>"), []);
  });
  it("as regiões são as 137 do IBGE, sem nome repetido, cada uma no seu estado", () => {
    const todas = Object.values(REGIOES).flatMap((l) => l.slice(1));
    assert.equal(todas.length, 137);
    assert.equal(new Set(todas).size, 137);
    assert.equal(Object.keys(REGIOES).length, 27);
    assert.equal(ufDe("Vale do Itajaí"), "SC");
    assert.equal(ufDe("Distrito Federal"), "DF");
    assert.equal(ufDe("Santa Catarina"), "", "o nome do estado não é uma região");
    assert.equal(ufDe(""), "");
    assert.equal(ufDe("Atlântida"), "");
  });
  it("quando: já começou, hoje, amanhã o dia todo, de um dia ao outro e num dia da semana", () => {
    const q = (de, ate, agora) => quandoAviso({ inicio: de, fim: ate }, agora);
    assert.equal(q(no(28, 14), no(28, 23, 59), no(28, 15)), "Até hoje às 23:59");
    assert.equal(q(no(28, 14), no(29, 10), no(28, 15)), "Até amanhã às 10:00");
    assert.equal(q(no(28, 14), no(28, 23, 59), no(28, 9)), "Hoje, das 14:00 às 23:59");
    assert.equal(q(no(29, 0), no(29, 23, 59), no(28, 9)), "Amanhã, o dia todo");
    assert.equal(q(no(28, 14), no(29, 10), no(28, 9)), "De hoje às 14:00 até amanhã às 10:00");
    assert.equal(q(no(30, 8), no(30, 12), no(28, 9)), "Quarta, 30/12, das 08:00 às 12:00");
  });
});

describe("o tempo na hora do compromisso", () => {
  const hora = (h, graus, chance = null, mm = null, como = "cloudy", dia = 28) => [no(dia, h), graus, chance, mm, como];
  const ev = (h, ate, dia = 28) => ({ start: iso(no(dia, h)), end: iso(no(dia, ate)) });
  const agora = no(28, 9);
  it("a primeira hora de chuva dentro dele, com a temperatura do começo", () => {
    const prev = { horas: [hora(15, 27, 10), hora(16, 24.4, 70, 2, "rainy"), hora(17, 22, 90, 5, "pouring"), hora(18, 21, 95)], dias: [] };
    const t = tempoDoEvento(prev, ev(15, 18), agora);
    assert.deepEqual(t, { hora: no(28, 16), chove: true, chance: 70, como: "rainy", graus: 27 });
    assert.equal(tempoTexto(t), "Chuva às 16h · 27°");
    assert.equal(tempoTexto(tempoDoEvento(prev, ev(15, 16), agora)), "27°", "a chuva das 16h não pega o que acaba às 16h");
  });
  it("sem a chance, vale a chuva em mm; sem as duas, o jeito do tempo", () => {
    const de = (h) => tempoTexto(tempoDoEvento({ horas: [h] }, ev(15, 16), agora));
    assert.equal(de(hora(15, 20, null, 0.1, "rainy")), "20°");
    assert.equal(de(hora(15, 20, null, 0.4)), "Chuva às 15h · 20°");
    assert.equal(de(hora(15, null, null, null, "lightning-rainy")), "Chuva às 15h");
    assert.equal(de(hora(15, 20)), "20°");
  });
  it("sem a previsão da hora, a do dia; sem nada, nada", () => {
    const prev = { horas: [hora(9, 20)], dias: [["2026-12-30", 27.2, 18, 80, 9, "rainy"], ["2026-12-31", 30, null, 20, 0, "sunny"]] };
    assert.equal(tempoTexto(tempoDoEvento(prev, ev(15, 16, 30), agora)), "Chuva no dia · 18° a 27°");
    assert.equal(tempoTexto(tempoDoEvento(prev, { start: "2026-12-31", end: "2027-01-01" }, agora)), "30°");
    assert.equal(tempoDoEvento(prev, ev(15, 16, 29), agora), null);
    assert.equal(tempoDoEvento(null, ev(15, 16), agora), null);
    assert.equal(tempoTexto(null), "");
    // o que dura mais de 12 horas leva a do dia
    assert.equal(tempoDoEvento(prev, { start: iso(no(30, 8)), end: iso(no(31, 8)) }, agora).dia, true);
  });
  it("o que está acontecendo olha daqui para a frente, e o que passou não tem", () => {
    const prev = { horas: [hora(9, 20, 90), hora(10, 21, 0), hora(11, 22, 80)], dias: [] };
    assert.equal(tempoTexto(tempoDoEvento(prev, ev(8, 12), no(28, 10, 30))), "Chuva às 11h · 21°");
    assert.equal(tempoDoEvento(prev, ev(8, 9), no(28, 10)), null);
    assert.equal(tempoTexto(tempoDoEvento(prev, ev(10, 10), agora)), "21°", "o que não tem duração");
  });
  it("a reunião pela internet não tem tempo", () => {
    for (const l of ["https://meet.google.com/abc", "Online", "zoom.us/j/1", "Microsoft Teams", "Google Meet"]) assert.equal(pelaInternet(l), true, l);
    for (const l of ["", null, "Rua das Flores, 10", "Parque"]) assert.equal(pelaInternet(l), false, String(l));
  });
});

describe("o app lê e avisa", () => {
  let app, sent, mandados, pedidos, evs, erroHa, resposta, tempo, home, mudou, avisos;
  const horas = (...l) => l.map(([dia, h, graus, chance]) => ({ datetime: iso(no(dia, h)), temperature: graus, precipitation_probability: chance, condition: chance > 50 ? "rainy" : "sunny" }));
  beforeEach(() => {
    app = {};
    sent = {};
    mandados = [];
    pedidos = [];
    evs = {};
    erroHa = null;
    resposta = { hourly: horas([29, 15, 28, 0], [29, 16, 24, 80]), daily: [{ datetime: iso(no(29, 12)), temperature: 29, templow: 19, precipitation_probability: 80, condition: "rainy" }] };
    mudou = 0;
    avisos = [];
    const store = { data: { app, sent, checks: {}, avisar: {}, calendars: {} }, save() {}, markSent(k, etapa, celulares) { sent[k] = { ...(sent[k] || {}), [etapa]: iso(Date.now()), targets: celulares }; } };
    const log = { info() {}, warn: (m) => avisos.push(m) };
    home = {
      ha: { send: async (m) => { pedidos.push(m.service_data.type); if (erroHa) throw new Error(erroHa); return { response: { "weather.casa": { forecast: resposta[m.service_data.type] } } }; } },
      index: { people: [{ name: "Ana" }, { name: "Beto" }, { name: "Rex", pet: true }] },
      persons: new Map(),
      tracked: new Map(),
      track: (c) => home.tracked.set(c, 1),
      calReg: () => ({}),
      calState: () => new Map([["calendar.ana", { attributes: {} }], ["calendar.casa", { attributes: {} }]]),
      features: () => 7,
      phonesOf: (n) => home.ownPhones(n),
      ownPhones: (n) => ({ Ana: ["mobile_app_ana"], Beto: ["mobile_app_beto"] })[n] || [],
      eventosDe: (c) => evs[c] || [],
      changed: () => (mudou += 1),
    };
    app.people = { Ana: { cal: "calendar.ana" } };
    home.agenda = new AgendaAvisa({ store, log, home, mandar: async (celular, a) => mandados.push([celular, a]) });
    tempo = new Tempo({ store, log, home, url: "http://inmet", buscar: async (url) => { pedidos.push(url); return resposta.inmet instanceof Error ? Promise.reject(resposta.inmet) : { ok: resposta.status == null, status: resposta.status, text: async () => resposta.inmet || rss() }; } });
    tempo.estados([{ entity_id: "weather.casa", state: "sunny", attributes: { supported_features: 3 } }]);
  });
  const ev = (summary, dia, h, mais = {}) => ({ uid: summary, summary, start: iso(no(dia, h)), end: iso(no(dia, h + 2)), ...mais });

  it("a previsão da casa é a primeira que responde", () => {
    const w = (id, state, f) => ({ entity_id: id, state, attributes: { supported_features: f } });
    assert.deepEqual(acharTempo([w("weather.b", "sunny", 1), w("weather.a", "unavailable", 3), w("weather.c", "rainy", 3), null]), { id: "weather.b", faz: 1 });
    assert.equal(acharTempo([]), null);
    assert.equal(acharTempo(undefined), null);
    assert.deepEqual(acharTempo([{ entity_id: "weather.b", state: "sunny" }]), { id: "weather.b", faz: 0 });
  });

  it("desligado, não pergunta nada; a tela só sabe se há previsão", async () => {
    await tempo.tick(no(28, 18));
    assert.deepEqual(pedidos, []);
    assert.deepEqual(tempo.indice(no(28, 18)), { tem: true });
    tempo.estados([]);
    assert.deepEqual(tempo.indice(), { tem: false });
    app.tempo_on = true;
    await tempo.tick(no(28, 18));
    assert.deepEqual(pedidos, [], "sem previsão na casa");
  });

  it("ligado, lê por hora e por dia a cada 30 minutos; falhou, em 5, e a de antes vale por 3 horas", async () => {
    app.tempo_on = true;
    await tempo.tick(no(28, 10));
    assert.deepEqual(pedidos, ["hourly", "daily"]);
    assert.equal(tempoTexto(tempo.doEvento(ev("Churrasco", 29, 15), no(28, 10))), "Chuva às 16h · 28°");
    assert.equal(tempo.indice(no(28, 10)).dias[0][1], 29);
    await tempo.tick(no(28, 10, 29));
    assert.equal(pedidos.length, 2);
    erroHa = "sem resposta";
    await tempo.tick(no(28, 10, 31));
    await tempo.tick(no(28, 10, 33));
    assert.equal(pedidos.length, 4);
    await tempo.tick(no(28, 10, 37));
    assert.equal(pedidos.length, 6);
    assert.equal(avisos.filter((m) => /Previsão do tempo: sem resposta/.test(m)).length, 1, "o mesmo erro, uma vez no registro");
    assert.ok(tempo.indice(no(28, 12)).horas);
    assert.equal(tempo.indice(no(28, 14)).horas, undefined);
    assert.equal(tempo.doEvento(ev("Churrasco", 29, 15), no(28, 14)), null);
  });

  it("a integração que só dá o dia: só pergunta o dia", async () => {
    app.chuva_vespera = true;
    tempo.estados([{ entity_id: "weather.casa", state: "sunny", attributes: { supported_features: 1 } }]);
    await tempo.tick(no(28, 10));
    assert.deepEqual(pedidos, ["daily"]);
    resposta.daily = undefined;
    await tempo.mudou();
    assert.deepEqual(tempo.prev, { horas: [], dias: [] });
  });

  it("remédio, reunião pela internet e dia com ninguém em casa: sem tempo", async () => {
    app.tempo_on = true;
    await tempo.tick(no(28, 10));
    const t = (mais) => tempo.doEvento(ev("X", 29, 15, mais), no(28, 10));
    assert.equal(t({ location: "https://meet.google.com/x" }), null);
    assert.equal(t({ description: buildDescription({ kind: "remedio", who: "Ana" }) }), null);
    app.away = { from: "2026-12-29", to: "2026-12-30" };
    assert.equal(t({}), null);
  });

  it("às 18h, a chuva de amanhã: cada celular recebe um aviso só, uma vez", async () => {
    app.chuva_vespera = true;
    evs["calendar.ana"] = [ev("Corrida", 29, 15, { location: "Parque" }), ev("Seco", 29, 10), ev("Dia todo", 29, 0, { start: "2026-12-29", end: "2026-12-30" }), ev("Hoje", 28, 19)];
    evs["calendar.casa"] = [ev("Churrasco", 29, 14)];
    await tempo.tick(no(28, 17));
    assert.equal(mandados.length, 0);
    await tempo.tick(no(28, 18));
    assert.deepEqual(mandados.map(([c, a]) => [c, a.title, a.message]), [
      ["mobile_app_ana", "🌧️ Chuva nos compromissos de amanhã", "10:00 Seco: chuva no dia\n14:00 Churrasco: chuva no dia\n15:00 Corrida: chuva às 16h"],
      ["mobile_app_beto", "🌧️ Chuva amanhã", "Churrasco, às 14:00"],
    ]);
    assert.deepEqual([...home.tracked.keys()], ["calendar.ana", "calendar.casa"]);
    await tempo.tick(no(28, 18, 1));
    assert.equal(mandados.length, 2);
    // um só, com a hora e o local
    mandados.length = 0;
    delete evs["calendar.casa"];
    evs["calendar.ana"] = [ev("Feira", 29, 16, { location: "Praça\nCentral" })];
    await tempo.tick(no(28, 19));
    assert.deepEqual([mandados[0][1].title, mandados[0][1].message], ["🌧️ Chuva amanhã às 16h", "Feira, às 16:00 · Praça Central"]);
    // depois das 21h, não acorda ninguém
    evs["calendar.ana"] = [ev("Outra", 29, 16)];
    await tempo.tick(no(28, 21));
    assert.equal(mandados.length, 1);
  });

  it("o Perigo e o Grande Perigo da região chegam a todos, uma vez, com o link do INMET", async () => {
    app.inmet = "Norte Catarinense";
    resposta.inmet = rss({ id: 5 }, { id: 6, grau: "Perigo Potencial" }, { id: 7, area: "Sul Catarinense" }, { id: 8, grau: "Grande Perigo", evento: "Vendaval", de: "2026-12-30 14:00:00.0", ate: "2026-12-30 20:00:00.0" });
    await tempo.tick(no(28, 9));
    assert.deepEqual(pedidos, ["http://inmet"]);
    assert.deepEqual(mandados.map(([c, a]) => [c, a.title]), [["mobile_app_ana", "⚠️ Tempestade: perigo"], ["mobile_app_beto", "⚠️ Tempestade: perigo"]]);
    const [, a] = mandados[0];
    assert.match(a.message, /^Hoje, das \d\d:00 às \d\d:59\. Chuva entre 30 e 60 mm\/h & ventos\. Fonte: INMET, Norte Catarinense\.$/);
    assert.equal(a.data.url, "https://avisos.inmet.gov.br/5");
    assert.equal(a.data.channel, "Tempestade");
    const ix = tempo.indice(no(28, 9));
    assert.deepEqual(ix.avisos.map((x) => x.id), ["8", "5"], "os dois na tela, o mais grave antes");
    assert.equal("regioes" in ix.avisos[0], false);
    assert.equal(ix.mudo, false);
    // o INMET publicou de novo o mesmo aviso, com outro número: não toca outra vez
    resposta.inmet = rss({ id: 9 });
    await tempo.tick(no(28, 10));
    assert.equal(mandados.length, 2);
    // o que já foi continua anotado enquanto o aviso vale
    const k = Object.keys(sent)[0];
    sent[k].on = iso(no(27, 9));
    await tempo.tick(no(28, 10, 1));
    assert.notEqual(sent[k].on, iso(no(27, 9)));
    assert.equal(mandados.length, 2);
  });

  it("de noite, só o que está perto; o resto espera a manhã", async () => {
    app.inmet = "Norte Catarinense";
    const brasilia = (t) => iso(t - 3 * H).replace("T", " ").replace("Z", "");
    resposta.inmet = rss({ id: 1, de: brasilia(no(29, 9)), ate: brasilia(no(29, 20)) });
    await tempo.tick(no(28, 23));
    assert.equal(mandados.length, 0);
    await tempo.tick(no(29, 6, 30));
    assert.equal(mandados.length, 2, "faltam menos de 3 horas");
  });

  it("o INMET fora do ar: a tela diz, depois de 3 horas sem ele", async () => {
    app.inmet = "Norte Catarinense";
    await tempo.tick(no(28, 9));
    assert.equal(tempo.indice(no(28, 9)).mudo, false);
    resposta.status = 503;
    await tempo.tick(no(28, 10));
    assert.match(avisos.join(), /Avisos do INMET: o INMET respondeu 503/);
    assert.equal(tempo.indice(no(28, 11)).mudo, false);
    assert.equal(tempo.indice(no(28, 13)).mudo, true);
    const m = mudou;
    await tempo.mudou();
    assert.ok(mudou > m);
  });

  it("as opções guardadas são conferidas", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cron-tempo-"));
    const s = new Store(dir, { info() {}, warn() {}, error() {} });
    s.setApp({ tempo_on: true, chuva_vespera: true, inmet: "Sul Goiano" });
    const { tempo_on, chuva_vespera, inmet } = s.data.app;
    assert.deepEqual([tempo_on, chuva_vespera, inmet], [true, true, "Sul Goiano"]);
    s.setApp({ tempo_on: false, chuva_vespera: 1, inmet: "Goiás" });
    assert.deepEqual([s.data.app.tempo_on, s.data.app.chuva_vespera, s.data.app.inmet].filter(Boolean), []);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
