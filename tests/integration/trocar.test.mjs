// Integração, 1.222.0: mudar e adicionar num calendário que só cria e apaga (o do Google), pela mesma ordem da tela, com o Home
// Assistant que cai no meio, demora ou reinicia junto com o app. No fim cada evento está uma vez só, com os anexos e com o que já
// foi tomado, feito e pago.
import { startStack, day, isoAt, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

const CASA = "calendar.casa";
const TERMINA = "O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança.";
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(200)]);

describe("1.222.0: mudar um evento no calendário do Google", () => {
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
  const cria = (event, mais = {}) => c.call("calendar/event/create", { entity_id: CASA, event, ...mais });
  /** Um por evento: do que se repete, a primeira vez que ainda vem. */
  const doNome = async (nome, cal = CASA) => [...new Map((await stack.events(cal, 0, 12)).filter((e) => e.summary === nome).reverse().map((e) => [e.uid, e])).values()];
  const um = (nome, cal) => waitFor(async () => { const l = await doNome(nome, cal); return l.length === 1 && l[0]; }, { what: `um só: ${nome}`, timeout: 40000 });
  /** O Salvar da janela: o evento como ela o abriu, e como a pessoa o deixou. */
  const salvar = (e, muda, mais = {}) => c.call("calendar/event/update", { entity_id: CASA, uid: e.uid, antes: e, event: { summary: e.summary, start: e.start, end: e.end, ...(e.rrule ? { rrule: e.rrule } : {}), description: e.description, ...muda }, ...mais });
  /** Ler espera a conexão com o Home Assistant voltar. */
  const ligado = () => c.call("cronologia/registry");
  const listaDe = async (chave) => (await (await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave })}`)).json()).anexos;

  it("a dose tomada, a rotina feita e a conta paga, com o boleto: mudar cada uma não desfaz nada nem dobra os pontos", async () => {
    await cria({ summary: "Remédio X", start: isoAt(0, 0, 30), end: isoAt(0, 0, 45), rrule: "FREQ=DAILY", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana" });
    await cria({ summary: "Varrer a varanda", start: day(0), end: day(1), rrule: "FREQ=DAILY", description: "#rotina\nQuem faz: Ana\nPontos: 5" });
    await cria({ summary: "Conta do gás", start: day(0), end: day(1), rrule: `FREQ=MONTHLY;BYMONTHDAY=${Number(day(0).slice(8))}`, description: "#conta\nValor: R$ 80,00" });
    const pega = (ix) => ({ med: ix.meds.find((x) => x.summary === "Remédio X"), rot: ix.routines.find((x) => x.summary === "Varrer a varanda"), conta: ix.bills.find((x) => x.summary === "Conta do gás") });
    const p = pega(await h.wait((x) => pega(x).med && pega(x).rot && pega(x).conta, "os três"));
    await c.call("cronologia/check/set", { key: p.med.key, done: true, kind: "remedio" });
    await c.call("cronologia/check/set", { key: p.rot.key, done: true, kind: "rotina", who: "Ana" });
    await c.call("cronologia/check/set", { key: p.conta.key, done: true, kind: "conta" });
    const feitos = (ix) => pega(ix).med.taken && pega(ix).rot.done && pega(ix).conta.paid;
    await h.wait(feitos, "tomado, feita e paga");
    const [conta] = await doNome("Conta do gás");
    const { anexo } = await (await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave: `${CASA}|${conta.uid}`, tipo: "conta", nome: "boleto.pdf", titulo: "Conta do gás", dia: day(0) })}`, { method: "POST", body: PDF })).json();
    for (const [nome, muda] of [["Remédio X", (d) => `${d}\nTomar com água`], ["Varrer a varanda", (d) => `${d}\nUsar a vassoura nova`], ["Conta do gás", (d) => d.replace("80,00", "82,50")]]) {
      const [e] = await doNome(nome);
      const r = await salvar(e, { description: muda(e.description) });
      assert.deepEqual([r.entity_id, r.uid === e.uid], [CASA, false]);
      assert.equal((await um(nome)).description, muda(e.description));
    }
    await h.wait((x) => feitos(x) && !Object.values(pega(x)).some((o) => Object.values(p).some((q) => q.uid === o.uid)), "tudo como estava, com os uids novos");
    assert.deepEqual(h.latest.score.entries.filter((x) => x.title === "Varrer a varanda").map((x) => x.points), [5]);
    // o boleto foi junto, e o endereço dele de antes (a janela aberta no outro aparelho) ainda abre
    const agora = await um("Conta do gás");
    assert.deepEqual((await listaDe(`${CASA}|${agora.uid}`)).map((a) => a.id), [anexo.id]);
    assert.deepEqual((await listaDe(`${CASA}|${conta.uid}`)).map((a) => a.id), [anexo.id]);
    assert.ok(Buffer.from(await (await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}`)).arrayBuffer()).equals(PDF));
    assert.deepEqual(await c.call("cronologia/event/atual", { entity_id: CASA, uid: conta.uid }), { entity_id: CASA, uid: agora.uid, recurrence_id: null });
    await assert.rejects(c.call("cronologia/event/atual", { entity_id: "light.sala", uid: "x" }), { code: "invalid_format" });
  });

  it("o Home Assistant cai no meio, em cada ponto: quando ele volta, o app termina a mudança, também se ele reiniciou junto", async () => {
    for (const [n, [comando, como, reabre]] of [["calendar/event/create", "cai", false], ["calendar/event/create", "cai_depois", true], ["calendar/event/delete", "cai", true], ["calendar/event/delete", "cai_depois", false]].entries()) {
      const nome = `Consulta ${n}`;
      await cria({ summary: nome, start: isoAt(3, 15), end: isoAt(3, 16) });
      const e = await um(nome);
      await stack.falhas({ como: { [comando]: como } });
      const r = await salvar(e, { location: "Clínica" }).then(() => null, (err) => err);
      if (r) assert.equal(r.message, TERMINA);
      else assert.equal(comando, "calendar/event/delete", "criado: o de antes sai depois");
      await stack.falhas({});
      if (reabre) {
        await stack.reabrirApp();
        await abrir();
      }
      const fica = await waitFor(async () => { const l = await doNome(nome).catch(() => []); return l.length === 1 && l[0].location === "Clínica" && l[0]; }, { what: `um só, mudado (${comando}, ${como})`, timeout: 40000 });
      assert.notEqual(fica.uid, e.uid);
      // o segundo Salvar da mesma janela, que ainda diz o uid de antes
      assert.deepEqual(await salvar(e, { location: "Clínica" }), { entity_id: CASA, uid: fica.uid });
      assert.equal((await doNome(nome)).length, 1);
      await ligado();
    }
  });

  it("para outro calendário, e o apagar de quem ainda tem o uid de antes", async () => {
    await cria({ summary: "Revisar o aquecedor", start: day(3), end: day(4), description: "#manutenção\nA cada: 1 ano" });
    const e = await um("Revisar o aquecedor");
    const r = await salvar(e, {}, { para: "calendar.pessoal" });
    assert.equal((await um("Revisar o aquecedor", "calendar.pessoal")).uid, r.uid);
    assert.deepEqual(await doNome("Revisar o aquecedor"), []);
    await c.call("calendar/event/delete", { entity_id: CASA, uid: e.uid });
    assert.deepEqual(await doNome("Revisar o aquecedor", "calendar.pessoal"), []);
    await assert.rejects(salvar(e, {}, { para: "light.sala" }), { code: "invalid_format" });
  });

  it("o Adicionar sem resposta: a pessoa lê por quê, toca de novo, e fica um só", async () => {
    const feira = { summary: "Feira do livro", start: isoAt(5, 10), end: isoAt(5, 12) };
    await stack.falhas({ como: { "calendar/event/create": "demora" } });
    await assert.rejects(cria(feira, { pedido: "janela-1" }), { message: "O Home Assistant não respondeu. Espere um pouco e tente de novo." });
    await cria(feira, { pedido: "janela-1", de_novo: true });
    assert.equal((await doNome("Feira do livro")).length, 1);
    await stack.falhas({ como: { "calendar/event/create": "cai_depois" } });
    await assert.rejects(cria({ ...feira, summary: "Feira de troca" }, { pedido: "janela-2" }));
    await stack.falhas({});
    await waitFor(() => cria({ ...feira, summary: "Feira de troca" }, { pedido: "janela-2", de_novo: true }).then(() => true, () => false), { what: "a conexão de volta", timeout: 40000 });
    assert.equal((await doNome("Feira de troca")).length, 1);
  });
});
