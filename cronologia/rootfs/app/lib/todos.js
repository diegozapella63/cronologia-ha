// Tarefas com prazo das listas de tarefas do Home Assistant (todo.*), que são
// as listas do ResolvIA. Follows every list live (todo/item/subscribe) and
// marks items done with the todo.update_item action, so whatever the ResolvIA
// does on completion (repeating tasks) keeps working.

import { foldText } from "./kinds.js";
import { CORES } from "./cores.js";

const DAY = 86400000;
/** How the ResolvIA keys its points: the task name, folded. */
export const taskKey = (s) => foldText(s).replace(/\s+/g, " ");
/** The rooms the ResolvIA shares (null when it does not use them). */
/** {todo.x: "Ana"} from the ResolvIA, checked; null when it doesn't say (before 2.42.0). */
export /** prazos_app of the ResolvIA: {todo.x: {task key: deadline}}, only well formed dates; volta: by the uid (chave). */
function cleanDues(raw, chave = taskKey) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [id, map] of Object.entries(raw)) {
    if (!isTodo(id) || !map || typeof map !== "object") continue;
    const m = {};
    for (const [k, v] of Object.entries(map)) if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?$/.test(v)) m[chave(k)] = v;
    if (Object.keys(m).length) out[id] = m;
  }
  return out;
}

/** 1.232.5: {lista: {taskKey: valor}} do que o ResolvIA guarda pelo nome da tarefa; vale(v) -> o valor certo, ou nada. */
function porTarefa(raw, vale) {
  const out = {};
  for (const [id, map] of Object.entries(raw && typeof raw === "object" ? raw : {})) {
    if (!isTodo(id) || !map || typeof map !== "object") continue;
    const certos = Object.entries(map).map(([k, v]) => [taskKey(k), vale(v)]).filter(([, v]) => v);
    if (certos.length) out[id] = Object.fromEntries(certos);
  }
  return out;
}

function cleanOwners(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const [id, name] of Object.entries(raw).slice(0, 200)) if (isTodo(id) && typeof name === "string" && name.trim()) out[id] = name.trim().slice(0, 80);
  return out;
}

function cleanRooms(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.lista)) return null;
  const lista = raw.lista
    .filter((c) => c && typeof c.id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(c.id))
    .slice(0, 2000)
    // tipo "bens" (ResolvIA 2.62.0): the area Bens of the InventarIA (house, car: outside the house), not a room of the house;
    // cor (ResolvIA 2.169.0, 1.214.0 here): the color of the room in the InventarIA (an id of the palette of 12)
    .map((c) => ({ id: c.id, nome: String(c.nome || c.id).slice(0, 120), ...(typeof c.comodo === "string" ? { comodo: c.comodo.slice(0, 60) } : {}), ...(c.tipo === "bens" ? { tipo: "bens" } : {}), ...(CORES.includes(c.cor) ? { cor: c.cor } : {}) }));
  if (!lista.length) return null;
  const tarefas = {};
  for (const [list, map] of Object.entries(raw.tarefas && typeof raw.tarefas === "object" ? raw.tarefas : {})) {
    if (!isTodo(list) || !map || typeof map !== "object") continue;
    tarefas[list] = {};
    // one id, or a list (ResolvIA 2.31: several items of a task, so several rooms)
    for (const [k, v] of Object.entries(map)) {
      const ids = (Array.isArray(v) ? v : [v]).filter((x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(x));
      if (ids.length) tarefas[list][k] = [...new Set(ids)].slice(0, 40);
    }
  }
  return { lista, tarefas };
}
// TodoListEntityFeature
export const TODO_F = { CREATE: 1, DELETE: 2, UPDATE: 4, MOVE: 8, DUE_DATE: 16, DUE_DATETIME: 32, DESCRIPTION: 64 };
const isTodo = (id) => typeof id === "string" && /^todo\.[a-z0-9_]+$/.test(id);
/** How often a task comes back in the ResolvIA, in days (null when it doesn't repeat). */
const everyOf = (app, list, uid) => {
  const n = Number(app && app.repete && app.repete[list] && app.repete[list][uid]);
  return Number.isFinite(n) && n > 0 ? Math.min(3650, Math.round(n)) : null;
};
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const coded = (code, message) => Object.assign(new Error(message), { code });

/** 1.159.0: the listas of the ResolvIA ([{id, nome, cor}]) as {todo.x: {nome, cor}}; anything else is left out. */
export function cleanListas(v) {
  const out = {};
  if (!Array.isArray(v)) return out;
  for (const l of v) {
    if (!l || !isTodo(l.id) || out[l.id]) continue;
    const nome = String(l.nome || "").trim().slice(0, 80);
    const cor = /^#[0-9a-f]{6}$/i.test(String(l.cor || "")) ? String(l.cor) : "";
    if (nome) out[l.id] = { nome, ...(cor ? { cor } : {}) };
  }
  return out;
}

/** Due of an item as a moment: date-only dues count from the start of that day. */
function dueMs(due) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(due)) {
    const [y, m, d] = due.split("-").map(Number);
    return new Date(y, m - 1, d).getTime();
  }
  return Date.parse(due);
}

export class Todos {
  constructor({ ha, log, onChange, readApp = null }) {
    this.ha = ha;
    this.log = log;
    this.onChange = onChange;
    this.readApp = readApp; // () => contents of share/resolvia/integracao.json
    this.appCache = null;
    this.states = new Map(); // todo.x -> state
    this.items = new Map(); // todo.x -> items
    this.subs = new Map(); // todo.x -> {sub, poll}
  }

  /** A to-do list appeared, changed or went away (from get_states / state_changed). */
  setState(id, st) {
    if (!isTodo(id)) return;
    if (st) this.states.set(id, st);
    else this.states.delete(id);
    this.sync();
  }

  sync() {
    for (const id of this.states.keys()) if (!this.subs.has(id)) this.follow(id);
    for (const [id, s] of this.subs) {
      if (this.states.has(id)) continue;
      if (s.sub) s.sub.unsubscribe();
      if (s.poll) clearInterval(s.poll);
      this.subs.delete(id);
      this.items.delete(id);
      this.onChange();
    }
  }

  follow(id) {
    const s = { sub: null, poll: null };
    this.subs.set(id, s);
    s.sub = this.ha.subscribe(
      { type: "todo/item/subscribe", entity_id: id },
      (ev) => {
        this.items.set(id, (ev && ev.items) || []);
        this.onChange();
      },
      (err) => {
        // Older Home Assistant: read the list every 2 minutes.
        if (err && err.code === "unknown_command" && !s.poll) {
          const read = () =>
            this.ha
              .send({ type: "todo/item/list", entity_id: id })
              .then((r) => {
                this.items.set(id, (r && r.items) || []);
                this.onChange();
              })
              .catch(() => {});
          read();
          s.poll = setInterval(read, 120000);
        } else if (err) this.log.warn(`Não consegui acompanhar ${id}: ${err.message}`);
      },
    );
  }

  /** After a change made here on a polled list. */
  refresh(id) {
    const s = this.subs.get(id);
    if (!s || !s.poll) return;
    this.ha
      .send({ type: "todo/item/list", entity_id: id })
      .then((r) => {
        this.items.set(id, (r && r.items) || []);
        this.onChange();
      })
      .catch(() => {});
  }

  /**
   * The ResolvIA app, when it runs in this Home Assistant: it rewrites
   * share/resolvia/integracao.json every 15 minutes, so an old file means it
   * was stopped or removed. fresh: past the copy of up to a minute (Trazer uma lista, 1.232.4).
   */
  app(now = Date.now(), { fresh = false } = {}) {
    if (!this.readApp) return null;
    if (!fresh && this.appCache && Math.abs(now - this.appCache.at) < 60000) return this.appCache.value;
    let value = null;
    try {
      const j = this.readApp();
      const t = Date.parse(j && j.gravado_em);
      if (j && (j.app === "resolvia" || j.app === "ResolvIA") && Number.isFinite(t) && now - t < 2 * 3600000) { // the id, or the name of before
        value = {
          versao: String(j.versao || "").slice(0, 20),
          // prazos: false when Controlar prazos is off there (2.15.0+): Novo › Tarefa offers no deadline
          prazos: j.prazos !== false,
          semPrazo: Array.isArray(j.sem_prazo) ? j.sem_prazo.filter(isTodo) : [],
          // prazos_app: the deadlines the ResolvIA keeps for the lists whose integration takes no date (2.58.0+):
          // {list: {task key: "AAAA-MM-DD" | "AAAA-MM-DDTHH:MM:SS"}}
          prazosApp: cleanDues(j.prazos_app),
          // notas_app e anexos (ResolvIA 2.185.6+): as observações que ele guarda de uma lista que não as aceita, e quantos anexos
          // cada tarefa tem lá ({lista: {taskKey: texto ou quantos}}), para o Trazer uma lista
          notasApp: porTarefa(j.notas_app, (v) => (typeof v === "string" ? v.trim().slice(0, 2000) : "")),
          anexos: porTarefa(j.anexos, (v) => (Number.isInteger(v) && v > 0 ? Math.min(v, 99) : 0)),
          // passos (ResolvIA 2.188.0+): os textos dos passos de cada tarefa, para o Trazer não os perder
          passos: porTarefa(j.passos, (v) => {
            const certos = (Array.isArray(v) ? v : []).filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, 200));
            return certos.length ? certos.slice(0, 60) : null;
          }),
          // com_prazo_app: the lists whose deadline the ResolvIA keeps (2.59.0+): Adicionar › Tarefa offers one there
          // and sends it in resolvia_comodo (Home Assistant takes no date in them)
          comPrazoApp: Array.isArray(j.com_prazo_app) ? j.com_prazo_app.filter(isTodo) : [],
          pontos: j.pontos && typeof j.pontos === "object" ? j.pontos : {},
          // repete: how often each task comes back in the ResolvIA ({list: {uid: days}}), 2.9.1 or newer
          repete: j.repete && typeof j.repete === "object" ? j.repete : {},
          // volta: the day each finished one comes back there ({list: {uid: "AAAA-MM-DD"}}), 2.185.5 or newer
          volta: cleanDues(j.volta, String),
          // comodos: the rooms of the InventarIA, when the ResolvIA uses them (2.28.0+): {lista: [{id, nome, cor?}], tarefas: {list: {task key: id}}}
          comodos: cleanRooms(j.comodos),
          // equipamentos: the items of the InventarIA (2.29.0+): {lista: [{id, nome, comodo}], tarefas: {list: {task key: id}}}
          equipamentos: cleanRooms(j.equipamentos),
          // donos: whose each list is, chosen there (Personalizar › De quem é, 2.42.0+); null for an older ResolvIA
          donos: cleanOwners(j.donos),
          // listas: the lists as the ResolvIA shows them (its name and color, 2.103.0+), {list: {nome, cor}}; 1.159.0 (o
          // dono, com o print da Lista do ResolvIA: "no cronologia não parece ser os mesmos nomes")
          listas: cleanListas(j.listas),
          // inativas: the lists unmarked there (Mais › Listas, ResolvIA 2.151.0+); 1.180.0 (o dono: "as listas inativas no
          // resolvia continuam aparecendo no cronologia para adicionar, não faz sentido"): left out here too
          inativas: Array.isArray(j.inativas) ? j.inativas.filter(isTodo) : [],
          // tela: o endereço da tela do ResolvIA no navegador (2.139.0+); 1.167.0 (o dono: "quando eu clicar na tarefa do
          // agora do cronologia abrir o editar padrão do resolvia"): a janela de lá, <tela>/?novo=item&janela=1&editar=…
          tela: typeof j.tela === "string" && /^\/api\/hassio_ingress\/[A-Za-z0-9_-]{8,128}$/.test(j.tela) ? j.tela : null,
        };
      }
    } catch (e) {
      /* not installed, or no share folder */
    }
    this.appCache = { at: now, value };
    return value;
  }

  /**
   * Lists and the items with a due date: every late one (1.232.4: until it is done, as in the ResolvIA; it was gone after
   * 62 days), the open ones of the next 2 months, and the done ones from 2 days back (to show ✓).
   */
  index(now = Date.now(), hidden = [], { undated = false, exclude = null } = {}) {
    const today = new Date(now);
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const off = new Set(hidden);
    const app = this.app(now);
    const turnedOff = new Set((app && app.semPrazo) || []);
    // Controlar prazos off in the ResolvIA (1.68.0): no list has deadlines, the dates there are only information
    const allOff = !!app && app.prazos === false;
    const inativas = new Set((app && app.inativas) || []);
    const lists = [];
    const items = [];
    for (const [id, st] of this.states) {
      // a list unmarked in the ResolvIA: not its tasks, nor to add one there (1.180.0)
      if (inativas.has(id)) continue;
      const look = app && app.listas[id];
      const name = (look && look.nome) || (st.attributes && st.attributes.friendly_name) || id;
      // the tasks kept by Levar para o ResolvIA are the maintenance and routines of this app: left out
      let all = (this.items.get(id) || []).filter((i) => !(exclude && exclude.has(`${id}|${i.uid}`)));
      const features = Number((st.attributes && st.attributes.supported_features) || 0);
      // A deadline is only what someone set. A list that doesn't let you set
      // one gets its dates from the integration ("unavailable since…"): those
      // are never tasks with a deadline. The ResolvIA can also turn a list's
      // deadlines off (sem_prazo).
      // A list without dates whose deadlines the ResolvIA keeps (prazos_app, 1.72.0): its open tasks get them
      const kept = !allOff && app && app.prazosApp[id];
      if (kept) all = all.map((i) => (i.status !== "completed" && !i.due && kept[taskKey(i.summary)] ? { ...i, due: kept[taskKey(i.summary)] } : i));
      // the screen sees the dates on in a list whose deadline the ResolvIA keeps (appDue: the date goes to the ResolvIA)
      const appDue = this.appDue(id, app);
      const info = kept || appDue ? null : !(features & (TODO_F.DUE_DATE | TODO_F.DUE_DATETIME)) ? "integracao" : allOff || turnedOff.has(id) ? "resolvia" : null;
      const withDue = info ? [] : all.filter((i) => i.due && i.status !== "completed");
      lists.push({ id, name, ...(look && look.cor ? { cor: look.cor } : {}), features: appDue ? features | TODO_F.DUE_DATE | TODO_F.DUE_DATETIME : features, ...(appDue ? { appDue: true } : {}), info, open: all.filter((i) => i.status !== "completed").length, due: withDue.length, overdue: withDue.filter((i) => dueMs(i.due) < (i.due.length > 10 ? now : t0)).length, hidden: off.has(id), unavailable: st.state === "unavailable" });
      if (off.has(id)) continue;
      if (undated) {
        // Agora › tasks without a due date (or whose dates aren't deadlines), pending only
        for (const i of all) {
          if (!i.uid || i.status === "completed" || (i.due && !info)) continue;
          items.push({ key: `todo|${id}|${i.uid}`, list: id, listName: name, uid: i.uid, summary: i.summary || "", description: i.description || "", due: null, allDay: true, done: false, overdue: false, days: null, undated: true, points: this.pointsOf(id, i.summary, app), room: this.roomOf(id, i.summary, app), equip: this.equipOf(id, i.summary, app), rooms: this.roomsOf(id, i.summary, app), equips: this.equipsOf(id, i.summary, app), every: everyOf(app, id, i.uid) });
        }
      }
      if (info) continue;
      for (const i of all) {
        if (!i.due || !i.uid) continue;
        const at = dueMs(i.due);
        if (!Number.isFinite(at)) continue;
        const done = i.status === "completed";
        if (at > t0 + 62 * DAY || (done && at < t0 - 2 * DAY)) continue;
        const allDay = i.due.length === 10;
        items.push({
          key: `todo|${id}|${i.uid}`,
          list: id,
          listName: name,
          uid: i.uid,
          summary: i.summary || "",
          description: i.description || "",
          due: i.due,
          allDay,
          done,
          overdue: !done && (allDay ? at < t0 : at < now),
          points: this.pointsOf(id, i.summary, app),
          room: this.roomOf(id, i.summary, app),
          equip: this.equipOf(id, i.summary, app),
          rooms: this.roomsOf(id, i.summary, app),
          equips: this.equipsOf(id, i.summary, app),
          every: everyOf(app, id, i.uid),
          days: Math.round((new Date(new Date(at).getFullYear(), new Date(at).getMonth(), new Date(at).getDate()).getTime() - t0) / DAY),
        });
      }
    }
    // with a due date first (by date), then the ones without. Same date (or no date): the most
    // frequent first (todo dia, a cada 2 dias… then the ones that don't repeat), then by list and name.
    const order = (t) => (t.undated ? Infinity : dueMs(t.due));
    const freq = (t) => t.every || Infinity;
    items.sort(
      (a, b) =>
        order(a) - order(b) ||
        freq(a) - freq(b) ||
        (a.undated && b.undated ? a.listName.localeCompare(b.listName, "pt-BR") : 0) ||
        a.summary.localeCompare(b.summary, "pt-BR", { numeric: true }),
    );
    // keep the card light: at most 60 tasks without a due date
    let n = 0;
    for (let k = 0; k < items.length; ) {
      if (items[k].undated && ++n > 60) items.splice(k, 1);
      else k++;
    }
    lists.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    return { lists, items, today: ymd(today), app: app ? { versao: app.versao, prazos: app.prazos, comodos: app.comodos ? app.comodos.lista : [], equipamentos: app.equipamentos ? app.equipamentos.lista : [], donos: app.donos, tela: app.tela } : null };
  }

  /** The rooms of a task in the ResolvIA ([{id, nome}]; several when its items are in several rooms). */
  roomsOf(list, summary, app = this.app()) {
    const c = app && app.comodos;
    const ids = (c && c.tarefas[list] && c.tarefas[list][taskKey(summary)]) || [];
    return ids.map((id) => c.lista.find((x) => x.id === id)).filter(Boolean).map((r) => ({ id: r.id, nome: r.nome }));
  }

  /** The (first) room of a task in the ResolvIA ({id, nome}), or null. */
  roomOf(list, summary, app = this.app()) {
    return this.roomsOf(list, summary, app)[0] || null;
  }

  /** The items of a task in the ResolvIA ([{id, nome, comodo}]). */
  equipsOf(list, summary, app = this.app()) {
    const c = app && app.equipamentos;
    const ids = (c && c.tarefas[list] && c.tarefas[list][taskKey(summary)]) || [];
    return ids.map((id) => c.lista.find((x) => x.id === id)).filter(Boolean).map((r) => ({ id: r.id, nome: r.nome, comodo: r.comodo || "" }));
  }

  /** The (first) item of a task in the ResolvIA ({id, nome, comodo}), or null. */
  equipOf(list, summary, app = this.app()) {
    return this.equipsOf(list, summary, app)[0] || null;
  }

  /** Points the ResolvIA gives for a task (0 when none or no ResolvIA). */
  pointsOf(list, summary, app = this.app()) {
    const map = app && app.pontos && app.pontos[list];
    const n = map && Number(map[taskKey(summary)]);
    return Number.isFinite(n) && n > 0 ? Math.min(1000, Math.round(n)) : 0;
  }

  /** The summary of a task, for the points. */
  summaryOf(list, uid) {
    const i = (this.items.get(list) || []).find((x) => x.uid === uid);
    return i ? i.summary || "" : "";
  }

  /** Whether the ResolvIA keeps the deadline of a list (it takes no date): com_prazo_app, with Controlar prazos on. */
  appDue(id, app = this.app()) {
    return !!app && app.prazos !== false && app.comPrazoApp.includes(id);
  }

  /**
   * New task with a due date (todo.add_item). In a list whose deadline the ResolvIA keeps, the date doesn't go to
   * Home Assistant: it comes back ({prazo}) for the resolvia_comodo event.
   */
  async add(id, { summary, date, time, description }) {
    const st = this.states.get(id);
    if (!isTodo(id) || !st) throw coded("invalid_format", "Escolha uma lista");
    const appDue = this.appDue(id);
    const f = Number((st.attributes && st.attributes.supported_features) || 0) | (appDue ? TODO_F.DUE_DATE | TODO_F.DUE_DATETIME : 0);
    if (!(f & TODO_F.CREATE)) throw coded("not_supported", "Essa lista não aceita tarefas novas");
    const text = String(summary || "").trim().slice(0, 255);
    if (!text) throw coded("invalid_format", "Dê um nome à tarefa");
    const data = { item: text };
    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw coded("invalid_format", "Data inválida");
      if (time) {
        if (!/^\d{2}:\d{2}$/.test(time)) throw coded("invalid_format", "Horário inválido");
        if (!(f & TODO_F.DUE_DATETIME)) throw coded("not_supported", "Essa lista não aceita prazo com horário");
        data.due_datetime = `${date} ${time}:00`;
      } else {
        if (!(f & TODO_F.DUE_DATE)) throw coded("not_supported", "Essa lista não aceita prazo");
        data.due_date = date;
      }
    }
    const notes = String(description || "").trim().slice(0, 4000);
    if (notes && f & TODO_F.DESCRIPTION) data.description = notes;
    const prazo = appDue ? data.due_datetime || data.due_date || null : null;
    if (appDue) {
      delete data.due_date;
      delete data.due_datetime;
    }
    await this.ha.send({ type: "call_service", domain: "todo", service: "add_item", service_data: data, target: { entity_id: id } });
    this.refresh(id);
    return prazo ? { prazo: prazo.replace(" ", "T") } : {};
  }

  /** Marks an item done (or open again) in Home Assistant. */
  async setDone(id, uid, done) {
    if (!isTodo(id) || !this.states.has(id)) throw coded("invalid_format", "Lista de tarefas inválida");
    if (typeof uid !== "string" || !uid) throw coded("invalid_format", "Tarefa inválida");
    await this.ha.send({ type: "call_service", domain: "todo", service: "update_item", service_data: { item: uid, status: done ? "completed" : "needs_action" }, target: { entity_id: id } });
    this.refresh(id);
  }
}
