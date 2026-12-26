// 1.236.0 (CR-N03): a folha do médico (lib/folha-medica.js): quem tem remédio, os em uso, as doses tomadas, o que parou e o PDF.
// Tudo inventado.
import { at, isoLocal, ymd } from "./helpers.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildDescription, occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";
import { repeteTexto } from "../cronologia/rootfs/app/lib/ferramentas.js";
import { FOLHA_DIAS, dosesDe, pessoasDaFolha, dadosDaFolha, folhaPdf } from "../cronologia/rootfs/app/lib/folha-medica.js";

const AGORA = at(2026, 11, 20, 14, 0).getTime(); // sexta
const CASA = "calendar.casa";
const DAVI = "calendar.davi";
const nomeDoCal = (c) => ({ [CASA]: "Casa", [DAVI]: "Davi" })[c];
const dia = (n) => new Date(new Date(AGORA).setDate(20 + n));
/** Um remédio por dia, de n1 a n2 dias contados de hoje. */
const serie = (uid, summary, meta, h, n1, n2, extra = {}) => {
  const out = [];
  for (let n = n1; n <= n2; n++) {
    const d = dia(n);
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h);
    out.push({ uid, summary, description: buildDescription({ kind: "remedio", alert: true, ...meta }), start: isoLocal(s), end: isoLocal(new Date(+s + 900000)), rrule: "FREQ=DAILY", recurrence_id: `${uid}-${ymd(s)}`, ...extra });
  }
  return out;
};
const LIDO = +dia(-FOLHA_DIAS - 1);
const casa = () => {
  const davi = [
    ...serie("los8", "Losartana 💊", { dose: "50 mg", who: "Davi", notes: "Em jejum" }, 8, -121, 30),
    ...serie("los20", "Losartana 💊", { dose: "50 mg", who: "Davi" }, 20, -121, 30),
    ...serie("amox", "Amoxicilina", { dose: "500 mg", who: "Davi" }, 8, -10, -4),
    ...serie("ferro", "Ferro", { dose: "1 comprimido", who: "Davi" }, 12, 1, 30),
    ...serie("vit", "Vitamina D", { dose: "1 gota", who: "Davi" }, 9, -5, 30),
    { uid: "dent", summary: "Dentista", start: isoLocal(dia(1)), end: isoLocal(dia(1)) },
  ];
  const solto = serie("dip", "Dipirona", { dose: "20 gotas" }, 10, 0, 2);
  const checks = {};
  for (const ev of davi) if (["amox", "vit"].includes(ev.uid) && Date.parse(ev.start) < AGORA) checks[occurrenceKey(CASA, ev)] = { at: ev.start, by: "Davi", title: ev.summary };
  for (const ev of davi) if (ev.uid === "los8" && Date.parse(ev.start) >= +dia(-10) && Date.parse(ev.start) < AGORA) checks[occurrenceKey(CASA, ev)] = { at: ev.start, by: "Davi" };
  return { ocorrencias: [...dosesDe(CASA, davi), ...dosesDe(DAVI, solto)], checks };
};
const folha = (extra = {}) => dadosDaFolha({ ...casa(), nomeDoCal, quem: "Davi", dias: 30, agora: AGORA, lido: LIDO, repete: repeteTexto, ...extra });
const linha = (l, nome) => l.find((m) => m.nome === nome);
const textos = (pdf) => [...pdf.toString("latin1").matchAll(/\(((?:\\[\s\S]|[^\\)])*)\) Tj/g)].map((m) => m[1].replace(/\\(\d{3}|[\s\S])/g, (_, x) => (x.length === 3 ? String.fromCharCode(parseInt(x, 8)) : x)));

describe("de quem é a folha", () => {
  it("só os remédios; sem pessoa no remédio, a do calendário; e os itens dos Anexos", () => {
    const { ocorrencias } = casa();
    assert.ok(ocorrencias.every((o) => o.k.kind === "remedio"));
    const [davi, ...resto] = pessoasDaFolha({ ocorrencias, nomeDoCal });
    assert.deepEqual([davi.nome, resto.length], ["Davi", 0]);
    assert.deepEqual(davi.itens.sort(), [`${CASA}|amox`, `${CASA}|ferro`, `${CASA}|los20`, `${CASA}|los8`, `${CASA}|vit`, `${DAVI}|dip`]);
    assert.deepEqual(pessoasDaFolha({ ocorrencias: [], nomeDoCal }), []);
  });
});

describe("os remédios da folha", () => {
  it("em uso: uma linha por remédio, com os horários, a repetição, a nota e as doses do período", () => {
    const f = folha();
    assert.deepEqual([f.de, f.ate, f.dias, f.fora], ["2026-10-22", "2026-11-20", 30, []]);
    assert.deepEqual(f.emUso.map((m) => m.nome), ["Dipirona", "Ferro", "Losartana", "Vitamina D"]);
    const los = linha(f.emUso, "Losartana");
    assert.deepEqual([los.dose, los.horarios, los.notas], ["50 mg", ["08:00", "20:00"], "Em jejum"]);
    assert.deepEqual(los.repete, [repeteTexto("FREQ=DAILY")]);
    // 30 da manhã e 29 da noite (a de hoje às 20h ainda não era para tomar); 10 marcadas
    assert.deepEqual([los.tomadas, los.previstas, los.pct], [10, 59, 17]);
  });
  it("desde quando: só quando o app viu começar", () => {
    const f = folha();
    assert.equal(linha(f.emUso, "Vitamina D").desde, "2026-11-15");
    assert.equal(linha(f.emUso, "Losartana").desde, "", "já tomava antes do que o app leu");
  });
  it("o que parou no período fica à parte; antes do período, não aparece", () => {
    const [amox, ...resto] = folha().parou;
    assert.deepEqual([amox.nome, amox.tomadas, amox.previstas, amox.pct, resto.length], ["Amoxicilina", 7, 7, 100, 0]);
    assert.deepEqual(folha({ dias: 2 }).parou, []);
  });
  it("a dose que mudou: a nova em uso, a de antes no que parou", () => {
    const ocorrencias = dosesDe(CASA, [...serie("a", "Losartana", { dose: "25 mg", who: "Davi" }, 8, -20, -6), ...serie("b", "Losartana", { dose: "50 mg", who: "Davi" }, 8, -5, 5)]);
    const f = folha({ ocorrencias, checks: {} });
    assert.deepEqual([f.emUso.map((m) => m.dose), f.parou.map((m) => m.dose)], [["50 mg"], ["25 mg"]]);
  });
  it("o período: de 1 dia a 4 meses", () => {
    assert.deepEqual([folha({ dias: 999 }).dias, folha({ dias: "x" }).dias, folha({ dias: -3 }).dias, folha({ dias: "60" }).dias], [FOLHA_DIAS, 30, 1, 60]);
    assert.equal(folha({ dias: 1 }).de, "2026-11-20");
    const vazia = folha({ quem: "Ninguém" });
    assert.deepEqual([vazia.emUso, vazia.parou], [[], []]);
  });
});

describe("o PDF", () => {
  it("o nome, o período, os remédios sem emoji e as doses", () => {
    const pdf = folhaPdf(folha(), { accent: "#62B5FF", now: new Date(AGORA) });
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    const t = textos(pdf);
    for (const x of ["Remédios de Davi", "Em uso", "Losartana · 50 mg", "10 de 59 doses (17%)", "Em jejum", "Parou no período", "Amoxicilina · 500 mg", "7 de 7 doses (100%)", "Doses tomadas: as marcadas no app no período."]) assert.ok(t.includes(x), x);
    assert.ok(t.some((x) => x.includes("22/10/2026 a 20/11/2026")), "o período");
    assert.ok(t.some((x) => x.includes("desde 15/11/2026")));
    assert.ok(t.some((x) => x.includes("começa em 21/11/2026")), "o que ainda não começou");
  });
  it("o calendário que não respondeu é dito; ninguém em uso também; muitos remédios passam para outra página", () => {
    const t = textos(folhaPdf({ ...folha({ quem: "Ninguém" }), fora: ["Casa"] }, { accent: "azul" }));
    assert.ok(t.includes("Falta o que está em Casa: o calendário não respondeu."));
    assert.ok(t.includes("Nenhum remédio em uso."));
    const m = { nome: "Remédio com um nome bem comprido para caber em mais de uma linha da folha, com a marca e o laboratório", dose: "1 comprimido", horarios: ["08:00"], repete: [], notas: "", desde: "", tomadas: 0, previstas: 0, pct: null };
    const muitos = folhaPdf({ ...folha(), emUso: Array.from({ length: 40 }, () => m) });
    assert.ok((muitos.toString("latin1").match(/\/Type \/Page\b/g) || []).length > 1);
  });
});
