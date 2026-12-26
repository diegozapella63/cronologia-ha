// 1.241.0 (FA-S01, das ideias dos 8 juntos que o dono aprovou em 26/12/2026: "O ano da casa"): o que a casa fez num ano, para a página
// do CorrerIA. Sai do contador de cada mês do histórico (lib/historico.js: 36 meses), sem os calendários ocultos.
// O formato é o mesmo nos 8 apps: {app, ano, desde, ate, feito: {n, um, muitos}, pessoas: {nome: n}, meses: {"2026-07": n}, mais: [frase]}.
import { doCal, ymdDe } from "./historico.js";
import { milhar } from "./kinds.js";
import { umMuitos } from "./relatorio-textos.js";

const SEM_NOME = new Set(["Todos", "Sem nome"]);

/** h: o Historico.ler(); fora: os calendários ocultos (Set). */
export function anoDaCasa({ h, fora = null, ano, now = new Date() }) {
  const hoje = ymdDe(now);
  const de = `${ano}-01-01`;
  const doAno = Object.keys((h && h.meses) || {}).filter((m) => m.slice(0, 4) === String(ano)).sort();
  // antes do primeiro mês guardado não há nada; o desde dos dias só serve no mês em que o histórico começou
  const primeiro = Object.keys((h && h.meses) || {}).sort()[0] || "";
  const inicio = !primeiro ? hoje : h.desde && h.desde.slice(0, 7) === primeiro ? h.desde : `${primeiro}-01`;
  const meses = {};
  const pessoas = {};
  const t = { e: 0, f: 0, doses: 0, noHorario: 0 };
  for (const m of doAno) {
    const r = doCal(h.meses[m], "", fora);
    t.e += r.e;
    t.f += r.f;
    t.doses += r.d.t + r.d.a + r.d.p;
    t.noHorario += r.d.t;
    if (r.f) meses[m] = r.f;
    for (const [nome, x] of Object.entries(r.pes)) if (!SEM_NOME.has(nome) && x.r + x.m) pessoas[nome] = (pessoas[nome] || 0) + x.r + x.m;
  }
  const mais = [];
  if (t.e) mais.push(`A casa fez ${Math.round((t.f / t.e) * 100)}% das rotinas e manutenções que esperava.`);
  if (t.doses) mais.push(`${milhar(t.noHorario)} de ${umMuitos(t.doses, "dose", "doses")} de remédio no horário.`);
  return {
    app: "cronologia",
    ano,
    desde: inicio > de ? inicio : de,
    ate: hoje.slice(0, 4) === String(ano) ? hoje : `${ano}-12-31`,
    feito: { n: t.f, um: "rotina feita", muitos: "rotinas feitas" },
    pessoas,
    meses,
    mais,
  };
}
