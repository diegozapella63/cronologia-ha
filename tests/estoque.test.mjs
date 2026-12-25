// 1.232.0 (CR-R03): quanto resta do remédio (lib/estoque.js): a dose lida do texto, o que sai, o que volta e em quantos dias acaba.
import test from "node:test";
import assert from "node:assert/strict";
import { quantoSai, saiDaDose, numeroDe, cleanEstoque, tira, soma, acabaEm, estoqueDaCasa, acabaTexto, quantoTexto, TEM_MAX } from "../cronologia/rootfs/app/lib/estoque.js";
import { medKey } from "../cronologia/rootfs/app/lib/medinfo.js";

test("quantoSai: a quantidade escrita na dose, com a unidade", () => {
  const de = (t) => {
    const r = quantoSai(t);
    return r && [r.n, r.un, r.uns];
  };
  const comp = ["comprimido", "comprimidos"];
  for (const [t, n] of [
    ["1 comprimido", 1], ["2 comprimidos", 2], ["1/4 de comprimido", 0.25], ["½ comprimido", 0.5], ["1½ comprimido", 1.5], ["1 1/2 comprimido", 1.5],
    ["1 e 1/2 comprimido", 1.5], ["meio comprimido", 0.5], ["um comprimido", 1], ["Um comprimido e meio", 1.5], ["dois comprimidos", 2],
    ["1 cp", 1], ["2 comp. de 500 mg", 2], ["500 mg (1 comprimido)", 1], ["1 comprimido de 50 mg", 1], ["0,5 comprimido", 0.5], ["1 comprimido 8/8h", 1],
  ]) assert.deepEqual(de(t), [n, ...comp], t);
  assert.deepEqual(de("uma cápsula"), [1, "cápsula", "cápsulas"]);
  assert.deepEqual(de("5 ml"), [5, "ml", "ml"]);
  assert.deepEqual(de("7,5ml"), [7.5, "ml", "ml"]);
  assert.deepEqual(de("10 gotas"), [10, "gota", "gotas"]);
  assert.deepEqual(de("1 caneta"), [1, "caneta", "canetas"]);
  assert.deepEqual(de("2 aplicações"), [2, "aplicação", "aplicações"]);
  assert.deepEqual(de("1 colher (5 ml)"), [1, "colher", "colheres"]);
  assert.deepEqual(de("3/4 de tablete"), [0.75, "tablete", "tabletes"]);
  // só o número: conta, sem a unidade
  assert.deepEqual(de("2"), [2, "", ""]);
  assert.deepEqual(de("meio"), [0.5, "", ""]);
  // a força do remédio não diz quantos saem da caixa
  for (const t of ["", null, undefined, "50 mg", "2.000 UI", "20 UI", "125 mcg", "1 g", "0 comprimido", "conforme o médico", "a cada 8 horas", "1/0 comprimido", "5000 gotas"]) assert.equal(quantoSai(t), null, String(t));
  assert.equal(saiDaDose("2 comprimidos", 5), 2, "a dose manda");
  assert.equal(saiDaDose("50 mg", 2), 2, "sem quantidade, o que a pessoa escreveu");
  assert.equal(saiDaDose("50 mg"), 1);
});

test("numeroDe: o que a pessoa escreve no campo", () => {
  assert.equal(numeroDe("30"), 30);
  assert.equal(numeroDe(" 7,5 "), 7.5);
  assert.equal(numeroDe("1.200"), 1200);
  assert.equal(numeroDe("0"), 0);
  assert.equal(numeroDe(12.3456), 12.346);
  for (const v of ["", null, undefined, "abc", "-3", "1e3", "100000", NaN]) assert.equal(numeroDe(v), null, String(v));
  assert.equal(numeroDe("0", 999, 1), null, "abaixo do menor");
});

test("cleanEstoque: o que se grava confere campo a campo", () => {
  const em = "2026-12-25T10:00:00.000Z";
  assert.deepEqual(cleanEstoque({ nome: " Cálcio  50 mg ", quem: "Ana", tem: "30", sai: "", em, outro: 1 }), { nome: "Cálcio 50 mg", quem: "Ana", tem: 30, em });
  assert.deepEqual(cleanEstoque({ nome: "Ômega 3", tem: 0, sai: 2 }), { nome: "Ômega 3", quem: "", tem: 0, sai: 2, em: new Date(0).toISOString() });
  for (const v of [null, "x", {}, { nome: "A" }, { tem: 3 }, { nome: "A", tem: -1 }]) assert.equal(cleanEstoque(v), null);
});

test("tira e soma: nunca abaixo de zero, e três terços fecham um", () => {
  assert.deepEqual(tira(10, 1), { tem: 9, saiu: 1 });
  assert.deepEqual(tira(1, 2), { tem: 0, saiu: 1 }, "sai só o que há");
  assert.deepEqual(tira(0, 1), { tem: 0, saiu: 0 });
  let t = 1;
  for (let i = 0; i < 3; i++) t = tira(t, quantoSai("1/3 comprimido").n).tem;
  assert.equal(t, 0);
  assert.equal(soma(3, 30), 33);
  assert.equal(soma(TEM_MAX, 5), TEM_MAX);
});

const AGORA = new Date(2026, 11, 25, 10, 0).getTime();
const dose = (dia, h, { nome = "Cálcio", quem = "Ana", texto = "1 comprimido", kind = "remedio" } = {}) => {
  const start = new Date(2026, 11, 25 + dia, h).getTime();
  return { key: `c|${nome}|${quem}|${start}`, start, raw: { summary: nome }, k: { kind, who: quem, dose: texto } };
};
const casa = (tem, occurrences, checks = {}, mais = {}) =>
  estoqueDaCasa({ estoque: { [medKey("Cálcio", "Ana")]: { nome: "Cálcio", quem: "Ana", tem, em: "", ...mais } }, occurrences, checks, chaveDe: medKey, now: AGORA });

test("em quantos dias acaba: até a primeira dose que não dá mais", () => {
  const todoDia = Array.from({ length: 60 }, (_, i) => dose(i, 8));
  const [a] = casa(5, todoDia);
  assert.deepEqual({ dias: a.dias, acaba: a.acaba, un: a.un, uns: a.uns }, { dias: 5, acaba: true, un: "comprimido", uns: "comprimidos" });
  assert.equal(acabaTexto(a), "Acaba em 5 dias");
  // a de hoje já marcada (ou pulada) não conta: dura mais um dia
  assert.deepEqual([casa(5, todoDia, { [todoDia[0].key]: { at: "" } })[0]].map((x) => [x.dias, x.acaba])[0], [6, false]);
  // duas por dia, uma caixa só para os dois horários
  const duas = todoDia.flatMap((_, i) => [dose(i, 20), dose(i, 8)]);
  assert.equal(casa(3, duas)[0].dias, 1);
  assert.equal(acabaTexto(casa(3, duas)[0]), "Acaba amanhã");
  assert.equal(acabaTexto(casa(1, duas)[0]), "Acaba hoje");
  assert.equal(acabaTexto(casa(0, duas)[0]), "Acabou");
  // o tratamento acaba antes da caixa: nada a avisar
  const [b] = casa(10, todoDia.slice(0, 7));
  assert.deepEqual([b.dias, b.acaba, acabaTexto(b)], [null, false, ""]);
  assert.equal(acabaEm(3, [], AGORA), null);
});

test("a dose sem quantidade usa o que a pessoa escreveu, e o que não é dele não entra", () => {
  const mg = Array.from({ length: 30 }, (_, i) => dose(i, 8, { texto: "50 mg" }));
  const [a] = casa(6, mg, {}, { sai: 2 });
  assert.deepEqual([a.dias, a.sai, a.un], [3, 2, ""]);
  assert.equal(casa(6, mg)[0].dias, 6, "sem o número, uma por dose");
  // o do outro, a rotina de mesmo nome e o que não está mais na agenda
  assert.deepEqual(casa(6, [dose(0, 8, { quem: "Beto" }), dose(0, 8, { kind: "rotina" })]), []);
  assert.deepEqual(estoqueDaCasa({ occurrences: mg, chaveDe: medKey, now: AGORA }), []);
  // ontem não conta, e o nome sem acento é o mesmo remédio
  assert.equal(casa(1, [dose(-1, 8), dose(0, 8, { nome: "CALCIO" }), dose(1, 8)])[0].dias, 1);
});

test("na ordem: o que acaba primeiro na frente; os que dão para tudo, por nome", () => {
  const nomes = ["Zinco", "Cálcio", "Ômega 3", "Ferro"];
  const estoque = Object.fromEntries([["Zinco", 2], ["Cálcio", 4], ["Ômega 3", 90], ["Ferro", 90]].map(([n, tem]) => [medKey(n, "Ana"), { nome: n, quem: "Ana", tem }]));
  const occurrences = nomes.flatMap((nome) => Array.from({ length: 10 }, (_, i) => dose(i, 8, { nome })));
  assert.deepEqual(estoqueDaCasa({ estoque, occurrences, chaveDe: medKey, now: AGORA }).map((e) => e.nome), ["Zinco", "Cálcio", "Ferro", "Ômega 3"]);
});

test("quantoTexto: o número com a unidade", () => {
  const c = { un: "comprimido", uns: "comprimidos" };
  assert.equal(quantoTexto(12, c), "12 comprimidos");
  assert.equal(quantoTexto(1, c), "1 comprimido");
  assert.equal(quantoTexto(0.5, c), "0,5 comprimido");
  assert.equal(quantoTexto(1.5, c), "1,5 comprimidos");
  assert.equal(quantoTexto(0, c), "0 comprimidos");
  assert.equal(quantoTexto(1200.333), "1.200,33");
});
