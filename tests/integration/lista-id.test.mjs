// Integração (1.232.4): a lista de tarefas que muda de id no Home Assistant (Configurações › Entidades). O Levar para o ResolvIA, as
// tarefas dele e as listas fora da Agora vão para o id novo, com o app aberto ou fechado; antes, o Levar parava até alguém escolher de novo.
import { startStack, day, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

let stack;
let c;
let h;
const abrir = async () => {
  c = await stack.client();
  h = await stack.home(c);
  await h.wait((x) => x.todos.lists.length === 4, "a agenda aberta", 30000);
};
const levadas = async (lista) => (await stack.todoItems(lista)).filter((i) => /\[cr:/.test(i.description || ""));
const opcoes = async () => (await c.call("cronologia/bootstrap")).prefs.app;
const publicado = () => JSON.parse(fs.readFileSync(path.join(stack.dirs.share, "cronologia", "integracao.json"), "utf8")).espelho || {};

before(async () => {
  stack = await startStack({ share: { "resolvia/integracao.json": { app: "ResolvIA", versao: "2.185.5", gravado_em: new Date().toISOString(), pontos: {} } } });
  await abrir();
  await stack.porFora("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Lavar a caixa", dtstart: day(0), dtend: day(1), description: "#rotina\nQuem faz: Davi\nPontos: 10" } });
  await c.call("cronologia/prefs/set_app", { prefs: { score: { enabled: true, participants: ["Davi", "Aurora"] }, mirror: { maint_list: "todo.shopping_list", routine_list: null }, todo_hidden: ["todo.shopping_list", "todo.trabalho"] } });
  await waitFor(async () => (await levadas("todo.shopping_list")).length === 4, { what: "as manutenções na lista", timeout: 40000 });
});
after(async () => {
  if (stack) await stack.stop();
});

/** As tarefas são as mesmas (nenhuma cópia), a tela não acusa a lista, e concluir uma delas conta. */
async function seguiu(lista, uids, conclui) {
  await h.wait((x) => x.mirror && x.mirror.maint_list === lista && !x.mirror.problem && x.mirror.count === 4, `o Levar em ${lista}`, 30000);
  assert.deepEqual((await levadas(lista)).map((i) => i.uid), uids);
  const app = await opcoes();
  assert.deepEqual([app.mirror.maint_list, app.todo_hidden], [lista, [lista, "todo.trabalho"]]);
  await waitFor(() => Object.keys(publicado()[lista] || {}).length === 4, { what: "o espelho para o ResolvIA", timeout: 30000 });
  const m = h.latest.maint.find((x) => x.summary === conclui);
  const t = (await levadas(lista)).find((i) => i.summary === conclui);
  await stack.todoChange(lista, "update_item", { item: t.uid, status: "completed" });
  await stack.fire("cronologia_pontos", { acao: "somar", chave: `espelho|${lista}|${t.uid}`, quem: "Aurora" });
  await h.wait((x) => x.maint.find((y) => y.uid === m.uid).due !== m.due, `${conclui} feita na agenda`, 30000);
}

describe("a lista do Levar muda de id no Home Assistant", () => {
  it("com o app aberto: o Levar segue nela, com as mesmas tarefas, e concluir lá conta aqui", async () => {
    const uids = (await levadas("todo.shopping_list")).map((i) => i.uid);
    // só pelo aviso do Home Assistant: o registro, que o app olha depois, não responde
    await stack.falhas({ ws: ["config/entity_registry/get_entries"] });
    await stack.renomeiaLista("todo.shopping_list", "todo.mercado");
    await seguiu("todo.mercado", uids, "Trocar o filtro de água");
    await stack.falhas({});
  });
  it("com o app fechado: quando ele abre, também", async () => {
    const uids = (await levadas("todo.mercado")).map((i) => i.uid);
    await stack.reabrirApp(() => stack.renomeiaLista("todo.mercado", "todo.feira"));
    await abrir();
    await seguiu("todo.feira", uids, "Limpar o ar-condicionado");
  });
});
