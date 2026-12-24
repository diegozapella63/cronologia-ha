// Integração, 1.222.0: o Restaurar não perde nada em silêncio: a cópia de antes leva os anexos; sem ela no disco, nada muda; e as
// manutenções de longe que o calendário não mostrou são ditas.
import { startStack, day, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const CASA = "calendar.casa";
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(200)]);

describe("1.222.0: o Restaurar e a cópia de antes", () => {
  let stack;
  let c;
  let h;
  before(async () => {
    stack = await startStack();
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.bills.length >= 1 && x.maint.length >= 1, "a casa de mentira");
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const chaveDe = (nome) => `${CASA}|${[...h.latest.bills, ...h.latest.maint].find((x) => x.summary === nome).uid}`;
  const [luz, filtro] = ["Conta de luz", "Trocar o filtro de água"];
  const anexar = async (nome, tipo, arquivo) => {
    const r = await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave: chaveDe(nome), tipo, titulo: nome })}`, { method: "POST", body: PDF, headers: { "x-file-name": arquivo } });
    assert.equal(r.status, 200);
  };
  const doItem = async (nome) => (await (await fetch(`${stack.url}/api/anexos?${new URLSearchParams({ chave: chaveDe(nome) })}`)).json()).anexos.map((a) => a.nome).sort();
  const anexos = async () => [await doItem(luz), await doItem(filtro)];
  const versoes = path.join("versoes");
  const copias = () => fs.readdirSync(path.join(stack.dirs.data, versoes)).filter((f) => /antes-/.test(f)).sort();
  /** O nome de uma cópia vai até o segundo. */
  const outroSegundo = () => new Promise((r) => setTimeout(r, 1100));
  const importar = async (buf) => {
    const r = await fetch(`${stack.url}/api/import`, { method: "POST", body: buf, headers: { "x-file-name": "casa.zip" } });
    return { status: r.status, ...(await r.json()) };
  };

  it("o anexo posto depois do backup sai com o Restaurar, e volta pela cópia de antes; ela leva os arquivos quando sai da lista", async () => {
    await anexar(luz, "conta", "boleto.pdf");
    const { name } = await c.call("cronologia/backups/create");
    await anexar(filtro, "manutencao", "garantia.pdf");
    await c.call("cronologia/backups/restore", { name });
    assert.deepEqual(await anexos(), [["boleto.pdf"], []], "o backup manda");
    const { name: primeira } = (await c.call("cronologia/versions/list")).find((x) => x.reason === "antes-de-restaurar");
    await outroSegundo();
    await c.call("cronologia/versions/restore", { name: primeira });
    assert.deepEqual(await anexos(), [["boleto.pdf"], ["garantia.pdf"]]);
    // a mais antiga das três, restaurada, é a que a cópia nova tira da lista: os anexos dela entram antes
    await anexar(luz, "conta", "agosto.pdf");
    await outroSegundo();
    await importar(fs.readFileSync(path.join(stack.dirs.share, "cronologia", name)));
    assert.deepEqual(await anexos(), [["boleto.pdf"], []]);
    assert.deepEqual([copias().length, copias()[0]], [6, primeira.replace("json", "anexos")]);
    await outroSegundo();
    await c.call("cronologia/versions/restore", { name: primeira });
    assert.deepEqual(await anexos(), [["boleto.pdf"], ["garantia.pdf"]]);
    assert.equal(copias().some((f) => f.startsWith(primeira.slice(0, 26))), false);
    assert.equal(copias().filter((f) => f.endsWith(".anexos")).length, copias().filter((f) => f.endsWith(".json")).length);
  });

  it("sem conseguir gravar a cópia de antes (o disco cheio), o Restaurar, o Importar e o Começar do zero param, e dizem", async () => {
    const zip = Buffer.from(await (await fetch(`${stack.url}/api/export/zip`)).arrayBuffer());
    const { name } = await c.call("cronologia/backups/create");
    await c.call("calendar/event/create", { entity_id: CASA, event: { summary: "Regar a horta", start: day(0), end: day(1), description: "#rotina\nQuem faz: Davi" } });
    const horta = (await h.wait((x) => x.routines.some((r) => r.summary === "Regar a horta"), "a rotina")).routines.find((r) => r.summary === "Regar a horta");
    await c.call("cronologia/check/set", { key: horta.key, done: true, kind: "rotina", who: "Davi" });
    await anexar(filtro, "manutencao", "manual.pdf");
    const casa = async () => ({ checks: JSON.parse(await (await fetch(`${stack.url}/api/export/json`)).text()).checks, eventos: (await stack.events(CASA, -30, 60)).map((e) => `${e.uid} ${e.start}`), anexos: await anexos() });
    const antes = await casa();
    assert.ok(antes.checks[horta.key]);
    const dir = path.join(stack.dirs.data, versoes);
    await waitFor(() => { try { fs.rmSync(dir, { recursive: true, force: true }); fs.writeFileSync(dir, "x"); return true; } catch { return false; } }, { what: "a pasta que não grava" });
    const frase = "Não consegui guardar a cópia de antes. Confira se há espaço livre e tente de novo.";
    await assert.rejects(c.call("cronologia/backups/restore", { name }), { code: "no_copy", message: frase });
    await assert.rejects(c.call("cronologia/data/reset"), { code: "no_copy", message: frase });
    const r = await importar(zip);
    assert.deepEqual([r.status, r.error], [400, frase]);
    assert.deepEqual(await casa(), antes);
    assert.equal(fs.existsSync(path.join(stack.dirs.data, "anexos.novos")), false);
    fs.rmSync(dir);
    await c.call("cronologia/backups/restore", { name });
    assert.equal((await casa()).checks[horta.key], undefined);
  });
});

describe("1.222.0: as manutenções de longe que o calendário não mostrou", () => {
  let stack;
  let c;
  before(async () => {
    stack = await startStack();
    c = await stack.client();
    await (await stack.home(c)).wait((x) => x.maint.length >= 4, "a casa de mentira");
  });
  after(async () => {
    if (stack) await stack.stop();
  });
  const daqui = (anos) => `${+day(0).slice(0, 4) + anos}-06-10`;
  it("o backup diz que saiu sem elas; o Restaurar não cria outra; com o calendário de volta, tudo certo", async () => {
    await stack.porFora("calendar/event/create", { entity_id: CASA, event: { summary: "Trocar extintor", dtstart: daqui(4), dtend: daqui(4).replace("10", "11"), description: "#manutenção\nA cada: 5 anos" } });
    const la = async () => {
      const dias = new URLSearchParams({ start: `${daqui(4)}T00:00:00-03:00`, end: `${daqui(4).slice(0, 8)}12T00:00:00-03:00` });
      return (await (await fetch(`${stack.ha}/api/calendars/${CASA}?${dias}`, { headers: { authorization: "Bearer dev" } })).json()).filter((e) => e.summary === "Trocar extintor").length;
    };
    const doExtintor = (d) => d.events.flatMap((x) => x.events).filter((e) => e.summary === "Trocar extintor").length;
    const exporta = async () => JSON.parse(await (await fetch(`${stack.url}/api/export/json`)).text());
    await stack.falhas({ longe: [CASA] });
    const sem = await c.call("cronologia/backups/create");
    assert.deepEqual(sem.fora, ["as manutenções de Casa para daqui a mais de um ano"]);
    const dados = await exporta();
    assert.deepEqual([dados.calendarios_fora, doExtintor(dados)], [sem.fora, 0]);
    assert.ok(dados.events.some((x) => x.entity_id === CASA && x.events.length > 3), "as de perto foram");
    await stack.falhas({});
    const com = await c.call("cronologia/backups/create");
    assert.deepEqual([com.fora, doExtintor(await exporta())], [[], 1]);
    // o app aberto de novo, ainda sem saber delas, e o calendário de novo sem mostrar
    await stack.reabrirApp((d) => { delete d.longe; });
    c = await stack.client();
    await (await stack.home(c)).wait((x) => x.maint.length >= 4, "a casa de mentira");
    await stack.falhas({ longe: [CASA] });
    const r = await c.call("cronologia/backups/restore", { name: com.name });
    assert.deepEqual(r.faltou.map((x) => [x.nome, x.motivo]), [["Casa", "sem_resposta"]]);
    await stack.falhas({});
    assert.equal(await la(), 1);
    const bom = await c.call("cronologia/backups/restore", { name: com.name });
    assert.deepEqual([bom.events, bom.faltou, await la()], [0, [], 1]);
  });
});
