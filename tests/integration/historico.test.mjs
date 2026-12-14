// Integration (1.194.0, os gráficos que importam, o dono: «Gostei de todas as sugestões, faça todas»; «Pode seguir em
// todas»): o servidor fecha sozinho os 90 dias de antes no /data/historico.json (pelos eventos e as marcações), o
// relatório traz quem faz o quê, as doses e o feito × esperado do mês (sem Por calendário, Por dia da semana e Por
// período), o PDF desenha os mesmos, e a ferramenta indicadores do CorrerIA dá os números e, com graficos, as séries.
import { startStack, day, waitFor } from "./harness.mjs";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("1.194.0: o histórico dos gráficos", () => {
  let stack;
  let c;
  let arq;
  const pick = (v) => (v && typeof v === "object" ? v.dateTime || v.date : v);

  before(async () => {
    stack = await startStack({ env: { CRONOLOGIA_HISTORICO_MS: "5000" } });
    c = await stack.client();
    arq = path.join(stack.dirs.data, "historico.json");
    // ontem: o Regar as plantas feito (antes de o servidor fechar os dias)
    const evs = await (await fetch(`${stack.ha}/api/calendars/calendar.casa?start=${day(-1)}T00:00:00-03:00&end=${day(0)}T00:00:00-03:00`, { headers: { authorization: "Bearer dev" } })).json();
    const regar = evs.find((e) => e.summary === "Regar as plantas");
    await c.call("cronologia/check/set", { key: `calendar.casa|${regar.uid}|${regar.recurrence_id || pick(regar.start)}`, done: true, kind: "rotina" });
  });
  after(async () => {
    if (stack) await stack.stop();
  });

  it("fecha sozinho os 90 dias de antes: as rotinas esperadas e feitas, quem fez e as doses", async () => {
    await waitFor(() => fs.existsSync(arq), { timeout: 20000, what: "o historico.json" });
    const h = JSON.parse(fs.readFileSync(arq, "utf8"));
    assert.equal(h.fechado, day(-1));
    assert.equal(h.desde, day(-90));
    assert.equal(Object.keys(h.dias).length, 90);
    const ontem = h.dias[day(-1)]["calendar.casa"];
    assert.ok(ontem.e >= 2 && ontem.f === 1, JSON.stringify(ontem));
    assert.deepEqual(Object.values(ontem.pes), [{ r: 1, m: 0 }]);
    assert.ok(Object.values(h.dias).some((d) => d["calendar.remedios"] && d["calendar.remedios"].d.p > 0), "as doses sem marcação: esquecidas");
    assert.ok(Object.keys(h.meses).includes(day(-1).slice(0, 7)));
    // o servidor grava o arquivo e só depois escreve a linha, que chega pela saída dele um instante mais tarde: espera
    // por ela (antes, conferida logo depois do arquivo, às vezes ainda não tinha chegado)
    await waitFor(() => /Histórico dos gráficos: de .* fechado/.test(stack.logs()), { what: "a linha do histórico fechado no log" });
  });

  it("o relatório e o PDF com quem faz o quê, as doses e o mês; sem os que só contavam", async () => {
    const r = await (await fetch(`${stack.url}/api/relatorio?periodo=30d`)).json();
    assert.equal(r.porCal, undefined);
    assert.equal(r.porDiaSemana, undefined);
    assert.equal(r.porPeriodo, undefined);
    assert.equal(r.quemFaz.pessoas.length, 1);
    assert.equal(r.quemFaz.pessoas[0].total, 1);
    assert.match(r.quemFaz.frase, /^Só .* marcou feito no período\.$/);
    assert.equal(r.doses.dias.length, 29, "os 30 dias até hoje: os 29 fechados");
    assert.equal(r.doses.sinal, "ruim");
    assert.match(r.doses.frase, /doses esquecidas/);
    assert.ok(Array.isArray(r.mensal.meses) && r.mensal.meses.length >= 3);
    const so = await (await fetch(`${stack.url}/api/relatorio?periodo=30d&cal=calendar.pessoal`)).json();
    assert.equal(so.doses.total, 0, "o calendário escolhido: só ele");
    const pdf = await fetch(`${stack.url}/api/relatorio.pdf?periodo=30d`);
    assert.equal(pdf.status, 200);
    const buf = Buffer.from(await pdf.arrayBuffer());
    assert.ok(buf.includes(Buffer.from("Quem faz o qu")) && buf.includes(Buffer.from("Doses de rem")));
  });

  it("a ferramenta indicadores do CorrerIA: os números com o sinal e, com graficos, as séries", async () => {
    await c.call("cronologia/prefs/set_app", { prefs: { correria_on: true } });
    const f = path.join(stack.dirs.share, "cronologia", "correria.json");
    await waitFor(() => fs.existsSync(f) && JSON.parse(fs.readFileSync(f, "utf8")).chave, { what: "correria.json" });
    const { chave } = JSON.parse(fs.readFileSync(f, "utf8"));
    const tool = async (argumentos) => {
      const res = await fetch(`${stack.url}/api/integracao/ferramentas`, { method: "POST", headers: { authorization: `Bearer ${chave}`, "x-app": "CorrerIA", "content-type": "application/json" }, body: JSON.stringify({ nome: "indicadores", argumentos }) });
      return JSON.parse((await res.json()).texto);
    };
    const r = await tool({});
    assert.equal(r.app, "cronologia");
    assert.equal(r.em, day(0));
    const ids = r.itens.map((i) => i.id);
    for (const id of ["feito_esperado", "rotinas_atrasadas", "manutencoes_vencidas", "doses_esquecidas", "contas_14_dias"]) assert.ok(ids.includes(id), id);
    assert.equal(r.itens.find((i) => i.id === "doses_esquecidas").sinal, "ruim");
    assert.equal(r.graficos, undefined);
    // 1.195.0: o que vem logo, para o «vence logo» do CorrerIA: a manutenção dos 14 dias e os compromissos dos 7, pelo nome
    const m14 = r.itens.find((i) => i.id === "manutencoes_14_dias");
    assert.deepEqual([m14.valor, m14.sinal], [1, "neutro"]);
    assert.match(m14.detalhe, /^Trocar o filtro de água em \d+\/\d+$/);
    const c7 = r.itens.find((i) => i.id === "compromissos_7_dias");
    assert.ok(c7.valor > 3 && c7.sinal === "neutro", JSON.stringify(c7));
    assert.match(c7.detalhe, /^[^;]+; [^;]+; [^;]+ e mais \d+$/);
    assert.doesNotMatch(c7.detalhe, /Regar|Tirar o lixo|Conta de luz|Trocar o filtro/, "sem os modelos");
    const g = await tool({ graficos: true });
    assert.deepEqual(g.graficos.map((x) => x.id), ["quem_faz", "doses", "feito_esperado"], "sem o placar: sem os pontos");
    assert.ok(JSON.stringify(g).length < 6000);
    // com o placar: os pontos
    await c.call("cronologia/prefs/set_app", { prefs: { score: { enabled: true, participants: ["Ana", "Beto"], period: "semana" } } });
    const p = await tool({ graficos: true });
    assert.equal(p.graficos.at(-1).id, "pontos");
  });

  // 1.195.0 (o dono: «pode fazer o 1, 2, 3, 4, 5, 6»; o 5, gráficos que importam): Rotinas atrasadas por cômodo, do índice
  // de agora, no relatório e no PDF; sem cômodo em nenhuma rotina, o gráfico não aparece
  it("as Rotinas atrasadas por cômodo, no lugar do Por tipo e do Por cômodo", async () => {
    const antes = await (await fetch(`${stack.url}/api/relatorio?periodo=30d`)).json();
    assert.equal(antes.atrasadas, null, "nenhuma rotina com cômodo");
    assert.equal(antes.porTipo, undefined);
    assert.equal(antes.porComodo, undefined);
    await c.call("calendar/event/create", { entity_id: "calendar.casa", event: { summary: "Lavar a caixa d'água", start: day(-3), end: day(-2), description: "#manutenção\nA cada: 6 meses\nCômodo: Lavanderia" } });
    let r;
    await waitFor(async () => {
      r = await (await fetch(`${stack.url}/api/relatorio?periodo=30d`)).json();
      return !!r.atrasadas;
    }, { what: "as atrasadas por cômodo", every: 300 });
    assert.deepEqual(r.atrasadas.comodos[0], { nome: "Lavanderia", sem: false, rotinas: 0, manutencoes: 1, total: 1 });
    assert.equal(r.atrasadas.comodos.at(-1).nome, "Sem cômodo", "o Limpar o ar-condicionado, vencido e sem cômodo");
    assert.match(r.atrasadas.frase, /^Lavanderia: 1 de \d+ atrasadas\. Comece por lá, no Agora\.$/);
    assert.equal(r.atrasadas.sinal, "ruim");
    const so = await (await fetch(`${stack.url}/api/relatorio?periodo=30d&cal=calendar.pessoal`)).json();
    assert.equal(so.atrasadas, null, "o calendário escolhido: só ele");
    const pdf = Buffer.from(await (await fetch(`${stack.url}/api/relatorio.pdf?periodo=30d`)).arrayBuffer());
    assert.ok(pdf.includes(Buffer.from("Rotinas atrasadas por c")) && pdf.includes(Buffer.from("Lavanderia")));
  });
});
