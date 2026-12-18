// Integration (1.193.0, os Anexos, o dono: «Pode fazer conforme todas suas sugestões»): os arquivos das contas, das
// manutenções e dos remédios pela tela (/api/anexos, só com o ingress): guardar (o item novo achado pelo calendário, o
// título e o início), o tipo pelos bytes, os limites, baixar, apagar, a série apagada leva os arquivos, Ler com a IA
// (sugestões, sem o número de série nem o IMEI), o Mandar ao Gemini Notebook pelo estado.json do CorrerIA, o .zip do
// backup de ida e volta e a ferramenta do CorrerIA (só os nomes). Só arquivos inventados (um PDF de poucos bytes).
import { startStack, day, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(24)]);
const ESTADO = "correria/notebook/estado.json";

describe("1.193.0: os Anexos", () => {
  let stack;
  let c;
  let h;
  let luz = "";
  let filtro = "";
  const q = (o) => new URLSearchParams(o).toString();
  const enviar = (o, buf, nome = "arquivo.pdf") => fetch(`${stack.url}/api/anexos?${q(o)}`, { method: "POST", body: buf, headers: { "x-file-name": encodeURIComponent(nome) } });
  const lista = async (chave) => (await fetch(`${stack.url}/api/anexos?${q({ chave })}`)).json();
  const uidDe = async (cal, titulo) => {
    const evs = await (await fetch(`${stack.ha}/api/calendars/${cal}?start=${day(-30)}&end=${day(60)}`, { headers: { authorization: "Bearer dev" } })).json();
    return evs.find((e) => e.summary === titulo).uid;
  };
  const estado = (o) => {
    fs.mkdirSync(path.join(stack.dirs.share, "correria", "notebook"), { recursive: true });
    fs.writeFileSync(path.join(stack.dirs.share, ESTADO), JSON.stringify(o));
  };

  before(async () => {
    stack = await startStack();
    c = await stack.client();
    h = await stack.home(c);
    await h.wait((x) => x.tracked.length >= 2 && x.bills.length >= 1, "the fake calendars in the index");
    luz = `calendar.casa|${await uidDe("calendar.casa", "Conta de luz")}`;
    filtro = `calendar.casa|${await uidDe("calendar.casa", "Trocar o filtro de água")}`;
  });
  after(async () => {
    if (stack) await stack.stop();
  });

  it("guardar, listar e baixar; o tipo pelos bytes; a pasta não tem o nome do arquivo", async () => {
    const res = await enviar({ chave: luz, tipo: "conta", rotulo: "boleto", dia: day(3), titulo: "Conta de luz" }, PDF, "Boleto de dezembro.pdf");
    assert.equal(res.status, 200);
    const { anexo } = await res.json();
    assert.deepEqual([anexo.nome, anexo.mime, anexo.rotulo, anexo.dia, anexo.tamanho], ["Boleto de dezembro.pdf", "application/pdf", "boleto", day(3), PDF.length]);
    assert.equal(anexo.arquivo, undefined, "o caminho no disco não sai");
    const l = await lista(luz);
    assert.deepEqual(l.anexos.map((a) => a.id), [anexo.id]);
    assert.equal(l.notebook, false);
    assert.equal(l.receitas, false);
    assert.deepEqual(fs.readdirSync(path.join(stack.dirs.data, "anexos", anexo.hash)), [`${anexo.id}.pdf`]);
    const b = await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}`);
    assert.equal(b.status, 200);
    assert.equal(b.headers.get("content-type"), "application/pdf");
    assert.match(b.headers.get("content-disposition"), /^attachment; filename="Boleto de dezembro\.pdf"; filename\*=UTF-8''Boleto%20de%20dezembro\.pdf$/);
    assert.ok(Buffer.from(await b.arrayBuffer()).equals(PDF));
    // um .pdf que não é PDF, um tipo sem anexos, um item inválido
    const docx = await enviar({ chave: luz, tipo: "conta" }, Buffer.from("PK\u0003\u0004 um docx de mentira, nada de PDF"), "nota.pdf");
    assert.equal(docx.status, 400);
    assert.match((await docx.json()).error, /Só PDF, JPG, PNG ou WebP/);
    assert.equal((await enviar({ chave: luz, tipo: "rotina" }, PDF)).status, 400);
    assert.equal((await enviar({ chave: "../../etc", tipo: "conta" }, PDF)).status, 400);
    assert.equal((await fetch(`${stack.url}/api/anexos/0123456789abcdef/0123456789ab`)).status, 404);
    assert.equal((await fetch(`${stack.url}/api/anexos/nada`)).status, 404);
    assert.equal((await fetch(`${stack.url}/api/anexos`, { method: "PUT" })).status, 405);
  });

  it("os limites: 15 MB (413) e 6 por item", async () => {
    const grande = await enviar({ chave: filtro, tipo: "manutencao" }, Buffer.concat([PDF, Buffer.alloc(15 * 1024 * 1024)]));
    assert.equal(grande.status, 413);
    assert.match((await grande.json()).error, /até 15 MB/);
    const ids = [];
    for (let i = 0; i < 6; i++) {
      const r = await enviar({ chave: filtro, tipo: "manutencao", rotulo: "nota", titulo: "Trocar o filtro de água" }, i % 2 ? PNG : PDF, `nota ${i}.pdf`);
      assert.equal(r.status, 200);
      ids.push((await r.json()).anexo);
    }
    const setimo = await enviar({ chave: filtro, tipo: "manutencao" }, PDF);
    assert.equal(setimo.status, 400);
    assert.match((await setimo.json()).error, /Até 6 anexos por item/);
    // apagar um abre lugar
    for (const a of ids.slice(1)) assert.equal((await fetch(`${stack.url}/api/anexos/${a.hash}/${a.id}`, { method: "DELETE" })).status, 200);
    assert.equal((await lista(filtro)).anexos.length, 1);
    assert.equal((await fetch(`${stack.url}/api/anexos/${ids[1].hash}/${ids[1].id}`, { method: "DELETE" })).status, 404);
  });

  it("Ler com a IA: só sugestões, sem o número de série nem o IMEI; com o Usar IA desligado, 409", async () => {
    const [a] = (await lista(filtro)).anexos;
    const res = await fetch(`${stack.url}/api/anexos/${a.hash}/${a.id}/ler`, { method: "POST" });
    assert.equal(res.status, 200);
    const out = await res.json();
    assert.equal(out.tipo, "manutencao");
    assert.equal(out.item.notes, "Refil modelo X");
    assert.doesNotMatch(JSON.stringify(out), /SN4821377|356938035643809/);
    assert.deepEqual([out.item.every_n, out.item.every_unit, out.item.last], [6, "meses", day(-30)]);
    assert.match(out.item.warranty_until, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(stack.app.lines.some((l) => /fake AI call/.test(l) || /Anexo lido por IA/.test(l)));
    // 1.209.1 (o dono: "tudo que chama a IA precisa ter um nome claro do que é"): no Uso da IA, o anexo à parte das fotos
    const uso = await c.call("cronologia/ai/usage");
    assert.equal(uso.hoje.tipos.anexo, 1, "Ler anexo, não Fotos");
    // nada mudou no item: a manutenção é a mesma
    const ix = h.latest.maint.find((m) => m.summary === "Trocar o filtro de água");
    assert.ok(ix && !/Refil/.test(ix.notes || ""));
    await c.call("cronologia/prefs/set_app", { prefs: { ai_off: true } });
    const off = await fetch(`${stack.url}/api/anexos/${a.hash}/${a.id}/ler`, { method: "POST" });
    assert.equal(off.status, 409);
    assert.equal((await off.json()).code, "ai_off");
    await c.call("cronologia/prefs/set_app", { prefs: { ai_off: false } });
  });

  it("Mandar ao Gemini Notebook: só com o CorrerIA conectado; a receita só com a chave das receitas", async () => {
    const [conta] = (await lista(luz)).anexos;
    const mandar = (a) => fetch(`${stack.url}/api/anexos/${a.hash}/${a.id}/notebook`, { method: "POST" });
    assert.equal((await mandar(conta)).status, 409, "sem o estado.json");
    estado({ conectado: false });
    assert.equal((await lista(luz)).notebook, false);
    estado({ conectado: true, ultimo: {} });
    assert.equal((await lista(luz)).notebook, true);
    const r = await mandar(conta);
    assert.equal(r.status, 200);
    const { slug } = await r.json();
    const entrada = path.join(stack.dirs.share, "cronologia", "notebook", "entrada");
    assert.deepEqual(fs.readdirSync(entrada).sort(), [`${slug}.json`, `${slug}.pdf`]);
    const meta = JSON.parse(fs.readFileSync(path.join(entrada, `${slug}.json`), "utf8"));
    assert.deepEqual([meta.titulo, meta.app], ["Conta de luz · Boleto de dezembro.pdf", "cronologia"]);
    assert.ok(fs.readFileSync(path.join(entrada, `${slug}.pdf`)).equals(PDF));
    assert.deepEqual((await lista(luz)).anexos[0].notebook, { estado: "na_fila" });
    // o CorrerIA mandou e apagou: o estado vem do estado.json
    fs.rmSync(entrada, { recursive: true });
    estado({ conectado: true, ultimo: { [`cronologia/${slug}`]: { estado: "enviado", em: "2026-12-13T21:40:00-03:00", fonte_id: "f1" } } });
    assert.deepEqual((await lista(luz)).anexos[0].notebook, { estado: "enviado", em: "2026-12-13T21:40:00-03:00" });
    // a receita: desligado de início (dado de saúde)
    const remedio = `calendar.remedios|${await uidDe("calendar.remedios", "Cálcio")}`;
    const rec = await (await enviar({ chave: remedio, tipo: "remedio", rotulo: "receita", titulo: "Cálcio" }, PNG, "receita.png")).json();
    const negada = await mandar(rec.anexo);
    assert.equal(negada.status, 403);
    assert.equal((await negada.json()).code, "receitas_off");
    await c.call("cronologia/prefs/set_app", { prefs: { notebook_receitas: true } });
    assert.equal((await lista(remedio)).receitas, true);
    assert.equal((await mandar(rec.anexo)).status, 200);
    await c.call("cronologia/prefs/set_app", { prefs: { notebook_receitas: false } });
    assert.equal((await lista(remedio)).receitas, false);
  });

  it("o item novo do formulário (achado pelo título e o início) e a série apagada leva os arquivos", async () => {
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "IPTU", start: day(20), end: day(21), description: "#conta\nValor: R$ 300,00" } });
    const res = await enviar({ cal: "calendar.casa", titulo: "IPTU", inicio: day(20), tipo: "conta", rotulo: "boleto", dia: day(20) }, PDF, "iptu.pdf");
    assert.equal(res.status, 200);
    const { chave, anexo } = await res.json();
    assert.equal(chave, `calendar.casa|${await uidDe("calendar.casa", "IPTU")}`);
    assert.equal((await lista(chave)).anexos.length, 1);
    // um que não existe
    const nada = await enviar({ cal: "calendar.casa", titulo: "Não existe", inicio: day(20), tipo: "conta" }, PDF);
    assert.equal(nada.status, 404);
    // apagar um dia só não leva; apagar a série toda, leva
    await c.call("calendar/event/delete", { entity_id: "calendar.casa", uid: chave.split("|")[1] });
    assert.deepEqual((await lista(chave)).anexos, []);
    assert.equal(fs.existsSync(path.join(stack.dirs.data, "anexos", anexo.hash)), false);
  });

  it("os cantos: sem rótulo, o nome mal escrito, o horário com hora, o erro do Gemini Notebook, nada a mover", async () => {
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Vacina do Rex", start: `${day(12)}T09:30:00`, end: `${day(12)}T10:00:00`, description: "#remédio\nDose: 1 dose\nQuem toma: Rex" } });
    // o nome com um % solto: fica o nome do formato; sem rótulo nem dia
    const res = await fetch(`${stack.url}/api/anexos?${q({ cal: "calendar.casa", titulo: "Vacina do Rex", inicio: `${day(12)}T09:30:00`, tipo: "remedio" })}`, { method: "POST", body: PNG, headers: { "x-file-name": "%E0%A4%A" } });
    assert.equal(res.status, 200);
    const { chave, anexo } = await res.json();
    assert.equal(anexo.rotulo, undefined);
    assert.match(anexo.nome, /\.png$/);
    assert.equal((await enviar({ cal: "calendar.casa", titulo: "Vacina do Rex", inicio: "ontem", tipo: "remedio" }, PNG)).status, 400);
    assert.equal((await enviar({ cal: "calendar.casa", titulo: "Vacina do Rex", inicio: `${day(12)}T11:30:00`, tipo: "remedio" }, PNG)).status, 404, "outra hora: não é ele");
    // o Gemini Notebook com o erro do CorrerIA (o arquivo de um remédio: só com a chave das receitas)
    estado({ conectado: true, ultimo: {} });
    assert.equal((await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}/notebook`, { method: "POST" })).status, 403);
    await c.call("cronologia/prefs/set_app", { prefs: { notebook_receitas: true } });
    const nb = await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}/notebook`, { method: "POST" });
    assert.equal(nb.status, 200);
    const slug = (await nb.json()).slug;
    fs.rmSync(path.join(stack.dirs.share, "cronologia", "notebook", "entrada"), { recursive: true, force: true });
    estado({ conectado: true, ultimo: { [`cronologia/${slug}`]: { estado: "erro", em: "2026-12-13T10:00:00-03:00", motivo: "limite de fontes" } } });
    assert.deepEqual((await lista(chave)).anexos[0].notebook, { estado: "erro", em: "2026-12-13T10:00:00-03:00", motivo: "limite de fontes" });
    // apagar sem rótulo; nada a mover
    assert.equal((await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}`, { method: "DELETE" })).status, 200);
    const mv = await fetch(`${stack.url}/api/anexos/mover?${q({ de: chave, cal: "calendar.pessoal", titulo: "Vacina do Rex", inicio: `${day(12)}T09:30:00` })}`, { method: "POST" });
    assert.ok([200, 404].includes(mv.status));
    assert.equal((await fetch(`${stack.url}/api/anexos?${q({ chave: "x" })}`)).status, 200);
  });

  it("mudou de calendário: os anexos vão junto", async () => {
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Revisar o aquecedor", start: day(30), end: day(31), description: "#manutenção\nA cada: 1 ano" } });
    const { chave: de } = await (await enviar({ cal: "calendar.casa", titulo: "Revisar o aquecedor", inicio: day(30), tipo: "manutencao", rotulo: "manual" }, PDF, "manual.pdf")).json();
    await c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "Revisar o aquecedor", start: day(30), end: day(31), description: "#manutenção\nA cada: 1 ano" } });
    const r = await fetch(`${stack.url}/api/anexos/mover?${q({ de, cal: "calendar.pessoal", titulo: "Revisar o aquecedor", inicio: day(30) })}`, { method: "POST" });
    assert.deepEqual(await r.json(), { movidos: 1 });
    await c.call("calendar/event/delete", { entity_id: "calendar.casa", uid: de.split("|")[1] });
    const para = `calendar.pessoal|${await uidDe("calendar.pessoal", "Revisar o aquecedor")}`;
    assert.deepEqual((await lista(para)).anexos.map((a) => a.nome), ["manual.pdf"]);
  });

  it("o .zip do backup leva os anexos e o Importar traz de volta", async () => {
    const zip = Buffer.from(await (await fetch(`${stack.url}/api/export/zip`)).arrayBuffer());
    assert.ok(zip.includes(Buffer.from("anexos/indice.json")));
    const [antes] = (await lista(luz)).anexos;
    await fetch(`${stack.url}/api/anexos/${antes.hash}/${antes.id}`, { method: "DELETE" });
    assert.deepEqual((await lista(luz)).anexos, []);
    const imp = await fetch(`${stack.url}/api/import`, { method: "POST", body: zip, headers: { "x-file-name": "cronologia.zip" } });
    assert.equal(imp.status, 200);
    const [volta] = (await lista(luz)).anexos;
    assert.deepEqual([volta.id, volta.nome, volta.rotulo], [antes.id, "Boleto de dezembro.pdf", "boleto"]);
    const b = await fetch(`${stack.url}/api/anexos/${volta.hash}/${volta.id}`);
    assert.ok(Buffer.from(await b.arrayBuffer()).equals(PDF));
  });

  it("a ferramenta do CorrerIA: só os nomes e quantos; e o recursos.anexos", async () => {
    await c.call("cronologia/prefs/set_app", { prefs: { correria_on: true } });
    const arq = path.join(stack.dirs.share, "cronologia", "correria.json");
    await waitFor(() => fs.existsSync(arq) && JSON.parse(fs.readFileSync(arq, "utf8")).recursos, { what: "correria.json" });
    const j = JSON.parse(fs.readFileSync(arq, "utf8"));
    assert.equal(j.recursos.anexos, true);
    const tool = async (argumentos) => {
      const res = await fetch(`${stack.url}/api/integracao/ferramentas`, { method: "POST", headers: { authorization: `Bearer ${j.chave}`, "x-app": "CorrerIA", "content-type": "application/json" }, body: JSON.stringify({ nome: "anexos", argumentos, pessoa: { id: "person.ana", nome: "Ana" }, cliente: "Claude" }) });
      return res.json();
    };
    const todos = JSON.parse((await tool({})).texto);
    assert.ok(todos.some((x) => x.item === "Conta de luz" && x.tipo === "Conta a pagar" && x.anexos === 1));
    const um = JSON.parse((await tool({ item: "luz" })).texto);
    assert.deepEqual(um[0].anexos.map((a) => [a.nome, a.rotulo, a.formato]), [["Boleto de dezembro.pdf", "Boleto", "PDF"]]);
    assert.doesNotMatch(JSON.stringify(um), /%PDF|base64/);
    assert.match((await tool({ item: "nada disso" })).texto, /Nenhum item com anexos/);
  });

  // 1.194.0 (o CI: «94.98% branch coverage does not meet threshold of 95%»): os caminhos que faltavam
  it("os caminhos que faltavam: a lista sem chave, mover sem o de antes e dois de uma vez, o item sem título no Gemini Notebook", async () => {
    assert.deepEqual((await (await fetch(`${stack.url}/api/anexos`)).json()).anexos, [], "sem a chave: nada");
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Limpar a calha", start: day(40), end: day(41), description: "#manutenção\nA cada: 6 meses" } });
    const de = `calendar.casa|${await uidDe("calendar.casa", "Limpar a calha")}`;
    // sem o título: no Gemini Notebook vai o nome do tipo
    const { anexo } = await (await enviar({ chave: de, tipo: "manutencao" }, PDF, "nota.pdf")).json();
    await enviar({ chave: de, tipo: "manutencao" }, PNG, "foto.png");
    estado({ conectado: true, ultimo: {} });
    const nb = await fetch(`${stack.url}/api/anexos/${anexo.hash}/${anexo.id}/notebook`, { method: "POST" });
    const { slug } = await nb.json();
    const entrada = path.join(stack.dirs.share, "cronologia", "notebook", "entrada");
    assert.equal(JSON.parse(fs.readFileSync(path.join(entrada, `${slug}.json`), "utf8")).titulo, "Manutenção · nota.pdf");
    // o CorrerIA respondeu sem o estado nem a data: fica vazio, sem o motivo
    fs.rmSync(entrada, { recursive: true, force: true });
    estado({ conectado: true, ultimo: { [`cronologia/${slug}`]: {} } });
    assert.deepEqual((await lista(de)).anexos.find((a) => a.id === anexo.id).notebook, { estado: "", em: "" });
    // mover sem o de antes: nada; os dois de uma vez
    await c.call("calendar/event/create", { entity_id: "calendar.pessoal", event: { summary: "Limpar a calha", start: day(40), end: day(41), description: "#manutenção\nA cada: 6 meses" } });
    const para = { cal: "calendar.pessoal", titulo: "Limpar a calha", inicio: day(40) };
    assert.deepEqual(await (await fetch(`${stack.url}/api/anexos/mover?${q(para)}`, { method: "POST" })).json(), { movidos: 0 });
    assert.deepEqual(await (await fetch(`${stack.url}/api/anexos/mover?${q({ de, ...para })}`, { method: "POST" })).json(), { movidos: 2 });
    await waitFor(() => /Anexos: 2 arquivos foram com o item para outro calendário/.test(stack.logs()), { what: "o log do mover" });
  });
});
