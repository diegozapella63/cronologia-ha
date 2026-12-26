// 1.236.0 (CR-N03): a folha do médico (Rotinas › Remédios › Levar para o médico): de uma pessoa, os remédios em uso com a dose e
// os horários, quanto tomou no período e, à parte, os que parou. A conta é a do Relatório (lib/relatorio.js). Dado de saúde: só sai
// pela tela, na mão de quem pede; não é ferramenta do CorrerIA.
import { Pdf, wrap, textWidth } from "./pdf.js";
import { foldText, occurrenceKey, parseKind, ymdOf } from "./kinds.js";
import { msDe } from "./series.js";
import { IC, cabecalhoPdf, rodapePdf, quandoSaiu, cronologiaReportData, mixWhite } from "./relatorio.js";

export const FOLHA_DIAS = 120; // até onde o app guarda as marcas das doses
const DIA = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const br = (ymd) => `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}`;
const limpo = (s) => String(s || "").replace(/(?![©®™])\p{Extended_Pictographic}|[\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
const chaveDe = (nome, dose) => `${foldText(nome)}|${foldText(dose)}`;
const horaDe = (o) => {
  const d = new Date(o.start);
  return o.allDay ? "" : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Quem toma: a pessoa do remédio ou, sem ela, o nome do calendário (como no Relatório). */
const quemDe = (o, nomeDoCal) => o.k.who || nomeDoCal(o.cal);

/** As doses de um calendário lido: a ocorrência como a do home.occurrences(). */
export const dosesDe = (cal, eventos) =>
  eventos.flatMap((raw) => {
    const k = parseKind(raw.description);
    return k && k.kind === "remedio" ? [{ cal, raw, k, key: occurrenceKey(cal, raw), start: msDe(raw.start), allDay: /^\d{4}-\d{2}-\d{2}$/.test(raw.start) }] : [];
  });

/** As pessoas (e os pets) que têm remédio no calendário: [{nome, itens}]; itens: os "cal|uid" dos remédios, a chave dos Anexos. */
export function pessoasDaFolha({ ocorrencias, nomeDoCal }) {
  const por = new Map();
  for (const o of ocorrencias) {
    const nome = quemDe(o, nomeDoCal);
    const p = por.get(foldText(nome)) || { nome, itens: new Set() };
    por.set(foldText(nome), p);
    p.itens.add(`${o.cal}|${o.raw.uid || o.raw.summary}`);
  }
  return [...por.values()].map((p) => ({ nome: p.nome, itens: [...p.itens] })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** O dia em que começou; "" quando o primeiro que o app leu pode não ser o primeiro (o começo ficou antes da janela lida). */
function comecou(starts, lido) {
  const vao = Math.max(...starts.slice(1).map((s, i) => s - starts[i]), 0);
  return starts.length > 1 && starts[0] - lido > vao + DIA ? ymdOf(new Date(starts[0])) : "";
}

/**
 * Os dados da folha: ocorrencias, as do dosesDe, de lido (ms) em diante; dias, até FOLHA_DIAS; repete(rrule), a repetição em
 * palavras. O mesmo nome com outra dose é outra linha: a de antes fica nos que parou.
 */
export function dadosDaFolha({ ocorrencias, checks, nomeDoCal, quem, dias = 30, late = 30, agora = Date.now(), lido = agora - FOLHA_DIAS * DIA, repete = () => "", fora = [] }) {
  const n = Math.min(FOLHA_DIAS, Math.max(1, Math.round(Number(dias)) || 30));
  const hoje = ymdOf(new Date(agora));
  const de = ymdOf(new Date(new Date(agora).setDate(new Date(agora).getDate() - n + 1)));
  const dela = [...ocorrencias].filter((o) => foldText(quemDe(o, nomeDoCal)) === foldText(quem));
  const cals = new Map();
  for (const o of dela) {
    if (!cals.has(o.cal)) cals.set(o.cal, []);
    cals.get(o.cal).push(o.raw);
  }
  const rep = cronologiaReportData({ calendars: [...cals].map(([id, events]) => ({ entity_id: id, name: nomeDoCal(id), events })), checks, startYmd: de, endYmd: hoje, agora, late });
  const conta = new Map();
  for (const m of rep.remedios) {
    const x = conta.get(chaveDe(m.nome, m.dose)) || { tomadas: 0, previstas: 0 };
    conta.set(chaveDe(m.nome, m.dose), { tomadas: x.tomadas + m.tomadas, previstas: x.previstas + m.previstas });
  }

  const usa = new Map();
  for (const o of dela.sort((a, b) => a.start - b.start)) {
    const c = chaveDe(o.raw.summary, o.k.dose);
    const m = usa.get(c) || { nome: limpo(o.raw.summary) || "Remédio", dose: limpo(o.k.dose), horarios: new Set(), repete: new Set(), notas: "", starts: [], vem: false };
    usa.set(c, m);
    m.starts.push(o.start);
    // o de hoje em diante diz como toma agora
    if (ymdOf(new Date(o.start)) < hoje) continue;
    m.vem = true;
    if (horaDe(o)) m.horarios.add(horaDe(o));
    m.repete.add(repete(o.raw.rrule));
    m.notas = limpo(o.k.notes) || m.notas;
  }
  const linha = ([c, m]) => {
    const x = conta.get(c) || { tomadas: 0, previstas: 0 };
    return { nome: m.nome, dose: m.dose, horarios: [...m.horarios].sort(), repete: [...m.repete].filter(Boolean), notas: m.notas, desde: comecou(m.starts, lido), tomadas: x.tomadas, previstas: x.previstas, pct: x.previstas ? Math.round((x.tomadas / x.previstas) * 100) : null };
  };
  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR") || a.dose.localeCompare(b.dose, "pt-BR");
  return {
    quem, de, ate: hoje, dias: n, fora,
    emUso: [...usa].filter(([, m]) => m.vem).map(linha).sort(porNome),
    parou: [...usa].filter(([c, m]) => !m.vem && conta.has(c)).map(linha).sort(porNome),
  };
}

export function folhaPdf(folha, { accent = "#62B5FF", now = new Date() } = {}) {
  const cor = /^#[0-9a-f]{6}$/i.test(accent) ? accent : "#62B5FF";
  const pdf = new Pdf({ title: `Remédios de ${limpo(folha.quem)}`, producer: "CronologIA" });
  const M = 42;
  const W = 595.28 - 2 * M;
  let y = M;
  const cabe = (h) => {
    if (y + h <= 780) return;
    pdf.addPage();
    pdf.text(M, M + 10, limpo(`Remédios de ${folha.quem}`), { size: 9, color: "#667085" });
    y = M + 26;
  };
  cabecalhoPdf(pdf, { M, W, y, cor, titulo: `Remédios de ${folha.quem}`, meta: [`${br(folha.de)} a ${br(folha.ate)}`, quandoSaiu(now)] });
  y += 90;
  const secao = (titulo) => {
    cabe(80);
    y += 4;
    pdf.iconBox(M, y, 18, IC.pill, { color: cor, fill: mixWhite(cor, 0.16) });
    pdf.text(M + 25, y + 13, titulo, { size: 12.5, bold: true, color: "#151922" });
    pdf.line(M, y + 23, M + W, y + 23, { color: "#E2E6EC", width: 0.7 });
    y += 35;
  };
  const remedio = (m) => {
    const doses = m.previstas ? `${m.tomadas} de ${m.previstas} doses (${m.pct}%)` : "";
    const nomes = wrap(limpo([m.nome, m.dose].filter(Boolean).join(" · ")), W - textWidth(doses, 10, true) - 14, 11, true);
    const toma = [m.horarios.join(", "), m.repete.join("; "), m.desde ? `${m.desde > folha.ate ? "começa em" : "desde"} ${br(m.desde)}` : ""].filter(Boolean).join(" · ");
    const baixo = [...wrap(limpo(toma), W, 9.5, false), ...(m.notas ? wrap(m.notas, W, 9.5, false).slice(0, 3) : [])];
    cabe(nomes.length * 14 + baixo.length * 13 + 12);
    if (doses) pdf.text(M + W, y + 9, doses, { size: 10, bold: true, color: m.pct >= 80 ? "#2E7D32" : "#C62828", align: "right" });
    nomes.forEach((l, i) => pdf.text(M, y + 9 + i * 14, l, { size: 11, bold: true, color: "#151922" }));
    y += nomes.length * 14;
    baixo.forEach((l, i) => pdf.text(M, y + 9 + i * 13, l, { size: 9.5, color: "#475467" }));
    y += baixo.length * 13 + 12;
  };
  const vazio = (texto) => {
    pdf.text(M, y + 4, texto, { size: 10, color: "#667085" });
    y += 24;
  };
  // o calendário que não respondeu: a folha diz o que falta nela
  if (folha.fora.length) {
    const linhas = wrap(limpo(`Falta o que está em ${folha.fora.join(", ")}: o calendário não respondeu.`), W, 10, true);
    linhas.forEach((l, i) => pdf.text(M, y + 6 + i * 13, l, { size: 10, bold: true, color: "#C2410C" }));
    y += linhas.length * 13 + 8;
  }
  secao("Em uso");
  if (folha.emUso.length) folha.emUso.forEach(remedio);
  else vazio("Nenhum remédio em uso.");
  if (folha.parou.length) {
    secao("Parou no período");
    folha.parou.forEach(remedio);
  }
  cabe(20);
  pdf.text(M, y + 8, "Doses tomadas: as marcadas no app no período.", { size: 8.5, color: "#667085" });
  rodapePdf(pdf, { M, W, cor });
  return pdf.build();
}
