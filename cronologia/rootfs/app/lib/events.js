// Calendar events as the UI uses them, and the .ics export.
// Event shape (same as Home Assistant's calendar/event/subscribe):
//   {start, end, summary, description?, location?, uid?, recurrence_id?, rrule?, all_day}
// start/end are "AAAA-MM-DD" for all-day events or ISO date-times with offset.
import { seriesDe, emUTC, noDia } from "./series.js";
import { soDia } from "./repeticao.js";

const invalido = (m) => Object.assign(new Error(m), { code: "invalid_format" });
const EVENT_KEYS = ["start", "end", "summary", "description", "location", "rrule"];
const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Only these event fields go to Home Assistant. */
export function cleanEvent(ev) {
  if (!ev || typeof ev !== "object") throw invalido("Evento inválido");
  const out = {};
  for (const k of EVENT_KEYS) {
    if (ev[k] == null || ev[k] === "") continue;
    if (typeof ev[k] !== "string") throw invalido(`${k} inválido`);
    out[k] = ev[k].slice(0, k === "description" ? 8000 : 500);
  }
  if (!out.summary || !out.start || !out.end) throw invalido("O evento precisa de título, início e fim");
  return out;
}

/** 1.221.0: os dias tirados e os mudados de uma série de um .ics: {fora: [dias], mudadas: [{de, …}]}, ou null sem nenhum. */
export function cleanExcecoes(ev) {
  const fora = (Array.isArray(ev.fora) ? ev.fora : []).filter((d) => DIA_RE.test(d)).slice(0, 500);
  const mudadas = (Array.isArray(ev.mudadas) ? ev.mudadas : []).filter((m) => m && DIA_RE.test(m.de)).slice(0, 200).map((m) => ({ de: m.de, ...cleanEvent({ ...m, rrule: "" }) }));
  return fora.length || mudadas.length ? { fora, mudadas } : null;
}

/**
 * Event as Home Assistant's calendar/event/create and /update take it: the
 * times go as dtstart/dtend (reading gives start/end, writing takes dtstart/dtend).
 */
export function toHAEvent(ev) {
  const { start, end, ...rest } = ev;
  return { ...rest, dtstart: start, dtend: end };
}

/** REST /api/calendars/<id> format ({dateTime}|{date}) -> subscribe format. */
export function normalizeApiEvent(e) {
  const pick = (v) => (v && typeof v === "object" ? v.dateTime || v.date || null : v || null);
  const start = pick(e.start);
  const end = pick(e.end);
  const out = {
    start,
    end,
    summary: e.summary || "",
    all_day: !!(e.start && typeof e.start === "object" ? e.start.date && !e.start.dateTime : /^\d{4}-\d{2}-\d{2}$/.test(start || "")),
  };
  for (const k of ["description", "location", "uid", "recurrence_id", "rrule", "status"]) if (e[k] != null) out[k] = e[k];
  return out;
}

const esc = (s) =>
  String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

/** Folds a content line at 75 octets, as RFC 5545 asks. */
function fold(line) {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts = [];
  let cur = "";
  let len = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch, "utf8");
    if (len + n > (parts.length ? 74 : 75)) {
      parts.push(cur);
      cur = "";
      len = 0;
    }
    cur += ch;
    len += n;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

const dateOnly = (d) => d.replace(/-/g, "");
const pad = (n) => String(n).padStart(2, "0");
const DAY = 86400000;

/**
 * O fuso da casa como o .ics quer (VTIMEZONE), com as mudanças do horário de verão de um ano atrás a cinco à frente: o que se
 * repete com hora precisa dele (em UTC, a rotina das 22h de segunda cairia na terça). atraso(ms): os minutos do fuso naquele
 * instante, como o getTimezoneOffset.
 */
export function fusoICS(nome, atraso = (ms) => new Date(ms).getTimezoneOffset(), agora = Date.now()) {
  const off = (ms) => -atraso(ms);
  const sinal = (m) => `${m < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(m) / 60))}${pad(Math.abs(m) % 60)}`;
  const parte = (tipo, comeca, de, para) => [`BEGIN:${tipo}`, `DTSTART:${comeca}`, `TZOFFSETFROM:${sinal(de)}`, `TZOFFSETTO:${sinal(para)}`, `END:${tipo}`];
  const inicio = agora - 366 * DAY;
  const mudancas = [];
  for (let d = inicio; d < agora + 5 * 366 * DAY; d += DAY) {
    if (off(d) === off(d + DAY)) continue;
    let [a, b] = [d, d + DAY];
    while (b - a > 1000) {
      const m = Math.round((a + b) / 2);
      if (off(m) === off(a)) a = m;
      else b = m;
    }
    const naHora = Math.round(b / 60000) * 60000 + off(a) * 60000; // o começo, na hora que valia antes
    mudancas.push(parte(off(b) > off(a) ? "DAYLIGHT" : "STANDARD", emUTC(naHora).slice(0, -1), off(a), off(b)));
  }
  const primeira = mudancas.length && mudancas[0][0] === "BEGIN:STANDARD" ? "DAYLIGHT" : "STANDARD";
  return ["BEGIN:VTIMEZONE", `TZID:${nome}`, ...parte(primeira, "19700101T000000", off(inicio), off(inicio)), ...mudancas.flat(), "END:VTIMEZONE"];
}

/**
 * calendars: [{entity_id, name, series (lib/series.js) ou events (as vezes)}] -> .ics. 1.221.0: o que se repete vai uma vez só,
 * com a regra, os dias tirados (EXDATE) e os mudados (RECURRENCE-ID); antes, cada dia ia como um evento, e a rotina de todo dia
 * voltava como dezenas.
 */
export function toICS(calendars, { name = "CronologIA", fuso = process.env.TZ || "CronologIA" } = {}) {
  const now = emUTC(Date.now());
  const lines = [];
  const usados = new Set();
  let comFuso = false;
  const naCasa = (iso) => {
    const d = new Date(iso);
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };
  /** Uma data: a do dia todo; a hora em UTC; a do que se repete, na hora da casa. */
  const quando = (k, v, repete) => {
    if (soDia(v)) return `${k};VALUE=DATE:${dateOnly(v)}`;
    if (!repete) return `${k}:${emUTC(v)}`;
    comFuso = true;
    return `${k};TZID=${fuso}:${naCasa(v)}`;
  };
  const evento = (cal, uid, e, extra = [], repete = false) => {
    lines.push("BEGIN:VEVENT", `UID:${esc(uid)}`, `DTSTAMP:${now}`, ...extra, quando("DTSTART", e.start, repete), quando("DTEND", e.end, repete), `SUMMARY:${esc(e.summary)}`);
    if (e.location) lines.push(`LOCATION:${esc(e.location)}`);
    if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
    if (calendars.length > 1) lines.push(`CATEGORIES:${esc(cal.name)}`);
    lines.push("END:VEVENT");
  };
  for (const cal of calendars) {
    for (const e of cal.series || seriesDe(cal.events)) {
      const base = e.uid || `${cal.entity_id}-${e.start}-${e.summary}`;
      let uid = base;
      for (let n = 2; usados.has(uid); n++) uid = `${base}-${n}`;
      usados.add(uid);
      const nela = (k, dia) => quando(k, noDia(e.start, dia), true); // um dia da série, na hora dela
      evento(cal, uid, e, e.rrule ? [`RRULE:${e.rrule}`, ...(e.fora || []).map((dia) => nela("EXDATE", dia))] : [], !!e.rrule);
      for (const m of e.mudadas || []) evento(cal, uid, m, [nela("RECURRENCE-ID", m.de)]);
    }
  }
  const alto = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CronologIA//Home Assistant//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc(calendars.length === 1 ? calendars[0].name : name)}`];
  return [...alto, ...(comFuso ? fusoICS(fuso) : []), ...lines, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
