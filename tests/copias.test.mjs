// lib/copias.js (1.231.0, CR-R48): as cópias antigas de rotinas que ficaram no Google saem de lá pelo app; a rotina de verdade, a de
// outra pessoa ou de outro cômodo e as marcações ficam. A casa é a inventada (tests/casa-viva.mjs).
import { ymd, addDaysYmd } from "./helpers.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { casaViva } from "./casa-viva.mjs";
import { copiasAntigas, tirarCopias } from "../cronologia/rootfs/app/lib/copias.js";

const CASA = "calendar.casa";
const hoje = ymd(new Date());
const dia = (n) => addDaysYmd(hoje, n);
const br = (d) => d.split("-").reverse().join("/");
/** Uma rotina que volta 3 dias depois de feita, no dia dito, com os dias em que já foi feita. */
const rotina = (summary, d, feitos, extra = "") => ({ summary, start: d, end: addDaysYmd(d, 1), description: `#rotina\nQuem faz: Ana\nPontos: 5${extra}\nVolta: 3 dias depois de feita\nFeito em: ${feitos.map(br).join(", ")}` });

/** Regar as plantas com três cópias e Trocar os lençóis com uma; a de Beto e a de outro cômodo não são cópias. */
function comCopias(opcoes) {
  const casa = casaViva(opcoes);
  const feitos = [-1, -4, -7, -10].map(dia);
  casa.criar(rotina("Regar as plantas", dia(2), feitos));
  for (const n of [1, 2, 3]) casa.criar(rotina("Regar as plantas", feitos[n - 1], feitos.slice(n)));
  casa.criar(rotina("Trocar os lençóis", dia(5), [dia(-2), dia(-9)]));
  casa.criar(rotina("Trocar os lençóis", dia(-2), [dia(-9)]));
  casa.criar({ ...rotina("Regar as plantas", dia(-4), [dia(-7)]), description: rotina("", dia(0), [dia(-7)]).description.replace("Ana", "Beto") });
  casa.criar(rotina("Regar as plantas", dia(-4), [dia(-7)], "\nCômodo: Varanda"));
  casa.criar({ summary: "Consulta", start: dia(-4), end: dia(-3), description: "Levar o cartão" });
  casa.home.rebuild();
  casa.chaves = () => copiasAntigas(casa.home).map((x) => x.key);
  return casa;
}
/** O dia de um evento do calendário (o modelo guarda a hora em ms). */
const em = (e) => ymd(new Date(e.start));
const resumo = (casa) => casa.eventos().map((e) => `${em(e)} ${e.summary}`).sort();

describe("as cópias antigas de rotinas", () => {
  it("a lista: por nome e por dia, só as que o app esconde, e só onde dá para apagar", () => {
    const casa = comCopias();
    assert.deepEqual(copiasAntigas(casa.home).map((x) => [x.cal, x.summary, x.dia]), [
      [CASA, "Regar as plantas", dia(-7)],
      [CASA, "Regar as plantas", dia(-4)],
      [CASA, "Regar as plantas", dia(-1)],
      [CASA, "Trocar os lençóis", dia(-2)],
    ]);
    casa.modelo.calendars[CASA].features = 1; // só cria (CalDAV)
    casa.abre();
    casa.home.rebuild();
    assert.deepEqual([casa.home.index.copias.length, copiasAntigas(casa.home)], [4, []]);
    casa.home.index = null; // o app acabou de abrir
    assert.deepEqual(copiasAntigas(casa.home), []);
  });

  it("tirar: saem só elas; as de verdade, as parecidas e as marcações ficam", async () => {
    const casa = comCopias();
    const marca = `${CASA}|velha|${dia(-4)}`;
    casa.store.data.checks[marca] = { at: new Date().toISOString(), by: "Ana", kind: "rotina" };
    const antes = JSON.stringify([casa.store.data.checks, casa.store.data.score]);
    assert.deepEqual(await tirarCopias(casa.home, casa.chaves(), casa.log), { sairam: 4, faltam: 0, erro: null });
    assert.deepEqual(resumo(casa), [`${dia(-4)} Consulta`, `${dia(-4)} Regar as plantas`, `${dia(-4)} Regar as plantas`, `${dia(2)} Regar as plantas`, `${dia(5)} Trocar os lençóis`].sort());
    assert.equal(JSON.stringify([casa.store.data.checks, casa.store.data.score]), antes);
    casa.home.rebuild();
    assert.deepEqual([casa.chaves(), casa.home.index.copias], [[], undefined]);
    // o segundo toque, com as chaves de antes: não há mais o que tirar
    assert.deepEqual(await tirarCopias(casa.home, [`${CASA}|x|${dia(-4)}`, "calendar.sumiu|x|y", marca], casa.log), { sairam: 0, faltam: 0, erro: null });
  });

  it("confere de novo antes de apagar: a que virou a única, e a que a pessoa mudou no Google, ficam", async () => {
    const casa = comCopias();
    const chaves = casa.chaves();
    // no Google, alguém apagou a de verdade dos lençóis e mudou o nome de uma cópia; o app ainda mostra o de antes
    const evs = casa.modelo.calendars[CASA].events;
    evs.splice(evs.findIndex((e) => e.summary === "Trocar os lençóis" && em(e) === dia(5)), 1);
    evs.find((e) => e.summary === "Regar as plantas" && em(e) === dia(-7) && /Ana/.test(e.description)).summary = "Regar a horta";
    assert.deepEqual(casa.chaves(), chaves);
    assert.deepEqual(await tirarCopias(casa.home, chaves, casa.log), { sairam: 2, faltam: 0, erro: null });
    assert.ok(resumo(casa).includes(`${dia(-2)} Trocar os lençóis`) && resumo(casa).includes(`${dia(-7)} Regar a horta`));
    // só as que a pessoa viu: uma que apareceu depois não sai
    const outra = comCopias();
    assert.equal((await tirarCopias(outra.home, outra.chaves().slice(0, 1), outra.log)).sairam, 1);
    assert.equal(outra.eventos().length, 8);
  });

  it("um evento de verdade com o mesmo identificador da cópia, ou no meio de uma troca: não sai", async () => {
    const casa = comCopias();
    const evs = casa.modelo.calendars[CASA].events;
    const daqui = (n, nome = "Regar as plantas") => evs.find((e) => e.summary === nome && em(e) === dia(n) && /Ana/.test(e.description) && !/Varanda/.test(e.description));
    daqui(-7).uid = daqui(2).uid;
    casa.sincroniza();
    casa.home.rebuild();
    const chaves = casa.chaves();
    assert.equal(chaves.length, 4);
    casa.home.trocas.emTroca = (cal, raw) => raw.summary === "Trocar os lençóis";
    assert.equal((await tirarCopias(casa.home, chaves, casa.log)).sairam, 2);
    assert.ok(daqui(2) && daqui(-7) && daqui(-2, "Trocar os lençóis"));
  });

  it("recusou uma: as outras saem; a conexão caiu: para ali, e diz quantas faltam; o calendário não responde: nada sai", async () => {
    let casa = comCopias();
    casa.falhar = (msg, n) => n === 2 && "recusa";
    let r = await tirarCopias(casa.home, casa.chaves(), casa.log);
    assert.deepEqual([r.sairam, r.faltam, r.erro.code, casa.eventos().length], [3, 1, "failed", 6]);
    casa = comCopias();
    casa.falhar = (msg, n) => n === 3 && "cai";
    r = await tirarCopias(casa.home, casa.chaves(), casa.log);
    assert.deepEqual([r.sairam, r.faltam, r.erro.code, casa.mandadas.length, casa.eventos().length], [2, 2, "disconnected", 3, 7]);
    casa = comCopias();
    casa.cai();
    await assert.rejects(tirarCopias(casa.home, casa.chaves(), casa.log), { code: "ha_error" });
    assert.equal(casa.eventos().length, 9);
  });
});
