// Integração (1.231.0; o dono: "Limite zerado pode iniciar sub agentes e fazer todos os apps e todas as ideias"): os Apagados dos
// últimos 30 dias (CR-R43), o último dia e o último dia útil do mês (CR-R41) e as cópias antigas de rotinas no Google (CR-R48), no
// servidor de verdade contra o Home Assistant de mentira. O calendar.casa só cria e apaga, como o do Google.
import { startStack, day, isoAt, ymd, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { readZip } from "../../cronologia/rootfs/app/lib/zip.js";

const CASA = "calendar.casa";
const PESSOAL = "calendar.pessoal";
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(200)]);
const SEM_CONEXAO = "Sem conexão com o Home Assistant. Tente de novo.";
const br = (d) => d.split("-").reverse().join("/");

describe("CR-R43: os Apagados dos últimos 30 dias", () => {
  let stack;
  let c;
  let h;
  const abrir = async () => {
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.maint.length >= 4, "a casa de mentira");
  };
  before(async () => {
    stack = await startStack({ env: { CRONOLOGIA_ESPERA_MS: "2500" }, fakeEnv: { FAKE_NO_UPDATE: CASA } });
    await abrir();
    await c.call("cronologia/prefs/set_app", { prefs: { score: { enabled: true, participants: ["Ana", "Beto"], period: "week", start: 1 } } });
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const cria = (event, cal = CASA) => c.call("calendar/event/create", { entity_id: cal, event });
  const doNome = async (nome, cal = CASA) => (await stack.events(cal, -30, 20)).filter((e) => e.summary === nome);
  const acha = (nome, cal) => waitFor(async () => (await doNome(nome, cal))[0], { what: nome });
  const dias = async (nome, cal) => (await doNome(nome, cal)).map((e) => e.start.slice(0, 10));
  const apaga = (e, cal = CASA, mais = {}) => c.call("calendar/event/delete", { entity_id: cal, uid: e.uid, antes: e, ...mais });
  const lista = () => c.call("cronologia/apagados/list");
  const volta = (ids, entity_id) => c.call("cronologia/apagados/voltar", { ids, ...(entity_id ? { entity_id } : {}) });
  const guardados = () => (fs.existsSync(path.join(stack.dirs.data, "apagados")) ? fs.readdirSync(path.join(stack.dirs.data, "apagados")) : []);
  const anexosDe = async (chave) => (await (await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave })}`)).json()).anexos;

  it("a rotina feita e o remédio tomado voltam inteiros, com a repetição, as notas, os pontos e o anexo, também depois de o app reabrir", async () => {
    const [ROTINA, REMEDIO] = ["Varrer a varanda", "Remédio X"];
    const descricoes = { [ROTINA]: "#rotina\nQuem faz: Ana\nPontos: 5\nUsar a vassoura nova", [REMEDIO]: "#remédio\nDose: 1 comprimido\nQuem toma: Ana\nTomar com água" };
    await cria({ summary: ROTINA, start: day(-3), end: day(-2), rrule: "FREQ=DAILY", description: descricoes[ROTINA] });
    await cria({ summary: REMEDIO, start: isoAt(-3, 0, 30), end: isoAt(-3, 0, 45), rrule: "FREQ=DAILY", description: descricoes[REMEDIO] });
    const pega = (x) => [x.routines.find((r) => r.summary === ROTINA && !r.yesterday), x.meds.find((m) => m.summary === REMEDIO)];
    const feitos = (x) => pega(x).every((o) => o && (o.done || o.taken));
    const [rot, med] = pega(await h.wait((x) => pega(x).every(Boolean), "os dois no Agora"));
    await c.call("cronologia/check/set", { key: rot.key, done: true, kind: "rotina", who: "Ana" });
    await c.call("cronologia/check/set", { key: med.key, done: true, kind: "remedio" });
    await h.wait(feitos, "feita e tomado");
    const { anexo } = await (await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave: `${CASA}|${med.uid}`, tipo: "remedio", nome: "receita.pdf", titulo: REMEDIO, dia: day(0) })}`, { method: "POST", body: PDF })).json();
    const ids = [];
    for (const nome of [ROTINA, REMEDIO]) ids.push((await apaga(await acha(nome))).apagado);
    assert.ok(ids.every((id) => /^[0-9a-f]{12}$/.test(id)), ids.join());
    assert.deepEqual([await doNome(ROTINA), await doNome(REMEDIO), await anexosDe(`${CASA}|${med.uid}`), guardados()], [[], [], [], [ids[1]]]);
    await stack.reabrirApp();
    await abrir();
    const l = await lista();
    assert.deepEqual(l.map((x) => [x.id, x.summary, x.tipo, x.calendario, x.rrule]), [[ids[1], REMEDIO, "remedio", "Casa", "FREQ=DAILY"], [ids[0], ROTINA, "rotina", "Casa", "FREQ=DAILY"]]);
    assert.ok(l.every((x) => !("sem" in x || "escopo" in x)), JSON.stringify(l));
    if (process.platform !== "win32") assert.equal(fs.statSync(path.join(stack.dirs.data, "apagados.json")).mode & 0o777, 0o600);
    assert.deepEqual(await volta(ids), { voltaram: 2, haviam: 0, calendario: "Casa", cals: [CASA], falhas: [], faltou: [] });
    const novos = pega(await h.wait(feitos, "de volta, feita e tomado"));
    assert.ok(novos[0].uid !== rot.uid && novos[1].uid !== med.uid);
    assert.deepEqual(h.latest.score.entries.filter((e) => e.title === ROTINA).map((e) => e.points), [5]);
    for (const nome of [ROTINA, REMEDIO]) {
      const [e] = await doNome(nome);
      assert.deepEqual([e.start.slice(0, 10), e.rrule, e.description], [day(-3), "FREQ=DAILY", descricoes[nome]]);
    }
    assert.deepEqual((await anexosDe(`${CASA}|${novos[1].uid}`)).map((a) => a.id), [anexo.id]);
    assert.ok(Buffer.from(await (await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}`)).arrayBuffer()).equals(PDF));
    assert.deepEqual([await lista(), guardados()], [[], []]);
    await assert.rejects(volta(ids), { message: "Já voltou, ou passou dos 30 dias." });
  });

  it("só este dia, e este e os próximos: cada um volta como era, de uma vez, como no Selecionar", async () => {
    await cria({ summary: "Natação", start: isoAt(1, 7), end: isoAt(1, 8), rrule: "FREQ=DAILY;COUNT=6", location: "Clube" }, PESSOAL);
    const todos = [1, 2, 3, 4, 5, 6].map(day);
    await waitFor(async () => (await dias("Natação", PESSOAL)).length === 6, { what: "a série" });
    const vez = async (n) => (await doNome("Natação", PESSOAL)).find((e) => e.start.startsWith(day(n)));
    const so = await vez(2);
    const um = await apaga(so, PESSOAL, { recurrence_id: so.recurrence_id });
    const dali = await vez(4);
    const resto = await apaga(dali, PESSOAL, { recurrence_id: dali.recurrence_id, recurrence_range: "THISANDFUTURE" });
    assert.deepEqual(await dias("Natação", PESSOAL), [day(1), day(3)]);
    assert.deepEqual((await lista()).map((x) => [x.summary, x.escopo, x.start.slice(0, 10)]), [["Natação", "proximos", day(4)], ["Natação", "vez", day(2)]]);
    const r = await volta([um.apagado, resto.apagado]);
    assert.deepEqual([r.voltaram, r.falhas, r.faltou, r.calendario], [2, [], [], "Pessoal"]);
    const agora = await doNome("Natação", PESSOAL);
    assert.deepEqual(agora.map((e) => e.start.slice(0, 10)), todos);
    assert.ok(agora.every((e) => e.location === "Clube" && e.start.includes("T07:00")));
  });

  it("o calendário não existe mais: diz qual era, e volta no que a pessoa escolher", async () => {
    await cria({ summary: "Podar a cerca viva", start: day(2), end: day(3), description: "#manutenção\nA cada: 3 meses" });
    const { apagado } = await apaga(await acha("Podar a cerca viva"));
    const arq = path.join(stack.dirs.data, "apagados.json");
    await stack.reabrirApp(() => {
      const j = JSON.parse(fs.readFileSync(arq, "utf8"));
      Object.assign(j.itens[0], { cal: "calendar.chacara", nome: "Chácara" });
      fs.writeFileSync(arq, JSON.stringify(j));
    });
    await abrir();
    const [x] = await lista();
    assert.deepEqual([x.calendario, x.sem, x.tipo], ["Chácara", true, "manutencao"]);
    assert.deepEqual((await volta([apagado])).falhas, [{ nome: "Podar a cerca viva", erro: "O calendário Chácara não está mais aqui. Escolha outro." }]);
    await assert.rejects(volta([apagado], "light.sala"), { code: "invalid_format" });
    assert.equal((await volta([apagado], PESSOAL)).calendario, "Pessoal");
    assert.deepEqual([await dias("Podar a cerca viva", PESSOAL), await lista()], [[day(2)], []]);
  });

  it("não entra o que o app apaga por conta própria nem o que não saiu; o Home Assistant fora: nada se perde", async () => {
    await cria({ summary: "Consulta", start: isoAt(3, 15), end: isoAt(3, 16) });
    const e = await acha("Consulta");
    // mudar, aqui, cria outro e apaga o de antes
    await c.call("calendar/event/update", { entity_id: CASA, uid: e.uid, antes: e, event: { summary: e.summary, start: e.start, end: e.end, location: "Clínica" } });
    const novo = await waitFor(async () => (await doNome("Consulta")).find((x) => x.location === "Clínica"), { what: "mudada" });
    assert.deepEqual(await lista(), []);
    await stack.falhas({ ws: ["calendar/event/delete"] });
    await assert.rejects(apaga(novo));
    await stack.falhas({});
    assert.deepEqual([await lista(), (await doNome("Consulta")).length], [[], 1]);
    const { apagado } = await apaga(novo);
    await stack.falhas({ como: { "calendar/event/create": "cai" } });
    const r = await volta([apagado]);
    assert.deepEqual([r.voltaram, r.falhas], [0, [{ nome: "Consulta", erro: SEM_CONEXAO }]]);
    assert.equal((await lista()).length, 1, "continua à espera");
    await stack.falhas({});
    await c.call("cronologia/registry");
    assert.equal((await waitFor(() => volta([apagado]).catch(() => null), { what: "o Home Assistant de volta", timeout: 40000 })).voltaram, 1);
    assert.equal((await doNome("Consulta")).length, 1);
  });

  it("fora do backup; o Restaurar tira da lista o que trouxe; o Começar do zero esvazia", async () => {
    const conta = { summary: "Conta do gás", start: day(4), end: day(5), rrule: `FREQ=MONTHLY;BYMONTHDAY=${Number(day(4).slice(8))}`, description: "#conta\nValor: R$ 80,00" };
    await cria(conta);
    await waitFor(async () => (await doNome("Conta do gás")).length, { what: "a conta" });
    const { name } = await c.call("cronologia/backups/create");
    await apaga(await acha("Conta do gás"));
    assert.equal((await lista()).length, 1);
    const outro = await c.call("cronologia/backups/create");
    const zip = readZip(fs.readFileSync(path.join(stack.dirs.share, "cronologia", outro.name)));
    assert.ok(!zip.some((f) => /apagad/i.test(f.name) || /Conta do gás/.test(f.data.toString("utf8"))), "o backup não leva o que foi apagado");
    await c.call("cronologia/backups/restore", { name });
    assert.deepEqual([(await doNome("Conta do gás")).length > 0, await lista()], [true, []]);
    await apaga(await acha("Conta do gás"));
    assert.equal((await lista()).length, 1);
    const z = await c.call("cronologia/data/reset");
    assert.deepEqual([z.ficou, await lista(), guardados()], [[], [], []]);
  });
});

describe("CR-R41: o último dia e o último dia útil do mês", () => {
  let stack;
  let c;
  let server;
  const pedidos = [];
  let sabe = ["ultimo_dia", "ultimo_dia_util"];
  before(async () => {
    // GerencIA de mentira, que diz o que a conta de lá aceita
    server = http.createServer((req, res) => {
      const partes = [];
      req.on("data", (d) => partes.push(d));
      req.on("end", () => {
        if (req.method === "POST") pedidos.push(JSON.parse(Buffer.concat(partes).toString()));
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(req.url.startsWith("/api/integracao/contas") && req.method === "GET" ? { versao: "1.205.0", contas: [], categorias: [], repete: ["mensal", "anual", "meses"], no_mes: sabe } : { ok: true }));
      });
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    stack = await startStack({ fakeEnv: { FAKE_NO_UPDATE: CASA }, share: { "gerencia/integracao.json": { url: `http://127.0.0.1:${server.address().port}`, chave: "segredo" } }, data: { app: { gerencia_on: true } } });
    c = await stack.client();
  });
  after(async () => {
    if (stack) await stack.stop();
    if (server) server.close();
  });
  /** O último dia (ou o último de segunda a sexta) do mês que vem daqui a n. */
  const fim = (n, util) => {
    const d = new Date();
    const f = new Date(d.getFullYear(), d.getMonth() + n + 1, 0);
    if (util) while (f.getDay() % 6 === 0) f.setDate(f.getDate() - 1);
    return ymd(f);
  };

  it("no calendário: cada mês no dia certo, também depois de mudar o valor (no Google, um evento novo)", async () => {
    for (const [nome, regra, util] of [["Aluguel", "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", true], ["Condomínio", "FREQ=MONTHLY;BYMONTHDAY=-1", false]]) {
      const [primeiro, segundo, terceiro] = [1, 2, 3].map((n) => fim(n, util));
      await c.call("calendar/event/create", { entity_id: CASA, event: { summary: nome, start: primeiro, end: ymd(new Date(+primeiro.slice(0, 4), +primeiro.slice(5, 7) - 1, +primeiro.slice(8) + 1)), rrule: regra, description: "#conta\nValor: R$ 900,00" } });
      const doNome = async () => (await stack.events(CASA, 0, 130)).filter((e) => e.summary === nome);
      const [e] = await waitFor(async () => { const l = await doNome(); return l.length && l; }, { what: nome });
      assert.deepEqual((await doNome()).slice(0, 3).map((x) => x.start), [primeiro, segundo, terceiro], nome);
      const r = await c.call("calendar/event/update", { entity_id: CASA, uid: e.uid, antes: e, event: { summary: nome, start: e.start, end: e.end, rrule: e.rrule, description: "#conta\nValor: R$ 950,00" } });
      assert.notEqual(r.uid, e.uid);
      const depois = await doNome();
      assert.deepEqual(depois.slice(0, 3).map((x) => [x.start, x.rrule, x.description, x.uid]), [primeiro, segundo, terceiro].map((d) => [d, regra, "#conta\nValor: R$ 950,00", r.uid]), nome);
    }
  });

  it("a conta que vai para o GerencIA leva a escolha, quando ele diz que sabe", async () => {
    const h = await stack.home(c);
    const ix = await h.wait((x) => x.gerencia && x.gerencia.ligado, "o GerencIA");
    assert.deepEqual(ix.gerencia.no_mes, ["ultimo_dia", "ultimo_dia_util"]);
    const nova = async (conta) => {
      await c.call("cronologia/contas/nova", { conta: { descricao: "Aluguel", valor: 900, vencimento: fim(1, true), ...conta } });
      return pedidos.at(-1);
    };
    assert.deepEqual(await nova({ repete: "mensal", no_mes: "ultimo_dia_util" }), { descricao: "Aluguel", valor: 900, vencimento: fim(1, true), repete: "mensal", no_mes: "ultimo_dia_util" });
    assert.equal((await nova({ repete: "meses", cada: 3, no_mes: "ultimo_dia" })).no_mes, "ultimo_dia");
    for (const conta of [{ repete: "nao", no_mes: "ultimo_dia" }, { repete: "anual", no_mes: "ultimo_dia" }, { repete: "mensal", no_mes: "primeiro" }, { repete: "mensal" }]) assert.equal("no_mes" in (await nova(conta)), false, JSON.stringify(conta));
    sabe = undefined; // o GerencIA de antes
    await stack.reabrirApp();
    c = await stack.client();
    const outro = await (await stack.home(c)).wait((x) => x.gerencia && x.gerencia.ligado, "o GerencIA de antes");
    assert.equal((outro.gerencia.no_mes || []).length, 0);
    assert.equal("no_mes" in (await nova({ repete: "mensal", no_mes: "ultimo_dia" })), false);
  });
});

describe("CR-R48: as cópias antigas de rotinas no Google", () => {
  let stack;
  let c;
  let h;
  const NOME = "Trocar as toalhas";
  const feitos = [-2, -5, -8, -11];
  const rotina = (n, dias, nome = NOME) => ({ summary: nome, dtstart: day(n), dtend: day(n + 1), description: `#rotina\nQuem faz: Ana\nPontos: 5\nVolta: 3 dias depois de feita\nFeito em: ${dias.map((d) => br(day(d))).join(", ")}` });
  before(async () => {
    stack = await startStack({ env: { CRONOLOGIA_ESPERA_MS: "2500" }, fakeEnv: { FAKE_NO_UPDATE: CASA } });
    // no Google, antes de o app reparar: a de verdade e três cópias, cada uma no dia em que foi feita
    for (const [n, dias] of [[1, feitos], [-2, feitos.slice(1)], [-5, feitos.slice(2)], [-8, feitos.slice(3)]]) await stack.porFora("calendar/event/create", { entity_id: CASA, event: rotina(n, dias) });
    await stack.porFora("calendar/event/create", { entity_id: CASA, event: rotina(-5, [-8], "Regar a horta") });
    c = await stack.client();
    // as marcações da cópia de anteontem e da de cinco dias atrás, como o app as guarda quando a rotina muda de dia
    const evs = (await stack.events(CASA, -30, 20)).filter((e) => e.summary === NOME);
    await stack.reabrirApp((dados) => {
      for (const n of [-2, -5]) {
        const { uid } = evs.find((e) => e.start === day(n));
        dados.checks[`${CASA}|${uid}|${day(n)}`] = { at: isoAt(n, 10), by: "Ana", kind: "rotina", moved: { cal: CASA, uid, start: day(n), end: day(n + 1), day: day(n), summary: NOME, recreated: true, next: day(n + 3), who: "Ana", onde: "" } };
      }
    });
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => (x.copias || []).length === 3, "as cópias escondidas");
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const dias = async (nome = NOME) => (await stack.events(CASA, -30, 20)).filter((e) => e.summary === nome).map((e) => e.start);
  const lista = () => c.call("cronologia/copias/list");
  const tira = (keys) => c.call("cronologia/copias/tirar", { keys });
  const noRelatorio = async () => {
    const r = await (await fetch(`${stack.url}/api/relatorio?periodo=30d`)).json();
    return [r.rotinas.find((x) => x.nome === NOME).feitas, r.resumo.rotinasFeitas, r.resumo.rotinasTotal];
  };

  it("a lista diz o nome e o dia; o Home Assistant caiu no meio: diz quantas faltam, e nada de verdade sai", async () => {
    const l = await lista();
    assert.deepEqual(l.map((x) => [x.cal, x.summary, x.dia]), [-8, -5, -2].map((n) => [CASA, NOME, day(n)]));
    assert.deepEqual(l.map((x) => x.key).sort(), [...h.latest.copias].sort());
    await stack.falhas({ como: { "calendar/event/delete": "cai" } });
    assert.deepEqual(await tira(l.map((x) => x.key)), { sairam: 0, faltam: 3, erro: SEM_CONEXAO });
    await stack.falhas({});
    await c.call("cronologia/registry");
    await waitFor(async () => (await dias()).length === 4, { what: "o Home Assistant de volta", timeout: 40000 });
  });

  it("tirar: saem as três do calendário, e só elas; o Relatório conta o mesmo; de novo, nada mais sai", async () => {
    const l = await lista();
    const antes = await noRelatorio();
    const marcas = JSON.stringify(h.latest.checks);
    assert.deepEqual(antes.slice(0, 2), [2, 2]);
    assert.deepEqual(await tira([...l.map((x) => x.key), `${CASA}|outra|${day(0)}`]), { sairam: 3, faltam: 0, erro: "" });
    assert.deepEqual([await dias(), await dias("Regar a horta")], [[day(1)], [day(-5)]]);
    await h.wait((x) => !x.copias, "sem cópias no índice");
    assert.deepEqual([await lista(), await noRelatorio(), JSON.stringify(h.latest.checks)], [[], antes, marcas]);
    assert.deepEqual(await tira(l.map((x) => x.key)), { sairam: 0, faltam: 0, erro: "" });
    assert.deepEqual(await c.call("cronologia/apagados/list"), [], "não vão para os Apagados");
  });
});
