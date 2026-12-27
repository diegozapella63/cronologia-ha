// Modelos (remédio, conta a pagar, rotina da casa, manutenção) on the screens:
// the Agora panels, the forms, the event sheet facts, the bills of the GerencIA
// app and the "Avisos" settings. Mixed into <cronologia-app>.
import { html, svg, nothing, unsafeSVG, repeat } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { buildDescription, parseMoney, formatMoney, everyLabel, UNITS, addEvery, mesmoDiaDepois, foldText, namesOf, PERIODS, periodInfo, periodOfHour, periodRank, periodPassed, afterStuck, outraVez, personCalendar, CADA_MAX, MAX_REVEZA, cadaDaRegra, rruleDe, vezSeguinte, ondeDe, parseKind } from "../../cronologia/rootfs/app/lib/kinds.js";
import { noDiaCerto, fimDoMes, noFimDoMes } from "../../cronologia/rootfs/app/lib/repeticao.js";
import { fimDaJanela, dataDaJanela, regraDaJanela, noMesDaConta, noMesLinha } from "./fimdomes.js"; // 1.231.0 (CR-R41)
import { diaSemFrase } from "./titulo-data.js";
import { feitaTexto, puladaTexto, JANELA } from "../../cronologia/rootfs/app/lib/esquecidas.js";
import { corMenosUsada } from "../../cronologia/rootfs/app/lib/cores.js";
import { dizQuem, idDaVez, vezNoDia } from "../../cronologia/rootfs/app/lib/reveza.js";
import { toEvent } from "./events.js";
import { placeTags, roomsShown } from "./place-tags.js";
import { timeField } from "./whenpick.js";
import { datePickField, otherLabel } from "./datepick.js";
import { renderCalendar, monthOf } from "./calendar.js";
import { offFold } from "./offfold.js";
import { altoFechado, temTudo } from "./busca.js";
import { colorPicker } from "./look.js";
import { outroBotao, outroLinha, outroNaHora, outroFecha, quanto, faixa, vale } from "./outro.js";
import { PALETTE, colorVars, nearestColor, colorById, plural, clip, soNumero, cap, ymd, hm, fromYmd, startOfDay, addDays, dayDiff, isoLocal, dayLabel, dateShort, rruleLabel, freqOf, abriuNaVez, diaDaSerie, noMesCurto, naoDeu, WEEKDAYS, WEEKDAYS_SHORT, MONTHS_SHORT } from "./util.js";
import { calLabel, emCal, calOpcoes, corCal, corPessoa } from "./donos.js";
import { perfilOpts, PERFIL_LABEL } from "./medinfo-ui.js";

const CAT_AGRUPAR = "cronologia-rotinas-agrupar"; // 1.116.0: Mais › Rotinas › Agrupar por (o aparelho lembra)
const CAT_AGRUPAR_FECHADO = "cronologia-rotinas-agrupar-fechado";
const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

export const KIND_UI = {
  "": { label: "Evento", icon: "calendar" },
  evento: { label: "Evento", icon: "calendar", verb: "Feito", done: "feito" },
  tarefa: { label: "Tarefa", icon: "list-checks", verb: "Concluir", done: "concluída" },
  remedio: { label: "Remédio", icon: "pill", verb: "Tomei", done: "tomado" },
  conta: { label: "Conta", icon: "receipt", verb: "Paguei", done: "paga" },
  rotina: { label: "Rotina", icon: "spray-can", verb: "Feito", done: "feito" },
  manutencao: { label: "Manutenção", icon: "wrench", verb: "Feito", done: "feita" },
};

// 1.228.0: o que sai no OdisseIA (só para ler): o nome e o ícone de cada tipo
const SAI_UI = { serie: ["tv", "Episódio"], filme: ["clapperboard", "Estreia do filme"], jogo: ["gamepad-2", "Lançamento do jogo"] };
export const saiNome = (x) => `${SAI_UI[x.tipo][1]}${x.episodio ? ` ${x.episodio}` : ""}`;

// 1.114.0: the plural of each type (Alterar 3 rotinas, Apagar 2 manutenções)
const KIND_PLURAL = { remedio: "remédios", conta: "contas", rotina: "rotinas", manutencao: "manutenções" };

const WD_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const WD_LETTER = ["D", "S", "T", "Q", "Q", "S", "S"];
// 1.201.0 (PADROES.md, «Todo botão com texto tem o ícone»): o ícone de cada frequência e de cada duração
export const FREQ_IC = { diario: "repeat", alternado: "repeat", semana: "calendar-days", intervalo: "repeat", mensal: "calendar", depois: "circle-check", uma: "x" };
export const DUR_IC = { sempre: "repeat", dias: "hourglass", ate: "calendar" };
const DOSE_PRESETS = [
  ["1x ao dia", ["08:00"]],
  ["2x", ["08:00", "20:00"]],
  ["3x", ["08:00", "14:00", "20:00"]],
  ["De 8 em 8 h", ["06:00", "14:00", "22:00"]],
];
const EVERY_PRESETS = [
  { n: 1, unit: "meses" },
  { n: 3, unit: "meses" },
  { n: 6, unit: "meses" },
  { n: 1, unit: "anos" },
];
const utcStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();
const lateLabel = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);

function dueLabel(due, now, paid) {
  const d = dayDiff(fromYmd(due), now);
  if (paid) return "paga";
  if (d < -1) return `venceu há ${d * -1} dias`;
  if (d === -1) return "venceu ontem";
  if (d === 0) return "vence hoje";
  if (d === 1) return "vence amanhã";
  return `vence em ${d} dias`;
}

/** 1.180.0: o dia em que vou pagar a conta do GerencIA, ao lado do vencimento («pagar hoje», «pagar amanhã», «pagar sex»). */
export function pagarTxt(plan, now) {
  if (!plan) return "";
  const d = dayDiff(fromYmd(plan), now);
  return d <= 0 ? "pagar hoje" : d === 1 ? "pagar amanhã" : `pagar ${dayLabel(fromYmd(plan), now, { long: false, cap: false })}`;
}

/**
 * The button of a dose: "Tomei" only for whoever takes it (me, on their own app); for someone else or a pet,
 * "Tomado", and in the sheet (long) "Aurora tomou".
 */
export function doseVerb(who, me, long = false) {
  if (who && me && foldText(who) === foldText(me)) return "Tomei";
  return long && who ? `${who} tomou` : "Tomado";
}

/** Where a maintenance is done, as words: its equipments ("Ar-condicionado, Geladeira") or its rooms. */
export function placeText(m) {
  const equips = namesOf(m.equips, m.equip);
  return equips.length ? equips.join(", ") : namesOf(m.rooms, m.room).join(", ");
}

function maintLabel(m, now) {
  if (m.days < -1) return `venceu há ${-m.days} dias`;
  if (m.days === -1) return "venceu ontem";
  if (m.days === 0) return "é hoje";
  if (m.days === 1) return "amanhã";
  if (m.days <= 60) return `em ${m.days} dias`;
  return `em ${dateShort(fromYmd(m.due), now)}`;
}

/** rrule -> how the form shows it. */
/** Second line of a routine that comes back N days after done ("atrasada há 2 dias · volta 2 dias depois"). */
export function afterSub(r, now) {
  if (r.done && r.done.part) return partSub(r);
  if (r.done) return `${r.done.skipped ? "pulada" : `feito${r.done.frac ? ` ${Math.round(r.done.frac * 100)}%` : ""} por ${r.done.by || "alguém"}`} · volta ${r.next ? dayLabel(fromYmd(r.next), now, { long: false, cap: false }) : `em ${everyLabel(r.after)}`}`;
  const per = periodInfo(r.period);
  const when = r.late > 0 ? (r.late === 1 ? "venceu ontem" : `atrasada há ${r.late} dias`) : r.time || (per ? per.when : "hoje");
  return [when, r.part ? partLeftText(r) : "", dizQuem(r), `volta ${everyLabel(r.after)} depois`].filter(Boolean).join(" · ");
}

/** Feito em parte (1.91.0): the points still to get of a routine (all of them, when nothing was done). */
export const partLeft = (r) => Math.max(0, (r.points || 0) - ((r.part && r.part.points) || 0));

/** The points a done routine gave: a part (its share), the rest (what was left) or all. */
export const donePoints = (r) => (r.done && r.done.part ? Math.round((r.points || 0) * r.done.part.frac) : r.done && r.done.frac ? Math.round((r.points || 0) * r.done.frac) : r.done && r.done.parts ? Math.max(0, (r.points || 0) - r.done.parts.list.reduce((a, p) => a + p.points, 0)) : r.points || 0);

/** Feito em parte (1.91.0): what is left ("falta 50%"). */
const partLeftText = (r) => `falta ${Math.round((1 - r.part.done) * 100)}%`;

/** Done in part today: "50% feito por Ana · o resto amanhã" (all that was done so far). */
function partSub(r) {
  const pct = Math.round(((r.part && r.part.done) || r.done.part.frac) * 100);
  return `${pct}% feito${r.done.by ? ` por ${r.done.by}` : ""} · o resto amanhã`;
}

/** Second line of a routine in today's lists ("de manhã · Davi", "ficou de ontem", "atrasada há 3 dias", "feito por Ana"). */
export function routineSub(r, now) {
  if (r.after) return afterSub(r, now);
  if (r.done && r.done.part) return partSub(r);
  const per = periodInfo(r.period);
  return [r.yesterday ? "ficou de ontem" : r.late > 0 ? `atrasada há ${r.late} dias` : r.time || (per && !r.done ? per.when : ""), !r.done && r.part ? partLeftText(r) : "", r.done ? (r.done.skipped ? "pulada" : `feito${r.done.frac ? ` ${Math.round(r.done.frac * 100)}%` : ""}${r.done.by ? ` por ${r.done.by}` : ""}`) : dizQuem(r)].filter(Boolean).join(" · ") || "hoje";
}

/** The part of the day of a routine: the one chosen, or the one of its time. */
export const periodOf = (r) => r.period || (r.time ? periodOfHour(Number(String(r.time).slice(0, 2))) : "");

/**
 * Late: from an earlier day (1.167.0, o dono: "se ficou de ontem porque não está como atrasado?": also the one that was
 * left from yesterday), or its part of the day has passed (the morning one, in the afternoon).
 */
/** Progress ring (0..1): o anel dos Remédios de hoje; 1.180.0 (o dono: "isso vale para todos esses cards que tem
 * quantidade X de X"), também no `_panelHead` com o `anel`. */
export const anel = (p, tone, label = null, inner = null) => {
  const r = 15;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, p || 0));
  return html`<span class="ring2 ${tone}">
    <svg class="rg" viewBox="0 0 36 36" aria-hidden="true">
      <circle class="r-bg" cx="18" cy="18" r=${r}></circle>
      ${v > 0 ? svg`<circle class="r-fg" cx="18" cy="18" r=${r} stroke-dasharray=${`${(v * c).toFixed(2)} ${c.toFixed(2)}`}></circle>` : nothing}
    </svg>
    ${label != null ? html`<b class=${String(label).length > 5 ? "longo" : ""}>${label}</b>` : inner || nothing}
  </span>`;
};
/** O anel de um cartão que conta: «3/5», verde com tudo feito, vermelho com algo atrasado. */
export const anelDe = (feitos, total, atrasado = false) => anel(total ? feitos / total : 1, atrasado ? "bad" : feitos >= total ? "ok" : "acc", `${feitos}/${total}`);
export const routineLate = (r, now) => !r.done && (!!r.yesterday || r.late > 0 || (!!r.period && periodPassed(r.period, now)));
/**
 * 1.204.0 (o dono: "mostrar no agora ao lado dele direito igual dom resolvia a quantidade em vermelho indicando quantos
 * itens precisam de atenação (rempediso atresados, contas a pagar, rotinas atrasadas)"):
 * remédios atrasados + contas a pagar (vencidas, de hoje ou marcadas para pagar hoje) + rotinas atrasadas (e manutenções
 * vencidas, fora das férias). 1.232.0: e o remédio que acaba em 5 dias ou menos, até entrar na lista de compras.
 */
export function agoraAtencao({ meds = [], acabando = [], bills = [], routines = [], maint = [], away = false, now = new Date() } = {}) {
  const hoje = ymd(startOfDay(now));
  const rem = meds.filter((m) => !m.taken && m.state === "atrasado").length;
  const contas = bills.filter((b) => !b.paid && (b.overdue || b.due <= hoje || b.plan === hoje)).length;
  const rot = away ? 0 : routines.filter((r) => !r.done && routineLate(r, now)).length;
  const man = away ? 0 : maint.filter((m) => m.state === "vencida").length;
  return rem + acabando.filter((e) => !e.na_lista).length + contas + rot + man;
}
/** 1.167.0: how late, to sort the late ones: 2 from an earlier day (left from yesterday too), 1 only the part of the day. */
export const routineLateRank = (r, now) => (!routineLate(r, now) ? 0 : r.yesterday || r.late > 0 ? 2 : 1);

/**
 * Today's list in the order of the day: what is for the part of the day we are in first, then what
 * was for earlier (still to do), what is for any time, and what is for later (keeps the order otherwise).
 */
export const byPeriod = (list, now, of = periodOf) =>
  list
    .map((r, i) => [periodRank(of(r), now), i, r])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map((x) => x[2]);

// 1.219.0 (o Outro das frequências): o tempo que a pessoa escreve, conferido ao salvar
const cadaCerto = (e, max, oQue) => {
  if (!vale(e, max)) throw new Error(`${oQue}: ${faixa(e, max).toLowerCase()}`);
  return { n: Number(e.n), unit: e.unit };
};
const freqDaUnidade = (unit) => freqOf(rruleDe({ n: 1, unit }));
const diasDaRegra = (byday) => (byday.length ? `;BYDAY=${byday.toSorted().map((d) => WD_CODES[d]).join(",")}` : "");
/** O que a janela diz da repetição: igual ao de quando abriu, a regra da agenda fica como estava. */
const daRepeticao = (f) => JSON.stringify([f.freq, f.interval, f.intervalU, f.byday, f.dur, f.until, f.days, f.repeat, f.cada, f.date, f.allDay, f.noMes]);
// o Avisar de novo se não tomar: as prontas e o Outro (de 1 minuto a 12 horas)
const LATE_PRONTAS = [[0, "Não"], [15, "15 min"], [30, "30 min"], [60, "1 hora"]];
const LATE_MAX = { minutos: 720, horas: 12 };
const emHoras = (min) => (min >= 60 && min % 60 === 0 ? { n: min / 60, unit: "horas" } : { n: min, unit: "minutos" });
// a conta que vai para o GerencIA se repete em meses inteiros (1 ano são 12)
const CADA_CONTA = { meses: CADA_MAX.meses, anos: CADA_MAX.anos };
// a manutenção aceita o que o lib/kinds.js lê do calendário (até três algarismos)
const EVERY_MAX = { dias: 999, semanas: 999, meses: 999, anos: 99 };
// o Mostrar na tela inicial da manutenção, em dias antes da data
const WARN_PRONTAS = [1, 3, 7, 15, 30];
const WARN_MAX = { dias: 365 };

export function rruleToForm(rrule, start) {
  const p = Object.fromEntries(String(rrule || "").replace(/^RRULE:/, "").split(";").filter(Boolean).map((x) => x.split("=")));
  const out = { freq: "uma", byday: [start.getDay()], interval: 3, intervalU: "dias", dur: "sempre", until: ymd(addDays(start, 30)), days: 7, noMes: fimDoMes(rrule) || "dia" };
  // 1.219.0: o «a cada N» de qualquer unidade (antes, o de 2 semanas ou de 3 meses se perdia ao editar)
  const { n, unit } = cadaDaRegra(rrule) || {};
  const cada = { freq: "intervalo", interval: n, intervalU: unit };
  if (unit === "dias") Object.assign(out, n === 1 ? { freq: "diario" } : n === 2 ? { freq: "alternado" } : cada);
  else if (unit === "semanas") Object.assign(out, n === 1 ? { freq: "semana" } : cada, { byday: p.BYDAY ? p.BYDAY.split(",").map((c) => WD_CODES.indexOf(c.slice(-2))).filter((x) => x >= 0) : [start.getDay()] });
  else if (unit === "meses") Object.assign(out, n === 1 ? { freq: "mensal" } : cada);
  else if (unit === "anos") Object.assign(out, cada);
  const u = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(p.UNTIL || "");
  if (u) {
    const d = u[7] ? new Date(Date.UTC(+u[1], +u[2] - 1, +u[3], +u[4], +u[5], +u[6])) : new Date(+u[1], +u[2] - 1, +u[3]);
    Object.assign(out, { dur: "ate", until: ymd(d) });
  }
  return out;
}

// 1.230.0 (CR-R45): os três exemplos da lista vazia das Rotinas, um de cada tipo; o Adicionar abre com isto, para conferir e salvar
const EXEMPLOS = [
  { kind: "rotina", title: "Tirar o lixo", freq: "semana", byday: [1, 3, 5] },
  { kind: "manutencao", title: "Trocar o filtro", every: { n: 6, unit: "meses" } },
  { kind: "remedio", title: "Vitamina D", freq: "diario", times: ["08:00"] },
];

export const ModelsMixin = (Base) =>
  class extends Base {
    // ------------------------------------------------------------ data

    _ix() {
      return this._home || { meds: [], routines: [], bills: [], maint: [], checks: {}, people: [], caregivers: [], gerencia: { ligado: false, contas: [] } };
    }

    /**
     * 1.204.0: quantos itens no Agora precisam de atenção (badge vermelho na barra lateral e na barra de baixo). 1.219.0:
     * o cartão que a pessoa escondeu na Ordem dos cartões não conta.
     */
    _agoraAtencao() {
      const ix = this._ix();
      const fora = this._nowHidden ? this._nowHidden() : new Set();
      const de = (card, list) => (fora.has(card) ? [] : list || []);
      return agoraAtencao({
        meds: de("meds", ix.meds),
        acabando: de("meds", this._acabando ? this._acabando() : []),
        bills: de("bills", this._billsList()),
        routines: de("home", ix.routines),
        maint: de("home", ix.maint),
        away: !!(this._awayNow && this._awayNow()),
        now: new Date(this._now),
      });
    }

    /**
     * A routine that comes back N days after done whose event stayed on a day it was already done (its "Feito em" says
     * so; the calendar did not move it): the day done, or "". Shown as done there, as on Agora (1.86.0).
     */
    _afterDoneOn(e) {
      return e && e.kind && e.raw && e.raw.start ? afterStuck(e.raw, e.kind) : "";
    }

    /**
     * 1.160.2 (o dono: "diz que tá feito mas não mostra como feito na tela de trás"): a routine that comes back N days
     * after done, done (or skipped) here, whose event the calendar still shows where it was, unchanged (the same start,
     * its "Feito em" without the day: the calendar of Home Assistant takes a while to show the move). The copy of
     * _movedDoneEvents shows it done on the day it was done; this one leaves, so the list has it once, done.
     */
    _movedStale(e) {
      const k = e && e.kind;
      if (!k || k.kind !== "rotina" || !k.after || e.rrule || !e.raw || !e.raw.start || this._afterDoneOn(e)) return false;
      // 1.220.1: with that day in its "Feito em", the calendar did show the move (done early, it is on the same date again);
      // and the one of the same name of another person is not it
      return Object.values(this._ix().checks || {}).some((c) => {
        const m = c && c.kind !== "manutencao" && c.moved;
        if (!m || m.cal !== e.cal || m.start !== e.raw.start || (k.history || []).includes(m.day)) return false;
        return m.uid === e.uid || (!!m.recreated && m.summary === e.summary && (m.who === undefined || m.who === (k.who || "")) && (m.onde === undefined || m.onde === ondeDe(k)));
      });
    }

    /** 1.220.1: the line of Agora of a routine that comes back N days after done: by its event, or by its name and person (1.222.0: e os cômodos e equipamentos). */
    _linhaDela(e, ok = () => true) {
      const rs = (this._ix().routines || []).filter((x) => x.after && x.cal === e.cal && ok(x));
      const k = e.kind || {};
      return (e.uid && rs.find((x) => x.uid === e.uid)) || rs.find((x) => x.summary === e.summary && (x.reveza ? "" : x.who || "") === (k.who || "") && ondeDe(parseKind(x.description) || {}) === ondeDe(k)) || null;
    }

    /** That routine's Feito: today's (and its key, for Desfazer), or the day of its history; null for any other. */
    _afterDone(e) {
      const day = this._afterDoneOn(e);
      if (!day) return null;
      const r = this._linhaDela(e, (x) => x.done);
      return r ? { chk: r.done, key: r.key } : { chk: { at: null, by: "", day }, key: null };
    }

    /** 1.232.0 (CR-R02): quem faz, numa linha da agenda: a pessoa ou, na rotina que reveza, «vez de Davi» no dia dela (a feita, de quem era). */
    _quemDe(e) {
      const k = e.kind || {};
      if (!k.reveza || k.who) return dizQuem(k);
      const c = this._checkOf(e);
      const feita = !!c && !c.skipped && !c.part;
      return dizQuem({ who: feita ? (c.vez || {}).nome : vezNoDia((this._ix().vezes || {})[idDaVez(e.cal, e)], ymd(e.start)), reveza: k.reveza });
    }

    /**
     * Feito em parte, in the calendar (1.92.0): what was done of a routine so far ({done, points, by}), from Agora's
     * list. One that comes back N days after done is one event that moves: by its name in its calendar, so the day it
     * went to (the rest) shows it too.
     */
    _partOfEvent(e) {
      const k = e && e.kind;
      if (!k || k.kind !== "rotina") return null;
      if (e.movedDone) return (e.movedDone.item && e.movedDone.item.part) || null;
      const r = (this._ix().routines || []).find((x) => x.key === e.key) || (k.after && !e.rrule ? this._linhaDela(e) : null);
      return (r && r.part) || null;
    }

    _checkOf(e) {
      // 1.96.0: the day a routine stuck on the day it was done is due again: as Agora has it (to do, or done today)
      if (e.afterDue) {
        const r = this._linhaDela(e);
        return (r && r.done) || null;
      }
      if (e.gerencia) return e.gerencia.pago ? { at: null, by: "" } : null;
      if (e.odisseia) return null;
      if (e.todo) return e.todo.done ? { at: null, by: "" } : null;
      const c = this._ix().checks[e.key];
      const k = typeof e.kind === "string" ? e : e.kind; // (a line of the catalog says it on itself)
      // 1.220.1: a routine that comes back N days after done, on the same date again (done early): the mark is of the other time
      const outra = c && c.moved && k && k.after && !e.rrule && !this._afterDoneOn(e) && (outraVez(c, this._now) || (k.history || []).includes(c.moved.day));
      if (c && !outra) return c;
      const a = this._afterDone(e);
      return a ? a.chk : null;
    }

    /**
     * Quem cuida (Mais › Avisos) has someone with a phone. The apps look at the person, never at a device: the
     * phones are the ones tied to each person in Home Assistant.
     */
    _careOn() {
      const people = this._ix().people || [];
      const care = (this._app("alerts", null) || {}).caregivers || [];
      return care.some((n) => people.some((p) => p.phone && foldText(p.name) === foldText(n)));
    }

    /** Whose phone gets the alerts of this person: theirs, or the person chosen for one without a phone. */
    _phoneOwner(name) {
      const p = (this._ix().people || []).find((x) => foldText(x.name) === foldText(name));
      return p && p.reach ? (p.phone ? p.name : p.care) : "";
    }

    /** The GerencIA bills as all-day events, for the calendar screens. */
    _gerenciaEvents(start, end) {
      const g = this._home && this._home.gerencia;
      if (!g || !g.ligado || this._app("gerencia_hidden", false)) return [];
      // 1.182.0 (o dono, com o Pagar amanhã: "não deveria sumir do calendário de hoje e aparecer só no de amanhã?"): a conta
      // ainda não paga, com o dia em que vou pagar (o _pagarEm: hoje ou depois), fica nesse dia, não no vencimento
      const hoje = ymd(startOfDay(new Date(this._now)));
      const plano = JSON.stringify(this._app("pagar_em", {}) || {});
      if (!this._gEvCache || this._gEvCache.g !== g || this._gEvCache.plano !== plano || this._gEvCache.hoje !== hoje) {
        this._gEvCache = {
          g,
          plano,
          hoje,
          list: (g.contas || []).map((c) => {
            const s = fromYmd((!c.pago && this._pagarEm(c.id, hoje)) || c.vencimento);
            return { key: `gerencia|${c.id}`, cal: "gerencia", uid: null, rid: null, rrule: null, summary: c.descricao, description: "", location: "", allDay: true, start: s, end: addDays(s, 1), raw: {}, kind: { kind: "conta", value: c.valor }, gerencia: c };
          }),
        };
      }
      return this._gEvCache.list.filter((e) => e.start < end && e.end > start);
    }

    /** 1.228.0: what comes out on the OdisseIA (an episode, a film, a game), as all-day events, only to read. */
    _odisseiaEvents(start, end) {
      const o = this._home && this._home.odisseia;
      if (!o || !o.ligado) return [];
      if (!this._oEvCache || this._oEvCache.o !== o) {
        this._oEvCache = {
          o,
          list: (o.saem || []).map((x) => {
            const s = fromYmd(x.dia);
            return { key: `odisseia|${x.id}|${x.dia}`, cal: "odisseia", uid: null, rid: null, rrule: null, summary: x.titulo, description: "", location: "", allDay: true, start: s, end: addDays(s, 1), raw: {}, odisseia: x };
          }),
        };
      }
      return this._oEvCache.list.filter((e) => e.start < end && e.end > start);
    }

    /**
     * Routines that come back N days after being done: Feito moves the event to its next date,
     * so the day it was done would lose it. The calendar keeps each one there, done (from the
     * check, which has the day, the name and the time it had); a skipped one, on the day it was due.
     * 1.220.1 (o dono, com o print do dia 15: "clico em feito no … e não mostra como feito"): one done late
     * shows done on the day it was due too, whose list had it to do; before, it only left that day.
     */
    _movedDoneEvents(start, end) {
      const ix = this._ix();
      const today = ymd(new Date(this._now));
      const out = [];
      for (const [key, c] of Object.entries(ix.checks || {})) {
        const m = c && c.kind !== "manutencao" && c.moved;
        if (!m || !m.day) continue;
        // 1.220.1: done in part, and more of it on that same day: one line, the last one
        if (c.part && Object.values(ix.checks).some((x) => (x.part || x.parts) && x.moved && x.moved.cal === m.cal && x.moved.summary === m.summary && (x.moved.uid === m.uid || (m.recreated && x.moved.who === m.who && x.moved.onde === m.onde)) && x.moved.day === m.day && Date.parse(x.at) > Date.parse(c.at))) continue;
        const due = m.due || (m.start ? (/T/.test(m.start) ? ymd(new Date(m.start)) : String(m.start).slice(0, 10)) : m.day);
        // Pular: on the day it was due (skipped from yesterday to today, today has it to do, once); so does a copy left behind
        const days = c.skipped || m.copy ? [due] : !c.part && due < m.day ? [due, m.day] : [m.day];
        const r = m.day === today ? (ix.routines || []).find((x) => x.key === key) : null;
        const summary = (r && r.summary) || m.summary;
        if (!summary) continue;
        for (const day of days) {
          const d = fromYmd(day);
          if (!(d < end && addDays(d, 1) > start)) continue;
          let s = d;
          let e = addDays(d, 1);
          let allDay = true;
          if (/T/.test(m.start || "")) {
            const os = new Date(m.start);
            const oe = new Date(m.end || m.start);
            s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), os.getHours(), os.getMinutes());
            e = new Date(s.getTime() + Math.max(15 * 60000, oe - os || 0));
            allDay = false;
          }
          out.push({ key, cal: m.cal, uid: null, rid: null, rrule: null, summary, description: "", location: "", allDay, start: s, end: e, raw: {}, kind: { kind: "rotina", points: (r && r.points) || 0, who: (r && r.who) || m.who || "", ...(r && r.reveza ? { reveza: r.reveza } : {}) }, movedDone: { item: r, by: c.by || "", day: c.skipped ? day : m.day, ...(m.onde === undefined ? {} : { onde: m.onde }) } });
        }
      }
      return out;
    }

    /**
     * 1.96.0: a routine that comes back N days after done whose event stayed on the day it was done (the calendar did not
     * move it, 1.86.0) is due N days after that day: Agora counts it from there ("venceu ontem"), so the calendar shows
     * it on that day too, to do (the event keeps showing it done on the day it was done). byQuery(from, to): the events.
     */
    _afterDueEvents(start, end, byQuery) {
      return byQuery(addDays(start, -62), end).map((e) => this._noDiaQueVence(e)).filter((e) => e && startOfDay(e.start) < end && addDays(startOfDay(e.start), 1) > start);
    }

    /** That event on the day it is due again; null for any other. */
    _noDiaQueVence(e) {
      const doneOn = this._afterDoneOn(e);
      if (!doneOn) return null;
      const due = startOfDay(addEvery(fromYmd(doneOn), e.kind.after));
      const s = e.allDay ? due : new Date(due.getFullYear(), due.getMonth(), due.getDate(), e.start.getHours(), e.start.getMinutes());
      return { ...e, start: s, end: e.allDay ? addDays(due, 1) : new Date(s.getTime() + Math.max(0, e.end - e.start)), afterDue: true };
    }

    /** Bills of the Agora panel: GerencIA ones and the #conta events, late first. */
    _billsList() {
      const ix = this._ix();
      const today = startOfDay(new Date(this._now));
      const t = ymd(today);
      const lim = ymd(addDays(today, 8));
      const back = ymd(addDays(today, -1));
      const out = [];
      for (const c of (ix.gerencia && ix.gerencia.contas) || []) {
        const open = !c.pago;
        const paidHere = this._paidNow && this._paidNow.has(c.id);
        if (open ? !(c.atrasada || c.vencimento <= lim) : !paidHere && !(c.vencimento >= back && c.vencimento <= lim)) continue;
        // 1.180.0: o dia em que vou pagar (o Hoje e o Amanhã da ficha), só o de hoje em diante
        const plan = open ? this._pagarEm(c.id, t) : null;
        out.push({ id: c.id, source: "gerencia", title: c.descricao, value: c.valor, due: c.vencimento, paid: !!c.pago, overdue: open && (c.atrasada || c.vencimento < t), sub: c.tipo === "fatura" ? plural(c.itens || 0, "compra", "compras") : c.categoria || "", ...(plan ? { plan } : {}), c });
      }
      for (const b of ix.bills || []) {
        const cal = this._cal(b.cal);
        out.push({ id: b.key, source: "cal", title: b.summary, value: b.value, due: b.due, paid: !!b.paid, overdue: b.overdue, sub: cal ? calLabel(this, cal) : "", item: b });
      }
      return out.sort((a, b) => Number(a.paid) - Number(b.paid) || a.due.localeCompare(b.due) || a.title.localeCompare(b.title, "pt-BR"));
    }

    /** 1.180.0: o dia em que vou pagar a conta do GerencIA (hoje ou depois; o de antes já passou). */
    _pagarEm(id, hoje = ymd(startOfDay(new Date(this._now)))) {
      const dia = (this._app("pagar_em", {}) || {})[id];
      return dia && dia >= hoje ? dia : null;
    }

    /**
     * 1.180.0 (o dono, com a conta do GerencIA: "criar opção para Hoje, Amanhã, para eu poder indicar quando vou pagar";
     * "bem parecido com o que fizemos na parte de rotinas"): guarda o dia aqui (o vencimento no GerencIA fica); o mesmo
     * de novo tira. Os dias que já passaram saem junto. 1.230.0: dia («2026-12-30»), também o escolhido no Outro dia.
     */
    async _pagarQuando(b, dia) {
      const agora = new Date(this._now);
      const hoje = ymd(startOfDay(agora));
      const antes = this._app("pagar_em", {}) || {};
      const mapa = Object.fromEntries(Object.entries(antes).filter(([, d]) => d >= hoje));
      const era = mapa[b.id] || null;
      if (era !== dia) mapa[b.id] = dia;
      else delete mapa[b.id];
      if ((await this._saveAppPrefs({ pagar_em: Object.keys(mapa).length ? mapa : null })) === false) return;
      this._showToast(`${clip(b.title || "", 26)}: ${pagarTxt(mapa[b.id], agora) || "sem dia para pagar"}`, {
        label: "Desfazer",
        run: () => {
          const de = { ...(this._app("pagar_em", {}) || {}) };
          if (era) de[b.id] = era;
          else delete de[b.id];
          return this._saveAppPrefs({ pagar_em: Object.keys(de).length ? de : null });
        },
      });
    }

    _eventOfItem(it) {
      return toEvent(it.cal, { start: it.start, end: it.end, summary: it.summary, description: it.description, location: it.location, uid: it.uid, recurrence_id: it.rid, rrule: it.rrule });
    }

    _openIndexItem(it) {
      const e = this._eventOfItem(it);
      // 1.220.1: to do on Agora, though the calendar left it on the day it was done: on the day it is due, with the Feito
      this._openEvent((it.done === null && this._noDiaQueVence(e)) || e);
    }

    // ------------------------------------------------------------ actions

    async _check(it, kind) {
      if (kind === "remedio") this._medsHold = true;
      try {
        const r = await this.api.setCheck(it.key, true, kind);
        const key = (r && r.key) || it.key; // 1.222.1: a tela podia estar com o dia de antes
        this._haptic("success");
        const ui = KIND_UI[kind];
        this._showToast(`${clip(it.summary, 26)}: ${ui.done}`, { label: "Desfazer", run: () => this.api.setCheck(key, false, kind).catch((err) => this._showToast(err.message)) });
        // 1.193.0 (os Anexos): depois do Paguei, anexar o comprovante? (dá para pular)
        if (kind === "conta" && this._pedirComprovante) this._pedirComprovante(it);
      } catch (err) {
        this._showToast(naoDeu("Não consegui marcar", err));
      }
    }

    /** Pular: not done this time; it leaves the list (or goes to its next date), with no points. */
    async _skip(it, kind = "rotina") {
      try {
        const r = await this.api.skipCheck(it.key);
        this._haptic("light");
        const next = r && r.next ? dayLabel(fromYmd(r.next), new Date(this._now), { long: false, cap: false }) : "";
        this._showToast(`${clip(it.summary, 24)}: ${kind === "remedio" ? "pulado" : "pulada"}${next ? `, volta ${next}` : ""}`, { label: "Desfazer", run: () => this.api.setCheck(it.key, false, kind).catch(() => {}) });
      } catch (err) {
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    /** Amanhã (1.81.0): this time goes to tomorrow, not done, no points; Desfazer puts it back. */
    async _toTomorrow(e, hoje = false) {
      if (this._sheet) await this._closeSheet();
      try {
        // 1.180.0: Fazer hoje numa que a agenda repete leva só esta vez (o rid); 1.181.0: o Amanhã também
        const { rid } = e; // 1.229.0: também na que já foi mudada de dia (o rid sem a regra)
        const r = await (rid ? this.api.toTomorrow(e.cal, e.uid, hoje, rid) : hoje ? this.api.toTomorrow(e.cal, e.uid, true) : this.api.toTomorrow(e.cal, e.uid));
        this._haptic("light");
        this._showToast(`${clip(e.summary, 24)}: fica para ${hoje ? "hoje" : "amanhã"}`, r && r.undo ? { label: "Desfazer", run: () => this.api.maintUndo(e.cal, e.uid).catch((err) => this._showToast(err.message)) } : null);
      } catch (err) {
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    /** 1.181.0: outra vez da mesma série (o cal, o uid, outro rid) cai no dia d: levar esta vez para lá daria duas. */
    _serieNoDia(e, d) {
      const dia = ymd(d);
      return this._store.query(startOfDay(d), addDays(startOfDay(d), 1)).some((x) => x.cal === e.cal && x.uid === e.uid && x.rid !== e.rid && ymd(x.start) === dia);
    }

    async _undoCheck(it, kind) {
      const c = (this._ix().checks || {})[it.key] || {};
      try {
        await this.api.setCheck(it.key, false, kind);
        this._haptic("light");
        // 1.220.1: Refazer puts back what it was: Pular, the part, or done by the same person
        const refaz = () => (c.skipped ? this.api.skipCheck(it.key) : c.part ? this.api.checkPart(it.key, c.part.frac, c.by) : c.by ? this.api.setCheck(it.key, true, kind, c.by, c.frac) : this.api.setCheck(it.key, true, kind));
        this._showToast(`${clip(it.summary, 26)}: desmarcado`, { label: "Refazer", run: () => refaz().catch(() => {}) });
      } catch (err) {
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    /** dia (1.230.0, CR-R47): a conta do GerencIA foi paga num dia que já passou; sem ele, hoje. */
    async _pay(b, dia = "") {
      if (b.source === "cal") return this._check(b.item, "conta");
      try {
        b.busy = true;
        this.requestUpdate();
        await (dia ? this.api.payBill(b.id, 0, dia) : this.api.payBill(b.id));
        (this._paidNow || (this._paidNow = new Set())).add(b.id);
        this._haptic("success");
        const quando = dia ? dayLabel(fromYmd(dia), new Date(this._now), { long: false, cap: false }) : "no GerencIA";
        this._showToast(`${clip(b.title, 26)}: paga ${quando}`, { label: "Desfazer", run: () => this.api.unpayBill(b.id).catch((err) => this._showToast(err.message)) });
      } catch (err) {
        this._showToast(naoDeu("O GerencIA não deu baixa", err));
      }
    }

    async _unpay(b) {
      if (b.source === "cal") return this._undoCheck(b.item, "conta");
      try {
        await this.api.unpayBill(b.id);
        this._showToast(`${clip(b.title, 26)}: volta para a pagar`);
      } catch (err) {
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    async _testAlert(person, mine = false) {
      try {
        await this.api.testAlert(person);
        this._showToast(`Aviso de teste enviado para ${mine ? "o seu celular" : `o celular de ${this._phoneOwner(person) || person}`}. Toque em Tomei no aviso para conferir o botão.`);
      } catch (err) {
        this._showToast(naoDeu("Não consegui enviar o aviso", err));
      }
    }

    _goAlerts() {
      this._go("/mais/avisos").then(() =>
        this.updateComplete.then(() => {
          const el = this.renderRoot.querySelector("#avisos");
          if (el) el.scrollIntoView({ block: "start" });
        }),
      );
    }

    // ------------------------------------------------------------ small pieces

    /** Progress ring (0..1). */
    _ring(p, tone, label = null, inner = null) {
      return anel(p, tone, label, inner);
    }

    /** The icon of the kind before the name; a plain event gets the Evento one (the calendar), like in Novo. */
    _kindIcon(e) {
      const ui = KIND_UI[e.kind ? e.kind.kind : ""] || KIND_UI[""];
      return html`<span class="kind-ic">${icon(e.odisseia ? SAI_UI[e.odisseia.tipo][0] : ui.icon)}</span>`;
    }

    // ------------------------------------------------------------ Agora panels

    _renderMedsPanel() {
      const meds = this._ix().meds || [];
      // 1.232.0: o que está acabando aparece também no dia sem dose nenhuma, com o título dele
      if (!meds.length) return this._acabando().length ? html`<div class="panel meds" id="remedios-hoje">${this._renderAcabando(false)}</div>` : nothing;
      // Pular: a dose skipped on purpose leaves the count of the day (it stays on the list, to undo)
      const live = meds.filter((m) => m.state !== "pulado");
      const taken = live.filter((m) => m.taken).length;
      const late = meds.filter((m) => m.state === "atrasado");
      const groups = [];
      for (const m of meds) {
        const who = m.who || "";
        let g = groups.find((x) => foldText(x.who) === foldText(who));
        if (!g) groups.push((g = { who, list: [], phone: false }));
        g.list.push(m);
        // the bell only when an alert goes to a phone of that person (Avisos on, the medicine with its alert)
        if (m.alert && m.phone) g.phone = true;
      }
      const all = taken === live.length;
      // 1.59.0: what was taken (or skipped) leaves the list, so the card doesn't keep the whole day; whoever has
      // nothing left is one name on a line (✓ took all, the yellow mark with a skipped one); Tomados (n) opens them
      const doneN = meds.filter((m) => m.taken).length;
      // all undone: folded again for the next one taken
      if (!doneN && this._medsDoneN) this._medsDoneOpen = false;
      this._medsDoneN = doneN;
      // Tela cheia (1.89.0): a dose shows from 1 h before its time (the late ones and the ones of now stay); no
      // Tomados (n) and no line about who takes care; 1.93.0: only the doses to take (no "tomou todos"), none: no card
      const full = !!(this._fullOn && this._fullOn());
      const soon = (m) => !full || m.allDay || m.state !== "depois" || new Date(m.start).getTime() - this._now <= 3600000;
      const open = !full && !!this._medsDoneOpen;
      const untaken = (g) => g.list.filter((m) => !m.taken);
      const left = (g) => untaken(g).filter(soon);
      const pet = (who) => (this._ix().people || []).some((p) => p.pet && foldText(p.name) === foldText(who));
      // 1.159.0 (o dono: "tira os indicativos de quem tomou… no tomados já aparece quem tomou";
      // "ao clicar em tomados deve aparecer abaixo dele os tomados e não na parte de cima"): em cima, só o que falta; o
      // Tomados (n) abre, embaixo dele, o que foi tomado (ou pulado), por pessoa
      const shown = groups.filter((g) => left(g).length);
      const tomados = open ? groups.filter((g) => g.list.some((m) => m.taken)) : [];
      if (full && !shown.length) return nothing;
      const whoHead = (g) =>
        groups.length > 1 || g.who
          ? html`<div class="meds-who"><span class="avatar ${g.who ? "pc" : ""}" style=${g.who ? corPessoa(this, g.who) : ""}>${pet(g.who) ? icon("paw-print") : initial(g.who)}</span><b>${g.who || "Sem pessoa"}</b>${g.list.some((m) => m.state !== "pulado") ? html`<small>${g.list.filter((m) => m.state === "tomado").length} de ${g.list.filter((m) => m.state !== "pulado").length}</small>` : nothing}${g.phone ? html`<span class="who-bell" title="Aviso no celular de ${this._phoneOwner(g.who)}">${icon("bell-ring")}</span>` : nothing}</div>`
          : nothing;
      return html`<div class="panel meds ${late.length ? "alert" : ""} ${all ? "all" : ""}" id="remedios-hoje">
        <div class="meds-head">
          <span class="meds-ic">${icon("pill")}</span>
          <div class="meds-tt"><div class="overline">Remédios de hoje</div><b>${all ? (taken ? "Tudo tomado" : "Doses puladas") : `${taken} de ${live.length} ${live.length === 1 ? "tomado" : "tomados"}`}</b></div>
          ${this._ring(live.length ? taken / live.length : 1, late.length ? "bad" : all ? "ok" : "acc", `${taken}/${live.length}`)}
        </div>
        ${late.length
          ? html`<div class="meds-alert" role="alert">${icon("triangle-alert")}<span>${late.length === 1
              ? html`<b>${late[0].summary}</b>${late[0].who ? ` de ${late[0].who}` : ""} está atrasado ${lateLabel(late[0].late_min)}`
              : html`<b>${late.length} doses atrasadas</b>: ${late.map((m) => m.summary).join(", ")}`}</span></div>`
          : nothing}
        ${shown.map((g) => html`${whoHead(g)}${repeat(left(g), (m) => m.key, (m) => this._renderDose(m))}`)}
        ${doneN && !full
          ? html`<button class="add-line done-fold" tabindex="-1" aria-expanded=${open ? "true" : "false"} @click=${() => ((this._medsDoneOpen = !open), this.requestUpdate())}>
              ${icon(open ? "chevron-down" : "chevron-right")}<span>Tomados (${doneN})</span>
            </button>
            ${tomados.length ? html`<div class="meds-tomados">${tomados.map((g) => html`${whoHead(g)}${repeat(g.list.filter((m) => m.taken), (m) => m.key, (m) => this._renderDose(m))}`)}</div>` : nothing}`
          : nothing}
        ${full ? nothing : this._alertsHint(meds)}
        ${this._renderAcabando(true)}
      </div>`;
    }

    _doseVerb(who, long = false) {
      return doseVerb(who, this._me ? this._me() : "", long);
    }

    _renderDose(m) {
      const st = m.state;
      const info = [m.dose ? `Dose: ${m.dose}` : "", st === "tomado" ? `tomou às ${hm(new Date(m.taken.at))}${m.taken.by && foldText(m.taken.by) !== foldText(m.who) ? ` · ${m.taken.by}` : ""}` : st === "pulado" ? "pulado" : st === "atrasado" ? `atrasado ${lateLabel(m.late_min)}` : st === "agora" ? "hora de tomar" : ""].filter(Boolean).join(" · ");
      return html`<div class="dose ${st}">
        <button class="dose-main" @click=${() => this._openIndexItem(m)}>
          <span class="dose-time">${m.time || "dia"}</span>
          <span class="dose-tx"><b>${m.summary}</b>${info ? html`<small>${info}</small>` : nothing}</span>
        </button>
        ${st === "tomado" || st === "pulado"
          ? html`<button class="dose-done ${st === "pulado" ? "skipped" : ""}" @click=${() => this._undoCheck(m, "remedio")} aria-label="Desmarcar ${m.summary}">${icon(st === "pulado" ? "skip-forward" : "check")}</button>`
          : html`<button class="dose-btn ${st}" aria-label="${this._doseVerb(m.who, true)}: ${m.summary}" @click=${() => this._check(m, "remedio")}>${icon("check")}${this._doseVerb(m.who)}</button>`}
      </div>`;
    }

    // 1.74.0: only when something needs doing (no phone for someone, nobody to take care): who gets the alerts is in
    // Mais › Avisos, not on the card
    _alertsHint(meds) {
      const a = this._app("alerts", null) || {};
      if (a.meds === false || !meds.some((m) => m.alert)) return nothing;
      const noPhone = [...new Set(meds.filter((m) => m.alert && !m.phone && m.who).map((m) => m.who))];
      const careOn = this._careOn();
      // whose phones get the alerts: a pet has none, its alert goes to the person chosen for it (by name)
      const withPhone = [...new Set(meds.filter((m) => m.alert && m.phone).map((m) => this._phoneOwner(m.who) || m.who))];
      const warn = !careOn && (noPhone.length > 0 || !withPhone.length);
      if (!warn) return nothing;
      const text = noPhone.length ? `Sem celular para ${noPhone.join(", ")}: escolha quem cuida` : "Escolha quem cuida";
      return html`<button class="panel-foot warn" @click=${() => this._goAlerts()}>${icon("bell-ring")}<span>${text}</span>${icon("chevron-right")}</button>`;
    }

    _renderBillsPanel() {
      const bills = this._billsList();
      if (!bills.length) return nothing;
      const now = new Date(this._now);
      const open = bills.filter((b) => !b.paid);
      const late = open.filter((b) => b.overdue);
      const sum = open.reduce((s, b) => s + (b.value || 0), 0);
      const shown = bills; // o PADROES.md: a lista inteira de uma vez, sem o Mostrar mais
      const g = this._ix().gerencia || {};
      return html`<div class="panel bills ${late.length ? "alert" : ""}" id="contas">
        <div class="bills-head">
          <span class="sec-ic ${late.length ? "late" : "gold"}">${icon("receipt")}</span>
          <span class="overline">Contas a pagar</span>
          ${open.length ? html`<span class="bills-sum"><b>${formatMoney(sum, false)}</b><small>${late.length ? `${plural(late.length, "atrasada", "atrasadas")}` : "próximos 8 dias"}</small></span>` : html`<span class="bills-sum"><small>tudo pago</small></span>`}
        </div>
        ${repeat(shown, (b) => b.id, (b) => {
          const d = fromYmd(b.due);
          const today = dayDiff(d, now) === 0;
          return html`<div class="bill ${b.paid ? "paid" : b.overdue ? "late" : today ? "today" : ""}">
            <button class="bill-main" @click=${() => (b.source === "gerencia" ? this._openSheet("bill", { b }) : this._openIndexItem(b.item))}>
              <span class="bill-due"><b>${d.getDate()}</b><small>${MONTHS_SHORT[d.getMonth()]}</small></span>
              <span class="bill-tx"><b>${b.title}</b><small>${b.value != null ? html`<span class="bill-val">${formatMoney(b.value)}</span> · ` : nothing}${[dueLabel(b.due, now, b.paid), pagarTxt(b.plan, now), b.sub].filter(Boolean).join(" · ")}</small></span>
            </button>
            ${b.paid
              ? html`<button class="dose-done" @click=${() => this._unpay(b)} aria-label="Desfazer pagamento de ${b.title}">${icon("check")}</button>`
              : html`<button class="dose-btn ${b.overdue ? "atrasado" : today ? "agora" : ""}" ?disabled=${b.busy} @click=${() => this._pay(b)}>${icon("check")}Paguei</button>`}
          </div>
          ${b.source === "gerencia" ? this._renderCodigo(b.c, "bill-cod") : nothing}`;
        })}
        ${g.ligado && g.erro ? html`<div class="panel-foot plain">${icon("wallet")}<span>${/GerencIA/.test(g.erro) ? g.erro : `GerencIA: ${g.erro}`}</span></div>` : nothing}
      </div>`;
    }

    /** GerencIA 1.61.0: the Avisos of the Início there (bills that came by e-mail, investments that end, benefits to use...),
     * without the bills (they are in Contas a pagar, above). A touch opens the GerencIA there (/app/<slug><caminho>). */
    _renderGerenciaAvisos() {
      const g = this._ix().gerencia || {};
      const list = g.ligado && !g.erro && Array.isArray(g.avisos) ? g.avisos : [];
      if (!list.length) return nothing;
      const ICON = { email: "mail", whatsapp: "message-circle", senha: "lock", erro: "circle-alert", venceu: "triangle-alert", vence: "calendar", valores: "clock", indices: "trending-up", beneficio: "gift", beneficio_para: "triangle-alert", compra: "wallet", banco: "wallet" };
      const LATE = ["erro", "venceu", "beneficio_para"];
      const row = (a) => {
        const right = a.valor != null ? html`<span class="gav-n">${formatMoney(a.valor, false)}</span>` : a.dias != null ? html`<span class="gav-n late">${a.dias}<small>${a.dias === 1 ? "dia" : "dias"}</small></span>` : a.n ? html`<span class="gav-n">${a.n}</span>` : nothing;
        const inner = html`<span class="bill-due gav-ic">${icon(ICON[a.tipo] || "info")}</span><span class="bill-tx"><b>${a.titulo}</b><small>${a.texto}</small></span>${right}${g.painel ? icon("chevron-right", "gav-chev") : nothing}`;
        const cls = `bill gav ${LATE.includes(a.tipo) ? "alerta" : ""}`;
        return g.painel ? html`<a class=${cls} href=${g.painel + (a.caminho || "")} target="_top">${inner}</a>` : html`<div class=${cls}>${inner}</div>`;
      };
      return html`<div class="panel gavisos" id="gerencia-avisos">
        ${this._panelHead("triangle-alert", "gold", "Avisos do GerencIA", String(list.length))}
        ${repeat(list, (a) => a.id, row)}
      </div>`;
    }

    _renderHomePanel() {
      // Modo férias: the house rests (the banner at the top says so)
      if (this._awayNow && this._awayNow()) return nothing;
      const ix = this._ix();
      // all of today's routines done: they leave Agora (the calendar has them, done); right after the
      // last Feito here they stay, until you leave Agora
      const all = ix.routines || [];
      const routines = all.length && all.every((r) => r.done) && !this._choresHold ? [] : all;
      const maint = (ix.maint || []).filter((m) => m.state !== "ok");
      const total = (ix.maint || []).length;
      // 1.81.1: nada para fazer hoje e a manutenção em dia: nada na tela Agora (a lista fica em Mais › Rotinas e na agenda)
      if (!routines.length && !maint.length) return nothing;
      const done = routines.filter((r) => r.done).length;
      // the done ones stay folded (a long day has dozens): "Concluídas (n)" opens them
      const now = new Date(this._now);
      const open = byPeriod(routines.filter((r) => !r.done), now);
      const shut = routines.filter((r) => r.done);
      const row = (r) => this._choreRow(r, now);
      return html`<div class="panel chores" id="casa">
        ${routines.length
          ? html`${this._panelHead("spray-can", "ok", "Rotina da casa", "", { anel: [done, routines.length, routines.some((r) => routineLate(r, now))] })}
              ${open.length ? this._renderPartPick() : nothing}
              ${repeat(open, (r) => r.key, row)}
              ${!open.length ? html`<p class="empty-line all-done">${icon("circle-check")}Tudo feito hoje.</p>` : nothing}
              ${shut.length
                ? html`<button class="add-line done-fold" tabindex="-1" aria-expanded=${this._choresDoneOpen ? "true" : "false"} @click=${() => ((this._choresDoneOpen = !this._choresDoneOpen), this.requestUpdate())}>
                      ${icon(this._choresDoneOpen ? "chevron-down" : "chevron-right")}<span>Concluídas (${shut.length})</span>
                    </button>
                    ${this._choresDoneOpen ? repeat(shut, (r) => r.key, row) : nothing}`
                : nothing}`
          : nothing}
        ${maint.length
          ? html`${this._panelHead("wrench", "gold", "Manutenção da casa", "", { cls: routines.length ? "sub" : "" })}
              ${repeat(maint, (m) => m.key, (m) => this._renderMaintRow(m))}`
          : nothing}
        ${total ? html`<button class="add-line" @click=${() => this._openSheet("maint", {})}>${icon("wrench")}Todas as manutenções (${total})</button>` : nothing}
      </div>`;
    }

    /** One routine of today: the circle, the name and how it is, the initials (or the points, or who got them). */
    _choreRow(r, now) {
      return html`<div class="chore ${r.done ? "done" : ""} ${r.done && r.done.skipped ? "skipped" : ""}" data-resultado>
        ${this._renderChk(r)}
        <button class="chore-tx" data-abre @click=${() => this._openIndexItem(r)}><b>${r.summary}</b><small class=${routineLate(r, now) ? "late" : ""}>${!r.done && this._pickWho() && r.points > 0 ? html`<span class="pts-inline">+${partLeft(r)}</span> · ` : nothing}${routineSub(r, now)}</small></button>
        ${!r.done && this._pickWho()
          ? this._renderQuickWho(r.summary, partLeft(r), (p) => this._markDone(r, "rotina", p))
          : r.points > 0 && this._scoreOn()
            ? r.done
              ? this._renderWon(this._pointsWho(r.done.part ? r.done.part.entry : r.key, r.done.by), donePoints(r))
              : html`<span class="pts">+${partLeft(r)}</span>`
            : nothing}
      </div>`;
    }

    _renderMaintRow(m) {
      const now = new Date(this._now);
      const tone = m.state === "vencida" ? "bad" : m.state === "perto" ? "warn" : "ok";
      return html`<div class="maint ${m.state}">
        <button class="maint-main" @click=${() => this._openIndexItem(m)}>
          ${this._ring(m.progress, tone, null, icon("wrench"))}
          <span class="maint-tx"><b>${m.summary}</b><small>${maintLabel(m, now)} · a cada ${everyLabel(m.every)}${m.who ? ` · ${m.who}` : ""}${m.points > 0 && this._scoreOn() ? ` · +${m.points}` : ""}</small>${placeTags(namesOf(m.rooms, m.room), namesOf(m.equips, m.equip), undefined, (n) => this._comodoCor(n))}</span>
        </button>
        ${m.canMove
          ? this._pickWho()
            ? this._renderQuickWho(m.summary, m.points || 0, (p) => this._maintDone(m, p))
            : html`<button class="dose-btn ${m.state === "vencida" ? "atrasado" : m.state === "perto" ? "agora" : "later"}" @click=${() => this._maintDone(m)}>${icon("check")}Feito</button>`
          : nothing}
      </div>`;
    }

    _renderMaintSheet() {
      const list = this._ix().maint || [];
      return html`${this._sheetHead("Manutenção da casa")}
                <div class="maint-list">${list.length ? repeat(list, (m) => m.key, (m) => this._renderMaintRow(m)) : html`<p class="empty-line">Nenhuma manutenção.</p>`}</div>
        <div class="sheet-actions"><button class="btn nova" @click=${() => this._openKindForm({ kind: "manutencao" })}>${icon("plus")}Nova manutenção</button></div>`;
    }

    // ------------------------------------------------------------ Mais › Rotinas

    /**
     * Everything registered, by section: one line per routine, maintenance and bill (at its next time),
     * one per medicine with its times. A tap opens it (and from there, Editar).
     */
    /** Lines of Mais › Rotinas: a medicine with several times counts once. */
    _catalogCount() {
      const seen = new Set();
      for (const c of this._ix().catalog || []) seen.add(c.kind === "remedio" ? `${c.cal}|${foldText(c.summary)}|${foldText(c.who)}|${foldText(c.dose)}` : `${c.key}`);
      return seen.size;
    }

    _renderCatalog() {
      const now = new Date(this._now);
      const all = this._ix().catalog || [];
      const allRooms = this._roomNamesAll();
      const q = (this._catQ || "").trim();
      const needle = foldText(q);
      const found = needle ? all.filter((c) => temTudo(`${c.summary} ${c.reveza ? c.reveza.join(" ") : c.who} ${c.dose} ${c.location} ${namesOf(c.rooms, c.room).join(" ")} ${namesOf(c.equips, c.equip).join(" ")}`, needle)) : all;
      const low = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : "");
      const daily = (c) => /FREQ=DAILY/.test(c.rrule || "") && !/INTERVAL=([2-9]|\d\d)/.test(c.rrule || "");
      const freq = (c) => (c.kind === "manutencao" ? `a cada ${everyLabel(c.every)}` : c.after ? `volta ${everyLabel(c.after)} depois de feita` : c.rrule ? low(rruleLabel(c.rrule)) : "uma vez");
      // on vacation, routines and maintenance rest: not late, not due, until it ends (1.56.3); they go last,
      // folded under Pausadas
      const away = this._awayNow() ? this._away() : null;
      const paused = (c) => !!away && (c.kind === "rotina" || c.kind === "manutencao") && (c.late || c.next <= away.to);
      const when = (c) => {
        const d = dayDiff(fromYmd(c.next), now);
        if (paused(c)) return null;
        if (c.late || d < 0) {
          const verb = c.kind === "rotina" ? "atrasada" : "venceu";
          return { text: d === -1 ? `${verb} ontem` : `${verb} há ${-d} dias`, late: true };
        }
        if (daily(c) && d <= 1) return null;
        const pre = c.kind === "conta" ? "vence" : c.kind === "manutencao" ? "próxima" : "próxima";
        return { text: `${pre} ${dayLabel(fromYmd(c.next), now, { long: false, cap: false })}` };
      };
      // the points in the gold of everywhere else (Agora, Para pontuar hoje)
      const pts = (c) => (c.points > 0 && this._scoreOn() ? html`<span class="pts-inline">+${c.points}</span>` : "");
      // medicines: one line per medicine (same name, person and dose), with all its times
      const meds = [];
      for (const c of found.filter((x) => x.kind === "remedio")) {
        const id = `${c.cal}|${foldText(c.summary)}|${foldText(c.who)}|${foldText(c.dose)}`;
        const m = meds.find((x) => x.id === id);
        if (m) {
          if (c.time && !m.times.includes(c.time)) m.times.push(c.time);
          if (c.next < m.first.next || (c.next === m.first.next && c.time < m.first.time)) m.first = c;
          m.keys.push(c.key);
        } else meds.push({ id, first: c, times: c.time ? [c.time] : [], keys: [c.key] });
      }
      // 1.114.0: Selecionar (o dono, sobre o do OdisseIA: "veja se os outros apps estão assim"): marcar vários de um tipo
      // (segurar o dedo num também começa) e mudar quem, os pontos e os cômodos, ou apagar, de uma vez
      const sel = this._cselOn();
      const rowsSel = new Map();
      const row = (c, hint, w = null, tags = nothing, sid = c.key, keys = [c.key]) => {
        rowsSel.set(sid, { kind: c.kind, keys, c });
        const on = sel && this._csel.ids.has(sid);
        const fora = sel && !!this._csel.kind && this._csel.kind !== c.kind;
        // 1.180.0 (o dono: "adicionar lápis no canto direito um botão para abrir a edição das rotinas, remédios, etc..."):
        // fora do Selecionar, o lápis no fim da linha abre o Editar direto (o mesmo da ficha); o toque no nome abre a ficha
        const lapis = !sel && c.uid && this._canEdit(c.cal)
          ? html`<button type="button" class="icon-btn cat-edit" aria-label="Editar ${c.summary}" title="Editar" @click=${() => this._openForm({ ev: this._eventOfItem(c) })}>${icon("pencil")}</button>`
          : nothing;
        return html`<div class="cat-linha" data-resultado><button class="row cat-row ${sel ? "selr" : ""} ${on ? "on" : ""} ${fora ? "fora" : ""}" style=${colorVars(this._colorOfEvent(c), this._dark)} ?disabled=${fora} aria-pressed=${sel ? (on ? "true" : "false") : nothing}
          @click=${() => (sel ? this._cselToggle(c.kind, sid) : this._openIndexItem(c))}
          @contextmenu=${(e) => {
            if (sel) return;
            e.preventDefault();
            this._cselStart(c.kind, sid);
          }}>
        ${sel ? html`<span class="sel-mark ${on ? "on" : ""}" aria-hidden="true">${icon("check")}</span>` : nothing}
        <span class="tile" aria-hidden="true">${icon(KIND_UI[c.kind].icon)}</span>
        <span class="grow"><div class="label">${c.summary}</div><div class="hint">${hint}${w ? html`${hint ? " · " : ""}<span class=${w.late ? "late" : ""}>${w.text}</span>` : nothing}</div>${tags}</span>
      </button>${lapis}</div>`;
      };
      const line = (c, parts, tags = nothing) => {
        const ps = parts.filter(Boolean);
        return row(c, ps.length ? ps.map((p, i) => html`${i ? " · " : ""}${p}`) : "", when(c), tags);
      };
      const SECS = [
        { kind: "rotina", ic: "spray-can", tone: "ok", title: "Rotina da casa", add: "Nova rotina", none: "Nenhuma rotina cadastrada." },
        { kind: "remedio", ic: "pill", tone: "accent", title: "Remédios", add: "Novo remédio", none: "Nenhum remédio cadastrado." },
        { kind: "manutencao", ic: "wrench", tone: "gold", title: "Manutenção da casa", add: "Nova manutenção", none: "Nenhuma manutenção cadastrada." },
        { kind: "conta", ic: "receipt", tone: "violet", title: "Contas a pagar", add: "Nova conta", none: "Nenhuma conta cadastrada aqui." },
      ];
      const body = (sec, list) => {
        if (sec.kind === "remedio")
          return meds.filter(({ first }) => list.includes(first)).map(({ id, first: c, times, keys }) => {
            const t = times.toSorted();
            return row(c, [c.dose, c.who, t.length ? t.join(", ") : "", freq(c), c.alert === false ? "sem aviso" : ""].filter(Boolean).join(" · "), null, nothing, id, keys);
          });
        if (sec.kind === "rotina") return list.map((c) => line(c, [dizQuem(c), freq(c), c.time || (periodInfo(c.period) || {}).when, pts(c)], placeTags(namesOf(c.rooms, c.room), namesOf(c.equips, c.equip), allRooms, (n) => this._comodoCor(n))));
        // the rooms and the equipments as tags under the line, like the ResolvIA
        if (sec.kind === "manutencao") return list.map((c) => line(c, [freq(c), c.who, pts(c)], placeTags(namesOf(c.rooms, c.room), namesOf(c.equips, c.equip), allRooms, (n) => this._comodoCor(n))));
        return list.map((c) => line(c, [c.value != null ? formatMoney(c.value) : "", freq(c)]));
      };
      const secs = SECS.map((sec) => {
        const list = found.filter((c) => c.kind === sec.kind);
        const off = list.filter(paused);
        return { sec, list, off, rows: body(sec, list.filter((c) => !paused(c))) };
      });
      // 1.116.0 (o dono: "do mesmo jeito que criamos esse agrupar por… a gente precisa adicionar ele em outros locais"; o
      // modelo é o dos Consumíveis do InventarIA): Agrupar por Tipo (como sempre), Quem faz, Cômodo ou Repete; cada grupo
      // é um cartão com o ícone, o nome e quantos, que fecha pelo título; as pausadas ficam no fim, recolhidas
      // os cômodos do InventarIA, na ordem de lá, e depois os que algum cadastro usa e lá não há
      const salas = [...new Set([...allRooms, ...all.flatMap((c) => namesOf(c.rooms, c.room))])];
      const ags = [["tipo", "Tipo", "layers"], ["quem", "Quem faz", "user-round"], ...(salas.length ? [["comodo", "Cômodo", "door-open"]] : []), ["freq", "Repete", "repeat"]]; // 1.221.0: o nome do campo da janela
      const agKey = (() => { try { return JSON.parse(localStorage.getItem(CAT_AGRUPAR) || '"tipo"'); } catch { return "tipo"; } })();
      const como = ags.some(([k]) => k === agKey) ? agKey : "tipo";
      const agShut = altoFechado((() => { try { return JSON.parse(localStorage.getItem(CAT_AGRUPAR_FECHADO)); } catch { return null; } })());
      const salva = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem o aparelho */ } this.requestUpdate(); };
      const dias = (c) => {
        const r = /FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/.exec(c.rrule || ""), i = +((/INTERVAL=(\d+)/.exec(c.rrule || "") || [])[1] || 1);
        if (r) return { DAILY: 1, WEEKLY: 7, MONTHLY: 30, YEARLY: 365 }[r[1]] * i;
        const e = c.kind === "manutencao" ? c.every : c.after;
        return e && UNITS[e.unit] ? UNITS[e.unit][0] * e.n : 0;
      };
      const FREQS = [["dia", "Todo dia", "sunrise"], ["semana", "Até uma semana", "calendar-days"], ["mes", "Até um mês", "calendar-range"], ["mais", "Mais de um mês", "calendar-clock"], ["uma", "Uma vez", "calendar-check"]];
      const freqDe = (c) => { const d = dias(c); return !d ? "uma" : d <= 1 ? "dia" : d <= 7 ? "semana" : d <= 31 ? "mes" : "mais"; };
      const grupos = () => {
        const ativos = found.filter((c) => !paused(c));
        let ordem, de;
        if (como === "quem") {
          de = (c) => c.reveza || [(c.who || "").trim()]; // 1.232.0: a que reveza, no grupo de cada um
          const nomes = [...new Set(ativos.flatMap(de).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
          ordem = [...nomes.map((n) => [n, n, "user-round"]), ["", "Sem quem faz", "users"]];
        } else if (como === "comodo") {
          ordem = [...salas.map((n) => [n, n, "door-open"]), ["", "Sem cômodo", "house"]];
          de = (c) => { const ns = namesOf(c.rooms, c.room); return ns.length ? ns : [""]; };
        } else {
          ordem = FREQS;
          de = (c) => [freqDe(c)];
        }
        const by = new Map(ordem.map(([k]) => [k, []]));
        for (const c of ativos) for (const k of de(c)) if (by.has(k)) by.get(k).push(c);
        return ordem.map(([k, nome, ic]) => {
          const list = by.get(k);
          // 1.214.0: o grupo de um cômodo ou de uma pessoa com o ícone na cor dela (Sem cômodo, Sem quem faz: a do app)
          const cor = !k ? "" : como === "comodo" ? this._comodoCor(k) : como === "quem" ? corPessoa(this, k) : "";
          return { k, nome, ic, cor, rows: SECS.flatMap((sec) => body(sec, list.filter((c) => c.kind === sec.kind))) };
        }).filter((g) => g.rows.length);
      };
      const offAll = found.filter(paused);
      const nomeAg = (ags.find(([k]) => k === como) || ags[0])[1];
      // 1.139.0 (o dono: "colocar os filtros e o agrupar por dentro de algum card para ficar com as bordas padrões dos
      // apps"): o Agrupar por num cartão (.panel.alto-lista)
      const agrupar = sel
        ? nothing
        : html`<div class="panel alto-lista"><div class="agrupar ${agShut ? "fechado" : ""}">
            <button type="button" class="agrupar-l" id="cat-agrupar" tabindex="-1" aria-expanded=${agShut ? "false" : "true"} @click=${() => salva(CAT_AGRUPAR_FECHADO, !agShut)}>${icon("layers", "lbl-ic")}<span>Agrupar por</span>${agShut ? html`<span class="agrupar-val">· ${nomeAg}</span>` : nothing}${icon("chevron-down", "seta")}</button>
            ${agShut ? nothing : html`<div class="seg agrupar-seg" role="radiogroup" aria-labelledby="cat-agrupar" style="--n:${ags.length}">
              ${ags.map(([k, nome, ic]) => html`<button type="button" class=${como === k ? "on" : ""} role="radio" aria-checked=${como === k ? "true" : "false"} @click=${() => salva(CAT_AGRUPAR, k)}>${icon(ic)}<span>${nome}</span></button>`)}
            </div>`}
          </div></div>`;
      this._cselRows = rowsSel;
      const total = this._catalogCount();
      const ids = sel ? [...this._csel.ids].filter((s) => rowsSel.has(s)) : [];
      const n = ids.length;
      const mesmo = sel && this._csel.kind ? [...rowsSel].filter(([, r]) => r.kind === this._csel.kind).map(([s]) => s) : [];
      const todos = mesmo.length > 0 && mesmo.every((s) => this._csel.ids.has(s));
      const nShown = found.filter((c) => c.kind !== "remedio").length + meds.length;
      const head = sel
        ? html`<div class="res-head sel-head">
            <button class="icon-btn" @click=${() => this._cselEnd()} aria-label="Cancelar seleção">${icon("x")}</button>
            <b class="res-n">${n ? `${n} ${n === 1 ? "selecionado" : "selecionados"}` : "Toque nos cadastros"}</b>
            ${this._csel.kind ? html`<button class="text-btn" @click=${() => this._cselAll(todos ? [] : mesmo)}>${icon(todos ? "x" : "list-checks")}${todos ? "Nenhum" : "Todos"}</button>` : nothing}
          </div>`
        : total && found.length
          ? html`<div class="res-head"><span class="res-n">${plural(nShown, "cadastro", "cadastros")}</span><button class="text-btn sel-start" @click=${() => this._cselStart()}>${icon("list-checks")}Selecionar</button></div>`
          : nothing;
      const kindSel = sel ? this._csel.kind : "";
      const exemplos = this._writable().length ? EXEMPLOS : []; // só para quem pode criar num calendário
      // 1.117.0: quantos na lista (um remédio é uma linha só, com os horários dele)
      return html`
        ${/* 1.162.0 (o dono: "Em todos os buscar e selecionar que tem padroniza o fechar e abrir ao lado do campo procurar"):
          o Abrir tudo e o Fechar tudo dos grupos à direita do Procurar (saíram da linha da contagem) */ ""}
        <div class="busca-linha cat-busca">
        <label class="search-box cat-search">
          ${icon("search")}
          <input type="search" placeholder="Procurar" .value=${q} @input=${(e) => ((this._catQ = e.target.value), this.requestUpdate())} enterkeyhint="search" aria-label="Procurar nas rotinas, remédios e manutenções" /><kbd aria-hidden="true">/</kbd>
          ${q ? html`<button class="icon-btn" @click=${() => ((this._catQ = ""), this.requestUpdate())} aria-label="Limpar a busca">${icon("x")}</button>` : nothing}
        </label>
        ${sel ? nothing : html`<button type="button" class="dobrar-tudo" data-cabecas=".panel.cat-sec > .fold-head" data-escopo=".page" data-min="1" hidden></button>`}
        </div>
        ${needle && !found.length ? this._buscaNada("", "", () => ((this._catQ = ""), this.requestUpdate())) : nothing}
        ${total && found.length ? agrupar : nothing}
        ${head}
        ${como !== "tipo"
          ? html`${grupos().map((g) => html`<div class="panel cat-sec cat-grp" data-resultados data-card="agrupar-${como}-${g.k || "sem"}">
                ${this._panelHead(g.ic, "accent", g.nome, String(g.rows.length), { cor: g.cor })}
                ${g.rows}
              </div>`)}
              ${offAll.length ? html`<div class="panel cat-sec cat-grp" data-resultados>${offFold(this, "cat-pausadas", "Pausadas", offAll.length, () => SECS.flatMap((sec) => body(sec, offAll.filter((c) => c.kind === sec.kind))))}</div>` : nothing}
`
          : nothing}
        ${como !== "tipo" && !sel && !needle && all.some((c) => c.kind === "remedio") ? this._renderFolhaBotao() : nothing}
        ${/* 1.222.0 (CR-T38): sem nada cadastrado, um cartão só com o primeiro passo; 1.230.0: e três exemplos */ ""}
        ${!all.length && !needle
          ? html`<div class="panel cat-primeira">
              ${this._secHead("spray-can", "Cadastre a primeira rotina", exemplos.length ? "Os exemplos abrem já preenchidos." : null)}
              <div class="comeco-acts">
                <button type="button" class="btn primary" @click=${() => this._openKindForm({ kind: "rotina" })}>${icon("plus")}Adicionar</button>
                ${exemplos.map((x) => html`<button type="button" class="btn outline" @click=${() => this._abreExemplo(x)}>${icon(KIND_UI[x.kind].icon)}${x.title}</button>`)}
              </div>
            </div>`
          : como !== "tipo" ? nothing : secs.map(({ sec, list, off, rows }) => {
          const n = rows.length + off.length;
          if (needle && !n) return nothing;
          return html`<div class="panel cat-sec" id="cat-${sec.kind}" data-resultados>
            ${this._panelHead(sec.ic, sec.tone, sec.title, n ? String(n) : "")}
            ${rows.length ? rows : off.length ? nothing : html`<p class="empty-line">${sec.none}</p>`}
            ${offFold(this, `cat-${sec.kind}`, "Pausadas", off.length, () => body(sec, off))}
            ${/* 1.236.0 (CR-N03) */ ""}
            ${sec.kind === "remedio" && n && !sel && !needle ? this._renderFolhaBotao() : nothing}
            ${/* 1.180.0 (o dono, com o print da Nova manutenção e da Nova conta: "da aba rotinas, tirar esses + novo, o adicionar
              lá de cima já tem isso"): sem o .cat-nova; o + daqui abre a Nova rotina, com o Tipo para trocar */ ""}
          </div>`;
        })}
        ${sel ? nothing : this._renderEsquecidas(needle ? new Set(found) : null)}
        ${sel
          ? html`<div class="sel-bar ${kindSel && kindSel !== "conta" ? "dois" : ""}">
              <button class="btn outline danger sel-apagar" ?disabled=${!n} @click=${() => this._cselDelete()}>${icon("trash")}Apagar</button>
              ${kindSel && kindSel !== "conta"
                ? html`<button class="btn primary sel-alterar" ?disabled=${!n} @click=${() => this._cselAlter()}>${icon("pencil")}${n ? `Alterar ${n}` : "Alterar"}</button>`
                : nothing}
            </div>`
          : nothing}
      `;
    }

    /**
     * 1.191.0 (o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e outro card no final das
     * rotinas menos realizadas, exemplo, eu posso ter uma rotina a cada 30 dias, mas se estou pulando ela faz 4 meses, eu
     * não fiz nada nela. Pensa em algo»): no fim de Mais › Rotinas, as Mais puladas e as Esquecidas (a conta é a do
     * lib/esquecidas.js, no índice da casa), cada uma só quando tem alguma. 1.191.1 (o dono, com o print do computador: «deixar
     * uma linha para cada card e deixar em 2 colunas»): cada uma na largura toda, uma embaixo da outra, e no computador as
     * rotinas delas em duas colunas, como as seções de cima (o cal-styles.js). Cada linha abre a
     * ficha, e embaixo dela, Fazer hoje (o da ficha) e Mudar a repetição (o Editar). Pausar uma rotina só, não há (só as
     * Férias, para todas). O Procurar também vale aqui: achados, as linhas de Mais › Rotinas que o Procurar achou (1.191.1:
     * a mesma conta das seções, o nome, quem faz, o lugar, os cômodos; antes, só o nome); sem o Procurar, null.
     */
    _renderEsquecidas(achados = null) {
      const e = this._ix().esquecidas || { puladas: [], esquecidas: [] };
      const now = new Date(this._now);
      const hoje = ymd(now);
      const cat = this._ix().catalog || [];
      const away = this._awayNow();
      // cada uma com a linha dela em Mais › Rotinas (a próxima vez: o Fazer hoje e o Editar vão nela)
      const de = (lista) => lista.map((x) => [x, cat.find((c) => c.kind === "rotina" && c.cal === x.cal && foldText(c.summary) === foldText(x.nome))]).filter(([, c]) => c && (!achados || achados.has(c)));
      const linha = ([x, c], hint, anelX = nothing) => {
        const ev = this._eventOfItem(c);
        const pode = !!c.uid && this._canEdit(c.cal);
        // Fazer hoje: a que não é de hoje; na que a agenda repete, só esta vez (sem outra vez da série hoje); nas férias, não
        const fazer = pode && !away && c.next !== hoje && (!c.rrule || (!!c.rid && c.next === ymd(ev.start) && !this._serieNoDia(ev, startOfDay(now))));
        return html`<div class="esq-linha" data-resultado>
          <button class="row esq-row" style=${colorVars(this._colorOfEvent(c), this._dark)} @click=${() => this._openIndexItem(c)}>
            <span class="tile" aria-hidden="true">${icon("spray-can")}</span>
            <span class="grow"><div class="label">${x.nome}</div><div class="hint">${hint}</div></span>
            ${anelX}
          </button>
          ${pode
            ? html`<div class="esq-acoes ${fazer ? "two" : ""}">
                ${fazer ? html`<button type="button" class="btn outline esq-hoje" @click=${() => this._toTomorrow(ev, true)}>${icon("calendar-check")}Fazer hoje</button>` : nothing}
                <button type="button" class="btn outline esq-freq" @click=${() => this._openForm({ ev })}>${icon("repeat")}Mudar a repetição</button>
              </div>`
            : nothing}
        </div>`;
      };
      const pul = de(e.puladas);
      const esq = de(e.esquecidas);
      if (!pul.length && !esq.length) return nothing;
      // as feitas das que eram para ser nos últimos 90 dias, no anel da família (vermelho: está atrasada)
      const roda = (x) => html`<span class="esq-anel" role="img" aria-label="Feita ${x.feitas} de ${x.esperadas} vezes em ${JANELA} dias">${anelDe(x.feitas, x.esperadas, true)}</span>`;
      return html`<div class="esq-grade">
        ${pul.length
          ? html`<div class="panel cat-sec esq-card" id="cat-puladas" data-resultados>
              ${this._panelHead("skip-forward", "late", "Mais puladas", String(pul.length))}
              ${pul.map((p) => linha(p, `${puladaTexto(p[0])} · ${feitaTexto(p[0])}`))}
            </div>`
          : nothing}
        ${esq.length
          ? html`<div class="panel cat-sec esq-card" id="cat-esquecidas" data-resultados>
              ${this._panelHead("hourglass", "late", "Esquecidas", String(esq.length))}
              ${esq.map((p) => linha(p, html`${p[0].freq} · <span class="late">${feitaTexto(p[0])}</span>`, roda(p[0])))}
            </div>`
          : nothing}
      </div>`;
    }

    // ------------------------------------------------------------ Mais › Rotinas › Selecionar (1.114.0)

    /** Selecting in Mais › Rotinas (another screen ends it: the path changes). */
    _cselOn() {
      return !!(this._csel && this._csel.path === this._path);
    }

    /** From Selecionar, or holding a line (that one comes selected). The selection is an entry of the history: Voltar ends it. */
    _cselStart(kind = "", sid = "") {
      this._csel = { path: this._path, kind, ids: new Set(sid ? [sid] : []) };
      this._haptic("light");
      try {
        if (!(history.state && history.state.rvSel)) history.pushState({ ...(history.state || {}), rvSel: true }, "");
      } catch (e) {
        /* ignore */
      }
      this.requestUpdate();
    }

    /** One type at a time: the first one marked says which; none marked, any. */
    _cselToggle(kind, sid) {
      const ids = new Set(this._csel.ids);
      if (ids.has(sid)) ids.delete(sid);
      else ids.add(sid);
      this._csel = { ...this._csel, ids, kind: ids.size ? this._csel.kind || kind : "" };
      this.requestUpdate();
    }

    _cselAll(sids) {
      this._csel = { ...this._csel, ids: new Set(sids), kind: sids.length ? this._csel.kind : "" };
      this.requestUpdate();
    }

    _cselEnd() {
      this._csel = null;
      this.requestUpdate();
      return this._popEntry("rvSel");
    }

    /** The marked lines that are still there: [{kind, keys, c}]. */
    _cselPicked() {
      if (!this._cselOn()) return [];
      const rows = this._cselRows || new Map();
      return [...this._csel.ids].map((s) => rows.get(s)).filter(Boolean);
    }

    /** Alterar: each field starts on Manter (nothing changes until another choice). */
    _cselAlter() {
      const picked = this._cselPicked();
      if (!picked.length) return;
      this._openSheet("catbulk", { kind: picked[0].kind, quem: undefined, pontos: undefined, comodos: undefined, saving: false });
    }

    _renderCatBulkSheet() {
      const f = this._form;
      const picked = this._cselPicked();
      const n = picked.length;
      if (!f || !n) return nothing;
      const ui = KIND_UI[f.kind];
      const casa = f.kind === "rotina" || f.kind === "manutencao";
      const all = this._ix().people || [];
      const people = all.filter((p) => f.kind === "remedio" || !p.pet);
      const keep = (on, run) => html`<button class="pick keep ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${run}>${icon("lock")}<span>Manter</span></button>`;
      const rooms = this._roomNamesAll();
      const cs = f.comodos || [];
      const todosCom = rooms.length > 1 && rooms.every((r) => cs.some((x) => foldText(x) === foldText(r)));
      const toggleRoom = (r) => this._setForm({ comodos: cs.some((x) => foldText(x) === foldText(r)) ? cs.filter((x) => foldText(x) !== foldText(r)) : [...cs, r] });
      const muda = f.quem !== undefined || f.pontos !== undefined || f.comodos !== undefined;
      const label = `${n} ${n === 1 ? ui.label.toLowerCase() : KIND_PLURAL[f.kind]}`;
      return html`${this._sheetHead(`Alterar ${label}`, null, "pencil")}
        <div class="field" data-f="quem">
          <span class="flabel">${icon("user-round", "lbl-ic")}${f.kind === "remedio" ? "Quem toma" : "Quem faz"}</span>
          <div class="chip-row">
            ${keep(f.quem === undefined, () => this._setForm({ quem: undefined }))}
            ${casa ? html`<button class="pick ${f.quem === "" ? "on" : ""}" @click=${() => this._setForm({ quem: "" })}>${icon("x")}<span>Ninguém</span></button>` : nothing}
            ${people.map((p) => html`<button class="pick person list ${f.quem === p.name ? "on" : ""}" style=${corPessoa(this, p.name)} @click=${() => this._setForm({ quem: p.name })}><span class="avatar sm">${p.pet ? icon("paw-print") : initial(p.name)}</span><span>${p.name}</span></button>`)}
          </div>
        </div>
        ${casa && this._scoreOn()
          ? html`<div class="field" data-f="pontos">
              <span class="flabel">${icon("trophy", "lbl-ic")}Pontos para quem fizer</span>
              <div class="chip-row c4 pts-row">
                ${keep(f.pontos === undefined, () => this._setForm({ pontos: undefined }))}
                ${[0, 5, 10, 20, 30, 50].map((v) => html`<button class="pick ${f.pontos === v ? "on" : ""}" @click=${() => this._setForm({ pontos: v })}>${icon(v ? "trophy" : "x")}<span>${v ? `+${v}` : "Sem pontos"}</span></button>`)}
              </div>
            </div>`
          : nothing}
        ${casa && rooms.length
          ? html`<div class="field" data-f="comodos">
              <span class="flabel">${icon("door-open", "lbl-ic")}Cômodos</span>
              <div class="chip-row">
                ${keep(f.comodos === undefined, () => this._setForm({ comodos: undefined }))}
                <button class="pick ${f.comodos !== undefined && !cs.length ? "on" : ""}" @click=${() => this._setForm({ comodos: [] })}>${icon("x")}<span>Nenhum</span></button>
                ${rooms.length > 1 ? html`<button class="pick ${todosCom ? "on" : ""}" @click=${() => this._setForm({ comodos: todosCom ? [] : [...rooms] })}>${icon("house")}<span>Todos</span></button>` : nothing}
                ${rooms.map((r) => {
                  const on = f.comodos !== undefined && cs.some((x) => foldText(x) === foldText(r));
                  const cor = this._comodoCor(r); // 1.214.0: o cômodo na cor dele, com o pontinho
                  return html`<button class="pick ${cor ? "list" : ""} ${on ? "on" : ""}" style=${cor} aria-pressed=${on ? "true" : "false"} @click=${() => toggleRoom(r)}>${cor ? html`<span class="dot"></span>` : icon("door-open")}<span>${r}</span></button>`;
                })}
              </div>
            </div>`
          : nothing}
        <div class="sheet-actions two">
          <button class="btn primary" ?disabled=${!muda || f.saving} @click=${() => this._cselSave()}>${icon("check")}${f.saving ? "Salvando…" : "Salvar"}</button>
        </div>`;
    }

    async _cselSave() {
      const f = this._form;
      const picked = this._cselPicked();
      const campos = {};
      if (f.quem !== undefined) campos.quem = f.quem;
      if (f.pontos !== undefined) campos.pontos = f.pontos;
      if (f.comodos !== undefined) campos.comodos = f.comodos;
      const itens = picked.flatMap((r) => r.keys.map((id) => ({ id, campos })));
      if (!itens.length || !Object.keys(campos).length) return;
      this._setForm({ saving: true });
      try {
        const res = await this.api.catalogBulk("alterar", itens);
        await this._closeSheet();
        await this._cselEnd();
        this._haptic("success");
        for (const c of new Set(picked.map((r) => r.c.cal))) this._store.refresh(c);
        this._cselToast(res, `${plural(picked.length, "cadastro alterado", "cadastros alterados")}`, res.desfazer && res.desfazer.length
          ? { label: "Desfazer", run: () => this.api.catalogBulk("alterar", res.desfazer).then((r) => this._showToast(r.falhas.length ? `Não deu para desfazer: ${r.falhas[0].erro}` : "Desfeito")).catch((err) => this._showToast(err.message)) }
          : null);
      } catch (err) {
        if (this._sheet === "catbulk") this._setForm({ saving: false });
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    /** Apagar: from here on (what passed stays in the calendar), after a confirmation. */
    _cselDelete() {
      const picked = this._cselPicked();
      if (!picked.length) return;
      const n = picked.length;
      this._openSheet("confirm", {
        title: n === 1 ? `Apagar “${clip(picked[0].c.summary, 28)}”?` : `Apagar ${n} ${KIND_PLURAL[picked[0].kind]}?`,
        text: "Saem da agenda daqui para a frente. O que já passou fica no calendário.",
        label: "Apagar",
        danger: true,
        run: async () => {
          try {
            const res = await this.api.catalogBulk("apagar", picked.flatMap((r) => r.keys));
            await this._closeSheet();
            await this._cselEnd();
            this._haptic("medium");
            for (const c of new Set(picked.map((r) => r.c.cal))) this._store.refresh(c);
            this._cselToast(res, plural(n, "cadastro apagado", "cadastros apagados"), this._desfazApagar(res.apagados));
          } catch (err) {
            this._showToast(naoDeu("Não consegui apagar", err));
          }
        },
      });
    }

    /** What was done, or what the calendar refused (the first reason). */
    _cselToast(res, ok, action = null) {
      const falhas = (res && res.falhas) || [];
      if (!falhas.length) return this._showToast(cap(ok), action);
      const onde = falhas.length === 1 ? clip(falhas[0].nome, 28) : plural(falhas.length, "cadastro", "cadastros");
      this._showToast(`${res.feitos ? `${cap(ok)}. ` : ""}Não deu em ${onde}: ${falhas[0].erro}`, res.feitos ? action : null);
    }

    // ------------------------------------------------------------ event sheet

    /** Facts and the Tomei/Paguei/Feito button of a model event. */
    /** 1.167.0: e é a próxima vez de uma rotina (o next do catálogo), a que as Próximas rotinas deixam marcar antes do dia. */
    _proximaVez(e, k) {
      return k.kind === "rotina" && (this._ix().catalog || []).some((c) => c.kind === "rotina" && c.cal === e.cal && c.uid === e.uid && c.next === ymd(e.start));
    }

    /** As linhas de informação e os botões de um remédio, rotina, conta ou manutenção; 1.202.0: `parte` "info" só as linhas
     *  (a seção Detalhes da janela), "acoes" só os botões; sem ela, os dois. */
    _renderKindFacts(e, parte = "") {
      const k = e.kind;
      const now = new Date(this._now);
      let chk = this._checkOf(e);
      // a routine that comes back N days after done, done or skipped today: the event is already on its
      // next date (another key); today's check is found by the event, and Desfazer uses its key
      let doneKey = null;
      if (k.kind === "rotina" && k.after && !e.rrule && (!chk || chk !== this._ix().checks[e.key])) {
        // (one left on a day it was done, 1.86.0: the routine of the same name, done; or what its history says)
        // (1.220.1: not on the day it is due again, where Agora has it to do)
        const a = e.afterDue ? null : this._afterDone(e);
        const r = a ? null : (this._ix().routines || []).find((x) => x.cal === e.cal && x.uid === e.uid && x.done);
        if (a) {
          chk = a.chk;
          doneKey = a.key;
        } else if (r) {
          chk = r.done;
          doneKey = r.key;
        }
      }
      const facts = [];
      if (k.kind === "remedio") {
        if (k.dose) facts.push(["pill", `Dose: ${k.dose}`]);
        if (k.who) facts.push(["user-round", `Quem toma: ${k.who}`]);
        const emCasa = this._estoqueFato(e);
        if (emCasa) facts.push(emCasa);
        const owner = this._phoneOwner(k.who);
        const alertsOn = (this._app("alerts", null) || {}).meds !== false;
        facts.push(["bell-ring", !k.alert ? "Sem aviso no celular" : !alertsOn ? "Avisos no celular desligados" : owner ? `Aviso no celular de ${owner}` : this._careOn() ? "Aviso no celular de quem cuida" : "Sem celular: escolha quem cuida em Configurações › Opções"]);
        if (k.alert && k.alto && alertsOn) facts[facts.length - 1][1] += ", e toca no silencioso";
      } else if (k.kind === "conta") {
        if (k.value != null) facts.push(["receipt", formatMoney(k.value)]);
      } else if (k.kind === "rotina") {
        if (k.reveza) {
          const vez = this._quemDe(e);
          const t = (this._ix().vezes || {})[idDaVez(e.cal, e)];
          if (vez) facts.push(["user-round", !chk || chk.skipped || chk.part ? cap(vez) : `Foi a ${vez}${t ? `. Agora é a vez de ${t.vez}` : ""}`]);
          facts.push(["users", `Revezam: ${(t ? t.ordem : k.reveza).join(", ")}`]);
        } else if (k.who) facts.push(["user-round", `Quem faz: ${k.who}`]);
        if (namesOf(k.rooms, k.room).length) facts.push(["door-open", roomsShown(namesOf(k.rooms, k.room), this._roomNamesAll()).join(", ")]);
        if (k.points > 0 && this._scoreOn()) facts.push(["award", `${k.points} pontos para quem fizer`]);
        if (periodInfo(k.period)) facts.push([periodInfo(k.period).icon, cap(periodInfo(k.period).when)]);
        if (k.skipHolidays && this._app("feriados", true) !== false) facts.push(["party-popper", "Pula os feriados"]);
        if (k.after && !e.rrule) {
          facts.push(["repeat", `Volta ${everyLabel(k.after)} depois de feita (na agenda, só a próxima vez)`]);
          if (k.history && k.history.length) facts.push(["check", `Feito em ${k.history.slice(0, 4).map((d) => dateShort(fromYmd(d), now)).join(", ")}`]);
        }
      } else if (k.kind === "manutencao") {
        if (k.points > 0 && this._scoreOn()) facts.push(["award", `${k.points} pontos para quem fizer`]);
        facts.push(["repeat", `A cada ${everyLabel(k.every)}, contando da última vez`]);
        if (k.who) facts.push(["user-round", `Quem faz: ${k.who}`]);
        // the rooms on one line, then one line per equipment
        const rooms = namesOf(k.rooms, k.room);
        if (rooms.length) facts.push(["door-open", roomsShown(rooms, this._roomNamesAll()).join(", ")]);
        for (const e of namesOf(k.equips, k.equip)) facts.push(["package", e]);
        facts.push(["bell-ring", `Aparece na tela inicial ${plural(k.warn, "dia", "dias")} antes`]);
        if (k.history && k.history.length) facts.push(["check", `Feito em ${k.history.slice(0, 4).map((d) => dateShort(fromYmd(d), now)).join(", ")}`]);
      }
      const ui = KIND_UI[k.kind];
      // Feito em parte (1.92.2): how much was done, with the circle filled that much; the rest, for whoever finishes it
      const part = k.kind === "rotina" ? this._partOfEvent(e) : null;
      const pf = chk && chk.part ? (part && part.done) || chk.part.frac : !chk && part ? part.done : 0;
      const pct = Math.round(pf * 100);
      const pie = html`<span class="ev-done part kind-pie" style="--f:${pct}%" aria-hidden="true"></span>`;
      const restToday = chk && chk.part && chk.at && dayDiff(new Date(chk.at), now) === 0;
      const pts = pf && k.points ? partLeft({ points: k.points, part: part || { done: pf, points: Math.round(k.points * pf) } }) : k.points || 0;
      if (pf && !chk) facts.push(["", html`${pct}% feito${part.by && part.by.length ? ` por ${part.by.join(" e ")}` : ""} · falta ${100 - pct}%`, pie]);
      // 1.81.0: Amanhã, ao lado do Pular: esta vez fica para amanhã (não para a próxima), sem pontos. Numa rotina ou
      // manutenção de hoje ou atrasada que a agenda não repete (a que se repete já tem a próxima na agenda). 1.181.0 (o
      // dono, com a ficha de uma rotina «A cada 10 dias» que vence hoje: "veja que não aparece a opção 'amanhã'"): também
      // numa que a agenda repete, só esta vez (o rid, ainda não feita), quando a série não tem outra vez no dia de destino
      const hoje0 = startOfDay(now);
      const livre = (d) => (!e.rrule && !e.rid) || (!!e.rid && !chk && !this._serieNoDia(e, d));
      const tomorrow = (k.kind === "rotina" || k.kind === "manutencao") && livre(addDays(hoje0, 1)) && e.start < addDays(hoje0, 1)
        ? html`<button class="btn outline kind-tomorrow" @click=${() => this._toTomorrow(e)}>${icon("sunrise")}Amanhã</button>`
        : nothing;
      // 1.122.0 (o dono: "para um atrasado ter a opção do lado do amanhã de marcar como hoje"): Hoje, só no atrasado
      const mLate = k.kind === "manutencao" ? (this._ix().maint || []).find((x) => x.cal === e.cal && x.uid === e.uid) : null;
      // 1.180.0 (o dono: "quando é uma atividade futura, ter o botão ao lado do pular: Agendar para hoje, algo assim, para
      // indicar que eu vou fazer hoje"): Fazer hoje, numa rotina ou manutenção de outro dia ainda não feita; na que a agenda
      // repete, só esta vez (o rid)
      const futura = (k.kind === "rotina" || k.kind === "manutencao") && !chk && livre(hoje0) && (mLate ? mLate.days > 0 : e.start >= addDays(startOfDay(now), 1));
      const today = tomorrow !== nothing && livre(hoje0) && (mLate ? mLate.days < 0 : e.start < startOfDay(now))
        ? html`<button class="btn outline kind-today" @click=${() => this._toTomorrow(e, true)}>${icon("calendar-check")}Hoje</button>`
        : futura
          ? html`<button class="btn outline kind-today" @click=${() => this._toTomorrow(e, true)}>${icon("calendar-check")}Fazer hoje</button>`
          : nothing;
      const later = (skip) => {
        const bs = [skip, today, tomorrow].filter((b) => b !== nothing);
        return !bs.length ? nothing : bs.length === 1 && bs[0] === skip ? skip : html`<div class="kind-later ${["", "", "two", "three"][bs.length]}">${bs}</div>`;
      };
      let action = nothing;
      if (k.kind === "manutencao") {
        const m = (this._ix().maint || []).find((x) => x.cal === e.cal && x.uid === e.uid);
        // 1.80.0: Pular, como numa rotina: não feita desta vez, vai para a próxima, sem pontos
        const skip = later(html`<button class="btn outline kind-skip" @click=${() => this._maintSkip(m)}>${icon("skip-forward")}Pular</button>`);
        if (m && m.canMove) action = this._pickWho() ? html`${this._renderWhoButtons(this._scoreOn() ? m.points || 0 : 0, (p) => this._maintDone(m, p))}${skip}` : html`<button class="btn primary kind-act" @click=${() => this._maintDone(m)}>${icon("check")}Feito hoje</button>${skip}`;
      } else if (e.start < addDays(startOfDay(now), 2) || (k.kind === "rotina" && k.after && !e.rrule) || this._proximaVez(e, k)) {
        // (a routine that comes back N days after done: also earlier, any day; it then counts from today)
        // 1.167.0 (o dono, com o print de uma rotina «A cada 30 dias» sem o Quem fez: "porque algumas opções não mostram quem
        // vai pontuar?"): a próxima vez de uma rotina que a agenda repete também, como nas Próximas rotinas (Fez antes do dia?)
        const it = { key: doneKey || e.key, summary: e.summary };
        const skip = later(k.kind === "rotina" || k.kind === "remedio" ? html`<button class="btn outline kind-skip" @click=${() => this._closeSheet().then(() => this._skip(it, k.kind))}>${icon("skip-forward")}Pular</button>` : nothing);
        action = chk && chk.skipped
          ? html`<div class="kind-state skipped">${icon("skip-forward")}<span>${k.kind === "remedio" ? "Pulado" : "Pulada"}${chk.at ? ` ${dayDiff(new Date(chk.at), now) === 0 ? "hoje" : dateShort(new Date(chk.at), now)} às ${hm(new Date(chk.at))}` : ""}</span><button class="text-btn" @click=${() => this._undoCheck(it, k.kind)}>${icon("undo-2")}Desfazer</button></div>`
          : chk && chk.part
          ? html`<div class="kind-state part">${pie}<span>${pct}% feito${chk.at ? ` ${dayDiff(new Date(chk.at), now) === 0 ? "hoje" : dateShort(new Date(chk.at), now)} às ${hm(new Date(chk.at))}` : ""}${chk.by ? ` · ${chk.by}` : ""} · ${restToday ? "o resto amanhã" : `falta ${100 - pct}%`}</span><button class="text-btn" @click=${() => this._undoCheck(it, k.kind)}>${icon("undo-2")}Desfazer</button></div>
              ${restToday ? nothing : this._pickWho()
                ? this._renderWhoButtons(pts, (p) => this._closeSheet().then(() => this._markDone({ ...it, points: k.points || 0, part }, k.kind, p)))
                : html`<button class="btn primary kind-act" @click=${() => this._closeSheet().then(() => this._markDone({ ...it, points: k.points || 0, part }, k.kind))}>${icon("check")}${ui.verb}${pts > 0 && this._scoreOn() ? ` · +${pts}` : ""}</button>`}`
          : chk
          ? html`<div class="kind-state">${icon("circle-check")}<span>${cap(ui.done)}${chk.at ? ` ${dayDiff(new Date(chk.at), now) === 0 ? "hoje" : dateShort(new Date(chk.at), now)} às ${hm(new Date(chk.at))}` : chk.day ? ` ${dayDiff(fromYmd(chk.day), now) === 0 ? "hoje" : `em ${dateShort(fromYmd(chk.day), now)}`}` : ""}${chk.by ? ` · ${chk.by}` : ""}</span>${chk.day ? nothing : html`<button class="text-btn" @click=${() => this._undoCheck(it, k.kind)}>${icon("undo-2")}Desfazer</button>`}</div>`
          : (k.kind === "rotina" || k.kind === "manutencao") && this._pickWho()
            ? html`${this._renderWhoButtons(pts, (p) => this._closeSheet().then(() => this._markDone({ ...it, points: k.points || 0, part }, k.kind, p)))}${skip}`
          : k.kind === "rotina" || k.kind === "manutencao"
            ? html`<button class="btn primary kind-act" @click=${() => this._closeSheet().then(() => this._markDone({ ...it, points: k.points || 0, part }, k.kind))}>${icon("check")}${ui.verb}${pts > 0 && this._scoreOn() ? ` · +${pts}` : ""}</button>${skip}`
            : html`<button class="btn primary kind-act" @click=${() => this._check(it, k.kind).then(() => this._sheet === "event" && this._closeSheet())}>${icon("check")}${k.kind === "remedio" ? this._doseVerb(k.who, true) : ui.verb}</button>${skip}`;
      }
      const info = html`${facts.map(([ic, t, mark]) => html`<div class="fact">${mark || icon(ic)}<span>${t}</span></div>`)}
        ${k.notes ? html`<div class="fact notes">${icon("file-text")}<span>${k.notes}</span></div>` : nothing}`;
      if (parte === "info") return info;
      // 1.232.0: o Comprei mais e o Pôr na lista do remédio que a pessoa conta
      // 1.234.0: e o Lembrar alguém, na rotina e na manutenção que faltam
      const falta = action !== nothing && ["rotina", "manutencao"].includes(k.kind) && (!chk || (chk.part && !restToday));
      const acoes = k.kind === "remedio" ? html`${action}${this._renderEstoqueAcoes(e)}` : falta ? html`${action}${this._botaoLembrar({ key: e.key, summary: e.summary })}` : action;
      if (parte === "acoes") return acoes;
      return html`${info}${acoes}`;
    }

    /** 1.239.0 (GerencIA 1.204.0): o código do boleto ou do Pix da conta que falta pagar, para colar no app do banco, e o que conferir antes. */
    _renderCodigo(c, cls) {
      if (!c || c.pago || !c.codigo) return nothing;
      return html`<div class=${cls}>
        ${c.codigo_aviso ? html`<p class="cod-aviso">${c.codigo_aviso}</p>` : nothing}
        <button class="btn outline" @click=${() => this._copiaCodigo(c.codigo)}>${icon("copy")}Copiar código</button>
      </div>`;
    }

    /** Em http o navegador não tem a área de transferência: o texto vai por um campo escondido. */
    async _copiaTexto(texto, foi, erro = "Não consegui copiar.") {
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(texto);
        else {
          const campo = Object.assign(document.createElement("textarea"), { value: texto, readOnly: true });
          campo.style.cssText = "position:fixed;top:0;left:0;opacity:0";
          document.body.append(campo);
          campo.select();
          const copiou = document.execCommand("copy");
          campo.remove();
          if (!copiou) throw new Error("não copiou");
        }
        this._showToast(foi);
      } catch {
        this._showToast(erro);
      }
    }

    _copiaCodigo(codigo) {
      return this._copiaTexto(codigo, "Código copiado. Cole no app do banco.", "Não consegui copiar. Copie o código na conta, no GerencIA.");
    }

    _renderBillSheet() {
      const b = this._form.b;
      const c = ((this._ix().gerencia || {}).contas || []).find((x) => x.id === b.id) || b.c;
      const now = new Date(this._now);
      const due = fromYmd(c.vencimento);
      return html`
        ${this._fichaHead("receipt", c.descricao, html`GerencIA · <b>${c.pago ? `paga, vencimento ${dayLabel(due, now, { cap: false })}` : `${dayDiff(due, now) < 0 ? "Venceu" : "Vence"} ${dayLabel(due, now, { cap: false })}`}</b>`, !c.pago && dayDiff(due, now) < 0 ? "--ci:var(--rv-late)" : "")}
        <div class="ev-facts">
          <div class="fact">${icon("receipt")}<span><b>${formatMoney(c.valor)}</b>${c.tipo === "fatura" ? ` · ${plural(c.itens || 0, "compra", "compras")} na fatura` : c.tipo === "fixo" ? " · fixo do mês" : ""}</span></div>
          ${c.categoria ? html`<div class="fact">${icon("layers")}<span>${c.categoria}</span></div>` : nothing}
          ${c.conta ? html`<div class="fact">${icon("wallet")}<span>${c.conta}</span></div>` : nothing}
        </div>
        ${c.pago ? html`<p class="sheet-note">${icon("info")} Já está paga no GerencIA.</p>` : nothing}
        ${this._renderCodigo(c, "ficha-cod")}
        ${c.pago ? nothing : this._renderPagarQuando({ ...b, id: c.id, title: c.descricao }, now)}
        <div class="sheet-actions">
          ${c.pago
            ? html`<button class="btn outline" @click=${() => this._unpay({ ...b, id: c.id, title: c.descricao, source: "gerencia" }).then(() => this._closeSheet())}>${icon("undo-2")}Desfazer pagamento</button>`
            : html`<button class="btn primary" @click=${() => this._pay({ ...b, id: c.id, title: c.descricao, source: "gerencia" }).then(() => this._closeSheet())}>${icon("check")}Paguei</button>`}
        </div>`;
    }

    /** 1.228.0: a ficha do que sai no OdisseIA (só para ler): o dia, de quem é e o botão que abre lá. */
    _renderEstreiaSheet() {
      const { x } = this._form;
      const o = this._ix().odisseia || {};
      const dia = fromYmd(x.dia);
      return html`
        ${this._fichaHead(SAI_UI[x.tipo][0], x.titulo, html`OdisseIA · <b>${saiNome(x)}</b>`)}
        <div class="ev-facts">
          <div class="fact">${icon("calendar")}<span><b>${cap(dayLabel(dia, new Date(this._now)))}</b></span></div>
          ${x.quem.length ? html`<div class="fact">${icon("users")}<span>${x.quem.join(", ")}</span></div>` : nothing}
        </div>
        ${o.painel ? html`<div class="sheet-actions"><a class="btn outline" href=${o.painel} target="_top">${icon(SAI_UI[x.tipo][0])}Abrir o OdisseIA</a></div>` : nothing}`;
    }

    /**
     * 1.180.0: Hoje e Amanhã, o dia em que vou pagar (como o Hoje e o Amanhã das rotinas); o marcado tira. 1.230.0 (CR-R47): e o
     * Outro dia, com o mês do app aberto embaixo: um que vem marca o dia de pagar; um que já passou dá baixa nele (só com o
     * GerencIA que guarda o dia do pagamento; com um de antes, eles nem dá para escolher).
     */
    _renderPagarQuando(b, now) {
      const f = this._form;
      const em = (n) => ymd(addDays(startOfDay(now), n));
      const [hoje, amanha] = [em(0), em(1)];
      const plan = this._pagarEm(b.id, hoje);
      const outro = !!plan && plan !== hoje && plan !== amanha;
      const passado = (this._ix().gerencia || {}).paga_com_data === true;
      const bt = (on, ic, nome, run, mais = {}) => html`<button type="button" class="btn outline pagar-quando ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} aria-expanded=${mais.aberto == null ? nothing : String(mais.aberto)} @click=${run}>${icon(ic)}${nome}</button>`;
      const dia = (d) => () => (this._setForm({ mes: null }), this._pagarQuando(b, d));
      return html`<div class="kind-later pagar-em">
          ${bt(plan === hoje, "calendar-check", "Pagar hoje", dia(hoje))}
          ${bt(plan === amanha, "sunrise", "Pagar amanhã", dia(amanha))}
          ${/* até um ano na frente: sem o ano, o dia cabe numa linha */ ""}
          ${bt(outro, "calendar", outro ? otherLabel(plan, now).replace(/ de \d{4}$/, "") : "Outro dia", () => this._pagarAbreMes(outro ? plan : hoje), { aberto: !!f.mes })}
        </div>
        ${f.mes
          ? html`<div class="pagar-mes">${renderCalendar({
              icon,
              month: f.mes,
              value: plan,
              today: hoje,
              min: passado ? em(-60) : hoje,
              max: em(364),
              weekStart: this._app("week_start", 1),
              months: !!f.meses,
              onMonth: (mes) => this._setForm({ mes }),
              onMonths: (meses) => this._setForm({ meses }),
              onPick: (d) => (d < hoje ? this._pay(b, d).then(() => this._closeSheet()) : dia(d)()),
            })}${passado ? html`<p class="field-hint">Se a conta já foi paga, toque no dia do pagamento.</p>` : nothing}</div>`
          : nothing}`;
    }

    /** O Outro dia: abre o mês (o do dia marcado) embaixo dos botões, à vista; de novo, fecha. */
    _pagarAbreMes(dia) {
      this._setForm({ mes: this._form.mes ? null : monthOf(dia), meses: false });
      if (this._form.mes) this.updateComplete.then(() => {
        const c = this.renderRoot.querySelector(".pagar-mes");
        if (c && c.scrollIntoView) c.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    }

    // ------------------------------------------------------------ forms

    /** A calendar for a model: one named like it ("Remédios", "Casa"…), else the default one. */
    _kindCal(kind) {
      const w = this._writable();
      const re = { remedio: /rem[eé]dio|medica|sa[uú]de/i, conta: /conta|finan|pagar|boleto/i, rotina: /casa|lar|rotina|tarefa/i, manutencao: /manuten|casa|lar/i }[kind];
      const hit = re && w.find((c) => re.test(c.name) && c.canUpdate);
      return (hit || w.find((c) => c.id === this._defaultCal()) || w[0] || {}).id || null;
    }

    /** 1.230.0: o Adicionar com um exemplo da lista vazia; o que veio nele não conta como mudança (fechar não pergunta). */
    _abreExemplo(x) {
      this._openKindForm({ kind: x.kind });
      this._setForm(structuredClone(x));
      this._guardaAbriu();
    }

    _openKindForm({ kind = "remedio", ev = null, copy = false, date = null } = {}) {
      const writable = this._writable();
      const g = this._ix().gerencia || {};
      if (!writable.length && !(kind === "conta" && g.ligado) && !(ev && !copy)) {
        this._openSheet("nocal", {});
        return;
      }
      const today = startOfDay(new Date());
      const d = date ? startOfDay(date) : today;
      let f = {
        mode: "add",
        kind,
        cal: this._kindCal(kind),
        title: "",
        date: ymd(d),
        times: kind === "rotina" ? ["19:00"] : ["08:00"],
        allDay: kind !== "remedio",
        ...rruleToForm(kind === "conta" ? "" : "FREQ=DAILY", d),
        dose: "",
        tem: null, // 1.232.0: o Tenho em casa e o Sai a cada dose; null, a pessoa não mexeu (estoque-ui.js)
        sai: null,
        who: "",
        reveza: null, // 1.232.0: quem se reveza, na ordem do toque; null, uma pessoa só ou ninguém
        vez: "",
        perfil: "",
        medInfo: null,
        medBusy: false,
        medErr: "",
        alert: true,
        alto: false, // 1.235.0: Tocar no silencioso
        etiqueta: "", // 1.236.0: a lida no Adicionar (etiqueta-ui.js)
        value: "",
        repeat: "mensal",
        cada: { n: 2, unit: "meses" },
        dest: g.ligado ? "gerencia" : "cal",
        categoria: "",
        every: { n: 6, unit: "meses" },
        afterN: 2,
        afterU: "dias",
        period: "",
        skipHolidays: false,
        last: ymd(today),
        warn: 7,
        history: [],
        points: this._scoreOn() && (kind === "rotina" || kind === "manutencao") ? (kind === "rotina" ? 10 : 30) : 0,
        notes: "",
        location: "",
      };
      if (ev) {
        const k = ev.kind;
        const r = rruleToForm(ev.rrule, ev.start);
        // o remédio não tem o Todo mês: o de todo mês abre no A cada…
        if (k.kind === "remedio" && r.freq === "mensal") Object.assign(r, { freq: "intervalo", interval: 1, intervalU: "meses" });
        const cadaConta = cadaDaRegra(ev.rrule);
        const t = k.reveza ? (this._ix().vezes || {})[idDaVez(ev.cal, ev)] || { ordem: k.reveza } : {};
        f = {
          ...f,
          ...r,
          mode: copy ? "add" : "edit",
          dup: copy, // 1.188.0: o Duplicar, sem o Adicionar e abrir outro
          kind: k.kind,
          cal: copy ? (this._cal(ev.cal) && this._cal(ev.cal).canCreate ? ev.cal : this._kindCal(k.kind)) : ev.cal,
          origCal: ev.cal,
          uid: ev.uid,
          rid: copy ? null : ev.rid,
          raw: ev.raw, // 1.221.0: como estava ao abrir, para o Salvar saber se outra pessoa mudou (mudou.js)
          title: ev.summary,
          date: ymd(ev.start),
          times: ev.allDay ? ["09:00"] : [hm(ev.start)],
          allDay: ev.allDay,
          dose: k.dose || "",
          who: k.who || "",
          reveza: t.ordem || null,
          vez: t.vez || "",
          perfil: k.kind === "remedio" && this._personMeta ? this._personMeta(k.who || "").perfil : "",
          medInfo: k.kind === "remedio" && this._medInfoOf ? this._medInfoOf(ev.summary, k.who || "") : null,
          medBusy: false,
          medErr: "",
          alert: k.alert !== false,
          alto: !!k.alto,
          value: k.value != null ? String(k.value.toFixed(2)).replace(".", ",") : "",
          repeat: !cadaConta ? "nao" : cadaConta.n > 1 || !CADA_CONTA[cadaConta.unit] ? "outro" : cadaConta.unit === "anos" ? "anual" : "mensal",
          cada: cadaConta && (cadaConta.n > 1 || !CADA_CONTA[cadaConta.unit]) ? cadaConta : f.cada,
          dest: "cal",
          every: k.every || f.every,
          warn: k.warn ?? 7,
          history: k.history || [],
          last: (k.history && k.history[0]) || f.last,
          points: k.points || 0,
          period: (ev.allDay && k.period) || "",
          skipHolidays: !!k.skipHolidays,
          notes: k.notes || "",
          location: ev.location || "",
          // the names, kept when the lists of the ResolvIA are not here
          roomNames: namesOf(k.rooms, k.room),
          equipNames: namesOf(k.equips, k.equip),
          equips: [],
        };
        if ((k.kind === "manutencao" || k.kind === "rotina") && (f.roomNames.length || f.equipNames.length)) {
          const { rooms, items } = this._invLists();
          // by the name: the item in the first room, else in one of the rooms, else any
          const pick = (n) => {
            const same = items.filter((x) => foldText(x.nome) === foldText(n));
            return same.find((x) => foldText(x.roomName) === foldText(f.roomNames[0] || "")) || same.find((x) => f.roomNames.some((r) => foldText(x.roomName) === foldText(r))) || same[0];
          };
          f.equips = [...new Set(f.equipNames.map((n) => (pick(n) || {}).id).filter(Boolean))];
          // every room by its name (a maintenance can have several); the first one is f.room
          f.rooms = f.roomNames.map((n) => (rooms.find((c) => foldText(c.nome) === foldText(n)) || {}).id).filter(Boolean);
          f.room = f.rooms[0] || null;
        }
        // a routine that comes back N days after done (one event, no repetition rule)
        if (k.kind === "rotina" && k.after && !ev.rrule) Object.assign(f, { freq: "depois", afterN: k.after.n, afterU: k.after.unit });
        f.wasAfter = f.freq === "depois";
        f.serie = f.mode === "edit" && !!(ev.rrule || ev.rid); // 1.182.0: uma que se repete, que pode virar a Depois de feita
        // 1.219.0: a regra como está na agenda (os dias, o fim, o que a janela não mostra): fica, se a repetição não muda
        f.regra = String(ev.rrule || "").replace(/^RRULE:/, "");
        f.regraDe = daRepeticao(f);
        f.noMesDe = f.noMes;
        Object.assign(f, abriuNaVez(f.regra, f.date));
      }
      if (!ev) f = this._comInicio(f);
      if (f.mode === "edit" && this._oQueHavia) this._oQueHavia(ev);
      this._openSheet("form", f);
      if (f.mode === "add") {
        this.updateComplete.then(() => {
          const ta = this.renderRoot.querySelector(".sheet .ev-title-input");
          if (ta) ta.focus();
        });
      }
    }

    _kindRrule(f, allDay, start) {
      const certa = (r) => noDiaCerto(r, ymd(start), diaDaSerie(f)); // 1.221.0: do dia 29 em diante, o último dos meses curtos
      if (f.regra && f.regraDe === daRepeticao(f)) return certa(f.regra);
      let r;
      if (f.freq === "diario") r = "FREQ=DAILY";
      else if (f.freq === "alternado") r = "FREQ=DAILY;INTERVAL=2";
      else if (f.freq === "intervalo") {
        const c = cadaCerto({ n: f.interval, unit: f.intervalU || "dias" }, CADA_MAX, "A cada");
        r = rruleDe(c) + (c.unit === "semanas" ? diasDaRegra(f.byday) : "");
      } else if (f.freq === "semana") r = `FREQ=WEEKLY${diasDaRegra(f.byday)}`;
      else if (f.freq === "mensal") r = "FREQ=MONTHLY";
      else return null;
      r = regraDaJanela(r, f);
      if (f.dur !== "sempre") {
        const end = f.dur === "ate" ? fromYmd(f.until) : addDays(start, Math.max(1, Number(f.days) || 1) - 1);
        if (end < start) throw new Error("A data final é antes do começo");
        r += allDay ? `;UNTIL=${ymd(end).replace(/-/g, "")}` : `;UNTIL=${utcStamp(new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59))}`;
      }
      return certa(r);
    }

    /** The form as Home Assistant events (one per time of day). */
    _kindEvents(f, { keepRrule = true } = {}) {
      const title = (f.title || "").trim();
      if (!title) throw Object.assign(new Error(f.kind === "remedio" ? "Qual é o remédio?" : "Dê um nome"), { campo: "title" });
      const k = { kind: f.kind, notes: f.notes };
      if (f.kind === "remedio") Object.assign(k, { dose: f.dose, who: f.who, alert: f.alert, ...(f.alto ? { alto: true } : {}) });
      else if (f.kind === "rotina") {
        const ordem = f.freq === "uma" ? null : f.reveza;
        if (ordem && ordem.length < 2) throw Object.assign(new Error("Escolha 2 pessoas ou mais para revezar"), { campo: "who" });
        Object.assign(k, { who: ordem ? "" : f.who, reveza: ordem, points: Math.max(0, Math.round(Number(f.points) || 0)), period: f.allDay ? f.period || "" : "" });
        if (f.freq === "depois") Object.assign(k, { after: cadaCerto({ n: f.afterN, unit: f.afterU || "dias" }, CADA_MAX, "Volta"), history: f.mode === "edit" ? f.history || [] : [] });
        // the rooms (only rooms for a routine, one or several; an equipment written in the calendar stays)
        const { rooms } = this._invLists();
        const picked = (f.rooms || (f.room ? [f.room] : [])).map((id) => rooms.find((c) => c.id === id)).filter(Boolean);
        k.rooms = picked.length ? picked.map((c) => c.nome) : rooms.length ? [] : f.roomNames || [];
        k.equips = f.equipNames || [];
        if (f.skipHolidays) k.skipHolidays = true; // 1.190.0: Pular feriados
      }
      else if (f.kind === "conta") {
        k.value = parseMoney(f.value);
        if (!k.value) throw Object.assign(new Error("Coloque o valor"), { campo: "value" });
      } else {
        if (!f.every) throw new Error("Escolha de quanto em quanto tempo");
        const every = cadaCerto(f.every, EVERY_MAX, "A cada");
        const warn = cadaCerto({ n: f.warn, unit: "dias" }, WARN_MAX, "Mostrar na tela inicial").n;
        Object.assign(k, { who: f.who, every, warn, history: f.mode === "edit" ? f.history : f.last ? [f.last] : [], points: Math.max(0, Math.round(Number(f.points) || 0)) });
        // the rooms and the equipments, by name; with equipments, the rooms are theirs; without the lists of
        // the ResolvIA here, what it had stays
        const { rooms, items } = this._invLists();
        const eqs = (f.equips || []).map((id) => items.find((x) => x.id === id)).filter(Boolean);
        // several rooms without equipments; with equipments, the rooms are theirs
        const picked = (f.rooms || (f.room ? [f.room] : [])).map((id) => rooms.find((c) => c.id === id)).filter(Boolean);
        k.equips = items.length ? eqs.map((x) => x.nome) : f.equipNames || [];
        k.rooms = eqs.length ? [...new Set(eqs.map((x) => x.roomName).filter(Boolean))] : picked.length ? picked.map((c) => c.nome) : rooms.length ? [] : f.roomNames || [];
      }
      const base = { summary: title, description: buildDescription(k) };
      if ((f.location || "").trim()) base.location = f.location.trim();
      if (f.kind === "manutencao") {
        const due = f.mode === "edit" ? fromYmd(f.date) : addEvery(fromYmd(f.last || ymd(new Date())), k.every);
        return [{ ...base, start: ymd(due), end: ymd(addDays(due, 1)) }];
      }
      if (f.kind === "conta") {
        const data = dataDaJanela(f, keepRrule);
        const ev = { ...base, start: data, end: ymd(addDays(fromYmd(data), 1)) };
        // 1.219.0: sem mexer na repetição, a regra de antes inteira (uma conta com fim perdia o fim ao mudar o valor)
        const regra = () => (f.regra && f.regraDe === daRepeticao(f) ? f.regra : regraDaJanela(f.repeat === "outro" ? rruleDe(cadaCerto(f.cada, CADA_MAX, "Repete a cada")) : f.repeat === "anual" ? "FREQ=YEARLY" : "FREQ=MONTHLY", f));
        if (keepRrule && f.repeat !== "nao") ev.rrule = noDiaCerto(regra(), f.date, diaDaSerie(f));
        return [ev];
      }
      let day = fromYmd(dataDaJanela(f, keepRrule));
      const porSemana = f.freq === "semana" || (f.freq === "intervalo" && f.intervalU === "semanas");
      if (porSemana) {
        if (!f.byday.length) throw new Error("Escolha os dias da semana");
        if (f.mode === "add") for (let i = 0; i < 7 && !f.byday.includes(day.getDay()); i++) day = addDays(day, 1);
      }
      const allDay = f.kind === "rotina" && f.allDay;
      const rrule = keepRrule ? this._kindRrule(f, allDay, day) : null;
      const extra = rrule ? { rrule } : {};
      if (allDay) return [{ ...base, start: ymd(day), end: ymd(addDays(day, 1)), ...extra }];
      const times = [...new Set((f.times || []).filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort();
      if (!times.length) throw new Error("Escolha o horário");
      const len = f.kind === "remedio" ? 15 : 30;
      // Starting today, a time that already passed starts on the next day of the rule
      // (so a remédio created at 19h does not show this morning's dose as late).
      const nextDay = (d) => {
        if (f.freq === "alternado") return addDays(d, 2);
        if (f.freq === "intervalo" && !porSemana) return vezSeguinte(d, { n: Number(f.interval) || 1, unit: f.intervalU || "dias" });
        if (f.freq === "mensal") return mesmoDiaDepois(d, 1);
        if (porSemana) {
          // o próximo dia marcado; a cada 2 semanas ou mais, os da semana de d e depois os da semana daqui a N (a segunda abre a semana)
          let n = addDays(d, 1);
          for (let i = 0; i < 7 && !f.byday.includes(n.getDay()); i++) n = addDays(n, 1);
          const pula = f.freq === "semana" ? 0 : Number(f.interval) - 1;
          return (n.getDay() + 6) % 7 > (d.getDay() + 6) % 7 && dayDiff(n, d) < 7 ? n : addDays(n, 7 * pula);
        }
        return addDays(d, 1);
      };
      const now = new Date();
      return times.map((t) => {
        const [h, m] = t.split(":").map(Number);
        let d = day;
        if (f.mode === "add" && f.freq !== "uma" && f.freq !== "depois" && new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m) < now) d = fromYmd(noFimDoMes(ymd(nextDay(d)), fimDaJanela(f)));
        const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
        return { ...base, start: isoLocal(s), end: isoLocal(new Date(s.getTime() + len * 60000)), ...extra };
      });
    }

    async _saveKindForm(outro = false) {
      // a revisão: o Enter de novo (ou a tecla repetida) enquanto grava não salva duas vezes
      if (this._form.saving) return;
      let f = this._tiraFrase(); // 1.233.0: o nome sem a data que ele disse
      if (f.kind === "tarefa") return this._saveTodoForm(outro);
      if (f.kind === "conta" && f.dest === "gerencia" && f.mode === "add") {
        const valor = parseMoney(f.value);
        if (!(f.title || "").trim()) { this._showToast("Dê um nome à conta"); return this._recusar("title"); }
        if (!valor) { this._showToast("Coloque o valor"); return this._recusar("value"); }
        // 1.219.0: o Outro: o GerencIA guarda de N em N meses
        let repete = { repete: f.repeat };
        if (f.repeat === "outro") {
          try {
            const c = cadaCerto(f.cada, CADA_CONTA, "Repete a cada");
            const cada = c.unit === "anos" ? 12 * c.n : c.n;
            repete = cada === 1 ? { repete: "mensal" } : cada === 12 && !fimDaJanela(f) ? { repete: "anual" } : { repete: "meses", cada };
          } catch (err) {
            return this._showToast(err.message);
          }
        }
        this._setForm({ saving: true });
        try {
          await this.api.newBill({ descricao: f.title.trim(), valor, vencimento: dataDaJanela(f), ...repete, ...noMesDaConta(f), categoria: f.categoria || "" });
          if (outro) return this._abrirOutro(() => this._openKindForm({ kind: "conta" }));
          this._haptic("success");
          this._closeSheet();
          this._showToast("Conta criada no GerencIA");
        } catch (err) {
          if (this._sheet === "form") this._setForm({ saving: false });
          this._showToast(naoDeu("O GerencIA não criou", err));
        }
        return;
      }
      const errado = this._estoqueErro(f);
      if (errado) return this._showToast(errado);
      if (this._soEstoque(f)) {
        this._setForm({ saving: true });
        const falha = await this._saveEstoqueFromForm(f);
        if (!falha) return this._done("Remédio salvo", f.cal);
        this._setForm({ saving: false });
        return this._showToast(falha);
      }
      let evs;
      try {
        // 1.221.0: o Adicionar de novo (mudou.js) põe de volta o da janela, com o dia e os dias feitos dela
        evs = this._kindEvents(f.deNovo ? { ...f, mode: "edit" } : f);
      } catch (err) {
        this._showToast(err.message);
        this._recusar(err.campo);
        return;
      }
      const cal = this._cal(f.cal);
      if (!cal) return this._showToast("Escolha o calendário");
      if (await this._outroMudou(f)) return;
      f = this._form;
      const ev = evs[0];
      // 1.182.0 (o dono: "o 'depois de feita' não consigo alterar para depois de feita em uma tarefa já cadastrada, deve
      // deixar"): uma rotina que se repete vira a que volta N dias depois de feita: um evento só, no dia desta vez (o ev,
      // sem a regra), e a série sai daqui em diante (com o rid; sem ele, a série toda)
      if (f.mode === "edit" && f.kind === "rotina" && f.freq === "depois" && !f.wasAfter && f.serie) {
        this._setForm({ saving: true });
        try {
          await this._mudarEvento(f, ev, { outro: true, ...(f.rid ? { recurrenceId: f.rid, range: "THISANDFUTURE" } : {}) });
          this._done(`Rotina salva · volta ${quanto({ n: f.afterN, unit: f.afterU || "dias" })} depois de feita`, f.cal, ev.start);
        } catch (err) {
          if (this._sheet === "form") this._setForm({ saving: false });
          this._showToast(naoDeu("Não consegui salvar", err));
        }
        return;
      }
      if (f.mode === "edit" && f.rid && cal.canUpdate) {
        this._openSubSheet("scope", { action: "edit", ...f, event: ev }); // o X da pergunta volta para esta janela
        return;
      }
      this._setForm({ saving: true });
      const label = KIND_UI[f.kind].label;
      const o = ["rotina", "manutencao", "conta"].includes(f.kind) ? "a" : "o"; // Rotina criada, Remédio criado
      // a revisão: com vários horários, os já criados ficam anotados no formulário; o Salvar de novo cria só o resto
      const criados = [...(f.criados || [])];
      const chave = (e) => `${f.cal}|${e.summary}|${e.start}`;
      try {
        if (f.mode === "add") {
          const { pedido, deNovo } = this._numeroDoSalvar(f);
          for (const e of evs) {
            if (criados.includes(chave(e))) continue;
            await this.api.createEvent(f.cal, e, { pedido: `${pedido}|${e.start}`, deNovo, etiqueta: f.etiqueta });
            criados.push(chave(e));
          }
          // 1.193.0: os anexos escolhidos vão para o item novo (o primeiro horário; os outros veem os mesmos)
          if ((f.anexosNovos || []).length && this._anexarNovos) this._anexarNovos(f, ev);
          // 1.204.0: guarda as Informações médicas buscadas no cadastro (e o perfil escolhido para quem toma)
          if (f.kind === "remedio" && this._saveMedInfoFromForm) await this._saveMedInfoFromForm(f);
          const falha = await this._saveEstoqueFromForm(f);
          // 1.187.0: o Adicionar e abrir outro: o mesmo tipo, no mesmo calendário
          if (outro) {
            this._abrirOutro(() => {
              this._openKindForm({ kind: f.kind });
              if (this._form && this._cal(f.cal)) {
                this._form = { ...this._form, cal: f.cal };
                this._guardaAbriu();
              }
            }, f.cal);
            if (falha) this._showToast(falha);
          } else this._done(falha ? falha : evs.length > 1 ? `${label} criad${o}: ${evs.length} horários ${emCal(this, cal, 20)}` : `${label} criad${o} ${emCal(this, cal)}`, f.cal, ev.start);
        } else {
          await this._mudarEvento(f, ev);
          if (f.kind === "remedio" && this._saveMedInfoFromForm) await this._saveMedInfoFromForm(f);
          const falha = await this._saveEstoqueFromForm(f);
          this._done(falha ? falha : f.cal !== f.origCal ? `${label} movid${o} ${emCal(this, cal, 24, "para")}` : `${label} salv${o}${f.rid && !cal.canUpdate ? " · a série recomeça neste dia" : ""}`, f.cal, ev.start);
        }
      } catch (err) {
        if (this._sheet === "form") this._setForm({ saving: false, criados });
        const feitos = evs.filter((e) => criados.includes(chave(e))).length;
        this._showToast(feitos && f.mode === "add" ? `Criei ${feitos} de ${evs.length} horários. ${naoDeu("Não consegui o resto", err)}` : naoDeu("Não consegui salvar", err));
      }
    }

    /** Model chips at the top of "Adicionar": pick one and the form changes. */
    _renderModelChips(current) {
      const f = this._form;
      return html`<div class="field model-field"><span class="flabel">Tipo<span class="fl-val">· ${(KIND_UI[current] || KIND_UI[""]).label}</span></span><div class="model-strip" role="radiogroup" aria-label="Modelo">
        ${Object.entries(KIND_UI)
          // "evento" is only for marking a plain event Feito: the Evento of this strip is ""
          .filter(([k]) => k !== "evento" && (k !== "tarefa" || this._todoLists().length))
          .map(
            ([k, ui]) => html`<button class="model ${current === k ? "on" : ""}" role="radio" aria-checked=${current === k ? "true" : "false"} @click=${() => {
              if (current === k) return;
              const date = f.date ? fromYmd(diaSemFrase(f)) : null;
              // 1.222.0: o que foi escrito segue para a janela do outro tipo
              const leva = Object.fromEntries(["title", "location", "notes"].filter((c) => String(f[c] || "").trim()).map((c) => [c, f[c]]));
              if (k === "tarefa") this._openTodoForm({ date });
              else if (k) this._openKindForm({ kind: k, date });
              else this._openForm({ date });
              if (Object.keys(leva).length) this._setForm(leva);
              if (leva.title) this._setForm({ fraseNao: f.fraseNao, ...this._dataDoTitulo(leva.title) }); // 1.233.0: a data do nome, na janela nova
            }}>${icon(ui.icon)}<span>${ui.label}</span></button>`,
          )}
      </div></div>`;
    }

    /** The date of a form: the shortcuts and Outra data, with the month right under them (datepick.js). kind: "futuro"
     * (Hoje, Amanhã, Sábado, Próx. semana) or "passado" (Hoje and Ontem, nothing after today). */
    _dateField(label, value, onPick, id, { kind = "futuro" } = {}) {
      return datePickField(label, value, (v) => v && onPick(v), { kind, max: kind === "passado" ? ymd(new Date()) : "", weekStart: this._app("week_start", 1), bid: id });
    }

    /** pets: whether pets are among the choices (they take medicines, but do no chores). */
    _whoField(label, { pets = false } = {}) {
      const f = this._form;
      const all = this._ix().people || [];
      const isPet = (n) => all.some((p) => p.pet && foldText(p.name) === foldText(n));
      // 1.232.0 (CR-R02): Revezar, na rotina que se repete: as pessoas na ordem do toque, com o número de cada uma
      const ordem = f.kind === "rotina" && f.freq !== "uma" ? f.reveza : null;
      const names = [...new Set([...all.filter((p) => pets || !p.pet).map((p) => p.name), ...(f.who ? [f.who] : []), ...(ordem || [])])];
      const reveza = () => this._setForm(ordem ? { reveza: null, who: ordem.includes(f.vez) ? f.vez : ordem[0] || "" } : { reveza: f.who ? [f.who] : [], who: "" });
      const pickWho = (n) => {
        if (ordem) return this._setForm({ reveza: ordem.includes(n) ? ordem.filter((x) => x !== n) : [...ordem, n].slice(0, MAX_REVEZA) });
        const who = f.who === n ? "" : n;
        if (f.kind === "remedio" && this._personMeta) {
          const perfil = who ? this._personMeta(who).perfil : "";
          return this._setForm({ who, perfil });
        }
        return this._setForm({ who });
      };
      return html`<div class="field">
        <span class="flabel">${label}</span>
        <div class="chip-row" role="group" aria-label=${label} data-obrigatorio="who">
          ${names.map((n) => {
            const i = ordem ? ordem.indexOf(n) : -1;
            const on = ordem ? i >= 0 : f.who === n;
            return html`<button class="pick person list ${on ? "on" : ""}" style=${corPessoa(this, n)} aria-pressed=${on ? "true" : "false"} @click=${() => pickWho(n)}><span class="avatar sm">${i >= 0 ? i + 1 : isPet(n) ? icon("paw-print") : initial(n)}</span><span>${n}</span></button>`;
          })}
          ${f.kind === "rotina" && f.freq !== "uma" && (names.length > 1 || ordem) ? html`<button class="pick person todos ${ordem ? "on" : ""}" aria-pressed=${ordem ? "true" : "false"} @click=${reveza}><span class="avatar sm">${icon("repeat")}</span><span>Revezar</span></button>` : nothing}
        </div>
        ${ordem ? html`<div class="field-hint">${icon("info")}<span>Toque nas pessoas na ordem da vez. Quando a rotina fica feita, a vez passa para a próxima.</span></div>` : nothing}
      </div>`; // 1.154.0 (o dono: "tira essa info de outra pessoa, é desnecessário para o dia a dia"): sem o «Outra pessoa: adicione em Mais › Avisos»
    }

    _freqField(label = "Repete") {
      const f = this._form;
      const opts = [
        ["diario", "Todo dia"],
        ["alternado", "Dia sim, dia não"],
        ["semana", "Dias da semana"],
        ["intervalo", "A cada…"],
        ...(f.kind === "rotina" ? [["mensal", "Todo mês"], ["depois", "Depois de feita"]] : []),
        ["uma", "Só uma vez"],
      ];
      // editing: a routine that comes back after done stays one; 1.182.0 (o dono: "o 'depois de feita' não consigo alterar
      // para depois de feita em uma tarefa já cadastrada, deve deixar"): uma que se repete pode virar uma (o _saveKindForm)
      const allowed = f.mode === "edit" && f.kind === "rotina" && f.wasAfter ? opts.filter(([k]) => k === "depois") : opts;
      const cada = { n: f.interval, unit: f.intervalU || "dias" };
      const volta = { n: f.afterN, unit: f.afterU || "dias" };
      return html`<div class="field">
        <span class="flabel">${label}</span>
        ${(() => {
          // two lines at most: 7 -> 4 + 3, 5 or 6 -> 3 + the rest; the last one fills the gap
          const grade = (lista) => {
            const n = lista.length;
            const cols = n <= 4 ? n : n <= 6 ? 3 : 4;
            const span = n % cols ? cols - (n % cols) + 1 : 1;
            return html`<div class="seg seg-grid" role="radiogroup" aria-label=${label} data-n=${n} style="grid-template-columns:repeat(${cols},1fr)">${lista.map(
              ([k, l], i) => html`<button class=${f.freq === k ? "on" : ""} role="radio" aria-checked=${f.freq === k ? "true" : "false"} data-valor=${f.freq !== k ? nothing : k === "intervalo" ? `A cada ${quanto(cada)}` : k === "depois" ? `Volta ${quanto(volta)} depois de feita` : nothing} style=${i === n - 1 && span > 1 ? `grid-column:span ${span}` : ""} @click=${() => this._setForm({ freq: k })}>${icon(FREQ_IC[k])}<span>${l}</span></button>`,
            )}</div>`;
          };
          // 1.222.0 (o dono: «em telas grandes para deixar o a cada x dias na mesma linha»): no computador, o que abre número
          // fica embaixo das outras escolhas, com o número ao lado dele (como ao editar a rotina Depois de feita)
          const aoLado = this._desk && allowed.length > 1 && (f.freq === "intervalo" || f.freq === "depois");
          return aoLado ? [grade(allowed.filter(([k]) => k !== f.freq)), grade(allowed.filter(([k]) => k === f.freq))] : grade(allowed);
        })()}
        ${/* 1.219.0: em dias, semanas, meses ou anos (o Outro das frequências); a de semanas também com os dias */ ""}
        ${f.freq === "intervalo" ? outroLinha({ e: cada, max: CADA_MAX, antes: "A cada", rotulo: "De quanto em quanto tempo", muda: (e) => this._setForm({ interval: e.n, intervalU: e.unit }) }) : nothing}
        ${f.freq === "depois" ? outroLinha({ e: volta, max: CADA_MAX, antes: "Volta em", rotulo: "Tempo depois de feita", muda: (e) => this._setForm({ afterN: e.n, afterU: e.unit }) }) : nothing}
        ${noMesLinha(f, (noMes) => this._setForm({ noMes }))}
        ${this._curtos(f.freq === "mensal" ? "MONTHLY" : f.freq === "intervalo" ? freqDaUnidade(cada.unit) : "")}
        ${f.freq === "semana" || (f.freq === "intervalo" && cada.unit === "semanas")
          ? html`<div class="wdp-row" role="group" aria-label="Dias da semana">
              ${[0, 1, 2, 3, 4, 5, 6].map((d) => {
                const on = f.byday.includes(d);
                return html`<button class="wdp ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} aria-label=${WEEKDAYS_SHORT[d]} @click=${() => this._setForm({ byday: on ? f.byday.filter((x) => x !== d) : [...f.byday, d] })}><span class="wdp-l">${WD_LETTER[d]}</span><span class="wdp-n">${cap(WEEKDAYS[d])}</span></button>`;
              })}
            </div>`
          : nothing}
      </div>`;
    }

    /** 1.221.0: do dia 29 em diante, o que acontece nos meses sem o dia (embaixo do Repete). */
    _curtos(freq) {
      const t = !fimDaJanela(this._form) && noMesCurto(freq, this._form);
      return t ? html`<div class="field-hint">${icon("info")}<span>${t}</span></div>` : nothing;
    }

    /** Points for whoever does it (Recompensas). */
    _pointsField() {
      const f = this._form;
      const n = Number(f.points) || 0;
      const outro = !!f.ptsOutro || ![0, 5, 10, 20, 30, 50].includes(n);
      return html`<div class="field">
        <span class="flabel">Pontos para quem fizer</span>
        <div class="chip-row c4 pts-row">
          ${[0, 5, 10, 20, 30, 50].map((v) => html`<button class="pick ${n === v && !outro ? "on" : ""}" @click=${() => this._setForm({ points: v, ptsOutro: false })}>${icon(v ? "trophy" : "x")}<span>${v ? `+${v}` : "Sem pontos"}</span></button>`)}
          <button class="pick ${outro ? "on" : ""}" @click=${() => this._setForm({ ptsOutro: true })}>${icon("pencil")}<span>Outro</span></button>
        </div>
        ${outro ? html`<div class="time-row"><input type="text" inputmode="numeric" maxlength="4" class="num-input" .value=${String(n)} aria-label="Outro valor de pontos" @input=${(e) => this._setForm({ points: soNumero(e), ptsOutro: true })} /><span class="tl">pontos</span></div>` : nothing}
        ${n > 0 && !this._scoreOn() ? html`<span class="field-hint">${icon("trophy")}<span>O placar está desligado (aba <b>Recompensas</b>).</span></span>` : nothing}
      </div>`;
    }

    _durField(label) {
      const f = this._form;
      if (f.freq === "uma") return nothing;
      const opts = f.kind === "remedio" ? [["sempre", "Uso contínuo"], ["dias", "Por alguns dias"], ["ate", "Até uma data"]] : [["sempre", "Sem data para acabar"], ["ate", "Até uma data"]];
      return html`<div class="field">
        <span class="flabel">${label}</span>
        <div class="chip-row dur-op" data-n=${opts.length}>${opts.map(([k, l]) => html`<button class="pick ${f.dur === k ? "on" : ""}" data-valor=${f.dur !== k ? nothing : k === "dias" ? `Por ${plural(Number(f.days) || 1, "dia", "dias")}` : k === "ate" && f.until ? `Até ${dateShort(fromYmd(f.until), new Date(this._now || Date.now()))}` : nothing} @click=${() => this._setForm({ dur: k })}>${icon(DUR_IC[k])}<span>${l}</span></button>`)}</div>
        ${f.dur === "dias" ? html`<div class="time-row" data-do-outro><span class="tl">Por</span><input type="text" inputmode="numeric" maxlength="3" class="num-input" .value=${String(f.days)} @input=${(e) => this._setForm({ days: soNumero(e) })} /><span class="tl">dias</span></div>` : nothing}
        ${f.dur === "ate" ? html`<date-pick class="dp-until" .value=${f.until || ""} kind="nenhum" .min=${f.date} .weekStart=${this._app("week_start", 1)} .bid=${"kf-until"} .label=${"Até"} @pick=${(e) => e.detail.value && this._setForm({ until: e.detail.value })}></date-pick>` : nothing}
      </div>`;
    }

    _calField() {
      const f = this._form;
      const writable = this._writable();
      const targets = f.mode === "edit" ? (f.rid ? writable.filter((c) => c.id === f.cal) : writable.filter((c) => c.id === f.origCal || (this._cal(f.origCal) && this._cal(f.origCal).canDelete))) : writable;
      if (targets.length <= 1) return nothing;
      const op = calOpcoes(this, targets); // 1.154.0: a pessoa no lugar do calendário dela
      return html`<div class="field">
        <span class="flabel">${op.pessoas ? "De quem" : "Calendário"}</span>
        <div class="chip-row">${op.lista.map(({ c, label }) => html`<button class="pick list ${f.cal === c.id ? "on" : ""}" style=${corCal(this, c)} @click=${() => this._setForm({ cal: c.id })}><span class="dot"></span><span>${label}</span></button>`)}</div>
      </div>`;
    }

    _renderKindForm() {
      const f = this._form;
      if (f.kind === "tarefa") return this._renderTodoForm();
      const K = f.kind;
      const ui = KIND_UI[K];
      const now = new Date();
      const g = this._ix().gerencia || {};
      const toGerencia = K === "conta" && f.dest === "gerencia" && f.mode === "add";
      const contaOutro = !toGerencia || (g.repete || []).includes("meses");
      const titles = {
        remedio: ["Remédio", "Ex.: Cálcio 50 mg"],
        conta: ["Conta", "Ex.: Conta de luz, Internet"],
        rotina: ["Rotina", "Ex.: Regar as plantas, Tirar o lixo"], // 1.221.0: a Tarefa é outro tipo (a do ResolvIA)
        manutencao: ["O que fazer", "Ex.: Trocar o filtro de água"],
      }[K];
      const notes = html`<div class="field fold-txt"><span class="flabel">Observações${(f.notes || "").trim() ? html`<span class="fl-val">· ${f.notes.trim().split("\n")[0]}</span>` : nothing}</span><textarea rows="2" aria-label="Observações" .value=${f.notes} placeholder=${K === "remedio" ? "Ex.: tomar em jejum, depois do almoço" : "Detalhes"} @input=${(e) => this._setForm({ notes: e.target.value })}></textarea></div>`;
      let body;
      if (K === "remedio") {
        const timeEdit = f.mode === "add";
        const doseVal = [(f.dose || "").trim(), (f.times || []).join(", ")].filter(Boolean).join(" · ");
        const doseInput = html`<input type="text" aria-label="Dose" .value=${f.dose} placeholder="Ex.: 1 comprimido, 10 gotas, 1 caneta" @input=${(e) => this._setForm({ dose: e.target.value })} />`;
        const timesBox = html`<div class="times">
          ${f.times.map(
            (t, i) => html`<span class="time-pill">${timeField(t, (v) => this._setForm({ times: f.times.map((x, j) => (j === i ? v : x)) }), { label: `Horário ${i + 1}` })}${f.times.length > 1 ? html`<button class="icon-btn mini" aria-label="Tirar horário" @click=${() => this._setForm({ times: f.times.filter((_, j) => j !== i) })}>${icon("x")}</button>` : nothing}</span>`,
          )}
          ${timeEdit && f.times.length < 8 ? html`<button class="pick ghost" @click=${() => this._setForm({ times: [...f.times, "12:00"] })}>${icon("plus")}<span>Horário</span></button>` : nothing}
        </div>`;
        body = html`
          <div class="field">
            <span class="flabel">${timeEdit ? "Dose e horários" : "Dose e horário"}${doseVal ? html`<span class="fl-val">· ${doseVal}</span>` : nothing}</span>
            ${timeEdit
              ? html`${doseInput}<div class="med-times"><div class="chip-row com-baixo">${DOSE_PRESETS.map(([l, t]) => html`<button class="pick ${f.times.join() === t.join() ? "on" : ""}" @click=${() => this._setForm({ times: [...t] })}>${icon("clock")}<span>${l}</span></button>`)}</div>${timesBox}</div>`
              : html`<div class="med-dose-row">${doseInput}${timesBox}</div>`}
          </div>
          ${this._whoField("Quem toma", { pets: true })}
          ${/* 1.221.0 (um nome para cada coisa): Repete e Começa, como no evento e na rotina, também ao editar */ ""}
          ${this._freqField()}
          ${this._dateField("Começa", f.date, (v) => this._setForm({ date: v }), "kf-date")}
          ${this._durField("Por quanto tempo")}
          ${this._calField()}
          ${/* 1.117.2 (o dono: "tirar aviso no celular daqui, já está configurado nas configurações"): o aviso de cada remédio
             segue Mais › Avisos; o que estava gravado (sem aviso) continua valendo */ ""}
          ${notes}
          ${this._renderMedInfoForm ? this._renderMedInfoForm(f) : nothing}`;
      } else if (K === "conta") {
        body = html`
          <label class="field"><span class="flabel">Valor</span><span class="money"><span>R$</span><input type="text" inputmode="decimal" data-obrigatorio="value" aria-required="true" aria-invalid=${this._falta === "value" ? "true" : "false"} .value=${f.value} placeholder="0,00" @input=${(e) => this._setForm({ value: e.target.value })} /></span></label>
          ${this._dateField(f.repeat === "nao" ? "Vence" : "Primeiro vencimento", dataDaJanela(f), (v) => this._setForm({ date: v }), "kf-date")}
          ${/* 1.219.0: o Outro, a cada N; na que vai para o GerencIA, em meses ou anos, e só no que aceita */ ""}
          <div class="field"><span class="flabel">Repete</span>
            <div class="chip-row ${contaOutro ? "c4" : "c3"}">${[["nao", "Não"], ["mensal", "Todo mês"], ["anual", "Todo ano"]].map(([k, l]) => html`<button class="pick ${f.repeat === k ? "on" : ""}" @click=${() => this._setForm({ repeat: k })}>${icon(k !== "nao" ? "repeat" : "x")}<span>${l}</span></button>`)}${contaOutro ? outroBotao({ on: f.repeat === "outro", dito: `A cada ${quanto(f.cada)}`, abre: () => this._setForm({ repeat: "outro" }) }) : nothing}</div>
            ${f.repeat === "outro" ? outroLinha({ e: f.cada, max: toGerencia ? CADA_CONTA : CADA_MAX, antes: "A cada", rotulo: "De quanto em quanto tempo a conta vence", muda: (cada) => this._setForm({ cada }) }) : nothing}
            ${toGerencia && !(g.no_mes || []).length ? nothing : noMesLinha(f, (noMes) => this._setForm({ noMes }))}
            ${this._curtos(f.repeat === "mensal" ? "MONTHLY" : f.repeat === "anual" ? "YEARLY" : f.repeat === "outro" ? freqDaUnidade(f.cada.unit) : "")}
          </div>
          ${/* 1.117.2 (o dono: "tirar onde guardar, se está ativo a integração GerencIA, sempre vai guardar no GerencIA") */ ""}
          ${toGerencia && (g.categorias || []).length
            ? html`<div class="field"><span class="flabel">Categoria</span><div class="chip-row cat-pick">
                <button class="pick ${f.categoria ? "" : "on"}" @click=${() => this._setForm({ categoria: "" })}>${icon("x")}<span>Sem categoria</span></button>
                ${/* 1.117.2 (o dono: "categoria fora do padrão das outras telas"): botões com a cor de cada uma, como nos outros apps */ ""}
                ${g.categorias.map((c) => html`<button class="pick list ${f.categoria === c.id ? "on" : ""}" style=${colorVars(nearestColor(c.cor) || colorById("grafite"), this._dark)} title=${c.nome} @click=${() => this._setForm({ categoria: c.id })}><span class="cat-dot" aria-hidden="true"></span><span>${c.nome}</span></button>`)}
              </div></div>`
            : nothing}
          ${toGerencia ? nothing : html`${this._calField()}${notes}`}`;
      } else if (K === "rotina") {
        body = html`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(f, { equips: false, multiRoom: true })}
          <div class="field"><span class="flabel">Horário</span>
            <div class="chip-row">
              <button class="pick ${f.allDay && !f.period ? "on" : ""}" @click=${() => this._setForm({ allDay: true, period: "" })}>${icon("clock")}<span>Qualquer hora</span></button>
              <button class="pick ${!f.allDay ? "on" : ""}" @click=${() => this._setForm({ allDay: false, period: "" })}>${icon("clock")}<span>Num horário</span></button>
              ${!f.allDay ? timeField(f.times[0] || "19:00", (v) => this._setForm({ times: [v] }), { label: "Horário", cls: "inline-time" }) : nothing}
            </div>
            <div class="chip-row c3 per-row" role="group" aria-label="Período do dia">
              ${PERIODS.map((p) => html`<button class="pick ${f.allDay && f.period === p.id ? "on" : ""}" @click=${() => this._setForm({ allDay: true, period: p.id })}>${icon(p.icon)}<span>${p.label}</span></button>`)}
            </div>
          </div>
          ${this._pointsField()}
          ${this._freqField()}
          ${this._dateField(f.freq === "depois" ? (f.mode === "add" ? "Primeira vez" : "Próxima vez") : "Começa", dataDaJanela(f), (v) => this._setForm({ date: v }), "kf-date")}
          ${f.freq === "depois" ? nothing : this._durField("Até quando")}
          ${this._calField()}
          ${notes}`;
      } else {
        const everyOk = vale(f.every, EVERY_MAX);
        const next = f.mode === "edit" ? fromYmd(f.date) : everyOk ? addEvery(fromYmd(f.last || ymd(now)), f.every) : null;
        const everyOutro = !!f.everyOutro || !EVERY_PRESETS.some((p) => p.n === f.every.n && p.unit === f.every.unit); // 1.219.0: o Outro
        const warnOutro = !!f.warnOutro || !WARN_PRONTAS.includes(f.warn); // 1.219.0: o Outro
        body = html`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(f, { multiRoom: true })}
          <div class="field"><span class="flabel">A cada<span class="fl-val">· ${quanto(f.every)}</span></span>
            <div class="chip-row cinco">${EVERY_PRESETS.map((p) => { const on = !everyOutro && f.every.n === p.n && f.every.unit === p.unit; return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => this._setForm({ every: { ...p }, everyOutro: false })}>${icon("repeat")}<span>${everyLabel(p)}</span></button>`; })}${outroBotao({ on: everyOutro, abre: () => this._setForm({ everyOutro: true }) })}</div>
            ${everyOutro ? outroLinha({ e: f.every, max: EVERY_MAX, antes: "A cada", rotulo: "De quanto em quanto tempo", muda: (e) => this._setForm({ every: { n: e.n === "" ? "" : Number(e.n), unit: e.unit }, everyOutro: true }) }) : nothing}
          </div>
          ${f.mode === "add"
            ? this._dateField("Feito pela última vez", f.last, (v) => this._setForm({ last: v }), "kf-last", { kind: "passado" })
            : this._dateField("Próxima vez", f.date, (v) => this._setForm({ date: v }), "kf-date")}
          ${next ? html`<p class="next-line com-prev">${icon("calendar-check")}<span>Próxima: <b>${cap(dayLabel(next, now, { long: false }))}</b>${dayDiff(next, now) > 1 ? ` · em ${plural(dayDiff(next, now), "dia", "dias")}` : ""}</span></p>` : nothing}
          ${this._pointsField()}
          <div class="field"><span class="flabel">Mostrar na tela inicial, antes da data</span>
            <div class="seg seg-grid seis" role="radiogroup" aria-label="Mostrar na tela inicial">${WARN_PRONTAS.map((n) => { const on = !warnOutro && f.warn === n; return html`<button type="button" class=${on ? "on" : ""} role="radio" aria-checked=${on ? "true" : "false"} @click=${() => this._setForm({ warn: n, warnOutro: false })}>${icon("bell")}<span>${n === 1 ? "1 dia" : `${n} dias`}</span></button>`; })}${outroBotao({ seg: true, on: warnOutro, dito: quanto({ n: f.warn, unit: "dias" }), abre: () => this._setForm({ warnOutro: true }) })}</div>
            ${warnOutro ? outroLinha({ e: { n: f.warn, unit: "dias" }, max: WARN_MAX, depois: "antes", rotulo: "Dias antes da data", muda: (e) => this._setForm({ warn: e.n === "" ? "" : Number(e.n) }) }) : nothing}
          </div>
          ${this._calField()}
          ${notes}`;
      }
      return html`
        ${this._sheetHead(f.mode === "add" ? "Adicionar" : `Editar ${ui.label.toLowerCase()}`)}
        ${f.mode === "add" ? this._renderModelChips(K) : nothing}
        ${/* 1.219.0 (o dono, com o Novo item do InventarIA: "deixar o nome por primeiro"): o nome antes do Trazer de mensagem ou foto */ ""}
        ${this._campoTitulo(titles[0], titles[1])}
        ${f.mode === "add" && this._aiOn && this._aiOn() ? this._renderImportTiles() : nothing}
        ${body}
        ${!toGerencia && this._renderAnexosForm ? this._renderAnexosForm(f) : nothing}
        ${/* 1.219.0 (o dono, com o Pular feriados solto entre os campos: "pular feriado deve ser retraivel, colocar em um
          retraivel Opções no final da tela"): as chaves da janela, no último campo. 1.190.0 (o dono: «a rotina pode pular o
          feriado»); 1.192.0: só com Configurações › Opções › Feriados ligado */ ""}
        ${K === "remedio" ? this._renderEstoqueForm(f) : nothing}
        ${K === "rotina"
          ? html`<div class="field" data-f="opcoes">
              <span class="flabel">Opções${this._etiquetaDe(f) ? html`<span class="fl-val">· com etiqueta</span>` : nothing}</span>
              <div class="opt-rows">
                ${this._app("feriados", true) !== false
                  ? html`<div class="row">
                      <div class="grow"><div class="label">Pular feriados</div><div class="hint">No feriado nacional, não fica pendente nem atrasada.</div></div>
                      <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!f.skipHolidays} @change=${(e) => this._setForm({ skipHolidays: e.target.checked })} aria-label="Pular feriados" /><span class="track"></span></label>
                    </div>`
                  : nothing}
                ${this._renderEtiqueta(f)}
              </div>
            </div>`
          : nothing}
        <div class="sheet-actions">
          ${f.mode === "add" && !f.dup ? html`<button class="btn outline outro" ?disabled=${f.saving} @click=${() => this._saveKindForm(true)}>${icon("plus")}Adicionar e abrir outro</button>` : nothing}
          <button class="btn primary" ?disabled=${f.saving} @click=${() => this._saveKindForm()}>${icon(f.mode === "add" ? "plus" : "check")}${f.saving ? "Salvando…" : f.mode === "add" ? (toGerencia ? "Adicionar no GerencIA" : "Adicionar") : "Salvar"}</button>
        </div>`;
    }

    // ------------------------------------------------------------ Mais

    /**
     * Mais › Avisos. The app looks at the person, never at a device: each person gets the alerts on the phones
     * tied to them in Home Assistant. One without a phone (a pet, a child) gets them on the phone of the person
     * chosen for it, or of Quem cuida. Quem cuida is people too.
     */
    _renderAlertsPanel(parte = "pessoas") {
      const ix = this._ix();
      const a = this._app("alerts", null) || {};
      const on = a.meds !== false;
      const late = a.late == null ? 30 : a.late;
      const care = a.caregivers || [];
      const people = ix.people || [];
      // who can get alerts: the people with a phone tied to them in Home Assistant
      const phoned = people.filter((p) => p.phone);
      const setAlerts = (ch) => this._saveAppPrefs({ alerts: { meds: on, late, caregivers: care, ...ch } });
      const denovo = outroNaHora(this, "late", {
        pronta: LATE_PRONTAS.some(([n]) => n === late),
        atual: late ? emHoras(late) : null,
        inicio: { n: 45, unit: "minutos" },
        max: LATE_MAX,
        antes: "Depois de",
        rotulo: "Tempo até avisar de novo",
        grava: (e) => setAlerts({ late: e.unit === "horas" ? 60 * e.n : e.n }),
      });
      // at the bottom, the whole width, like the alerts of every app of the family
      const me = this._me ? this._me() : "";
      const mine = people.find((p) => me && foldText(p.name) === foldText(me));
      const testMine = html`<button class="btn outline aviso-test" ?disabled=${!(mine && mine.phone)} @click=${() => this._testAlert(mine.name, true)}>${icon("send")}Testar no meu celular</button>${
        // o porquê na tela, embaixo do botão: no celular o title não aparece (a skill textos, regra 6)
        mine && mine.phone ? nothing : html`<p class="field-hint test-why">${icon("info")}<span>${mine ? "Nenhum celular ligado a você no Home Assistant." : "Sua conta não está ligada a uma pessoa no Home Assistant."}</span></p>`
      }`;
      // 1.162.0: o aviso de remédio no celular fica em Configurações › Opções (parte "aviso"); as pessoas e os pets, com os
      // dias fora, em Mais › Pessoas e férias (parte "pessoas")
      if (parte === "aviso") return html`<div class="panel" id="avisos">
        ${this._secHead("bell-ring", "Avisos de remédio no celular", html`Na hora da dose, com <b>Tomei</b> e <b>Adiar 15 min</b>.`)}
        <div class="row switch-row">
          <div class="grow"><div class="label">Avisar no celular</div><div class="hint">Dá para desligar em cada remédio.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => setAlerts({ meds: e.target.checked })} aria-label="Avisar no celular" /><span class="track"></span></label>
        </div>
        ${on
          ? html`<div class="sub-op"><div class="sub-box"><div class="field">
                <span class="flabel">Avisar de novo se não tomar</span>
                <div class="chip-row">${LATE_PRONTAS.map(([n, l]) => { const on = !denovo.on && late === n; return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => { outroFecha(this, "late"); setAlerts({ late: n }); }}>${icon(n ? "hourglass" : "x")}<span>${l}</span></button>`; })}${denovo.botao}</div>
                ${denovo.linha}
              </div>
              ${phoned.length
                ? html`<div class="field">
                    <span class="flabel">Quem cuida</span>
                    <div class="chip-row care-pick">${phoned.map((p) => {
                      const sel = care.some((n) => foldText(n) === foldText(p.name));
                      return html`<button class="pick quem-p list ${sel ? "on" : ""}" style=${corPessoa(this, p.name)} aria-pressed=${sel ? "true" : "false"} @click=${() => setAlerts({ caregivers: sel ? care.filter((n) => foldText(n) !== foldText(p.name)) : [...care, p.name] })}>${icon("user-round", "dot-ic")}<b>${p.name}</b></button>`;
                    })}</div>
                  </div>`
                : nothing}
              ${testMine}</div></div>`
          : nothing}
      </div>`;
      return html`<div class="panel" id="pessoas">
        ${this._secHead("users", "Pessoas e pets")}
        <div class="field people-field">
          ${people.length
            ? people.map(
                (p) => html`<button type="button" class="row person-row" title="Editar" @click=${() => this._openPessoaEdit(p)}>
                  <span class="avatar pc" style=${corPessoa(this, p.name)} aria-hidden="true">${p.pet ? icon("paw-print") : initial(p.name)}</span>
                  <span class="grow"><div class="label">${p.name}</div><div class="hint">${this._pessoaResumo(p)}</div></span>
                  ${icon("pencil")}
                </button>`,
              )
            : html`<p class="hint">As pessoas do Home Assistant aparecem aqui.</p>`}
          ${people.length
            ? nothing
            : html`<button class="btn nova" @click=${() => this._openPessoa()}>${icon("plus")}Adicionar pessoa ou pet</button>`}
          ${on && !phoned.length
            ? html`<span class="field-hint">${icon("info")}<span>Ninguém tem celular ligado no Home Assistant. Ligue por lá, em Configurações › Pessoas.</span></span>`
            : nothing}
        </div>

      </div>`;
    }

    /** 1.178.0 (o dono: "o adicionar pet ou pessoa deve abrir tela de cadastro e nao direto na tela principal"; "se ja tem
     *  o adicionar la em cima esse aqui some"): a janela Nova pessoa ou pet. Abre pelo + e pelo Adicionar do alto em
     *  Mais › Pessoas e férias (o _addHere) e pelo Adicionar pessoa ou pet do fim, que só aparece com a lista vazia. */
    _openPessoa(opts = {}) {
      if (opts && opts.fromAvisos) {
        const a = this._away && this._away();
        const vooDate = opts.date || (a && a.from) || ymd(new Date(this._now || Date.now()));
        return this._openSheet("pessoa", {
          name: "",
          pet: false,
          perfil: "",
          mode: "add",
          fromAvisos: true,
          aba: opts.aba || "pessoa",
          cor: this._corNova(),
          codigo: "",
          date: vooDate,
          nota: "",
          saving: false,
        });
      }
      this._openSheet("pessoa", { name: "", pet: false, perfil: "", cor: this._corNova(), mode: "add" });
    }

    /** 1.213.0: a cor de quem entra agora, a menos usada entre as pessoas e os pets (o PADROES.md, «Categorias com cor»). */
    _corNova() {
      return corMenosUsada(((this._ix && this._ix().people) || []).map((p) => p.cor));
    }

    /** 1.221.0: o calendário de uma pessoa (o escolhido ou o que tem o nome dela); um pet não tem. */
    _calDaPessoa(p) {
      if (p.pet) return null;
      const w = this._writable ? this._writable() : [];
      const pc = personCalendar(p.name, this._app("people", null) || {}, w.map((c) => ({ id: c.id, name: c.name })));
      return pc ? w.find((c) => c.id === pc.id) : null;
    }

    /** 1.221.0: embaixo do nome, em Mais › Família: «Mulher · Calendário Pessoal · Avisa no celular dela». */
    _pessoaResumo(p) {
      const cal = this._calDaPessoa(p);
      const partes = [PERFIL_LABEL[p.perfil] || (p.pet ? "Pet" : ""), !cal ? "" : /^calend[aá]rio\b/i.test(cal.name) ? cal.name : `Calendário ${cal.name}`];
      // os avisos de remédio, com alguém para receber (desligados ou sem celular na casa, nada)
      const com = (this._ix().people || []).filter((x) => x.phone);
      if ((this._app("alerts", null) || {}).meds !== false && com.length) {
        const dono = p.phone ? null : com.find((x) => foldText(x.name) === foldText(p.care || ""));
        partes.push(p.phone ? `Avisa no ${{ mulher: "celular dela", homem: "celular dele" }[p.perfil] || "próprio celular"}` : dono ? `Avisa no celular de ${dono.name}` : !p.care && this._careOn() ? "Avisa no celular de quem cuida" : "Sem celular para avisar");
      }
      return partes.filter(Boolean).join(" · ") || (p.person ? "Pessoa do Home Assistant" : "Só no CronologIA");
    }

    /** A chave de uma pessoa em `app.people` (sem acento nem maiúscula) ou o nome dela. */
    _pessoaChave(nome) {
      return Object.keys(this._app("people", null) || {}).find((k) => foldText(k) === foldText(nome)) || nome;
    }

    /**
     * 1.221.0: a janela da pessoa ou do pet, pelo toque na linha de Mais › Família (antes, quatro ícones sem nome e três
     * caixas sem título em cada linha, e a janela Cor de Ana). `era`: como estava ao abrir; o Salvar grava só o que mudou.
     */
    _openPessoaEdit(p) {
      const rec = (this._app("people", null) || {})[this._pessoaChave(p.name)];
      const cor = (this._pColor ? this._pColor(p.name) : colorById(p.cor)) || {};
      const cal = this._calDaPessoa(p);
      const era = { pet: !!p.pet, perfil: p.perfil || (rec && rec.perfil) || "", cal: cal ? cal.id : "", care: p.care || "", cor: cor.id || "" };
      this._openSheet("pessoa", { mode: "edit", name: p.name, person: !!p.person, daqui: !p.person && !!rec, ...era, era });
    }

    /** 1.213.0: o campo Cor (as 12 da paleta, como no Personalizar de um calendário). */
    _corField(value, pick) {
      return html`<div class="field p-cor-f">
        <span class="flabel">Cor</span>
        ${colorPicker({ palette: PALETTE, value, rotulo: "Cor", onPick: pick })}
      </div>`;
    }

    /** O Tipo: pessoa ou pet (de quem é do Home Assistant, sempre pessoa: sem o campo). muda(pet). */
    _pessoaTipoField(f, muda) {
      return html`<div class="field">
          <span class="flabel">Tipo</span>
          <div class="seg pessoa-tipo" role="group" aria-label="Pessoa ou pet">
            <button class=${f.pet ? "" : "on"} aria-pressed=${f.pet ? "false" : "true"} @click=${() => muda(false)}>${icon("user-round")}Pessoa</button>
            <button class=${f.pet ? "on" : ""} aria-pressed=${f.pet ? "true" : "false"} @click=${() => muda(true)}>${icon("paw-print")}Pet</button>
          </div>
        </div>`;
    }

    /** O Perfil (1.204.0), para as Informações médicas; o toque no marcado tira. */
    _pessoaPerfilField(f) {
      return html`<div class="field">
          <span class="flabel">Perfil${f.perfil && PERFIL_LABEL[f.perfil] ? html`<span class="fl-val">· ${PERFIL_LABEL[f.perfil]}</span>` : nothing}</span>
          <div class="chip-row">${perfilOpts(!!f.pet).map(
            ([k, l, ic]) => html`<button type="button" class="pick ${f.perfil === k ? "on" : ""}" aria-pressed=${f.perfil === k ? "true" : "false"} @click=${() => this._setForm({ perfil: f.perfil === k ? "" : k })}>${icon(ic)}<span>${l}</span></button>`,
          )}</div>
        </div>`;
    }

    /** 1.99.0: o calendário da pessoa (um compromisso novo dela vai para lá); Nenhum, nem o que tem o nome dela. */
    _pessoaCalField(f) {
      const w = this._writable ? this._writable() : [];
      if (f.pet || !w.length) return nothing;
      const bt = (id, label, ic, cor = "") => html`<button type="button" class="pick ${id ? "list" : ""} ${f.cal === id ? "on" : ""}" style=${cor} aria-pressed=${f.cal === id ? "true" : "false"} @click=${() => this._setForm({ cal: id })}>${ic}<span>${label}</span></button>`;
      return html`<div class="field">
          <span class="flabel">Calendário</span>
          <div class="chip-row">${bt("", "Nenhum", icon("x"))}${w.map((c) => bt(c.id, c.name, html`<span class="dot"></span>`, corCal(this, c)))}</div>
        </div>`;
    }

    /** Os avisos de remédio: com celular, o dela; sem, o de Quem cuida ou o da pessoa escolhida. O teste, no que está salvo. */
    _pessoaAvisosField(f) {
      const igual = (a, b) => foldText(a || "") === foldText(b || "");
      const com = (this._ix().people || []).filter((p) => p.phone);
      if ((this._app("alerts", null) || {}).meds === false || !com.length) return nothing;
      const proprio = com.some((p) => igual(p.name, f.name));
      const dono = proprio ? f.name : (com.find((p) => igual(p.name, f.care)) || {}).name;
      const mexeu = !igual(f.care, f.era.care);
      // quem foi escolhido e ficou sem celular continua na lista, para a pessoa ver e trocar
      const sem = f.era.care && !com.some((p) => igual(p.name, f.era.care)) ? f.era.care : "";
      const bt = (nome, label, av) => html`<button type="button" class="pick person ${nome ? "list" : ""} ${igual(f.care, nome) ? "on" : ""}" style=${corPessoa(this, nome)} aria-pressed=${igual(f.care, nome) ? "true" : "false"} @click=${() => this._setForm({ care: nome })}><span class="avatar sm">${av}</span><span>${label}</span></button>`;
      const dica = proprio
        ? ""
        : f.care
          ? dono ? (mexeu ? "Salve antes de testar." : "") : `${f.care} está sem celular. Escolha outra pessoa.`
          : this._careOn() ? "" : "Quem cuida está vazio. Escolha uma pessoa aqui ou em Configurações › Opções.";
      return html`<div class="field">
          <span class="flabel">Avisos no celular</span>
          ${proprio
            ? nothing
            : html`<div class="chip-row">${bt("", "Quem cuida", icon("users"))}${[...com.map((p) => p.name), ...(sem ? [sem] : [])].map((n) => bt(n, n, initial(n)))}</div>`}
          ${dono ? html`<button type="button" class="btn outline aviso-test" ?disabled=${!proprio && mexeu} @click=${() => this._testAlert(f.name)}>${icon("send")}Testar no celular de ${clip(dono, 24)}</button>` : nothing}
          ${dica ? html`<span class="field-hint">${icon("info")}<span>${dica}</span></span>` : nothing}
        </div>`;
    }

    /** 1.221.0: a janela Editar Ana: cada escolha com o título e os botões; no fim, o Apagar (só quem foi posto aqui). */
    _renderPessoaEdit(f) {
      const era = f.era;
      return html`${this._sheetHead(`Editar ${f.name}`)}
        ${f.person ? html`<p class="sheet-note top">O nome e o celular vêm do Home Assistant.</p>` : this._pessoaTipoField(f, (pet) => this._setForm({ pet, perfil: pet === era.pet ? era.perfil : "" }))}
        ${this._pessoaPerfilField(f)}
        ${this._pessoaCalField(f)}
        ${this._pessoaAvisosField(f)}
        ${this._corField(f.cor, (id) => this._setForm({ cor: id }))}
        <div class="sheet-actions">
          ${f.daqui ? html`<button class="btn danger lixeira" @click=${() => this._apagarPessoa()} aria-label="Apagar">${icon("trash")}</button>` : nothing}
          <button class="btn primary" @click=${() => this._savePessoa()}>${icon("check")}Salvar</button>
        </div>`;
    }

    _renderPessoaSheet() {
      const f = this._form || {};
      if (f.mode === "edit") return this._renderPessoaEdit(f);
      const ehVoo = f.aba === "voo";
      const stVoo = this._voos || { tem_chave: false };
      return html`${this._sheetHead(ehVoo ? "Novo voo" : "Nova pessoa ou pet", null, ehVoo ? "plane" : "")}
        ${f.fromAvisos
          ? html`<div class="field"><span class="flabel">O que adicionar</span><div class="seg pessoa-tipo" role="tablist" aria-label="O que adicionar">
              <button type="button" class=${ehVoo ? "" : "on"} role="tab" aria-selected=${ehVoo ? "false" : "true"} @click=${() => this._setForm({ aba: "pessoa" })}>${icon("user-round")}<span>Pessoa ou pet</span></button>
              <button type="button" class=${ehVoo ? "on" : ""} role="tab" aria-selected=${ehVoo ? "true" : "false"} @click=${() => this._setForm({ aba: "voo" })}>${icon("plane")}<span>Voo</span></button>
            </div></div>`
          : nothing}
        ${ehVoo
          ? html`<div class="field" data-sem-dobrar>
                <label class="flabel" for="voo-cod">Código do voo</label>
                <input id="voo-cod" type="text" maxlength="10" data-obrigatorio="codigo" aria-required="true" aria-invalid=${this._falta === "codigo" ? "true" : "false"} placeholder="Ex.: LA3021" .value=${f.codigo || ""} @input=${(e) => this._setForm({ codigo: e.target.value })} @keydown=${(e) => e.key === "Enter" && (e.preventDefault(), this._saveVooForm())} />
              </div>
              ${datePickField("Data do voo", f.date || ymd(new Date(this._now || Date.now())), (v) => v && this._setForm({ date: v }), { weekStart: this._app("week_start", 1), bid: "voo-data" })}
              <div class="field">
                <label class="flabel" for="voo-nota">Observações</label>
                ${/* 1.215.0 (o dono, com o print do Novo voo: "campo observação sem recurso de expandir, revisar todos os apps") */ ""}
                <textarea id="voo-nota" class="grow" rows="1" maxlength="200" placeholder="Ex.: Ida, Volta" .value=${f.nota || ""} @input=${(e) => this._setForm({ nota: e.target.value })}></textarea>
              </div>
              ${stVoo.tem_chave ? nothing : html`<span class="field-hint">${icon("info")}<span>Para receber avisos de atraso e portão, ligue Voos (AirLabs) em Mais › Configurações › Integrações.</span></span>`}
              <div class="sheet-actions">
                <button type="button" class="btn outline outro" ?disabled=${f.saving} @click=${() => this._saveVooForm(true)}>${icon("plus")}Adicionar e abrir outro</button>
                <button type="button" class="btn primary" ?disabled=${f.saving} @click=${() => this._saveVooForm()}>${icon("plus")}${f.saving ? "Salvando…" : "Adicionar"}</button>
              </div>`
          : html`<label class="field">
          <span class="flabel">Nome</span>
          <textarea class="ev-title-input grow" rows="1" maxlength="40" data-obrigatorio="name" aria-required="true" aria-invalid=${this._falta === "name" ? "true" : "false"} .value=${f.name || ""} placeholder=${f.pet ? "Ex.: Rex" : "Ex.: Ana"}
            @input=${(e) => this._setForm({ name: e.target.value })}
            @keydown=${(e) => e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && (e.preventDefault(), this._savePessoa())}></textarea>
        </label>
        ${this._pessoaTipoField(f, (pet) => this._setForm({ pet, perfil: "" }))}
        ${this._pessoaPerfilField(f)}
        ${this._corField(f.cor, (id) => this._setForm({ cor: id }))}
        <div class="sheet-actions">
          <button class="btn outline outro" @click=${() => this._savePessoa(true)}>${icon("plus")}Adicionar e abrir outro</button>
          <button class="btn primary" @click=${() => this._savePessoa()}>${icon("plus")}Adicionar</button>
        </div>`}`;
    }

    /** O Adicionar da janela: o nome (uma vez na lista: as pessoas do Home Assistant e as daqui), pessoa ou pet. */
    async _savePessoa(outro = false) {
      const f = this._form || {};
      if (f.busy) return; // o segundo toque, antes de gravar
      if (f.mode === "edit") return this._savePessoaEdit(f);
      const name = (f.name || "").trim().replace(/\s+/g, " ").slice(0, 40);
      if (!name) {
        this._showToast("Escreva o nome");
        return this._recusar("name");
      }
      if ((this._ix().people || []).some((p) => foldText(p.name) === foldText(name))) {
        this._showToast(`${name} já está na lista`);
        return this._recusar("name");
      }
      const manual = this._app("people", null) || {};
      const rec = { ...(f.pet ? { pet: true } : {}), ...(f.perfil ? { perfil: f.perfil } : {}), ...(f.cor ? { cor: f.cor } : {}) };
      // 1.221.0: grava antes de fechar ou de limpar: se não deu, o aviso e a janela com o que foi escrito
      this._setForm({ busy: true });
      if ((await this._saveAppPrefs({ people: { ...manual, [name]: rec } })) === false) return this._setForm({ busy: false });
      if (outro) {
        // 1.188.0: a janela fica, limpa, com o mesmo tipo (pessoa ou pet)
        return this._abrirOutro(() => this._openSheet("pessoa", { name: "", pet: !!f.pet, perfil: "", cor: this._corNova(), mode: "add" }));
      }
      if (this._janela) {
        // 1.209.0: na janela do CorrerIA, avisa salvo (ele fecha a moldura)
        this._janelaSalvo = true;
        return this._closeSheet();
      }
      await this._closeSheet();
      this._showToast(f.pet ? `Pet adicionado: ${name}` : `Pessoa adicionada: ${name}`);
    }

    /** 1.221.0: o Salvar da janela Editar Ana: grava só o que mudou nela (o resto de `app.people[nome]` fica como está). */
    async _savePessoaEdit(f) {
      const mudou = ["pet", "perfil", "cal", "care", "cor"].filter((k) => f[k] !== f.era[k]);
      if (mudou.length) {
        const joga = (n) => foldText(n) === foldText(f.name);
        this._setForm({ busy: true });
        const s = f.pet && !f.era.pet && this._score ? this._score() : null;
        // a pet leaves Quem faz and the placar
        if (s && (s.participants || []).some(joga)) await this._scorePrefs({ participants: s.participants.filter((n) => !joga(n)) });
        const key = this._pessoaChave(f.name);
        const manual = this._app("people", null) || {};
        const rec = { ...(manual[key] || {}) };
        for (const k of mudou) {
          if (k === "cal") rec.cal = f.cal || false; // Nenhum: nem o que tem o nome dela
          else if (f[k]) rec[k] = f[k];
          else delete rec[k];
        }
        if ((await this._saveAppPrefs({ people: { ...manual, [key]: rec } })) === false) return this._setForm({ busy: false });
      }
      await this._closeSheet();
      this._showToast(`${f.pet ? "Pet salvo" : "Pessoa salva"}: ${f.name}`);
    }

    /** O Apagar da janela: tira da lista quem foi posto aqui, e o nome dele de quem recebia os avisos por ele. */
    _apagarPessoa() {
      const f = this._form;
      this._openSheet("confirm", {
        title: `Apagar “${clip(f.name, 28)}”?`,
        text: f.pet ? "O perfil e a cor se apagam. Se tiver remédio, o nome continua na lista." : "O perfil, o calendário e a cor se apagam. Se tiver remédio ou rotina, o nome continua na lista.",
        label: "Apagar",
        danger: true,
        run: async () => {
          const fora = (n) => foldText(n || "") === foldText(f.name);
          const people = {};
          for (const [n, v] of Object.entries(this._app("people", null) || {})) {
            if (fora(n)) continue;
            people[n] = { ...v };
            if (fora(people[n].care)) delete people[n].care;
          }
          if ((await this._saveAppPrefs({ people: Object.keys(people).length ? people : null })) === false) return;
          await this._closeSheet();
          this._showToast(f.pet ? "Pet apagado" : "Pessoa apagada");
        },
      });
    }

    /**
     * Mais › Configurações › Integrações › CorrerIA: the WhatsApp, the Claude and the Gemini read and change the agenda
     * through the CorrerIA app (off by default; apart from Usar IA: the AI that thinks is theirs). On: the last use.
     */
    _renderCorreriaPanel() {
      const on = this._app("correria_on", false) === true;
      const u = on ? (this._ix().correria || {}).ultimo : null;
      let used = "";
      if (u && Number.isFinite(Date.parse(u.em))) {
        const d = new Date(u.em);
        const n = dayDiff(new Date(this._now || Date.now()), d);
        used = `${u.cliente} usou ${n === 0 ? "hoje" : n === 1 ? "ontem" : `em ${dateShort(d, new Date(this._now || Date.now()))}`} às ${hm(d)}.`;
      }
      return html`<div class="panel" id="correria">
        ${this._secHead("zap", "CorrerIA")}
        <div class="row switch-row integ-switch">
          <div class="grow"><div class="label">Usar com o CorrerIA</div><div class="hint" style="white-space:normal">Veja e mude a agenda pela Conversa do CorrerIA, pelo WhatsApp ou por outra IA.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ correria_on: e.target.checked ? true : null })} aria-label="Usar com o CorrerIA" /><span class="track"></span></label>
        </div>
        ${on
          ? html`<div class="sub-op"><div class="sub-box"><div class="ai-state ${used ? "ok" : "off"}"><span class="dot"></span><div>${used ? html`<b>${used}</b>` : html`<b>Nenhum pedido</b><span>Faça um pedido na Conversa do CorrerIA.</span>`}</div></div></div></div>`
          : nothing}
      </div>`;
    }

    /** 1.228.0: Integrações › OdisseIA: o que sai nos próximos 30 dias, na agenda. */
    _renderOdisseiaPanel() {
      const on = this._app("odisseia_on", false) === true;
      const o = this._ix().odisseia || {};
      return html`<div class="panel" id="odisseia">
        ${this._secHead("clapperboard", "OdisseIA")}
        <div class="row switch-row integ-switch">
          <div class="grow"><div class="label">O que sai na agenda</div><div class="hint" style="white-space:normal">Os episódios, os filmes e os jogos da lista que saem nos próximos 30 dias.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ odisseia_on: e.target.checked ? true : null })} aria-label="Mostrar na agenda o que sai no OdisseIA" /><span class="track"></span></label>
        </div>
        ${on && o.ligado
          ? html`<div class="sub-op"><div class="sub-box"><div class="ai-state ${o.encontrado ? "ok" : "off"}"><span class="dot"></span><div>
              <b>${o.encontrado ? `Conectado ao OdisseIA ${o.versao || ""}` : "OdisseIA não encontrado"}</b>
              <span>${o.encontrado ? ((o.saem || []).length ? `${plural(o.saem.length, "título", "títulos")} nos próximos 30 dias.` : "Nada sai nos próximos 30 dias.") : "Instale o OdisseIA, ou atualize para a versão 0.86.0."}</span>
            </div></div></div></div>`
          : nothing}
      </div>`;
    }

    _renderGerenciaPanel() {
      const on = this._app("gerencia_on", false) === true;
      const toggle = html`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Usar a integração</div><div class="hint" style="white-space:normal">As contas a pagar do GerencIA na agenda.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ gerencia_on: e.target.checked ? true : null })} aria-label="Usar a integração com o GerencIA" /><span class="track"></span></label>
      </div>`;
      if (!on) {
        return html`<div class="panel" id="gerencia">
          ${this._secHead("wallet", "Contas do GerencIA")}
          ${toggle}
        </div>`;
      }
      const g = this._ix().gerencia || {};
      const open = (g.contas || []).filter((c) => !c.pago).length;
      const tone = g.ligado ? (g.erro ? "warn" : "ok") : "off";
      return html`<div class="panel" id="gerencia">
        ${this._secHead("wallet", "Contas do GerencIA")}
        ${toggle}
        <div class="sub-op"><div class="sub-box">
        <div class="ai-state ${tone}"><span class="dot"></span><div>
          <b>${g.ligado ? (g.erro ? "Não consegui falar com o GerencIA" : `Conectado ao GerencIA ${g.versao || ""}`) : "GerencIA não encontrado"}</b>
          <span>${g.ligado
            ? g.erro || `${plural(open, "conta a pagar", "contas a pagar")} entre os últimos 2 meses e os próximos 4. O Paguei daqui dá baixa lá.`
            : "Com o GerencIA (o app de finanças) instalado, as contas a pagar, os fixos e as faturas aparecem aqui sozinhos. Nada a configurar."}</span>
        </div></div>
        ${g.ligado
          ? html`<div class="row switch-row">
              <div class="grow"><div class="label">Mostrar no calendário</div><div class="hint">No dia do vencimento.</div></div>
              <label class="switch"><input type="checkbox" switch role="switch" .checked=${!this._app("gerencia_hidden", false)} @change=${(e) => this._saveAppPrefs({ gerencia_hidden: e.target.checked ? null : true })} aria-label="Mostrar contas no calendário" /><span class="track"></span></label>
            </div>`
          : nothing}
        </div></div>
      </div>`;
    }
  };

