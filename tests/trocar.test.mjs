// lib/trocar.js (1.222.0): num calendário que só cria e apaga (o do Google), mudar um evento é criar o novo e só depois apagar o de
// antes. O Home Assistant cai, demora ou recusa em cada ponto: nada some, nada dobra, e o Feito, os pontos, os anexos e o aviso
// do celular seguem para o uid novo. A casa é a inventada (tests/casa-viva.mjs).
import { ymd, addDaysYmd } from "./helpers.mjs";
import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { casaViva } from "./casa-viva.mjs";
import { parseKind } from "../cronologia/rootfs/app/lib/kinds.js";

const CASA = "calendar.casa";
const hoje = ymd(new Date());
const dia = (n) => addDaysYmd(hoje, n);
const as = (d, h) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), h).toISOString();
const cama = (extra = {}) => ({ summary: "Arrumar a cama", start: hoje, end: dia(1), description: `#rotina\nQuem faz: Ana\nPontos: 10\nVolta: 2 dias depois de feita\nFeito em: ${dia(-2).split("-").reverse().join("/")}`, ...extra });
const luz = (extra = {}) => ({ summary: "Luz", start: dia(3), end: dia(4), description: "#conta\nValor: 187,40", ...extra });
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(64)]);
const anexar = (casa, e, tipo = "conta") => casa.arquivos.adicionar(`${CASA}|${e.uid}`, { tipo, nome: "boleto.pdf", titulo: e.summary, buf: PDF }).id;
const pontos = (casa) => casa.store.data.score.entries.map((e) => [e.key, e.who, e.points]);
/** Alguém muda o calendário por fora do app (o do Google, no app do Google). */
function porFora(casa, args) {
  const cal = casa.modelo.calendars[CASA];
  const pode = cal.features;
  cal.features = 7;
  casa.modelo.update(CASA, args);
  cal.features = pode;
  casa.sincroniza();
}
/** Um só no calendário, um só no app, e nada pela metade. */
function umSo(casa, nome, id = CASA) {
  const la = casa.eventos(id).filter((e) => e.summary === nome);
  assert.equal(la.length, 1, `${la.length} de «${nome}» no calendário`);
  assert.deepEqual(casa.store.data.trocas, [], "nada pela metade");
  return la[0];
}

describe("a troca no Google: o novo entra antes de o de antes sair", () => {
  const COMO = [
    ["o Home Assistant cai antes de criar", 1, "cai"],
    ["cria, e cai sem responder", 1, "cai_depois"],
    ["cria, e a resposta não vem", 1, "demora"],
    ["cai antes de apagar o de antes", 2, "cai"],
    ["apaga, e cai sem responder", 2, "cai_depois"],
    ["apaga, e a resposta não vem", 2, "demora"],
  ];
  for (const reabre of [false, true]) {
    for (const [nome, qual, como] of COMO) {
      it(`Feito: ${nome}${reabre ? ", e o app também reinicia" : ""}`, async () => {
        const casa = casaViva();
        const antes = casa.criar(cama());
        const key = casa.chave(casa.vez("Arrumar a cama"));
        casa.falhar = (_, n) => n === qual && como;
        const erro = await casa.home.check(key, true, "App", "rotina", "Ana").then(() => null, (e) => e);
        // em nenhum instante o evento sai do calendário sem outro no lugar
        assert.ok(casa.eventos().some((e) => e.summary === "Arrumar a cama"));
        if (erro) assert.equal(erro.message, "O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança.");
        casa.falhar = () => {};
        if (reabre) casa.abre();
        await casa.volta();
        const e = umSo(casa, "Arrumar a cama");
        assert.notEqual(e.uid, antes.uid);
        assert.deepEqual([ymd(new Date(e.start)), parseKind(e.description).history[0]], [dia(2), hoje]);
        const nova = `${CASA}|${e.uid}|${hoje}`;
        assert.deepEqual(Object.keys(casa.store.data.checks), [nova]);
        assert.deepEqual([casa.store.data.checks[nova].by, casa.store.data.checks[nova].moved.uid, casa.store.data.checks[nova].moved.certo], ["Ana", e.uid, true]);
        assert.deepEqual(pontos(casa), [[nova, "Ana", 10]]);
        // o Desfazer e o Refazer, com a chave de quando a pessoa tocou
        await casa.home.check(key, false, "App", "rotina");
        assert.equal(ymd(new Date(umSo(casa, "Arrumar a cama").start)), hoje);
        assert.deepEqual([casa.store.data.checks, pontos(casa)], [{}, []]);
        await casa.home.check(key, true, "App", "rotina", "Beto");
        const outra = umSo(casa, "Arrumar a cama");
        assert.deepEqual([ymd(new Date(outra.start)), pontos(casa)], [dia(2), [[`${CASA}|${outra.uid}|${hoje}`, "Beto", 10]]]);
      });
    }
  }
});

describe("a troca no Google: o Salvar da janela", () => {
  const COMO = ["cai", "cai_depois", "demora"].flatMap((como) => [1, 2].map((qual) => [como, qual]));
  for (const [como, qual] of COMO) {
    it(`uma conta com o boleto, já paga: ${como} na ${qual}ª, e o segundo Salvar da mesma janela não repete`, async () => {
      const casa = casaViva();
      const antes = casa.criar(luz());
      const boleto = anexar(casa, antes);
      const raw = casa.vez("Luz");
      await casa.home.check(casa.chave(raw), true, "App", "conta", "Ana");
      const pedido = { cal: CASA, uid: raw.uid, raw, event: luz({ summary: "Luz da casa", start: dia(4), end: dia(5) }) };
      casa.falhar = (_, n) => n === qual && como;
      await casa.home.trocas.mudar(pedido).catch((e) => assert.equal(e.code, "termina"));
      assert.ok(casa.eventos().length, "em nenhum instante o evento está só na memória");
      casa.falhar = () => {};
      casa.abre();
      await casa.volta();
      const e = umSo(casa, "Luz da casa");
      assert.equal(casa.eventos().length, 1);
      assert.deepEqual(casa.arquivos.lista(`${CASA}|${e.uid}`).map((a) => a.id), [boleto], "o boleto foi junto");
      assert.deepEqual(Object.entries(casa.store.data.checks).map(([k, c]) => [k, c.by]), [[`${CASA}|${e.uid}|${dia(4)}`, "Ana"]], "e o Paguei também");
      // a pessoa toca de novo no Salvar da mesma janela, que só sabe do uid de antes
      const feitas = casa.mandadas.length;
      assert.deepEqual(await casa.home.trocas.mudar(pedido), { entity_id: CASA, uid: e.uid });
      assert.equal(casa.mandadas.length, feitas, "já está assim");
      const outro = await casa.home.trocas.mudar({ ...pedido, event: luz({ summary: "Luz da casa", start: dia(4), end: dia(5), location: "Banco" }) });
      assert.deepEqual([umSo(casa, "Luz da casa").uid, casa.arquivos.lista(`${CASA}|${outro.uid}`).length], [outro.uid, 1]);
    });
  }
  it("o calendário recusa o novo: o de antes nem saiu; recusa apagar o de antes: o novo sai, e nada foi marcado", async () => {
    for (const qual of [1, 2]) {
      const casa = casaViva();
      const antes = casa.criar(cama());
      const key = casa.chave(casa.vez("Arrumar a cama"));
      casa.falhar = (_, n) => n === qual && "recusa";
      await assert.rejects(casa.home.check(key, true, "App", "rotina", "Ana"), { code: "failed" });
      assert.equal(umSo(casa, "Arrumar a cama").uid, antes.uid);
      assert.deepEqual([casa.store.data.checks, pontos(casa)], [{}, []]);
      casa.falhar = () => {};
      await casa.home.check(key, true, "App", "rotina", "Ana");
      assert.equal(pontos(casa).length, 1);
    }
  });
  it("1.222.1: Feito na tela que ainda não mostrou o Desfazer (o evento já é outro, no dia de antes): fica feito, e a resposta diz a chave", async () => {
    const casa = casaViva();
    casa.criar(cama());
    const vez = () => casa.chave(casa.vez("Arrumar a cama"));
    await casa.home.check(vez(), true, "App", "rotina", "Beto");
    const daTela = vez(); // no dia para onde ela tinha ido
    await casa.home.check(Object.keys(casa.store.data.checks)[0], false, "App", "rotina");
    const agora = vez();
    assert.notEqual(agora.split("|")[1], daTela.split("|")[1]);
    assert.equal(casa.home.findOccurrence(daTela), null);
    const r = await casa.home.check(daTela, true, "App", "rotina", "Ana");
    assert.deepEqual(r, { key: agora, moved: true, next: dia(2) });
    const e = umSo(casa, "Arrumar a cama");
    assert.equal(ymd(new Date(e.start)), dia(2));
    assert.deepEqual(pontos(casa).map(([, ...p]) => p), [["Ana", 10]]);
    // o Desfazer do aviso vai com a chave da resposta
    await casa.home.check(r.key, false, "App", "rotina");
    assert.deepEqual([ymd(new Date(umSo(casa, "Arrumar a cama").start)), pontos(casa)], [hoje, []]);
  });
  it("dois aparelhos: o mesmo Feito e o mesmo Salvar ao mesmo tempo contam uma vez, e nada dobra", async () => {
    const casa = casaViva();
    casa.criar(cama());
    const key = casa.chave(casa.vez("Arrumar a cama"));
    await Promise.all(["Ana", "Beto"].map((quem) => casa.home.check(key, true, "App", "rotina", quem)));
    assert.equal(ymd(new Date(umSo(casa, "Arrumar a cama").start)), dia(2));
    assert.equal(pontos(casa).length, 1);
    casa.criar(luz());
    const raw = casa.vez("Luz");
    await Promise.all(["Banco", "Lotérica"].map((location) => casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz({ location }) })));
    assert.equal(umSo(casa, "Luz").location, "Lotérica", "um depois do outro, e o último vale");
  });
  it("outro aparelho muda o evento com a troca pela metade: ela acaba primeiro, e a mudança dele vale por cima", async () => {
    const casa = casaViva();
    casa.criar(luz());
    const raw = casa.vez("Luz");
    casa.falhar = (_, n) => n === 2 && "cai";
    await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz({ location: "Banco" }) });
    assert.equal(casa.eventos().length, 2, "o novo entrou, e o de antes ainda não saiu");
    casa.ligado = casa.ha.ready = true;
    casa.falhar = () => {};
    casa.sincroniza();
    await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz({ location: "Lotérica" }) });
    assert.equal(umSo(casa, "Luz").location, "Lotérica");
    // e apagar um que ficou pela metade não deixa nenhum
    const agora = casa.vez("Luz");
    casa.falhar = (msg) => msg.type.endsWith("delete") && "cai";
    await casa.home.trocas.mudar({ cal: CASA, uid: agora.uid, raw: agora, event: luz({ location: "Banco" }) });
    assert.equal(casa.eventos().length, 2);
    casa.ligado = casa.ha.ready = true;
    casa.falhar = () => {};
    await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid });
    assert.deepEqual([casa.eventos(), casa.store.data.trocas], [[], []]);
  });
  it("com a troca pela metade, a tela e os avisos mostram um só: o de antes, até ele sair", async () => {
    const casa = casaViva();
    casa.criar(cama());
    const raw = casa.vez("Arrumar a cama");
    casa.falhar = (_, n) => n === 2 && "cai";
    const nomes = () => [...casa.home.occurrences()].filter((o) => o.raw.summary === "Arrumar a cama").map((o) => o.raw.uid);
    await casa.home.check(casa.chave(raw), true, "App", "rotina", "Ana");
    casa.sincroniza();
    assert.equal(casa.eventos().length, 2);
    assert.deepEqual(nomes(), [raw.uid]);
    casa.falhar = () => {};
    await casa.volta();
    assert.deepEqual(nomes(), [umSo(casa, "Arrumar a cama").uid]);
  });
});

describe("a troca no Google: a cópia que uma tentativa de antes deixou no dia novo", () => {
  const horta = (dias, mais = {}) => ({ summary: "Regar a horta", start: hoje, end: dia(1), description: ["#rotina", "Quem faz: Ana", "Pontos: 10", "Volta: 2 dias depois de feita", ...(dias ? [`Feito em: ${dias}`] : [])].join("\n"), ...mais });
  const noDiaNovo = { start: dia(2), end: dia(3) };
  const br = (n) => dia(n).split("-").reverse().join("/");
  const faz = async (casa) => {
    const { uid } = casa.eventos()[0];
    await casa.home.check(casa.chave(casa.home.tracked.get(CASA).events.find((e) => e.uid === uid)), true, "App", "rotina", "Ana");
    return casa.eventos().map((e) => [ymd(new Date(e.start)), e.uid]);
  };

  it("com o «Feito em» atrasado, ela sai: fica uma só, com o dia de hoje, e o anexo dela vem junto", async () => {
    const casa = casaViva();
    casa.criar(horta(br(-2)));
    casa.criar(horta("", noDiaNovo));
    const [antes, copia] = casa.eventos();
    const foto = anexar(casa, copia, "manutencao");
    const ficou = await faz(casa);
    assert.deepEqual(ficou.map(([d]) => d), [dia(2)]);
    const [e] = casa.eventos();
    assert.ok(![antes.uid, copia.uid].includes(e.uid));
    assert.match(e.description, new RegExp(`Feito em: ${br(0)}, ${br(-2)}`));
    assert.deepEqual(casa.arquivos.lista(`${CASA}|${e.uid}`).map((a) => a.id), [foto]);
    for (const uid of [antes.uid, copia.uid]) assert.equal(casa.home.trocas.atual(CASA, uid).uid, e.uid);
    assert.deepEqual([pontos(casa).map((p) => p.slice(1)), casa.store.data.trocas], [[["Ana", 10]], []]);
  });

  it("outra rotina (os pontos, ou um dia feito que a primeira não tem) não sai", async () => {
    for (const outra of [{ ...horta("", noDiaNovo), description: horta("").description.replace("10", "20") }, horta(br(-5), noDiaNovo)]) {
      const casa = casaViva();
      casa.criar(horta(br(-2)));
      casa.criar(outra);
      const { uid } = casa.eventos()[1];
      const ficou = await faz(casa);
      assert.deepEqual([ficou.map(([d]) => d), ficou.some(([, u]) => u === uid)], [[dia(2), dia(2)], true]);
    }
  });

  it("se o calendário não deixar tirar a cópia, ela fica como estava, e o Feito vale", async () => {
    const casa = casaViva();
    casa.criar(horta(""));
    casa.criar(horta("", noDiaNovo));
    const { uid } = casa.eventos()[1];
    const { send } = casa.home.ha;
    casa.home.ha.send = async (m) => {
      if (m.type === "calendar/event/delete" && m.uid === uid) throw Object.assign(new Error("não deixa"), { code: "home_assistant_error" });
      return send.call(casa.home.ha, m);
    };
    const ficou = await faz(casa);
    assert.deepEqual([ficou.map(([d]) => d), casa.store.data.trocas, pontos(casa).length], [[dia(2), dia(2)], [], 1]);
  });
});

describe("a troca no Google: a rotina que volta a um dia em que já foi feita", () => {
  it("as duas marcações ficam, cada uma com os pontos dela, e a rotina está por fazer", async () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(2026, 10, 2, 10).getTime() });
    try {
      const casa = casaViva();
      casa.criar({ summary: "Regar a horta", start: "2026-11-05", end: "2026-11-06", description: "#rotina\nQuem faz: Ana\nPontos: 10\nVolta: 2 dias depois de feita" });
      const vez = () => casa.home.tracked.get(CASA).events.find((e) => e.summary === "Regar a horta");
      const passa = (n) => mock.timers.setTime(Date.now() + n * 86400000);
      const marcas = () => Object.entries(casa.store.data.checks).map(([k, c]) => [k.split("|").slice(2).join("|"), c.by, !!c.skipped]).sort();
      await casa.home.skip(casa.chave(vez()), "Beto"); // no dia 2, a do dia 5: vai para o dia 7
      passa(1);
      await casa.home.check(casa.chave(vez()), true, "App", "rotina", "Ana"); // no dia 3, a do dia 7: volta para o dia 5
      assert.deepEqual([vez().start, marcas()], ["2026-11-05", [["2026-11-05", "Beto", true], ["2026-11-07", "Ana", false]]]);
      passa(1);
      const { uid } = vez();
      await casa.home.trocas.mudar({ cal: CASA, uid, raw: vez(), event: { summary: "Regar a horta", start: "2026-11-07", end: "2026-11-08", description: vez().description } });
      assert.equal(vez().start, "2026-11-07");
      assert.deepEqual(marcas().map(([, quem, pulou]) => [quem, pulou]), [["Beto", true], ["Ana", false]]);
      assert.ok(Object.keys(casa.store.data.checks).every((k) => k.startsWith(`${CASA}|${vez().uid}|`)));
      assert.deepEqual(pontos(casa).map((p) => p.slice(1)), [["Ana", 10]]);
      // e feita de novo no dia 7: três marcações, e os pontos das duas
      passa(3);
      await casa.home.check(casa.chave(vez()), true, "App", "rotina", "Ana");
      assert.deepEqual([marcas().length, pontos(casa).map((p) => p.slice(1))], [3, [["Ana", 10], ["Ana", 10]]]);
    } finally {
      mock.timers.reset();
    }
  });

  it("a pulada e a feita no mesmo dia também não se perdem", async () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(2026, 10, 3, 10).getTime() });
    try {
      const casa = casaViva();
      casa.criar({ summary: "Regar a horta", start: "2026-11-05", end: "2026-11-06", description: "#rotina\nQuem faz: Ana\nPontos: 10\nVolta: 2 dias depois de feita" });
      const vez = () => casa.home.tracked.get(CASA).events.find((e) => e.summary === "Regar a horta");
      await casa.home.skip(casa.chave(vez()), "Beto");
      const dia = vez().start;
      mock.timers.setTime(Date.now() + 60000);
      await casa.home.check(casa.chave(vez()), true, "App", "rotina", "Ana");
      assert.equal(vez().start, "2026-11-05");
      const { uid } = vez();
      await casa.home.trocas.mudar({ cal: CASA, uid, raw: vez(), event: { summary: "Regar a horta", start: dia, end: "2026-11-08", description: vez().description } });
      assert.deepEqual(Object.values(casa.store.data.checks).map((c) => [c.by, !!c.skipped]).sort(), [["Ana", false], ["Beto", true]]);
      assert.deepEqual(pontos(casa).map((p) => p.slice(1)), [["Ana", 10]]);
    } finally {
      mock.timers.reset();
    }
  });
});

describe("a troca no Google: a série", () => {
  const dose = (extra = {}) => ({ summary: "Losartana", start: as(hoje, 8), end: as(hoje, 9), rrule: "FREQ=DAILY", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana\nAvisar: sim", ...extra });
  /** A série com um dia tirado, um dia mudado, a receita e a dose de hoje tomada e avisada no celular. */
  async function comDose() {
    const casa = casaViva();
    casa.criar(dose());
    const vez = (n) => casa.vez("Losartana", ymd(new Date(`${dia(n)}T12:00:00`)));
    const uid = vez(0).uid;
    casa.modelo.remove(CASA, { uid, recurrence_id: vez(2).recurrence_id });
    porFora(casa, { uid, recurrence_id: vez(4).recurrence_id, event: { ...dose({ summary: "Losartana com água", start: as(dia(4), 10), end: as(dia(4), 11) }), rrule: undefined } });
    const receita = anexar(casa, { uid, summary: "Losartana" }, "remedio");
    const key = casa.chave(vez(0));
    await casa.home.check(key, true, "App", "remedio", "Ana");
    casa.store.data.sent[key] = { targets: ["mobile_app_ana"], on: new Date().toISOString() };
    return { casa, vez, uid, key, receita };
  }
  const dias = (casa) => casa.home.tracked.get(CASA).events.filter((e) => e.summary.startsWith("Losartana")).slice(0, 5).map((e) => [ymd(new Date(e.start)), new Date(e.start).getHours()]);

  it("o dia tirado e o dia mudado continuam assim, e o Tomei, a receita e o aviso do celular seguem para ela", async () => {
    for (const [qual, como] of [[0, ""], [1, "cai_depois"], [2, "cai"], [3, "cai"], [4, "cai_depois"], [5, "cai"]]) {
      const { casa, vez, uid, key, receita } = await comDose();
      const antes = dias(casa);
      const feitas = casa.mandadas.length;
      casa.falhar = (_, n) => n === feitas + qual && como;
      await casa.home.trocas.mudar({ cal: CASA, uid, raw: vez(0), event: dose({ description: dose().description.replace("1 comprimido", "2 comprimidos") }) }).catch((e) => assert.equal(e.code, "termina"));
      casa.falhar = () => {};
      casa.abre();
      await casa.volta();
      const e = umSo(casa, "Losartana");
      assert.equal(parseKind(e.description).dose, "2 comprimidos");
      assert.deepEqual(dias(casa), antes, `${como} na ${qual}ª`);
      const nova = casa.chave(vez(0));
      assert.deepEqual(Object.entries(casa.store.data.checks).map(([k, c]) => [k, c.by]), [[nova, "Ana"]]);
      assert.deepEqual(casa.arquivos.lista(`${CASA}|${e.uid}`).map((a) => a.id), [receita]);
      assert.deepEqual(casa.store.data.sent[nova].era, [key], "o botão do aviso que já está no celular ainda acha a dose");
      casa.home.rebuild();
      assert.equal([...casa.home.byHash.values()].filter((x) => x.key === nova).length, 2);
    }
  });
  it("a dose que muda de hora avisa de novo; a que fica na mesma hora, não", async () => {
    const { casa, vez, uid } = await comDose();
    await casa.home.trocas.mudar({ cal: CASA, uid, raw: vez(0), event: dose({ start: as(hoje, 9), end: as(hoje, 10) }) });
    const [s] = Object.values(casa.store.data.sent);
    assert.deepEqual([s.targets, "on" in s, !!s.mudou], [["mobile_app_ana"], false, true]);
  });
  it("um solto da mesma pessoa, com o mesmo nome e a mesma hora, no mesmo dia: a série muda e continua lá", async () => {
    const casa = casaViva();
    casa.criar(dose({ rrule: undefined }));
    const { uid: solto } = casa.eventos()[0];
    casa.criar(dose());
    const raw = casa.home.tracked.get(CASA).events.find((e) => e.rrule);
    await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: dose({ location: "Farmácia" }) });
    await casa.home.moveRaw(CASA, casa.home.tracked.get(CASA).events.find((e) => e.rrule), dose({ location: "Cozinha" }));
    assert.deepEqual(casa.eventos().map((e) => [e.uid === solto, !!e.rrule, e.location || ""]), [[true, false, ""], [false, true, "Cozinha"]]);
  });
  it("só esta vez vai para amanhã: a série fica com o uid dela, e o dia que saiu leva uma cópia dos anexos", async () => {
    const casa = casaViva();
    casa.criar({ summary: "Regar as plantas", start: dia(-1), end: hoje, rrule: "FREQ=WEEKLY", description: "#rotina\nPontos: 5" });
    const serie = casa.eventos()[0].uid;
    const foto = anexar(casa, casa.eventos()[0], "manutencao");
    const raw = casa.vez("Regar as plantas", dia(-1));
    await casa.home.moveOccurrence(CASA, raw, { summary: raw.summary, start: dia(1), end: dia(2), description: raw.description }, raw.recurrence_id);
    const solta = casa.eventos().find((e) => e.uid !== serie);
    assert.deepEqual([solta.start, solta.rrule || ""].map((x) => (x ? ymd(new Date(x)) : x)), [dia(1), ""]);
    for (const uid of [serie, solta.uid]) assert.equal(casa.arquivos.lista(`${CASA}|${uid}`).length, 1, "o arquivo está nos dois");
    assert.equal(casa.arquivos.lista(`${CASA}|${serie}`)[0].id, foto);
    // quem ainda tem a chave daquele dia acha o que foi para amanhã; as outras vezes são da série
    assert.equal(casa.home.trocas.atual(CASA, serie, raw.recurrence_id).uid, solta.uid);
    assert.equal(casa.home.trocas.atual(CASA, serie, casa.vez("Regar as plantas", dia(6)).recurrence_id).uid, serie);
  });
  it("este e os próximos viram a rotina que volta depois de feita: a série acaba no dia de antes", async () => {
    for (const google of [true, false]) {
      const casa = casaViva({ google });
      casa.criar({ summary: "Varrer", start: dia(-3), end: dia(-2), rrule: "FREQ=DAILY", description: "#rotina" });
      const raw = casa.vez("Varrer", hoje);
      await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, rid: raw.recurrence_id, proximos: true, outro: true, raw, event: { summary: "Varrer", start: hoje, end: dia(1), description: "#rotina\nVolta: 3 dias depois de feita" } });
      assert.deepEqual(casa.home.tracked.get(CASA).events.map((e) => ymd(new Date(`${e.start}T00:00:00`))), [dia(-3), dia(-2), dia(-1), hoje]);
      assert.deepEqual(casa.store.data.trocas, []);
    }
  });
});

describe("1.229.0: a hora nova da série leva o que já estava marcado, nos dois tipos de calendário", () => {
  const dose = (h = 8, extra = {}) => ({ summary: "Losartana", start: as(dia(-2), h), end: as(dia(-2), h + 1), rrule: "FREQ=DAILY", description: "#remédio\nDose: 1 comprimido\nQuem toma: Ana\nAvisar: sim", ...extra });
  const marcas = (casa) => Object.entries(casa.store.data.checks).map(([k, c]) => [k, c.by]);
  /** A série que começou anteontem, com a dose de cada um destes dias tomada, e a de hoje avisada no celular. */
  async function tomada(google, dias) {
    const casa = casaViva({ google });
    casa.criar(dose());
    const chaves = dias.map((n) => casa.chave(casa.vez("Losartana", dia(n))));
    for (const key of chaves) await casa.home.check(key, true, "App", "remedio", "Ana");
    casa.store.data.sent[chaves.at(-1)] = { targets: ["mobile_app_ana"], on: new Date().toISOString() };
    return { casa, chaves };
  }
  for (const google of [false, true]) {
    const onde = google ? "no Google" : "onde o calendário deixa mudar";
    it(`a série toda, duas vezes, ${onde}: a dose de hoje continua tomada, o aviso sai de novo, e o botão de antes ainda a acha`, async () => {
      const { casa, chaves } = await tomada(google, [-1, 0]);
      for (const h of [9, 11]) {
        const raw = casa.vez("Losartana", hoje);
        await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: dose(h) });
        const agora = [-1, 0].map((n) => casa.chave(casa.vez("Losartana", dia(n))));
        assert.deepEqual(marcas(casa), agora.map((k) => [k, "Ana"]), `às ${h}h`);
        assert.deepEqual(chaves.map((k) => casa.home.trocas.chave(k)), agora, "a chave da primeira hora");
        const [[k, s]] = Object.entries(casa.store.data.sent);
        assert.deepEqual([k, "on" in s, !!s.mudou, s.era.includes(chaves[1])], [agora[1], false, true, true]);
      }
      await casa.home.check(chaves[1], false, "App", "remedio");
      assert.equal(marcas(casa).length, 1, "o Desfazer de uma janela aberta antes das duas mudanças");
    });
    it(`este e os próximos, ${onde}: ontem fica na parte de antes, hoje vai para a nova, com a receita nas duas`, async () => {
      const { casa, chaves } = await tomada(google, [-1, 0]);
      const raw = casa.vez("Losartana", hoje);
      const receita = anexar(casa, { uid: raw.uid, summary: "Losartana" }, "remedio");
      await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, rid: raw.recurrence_id, proximos: true, raw, event: { ...dose(), start: as(hoje, 9), end: as(hoje, 10) } });
      const [ontem, agora] = [-1, 0].map((n) => casa.vez("Losartana", dia(n)));
      assert.notEqual(ontem.uid, agora.uid);
      assert.deepEqual(marcas(casa).map(([k]) => k).sort(), [casa.chave(ontem), casa.chave(agora)].sort());
      assert.equal(casa.home.trocas.chave(chaves[1]), casa.chave(agora));
      assert.deepEqual([ontem, agora].map((x) => casa.arquivos.lista(`${CASA}|${x.uid}`).length), [1, 1]);
      assert.equal(casa.arquivos.lista(`${CASA}|${ontem.uid}`)[0].id, receita);
    });
    it(`a conta que não se repete muda de dia, ${onde}: continua paga`, async () => {
      const casa = casaViva({ google });
      casa.criar(luz());
      const raw = casa.vez("Luz");
      await casa.home.check(casa.chave(raw), true, "App", "conta", "Ana");
      await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz({ start: dia(5), end: dia(6) }) });
      assert.deepEqual(marcas(casa), [[casa.chave(casa.vez("Luz", dia(5))), "Ana"]]);
    });
    it(`Amanhã noutro aparelho, depois de Feito e Desfazer, ${onde}: o Refazer do primeiro conta os pontos uma vez`, async () => {
      for (const ev of [cama(), { summary: "Louça", start: dia(-3), end: dia(-2), rrule: "FREQ=DAILY", description: "#rotina\nQuem faz: Ana\nPontos: 10" }]) {
        const casa = casaViva({ google });
        casa.criar(ev);
        const raw = casa.vez(ev.summary, hoje);
        const key = casa.chave(raw);
        await casa.home.check(key, true, "App", "rotina", "Ana");
        await casa.home.check(key, false, "App", "rotina");
        assert.deepEqual(pontos(casa), []);
        const la = casa.vez(ev.summary, hoje);
        await casa.home.toTomorrow(CASA, la.uid, false, la.rrule ? la.recurrence_id : null);
        await casa.home.check(key, true, "App", "rotina", "Ana");
        assert.deepEqual([marcas(casa).map(([, by]) => by), pontos(casa).map(([, ...x]) => x)], [["Ana"], [["Ana", 10]]], ev.summary);
      }
    });
  }
  it("sem nada marcado, e quando o calendário não deixa ler: a mudança entra, sem leitura a mais nem erro", async () => {
    const casa = casaViva({ google: false });
    casa.criar(dose());
    let lidas = 0;
    const { ler } = casa.home.trocas;
    casa.home.trocas.ler = (...a) => (lidas++, ler.apply(casa.home.trocas, a));
    const muda = (h) => {
      const raw = casa.vez("Losartana", hoje);
      return casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: dose(h) });
    };
    await muda(9);
    assert.equal(lidas, 0);
    const key = casa.chave(casa.vez("Losartana", hoje));
    await casa.home.check(key, true, "App", "remedio", "Ana");
    casa.home.trocas.ler = async () => {
      throw new Error("HTTP 502");
    };
    await muda(10);
    assert.deepEqual([new Date(casa.vez("Losartana", hoje).start).getHours(), marcas(casa)], [10, [[key, "Ana"]]]);
  });
  it("Amanhã de novo na vez que já foi para amanhã: só ela muda de dia, mesmo se a tela não disser qual é", async () => {
    for (const google of [false, true]) {
      for (const qual of [true, false]) {
        const casa = casaViva({ google });
        casa.criar({ summary: "Varrer", start: hoje, end: dia(1), rrule: "FREQ=WEEKLY", description: "#rotina\nPontos: 5" });
        const raw = casa.vez("Varrer", hoje);
        await casa.home.toTomorrow(CASA, raw.uid, false, raw.recurrence_id);
        const solta = casa.vez("Varrer", dia(1));
        mock.timers.enable({ apis: ["Date"], now: +new Date(`${dia(1)}T12:00:00`) });
        try {
          await casa.home.toTomorrow(CASA, solta.uid, false, qual ? solta.recurrence_id : null);
        } finally {
          mock.timers.reset();
        }
        assert.deepEqual(casa.home.tracked.get(CASA).events.slice(0, 3).map((e) => e.start), [dia(2), dia(7), dia(14)], `${google ? "Google" : "edita"}, ${qual ? "com" : "sem"} o rid`);
      }
    }
  });
  it("a rotina com um dia mudado continua uma linha só na lista, com a repetição dela e o dia mais perto", async () => {
    const casa = casaViva({ google: false });
    casa.criar({ summary: "Varrer", start: dia(-7), end: dia(-6), rrule: "FREQ=WEEKLY", description: "#rotina\nPontos: 5" });
    const raw = casa.vez("Varrer", hoje);
    await casa.home.toTomorrow(CASA, raw.uid, false, raw.recurrence_id);
    const linhas = () => {
      casa.home.rebuild();
      return casa.home.index.catalog.map((c) => [c.rrule, c.start, c.next, c.late]);
    };
    assert.deepEqual(linhas(), [["FREQ=WEEKLY", dia(7), dia(1), false]]);
    // a série acabou, e só falta a vez que mudou de dia
    casa.modelo.remove(CASA, { uid: raw.uid, recurrence_id: casa.vez("Varrer", dia(7)).recurrence_id, recurrence_range: "THISANDFUTURE" });
    casa.sincroniza();
    assert.deepEqual(linhas(), [[null, dia(1), dia(1), false]]);
  });
  it("a mudança que não troca a hora deixa a marcação onde está", async () => {
    const { casa, chaves } = await tomada(false, [0]);
    const raw = casa.vez("Losartana", hoje);
    await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: dose(8, { location: "Farmácia" }) });
    assert.deepEqual([marcas(casa), casa.store.data.caminho], [[[chaves[0], "Ana"]], []]);
  });
});

describe("a troca: mudar de calendário", () => {
  it("para outro calendário, também onde o de antes deixa mudar: os anexos e o Paguei vão junto, e a janela velha acha o novo", async () => {
    for (const google of [true, false]) {
      for (const [qual, como] of [[0, ""], [1, "cai_depois"], [2, "cai"], [2, "cai_depois"]]) {
        const casa = casaViva({ google });
        const antes = casa.criar(luz());
        const boleto = anexar(casa, antes);
        const raw = casa.vez("Luz");
        await casa.home.check(casa.chave(raw), true, "App", "conta", "Ana");
        casa.falhar = (_, n) => n === qual && como;
        await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, para: "calendar.remedios", raw, event: luz() }).catch((e) => assert.equal(e.code, "termina"));
        casa.falhar = () => {};
        await casa.volta();
        const e = umSo(casa, "Luz", "calendar.remedios");
        assert.deepEqual(casa.eventos(), []);
        assert.deepEqual(casa.arquivos.lista(`calendar.remedios|${e.uid}`).map((a) => a.id), [boleto]);
        assert.deepEqual(Object.keys(casa.store.data.checks), [`calendar.remedios|${e.uid}|${dia(3)}`]);
        assert.deepEqual(casa.home.trocas.atual(CASA, raw.uid), { cal: "calendar.remedios", uid: e.uid, vez: "", rid: "" });
        // a janela de antes, que ainda diz o calendário de antes, muda o que está lá
        await casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz({ location: "Banco" }) });
        assert.equal(umSo(casa, "Luz", "calendar.remedios").location, "Banco");
      }
    }
  });
  it("um calendário que não cria, ou que não apaga: nada é pedido, e a pessoa lê por quê", async () => {
    const casa = casaViva();
    casa.criar(luz());
    const raw = casa.vez("Luz");
    casa.modelo.calendars["calendar.remedios"].features = 0;
    await assert.rejects(casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, para: "calendar.remedios", raw, event: luz() }), { code: "not_supported", message: "Esse calendário não deixa mudar eventos" });
    await assert.rejects(casa.home.trocas.trocar({ cal: CASA, uid: "", raw, event: luz() }), { code: "not_supported" });
    casa.modelo.remove(CASA, { uid: raw.uid });
    await assert.rejects(casa.home.trocas.mudar({ cal: CASA, uid: raw.uid, raw, event: luz() }), { code: "not_found", message: "Esse evento não está mais no calendário." });
    assert.deepEqual([casa.mandadas, casa.store.data.trocas], [[], []]);
  });
});

describe("o Feito onde o calendário deixa mudar: também acaba sozinho", () => {
  for (const [como, reabre] of [["cai", true], ["cai_depois", true], ["demora", false]]) {
    it(`${como}${reabre ? ", e o app também reinicia" : ""}`, async () => {
      const casa = casaViva({ google: false });
      const { uid } = casa.criar(cama());
      const key = casa.chave(casa.vez("Arrumar a cama"));
      casa.falhar = () => como;
      const erro = await casa.home.check(key, true, "App", "rotina", "Ana").then(() => null, (e) => e);
      assert.equal(erro && erro.code, como === "demora" ? null : "termina");
      casa.falhar = () => {};
      if (reabre) casa.abre();
      await casa.volta();
      const e = umSo(casa, "Arrumar a cama");
      assert.deepEqual([e.uid, ymd(new Date(e.start))], [uid, dia(2)]);
      assert.deepEqual(pontos(casa), [[key, "Ana", 10]]);
      await casa.home.check(key, false, "App", "rotina");
      assert.deepEqual([ymd(new Date(umSo(casa, "Arrumar a cama").start)), pontos(casa)], [hoje, []]);
    });
  }
  it("o calendário recusa quando volta: o evento fica como estava, o app não insiste, e outro do mesmo nome nunca se esconde", async () => {
    const casa = casaViva({ google: false });
    casa.criar(cama({ description: "#rotina\nQuem faz: Beto\nVolta: 3 dias depois de feita" }));
    casa.criar(cama());
    const [dele, minha] = casa.home.tracked.get(CASA).events;
    casa.falhar = () => "cai";
    await assert.rejects(casa.home.check(casa.chave(minha), true, "App", "rotina", "Ana"), { code: "termina" });
    assert.equal(casa.home.trocas.emTroca(CASA, dele), false);
    casa.falhar = (msg) => (msg.type === "calendar/event/update" ? "recusa" : "");
    await casa.volta();
    assert.deepEqual([casa.store.data.trocas, casa.store.data.checks], [[], {}]);
    assert.deepEqual(casa.home.tracked.get(CASA).events.map((e) => e.start), [hoje, hoje]);
  });

  it("outra pessoa mudou o evento enquanto isso: a mudança dela fica", async () => {
    const casa = casaViva({ google: false });
    const { uid } = casa.criar(cama());
    casa.falhar = () => "cai";
    await assert.rejects(casa.home.check(casa.chave(casa.vez("Arrumar a cama")), true, "App", "rotina", "Ana"), { code: "termina" });
    casa.falhar = () => {};
    porFora(casa, { uid, event: cama({ start: dia(5), end: dia(6) }) });
    await casa.volta();
    assert.equal(ymd(new Date(umSo(casa, "Arrumar a cama").start)), dia(5));
  });
});

describe("a troca: o calendário que demora a mostrar", () => {
  it("criado e apagado, e o Google ainda não sincronizou: o Feito já vale, e o uid novo vem depois", async () => {
    const casa = casaViva();
    casa.criar(cama());
    const key = casa.chave(casa.vez("Arrumar a cama"));
    casa.quieto = true;
    await casa.home.check(key, true, "App", "rotina", "Ana");
    assert.equal(casa.store.data.trocas[0].passo, "seguir");
    assert.deepEqual(pontos(casa), [[key, "Ana", 10]]);
    casa.quieto = false;
    await casa.volta();
    const e = umSo(casa, "Arrumar a cama");
    assert.deepEqual(pontos(casa), [[`${CASA}|${e.uid}|${hoje}`, "Ana", 10]]);
  });
  it("parado há dias, o app desiste e avisa no registro: o calendário já é outro", async () => {
    const casa = casaViva();
    casa.criar(cama());
    casa.falhar = () => "cai";
    await assert.rejects(casa.home.check(casa.chave(casa.vez("Arrumar a cama")), true, "App", "rotina", "Ana"), { code: "termina" });
    casa.falhar = () => {};
    const [t] = casa.store.data.trocas;
    t.em = new Date(Date.now() - 8 * 86400000).toISOString();
    casa.ligado = casa.ha.ready = true;
    await casa.home.trocas.terminar(true);
    assert.deepEqual([casa.store.data.trocas, casa.mandadas.length, casa.eventos().length], [[], 1, 1]);
  });
  it("de tempos em tempos, sem ninguém pedir, só olha depois de dois minutos", async () => {
    const casa = casaViva();
    casa.criar(cama());
    casa.quieto = true;
    await casa.home.check(casa.chave(casa.vez("Arrumar a cama")), true, "App", "rotina", "Ana");
    casa.quieto = false;
    const [t] = casa.store.data.trocas;
    t.olha = Date.now() + 60000;
    await casa.home.trocas.terminar();
    assert.equal(casa.store.data.trocas.length, 1);
    t.olha = Date.now() - 1;
    await casa.home.trocas.terminar();
    assert.equal(casa.store.data.trocas.length, 0);
  });
  it("de qual uid veio qual: guarda até 500, por 30 dias, e o arquivo de uma versão de antes abre", () => {
    const casa = casaViva();
    const { trocas } = casa.home;
    for (let n = 0; n < 510; n++) trocas.guarda(`${CASA}|a${n}`, { para: `${CASA}|b${n}`, vezes: new Map() });
    assert.deepEqual([casa.store.data.caminho.length, trocas.chave(`${CASA}|a509|x`), trocas.chave(`${CASA}|a1|x`)], [500, `${CASA}|b509|x`, `${CASA}|a1|x`]);
    casa.store.data.caminho[499].em = new Date(Date.now() - 31 * 86400000).toISOString();
    trocas.guarda(`${CASA}|c`, { para: `${CASA}|d`, vezes: new Map() });
    assert.equal(trocas.chave(`${CASA}|a509|x`), `${CASA}|a509|x`);
    delete casa.store.data.caminho;
    delete casa.store.data.trocas;
    casa.abre();
    assert.deepEqual([casa.store.data.trocas, casa.store.data.caminho], [[], []]);
  });
});

describe("duas rotinas de mesmo nome: cada uma com o que é dela", () => {
  const BANHO = "Limpar o banheiro";
  const banho = (comodo, extra = {}) => ({ summary: BANHO, start: hoje, end: dia(1), description: `#rotina\nQuem faz: Ana\nPontos: 20\nCômodo: ${comodo}\nVolta: 7 dias depois de feita`, ...extra });
  const doComodo = (casa, comodo) => casa.home.tracked.get(CASA).events.find((e) => parseKind(e.description).rooms[0] === comodo);
  const quando = (casa) => ["Suíte", "Lavabo"].map((c) => [c, doComodo(casa, c).start.slice(0, 10)]);
  const linhas = (casa) => (casa.home.rebuild(), casa.home.index.routines.map((r) => [parseKind(r.description).rooms[0] || r.who, r.done ? "feita" : r.part ? r.part.done : "a fazer"]).sort());

  for (const google of [true, false]) {
    const onde = google ? "no Google" : "onde o calendário deixa mudar";
    it(`em dois cômodos, ${onde}: o Desfazer de um não mexe no outro`, async () => {
      const casa = casaViva({ google });
      for (const c of ["Suíte", "Lavabo"]) casa.criar(banho(c));
      const [suite, lavabo] = ["Suíte", "Lavabo"].map((c) => casa.chave(doComodo(casa, c)));
      for (const k of [suite, lavabo]) await casa.home.check(k, true, "App", "rotina", "Ana");
      assert.deepEqual([quando(casa), linhas(casa)], [[["Suíte", dia(7)], ["Lavabo", dia(7)]], [["Lavabo", "feita"], ["Suíte", "feita"]]]);
      await casa.home.check(lavabo, false, "App", "rotina");
      assert.deepEqual([quando(casa), linhas(casa)], [[["Suíte", dia(7)], ["Lavabo", hoje]], [["Lavabo", "a fazer"], ["Suíte", "feita"]]]);
      assert.deepEqual(pontos(casa).map((p) => p[2]), [20]);
    });

    it(`em dois cômodos, ${onde}: a do Lavabo já está no dia para onde a da Suíte vai, e também conta quando é feita hoje`, async () => {
      const casa = casaViva({ google });
      casa.criar(banho("Suíte"));
      casa.criar(banho("Lavabo", { start: dia(7), end: dia(8) }));
      const [suite, lavabo] = ["Suíte", "Lavabo"].map((c) => casa.chave(doComodo(casa, c)));
      await casa.home.check(suite, true, "App", "rotina", "Ana");
      const r = await casa.home.check(lavabo, true, "App", "rotina", "Ana");
      assert.equal(!!(r && r.ja), false, "não é a que já foi feita hoje");
      assert.deepEqual(pontos(casa).map((p) => p[2]), [20, 20]);
      assert.deepEqual(casa.eventos().map((e) => parseKind(e.description).history), [[hoje], [hoje]]);
    });

    it(`Feito em parte, de duas pessoas, ${onde}: cada uma com a dela, até acabar, no Desfazer e depois de o app reiniciar`, async () => {
      const casa = casaViva({ google });
      const louca = (quem) => ({ summary: "Lavar a louça", start: hoje, end: dia(1), description: `#rotina\nQuem faz: ${quem}\nPontos: 20\nVolta: 2 dias depois de feita` });
      casa.criar(louca("Ana"));
      casa.criar(louca("Beto"));
      const dela = (quem) => casa.chave(casa.home.tracked.get(CASA).events.find((e) => parseKind(e.description).who === quem));
      const partes = () => (casa.home.rebuild(), Object.fromEntries([...casa.home.occurrences()].map((o) => [o.k.who, (casa.store.data.parts[casa.home.partId(o)] || { done: 0 }).done])));
      await casa.home.part(dela("Ana"), 0.25, "App", "Ana");
      assert.deepEqual(partes(), { Ana: 0.25, Beto: 0 });
      await casa.home.part(dela("Beto"), 0.5, "App", "Beto");
      assert.deepEqual(partes(), { Ana: 0.25, Beto: 0.5 });
      casa.abre();
      const feita = dela("Ana");
      await casa.home.check(feita, true, "App", "rotina", "Ana");
      assert.deepEqual(partes(), { Ana: 0, Beto: 0.5 });
      assert.deepEqual(pontos(casa).map((p) => p.slice(1)), [["Ana", 5], ["Beto", 10], ["Ana", 15]]);
      // a do Beto faz mais uma parte; o Desfazer da Ana traz a parte dela de volta, e a dele fica
      await casa.home.part(dela("Beto"), 0.25, "App", "Beto");
      await casa.home.check(feita, false, "App", "rotina");
      assert.deepEqual(partes(), { Ana: 0.25, Beto: 0.75 });
      await casa.home.check(dela("Beto"), true, "App", "rotina", "Beto");
      assert.deepEqual(partes(), { Ana: 0.25, Beto: 0 });
      assert.deepEqual(pontos(casa).map((p) => p.slice(1)), [["Ana", 5], ["Beto", 10], ["Beto", 5], ["Beto", 5]]);
    });
  }

  it("o lugar do nome já é de outra rotina: a parte que volta com o Desfazer fica pelo evento dela, e sai com ele", async () => {
    const casa = casaViva();
    const faxina = (quem) => ({ summary: "Faxina", start: hoje, end: dia(1), description: `#rotina\nQuem faz: ${quem}\nPontos: 20\nVolta: 2 dias depois de feita` });
    casa.criar(faxina("Ana"));
    casa.criar(faxina("Beto"));
    const dela = (quem) => casa.chave(casa.home.tracked.get(CASA).events.find((e) => parseKind(e.description).who === quem));
    await casa.home.part(dela("Ana"), 0.5, "App", "Ana");
    const feita = dela("Ana");
    await casa.home.check(feita, true, "App", "rotina", "Ana");
    await casa.home.part(dela("Beto"), 0.25, "App", "Beto"); // o lugar do nome estava livre
    await casa.home.check(feita, false, "App", "rotina");
    const partes = () => Object.values(casa.store.data.parts).map((p) => [p.quem, p.done]).sort();
    assert.deepEqual(partes(), [["ana|", 0.5], ["beto|", 0.25]]);
    // o Desfazer da própria parte tira a dela, e não a do Beto
    const [parte] = Object.entries(casa.store.data.checks).find(([, c]) => c.part && c.by === "Ana");
    await casa.home.check(parte, false, "App", "rotina");
    assert.deepEqual([partes(), pontos(casa).map((p) => p.slice(1))], [[["beto|", 0.25]], [["Beto", 5]]]);
  });

  it("a parte guardada por uma versão de antes (sem dona) é de quem pedir, e o nome mudado não perde a parte", async () => {
    const casa = casaViva();
    casa.criar(cama());
    const agora = new Date().toISOString();
    casa.store.setParts(`${CASA}|name:Arrumar a cama`, { list: [{ frac: 0.5, entry: "x", by: "Ana", points: 5, at: agora }] });
    const [o] = casa.home.occurrences();
    assert.equal(casa.home.partId(o), `${CASA}|name:Arrumar a cama`);
    await casa.home.part(o.key, 0.25, "App", "Ana");
    const [{ raw: e }] = casa.home.occurrences();
    assert.equal(casa.store.data.parts[`${CASA}|name:Arrumar a cama`].de, `${CASA}|${e.uid}`);
    await casa.home.trocas.mudar({ cal: CASA, uid: e.uid, raw: e, event: { summary: "Arrumar as camas", start: e.start, end: e.end, description: e.description.replace("Ana", "Beto") } });
    const [nova] = casa.home.occurrences();
    assert.deepEqual([nova.raw.summary, nova.k.who, casa.store.data.parts[casa.home.partId(nova)].done], ["Arrumar as camas", "Beto", 0.75]);
  });
});

describe("o Adicionar: a resposta que se perde não cria em dobro", () => {
  const consulta = (extra = {}) => ({ summary: "Consulta", start: as(dia(2), 15), end: as(dia(2), 16), ...extra });
  it("criou e ninguém respondeu: o app olha o dia e vê que entrou", async () => {
    const casa = casaViva();
    casa.falhar = () => "demora";
    await casa.home.trocas.criar(CASA, consulta(), "janela-1");
    await casa.home.trocas.criar(CASA, consulta(), "janela-1", true);
    assert.equal(umSo(casa, "Consulta").summary, "Consulta");
    // outra janela, com o mesmo texto: é outro evento, e a pessoa quis
    await casa.home.trocas.criar(CASA, consulta(), "janela-2");
    assert.equal(casa.eventos().length, 2);
  });
  it("criou, e o Home Assistant caiu: o segundo toque acha o que entrou, também com o app reaberto; com outro texto, muda o que entrou", async () => {
    for (const reabre of [false, true]) {
      const casa = casaViva();
      casa.falhar = (_, n) => n === 1 && "cai_depois";
      await assert.rejects(casa.home.trocas.criar(CASA, consulta(), "janela-1"));
      if (reabre) casa.abre();
      await casa.volta();
      await casa.home.trocas.criar(CASA, consulta(), "janela-1", true);
      assert.equal(casa.eventos().length, 1);
    }
    for (const google of [true, false]) {
      const casa = casaViva({ google });
      casa.falhar = (_, n) => n === 1 && "cai_depois";
      await assert.rejects(casa.home.trocas.criar(CASA, consulta(), "janela-1"));
      await casa.volta();
      await casa.home.trocas.criar("calendar.remedios", consulta({ location: "Clínica" }), "janela-1", true);
      assert.deepEqual([casa.eventos().length, umSo(casa, "Consulta", "calendar.remedios").location], [0, "Clínica"]);
    }
  });
  it("sem a janela (a IA, ou fechada e aberta de novo): vale o próprio evento, enquanto ninguém respondeu", async () => {
    const casa = casaViva();
    casa.falhar = (_, n) => n === 1 && "cai_depois";
    await assert.rejects(casa.home.trocas.criar(CASA, consulta()));
    await casa.volta();
    await casa.home.trocas.criar(CASA, consulta());
    assert.equal(casa.eventos().length, 1);
    await casa.home.trocas.criar(CASA, consulta());
    assert.equal(casa.eventos().length, 2, "respondido, o mesmo pedido de novo é outro");
  });
  it("não tinha entrado, ou o calendário recusou: o segundo toque cria", async () => {
    for (const como of ["cai", "recusa"]) {
      const casa = casaViva();
      casa.falhar = (_, n) => n === 1 && como;
      await assert.rejects(casa.home.trocas.criar(CASA, consulta(), "janela-1"));
      await casa.volta();
      await casa.home.trocas.criar(CASA, consulta(), "janela-1", true);
      assert.equal(casa.eventos().length, 1, como);
    }
  });
  it("a série de um .ics, com o dia tirado e o mudado: o segundo toque acaba o que faltou dela", async () => {
    const feira = { summary: "Feira", start: dia(1), end: dia(2), rrule: "FREQ=DAILY;COUNT=6", fora: [dia(2)], mudadas: [{ de: dia(3), summary: "Feira", start: dia(9), end: dia(10) }] };
    for (const [qual, como] of [[0, ""], [1, "cai_depois"], [2, "cai"], [3, "cai"], [3, "cai_depois"], [4, "cai"], [4, "cai_depois"]]) {
      const casa = casaViva();
      casa.falhar = (_, n) => n === qual && como;
      await casa.home.trocas.criar(CASA, feira, "arquivo|0").catch(() => {});
      casa.falhar = () => {};
      await casa.volta();
      await casa.home.trocas.criar(CASA, feira, "arquivo|0", true);
      casa.sincroniza();
      assert.deepEqual(casa.home.tracked.get(CASA).events.map((e) => e.start.slice(0, 10)), [dia(1), dia(4), dia(5), dia(6), dia(9)], `${como} na ${qual}ª`);
    }
  });
});
