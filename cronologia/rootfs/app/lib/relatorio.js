// 1.176.0: Estatísticas de Gráficos, dados do Relatório e gerador de PDF do CronologIA.
import { parseKind, occurrenceKey, foldText, namesOf, periodPassed, afterStuck, milhar } from "./kinds.js";
import { graficosDoHistorico, resumoDosDias, acertado, somaDosDias, somaDias, diaDaMarca, deOutraVez, voltou, foraDoDia, DIAS_MARCAS } from "./historico.js";
import { contaDe, restoDe, cartoesDoResumo, letrasDaSemana, semanasDasDoses, datasDoTopo, estadoDoDia, diasEsquecidos, umMuitos, cartoesDoRelatorio, SEM_CARTOES } from "./relatorio-textos.js";
import { coresDosNomes } from "./cores.js";
import { dizQuem, dizQuemFaz } from "./reveza.js";
import { Pdf, wrap, textWidth } from "./pdf.js";

const DAY_MS = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const MES_INTEIRO = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export const PALETTE_HEX = {
  vermelho: "#FF5A4F", coral: "#FF8A65", laranja: "#FFA23E", ouro: "#F2C14E", verde: "#8BD45F", menta: "#4ED3A6",
  turquesa: "#3CCBDA", azul: "#62B5FF", indigo: "#8F9BFF", lilas: "#B99BFF", rosa: "#FF77A9", grafite: "#9CA3AF",
};

const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const brOf = (ymd) => (/^\d{4}-\d{2}-\d{2}$/.test(ymd || "") ? `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}` : String(ymd || ""));
const parseYmd = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const okHex = (c, fb = "#62B5FF") => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : fb);
// Os ícones da tela no PDF (Lucide, o desenho por dentro do <svg>).
export const IC = {
  "calendar-days": '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  "calendar-range": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M16 2v3"/><path d="M3 9h18"/><path d="M8 2v3"/><path d="M17 13h-6"/><path d="M13 17H7"/><path d="M7 13h.01"/><path d="M17 17h.01"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  "door-open": '<path d="M11 20H2"/><path d="M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"/><path d="M11 4H8a2 2 0 0 0-2 2v14"/><path d="M14 12h.01"/><path d="M22 20h-3"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  "spray-can": '<path d="M3 3h.01"/><path d="M7 5h.01"/><path d="M11 7h.01"/><path d="M3 7h.01"/><path d="M7 9h.01"/><path d="M3 11h.01"/><rect width="4" height="4" x="15" y="5"/><path d="m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2"/><path d="m13 14 8-2"/><path d="m13 19 8-2"/>',
  "chart-column": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  trophy: '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>',
};
// A cor do app clarinha, o fundo do quadrado do ícone (como na tela).
export const mixWhite = (hex, k) => {
  const c = okHex(hex);
  return "#" + [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * k).toString(16).padStart(2, "0")).join("");
};
const cleanTxt = (s) => String(s || "").replace(/(?![©®™])\p{Extended_Pictographic}|[\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu, "").replace(/\s+/g, " ").trim();

/** Resolve o período pedido em datas [startYmd, endYmd] inclusivas e rótulo legível. semana: o dia em que ela começa. */
export function rangeFromKey(periodo = "30d", now = new Date(), { inicio = "", fim = "", semana = 1 } = {}) {
  const hoje = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let s = addDays(hoje, -29);
  let e = hoje;
  let label = "Últimos 30 dias";
  if (periodo === "7d") {
    s = addDays(hoje, -6);
    label = "Últimos 7 dias";
  } else if (periodo === "semana") {
    const off = (hoje.getDay() - semana + 7) % 7;
    s = addDays(hoje, -off);
    e = addDays(s, 6);
    label = "Esta semana";
  } else if (periodo === "mes") {
    s = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    e = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    label = `${MES_INTEIRO[hoje.getMonth()]} de ${hoje.getFullYear()}`;
  } else if (periodo === "mes-passado") {
    s = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    e = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
    label = `${MES_INTEIRO[s.getMonth()]} de ${s.getFullYear()}`;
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

function timeLabel(ev) {
  if (ev.all_day || /^\d{4}-\d{2}-\d{2}$/.test(String(ev.start || ""))) return "Dia inteiro";
  const m = /T(\d{2}:\d{2})/.exec(String(ev.start || ""));
  return m ? m[1] : "";
}

/** O raio da CorrerIA Code (o do Sobre), num quadro de 24. */
const RAIO = [[13, 2], [3, 14], [12, 14], [11, 22], [21, 10], [12, 10]];

/** O quadrado de cantos redondos inclinado (o fundo do raio), em pontos para o pdf.path. */
function quadradoInclinado(cx, cy, s, r, graus) {
  const a = (graus * Math.PI) / 180;
  const h = s / 2 - r;
  const pts = [];
  for (const [ox, oy, ini] of [[h, h, 0], [-h, h, 90], [-h, -h, 180], [h, -h, 270]]) {
    for (let k = 0; k <= 6; k++) {
      const t = ((ini + k * 15) * Math.PI) / 180;
      pts.push([ox + r * Math.cos(t), oy + r * Math.sin(t)]);
    }
  }
  return pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
}

/** When an event ends, in ms (an all-day one: the midnight of its end day, local time). */
function fimMs(ev) {
  const fim = String(ev.end || ev.start || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(fim)) {
    const d = parseYmd(fim);
    // sem o fim, o dia todo vai até a meia-noite seguinte
    return d.getTime() + (ev.end ? 0 : 86400000);
  }
  const t = Date.parse(fim);
  return Number.isFinite(t) ? t : Infinity;
}

/** «até o dia 31», «até 05/01» ou, com o período acabando hoje, «hoje»: até quando vai o que falta dele (1.221.0). */
const ateQuando = (fim, hoje) => (fim <= hoje ? "hoje" : fim.slice(0, 7) === hoje.slice(0, 7) ? `até o dia ${Number(fim.slice(8, 10))}` : `até ${brOf(fim).slice(0, 5)}`);
const ehYmd = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const pctDe = (n, de) => (de ? Math.round((n / de) * 100) : null);

/**
 * 1.221.0 (o relatório do mês contava como não feito o que ainda não chegou): a dose, a rotina ou a manutenção sem marcação
 * já venceu? A de outro dia, quando o dia passou; a dose de hoje, com a hora e a tolerância dela passadas (late, o
 * «atrasado» do Agora); a rotina de hoje, com o período do dia dela passado (o número vermelho do Agora).
 */
function venceu(ev, parsed, { agora, hoje, late }) {
  const ymd = String(ev.start).slice(0, 10);
  if (ymd !== hoje) return ymd < hoje;
  if (parsed.kind === "remedio") return /T/.test(String(ev.start)) && agora >= Date.parse(ev.start) + late * 60000;
  return parsed.kind === "rotina" && !!parsed.period && periodPassed(parsed.period, new Date(agora));
}

/**
 * Calcula todos os dados para Gráficos e Relatório do CronologIA (a tela, o Relatório e o PDF usam os mesmos).
 *
 * 1.221.0: as porcentagens contam até agora, e o que falta do período vem à parte (porVir; periodo.ate diz até quando); a
 * pulada não conta em nada, como no Agora, nem a rotina num dia que não conta (foraDoDia: ferias e feriados); a rotina que
 * volta depois de feita e a manutenção contam pela marcação delas (o evento já mudou de data); e as marcações ficam 120
 * dias: antes delas (o corte), as rotinas e os remédios do Resumo vêm do histórico, e cada linha conta do corte em diante
 * (periodo.listas). As notas dizem desde quando o Resumo conta e o calendário que não respondeu (semResposta: as marcações
 * dele não contam sozinhas).
 * late: com quantos minutos a dose fica atrasada (o settings().atraso); ocultos: os calendários que o relatório não lê (saem
 * também dos gráficos do histórico); pessoas: [{name, cor}], a cor de cada uma; semana: o dia em que ela começa.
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
  agora = Date.now(),
  historico = null,
  hoje = "",
  ix = null,
  late = 30,
  ocultos = [],
  pessoas = [],
  semana = 1,
  ferias = null,
  feriados = true,
}) {
  const scopedCals = calId ? calendars.filter((c) => c.entity_id === calId) : calendars;
  const lidos = scopedCals.filter((c) => !c.semResposta);
  const dia0 = hoje || ymdOf(new Date(agora));
  const corte = somaDias(dia0, 1 - DIAS_MARCAS);
  const noPeriodo = (d) => ehYmd(d) && (!startYmd || d >= startYmd) && (!endYmd || d <= endYmd);

  // 1.194.0 (o dono: «Gostei de todas as sugestões, faça todas»): sem Por calendário, Por dia da semana e Por período do
  // dia, que só contavam; os gráficos que dizem se vai bem ou mal vêm do histórico (lib/historico.js). 1.195.0: sem Por
  // tipo e Por cômodo, que também só contavam (no lugar, as Rotinas atrasadas por cômodo: atrasadasPorComodo)
  let eventosTotal = 0;
  const medMap = new Map();
  const rotMap = new Map();
  // 1.179.0 (o dono: "compromisso deve ser igual o modelo de cima de percentual de realizados/concluídos"): um compromisso
  // por nome e calendário, com quantas vezes ele já aconteceu (o fim antes de agora) e quantas ainda vêm no período
  const compMap = new Map();
  let eventosRealizados = 0;

  let total = 0;
  const rot = { feitos: 0, de: 0, porVir: 0 }; // as rotinas e as manutenções
  const med = { feitos: 0, de: 0, porVir: 0 }; // as doses
  // 1.232.0 (CR-R02): a rotina que reveza diz de quem é a vez agora
  const quemFaz = (cal, ev, k) => dizQuemFaz(ix && ix.vezes, cal, ev, k);
  const linhaRot = (kind, nome, quem, comodos) => {
    const rKey = `${kind}|${foldText(nome)}`;
    if (!rotMap.has(rKey)) rotMap.set(rKey, { nome: nome || "Rotina", tipo: kind, quem: quem || "", feitos: 0, de: 0, porVir: 0, comodos: new Set() });
    const row = rotMap.get(rKey);
    for (const c of comodos) row.comodos.add(c);
    return row;
  };
  const conta = (feito, valendo, ...linhas) => {
    for (const x of linhas) {
      if (!valendo) x.porVir += 1;
      else x.de += 1;
      if (feito) x.feitos += 1;
    }
  };

  // 1.220.1: a cópia antiga de uma rotina que ficou no calendário não é uma vez que faltou fazer
  const copias = new Set((ix && ix.copias) || []);
  const vistas = new Set();
  for (const cal of scopedCals) {
    const hex = okHex(PALETTE_HEX[cal.color] || cal.color, "#62B5FF");
    const calNome = cal.name || cal.entity_id;

    for (const ev of cal.events || []) {
      const ymd = String(ev.start || "").slice(0, 10);
      if (!noPeriodo(ymd)) continue;

      const parsed = parseKind(ev.description);
      const kind = parsed ? parsed.kind : "evento";
      const key = occurrenceKey(cal.entity_id, ev);
      const outra = deOutraVez(key, checks[key], ymd);
      const chk = outra ? null : checks[key];
      if (!chk && (copias.has(key) || (outra && afterStuck(ev, parsed)))) continue;

      total += 1;

      if (kind === "evento") {
        eventosTotal += 1;
        const feitoEv = fimMs(ev) <= agora;
        if (feitoEv) eventosRealizados += 1;
        const cKey = `${cal.entity_id}|${foldText(ev.summary)}`;
        if (!compMap.has(cKey)) {
          compMap.set(cKey, { nome: ev.summary || "(Sem título)", calendario: calNome, cor: hex, local: ev.location || "", realizados: 0, total: 0, primeiro: ymd, ultimo: ymd, hora: timeLabel(ev) });
        }
        const cRow = compMap.get(cKey);
        cRow.total += 1;
        if (feitoEv) cRow.realizados += 1;
        if (ymd < cRow.primeiro) [cRow.primeiro, cRow.hora] = [ymd, timeLabel(ev)];
        if (ymd > cRow.ultimo) cRow.ultimo = ymd;
        if (!cRow.local && ev.location) cRow.local = ev.location;
        continue;
      }
      if (kind !== "remedio" && kind !== "rotina" && kind !== "manutencao") continue;

      if (!outra) vistas.add(key);
      if ((chk && chk.skipped) || (!chk && foraDoDia(parsed, ymd, { ferias, feriados })) || ymd < corte) continue;
      const feito = !!chk;
      const valendo = feito || venceu(ev, parsed, { agora, hoje: dia0, late });

      if (kind === "remedio") {
        const mKey = `${foldText(ev.summary)}|${foldText(parsed.who)}|${foldText(parsed.dose)}`;
        if (!medMap.has(mKey)) {
          medMap.set(mKey, { nome: ev.summary || "Remédio", quem: parsed.who || calNome, dose: parsed.dose || "", feitos: 0, de: 0, porVir: 0, horarios: new Set() });
        }
        const mRow = medMap.get(mKey);
        conta(feito, valendo, med, mRow);
        const tl = timeLabel(ev);
        if (tl && tl !== "Dia inteiro") mRow.horarios.add(tl);
      } else conta(feito, valendo, rot, linhaRot(kind, ev.summary, quemFaz(cal.entity_id, ev, parsed), namesOf(parsed.rooms, parsed.room)));
    }
  }

  // 1.221.0: o que mudou de data ao ficar pronto (a rotina que volta depois de feita, a manutenção) conta pela marcação, uma
  // vez: no dia em que vencia ou, se ele é de antes do período, no dia em que foi feito
  const daqui = new Set(lidos.map((c) => c.entity_id));
  const feitaFora = (kind, cal, uid, nome) => {
    // (o próprio evento; o recriado noutro calendário, pelo nome)
    const l = ((ix && ix.catalog) || []).filter((x) => x.kind === kind && x.cal === cal);
    const c = l.find((x) => x.uid === uid) || l.find((x) => foldText(x.summary) === foldText(nome)) || {};
    total += 1;
    conta(true, true, rot, linhaRot(kind, nome, dizQuem(c), namesOf(c.rooms, c.room)));
  };
  const jaContei = new Set();
  for (const [key, chk] of Object.entries(checks)) {
    const m = chk && chk.moved;
    if (!m || chk.skipped || (chk.kind !== "rotina" && chk.kind !== "manutencao") || !daqui.has(m.cal)) continue;
    jaContei.add(`${m.cal}|${m.uid}|${m.day}`).add(`${m.cal}|${foldText(m.summary)}|${m.day}`);
    const vencia = diaDaMarca(key, chk);
    const dia = noPeriodo(vencia) ? vencia : m.day;
    if (vistas.has(key) || voltou(chk, vistas) || !noPeriodo(dia) || dia < corte) continue;
    feitaFora(chk.kind, m.cal, m.uid, m.summary);
  }
  // a manutenção feita antes da 1.221.0 não tem marcação: contam os dias do «Feito em» dela
  for (const m of (ix && ix.maint) || []) {
    if (!daqui.has(m.cal) || m.repeating) continue;
    for (const d of m.history || []) {
      if (!noPeriodo(d) || d < corte || d > dia0 || jaContei.has(`${m.cal}|${m.uid}|${d}`) || jaContei.has(`${m.cal}|${foldText(m.summary)}|${d}`)) continue;
      feitaFora("manutencao", m.cal, m.uid, m.summary);
    }
  }

  // 1.221.0 (um remédio tomado todo dia dava 61% no Último ano): os dias de antes das marcações, pelo histórico
  const fora = new Set(ocultos);
  let desde = "";
  if (ehYmd(startYmd) && startYmd < corte) {
    const vespera = somaDias(corte, -1);
    const antes = historico ? somaDosDias(historico, { de: startYmd, ate: endYmd < vespera ? endYmd : vespera, cal: calId, fora }) : { e: 0, f: 0, d: { t: 0, a: 0, p: 0 }, desde: "" };
    rot.de += antes.e;
    rot.feitos += antes.f;
    med.de += antes.d.t + antes.d.a + antes.d.p;
    med.feitos += antes.d.t + antes.d.a;
    const primeiro = antes.desde || corte;
    if (primeiro > startYmd) desde = primeiro;
  }
  const semMarcas = !!desde && desde > endYmd; // nenhum dia do período tem marcação nem histórico
  const mudos = scopedCals.filter((c) => c.semResposta).map((c) => c.name || c.entity_id);
  const notas = [
    semMarcas ? "O app não tem as marcas das rotinas e dos remédios desse período." : desde ? `Rotinas e remédios contam desde ${brOf(desde)}: antes disso, o app não tem as marcas.` : "",
    mudos.length ? `${mudos.join(", ")}: ${mudos.length === 1 ? "o calendário não respondeu e ficou de fora" : "os calendários não responderam e ficaram de fora"}.` : "",
  ].filter(Boolean);
  const listas = ehYmd(startYmd) && startYmd < corte && !(endYmd < corte) ? brOf(corte) : "";

  const compromissos = [...compMap.values()]
    .map((c) => ({
      nome: c.nome,
      calendario: c.calendario,
      cor: c.cor,
      local: c.local,
      realizados: c.realizados,
      total: c.total,
      porVir: c.total - c.realizados,
      pct: pctDe(c.realizados, c.realizados),
      // uma vez: o dia e a hora; mais vezes: de quando a quando
      quando: c.total === 1 ? `${brOf(c.primeiro).slice(0, 5)} · ${c.hora}` : `de ${brOf(c.primeiro).slice(0, 5)} a ${brOf(c.ultimo).slice(0, 5)}`,
      primeiro: c.primeiro,
    }))
    .sort((a, b) => b.total - a.total || a.primeiro.localeCompare(b.primeiro) || a.nome.localeCompare(b.nome, "pt-BR"));

  // o que só vem mais para a frente no período fica no fim
  const remedios = [...medMap.values()]
    .map((m) => ({
      nome: m.nome,
      quem: m.quem,
      dose: m.dose,
      tomadas: m.feitos,
      previstas: m.de,
      porVir: m.porVir,
      pct: pctDe(m.feitos, m.de),
      horarios: [...m.horarios].sort(),
    }))
    .sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101) || b.previstas - a.previstas || a.nome.localeCompare(b.nome, "pt-BR"));

  const rotinas = [...rotMap.values()]
    .map((r) => ({
      nome: r.nome,
      tipo: r.tipo,
      quem: r.quem,
      feitas: r.feitos,
      previstas: r.de,
      porVir: r.porVir,
      pct: pctDe(r.feitos, r.de),
      comodos: [...r.comodos],
    }))
    .sort((a, b) => b.previstas - a.previstas || b.porVir - a.porVir || a.nome.localeCompare(b.nome, "pt-BR"));

  // Recompensas / pontos no período: o dia (na hora da casa) e quem, como o placar guarda (o addPoints do store.js: at, who)
  const pontosPorPessoa = new Map();
  const demeritosMap = new Map();
  let pontosTotal = 0;
  let demeritosTotal = 0;
  if (scoreOn && score && Array.isArray(score.entries)) {
    for (const e of score.entries) {
      if (!noPeriodo(ymdOf(new Date(e.at)))) continue;
      const pts = Number(e.points) || 0;
      const who = e.who || "Sem nome";
      pontosPorPessoa.set(who, (pontosPorPessoa.get(who) || 0) + pts);
      pontosTotal += pts;
      if (pts < 0) {
        demeritosTotal += 1;
        const titulo = e.title || "Demérito";
        demeritosMap.set(titulo, (demeritosMap.get(titulo) || 0) + 1);
      }
    }
  }
  const pontos = [...pontosPorPessoa.entries()].map(([nome, pts]) => ({ nome, pontos: pts })).sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR"));
  const pontosFrase = fraseDosPontos(pontos);
  const demeritos = [...demeritosMap.entries()].map(([nome, vezes]) => ({ nome, vezes })).sort((a, b) => b.vezes - a.vezes).slice(0, 6);

  // os gráficos do histórico, com os dias do período acertados pelas marcações de agora (a rotina de ontem marcada hoje)
  let graficos = {};
  if (historico) {
    const de = startYmd > corte ? startYmd : corte;
    const ontem = somaDias(dia0, -1);
    const h = acertado(historico, resumoDosDias({ calendars: lidos, checks, desde: de, ate: endYmd < ontem ? endYmd : ontem, late, ferias, feriados, copias: [...copias] }));
    graficos = graficosDoHistorico(h, { inicio: startYmd, fim: endYmd, cal: calId, hoje: dia0, fora });
  }
  // FA-X09: a cor de cada pessoa, a mesma de Mais › Família
  const comCor = [...(graficos.quemFaz ? graficos.quemFaz.pessoas : []), ...pontos];
  const cores = coresDosNomes([...new Set(comCor.map((p) => p.nome))], pessoas);
  for (const p of comCor) p.cor = cores.get(p.nome);

  return {
    periodo: { startYmd, endYmd, startBr: brOf(startYmd), endBr: brOf(endYmd), dias, semana, ate: ehYmd(endYmd) ? ateQuando(endYmd, dia0) : "", listas },
    notas,
    resumo: {
      total,
      mediaDia: Math.round((total / Math.max(1, dias)) * 10) / 10,
      eventos: eventosTotal,
      eventosRealizados,
      eventosPorVir: eventosTotal - eventosRealizados,
      eventosPct: pctDe(eventosRealizados, eventosRealizados),
      rotinasTotal: rot.de,
      rotinasFeitas: rot.feitos,
      rotinasPorVir: rot.porVir,
      rotinasPct: pctDe(rot.feitos, rot.de),
      remediosTotal: med.de,
      remediosTomados: med.feitos,
      remediosPorVir: med.porVir,
      remediosPct: pctDe(med.feitos, med.de),
      semMarcas,
      pontosTotal,
      demeritosTotal,
    },
    atrasadas: ix ? atrasadasPorComodo(ix, { cals: scopedCals.map((c) => c.entity_id), agora }) : null,
    remedios,
    rotinas,
    compromissos: compromissos.slice(0, 120),
    compromissosTotal: eventosTotal,
    pontos,
    pontosFrase,
    demeritos,
    ...graficos,
  };
}

/** Os cômodos de uma rotina ou manutenção do índice. A rotina que volta N dias depois não traz: valem os da descrição. */
export function salasDe(x) {
  const k = parseKind(x.description) || {};
  return namesOf(x.rooms && x.rooms.length ? x.rooms : k.rooms, x.room || k.room);
}

/** As rotinas atrasadas (de ontem, de dias ou do período que já passou) e as manutenções vencidas. 1.242.0: o dia da diarista também usa. */
export function atrasadasDaCasa(ix, agora = Date.now()) {
  const now = new Date(agora);
  return [
    ...(ix.routines || []).filter((r) => !r.done && (!!r.yesterday || r.late > 0 || (!!r.period && periodPassed(r.period, now)))),
    ...(ix.maint || []).filter((m) => m.state === "vencida"),
  ];
}

/**
 * 1.195.0 (o dono, sobre os gráficos: «gráficos que realmente importam, que tragam coisas boas ou ruins»; «pode fazer o 1,
 * 2, 3, 4, 5, 6»): Rotinas atrasadas por cômodo, no lugar do Por cômodo, que só contava. Do índice de agora (ix), dos
 * calendários do relatório (cals): as rotinas atrasadas (de ontem, de dias ou do período que já passou: o anel vermelho do
 * Agora, o routineLate) e as manutenções vencidas, por cômodo (a de dois cômodos conta nos dois; sem cômodo, no fim), com
 * a frase que diz por onde começar. Nas férias, a casa descansa. null: nenhuma rotina ou manutenção desses calendários tem
 * cômodo (sem cômodos, o gráfico não aparece, como o Agrupar por Cômodo de Mais › Rotinas).
 */
export function atrasadasPorComodo(ix, { cals = null, agora = Date.now() } = {}) {
  const daqui = (x) => (x.kind === "rotina" || x.kind === "manutencao") && (!cals || cals.includes(x.cal));
  if (!(ix.catalog || []).some((c) => daqui(c) && namesOf(c.rooms, c.room).length)) return null;
  if (ix.away) return { frase: "Férias: as rotinas da casa estão paradas.", sinal: "neutro", comodos: [], total: 0 };
  const late = atrasadasDaCasa(ix, agora).filter(daqui);
  const por = new Map();
  for (const x of late) {
    const nomes = salasDe(x);
    for (const nome of nomes.length ? nomes : [""]) {
      if (!por.has(nome)) por.set(nome, { nome: nome || "Sem cômodo", sem: !nome, rotinas: 0, manutencoes: 0, total: 0 });
      const c = por.get(nome);
      c[x.kind === "manutencao" ? "manutencoes" : "rotinas"] += 1;
      c.total += 1;
    }
  }
  const comodos = [...por.values()].sort((a, b) => a.sem - b.sem || b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR")).slice(0, 8);
  const n = late.length;
  const atrasadas = (k) => `${k} ${k === 1 ? "atrasada" : "atrasadas"}`;
  const top = comodos[0];
  let frase;
  if (!n) frase = { frase: "Nenhuma rotina ou manutenção atrasada.", sinal: "bom" };
  else if (top.sem) frase = { frase: `${atrasadas(n)}, nenhuma com cômodo: veja no Agora.`, sinal: "ruim" };
  else frase = { frase: `${top.nome}: ${top.total === n ? atrasadas(n) : `${top.total} de ${atrasadas(n)}`}. Comece por lá, no Agora.`, sinal: "ruim" };
  return { ...frase, comodos, total: n };
}

/** 1.194.0: a frase dos Pontos por pessoa: quem está na frente, a disputa apertada, ou quem ficou negativo. */
export function fraseDosPontos(pontos) {
  if (!pontos.length) return { frase: "Ninguém fez pontos no período.", sinal: "neutro" };
  const neg = pontos.filter((p) => p.pontos < 0);
  if (neg.length) return { frase: `${neg[0].nome} ficou negativo (${milhar(neg[0].pontos)}): os deméritos pesaram mais que o feito.`, sinal: "ruim" };
  if (pontos.length === 1) return { frase: `Só ${pontos[0].nome} fez pontos: ${milhar(pontos[0].pontos)}.`, sinal: "neutro" };
  const [a, b] = pontos;
  if (a.pontos - b.pontos <= Math.max(5, Math.round(a.pontos * 0.1))) return { frase: `Disputa apertada: ${a.nome} com ${milhar(a.pontos)} e ${b.nome} com ${milhar(b.pontos)}.`, sinal: "bom" };
  return { frase: `${a.nome} está na frente, com ${milhar(a.pontos)} pontos; ${b.nome} tem ${milhar(b.pontos)}.`, sinal: "neutro" };
}

/** O dia e a hora em que o PDF saiu: «26/12/2026 às 15:04». */
export const quandoSaiu = (now) => `${brOf(ymdOf(now))} às ${pad(now.getHours())}:${pad(now.getMinutes())}`;

/** O cabeçalho dos PDFs daqui (o Relatório e, 1.236.0, a folha do médico): 74 de altura, e o texto começa 90 abaixo do y. */
export function cabecalhoPdf(pdf, { M, W, y, cor, titulo, meta }) {
  // 1.179.0 (o dono: "relatório fora do padrão igual os outros apps, faltou a parte do 'cabeçalho' bonitinho"): o
  // cabeçalho dos apps (o do ResolvIA): a faixa na cor do app, Cronolog**IA** · agenda da família, o título e, embaixo,
  // o período, a contagem e quando
  pdf.rect(M, y, W, 74, { fill: "#F7F8FA", stroke: "#E2E6EC", width: 0.8, r: 10 });
  pdf.rect(M, y, 6, 74, { fill: cor, r: 3 });
  // 1.222.0 (FA-X26): o ícone do app no alto, como no ResolvIA
  const u = 44 / 32;
  const P = (px, py) => [M + 16 + px * u, y + 15 + py * u];
  pdf.path([P(8, 6), P(24, 6), P(29, 11), P(29, 23.5), P(22.5, 30), P(8, 30), P(3, 25), P(3, 11)], { fill: cor, close: true });
  pdf.path([P(22.5, 30), P(22.5, 25.4), P(24.4, 23.5), P(29, 23.5)], { fill: "#a9b0ba", close: true });
  for (const py of [15.2, 19.8, 24.4]) for (const px of [6.6, 11.6, 16.6, 21.6]) if (py < 24 || px < 20) pdf.rect(...P(px, py), 3.6 * u, 3.2 * u, { fill: px === 16.6 && py === 19.8 ? "#10262b" : "#ffffff" });
  for (const px of [11, 21]) pdf.line(...P(px, 2.8), ...P(px, 9.2), { color: "#151922", width: 2.2 * u, cap: 1 });
  const tx0 = M + 72;
  const wm = textWidth("Cronolog", 12, true);
  pdf.text(tx0, y + 18, "Cronolog", { size: 12, bold: true, color: "#151922" });
  pdf.text(tx0 + wm, y + 18, "IA", { size: 12, bold: true, color: cor });
  pdf.text(tx0 + wm + textWidth("IA", 12, true), y + 18, "  ·  agenda da família", { size: 9.5, color: "#667085" });
  pdf.text(tx0, y + 42, cleanTxt(titulo), { size: 19, bold: true, color: "#151922" });
  pdf.text(tx0, y + 60, cleanTxt(meta.join(" · ")), { size: 9.5, color: "#667085" });
}

/** O pé de cada página dos PDFs daqui. */
export function rodapePdf(pdf, { M, W, cor }) {
  // 1.179.0 (o dono: "e o rodapé do relatório tá fora do padrão"): no pé de cada página, a marca da CorrerIA Code como no
  // Sobre (o raio no quadrado inclinado na cor do app, Correr**IA** Code, DESENVOLVIMENTO DE SOFTWARES), no meio, e o número
  // da página à direita, com mais de uma; o mesmo pé do ResolvIA
  const totalPags = pdf.pages.length;
  const oque = "DESENVOLVIMENTO DE SOFTWARES";
  const nomeW = textWidth("CorrerIA Code", 10.5, true);
  const blocoW = 16 + 8 + Math.max(nomeW, textWidth(oque, 6, true, 0.9));
  pdf.pages.forEach((pg, idx) => {
    pdf.ops = pg;
    const fy = pdf.H - 34;
    pdf.line(M, fy - 16, M + W, fy - 16, { color: "#E2E6EC", width: 0.6 });
    const bx = pdf.W / 2 - blocoW / 2;
    pdf.path(quadradoInclinado(bx + 8, fy + 1, 16, 4, -8), { fill: cor, close: true });
    const ang = (-8 * Math.PI) / 180;
    pdf.path(
      RAIO.map(([zx, zy]) => [(zx - 12) * 0.46, (zy - 12) * 0.46]).map(([zx, zy]) => [bx + 8 + zx * Math.cos(ang) - zy * Math.sin(ang), fy + 1 + zx * Math.sin(ang) + zy * Math.cos(ang)]),
      { fill: "#1a1210", close: true },
    );
    const tx = bx + 24;
    pdf.text(tx, fy, "Correr", { size: 10.5, bold: true, color: "#151922" });
    pdf.text(tx + textWidth("Correr", 10.5, true), fy, "IA", { size: 10.5, bold: true, color: cor });
    pdf.text(tx + textWidth("CorrerIA", 10.5, true), fy, " Code", { size: 10.5, bold: true, color: "#151922" });
    pdf.text(tx, fy + 9, oque, { size: 6, bold: true, color: "#667085", spacing: 0.9 });
    if (totalPags > 1) pdf.text(M + W, fy + 4, `página ${idx + 1} de ${totalPags}`, { size: 8, color: "#667085", align: "right" });
  });
}

/** Gera o PDF A4 do relatório do CronologIA (zero dependências, usando pdf.js). cartoes (1.230.0): os ids dos que aparecem, na
 *  ordem da Ordem dos cartões da tela (cartoesDoRelatorio). */
export function cronologiaReportPdf(rep, { periodLabel = "", calLabel = "", accent = "#62B5FF", now = new Date(), cartoes = cartoesDoRelatorio() } = {}) {
  const cor = okHex(accent, "#62B5FF");
  const pdf = new Pdf({ title: "Relatório CronologIA", producer: "CronologIA" });
  const M = 42;
  const W = 595.28 - 2 * M;
  const BOTTOM = 780; // 1.179.0: o pé de cada página com a marca da CorrerIA Code
  let y = M;

  const novaPagina = () => {
    pdf.addPage();
    y = M;
    pdf.text(M, y + 10, "Relatório · CronologIA", { size: 9, color: "#667085" });
    y += 26;
  };
  const cabe = (h) => {
    if (y + h > BOTTOM) novaPagina();
  };

  // 1.202.0 (o dono: "deve se chamar Relatório só.")
  const meta = [periodLabel || `${rep.periodo.startBr} a ${rep.periodo.endBr}`, calLabel, umMuitos(rep.resumo.total, "registro", "registros"), quandoSaiu(now)].filter(Boolean);
  cabecalhoPdf(pdf, { M, W, y, cor, titulo: "Relatório", meta });
  y += 90;

  const r = rep.resumo;
  const claro = mixWhite(cor, 0.16);
  const nota = (texto) => {
    const linhas = wrap(cleanTxt(texto), W, 9.5, false);
    cabe(linhas.length * 13 + 7);
    linhas.forEach((l, i) => pdf.text(M, y + 4 + i * 13, l, { size: 9.5, color: "#667085" }));
    y += linhas.length * 13 + 7;
  };
  // o que vale para o período inteiro: o calendário que não respondeu, desde quando conta e (1.195.0) que não há nada nele
  const notas = () => {
    (rep.notas || []).forEach(nota);
    if (r.total) return;
    cabe(22);
    pdf.text(M, y + 4, "Nada registrado nesse período.", { size: 10, color: "#667085" });
    y += 22;
  };

  // corpo: a altura do que vem logo depois da frase (uma linha ou o gráfico): o título nunca fica sozinho no pé da página
  const secao = (titulo, ic, corpo = 25) => {
    cabe(72 + corpo);
    y += 4;
    pdf.iconBox(M, y, 18, IC[ic], { color: cor, fill: claro });
    pdf.text(M + 25, y + 13, cleanTxt(titulo), { size: 12.5, bold: true, color: "#151922" });
    pdf.line(M, y + 23, M + W, y + 23, { color: "#E2E6EC", width: 0.7 });
    y += 33;
  };

  // 1.195.0: as barras de uma lista ({nome, sub, total, valor, cor}; o sub em cinza depois do nome): as pessoas, cada uma na
  // cor dela (1.221.0, FA-X09), e as Rotinas atrasadas por cômodo
  const barras = (lista) => {
    const mx = Math.max(1, ...lista.map((x) => x.total));
    for (const item of lista) {
      cabe(24);
      pdf.text(M, y + 9, cleanTxt(item.nome), { size: 9.5, bold: true, color: "#151922" });
      if (item.sub) pdf.text(M + textWidth(cleanTxt(item.nome), 9.5, true) + 8, y + 9, cleanTxt(item.sub), { size: 8.5, color: "#667085" });
      pdf.text(M + W, y + 9, item.valor || String(item.total), { size: 9.5, bold: true, color: "#151922", align: "right" });
      pdf.rect(M, y + 13, W, 5, { fill: "#EEF1F6", r: 2.5 });
      if (item.total) pdf.rect(M, y + 13, Math.max(4, Math.round((item.total / mx) * W)), 5, { fill: item.cor, r: 2.5 });
      y += 24;
    }
  };

  // 1.194.0: a frase de cada gráfico (o ponto na cor do sinal), e os três do histórico, iguais aos da tela
  const SINAL_COR = { bom: "#2E9D6F", ruim: "#E5484D", neutro: "#98A2B3" };
  const frase = (x) => {
    if (!x || !x.frase) return;
    const linhas = wrap(cleanTxt(x.frase), W - 14, 9.5, false);
    cabe(linhas.length * 13 + 6);
    pdf.rect(M, y + 3, 7, 7, { fill: SINAL_COR[x.sinal] || SINAL_COR.neutro, r: 3.5 });
    linhas.forEach((l, i) => pdf.text(M + 14, y + 10 + i * 13, l, { size: 9.5, color: "#151922" }));
    y += linhas.length * 13 + 8;
  };
  const rotMan = (x) => [x.rotinas ? `${x.rotinas} ${x.rotinas === 1 ? "rotina" : "rotinas"}` : "", x.manutencoes ? `${x.manutencoes} ${x.manutencoes === 1 ? "manutenção" : "manutenções"}` : ""].filter(Boolean).join(" · ");
  // uma linha das três listas: o nome e a conta (1.221.0: até agora; o que falta do período vai embaixo, com os detalhes)
  const linhaDe = (nome, detalhes, conta, corConta = "#151922") => {
    cabe(26);
    const curto = wrap(cleanTxt(nome), W - textWidth(conta, 9, true) - 12, 9.5, true)[0];
    pdf.text(M, y + 9, curto, { size: 9.5, bold: true, color: "#151922" });
    pdf.text(M + W, y + 9, conta, { size: 9, bold: true, color: corConta, align: "right" });
    const sub = detalhes.filter(Boolean).join(" · ");
    if (sub) pdf.text(M, y + 19, wrap(cleanTxt(sub), W, 8, false)[0], { size: 8, color: "#667085" });
    y += sub ? 25 : 16;
  };
  const { ate, listas } = rep.periodo;
  const desdeQuando = () => {
    if (!listas) return;
    pdf.text(M, y + 4, `Desde ${listas}.`, { size: 8.5, color: "#667085" });
    y += 14;
  };

  // 1.230.0 (a Ordem dos cartões do Relatório): cada cartão da tela, com o id dela; false: não há o que mostrar no período
  const cartao = {
    // os mesmos quatro da tela (1.221.0: cartoesDoResumo), com a conta e o que falta do período em duas linhas; o primeiro do PDF,
    // sem título
    resumo() {
      if (cartoes[0] !== "resumo") secao("Resumo", "chart-column", 92);
      const kw = (W - 24) / 4;
      cartoesDoResumo(r, rep.periodo).forEach((c, i) => {
        const x = M + i * (kw + 8);
        pdf.rect(x, y, kw, 76, { fill: "#FFFFFF", stroke: "#E2E6EC", width: 0.7, r: 8 });
        pdf.iconBox(x + 10, y + 9, 17, IC[c.ic], { color: cor, fill: claro });
        pdf.text(x + 33, y + 21, c.nome, { size: 8.5, color: "#667085" });
        pdf.text(x + 10, y + 46, c.valor, { size: 16, bold: true, color: "#151922" });
        c.linhas.forEach((l, k) => pdf.text(x + 10, y + 58 + k * 10, cleanTxt(l), { size: 8, color: "#667085" }));
      });
      y += 92;
      notas();
      return true;
    },
    quem() {
      if (!rep.quemFaz) return false;
      const q = rep.quemFaz;
      secao("Quem faz o quê", "users");
      frase(q);
      if (!q.ainda && q.pessoas.length) {
        barras(q.pessoas.map((p) => ({ nome: p.nome, sub: rotMan(p), total: p.total, valor: p.pct != null ? `${p.total} (${p.pct}%)` : "", cor: PALETTE_HEX[p.cor] })));
        if (q.serie.length > 1) {
          cabe(96);
          const soma = (b) => Object.values(b.valores).reduce((s, n) => s + n, 0);
          const mxc = Math.max(1, ...q.serie.map(soma));
          const cw = W / q.serie.length;
          const H = 64;
          q.serie.forEach((b, i) => {
            const x = M + i * cw + cw * 0.2;
            let base = y + 12 + H;
            for (const p of q.pessoas) {
              const v = b.valores[p.nome] || 0;
              if (!v) continue;
              const hh = (v / mxc) * H;
              pdf.rect(x, base - hh, cw * 0.6, hh, { fill: PALETTE_HEX[p.cor] });
              base -= hh;
            }
            if (soma(b)) pdf.text(x + cw * 0.3, base - 3, String(soma(b)), { size: 7.5, bold: true, color: "#151922", align: "center" });
            pdf.text(x + cw * 0.3, y + 12 + H + 11, b.rotulo, { size: 7, color: "#667085", align: "center" });
          });
          y += H + 30;
        }
      }
      y += 6;
      return true;
    },
    doses() {
      if (!rep.doses || !(rep.doses.total || rep.doses.ainda)) return false;
      const d = rep.doses;
      secao("Doses de remédio", "pill", d.ainda ? 0 : 172);
      frase(d);
      if (!d.ainda) {
        // 1.221.0: os dias da semana à esquerda (na ordem da opção Semana), as datas em cima, um traço na esquecida e, embaixo,
        // que dias foram
        const semanas = semanasDasDoses(d.dias, rep.periodo.semana);
        const x0 = M + 12;
        const lado = Math.min(14, (W - 12 - (semanas.length - 1) * 2) / semanas.length);
        const passo = lado + 2;
        cabe(7 * passo + 60);
        const COR = { ok: "#4ED3A6", atraso: "#FFA23E", esquecida: "#FF5A4F", nada: "#EEF1F6", sem: "#F7F8FA" };
        const quadrado = (x, yy, s, est) => {
          pdf.rect(x, yy, s, s, { fill: COR[est], r: 2 });
          if (est === "esquecida") pdf.line(x + s * 0.22, yy + s / 2, x + s * 0.78, yy + s / 2, { color: "#FFFFFF", width: s * 0.16 });
        };
        datasDoTopo(semanas).forEach((t, i) => {
          if (t) pdf.text(i ? x0 + i * passo + lado : x0, y + 6, t, { size: 7.5, color: "#667085", align: i ? "right" : "left" });
        });
        y += 11;
        letrasDaSemana(rep.periodo.semana).forEach((l, i) => pdf.text(M + 4, y + i * passo + lado / 2 + 2.4, l, { size: Math.min(7, lado), color: "#667085", align: "center" }));
        semanas.forEach((s, i) => s.forEach((c, k) => c && quadrado(x0 + i * passo, y + k * passo, lado, estadoDoDia(c))));
        y += 7 * passo + 8;
        let lx = M;
        for (const [k, t] of [["ok", "No horário"], ["atraso", "Com atraso"], ["esquecida", "Esquecida"]]) {
          quadrado(lx, y, 8, k);
          pdf.text(lx + 12, y + 7, t, { size: 8.5, color: "#667085" });
          lx += 12 + textWidth(t, 8.5, false) + 16;
        }
        y += 18;
        const quais = diasEsquecidos(d.dias);
        if (quais) for (const l of wrap(quais, W, 9, false)) {
          cabe(13);
          pdf.text(M, y + 6, l, { size: 9, color: "#667085" });
          y += 13;
        }
      }
      y += 6;
      return true;
    },
    mensal() {
      if (!rep.mensal) return false;
      const m = rep.mensal;
      secao("Feito × esperado por mês", "chart-column", m.ainda ? 0 : 110);
      frase(m);
      if (!m.ainda && m.meses.length) {
        cabe(110);
        const cw = W / m.meses.length;
        const H = 64;
        m.meses.forEach((x, i) => {
          const x0 = M + i * cw + cw * 0.18;
          const bw = cw * 0.3;
          pdf.rect(x0, y + 14, bw, H, { fill: "#EEF1F6", r: 2 });
          pdf.rect(x0 + bw + 2, y + 14, bw, H, { fill: "#EEF1F6", r: 2 });
          if (x.pct) pdf.rect(x0, y + 14 + H - (x.pct / 100) * H, bw, (x.pct / 100) * H, { fill: cor, r: 2 });
          if (x.dosesPct) pdf.rect(x0 + bw + 2, y + 14 + H - (x.dosesPct / 100) * H, bw, (x.dosesPct / 100) * H, { fill: "#4ED3A6", r: 2 });
          pdf.text(x0 + bw + 1, y + 9, x.pct == null ? "-" : `${x.pct}%`, { size: 7.5, bold: true, color: "#151922", align: "center" });
          pdf.text(x0 + bw + 1, y + 14 + H + 11, x.rotulo, { size: 7.5, color: "#667085", align: "center" });
        });
        y += H + 32;
        let lx = M;
        for (const [c, t] of [[cor, "Rotinas e manutenções"], ["#4ED3A6", "Remédios tomados"]]) {
          pdf.rect(lx, y, 8, 8, { fill: c, r: 2 });
          pdf.text(lx + 12, y + 7, t, { size: 8.5, color: "#667085" });
          lx += 12 + textWidth(t, 8.5, false) + 16;
        }
        y += 18;
      }
      y += 6;
      return true;
    },
    pontos() {
      if (!rep.pontos.length) return false;
      secao("Pontos por pessoa", "trophy");
      frase(rep.pontosFrase);
      barras(rep.pontos.map((p) => ({ nome: p.nome, total: Math.max(0, p.pontos), valor: `${milhar(p.pontos)} ${Math.abs(p.pontos) === 1 ? "ponto" : "pontos"}`, cor: PALETTE_HEX[p.cor] })));
      y += 6;
      return true;
    },
    // 1.195.0: Rotinas atrasadas por cômodo, no lugar do Por tipo (só contava): a frase e as barras em vermelho, iguais à tela
    atrasadas() {
      if (!rep.atrasadas) return false;
      secao("Rotinas atrasadas por cômodo", "door-open");
      frase(rep.atrasadas);
      barras(rep.atrasadas.comodos.map((c) => ({ nome: c.nome, sub: rotMan(c), total: c.total, cor: "#E5484D" })));
      y += 6;
      return true;
    },
    eventos() {
      if (!rep.compromissos.length) return false;
      // 1.179.0: como as rotinas, quantas vezes já aconteceu
      secao("Compromissos", "calendar-days");
      for (const c of rep.compromissos) linhaDe(c.nome, [c.calendario, c.quando, c.local, restoDe(c.realizados, c.porVir, ate)], contaDe(c.realizados, c.realizados, c.pct, c.porVir, "realizados"), c.pct == null ? "#667085" : "#151922");
      y += 6;
      return true;
    },
    rotinas() {
      if (!rep.rotinas.length) return false;
      secao("Rotinas e manutenções", "repeat");
      desdeQuando();
      for (const rt of rep.rotinas.slice(0, 30)) linhaDe(rt.nome, [rt.tipo === "manutencao" ? "Manutenção" : "Rotina", rt.quem, rt.comodos.join(", "), restoDe(rt.previstas, rt.porVir, ate)], contaDe(rt.feitas, rt.previstas, rt.pct, rt.porVir), rt.pct == null ? "#667085" : "#151922");
      y += 6;
      return true;
    },
    remedios() {
      if (!rep.remedios.length) return false;
      secao("Remédios", "pill");
      desdeQuando();
      for (const m of rep.remedios) linhaDe(m.nome, [m.quem, m.dose, m.horarios.join(", "), restoDe(m.previstas, m.porVir, ate)], contaDe(m.tomadas, m.previstas, m.pct, m.porVir, "tomadas"), m.pct == null ? "#667085" : m.pct >= 80 ? "#2E7D32" : "#C62828");
      y += 6;
      return true;
    },
  };
  if (!cartoes.includes("resumo")) notas();
  if (!cartoes.filter((id) => cartao[id]()).length && r.total) nota(SEM_CARTOES);

  rodapePdf(pdf, { M, W, cor });
  return pdf.build();
}
