// Integração, 1.221.0: os remédios, as rotinas, as contas e as manutenções vão no backup, no .zip e no .json, e o Restaurar e o
// Importar põem de volta nos calendários os que faltam, com as marcações e os pontos deles (antes, só os ajustes voltavam). Com o
// Home Assistant fora, nada é trocado nem apagado pela metade; o calendário que não responde é dito.
import { startStack, day, isoAt, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readZip, makeZip } from "../../cronologia/rootfs/app/lib/zip.js";
import { parseKind } from "../../cronologia/rootfs/app/lib/kinds.js";
import { parseICS } from "../../frontend/src/ics.js";

const CASA = "calendar.casa";
const PLACAR = { score: { enabled: true, participants: ["Davi", "Aurora"], period: "semana" } };
const importar = (stack, corpo, nome) => fetch(`${stack.url}/api/import`, { method: "POST", body: corpo, headers: { "x-file-name": encodeURIComponent(nome) } });
const exportar = async (stack, fmt) => Buffer.from(await (await fetch(`${stack.url}/api/export/${fmt}`)).arrayBuffer());
/** O que os calendários da casa mostram dos eventos do app: «dia nome», um por vez. */
const doApp = async (stack) => {
  const out = [];
  for (const cal of [CASA, "calendar.remedios", "calendar.pessoal"]) for (const e of await stack.events(cal, -60, 380)) if (parseKind(e.description)) out.push(`${cal} ${e.start} ${e.summary} ${e.rrule || ""}`);
  return out.sort();
};
const quantos = (cals) => cals.flatMap((c) => c.events).length;

describe("o backup traz os eventos do app de volta", () => {
  let stack;
  let c;
  let h;
  let antes;
  let total;
  before(async () => {
    stack = await startStack();
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.tracked.length >= 2 && x.maint.length >= 4, "a casa de mentira");
    await c.call("cronologia/prefs/set_app", { prefs: PLACAR });
    await h.wait((x) => x.score.enabled, "o placar");
    const louca = h.latest.routines.find((r) => r.summary === "Lavar a louça" && !r.yesterday);
    await c.call("cronologia/check/set", { key: louca.key, done: true, kind: "rotina", who: "Davi" });
    antes = await doApp(stack);
    total = quantos(JSON.parse(await exportar(stack, "json")).events);
    assert.ok(total >= 15 && antes.length > 60, `${total} cadastros, ${antes.length} vezes`);
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  /** Os do app e a louça de hoje feita por Davi, com os pontos dela. */
  const voltou = async () => {
    assert.deepEqual(await doApp(stack), antes);
    // (a louça na espera, e não depois dela: com o computador cheio, o índice de um instante antes da troca ainda chegava)
    const feita = (x) => x.routines.some((r) => r.summary === "Lavar a louça" && !r.yesterday && r.done);
    await h.wait((x) => feita(x) && x.score.rows.some((r) => r.name === "Davi" && r.points > 0) && x.maint.length >= 4, "a louça de hoje feita e o placar de volta");
    const j = JSON.parse(await exportar(stack, "json"));
    const [k] = Object.keys(j.checks);
    const uids = new Set(j.events.flatMap((x) => x.events.map((e) => `${x.entity_id}|${e.uid}`)));
    assert.ok(uids.has(k.split("|").slice(0, 2).join("|")), "a marcação é a do evento que está no calendário agora");
    assert.equal(j.score.entries.find((e) => e.title === "Lavar a louça").key, k);
  };
  const zerar = async () => {
    const z = await c.call("cronologia/data/reset");
    assert.deepEqual([z.events, z.ficou], [total, []]);
    assert.deepEqual(await doApp(stack), []);
  };

  it("Criar backup, Começar do zero, Restaurar: tudo volta uma vez; restaurar de novo não cria nada", async () => {
    const feito = await c.call("cronologia/backups/create");
    assert.deepEqual(feito.fora, []);
    await zerar();
    const r = await c.call("cronologia/backups/restore", { name: feito.name });
    assert.deepEqual([r.events, r.haviam, r.faltou, r.traz_eventos], [total, 0, [], true]);
    await voltou();
    const de_novo = await c.call("cronologia/backups/restore", { name: feito.name });
    assert.deepEqual([de_novo.events, de_novo.haviam], [0, total]);
    await voltou();
  });
  it("Exportar e Importar: o .zip e o .json também, e só o que falta", async () => {
    const zip = await exportar(stack, "zip");
    const json = await exportar(stack, "json");
    await zerar();
    const r = await (await importar(stack, zip, "tudo.zip")).json();
    assert.deepEqual([r.events, r.faltou, r.traz_eventos], [total, [], true]);
    await voltou();
    const filtro = (await stack.events(CASA)).find((e) => e.summary === "Trocar o filtro de água");
    await c.call("calendar/event/delete", { entity_id: CASA, uid: filtro.uid });
    const s = await (await importar(stack, json, "dados.json")).json();
    assert.deepEqual([s.events, s.haviam], [1, total - 1]);
    await voltou();
  });
  it("um backup de antes da 1.221.0 não traz os eventos, e a resposta diz", async () => {
    const { events, ...velho } = JSON.parse(await exportar(stack, "json"));
    const r = await (await importar(stack, JSON.stringify(velho), "velho.json")).json();
    assert.deepEqual([r.traz_eventos, r.events, r.faltou], [false, 0, []]);
    await voltou();
  });
  it("o calendário que não existe mais: o de mesmo nome, com as marcações; sem ele, a resposta diz", async () => {
    const j = JSON.parse(await exportar(stack, "json"));
    const s = JSON.stringify(j).replaceAll("calendar.casa", "calendar.casa_antiga");
    const r = await (await importar(stack, s, "outra-casa.json")).json();
    assert.deepEqual([r.events, r.haviam, r.faltou], [0, total, []]);
    await voltou();
    const sem = JSON.parse(s.replaceAll("calendar.casa_antiga", "calendar.sitio"));
    sem.events = sem.events.filter((x) => x.entity_id === "calendar.sitio").map((x) => ({ ...x, name: "Sítio" }));
    const t = await (await importar(stack, JSON.stringify(sem), "sitio.json")).json();
    assert.deepEqual([t.events, t.faltou.map((x) => [x.nome, x.eventos, x.motivo])], [0, [["Sítio", quantos(sem.events), "sem_calendario"]]]);
    await importar(stack, JSON.stringify(j), "volta.json");
    await voltou();
  });
  it("dois toques em Restaurar não criam em dobro: o segundo espera a vez", async () => {
    const feito = (await c.call("cronologia/backups/list")).backups[0];
    await zerar();
    const [a, b] = await Promise.allSettled([1, 2].map(() => c.call("cronologia/backups/restore", { name: feito.name })));
    assert.equal(a.status, "fulfilled");
    assert.deepEqual([b.status, b.reason.code, b.reason.message], ["rejected", "busy", "Os dados já estão sendo trocados. Espere terminar."]);
    await voltou();
  });
  it("o integracao.json, que fica na mesma pasta dos backups, é recusado e nada muda", async () => {
    const feio = fs.readFileSync(path.join(stack.dirs.share, "cronologia", "integracao.json"));
    const res = await importar(stack, feio, "integracao.json");
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "Este arquivo não é um backup do CronologIA. Escolha o arquivo de um Exportar ou de um backup.", code: "invalid_format" });
    await voltou();
  });
  it("Começar do zero diz o que ficou: o evento que o calendário não deixou apagar", async () => {
    await stack.falhas({ ws: ["calendar/event/delete"] });
    const z = await c.call("cronologia/data/reset");
    await stack.falhas({});
    assert.equal(z.events, 0);
    assert.deepEqual(z.ficou.map((x) => x.motivo), z.ficou.map(() => "ficou"));
    assert.equal(z.ficou.reduce((n, x) => n + x.eventos, 0), total);
    assert.ok(z.ficou.every((x) => x.quais.length && x.quais.length <= 3), JSON.stringify(z.ficou));
    assert.deepEqual(await doApp(stack), antes);
    const v = (await c.call("cronologia/versions/list")).find((x) => x.reason === "antes-de-zerar");
    await c.call("cronologia/versions/restore", { name: v.name });
    await voltou();
  });
});

describe("um item mudado depois do backup, num calendário que não edita (o Google): Restaurar não o põe em dobro", () => {
  let stack;
  let c;
  let h;
  before(async () => {
    stack = await startStack({ fakeEnv: { FAKE_NO_UPDATE: CASA } });
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.tracked.length >= 2 && x.maint.length >= 4, "a casa de mentira");
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const dose = (hora) => ({ summary: "Vitamina K", start: isoAt(0, hora), end: isoAt(0, hora, 15), rrule: "FREQ=DAILY", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });
  const hojeNo = async (nome) => (await stack.events(CASA, 0, 1)).filter((e) => e.summary === nome);
  it("o remédio das 8 que passou para as 9 fica só às 9, e a resposta traz os dois horários; o Adicionar põe também o das 8, com o Tomei dele", async () => {
    await c.call("calendar/event/create", { entity_id: CASA, event: dose(8) });
    const [das8] = await hojeNo("Vitamina K");
    const tomada = `${CASA}|${das8.uid}|${das8.recurrence_id}`;
    await c.call("cronologia/check/set", { key: tomada, done: true, kind: "remedio", who: "Ana" });
    const feito = await c.call("cronologia/backups/create");
    // o Salvar da tela no Google: apaga e cria, e o evento ganha outro uid
    await c.call("calendar/event/delete", { entity_id: CASA, uid: das8.uid });
    await c.call("calendar/event/create", { entity_id: CASA, event: dose(9) });
    const horas = async () => (await hojeNo("Vitamina K")).map((e) => e.start.slice(11, 16)).sort();
    for (let i = 0; i < 2; i++) {
      const r = await c.call("cronologia/backups/restore", { name: feito.name });
      assert.deepEqual([r.events, r.faltou, r.parecidos.map((x) => [x.name, x.serie.uid, x.serie.start, x.la.start])], [0, [], [["Casa", das8.uid, dose(8).start, dose(9).start]]]);
      assert.deepEqual(await horas(), ["09:00"]);
    }
    const [p] = (await c.call("cronologia/backups/restore", { name: feito.name })).parecidos;
    const sim = await c.call("cronologia/data/bring", { events: [{ entity_id: p.entity_id, name: p.name, events: [p.serie] }] });
    assert.deepEqual([sim.events, sim.faltou, await horas()], [1, [], ["08:00", "09:00"]]);
    const novo = (await hojeNo("Vitamina K")).find((e) => e.start === dose(8).start);
    assert.notEqual(novo.uid, das8.uid);
    const { checks } = JSON.parse(await exportar(stack, "json"));
    assert.equal(checks[`${CASA}|${novo.uid}|${novo.recurrence_id}`].by, "Ana", JSON.stringify(checks));
    assert.equal(tomada in checks, false);
    // dois toques: o segundo acha o primeiro
    assert.deepEqual([(await c.call("cronologia/data/bring", { events: [{ entity_id: p.entity_id, name: p.name, events: [p.serie] }] })).haviam, await horas()], [1, ["08:00", "09:00"]]);
    await assert.rejects(c.call("cronologia/data/bring", { events: [{ entity_id: "light.sala", events: [p.serie] }] }), { code: "invalid_format", message: "Evento inválido" });
  });
  it("um backup de meses atrás, com o que já passou de um ano: nada volta em dobro", async () => {
    const soltos = [["Conta de luz", -390, "#conta\nValor: R$ 210,00"], ["Conta de luz", -370, "#conta\nValor: R$ 198,40"], ["Limpar a caixa d'água", -1300, "#rotina\nQuem faz: Beto"]];
    for (const [summary, n, description] of soltos) await c.call("calendar/event/create", { entity_id: CASA, event: { summary, start: day(n), end: day(n + 1), description } });
    const velhos = async () => [...(await stack.events(CASA, -1400, -1200)), ...(await stack.events(CASA, -400, -369))].filter((e) => soltos.some(([s]) => s === e.summary)).map((e) => ({ uid: e.uid, summary: e.summary, start: e.start, end: e.end, description: e.description }));
    const dados = JSON.parse(await exportar(stack, "json"));
    const casa = dados.events.find((x) => x.entity_id === CASA);
    const antes = await velhos();
    assert.equal(antes.length, 3);
    casa.events.push(...antes);
    for (let i = 0; i < 2; i++) {
      const r = await (await importar(stack, JSON.stringify(dados), "casa.json")).json();
      assert.deepEqual([r.events, r.faltou, r.parecidos], [0, [], []]);
      assert.deepEqual(await velhos(), antes);
    }
  });
});

describe("a agenda (.ics): o que se repete vai uma vez, e volta sem dobrar", () => {
  let stack;
  let c;
  before(async () => {
    stack = await startStack({ fakeEnv: { FAKE_NO_UPDATE: "calendar.casa" } });
    c = await stack.client();
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const ics = async (de, ate) => parseICS(await (await fetch(`${stack.url}/api/export/ics?calendars=${CASA}&start=${encodeURIComponent(isoAt(de, 0))}&end=${encodeURIComponent(isoAt(ate, 0))}`)).text());

  it("30 dias da Casa: um evento por cadastro, com a repetição, o dia tirado e o mudado", async () => {
    const louca = (await stack.events(CASA, 0, 9)).filter((e) => e.summary === "Lavar a louça");
    await c.call("calendar/event/delete", { entity_id: CASA, uid: louca[2].uid, recurrence_id: louca[2].recurrence_id });
    const itens = await ics(0, 30);
    const vezes = await stack.events(CASA, 0, 30);
    assert.equal(itens.length, new Set(vezes.map((e) => e.uid)).size);
    assert.ok(vezes.length > itens.length * 3, `${vezes.length} vezes de ${itens.length} cadastros`);
    const [l] = itens.filter((i) => i.title === "Lavar a louça");
    assert.match(l.rrule, /^FREQ=/);
    assert.deepEqual(l.fora, [louca[2].start]);
  });
  it("o que não se repete só vai se cai no período", async () => {
    const [perto, longe] = [await ics(0, 2), await ics(0, 200)];
    const soltos = (x) => x.filter((i) => !i.rrule).map((i) => i.title);
    assert.ok(soltos(longe).includes("Trocar o filtro de água") && !soltos(perto).includes("Trocar o filtro de água"), `${soltos(perto)} / ${soltos(longe)}`);
  });
  it("Escolher .ics: a série com o dia tirado e o mudado entra assim no calendário", async () => {
    const serie = { summary: "Regar a horta", start: day(1), end: day(2), rrule: "FREQ=DAILY", fora: [day(2)], mudadas: [{ de: day(3), summary: "Regar a horta", start: isoAt(3, 18), end: isoAt(3, 19) }] };
    await c.call("calendar/event/create", { entity_id: CASA, event: serie });
    const horta = (await stack.events(CASA, 0, 6)).filter((e) => e.summary === "Regar a horta");
    assert.deepEqual(horta.map((e) => e.start.slice(0, 16)).sort(), [day(1), `${day(3)}T18:00`, day(4), day(5)]);
    await assert.rejects(c.call("calendar/event/create", { entity_id: CASA, event: { ...serie, rrule: "FREQ=SEMPRE" } }), { code: "invalid_format" });
  });
});

describe("1.221.0: salvar com o Home Assistant fora", () => {
  let stack;
  let c;
  before(async () => {
    stack = await startStack();
    c = await stack.client();
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  it("falha na hora, com a frase da família, e nada é criado sozinho quando ele volta; a leitura espera por ele", async () => {
    const novo = () => c.call("calendar/event/create", { entity_id: CASA, event: { summary: "Dentista na queda", start: isoAt(1, 10), end: isoAt(1, 11) } }).then(() => "criado", (e) => e.message);
    const daQueda = async () => (await stack.events(CASA, 0, 3)).filter((e) => e.summary === "Dentista na queda").length;
    await stack.derrubarHa();
    // quem via «Salvando…» fechava a janela e tentava de novo: os dois esperavam, e os dois entravam
    const tentativas = [novo(), novo()];
    const aviso = c.call("cronologia/todo/add", { entity_id: "todo.casa", task: { summary: "Comprar pilhas" } }).then(() => "criada", (e) => e.message);
    const lista = c.call("cronologia/registry");
    const primeira = await Promise.race([...tentativas, lista.then(() => "leu"), new Promise((r) => setTimeout(() => r("esperando"), 2500))]);
    assert.equal(primeira, "Sem conexão com o Home Assistant. Tente de novo.");
    await stack.levantarHa();
    assert.deepEqual([...(await Promise.all(tentativas)), await aviso], Array(3).fill("Sem conexão com o Home Assistant. Tente de novo."));
    assert.equal(await daQueda(), 0);
    assert.equal(await novo(), "criado");
    assert.equal(await daQueda(), 1);
    assert.ok(await lista);
  });
});

describe("com o Home Assistant fora, nada é trocado nem apagado pela metade", () => {
  let stack;
  let c;
  const SEM = "Sem conexão com o Home Assistant. Tente de novo.";
  before(async () => {
    stack = await startStack({ data: { app: PLACAR, checks: { "calendar.casa|x|2026-01-01": { at: new Date().toISOString(), by: "Davi" } } } });
    c = await stack.client();
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  it("Começar do zero, Restaurar, Importar, Criar backup e Exportar dizem que não há conexão, e os dados ficam como estavam", async () => {
    const feito = await c.call("cronologia/backups/create");
    const json = await exportar(stack, "json");
    await stack.derrubarHa();
    const guardado = () => {
      const { calendars, checks, score, app } = JSON.parse(fs.readFileSync(path.join(stack.dirs.data, "cronologia.json"), "utf8"));
      return { calendars, checks, entries: (score || {}).entries || [], accent: app.accent };
    };
    const antes = guardado();
    const pedidos = await Promise.all([
      c.call("cronologia/data/reset").catch((e) => e),
      c.call("cronologia/backups/create").catch((e) => e),
      fetch(`${stack.url}/api/export/json`).then((r) => r.json()),
      fetch(`${stack.url}/api/export/zip`).then((r) => r.json()),
    ]);
    assert.deepEqual(pedidos.map((x) => x.message || x.error), [SEM, SEM, SEM, SEM]);
    const depois = await Promise.all([c.call("cronologia/backups/restore", { name: feito.name }).catch((e) => e)]);
    assert.deepEqual([depois[0].code, depois[0].message], ["ha_fora", SEM]);
    const res = await importar(stack, json, "dados.json");
    assert.deepEqual([res.status, await res.json()], [400, { error: SEM, code: "ha_fora" }]);
    assert.deepEqual(guardado(), { ...antes, calendars: antes.calendars || {} });
    assert.equal(fs.existsSync(path.join(stack.dirs.data, "versoes")) && fs.readdirSync(path.join(stack.dirs.data, "versoes")).some((n) => /antes-de/.test(n)), false, "nem a cópia de antes");
    // 1.222.0: nem um arquivo sem eventos entra: sem o Home Assistant não há como conferir quem administra
    const { events, ...velho } = JSON.parse(json);
    assert.equal((await importar(stack, JSON.stringify(velho), "velho.json")).status, 400);
  });
});

describe("um calendário que não responde", () => {
  let stack;
  let c;
  before(async () => {
    stack = await startStack();
    c = await stack.client();
    const h = await stack.home(c);
    await h.wait((x) => x.tracked.length >= 2 && x.maint.length >= 4, "a casa de mentira");
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  it("o backup diz quais ficaram de fora; Restaurar não cria nada às cegas nele; Começar do zero não mexe nele e diz", async () => {
    const inteiro = await exportar(stack, "zip");
    const antes = await doApp(stack);
    const eventos = JSON.parse(await exportar(stack, "json")).events;
    const daCasa = quantos(eventos.filter((x) => x.entity_id === CASA));
    await stack.falhas({ rest: [CASA] });
    const feito = await c.call("cronologia/backups/create");
    assert.deepEqual(feito.fora, ["Casa"]);
    const zip = readZip(fs.readFileSync(path.join(stack.dirs.share, "cronologia", feito.name)));
    assert.deepEqual(JSON.parse(zip.find((f) => f.name === "cronologia.json").data).calendarios_fora, ["Casa"]);
    assert.match(zip.find((f) => f.name === "LEIA-ME.txt").data.toString(), /fora dele: Casa\./);
    const r = await (await importar(stack, inteiro, "tudo.zip")).json();
    assert.deepEqual([r.events, r.faltou.map((x) => [x.nome, x.eventos, x.motivo])], [0, [["Casa", daCasa, "sem_resposta"]]]);
    const z = await c.call("cronologia/data/reset");
    assert.deepEqual([z.events, z.ficou], [quantos(eventos) - daCasa, [{ nome: "Casa", eventos: 0, motivo: "sem_resposta", quais: [] }]]);
    await stack.falhas({});
    assert.deepEqual(await doApp(stack), antes.filter((x) => x.startsWith(CASA)), "a Casa ficou como estava");
    const v = await (await importar(stack, inteiro, "tudo.zip")).json();
    assert.deepEqual([v.events, v.haviam, v.faltou], [quantos(eventos) - daCasa, daCasa, []]);
    assert.deepEqual(await doApp(stack), antes);
  });
  it("um .zip refeito no Mac também traz os eventos", async () => {
    const json = readZip(await exportar(stack, "zip")).find((f) => f.name === "cronologia.json").data.toString();
    const mac = makeZip([{ name: "__MACOSX/Backup/._cronologia.json", data: "junk" }, { name: "Backup/cronologia.json", data: json }]);
    const r = await (await importar(stack, mac, "Backup.zip")).json();
    assert.deepEqual([r.events, r.traz_eventos, r.haviam > 0], [0, true, true]);
  });
});
