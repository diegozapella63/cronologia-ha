// Dados: exports (JSON, CSV, ZIP), backups in the share folder, imports and
// the list of automatic versions, the same set the other apps offer.
// The events themselves live in the calendars; the ZIP carries a copy of them
// (.ics per calendar and a CSV) next to the app data (cronologia.json).
// 1.221.0: cronologia.json has the events of the app too (the medicines, chores, bills and maintenance, one entry per
// series: lib/series.js), and restoring it creates in the calendars the ones that are missing (lib/voltar.js).
import fs from "node:fs";
import path from "node:path";
import { makeZip, readZip } from "./zip.js";
import { toICS } from "./events.js";
import { parseKind, KINDS } from "./kinds.js";

const pad = (n) => String(n).padStart(2, "0");
const BACKUP_RE = /^cronologia-[\w-]+\.zip$/;
export const MAX_BACKUPS = 10; // a revisão (o PADROES.md, «Backup na pasta share»: os últimos 10)
const ESPACO_MIN = 2e9; // 1.230.0: com menos que isto livre, o Criar backup sozinho espera
export const VERSION_RE = /^cronologia-(\d{8})-(\d{6})-?([\w-]*)\.json$/;

/** "2026-10-19-0020", for file names. */
export const fileStamp = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
const dateTime = (ms) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const csvCell = (v) => {
  const s = String(v == null ? "" : v);
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows) => Buffer.from("﻿" + rows.map((r) => r.map(csvCell).join(";")).join("\r\n") + "\r\n", "utf8");

/**
 * What the app keeps (without the alerts already sent and the changes under way: lib/trocar.js), and its events of each calendar:
 * [{entity_id, name, events: séries}].
 * fora: the calendars that did not answer (their events are not in the file).
 */
export function appData(store, version, events = [], fora = []) {
  const { sent, mirror, longe, trocas, caminho, ...rest } = store.data;
  return { app_name: "CronologIA", app_version: version, exported_at: new Date().toISOString(), ...rest, events, ...(fora.length ? { calendarios_fora: fora } : {}) };
}

/** 1.222.0: o fim de um evento de dia inteiro é o dia seguinte (o padrão do calendário): na planilha, o último dia. */
const ultimoDia = (s) => {
  const d = new Date(`${String(s).slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return Number.isFinite(+d) ? d.toISOString().slice(0, 10) : s;
};

const when = (s, allDay) => {
  if (!s) return "";
  if (allDay) return `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
  return dateTime(Date.parse(s));
};

/** Events for Excel: ";" separated, with BOM, one row per occurrence. */
export function eventsCSV(calendars) {
  const rows = [["Calendário", "Título", "Início", "Fim", "Dia todo", "Local", "Repete", "Modelo", "Observações"]];
  for (const cal of calendars) {
    for (const e of cal.events) {
      const k = parseKind(e.description);
      rows.push([cal.name, e.summary, when(e.start, e.all_day), when(e.all_day && e.end ? ultimoDia(e.end) : e.end, e.all_day), e.all_day ? "sim" : "", e.location || "", e.rrule || "", k ? KINDS[k.kind].label : "", e.description || ""]);
    }
  }
  return csv(rows);
}

/** Points of the Recompensas, for Excel. */
export function pointsCSV(data) {
  const rows = [["Quando", "Quem", "Pontos", "O que", "Tipo"]];
  const kinds = { rotina: "rotina", manutencao: "manutenção", extra: "avulso", tarefa: "tarefa do ResolvIA", demerito: "demérito" };
  for (const e of [...(data.score && data.score.entries) || []].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) rows.push([dateTime(Date.parse(e.at)), e.who, e.points, e.title, kinds[e.kind] || e.kind]);
  return csv(rows);
}

const safeName = (name) =>
  (name || "Calendário")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60) || "Calendário";

/** The full backup: app data, the events of every calendar (.ics + CSV), the points. fora: the calendars that did not answer. */
export function backupZip(data, calendars, version, range, anexos = [], fora = []) {
  const files = [
    { name: "cronologia.json", data: JSON.stringify(data, null, 1) },
    { name: "eventos.csv", data: eventsCSV(calendars) },
    { name: "pontos.csv", data: pointsCSV(data) },
  ];
  const used = new Set();
  for (const cal of calendars) {
    let base = safeName(cal.name);
    for (let n = 2; used.has(base.toLowerCase()); n++) base = `${safeName(cal.name)} ${n}`;
    used.add(base.toLowerCase());
    files.push({ name: `calendarios/${base}.ics`, data: toICS([cal]) });
  }
  files.push({
    name: "LEIA-ME.txt",
    data:
      `Backup do CronologIA ${version} criado em ${dateTime(Date.now())}.\n` +
      "cronologia.json tem os dados do app: nome e cor das agendas, preferências, pessoas e avisos, o placar das\n" +
      "Recompensas, as marcações de Tomei, Paguei e Feito, e os remédios, rotinas, contas e manutenções.\n" +
      `A pasta calendarios tem os eventos de cada calendário (${range}) em .ics, que abrem no Google Agenda,\n` +
      "no Outlook e no iPhone; eventos.csv e pontos.csv abrem no Excel.\n" +
      (anexos.length ? "A pasta anexos tem os arquivos anexados às contas, às manutenções e aos remédios.\n" : "") +
      (fora.length ? `Sem resposta na hora do backup, e por isso fora dele: ${fora.join(", ")}.\n` : "") +
      "Para restaurar: em Mais › Configurações › Dados › Importar, toque em Escolher arquivo e abra este .zip. Os remédios,\n" +
      "rotinas, contas e manutenções que faltarem voltam aos calendários.\n" +
      "Para trazer os outros eventos: no mesmo lugar, toque em Escolher .ics, um calendário de cada vez. O que já está no\n" +
      "calendário não entra de novo.\n",
  });
  // 1.193.0: os Anexos (anexos/indice.json e os arquivos), que voltam no Importar e no Restaurar
  return makeZip([...files, ...anexos]);
}

/** 1.193.0: as entradas de um .zip (para os anexos do Importar e do Restaurar); um .json ou um .zip quebrado, nenhuma. */
export function zipEntries(buf) {
  if (!(buf.length > 3 && buf[0] === 0x50 && buf[1] === 0x4b)) return [];
  try {
    return readZip(buf);
  } catch {
    return [];
  }
}

const NAO_E_BACKUP = "Este arquivo não é um backup do CronologIA. Escolha o arquivo de um Exportar ou de um backup.";
const objeto = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const cheio = (v) => (Array.isArray(v) ? v.length > 0 : objeto(v) && Object.keys(v).length > 0);

/**
 * 1.221.0: importar troca tudo o que o app guarda, então o arquivo precisa ser mesmo dele: com o app_name (todo Exportar e
 * todo backup desde a 1.4.0) ou, sem ele, com as partes dos dados do app; e com alguma coisa dentro. Antes, bastava uma palavra
 * em comum: o integracao.json, que fica na mesma pasta dos backups, apagava as pessoas, os pontos e as marcações.
 */
function conferir(raw) {
  const recusa = (texto) => Object.assign(new Error(texto), { code: "invalid_format" });
  if (!objeto(raw)) throw recusa(NAO_E_BACKUP);
  const nome = typeof raw.app_name === "string" ? raw.app_name.slice(0, 40) : "";
  if (nome && nome !== "CronologIA") throw recusa(`Este arquivo é do ${nome}. Escolha um backup do CronologIA.`);
  if (!nome && !(objeto(raw.app) && objeto(raw.calendars))) throw recusa(NAO_E_BACKUP);
  const score = objeto(raw.score) ? raw.score : {};
  const cadastros = [raw.calendars, raw.checks, raw.events, score.entries, score.history].some(cheio);
  if (!cadastros && !(nome && cheio(raw.app))) throw recusa(nome ? "Este arquivo não tem nada para importar." : NAO_E_BACKUP);
  return raw;
}

/** A .zip backup or a .json file -> the raw app data (normalized later by the store). */
export function parseImport(buf, fileName = "") {
  let text;
  const isZip = buf.length > 3 && buf[0] === 0x50 && buf[1] === 0x4b;
  if (isZip || /\.zip$/i.test(fileName)) {
    const entries = readZip(buf).filter((e) => !e.name.startsWith("__MACOSX/") && !path.basename(e.name).startsWith("._"));
    const entry = entries.find((e) => path.basename(e.name) === "cronologia.json") || entries.find((e) => /\.json$/i.test(e.name));
    if (!entry) throw Object.assign(new Error(NAO_E_BACKUP), { code: "invalid_format" });
    text = entry.data.toString("utf8");
  } else {
    text = buf.toString("utf8");
  }
  let raw;
  try {
    raw = JSON.parse(text.replace(/^﻿/, ""));
  } catch (e) {
    throw Object.assign(new Error(NAO_E_BACKUP), { code: "invalid_format" });
  }
  return conferir(raw);
}

// ------------------------------------------------------------------ share folder

/** Quantos bytes livres há onde fica a pasta. */
const livreEm = (dir) => {
  const { bavail, bsize } = fs.statfsSync(dir);
  return bavail * bsize;
};

export class Backups {
  /** livre: quantos bytes livres há na pasta (os testes trocam). */
  constructor({ dir, folderLabel = "share/cronologia", livre = livreEm }) {
    this.dir = dir;
    this.folderLabel = folderLabel;
    this.livre = livre;
  }

  /** 1.230.0: há menos de 2 GB livres. Sem resposta do sistema, vale que há espaço. */
  semEspaco() {
    try {
      return this.livre(this.dir) < ESPACO_MIN;
    } catch (e) {
      return false;
    }
  }

  available() {
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      fs.accessSync(this.dir, fs.constants.W_OK);
      return true;
    } catch (e) {
      return false;
    }
  }

  list() {
    if (!this.available()) return { available: false, folder: this.folderLabel, backups: [] };
    const backups = fs
      .readdirSync(this.dir)
      .filter((f) => BACKUP_RE.test(f))
      .map((name) => {
        const st = fs.statSync(path.join(this.dir, name));
        return { name, size: st.size, date: st.mtimeMs };
      })
      .sort((a, b) => b.date - a.date);
    return { available: true, folder: this.folderLabel, backups, ...(this.semEspaco() ? { sem_espaco: true } : {}) };
  }

  /** 1.230.0: a pasta grava e não há nenhum backup dos últimos 7 dias (o Criar backup sozinho). */
  falta(agora = Date.now()) {
    const { available, backups } = this.list();
    return available && !backups.some((b) => agora - b.date < 7 * 86400000);
  }

  save(zip) {
    if (!this.available()) throw Object.assign(new Error("O app não consegue gravar na pasta do Home Assistant onde ficam os backups. Confira se há espaço livre e reinicie o CronologIA em Configurações › Aplicativos do Home Assistant."), { code: "no_share" });
    let name = `cronologia-${fileStamp()}.zip`;
    for (let n = 2; fs.existsSync(path.join(this.dir, name)); n++) name = `cronologia-${fileStamp()}-${n}.zip`;
    // a revisão: num temporário e depois o nome (um backup pela metade nunca aparece na lista), e ficam os 10 mais novos
    const tmp = path.join(this.dir, `.${name}.${process.pid}.tmp`);
    fs.writeFileSync(tmp, zip);
    fs.renameSync(tmp, path.join(this.dir, name));
    for (const old of this.list().backups.slice(MAX_BACKUPS)) fs.rmSync(path.join(this.dir, old.name), { force: true });
    return { name, folder: this.folderLabel };
  }

  read(name) {
    return parseImport(this.bytes(name), name);
  }

  /** O .zip como está (1.193.0: os anexos dele voltam no Restaurar). */
  bytes(name) {
    if (!BACKUP_RE.test(name || "")) throw Object.assign(new Error("Backup inválido."), { code: "invalid_format" });
    const full = path.join(this.dir, name);
    if (!fs.existsSync(full)) throw Object.assign(new Error("Esse backup não existe mais."), { code: "not_found" });
    return fs.readFileSync(full);
  }
}

// ------------------------------------------------------------------ versions

/** What a copy holds, for the list: calendars customized, points, marks. */
export function summarize(d) {
  return {
    calendars: Object.keys(d.calendars || {}).length,
    points: ((d.score && d.score.entries) || []).length,
    checks: Object.keys(d.checks || {}).length,
    // 1.128.0: the copy of before Começar do zero has the events taken out of the calendars
    events: (Array.isArray(d.events) ? d.events : []).reduce((n, c) => n + ((c && Array.isArray(c.events) && c.events.length) || 0), 0),
  };
}

export function listVersions(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const name of fs.readdirSync(dir).sort().reverse()) {
    const m = VERSION_RE.exec(name);
    if (!m) continue;
    try {
      const d = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
      const [, ymd, hms, reason] = m;
      const at = new Date(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8), +hms.slice(0, 2), +hms.slice(2, 4), +hms.slice(4, 6)).getTime();
      out.push({ name, when: at, reason: reason || "auto", ...summarize(d) });
    } catch (e) {
      /* skip broken file */
    }
  }
  return out;
}

export function readVersion(dir, name) {
  if (!VERSION_RE.test(name || "")) throw Object.assign(new Error("Versão inválida."), { code: "invalid_format" });
  const full = path.join(dir, name);
  if (!fs.existsSync(full)) throw Object.assign(new Error("Essa versão não existe mais."), { code: "not_found" });
  return JSON.parse(fs.readFileSync(full, "utf8"));
}
