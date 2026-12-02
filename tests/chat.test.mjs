// Conversa (the chat beside the microphone): what the screen sends, the instructions and the actions.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanChat, chatInstructions, parseChatActions, replyOf, CHAT_STRUCTURE, MAX_ACTIONS, FAMILIA } from "../cronologia/rootfs/app/lib/chat.js";

const NOW = new Date(2026, 10, 3, 8, 30);
const ctx = () =>
  cleanChat({
    messages: [{ role: "user", text: "oi" }],
    context: {
      tela: "Agora",
      criar: true,
      agenda: [
        { titulo: "Dentista", data: "2026-11-05", inicio: "15:00", fim: "16:00", calendario: "Pessoal" },
        { titulo: "Feriado", data: "2026-11-15" },
      ],
      rotinas: [
        { id: "calendar.casa|r1|2026-11-03", nome: "Arrumar a cama", periodo: "Manhã", pontos: 5 },
        { id: "calendar.casa|r2|2026-11-03", nome: "Dar janta cachorros", periodo: "Noite", quem: "Davi" },
        { id: "calendar.casa|r3|2026-11-03", nome: "Passar aspirador", feito: true },
        { id: "calendar.casa|r4|2026-11-02", nome: "Regar as plantas", atrasada: true },
      ],
      remedios: [
        { id: "calendar.rem|m1|2026-11-03T08:00", nome: "Sertralina", hora: "08:00", quem: "Aurora", dose: "50 mg", estado: "agora" },
        { id: "calendar.rem|m2|2026-11-03T20:00", nome: "Sertralina", hora: "20:00", quem: "Aurora", estado: "depois" },
        { id: "calendar.rem|m3|2026-11-03T08:00", nome: "DPrev", hora: "08:00", estado: "tomado" },
        { id: "calendar.rem|m4|2026-11-03T09:00", nome: "Ômega 3", hora: "09:00", estado: "pulado" },
      ],
      contas: [{ nome: "Luz", valor: 230.5, vence: "2026-11-02", atrasada: true }],
      manutencao: [{ nome: "Trocar filtro", vence: "2026-11-01", estado: "vencida" }],
      placar: [{ pessoa: "Davi", pontos: 40 }, { pessoa: "Aurora", pontos: 55 }],
      tarefas: [{ nome: "Pagar IPVA", lista: "Casa", prazo: "2026-11-04" }],
    },
  }).context;

describe("CHAT_STRUCTURE", () => {
  it("a reply (required) and a list of actions (optional)", () => {
    assert.equal(CHAT_STRUCTURE.resposta.required, true);
    assert.equal(CHAT_STRUCTURE.acoes.required, false);
    assert.deepEqual(CHAT_STRUCTURE.acoes.selector, { text: { multiple: true } });
    assert.match(CHAT_STRUCTURE.acoes.description, /evento \| título \| AAAA-MM-DD/);
  });
});

describe("cleanChat", () => {
  it("keeps the last 16 turns of the person and the AI, without empty ones or other roles", () => {
    const messages = [{ role: "system", text: "x" }, { role: "user", text: "  " }, ...Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "ia" : "user", text: `m${i}` }))];
    const c = cleanChat({ messages });
    assert.equal(c.messages.length, 16);
    assert.equal(c.messages[15].text, "m19");
    assert.ok(c.messages.every((m) => m.role === "user" || m.role === "ia"));
  });
  it("checks what the screen sent: dates, times, ids, one line per text, no negative points", () => {
    const c = cleanChat({
      messages: [],
      context: {
        tela: "x\ny",
        criar: "sim",
        agenda: [{ titulo: "a|b\nc", data: "2026-11-05", inicio: "25:00", fim: "10:00" }, { titulo: "sem data" }, null],
        rotinas: [{ id: "two\nlines", nome: "R", pontos: -3 }, { id: "ok|key", nome: "" }],
        remedios: [{ id: "k", nome: "M", hora: "8h" }],
        contas: [{ nome: "C", valor: "10", vence: "ontem" }],
        placar: [{ pessoa: "P", pontos: 12.6 }],
      },
    }).context;
    assert.equal(c.tela, "x y");
    assert.equal(c.criar, false, "only true counts");
    assert.deepEqual(c.agenda, [{ titulo: "a b c", data: "2026-11-05", inicio: null, fim: "10:00", calendario: "", de: "", local: "", notas: "" }]);
    assert.deepEqual(c.rotinas, [{ id: null, nome: "R", feito: false, pulada: false, periodo: "", hora: null, quem: "", pontos: 0, atrasada: false }]);
    assert.equal(c.remedios[0].hora, null);
    assert.deepEqual(c.contas, [{ nome: "C", valor: null, vence: null, atrasada: false }]);
    assert.deepEqual(c.placar, [{ pessoa: "P", pontos: 13 }]);
    assert.deepEqual(c.manutencao, []);
    assert.deepEqual(c.tarefas, []);
  });
  it("tolerates nothing at all", () => {
    assert.deepEqual(cleanChat(null).messages, []);
    assert.equal(cleanChat(null).context.agenda.length, 0);
  });
});

describe("chatInstructions", () => {
  const ins = chatInstructions({ messages: [{ role: "user", text: "O que tenho hoje?" }, { role: "ia", text: "Arrumar a cama." }, { role: "user", text: "E amanhã?" }], context: ctx() }, NOW);
  it("says who the AI is, the day and the screen", () => {
    assert.match(ins, /Você é a IA da CronologIA/);
    // 1.101.0: some AIs answered without the accents: asked for them in words
    assert.match(ins, /com todos os acentos e o ç \(você, às, não, alimentação\)/);
    assert.match(ins, /Hoje é terça-feira, 3 de novembro de 2026, 08:30 \(2026-11-03\)\./);
    assert.match(ins, /A pessoa está na tela: Agora\./);
  });
  it("has what the screen shows: agenda, routines (with state), doses, bills, maintenance, scoreboard, tasks", () => {
    assert.match(ins, /2026-11-05 15:00–16:00: Dentista \[Pessoal\]/);
    assert.match(ins, /2026-11-15 \(dia todo\): Feriado/);
    assert.match(ins, /Arrumar a cama \(Manhã\), 5 pontos: a fazer/);
    assert.match(ins, /Passar aspirador: feita/);
    assert.match(ins, /Regar as plantas: atrasada/);
    assert.match(ins, /Sertralina \(50 mg\) às 08:00, Aurora: agora/);
    assert.match(ins, /Luz, R\$ 230,50, vence 2026-11-02 \(atrasada\)/);
    assert.match(ins, /Trocar filtro, próxima 2026-11-01 \(vencida\)/);
    assert.match(ins, /Aurora: 55 pontos/);
    assert.match(ins, /Pagar IPVA \[Casa\], prazo 2026-11-04/);
  });
  it("the conversation so far, the last one being the person's", () => {
    assert.match(ins, /Pessoa: O que tenho hoje\?\nVocê: Arrumar a cama\.\nPessoa: E amanhã\?$/);
  });
  it("offers to create events only when the screen can", () => {
    assert.match(ins, /marcar um compromisso/);
    const no = chatInstructions({ messages: [{ role: "user", text: "x" }], context: { ...ctx(), criar: false } }, NOW);
    assert.doesNotMatch(no, /marcar um compromisso/);
  });
  it("an empty agenda says so", () => {
    assert.match(chatInstructions(cleanChat({ messages: [{ role: "user", text: "x" }] }), NOW), /\(nada na agenda\)/);
    // 1.107.0: the context of the family (the same sentence in every app): the other apps and that it only sees this one
    const fam = chatInstructions(cleanChat({ messages: [{ role: "user", text: "x" }] }), NOW);
    assert.ok(fam.includes(FAMILIA) && fam.indexOf(FAMILIA) < fam.indexOf("(nada na agenda)"), "right after what the app is");
    for (const app of ["ResolvIA (listas de tarefas)", "CronologIA (agenda", "GerencIA (finanças)", "InventarIA (inventário", "MemorIA (blocos", "EconomIA (lista de compras", "CorrerIA (os apps no WhatsApp"]) assert.ok(FAMILIA.includes(app), app);
    assert.match(FAMILIA, /Você só vê os dados deste app: se a pessoa perguntar algo que é de outro, diga em qual app está, sem inventar\.$/);
  });
  it("1.101.0: the tasks are the pending ones, also without a deadline (not only com prazo)", () => {
    assert.match(ins, /Tarefas pendentes \(ResolvIA\):/);
    assert.doesNotMatch(ins, /Tarefas com prazo/);
    const c = cleanChat({ messages: [{ role: "user", text: "x" }], context: { tarefas: [{ nome: "Lavar o carro", lista: "Casa" }] } });
    assert.match(chatInstructions(c, NOW), /Lavar o carro \[Casa\], sem prazo/);
  });
  it("1.102.0: who uses the app and whose each appointment is: 'você' is only what is theirs", () => {
    const c = cleanChat({ messages: [{ role: "user", text: "o que tenho hoje?" }], context: {
      eu: "Beto", agenda: [{ titulo: "Pilates", data: "2026-11-03", inicio: "07:00", fim: "08:00", calendario: "Ana", de: "Ana", local: "Studio", notas: "levar tapete" }, { titulo: "Feira", data: "2026-11-04" }],
      pessoas: [{ nome: "Beto", calendario: "Casa" }, { nome: "Bolinha", pet: true }],
      cadastros: [{ tipo: "rotina", nome: "Regar", quem: "Ana", quando: "manhã", repete: "toda segunda", proxima: "2026-11-09" }], cadastros_total: 3,
      recompensas: { periodo: "Novembro", premio: "Pizza", extrato: [{ quando: "2026-11-02 08:10", pessoa: "Ana", pontos: 5, o_que: "Arrumar a cama" }], demeritos: [{ nome: "Bagunça", pontos: 3 }] },
    } });
    const t = chatInstructions(c, NOW);
    assert.match(t, /Quem está usando o app agora: Beto\. "Você" é essa pessoa/);
    assert.match(t, /2026-11-03 07:00–08:00: Pilates \[Ana\], de Ana, em Studio \(notas: levar tapete\)/);
    assert.match(t, /2026-11-04 \(dia todo\): Feira, da casa/);
    assert.match(t, /Bolinha \(pet\)/);
    assert.match(t, /Regar \(rotina\), Ana, manhã, toda segunda, próxima 2026-11-09/);
    assert.match(t, /… e mais 2 que não couberam aqui \(são 3 ao todo\)/);
    assert.match(t, /Recompensas: período Novembro; prêmio: Pizza\./);
    assert.match(t, /2026-11-02 08:10: Ana \+5, Arrumar a cama/);
    assert.match(t, /Bagunça: −3 pontos/);
    assert.doesNotMatch(chatInstructions(cleanChat({ messages: [{ role: "user", text: "x" }] }), NOW), /Quem está usando/, "no person: nothing said");
  });
  it("1.101.0: a list the screen cut says how many there are (the AI does not answer as if it saw all)", () => {
    const agenda = Array.from({ length: 80 }, (_, i) => ({ titulo: `Compromisso ${i}`, data: "2026-11-05" }));
    const c = cleanChat({ messages: [{ role: "user", text: "x" }], context: { agenda, agenda_total: 95, tarefas: [{ nome: "Pagar IPVA" }], tarefas_total: 61 } });
    const t = chatInstructions(c, NOW);
    assert.match(t, /… e mais 15 que não couberam aqui \(são 95 ao todo\)\./);
    assert.match(t, /… e mais 60 que não couberam aqui \(são 61 ao todo\)\./);
    const whole = chatInstructions(cleanChat({ messages: [{ role: "user", text: "x" }], context: { agenda: agenda.slice(0, 3), agenda_total: 3 } }), NOW);
    assert.doesNotMatch(whole, /e mais/, "nothing cut: nothing said");
    assert.doesNotMatch(chatInstructions(cleanChat({ messages: [{ role: "user", text: "x" }], context: { agenda: agenda.slice(0, 3), agenda_total: "muitos" } }), NOW), /e mais/);
  });
});

describe("parseChatActions", () => {
  it("evento: title, date, start and end (an end before the start is dropped)", () => {
    const a = parseChatActions(["evento | dentista | 2026-11-06 | 15:00 | 16:00", "compromisso | Reunião | 2026-11-07 | 09:00 | 08:00", "evento | Aniversário | 2026-11-08 |  | "], ctx());
    assert.deepEqual(a, [
      { tipo: "evento", titulo: "Dentista", data: "2026-11-06", inicio: "15:00", fim: "16:00" },
      { tipo: "evento", titulo: "Reunião", data: "2026-11-07", inicio: "09:00", fim: null },
      { tipo: "evento", titulo: "Aniversário", data: "2026-11-08", inicio: null, fim: null },
    ]);
  });
  it("evento: no title, a bad date or no calendar to create: left out", () => {
    assert.deepEqual(parseChatActions(["evento |  | 2026-11-06", "evento | X | sexta", "evento | X | 2026-02-30"], ctx()), []);
    assert.deepEqual(parseChatActions(["evento | Dentista | 2026-11-06"], { ...ctx(), criar: false }), []);
  });
  it("feito: today's routine by name (accents, case, the start of it); a done one or an unknown is left out", () => {
    const a = parseChatActions(["feito | ARRUMAR A CAMA", "feita | Dar janta", "feito | Passar aspirador", "rotina | Lavar o carro"], ctx());
    assert.deepEqual(a, [
      { tipo: "feito", id: "calendar.casa|r1|2026-11-03", nome: "Arrumar a cama" },
      { tipo: "feito", id: "calendar.casa|r2|2026-11-03", nome: "Dar janta cachorros" },
    ]);
  });
  it("tomei: the dose at that time; without a time, the first not taken; a taken one is left out", () => {
    assert.deepEqual(parseChatActions(["tomei | sertralina | 20:00"], ctx()), [{ tipo: "tomei", id: "calendar.rem|m2|2026-11-03T20:00", nome: "Sertralina", hora: "20:00" }]);
    assert.deepEqual(parseChatActions(["tomei | Sertralina"], ctx())[0].id, "calendar.rem|m1|2026-11-03T08:00");
    assert.deepEqual(parseChatActions(["tomei | DPrev | 08:00"], ctx()), []);
    assert.deepEqual(parseChatActions(["tomei | Ômega 3"], ctx()), [], "1.58.0: nor a skipped one");
  });
  it("repeated actions once, unknown kinds ignored, at most 10, a text with lines works too", () => {
    assert.equal(parseChatActions(["feito | Arrumar a cama", "feito | arrumar a cama", "apagar | tudo", "x"], ctx()).length, 1);
    const many = Array.from({ length: 15 }, (_, i) => `evento | E${i} | 2026-11-06`);
    assert.equal(parseChatActions(many, ctx()).length, MAX_ACTIONS);
    assert.equal(parseChatActions("feito | Arrumar a cama\ntomei | Sertralina | 08:00", ctx()).length, 2);
    assert.deepEqual(parseChatActions(null, ctx()), []);
  });
});

describe("replyOf", () => {
  it("the reply of the structure, or the whole text", () => {
    assert.equal(replyOf({ resposta: "  Oi  " }), "Oi");
    assert.equal(replyOf("Só texto"), "Só texto");
    assert.equal(replyOf({ outra: 1 }), "");
    assert.equal(replyOf(null), "");
  });
});

// O que a IA da Conversa lê, linha por linha, com cada caso de cada linha (o que tem e o que falta)
describe("chat: each line of what the AI reads", () => {
  it("the agenda, the chores, the medicines, the bills, the maintenance, the placar, the Extrato, the people and the tasks", () => {
    const context = cleanChat({
      messages: [{ role: "user", text: "O que tem hoje?" }],
      context: {
        agenda: [
          { data: "2026-11-02", inicio: "15:00", fim: "16:00", titulo: "Dentista", calendario: "Pessoal", de: "Ana", local: "Clínica", notas: "levar o cartão" },
          { data: "2026-11-02", inicio: "18:00", titulo: "Pilates" },
          { data: "2026-11-03", titulo: "Feriado" },
        ],
        rotinas: [
          { id: "calendar.casa|r1|20261102", nome: "Regar", hora: "08:00", quem: "Ana", pontos: 10, feito: true, pulada: true },
          { nome: "Varrer", periodo: "manhã", feito: true },
          { nome: "Louça", atrasada: true },
          { nome: "Camas" },
        ],
        remedios: [{ nome: "Insulina", dose: "10 UI", hora: "08:00", quem: "Beto", estado: "tomado" }, { nome: "Vitamina D" }],
        contas: [{ nome: "Luz", valor: 120.5, vence: "2026-11-05", atrasada: true }, { nome: "Água" }],
        manutencao: [{ nome: "Filtro", vence: "2026-10-30", estado: "vencida" }, { nome: "Calhas" }],
        placar: [{ pessoa: "Ana", pontos: 12 }],
        recompensas: { periodo: "esta semana", premio: "Sorvete", extrato: [{ quando: "02/11 10:00", pessoa: "Ana", pontos: 5, o_que: "Regar" }, { quando: "02/11 11:00", pessoa: "Beto", pontos: -3 }], demeritos: [{ nome: "Toalha molhada", pontos: 5 }] },
        cadastros: [{ tipo: "rotina", nome: "Regar", quem: "Ana", quando: "08:00", repete: "todo dia", proxima: "2026-11-03", atrasada: true }, { tipo: "conta", nome: "Luz", repete: "todo mês", valor: 120.5 }, { tipo: "remédio", nome: "Insulina", dose: "10 UI", repete: "todo dia" }],
        pessoas: [{ nome: "Ana", calendario: "Pessoal" }, { nome: "Rex", pet: true }, { nome: "Beto" }],
        tarefas: [{ nome: "Comprar pão", lista: "Mercado", prazo: "2026-11-02", atrasada: true }, { nome: "Ligar para o banco" }],
      },
    });
    const t = chatInstructions(context, new Date(2026, 10, 2, 14, 0));
    for (const linha of [
      "2026-11-02 15:00–16:00: Dentista [Pessoal], de Ana, em Clínica (notas: levar o cartão)",
      "2026-11-02 18:00: Pilates, da casa",
      "2026-11-03 (dia todo): Feriado, da casa",
      "Regar às 08:00, Ana, 10 pontos: pulada",
      "Varrer (manhã): feita",
      "Louça: atrasada",
      "Camas: a fazer",
      "Insulina (10 UI) às 08:00, Beto: tomado",
      "Vitamina D: a tomar",
      "Luz, R$ 120,50, vence 2026-11-05 (atrasada)",
      "  - Água",
      "Filtro, próxima 2026-10-30 (vencida)",
      "  - Calhas",
      "Ana: 12 pontos",
      "Recompensas: período esta semana; prêmio: Sorvete.",
      "02/11 10:00: Ana +5, Regar",
      "02/11 11:00: Beto -3",
      "Toalha molhada: −5 pontos",
      "Regar (rotina), Ana, 08:00, todo dia, próxima 2026-11-03 (atrasada)",
      "Luz (conta), todo mês, R$ 120,50",
      "Insulina (remédio), 10 UI, todo dia",
      "Ana (calendário Pessoal)",
      "Rex (pet)",
      "  - Beto",
      "Comprar pão [Mercado], prazo 2026-11-02 (atrasada)",
      "Ligar para o banco, sem prazo",
    ])
      assert.ok(t.includes(linha), linha);
    const so = chatInstructions(cleanChat({ messages: [{ role: "user", text: "oi" }], context: { recompensas: { premio: "Pizza" } } }), new Date(2026, 10, 2));
    assert.match(so, /Recompensas: prêmio: Pizza\./, "only the prize");
  });
});
