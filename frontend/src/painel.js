// 1.94.0: the Tela cheia as the panel of the house (the TV, the tablet on the wall): what has to be done in the next
// hours, from everything that comes into the CronologIA (the calendars of everyone, the medicines, the routines and the
// maintenance of the house, the tasks of the ResolvIA, the bills of the GerencIA), in one place. On one side, A seguir
// (the next thing with a time: when it passes, the first of Depois takes its place) and Depois (the rest with a time,
// to the end of the day, then Amanhã cedo); on the other, Tarefas do dia (what has no time, by when it must be done:
// Atrasadas, each part of the day, Qualquer hora, Contas a pagar) and the placar as it was; the sheet of the MemorIA,
// when there is one now, on the right. Out of the Tela cheia, the Agora stays as it is. Mixed into <cronologia-app>.
import { temTudo } from "./busca.js";
import { html, nothing, unsafeSVG, css, repeat } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { PERIODS, periodInfo, periodOfHour, periodPassed, foldText } from "../../cronologia/rootfs/app/lib/kinds.js";
import { dizQuem } from "../../cronologia/rootfs/app/lib/reveza.js";
import { atSameStart } from "./events.js";
import { PALETTE, colorById, colorVars, plural, hm, ymd, fromYmd, startOfDay, addDays, dayDiff, untilLabel, durationLabel, dateShort, WEEKDAYS_SHORT } from "./util.js";
import { routineSub, partLeft, placeText, pagarTxt } from "./models.js";
import { TODO_COLOR } from "./tasks.js";
import { memoKey } from "./memoria-card.js";
import { calLabel, emCal, calOpcoes } from "./donos.js";
import { arrumaColuna } from "./coluna-tempo.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;
const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();
const LONG = 12 * 3600000;
// 1.97.0: the place of the Conversa of the CorrerIA (it draws it over this, in its own page; _tellChatSlot)
const CHAT_SLOT = html`<div class="pn-chat-slot" id="lugar-conversa" aria-hidden="true"></div>`;
// 1.191.0: o respiro entre uma janela e a Conversa ao lado dela (_chatLado)
export const CHAT_FOLGA = 16;
const KIND_IC = { evento: "calendar", remedio: "pill", rotina: "spray-can", tarefa: "list-checks", manutencao: "wrench", conta: "receipt", anotacao: "notebook-pen", demerito: "thumbs-down" };

/**
 * 1.135.0: the sizes of the Tela cheia set by the dividers, on this device: {three: [fr, fr, fr], two: [fr, fr], esquerda:
 * px, meio: px} (the widths of the columns, with and without the sheet; the height of the block at the bottom of each
 * column). A key with null goes back to the size of always.
 */
export const PN_TAM_KEY = "cronologia-painel-tamanhos";
/** The id of the card of a block: #quadro (the left one of before), #quadro-meio, or #quadro-<block> (1.145.0). */
export const pnQuadroId = (bloco) => (bloco === "meio" ? "quadro-meio" : bloco === "esquerda" ? "quadro" : `quadro-${bloco}`);
export function pnTamanhos() {
  try {
    const v = JSON.parse(localStorage.getItem(PN_TAM_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
export function pnGuardar(chave, valor) {
  const t = pnTamanhos();
  const ok = Array.isArray(valor) ? valor.length && valor.every((n) => Number.isFinite(n) && n > 0) : Number.isFinite(valor) && valor > 0;
  if (ok) t[chave] = valor;
  else delete t[chave];
  try {
    localStorage.setItem(PN_TAM_KEY, JSON.stringify(t));
  } catch {
    /* sem o aparelho: vale até recarregar */
  }
  return t;
}

/**
 * 1.221.0: o left (px) da lista dos achados da Tela cheia, dentro do campo (com 1 px de borda): junto da borda esquerda dele;
 * sem lugar à direita, junto da borda direita; numa tela estreita, a `margem` px da borda da tela.
 */
export function achadosEsquerda(campo, lista, tela, margem = 16) {
  let x = campo.left;
  if (x + lista > tela - margem) x = Math.max(margem, campo.right - lista);
  return Math.round(x - campo.left) - 1;
}

/**
 * 1.127.0 (the owner: "no modo Full screen na parte de tarefas uma opção para pesquisa rápida de alguma tarefa, pois pode
 * ser que ela esteja para período futuro"): the search of Tarefas do dia, over what the screen already has: the models
 * (rotinas, manutenções, remédios and contas, with the next date of each; a medicine once, at its first time) and the
 * tasks of the ResolvIA (not done). By the name, without accents. {lista: [{kind, ref, when, time, late}], total} or null
 * (less than 2 letters).
 */
export const BUSCA_MAX = 12;
export function buscaTarefas(ix, q, max = BUSCA_MAX) {
  const f = foldText(String(q || "")).trim();
  if (f.length < 2) return null;
  const out = [];
  const meds = new Map();
  for (const c of (ix && ix.catalog) || []) {
    if (!temTudo(c.summary, f)) continue;
    const it = { kind: c.kind, ref: c, when: c.next || "", time: c.time || "", late: !!c.late };
    if (c.kind === "remedio") {
      const id = `${c.cal}|${foldText(c.summary)}|${foldText(c.who)}|${foldText(c.dose)}`;
      const m = meds.get(id);
      if (m && (m.when < it.when || (m.when === it.when && m.time <= it.time))) continue;
      if (m) out.splice(out.indexOf(m), 1);
      meds.set(id, it);
    }
    out.push(it);
  }
  for (const t of (ix && ix.todos && ix.todos.items) || []) {
    if (t.done || !temTudo(t.summary, f)) continue;
    out.push({ kind: "tarefa", ref: t, when: t.undated || !t.due ? "" : String(t.due).slice(0, 10), time: t.allDay || !t.due ? "" : hm(new Date(t.due)), late: !!t.overdue });
  }
  out.sort((a, b) => (a.when || "9999").localeCompare(b.when || "9999") || a.time.localeCompare(b.time) || a.ref.summary.localeCompare(b.ref.summary, "pt-BR"));
  return { lista: out.slice(0, max), total: out.length };
}

/** When a found one is: "atrasada", "hoje às 18:00", "amanhã", "qui, 3 dez", "sem data". */
export function quandoBusca(x, now) {
  if (!x.when) return "sem data";
  const d = dayDiff(fromYmd(x.when), now);
  const at = x.time ? ` às ${x.time}` : "";
  if (x.late || d < 0) return d === -1 ? "venceu ontem" : d < 0 ? `venceu há ${-d} dias` : `venceu${at || " hoje"}`;
  if (d === 0) return `hoje${at}`;
  if (d === 1) return `amanhã${at}`;
  const day = fromYmd(x.when);
  return `${WEEKDAYS_SHORT[day.getDay()]}, ${dateShort(day, now)}${at}`;
}
/**
 * 1.149.0 (o dono, com o print do alto da Tela cheia: "colocar ao lado do pedir algo o buscar, ele deve buscar na tela
 * inteira o que digitado, dai sai o buscar dali onde está"): the search of the top of the panel, over everything the panel
 * shows and what is to come: the appointments (A seguir, Depois and the next days, the next one of each: a weekly one
 * once), and what buscaTarefas finds (rotinas, remédios, manutenções, contas, the tasks of the ResolvIA), plus the bills
 * of the GerencIA not paid and (the owner: "pode considerar do memoria") the sheets of the MemorIA this app already has
 * (their title, block and text). 1.180.0 (o dono: "na tela cheia do cronologia o procurar não mostra deméritos, deveria
 * mostrar também os deméritos"): and the deméritos of Pontos e deméritos (ix.demeritos: [{id, title, points}], only with
 * the scoreboard on and out of the vacation, as their card), by the name. ix: {catalog, todos, events, gerencia, memo:
 * the trechos, demeritos}. Grouped by kind, in
 * BUSCA_GRUPOS order, the nearest first, up to porGrupo in each: {grupos: [{kind, nome, lista, total}], total}, or null
 * (less than 2 letters).
 */
export const BUSCA_GRUPOS = [
  ["evento", "Compromissos"],
  ["remedio", "Remédios"],
  ["rotina", "Rotinas"],
  ["manutencao", "Manutenções"],
  ["conta", "Contas"],
  ["tarefa", "Tarefas"],
  ["anotacao", "Anotações"],
  ["demerito", "Deméritos"],
];
export const BUSCA_POR_GRUPO = 5;
/** How far ahead the search of the top looks for appointments (days). */
export const BUSCA_DIAS = 90;
export function buscaPainel(ix, q, now = new Date(), porGrupo = BUSCA_POR_GRUPO) {
  const base = buscaTarefas(ix, q, Infinity);
  if (!base) return null;
  const f = foldText(String(q || "")).trim();
  const out = base.lista.slice();
  const today = startOfDay(now);
  const prox = new Map();
  for (const e of (ix && ix.events) || []) {
    // only the appointments (the models, the tasks and the bills come from the catalog), from now on
    if (e.kind || e.todo || e.gerencia || e.odisseia || e.movedDone || e.afterDue || e.awayBack || !(e.end > now)) continue;
    if (!temTudo(`${e.summary || ""} ${e.location || ""}`, f)) continue;
    const id = `${e.cal}|${e.uid || e.summary}`;
    const old = prox.get(id);
    if (old && old.ref.start <= e.start) continue;
    const dia = e.start < today ? today : startOfDay(e.start);
    const it = { kind: "evento", ref: e, when: ymd(dia), time: e.allDay || e.start < today ? "" : hm(e.start), agora: e.start <= now };
    if (old) out.splice(out.indexOf(old), 1);
    prox.set(id, it);
    out.push(it);
  }
  for (const c of (ix && ix.gerencia && ix.gerencia.contas) || []) {
    if (c.pago || !temTudo(c.descricao, f)) continue;
    out.push({ kind: "conta", ref: { summary: c.descricao, key: `gerencia|${c.id}`, value: c.valor }, gerencia: c, when: c.vencimento || "", time: "", late: !!c.atrasada });
  }
  // the sheets of the MemorIA (now and the next times, today or tomorrow): the line of the text where it is
  for (const t of (ix && ix.memo) || []) {
    if (!t || !temTudo(`${t.titulo || ""} ${t.bloco || ""} ${t.texto || ""}`, f)) continue;
    const nome = String(t.titulo || t.bloco || "Folha");
    const linha = String(t.texto || "").split("\n").map(semMarcas).find((l) => l && temTudo(l, f) && foldText(l) !== foldText(nome)) || "";
    out.push({ kind: "anotacao", ref: { summary: nome, key: `memo|${t.bloco_id}|${t.inicio}|${t.amanha ? 1 : 0}`, bloco: t.bloco || "", linha, cor: t.cor, trecho: t }, when: ymd(t.amanha ? addDays(today, 1) : today), time: String(t.inicio || ""), agora: !!t.agora });
  }
  for (const d of (ix && ix.demeritos) || []) {
    if (!d || !d.id || !temTudo(d.title, f)) continue;
    out.push({ kind: "demerito", ref: { summary: String(d.title), key: `demerito|${d.id}`, points: Number(d.points) || 0, d }, when: "", time: "" });
  }
  const ordem = (a, b) => Number(!!b.agora) - Number(!!a.agora) || (a.when || "9999").localeCompare(b.when || "9999") || a.time.localeCompare(b.time) || String(a.ref.summary).localeCompare(String(b.ref.summary), "pt-BR");
  const grupos = BUSCA_GRUPOS.map(([kind, nome]) => {
    const todos = out.filter((x) => x.kind === kind).sort(ordem);
    return { kind, nome, lista: todos.slice(0, porGrupo), total: todos.length };
  }).filter((g) => g.total);
  return { grupos, total: out.length };
}

/** A line of a sheet of the MemorIA as it is read: without the box of the checklist and the marks of the format. */
const semMarcas = (l) =>
  String(l || "")
    .replace(/^\s*(☐|☑|\[ \]|\[[xX]\])\s*/, "")
    .replace(/\*\*|\+\+/g, "")
    .replace(/\{[a-z]+:([^{}\n]+)\}/g, "$1")
    .trim();

/** When a found one of the top is: an appointment going on now says until when; the rest, as quandoBusca. */
export function quandoPainel(x, now) {
  // a demérito has no day: what it takes
  if (x.kind === "demerito") return `−${x.ref.points}`;
  // a sheet of the MemorIA: the one of now (until when it holds), or the time it starts, today or tomorrow
  if (x.kind === "anotacao") {
    const t = x.ref.trecho || {};
    if (x.agora) return t.fim ? `agora, até ${t.fim}` : "agora";
    return quandoBusca(x, now);
  }
  if (x.kind === "evento" && x.agora) {
    const e = x.ref;
    if (!e.allDay && e.end - e.start < LONG) return `agora, até ${hm(e.end)}`;
    const last = startOfDay(new Date(e.end - 1));
    return dayDiff(last, now) >= 1 ? `até ${dateShort(last, now)}` : "hoje";
  }
  if (x.kind === "conta" && x.when) {
    const d = dayDiff(fromYmd(x.when), now);
    if (x.late || d < 0) return d === -1 ? "venceu ontem" : d < 0 ? `venceu há ${-d} dias` : "venceu";
    return d === 0 ? "vence hoje" : d === 1 ? "vence amanhã" : `vence ${quandoBusca(x, now)}`;
  }
  return quandoBusca(x, now);
}
const KIND_NAME = { evento: ["compromisso", "compromissos"], remedio: ["remédio", "remédios"], rotina: ["rotina", "rotinas"], tarefa: ["tarefa", "tarefas"], manutencao: ["manutenção", "manutenções"] };
// where each part of the day ends (the night: midnight, or 05:00 in the small hours)
const PERIOD_END = { manha: 12, tarde: 18, noite: 24 };

const atTime = (day, hhmm) => {
  const [h, m] = String(hhmm).split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m || 0, 0, 0);
  return d;
};

/**
 * What the panel shows, from the lists of the Agora (pure, for the tests). Each item: {kind, at (its time, or null),
 * ref (the event, dose, routine, task or maintenance)}.
 * - current: what is happening now (an appointment going on, a dose whose time came);
 * - next: A seguir, the first time ahead today and everything at that same minute; later: the rest of today (Depois);
 *   soon: tomorrow before noon (Amanhã cedo, appointments and tasks with a time);
 * - late: Atrasadas (a dose late, a routine of yesterday or of a part of the day that is over, a task or a maintenance
 *   past its date); groups: what has no time today, by part of the day (manha, tarde, noite) or any time (dia);
 * - contas: the bills not paid, late or due in the next 3 days; allDay: the appointments of the whole day.
 */
export function painelPlan({ events = [], meds = [], routines = [], maint = [], todos = [], bills = [], now = new Date(), isDone = () => false } = {}) {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const noon = atTime(tomorrow, "12:00");
  const current = [];
  const timed = [];
  const soon = [];
  const late = [];
  const allDay = [];
  const groups = { manha: [], tarde: [], noite: [], dia: [] };
  for (const e of events) {
    if (e.kind || e.todo || isDone(e)) continue;
    if (e.allDay || e.end - e.start >= LONG) {
      if (e.start < tomorrow && e.end > today) allDay.push(e);
    } else if (e.start >= tomorrow) {
      if (e.start < noon) soon.push({ kind: "evento", at: e.start, ref: e });
    } else if (e.end > now) (e.start <= now ? current : timed).push({ kind: "evento", at: e.start, ref: e });
  }
  for (const m of meds) {
    if (m.taken || m.state === "tomado" || m.state === "pulado") continue;
    if (m.state === "atrasado") late.push({ kind: "remedio", at: m.allDay ? null : new Date(m.start), ref: m });
    else if (m.allDay || !m.time) groups.dia.push({ kind: "remedio", at: null, ref: m });
    else {
      const t = new Date(m.start);
      (t <= now ? current : timed).push({ kind: "remedio", at: t, ref: m });
    }
  }
  for (const r of routines) {
    if (r.done) continue;
    const per = r.period || (r.time ? periodOfHour(Number(String(r.time).slice(0, 2))) : "");
    if (r.late > 0 || r.yesterday || (per && periodPassed(per, now))) {
      late.push({ kind: "rotina", at: null, ref: r });
      continue;
    }
    const t = r.time ? atTime(today, r.time) : null;
    if (t && t > now) timed.push({ kind: "rotina", at: t, ref: r });
    else groups[per || "dia"].push({ kind: "rotina", at: null, ref: r });
  }
  for (const t of todos) {
    if (t.done || t.undated) continue;
    const due = t.allDay ? null : new Date(t.due);
    if (t.overdue) late.push({ kind: "tarefa", at: due, ref: t });
    else if (t.days === 0) {
      if (!due) groups.dia.push({ kind: "tarefa", at: null, ref: t });
      else (due > now ? timed : late).push({ kind: "tarefa", at: due, ref: t });
    } else if (t.days === 1 && due && due < noon) soon.push({ kind: "tarefa", at: due, ref: t });
  }
  for (const m of maint) {
    if (m.days < 0 || m.state === "vencida") late.push({ kind: "manutencao", at: null, ref: m });
    else if (m.days === 0) groups.dia.push({ kind: "manutencao", at: null, ref: m });
  }
  const byAt = (a, b) => a.at - b.at;
  timed.sort(byAt);
  current.sort((a, b) => (b.kind === "remedio") - (a.kind === "remedio") || byAt(a, b)); // 1.222.0: o remédio da hora primeiro: nunca é ele que não cabe
  soon.sort(byAt);
  // the late ones with a time first, the oldest first; then the others as they came
  late.sort((a, b) => (a.at ? 0 : 1) - (b.at ? 0 : 1) || (a.at && b.at ? a.at - b.at : 0));
  const next = atSameStart(timed, (x) => x.at);
  // 1.180.0: a conta com o dia em que vou pagar (o Hoje e o Amanhã da ficha) aparece nesse dia, não antes
  const hojeYmd = ymd(today);
  const contas = bills.filter((b) => !b.paid && (b.plan ? b.plan <= hojeYmd : b.overdue || dayDiff(fromYmd(b.due), today) <= 3));
  return { current, next, later: timed.slice(next.length), soon: soon.slice(0, 3), late, groups, contas, allDay };
}

/** How the parts of the day go on the panel: the one of now first (until when, and how long is left), then the next. */
export function periodsAhead(now = new Date()) {
  const h = now.getHours();
  const cur = periodOfHour(h);
  const ids = PERIODS.map((p) => p.id);
  const order = h < 5 ? ["noite"] : ids.slice(ids.indexOf(cur));
  return order.map((id) => {
    const p = periodInfo(id);
    const end = h < 5 ? 5 : PERIOD_END[id];
    const endAt = new Date(now);
    endAt.setHours(end, 0, 0, 0);
    const pad = (n) => `${String(n).padStart(2, "0")}:00`;
    return { id, label: p.label, icon: p.icon, now: id === cur, end: pad(end), left: id === cur ? endAt - now : 0, span: `${pad(p.from)} às ${pad(end)}` };
  });
}

/** "2 compromissos", "1 remédio", "3 itens": what is at a time, in words. */
export function whatAt(list) {
  const kinds = [...new Set(list.map((x) => x.kind))];
  if (kinds.length === 1) {
    const [one, many] = KIND_NAME[kinds[0]];
    return plural(list.length, one, many);
  }
  return plural(list.length, "item", "itens");
}

/** 1.142.0: the icon of each part of a line of the Quadro (the CorrerIA says the kind, never the icon). */
export const PARTE_IC = { temperatura: "thermometer", umidade: "droplet" };
/**
 * 1.143.0 (o dono: "na parte de quadros temos que ter a opção de indicar se queremos em forma de linha (e a quantidade de
 * colunas) ou em forma animada"): the icon of each kind of card (the CorrerIA 1.73.0 says the kind: of the line, cartao.ic, or
 * of the quadro, ic). The same list of the CARTAO_IC of the CorrerIA.
 */
export const CARTAO_IC = {
  frio: "snowflake", calor: "sun", seco: "droplet", vento: "wind", auto: "repeat", ligado: "wind", temperatura: "thermometer", umidade: "droplet",
  luz: "lightbulb", porta: "door-open", trava: "lock", bateria: "battery", tocando: "tv", sem_sinal: "wifi-off", atualizar: "repeat",
  combustivel: "fuel", dinheiro: "wallet", entrada: "trending-up", saida: "trending-down", energia: "zap", sensor: "activity",
  remedio: "pill", rotina: "spray-can", conta: "receipt", manutencao: "wrench", evento: "calendar", tarefa: "list-checks", lista: "list-checks",
  compras: "shopping-cart", repor: "repeat", consumivel: "package", garantia: "shield", fatura: "mail", aviso: "triangle-alert", beneficio: "gift",
  oportunidade: "trending-up", saldo: "wallet", bloco: "notebook-pen", serie: "tv", filme: "clapperboard", jogo: "gamepad-2", livro: "book-open",
  horas: "clock-3", // 1.186.0: o Horas do mês do CorrerIA 1.117.0
  voo: "plane", // 1.205.0: o Próximo voo do CorrerIA 1.144.0
  nota: "receipt", novidade: "sparkles", recall: "triangle-alert", // 1.221.0: o que é novo no InventarIA 1.215.0, pelo CorrerIA 1.159.1
};

/**
 * 1.165.0 (o dono, aos desenhos de cada quadro do CorrerIA 1.97.0: "Pode fazer de todos ficou excelente"): the own design of each
 * ready quadro (estilo proprio, vis): numeros (each value big in a box), barras (how much each one), estado (a dot per device),
 * agenda (the hour on the left and the line of the day), lista (what to do, with the stripe of the deadline), capas (the films,
 * the series, the games and the books) and cartoes (the cards of 1.143.0). The same drawing as the Gráficos of the CorrerIA.
 */
export const VIS_TIPOS = ["numeros", "barras", "estado", "agenda", "lista", "capas", "cartoes", "voo"];
export const VIS_ALERTA = /destrancad|abert[ao]|desarmad|vazamento|fumaça|monóxido|sem resposta|regar|fraca|atrasad/i;
/** 1.197.0 (o CorrerIA 1.135.0): o que está seguro ou em paz fica verde; destrancado e desarmado não entram (a letra antes). */
export const VIS_OK = /(^|[^\p{L}])(trancad|fechad|armad|em casa|tudo certo|nenhum)/iu;
export const visSegs = (v) => String(v || "").split(" · ").map((x) => x.trim()).filter(Boolean);
const VIS_CORES = ["ouro", "turquesa", "coral", "indigo", "verde", "rosa", "azul", "laranja", "lilas", "menta", "vermelho"];
/** The color of a cover by the name (the same in the CorrerIA): always the same color for the same title. */
export function visCor(nome) {
  let h = 0;
  for (const ch of String(nome)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE.find((c) => c.id === VIS_CORES[h % VIS_CORES.length]).fill;
}
/** The initials of a cover: the first letters of the first two words, without the article. */
export const visIniciais = (nome) =>
  String(nome)
    .replace(/^(o|a|os|as)\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
/** The big text of a line of numeros: the big of the card, the first part, or the first piece of the value. */
export const visGrande = (l) => String((l.cartao && l.cartao.grande) || (l.partes && l.partes[0] && l.partes[0].texto) || visSegs(l.valor)[0] || "");

/**
 * 1.121.0: what the CorrerIA sends for the Quadro de sensores, cleaned (only text, a few lines): null when there is
 * nothing to show.
 */
const TONS = ["atrasado", "hoje", "tocando"];
export function cleanQuadro(q) {
  if (!q || typeof q !== "object") return null;
  const txt = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
  const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
  const titulo = txt(q.titulo, 40);
  const de = Number.isInteger(q.de) && q.de > 0 && q.de <= 20 ? q.de : 1;
  const n = Number.isInteger(q.n) && q.n > 0 && q.n <= de ? q.n : 1;
  // 1.124.0: the Placar is a page too (the CorrerIA 1.50.0 sends {placar: true}): this app draws its own
  if (q.placar === true) return { placar: true, titulo: titulo || "Placar", n, de, ...(q.tamanho === "compacto" ? { compacto: true } : {}) };
  // 1.145.0: what was fixed in this panel is a list of the CorrerIA 1.76.0 too ({fixo}): this app draws it, where the CorrerIA says
  if (FIXOS.includes(q.fixo)) return { fixo: q.fixo, titulo: titulo || q.fixo, n, de };
  if (!Array.isArray(q.linhas)) return null;
  const tempo = cleanTempo(q.tempo);
  const linhas = q.linhas
    .filter((l) => l && typeof l === "object")
    .slice(0, 8)
    .map((l) => ({
      nome: txt(l.nome, 60),
      // 1.197.1: até 80 (a promoção do CorrerIA 1.135.0, «R$ 15,99 · Mercado Exemplo · era R$ 19,90 (−20%)», passa de 40)
      valor: txt(l.valor, 80),
      destaque: l.destaque === true,
      // 1.142.0 (the owner: "colocar ícones ali na temperatura e ícones na umidade"): the parts of the line (the Clima da casa
      // of the CorrerIA 1.71.0), each with its icon (PARTE_IC); none, or none known, the valor as text
      ...((ps) => (ps.length ? { partes: ps } : {}))(
        (Array.isArray(l.partes) ? l.partes : [])
          .filter((p) => p && typeof p === "object" && PARTE_IC[p.ic] && txt(p.texto, 20))
          .slice(0, 3)
          .map((p) => ({ ic: p.ic, texto: txt(p.texto, 20) })),
      ),
      // 1.124.0: the number of the bar (W of the energy, or the same unit in a list of the person); 1.197.0 (o CorrerIA
      // 1.135.0): de, a escala da linha (a bateria, a umidade: de 0 a 100), e ref, a marca de outro dia (o de ontem dos medidores)
      ...(num(l.n) && l.destaque !== true ? { n: l.n, ...(num(l.de) && l.de > 0 ? { de: l.de } : {}), ...(num(l.ref) ? { ref: l.ref } : {}) } : {}),
      // 1.143.0: the late one in red; the card of the line (cartao: its icon, the big text, the mode, the small text); 1.197.0:
      // tocando, o do Tocando agora (o nome da música não vira alerta)
      ...(TONS.includes(l.tom) ? { tom: l.tom } : {}),
      ...((c) => (c ? { cartao: c } : {}))(cleanCartao(l.cartao, txt)),
      ...((v) => (v ? { voo: v } : {}))(cleanVoo(l.voo, txt)),
    }))
    .filter((l) => l.nome || l.valor);
  if (!titulo || !linhas.length) return null;
  // 1.143.0: how to show (estilo: cartoes; nothing, the lines of always), the columns (1 to 3) and the icon of the quadro
  const forma = {
    ...(q.estilo === "cartoes" ? { estilo: "cartoes", ...(CARTAO_IC[q.ic] ? { ic: q.ic } : {}) } : {}),
    // 1.165.0: the own design (estilo proprio with a known vis); an unknown vis, the lines of always
    ...(q.estilo === "proprio" && VIS_TIPOS.includes(q.vis) ? { estilo: "proprio", vis: q.vis, ...(CARTAO_IC[q.ic] ? { ic: q.ic } : {}) } : {}),
    ...(Number.isInteger(q.colunas) && q.colunas >= 1 && q.colunas <= 3 ? { colunas: q.colunas } : {}),
  };
  return { titulo, linhas, n, de, ...(tempo ? { tempo } : {}), ...forma };
}

/** 1.143.0: the card of a line, cleaned: only the known icon and short texts; null without anything. */
function cleanCartao(c, txt) {
  if (!c || typeof c !== "object") return null;
  const out = {
    ...(CARTAO_IC[c.ic] ? { ic: c.ic } : {}),
    ...(txt(c.titulo, 24) ? { titulo: txt(c.titulo, 24) } : {}),
    ...(txt(c.grande, 16) ? { grande: txt(c.grande, 16) } : {}),
    ...(txt(c.pequeno, 30) ? { pequeno: txt(c.pequeno, 30) } : {}),
  };
  return Object.keys(out).length ? out : null;
}

/** 1.205.0: o cartão de embarque do quadro Próximo voo (CorrerIA 1.144.0), limpo; null sem código. */
function cleanVoo(v, txt) {
  if (!v || typeof v !== "object") return null;
  const codigo = txt(v.codigo, 12);
  if (!codigo) return null;
  return {
    codigo,
    nota: txt(v.nota, 30),
    origem: txt(v.origem, 8),
    origem_nome: txt(v.origem_nome, 30),
    destino: txt(v.destino, 8),
    destino_nome: txt(v.destino_nome, 30),
    falta: txt(v.falta, 32),
    data: txt(v.data, 12),
    hora: txt(v.hora, 8),
    chegada: txt(v.chegada, 8),
    terminal: txt(v.terminal, 12),
    portao: txt(v.portao, 12),
    situacao: txt(v.situacao, 30),
    atraso: Number.isFinite(Number(v.atraso)) ? Math.max(0, Math.round(Number(v.atraso))) : 0,
  };
}

/**
 * 1.127.0 (the owner, on the CorrerIA: "deixa com cara de previsão do tempo mesmo"): the weather of the CorrerIA 1.53.0
 * ({un, agora: {cond, texto, temp?}, dias: [{curto, cond, texto, max?, min?, chuva?}]}), only text and whole numbers;
 * cond is the condition of the Home Assistant (sunny, rainy…), the icon here. null when it is not that.
 */
export const TEMPO_IC = { sunny: "sun", "clear-night": "moon", partlycloudy: "cloud-sun", cloudy: "cloud", fog: "cloud-fog", rainy: "cloud-rain", pouring: "cloud-rain", "lightning-rainy": "cloud-lightning", lightning: "cloud-lightning", snowy: "cloud-snow", "snowy-rainy": "cloud-snow", hail: "cloud-snow", windy: "wind", "windy-variant": "wind", exceptional: "triangle-alert" };
export function cleanTempo(t) {
  if (!t || typeof t !== "object" || !t.agora || typeof t.agora !== "object") return null;
  const txt = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
  const num = (v) => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 1000 ? Math.round(v) : null);
  const cond = (c) => (typeof c === "string" && Object.prototype.hasOwnProperty.call(TEMPO_IC, c) ? c : "");
  const agora = { cond: cond(t.agora.cond), texto: txt(t.agora.texto, 40), temp: num(t.agora.temp) };
  const dias = (Array.isArray(t.dias) ? t.dias : [])
    .filter((d) => d && typeof d === "object")
    .slice(0, 5)
    .map((d) => ({ curto: txt(d.curto, 8), cond: cond(d.cond), texto: txt(d.texto, 40), max: num(d.max), min: num(d.min), chuva: num(d.chuva) }));
  if (!agora.texto && agora.temp == null) return null;
  return { un: txt(t.un, 4) || "°C", agora, dias };
}

/**
 * 1.124.0: the two blocks of the CorrerIA 1.50.0 ({esquerda, meio}, each a page or null); null: the Quadro is off there,
 * and the panel is the one of always (the Placar in the middle).
 */
export function cleanBlocos(b) {
  if (!b || typeof b !== "object") return null;
  // 1.145.0: the nine blocks of the CorrerIA 1.76.0 (nove: true); the two of before, as they were
  if (BLOCOS9.some((k) => k in b)) return { nove: true, ...Object.fromEntries(BLOCOS9.map((k) => [k, cleanQuadro(b[k])])) };
  return { esquerda: cleanQuadro(b.esquerda), meio: cleanQuadro(b.meio) };
}

/**
 * 1.145.0 (the owner, in the CorrerIA: "quero que tudo da parte de tela cheia vire blocos, até os que estão fixos hoje vão virar
 * blocos (tarefas, etc..)"; "já deixa os blocos padrões igual hoje"; "e também vamos ter bloco do meio esquerdo… e bloco do meio
 * da direita"): three columns, each with the block on top, the middle one and the one at the bottom. What was fixed here (A
 * seguir, Depois, Tarefas do dia, the sheet of the MemorIA and the Placar) is a list the CorrerIA puts in any of them.
 */
export const BLOCOS9 = ["esq_cima", "esq_meio", "esq_baixo", "meio_cima", "meio_meio", "meio_baixo", "dir_cima", "dir_meio", "dir_baixo"];
// 1.148.0 (o dono, com o print do A seguir: "separar o agora e o depois em itens separados para ser adicionado em diferentes
// quadros"): o Acontecendo agora (agora) é um fixo à parte do A seguir (aseguir), no bloco que o CorrerIA 1.84.0 disser
export const FIXOS = ["agora", "aseguir", "depois", "tarefasdia", "folha"];

/**
 * 1.125.0: what the CorrerIA tells of a quick request ({enviando, texto, resposta, confirmar, erro}); the answer without
 * the marks of the chat (**, the "- " of the lists), a few lines.
 */
export function cleanPedido(p) {
  if (!p || typeof p !== "object") return null;
  const txt = (v, max) => String(v == null ? "" : v).slice(0, max);
  const resposta = txt(p.resposta, 600)
    .replace(/\*\*?([^*]+)\*\*?/g, "$1")
    .replace(/^\s*[-•]\s+/gm, "· ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { enviando: p.enviando === true, texto: txt(p.texto, 300), resposta, confirmar: p.confirmar === true && !p.enviando, erro: txt(p.erro, 200).trim() };
}

export const PainelMixin = (Base) =>
  class extends Base {
    /** The plan of the panel from what the Agora has (the events of yesterday to tomorrow, the index, the bills). */
    _painelPlan(events) {
      const ix = this._ix();
      const away = this._awayNow && this._awayNow();
      return painelPlan({
        events,
        meds: ix.meds || [],
        // Modo férias: the house and the tasks rest (the banner says so)
        routines: away ? [] : ix.routines || [],
        maint: away ? [] : ix.maint || [],
        todos: away ? [] : this._todos().items || [],
        bills: this._billsList(),
        now: new Date(this._now),
        isDone: (e) => !!this._checkOf(e),
      });
    }

    /**
     * The Tela cheia as the panel: head (the Hoje of always, with the clock), then the columns. memo: the sheet of the
     * MemorIA now (or nothing); top: what goes above A seguir (the banner of the Férias); placar: as it was.
     */
    _renderPainel({ head, events, memo, top = nothing, placar = nothing }) {
      const now = new Date(this._now);
      const p = this._painelPlan(events);
      // 1.148.0: whether the Acontecendo agora has something to show (the _fixosTem of rewards.js, for the CorrerIA)
      this._pnAgoraTem = p.current.length > 0;
      // 1.97.0: inside the CorrerIA, its Conversa open takes the place of the sheet (the rest stays where it was): an
      // empty column here, where the page around puts it (_tellChatSlot)
      const chat = !!(this._embedChat && this._conv && (this._conv.aberta || this._conv.youtube_aberto)); // 1.193.0: o YouTube no lugar da Conversa
      const has = memo !== nothing || chat;
      // 1.135.0 (o dono: "criar no modo Full screen splitters entre os cards, para poder aumentar ou diminuir o tamanho
      // deles (deve salvar o tamanho definido)"): as divisórias entre as colunas e, em cada coluna, entre a lista e o bloco
      // de baixo; o tamanho fica no aparelho (PN_TAM_KEY), e dois toques na divisória voltam ao de sempre
      const modo = has ? "three" : "two";
      const tam = pnTamanhos();
      const cols = Array.isArray(tam[modo]) && tam[modo].length === (has ? 3 : 2) ? tam[modo] : null;
      const alto = (col) => (tam[col] > 0 ? `--pn-alto:${Math.round(tam[col])}px` : "");
      const tem = (b) => b !== nothing && b !== "" && b != null;
      if (this._embedChat && this._blocos && this._blocos.nove) return this._renderPainel9({ head, p, now, memo, top, chat, tam, alto, tem });
      const blocoE = this._pnBloco("esquerda", placar);
      const blocoM = this._pnBloco("meio", placar);
      return html`<section class="page now-page full-page painel">
        ${head}
        <div class="full-cols pn-cols ${modo}" style=${cols ? cols.map((v, i) => `--pn-c${i + 1}:${v}fr`).join(";") : ""}>
          <div class="pn-col pn-time ${tam.esquerda > 0 ? "alto" : ""}" data-col="esquerda" style=${alto("esquerda")}>${top}${this._pnNow(p, now)}${this._pnHero(p, now)}${this._pnLater(p, now)}${tem(blocoE) ? this._pnSplitH("esquerda") : nothing}${blocoE}</div>
          ${this._pnSplitV(0, modo)}
          <div class="pn-col pn-day ${tam.meio > 0 ? "alto" : ""}" data-col="meio" style=${alto("meio")}>${this._pnTasks(p, now)}${tem(blocoM) ? this._pnSplitH("meio") : nothing}${blocoM}</div>
          ${has ? this._pnSplitV(1, modo) : nothing}
          ${chat && this._memoForce && memo !== nothing
            ? html`<div class="pn-col pn-junto">${CHAT_SLOT}<div class="full-memo">${memo}</div></div>`
            : chat
              ? CHAT_SLOT
              : has
                ? html`<div class="full-memo">${memo}</div>`
                : nothing}
        </div>
      </section>`;
    }

    /**
     * 1.145.0: the panel in the nine blocks of the CorrerIA 1.76.0: each column with what goes on top, in the middle and at the
     * bottom (the divider above the one at the bottom, as before). The Conversa open takes the place of the one on top of the
     * right column; the right column without anything (and without the Conversa) goes away, as the sheet did.
     */
    _renderPainel9({ head, p, now, memo, top, chat, tam, alto, tem }) {
      const B = this._blocos;
      // 1.148.0: the Acontecendo agora in a block in view: the A seguir is only the A seguir (a CorrerIA of before, or the
      // Acontecendo agora off there: the two together, as they were)
      const aparte = BLOCOS9.some((k) => B[k] && B[k].fixo === "agora");
      const slot = (k) => this._pnSlot(k, B[k], p, now, memo, aparte);
      const col = (c) => ["cima", "meio", "baixo"].map((r) => slot(`${c}_${r}`));
      const E = col("esq");
      const M = col("meio");
      const D = col("dir");
      // 1.150.0: the sheet opened by the Anotações goes to the same place (opening one closes the other); 1.184.0: with one of
      // the two fixed, both stay, the Conversa on top and the sheet under it
      const folha = this._embedChat && this._memoForce && memo !== nothing ? html`<div class="full-memo">${memo}</div>` : nothing;
      if (chat) D[0] = folha !== nothing ? html`${CHAT_SLOT}${folha}` : CHAT_SLOT;
      else if (folha !== nothing) D[0] = folha;
      const hasD = chat || D.some(tem);
      const modo = hasD ? "three" : "two";
      const cols = Array.isArray(tam[modo]) && tam[modo].length === (hasD ? 3 : 2) ? tam[modo] : null;
      const coluna = (nome, cls, [cima, meio, baixo], antes = nothing) =>
        html`<div class="pn-col nove ${cls} ${tam[nome] > 0 ? "alto" : ""}" data-col=${nome} style=${alto(nome)}>${antes}${cima}${meio}${tem(baixo) && (tem(cima) || tem(meio)) ? this._pnSplitH(nome) : nothing}${baixo}</div>`;
      return html`<section class="page now-page full-page painel">
        ${head}
        <div class="full-cols pn-cols ${modo}" style=${cols ? cols.map((v, i) => `--pn-c${i + 1}:${v}fr`).join(";") : ""}>
          ${coluna("esquerda", "pn-time", E, top)}
          ${this._pnSplitV(0, modo)}
          ${coluna("meio", "pn-day", M)}
          ${hasD ? html`${this._pnSplitV(1, modo)}${coluna("direita", "pn-dir", D)}` : nothing}
        </div>
      </section>`;
    }

    /**
     * 1.145.0: what one of the nine blocks shows now: a fixed one of this app, the Placar or a list of the CorrerIA.
     * 1.148.0: agora, the Acontecendo agora alone (nothing going on: nothing, like the sheet); aparte, it is in a block in view.
     */
    _pnSlot(k, q, p, now, memo, aparte = false) {
      if (!q) return nothing;
      if (q.fixo === "agora") return this._pnNow(p, now);
      if (q.fixo === "aseguir") return aparte ? this._pnHero(p, now) : html`${this._pnNow(p, now)}${this._pnHero(p, now)}`;
      if (q.fixo === "depois") return this._pnLater(p, now);
      if (q.fixo === "tarefasdia") return this._pnTasks(p, now);
      // 1.150.0: the sheet opened by the Anotações is in the place of the Conversa, not twice
      if (q.fixo === "folha") return memo === nothing || (this._embedChat && this._memoForce) ? nothing : html`<div class="full-memo">${memo}</div>`;
      if (q.placar) return this._renderPlacarNow(this._pnNav(k, q), !!q.compacto);
      return this._pnLista(q, k);
    }

    /** 1.135.0: the divider between two columns (i: the one on its left); drags sideways, and the width stays. */
    _pnSplitV(i, modo) {
      const guarda = (ws) => pnGuardar(modo, ws.map((w) => Math.round(w)));
      const larguras = (cx) => [...cx.children].filter((el) => !el.classList.contains("pn-split")).map((el) => el.getBoundingClientRect().width);
      const aplica = (cx, ws) => ws.forEach((w, k) => cx.style.setProperty(`--pn-c${k + 1}`, `${w}fr`));
      const muda = (cx, ws, dx) => {
        const MIN = 220;
        const a = Math.max(MIN, Math.min(ws[i] + ws[i + 1] - MIN, ws[i] + dx));
        const out = ws.slice();
        out[i + 1] = ws[i] + ws[i + 1] - a;
        out[i] = a;
        aplica(cx, out);
        this._tellChatSlot && this._tellChatSlot();
        return out;
      };
      return html`<div class="pn-split pn-split-v" role="separator" aria-orientation="vertical" aria-label="Mudar a largura das colunas" title="Arraste para mudar a largura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          const bar = e.currentTarget;
          const cx = bar.parentElement;
          const ws = larguras(cx);
          let fim = ws;
          bar.setPointerCapture(e.pointerId);
          bar.classList.add("on");
          const move = (ev) => (fim = muda(cx, ws, ev.clientX - e.clientX));
          const up = () => {
            bar.removeEventListener("pointermove", move);
            bar.classList.remove("on");
            guarda(fim);
            this.requestUpdate();
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerup", up, { once: true });
          bar.addEventListener("pointercancel", up, { once: true });
        }}
        @keydown=${(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const cx = e.currentTarget.parentElement;
          guarda(muda(cx, larguras(cx), e.key === "ArrowLeft" ? -24 : 24));
          this.requestUpdate();
        }}
        @dblclick=${() => {
          pnGuardar(modo, null);
          const cx = this.renderRoot.querySelector(".pn-cols");
          if (cx) [1, 2, 3].forEach((k) => cx.style.removeProperty(`--pn-c${k}`));
          this.requestUpdate();
        }}><span aria-hidden="true"></span></div>`;
    }

    /** 1.135.0: the divider over the block at the bottom of a column (col: esquerda, meio); drags up and down. */
    _pnSplitH(col) {
      const limites = (bar) => {
        const bloco = bar.nextElementSibling;
        const antes = bar.previousElementSibling;
        const h = bloco ? bloco.getBoundingClientRect().height : 0;
        const topo = bar.getBoundingClientRect().top;
        // the list above keeps at least 120 px
        const piso = antes ? antes.getBoundingClientRect().top + Math.min(120, antes.getBoundingClientRect().height) + 16 : bar.parentElement.getBoundingClientRect().top;
        return { h, max: Math.max(100, h + (topo - piso)) };
      };
      const muda = (bar, h, max, dy) => {
        const n = Math.round(Math.max(100, Math.min(max, h - dy)));
        const c = bar.parentElement;
        c.classList.add("alto");
        c.style.setProperty("--pn-alto", `${n}px`);
        this._placarCabe(); // 1.221.0: as listas de cima acompanham a divisória
        return n;
      };
      return html`<div class="pn-split pn-split-h" role="separator" aria-orientation="horizontal" aria-label="Mudar a altura" title="Arraste para mudar a altura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          const bar = e.currentTarget;
          const { h, max } = limites(bar);
          let fim = h;
          bar.setPointerCapture(e.pointerId);
          bar.classList.add("on");
          const move = (ev) => (fim = muda(bar, h, max, ev.clientY - e.clientY));
          const up = () => {
            bar.removeEventListener("pointermove", move);
            bar.classList.remove("on");
            pnGuardar(col, fim);
            this.requestUpdate();
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerup", up, { once: true });
          bar.addEventListener("pointercancel", up, { once: true });
        }}
        @keydown=${(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          const bar = e.currentTarget;
          const { h, max } = limites(bar);
          pnGuardar(col, muda(bar, h, max, e.key === "ArrowUp" ? -24 : 24));
          this.requestUpdate();
        }}
        @dblclick=${(e) => {
          pnGuardar(col, null);
          const c = e.currentTarget.parentElement;
          c.classList.remove("alto");
          c.style.removeProperty("--pn-alto");
          this.requestUpdate();
        }}><span aria-hidden="true"></span></div>`;
    }

    /**
     * 1.121.0: the Quadro de sensores of the CorrerIA (inside it, ?painel=1&conversa=1): a card at the bottom of the left
     * column with the list of now (the CorrerIA sends it, and changes it from time to time). Nothing sent, no card.
     */
    _pnQuadro() {
      return this._pnBloco("esquerda", nothing);
    }

    /**
     * 1.124.0 (the owner: "os dois blocos serão totalmente configuráveis, vou poder jogar o energia agora para rolar junto
     * com o placar"): the block at the bottom of the left column and the one of the middle (where the Placar was), each
     * with what the CorrerIA sends now. Outside the CorrerIA, or a CorrerIA of before (no blocos), or the Quadro off there:
     * the panel of always (only the Placar, in the middle).
     */
    _pnBloco(bloco, placar) {
      const meio = bloco === "meio";
      // 1.180.0 (o dono: "como o tela cheia do cronologia é fixo (né?) o placar pode ficar na parte de baixo do 'depois'
      // para ter espaço nas tarefas do dia"): a Tela cheia daqui, o placar embaixo do Depois, à esquerda
      if (!this._embedChat) return meio ? nothing : placar;
      if (this._blocos === undefined) return meio ? placar : this._pnLista(this._quadro, "esquerda");
      if (this._blocos === null) return meio ? placar : nothing;
      const q = this._blocos[bloco];
      if (!q) return nothing;
      if (q.placar) return this._renderPlacarNow(this._pnNav(bloco, q));
      return this._pnLista(q, bloco);
    }

    /** The ‹ › of a block with more than one list: the CorrerIA goes to the one before or the next. */
    _pnNav(bloco, q) {
      if (!q || q.de < 2) return nothing;
      const go = (passo) => (ev) => {
        ev.stopPropagation();
        try {
          window.parent.postMessage({ painel: "quadro", bloco, passo }, location.origin);
        } catch {
          /* nothing around */
        }
      };
      return html`<span class="pn-nav"><small>${q.n} de ${q.de}</small>
        <button class="pn-nav-bt" aria-label="Lista anterior" title="Lista anterior" @click=${go(-1)}>${icon("chevron-left")}</button>
        <button class="pn-nav-bt" aria-label="Próxima lista" title="Próxima lista" @click=${go(1)}>${icon("chevron-right")}</button></span>`;
    }

    /** A list of sensors: the total big, then one line per sensor; with the numbers, a bar each (1.124.0), like the Energy of the Home Assistant. */
    /** 1.127.0: the Tempo of the CorrerIA as a forecast: now, big, and the days side by side. */
    _pnTempo(q, bloco) {
      const t = q.tempo;
      const g = (n) => (n == null ? "" : `${n}°`);
      const hoje = t.dias[0] && t.dias[0].curto === "Hoje" ? t.dias[0] : null;
      return html`<div class="panel pn-quadro pn-tempo" id=${pnQuadroId(bloco)} role="group" aria-label=${q.titulo}>
        ${this._panelHead(TEMPO_IC[t.agora.cond] || "sun", "accent", q.titulo, "", { extra: this._pnNav(bloco, q) })}
        <div class="pn-tp-agora">
          <span class="pn-tp-ic" aria-hidden="true">${icon(TEMPO_IC[t.agora.cond] || "cloud")}</span>
          <div class="pn-tp-num"><b>${t.agora.temp != null ? html`${t.agora.temp}<small>${t.un}</small>` : "–"}</b><span>${t.agora.texto}</span></div>
          ${hoje && (hoje.max != null || hoje.min != null)
            ? html`<div class="pn-tp-hoje"><span aria-label="Máxima">${icon("arrow-up")}${g(hoje.max)}</span><span class="mn" aria-label="Mínima">${icon("arrow-down")}${g(hoje.min)}</span>${hoje.chuva ? html`<span class="ch">${icon("droplet")}${hoje.chuva}%</span>` : nothing}</div>`
            : nothing}
        </div>
        ${t.dias.length > 1
          ? html`<ul class="pn-tp-dias" style="--n:${t.dias.length}">${t.dias.map(
              (d) => html`<li class=${d.chuva >= 50 ? "chove" : ""}><span class="d">${d.curto}</span><span class="i" title=${d.texto}>${icon(TEMPO_IC[d.cond] || "cloud")}</span><b>${g(d.max)}</b><span class="mn">${g(d.min)}</span><span class="ch">${d.chuva ? html`${icon("droplet")}${d.chuva}%` : nothing}</span></li>`,
            )}</ul>`
          : nothing}
      </div>`;
    }

    _pnLista(q, bloco) {
      if (!q || q.placar) return nothing;
      if (q.tempo) return this._pnTempo(q, bloco);
      const nums = q.linhas.filter((l) => typeof l.n === "number");
      const max = nums.length ? Math.max(...nums.map((l) => l.n)) : 0;
      // 1.197.0 (o CorrerIA 1.135.0): a linha com de (a bateria, a umidade: de 0 a 100) vai na escala dela
      const escala = (l) => (l.de > 0 ? l.de : max);
      const barras = nums.some((l) => escala(l) > 0);
      let k = 0;
      const cores = ["turquesa", "laranja", "indigo", "coral", "azul", "verde", "rosa", "ouro"].map((id) => PALETTE.find((c) => c.id === id).fill);
      // 1.142.0: the parts (the temperature and the humidity of the Clima da casa) with their icons
      const valor = (l) => (l.partes ? l.partes.map((p) => html`<span class="pn-qd-p">${icon(PARTE_IC[p.ic], "pn-qd-ic")}${p.texto}</span>`) : l.valor);
      const linha = (l) => {
        if (l.destaque || typeof l.n !== "number" || !(escala(l) > 0)) return html`<div class=${l.destaque ? "big" : ""}><dt>${l.nome}</dt><dd>${valor(l)}</dd></div>`;
        const cor = cores[k++ % cores.length];
        return html`<div class="pn-qd-bar"><dt>${l.nome}</dt><span class="pn-qd-t" aria-hidden="true"><span style="width:${Math.max(2, Math.min(100, Math.round((l.n / escala(l)) * 100)))}%;background:${cor}"></span></span><dd>${l.valor}</dd></div>`;
      };
      // 1.143.0: in cards (estilo cartoes), each line a card; the lines of always, in 1 to 3 columns
      const cartoes = q.estilo === "cartoes" || (q.estilo === "proprio" && q.vis === "cartoes");
      const cols = q.colunas || (cartoes ? 2 : 1);
      const corpo = cartoes
        ? this._pnCartoes(q, cols)
        : q.estilo === "proprio"
          ? this._pnProprio(q)
          : html`<dl class=${["pn-qd", barras && "barras", cols > 1 && "cols"].filter(Boolean).join(" ")} style=${cols > 1 ? `--c:${cols}` : ""}>${q.linhas.map(linha)}</dl>`;
      return html`<div class=${`panel pn-quadro${q.estilo === "proprio" ? " pn-vis" : ""}`} id=${pnQuadroId(bloco)} role="group" aria-label=${q.titulo}>
        ${this._panelHead((q.estilo === "cartoes" || q.estilo === "proprio") && q.ic ? CARTAO_IC[q.ic] : "activity", "accent", q.titulo, "", { extra: this._pnNav(bloco, q) })}
        ${corpo}
      </div>`;
    }

    /**
     * 1.143.0 (o dono: "em forma animada… algo mais caprichado com o ar, o modo, a temperatura atual"): the cards of a quadro:
     * the line in evidence on top (the summary), then one card per line: the icon (of the line or of the quadro), the name,
     * the big text (the temperature, the battery; without it, a short valor), the mode and the small text. The cold, the wind
     * and the auto spin slowly, the dry, the heat and the playing pulse (still with the reduced motion of the device).
     */
    _pnCartoes(q, cols) {
      const resumo = q.linhas.filter((l) => l.destaque);
      const um = (l) => {
        const c = l.cartao || {};
        const k = CARTAO_IC[c.ic] ? c.ic : q.ic || "sensor";
        const curto = String(l.valor || "").length <= 10;
        const grande = c.grande || (curto ? l.valor : "");
        const pequeno = c.pequeno || (curto ? "" : l.valor);
        return html`<div class="pn-card ic-${k} ${l.tom || ""}">
          <span class="pn-card-ic" aria-hidden="true">${icon(CARTAO_IC[k] || "activity")}</span>
          <span class="pn-card-n">${l.nome}</span>
          ${grande ? html`<b class="pn-card-g">${grande}</b>` : nothing}
          ${c.titulo ? html`<span class="pn-card-t">${c.titulo}</span>` : nothing}
          ${pequeno ? html`<span class="pn-card-p">${pequeno}</span>` : nothing}
        </div>`;
      };
      return html`${resumo.map((l) => html`<p class="pn-card-resumo"><span>${l.nome}</span><b>${l.valor}</b></p>`)}
        <div class="pn-cards" style=${`--c:${cols}`}>${q.linhas.filter((l) => !l.destaque).map(um)}</div>`;
    }

    /**
     * 1.165.0: the own design of a ready quadro of the CorrerIA (vis), the same of its Gráficos. The line in evidence is the
     * summary, on top (in numeros, the first box, the whole width).
     */
    _pnProprio(q) {
      const vis = q.vis;
      const ls = q.linhas.filter((l) => !l.destaque);
      const icDe = (l) => CARTAO_IC[(l.cartao && CARTAO_IC[l.cartao.ic] && l.cartao.ic) || q.ic] || "activity";
      const resumo = q.linhas.filter((l) => l.destaque).map((l) => html`<p class="pn-vh"><span>${l.nome}</span><b>${l.valor}</b></p>`);
      const resto = (sg) => (sg.length > 1 ? html`<small>${sg.slice(1).join(" · ")}</small>` : nothing);
      if (vis === "numeros") {
        // the letter by the longest number: it fits in the box (--k in cqi), all of the same size
        const k = Math.min(40, Math.floor(190 / Math.max(4, ...ls.map((l) => visGrande(l).length))));
        const um = (l) => {
          const c = l.cartao || {};
          const ps = l.partes || [];
          const pequeno = c.pequeno || (ps.length ? ps.slice(1).map((x) => x.texto) : visSegs(l.valor).slice(1)).join(" · ");
          const g = visGrande(l);
          return html`<div class=${["pn-vn", l.destaque && "pn-vn-hero", l.tom].filter(Boolean).join(" ")} style=${l.destaque ? `--k:${Math.min(40, Math.floor(190 / Math.max(4, g.length)))}` : ""}>
            <span class="pn-vn-t">${icon(icDe(l))}<span>${l.nome}</span></span><b class="pn-vn-g">${g}</b>${pequeno ? html`<small>${pequeno}</small>` : nothing}
          </div>`;
        };
        return html`<div class="pn-vnum" style=${`--k:${k}`}>${q.linhas.map(um)}</div>`;
      }
      /* 1.197.0 (o CorrerIA 1.135.0): de, a escala da linha (a bateria, a umidade: de 0 a 100); ref, a marca de outro dia (o de
         ontem dos medidores), que entra na escala: um medidor só não enche mais a barra toda */
      if (vis === "barras") {
        const ns = ls.filter((l) => typeof l.n === "number").map((l) => Math.max(l.n, typeof l.ref === "number" ? l.ref : 0));
        const max = ns.length ? Math.max(...ns) : 0;
        const pc = (v, t) => Math.min(100, Math.round((v / t) * 100));
        return html`${resumo}<ul class="pn-vbar">${ls.map((l, i) => {
          const sg = visSegs(l.valor);
          const t = l.de > 0 ? l.de : max;
          const cor = l.tom === "atrasado" ? "var(--rv-late)" : PALETTE.find((c) => c.id === VIS_CORES[i % VIS_CORES.length]).fill;
          return html`<li class=${l.tom || ""}><span class="pn-vb-l"><span>${l.nome}</span><b>${sg[0] || ""}</b></span>${resto(sg)}
            ${typeof l.n === "number" && t > 0
              ? html`<span class="pn-vb-t" aria-hidden="true"><i style=${`background:${cor};width:${Math.max(2, pc(l.n, t))}%`}></i>${typeof l.ref === "number" ? html`<u style=${`left:${pc(l.ref, t)}%`}></u>` : nothing}</span>`
              : nothing}</li>`;
        })}</ul>`;
      }
      if (vis === "estado") {
        const hero = q.linhas.filter((l) => l.destaque).map((l) => {
          const alerta = VIS_ALERTA.test(l.valor) && !/tudo|nenhum|em dia/i.test(l.valor);
          return html`<p class=${["pn-vh", !ls.length && "so", alerta && "alerta"].filter(Boolean).join(" ")}><span>${ls.length ? nothing : icon(alerta ? "triangle-alert" : "check")}${l.nome}</span><b>${l.valor}</b></p>`;
        });
        return html`${hero}${ls.length
          ? html`<ul class="pn-vest">${ls.map((l) => {
              // 1.197.0 (o CorrerIA 1.135.0): o tom que chega decide (o Tocando agora manda o dele: o nome da música não é
              // alerta); sem ele, as palavras: o alerta em vermelho, o seguro em verde, o resto na cor do app
              const tom = l.tom || (VIS_ALERTA.test(`${l.nome} ${l.valor}`) ? "atrasado" : VIS_OK.test(l.valor) ? "hoje" : "");
              return html`<li class=${tom === "atrasado" ? "alerta" : tom === "hoje" ? "ok" : ""}><i class="pn-vdot" aria-hidden="true"></i><span><b>${l.nome}</b>${l.valor ? html`<small>${l.valor}</small>` : nothing}</span></li>`;
            })}</ul>`
          : nothing}`;
      }
      if (vis === "agenda") {
        return html`${resumo}<ol class="pn-vag">${ls.map((l) => {
          const sg = visSegs(l.valor);
          return html`<li class=${l.tom || ""}><span class="pn-va-h">${String(sg[0] || "").replace(/^às\s+/i, "")}</span><i class="pn-va-p" aria-hidden="true"></i><span class="pn-va-t"><b>${l.nome}</b>${resto(sg)}</span></li>`;
        })}</ol>`;
      }
      if (vis === "lista") {
        return html`${resumo}<ul class="pn-vlst">${ls.map((l) => {
          const sg = visSegs(l.valor);
          const direita = sg[0] && sg[0].length <= 14 && /R\$|\d/.test(sg[0]) && !/^(há|em|até|às)\b/i.test(sg[0]);
          const sub = direita ? sg.slice(1) : sg;
          return html`<li class=${l.tom || ""}><span class="pn-vl-ic" aria-hidden="true">${icon(icDe(l))}</span><span class="pn-vl-t"><b>${l.nome}</b>${sub.length ? html`<small>${sub.join(" · ")}</small>` : nothing}</span>${direita ? html`<b class="pn-vl-v">${sg[0]}</b>` : nothing}</li>`;
        })}</ul>`;
      }
      if (vis === "voo") {
        const vs = q.linhas.filter((l) => l.voo);
        if (!vs.length) return html`<p class="pn-vh so"><span>${icon("plane")}${(q.linhas[0] && (q.linhas[0].valor || q.linhas[0].nome)) || "Nenhum voo acompanhado"}</span></p>`;
        const um = vs[0];
        const v = um.voo;
        const prox = vs.slice(1);
        const cls = um.tom === "atrasado" ? "alerta" : um.tom === "hoje" ? "hoje" : "";
        const temRota = !!(v.origem || v.destino);
        const meta = [
          v.data ? ["Data", v.data, false] : null,
          v.hora ? ["Partida", v.hora, false] : null,
          v.terminal ? ["Terminal", v.terminal, false] : null,
          v.portao ? ["Portão", v.portao, true] : null,
        ].filter(Boolean);
        return html`<div class=${`pn-voo ${cls}`}>
          <div class="pn-voo-pass">
            <div class="pn-voo-top">
              <span class="pn-voo-cod">${icon("plane")}<b>${v.codigo}</b>${v.nota ? html`<em class="pn-voo-nota">${v.nota}</em>` : nothing}</span>
              <span class="pn-voo-st">${v.situacao || "Programado"}</span>
            </div>
            <div class="pn-voo-tempo"><small>Embarque</small><b>${v.falta}</b></div>
            ${temRota
              ? html`<div class="pn-voo-rota">
                  <div class="pn-voo-pt"><b>${v.origem || "—"}</b>${v.origem_nome ? html`<span>${v.origem_nome}</span>` : nothing}${v.hora ? html`<small>${v.hora}</small>` : nothing}</div>
                  <div class="pn-voo-trilha" aria-hidden="true"><i></i>${icon("plane", "pn-voo-av")}<i></i></div>
                  <div class="pn-voo-pt dir"><b>${v.destino || "—"}</b>${v.destino_nome ? html`<span>${v.destino_nome}</span>` : nothing}${v.chegada ? html`<small>${v.chegada}</small>` : nothing}</div>
                </div>`
              : html`<div class="pn-voo-aguarda">${icon("clock")}<span>${v.data ? `Voo em ${v.data} · dados ao vivo 24h antes pela AirLabs` : "Aguardando dados da AirLabs"}</span></div>`}
            ${meta.length
              ? html`<div class="pn-voo-perf" aria-hidden="true"></div><div class="pn-voo-meta">${meta.map(([k, val, dest]) => html`<div class=${dest ? "dest" : ""}><span>${k}</span><b>${val}</b></div>`)}</div>`
              : nothing}
          </div>
          ${prox.length
            ? html`<ul class="pn-voo-prox">${prox.map((l) => {
                const x = l.voo;
                const rt = x.origem && x.destino ? `${x.origem} → ${x.destino}` : x.destino || x.origem || x.data;
                return html`<li class=${l.tom || ""}>${icon("plane")}<span class="pn-vp-t"><b>${x.codigo}${x.nota ? ` · ${x.nota}` : ""}</b>${rt ? html`<small>${rt}${x.destino_nome ? ` (${x.destino_nome})` : ""}</small>` : nothing}</span><b class="pn-vp-f">${x.falta}</b></li>`;
              })}</ul>`
            : nothing}
        </div>`;
      }
      // capas
      return html`${resumo}<div class="pn-vcapas">${ls.map(
        (l) => html`<div class=${`pn-vcapa ${l.tom || ""}`} style=${`--c:${visCor(l.nome)}`}><span class="pn-vc-arte" aria-hidden="true">${icon(icDe(l))}<b>${visIniciais(l.nome)}</b></span><b class="pn-vc-n">${l.nome}</b>${l.valor ? html`<small>${l.valor}</small>` : nothing}</div>`,
      )}</div>`;
    }

    /**
     * 1.221.0: cada coluna da Tela cheia em linhas inteiras (coluna-tempo.js): o que acontece agora inteiro, três linhas do
     * Depois e só então o placar grande (1.183.3); sem lugar, o mesmo duelo mais baixo (data-apertado). Nos nove blocos do
     * CorrerIA, o mesmo com o que cada coluna tiver.
     */
    _placarCabe() {
      const r = this.renderRoot;
      if (!r || !r.querySelectorAll || typeof getComputedStyle !== "function") return;
      for (const col of r.querySelectorAll(".painel .pn-col")) arrumaColuna(col, (x) => getComputedStyle(x));
    }

    /** 1.221.0: a lista dos achados do Procurar (520 px) presa ao campo e sempre dentro da tela (o achadosEsquerda). */
    _achadosCabem() {
      const l = this.renderRoot && this.renderRoot.querySelector && this.renderRoot.querySelector("#pn-achados");
      if (!l) return;
      const x = `${achadosEsquerda(l.parentElement.getBoundingClientRect(), l.offsetWidth, document.documentElement.clientWidth)}px`;
      if (l.style.getPropertyValue("--achados-x") !== x) l.style.setProperty("--achados-x", x);
    }

    /**
     * 1.97.0: where the Conversa of the CorrerIA goes (the place of the sheet), told to the page around when it changes
     * ({painel: "lugar", x, y, w, h}, in the pixels of this page, which fills the frame).
     */
    _tellChatSlot() {
      if (!this._embedChat) return;
      const el = this.renderRoot && this.renderRoot.querySelector("#lugar-conversa");
      const r = el ? el.getBoundingClientRect() : null;
      this._chatLado(r);
      const box = r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null;
      const key = JSON.stringify(box);
      if (key === this._slotSent) return;
      this._slotSent = key;
      try {
        window.parent.postMessage({ painel: "lugar", ...(box || { w: 0, h: 0, x: 0, y: 0 }) }, location.origin);
      } catch {
        /* nothing around */
      }
    }

    /**
     * 1.191.0 (o dono, com a foto do painel do CorrerIA numa TV: «Fixei o correria e quando abri a tarefa ficou feio
     * assim»; a ficha da rotina abria no meio da tela, embaixo da Conversa fixada): com a Conversa aberta no lugar dela
     * (fixada ou não), toda janela fica no meio do lugar livre à esquerda dela e da folha das Anotações embaixo dela. Aqui,
     * o atributo chat-lado e o --chat-livre do app (da borda esquerda da Conversa até a borda direita da página, mais o
     * CHAT_FOLGA), que o CSS da .sheet usa; sem a Conversa, nada (as janelas como sempre). r: o lugar da Conversa, ou null.
     */
    _chatLado(r, largura = (document.documentElement || {}).clientWidth || window.innerWidth) {
      const aberta = !!r && r.width > 0;
      const memos = aberta ? [...this.renderRoot.querySelectorAll("#lugar-conversa ~ .full-memo")].map((m) => m.getBoundingClientRect().left) : [];
      const livre = aberta ? Math.max(0, Math.round(largura - Math.min(r.left, ...memos) + CHAT_FOLGA)) : 0;
      this.toggleAttribute("chat-lado", livre > 0);
      if (livre > 0) this.style.setProperty("--chat-livre", `${livre}px`);
      else this.style.removeProperty("--chat-livre");
    }

    /** The appointments of the whole day (a birthday, a trip), at the end of Depois: a few, then +N. */
    _pnAllDay(list, now) {
      if (!list.length) return nothing;
      const MAX = 4;
      const shown = list.length > MAX ? list.slice(0, MAX - 1) : list;
      return html`<div class="pn-sep"><span>O dia todo</span></div><div class="pn-allday" role="list" aria-label="O dia todo">
        ${shown.map((e) => {
          const last = addDays(new Date(e.end), e.allDay ? -1 : 0);
          const until = e.end - e.start > 86400000 && dayDiff(last, now) >= 1 ? ` · até ${dateShort(last, now)}` : "";
          return html`<button class="pn-chip" role="listitem" style=${colorVars(this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}>${e.odisseia ? this._kindIcon(e) : icon("calendar")}<span>${e.summary}${until}</span></button>`;
        })}
        ${shown.length < list.length ? html`<span class="pn-chip more" role="listitem">+${list.length - shown.length}</span>` : nothing}
      </div>`;
    }

    /** Agora, under A seguir: what goes on now (an appointment, a dose whose time came). */
    _pnNow(p, now) {
      if (!p.current.length) return nothing;
      // 1.97.0: Acontecendo agora, the first thing (above A seguir), big, with the live dot and how much of it went by
      // 1.99.0: with its big round icon at the side (that pulses), like the clock of A seguir
      // 1.221.0: dois ou mais dizem quantos são, como os grupos das Tarefas do dia: numa tela baixa a lista rola
      return html`<div class="pn-now${p.current.length > 1 ? " varios" : ""}" role="group" aria-label="Acontecendo agora" id="acontecendo-agora" style=${colorVars(this._pnColor(p.current[0]), this._dark)}>
        <span class="pn-now-badge" aria-hidden="true">${icon("activity")}</span>
        <div class="pn-now-body">
          <div class="pn-now-head"><span class="overline">Acontecendo agora</span>${p.current.length > 1 ? html`<small>${p.current.length}</small>` : nothing}</div>
          ${repeat(p.current, (x) => this._pnKey(x), (x) => this._pnLine(x, now, { live: true }))}
        </div>
      </div>`;
    }

    /** A seguir, always the first thing: the next time ahead, big; one appointment alone is the ticket of always. */
    _pnHero(p, now) {
      const strip = nothing;
      if (!p.next.length) {
        // nothing more with a time today
        const done = !p.current.length;
        return html`${strip}<div class="hero-ev ticket empty pn-hero">
          <span class="tk-main">
            <span class="tk-clock">${this._clock(null, now)}</span>
            <span class="tk-info"><span class="tk-top"><span class="overline">A seguir</span></span><span class="hero-title">${done ? "Nada mais com horário hoje" : "Nada depois disso hoje"}</span></span>
          </span>
        </div>`;
      }
      const first = p.next[0];
      const pill = untilLabel(first.at - now);
      if (p.next.length === 1 && first.kind === "evento") {
        const e = first.ref;
        const cal = this._cal(e.cal);
        return html`${strip}${this._ticket(e, {
          label: "A seguir",
          pill,
          when: html`<b>${hm(e.start)}</b> – ${hm(e.end)} · hoje`,
          stub: html`<span class="dot"></span><span>${[cal && calLabel(this, cal), e.location].filter(Boolean).join(" · ")}</span>`,
          now,
        })}`;
      }
      return html`${strip}<div class="hero-ev ticket many pn-hero" role="group" aria-label="A seguir: ${whatAt(p.next)} às ${hm(first.at)}" style=${colorVars(this._pnColor(first), this._dark)}>
        <span class="tk-main">
          <span class="tk-clock">${this._clock(first.kind === "evento" ? first.ref : null, first.kind === "evento" ? now : first.at)}</span>
          <span class="tk-info">
            <span class="tk-top"><span class="overline">A seguir</span><span class="tk-pill">${icon("clock", "sm")}${pill}</span></span>
            <span class="pn-big"><b>${hm(first.at)}</b><small>${whatAt(p.next)}</small></span>
          </span>
        </span>
        <span class="tk-cut" aria-hidden="true"></span>
        <span class="tk-list">${repeat(p.next, (x) => this._pnKey(x), (x) => this._pnLine(x, now, { hero: true }))}</span>
      </div>`;
    }

    /** Depois: the rest with a time today, in order (when A seguir passes, the first one goes up); then Amanhã cedo. */
    _pnLater(p, now) {
      if (!p.later.length && !p.soon.length && !p.allDay.length) return nothing;
      return html`<div class="panel pn-later" id="depois">
        ${this._panelHead("calendar-clock", "accent", "Depois", p.later.length ? `${p.later.length} até o fim do dia` : "nada mais hoje")}
        <div class="pn-tl">
          ${repeat(p.later, (x) => this._pnKey(x), (x) => this._pnLine(x, now, { time: true }))}
          ${p.soon.length
            ? html`<div class="pn-sep"><span>Amanhã cedo</span></div>
                ${repeat(p.soon, (x) => this._pnKey(x), (x) => this._pnLine(x, now, { time: true, soon: true }))}`
            : nothing}
          ${this._pnAllDay(p.allDay, now)}
        </div>
      </div>`;
    }

    /** Tarefas do dia: what has no time, by when it must be done; the bills last. */
    _pnTasks(p, now) {
      const parts = periodsAhead(now).filter((x) => p.groups[x.id].length);
      const open = p.late.length + parts.reduce((n, x) => n + p.groups[x.id].length, 0) + p.groups.dia.length + p.contas.length;
      const routine = [p.late, p.groups.manha, p.groups.tarde, p.groups.noite, p.groups.dia].some((l) => l.some((x) => x.kind === "rotina"));
      const grp = (ic, label, right = "", cls = "") => html`<div class="pn-grp ${cls}">${icon(ic)}<span>${label}</span>${right ? html`<small>${right}</small>` : nothing}</div>`;
      const rows = (list, late = false) => repeat(list, (x) => this._pnKey(x), (x) => this._pnLine(x, now, { late }));
      // 1.149.0: o Procurar saiu daqui e foi para o alto do painel, ao lado do Pedir algo (_pnBuscaCampo)
      return html`<div class="panel pn-tasks ${p.late.length ? "alert" : ""}" id="tarefas-do-dia">
        ${this._panelHead("list-checks", "ok", "Tarefas do dia", open ? `${open} para fazer` : "tudo feito")}
        ${this._pnTasksBody(p, now, parts, open, routine, grp, rows)}
      </div>`;
    }

    /**
     * 1.149.0 (o dono: "colocar ao lado do pedir algo o buscar, ele deve buscar na tela inteira o que digitado, dai sai o
     * buscar dali onde está"; "pode seguir"): the search of the top of the panel, always right after the clock (with the
     * Pedir algo, between the two). With something written (and the field in use), the found ones open under it, over the
     * panel (_pnAchados); the X (only with something written) and the Esc clear it.
     */
    _pnBuscaCampo() {
      const q = String(this._pnBusca || "");
      const aberta = !!this._pnBuscaAberta && !!q.trim();
      return html`<form class="pn-busca ${q ? "tem" : ""}" role="search" @submit=${(e) => e.preventDefault()}
          @focusin=${() => (this._pnBuscaAberta = true)}
          @focusout=${(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) this._pnBuscaAberta = false;
          }}>
          ${icon("search")}
          <input id="pn-busca-q" type="search" .value=${q} placeholder="Procurar" autocomplete="off" enterkeyhint="search" aria-label="Procurar na tela: compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos"
            aria-expanded=${aberta ? "true" : "false"} aria-controls="pn-achados"
            @input=${(e) => {
              this._pnBusca = e.target.value;
              this._pnBuscaAberta = true;
            }}
            @keydown=${(e) => {
              if (e.key !== "Escape" || !q) return;
              e.preventDefault();
              e.stopPropagation(); // not the Esc of the Tela cheia
              this._pnBusca = "";
            }} />
          ${q ? html`<button type="button" class="pn-busca-x" tabindex="-1" aria-label="Limpar a busca" @click=${() => (this._pnBusca = "")}>${icon("x")}</button>` : nothing}
          ${aberta ? this._pnAchados(new Date(this._now)) : nothing}
        </form>`;
    }

    /**
     * 1.149.0 (o dono: "pode considerar do memoria"): a sheet of the MemorIA found by the Procurar opens in the Tela cheia,
     * also outside its time, the way the Anotações button opens it (_memoAbrir); a next one is picked as the ‹ › do
     * (_memoPick), and both go back to the one of now by themselves after the Voltar para a folha de agora. Inside the
     * CorrerIA with its Conversa open, the Conversa closes first (the sheet takes its place back). false: no such sheet now.
     */
    _pnAbreFolha(t) {
      const list = (this._memo && this._memo.trechos) || [];
      const at = t ? list.findIndex((x) => memoKey(x) === memoKey(t)) : -1;
      if (at < 0) return false;
      if (this._embedChat && this._conv && this._conv.aberta) this._tellParent("conversa");
      if (this._embedChat && this._conv && this._conv.youtube_aberto && !this._conv.fixa) this._tellParent("youtube");
      this._memoAbrir(true);
      // 1.150.1: the one found, not the last one opened that the _memoAbrir of 1.150.0 picks (it becomes the last one)
      this._memoPick = at > 0 ? memoKey(list[at]) : null;
      if (this._memoGuardar) this._memoGuardar(list[at]);
      if (at > 0) {
        clearTimeout(this._memoBack);
        this._memoBack = setTimeout(() => ((this._memoPick = null), this._memoTop()), this._memoBackMs());
        this._memoTop();
      }
      return true;
    }

    /** The found ones, by kind (Compromissos, Remédios, Rotinas, Manutenções, Contas, Tarefas, Anotações), each with when. */
    _pnAchados(now) {
      const today = startOfDay(now);
      const ix = this._ix();
      // the appointments: from today to BUSCA_DIAS ahead (the window loads once, like the Lista of the Calendário)
      const events = this._events(today, addDays(today, BUSCA_DIAS));
      const memo = this._memoTem && this._memoTem() ? this._memo.trechos : [];
      // 1.180.0: the deméritos, as their card in the Agora (the scoreboard on, out of the vacation)
      const demeritos = this._scoreOn() && !(this._awayNow && this._awayNow()) ? this._demerits() : [];
      const r = buscaPainel({ catalog: ix.catalog, todos: this._todos(), events, gerencia: ix.gerencia, memo, demeritos }, this._pnBusca, now);
      const keep = (e) => e.preventDefault(); // the field keeps the focus (the list stays) until the tap opens the sheet
      const line = (x) => {
        const it = x.ref;
        const cal = x.kind === "evento" || x.kind === "conta" ? this._cal(it.cal) : null;
        const onde =
          x.kind === "evento" ? [cal && calLabel(this, cal), it.location]
          : x.kind === "tarefa" ? [it.listName, "ResolvIA"]
          : x.kind === "conta" ? [it.value != null ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(it.value) : "", x.gerencia ? "GerencIA" : cal && calLabel(this, cal)]
          : x.kind === "manutencao" ? [placeText(it)]
          : x.kind === "anotacao" ? [it.bloco !== it.summary ? it.bloco : "", it.linha]
          : x.kind === "demerito" ? ["Tira pontos"]
          : [dizQuem(it), x.kind === "remedio" && it.dose ? `Dose: ${it.dose}` : ""];
        const open = () => {
          this._pnBuscaAberta = false;
          if (x.kind === "evento") return this._openEvent(it);
          if (x.kind === "tarefa") return this._abrirTarefa(it.key);
          if (x.kind === "anotacao") return this._pnAbreFolha(it.trecho);
          // 1.180.0: a demérito asks who it was (the same as the buttons of its card), and takes the points
          if (x.kind === "demerito")
            return this._openSheet("who", {
              points: it.points,
              title: it.summary,
              demerito: true,
              run: async (p) => {
                if (this._sheet === "who") await this._closeSheet();
                return this._markDemerit(it.d, p);
              },
            });
          if (x.gerencia) {
            const c = x.gerencia;
            return this._openSheet("bill", { b: { id: c.id, source: "gerencia", title: c.descricao, value: c.valor, due: c.vencimento, paid: !!c.pago, overdue: !!c.atrasada, sub: c.categoria || "", c } });
          }
          return this._openIndexItem(it);
        };
        const cor = x.gerencia ? colorById("ouro") : x.kind === "anotacao" ? this._memoColor(it.cor) : x.kind === "demerito" ? colorById("vermelho") : this._pnColor(x);
        return html`<button type="button" class="pn-ach ${x.late ? "late" : ""} ${x.agora ? "agora" : ""}" role="option" style=${colorVars(cor, this._dark)} @pointerdown=${keep} @click=${open}>
          <span class="pn-ic" aria-hidden="true">${icon(KIND_IC[x.kind] || "calendar")}</span>
          <span class="pn-ach-tx"><b>${it.summary}</b>${onde.filter(Boolean).length ? html`<small>${onde.filter(Boolean).join(" · ")}</small>` : nothing}</span>
          <span class="pn-ach-q">${quandoPainel(x, now)}</span>
        </button>`;
      };
      // 1.221.0: sem nada, a frase e o Limpar de toda busca (o campo continua com o cursor), sem uma lista vazia para o leitor de tela
      if (r && !r.grupos.length) return html`<div class="pn-achados" id="pn-achados" @pointerdown=${keep}>${this._buscaNada("", "", () => (this._pnBusca = ""))}</div>`;
      const corpo = !r
        ? html`<p class="pn-ach-dica">Escreva mais uma letra: acha compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos, também dos próximos dias.</p>`
        : r.grupos.map(
            (g) => html`<div class="pn-ach-grp" role="presentation">${icon(KIND_IC[g.kind] || "calendar")}<span>${g.nome}</span><small>${g.total}</small></div>
              ${repeat(g.lista, (x) => `${x.kind}|${x.ref.key || `${x.ref.cal}|${x.ref.uid}`}`, line)}
              ${g.total > g.lista.length ? html`<p class="pn-ach-mais">e mais ${g.total - g.lista.length}: escreva mais do nome.</p>` : nothing}`,
          );
      return html`<div class="pn-achados" id="pn-achados" role="listbox" tabindex="-1" aria-label="Achados" data-resultados @pointerdown=${keep}>${corpo}</div>`;
    }

    _pnTasksBody(p, now, parts, open, routine, grp, rows) {
      return html`
        ${routine ? this._renderPartPick() : nothing}
        ${p.late.length ? html`${grp("triangle-alert", "Atrasadas", String(p.late.length), "late")}${rows(p.late, true)}` : nothing}
        ${parts.map((x) => html`${grp(x.icon, x.label, x.now ? `até ${x.end} · ${Math.round(x.left / 60000) === 1 ? "falta" : "faltam"} ${durationLabel(x.left)}` : x.span, x.now ? "cur" : "")}${rows(p.groups[x.id])}`)}
        ${p.groups.dia.length ? html`${grp("sun", "Qualquer hora", "hoje")}${rows(p.groups.dia)}` : nothing}
        ${p.contas.length
          ? html`${grp("receipt", "Contas a pagar")}${repeat(p.contas, (b) => b.id, (b) => this._pnBill(b, now))}`
          : nothing}
        ${!open ? html`<p class="empty-line all-done">${icon("circle-check")}Tudo feito hoje.</p>` : nothing}`;
    }

    _pnKey(x) {
      return `${x.kind}|${x.ref.key || `${x.ref.cal}|${x.ref.uid}|${+x.ref.start}`}`;
    }

    _pnColor(x) {
      return x.kind === "tarefa" ? colorById(TODO_COLOR) : this._colorOfEvent(x.ref);
    }

    /** The avatar of a person (a pet: the paw), in their color. */
    _pnWho(name) {
      if (!name) return nothing;
      const pet = (this._ix().people || []).some((p) => p.pet && foldText(p.name) === foldText(name));
      return html`<span class="pn-av ${pet ? "pet" : ""}" style=${colorVars(this._pColor(name), this._dark)} title=${name}>${pet ? icon("paw-print") : initial(name)}</span>`;
    }

    /**
     * One line of the panel: the time (in Depois), the icon of what it is in the color of its calendar, the title and
     * how it is, who, and its button (Tomei, Feito, the initials of who did it, Concluir). A tap on the text opens it.
     */
    _pnLine(x, now, { time = false, hero = false, soon = false, late = false, live = false } = {}) {
      const it = x.ref;
      const title = it.summary;
      let meta = [];
      let act = nothing;
      let who = "";
      let open = () => this._openIndexItem(it);
      const points = (n) => (n > 0 && this._scoreOn() ? html`<span class="pts">+${n}</span>` : nothing);
      const quick = (n, go) => this._pickWho() ? this._renderQuickWho(it.summary, n, go) : null;
      if (x.kind === "evento") {
        const cal = this._cal(it.cal);
        meta = [time || hero ? `${hero ? `${hm(it.start)} – ` : "até "}${hm(it.end)}` : `até ${hm(it.end)}`, this._tempoTexto(it), cal && calLabel(this, cal), it.location];
        open = () => this._openEvent(it);
      } else if (x.kind === "remedio") {
        who = it.who;
        meta = [it.dose ? `Dose: ${it.dose}` : "", it.state === "atrasado" ? `atrasado${it.late_min ? ` ${it.late_min < 60 ? `${it.late_min} min` : `${Math.floor(it.late_min / 60)} h`}` : ""}` : it.state === "agora" ? "hora de tomar" : ""];
        if (!soon) act = html`<button class="dose-btn ${it.state}" aria-label="${this._doseVerb(it.who, true)}: ${it.summary}" @click=${() => this._check(it, "remedio")}>${icon("check")}${this._doseVerb(it.who)}</button>`;
      } else if (x.kind === "rotina") {
        const n = partLeft(it);
        meta = [late || !x.at ? routineSub(it, now) : dizQuem(it)];
        const q = quick(n, (p) => this._markDone(it, "rotina", p));
        act = q ? html`${points(n)}${q}` : html`${points(n)}${this._renderChk(it)}`;
        if (!q) who = it.who;
      } else if (x.kind === "tarefa") {
        const people = this._scoreOn() ? (this._score() || {}).participants || [] : [];
        const due = it.allDay ? "" : hm(new Date(it.due));
        meta = [it.overdue ? (it.days < 0 ? (it.days === -1 ? "venceu ontem" : `venceu há ${-it.days} dias`) : `venceu${due ? ` às ${due}` : " hoje"}`) : soon ? "" : due && !time ? `até ${due}` : "", it.listName, "ResolvIA"];
        open = () => this._abrirTarefa(it.key);
        if (!soon)
          act =
            it.points > 0 && people.length && people.length <= 3
              ? html`${points(it.points)}${this._renderQuickWho(it.summary, it.points, (p) => this._todoDone(it, true, p))}`
              : html`${points(it.points)}<button class="chk sq" @click=${() => this._todoDone(it, true)} aria-label="Concluir ${it.summary}"></button>`;
      } else if (x.kind === "manutencao") {
        meta = [it.days < -1 ? `venceu há ${-it.days} dias` : it.days === -1 ? "venceu ontem" : "é hoje", placeText(it)];
        const q = it.canMove ? quick(it.points || 0, (p) => this._maintDone(it, p)) : null;
        act = it.canMove ? (q ? html`${points(it.points)}${q}` : html`${points(it.points)}<button class="dose-btn ${it.days < 0 ? "atrasado" : "agora"}" @click=${() => this._maintDone(it)}>${icon("check")}Feito</button>`) : nothing;
        if (!q) who = it.who;
      }
      const sub = meta.filter(Boolean).join(" · ");
      // going on now: how much of it went by (an appointment)
      const span = live && x.kind === "evento" ? it.end - it.start : 0;
      const went = span > 0 ? Math.min(100, Math.max(0, Math.round(((now - it.start) / span) * 100))) : -1;
      return html`<div class="pn-line ${x.kind} ${late ? "late" : ""} ${soon ? "soon" : ""} ${hero || live ? "big" : ""}" style=${colorVars(this._pnColor(x), this._dark)}>
        ${time ? html`<span class="pn-t">${hm(x.at)}</span><span class="pn-dot" aria-hidden="true"></span>` : nothing}
        <span class="pn-ic" aria-hidden="true">${icon(KIND_IC[x.kind])}</span>
        <span class="pn-main"><button class="pn-tx" @click=${open}><b>${title}</b>${sub ? html`<small>${sub}</small>` : nothing}${went >= 0 ? html`<span class="pn-went" aria-hidden="true"><i style="width:${went}%"></i></span>` : nothing}</button>${who || act !== nothing ? html`<span class="pn-act">${who ? this._pnWho(who) : nothing}${act}</span>` : nothing}</span>
      </div>`;
    }

    /** A bill not paid: the day, the value, Paguei (in the GerencIA, or the bill of the calendar). */
    _pnBill(b, now) {
      const d = fromYmd(b.due);
      const days = dayDiff(d, now);
      const when = b.overdue ? (days === -1 ? "venceu ontem" : days < 0 ? `venceu há ${-days} dias` : "venceu") : days === 0 ? "vence hoje" : days === 1 ? "vence amanhã" : `vence em ${days} dias`;
      const money = b.value != null ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(b.value) : "";
      return html`<div class="pn-line conta ${b.overdue ? "late" : ""}" style=${colorVars(colorById("ouro"), this._dark)}>
        <span class="pn-ic pn-due ${days <= 0 ? "today" : ""}" aria-hidden="true"><b>${d.getDate()}</b></span>
        <button class="pn-tx" @click=${() => (b.source === "gerencia" ? this._openSheet("bill", { b }) : this._openIndexItem(b.item))}><b>${b.title}${money ? ` · ${money}` : ""}</b><small>${[when, pagarTxt(b.plan, now), b.source === "gerencia" ? "GerencIA" : b.sub].filter(Boolean).join(" · ")}</small></button>
        <button class="dose-btn ${b.overdue ? "atrasado" : days === 0 ? "agora" : ""}" ?disabled=${b.busy} @click=${() => this._pay(b)}>${icon("check")}Paguei</button>
      </div>`;
    }
  };

export const painelStyles = css`
  /* 1.96.0: the top of the panel in one line, half the height: Hoje and the date on the left, the clock on the right */
  .painel > .brand-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 2px 14px;
  }
  .painel > .brand-head > .title-row {
    display: contents;
  }
  .painel > .brand-head .page-title {
    order: 1;
    flex: none;
    margin: 0;
    font-size: 30px;
  }
  .painel > .brand-head .page-title > .page-ic {
    width: 34px;
    height: 34px;
    border-radius: 10px;
  }
  .painel > .brand-head .page-title > .page-ic .i {
    width: 19px;
    height: 19px;
  }
  .painel > .brand-head .full-clock {
    order: 3;
    margin: 0;
    font-size: 44px;
  }
  /* 1.139.0 (o dono: "colocar um relógio na hora de ícone para ficar bonitinho"; "colocar ao lado da hora a temperatura
     atual"): o ícone do relógio antes da hora e a temperatura de agora depois, menores, na cor do app */
  .full-clock {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .full-clock > .fc-ic {
    width: 0.62em;
    height: 0.62em;
    color: var(--rv-accent);
  }
  /* 1.140.1 (o dono, com o print do alto: "deixar no mesmo tamanho os dois"): a temperatura do tamanho da hora, e o ícone
     do tempo do tamanho do ícone do relógio */
  .full-clock > .full-temp {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-left: 8px;
    font-size: 1em;
    color: var(--rv-muted);
  }
  .full-clock > .full-temp .i {
    width: 0.62em;
    height: 0.62em;
    color: var(--rv-accent);
  }
  /* 1.139.0 (o dono, com o print do painel no CorrerIA: "o modo full screen mostra scrolls muito feios"): na Tela cheia (a
     TV da casa), as listas rolam sem a barra à vista */
  .painel,
  .painel * {
    scrollbar-width: none;
  }
  .painel::-webkit-scrollbar,
  .painel *::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }
  /* 1.125.0: the quick request; 1.139.0: after the clock, before Conversar; the answer opens under it, over the panel */
  .painel > .brand-head .pn-pedir {
    order: 4;
    flex: 0 1 460px;
    min-width: 200px;
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 46px;
    padding: 0 5px 0 14px;
    border: 1px solid var(--rv-line);
    border-radius: 999px;
    background: var(--rv-surface);
  }
  .pn-pedir > .i {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--rv-accent);
  }
  .pn-pedir input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    font-size: 16px;
  }
  .pn-pedir-bt {
    width: 36px;
    height: 36px;
    flex: none;
    border: 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent);
    color: #fff;
    cursor: pointer;
  }
  .pn-pedir-bt[disabled] {
    opacity: 0.6;
  }
  .pn-pedir-bt .i {
    width: 18px;
    height: 18px;
  }
  .pn-pedir.ocupado .pn-pedir-bt .i {
    animation: pn-gira 1s linear infinite;
  }
  @keyframes pn-gira {
    to {
      transform: rotate(360deg);
    }
  }
  /* 1.149.0: com o Procurar ao lado, o Pedir algo pode ficar estreito: a resposta tem pelo menos 420 px (cresce para a esquerda) */
  .pn-resp {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 20;
    box-sizing: border-box;
    width: max(100%, 420px);
    padding: 12px 14px;
    border: 1px solid var(--rv-line);
    border-radius: 16px;
    background: var(--rv-surface);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  }
  .pn-resp-t {
    margin: 0 0 10px;
    max-height: 10em;
    overflow-y: auto;
    white-space: pre-line;
    font-size: 15px;
    line-height: 1.45;
  }
  .pn-resp.erro .pn-resp-t {
    color: var(--rv-late);
  }
  .pn-resp-bts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .pn-resp-bts .icon-btn {
    margin-left: auto;
  }
  .painel > .brand-head .full-btn {
    order: 5;
    width: 40px;
    height: 40px;
    margin: 0;
  }
  /* 1.97.0: the Conversa of the CorrerIA around (open: pressed; a new answer: the dot) */
  .painel > .brand-head .full-btn.conv {
    position: relative;
    width: 46px;
    height: 46px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .painel > .brand-head .full-btn.conv.on {
    box-shadow: 0 0 0 3px var(--rv-accent-soft);
  }
  .painel > .brand-head .full-btn.conv.novo::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--rv-late);
    border: 2px solid var(--rv-bg);
  }
  /* 1.221.0: o número das mensagens não lidas do CorrerIA, no lugar do ponto */
  .painel > .brand-head .full-btn.conv > .side-badge {
    margin: 0 -4px 0 0;
  }
  /* the columns: the time (A seguir, Depois), the day (Tarefas do dia, the placar) and the sheet of the MemorIA */
  .pn-col {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  /* 1.97.0: the place of the Conversa of the CorrerIA (it draws it over this, in its own page) */
  .pn-chat-slot {
    min-height: 300px;
    border-radius: 20px;
  }
  /* 1.184.0 (o dono: "se eu fixar o conversar e o anotacoes, deve ficar um embaixo do outro"): the Conversa on top and the
     sheet of the MemorIA under it, half each (in the three columns, the .pn-junto; in the nine blocks, the .pn-col.nove) */
  .pn-junto > .pn-chat-slot,
  .pn-junto > .full-memo {
    flex: 1 1 0;
    min-height: 220px;
  }
  .pn-junto > .pn-chat-slot {
    margin-bottom: 20px;
  }
  .pn-col > .panel {
    margin-bottom: 16px;
  }
  .pn-col > .hero-ev {
    margin-bottom: 16px;
  }
  /* 1.183.3 (o dono: "o placar do cronologia modo tela cheia ali deve ser aquele próprio bonito e não esse simplificado"):
     o placar completo, com o duelo; quando o grande não cabe na coluna (_placarCabe põe o data-apertado), o mesmo duelo
     mais baixo: o avatar ao lado do nome e dos pontos, o × no meio, a barra e a linha de baixo */
  .painel #placar-agora[data-apertado] {
    padding-top: 0;
  }
  .painel #placar-agora[data-apertado] > .chores-head {
    padding-top: 10px;
    padding-bottom: 4px;
  }
  .painel #placar-agora[data-apertado] .duel-side {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    justify-items: start;
    column-gap: 10px;
    row-gap: 0;
  }
  .painel #placar-agora[data-apertado] .duel-side.right {
    grid-template-columns: minmax(0, 1fr) auto;
    justify-items: end;
    text-align: right;
  }
  .painel #placar-agora[data-apertado] .duel-side > * {
    grid-column: 2;
  }
  .painel #placar-agora[data-apertado] .duel-side.right > * {
    grid-column: 1;
  }
  .painel #placar-agora[data-apertado] .duel-side > .avatar {
    grid-column: 1;
    grid-row: 1 / span 2;
    width: 44px;
    height: 44px;
    font-size: 19px;
  }
  .painel #placar-agora[data-apertado] .duel-side.right > .avatar {
    grid-column: 2;
  }
  .painel #placar-agora[data-apertado] .crown {
    top: -13px;
  }
  .painel #placar-agora[data-apertado] .crown .i {
    width: 18px;
    height: 18px;
  }
  .painel #placar-agora[data-apertado] .duel-name {
    grid-row: 1;
    margin-top: 0;
    font-size: 15px;
  }
  .painel #placar-agora[data-apertado] .duel-pts {
    grid-row: 2;
    font-size: 36px;
  }
  /* 1.221.0: «5 tarefas · 1 demérito» na largura do lado (ao lado do avatar, quebrava em duas linhas) */
  .painel #placar-agora[data-apertado] .duel-side > small,
  .painel #placar-agora[data-apertado] .duel-side.right > small {
    grid-column: 1 / -1;
    grid-row: 3;
    font-size: 13px;
  }
  .painel #placar-agora[data-apertado] .tug {
    height: 8px;
    margin-top: 12px;
  }
  .painel #placar-agora[data-apertado] .board-foot {
    padding: 7px 16px 9px;
    font-size: 14px;
  }
  /* 1.121.0: the Quadro de sensores of the CorrerIA: the name on the left, the value on the right, in one line each */
  .pn-qd {
    margin: 0;
    display: grid;
    gap: 2px;
  }
  .pn-qd > div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border-top: 1px solid var(--rv-line);
  }
  .pn-qd > div:first-child {
    border-top: 0;
  }
  .pn-qd dt {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
  }
  .pn-qd dd {
    margin: 0;
    flex: none;
    font-family: var(--rv-font-c, inherit);
    font-weight: 700;
    font-size: 20px;
    font-variant-numeric: tabular-nums;
  }
  /* 1.142.0 (o dono: "colocar ícones ali na temperatura e ícones na umidade"): cada parte com o ícone na cor do app */
  .pn-qd .pn-qd-p {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
  .pn-qd .pn-qd-p + .pn-qd-p {
    margin-left: 14px;
  }
  .pn-qd .pn-qd-ic {
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
    align-self: center;
  }
  /* 1.143.0 (o dono: "em forma de linha (e a quantidade de colunas) ou em forma animada"): as linhas em colunas e os cartões */
  .pn-qd.cols {
    grid-template-columns: repeat(var(--c, 1), minmax(0, 1fr));
    column-gap: 24px;
  }
  .pn-qd.cols > div {
    border-top: 0;
    border-bottom: 1px solid var(--rv-line);
  }
  .pn-card-resumo {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 12px;
    font-weight: 600;
  }
  .pn-card-resumo b {
    font-family: var(--rv-font-c, inherit);
    font-size: 26px;
    font-weight: 700;
    color: var(--rv-accent);
  }
  .pn-cards {
    display: grid;
    grid-template-columns: repeat(var(--c, 2), minmax(0, 1fr));
    gap: 12px;
  }
  .pn-card {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas: "ic n" "ic g" "ic t" "ic p";
    column-gap: 14px;
    align-items: center;
    min-width: 0;
    padding: 14px 16px;
    border-radius: 16px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-card-ic {
    grid-area: ic;
    align-self: start;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent);
  }
  .pn-card-ic .i {
    width: 28px;
    height: 28px;
  }
  .pn-card-n,
  .pn-card-p {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
  }
  .pn-card-n {
    grid-area: n;
    font-size: 15px;
  }
  .pn-card-p {
    grid-area: p;
    font-size: 14px;
  }
  .pn-card-g {
    grid-area: g;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--rv-font-c, inherit);
    font-size: 36px;
    font-weight: 700;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  .pn-card-t {
    grid-area: t;
    font-size: 16px;
    font-weight: 600;
  }
  .pn-card-t::first-letter {
    text-transform: uppercase;
  }
  .pn-card.atrasado .pn-card-ic {
    background: color-mix(in srgb, var(--rv-late, #e5484d) 16%, transparent);
    color: var(--rv-late, #e5484d);
  }
  .pn-card.atrasado .pn-card-g {
    color: var(--rv-late, #e5484d);
  }
  .pn-card.ic-frio .pn-card-ic {
    background: color-mix(in srgb, #1c7ed6 16%, transparent);
    color: #1c7ed6;
  }
  .pn-card.ic-calor .pn-card-ic {
    background: color-mix(in srgb, #e8590c 16%, transparent);
    color: #e8590c;
  }
  .pn-card.ic-seco .pn-card-ic {
    background: color-mix(in srgb, #0c8599 16%, transparent);
    color: #0c8599;
  }
  @media (prefers-reduced-motion: no-preference) {
    .pn-card.ic-frio .pn-card-ic .i,
    .pn-card.ic-vento .pn-card-ic .i,
    .pn-card.ic-ligado .pn-card-ic .i,
    .pn-card.ic-auto .pn-card-ic .i {
      animation: pn-gira 8s linear infinite;
    }
    .pn-card.ic-vento .pn-card-ic .i {
      animation-duration: 3s;
    }
    .pn-card.ic-seco .pn-card-ic .i,
    .pn-card.ic-calor .pn-card-ic .i,
    .pn-card.ic-tocando .pn-card-ic .i {
      animation: pn-pulsa 2.4s ease-in-out infinite;
    }
  }
  @keyframes pn-gira {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes pn-pulsa {
    50% {
      transform: scale(0.86);
      opacity: 0.75;
    }
  }
  /* 1.165.0: the own design of each ready quadro (vis), the same as the Gráficos of the CorrerIA */
  .pn-vh {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 12px;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-accent-soft);
    font-weight: 600;
  }
  .pn-vh > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .pn-vh b {
    font-family: var(--rv-display);
    font-size: 26px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--rv-accent-ink);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .pn-vh .i {
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .pn-vh.so {
    margin: 0;
  }
  /* 1.197.0 (o CorrerIA 1.135.0): o resumo sozinho que diz que está tudo bem (Tudo certo, todas acima de 20%), em verde */
  .pn-vh.so:not(.alerta) {
    background: color-mix(in srgb, var(--rv-ok, #1f9d63) 14%, transparent);
  }
  .pn-vh.so:not(.alerta) b,
  .pn-vh.so:not(.alerta) .i {
    color: var(--rv-ok-ink);
  }
  .pn-vh.alerta {
    background: var(--rv-late-soft, color-mix(in srgb, var(--rv-late) 14%, transparent));
  }
  .pn-vh.alerta b,
  .pn-vh.alerta .i {
    color: var(--rv-late);
  }
  .pn-vnum {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
  }
  .pn-vn {
    container-type: inline-size;
    display: grid;
    align-content: start;
    gap: 4px;
    min-width: 0;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vn.pn-vn-hero {
    grid-column: 1 / -1;
    border-color: transparent;
    background: var(--rv-accent-soft);
  }
  .pn-vn-t {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    color: var(--rv-muted);
    font-size: 14px;
  }
  .pn-vn-t .i {
    flex: none;
    width: 16px;
    height: 16px;
    color: var(--rv-accent-ink);
  }
  /* 1.197.0 (o CorrerIA 1.135.0): nada cortado com «…» nos desenhos próprios: o texto quebra entre as palavras */
  .pn-vn-t > span,
  .pn-vn small {
    overflow-wrap: anywhere;
  }
  .pn-vn-g {
    font-family: var(--rv-display);
    font-size: clamp(19px, calc(var(--k, 17) * 1cqi), 32px);
    font-weight: 700;
    line-height: 1.08;
    font-variant-numeric: tabular-nums;
    overflow-wrap: break-word;
    text-wrap: balance;
  }
  .pn-vn.pn-vn-hero .pn-vn-g {
    font-size: clamp(24px, calc(var(--k, 11) * 1cqi), 44px);
    color: var(--rv-accent-ink);
  }
  .pn-vn small {
    color: var(--rv-muted);
    font-size: 13.5px;
  }
  .pn-vn.atrasado .pn-vn-g {
    color: var(--rv-late);
  }
  .pn-vbar {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  .pn-vbar li {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .pn-vb-l {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
  }
  .pn-vb-l > span {
    overflow-wrap: anywhere;
  }
  .pn-vb-l b {
    flex: none;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-vbar small,
  .pn-vest small,
  .pn-va-t small,
  .pn-vl-t small,
  .pn-vcapa small {
    color: var(--rv-muted);
    font-size: 13.5px;
  }
  .pn-vb-t {
    position: relative;
    display: block;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    background: color-mix(in srgb, var(--rv-text) 8%, transparent);
  }
  .pn-vb-t i {
    display: block;
    height: 100%;
    border-radius: 5px;
  }
  /* 1.197.0: a marca de ontem (ref) */
  .pn-vb-t u {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 3px;
    margin-left: -1.5px;
    border-radius: 2px;
    background: var(--rv-text);
    opacity: 0.55;
  }
  .pn-vbar li.atrasado .pn-vb-l b {
    color: var(--rv-late);
  }
  .pn-vest {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 8px;
  }
  .pn-vest li:only-child {
    grid-column: 1 / -1; /* 1.197.0: um só (a Campainha, o Aspirador) na largura toda */
  }
  .pn-vest li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vest li > span,
  .pn-va-t,
  .pn-vl-t {
    display: grid;
    min-width: 0;
  }
  .pn-vest b,
  .pn-vest small,
  .pn-va-t b,
  .pn-vl-t b,
  .pn-vl-t small,
  .pn-vcapa small {
    overflow-wrap: anywhere;
  }
  .pn-vest b,
  .pn-va-t b,
  .pn-vl-t b {
    font-weight: 600;
  }
  .pn-vdot {
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--rv-accent);
    box-shadow: 0 0 0 4px var(--rv-accent-soft);
  }
  .pn-vest li.ok .pn-vdot {
    background: var(--rv-ok, #1f9d63);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--rv-ok, #1f9d63) 22%, transparent);
  }
  .pn-vest li.alerta .pn-vdot {
    background: var(--rv-late);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--rv-late) 22%, transparent);
  }
  .pn-vest li.alerta small {
    color: var(--rv-late);
  }
  .pn-vag {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pn-vag li {
    position: relative;
    display: grid;
    grid-template-columns: 76px 14px minmax(0, 1fr);
    column-gap: 10px;
    align-items: start;
    padding: 6px 0;
  }
  .pn-vag li::before {
    content: "";
    position: absolute;
    left: 92px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--rv-line);
  }
  .pn-vag li:first-child::before {
    top: 14px;
  }
  .pn-vag li:last-child::before {
    bottom: calc(100% - 14px);
  }
  .pn-vag li:only-child::before {
    display: none;
  }
  .pn-va-h {
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--rv-accent-ink);
    text-align: right;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
  .pn-va-p {
    position: relative;
    z-index: 1;
    width: 12px;
    height: 12px;
    margin: 4px 1px 0;
    box-sizing: border-box;
    border-radius: 50%;
    background: var(--rv-surface, var(--rv-bg));
    border: 3px solid var(--rv-accent);
  }
  .pn-vag li.atrasado .pn-va-p {
    border-color: var(--rv-late);
    background: var(--rv-late);
  }
  .pn-vag li.atrasado .pn-va-h {
    color: var(--rv-late);
  }
  .pn-vag li.hoje .pn-va-p {
    background: var(--rv-accent);
  }
  .pn-vlst {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .pn-vlst li {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    border-left: 4px solid var(--rv-line-strong, var(--rv-line));
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vlst li.atrasado {
    border-left-color: var(--rv-late);
  }
  .pn-vlst li.hoje {
    border-left-color: var(--rv-accent);
  }
  .pn-vl-ic {
    flex: none;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .pn-vl-ic .i {
    width: 20px;
    height: 20px;
  }
  .pn-vlst li.atrasado .pn-vl-ic {
    background: color-mix(in srgb, var(--rv-late) 16%, transparent);
    color: var(--rv-late);
  }
  .pn-vl-t {
    flex: 1;
  }
  .pn-vlst li.atrasado .pn-vl-t small {
    color: var(--rv-late);
  }
  .pn-vl-v {
    flex: none;
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-vcapas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 12px;
  }
  .pn-vcapa {
    display: grid;
    gap: 4px;
    align-content: start;
    min-width: 0;
  }
  .pn-vc-arte {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    border-radius: 12px;
    overflow: hidden;
    color: #fff;
    background: linear-gradient(150deg, var(--c), color-mix(in srgb, var(--c) 45%, #000));
  }
  .pn-vc-arte .i {
    position: absolute;
    top: 8px;
    left: 8px;
    width: 18px;
    height: 18px;
    opacity: 0.85;
  }
  .pn-vc-arte b {
    font-family: var(--rv-display);
    font-size: 36px;
    font-weight: 700;
    line-height: 1;
    text-shadow: 0 1px 3px rgb(0 0 0 / 0.35);
  }
  .pn-vc-n {
    font-weight: 600;
    font-size: 15px;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .pn-vcapa.hoje .pn-vc-arte {
    box-shadow: 0 0 0 3px var(--rv-accent);
  }
  /* 1.205.0: Próximo voo (cartão de embarque do CorrerIA 1.144.0) */
  .pn-voo { display: grid; gap: 10px; }
  .pn-voo-pass { position: relative; display: grid; gap: 12px; padding: 14px; border-radius: 16px; overflow: hidden;
    background: linear-gradient(155deg, color-mix(in srgb, var(--rv-accent) 12%, var(--rv-surface-2)), var(--rv-surface-2) 60%);
    border: 1px solid color-mix(in srgb, var(--rv-accent) 26%, var(--rv-line)); }
  .pn-voo.alerta .pn-voo-pass { background: linear-gradient(155deg, color-mix(in srgb, var(--rv-late) 14%, var(--rv-surface-2)), var(--rv-surface-2) 62%);
    border-color: color-mix(in srgb, var(--rv-late) 36%, var(--rv-line)); }
  .pn-voo-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .pn-voo-cod { display: inline-flex; align-items: center; gap: 6px; font-family: var(--rv-display); font-weight: 700; font-size: 15px; letter-spacing: 0.04em; color: var(--rv-text); }
  .pn-voo-cod .i { width: 16px; height: 16px; color: var(--rv-accent-ink); }
  .pn-voo.alerta .pn-voo-cod .i { color: var(--rv-late); }
  .pn-voo-nota { font-style: normal; font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 999px;
    background: color-mix(in srgb, var(--rv-text) 7%, transparent); color: var(--rv-muted); }
  .pn-voo-st { font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px;
    background: color-mix(in srgb, var(--rv-accent) 16%, transparent); color: var(--rv-accent-ink); }
  .pn-voo.hoje .pn-voo-st { background: color-mix(in srgb, var(--rv-ok) 14%, transparent); color: var(--rv-ok-ink); }
  .pn-voo.alerta .pn-voo-st { background: color-mix(in srgb, var(--rv-late) 16%, transparent); color: var(--rv-late); }
  .pn-voo-tempo { display: grid; gap: 2px; text-align: center; padding: 4px 0; }
  .pn-voo-tempo small { font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--rv-muted); }
  .pn-voo-tempo b { font-family: var(--rv-display); font-weight: 700; font-size: 28px; line-height: 1.08; color: var(--rv-accent-ink); font-variant-numeric: tabular-nums; }
  .pn-voo.alerta .pn-voo-tempo b { color: var(--rv-late); }
  .pn-voo-rota { display: grid; grid-template-columns: minmax(0, 1fr) minmax(48px, 1fr) minmax(0, 1fr); align-items: center; gap: 8px; }
  .pn-voo-pt { display: grid; gap: 2px; min-width: 0; }
  .pn-voo-pt.dir { text-align: right; }
  .pn-voo-pt b { font-family: var(--rv-display); font-weight: 700; font-size: 24px; line-height: 1; letter-spacing: 0.04em; color: var(--rv-text); }
  .pn-voo-pt span { font-size: 12.5px; color: var(--rv-muted); overflow-wrap: anywhere; }
  .pn-voo-pt small { font-family: var(--rv-display); font-weight: 600; font-size: 13px; color: var(--rv-accent-ink); font-variant-numeric: tabular-nums; }
  .pn-voo-trilha { display: flex; align-items: center; gap: 5px; color: var(--rv-accent-ink); }
  .pn-voo.alerta .pn-voo-trilha { color: var(--rv-late); }
  .pn-voo-trilha i { flex: 1; height: 0; border-top: 2px dashed color-mix(in srgb, currentColor 45%, transparent); }
  .pn-voo-av { width: 18px; height: 18px; flex: none; transform: rotate(45deg); }
  .pn-voo-aguarda { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 10px; border-radius: 10px;
    background: color-mix(in srgb, var(--rv-text) 5%, transparent); color: var(--rv-muted); font-size: 12.5px; text-align: center; }
  .pn-voo-aguarda .i { width: 15px; height: 15px; flex: none; }
  .pn-voo-perf { position: relative; margin: 2px -14px; border-top: 1.5px dashed color-mix(in srgb, var(--rv-text) 16%, transparent); }
  .pn-voo-perf::before, .pn-voo-perf::after { content: ""; position: absolute; top: -7px; width: 14px; height: 14px; border-radius: 50%;
    background: var(--rv-surface); border: 1px solid color-mix(in srgb, var(--rv-accent) 20%, var(--rv-line)); }
  .pn-voo-perf::before { left: -7px; }
  .pn-voo-perf::after { right: -7px; }
  .pn-voo-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(56px, 1fr)); gap: 6px; }
  .pn-voo-meta > div { display: grid; gap: 2px; min-width: 0; }
  .pn-voo-meta span { font-size: 12px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--rv-muted); }
  .pn-voo-meta b { font-family: var(--rv-display); font-weight: 700; font-size: 15px; color: var(--rv-text); font-variant-numeric: tabular-nums; }
  .pn-voo-meta > div.dest b { color: var(--rv-accent-ink); }
  .pn-voo.alerta .pn-voo-meta > div.dest b { color: var(--rv-late); }
  .pn-voo-prox { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .pn-voo-prox li { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px; background: var(--rv-surface-2); border: 1px solid var(--rv-line); min-width: 0; }
  .pn-voo-prox .i { width: 15px; height: 15px; color: var(--rv-accent-ink); flex: none; }
  .pn-voo-prox li.atrasado .i, .pn-voo-prox li.atrasado .pn-vp-f { color: var(--rv-late); }
  .pn-vp-t { flex: 1; min-width: 0; display: grid; gap: 1px; }
  .pn-vp-t b { font-size: 13.5px; font-weight: 600; color: var(--rv-text); }
  .pn-vp-t small { font-size: 12px; color: var(--rv-muted); overflow-wrap: anywhere; }
  .pn-vp-f { flex: none; font-family: var(--rv-display); font-weight: 700; font-size: 13px; color: var(--rv-accent-ink); font-variant-numeric: tabular-nums; }
  /* 1.124.0: the bars (option 2 of the owner): the name, the bar and the value in one line */
  .pn-qd > .pn-qd-bar {
    align-items: center;
  }
  .pn-qd > .pn-qd-bar > dt {
    flex: 1.15 1 0;
  }
  .pn-qd-t {
    flex: 1 1 0;
    min-width: 40px;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    background: color-mix(in srgb, var(--rv-text) 10%, var(--rv-card, transparent));
  }
  .pn-qd-t > span {
    display: block;
    height: 100%;
    border-radius: 5px;
  }
  .pn-qd.barras > div {
    border-top: 0;
  }
  .pn-nav {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .pn-nav small {
    margin-right: 4px;
  }
  .pn-nav-bt {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--rv-line);
    background: transparent;
    color: var(--rv-text);
    display: inline-grid;
    place-items: center;
    cursor: pointer;
    padding: 0;
  }
  .pn-nav-bt svg {
    width: 18px;
    height: 18px;
  }
  .pn-qd > .big dd {
    font-size: 30px;
    color: var(--rv-accent);
  }
  .pn-qd > .big dt {
    color: var(--rv-text);
    font-weight: 600;
  }
  .pn-allday {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 6px 4px 4px 92px;
  }
  .pn-chip.more {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .pn-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--cs);
    color: var(--rv-text);
    font-size: 15px;
    font-weight: 600;
  }
  .pn-chip .i {
    width: 16px;
    height: 16px;
    color: var(--ci);
  }
  :host([dark]) .pn-chip .i {
    color: var(--c);
  }
  .pn-chip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* 1.97.0: Acontecendo agora, the first thing (above A seguir): what goes on now */
  .pn-now {
    display: flex;
    gap: 6px;
    margin-bottom: 14px;
    padding: 12px 8px 10px 16px;
    border-radius: 22px;
    background: color-mix(in srgb, var(--c) 12%, var(--rv-surface));
    border: 1.5px solid color-mix(in srgb, var(--c) 50%, var(--rv-line));
    box-shadow: var(--rv-shadow);
  }
  .pn-now-head {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 6px 10px 2px;
  }
  .pn-now-head .overline {
    color: var(--ci);
    font-weight: 700;
    font-size: 15px;
  }
  :host([dark]) .pn-now-head .overline {
    color: var(--c);
  }
  .pn-now-head small {
    margin-left: auto;
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-text-2);
  }
  /* the big round icon, the size of the clock of A seguir, with its ring and a pulse around it */
  .pn-now-badge {
    flex: none;
    align-self: center;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-surface);
    color: var(--ci);
    box-shadow:
      inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
      0 0 0 0 color-mix(in srgb, var(--c) 50%, transparent);
    animation: pn-live 2.2s ease-out infinite;
  }
  :host([dark]) .pn-now-badge {
    color: var(--c);
  }
  .pn-now-badge .i {
    width: 40px;
    height: 40px;
    stroke-width: 2.4;
  }
  .pn-now-body {
    flex: 1;
    min-width: 0;
  }
  @keyframes pn-live {
    0% {
      box-shadow:
        inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
        0 0 0 0 color-mix(in srgb, var(--c) 50%, transparent);
    }
    70%,
    100% {
      box-shadow:
        inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
        0 0 0 14px transparent;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pn-now-badge {
      animation: none;
    }
  }
  .pn-now .pn-line.big .pn-tx b {
    font-size: 30px;
  }
  /* 1.221.0 (CR-T17): dois ou mais ao mesmo tempo, cada um numa linha mais baixa, para todos ficarem à vista */
  .pn-now.varios .pn-line.big .pn-tx b {
    font-size: 21px;
  }
  .pn-now.varios .pn-line.big .pn-tx small {
    font-size: 14px;
  }
  .pn-now.varios .pn-went {
    margin-top: 5px;
  }
  .pn-went {
    display: block;
    width: 100%;
    height: 5px;
    margin-top: 7px;
    border-radius: 3px;
    background: color-mix(in srgb, var(--c) 18%, transparent);
    overflow: hidden;
  }
  .pn-went i {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: var(--c);
  }
  /* 1.221.0: sem lugar ao lado da hora, o «1 remédio» inteiro embaixo dela */
  .pn-big {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 10px;
    margin-top: 2px;
  }
  .pn-big b {
    font-family: var(--rv-display);
    font-size: 52px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .pn-big small {
    font-size: 18px;
    color: var(--rv-text-2);
    white-space: nowrap;
  }
  /* one line: the time (Depois), the icon, the text, who, the button */
  .pn-line {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 5px 4px;
  }
  /* 1.151.1 (o dono, com o print do Depois: o nome espremido a uma letra pelos botões de quem fez e dos pontos): o nome
     fica com pelo menos 140 px; o que não cabe ao lado (quem, os pontos, as bolinhas de quem fez, o botão) desce para
     uma segunda linha, à direita, embaixo do nome (o horário e o ícone ficam na primeira) */
  .pn-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
  }
  .pn-act {
    flex: none;
    max-width: 100%;
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
  }
  .pn-t {
    width: 58px;
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-size: 23px;
    font-weight: 600;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .pn-dot {
    width: 12px;
    height: 12px;
    flex: none;
    border-radius: 50%;
    background: var(--c);
    box-shadow: 0 0 0 4px var(--rv-surface);
    position: relative;
    z-index: 1;
  }
  .pn-ic {
    width: 38px;
    height: 38px;
    flex: none;
    border-radius: 11px;
    display: grid;
    place-items: center;
    background: var(--cs);
    color: var(--ci);
  }
  :host([dark]) .pn-ic {
    color: var(--c);
  }
  .pn-ic .i {
    width: 20px;
    height: 20px;
  }
  .pn-due {
    flex-direction: column;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    color: var(--rv-text-2);
    background: var(--rv-surface-2);
  }
  .pn-due.today {
    background: var(--rv-today-soft);
    color: var(--rv-today);
  }
  .pn-tx {
    flex: 1 1 140px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  .pn-tx b {
    max-width: 100%;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere; /* 1.222.0: o nome principal inteiro, em quantas linhas precisar */
  }
  .pn-tx small {
    max-width: 100%;
    font-size: 14px;
    color: var(--rv-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-line.big .pn-tx b {
    font-family: var(--rv-display);
    font-size: 27px;
    line-height: 1.15;
  }
  .pn-line.big .pn-tx small {
    font-size: 16px;
  }
  /* 1.221.0: o nome do que acontece agora e do que vem a seguir, em até duas linhas (antes, «Chamada co…») */
  .pn-line.big .pn-tx b {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .pn-line.late .pn-tx small {
    color: var(--rv-late);
  }
  .pn-line.late .pn-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  /* 1.221.0: o Amanhã cedo com as letras no cinza médio (com tudo a 60%, a linha de baixo dava 2,6) */
  .pn-line.soon .pn-t,
  .pn-line.soon .pn-tx b {
    color: var(--rv-muted);
  }
  .pn-line.soon .pn-dot,
  .pn-line.soon .pn-ic {
    opacity: 0.6;
  }
  .pn-av {
    width: 34px;
    height: 34px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--cs);
    color: var(--ci);
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 17px;
  }
  :host([dark]) .pn-av {
    color: var(--c);
  }
  .pn-av .i {
    width: 18px;
    height: 18px;
  }
  .pn-line .pts {
    flex: none;
  }
  .pn-line .dose-btn {
    min-width: 0;
    min-height: 38px;
    padding: 0 12px;
  }
  /* Depois: a line down the times */
  .pn-tl {
    position: relative;
    padding: 0 6px 8px 0;
  }
  .pn-tl::before {
    content: "";
    position: absolute;
    left: 79px;
    top: 14px;
    bottom: 22px;
    width: 2px;
    background: var(--rv-line);
  }
  /* 1.211.0 (a skill padroes-tela: «Nunca maiúsculas espaçadas num título»; o título de grupo em 500 14px na cor secundária) */
  .pn-sep {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0 2px 92px;
    color: var(--rv-text-2);
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
  }
  .pn-sep::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--rv-line);
  }
  /* Tarefas do dia: the groups by when */
  .pn-grp {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 2px 2px;
    color: var(--rv-text-2);
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
  }
  .pn-grp .i {
    width: 17px;
    height: 17px;
    color: var(--rv-muted);
  }
  /* 1.183.1 (o dono: "no modo tela cheia colocar uma linha fina ali para separar o manhã tarde noite"): a linha fina entre
     o nome do período e o horário */
  .pn-grp::after {
    content: "";
    flex: 1;
    order: 1;
    height: 1px;
    background: var(--rv-line);
  }
  .pn-grp small {
    order: 2;
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .pn-grp.late,
  .pn-grp.late .i {
    color: var(--rv-late);
  }
  .pn-grp.cur small {
    color: var(--rv-today);
  }
  .pn-tasks .part-pick {
    margin-top: 4px;
  }
  /* 1.127.0: the Tempo of the CorrerIA as a forecast; 1.221.0: o azul da chuva mais escuro no claro (dava 2,8 de contraste) */
  .painel {
    --pn-chuva: #1d6aa8;
  }
  :host([dark]) .painel {
    --pn-chuva: #4a9fe0;
  }
  .pn-tp-agora {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 6px;
  }
  .pn-tp-ic {
    flex: none;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .pn-tp-ic .i {
    width: 54px;
    height: 54px;
    stroke-width: 1.6;
  }
  .pn-tp-num {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .pn-tp-num b {
    font: 700 46px/0.95 var(--rv-display, inherit);
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-num b small {
    font-size: 20px;
    vertical-align: top;
    color: var(--rv-muted);
  }
  .pn-tp-num > span {
    color: var(--rv-muted);
    font-size: 15px;
    margin-top: 2px;
  }
  .pn-tp-hoje {
    flex: none;
    display: grid;
    gap: 3px;
    justify-items: end;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-hoje > span,
  .pn-tp-dias .ch {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .pn-tp-hoje .i {
    width: 15px;
    height: 15px;
  }
  .pn-tp-hoje .mn,
  .pn-tp-dias .mn {
    color: var(--rv-muted);
  }
  .pn-tp-hoje .ch,
  .pn-tp-dias .ch {
    color: var(--pn-chuva);
  }
  .pn-tp-dias {
    list-style: none;
    margin: 12px 0 0;
    padding: 10px 0 0;
    border-top: 1px solid var(--rv-line);
    display: grid;
    grid-template-columns: repeat(var(--n, 5), minmax(0, 1fr));
    gap: 2px;
  }
  .pn-tp-dias li {
    display: grid;
    justify-items: center;
    gap: 2px;
    padding: 4px 0;
    border-radius: 12px;
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-dias li:first-child {
    background: color-mix(in srgb, var(--rv-accent) 12%, transparent);
  }
  .pn-tp-dias .d {
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .pn-tp-dias .i {
    width: 24px;
    height: 24px;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .pn-tp-dias li.chove .i {
    color: var(--pn-chuva);
  }
  .pn-tp-dias .ch {
    font-size: 12px;
    min-height: 15px;
  }
  .pn-tp-dias .ch .i {
    width: 11px;
    height: 11px;
    color: inherit;
  }
  /* 1.127.0: the search of Tarefas do dia, the found ones (a tap opens the sheet); 1.144.0: the field always in sight */
  /* 1.146.0 («Toda busca igual»): o fundo cinza, a borda e os cantos do Procurar das Configurações */
  /* 1.149.0: no alto do painel, ao lado do Pedir algo (a mesma altura), e os achados embaixo dele, por cima do painel */
  .pn-busca {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    height: 46px;
    margin: 0;
    padding: 0 4px 0 14px;
    border: 1px solid var(--rv-line-strong);
    border-radius: 12px;
    background: var(--rv-surface-2);
  }
  .pn-busca:focus-within {
    border-color: var(--rv-accent);
  }
  .pn-busca > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .pn-busca input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    font-size: 16px;
  }
  /* 1.144.0 (o dono, no CorrerIA: "está aparecendo duas vezes o X"): só o X daqui */
  .pn-busca input::-webkit-search-cancel-button {
    display: none;
    -webkit-appearance: none;
  }
  .pn-busca-x {
    flex: none;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--rv-muted);
    cursor: pointer;
  }
  .pn-busca-x .i {
    width: 18px;
    height: 18px;
  }
  /* sempre logo depois do relógio (a mesma ordem 4 do Pedir algo, antes dele no HTML) */
  .painel > .brand-head .pn-busca {
    order: 4;
    flex: 0 1 320px;
    min-width: 200px;
  }
  /* 1.152.1 (o dono: "quando eu clico em procurar ele aumenta de tamanho o campo, não faz sentido, pode deixar padrão"):
     o Procurar fica do mesmo tamanho ao escrever (antes crescia para 400 px) */
  .pn-achados {
    position: absolute;
    top: calc(100% + 8px);
    left: var(--achados-x, -1px); /* 1.221.0: o _achadosCabem */
    z-index: 20;
    box-sizing: border-box;
    width: max(calc(100% + 2px), 520px);
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 96px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 6px;
    border: 1px solid var(--rv-line);
    border-radius: 16px;
    background: var(--rv-surface);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  }
  .pn-ach-grp {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 10px 4px;
    font-size: 14px;
    font-weight: 700;
    color: var(--rv-muted);
  }
  .pn-ach-grp:not(:first-child) {
    margin-top: 4px;
    border-top: 1px solid var(--rv-line);
    padding-top: 12px;
  }
  .pn-ach-grp .i {
    width: 16px;
    height: 16px;
  }
  .pn-ach-grp small {
    margin-left: auto;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0;
  }
  .pn-ach {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
    padding: 7px 8px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .pn-ach > .pn-ic {
    width: 36px;
    height: 36px;
  }
  .pn-ach-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .pn-ach-tx b,
  .pn-ach-tx small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-ach-tx b {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.25;
  }
  .pn-ach-tx small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  /* o quando de cada um, à direita */
  .pn-ach-q {
    flex: none;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--rv-surface-2);
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }
  .pn-ach.agora .pn-ach-q {
    background: var(--cs);
    color: var(--ci);
  }
  .pn-ach.late .pn-ach-q {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .pn-achados > .busca-nada {
    margin: 6px 10px 10px;
  }
  .pn-ach-dica,
  .pn-ach-mais {
    margin: 6px 10px 8px;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .pn-ach-mais {
    margin-top: 2px;
    font-size: 13px;
  }
  .pn-tasks .pn-line > .i:last-child {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .pn-cols > .pn-col {
    container: pn-col / inline-size;
  }
  @media (min-width: 1100px) {
    /* each column goes down on its own; the sheet fits the screen (1.93.0) */
    /* 1.96.0: with the sheet, the column of A seguir narrower (30% less than in 1.94.0) and the sheet 20% wider */
    /* 1.135.0: between the columns, the dividers (the widths the person chose: --pn-c1…3) */
    .full-page > .pn-cols.three {
      grid-template-columns: minmax(0, var(--pn-c1, 0.86fr)) 24px minmax(0, var(--pn-c2, 1fr)) 24px minmax(0, var(--pn-c3, 1.2fr));
      gap: 0;
    }
    .full-page > .pn-cols.two {
      grid-template-columns: minmax(0, var(--pn-c1, 1.15fr)) 28px minmax(0, var(--pn-c2, 1fr));
      gap: 0;
    }
    /* 1.180.0 (o dono: "o tela cheia de dentro do cronologia parece que não fica na largura total do monitor"): sem o
       limite de 1880 px, a largura toda */
    :host([full]) .page.painel {
      max-width: none;
      padding-top: 12px;
    }
    /* A seguir and the placar always in view: the lists (Depois, Tarefas do dia) go down inside their cards */
    .pn-cols > .pn-col {
      min-height: 0;
      overflow: hidden;
    }
    .pn-col > * {
      flex: none;
    }
    /* (over the flat sections of the computer, .page:not(.cal-page) .panel) */
    .painel .pn-col > .panel {
      margin: 0 0 20px;
    }
    .painel .pn-col > .panel.pn-later,
    .painel .pn-col > .panel.pn-tasks {
      flex: 0 1 auto;
      min-height: 120px;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 6px;
    }
    /* the Quadro always at the bottom of its column, whole (Depois gives the room) */
    .painel .pn-col > .panel.pn-quadro,
    .painel .pn-col.pn-time > #placar-agora:not(.pn-split-h + *) {
      margin-top: auto;
      flex: none; /* 1.124.0: whole, also in the middle column (the Tarefas do dia give the room) */
    }
    /* 1.221.0 (coluna-tempo.js): a coluna medida: o Acontecendo agora, o A seguir com vários na mesma hora (1.194.1) e o
       Depois com a altura das linhas que cabem inteiras; o resto rola na lista de cada um (o título fica), e o placar fica
       sempre à vista (1.180.0). O respiro de baixo é o do cartão, e não o da lista: nele apareceria um pedaço da próxima */
    .painel .pn-col[data-medida] > .pn-now,
    .painel .pn-col[data-medida] > .hero-ev.many,
    .painel .pn-col[data-medida] > .panel.pn-later {
      flex: none;
      min-height: 0;
      max-height: var(--pn-max, none);
      overflow: hidden;
    }
    .painel .pn-col[data-medida] > .panel.pn-later:not(.fechada) {
      display: flex;
      flex-direction: column;
      padding-bottom: 12px;
    }
    .painel .pn-col[data-medida] > .hero-ev.many {
      padding-bottom: 8px;
    }
    .painel .pn-col[data-medida] > .hero-ev.many > :not(.tk-list),
    .painel .pn-col[data-medida] > .pn-later > :not(.pn-tl) {
      flex: none;
    }
    .painel .pn-col[data-medida] > .pn-now > .pn-now-body,
    .painel .pn-col[data-medida] > .hero-ev.many > .tk-list,
    .painel .pn-col[data-medida] > .pn-later > .pn-tl {
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .painel .pn-col[data-medida] > .hero-ev.many > .tk-list,
    .painel .pn-col[data-medida] > .pn-later > .pn-tl {
      flex: 0 1 auto;
      min-height: 0;
      align-self: stretch;
      padding-bottom: 0;
    }
    /* (cada linha inteira: quem encolhe é a lista, não as linhas) */
    .painel .pn-col[data-medida] > .hero-ev.many > .tk-list > * {
      flex: none;
    }
    .painel .pn-col > .panel:last-child,
    .painel .pn-col > .hero-ev:last-child,
    .painel .pn-col > .pn-now:last-child {
      margin-bottom: 0;
    }
    /* 1.145.0: in the nine blocks, a list of the CorrerIA stays where its block is (the divider takes the one at the bottom
       down); the sheet of the MemorIA and the Conversa fill what is left of their column */
    .painel .pn-col.nove > .panel.pn-quadro {
      margin-top: 0;
    }
    .painel .pn-col.nove > .full-memo,
    .painel .pn-col.nove > .pn-chat-slot {
      flex: 1 1 0;
      min-height: 220px;
      margin-bottom: 20px;
    }
    .painel .pn-col.nove > .full-memo:last-child,
    .painel .pn-col.nove > .pn-chat-slot:last-child {
      margin-bottom: 0;
    }
  }

  /* 1.221.0 (CR-T17, CO-T22): numa coluna estreita (a da esquerda a 1280 px, com a folha, e a do celular), as linhas do
     Depois põem quem fez e os pontos embaixo, numa linha só, na largura toda */
  @container pn-col (max-width: 380px) {
    .pn-tl .pn-line {
      flex-wrap: wrap;
      row-gap: 0;
    }
    .pn-tl .pn-main {
      display: contents;
    }
    .pn-tl .pn-tx {
      flex-basis: 110px;
    }
    .pn-tl .pn-act {
      flex: 1 0 100%;
    }
    /* os pontos junto de quem fez, à direita */
    .pn-act .qwho {
      margin-left: 0;
    }
  }
  /* (num celular de 320 px o nome desce para a largura toda: sem a linha das horas por cima dele) */
  @container pn-col (max-width: 290px) {
    .pn-tl::before {
      display: none;
    }
  }
  /* mais estreita, o Acontecendo agora fica sem o desenho grande (cada linha tem o ícone dela), e o «1 de 3» sai de cima do
     título (as setas ficam) */
  @container pn-col (max-width: 360px) {
    .pn-now {
      padding-left: 10px;
    }
    .pn-now-badge,
    .pn-nav small {
      display: none;
    }
    .tk-list .pn-line.big .pn-main {
      row-gap: 4px;
    }
    .tk-list .pn-line.big .pn-tx b {
      font-size: 23px;
    }
    .tk-list .pn-line.big .pn-tx small {
      font-size: 14px;
    }
    /* sem o × no meio, «6 tarefas · 1 demérito» cabe numa linha */
    .painel #placar-agora[data-apertado] .duel {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 12px;
    }
    .painel #placar-agora[data-apertado] .duel-x {
      display: none;
    }
  }
  /* 1.221.0: numa tela baixa (um computador de 900 px), a coluna do tempo mais junta, para caber mais do Depois; mais baixa
     ainda (um tablet de 820 px, uma TV de 768 px), o placar fica sem a linha de baixo, que repete os números */
  @media (min-width: 1100px) and (max-height: 960px) {
    .painel .pn-time > .pn-now,
    .painel .pn-time > .hero-ev {
      margin-bottom: 12px;
    }
    .pn-time > .pn-now {
      padding-top: 8px;
      padding-bottom: 4px;
    }
    .pn-time > .pn-now .pn-now-head {
      padding-top: 0;
      padding-bottom: 0;
    }
    .pn-time > .hero-ev .tk-main {
      padding-top: 12px;
      padding-bottom: 10px;
    }
    .pn-time > .hero-ev .tk-clock,
    .pn-time > .hero-ev .tk-clock svg {
      width: 64px;
      height: 64px;
    }
    .pn-time > .hero-ev .pn-big b {
      font-size: 34px;
    }
    .painel .pn-time > .pn-later:not(.fechada) > .chores-head.sec-head,
    .painel .pn-time > .pn-quadro:not(.fechada) > .chores-head.sec-head,
    .painel .pn-time > #placar-agora[data-apertado]:not(.fechada) > .chores-head.sec-head {
      margin-bottom: 4px;
      padding-top: 8px;
      padding-bottom: 4px;
    }
    .pn-time > .pn-later .pn-line {
      min-height: 50px;
      padding-top: 3px;
      padding-bottom: 3px;
    }
    .painel .pn-time[data-medida] > .panel.pn-later:not(.fechada) {
      padding-top: 4px;
      padding-bottom: 8px;
    }
  }
  @media (min-width: 1100px) and (max-height: 840px) {
    .painel .pn-time > .pn-later:not(.fechada) > .chores-head.sec-head {
      margin-bottom: 0;
      padding-bottom: 2px;
    }
    .pn-time > .hero-ev .tk-main {
      padding-top: 8px;
      padding-bottom: 6px;
    }
    .painel #placar-agora[data-apertado] {
      padding-bottom: 14px;
    }
    .painel #placar-agora[data-apertado] .board-foot {
      display: none;
    }
  }

  /* 1.135.0 (o dono: "splitters entre os cards… deve salvar o tamanho definido"): the dividers, only with the columns side
     by side; the line in the middle turns the color of the app under the mouse and while dragging */
  .pn-split {
    display: none;
  }
  @media (min-width: 1100px) {
    .pn-split {
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }
    .pn-split > span {
      border-radius: 99px;
      background: var(--rv-line);
      transition: background 0.15s;
    }
    .pn-split.on > span,
    .pn-split:focus-visible > span {
      background: var(--rv-accent);
    }
    .pn-split-v {
      align-self: stretch;
      cursor: col-resize;
    }
    .pn-split-v > span {
      width: 4px;
      height: 56px;
    }
    .pn-split-h {
      flex: none;
      height: 20px;
      margin-top: auto;
      cursor: row-resize;
    }
    .pn-split-h > span {
      width: 56px;
      height: 4px;
    }
    .painel .pn-col > .panel:has(+ .pn-split-h) {
      margin-bottom: 0;
    }
    /* 1.183.1 (o dono: "o splitter tá lá no meio e não fuinciona e o placar está fixo lá embaixo"): o placar (o
       #placar-agora) depois da divisória segue estas regras; a dele, com o id, passava por cima e deixava a divisória no
       meio do vão, sem mudar a altura */
    .painel .pn-col > .pn-split-h + .panel {
      margin-top: 0;
    }
    .painel .pn-col.alto > .pn-split-h + .panel {
      flex: 0 0 var(--pn-alto);
      min-height: 100px;
      max-height: calc(100% - 140px);
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    /* 1.142.1 (o dono, com o print do bloco do Tempo e do Ar-condicionado fechado: "os campos tempo e ar condicionado não
       mostram nada"): fechado, o bloco de baixo fica só com o título, embaixo; sem a divisória, a lista de cima fica com o
       espaço. Antes ele guardava a altura da divisória e parecia um cartão vazio. */
    .painel .pn-col > .pn-split-h:has(+ .panel.fechada) {
      display: none;
    }
    .painel .pn-col > .pn-split-h + .panel.fechada {
      margin-top: auto;
    }
    .painel .pn-col.alto > .pn-split-h + .panel.fechada {
      flex: none;
      min-height: 0;
      overflow: visible;
    }
  }
  /* 1.135.0 (o dono: "os botões no modo Full screen devem ter label e devem estar alinhados lá na direita"): o relógio e os
     botões juntos na direita; os botões com o nome, como o Conversar e o Falar do computador */
  .painel > .brand-head .full-clock {
    margin-left: auto;
  }
  .painel > .brand-head .full-btn {
    width: auto;
    height: 44px;
    padding: 0 16px 0 12px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
  }
  .painel > .brand-head .full-btn + .full-btn {
    margin-left: -6px;
  }
  .painel > .brand-head .full-btn .top-lbl {
    display: inline;
  }
  .painel > .brand-head .full-btn.conv {
    width: auto;
    height: 44px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.conv.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* 1.152.0: o Adicionar do CorrerIA, como o dele; 1.178.0 (o dono, no CorrerIA: "padroniza o adicionar igual nos outros
     apps, cor em vermelho"): em laranja, o #c83c0a do Nova e do Adicionar (o PADROES.md), com o texto branco (a 1.174.1
     o pôs na cor do app) */
  .painel > .brand-head .full-btn.add {
    background: var(--nova, #c83c0a);
    color: #fff;
  }
  /* 1.140.0: as Anotações do MemorIA, como o Conversar (aberta: cheio na cor do app) */
  .painel > .brand-head .full-btn.memo-btn {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.memo-btn.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  /* 1.197.3 (o dono: «na tela cheia quando clico em youtube ele não altera a cor do botão igual faz com anotações e
     conversar»): o YouTube do CorrerIA como as Anotações e o Conversar: fechado, o fundo claro da cor do app; aberto, cheio */
  .painel > .brand-head .full-btn.yt-btn {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.yt-btn.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  /* 1.149.0 (o dono: "somente acima de 1280, abaixo você tira o label e deixa somente os botões sem label"): os botões do
     alto com o nome só acima de 1280 px (antes, a partir de 1100 px); até lá, só o ícone, com o nome no title */
  @media (max-width: 1280px) {
    .painel > .brand-head .full-btn,
    .painel > .brand-head .full-btn.conv {
      width: 44px;
      padding: 0;
      justify-content: center;
    }
    .painel > .brand-head .full-btn .top-lbl {
      display: none;
    }
    /* sem o nome, o número das não lidas no canto do botão */
    .painel > .brand-head .full-btn.conv > .side-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      margin: 0;
      box-shadow: 0 0 0 2px var(--rv-bg);
    }
  }
  /* com o Procurar e o Pedir algo lado a lado, o nome a partir de 1400 px: com o nome, abaixo disso, os dois campos ficavam
     com menos de 240 px; a partir dele, os dois com 240 px ou mais */
  @media (min-width: 1281px) and (max-width: 1399px) {
    .painel > .brand-head:has(.pn-pedir) .full-btn {
      width: 44px;
      padding: 0;
      justify-content: center;
    }
    .painel > .brand-head:has(.pn-pedir) .full-btn .top-lbl {
      display: none;
    }
    .painel > .brand-head:has(.pn-pedir) .full-btn.conv > .side-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      margin: 0;
      box-shadow: 0 0 0 2px var(--rv-bg);
    }
  }
  @media (min-width: 1400px) {
    .painel > .brand-head:has(.pn-pedir) .pn-busca,
    .painel > .brand-head .pn-pedir {
      min-width: 240px;
    }
  }
  /* abaixo de 1100 px (só dentro do CorrerIA), os dois campos numa segunda linha, metade cada um */
  @media (max-width: 1099px) {
    .painel > .brand-head:has(.pn-busca) {
      flex-wrap: wrap;
      row-gap: 10px;
    }
    .painel > .brand-head:has(.pn-busca)::after {
      content: "";
      order: 6;
      flex-basis: 100%;
      height: 0;
    }
    .painel > .brand-head .pn-busca,
    .painel > .brand-head .pn-pedir {
      order: 7;
      flex: 1 1 0;
      min-width: 0;
    }
  }
`;
