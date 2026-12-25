// Integration (1.232.0, CR-R02), «Revezar»: de quem é a vez no índice, o Feito que passa (faça quem fizer), o Desfazer que devolve, o Pular, o
// Feito em parte e o Amanhã que não passam, a rotina que volta depois de feita (também no calendário que recria o evento), o «Este e os
// próximos» e o reinício, no servidor de verdade contra o Home Assistant de mentira.
import { startStack, day } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

const CASA = "calendar.casa";
const FAMILIA = "calendar.familia"; // sem mudar evento: o app cria o novo e apaga o de antes (outro uid)
const ORDEM = ["Davi", "Aurora"];
describe("CR-R02: revezar", () => {
  let stack;
  let c;
  let h;
  const cria = (cal, summary, { rrule, mais = "", ini = 0, reveza = ORDEM } = {}) =>
    c.call("calendar/event/create", { entity_id: cal, event: { summary, start: day(ini), end: day(ini + 1), ...(rrule ? { rrule } : {}), description: `#rotina\nPontos: 10\n${mais}Reveza: ${reveza.join("; ")}` } });
  const doDia = (ix, nome) => ix.routines.find((r) => r.summary === nome);
  const doCadastro = (ix, nome) => ix.catalog.find((r) => r.summary === nome);
  const espera = (nome, pred, o) => h.wait((ix) => doDia(ix, nome) && doCadastro(ix, nome) && pred(doDia(ix, nome), doCadastro(ix, nome), ix), o).then((ix) => [doDia(ix, nome), doCadastro(ix, nome), ix]);
  before(async () => {
    stack = await startStack({ fakeEnv: { FAKE_EXTRA_CALENDARS: "1" } });
    c = await stack.client();
    h = await stack.home(c);
  });
  after(() => stack && stack.stop());

  it("a de todo dia: hoje é do primeiro, e as próximas seguem a ordem", async () => {
    await cria(CASA, "Pôr a mesa", { rrule: "FREQ=DAILY" });
    const [r, cad, ix] = await espera("Pôr a mesa", (x) => x.reveza, "a rotina que reveza");
    assert.deepEqual([r.who, r.reveza, cad.who], ["Davi", ORDEM, "Davi"]);
    const v = ix.vezes[`${CASA}|${r.uid}`];
    assert.deepEqual([v.vez, v.de, v.ate, v.dias.slice(0, 3)], ["Davi", day(0), day(0), [day(1), day(2), day(3)]]);
  });
  it("feita pela Aurora, os pontos são dela e a vez passa; o Desfazer devolve; pular e parte não passam", async () => {
    const [r] = await espera("Pôr a mesa", (x) => x.reveza, "a rotina");
    await c.call("cronologia/check/set", { key: r.key, done: true, kind: "rotina", who: "Aurora" });
    const [feita, cad] = await espera("Pôr a mesa", (x) => x.done, "a feita");
    assert.deepEqual([feita.who, feita.done.by, feita.done.vez, cad.who], ["Davi", "Aurora", { nome: "Davi", i: 0 }, "Aurora"]);
    await c.call("cronologia/check/set", { key: r.key, done: false, kind: "rotina" });
    assert.equal((await espera("Pôr a mesa", (x) => !x.done, "o Desfazer"))[1].who, "Davi");
    await c.call("cronologia/check/set", { key: r.key, skip: true });
    assert.equal((await espera("Pôr a mesa", (x) => x.done && x.done.skipped, "o Pular"))[1].who, "Davi");
    await c.call("cronologia/check/set", { key: r.key, done: false, kind: "rotina" });
    await espera("Pôr a mesa", (x) => !x.done, "o Desfazer do Pular");
    await c.call("cronologia/check/part", { key: r.key, frac: 0.5, who: "Davi" });
    assert.equal((await espera("Pôr a mesa", (x) => x.done && x.done.part, "a parte"))[1].who, "Davi");
    await c.call("cronologia/check/set", { key: r.key, done: false, kind: "rotina" });
    await espera("Pôr a mesa", (x) => !x.done && !x.part, "sem a parte");
  });
  it("mudada deste dia em diante, a série nova segue a vez; e o reinício não a perde", async () => {
    const [r] = await espera("Pôr a mesa", (x) => x.reveza, "a rotina");
    await c.call("cronologia/check/set", { key: r.key, done: true, kind: "rotina" });
    await espera("Pôr a mesa", (x) => x.done, "a feita");
    const evs = await stack.events(CASA, 0, 4);
    const amanha = evs.find((e) => e.summary === "Pôr a mesa" && JSON.stringify(e.start).includes(day(1)));
    await c.call("calendar/event/update", { entity_id: CASA, uid: amanha.uid, recurrence_id: amanha.recurrence_id, recurrence_range: "THISANDFUTURE", event: { summary: "Pôr a mesa", start: day(1), end: day(2), rrule: "FREQ=DAILY", description: `#rotina\nPontos: 20\nReveza: ${ORDEM.join("; ")}` } });
    // a lista mostra a série de hoje até ela acabar; a nova, que começa amanhã, já tem a vez de quem vem depois
    const nova = (ix) => Object.entries(ix.vezes || {}).find(([id, v]) => id !== `${CASA}|${r.uid}` && v.de === day(1) && v.dias && v.dias[0] === day(2));
    assert.equal(nova(await h.wait(nova, "a série nova"))[1].vez, "Aurora");
    await stack.reabrirApp();
    c = await stack.client();
    h = await stack.home(c);
    const ix = await h.wait(nova, "depois do reinício");
    assert.deepEqual([nova(ix)[1].vez, doCadastro(ix, "Pôr a mesa").who], ["Aurora", "Aurora"]);
  });
  it("apagada e trazida de volta: a vez continua de quem era; outra com o mesmo nome começa do primeiro", async () => {
    const nome = "Varrer a sala";
    await cria(CASA, nome, { rrule: "FREQ=DAILY" });
    const [r] = await espera(nome, (x) => x.reveza, "a rotina");
    await c.call("cronologia/check/set", { key: r.key, done: true, kind: "rotina", who: "Davi" });
    await espera(nome, (x, y) => x.done && y.who === "Aurora", "a vez passou");
    await c.call("calendar/event/delete", { entity_id: CASA, uid: r.uid });
    await h.wait((ix) => !doCadastro(ix, nome), "a apagada");
    await cria(CASA, nome, { rrule: "FREQ=DAILY" });
    const [outra] = await espera(nome, (x, y) => x.uid !== r.uid && y.who, "a outra, com o mesmo nome");
    assert.equal(outra.who, "Davi");
    await c.call("calendar/event/delete", { entity_id: CASA, uid: outra.uid });
    await h.wait((ix) => !doCadastro(ix, nome), "a outra apagada");
    const l = (await c.call("cronologia/apagados/list")).filter((x) => x.summary === nome);
    assert.equal(l.length, 2);
    const foi = await c.call("cronologia/apagados/voltar", { ids: [l[1].id] });
    assert.deepEqual([foi.voltaram, foi.falhas], [1, []]);
    const [volta, cad] = await espera(nome, (x, y) => y.who === "Aurora", "de volta, na vez da Aurora");
    assert.deepEqual([volta.done.by, cad.who], ["Davi", "Aurora"], "com a marca de hoje");
  });
  for (const cal of [CASA, FAMILIA])
    it(`a que volta depois de feita, no ${cal}: a vez vai com o evento para o outro dia e volta com ele`, async () => {
      const nome = cal === CASA ? "Regar o jardim" : "Trocar os panos";
      await cria(cal, nome, { mais: "Volta: 2 dias\n" });
      const [r] = await espera(nome, (x) => x.reveza, "a rotina");
      assert.equal(r.who, "Davi");
      await c.call("cronologia/check/set", { key: r.key, done: true, kind: "rotina", who: "Davi" });
      const [feita, cad, ix] = await espera(nome, (x, y) => x.done && y.next === day(2), "feita, e a próxima dois dias depois");
      assert.deepEqual([feita.who, cad.who, ix.vezes[`${cal}|${cad.uid}`].vez], ["Davi", "Aurora", "Aurora"]);
      await c.call("cronologia/check/set", { key: feita.key, done: false, kind: "rotina" });
      const [, volta] = await espera(nome, (x, y) => !x.done && y.next === day(0), "o Desfazer");
      assert.equal(volta.who, "Davi");
      // o Amanhã: o mesmo turno, noutro dia
      await c.call("cronologia/event/tomorrow", { entity_id: cal, uid: volta.uid });
      const am = await h.wait((x) => doCadastro(x, nome) && doCadastro(x, nome).next === day(1), "o Amanhã");
      assert.equal(doCadastro(am, nome).who, "Davi");
    });
  it("o que não é uma ordem não reveza: uma pessoa só fica sem ninguém em especial", async () => {
    await cria(CASA, "Dobrar a roupa", { rrule: "FREQ=DAILY", reveza: ["Davi"] });
    const ix = await h.wait((x) => doDia(x, "Dobrar a roupa"), "a rotina");
    assert.deepEqual([doDia(ix, "Dobrar a roupa").who, doDia(ix, "Dobrar a roupa").reveza], ["", undefined]);
  });
});
