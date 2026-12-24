// Integração, 1.221.0: o Salvar de quem mexeu sozinho não pergunta «Este evento mudou». O mesmo evento chega à tela pelo aviso ao
// vivo do calendário e pelo índice do servidor (as listas do Agora, das Rotinas e da manutenção), e o Salvar o lê de novo antes de
// gravar: nos três ele tem de ser o mesmo, com hora, de dia inteiro, que se repete e de cada modelo.
import { startStack, day } from "./harness.mjs";
import { registerHooks } from "node:module";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
const { installDom } = await import("../_dom.mjs");
installDom();
const { oQueMudou } = await import("../../frontend/src/mudou.js");

describe("1.221.0: nada mudou, nenhuma pergunta", () => {
  let stack;
  let c;
  let h;
  const CALS = ["calendar.pessoal", "calendar.remedios", "calendar.casa", "calendar.trabalho"];
  const de = `${day(-30)}T00:00:00-03:00`;
  const ate = `${day(400)}T00:00:00-03:00`;
  const chave = (e) => `${e.uid}|${e.recurrence_id || e.rid || ""}`;
  const agora = {};
  before(async () => {
    stack = await startStack();
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.maint.length >= 4 && x.catalog.length >= 8, "a casa de mentira");
    // uma manutenção já feita: o ciclo dela começou meses antes do dia dela na agenda
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Limpar a calha", start: day(150), end: day(151), description: `#manutenção\nA cada: 6 meses\nFeito em: ${day(-32).split("-").reverse().join("/")}` } });
    await h.wait((x) => x.maint.some((m) => m.summary === "Limpar a calha"), "a manutenção já feita");
    for (const cal of CALS) agora[cal] = new Map((await c.call("cronologia/events/list", { entity_id: cal, start: de, end: ate })).events.map((e) => [chave(e), e]));
  });
  after(async () => {
    if (stack) await stack.stop();
  });

  for (const cal of CALS)
    it(`${cal}: o do aviso ao vivo é o mesmo da leitura`, async () => {
      const vivos = await new Promise((ok) => c.subscribe("calendar/event/subscribe", { entity_id: cal, start: de, end: ate }, (ev) => ok(ev.events)));
      assert.ok(vivos.length > 3 && vivos.length === agora[cal].size, `${vivos.length} de ${agora[cal].size}`);
      assert.deepEqual(vivos.map((e) => [e.summary, oQueMudou(e, agora[cal].get(chave(e)))]).filter(([, m]) => m.length), []);
    });

  it("o do índice também: as doses, as rotinas, as contas, a manutenção e os cadastros", () => {
    const itens = ["meds", "routines", "bills", "maint", "catalog"].flatMap((l) => h.latest[l].map((x) => [l, x])).filter(([, x]) => agora[x.cal] && agora[x.cal].has(chave(x)));
    for (const l of ["meds", "routines", "bills", "maint", "catalog"]) assert.ok(itens.some(([de]) => de === l), `nenhum item de ${l}`);
    assert.ok(itens.some(([l, x]) => l === "maint" && x.summary === "Limpar a calha"));
    assert.deepEqual(itens.map(([l, x]) => [l, x.summary, oQueMudou({ ...x, recurrence_id: x.rid }, agora[x.cal].get(chave(x)))]).filter(([, , m]) => m.length), []);
  });
});
