// Recompensas: points for the chores (rotina) and maintenance done, a scoreboard
// per period (week, two weeks, month or, 1.219.0, every N days, weeks, months or years) and the prize of each period.
// Shared by the server (lib/) and the UI (bundled from frontend/src).

export const PERIODS = {
  semana: { label: "Semanal", noun: "semana" },
  quinzena: { label: "Quinzenal", noun: "quinzena" },
  mes: { label: "Mensal", noun: "mês" },
  // 1.219.0 (o dono: "todos esses casos deve ter uma opção 'Outros' para que a pessoa tenha a liberdade total de indicar
  // a cada quantos dias ela quer fazer"): a cada N dias, semanas, meses ou anos (o every)
  outro: { label: "Outro", noun: "período" },
};
/** O Outro do O placar fecha: até quanto vai cada unidade. */
export const SCORE_MAX = { dias: 365, semanas: 52, meses: 24, anos: 2 };
/** O {n, unit} do Outro do placar, quando vale; senão, null. */
export function scoreEvery(e) {
  const n = Number(e && e.n);
  return Number.isInteger(n) && n >= 1 && n <= Number(SCORE_MAX[e.unit] || 0) ? { n, unit: e.unit } : null;
}

const DAY = 86400000;
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MONTHS_LONG = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const pad = (n) => String(n).padStart(2, "0");
export const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dateOf = (s) => {
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const startOfWeek = (d, ws) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() - ws + 7) % 7));
  return x;
};

/** Settings as stored in the app prefs, with defaults. */
export function scoreSettings(app = {}) {
  const s = app.score || {};
  const every = s.period === "outro" ? scoreEvery(s.every) : null;
  return {
    enabled: !!s.enabled,
    participants: Array.isArray(s.participants) ? s.participants : [],
    period: every || (PERIODS[s.period] && s.period !== "outro") ? s.period : "semana",
    ...(every ? { every } : {}),
    anchor: s.anchor || null,
    notify: s.notify !== false,
    manual: !!s.manual,
    remind: /^([01]\d|2[0-3]):[0-5]\d$/.test(s.remind || "") ? s.remind : null,
    // Quem recebe the reminder: those players (null: all of them); the same name as saved, for the screen too
    remind_to: Array.isArray(s.remind_to) ? s.remind_to : null,
    ...(s.mesada ? { mesada: s.mesada } : {}), // 1.240.0 (lib/mesada.js)
    weekStart: app.week_start === 0 ? 0 : 1,
  };
}

/** The period that contains `date`: {key (start date), start, end (exclusive), label}. */
export function periodOf(date, settings) {
  const d = new Date(date);
  let start;
  let end;
  if (settings.period === "mes") {
    start = new Date(d.getFullYear(), d.getMonth(), 1);
    end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  } else if (settings.period === "outro" && settings.every) {
    // 1.219.0: blocos de N dias, semanas ou meses inteiros (o ano são 12), contados do começo do período em que o Outro foi
    // escolhido
    const { unit } = settings.every;
    const n = (unit === "anos" ? 12 : 1) * settings.every.n;
    const ref = settings.anchor ? dateOf(settings.anchor) : new Date(2024, 0, 1);
    if (unit === "meses" || unit === "anos") {
      const i = Math.floor(((d.getFullYear() - ref.getFullYear()) * 12 + d.getMonth() - ref.getMonth()) / n);
      start = new Date(ref.getFullYear(), ref.getMonth() + i * n, 1);
      end = new Date(ref.getFullYear(), ref.getMonth() + (i + 1) * n, 1);
    } else {
      const base = unit === "semanas" ? startOfWeek(ref, settings.weekStart) : ref;
      const passo = unit === "semanas" ? 7 * n : n;
      const i = Math.floor(Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - base) / DAY) / passo);
      start = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i * passo);
      end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + passo);
    }
  } else {
    const week = startOfWeek(d, settings.weekStart);
    if (settings.period === "quinzena") {
      // two-week blocks counted from the anchor (the week the scoreboard started)
      const anchor = startOfWeek(settings.anchor ? dateOf(settings.anchor) : new Date(2024, 0, 1), settings.weekStart);
      const n = Math.floor(Math.round((week - anchor) / DAY) / 14);
      start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + n * 14);
      end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 14);
    } else {
      start = week;
      end = new Date(week.getFullYear(), week.getMonth(), week.getDate() + 7);
    }
  }
  return { key: ymdOf(start), start: ymdOf(start), end: ymdOf(end), label: periodLabel(start, end) };
}

/** O período por extenso, só pelas datas (1.219.0: um período antigo do Histórico não muda de nome quando o O placar fecha
 *  muda): um mês inteiro é o nome do mês; um dia só, o dia; um ano ou mais diz o ano (o de janeiro a dezembro é só ele). */
export function periodLabel(start, end) {
  const a = typeof start === "string" ? dateOf(start) : start;
  const e = typeof end === "string" ? dateOf(end) : end;
  const b = new Date(e.getFullYear(), e.getMonth(), e.getDate() - 1);
  const meses = (e.getFullYear() - a.getFullYear()) * 12 + e.getMonth() - a.getMonth();
  if (meses === 12 && ymdOf(a).endsWith("-01-01") && e.getDate() === 1) return String(a.getFullYear());
  if (meses >= 12) return [a, b].map((d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`).join(" a ");
  if (a.getDate() === 1 && e.getDate() === 1 && meses === 1) return `${MONTHS_LONG[a.getMonth()].replace(/^./, (c) => c.toUpperCase())}${a.getFullYear() !== new Date().getFullYear() ? ` de ${a.getFullYear()}` : ""}`;
  if (ymdOf(a) === ymdOf(b)) return `${a.getDate()} de ${MONTHS[a.getMonth()]}`;
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()} a ${b.getDate()} de ${MONTHS[b.getMonth()]}`;
  return `${a.getDate()} ${MONTHS[a.getMonth()]} a ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}

/** Points of each participant in [start, end): [{name, points, count}], most points first. */
export function tally(entries, participants, start, end) {
  const t0 = dateOf(start).getTime();
  const t1 = dateOf(end).getTime();
  const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const rows = participants.map((name) => ({ name, points: 0, count: 0, demerits: 0 }));
  for (const e of entries) {
    const at = Date.parse(e.at);
    if (!(at >= t0 && at < t1)) continue;
    const r = rows.find((x) => fold(x.name) === fold(e.who));
    if (!r) continue;
    const n = Number(e.points) || 0;
    r.points += n;
    if (n < 0) r.demerits += 1;
    else r.count += 1;
  }
  return rows.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, "pt-BR"));
}

/** Winner of a tally, or null on a tie (or nobody scored). */
export function winnerOf(rows) {
  if (!rows.length || rows[0].points <= 0) return null;
  if (rows.length > 1 && rows[1].points === rows[0].points) return null;
  return rows[0].name;
}
