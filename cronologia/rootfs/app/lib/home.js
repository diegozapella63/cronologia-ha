// "Casa": the models (remédio, conta, rotina, manutenção) seen from the server.
// - Follows the calendars that have model events (live subscription, about
//   200 days back and 800 ahead) and builds what the Agora screen shows:
//   today's doses, today's chores, bills, maintenance.
// - Sends the phone alerts for doses (at the time, again when late) and takes
//   the "Tomei" / "Adiar 15 min" buttons of those alerts.
// - Publishes sensors in Home Assistant and takes the event cronologia_feito
//   (from automations and NFC tags).
import crypto from "node:crypto";
import os from "node:os";
import { rotinasEsquecidas } from "./esquecidas.js";
import { parseKind, occurrenceKey, partIdOf, partsRest, maintDone, maintSkip, skipNext, toTomorrow, foldText, formatMoney, buildIndex, buildDescription, isoWithOffset, awayOn, ymdOf, cleanAway, afterStuck, afterCopies, movedTo, addEvery, everyLabel, ondeDe, recriadaDe, outraVez, donaDaParte, umaVezPassadas } from "./kinds.js";
import { toHAEvent } from "./events.js";
import { scoreSettings, periodOf, tally, winnerOf } from "./score.js";
import { Mesada } from "./mesada.js";
import { asActor } from "./actor.js";
import { appTitle, trackerDevices, trackerPhones } from "./phones.js";
import { calendariosComCor, coresDasPessoas } from "./cores.js";
import { Longe } from "./longe.js";
import { Trocas } from "./trocar.js";
import { AgendaAvisa } from "./agenda-avisa.js";
import { HoraDeSair } from "./hora-de-sair.js";
import { Diarista } from "./diarista.js";
import { Etiquetas } from "./etiquetas.js";
import { Tempo } from "./tempo.js";
import { medKey } from "./medinfo.js";
import { estoqueDaCasa, saiDaDose } from "./estoque.js";
import { diaDe } from "./series.js";
import { taskKey } from "./todos.js";
import { revezam, turnosDe, idDaVez, depoisDe, aVez, vezNoDia, dizQuem, dizQuemFaz } from "./reveza.js";

// Every alert says which app sent it (on the phone they all arrive as Home Assistant), as in every app of the family:
// the name of the app in front of the title ("CronologIA · 💊 Cálcio") and the icon of the app (the small one, on
// Android). Clearing an alert (clear_notification) has no title.
const APP_ICON = "mdi:calendar-clock";
export const ofApp = (sd) => (sd.message === "clear_notification" ? sd : { ...sd, title: appTitle("CronologIA", sd.title), data: { notification_icon: APP_ICON, ...(sd.data || {}) } });

const DAY = 86400000;
const BACK_DAYS = 200;
// what Sensores no Home Assistant creates (and removes when turned off)
// (1.78.0: férias and the routines still to do today too; the next appointment is in lib/proximo.js)
const SENSORS = ["sensor.cronologia_remedios_hoje", "binary_sensor.cronologia_remedio_atrasado", "sensor.cronologia_manutencoes_vencidas", "sensor.cronologia_placar", "binary_sensor.cronologia_ferias", "sensor.cronologia_rotinas_pendentes", "sensor.cronologia_proximo_remedio", "sensor.cronologia_rotinas_atrasadas", "sensor.cronologia_proxima_manutencao"];
const PERIODO = { manha: "Manhã", tarde: "Tarde", noite: "Noite" };
const AHEAD_DAYS = 800;
const SNOOZE_MIN = 15;
const HORA = 3600000;
const ESPELHO = /^espelho\|(todo\.[a-z0-9_]+)\|([^|]{1,300})$/; // os pontos de uma tarefa levada para a lista do ResolvIA
const F = { CREATE: 1, DELETE: 2, UPDATE: 4 };
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const msOf = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(...s.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0))).getTime() : Date.parse(s));
const hm = (ms) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
/** «45 min», «1 h», «2 h 30 min»: há quanto tempo a dose espera. */
const haQuanto = (ms) => {
  const n = Math.max(1, Math.floor(ms / 60000));
  return n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}`;
};
const hashOf = (key) => crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
const coded = (code, message) => Object.assign(new Error(message), { code });

/** Address of this app in Home Assistant, for the alert's "open" and Opções › Atalho no celular: /app/<slug> since HA
 * 2026.2 (the old /hassio/ingress/<slug> now opens the default dashboard). Hostname a1b2c3d4-cronologia -> slug
 * a1b2c3d4_cronologia (CRONOLOGIA_HOST takes the place of the hostname in the tests); outside Home Assistant, null. */
export function ingressUrl(h = process.env.CRONOLOGIA_HOST || os.hostname()) {
  return /^[a-z0-9]+-cronologia$/.test(h) ? `/app/${h.replace("-", "_")}` : null;
}

/** The app opened on Recompensas (the app reads ?aba= on the page around it). */
function rewardsUrl() {
  const u = ingressUrl();
  return u ? `${u}?aba=recompensas` : null;
}

/** Feito em parte (1.91.0) and Concluir com uma parte (1.96.0): 25, 50 or 75%. */
export const FRACS = [0.25, 0.5, 0.75];
// 1.144.0 (o dono: "teria que ter um TODOS, pois os dois pontuaram"): quem fez "*" (ou "todos"): cada pessoa do placar
// ganha os pontos inteiros (a primeira na chave do feito; as outras na chave com "|+N", que o Desfazer tira junto)
export const TODOS = "*";
const ehTodos = (who) => who === TODOS || foldText(who || "") === "todos";

/** Concluir com uma parte (1.96.0): that part of the points of a routine. */
const fracPoints = (points, frac) => (points > 0 ? Math.round(points * frac) : 0);


export class Home {
  constructor({ ha, store, log, rest, token, calState, calReg, gerencia, odisseia, todos, onChange, pausaLonge }) {
    this.ha = ha;
    this.store = store;
    this.log = log;
    this.rest = rest;
    this.token = token;
    this.calState = calState; // id -> HA state (features, name)
    this.calReg = calReg || (() => ({})); // 1.213.0: id -> {platform} (the registry), for the order of the calendars
    this.gerencia = gerencia;
    this.odisseia = odisseia || { state: null };
    this.todos = todos;
    this.onChange = onChange;
    this.abriu = Date.now(); // 1.232.5 (faltaChegar)
    this.mesada = new Mesada({ store, log, gerencia }); // 1.240.0: os pontos que viram dinheiro no cofrinho do GerencIA
    this.tracked = new Map(); // cal -> {sub, events, day, poll}
    // 1.221.0: a manutenção e a rotina que volta depois de feita fora dos dias que o app acompanha
    this.longe = new Longe({ store, log, pausa: pausaLonge, ler: (cal, de, ate) => this.fetchRange(cal, de.toISOString(), ate.toISOString()), mudou: () => this.changed() });
    // 1.222.0: o evento que troca de uid (lib/trocar.js); o server.js dá a leitura do Home Assistant (casa) e os anexos (mover)
    this.trocas = new Trocas({ store, log, home: this, casa: () => ({ ler: async (id) => this.eventosDe(id), pode: (id) => this.features(id), mandar: (msg) => this.ha.send(msg), espera: async () => {}, log }) });
    // 1.235.0 (CR-N07): o Avisar antes dos compromissos e o aviso de quando outra pessoa muda; o server.js dá o achar
    this.agenda = new AgendaAvisa({
      store, log, home: this, url: ingressUrl,
      achar: async () => Promise.reject(new Error("não achei no calendário")),
      mandar: (celular, aviso) => this.ha.send({ type: "call_service", domain: "notify", service: celular, service_data: ofApp(aviso) }),
    });
    // 1.238.0 (CR-N02): a hora de sair para um compromisso com Local; o server.js dá as rotas, os voos e o achar
    this.sair = new HoraDeSair({ store, log, home: this, url: ingressUrl, achar: this.agenda.achar, mandar: this.agenda.mandar });
    // 1.242.0 (FA-S02): o dia da diarista; o server.js dá os produtos de limpeza do EconomIA
    this.diarista = new Diarista({ store, log, home: this, gerencia, agenda: this.agenda });
    // 1.236.0 (CR-N06): a Etiqueta de encostar das rotinas e dos remédios
    this.etiquetas = new Etiquetas({ store, log, home: this, mandar: (celular, aviso) => this.ha.send({ type: "call_service", domain: "notify", service: celular, service_data: ofApp(aviso) }) });
    // 1.237.0 (CR-N04): a chuva nos compromissos e os avisos do INMET
    this.tempo = new Tempo({ store, log, home: this });
    this.persons = new Map(); // person.x -> {id, name, trackers}
    this.targets = new Set(); // mobile_app_x
    this.trackerDevices = null; // device_tracker.x -> {name, mobile}: from the registries (null: by the id)
    this.byHash = new Map(); // alert hash -> occurrence
    this.undo = new Map(); // cal|uid -> previous event (maintenance)
    this.voltaram = new Map(); // key -> the routine a Desfazer created again (1.220.1), for its Refazer
    this.index = null;
    this.lastTest = null; // {person, action, at}: a button tapped on the test alert
    this.testNames = new Map(); // phone of a test alert -> the person it was for
    this.indexJson = "";
    this.sensorsJson = "";
    this.sensorsAt = 0;
    this.timer = null;
    this.dirty = null;
    this.correria = null; // () => {ultimo}: Mais › Configurações › Integrações › CorrerIA (the server sets it)
    this.noites = null; // 1.232.0: a noite de cada pessoa, do Google Health (lib/sono.js; o server.js dá)
    this.recados = null; // 1.232.4: o que este app e o ResolvIA mandam um ao outro (lib/recados.js; o server.js dá)
  }

  // ---------------------------------------------------------------- start

  start() {
    this.ha.subscribe({ type: "subscribe_events", event_type: "mobile_app_notification_action" }, (ev) => this.onAction(ev && ev.data));
    this.ha.subscribe({ type: "subscribe_events", event_type: "tag_scanned" }, (ev) => this.etiquetas.lida(ev));
    // the Extrato says where these came from
    this.ha.subscribe({ type: "subscribe_events", event_type: "cronologia_feito" }, (ev) => asActor({ by: this.participant(String((ev && ev.data && ev.data.quem) || "")), via: "Automação" }, () => this.onFeito(ev && ev.data, ev && ev.context)));
    this.ha.subscribe({ type: "subscribe_events", event_type: "cronologia_pontos" }, (ev) => (this.recados ? this.recados.chegou("cronologia_pontos", ev && ev.data) : this.doResolvia(ev && ev.data)));
    this.ha.subscribe({ type: "subscribe_events", event_type: "cronologia_demerito" }, (ev) => asActor({ via: "Automação" }, () => this.onDemerit(ev && ev.data)));
    this.ha.on("ready", () => {
      if (this.recados) this.recados.conferir(); // antes do tick, que fecha o período do placar
      this.loadPeople().catch((err) => this.log.warn(`Pessoas: ${err.message}`));
      for (const id of this.store.data.kind_cals) this.track(id);
      setTimeout(() => this.tick(), 4000);
    });
    this.timer = setInterval(() => this.tick(), 20000);
    setInterval(() => this.discover().catch(() => {}), 6 * 3600 * 1000);
    setInterval(() => this.loadPeople().catch(() => {}), 10 * 60 * 1000);
  }

  /** People (person.*) and the phones that can get alerts (notify.mobile_app_*). */
  async loadPeople() {
    const [states, services] = await Promise.all([this.ha.send({ type: "get_states" }), this.ha.send({ type: "get_services" })]);
    this.persons.clear();
    for (const st of states || []) {
      if (!/^person\.[a-z0-9_]+$/.test(st.entity_id)) continue;
      const a = st.attributes || {};
      this.persons.set(st.entity_id, { id: st.entity_id, name: a.friendly_name || st.entity_id.slice(7), user_id: a.user_id || null, trackers: Array.isArray(a.device_trackers) ? a.device_trackers : [] });
    }
    this.tempo.estados(states);
    this.targets = new Set(Object.keys((services && services.notify) || {}).filter((s) => /^mobile_app_[a-z0-9_]+$/.test(s)));
    // the device of each tracker (its phone is named after the device, not after the tracker)
    this.trackerDevices = await trackerDevices(this.ha);
    this.migratePhones();
    this.changed();
  }

  /**
   * Before 1.54.0 a phone was picked here (each person's, and those of Quem cuida). The apps look at the person,
   * never at a device: a phone picked for someone becomes the person whose phone it is (Quem cuida of that one,
   * or nothing when it was their own), once, with the people of Home Assistant known.
   */
  migratePhones() {
    if (!this.persons.size) return;
    const app = this.store.data.app;
    const a = app.alerts || {};
    const legacy = (v) => /^mobile_app_[a-z0-9_]+$/.test(v || "");
    const care = Array.isArray(a.caregivers) ? a.caregivers : [];
    const people = app.people || {};
    if (!care.some(legacy) && !Object.values(people).some((v) => v && v.notify)) return;
    const owner = (target) => {
      const p = [...this.persons.values()].find((x) => this.ownPhones(x.name).includes(target));
      return p ? p.name : null;
    };
    const names = [];
    for (const c of care) {
      const n = legacy(c) ? owner(c) : c;
      if (n && !names.some((x) => foldText(x) === foldText(n))) names.push(n);
    }
    const next = {};
    for (const [n, v] of Object.entries(people)) {
      const { notify, ...rest } = v || {};
      const who = notify && !this.ownPhones(n).includes(notify) ? owner(notify) : null;
      next[n] = who && foldText(who) !== foldText(n) ? { ...rest, care: who } : rest;
    }
    this.store.setApp({ alerts: { ...a, caregivers: names }, people: next });
    this.log.info("Avisos: os celulares escolhidos viraram as pessoas donas deles");
    if (this.onPrefs) this.onPrefs();
  }

  /** Looks for model events in every calendar (a few days back, two months ahead; 1.222.0: with none known yet, the whole
   * window the app reads, so a manutenção far off is found). */
  async discover() {
    const primeira = !this.tracked.size;
    const from = addDays(new Date(), primeira ? -200 : -3).toISOString();
    const to = addDays(new Date(), primeira ? 800 : 60).toISOString();
    for (const [id, st] of this.calState()) {
      if (this.tracked.has(id) || !st || st.state === "unavailable") continue;
      try {
        const url = `${this.rest}/calendars/${id}?start=${encodeURIComponent(from)}&end=${encodeURIComponent(to)}`;
        const res = await fetch(url, { headers: { authorization: `Bearer ${this.token}` }, signal: AbortSignal.timeout(30000) });
        if (!res.ok) continue;
        const list = await res.json();
        if (!(Array.isArray(list) ? list : []).some((e) => parseKind(e.description))) continue;
        if (this.store.data.app.de_antes === "ver") this.deAntes("tinha");
        this.noteCalendar(id);
      } catch (err) {
        /* calendar offline: try again later */
      }
    }
  }

  /**
   * 1.230.0 (CR-R46): a instalação nova (o server.js guarda "ver") que acha num calendário eventos do app que não foram criados nela
   * é a de uma casa que já usava o app: "tinha", e o Agora oferece restaurar um backup. A primeira marcação, o Agora não, um
   * Restaurar, um Importar ou o Começar do zero encerram (null), e não volta mais.
   */
  deAntes(v) {
    this.store.setApp({ de_antes: v });
    if (this.onPrefs) this.onPrefs();
  }

  /** Antes de gravar um remédio, uma rotina, uma conta ou uma manutenção daqui: esta casa nova começou agora, não é uma de antes. */
  comecouAqui() {
    if (this.store.data.app.de_antes === "ver") this.deAntes(null);
  }

  /** A model event was saved in this calendar: follow it from now on. */
  noteCalendar(id) {
    if (this.store.addKindCalendar(id)) this.log.info(`Modelos encontrados em ${id}`);
    if (!this.tracked.has(id)) this.track(id);
  }

  track(id) {
    const old = this.tracked.get(id);
    if (old && old.sub) old.sub.unsubscribe();
    if (old && old.poll) clearInterval(old.poll);
    const today = startOfDay(new Date());
    // lido (1.193.0): o calendário já veio do Home Assistant (a faxina dos anexos só olha os lidos)
    const t = { sub: null, poll: null, events: (old && old.events) || [], day: ymd(today), lido: !!(old && old.lido) };
    this.tracked.set(id, t);
    const start = addDays(today, -BACK_DAYS).toISOString();
    const end = addDays(today, AHEAD_DAYS).toISOString();
    t.sub = this.ha.subscribe(
      { type: "calendar/event/subscribe", entity_id: id, start, end },
      (ev) => this.chegou(id, t, (ev && ev.events) || []),
      (err) => {
        // Older Home Assistant (no live subscription): read every 2 minutes.
        if (err && err.code === "unknown_command" && !t.poll) {
          const read = () => this.fetchRange(id, start, end).then((evs) => this.chegou(id, t, evs)).catch(() => {});
          read();
          t.poll = setInterval(read, 120000);
        }
      },
    );
  }

  /**
   * Os eventos da janela de um calendário (t: como ele está no tracked). A lista muda já; na primeira leitura, espera até 8
   * segundos pelos de fora da janela, para a manutenção de longe não sumir e voltar.
   */
  chegou(id, t, events) {
    if (this.tracked.get(id) !== t) return null; // a leitura do dia de antes, que chegou depois da de hoje
    const antes = t.events;
    t.events = events;
    if (this.store.data.trocas.length && this.ha.ready) this.trocas.terminar(true); // o evento novo que faltava aparecer
    const hoje = new Date(msOf(t.day));
    const longe = this.longe.chegou(id, { de: ymd(addDays(hoje, -BACK_DAYS)), ate: ymd(addDays(hoje, AHEAD_DAYS)), antes, eventos: events });
    if (t.lido) return this.changed();
    let relogio;
    const demorou = new Promise((r) => (relogio = setTimeout(r, 8000)));
    return Promise.race([longe, demorou]).then(() => {
      clearTimeout(relogio);
      t.lido = true;
      this.changed();
    });
  }

  /** Os eventos de um calendário que o app acompanha: os da janela e, de fora dela, as que esperam o Feito (lib/longe.js). */
  eventosDe(id) {
    const { events } = this.tracked.get(id) || { events: [] };
    const longe = this.longe.eventos(id);
    if (!longe.length) return events;
    const uids = new Set(longe.map((e) => e.uid));
    return [...events.filter((e) => e.rrule || !uids.has(e.uid)), ...longe];
  }

  /** O calendário já foi lido, ou não existe mais: o que não está na lista saiu mesmo. */
  leu(id) {
    const estados = this.calState();
    return !!(this.tracked.get(id) || {}).lido || (estados.size > 0 && !estados.has(id));
  }

  async fetchRange(id, start, end) {
    const url = `${this.rest}/calendars/${id}?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
    const res = await fetch(url, { headers: { authorization: `Bearer ${this.token}` }, signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const pick = (v) => (v && typeof v === "object" ? v.dateTime || v.date : v);
    return (await res.json()).map((e) => ({ ...e, start: pick(e.start), end: pick(e.end) }));
  }

  /**
   * 1.221.0: os do app que não se repetem, fora do que o backup lê (de `de` a `fim`): a manutenção de 2 em 2 anos, a vencida há
   * mais de um. semResposta (1.222.0): o calendário não respondeu por eles, e a lista pode não estar inteira.
   */
  async maisLonge(id, de, fim, semResposta = () => {}) {
    if (!(await this.longe.garante(id))) semResposta();
    return this.eventosDe(id).filter((e) => e.uid && !e.rrule && (msOf(e.start) < +de || msOf(e.start) >= +fim) && parseKind(e.description));
  }

  /** After a change made through the app on a polled calendar. */
  refreshCalendar(id) {
    const t = this.tracked.get(id);
    if (t && t.poll) this.track(id);
  }

  // ---------------------------------------------------------------- people

  /** Name of the person using the app (by the Home Assistant user behind ingress). */
  personOfUser(userId, displayName) {
    const byId = userId && [...this.persons.values()].find((p) => p.user_id === userId);
    if (byId) return byId.name;
    const first = foldText(displayName).split(" ")[0];
    const byName = first && [...this.persons.values()].find((p) => foldText(p.name).split(" ")[0] === first);
    return byName ? byName.name : (displayName || "").trim().split(/\s+/)[0] || "";
  }

  /** 1.236.0: quem encostou o celular na etiqueta: a pessoa do aparelho ou, sem ela, a do usuário do Home Assistant; "" não sei. */
  quemEncostou(aparelho, userId) {
    const gente = [...this.persons.values()];
    const doAparelho = (t) => ((this.trackerDevices && this.trackerDevices.get(t)) || {}).id === aparelho;
    const p = (aparelho && gente.find((x) => x.trackers.some(doAparelho))) || (userId && gente.find((x) => x.user_id === userId));
    return p ? p.name : "";
  }

  /** Marked as a pet in Mais › Avisos. */
  isPet(name) {
    const people = this.store.data.app.people || {};
    const key = Object.keys(people).find((n) => foldText(n) === foldText(name));
    return !!(key && people[key].pet);
  }

  /** 1.204.0: o perfil guardado para a pessoa ou o pet (mulher, homem, criança, cachorro, gato, outro). */
  perfilOf(name) {
    const people = this.store.data.app.people || {};
    const key = Object.keys(people).find((n) => foldText(n) === foldText(name));
    return (key && people[key].perfil) || "";
  }

  /** The phones of a person: the mobile apps among the device trackers of their person in Home Assistant. */
  ownPhones(name) {
    if (!name) return [];
    const p = [...this.persons.values()].find((x) => foldText(x.name) === foldText(name) || foldText(x.name).split(" ")[0] === foldText(name));
    return p ? this.celularesDe(p) : [];
  }

  /** 1.234.0: os celulares de uma pessoa do Home Assistant, sem passar pelo nome. */
  celularesDe(p) {
    return trackerPhones(p.trackers, this.targets, this.trackerDevices);
  }

  /** Who gets the alerts of one without a phone (a pet, a child), chosen in Mais › Avisos: a person, or "" (Quem cuida). */
  careOf(name) {
    const people = this.store.data.app.people || {};
    const key = Object.keys(people).find((n) => foldText(n) === foldText(name));
    return (key && people[key].care) || "";
  }

  /** Where the alerts of a person go: their phones; without one, the phones of the person chosen to get them. */
  phonesOf(name) {
    const own = this.ownPhones(name);
    if (own.length || !name) return own;
    const care = this.careOf(name);
    return care && foldText(care) !== foldText(name) ? this.ownPhones(care) : [];
  }

  /** Quem cuida (Mais › Avisos): people; their phones get the late alerts and those of whoever has no phone. */
  carePhones() {
    return [...new Set(this.settings().caregivers.flatMap((n) => this.ownPhones(n)))];
  }

  /** The people of Mais › Avisos: no device here, only whether a phone gets their alerts (phone: their own). */
  peopleInfo(names) {
    const all = new Map();
    for (const p of this.persons.values()) all.set(foldText(p.name), { name: p.name, person: p.id });
    for (const n of Object.keys(this.store.data.app.people || {})) if (!all.has(foldText(n))) all.set(foldText(n), { name: n, person: null });
    for (const n of names) if (n && !all.has(foldText(n))) all.set(foldText(n), { name: n, person: null });
    const list = [...all.values()]
      .map((p) => ({ ...p, pet: !p.person && this.isPet(p.name), perfil: this.perfilOf(p.name) || null, phone: this.ownPhones(p.name).length > 0, care: this.careOf(p.name) || null, reach: this.phonesOf(p.name).length > 0 }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    // 1.213.0: a cor de cada um (a escolhida em Mais › Família; sem ela, a do calendário; sem calendário, a livre)
    const cores = this.coresDasPessoas(list.map((p) => p.name));
    return list.map((p) => ({ ...p, cor: cores.get(foldText(p.name)) }));
  }

  /** 1.213.0: Map nome dobrado → id da paleta (lib/cores.js), com os calendários visíveis e quem joga o placar primeiro. */
  coresDasPessoas(nomes) {
    const app = this.store.data.app;
    const states = typeof this.calState === "function" ? this.calState() : null;
    const cals = calendariosComCor(states || new Map(), this.calReg() || {}, this.store.data.calendars).filter((c) => !c.hidden);
    return coresDasPessoas({ nomes, people: app.people || {}, cals, primeiro: scoreSettings(app).participants });
  }

  /** 1.213.0: as pessoas e os pets de Mais › Família com a cor, para o `pessoas` do share/cronologia/integracao.json. */
  pessoasComCor() {
    return ((this.index && this.index.people) || []).map((p) => ({ nome: p.name, pet: !!p.pet, cor: p.cor }));
  }

  // ---------------------------------------------------------------- index

  changed() {
    clearTimeout(this.dirty);
    this.dirty = setTimeout(() => this.rebuild(), 120);
  }

  settings() {
    const a = this.store.data.app.alerts || {};
    const late = a.late == null ? 30 : a.late;
    // atraso (1.219.0): com quantos minutos a dose fica atrasada na tela, nos sensores e no histórico: os do Avisar de novo,
    // até 1 hora (com o aviso só depois de 6 horas, ela não fica 6 horas «na hora»); sem ele, 30
    return { meds: a.meds !== false, late, atraso: Math.min(late || 30, 60), caregivers: (a.caregivers || []).filter((n) => !/^mobile_app_/.test(n)) };
  }

  /** All model occurrences of the followed calendars. */
  *occurrences() {
    for (const cal of this.tracked.keys()) {
      for (const raw of this.eventosDe(cal)) {
        const k = parseKind(raw.description);
        if (!k || this.trocas.emTroca(cal, raw)) continue;
        yield { cal, raw, k, key: occurrenceKey(cal, raw), start: msOf(raw.start), end: msOf(raw.end), allDay: /^\d{4}-\d{2}-\d{2}$/.test(raw.start) };
      }
    }
  }

  rebuild() {
    const now = Date.now();
    const { atraso, meds: alertsOn, caregivers } = this.settings();
    const occs = [...this.occurrences()];
    const out = buildIndex({ occurrences: occs, checks: this.store.data.checks, parts: this.store.data.parts || {}, turnos: this.turnos(occs, now), late: atraso, alertsOn, features: (cal) => this.features(cal), reach: (n) => this.phonesOf(n).length > 0, now, away: this.store.data.app.away || null, feriados: this.store.data.app.feriados !== false, desde: this.store.data.uma_vez });
    // Alert buttons find their dose by a short hash (doses of yesterday, today and tomorrow).
    this.byHash.clear();
    const t0 = startOfDay(new Date(now)).getTime();
    for (const o of occs) {
      if (o.k.kind !== "remedio" || o.start < t0 - DAY || o.start >= t0 + 2 * DAY) continue;
      // 1.222.0: e pela chave de antes, num aviso que já está no celular (era: lib/series.js)
      for (const key of [o.key, ...((this.store.data.sent[o.key] || {}).era || [])]) this.byHash.set(hashOf(key), { key: o.key, summary: o.raw.summary, start: o.raw.start, k: o.k });
    }
    // 1.219.0: as doses de ontem que ninguém tomou: o segundo aviso (e o Adiar) da dose das 23:30 chega depois da meia-noite,
    // quando ela já saiu dos remédios de hoje
    this.ontem = occs
      .filter((o) => o.k.kind === "remedio" && !o.allDay && o.start >= t0 - DAY && o.start < t0 && !this.store.data.checks[o.key])
      .map((o) => ({ key: o.key, summary: o.raw.summary || "", start: o.raw.start, who: o.k.who, dose: o.k.dose, alert: o.k.alert, alto: !!o.k.alto, time: hm(o.start) }));
    const people = this.peopleInfo(out.names);
    delete out.names;
    // 1.191.0: as Mais puladas e as Esquecidas do fim de Mais › Rotinas (das marcas de 120 dias, que o índice não leva)
    out.esquecidas = rotinasEsquecidas({ occurrences: occs, checks: this.store.data.checks, away: this.store.data.app.away || null, now, feriados: this.store.data.app.feriados !== false, quemFaz: (cal, raw, k) => dizQuemFaz(out.vezes, cal, raw, k) });
    // 1.232.0 (CR-R03): quanto resta de cada remédio; o Pôr na lista, só com o EconomIA que aceita pedidos daqui (lib/compras.js)
    const estoque = estoqueDaCasa({ estoque: this.store.data.estoque, occurrences: occs, checks: this.store.data.checks, chaveDe: medKey, now });
    const compras = estoque.length > 0 && !!this.compras && !!this.compras.info();
    if (compras) {
      for (const e of estoque) e.na_lista = this.compras.naLista(e.nome);
      this.compras.olha(estoque.map((e) => e.nome));
    }
    this.index = { ...out, estoque, compras, avisar: this.agenda.indice(), sair: this.sair.indice(), etiquetas: this.etiquetas.indice(), tempo: this.tempo.indice(), diarista: this.diarista.indice(out, now), people, caregivers, tracked: [...this.tracked.keys()], gerencia: this.gerencia.state, odisseia: this.odisseia.state, ...(this.noites ? { sono: this.noites.index(people, new Date(now)) } : {}), score: this.scoreIndex(now), todos: this.todos && this.store.data.app.resolvia_on === true ? this.todos.index(now, this.store.data.app.todo_hidden || [], { undated: !!this.store.data.app.todo_undated, exclude: this.mirror ? this.mirror.uids() : null }) : { lists: [], items: [] }, mirror: this.mirror ? this.mirror.status() : null, correria: this.correria ? this.correria() : null, test: this.lastTest, feriados: this.feriados ? this.feriados() : {} };
    const json = JSON.stringify({ ...this.index, at: null, meds: this.index.meds.map((m) => ({ ...m, late_min: Math.floor(m.late_min / 5) })) });
    if (json !== this.indexJson) {
      this.indexJson = json;
      this.onChange(this.index);
    }
    this.publishSensors().catch(() => {});
    this.healAfter(occs).catch((err) => this.log.warn(`Rotina: ${err.message}`));
    // (undo: a manutenção feita há pouco, que fica guardada no evento)
    if (this.store.data.app.de_antes && (this.undo.size || this.store.temMarcas())) this.deAntes(null);
  }

  /**
   * A routine that comes back N days after done, done here today or yesterday, whose event the calendar left on the
   * day it was done (1.86.0; seen on a Google calendar): a copy that is also on its next date stays and this one
   * leaves; with no copy, this one goes to its next date. Once per event and day, and not right after a move of this
   * app (the calendar may still be showing the change).
   */
  async healAfter(occs) {
    if (this.quieto || this.trocas.pendente || this.healing || Date.now() - (this.lastMove || 0) < 30000) return;
    const today = new Date();
    const recent = [ymd(today), ymd(addDays(today, -1))];
    const done = Object.values(this.store.data.checks).filter((v) => v && v.moved && v.kind !== "manutencao" && !v.skipped && recent.includes(v.moved.day));
    if (!done.length) return;
    const copies = afterCopies(occs);
    this.healed = this.healed || new Set();
    this.healing = true;
    try {
      for (const o of occs) {
        const day = afterStuck(o.raw, o.k);
        if (!day || !recent.includes(day)) continue;
        if (!done.some((v) => v.moved.cal === o.cal && v.moved.day === day && (v.moved.uid === o.raw.uid || v.moved.summary === o.raw.summary))) continue;
        // (a copy leaves once per event; a move is tried once per routine and day, whatever comes of it)
        const copy = copies.has(o.raw);
        const tried = copy ? `${o.cal}|${o.raw.uid}|${day}` : `${o.cal}|name:${foldText(o.raw.summary || "")}|${donaDaParte(o.cal, o.raw, o.k).quem}|${day}`;
        if (this.healed.has(tried)) continue;
        this.healed.add(tried);
        const feat = this.features(o.cal);
        if (copy) {
          if (!(feat & F.DELETE)) continue;
          await this.ha.send({ type: "calendar/event/delete", entity_id: o.cal, uid: o.raw.uid });
          this.log.info(`Rotina: a cópia de ${o.raw.summary} que ficou em ${day} saiu do calendário`);
        } else {
          const event = movedTo(o.raw, addEvery(new Date(`${day}T00:00:00`), o.k.after), o.raw.description || "");
          if (!(feat & F.UPDATE) && !(feat & F.CREATE && feat & F.DELETE)) continue;
          await this.moveRaw(o.cal, o.raw, event);
          this.log.info(`Rotina: ${o.raw.summary} ficou em ${day}; foi para ${event.start.slice(0, 10)}`);
        }
        this.refreshCalendar(o.cal);
      }
    } finally {
      this.healing = false;
    }
  }

  features(cal) {
    const st = this.calState().get(cal);
    return Number((st && st.attributes && st.attributes.supported_features) || 0);
  }

  // ---------------------------------------------------------------- alerts

  tick() {
    // A new day: move the followed window.
    const day = ymd(new Date());
    for (const [id, t] of this.tracked) if (t.day !== day) this.track(id);
    // 1.221.0: o Restaurar está pondo os eventos nos calendários: sem as marcações deles, uma dose tomada avisaria de novo
    if (this.quieto) return;
    if (this.ha.ready) this.trocas.terminar(); // 1.222.0: a troca de evento que ficou no meio acaba (lib/trocar.js)
    this.rollover().catch((err) => this.log.warn(`Placar: ${err.message}`));
    this.mesada.enviar();
    this.rebuild();
    this.sendAlerts().catch((err) => this.log.warn(`Avisos: ${err.message}`));
    if (this.ha.ready) this.agenda.tick().catch((err) => this.log.warn(`Avisar antes: ${err.message}`));
    if (this.ha.ready) this.sair.tick().catch((err) => this.log.warn(`Hora de sair: ${err.message}`));
    if (this.ha.ready) this.diarista.tick().catch((err) => this.log.warn(`Dia da diarista: ${err.message}`));
    if (this.ha.ready) this.tempo.tick().catch((err) => this.log.warn(`Tempo: ${err.message}`));
    this.scoreReminder().catch((err) => this.log.warn(`Lembrete do placar: ${err.message}`));
  }

  /**
   * Lembrete do placar: once a day at the chosen time (up to 2 h late, e.g. after a restart), the points
   * and who is ahead, to the phones of the players chosen in Quem recebe (all of them, unless chosen). Not on
   * vacation (the points rest).
   */
  async scoreReminder(now = new Date()) {
    const st = scoreSettings(this.store.data.app);
    if (!st.enabled || !st.remind || !st.participants.length || !this.ha.ready) return;
    const day = ymd(now);
    if (awayOn(this.store.data.app.away, day)) return;
    const [h, m] = st.remind.split(":").map(Number);
    const at = new Date(now);
    at.setHours(h, m, 0, 0);
    if (now < at || now - at > 2 * 3600 * 1000) return;
    const key = `placar|${day}`;
    if (this.store.data.sent[key]) return;
    const to = st.remind_to ? st.participants.filter((n) => st.remind_to.includes(n)) : st.participants;
    const targets = [...new Set(to.flatMap((n) => this.phonesOf(n)))];
    this.store.markSent(key, "on", targets);
    const { title, message } = this.scoreReminderText(now);
    for (const target of targets) {
      await this.ha
        .send({ type: "call_service", domain: "notify", service: target, service_data: ofApp({ title, message, data: this.scoreNoteData("cronologia-placar-lembrete") }) })
        .then(() => this.log.info(`Lembrete do placar para ${target}`))
        .catch((err) => this.log.warn(`Lembrete do placar para ${target}: ${err.message}`));
    }
  }

  /** "Davi na frente por 10 pontos: Davi 135 × Aurora 125. Fecha em 5 dias." */
  scoreReminderText(now = new Date()) {
    const s = this.scoreIndex(now.getTime());
    // the most points first; a tie keeps the order of the participants
    const order = (n) => s.participants.indexOf(n);
    const rows = [...s.rows].sort((a, b) => b.points - a.points || order(a.name) - order(b.name));
    const score = rows.map((r) => `${r.name} ${r.points}`).join(" × ");
    const pts = (n) => (n === 1 ? "1 ponto" : `${n} pontos`);
    const left = Math.round((new Date(`${s.current.end}T00:00:00`).getTime() - new Date(ymd(now) + "T00:00:00").getTime()) / 86400000);
    const closes = left <= 1 ? "Fecha hoje à meia-noite." : `Fecha em ${left} dias.`;
    let lead;
    if (!rows.some((r) => r.points)) lead = "Ninguém pontuou.";
    else if (rows.length === 1) lead = `${rows[0].name}: ${pts(rows[0].points)}.`;
    else if (s.leader) lead = `${s.leader} na frente por ${pts(rows[0].points - rows[1].points)}: ${score}.`;
    else lead = `Empate: ${score}.`;
    return { title: "🏆 Placar", message: `${lead} ${closes}` };
  }

  /** The data of a notification of the placar: tapping it opens the app on Recompensas. */
  scoreNoteData(tag) {
    const url = rewardsUrl();
    return { tag, group: "cronologia-placar", channel: "Placar", ...(url ? { url, clickAction: url } : {}) };
  }

  /** Mais › Configurações › Placar › Lembrete diário › Testar: the reminder now, on the phones of the one using the app. */
  async testScoreReminder(person) {
    const phones = this.phonesOf(person);
    if (!phones.length) throw coded("no_phone", "Sem celular ligado a você no Home Assistant");
    const { title, message } = this.scoreReminderText(new Date());
    return this.sendEach(`Teste do lembrete para ${person}`, phones, (target) => this.ha.send({ type: "call_service", domain: "notify", service: target, service_data: ofApp({ title, message, data: this.scoreNoteData("cronologia-placar-teste") }) }));
  }

  /**
   * A test on each phone of the person: one that fails does not stop the others; fails only when none got it.
   * The log says where it went (the screens never name a device).
   */
  async sendEach(what, phones, send) {
    let sent = 0;
    let last = null;
    for (const target of phones) {
      try {
        await send(target);
        sent++;
        this.log.info(`${what}: enviado para notify.${target}`);
      } catch (err) {
        last = err;
        this.log.warn(`${what}: notify.${target} falhou (${err.message})`);
      }
    }
    if (!sent) throw last;
    return { sent };
  }

  async sendAlerts() {
    if (!this.index || !this.ha.ready) return;
    const { meds: on, late } = this.settings();
    if (!on) return;
    const caregivers = this.carePhones();
    const now = Date.now();
    for (const m of [...(this.ontem || []), ...this.index.meds]) {
      if (m.taken || !m.alert) continue;
      const start = msOf(m.start);
      const sent = this.store.data.sent[m.key] || {};
      const own = this.phonesOf(m.who);
      // 1.235.0, CR-N01: o que toca no silencioso avisa de novo mesmo sem o Se não tomar, meia hora depois
      const depois = late || (m.alto ? 30 : 0);
      const lateMs = depois * 60000;
      if (!sent.on && now >= start && now - start < Math.max(Math.min(lateMs, 2 * 3600 * 1000), 30 * 60000)) {
        await this.notify(m, own.length ? own : caregivers, "on");
      } else if (sent.snooze_until && now >= Date.parse(sent.snooze_until)) {
        delete sent.snooze_until;
        await this.notify(m, own.length ? own : caregivers, "snoozed");
      } else if (depois > 0 && !sent.late && !sent.snooze_until && now >= start + lateMs && now - start < lateMs + 3 * 3600 * 1000) {
        await this.notify(m, [...new Set([...own, ...caregivers])], "late");
      }
    }
  }

  async notify(m, targets, stage) {
    this.store.markSent(m.key, stage, targets);
    if (!targets.length) return;
    const h = hashOf(m.key);
    const late = stage === "late";
    // 1.235.0, CR-N01 (Tocar no silencioso): o primeiro aviso vem como sempre; o seguinte, o do Adiar e o do atraso, toca como um
    // despertador. No iPhone é o aviso crítico; no Android, o canal do alarme (cada celular só olha o seu)
    const alto = !!m.alto && stage !== "on";
    const who = m.who ? `${m.who} · ` : "";
    const title = late ? `⚠️ ${m.summary} atrasado` : `💊 ${m.summary}`;
    const message = late
      ? `${m.who || "Alguém"} ainda não tomou o das ${m.time} (${haQuanto(Date.now() - msOf(m.start))}).${m.dose ? ` Dose: ${m.dose}.` : ""}`
      : `${who}${m.dose ? `${m.dose} · ` : ""}${m.time}`;
    const url = ingressUrl();
    const data = {
      tag: `cronologia-${h}`,
      group: "cronologia-remedios",
      channel: alto ? "alarm_stream" : "Remédios",
      importance: "high",
      priority: "high",
      ttl: 0,
      sticky: "true",
      actions: [
        { action: `CRONOLOGIA_TOMEI_${h}`, title: "Tomei" },
        { action: `CRONOLOGIA_ADIAR_${h}`, title: `Adiar ${SNOOZE_MIN} min` },
      ],
      push: alto ? { "interruption-level": "critical", sound: { name: "default", critical: 1, volume: 1 } } : { "interruption-level": "time-sensitive" },
      ...(url ? { url, clickAction: url } : {}),
    };
    for (const target of targets) {
      try {
        await this.ha.send({ type: "call_service", domain: "notify", service: target, service_data: ofApp({ title, message, data }) });
        this.log.info(`Aviso (${stage}) de ${m.summary} ${m.time} para ${target}`);
      } catch (err) {
        this.log.warn(`Aviso para ${target} falhou: ${err.message}`);
      }
    }
  }

  /** Removes the alert of a dose from every phone that got it. */
  async clearAlert(key) {
    const sent = this.store.data.sent[key];
    if (!sent || !sent.targets || !sent.targets.length) return;
    for (const tag of [key, ...(sent.era || [])].map((k) => `cronologia-${hashOf(k)}`)) {
      for (const target of sent.targets) {
        await this.ha.send({ type: "call_service", domain: "notify", service: target, service_data: { message: "clear_notification", data: { tag } } }).catch(() => {});
      }
    }
  }

  /**
   * The test alert looks like a real one, buttons included. Tapping a button
   * comes back here (mobile_app_notification_action) and the phone gets a
   * confirmation, so the whole round trip is tested.
   */
  async testAlert(person) {
    const phones = this.phonesOf(String(person || ""));
    if (!phones.length) throw coded("no_phone", `Sem celular para ${person || "ninguém"}`);
    for (const target of phones) this.testNames.set(target, String(person));
    return this.sendEach(`Teste do aviso para ${person}`, phones, (target) => this.sendTest(target));
  }

  async sendTest(target) {
    const url = ingressUrl();
    await this.ha.send({
      type: "call_service",
      domain: "notify",
      service: target,
      service_data: ofApp({
        title: "💊 Teste do aviso",
        message: "Assim chega o aviso do remédio. Toque em Tomei para conferir se o botão chega ao app.",
        data: {
          tag: "cronologia-teste",
          channel: "Remédios",
          importance: "high",
          priority: "high",
          ttl: 0,
          actions: [
            { action: `CRONOLOGIA_TESTE_TOMEI_${target}`, title: "Tomei" },
            { action: `CRONOLOGIA_TESTE_ADIAR_${target}`, title: `Adiar ${SNOOZE_MIN} min` },
          ],
          push: { "interruption-level": "time-sensitive" },
          ...(url ? { url, clickAction: url } : {}),
        },
      }),
    });
  }

  /** Avisa nos celulares das pessoas da casa quando um voo acompanhado nas Férias atrasa, cancela ou ganha portão. */
  async notifyFlight(title, message, tag = "cronologia-voo") {
    const pessoas = [...new Set([...[...this.persons.values()].map((p) => p.name), ...this.settings().caregivers])].filter(Boolean);
    const targets = [...new Set(pessoas.flatMap((n) => this.ownPhones(n)))];
    if (!targets.length) return 0;
    const url = ingressUrl();
    for (const target of targets) {
      await this.ha
        .send({
          type: "call_service",
          domain: "notify",
          service: target,
          service_data: ofApp({
            title,
            message,
            data: {
              tag,
              group: "cronologia-voos",
              channel: "Férias",
              importance: "high",
              priority: "high",
              ttl: 0,
              ...(url ? { url, clickAction: url } : {}),
            },
          }),
        })
        .catch((err) => this.log.warn(`Aviso de voo para ${target}: ${err.message}`));
    }
    return targets.length;
  }

  /** A button of the test alert was tapped: confirm on that phone and on the app screen. */
  async onTestAction(kind, target) {
    this.log.info(`Teste do aviso: botão ${kind === "TOMEI" ? "Tomei" : "Adiar"} tocado em ${target}`);
    this.lastTest = { person: this.testNames.get(target) || "", action: kind === "TOMEI" ? "tomei" : "adiar", at: Date.now() };
    this.changed();
    const message =
      kind === "TOMEI"
        ? "O botão Tomei chegou ao CronologIA. Os avisos de remédio estão prontos neste celular."
        : `O botão Adiar chegou ao CronologIA. Num aviso de verdade, ele avisa de novo em ${SNOOZE_MIN} minutos.`;
    await this.ha
      .send({ type: "call_service", domain: "notify", service: target, service_data: ofApp({ title: "✅ Funcionou", message, data: { tag: "cronologia-teste", channel: "Remédios", ttl: 0 } }) })
      .catch((err) => this.log.warn(`Confirmação do teste para ${target} falhou: ${err.message}`));
  }

  onAction(data) {
    const t = /^CRONOLOGIA_TESTE_(TOMEI|ADIAR)_(mobile_app_[a-z0-9_]+)$/.exec((data && data.action) || "");
    if (t) return this.onTestAction(t[1], t[2]);
    const m = /^CRONOLOGIA_(TOMEI|ADIAR)_([a-f0-9]{10})$/.exec((data && data.action) || "");
    if (!m) return;
    const occ = this.byHash.get(m[2]);
    if (!occ) return this.log.warn(`Botão do aviso para um remédio que não achei (${m[2]})`);
    if (m[1] === "TOMEI") {
      this.log.info(`Tomei pelo celular: ${occ.summary} ${hm(msOf(occ.start))}`);
      this.check(occ.key, true, `${occ.k.who || "Celular"} (celular)`, "remedio");
    } else {
      const s = this.store.data.sent[occ.key] || (this.store.data.sent[occ.key] = { targets: [] });
      s.snooze_until = new Date(Date.now() + SNOOZE_MIN * 60000).toISOString();
      this.store.save();
      this.log.info(`Adiado ${SNOOZE_MIN} min: ${occ.summary}`);
    }
  }

  /**
   * What the other apps (ResolvIA) need to give points: whether the scoreboard
   * is on, who plays, and which Home Assistant user is which player.
   */
  placarInfo() {
    const st = scoreSettings(this.store.data.app);
    const on = !!st.enabled && st.participants.length > 0;
    const usuarios = {};
    if (on) {
      for (const p of this.persons.values()) {
        const who = p.user_id && this.participant(p.name);
        if (who) usuarios[p.user_id] = who;
      }
    }
    return { ativo: on, periodo: st.period, ...(st.every ? { cada: everyLabel(st.every) } : {}), participantes: on ? st.participants : [], usuarios };
  }

  /** cronologia_pontos, do ResolvIA (em: quando ele mandou). */
  doResolvia(data, em) {
    return asActor({ by: this.participant(String((data && data.quem) || "")), via: "ResolvIA" }, () => this.onPoints(data, em));
  }

  /** 1.232.4: se já dá para fazer o que o ResolvIA mandou: o de uma tarefa levada, com o calendário dela lido. */
  podeDoResolvia(data) {
    const esp = ESPELHO.exec(String((data && data.chave) || ""));
    const [, r] = (esp && this.mirror && this.mirror.find(esp[1], esp[2])) || [];
    return !r || !r.cal || this.leu(r.cal);
  }

  /** 1.232.4: um evento para o ResolvIA; com ele fechado, espera (lib/recados.js). */
  paraResolvia(evento, dados) {
    return this.ha.send({ type: "fire_event", event_type: evento, event_data: this.recados ? this.recados.guardar(evento, dados) : dados }).catch(() => {});
  }

  /**
   * 1.232.4: a chave dos pontos leva o dia. Concluída às 23h50 e reaberta à 0h10, os pontos estão na de ontem: por uma hora (como no
   * ResolvIA), é ela que o reabrir tira, se a de hoje não deu nada.
   */
  chaveDada(key, em = Date.now()) {
    const antes = key.replace(/\d{4}-\d{2}-\d{2}$/, ymd(new Date(em - HORA)));
    const e = !this.store.pointsByKey(key) && this.store.pointsByKey(antes);
    return e && em - Date.parse(e.at) < HORA ? antes : key;
  }

  /**
   * Points for a to-do task, from the ResolvIA (event cronologia_pontos):
   * {acao: somar | desfazer | trocar, chave: "resolvia|todo.x|uid|YYYY-MM-DD",
   *  quem, pontos, titulo}. The same task on the same day counts once, even
   * if it was marked here too. 1.232.4: em is when it was sent (with this app closed, it waited: lib/recados.js).
   */
  onPoints(data, em = Date.now()) {
    const d = data || {};
    // Mais › Configurações › Integrações › Tarefas do ResolvIA off: nothing from there counts
    if (this.store.data.app.resolvia_on !== true) return;
    const key = String(d.chave || "");
    // a maintenance or routine taken to the ResolvIA list (Levar para o ResolvIA)
    const esp = ESPELHO.exec(key);
    if (esp) {
      if (!this.mirror) return;
      const acao = String(d.acao || "somar");
      const who = acao === "desfazer" ? "" : this.participant(String(d.quem || ""));
      if (acao !== "desfazer" && !who) return this.log.warn(`Feito pelo ResolvIA por quem não está no placar: ${String(d.quem || "").slice(0, 40)}`);
      return this.mirror.onPoints(acao, esp[1], esp[2], who, em).catch((err) => this.log.warn(`Levar para o ResolvIA: ${err.message}`));
    }
    if (!/^resolvia\|todo\.[a-z0-9_]+\|[^|]{1,300}\|\d{4}-\d{2}-\d{2}$/.test(key)) return this.log.warn(`Pontos com chave inválida: ${key.slice(0, 80)}`);
    const acao = String(d.acao || "somar");
    if (acao === "desfazer") {
      if (this.store.removePoints(this.chaveDada(key, em))) this.changed();
      return;
    }
    const who = this.participant(String(d.quem || ""));
    if (!who) return this.log.warn(`Pontos para quem não está no placar: ${String(d.quem || "").slice(0, 40)}`);
    if (acao === "trocar") {
      const e = this.store.pointsByKey(key);
      if (e) {
        this.store.addPoints({ ...e, who });
        this.changed();
      }
      return;
    }
    const n = Math.round(Number(d.pontos) || 0);
    if (n < 1 || n > 1000 || this.store.pointsByKey(key)) return;
    const title = String(d.titulo || "Tarefa").trim().slice(0, 120) || "Tarefa";
    this.store.addPoints({ key, who, points: n, title, kind: "tarefa", ...this.noDiaDele(em) });
    this.log.info(`+${n} para ${who}: ${title} (ResolvIA)`);
    this.changed();
  }

  /** A hora dos pontos do que esperou este app abrir (em): a em que foi feito ou, com o período daquele dia já fechado, a de agora. */
  noDiaDele(em) {
    const p = this.store.data.score.current;
    const dia = em ? ymd(new Date(em)) : "";
    return p && dia >= p.start && dia < p.end ? { at: new Date(em).toISOString() } : {};
  }

  /** A to-do task marked here (Tarefas com prazo): its ResolvIA points, same key as there. */
  todoPoints(list, uid, summary, points, done, who) {
    const key = `resolvia|${list}|${uid}|${ymd(new Date())}`;
    if (!done) {
      if (this.store.removePoints(this.chaveDada(key))) this.changed();
      return null;
    }
    // 1.167.0 (o dono, com o print das Tarefas: "ali no AD faltou a opção TODOS também"): Todos dá os pontos inteiros a
    // cada pessoa do placar, como numa rotina (o darPontos: a primeira na chave, as outras em "chave|+N")
    const quem = points > 0 ? this.quemGanha(who) : [];
    if (!quem.length || this.store.pointsByKey(key)) return null;
    this.darPontos({ key, points, title: String(summary || "Tarefa").slice(0, 120), kind: "tarefa" }, who);
    this.changed();
    return { key, who: ehTodos(who) ? TODOS : quem[0], points };
  }

  /** cronologia_feito {nome: "Filtro de água"} from an automation or an NFC tag. */
  onFeito(data) {
    const name = foldText((data && (data.nome || data.tarefa || data.remedio || data.item)) || "");
    if (!name) return;
    const who = foldText((data && data.quem) || "");
    const now = Date.now();
    // "quem" is who did it (the points go to them); with two items of the same name, theirs comes first
    const mine = (o) => (who && foldText(this.quemFaz(o.cal, o.raw, o.k)) === who ? 0 : 1);
    const occs = [...this.occurrences()];
    const copias = afterCopies(occs);
    const list = occs.filter((o) => foldText(o.raw.summary) === name && !copias.has(o.raw)).sort((a, b) => mine(a) - mine(b));
    const maint = list.find((o) => o.k.kind === "manutencao" && !o.raw.rrule);
    if (maint) {
      return this.maintDone(maint.cal, maint.raw.uid, "Automação", data.quem || "").catch((err) => this.log.warn(`cronologia_feito: ${err.message}`));
    }
    // Doses and chores: the one of today closest to now that is still open.
    const t0 = startOfDay(new Date()).getTime();
    const { checks, app, uma_vez: desde } = this.store.data;
    const passadas = umaVezPassadas({ occurrences: occs, checks, feriados: app.feriados !== false, now, desde }); // 1.232.4: a de uma vez que ficou para trás
    const open = list
      .filter((o) => ["remedio", "rotina", "manutencao"].includes(o.k.kind) && o.start < t0 + DAY && (o.end > t0 || (o.k.after && !o.raw.rrule) || passadas.has(o.raw)) && !this.marcaDe(o))
      .sort((a, b) => mine(a) - mine(b) || Math.abs(a.start - now) - Math.abs(b.start - now))[0];
    if (!open) return this.log.warn(`cronologia_feito: nada aberto hoje com o nome "${data.nome || data.tarefa || data.remedio || data.item}"`);
    Promise.resolve(this.check(open.key, true, "Automação", open.k.kind, data.quem || "")).catch((err) => this.log.warn(`cronologia_feito: ${err.message}`));
  }

  // ---------------------------------------------------------------- actions

  /** 1.220.1: the mark of an event; none when the one under its key is of another time of the routine (outraVez). */
  marcaDe(o) {
    const c = this.store.data.checks[o.key] || null;
    return c && o.k.after && !o.raw.rrule && outraVez(c) ? null : c;
  }

  /**
   * 1.220.1: the mark of a routine that comes back N days after done, all done today, under the key it had then. Pular and
   * Feito em parte of today are not it: this time is still to do.
   */
  feitaHoje({ cal, raw, k }, dia = new Date()) {
    const hoje = ymd(dia);
    return Object.values(this.store.data.checks).find((v) => v && v.moved && v.kind !== "manutencao" && !v.skipped && !v.part && v.moved.day === hoje && v.moved.cal === cal && (v.moved.uid === raw.uid || recriadaDe(v, cal, raw, k)));
  }

  /** 1.220.1: before a new mark on that key: the one of another time stays, with its points, under a key with its day (passos do fecha). */
  soltaMarca(o) {
    const c = this.store.data.checks[o.key];
    if (!c || this.marcaDe(o)) return [];
    const i = o.key.lastIndexOf("|");
    return [["mudaChave", o.key, `${o.key.slice(0, i)}|${c.moved.day}${o.key.slice(i)}`]];
  }

  /**
   * 1.222.0: o que um Feito, um Pular ou um Desfazer muda nos dados, com o evento já no dia dele: [[o que fazer, …com o quê]]. É uma
   * lista porque vai no diário da troca (lib/trocar.js): se o Home Assistant cai no meio, ela é feita quando ele volta.
   */
  fecha(passos) {
    const { store } = this;
    const faz = {
      mudaChave: (de, para) => store.mudaChave(de, para),
      setCheck: (key, v) => store.setCheck(key, v),
      setParts: (id, v) => store.setParts(id, v),
      removePoints: (key) => store.removePoints(key),
      darPontos: (e, who) => this.darPontos(e, who),
      dropPart: (part) => this.dropPart(part),
      setVez: (id, v) => store.setVez(id, v),
    };
    for (const [nome, ...com] of passos) if (faz[nome]) faz[nome](...com);
  }

  /**
   * Marks (or unmarks) an occurrence as done. `who` is the person who did it:
   * a chore or maintenance with points gives them to that person. frac (1.96.0, a routine: 0.25, 0.5 or 0.75): done,
   * but with only that part ("Concluir com 50%"): that part of the points, and no rest for the next day.
   * em (1.232.5): when it was done, for one done in the ResolvIA with this app closed.
   */
  check(key, done, by, kind, who = "", frac = 0, em = 0) {
    frac = done && FRACS.includes(frac) ? frac : 0;
    key = this.trocas.chave(key); // 1.222.0: a tela, o ResolvIA ou o celular ainda com o uid de antes
    const o = done ? this.findOccurrence(key) : null;
    const c = o ? this.marcaDe(o) : this.store.data.checks[key];
    // 1.222.1: a tela ainda com o dia de antes: o Feito é do dia em que ele está, e a resposta diz a chave (o Foi…, o Desfazer)
    const agora = done && !o && !c ? this.noDiaDeAgora(key) : key;
    if (agora !== key) return Promise.resolve(this.check(agora, done, by, kind, who, frac, em)).then((r) => ({ key: agora, ...r }));
    if (c && c.moved) {
      // a routine that already moved to its next date: Desfazer moves it back; a late "Quem fez?" only changes who
      if (!done) return this.afterUndo(key, c);
      // (1.220.1: not of Pular nor of Feito em parte, when the calendar has not moved it yet: this time is still to do)
      if (!o || !(c.skipped || c.part)) return this.afterWho(key, who, by);
    }
    if (o && o.k.kind === "rotina" && o.k.after && !o.raw.rrule) return this.afterDone(o, key, by, who, frac, em);
    // Feito em parte: Desfazer of a part (the one before comes back) or of the rest (the parts come back)
    if (!done && c && (c.part || c.parts)) return this.partUndo(key, c);
    const person = this.quemFez(who);
    // the rest of a routine done in part: the points that are left, and the parts kept for Desfazer
    const pid = o && o.k.kind === "rotina" ? this.partId(o) : "";
    const pc = pid ? this.store.data.parts[pid] : null;
    const tirou = this.doseDaCaixa(o, c, done);
    const { era, passa } = done ? this.passaAVez(o, c) : { era: null, passa: this.devolveAVez(key.slice(0, key.lastIndexOf("|")), c) };
    this.store.setCheck(key, done ? { ...(em ? { at: new Date(em).toISOString() } : {}), by: person || who || by, kind, ...(frac ? { frac } : {}), ...(pc ? { parts: { ...pc, id: pid } } : {}), ...(tirou ? { tirou } : {}), ...(era ? { vez: era } : {}) } : null);
    this.fecha(passa);
    if (pc) this.store.setParts(pid, null);
    if (done) {
      this.clearAlert(key).catch(() => {});
      const points = o ? (frac ? fracPoints(o.k.points, frac) : partsRest(o.k.points, pc)) : 0;
      this.darPontos({ key, points, title: o ? (frac ? `${o.raw.summary} · ${Math.round(frac * 100)}%` : pc ? `${o.raw.summary} · o resto` : o.raw.summary) : "", kind: o ? o.k.kind : kind, ...this.noDiaDele(em) }, who);
    } else this.store.removePoints(key);
    this.changed();
  }

  // ---------------------------------------------------------------- Quanto resta do remédio (1.232.0, CR-R03; lib/estoque.js)

  /**
   * O Tomei tira a dose do que há em casa, e o Desfazer e o Pular devolvem o que ela tirou. A resposta vai na marca ({chave, n}):
   * a dose já tomada, marcada de novo, não tira outra vez.
   */
  doseDaCaixa(o, c, done) {
    const saiu = (c && !c.skipped && c.tirou) || null;
    if (!done) {
      if (saiu) this.store.somaEstoque(saiu.chave, saiu.n);
      return null;
    }
    if (c && !c.skipped) return saiu;
    if (!o || o.k.kind !== "remedio") return null;
    const chave = medKey(o.raw.summary, o.k.who);
    const e = this.store.data.estoque[chave];
    return e ? this.store.tiraEstoque(chave, saiDaDose(o.k.dose, e.sai)) : null;
  }

  /** O remédio mudou de nome ou de pessoa (não só um dia): o que há em casa vai junto, se nenhum outro horário ficou com o de antes. */
  remedioMudou(era, event, uid) {
    const [a, b] = [era, event].map((e) => (e && parseKind(e.description)) || {});
    if (a.kind !== "remedio" || b.kind !== "remedio") return;
    const [de, para] = [medKey(era.summary, a.who), medKey(event.summary, b.who)];
    if (de === para || !this.store.data.estoque[de]) return;
    const hoje = startOfDay(new Date()).getTime();
    for (const o of this.occurrences()) if (o.k.kind === "remedio" && o.start >= hoje && o.raw.uid !== uid && medKey(o.raw.summary, o.k.who) === de) return;
    this.store.mudaEstoque(de, para, event.summary, b.who || "");
    this.changed();
  }

  // ---------------------------------------------------------------- Revezar (1.232.0, CR-R02; lib/reveza.js)

  /** De quem é a vez em cada rotina que reveza (turnosDe). */
  turnos(occs = [...this.occurrences()], now = Date.now()) {
    if (!occs.some((o) => revezam(o.k))) return new Map();
    const { app, vez } = this.store.data;
    // quem já foi da casa (do Home Assistant ou de Mais › Família) e não é mais sai da ordem
    const fora = this.persons.size ? this.store.conhece([...[...this.persons.values()].map((p) => p.name), ...Object.keys(app.people || {})]) : [];
    return turnosDe({ ocorrencias: occs, vezes: vez, fora, marcaDe: (o) => this.marcaDe(o), now, away: app.away || null, feriados: app.feriados !== false });
  }

  /**
   * A rotina que reveza ficou feita, por quem for: quem estava na vez (era, que vai na marca) e os passos do fecha que passam a vez a
   * quem vem depois. A já feita, marcada de novo (o Quem fez?), não passa outra vez; a feita antes do dia, com uma mais antiga por
   * fazer, também não: a mais antiga continua de quem está na vez.
   */
  passaAVez(o, c = null) {
    if (c && !c.skipped && !c.part) return { era: c.vez || null, passa: [] };
    const id = o ? idDaVez(o.cal, o.raw) : "";
    const t = o && revezam(o.k) ? this.turnos().get(id) : null;
    if (!t || (t.dias && diaDe(o.raw.start) > t.ate)) return { era: null, passa: [] };
    const ordem = o.k.reveza;
    return { era: aVez(ordem, t.vez), passa: [["setVez", id, { ...aVez(ordem, depoisDe(t.ordem, t.vez)), rotina: foldText(o.raw.summary) }]] };
  }

  /** O Desfazer: a vez volta a quem estava nela (os passos do fecha). */
  devolveAVez(id, c) {
    return c && c.vez ? [["setVez", id, { ...this.store.data.vez[id], ...c.vez }]] : [];
  }

  /** Quem faz a rotina de um evento da agenda: a pessoa dela ou, na que reveza, quem está na vez naquele dia ("": não dá para dizer). */
  quemFaz(cal, raw, k) {
    return k.reveza ? vezNoDia(((this.index && this.index.vezes) || {})[idDaVez(cal, raw)], diaDe(raw.start)) : k.who || "";
  }

  // ---------------------------------------------------------------- Feito em parte (1.91.0)

  /** Where what was done of this routine is kept (by its name, for one that moves; by the occurrence, otherwise). */
  partId(o) {
    return partIdOf(o.cal, o.raw, o.k, o.key, this.store.data.parts);
  }

  /**
   * Feito em parte: 25, 50 or 75% of a routine (Rotina da casa › 25% · 50% · 75% · Tudo, then who did it). The person
   * gets that part of the points; the rest goes to the next day: one that comes back N days after done moves to
   * tomorrow (its history and its N days only when it is all done); one of fixed days shows again tomorrow ("ficou de
   * ontem"), for a week. What is left or less: the rest, all done (check).
   */
  part(key, frac, by, who = "") {
    // a revisão: um de cada vez. A rotina que volta N dias depois espera o calendário (moveRaw) no meio; dois «feito em
    // parte» juntos liam a mesma lista, e o segundo gravava por cima da parte do primeiro (com os pontos dos dois)
    const vez = (this._partVez || Promise.resolve()).then(() => this._part(key, frac, by, who));
    this._partVez = vez.catch(() => {});
    return vez;
  }

  async _part(key, frac, by, who) {
    if (!FRACS.includes(frac)) throw coded("invalid_format", "Escolha 25%, 50% ou 75%");
    key = this.trocas.chave(key);
    const o = this.findOccurrence(key);
    if (!o || o.k.kind !== "rotina") throw coded("not_found", "Não achei essa rotina");
    const id = this.partId(o);
    const cur = this.store.data.parts[id] || { done: 0, list: [] };
    if (cur.done + frac > 0.99) return this.check(key, true, by, "rotina", who);
    const c = this.marcaDe(o);
    if (c && !c.part) throw coded("invalid_format", "Essa rotina já está feita");
    const person = this.quemFez(who);
    const points = o.k.points > 0 && this.quemGanha(who).length ? Math.round(o.k.points * frac) : 0;
    const entry = `${key}|parte|${Date.now()}${cur.list.length ? `-${cur.list.length}` : ""}`; // a revisão: duas no mesmo milissegundo, cada uma a sua
    const pct = Math.round(frac * 100);
    const moving = !!o.k.after && !o.raw.rrule;
    const at = new Date().toISOString();
    const event = moving ? toTomorrow(o.raw, new Date()) : null;
    const passos = [
      ...(moving ? this.soltaMarca(o) : []),
      ...(points > 0 ? [["darPontos", { key: entry, at, points, title: `${o.raw.summary} · ${pct}%`, kind: "rotina" }, who]] : []),
      ["setParts", id, { list: [...cur.list, { frac, entry, by: person || who || by, points, at }], ...(moving ? donaDaParte(o.cal, o.raw, o.k) : {}) }],
      ["setCheck", key, { at, by: person || who || by, kind: "rotina", part: { frac, entry, id }, ...(moving ? { moved: this.movedMark(o, event) } : {}) }],
    ];
    // the event first (a calendar that refuses: nothing changes here)
    if (moving) {
      const ja = this.feitaHoje(o);
      if (ja) return { moved: false, ja: true, by: ja.by };
      this.lastMove = Date.now();
      await this.moveRaw(o.cal, o.raw, event, passos);
    } else this.fecha(passos);
    this.log.info(`Rotina feita em parte (${pct}%): ${o.raw.summary} (${person || who || by}); o resto amanhã`);
    if (moving) this.refreshCalendar(o.cal);
    this.changed();
    return { done: cur.done + frac, points };
  }

  /** Desfazer of a part or of the rest, for a routine of fixed days (the one that moves: afterUndo). */
  partUndo(key, c) {
    if (c.parts) {
      // the rest (or Pular) undone: the parts come back, the last one marked as before
      const id = c.parts.id || key;
      this.store.setParts(id, c.parts);
      const last = c.parts.list[c.parts.list.length - 1];
      this.store.setCheck(key, { by: last.by, kind: "rotina", at: last.at, part: { frac: last.frac, entry: last.entry, id } });
      this.store.removePoints(key);
      this.fecha(this.devolveAVez(key.slice(0, key.lastIndexOf("|")), c));
    } else {
      // a part undone: its points go; the one before comes back (or nothing)
      const last = this.dropPart(c.part);
      this.store.setCheck(key, last ? { by: last.by, kind: "rotina", at: last.at, part: { frac: last.frac, entry: last.entry, id: c.part.id || key } } : null);
    }
    this.changed();
    return null;
  }

  /** Takes a part out (its points too); returns the one before it, if any. */
  dropPart(part) {
    const { parts } = this.store.data;
    const tem = (id) => !!parts[id] && parts[id].list.some((p) => p.entry === part.entry);
    const id = tem(part.id) ? part.id : Object.keys(parts).find(tem); // 1.222.0: a do nome pode ser já a de outra rotina
    const list = id ? parts[id].list.filter((p) => p.entry !== part.entry) : [];
    this.store.removePoints(part.entry);
    if (id) this.store.setParts(id, list.length ? { ...parts[id], list } : null);
    return list[list.length - 1] || null;
  }

  /** An event to its new date and then the marks (fecha): changed, or, on a calendar that can't (Google), a new one and the old one out. */
  moveRaw(cal, raw, event, passos = []) {
    return this.trocas.mudar({ cal, uid: raw.uid, raw, event, move: true, fim: passos.length ? passos : null });
  }

  /**
   * Pular: this time of a routine is not done, and leaves the list (no points, nothing in its
   * history). One that comes back N days after done goes to its next date (skipNext). A dose of a
   * medicine skipped (not taken on purpose): no alert, not late, out of the count of the day. A maintenance
   * (1.80.0): maintSkip, or the next occurrence of a repeating one.
   */
  async skip(key, by) {
    key = this.trocas.chave(key);
    const o = this.findOccurrence(key);
    if (o && o.k.kind === "remedio") {
      this.doseDaCaixa(null, this.marcaDe(o), false);
      this.store.setCheck(key, { by, kind: "remedio", skipped: true });
      this.clearAlert(key).catch(() => {});
      this.changed();
      return { skipped: true };
    }
    if (!o || !["rotina", "manutencao"].includes(o.k.kind)) throw coded("not_found", "Não achei essa rotina");
    if (o.k.kind === "manutencao" && !o.raw.rrule) return this.maintSkip(o.cal, o.raw.uid, by);
    if (o.k.kind === "rotina" && o.k.after && !o.raw.rrule) return this.afterSkip(o, key, by);
    // done in part: Pular ends it with the parts done (their points stay)
    const pid = o.k.kind === "rotina" ? this.partId(o) : "";
    const pc = pid ? this.store.data.parts[pid] : null;
    this.store.setCheck(key, { by, kind: o.k.kind, skipped: true, ...(pc ? { parts: { ...pc, id: pid } } : {}) });
    if (pc) this.store.setParts(pid, null);
    this.store.removePoints(key);
    this.changed();
    return { skipped: true };
  }

  async afterSkip(o, key, by) {
    this.lastMove = Date.now();
    const { cal, raw, k } = o;
    const today = new Date();
    const event = skipNext(raw, k, today);
    const pid = this.partId(o);
    const pc = this.store.data.parts[pid];
    await this.moveRaw(cal, raw, event, [
      ...this.soltaMarca(o),
      ["setCheck", key, { at: today.toISOString(), by, kind: "rotina", skipped: true, moved: this.movedMark(o, event), ...(pc ? { parts: { ...pc, id: pid } } : {}) }],
      ...(pc ? [["setParts", pid, null]] : []),
      ["removePoints", key],
    ]);
    this.log.info(`Rotina pulada: ${raw.summary}; volta em ${event.start.slice(0, 10)}`);
    this.refreshCalendar(cal);
    this.changed();
    return { skipped: true, moved: true, next: event.start.slice(0, 10) };
  }

  /** Where a routine that comes back N days after done (or a maintenance) was before it moved to `event`, for its mark. */
  movedMark({ cal, raw, k }, event, recreated = !(this.features(cal) & F.UPDATE), feita = new Date()) {
    return { cal, uid: raw.uid, start: raw.start, end: raw.end, day: ymd(feita), summary: raw.summary || "", ...(recreated ? { recreated: true, next: event.start.slice(0, 10), who: k.who || "", onde: ondeDe(k) } : {}) };
  }

  findOccurrence(key) {
    key = this.trocas.chave(key);
    for (const o of this.occurrences()) if (o.key === key) return o;
    // 1.220.1: a Desfazer that had to create the event again (Google): Refazer still comes with the key of before
    const m = this.voltaram.get(key);
    const raw = m && Date.now() - m.at < 10 * 60000 && this.movedRaw(m);
    return raw ? this.findOccurrence(occurrenceKey(m.cal, raw)) : null;
  }

  /**
   * 1.234.0 (Lembrar alguém): a rotina ou manutenção que falta: {nome, mais: «Para hoje às 10:00»}; null, a feita, a pulada e a
   * que saiu da agenda; undefined, com o calendário dela ainda por ler.
   */
  paraLembrar(key) {
    const o = this.findOccurrence(key);
    if (!o) return this.leu(this.trocas.chave(key).split("|")[0]) ? null : undefined;
    const c = this.marcaDe(o);
    if (!["rotina", "manutencao"].includes(o.k.kind) || (c && !c.part)) return null;
    const hoje = startOfDay(new Date());
    const dia = startOfDay(new Date(o.start));
    const n = Math.round((dia - hoje) / DAY);
    const quando = { "-1": "ontem", 0: "hoje", 1: "amanhã" }[n] || `${pad(dia.getDate())}/${pad(dia.getMonth() + 1)}`;
    return { nome: o.raw.summary || "", mais: `${n < 0 ? "Era para" : "Para"} ${quando}${o.allDay || o.k.period ? "" : ` às ${hm(o.start)}`}` };
  }

  /**
   * 1.222.1: the key of an event that went to another day since the screen was drawn (a Desfazer a slow phone has not shown
   * yet): one that doesn't repeat is found by its uid, on the day it is now. The key itself, when it is not one of those.
   */
  noDiaDeAgora(key) {
    const [i, f] = [key.indexOf("|"), key.lastIndexOf("|")];
    const raw = this.findRaw(key.slice(0, i), key.slice(i + 1, f));
    return raw && !raw.rrule && !raw.recurrence_id ? occurrenceKey(key.slice(0, i), raw) : key;
  }

  // ---------------------------------------------------------------- Recompensas

  /** The participant with this name (accents and case ignored), or "". */
  participant(name) {
    const st = scoreSettings(this.store.data.app);
    if (!st.enabled || !name) return "";
    return st.participants.find((p) => foldText(p) === foldText(name) || foldText(p).split(" ")[0] === foldText(name).split(" ")[0]) || "";
  }

  /** 1.144.0: who gets the points of a done: the participant, or (Todos) every participant on the placar. */
  quemGanha(who) {
    if (!ehTodos(who)) {
      const p = this.participant(who);
      return p ? [p] : [];
    }
    const st = scoreSettings(this.store.data.app);
    return st.enabled ? [...st.participants] : [];
  }

  /** Who did it, as the check keeps it: the participant, «Todos», or "" (then the name of who marked it). */
  quemFez(who) {
    return ehTodos(who) ? "Todos" : this.participant(who);
  }

  /**
   * The points of a done (`e`: key, points, title, kind): to who did it, or (Todos) to each participant, the whole
   * points each (the first on the key, the others on "key|+N"). Nobody or no points: the points of that key go.
   */
  darPontos(e, who) {
    const quem = e.points > 0 ? this.quemGanha(who) : [];
    // what a done of before gave to others (a Todos marked again by one person) goes
    this.store.removeExtras(e.key);
    if (!quem.length) return this.store.removePoints(e.key) && false;
    quem.forEach((p, i) => this.store.addPoints({ ...e, key: i ? `${e.key}|+${i}` : e.key, who: p }));
    return true;
  }

  /** Gives a point entry to someone else ("Foi a Aurora"). */
  reassign(key, who) {
    const person = this.participant(who);
    if (!person) throw coded("invalid_format", "Essa pessoa não está no placar");
    const e = this.store.pointsByKey(key);
    if (e) this.store.addPoints({ ...e, who: person });
    const c = this.store.data.checks[key];
    if (c) this.store.setCheck(key, { ...c, by: person });
    this.changed();
  }

  /** Points for something that is not in the calendar ("lavou o carro"). */
  extraPoints(who, points, title) {
    // Modo férias: no points by hand either (the buttons are off there)
    if (awayOn(this.store.data.app.away, ymdOf(new Date()))) throw coded("away", `${this.store.data.app.away.ferias ? "De férias" : "Ninguém em casa"}: os pontos estão pausados`);
    // 1.166.0 (o dono, nos Pontos avulsos: "opção de Todos aqui para todos ganharem pontos"): Todos dá os pontos
    // inteiros a cada pessoa do placar (a primeira na chave, as outras em "chave|+N", como o darPontos e o demerit)
    const quem = this.quemGanha(who);
    if (!quem.length) throw coded("invalid_format", "Escolha quem fez");
    const n = Math.round(Number(points) || 0);
    if (!n || Math.abs(n) > 1000) throw coded("invalid_format", "Pontos inválidos");
    const t = String(title || "").trim();
    if (!t) throw coded("invalid_format", "Diga o que foi feito");
    const key = `extra|${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    quem.forEach((p, i) => this.store.addPoints({ key: i ? `${key}|+${i}` : key, who: p, points: n, title: t, kind: "extra" }));
    this.changed();
  }

  /** Recompensas › Deméritos: one of the list, against someone. Not on vacation (Modo férias): paused, like the routines. */
  demerit(id, who) {
    const d = (this.store.data.app.demerits || []).find((x) => x.id === id);
    if (!d) throw coded("not_found", "Esse demérito não existe mais");
    if (awayOn(this.store.data.app.away, ymdOf(new Date()))) throw coded("away", `${this.store.data.app.away.ferias ? "De férias" : "Ninguém em casa"}: os deméritos estão pausados`);
    // 1.159.0 (o dono: "coloca a opção todos, que indica que os 2 passaram pelo demérito"): Todos desconta de cada pessoa
    // do placar, os pontos inteiros cada (a primeira na chave, as outras em "chave|+N", como o darPontos; o
    // removePoints da chave tira todas, e o Desfazer volta tudo)
    const quem = this.quemGanha(who);
    if (!quem.length) throw coded("invalid_format", "Escolha quem foi");
    const key = `demerito|${d.id}|${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    quem.forEach((p, i) => this.store.addPoints({ key: i ? `${key}|+${i}` : key, who: p, points: -d.points, title: d.title, kind: "demerito" }));
    const person = ehTodos(who) ? "Todos" : quem[0];
    this.log.info(`-${d.points} para ${person}: ${d.title}`);
    this.changed();
    return { key, who: person, points: -d.points };
  }

  /** cronologia_demerito {nome: "Toalha molhada na cama", quem: "Davi"} from an automation, Alexa routine or NFC tag. */
  onDemerit(data) {
    const name = foldText((data && (data.nome || data.demerito)) || "");
    const d = name && (this.store.data.app.demerits || []).find((x) => foldText(x.title) === name);
    if (!d) return this.log.warn(`Demérito não encontrado: ${String((data && data.nome) || "").slice(0, 60)}`);
    try {
      this.demerit(d.id, String((data && data.quem) || ""));
    } catch (err) {
      this.log.warn(`Demérito "${d.title}": ${err.message}`);
    }
  }

  /**
   * Recompensas › Pontos: takes an entry off the placar (a wrong score). What was done stays
   * done; only the points go. The entry is kept for a while so Desfazer can bring it back.
   */
  removePoints(key) {
    const e = this.store.pointsByKey(key);
    if (!e) throw coded("not_found", "Esse registro não existe mais");
    this.removed = this.removed || new Map();
    const now = Date.now();
    for (const [k, v] of this.removed) if (now - v.t > 10 * 60000) this.removed.delete(k);
    this.removed.set(key, { e: { ...e }, t: now });
    this.store.removePoints(key, "tirou");
    this.log.info(`Pontos tirados: ${e.title} (${e.who}, ${e.points > 0 ? "+" : ""}${e.points})`);
    this.changed();
  }

  /** Desfazer of removePoints: the same entry, with its date, back on the placar. */
  restorePoints(key) {
    const r = this.removed && this.removed.get(key);
    if (!r || Date.now() - r.t > 10 * 60000) throw coded("not_found", "Não dá mais para desfazer");
    this.removed.delete(key);
    if (!this.store.pointsByKey(key)) this.store.addPoints(r.e, "voltou");
    this.changed();
  }

  /** Extrato: older lines of a period (Ver mais, or a period of the Histórico); from/to are YYYY-MM-DD, to not included. */
  scoreLog(beforeId, limit, from, to) {
    const ms = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(String(d || "")) ? new Date(`${d}T00:00:00`).getTime() : NaN);
    const f = ms(from);
    const t = ms(to);
    return this.store.logPage(Number(beforeId) || 0, Math.max(1, Math.min(100, Number(limit) || 40)), Number.isFinite(f) ? f : 0, Number.isFinite(t) ? t : Infinity);
  }

  /** What the Recompensas screen shows. */
  scoreIndex(now = Date.now()) {
    const st = scoreSettings(this.store.data.app);
    const sc = this.store.data.score;
    const cur = periodOf(new Date(now), st);
    const next = periodOf(new Date(Date.parse(`${cur.end}T12:00:00`)), st);
    const rows = tally(sc.entries, st.participants, cur.start, cur.end);
    const t0 = new Date(`${cur.start}T00:00:00`).getTime();
    const t1 = new Date(`${cur.end}T00:00:00`).getTime();
    const entries = sc.entries
      .filter((e) => Date.parse(e.at) >= t0 && Date.parse(e.at) < t1)
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, 1000);
    return {
      ...st,
      current: { ...cur, reward: sc.rewards[cur.key] || "", prizes: sc.prizes[cur.key] || {} },
      next: { ...next, reward: sc.rewards[next.key] || "", prizes: sc.prizes[next.key] || {} },
      rows,
      leader: winnerOf(rows),
      mesada_agora: this.mesada.indice(cur), // 1.240.0
      entries,
      // the last 10 periods; each one opens its Extrato
      history: sc.history.slice(0, 10),
      // Extrato of this period: the newest changes; Ver mais asks for the older ones
      log: this.store.logPage(0, 20, t0, t1),
      log_count: this.store.logCount(t0, t1),
    };
  }

  resetPeriod() {
    const st = scoreSettings(this.store.data.app);
    const cur = periodOf(new Date(), st);
    const c = this.store.data.score.current;
    if (!c || c.key !== cur.key || c.end !== cur.end) this.store.setCurrentPeriod({ key: cur.key, start: cur.start, end: cur.end });
  }

  /**
   * 1.232.5: algo feito no ResolvIA antes desse dia, com este app fechado, ainda vai contar? O período espera para fechar com os
   * pontos dele: o recado que não foi lido (nos 10 primeiros minutos deste app aberto) e a rotina que ainda não apareceu feita na lista.
   */
  faltaChegar(fim) {
    const recados = this.recados && Date.now() - this.abriu < 10 * 60000 ? this.recados.esperando() : [];
    return recados.some((r) => ymd(new Date(r.em)) < fim) || !!(this.mirror && this.mirror.chegando && this.mirror.chegando(fim));
  }

  /** A new period started: the last one goes to the history and the result to the phones. */
  async rollover(semAviso = false) {
    const st = scoreSettings(this.store.data.app);
    if (!st.enabled) return;
    const sc = this.store.data.score;
    const cur = periodOf(new Date(), st);
    if (!sc.current) return this.store.setCurrentPeriod({ key: cur.key, start: cur.start, end: cur.end });
    if (sc.current.key === cur.key) return;
    const prev = sc.current;
    if (!semAviso && this.faltaChegar(prev.end)) return; // (no Restaurar, o período do arquivo fecha já: logo depois começa o de agora)
    const rows = tally(sc.entries, st.participants, prev.start, prev.end);
    const winner = winnerOf(rows);
    // the winner's own prize, else the one for whoever wins
    const reward = winner ? this.store.prizeOf(prev.key, winner) : sc.rewards[prev.key] || "";
    const totals = Object.fromEntries(rows.map((r) => [r.name, r.points]));
    const mesada = this.mesada.fechar(prev); // 1.240.0: {Nome: valor}, ou null
    this.store.closePeriod({ key: prev.key, start: prev.start, end: prev.end, totals, winner, reward, delivered: false, ...(mesada ? { mesada } : {}) }, { key: cur.key, start: cur.start, end: cur.end });
    this.log.info(`Placar fechado (${prev.start}): ${rows.map((r) => `${r.name} ${r.points}`).join(" × ")}${winner ? `, ${winner} venceu` : ", empate"}`);
    this.mesada.enviar();
    if (!st.notify || semAviso) return;
    const score = rows.map((r) => r.points).join(" × ");
    const per = sc.prizes[cur.key] || {};
    const nextReward = Object.keys(per).length ? st.participants.map((n) => `${n}: ${per[n] || sc.rewards[cur.key] || "livre"}`).join(" · ") : sc.rewards[cur.key];
    const pagas = Object.entries(mesada || {}).filter(([, v]) => v > 0);
    const message = `${winner ? `${winner} venceu: ${score}.` : rows.some((r) => r.points > 0) ? `Empate: ${score}.` : "Ninguém pontuou."}${winner && reward ? ` Prêmio: ${reward}.` : ""}${pagas.length ? ` Mesada: ${pagas.map(([n, v]) => `${n} ${formatMoney(v)}`).join(" · ")}.` : ""}${nextReward ? ` Prêmio agora: ${nextReward}.` : ""}`;
    const targets = [...new Set(st.participants.flatMap((n) => this.phonesOf(n)))];
    for (const target of targets) {
      await this.ha
        .send({ type: "call_service", domain: "notify", service: target, service_data: ofApp({ title: "🏆 Placar fechado", message, data: this.scoreNoteData("cronologia-placar") }) })
        .catch((err) => this.log.warn(`Resultado para ${target}: ${err.message}`));
    }
  }

  findRaw(cal, uid) {
    const agora = this.trocas.atual(cal, uid);
    return this.eventosDe(agora.cal).find((e) => e.uid === agora.uid);
  }

  /** 1.235.0: o dia rid de uma série (sem ele, o evento), como o calendário o tem agora. */
  vezDe(cal, uid, rid = "") {
    const agora = this.trocas.atual(cal, uid, rid);
    const dele = this.eventosDe(agora.cal).filter((e) => e.uid === agora.uid);
    return dele.find((e) => (e.recurrence_id || "") === (agora.rid || "")) || (rid ? undefined : dele[0]);
  }

  /** Maintenance done today: the event moves to today + interval, with today in its history. */
  async maintDone(cal, uid, by, who = "", em = 0) {
    this.lastMove = Date.now();
    const raw = this.findRaw(cal, uid);
    if (!raw) throw coded("not_found", "Não achei essa manutenção no calendário");
    const k = parseKind(raw.description);
    if (!k || k.kind !== "manutencao") throw coded("invalid_format", "Não é uma manutenção");
    if (raw.rrule) {
      const key = occurrenceKey(cal, raw);
      this.check(key, true, by, "manutencao", who, 0, em);
      return { moved: false, key };
    }
    const feita = em ? new Date(em) : new Date(); // 1.232.5: a próxima conta do dia em que foi feita, não do dia em que este app abriu
    const event = maintDone(raw, k, feita);
    const before = { summary: raw.summary, start: raw.start, end: raw.end, description: raw.description || "", ...(raw.location ? { location: raw.location } : {}) };
    // points: one entry per maintenance done (the event moves, so the key carries the day)
    const person = this.quemFez(who);
    // the local day (after 21:00 here the UTC date is already tomorrow)
    const day = ymd(feita);
    const key = `maint|${cal}|${raw.uid}|${day}`;
    const at = feita.toISOString();
    const deu = k.points > 0 && this.quemGanha(who).length > 0;
    // 1.221.0: e a marcação, como a da rotina que volta depois de feita: sem ela, os Gráficos e o Relatório não sabiam que foi feita
    await this.moveRaw(cal, raw, event, [
      ["setCheck", key, { at, by: person || who || by, kind: "manutencao", ...(em ? { visto: new Date().toISOString() } : {}), moved: this.movedMark({ cal, raw, k }, event, undefined, feita) }],
      ...(deu ? [["darPontos", { key, points: k.points, title: raw.summary, kind: "manutencao", ...(em ? this.noDiaDele(em) : { at }) }, who]] : []),
    ]);
    const undo = !!(this.features(cal) & F.UPDATE);
    if (undo) this.undo.set(`${cal}|${raw.uid}`, { before, at: Date.now(), key });
    this.log.info(`Manutenção feita: ${raw.summary} (${person || who || by}); próxima em ${event.start.slice(0, 10)}`);
    this.refreshCalendar(cal);
    this.changed();
    return { moved: true, next: event.start.slice(0, 10), undo, key: deu ? this.trocas.chave(key) : null };
  }

  /**
   * Pular a maintenance (1.80.0): not done this time, no points, nothing in its history. It goes to the next one (an
   * interval after the day it was due); a repeating one, to its next occurrence. Desfazer: maintUndo (or the check).
   */
  async maintSkip(cal, uid, by) {
    const raw = this.findRaw(cal, uid);
    if (!raw) throw coded("not_found", "Não achei essa manutenção no calendário");
    const k = parseKind(raw.description);
    if (!k || k.kind !== "manutencao") throw coded("invalid_format", "Não é uma manutenção");
    if (raw.rrule) {
      const key = occurrenceKey(cal, raw);
      this.store.setCheck(key, { by, kind: "manutencao", skipped: true });
      this.store.removePoints(key);
      this.changed();
      return { skipped: true, moved: false, key };
    }
    const event = maintSkip(raw, k, new Date());
    const undo = await this.moveEvent(cal, raw, event);
    this.log.info(`Manutenção pulada: ${raw.summary}; próxima em ${event.start.slice(0, 10)}`);
    return { skipped: true, moved: true, next: event.start.slice(0, 10), undo };
  }

  /**
   * Amanhã (1.81.0): a routine or a maintenance that the calendar does not repeat goes to tomorrow, at the same hour.
   * Not done: no points, nothing in its history. Desfazer: maintUndo. One repeated by the calendar has the next one
   * already there: Pular.
   */
  async toTomorrow(cal, uid, hoje = false, rid = null) {
    // rid (1.180.0): this time of one the calendar repeats (its recurrence_id), for Fazer hoje; 1.181.0: for Amanhã too
    const agora = this.trocas.atual(cal, uid, rid || "");
    [cal, uid, rid] = [agora.cal, agora.uid, agora.rid || null];
    const raw = rid ? this.eventosDe(cal).find((e) => e.uid === uid && e.recurrence_id === rid) : this.findRaw(cal, uid);
    if (!raw) throw coded("not_found", "Não achei esse compromisso no calendário");
    const k = parseKind(raw.description);
    if (!k || !["rotina", "manutencao"].includes(k.kind)) throw coded("invalid_format", "Só uma rotina ou uma manutenção fica para amanhã");
    if (raw.rrule && !rid) throw coded("not_supported", "Esse se repete na agenda: use Pular");
    rid = rid || raw.recurrence_id || null; // 1.229.0: a vez que já foi mudada sozinha: sem o rid, o calendário mudaria a série toda
    // Hoje (1.122.0): a late one comes to today, to be done today (not done, no points, as Amanhã); 1.180.0 (o dono:
    // "quando é uma atividade futura, ter o botão ao lado do pular: Agendar para hoje… para indicar que eu vou fazer hoje"):
    // a future one too (Fazer hoje); only one of today stays where it is
    const now = new Date();
    if (hoje && String(raw.start).slice(0, 10) === ymd(now)) throw coded("not_supported", "Já é para hoje");
    const event = toTomorrow(raw, now, hoje ? 0 : 1);
    const undo = rid ? await this.moveOccurrence(cal, raw, event, rid) : await this.moveEvent(cal, raw, event);
    this.log.info(`Para ${hoje ? "hoje" : "amanhã"}: ${raw.summary}`);
    return { moved: true, next: event.start.slice(0, 10), undo };
  }

  /**
   * 1.180.0: this time of one the calendar repeats goes to another day; the series stays as it was (the occurrence keeps
   * its recurrence_id, so done and the points count for it). A calendar that can't change events (Google): a single one is
   * created on the day and this time leaves the series (lib/trocar.js). No Desfazer (maintUndo puts back a whole event).
   */
  async moveOccurrence(cal, raw, event, rid) {
    this.lastMove = Date.now();
    await this.trocas.mudar({ cal, uid: raw.uid, rid, raw, event, move: true });
    this.refreshCalendar(cal);
    this.changed();
    return false;
  }

  /** The event on its new date (updated, with Desfazer for 30 min; or recreated, without). Returns whether it can be undone. */
  async moveEvent(cal, raw, event) {
    this.lastMove = Date.now();
    const before = { summary: raw.summary, start: raw.start, end: raw.end, description: raw.description || "", ...(raw.location ? { location: raw.location } : {}) };
    await this.moveRaw(cal, raw, event);
    const undo = !!(this.features(cal) & F.UPDATE);
    if (undo) this.undo.set(`${cal}|${raw.uid}`, { before, at: Date.now() });
    this.refreshCalendar(cal);
    this.changed();
    return undo;
  }

  /**
   * A routine that comes back N days after being done ("Volta: 2 dias depois de feita"):
   * the event moves to today + N (only the next one is ever in the calendar), with today
   * in its history; the check keeps where it was, for Desfazer. 1.220.1: a copy left behind (the routine is already ahead,
   * in another event) only leaves the calendar; and one already done today says so (`ja`), for no screen to say Feito.
   */
  async afterDone(o, key, by, who = "", frac = 0, em = 0) {
    this.lastMove = Date.now();
    const { cal, raw, k } = o;
    const today = em ? new Date(em) : new Date();
    // already done today (the moved event marked again from the calendar): nothing to do
    const ja = this.feitaHoje(o, today);
    if (ja) return { moved: false, ja: true, by: ja.by };
    const event = maintDone(raw, { ...k, every: k.after }, today);
    const copia = afterCopies([...this.occurrences()]).has(raw);
    const person = this.quemFez(who);
    // the rest of one done in part: the points that are left; the parts kept for Desfazer
    const pid = this.partId(o);
    const pc = this.store.data.parts[pid];
    // left by the calendar on the day it was done: this time was due N days after that day
    const parada = afterStuck(raw, k);
    const due = parada ? ymd(addEvery(new Date(`${parada}T00:00:00`), k.after)) : "";
    const points = frac ? fracPoints(k.points, frac) : partsRest(k.points, pc);
    const at = today.toISOString();
    const moved = { ...this.movedMark(o, event, copia ? false : undefined, today), ...(due ? { due } : {}), ...(copia ? { copy: true } : {}) };
    const { era, passa } = copia ? { era: null, passa: [] } : this.passaAVez(o);
    const passos = [
      ...this.soltaMarca(o),
      ["setCheck", key, { at, by: person || who || by, kind: "rotina", ...(em ? { visto: new Date().toISOString() } : {}), ...(frac ? { frac } : {}), moved, ...(pc ? { parts: { ...pc, id: pid } } : {}), ...(era ? { vez: era } : {}) }],
      ...passa,
      ...(pc ? [["setParts", pid, null]] : []),
      ["darPontos", { key, ...(em ? this.noDiaDele(em) : { at }), points, title: frac ? `${raw.summary} · ${Math.round(frac * 100)}%` : pc ? `${raw.summary} · o resto` : raw.summary, kind: "rotina" }, who],
    ];
    if (copia) {
      if (this.features(cal) & F.DELETE) await this.ha.send({ type: "calendar/event/delete", entity_id: cal, uid: raw.uid });
      this.fecha(passos);
    } else await this.moveRaw(cal, raw, event, passos);
    this.log.info(`Rotina feita: ${raw.summary} (${person || who || by}); ${copia ? "a cópia que ficou saiu do calendário" : `volta em ${event.start.slice(0, 10)}`}`);
    this.refreshCalendar(cal);
    this.changed();
    return { moved: true, ...(copia ? {} : { next: event.start.slice(0, 10) }) };
  }

  /**
   * The event of a routine (1.221.0: or a maintenance) that moved (a recreated one has a new uid: found by its name;
   * 1.220.1: and its person, first the one with that day or on the date it went to). The old one, only when the new one is
   * not there yet.
   */
  movedRaw(m, kind = "rotina") {
    const raw = this.findRaw(m.cal, m.uid);
    if (!m.recreated || (m.certo && raw)) return raw;
    const mesma = (k) => !!k && (kind === "manutencao" ? k.kind === kind : !!k.after) && (m.who === undefined || m.who === (k.who || "")) && (m.onde === undefined || m.onde === ondeDe(k));
    const list = this.eventosDe(m.cal).filter((e) => e.uid !== m.uid && e.summary === m.summary && !e.rrule).map((e) => [e, parseKind(e.description)]).filter(([, k]) => mesma(k));
    const achado = list.find(([e, k]) => recriadaDe({ kind, moved: m }, m.cal, e, k)) || (raw ? null : list[0]);
    return achado ? achado[0] : raw || null;
  }

  /** Desfazer of a routine (or a maintenance) that moved: back to where it was, without today in its history. */
  async afterUndo(key, c) {
    this.lastMove = Date.now();
    const m = c.moved;
    // Feito em parte: a part undone takes its points; the rest (or Pular) undone brings the parts back
    const passos = [["setCheck", key, null], ["removePoints", key], ...(c.part ? [["dropPart", c.part]] : []), ...(c.parts && c.parts.id ? [["setParts", c.parts.id, c.parts]] : [])];
    // (a copy left behind only left the calendar: the routine, ahead in another event, stays where it is)
    const raw = m.copy ? null : this.movedRaw(m, c.kind);
    if (raw) {
      passos.push(...this.devolveAVez(idDaVez(m.cal, raw), c));
      const k = parseKind(raw.description);
      // (a skipped one and a part did not touch its history)
      const description = k && ["rotina", "manutencao"].includes(k.kind) && !c.skipped && !c.part ? buildDescription({ ...k, history: (k.history || []).filter((d) => d !== m.day) }) : raw.description || "";
      const event = { summary: raw.summary, start: m.start, end: m.end, description, ...(raw.location ? { location: raw.location } : {}) };
      await this.moveRaw(m.cal, raw, event, passos);
      if (m.recreated) this.voltaram.set(key, { ...m, next: String(m.start).slice(0, 10), at: Date.now() });
      this.refreshCalendar(m.cal);
    } else this.fecha(passos);
    this.changed();
    return { moved: false };
  }

  /** "Quem fez?" answered after a routine already moved: only who (and the points) change. */
  afterWho(key, who, by) {
    const person = this.participant(who);
    const c = this.store.data.checks[key];
    if (!c || !person) return null;
    this.store.setCheck(key, { ...c, by: person });
    const raw = this.movedRaw(c.moved, c.kind);
    const k = raw && parseKind(raw.description);
    const e = this.store.pointsByKey(key);
    if (e) this.store.addPoints({ ...e, who: person });
    else if (k && k.points > 0) this.store.addPoints({ key, who: person, points: k.points, title: raw.summary, kind: k.kind, ...this.noDiaDele(Date.parse(c.at)) });
    this.changed();
    return null;
  }

  // ---------------------------------------------------------------- Trazer do ResolvIA

  /**
   * The tasks of a to-do list as routines would come out of them (Mais › Configurações › Integrações ›
   * Trazer uma lista): points and repetition from the ResolvIA, the first date, and
   * whether a routine with that name already exists here.
   */
  bringPreview(entityId) {
    if (this.store.data.app.resolvia_on !== true) throw coded("resolvia_off", "A integração com o ResolvIA está desligada em Mais › Configurações › Integrações.");
    const todos = this.todos;
    const st = todos && todos.states.get(entityId);
    if (!st) throw coded("not_found", "Essa lista não existe mais");
    const f = Number((st.attributes && st.attributes.supported_features) || 0);
    const app = todos.app(Date.now(), { fresh: true });
    const every = (uid) => {
      const n = Number(app && app.repete && app.repete[entityId] && app.repete[entityId][uid]);
      return Number.isFinite(n) && n > 0 ? Math.min(365, Math.round(n)) : null;
    };
    const today = new Date();
    const t0 = ymd(today);
    const existing = new Set([...this.occurrences()].filter((o) => o.k.kind === "rotina").map((o) => foldText(o.raw.summary)));
    const datesAreDeadlines = !!(f & (16 | 32)) && !(app && (app.semPrazo || []).includes(entityId));
    // 1.232.4: numa lista que não aceita data, o prazo é o que o ResolvIA guarda, o mesmo do cartão das tarefas; e a já
    // concluída volta no dia que ele diz (o de antes não diz: hoje mais os dias da repetição)
    const guardados = (app && app.prazos !== false && app.prazosApp && app.prazosApp[entityId]) || {};
    const voltam = (app && app.volta && app.volta[entityId]) || {};
    const notas = (app && app.notasApp && app.notasApp[entityId]) || {}; // 1.232.5: as que a lista não aceita e o ResolvIA guarda
    const anexos = (app && app.anexos && app.anexos[entityId]) || {};
    const passos = (app && app.passos && app.passos[entityId]) || {};
    // 1.234.0: a rotina não tem passos: eles vão para as observações dela, um por linha
    const comPassos = (texto, lista) => (lista && lista.length ? [texto, `Passos:\n${lista.map((x) => `- ${x}`).join("\n")}`].filter(Boolean).join("\n\n") : texto);
    const out = [];
    for (const i of todos.items.get(entityId) || []) {
      if (!i.uid || !String(i.summary || "").trim()) continue;
      if (/\[cr:[0-9a-f]{8}\]/.test(i.description || "")) continue; // a maintenance/routine of this app (Levar para o ResolvIA)
      const n = every(i.uid);
      const done = i.status === "completed";
      if (done && !n) continue; // finished and doesn't come back: nothing to bring
      const due = String((datesAreDeadlines && i.due) || guardados[taskKey(i.summary)] || "");
      let date = t0;
      let time = null;
      if (done) {
        const dia = (voltam[i.uid] || "").slice(0, 10) || ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() + n));
        date = dia > t0 ? dia : t0;
      } else if (due) {
        const day = due.slice(0, 10);
        // a late task that repeats stays late (it shows in red); a one-off one starts today
        date = n || day >= t0 ? day : t0;
        if (due.length > 10) {
          const d = new Date(due);
          if (Number.isFinite(d.getTime())) time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        }
      }
      out.push({ uid: i.uid, summary: String(i.summary).trim().slice(0, 200), notes: comPassos(String(i.description || "").trim() || notas[taskKey(i.summary)] || "", passos[taskKey(i.summary)]).slice(0, 2000), anexos: anexos[taskKey(i.summary)] || 0, points: todos.pointsOf(entityId, i.summary, app), every: n, date, time, done, exists: existing.has(foldText(i.summary)) });
    }
    out.sort((a, b) => (a.every || 999) - (b.every || 999) || a.summary.localeCompare(b.summary, "pt-BR"));
    return { entity_id: entityId, name: (st.attributes && st.attributes.friendly_name) || entityId, canDelete: !!(f & 2), items: out };
  }

  /**
   * Creates one Rotina da casa per chosen task ("Depois de feita" N days when it repeats in
   * the ResolvIA, "Só uma vez" otherwise) and takes the tasks out of the list.
   */
  async bring({ entity_id, calendar, uids, remove = true }) {
    const preview = this.bringPreview(entity_id);
    const feat = this.features(calendar);
    if (!/^calendar\.[a-z0-9_]+$/.test(calendar || "") || !(feat & F.CREATE)) throw coded("not_supported", "Esse calendário não aceita eventos novos");
    const want = new Set(Array.isArray(uids) ? uids : []);
    const chosen = preview.items.filter((i) => want.has(i.uid));
    if (!chosen.length) throw coded("invalid_format", "Escolha ao menos uma tarefa");
    const created = [];
    for (const it of chosen) {
      const k = { kind: "rotina", who: "", points: it.points || 0, notes: it.notes, after: it.every ? { n: it.every, unit: "dias" } : null, history: [] };
      const event = { summary: it.summary, description: buildDescription(k) };
      const [y, m, d] = it.date.split("-").map(Number);
      if (it.time) {
        const [h, mi] = it.time.split(":").map(Number);
        const s = new Date(y, m - 1, d, h, mi);
        event.start = isoWithOffset(s);
        event.end = isoWithOffset(new Date(s.getTime() + 30 * 60000));
      } else {
        event.start = it.date;
        event.end = ymd(new Date(y, m - 1, d + 1));
      }
      await this.ha.send({ type: "calendar/event/create", entity_id: calendar, event: toHAEvent(event) });
      created.push(it);
    }
    this.refreshCalendar(calendar);
    let removed = 0;
    if (remove && preview.canDelete) {
      // a done task that repeats would be created again by the ResolvIA: open it first, then delete it
      const done = created.filter((i) => i.done);
      for (const i of done) await this.todos.setDone(entity_id, i.uid, false).catch(() => {});
      if (done.length) await new Promise((r) => setTimeout(r, 1200));
      await this.ha.send({ type: "call_service", domain: "todo", service: "remove_item", service_data: { item: created.map((i) => i.uid) }, target: { entity_id } });
      removed = created.length;
      // and tell the ResolvIA (2.10.2+) to forget their repetition and points
      await this.paraResolvia("resolvia_esquecer", { entity_id, uids: created.map((i) => i.uid), tarefas: created.map((i) => i.summary), origem: "CronologIA" });
      this.todos.refresh(entity_id);
    }
    this.log.info(`Trazidas do ResolvIA (${preview.name}): ${created.length} rotinas em ${calendar}${removed ? ", tiradas da lista" : ""}`);
    this.changed();
    return { created: created.length, removed, calendar };
  }

  /** Points of a maintenance done from the ResolvIA when the name came late (Quem fez?); 1.221.0: and the name on its mark. */
  lateMaintPoints(key, cal, uid, title, who) {
    const person = this.participant(who);
    const c = key && who ? this.store.data.checks[key] : null;
    if (c) {
      this.store.setCheck(key, { ...c, by: person || who });
      this.changed();
    }
    if (!person || !key || this.store.pointsByKey(key)) return;
    const raw = this.findRaw(cal, uid);
    const k = raw && parseKind(raw.description);
    if (!k || !(k.points > 0)) return;
    this.store.addPoints({ key, who: person, points: k.points, title: title || raw.summary, kind: "manutencao", ...(c ? this.noDiaDele(Date.parse(c.at)) : {}) });
    this.changed();
  }

  async maintUndo(cal, uid) {
    const u = this.undo.get(`${cal}|${uid}`);
    if (!u || Date.now() - u.at > 30 * 60000) throw coded("not_found", "Não dá mais para desfazer");
    await this.moveRaw(cal, this.findRaw(cal, uid) || { ...u.before, uid }, u.before, u.key ? [["removePoints", u.key], ["setCheck", u.key, null]] : []);
    this.undo.delete(`${cal}|${uid}`);
    this.changed();
    this.refreshCalendar(cal);
  }

  // ---------------------------------------------------------------- sensors

  /** Mais › Configurações › Integrações › Sensores no Home Assistant (off unless turned on). */
  sensorsOn() {
    return this.store.data.app.sensors_on === true;
  }

  /** Off: the sensors go away from Home Assistant (states made by the app; nothing else to clean). */
  async removeSensors() {
    this.sensorsJson = "";
    if (!this.token) return;
    for (const entity of SENSORS) {
      try {
        await fetch(`${this.rest}/states/${entity}`, { method: "DELETE", headers: { authorization: `Bearer ${this.token}` }, signal: AbortSignal.timeout(10000) });
      } catch (err) {
        /* offline: they go with the next restart of Home Assistant */
      }
    }
  }

  /**
   * 1.198.0 (_revisao/sensores.md, SE-VA2, como o rodada_sensores do CorrerIA 1.138.0): o Home Assistant que reiniciou
   * esquece os sensores. A cada 5 minutos, o server.js pergunta pelo de remédios; sumido (404), todos vão de novo na
   * hora. true: mandou de novo (e o server.js manda os outros: o próximo compromisso e o Uso da IA).
   */
  async checkSensors() {
    if (!this.index || !this.token || !this.sensorsOn() || !this.sensorsJson) return false;
    try {
      const res = await fetch(`${this.rest}/states/${SENSORS[0]}`, { headers: { authorization: `Bearer ${this.token}` }, signal: AbortSignal.timeout(10000) });
      if (res.status !== 404) return false;
    } catch (err) {
      return false; // fora do ar: a volta seguinte vê
    }
    this.sensorsJson = "";
    this.placarFora = false;
    await this.publishSensors();
    return true;
  }

  async publishSensors() {
    if (!this.index || !this.token || !this.sensorsOn()) return;
    const ix = this.index;
    const pending = ix.meds.filter((m) => !m.taken);
    const late = ix.meds.filter((m) => m.state === "atrasado");
    const next = pending.find((m) => m.state === "depois");
    // 1.198.0 (sensores.md; o dono: «pode seguir em todas sim»): o nome «CronologIA: …» (SE-VA3), o histórico longo nos que
    // contam (SE-VA1, state_class) e três novos: o próximo remédio (SE-CR1), as rotinas atrasadas (SE-CR2) e a próxima
    // manutenção (SE-CR3)
    const now = Date.now();
    const proxima = pending.filter((m) => m.state === "depois" && m.time && Number.isFinite(msOf(m.start))).sort((a, b) => msOf(a.start) - msOf(b.start))[0] || null;
    const ms = proxima ? msOf(proxima.start) : 0;
    const desc = (m) => `${m.time ? `${m.time} ` : ""}${m.summary}${m.who ? ` (${m.who})` : ""}`;
    // Modo férias: the house rests, so no maintenance is due (the medicines go on)
    const overdue = ix.away ? [] : ix.maint.filter((m) => m.state === "vencida");
    const soon = ix.away ? [] : ix.maint.filter((m) => m.state === "perto");
    const sensors = {
      "sensor.cronologia_remedios_hoje": {
        state: pending.length,
        attributes: { friendly_name: "CronologIA: remédios a tomar hoje", icon: "mdi:pill", unit_of_measurement: "doses", state_class: "measurement", tomados: ix.meds.filter((m) => m.state === "tomado").length, pulados: ix.meds.filter((m) => m.state === "pulado").length, total: ix.meds.length, atrasados: late.map(desc), proximo: next ? desc(next) : null, pendentes: pending.map(desc) },
      },
      "binary_sensor.cronologia_remedio_atrasado": {
        state: late.length ? "on" : "off",
        attributes: { friendly_name: "CronologIA: remédio atrasado", device_class: "problem", icon: "mdi:pill-off", atrasados: late.map(desc) },
      },
      "sensor.cronologia_manutencoes_vencidas": {
        state: overdue.length,
        attributes: { friendly_name: "CronologIA: manutenções vencidas", icon: "mdi:wrench-clock", unit_of_measurement: "itens", state_class: "measurement", vencidas: overdue.map((m) => `${m.summary} (${m.due})`), proximas: soon.map((m) => `${m.summary} (${m.due})`) },
      },
      "sensor.cronologia_proximo_remedio": {
        state: proxima ? isoWithOffset(new Date(ms)) : "unknown",
        attributes: { friendly_name: "CronologIA: próximo remédio", icon: "mdi:pill-multiple", device_class: "timestamp", remedio: proxima ? proxima.summary : null, dose: proxima ? proxima.dose || null : null, quem: proxima ? proxima.who || null : null, minutos: proxima ? Math.max(0, Math.round((ms - now) / 60000)) : null },
      },
    };
    // a próxima que ainda não venceu (as vencidas estão no de manutenções vencidas); no modo férias também, só a data
    const prox = ix.maint.filter((m) => m.days >= 0).sort((a, b) => a.days - b.days || String(a.summary).localeCompare(String(b.summary), "pt-BR"))[0] || null;
    sensors["sensor.cronologia_proxima_manutencao"] = {
      state: prox ? prox.due : "unknown",
      attributes: { friendly_name: "CronologIA: próxima manutenção", icon: "mdi:wrench-outline", device_class: "date", titulo: prox ? prox.summary : null, dias: prox ? prox.days : null },
    };
    // 1.78.0: Férias (on while away: the house in away mode, the alarm on) and the routines still to do today
    const away = cleanAway(this.store.data.app.away);
    const ahead = away && away.to >= ymdOf(new Date()) ? away : null;
    sensors["binary_sensor.cronologia_ferias"] = {
      state: ix.away ? "on" : "off",
      attributes: { friendly_name: "CronologIA: férias", icon: ix.away ? "mdi:beach" : "mdi:home-outline", de: ahead ? ahead.from : null, ate: ahead ? ahead.to : null },
    };
    const chores = ix.routines.filter((r) => r.kind === "rotina");
    const todo = chores.filter((r) => !r.done);
    const descR = (r) => `${r.summary}${r.who ? ` (${dizQuem(r)})` : ""}`;
    const inPeriod = (id) => todo.filter((r) => r.period === id).length;
    sensors["sensor.cronologia_rotinas_pendentes"] = {
      state: todo.length,
      attributes: { friendly_name: "CronologIA: rotinas pendentes", icon: "mdi:broom", unit_of_measurement: "rotinas", state_class: "measurement", feitas: chores.length - todo.length, total: chores.length, manha: inPeriod("manha"), tarde: inPeriod("tarde"), noite: inPeriod("noite"), pendentes: todo.map(descR) },
    };
    // as rotinas atrasadas agora: as mesmas do número dos Gráficos (historico.js, rotinas_atrasadas)
    const atrasadas = ix.routines.filter((r) => r.late > 0 && !r.done);
    sensors["sensor.cronologia_rotinas_atrasadas"] = {
      state: atrasadas.length,
      attributes: { friendly_name: "CronologIA: rotinas atrasadas", icon: "mdi:clock-alert-outline", unit_of_measurement: "rotinas", state_class: "measurement", itens: atrasadas.map((r) => ({ rotina: r.summary, quem: r.who || null, periodo: PERIODO[r.period] || null })) },
    };
    const sc = ix.score;
    if (sc && sc.enabled) {
      sensors["sensor.cronologia_placar"] = {
        state: sc.leader || (sc.rows.some((r) => r.points > 0) ? "Empate" : "Ninguém"),
        attributes: { friendly_name: "CronologIA: placar", icon: "mdi:trophy", pontos: Object.fromEntries(sc.rows.map((r) => [r.name, r.points])), premio: sc.current.reward || (Object.keys(sc.current.prizes).length ? Object.entries(sc.current.prizes).map(([n, t]) => `${n}: ${t}`).join(" · ") : null), premios: sc.current.prizes, periodo: sc.current.label, termina: sc.current.end },
      };
    }
    // os minutos do próximo remédio mudam a cada vez: vai quando outra coisa mudou, ou a cada 10 minutos
    const json = JSON.stringify(sensors).replace(/"minutos":\d+/, "");
    if (json === this.sensorsJson && Date.now() - this.sensorsAt < 10 * 60000) return;
    this.sensorsJson = json;
    this.sensorsAt = Date.now();
    for (const [entity, body] of Object.entries(sensors)) {
      try {
        const res = await fetch(`${this.rest}/states/${entity}`, {
          method: "POST",
          headers: { authorization: `Bearer ${this.token}`, "content-type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        this.sensorsJson = "";
        return this.log.warn(`Sensor ${entity}: ${err.message}`);
      }
    }
    // 1.192.0 (a revisão: «Sim, todos»): o Usar recompensas desligado tira o sensor do placar do Home Assistant (antes,
    // ficava parado no último valor); depois dos outros; uma vez por desligada (e na primeira depois de começar)
    if (sensors["sensor.cronologia_placar"]) this.placarFora = false;
    else if (!this.placarFora) {
      this.placarFora = true;
      try {
        await fetch(`${this.rest}/states/sensor.cronologia_placar`, { method: "DELETE", headers: { authorization: `Bearer ${this.token}` }, signal: AbortSignal.timeout(10000) });
      } catch (err) {
        this.placarFora = false; // fora do ar: tenta na próxima
      }
    }
  }
}
