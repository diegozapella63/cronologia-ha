// CronologIA keeps in /data/cronologia.json how the calendars look (name,
// color, hidden), the app settings (people and phone alerts too), which
// doses/chores/bills were marked done, and what was already sent to phones.
// Events stay in Home Assistant.
import { ufDe } from "./inmet.js";
import fs from "node:fs";
import path from "node:path";
import { actor } from "./actor.js";
import { DadosAviso, TENTAR_DE_NOVO, tirar } from "./dados-aviso.js";
import { cleanAway, mirrorLists, NOW_CARDS, nowOrder, deOutra, foldText, ymdOf } from "./kinds.js";
import { VERSION_RE } from "./data.js";
import { dadosSeguem, msDaVez } from "./series.js";
import { PERFIS, KEY_RE, MAX_MED_INFO, cleanSaved } from "./medinfo.js";
import { cleanEstoque, tira, soma } from "./estoque.js";
import { limpaVez } from "./reveza.js";
import { limpaAvisar } from "./agenda-avisa.js";
import { cleanChegar } from "./sair.js";
import { limpaDiarista, limpaFaxina } from "./diarista-regras.js";
import { limpaEtiquetas } from "./etiquetas.js";
import { scoreEvery } from "./score.js";
import { mesadaLimpa, filaLimpa } from "./mesada.js";

export const COLORS = ["vermelho", "coral", "laranja", "ouro", "verde", "menta", "turquesa", "azul", "indigo", "lilas", "rosa", "grafite"];
const CAL_RE = /^calendar\.[a-z0-9_]+$/;
const TODO_RE = /^todo\.[a-z0-9_]+$/;
// the AI of each use: an AI task of Home Assistant or (1.196.0) the Claude or the Gemini of the CorrerIA
const AI_RE = /^(ai_task\.[a-z0-9_]+|correria\.(claude|gemini))$/;
const AI_SEARCH_RE = /^((ai_task|conversation)\.[a-z0-9_]+|correria\.(claude|gemini))$/;
const VIEWS = ["mes", "semana", "lista"];
const NOTIFY_RE = /^mobile_app_[a-z0-9_]+$/;
export const LATE_MAX = 720; // 1.219.0: Avisar de novo se não tomar, em minutos: 0 (não) a 12 horas
const MEMO_BACK_MAX = 120; // 1.219.0: Voltar para a folha de agora, em minutos
export const KEEP_CHECKS_DAYS = 120; // as marcações de Feito e de Pular; o Relatório conta por elas e, antes disso, pelo histórico
// Versões anteriores (PADROES.md): the 3 newest automatic copies and, apart, the 3 newest of before (importar,
// restaurar, começar do zero)
const MAX_VERSIONS = 3;
const VERSION_EVERY = 10 * 60 * 1000;
const stamp = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};
const KEEP_POINTS_DAYS = 400;
const MAX_VEZ = 300; // de quantas rotinas que revezam o app guarda a vez (lib/reveza.js)
const MAX_GENTE = 100; // e quem já foi da casa, para saber quem saiu
const MAX_LOG = 3000; // Extrato: every change to the points, newest last
const LOG_TYPES = ["ganhou", "perdeu", "tirou", "desmarcou", "trocou", "voltou", "ajuste", "fechou"];
const SCORE_PERIODS = ["semana", "quinzena", "mes"];
const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

const fail = (message) => {
  const err = new Error(message);
  err.code = "invalid_format";
  throw err;
};

/** Validated changes for one calendar ({name, color, hidden}); null clears a field. */
function cleanCalendar(raw) {
  if (!raw || typeof raw !== "object") fail("ajustes inválidos");
  const out = {};
  if ("name" in raw) out.name = raw.name == null ? null : String(raw.name).trim().slice(0, 60) || null;
  if ("color" in raw) out.color = COLORS.includes(raw.color) ? raw.color : null;
  if ("hidden" in raw) out.hidden = raw.hidden ? true : null;
  return out;
}

function cleanApp(raw) {
  if (!raw || typeof raw !== "object") fail("ajustes inválidos");
  const out = {};
  if ("accent" in raw) out.accent = COLORS.includes(raw.accent) ? raw.accent : null;
  // Mais › Configurações › Aparência › Cor do dia: on unless turned off (false); null = back to on
  if ("accent_daily" in raw) out.accent_daily = raw.accent_daily === false ? false : null;
  if ("week_start" in raw) out.week_start = raw.week_start === 1 ? 1 : raw.week_start === 0 ? 0 : null;
  if ("view" in raw) out.view = VIEWS.includes(raw.view) ? raw.view : null;
  if ("ai_entity" in raw) out.ai_entity = AI_RE.test(raw.ai_entity || "") ? raw.ai_entity : null;
  // 1.100.0: the AI for photos and PDFs (none: the one for conversing)
  if ("ai_photos" in raw) out.ai_photos = AI_RE.test(raw.ai_photos || "") ? raw.ai_photos : null;
  // 1.206.0: the AI for web searches (medicine leaflet/info; none: the one for conversing)
  if ("ai_search" in raw) out.ai_search = AI_SEARCH_RE.test(raw.ai_search || "") ? raw.ai_search : null;
  // Mais › Configurações › Integrações › Falar: the speech-to-text (stt.* or an engine of a voice assistant); null = the voice assistant's
  if ("voice_engine" in raw) out.voice_engine = /^[a-z0-9_.]{1,80}$/.test(raw.voice_engine || "") ? raw.voice_engine : null;
  if ("default_calendar" in raw) out.default_calendar = CAL_RE.test(raw.default_calendar || "") ? raw.default_calendar : null;
  if ("hide_past" in raw) out.hide_past = raw.hide_past ? true : null;
  if ("gerencia_hidden" in raw) out.gerencia_hidden = raw.gerencia_hidden ? true : null;
  // Mais › Configurações › Opções › Adicionar › Local e observações: the two fields in the event form (off by default)
  if ("event_details" in raw) out.event_details = raw.event_details ? true : null;
  // Mais › Configurações › Integrações: each integration is off until turned on (true = on)
  if ("resolvia_on" in raw) out.resolvia_on = raw.resolvia_on ? true : null;
  if ("gerencia_on" in raw) out.gerencia_on = raw.gerencia_on ? true : null;
  // OdisseIA (1.228.0): the episodes, the films and the games coming out, in the agenda, only to read (off by default)
  if ("odisseia_on" in raw) out.odisseia_on = raw.odisseia_on ? true : null;
  // 1.232.0 (CR-R49): Google Health: a noite de cada pessoa no Agora (desligado de início) e o aparelho de cada uma: o id dele, ou
  // false para não mostrar; sem escolha, o que tem o nome da pessoa (lib/sono.js)
  if ("sono_on" in raw) out.sono_on = raw.sono_on ? true : null;
  if ("sono_de" in raw) {
    const de = {};
    for (const [nome, v] of Object.entries(raw.sono_de && typeof raw.sono_de === "object" ? raw.sono_de : {}).slice(0, 30)) {
      const n = String(nome).trim().slice(0, 40);
      if (n && (v === false || (typeof v === "string" && /^[\w-]{1,64}$/.test(v)))) de[n] = v;
    }
    out.sono_de = Object.keys(de).length ? de : null;
  }
  // CorrerIA: the WhatsApp, the Claude and the Gemini read and change the agenda (lib/ferramentas.js); off by default,
  // and apart from Usar IA (the AI that thinks is the CorrerIA's)
  if ("correria_on" in raw) out.correria_on = raw.correria_on ? true : null;
  // MemorIA: the trechos of now (and the next two) in Agora, of whoever is looking (off by default)
  if ("memoria_on" in raw) out.memoria_on = raw.memoria_on ? true : null;
  // 1.99.0: Tela cheia, the minutes a next sheet of the MemorIA stays before the one of now comes back (3 by default)
  if ("memo_back" in raw) out.memo_back = Number.isInteger(raw.memo_back) && raw.memo_back >= 1 && raw.memo_back <= MEMO_BACK_MAX && raw.memo_back !== 3 ? raw.memo_back : null;
  if ("todo_hidden" in raw) {
    // to-do lists left out of the agenda (ResolvIA lists)
    const ids = [...new Set((Array.isArray(raw.todo_hidden) ? raw.todo_hidden : []).filter((id) => /^todo\.[a-z0-9_]+$/.test(id)))].slice(0, 100);
    out.todo_hidden = ids.length ? ids : null;
  }
  if ("todo_off_calendar" in raw) out.todo_off_calendar = raw.todo_off_calendar ? true : null;
  // 1.199.0: a ordem dos cartões dos Gráficos e os escondidos (1.199.2: Gráficos › Ordem dos cartões) (os ids de frontend/src/graficos-relatorio.js)
  // 1.230.0: e os do Relatório (e do PDF), os ids de lib/relatorio-textos.js
  for (const k of ["charts_order", "charts_hidden", "relatorio_ordem", "relatorio_ocultos"])
    if (k in raw) {
      const ids = Array.isArray(raw[k]) ? [...new Set(raw[k].filter((x) => typeof x === "string" && /^[a-z][a-z0-9-]{0,29}$/.test(x)))].slice(0, 30) : [];
      out[k] = ids.length ? ids : null;
    }
  // Agora › Ordem dos cartões: {person (or "" without one): [card ids]}, each person their own
  if ("now_order" in raw) {
    const by = {};
    const src = raw.now_order && typeof raw.now_order === "object" && !Array.isArray(raw.now_order) ? raw.now_order : {};
    for (const [who, ids] of Object.entries(src).slice(0, 30)) {
      const list = nowOrder(ids);
      if (Array.isArray(ids) && ids.some((x) => NOW_CARDS.includes(x)) && list.join() !== NOW_CARDS.join()) by[String(who).slice(0, 60)] = list;
    }
    out.now_order = Object.keys(by).length ? by : null;
  }
  // 1.199.3: Agora › Ordem dos cartões › Mostrar desligado: {person (or ""): [card ids]}, the cards each person hid
  if ("now_hidden" in raw) {
    const by = {};
    const src = raw.now_hidden && typeof raw.now_hidden === "object" && !Array.isArray(raw.now_hidden) ? raw.now_hidden : {};
    for (const [who, ids] of Object.entries(src).slice(0, 30)) {
      const list = Array.isArray(ids) ? [...new Set(ids.filter((x) => NOW_CARDS.includes(x)))] : [];
      if (list.length) by[String(who).slice(0, 60)] = list;
    }
    out.now_hidden = Object.keys(by).length ? by : null;
  }
  // Agora also lists the pending tasks without a due date
  if ("todo_undated" in raw) out.todo_undated = raw.todo_undated ? true : null;
  // Novo › Tarefa also offers the lists of another person (De quem é)
  if ("todo_create_any" in raw) out.todo_create_any = raw.todo_create_any ? true : null;
  // Mais › Placar › Marcar por outras pessoas: Feito asks who did it
  if ("who_pick" in raw) out.who_pick = raw.who_pick ? true : null;
  // Mais › Recompensas › Na tela cheia da Agora: the placar in the Tela cheia (on unless turned off: false)
  if ("placar_cheia" in raw) out.placar_cheia = raw.placar_cheia === false ? false : null;
  // 1.230.0: Configurações › Dados › Criar backup sozinho (ligado de início: só o desligado fica guardado)
  if ("backup_auto" in raw) out.backup_auto = raw.backup_auto === false ? false : null;
  // 1.230.0: a instalação nova e os calendários que já tinham eventos do app (home.js, deAntes)
  if ("de_antes" in raw) out.de_antes = ["ver", "tinha"].includes(raw.de_antes) ? raw.de_antes : null;
  // Tarefas do ResolvIA: whose each list is ({"todo.tarefas_aurora": "Aurora"}); a list with an owner only shows to them
  if ("todo_owner" in raw) {
    const owners = {};
    for (const [id, name] of Object.entries(raw.todo_owner && typeof raw.todo_owner === "object" ? raw.todo_owner : {}).slice(0, 100)) {
      const n = String(name || "").trim().slice(0, 40);
      if (/^todo\.[a-z0-9_]+$/.test(id) && n) owners[id] = n;
    }
    out.todo_owner = Object.keys(owners).length ? owners : null;
  }
  // 1.192.0: Mais › Configurações › Opções › Feriados: on unless turned off (false); null = back to on
  if ("feriados" in raw) out.feriados = raw.feriados === false ? false : null;
  // 1.193.0 (os Anexos): Opções › Anexos › Permitir mandar receitas ao Gemini Notebook (dado de saúde: desligado de início)
  // 1.235.0 (CR-N07): a pessoa do calendário fica sabendo quando outra muda um compromisso dela
  if ("agenda_mudou" in raw) out.agenda_mudou = raw.agenda_mudou === true ? true : null;
  // 1.237.0 (CR-N04): Integrações › Tempo: a previsão nos compromissos, o aviso da véspera e a região do INMET ("" ou desconhecida: nenhuma)
  if ("tempo_on" in raw) out.tempo_on = raw.tempo_on === true ? true : null;
  // 1.238.0 (CR-N02): Integrações › Hora de sair
  if ("sair_on" in raw) out.sair_on = raw.sair_on === true ? true : null;
  // 1.242.0 (FA-S02): Opções › Dia da diarista
  if ("diarista" in raw) out.diarista = limpaDiarista(raw.diarista);
  if ("chuva_vespera" in raw) out.chuva_vespera = raw.chuva_vespera === true ? true : null;
  if ("inmet" in raw) out.inmet = ufDe(raw.inmet) ? raw.inmet : null;
  if ("notebook_receitas" in raw) out.notebook_receitas = raw.notebook_receitas === true ? true : null;
  // Mais › Configurações › Integrações › Usar IA: off hides the AI import (and the server refuses to read with AI)
  if ("ai_off" in raw) out.ai_off = raw.ai_off ? true : null;
  // Modo férias: {from, to}; in it the routines and the maintenance pause, the medicines go on
  if ("away" in raw) {
    if (raw.away == null) out.away = null;
    else {
      const a = cleanAway(raw.away);
      if (!a) fail("Datas das férias inválidas");
      out.away = a;
    }
  }
  // Mais › Configurações › Integrações › Sensores no Home Assistant: off unless turned on
  if ("sensors_on" in raw) out.sensors_on = raw.sensors_on ? true : null;
  // Levar para o ResolvIA: the maintenance and the routines as tasks, each in its list (1.59.0; up to 1.58 one
  // list and a switch for each: taken as the same list for both)
  if ("mirror" in raw) {
    const m = mirrorLists(raw.mirror);
    out.mirror = m.maint_list || m.routine_list ? m : null;
  }
  if ("people" in raw) {
    // {"Mimi": {pet: true, care: "Aurora"}}: the people and pets added in Mais › Avisos; care: the person who
    // gets the alerts of one without a phone (none: Quem cuida). notify: a phone picked before 1.54.0, until
    // Home Assistant says whose it is (Home.migratePhones)
    const people = {};
    for (const [name, v] of Object.entries(raw.people && typeof raw.people === "object" ? raw.people : {}).slice(0, 40)) {
      const n = String(name).trim().slice(0, 40);
      if (!n) continue;
      people[n] = {};
      if (v && NOTIFY_RE.test(v.notify || "")) people[n].notify = v.notify;
      const care = v && typeof v.care === "string" ? v.care.trim().slice(0, 40) : "";
      if (care) people[n].care = care;
      // a pet: takes medicines, but does not do chores nor play in the placar
      if (v && v.pet === true) people[n].pet = true;
      // 1.204.0: o perfil de quem toma remédio (mulher, homem, criança, cachorro, gato, outro), para as Informações médicas
      if (v && PERFIS[v.perfil]) people[n].perfil = v.perfil;
      // 1.99.0: the calendar of the person (a new appointment of theirs goes there); false: none (not the one by name)
      if (v && typeof v.cal === "string" && /^calendar\.[a-z0-9_]{1,120}$/.test(v.cal)) people[n].cal = v.cal;
      else if (v && v.cal === false) people[n].cal = false;
      // 1.213.0: a cor da pessoa ou do pet (Mais › Família), um id da paleta; sem ela, a do calendário (lib/cores.js)
      if (v && COLORS.includes(v.cor)) people[n].cor = v.cor;
    }
    out.people = Object.keys(people).length ? people : null;
  }
  if ("score" in raw) {
    // Recompensas: who competes, how long a period is, and whether the result goes to the phones
    const a = raw.score && typeof raw.score === "object" ? raw.score : {};
    const participants = [...new Set((Array.isArray(a.participants) ? a.participants : []).map((n) => String(n).trim().slice(0, 40)).filter(Boolean))].slice(0, 10);
    const every = a.period === "outro" ? scoreEvery(a.every) : null; // 1.219.0: o Outro do O placar fecha
    const mesada = mesadaLimpa(a.mesada, participants);
    out.score = {
      enabled: !!a.enabled,
      participants,
      period: every ? "outro" : SCORE_PERIODS.includes(a.period) ? a.period : "semana",
      ...(every ? { every } : {}),
      anchor: YMD_RE.test(a.anchor || "") ? a.anchor : null,
      notify: a.notify !== false,
      // Para pontuar hoje in Recompensas: mark tasks and give points by hand there
      manual: !!a.manual,
      // Lembrete do placar: once a day at this time ("20:00"), the points and who is ahead on the phones
      remind: /^([01]\d|2[0-3]):[0-5]\d$/.test(a.remind || "") ? a.remind : null,
      // ... to these players (Quem recebe, 1.65.0); null: everyone who plays
      remind_to: Array.isArray(a.remind_to) ? [...new Set(a.remind_to.map((n) => String(n).trim().slice(0, 40)))].filter((n) => participants.includes(n)) : null,
      // Mesada pelos pontos (1.240.0): {on, pessoas: {Nome: {fixo, ponto}}}
      ...(mesada ? { mesada } : {}),
    };
  }
  if ("demerits" in raw) {
    // Recompensas › Deméritos: what costs points ("Toalha molhada na cama", 5)
    const list = [];
    for (const d of (Array.isArray(raw.demerits) ? raw.demerits : []).slice(0, 40)) {
      if (!d || typeof d !== "object") continue;
      const title = String(d.title || "").trim().slice(0, 80);
      const points = Math.round(Math.abs(Number(d.points) || 0));
      if (!title || points < 1 || points > 1000) continue;
      const id = /^[a-z0-9]{4,16}$/.test(d.id || "") ? d.id : Math.random().toString(36).slice(2, 10);
      if (!list.some((x) => x.id === id)) list.push({ id, title, points });
    }
    out.demerits = list.length ? list : null;
  }
  // 1.180.0 (o dono, com a conta do GerencIA: "criar opção para Hoje, Amanhã, para eu poder indicar quando vou pagar";
  // "bem parecido com o que fizemos na parte de rotinas"): {id da conta no GerencIA: o dia em que vou pagar}; o
  // vencimento de lá não muda
  if ("pagar_em" in raw) {
    const quando = {};
    const src = raw.pagar_em && typeof raw.pagar_em === "object" && !Array.isArray(raw.pagar_em) ? raw.pagar_em : {};
    for (const [id, dia] of Object.entries(src).slice(0, 200)) if (/^[\w.:-]{1,80}$/.test(id) && YMD_RE.test(dia || "")) quando[id] = dia;
    out.pagar_em = Object.keys(quando).length ? quando : null;
  }
  if ("alerts" in raw) {
    const a = raw.alerts && typeof raw.alerts === "object" ? raw.alerts : {};
    const late = Number(a.late);
    out.alerts = {
      meds: a.meds !== false,
      late: Number.isInteger(late) && late >= 0 && late <= LATE_MAX ? late : 30,
      // Quem cuida: people (a phone of before 1.54.0 until Home Assistant says whose it is)
      caregivers: [...new Set((Array.isArray(a.caregivers) ? a.caregivers : []).map((t) => (typeof t === "string" ? t.trim().slice(0, 60) : "")).filter(Boolean))].slice(0, 10),
    };
  }
  return out;
}

const merge = (target, changes) => {
  const next = { ...target };
  for (const [k, v] of Object.entries(changes)) {
    if (v === null || v === undefined) delete next[k];
    else next[k] = v;
  }
  return next;
};

const FRACS = [0.25, 0.5, 0.75];

/** One part of a routine: {frac, entry (its points), by, points, at}. */
function cleanPart(v) {
  if (!v || typeof v !== "object" || !FRACS.includes(v.frac) || !Number.isFinite(Date.parse(v.at))) return null;
  return { frac: v.frac, entry: String(v.entry || "").slice(0, 700), by: String(v.by || "").slice(0, 60), points: Math.max(0, Math.min(1000, Math.round(Number(v.points) || 0))), at: v.at };
}

/** What was done of a routine so far: {done (0.25 to 0.75), list: [parts]}; null when nothing (or all). */
export function cleanParts(v) {
  if (!v || typeof v !== "object" || !Array.isArray(v.list)) return null;
  const list = v.list.map(cleanPart).filter(Boolean).slice(0, 3);
  const done = list.reduce((a, p) => a + p.frac, 0);
  const dona = typeof v.de === "string" && v.de ? { de: v.de.slice(0, 600), quem: String(v.quem || "").slice(0, 700) } : {}; // (kinds.js, donaDaParte)
  return list.length && done < 1 ? { done, list, ...dona } : null;
}

const empty = () => ({ version: 1, calendars: {}, app: {}, checks: {}, parts: {}, sent: {}, mirror: {}, ids: {}, kind_cals: [], longe: {}, trocas: [], caminho: [], away_cal: { splits: [], moved: [] }, med_info: {}, estoque: {}, vez: {}, avisar: {}, sair: {}, etiquetas: {}, faxina: { guia: "", contas: {} }, gente: [], score: { entries: [], history: [], rewards: {}, prizes: {}, current: null, log: [], log_seq: 0, mesadas: [], mesada_ate: null } });

/**
 * The saved data, checked field by field. `strict` (imports) also runs the
 * calendar and app settings through the same checks as the screens.
 */
function normalize(raw, strict = false) {
  const out = empty();
  if (!raw || typeof raw !== "object") return out;
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  if (strict) {
    for (const [id, v] of Object.entries(obj(raw.calendars))) {
      if (!CAL_RE.test(id)) continue;
      try {
        const c = merge({}, cleanCalendar(v));
        if (Object.keys(c).length) out.calendars[id] = c;
      } catch (e) {
        /* skip */
      }
    }
    try {
      out.app = merge({}, cleanApp(obj(raw.app)));
    } catch (e) {
      out.app = {};
    }
  } else {
    out.calendars = obj(raw.calendars);
    out.app = obj(raw.app);
  }
  for (const k of ["checks", "sent", "mirror"]) out[k] = obj(raw[k]);
  // 1.232.4: qual lista de tarefas é cada uma no registro do Home Assistant, para o app saber quando uma muda de id
  for (const [k, id] of Object.entries(obj(raw.ids))) if (/^[a-z0-9_]{1,64}$/i.test(k) && TODO_RE.test(id)) out.ids[k] = id;
  // Feito em parte (1.91.0): a routine done 25, 50 or 75%, until the rest is done
  for (const [id, v] of Object.entries(obj(raw.parts))) {
    const p = cleanParts(v);
    if (p) out.parts[id.slice(0, 600)] = p;
  }
  // Modo férias nos calendários (1.59.0): the series paused and the events moved, to bring back
  const ac = obj(raw.away_cal);
  out.away_cal = { splits: Array.isArray(ac.splits) ? ac.splits.filter((x) => x && CAL_RE.test(x.cal || "") && Array.isArray(x.starts)) : [], moved: Array.isArray(ac.moved) ? ac.moved.filter((x) => x && CAL_RE.test(x.cal || "") && x.from && x.to) : [] };
  for (const [k, v] of Object.entries(out.checks)) if (!v || typeof v !== "object" || !Number.isFinite(Date.parse(v.at))) delete out.checks[k];
  out.kind_cals = Array.isArray(raw.kind_cals) ? raw.kind_cals.filter((id) => CAL_RE.test(id)) : [];
  // 1.221.0: os dias das manutenções e das rotinas que voltam depois de feitas (lib/longe.js); sem ele, o app procura de novo
  for (const [id, v] of Object.entries(obj(raw.longe))) {
    if (CAL_RE.test(id) && v && Array.isArray(v.dias)) out.longe[id] = { dias: v.dias.filter((d) => YMD_RE.test(d)), varrido: YMD_RE.test(v.varrido || "") ? v.varrido : "" };
  }
  // 1.222.0: as trocas de evento que ainda não acabaram, e de qual uid veio qual (lib/trocar.js)
  const lista = (v, vale) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === "object" && vale(x));
  out.trocas = lista(raw.trocas, (t) => CAL_RE.test(t.cal || "") && CAL_RE.test(t.para || "") && t.uid && obj(t.antes).start && obj(t.depois).start);
  out.caminho = lista(raw.caminho, (c) => typeof c.de === "string" && typeof c.para === "string");
  // 1.204.0: Informações médicas dos remédios, por "nome|quem" (até MAX_MED_INFO entradas)
  for (const [k, v] of Object.entries(obj(raw.med_info)).slice(0, MAX_MED_INFO)) {
    const s = KEY_RE.test(k) ? cleanSaved(v) : null;
    if (s) out.med_info[k] = s;
  }
  // 1.232.0 (CR-R03): quanto há em casa de cada remédio, pela mesma chave
  for (const [k, v] of Object.entries(obj(raw.estoque)).slice(0, MAX_MED_INFO)) {
    const e = KEY_RE.test(k) ? cleanEstoque(v) : null;
    if (e) out.estoque[k] = e;
  }
  out.avisar = limpaAvisar(raw.avisar); // 1.235.0 (CR-N07): o Avisar antes de cada compromisso (lib/agenda-avisa.js)
  out.faxina = limpaFaxina(raw.faxina); // 1.242.0 (FA-S02): o que o dia da diarista já fez (lib/diarista.js)
  out.sair = limpaAvisar(raw.sair, cleanChegar); // 1.238.0 (CR-N02): quanto antes chegar (lib/hora-de-sair.js)
  out.etiquetas = limpaEtiquetas(raw.etiquetas); // 1.236.0 (CR-N06): a Etiqueta de encostar (lib/etiquetas.js)
  // 1.232.0 (CR-R02): de quem é a vez em cada rotina que reveza (lib/reveza.js)
  for (const [id, v] of Object.entries(obj(raw.vez)).slice(-MAX_VEZ)) {
    const x = limpaVez(v);
    if (x) out.vez[id.slice(0, 600)] = x;
  }
  if (YMD_RE.test(raw.uma_vez || "")) out.uma_vez = raw.uma_vez;
  if (Array.isArray(raw.gente)) out.gente = raw.gente.filter((n) => typeof n === "string" && n.trim()).map((n) => n.trim().slice(0, 60)).slice(-MAX_GENTE);
  const sc = obj(raw.score);
  out.score = {
    entries: Array.isArray(sc.entries) ? sc.entries.filter((e) => e && e.key && Number.isFinite(Date.parse(e.at)) && typeof e.who === "string") : [],
    history: Array.isArray(sc.history) ? sc.history.filter((h) => h && YMD_RE.test(h.key || "")) : [],
    rewards: obj(sc.rewards),
    // a prize for each person: {period key: {"Davi": "Jantar fora", "Aurora": "Massagem"}}
    prizes: Object.fromEntries(
      Object.entries(obj(sc.prizes))
        .filter(([k, v]) => YMD_RE.test(k) && v && typeof v === "object")
        .map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([n, t]) => typeof t === "string" && t.trim()).map(([n, t]) => [String(n).slice(0, 40), t.trim().slice(0, 200)]))])
        .filter(([, v]) => Object.keys(v).length),
    ),
    current: sc.current && YMD_RE.test(sc.current.key || "") ? sc.current : null,
    log: [],
    log_seq: 0,
    // 1.240.0, a mesada: o que ainda não chegou ao GerencIA, e até que dia (sem ele) ela já foi paga
    mesadas: filaLimpa(sc.mesadas),
    mesada_ate: YMD_RE.test(sc.mesada_ate || "") ? sc.mesada_ate : null,
  };
  if (Array.isArray(sc.log)) {
    out.score.log = sc.log.filter((l) => l && Number.isInteger(l.id) && LOG_TYPES.includes(l.type) && Number.isFinite(Date.parse(l.at))).slice(-MAX_LOG);
    out.score.log_seq = Math.max(Number(sc.log_seq) || 0, ...out.score.log.map((l) => l.id));
    // 1.19.0 lines had no key (the × of the Extrato needs it): the entry with the same person, title and time
    for (const l of out.score.log) {
      if (l.key || l.type === "fechou") continue;
      const e = out.score.entries.find((x) => x.who === l.who && x.title === (l.title || "") && Math.abs(Date.parse(x.at) - Date.parse(l.at)) < 3000);
      if (e) l.key = e.key;
    }
  } else {
    // before the Extrato (1.19.0): it starts with the points already on the placar
    out.score.log = [...out.score.entries]
      .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
      .map((e, i) => ({ id: i + 1, at: e.at, type: e.points < 0 ? "perdeu" : "ganhou", key: e.key, who: e.who, points: e.points, title: e.title, kind: e.kind }));
    out.score.log_seq = out.score.log.length;
  }
  return out;
}

export class Store {
  constructor(dir, log) {
    this.file = path.join(dir, "cronologia.json");
    this.versionsDir = path.join(dir, "versoes");
    this.log = log;
    this.timer = null;
    this.lastVersion = 0;
    this.data = empty();
    this.arquivo = new DadosAviso(this.file, log); // o arquivo que não abre, a gravação que falha e o recado na tela
    this.anexos = null; // o lib/arquivos.js: a cópia de antes leva os anexos (1.222.0)
    fs.mkdirSync(dir, { recursive: true });
    let porque = "";
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, "utf8"));
      if (raw && typeof raw === "object" && !Array.isArray(raw)) this.data = normalize(raw);
      else porque = "não é um arquivo do CronologIA";
    } catch (err) {
      // 1.130.2 (PADROES.md, «De início, o básico»): sem o arquivo, é uma instalação nova (o server.js desliga o aviso
      // dos remédios nela; uma casa que já usava, com o arquivo, fica como estava)
      if (err.code === "ENOENT") this.nova = true;
      else porque = err.message;
    }
    // O arquivo que não abre fica guardado ao lado, e o app abre com a versão anterior mais nova que abre; sem nenhuma,
    // vazio e sem gravar nada por cima. Antes, a próxima gravação punha a casa vazia no lugar dele e, em meia hora, das
    // 3 versões também.
    if (porque) {
      const v = this._lastGoodVersion();
      if (v) this.data = v.data;
      if (this.arquivo.estragou(porque, v)) this.flush({ version: false });
    }
    this._umaVez();
    this.prune();
  }

  /**
   * 1.232.4: a rotina «Só uma vez» por fazer continua no Agora, a que acaba deste dia em diante (umaVezPassadas). Ao atualizar, são 7
   * dias: voltavam de uma vez as de dois meses que ninguém marcou. Sem nenhuma marca (uma instalação nova ou o Começar do zero), as de
   * hoje: voltavam também as já feitas.
   */
  _umaVez() {
    const d = new Date();
    if (!this.data.uma_vez) this.data.uma_vez = ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (Object.keys(this.data.checks).length ? 7 : 0)));
  }

  /** A versão anterior mais nova (/data/versoes) que abre: {name, data}, ou null. */
  _lastGoodVersion() {
    let nomes = [];
    try {
      nomes = fs.readdirSync(this.versionsDir).filter((f) => /^cronologia-.*\.json$/.test(f)).sort().reverse();
    } catch {
      /* sem versões anteriores */
    }
    for (const name of nomes) {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(this.versionsDir, name), "utf8"));
        if (raw && typeof raw === "object" && raw.app && raw.calendars) return { name, data: normalize(raw) };
      } catch {
        /* esta também não abre: a de antes */
      }
    }
    return null;
  }

  /**
   * 1.222.0: a cópia de antes do Restaurar, do Importar e do Começar do zero, com os anexos. Sem ela (o disco cheio é o caso comum),
   * nada é trocado nem apagado. extra: {events}, os que vão sair dos calendários. nome: a mesma cópia outra vez, com o que a casa
   * marcou enquanto os eventos voltavam. Devolve o nome dela ("": o app não tem dados ainda, ou os dele não abriram).
   */
  copiaDeAntes(reason, extra = null, nome = "") {
    if (this.timer) this.flush({ version: false });
    if (!extra && (this.arquivo.ruim || !fs.existsSync(this.file))) return "";
    const feita = this.version(reason, true, extra || {}, nome || undefined);
    if (!feita && !nome) throw Object.assign(new Error("Não consegui guardar a cópia de antes. Confira se há espaço livre e tente de novo."), { code: "no_copy" });
    return feita || nome;
  }

  /**
   * Swaps everything for `raw` (import, restore), keeping a copy of what was there (copia: the one already made). trocas
   * (1.221.0): the events that came back to the calendars with another uid; their marks and points follow them (lib/series.js).
   */
  replaceAll(raw, reason, extra = null, trocas = null, copia = "") {
    const next = normalize(raw, true);
    delete next.app.de_antes; // restaurou, importou ou começou do zero: não é mais a instalação nova
    // the house that did not open has neither: they come from the file
    if (!this.arquivo.naoAbriu) {
      next.sent = this.data.sent; // alerts already sent today stay sent
      next.mirror = this.data.mirror; // the tasks already in the ResolvIA list stay linked
      next.longe = this.data.longe; // são dos calendários daqui, não do arquivo
    }
    // (as trocas de um arquivo são de outro dia: refazê-las mudaria o calendário de agora; as listas são deste Home Assistant)
    [next.trocas, next.caminho, next.ids] = [this.data.trocas, this.data.caminho, this.data.ids];
    this.copiaDeAntes(reason, extra, copia);
    this.arquivo.trocados();
    this.data = dadosSeguem(next, trocas);
    this._umaVez();
    this.prune();
    this.flush({ version: false });
    return this.data;
  }

  /** 1.221.0: o evento com outro uid: as marcações, os pontos e os avisos dele vão para o novo (segue: outra conta, chave a chave). */
  seguir(trocas, segue) {
    if (!trocas.size) return;
    dadosSeguem(this.data, trocas, segue);
    this.save();
  }

  /**
   * Começar do zero (Mais › Configurações › Dados): the marks (Tomei, Paguei, Feito) and the placar (points,
   * prizes, history, Extrato) go; the calendars, the settings (people, deméritos too), what was sent and what the
   * vacation changed in the calendars (to bring it back) stay. A copy goes to Versões anteriores first.
   */
  resetAll(extra = null) {
    // 1.128.0: the copy of before keeps `extra` too ({events}: the events taken out of the calendars), to bring them back
    return this.replaceAll({ ...this.data, checks: {}, parts: {}, vez: {}, uma_vez: "", score: null }, "antes-de-zerar", extra);
  }

  /**
   * Keeps in /data/versoes the newest MAX_VERSIONS automatic copies and, apart, the newest MAX_VERSIONS of before (the
   * revisão completa de 9/12: the copies made every 10 minutes never push out the one of before Começar do zero). The attachments
   * of a copy (1.222.0) go with it.
   */
  trimVersions() {
    try {
      const todos = fs.readdirSync(this.versionsDir);
      const all = todos.filter((f) => /^cronologia-.*\.json$/.test(f)).sort();
      const auto = all.filter((f) => ((VERSION_RE.exec(f) || [])[3] || "auto") === "auto");
      const antes = all.filter((f) => !auto.includes(f));
      const fica = new Set([auto, antes].flatMap((group) => group.slice(-MAX_VERSIONS)));
      const sai = [...all, ...todos.filter((f) => /^cronologia-.*\.anexos$/.test(f))].filter((f) => !fica.has(f.replace(/anexos$/, "json")));
      for (const old of sai) fs.rmSync(path.join(this.versionsDir, old), { recursive: true, force: true });
    } catch (e) {
      /* no versions yet */
    }
  }

  /** Copies the file as it is now to /data/versoes (at most every 10 min unless forced). */
  version(reason = "auto", force = false, extra = null, name = `cronologia-${stamp()}-${reason}.json`) {
    if (!force && Date.now() - this.lastVersion < VERSION_EVERY) return null;
    // o arquivo que não abre não vira versão (ele já está guardado ao lado e tiraria uma boa das 3); com extra (os eventos),
    // a cópia é do que está aberto: num app reinstalado, sem arquivo, os eventos também precisam dela
    if (!extra && (this.arquivo.ruim || !fs.existsSync(this.file))) return null;
    const full = path.join(this.versionsDir, name);
    const tmp = `${full}.tmp`; // cortada no meio, ela tiraria uma boa das 3
    try {
      fs.mkdirSync(this.versionsDir, { recursive: true });
      if (/^antes-/.test(reason) && this.anexos) this.anexos.copiarPara(full.replace(/json$/, "anexos"));
      if (extra) fs.writeFileSync(tmp, JSON.stringify({ ...this.data, ...extra }), { mode: 0o600 });
      else fs.copyFileSync(this.file, tmp);
      fs.renameSync(tmp, full);
      this.lastVersion = Date.now();
      this.trimVersions();
      return name;
    } catch (err) {
      this.log.warn(`Não consegui guardar uma versão: ${err.message}`);
      tirar(tmp);
      this.trimVersions(); // (os anexos dela saem também)
      return null;
    }
  }

  get prefs() {
    return { calendars: this.data.calendars, app: this.data.app };
  }

  setCalendar(entityId, changes) {
    if (!CAL_RE.test(entityId || "")) fail("Não é um calendário");
    const next = merge(this.data.calendars[entityId] || {}, cleanCalendar(changes));
    if (Object.keys(next).length) this.data.calendars[entityId] = next;
    else delete this.data.calendars[entityId];
    this.save();
    return this.prefs;
  }

  setApp(changes) {
    this.data.app = merge(this.data.app, cleanApp(changes));
    this.save();
    return this.prefs;
  }

  /**
   * 1.232.4: listas de tarefas que mudaram de id no Home Assistant ({"todo.antes": "todo.agora"}): vão junto o Levar para o ResolvIA
   * e as tarefas dele, as listas fora da Agora, de quem é cada uma, e os pontos, para o Desfazer. true quando algo mudou.
   */
  renameLists(troca) {
    let mudou = false;
    const novo = (id) => {
      if (!Object.hasOwn(troca, id) || troca[id] === id) return id;
      mudou = true;
      return troca[id];
    };
    const { app, mirror, score, ids } = this.data;
    this.data.ids = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, novo(id)]));
    if (app.mirror) app.mirror = { ...app.mirror, maint_list: novo(app.mirror.maint_list), routine_list: novo(app.mirror.routine_list) };
    if (app.todo_hidden) app.todo_hidden = [...new Set(app.todo_hidden.map(novo))];
    if (app.todo_owner) app.todo_owner = Object.fromEntries(Object.entries(app.todo_owner).map(([id, quem]) => [novo(id), quem]));
    for (const r of Object.values(mirror)) r.list = novo(r.list);
    for (const e of [...score.entries, ...score.log]) if (e.key) e.key = e.key.replace(/^(resolvia\|)([^|]+)/, (tudo, de, id) => de + novo(id));
    if (mudou) this.save();
    return mudou;
  }

  /** 1.232.4: as listas de agora, pelo id do registro ({id: "todo.x"}); a que saiu fica, até outra ter o nome dela. */
  setIds(ids) {
    const agora = new Set(Object.values(ids));
    const next = { ...Object.fromEntries(Object.entries(this.data.ids).filter(([k, id]) => !(k in ids) && !agora.has(id))), ...ids };
    if (JSON.stringify(next) === JSON.stringify(this.data.ids)) return;
    this.data.ids = next;
    this.save();
  }

  /** 1.230.0: alguma marcação guardada, de agora ou de antes: um Feito, um Pular, uma parte, pontos ou um período fechado. */
  temMarcas() {
    const { checks, parts, score } = this.data;
    return Object.keys(checks).length + Object.keys(parts).length + score.entries.length + score.log.length + score.history.length > 0;
  }

  /** 1.230.0: nada da casa guardado aqui: nenhuma marcação, nenhuma pessoa e nenhum calendário com nome, cor ou escondido. */
  vazia() {
    return !this.temMarcas() && !Object.keys(this.data.app.people || {}).length && !Object.keys(this.data.calendars).length;
  }

  /** Doses taken, chores done, bills paid: {key: {at, by, kind}}. */
  setCheck(key, value) {
    if (typeof key !== "string" || !key || key.length > 600) fail("item inválido");
    if (value) {
      const c = { at: value.at || new Date().toISOString(), by: String(value.by || "").slice(0, 60), kind: String(value.kind || "").slice(0, 20) };
      // 1.232.5: feita no ResolvIA com este app fechado: at é quando foi feita, e visto, quando chegou aqui
      if (Number.isFinite(Date.parse(value.visto))) c.visto = String(value.visto).slice(0, 40);
      // Pular: not done this time (no points)
      if (value.skipped) c.skipped = true;
      // a routine that comes back N days after done: where the event was before "Feito" (for Desfazer)
      const m = value.moved;
      if (m && typeof m === "object") {
        c.moved = { cal: String(m.cal || "").slice(0, 200), uid: String(m.uid || "").slice(0, 300), start: String(m.start || "").slice(0, 40), end: String(m.end || "").slice(0, 40), day: String(m.day || "").slice(0, 10) };
        // the name: the calendar keeps showing it, done, on the day it was done (the event is on its next date)
        if (m.summary) c.moved.summary = String(m.summary).slice(0, 200);
        // recreated: moved by creating a new event and deleting the old one (calendars that can't change events)
        if (m.recreated) c.moved.recreated = true;
        // 1.222.0: o uid é o do evento novo; e os cômodos e os equipamentos dele, para o achado pelo nome não ser o de outro lugar
        if (m.certo) c.moved.certo = true;
        if (typeof m.onde === "string") c.moved.onde = m.onde.slice(0, 600);
        // 1.220.1: the date it went to and whose it is (to find the one created again); the day it was due, when the calendar
        // had left it on the day it was done; a copy left behind, that only left the calendar
        if (m.next) c.moved.next = String(m.next).slice(0, 10);
        if (typeof m.who === "string") c.moved.who = m.who.slice(0, 60);
        if (m.due) c.moved.due = String(m.due).slice(0, 10);
        if (m.copy) c.moved.copy = true;
      }
      // Feito em parte (1.91.0): this part ({frac, entry, id}); parts: what was done before the rest (for Desfazer)
      const pt = value.part;
      if (pt && typeof pt === "object" && FRACS.includes(pt.frac)) c.part = { frac: pt.frac, entry: String(pt.entry || "").slice(0, 700), id: String(pt.id || "").slice(0, 600) };
      const ps = cleanParts(value.parts);
      if (ps) c.parts = { ...ps, id: String(value.parts.id || "").slice(0, 600) };
      // Concluir com uma parte (1.96.0): done with only 25, 50 or 75% (no rest for the next day)
      if (FRACS.includes(value.frac)) c.frac = value.frac;
      // 1.232.0: o que a dose tirou do que há em casa ({chave, n}), para o Desfazer devolver
      const t = value.tirou;
      if (t && KEY_RE.test(t.chave || "") && Number(t.n) > 0) c.tirou = { chave: t.chave, n: Number(t.n) };
      // 1.232.0: de quem era a vez nesta rotina ({nome, i}), para o Desfazer devolver
      const vez = limpaVez(value.vez);
      if (vez) c.vez = { nome: vez.nome, i: vez.i };
      this.data.checks[key] = c;
    }
    else delete this.data.checks[key];
    this.save();
  }

  /** 1.220.1: a mark under another key, with its points and their lines in the Extrato (home.js, soltaMarca). */
  mudaChave(de, para) {
    const c = this.data.checks[de];
    if (!c || para.length > 600) return;
    delete this.data.checks[de];
    this.data.checks[para] = c;
    const sc = this.data.score;
    for (const e of [...sc.entries, ...sc.log]) if (e.key === de || String(e.key || "").startsWith(`${de}|+`)) e.key = `${para}${e.key.slice(de.length)}`;
    this.save();
  }

  /** Feito em parte (1.91.0): what was done of a routine so far, by its id (null: nothing more to do). Old ones go. */
  setParts(id, value) {
    if (typeof id !== "string" || !id || id.length > 600) fail("item inválido");
    const p = cleanParts(value);
    if (p && deOutra(this.data.parts[id], p)) id = p.de; // 1.222.0 (o Desfazer): o lugar do nome já é de outra rotina
    if (p) this.data.parts[id] = p;
    else delete this.data.parts[id];
    // a part nobody finished in 30 days is forgotten
    const old = Date.now() - 30 * 86400000;
    for (const [k, v] of Object.entries(this.data.parts)) if (Date.parse(v.list[v.list.length - 1].at) < old) delete this.data.parts[k];
    this.save();
  }

  /** 1.232.0: de quem é a vez numa rotina que reveza ({nome, i, rotina}; lib/reveza.js). As mexidas há mais tempo saem. */
  setVez(id, value) {
    if (typeof id !== "string" || !id || id.length > 600) fail("item inválido");
    const { vez } = this.data;
    const v = limpaVez(value && { ...value, em: new Date().toISOString() });
    delete vez[id];
    if (v) vez[id] = v;
    for (const velha of Object.keys(vez).slice(0, -MAX_VEZ)) delete vez[velha];
    this.save();
  }

  /** 1.232.0: guarda quem é da casa hoje e diz quem já foi e não é mais (sai da ordem de quem se reveza; lib/reveza.js). */
  conhece(nomes) {
    const [hoje, antes] = [nomes, this.data.gente].map((l) => new Set(l.map(foldText)));
    const novos = nomes.filter((n) => !antes.has(foldText(n)));
    if (novos.length) {
      this.data.gente = [...this.data.gente, ...novos].slice(-MAX_GENTE);
      this.save();
    }
    return this.data.gente.filter((n) => !hoje.has(foldText(n)));
  }

  /** Phone alerts already sent for an occurrence (so a restart does not send them again). */
  markSent(key, stage, targets) {
    const s = this.data.sent[key] || (this.data.sent[key] = { targets: [] });
    s[stage] = new Date().toISOString();
    s.targets = [...new Set([...(s.targets || []), ...targets])];
    this.save();
  }

  addKindCalendar(id) {
    if (!CAL_RE.test(id || "") || this.data.kind_cals.includes(id)) return false;
    this.data.kind_cals.push(id);
    this.save();
    return true;
  }

  /** 1.204.0: Informações médicas guardadas (por chave "nome|quem"). */
  allMedInfo() {
    return { ...(this.data.med_info || {}) };
  }

  getMedInfo(key) {
    return (this.data.med_info && this.data.med_info[key]) || null;
  }

  setMedInfo(key, value) {
    if (typeof key !== "string" || !KEY_RE.test(key)) fail("remédio inválido");
    const s = cleanSaved(value);
    if (!s) fail("informações médicas inválidas");
    const map = this.data.med_info || (this.data.med_info = {});
    map[key] = s;
    const keys = Object.keys(map);
    if (keys.length > MAX_MED_INFO) {
      keys.sort((a, b) => Date.parse(map[a].em || 0) - Date.parse(map[b].em || 0));
      for (const old of keys.slice(0, keys.length - MAX_MED_INFO)) delete map[old];
    }
    this.save();
    return s;
  }

  deleteMedInfo(key) {
    if (typeof key !== "string" || !this.data.med_info || !(key in this.data.med_info)) return false;
    delete this.data.med_info[key];
    this.save();
    return true;
  }

  // ---------------------------------------------------------------- Quanto resta do remédio (1.232.0, CR-R03; lib/estoque.js)

  allEstoque() {
    return this.data.estoque;
  }

  /** Quanto há em casa de um remédio ({nome, quem, tem, sai}); null: parar de contar. */
  setEstoque(key, value) {
    if (typeof key !== "string" || !KEY_RE.test(key)) fail("remédio inválido");
    const map = this.data.estoque;
    const e = value ? cleanEstoque({ ...value, em: new Date().toISOString() }) : null;
    if (value && !e) fail("Escreva quantos há em casa, só o número.");
    delete map[key];
    if (e) map[key] = e;
    for (const velho of Object.keys(map).sort((a, b) => Date.parse(map[a].em) - Date.parse(map[b].em)).slice(0, -MAX_MED_INFO)) delete map[velho];
    this.save();
    return e;
  }

  /** Uma dose sai: o que saiu mesmo, para a marca ({chave, n}); null se a pessoa não conta este remédio ou se não havia mais. */
  tiraEstoque(key, n) {
    const e = this.data.estoque[key];
    if (!e) return null;
    const r = tira(e.tem, n);
    this.data.estoque[key] = { ...e, tem: r.tem };
    this.save();
    return r.saiu > 0 ? { chave: key, n: r.saiu } : null;
  }

  /** O Comprei mais, e o que o Desfazer devolve. */
  somaEstoque(key, n) {
    const e = this.data.estoque[key];
    if (!e) return null;
    this.data.estoque[key] = { ...e, tem: soma(e.tem, n), em: new Date().toISOString() };
    this.save();
    return this.data.estoque[key];
  }

  /** O remédio mudou de nome ou de pessoa: o que há em casa vai junto, e as marcas passam a devolver para a chave nova. */
  mudaEstoque(de, para, nome, quem) {
    const { estoque, checks } = this.data;
    if (!estoque[de] || de === para) return;
    if (!estoque[para]) estoque[para] = { ...estoque[de], nome, quem };
    delete estoque[de];
    for (const c of Object.values(checks)) if (c.tirou && c.tirou.chave === de) c.tirou = { ...c.tirou, chave: para };
    this.save();
  }

  // ---------------------------------------------------------------- Recompensas

  /**
   * A point entry {key, at, who, points, title, kind}; the same key replaces the old one.
   * Every change goes to the Extrato: new points, points that went to someone else, a
   * different value. `why` "voltou" is Desfazer of a removal.
   */
  addPoints(entry, why = "") {
    const sc = this.data.score;
    const old = sc.entries.find((e) => e.key === entry.key);
    const e = { key: String(entry.key).slice(0, 600), at: entry.at || new Date().toISOString(), who: String(entry.who).slice(0, 40), points: Math.max(-1000, Math.min(1000, Math.round(Number(entry.points) || 0))), title: String(entry.title || "").slice(0, 120), kind: String(entry.kind || "").slice(0, 20) };
    sc.entries = sc.entries.filter((x) => x.key !== entry.key);
    sc.entries.push(e);
    const base = { key: e.key, who: e.who, title: e.title, kind: e.kind };
    if (!old) this.logPoints({ ...base, type: why === "voltou" ? "voltou" : e.points < 0 ? "perdeu" : "ganhou", points: e.points });
    else if (old.who !== e.who) this.logPoints({ ...base, type: "trocou", from: old.who, points: e.points });
    else if (old.points !== e.points) this.logPoints({ ...base, type: "ajuste", points: e.points - old.points });
    this.save();
  }

  /** `why`: "tirou" (the × in Recompensas) or "desmarcou" (unchecked, reopened, undone). */
  removePoints(key, why = "desmarcou") {
    const sc = this.data.score;
    const old = sc.entries.find((e) => e.key === key);
    // 1.144.0: a done by Todos also gave the points to the others ("key|+N"): they go with it
    const extras = this.removeExtras(key, why);
    if (!old) return extras;
    sc.entries = sc.entries.filter((e) => e.key !== key);
    this.logPoints({ type: why === "tirou" ? "tirou" : "desmarcou", key: old.key, who: old.who, points: -old.points, title: old.title, kind: old.kind });
    this.save();
    return true;
  }

  /** 1.144.0: the points the others got from a done by Todos ("key|+N"), out; true when there were any. */
  removeExtras(key, why = "desmarcou") {
    const sc = this.data.score;
    const extra = sc.entries.filter((e) => e.key.startsWith(`${key}|+`));
    if (!extra.length) return false;
    sc.entries = sc.entries.filter((e) => !e.key.startsWith(`${key}|+`));
    for (const e of extra) this.logPoints({ type: why === "tirou" ? "tirou" : "desmarcou", key: e.key, who: e.who, points: -e.points, title: e.title, kind: e.kind });
    this.save();
    return true;
  }

  /** One line of the Extrato, with who did it (the person of the app, ResolvIA, an automation). */
  logPoints(rec) {
    const sc = this.data.score;
    const a = actor();
    sc.log_seq = (sc.log_seq || 0) + 1;
    sc.log.push({ id: sc.log_seq, at: new Date().toISOString(), ...rec, ...(a.by ? { by: a.by } : {}), ...(a.via ? { via: a.via } : {}) });
    if (sc.log.length > MAX_LOG) sc.log = sc.log.slice(-MAX_LOG);
  }

  /**
   * Extrato of a period: its lines (from `from` to before `to`, in ms) before `beforeId`,
   * newest first. The close of a period is in the Histórico, not here.
   */
  logPage(beforeId, limit = 40, from = 0, to = Infinity) {
    const out = [];
    const log = this.data.score.log;
    for (let i = log.length - 1; i >= 0 && out.length < limit; i--) {
      const l = log[i];
      const t = Date.parse(l.at);
      if (t < from) break;
      if (l.type === "fechou" || t >= to || (beforeId && l.id >= beforeId)) continue;
      out.push(l);
    }
    return out;
  }

  /** How many lines the Extrato of that period has. */
  logCount(from = 0, to = Infinity) {
    let n = 0;
    for (const l of this.data.score.log) {
      const t = Date.parse(l.at);
      if (l.type !== "fechou" && t >= from && t < to) n++;
    }
    return n;
  }

  pointsByKey(key) {
    return this.data.score.entries.find((e) => e.key === key) || null;
  }

  /**
   * The prizes of a period at once: `shared` for whoever wins, or `per`
   * {person: prize} (the winner gets theirs; a person without one gets the
   * shared one). The history follows when the period is already closed.
   */
  setPrizes(periodKey, shared, per) {
    if (!YMD_RE.test(periodKey || "")) fail("Período inválido");
    const sc = this.data.score;
    const t = String(shared || "").trim().slice(0, 200);
    if (t) sc.rewards[periodKey] = t;
    else delete sc.rewards[periodKey];
    const map = {};
    for (const [name, text] of Object.entries(per && typeof per === "object" ? per : {}).slice(0, 10)) {
      const n = String(name).trim().slice(0, 40);
      const v = String(text || "").trim().slice(0, 200);
      if (n && v) map[n] = v;
    }
    if (Object.keys(map).length) sc.prizes[periodKey] = map;
    else delete sc.prizes[periodKey];
    for (const h of sc.history) if (h.key === periodKey) h.reward = (h.winner && map[h.winner]) || t;
    this.save();
  }

  /** What `who` wins if they win the period (their own prize, else the shared one). */
  prizeOf(periodKey, who) {
    const sc = this.data.score;
    return (who && sc.prizes[periodKey] && sc.prizes[periodKey][who]) || sc.rewards[periodKey] || "";
  }

  setReward(periodKey, text) {
    if (!YMD_RE.test(periodKey || "")) fail("Período inválido");
    const t = String(text || "").trim().slice(0, 200);
    if (t) this.data.score.rewards[periodKey] = t;
    else delete this.data.score.rewards[periodKey];
    for (const h of this.data.score.history) if (h.key === periodKey) h.reward = t;
    this.save();
  }

  setDelivered(periodKey, delivered) {
    const h = this.data.score.history.find((x) => x.key === periodKey);
    if (!h) fail("Período não encontrado");
    h.delivered = !!delivered;
    this.save();
  }

  /** Closes a period: its result goes to the history (newest first). */
  closePeriod(record, next) {
    const sc = this.data.score;
    sc.history = [record, ...sc.history.filter((h) => h.key !== record.key)].slice(0, 104);
    sc.current = next;
    this.logPoints({ type: "fechou", period: { start: record.start, end: record.end }, totals: record.totals, winner: record.winner || "", reward: record.reward || "", points: 0 });
    this.save();
  }

  setCurrentPeriod(p) {
    this.data.score.current = p;
    this.save();
  }

  /** 1.240.0, a mesada (lib/mesada.js): o período pago até o dia ate, e o que vai para o cofrinho no GerencIA. */
  guardarMesadas(novas, ate) {
    const sc = this.data.score;
    sc.mesadas = filaLimpa([...sc.mesadas.filter((m) => !novas.some((n) => n.ref === m.ref)), ...novas]);
    if (!sc.mesada_ate || ate > sc.mesada_ate) sc.mesada_ate = ate;
    this.save();
  }

  mesadaFoi(ref) {
    const sc = this.data.score;
    sc.mesadas = sc.mesadas.filter((m) => m.ref !== ref);
    this.save();
  }

  prune() {
    const now = Date.now();
    const sc = this.data.score;
    sc.entries = sc.entries.filter((e) => now - Date.parse(e.at) < KEEP_POINTS_DAYS * 86400000);
    sc.log = sc.log.filter((l) => now - Date.parse(l.at) < KEEP_POINTS_DAYS * 86400000);
    const oldest = new Date(now - 2 * 365 * 86400000).toISOString().slice(0, 10);
    for (const k of Object.keys(sc.rewards)) if (k < oldest) delete sc.rewards[k];
    for (const k of Object.keys(sc.prizes)) if (k < oldest) delete sc.prizes[k];
    // 1.232.4: feita (ou paga) antes do dia, conta do dia dela, que está no fim da chave: sem a marca, ela voltava por fazer quando o dia chegava
    const quando = (k, v) => Math.max(Date.parse(v && v.at), msDaVez(k.slice(k.lastIndexOf("|") + 1)) || 0);
    for (const [k, v] of Object.entries(this.data.checks)) if (!(now - quando(k, v) < KEEP_CHECKS_DAYS * 86400000)) delete this.data.checks[k];
    for (const [k, v] of Object.entries(this.data.sent)) {
      const last = Math.max(...["on", "late", "snoozed", "snooze_until", "mudou", "antes"].map((s) => Date.parse(v && v[s]) || 0));
      if (now - last > 3 * 86400000) delete this.data.sent[k];
    }
  }

  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 400);
  }

  flush({ version = true } = {}) {
    clearTimeout(this.timer);
    this.timer = null;
    if (version && !this.arquivo.falha) this.version("auto");
    // não gravou (o disco cheio): a tela diz, e o app tenta de novo; as versões boas ficam como estão até lá
    if (this.arquivo.gravar(JSON.stringify(this.data, null, 1)) || this.arquivo.naoAbriu) return;
    this.timer = setTimeout(() => this.flush(), TENTAR_DE_NOVO);
    if (this.timer.unref) this.timer.unref();
  }
}
