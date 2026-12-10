// 1.176.0: Estatísticas de Gráficos, dados do Relatório e gerador de PDF do CronologIA.
import { parseKind, occurrenceKey, foldText } from "./kinds.js";
import { Pdf, wrap, textWidth } from "./pdf.js";

const DAY_MS = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const DIAS_SEM = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const PALETTE_HEX = {
  vermelho: "#FF5A4F", coral: "#FF8A65", laranja: "#FFA23E", ouro: "#F2C14E", verde: "#8BD45F", menta: "#4ED3A6",
  turquesa: "#3CCBDA", azul: "#62B5FF", indigo: "#8F9BFF", lilas: "#B99BFF", rosa: "#FF77A9", grafite: "#9CA3AF",
};

const KIND_META = {
  evento: { id: "evento", label: "Compromissos", color: "#62B5FF" },
  rotina: { id: "rotina", label: "Rotinas", color: "#4ED3A6" },
  manutencao: { id: "manutencao", label: "Manutenções", color: "#FFA23E" },
  remedio: { id: "remedio", label: "Remédios", color: "#FF5A4F" },
  conta: { id: "conta", label: "Contas", color: "#F2C14E" },
};

const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const brOf = (ymd) => (/^\d{4}-\d{2}-\d{2}$/.test(ymd || "") ? `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}` : String(ymd || ""));
const parseYmd = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const okHex = (c, fb = "#62B5FF") => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : fb);
const cleanTxt = (s) => String(s || "").replace(/(?![©®™])\p{Extended_Pictographic}|[\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu, "").replace(/\s+/g, " ").trim();

/** Resolve o período pedido em datas [startYmd, endYmd] inclusivas e rótulo legível. */
export function rangeFromKey(periodo = "30d", now = new Date(), { inicio = "", fim = "" } = {}) {
  const hoje = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let s = addDays(hoje, -29);
  let e = hoje;
  let label = "Últimos 30 dias";
  if (periodo === "7d") {
    s = addDays(hoje, -6);
    label = "Últimos 7 dias";
  } else if (periodo === "semana") {
    const off = (hoje.getDay() + 6) % 7;
    s = addDays(hoje, -off);
    e = addDays(s, 6);
    label = "Esta semana";
  } else if (periodo === "mes") {
    s = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    e = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    label = `${MESES[hoje.getMonth()].toUpperCase()}/${hoje.getFullYear()}`;
  } else if (periodo === "mes-passado") {
    s = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    e = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
    label = `${MESES[s.getMonth()].toUpperCase()}/${s.getFullYear()}`;
  } else if (periodo === "90d") {
    s = addDays(hoje, -89);
    label = "Últimos 3 meses";
  } else if (periodo === "ano") {
    s = addDays(hoje, -364);
    label = "Último ano";
  } else if (periodo === "outro") {
    const ds = parseYmd(inicio);
    const de = parseYmd(fim);
    if (ds && de && ds <= de) {
      // a revisão: até um ano (como o «Último ano»); mais que isso, o ano que acaba no fim escolhido
      s = Math.round((de - ds) / DAY_MS) > 365 ? addDays(de, -365) : ds;
      e = de;
      label = `${brOf(ymdOf(s))} a ${brOf(ymdOf(e))}`;
    }
  }
  const endExcl = addDays(e, 1);
  const dias = Math.max(1, Math.round((endExcl - s) / DAY_MS));
  return {
    periodo,
    startYmd: ymdOf(s),
    endYmd: ymdOf(e),
    startIso: `${ymdOf(s)}T00:00:00`,
    endIso: `${ymdOf(endExcl)}T00:00:00`,
    dias,
    label,
  };
}

function periodBucket(ev, kindInfo) {
  if (ev.all_day || /^\d{4}-\d{2}-\d{2}$/.test(String(ev.start || ""))) {
    if (kindInfo && kindInfo.period) return kindInfo.period;
    return "dia";
  }
  const m = /T(\d{2}):(\d{2})/.exec(String(ev.start || ""));
  if (!m) return "dia";
  const h = Number(m[1]);
  if (h >= 5 && h < 12) return "manha";
  if (h >= 12 && h < 18) return "tarde";
  return "noite";
}

function timeLabel(ev) {
  if (ev.all_day || /^\d{4}-\d{2}-\d{2}$/.test(String(ev.start || ""))) return "Dia inteiro";
  const m = /T(\d{2}:\d{2})/.exec(String(ev.start || ""));
  return m ? m[1] : "";
}

/**
 * Calcula todos os dados para Gráficos e Relatório do CronologIA.
 */
export function cronologiaReportData({
  calendars = [],
  checks = {},
  score = null,
  scoreOn = false,
  startYmd,
  endYmd,
  dias = 30,
  calId = "",
  inclui = { eventos: true, rotinas: true, remedios: true, pontos: true },
}) {
  const inc = { eventos: true, rotinas: true, remedios: true, pontos: true, ...(inclui || {}) };
  const scopedCals = calId ? calendars.filter((c) => c.entity_id === calId) : calendars;

  const tipoMap = new Map(Object.values(KIND_META).map((m) => [m.id, { ...m, total: 0 }]));
  const calMap = new Map();
  const diaSem = DIAS_SEM.map((label, i) => ({ dia: i, label, total: 0 }));
  const perMap = new Map([
    ["manha", { id: "manha", label: "Manhã", total: 0 }],
    ["tarde", { id: "tarde", label: "Tarde", total: 0 }],
    ["noite", { id: "noite", label: "Noite", total: 0 }],
    ["dia", { id: "dia", label: "Dia inteiro", total: 0 }],
  ]);
  const comodoMap = new Map();
  const medMap = new Map();
  const rotMap = new Map();
  const compromissos = [];

  let total = 0;
  let rotinasFeitas = 0;
  let rotinasTotal = 0;
  let remediosTomados = 0;
  let remediosTotal = 0;

  for (const cal of scopedCals) {
    const hex = okHex(PALETTE_HEX[cal.color] || cal.color, "#62B5FF");
    if (!calMap.has(cal.entity_id)) calMap.set(cal.entity_id, { id: cal.entity_id, nome: cal.name || cal.entity_id, cor: hex, total: 0 });
    const calRow = calMap.get(cal.entity_id);

    for (const ev of cal.events || []) {
      const ymd = String(ev.start || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) continue;
      if (startYmd && ymd < startYmd) continue;
      if (endYmd && ymd > endYmd) continue;

      const parsed = parseKind(ev.description);
      const kind = parsed ? parsed.kind : "evento";
      if (kind === "evento" && !inc.eventos) continue;
      if ((kind === "rotina" || kind === "manutencao") && !inc.rotinas) continue;
      if (kind === "remedio" && !inc.remedios) continue;

      const key = occurrenceKey(cal.entity_id, ev);
      const chk = checks[key];
      const feito = !!(chk && !chk.skipped);

      total += 1;
      calRow.total += 1;
      const tSlot = tipoMap.get(kind);
      if (tSlot) tSlot.total += 1;

      const dt = parseYmd(ymd);
      if (dt) diaSem[dt.getDay()].total += 1;
      const pb = perMap.get(periodBucket(ev, parsed));
      if (pb) pb.total += 1;

      if (kind === "remedio") {
        remediosTotal += 1;
        if (feito) remediosTomados += 1;
        const mKey = `${foldText(ev.summary)}|${foldText(parsed.who)}|${foldText(parsed.dose)}`;
        if (!medMap.has(mKey)) {
          medMap.set(mKey, { nome: ev.summary || "Remédio", quem: parsed.who || calRow.nome, dose: parsed.dose || "", tomadas: 0, previstas: 0, horarios: new Set() });
        }
        const mRow = medMap.get(mKey);
        mRow.previstas += 1;
        if (feito) mRow.tomadas += 1;
        const tl = timeLabel(ev);
        if (tl && tl !== "Dia inteiro") mRow.horarios.add(tl);
      } else if (kind === "rotina" || kind === "manutencao") {
        rotinasTotal += 1;
        if (feito) rotinasFeitas += 1;
        const rKey = `${kind}|${foldText(ev.summary)}`;
        if (!rotMap.has(rKey)) {
          rotMap.set(rKey, { nome: ev.summary || "Rotina", tipo: kind, quem: parsed.who || "", feitas: 0, previstas: 0, comodos: new Set() });
        }
        const rRow = rotMap.get(rKey);
        rRow.previstas += 1;
        if (feito) rRow.feitas += 1;
        for (const rm of parsed.rooms || (parsed.room ? [parsed.room] : [])) {
          rRow.comodos.add(rm);
          comodoMap.set(rm, (comodoMap.get(rm) || 0) + 1);
        }
      } else if (kind === "evento") {
        compromissos.push({
          data: ymd,
          dataBr: brOf(ymd),
          hora: timeLabel(ev),
          resumo: ev.summary || "(Sem título)",
          calendario: calRow.nome,
          cor: hex,
          local: ev.location || "",
        });
      }
    }
  }

  compromissos.sort((a, b) => a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora) || a.resumo.localeCompare(b.resumo, "pt-BR"));

  const remedios = [...medMap.values()]
    .map((m) => ({
      nome: m.nome,
      quem: m.quem,
      dose: m.dose,
      tomadas: m.tomadas,
      previstas: m.previstas,
      pct: m.previstas ? Math.round((m.tomadas / m.previstas) * 100) : 0,
      horarios: [...m.horarios].sort(),
    }))
    .sort((a, b) => a.pct - b.pct || b.previstas - a.previstas || a.nome.localeCompare(b.nome, "pt-BR"));

  const rotinas = [...rotMap.values()]
    .map((r) => ({
      nome: r.nome,
      tipo: r.tipo,
      quem: r.quem,
      feitas: r.feitas,
      previstas: r.previstas,
      pct: r.previstas ? Math.round((r.feitas / r.previstas) * 100) : 0,
      comodos: [...r.comodos],
    }))
    .sort((a, b) => b.previstas - a.previstas || a.nome.localeCompare(b.nome, "pt-BR"));

  const porTipo = [...tipoMap.values()].filter((t) => t.total > 0).sort((a, b) => b.total - a.total);
  const porCal = [...calMap.values()].filter((c) => c.total > 0).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"));
  const porPeriodo = [...perMap.values()].filter((p) => p.total > 0);
  const porComodo = [...comodoMap.entries()].map(([nome, totalC]) => ({ nome, total: totalC })).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR")).slice(0, 8);

  // Recompensas / pontos no período
  const pontosPorPessoa = new Map();
  const demeritosMap = new Map();
  let pontosTotal = 0;
  let demeritosTotal = 0;
  if (scoreOn && inc.pontos && score && Array.isArray(score.entries)) {
    for (const e of score.entries) {
      const ymd = String(e.date || "").slice(0, 10);
      if (startYmd && ymd < startYmd) continue;
      if (endYmd && ymd > endYmd) continue;
      const pts = Number(e.points) || 0;
      const who = e.by || "Sem nome";
      pontosPorPessoa.set(who, (pontosPorPessoa.get(who) || 0) + pts);
      pontosTotal += pts;
      if (pts < 0) {
        demeritosTotal += 1;
        const titulo = e.title || e.summary || "Demérito";
        demeritosMap.set(titulo, (demeritosMap.get(titulo) || 0) + 1);
      }
    }
  }
  const pontos = [...pontosPorPessoa.entries()].map(([nome, pts]) => ({ nome, pontos: pts })).sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR"));
  const demeritos = [...demeritosMap.entries()].map(([nome, vezes]) => ({ nome, vezes })).sort((a, b) => b.vezes - a.vezes).slice(0, 6);

  return {
    periodo: { startYmd, endYmd, startBr: brOf(startYmd), endBr: brOf(endYmd), dias },
    resumo: {
      total,
      mediaDia: Math.round((total / Math.max(1, dias)) * 10) / 10,
      eventos: tipoMap.get("evento").total,
      rotinasTotal,
      rotinasFeitas,
      rotinasPct: rotinasTotal ? Math.round((rotinasFeitas / rotinasTotal) * 100) : null,
      remediosTotal,
      remediosTomados,
      remediosPct: remediosTotal ? Math.round((remediosTomados / remediosTotal) * 100) : null,
      pontosTotal,
      demeritosTotal,
    },
    porTipo,
    porCal,
    porDiaSemana: diaSem,
    porPeriodo,
    porComodo,
    remedios,
    rotinas,
    compromissos: compromissos.slice(0, 120),
    compromissosTotal: compromissos.length,
    pontos,
    demeritos,
  };
}

/** Gera o PDF A4 do relatório do CronologIA (zero dependências, usando pdf.js). */
export function cronologiaReportPdf(rep, { periodLabel = "", calLabel = "Todos os calendários", accent = "#62B5FF", now = new Date() } = {}) {
  const cor = okHex(accent, "#62B5FF");
  const pdf = new Pdf({ title: "Relatório CronologIA", producer: "CronologIA" });
  const M = 42;
  const W = 595.28 - 2 * M;
  const BOTTOM = 795;
  let y = M;

  const novaPagina = () => {
    pdf.addPage();
    y = M;
  };
  const cabe = (h) => {
    if (y + h > BOTTOM) novaPagina();
  };

  // Cabeçalho estilizado no padrão da família
  pdf.rect(M, y, W, 68, { fill: "#F7F8FA", stroke: "#E2E6EC", width: 0.8, r: 10 });
  pdf.rect(M, y, 6, 68, { fill: cor, r: 3 });
  pdf.text(M + 18, y + 18, "CRONOLOGIA  ·  RELATÓRIO", { size: 9, bold: true, color: cor });
  pdf.text(M + 18, y + 36, cleanTxt(`Período: ${periodLabel || `${rep.periodo.startBr} a ${rep.periodo.endBr}`}`), { size: 15, bold: true, color: "#151922" });
  const gerado = `Gerado em ${brOf(ymdOf(now))} às ${pad(now.getHours())}:${pad(now.getMinutes())} · ${cleanTxt(calLabel)}`;
  pdf.text(M + 18, y + 54, gerado, { size: 9.5, color: "#667085" });
  y += 84;

  // KPIs
  const r = rep.resumo;
  const kpis = [
    ["Total no período", String(r.total), `${String(r.mediaDia).replace(".", ",")} por dia`],
    ["Compromissos", String(r.eventos), `${rep.periodo.startBr} a ${rep.periodo.endBr}`],
    ["Rotinas", r.rotinasTotal ? `${r.rotinasPct}%` : "-", r.rotinasTotal ? `${r.rotinasFeitas} de ${r.rotinasTotal}` : "Nenhuma"],
    ["Remédios", r.remediosTotal ? `${r.remediosPct}%` : "-", r.remediosTotal ? `${r.remediosTomados} de ${r.remediosTotal}` : "Nenhum"],
  ];
  const kw = (W - 24) / 4;
  kpis.forEach(([lbl, val, sub], i) => {
    const x = M + i * (kw + 8);
    pdf.rect(x, y, kw, 54, { fill: "#FFFFFF", stroke: "#E2E6EC", width: 0.7, r: 8 });
    pdf.text(x + 10, y + 15, lbl, { size: 8.5, color: "#667085" });
    pdf.text(x + 10, y + 34, val, { size: 16, bold: true, color: "#151922" });
    pdf.text(x + 10, y + 46, cleanTxt(sub), { size: 8, color: "#667085" });
  });
  y += 70;

  const secao = (titulo) => {
    cabe(36);
    y += 4;
    pdf.text(M, y + 12, cleanTxt(titulo), { size: 12.5, bold: true, color: "#151922" });
    pdf.line(M, y + 18, M + W, y + 18, { color: "#E2E6EC", width: 0.7 });
    y += 28;
  };

  const barras = (titulo, lista, valFn, corFn) => {
    if (!lista.length) return;
    secao(titulo);
    const mx = Math.max(1, ...lista.map(valFn));
    for (const item of lista) {
      cabe(24);
      const val = valFn(item);
      const right = String(val);
      pdf.text(M, y + 9, cleanTxt(item.label || item.nome), { size: 9.5, bold: true, color: "#151922" });
      pdf.text(M + W, y + 9, right, { size: 9.5, bold: true, color: "#151922", align: "right" });
      pdf.rect(M, y + 13, W, 5, { fill: "#EEF1F6", r: 2.5 });
      const bw = Math.max(4, Math.round((val / mx) * W));
      pdf.rect(M, y + 13, bw, 5, { fill: okHex(corFn(item), cor), r: 2.5 });
      y += 24;
    }
    y += 6;
  };

  barras("Por tipo", rep.porTipo, (x) => x.total, (x) => x.color);
  barras("Por calendário", rep.porCal, (x) => x.total, (x) => x.cor);

  if (rep.remedios.length) {
    secao("Remédios e adesão");
    for (const m of rep.remedios) {
      cabe(28);
      const sub = [m.quem, m.dose, m.horarios.join(", ")].filter(Boolean).join(" · ");
      const st = `${m.tomadas}/${m.previstas} (${m.pct}%)`;
      pdf.text(M, y + 10, cleanTxt(m.nome), { size: 10, bold: true, color: "#151922" });
      pdf.text(M + W, y + 10, st, { size: 9.5, bold: true, color: m.pct >= 80 ? "#2E7D32" : "#C62828", align: "right" });
      if (sub) pdf.text(M, y + 21, cleanTxt(sub), { size: 8.5, color: "#667085" });
      y += sub ? 28 : 18;
    }
    y += 6;
  }

  if (rep.rotinas.length) {
    secao("Rotinas e manutenções");
    for (const rt of rep.rotinas.slice(0, 30)) {
      cabe(22);
      const tag = rt.tipo === "manutencao" ? "Manutenção" : "Rotina";
      const sub = [tag, rt.quem, rt.comodos.join(", ")].filter(Boolean).join(" · ");
      const st = `${rt.feitas}/${rt.previstas} (${rt.pct}%)`;
      pdf.text(M, y + 9, cleanTxt(rt.nome), { size: 9.5, bold: true, color: "#151922" });
      pdf.text(M + W, y + 9, st, { size: 9, bold: true, color: "#151922", align: "right" });
      if (sub) pdf.text(M, y + 19, cleanTxt(sub), { size: 8, color: "#667085" });
      y += sub ? 25 : 16;
    }
    y += 6;
  }

  if (rep.compromissos.length) {
    secao(`Compromissos (${rep.compromissosTotal})`);
    for (const c of rep.compromissos) {
      const linha = `${c.dataBr} · ${c.hora} - ${cleanTxt(c.resumo)}${c.calendario ? ` (${cleanTxt(c.calendario)})` : ""}`;
      const lines = wrap(linha, W, 9.2);
      cabe(lines.length * 13 + 4);
      for (const ln of lines) {
        pdf.text(M, y + 9, ln, { size: 9.2, color: "#1F2937" });
        y += 13;
      }
      y += 2;
    }
    y += 6;
  }

  if (rep.pontos.length) {
    secao("Pontos e recompensas");
    for (const p of rep.pontos) {
      cabe(18);
      const v = `${p.pontos} pts`;
      pdf.text(M, y + 10, cleanTxt(p.nome), { size: 10, bold: true, color: "#151922" });
      pdf.text(M + W, y + 10, v, { size: 10, bold: true, color: cor, align: "right" });
      y += 18;
    }
  }

  // Rodapé em todas as páginas
  const totalPags = pdf.pages.length;
  pdf.pages.forEach((pg, idx) => {
    pdf.ops = pg;
    pdf.line(M, 812, M + W, 812, { color: "#E2E6EC", width: 0.6 });
    pdf.text(M, 825, "CorrerIA Code · CronologIA", { size: 8.5, color: "#667085" });
    pdf.text(M + W, 825, `Página ${idx + 1} de ${totalPags}`, { size: 8.5, color: "#667085", align: "right" });
  });

  return pdf.build();
}
