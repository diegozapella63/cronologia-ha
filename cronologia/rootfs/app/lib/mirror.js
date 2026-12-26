// Levar para o ResolvIA: each maintenance and each routine of the house becomes
// one task in a to-do list of Home Assistant (the ResolvIA lists), with its next
// date. Concluding that task there (ResolvIA, Alexa, the Home Assistant screen)
// counts as done here, and the task comes back with the next date, like the
// repeating tasks of the ResolvIA.
//
// Who did it: the ResolvIA sends cronologia_pontos with the key
// "espelho|todo.x|<uid>" right after concluding (see Home.onPoints). The
// completion is processed a few seconds after it is seen in the list, so that
// event can say who gets the points; without it, it counts as done with no points.
//
// The maintenance and the routines can go to different lists (1.59.0): app.mirror {maint_list, routine_list};
// up to 1.58 one list and a switch for each ({list, maint, routine}), still read.
// Links live in store.data.mirror: {source key: {list, uid, tag, type, cal, evUid, written, lastDone, gone}}.
// Each task carries a marker "[cr:<tag>]" in its notes, so it is found again after a restart.
import crypto from "node:crypto";
import { foldText, mirrorLists, partIdOf, partsRest, umaVezPassadas } from "./kinds.js";

/** Quando foi feito, só do que esperou este app abrir (mais de um minuto entre o aviso e a chegada dele); senão, 0. */
const esperou = (em, chegou = Date.now()) => (chegou - em > 60000 ? em : 0);
/** Today as YYYY-MM-DD in the local time (the key of a maintenance done today, as in home.js). */
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const TF = { CREATE: 1, DELETE: 2, UPDATE: 4, DUE_DATE: 16, DUE_DATETIME: 32, DESCRIPTION: 64 };
const DAY = 86400000;
const WAIT_WHO_MS = 3000; // after a completion is seen, wait this long for the ResolvIA to say who
const SAIU_MS = 30 * 60000; // e por quanto tempo o que o ResolvIA diz de uma feita que já saiu da lista ainda vale
const AHEAD_DAYS = 60;
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hmOf = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const tagOf = (src) => crypto.createHash("sha1").update(src).digest("hex").slice(0, 8);
const MARK_RE = /\[cr:([0-9a-f]{8})\]/;
/** The tag of the "[cr:<tag>]" marker in the notes of an item, or null. */
const markOf = (i) => (i.description && (MARK_RE.exec(i.description) || [])[1]) || null;
/** Whether a record of the mirror is linked to that item of a list. */
const linkedTo = (recs, uid) => Object.values(recs).some((x) => x.uid === uid);
const msOf = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00`).getTime() : Date.parse(s));

/** The due of a to-do item as "YYYY-MM-DD" or "YYYY-MM-DD HH:MM" (local time). */
function dueKeyOfItem(due) {
  if (!due) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(due)) return due;
  const t = new Date(due);
  return Number.isNaN(t.getTime()) ? "" : `${ymd(t)} ${hmOf(t)}`;
}

export class Mirror {
  /** enabled(): Mais › Configurações › Integrações › Tarefas do ResolvIA › Usar a integração (off: the tasks leave the list). */
  /** scored(): the placar is on (off: the tasks go without "+N pontos", since nobody gets them). */
  constructor({ ha, store, todos, home, log, onChange = () => {}, enabled = () => true, scored = () => true }) {
    this.enabled = enabled;
    this.scored = scored;
    this.ha = ha;
    this.store = store;
    this.todos = todos;
    this.home = home;
    this.log = log;
    this.onChange = onChange;
    this.timer = null;
    this.busy = false;
    this.again = false;
    this.pending = new Map(); // source key -> {timer, who}
    this.hints = new Map(); // "list|uid" -> {who, at, em}: who was said before the completion was seen (em: when, there)
    this.saiu = new Map(); // "list|uid" -> the record of a task done that left the list (the ones of one time)
    this.atrasados = new Map(); // source key -> em: the ones done with this app closed, being marked now
    this.problem = null;
  }

  /** 1.232.5: algo feito antes desse dia, com este app fechado, ainda a caminho? O placar espera por ele para fechar o período. */
  chegando(fim) {
    const antes = (em) => localDay(new Date(em)) < fim;
    return [...this.atrasados.values()].some(antes) || [...this.hints.keys()].some((key) => {
      const h = this.hint(key);
      return !!h && !!esperou(h.em, h.at) && antes(h.em);
    });
  }

  settings() {
    return mirrorLists(this.store.data.app.mirror);
  }

  /** What the sync works with: nothing while the ResolvIA integration is off. */
  active() {
    return this.enabled() ? this.settings() : { maint_list: null, routine_list: null };
  }

  get recs() {
    return this.store.data.mirror || (this.store.data.mirror = {});
  }

  /** "todo.x|uid" of every task kept by the mirror (left out of the Tarefas card). */
  uids() {
    const out = new Set();
    for (const r of Object.values(this.recs)) if (r.uid) out.add(`${r.list}|${r.uid}`);
    return out;
  }

  /** For the ResolvIA: {list: {uid: {pontos, tipo, cal, ev}}}; 1.183.0: the calendar and the event, so the ResolvIA and
   *  the InventarIA open the Editar of here (?editar=<cal>|<ev>&janela=1). */
  published() {
    const out = {};
    if (!this.enabled()) return out;
    for (const r of Object.values(this.recs)) {
      if (!r.uid || !r.written) continue;
      (out[r.list] || (out[r.list] = {}))[r.uid] = { pontos: r.written.points || 0, tipo: r.type, ...(r.cal && r.evUid ? { cal: r.cal, ev: r.evUid } : {}) };
    }
    return out;
  }

  /** For Mais › Configurações › Integrações: how many tasks are in the list, and any problem. */
  status() {
    const st = this.settings();
    const n = Object.values(this.recs).filter((r) => r.uid && r.list === (r.type === "manutencao" ? st.maint_list : st.routine_list)).length;
    return { ...st, count: n, problem: this.problem };
  }

  schedule(ms = 1200) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sync().catch((err) => this.log.warn(`Levar para o ResolvIA: ${err.message}`)), ms);
  }

  start() {
    setInterval(() => this.schedule(0), 2 * 60 * 1000);
    this.schedule(4000);
  }

  // ---------------------------------------------------------------- what should be there

  /** One entry per maintenance and per routine (the series), with its next date. */
  desired(now = Date.now()) {
    const st = this.active();
    const out = new Map();
    if (!st.maint_list && !st.routine_list) return out;
    const ix = this.home.index || {};
    const scored = this.scored();
    if (st.maint_list) {
      for (const m of ix.maint || []) {
        if (!m.uid || !m.due) continue;
        const src = `maint|${m.cal}|${m.uid}`;
        out.set(src, { src, list: st.maint_list, type: "manutencao", cal: m.cal, evUid: m.uid, summary: m.summary, dueKey: m.due, allDay: true, points: scored ? m.points || 0 : 0, notes: m.notes || "", occKey: m.key, rrule: !!m.repeating, room: m.room || "", equip: m.equip || "", rooms: m.rooms || [], equips: m.equips || [] });
      }
    }
    if (st.routine_list) {
      const t0 = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), new Date(now).getDate()).getTime();
      const { checks, parts, app, uma_vez: desde } = this.store.data;
      const best = new Map(); // series -> earliest occurrence not done, from today on
      const occs = [...this.home.occurrences()];
      const passadas = umaVezPassadas({ occurrences: occs, checks, parts, feriados: app.feriados !== false, now, emCurso: true, desde });
      for (const o of occs) {
        if (o.k.kind !== "rotina" || !o.raw.uid) continue;
        // a routine that comes back N days after done is a single event: its date is the next one, even when late (1.232.4: and
        // one of one time that was left to do: it stays in the list, late, until it is done)
        if ((o.k.after && !o.raw.rrule) || passadas.get(o.raw)) {
          best.set(`rotina|${o.cal}|${o.raw.uid}`, o);
          continue;
        }
        if (o.start < t0 || o.start > t0 + AHEAD_DAYS * DAY || checks[o.key]) continue;
        const sid = `rotina|${o.cal}|${o.raw.uid}`;
        const cur = best.get(sid);
        if (!cur || o.start < cur.start) best.set(sid, o);
      }
      for (const [src, o] of best) {
        const d = new Date(o.start);
        // Feito em parte: na lista, os pontos que faltam, os que o resto dá aqui
        const pc = parts[partIdOf(o.cal, o.raw, o.k, o.key, parts)];
        out.set(src, { src, list: st.routine_list, type: "rotina", cal: o.cal, evUid: o.raw.uid, summary: o.raw.summary || "Rotina", dueKey: o.allDay ? ymd(d) : `${ymd(d)} ${hmOf(d)}`, allDay: o.allDay, points: scored ? partsRest(o.k.points, pc) : 0, notes: o.k.notes || "", occKey: o.key, room: o.k.room || "", equip: o.k.equip || "", rooms: o.k.rooms || [], equips: o.k.equips || [] });
      }
    }
    return out;
  }

  /**
   * The room and the equipment of a maintenance go with its task to the ResolvIA (its ids, from the
   * lists it shares), once per change.
   */
  async shareLinks(list, d, r) {
    if (d.type !== "manutencao" && d.type !== "rotina") return;
    // a routine only once it has a room here (or had one: to clear it); a room set in the ResolvIA stays
    if (d.type === "rotina" && !(d.rooms || []).length && !d.room && !(d.equips || []).length && !d.equip && !r.links) return;
    const app = this.todos.app();
    const rooms = (app && app.comodos && app.comodos.lista) || [];
    const items = (app && app.equipamentos && app.equipamentos.lista) || [];
    if (!rooms.length && !items.length) return;
    const f = (s) => foldText(s || "");
    const roomNames = d.rooms && d.rooms.length ? d.rooms : d.room ? [d.room] : [];
    const equipNames = d.equips && d.equips.length ? d.equips : d.equip ? [d.equip] : [];
    // every room (several: a list, the ResolvIA keeps them all)
    const roomIds = [...new Set(roomNames.map((n) => (rooms.find((c) => f(c.nome) === f(n)) || {}).id).filter(Boolean))];
    // several items: the ResolvIA keeps them all (and their rooms); by the name, the one in the first room,
    // else in one of the rooms, else any
    const pick = (n) => {
      const same = items.filter((x) => f(x.nome) === f(n));
      return same.find((x) => roomNames.length && f(x.comodo) === f(roomNames[0])) || same.find((x) => roomNames.some((r) => f(x.comodo) === f(r))) || same[0];
    };
    const equips = [...new Set(equipNames.map((n) => (pick(n) || {}).id).filter(Boolean))];
    const want = `${roomIds.join(",")}|${equips.join(",")}|${d.summary}`;
    if (r.links === want) return;
    const event_data = { entity_id: list, tarefa: d.summary, origem: "CronologIA" };
    if (rooms.length) event_data.comodo = roomIds.length > 1 ? roomIds : roomIds[0] || null;
    if (items.length) event_data.equipamento = equips.length > 1 ? equips : equips[0] || null;
    await this.home.paraResolvia("resolvia_comodo", event_data);
    r.links = want;
  }

  /** The fields for todo.add_item / update_item, as far as the list supports them. */
  fields(d, features, tag) {
    const out = {};
    if (d.allDay || !(features & TF.DUE_DATETIME)) {
      if (features & TF.DUE_DATE) out.due_date = d.dueKey.slice(0, 10);
    } else out.due_datetime = `${d.dueKey}:00`;
    if (features & TF.DESCRIPTION) {
      const what = d.type === "rotina" ? "Rotina da casa" : "Manutenção";
      out.description = `${d.notes ? `${d.notes}\n\n` : ""}${what} do CronologIA${d.points ? ` · +${d.points} pontos` : ""} [cr:${tag}]`;
    }
    return out;
  }

  /** What the item would look like after writing `d` (to compare with what is there). */
  written(d, features, tag) {
    const f = this.fields(d, features, tag);
    const dueKey = f.due_datetime ? d.dueKey : f.due_date || "";
    return { summary: d.summary, dueKey, description: f.description || null, occKey: d.occKey, points: d.points, type: d.type };
  }

  async call(list, service, data) {
    await this.ha.send({ type: "call_service", domain: "todo", service, service_data: data, target: { entity_id: list } });
  }

  // ---------------------------------------------------------------- sync

  async sync() {
    if (this.busy) {
      this.again = true;
      return;
    }
    this.busy = true;
    let changed = false;
    try {
      if (this.home.recados) await this.home.recados.conferir(); // 1.232.4: quem fez, dito com este app fechado, antes de ver o que foi feito
      const want = this.desired();
      const recs = this.recs;
      // tasks of another list, or of something that isn't wanted anymore: out
      for (const [src, r] of Object.entries(recs)) {
        const d = want.get(src);
        if (d && r.list === d.list) continue;
        if (this.pending.has(src)) continue;
        if (!d && r.cal && !this.home.leu(r.cal)) continue; // 1.221.0: o app acabou de abrir, e o calendário dela não chegou
        await this.remove(r);
        this.lembrarSaida(r);
        delete recs[src];
        changed = true;
      }
      this.problem = null;
      if (!want.size) return;
      // each list chosen (one for the maintenance, one for the routines, or the same)
      const ready = new Map();
      for (const list of new Set([...want.values()].map((d) => d.list))) {
        const lstate = this.todos.states.get(list);
        const items = this.todos.items.get(list);
        if (!lstate || !items) {
          if (!lstate) this.problem = this.problem || "A lista escolhida não existe mais no Home Assistant.";
          continue;
        }
        const features = Number((lstate.attributes && lstate.attributes.supported_features) || 0);
        if (!(features & TF.CREATE) || !(features & TF.UPDATE)) {
          this.problem = this.problem || "Essa lista não deixa criar e editar tarefas. Escolha outra (uma Lista de tarefas local, por exemplo).";
          continue;
        }
        ready.set(list, { features, items });
      }
      for (const [src, d] of want) {
        const L = ready.get(d.list);
        if (!L) continue;
        const { features, items } = L;
        const list = d.list;
        let r = recs[src];
        if (!r) {
          r = recs[src] = { list, uid: null, tag: tagOf(src), type: d.type, cal: d.cal, evUid: d.evUid };
          changed = true;
        }
        r.cal = d.cal;
        r.evUid = d.evUid;
        const target = this.written(d, features, r.tag);
        let item = r.uid ? items.find((i) => i.uid === r.uid) : null;
        const lost = !!r.uid && !item;
        // 1.182.1: without the link (a new task, or the list read empty for a moment or gave it another id), first its
        // marker or, in a list without notes, its name (a task of no other one); before, a list without notes kept the
        // link lost and added the task again at the next date, and the copies piled up
        if (!item) item = items.find((i) => markOf(i) === r.tag) || (features & TF.DESCRIPTION ? null : items.find((i) => i.summary === d.summary && i.status !== "completed" && !linkedTo(recs, i.uid))) || null;
        if (lost && !item) {
          // deleted in the list: respected until the next date
          r.gone = target.dueKey || target.occKey;
          r.uid = null;
          changed = true;
          continue;
        }
        if (!item) {
          if (r.gone && r.gone === (target.dueKey || target.occKey)) continue;
          if (r.adding && Date.now() - r.adding < 15000) continue;
          await this.call(list, "add_item", { item: d.summary, ...this.fields(d, features, r.tag) });
          await this.shareLinks(list, d, r);
          r.adding = Date.now();
          r.written = target;
          delete r.gone;
          this.todos.refresh(list);
          changed = true;
          continue;
        }
        if (r.uid !== item.uid) {
          r.uid = item.uid;
          changed = true;
        }
        delete r.adding;
        delete r.gone;
        // 1.232.4: por fazer aqui e na lista, depois de já feita: o Desfazer foi na agenda (ou marcar falhou). A próxima conclusão
        // vale de novo (o lastDone que ficava a fazia voltar à lista sem contar). Com a marca ali, é a data nova que não chegou
        if (item.status !== "completed" && r.lastDone && r.lastDone.occKey === d.occKey && !this.store.data.checks[r.lastDone.pointsKey]) {
          r.lastDone = null;
          changed = true;
        }
        await this.dropCopies(list, features, items, item, d, r, want);
        if (item.status === "completed") {
          // concluded in the list: counts as done here (unless we already did it and only need to bring it back)
          const done = r.lastDone && r.lastDone.occKey === (r.written && r.written.occKey);
          const vez = !done && r.written ? this.vezFeita(r, d) : null;
          if (vez) {
            r.written.occKey = vez;
            this.completionSeen(src, r);
            continue;
          }
          if (this.pending.has(src)) continue;
        }
        await this.shareLinks(list, d, r);
        const same = item.status !== "completed" && item.summary === target.summary && dueKeyOfItem(item.due) === target.dueKey && (target.description == null || (item.description || "") === target.description);
        if (same) {
          if (!r.written || r.written.occKey !== target.occKey || r.written.points !== target.points) {
            r.written = target;
            changed = true;
          }
          continue;
        }
        const data = { item: item.uid, status: "needs_action", ...this.fields(d, features, r.tag) };
        if (item.summary !== d.summary) data.rename = d.summary;
        await this.call(list, "update_item", data);
        r.written = target;
        changed = true;
        this.todos.refresh(list);
      }
    } finally {
      this.busy = false;
      if (changed) {
        this.store.save();
        this.onChange();
      }
      if (this.again) {
        this.again = false;
        this.schedule(300);
      }
    }
  }

  /**
   * 1.182.1: the other open copies of a task in its list leave it, the linked one stays: the ones with its marker or, in a
   * list without notes, the ones with its name when no other task taken there has that name (none of another link).
   */
  async dropCopies(list, features, items, item, d, r, want) {
    if (!(features & TF.DELETE)) return;
    const byName = !(features & TF.DESCRIPTION) && [...want.values()].filter((x) => x.list === list && x.summary === d.summary).length === 1;
    const extra = items.filter((i) => i.uid !== item.uid && i.status !== "completed" && !linkedTo(this.recs, i.uid) && (markOf(i) === r.tag || (byName && i.summary === d.summary)));
    if (!extra.length) return;
    await this.call(list, "remove_item", { item: extra.map((i) => i.uid) })
      .then(() => this.log.info(`Levar para o ResolvIA: ${extra.length === 1 ? "saiu 1 cópia" : `saíram ${extra.length} cópias`} de "${d.summary}"`))
      .catch((err) => this.log.warn(`Não consegui tirar as cópias de "${d.summary}": ${err.message}`));
    this.todos.refresh(list);
  }

  async remove(r) {
    if (!r.uid) return;
    const st = this.todos.states.get(r.list);
    const f = Number((st && st.attributes && st.attributes.supported_features) || 0);
    if (!(f & TF.DELETE)) return;
    await this.call(r.list, "remove_item", { item: [r.uid] }).catch((err) => this.log.warn(`Não consegui tirar a tarefa da lista: ${err.message}`));
  }

  // ---------------------------------------------------------------- done in the list

  /**
   * 1.232.4: qual vez da rotina a conclusão na lista fez. É a que a tarefa mostrava; mas, com este app fechado ou na virada do dia, a
   * agenda já passou para outra (d). Aí é a do dia da conclusão, se o ResolvIA disse quando foi (a última até aquele dia), senão a que
   * a tarefa mostrava. null: essa já foi feita ou pulada na agenda, ou mudou de dia, e a tarefa só volta com a data nova.
   */
  vezFeita(r, d) {
    if (r.written.occKey === d.occKey) return d.occKey;
    if (r.type !== "rotina") return null;
    const vezes = [...this.home.occurrences()].filter((o) => o.cal === r.cal && o.raw.uid === r.evUid);
    const mostrava = vezes.find((o) => o.key === r.written.occKey);
    if (!mostrava) return null;
    // (a tarefa muda de dia até 2 minutos depois da meia-noite)
    const { em = 0 } = this.hint(`${r.list}|${r.uid}`) || {};
    const ate = Math.max(mostrava.start + 1, new Date(em - 2 * 60000).setHours(24, 0, 0, 0));
    const abertas = vezes.filter((o) => o.start >= mostrava.start && o.start < ate && !this.store.data.checks[o.key]);
    return abertas.length ? abertas.reduce((a, b) => (b.start > a.start ? b : a)).key : null;
  }

  /** Quem fez, dito antes de a conclusão aparecer na lista: vale um minuto, e 10 o que esperou este app abrir. */
  hint(key) {
    const h = this.hints.get(key);
    return h && Date.now() - h.at < (esperou(h.em, h.at) ? 10 : 1) * 60000 ? h : null;
  }

  /** A completion seen in the list: wait a moment for the ResolvIA to say who. */
  completionSeen(src, r) {
    if (this.pending.has(src)) return;
    const hint = this.hint(`${r.list}|${r.uid}`);
    if (hint) {
      this.hints.delete(`${r.list}|${r.uid}`);
      this.process(src, hint.who, esperou(hint.em, hint.at));
      return;
    }
    this.pending.set(src, { timer: setTimeout(() => this.process(src, ""), WAIT_WHO_MS) });
  }

  /** em (1.232.5): quando foi feito, do que esperou este app abrir; sem ele, agora. */
  async process(src, who, em = 0) {
    const p = this.pending.get(src);
    if (p) clearTimeout(p.timer);
    this.pending.delete(src);
    const r = this.recs[src];
    if (!r || !r.written) return;
    // still concluded in the list? (Desfazer in the ResolvIA cancels)
    const items = this.todos.items.get(r.list) || [];
    const item = items.find((i) => i.uid === r.uid);
    if (!item || item.status !== "completed") return this.schedule(0);
    const occKey = r.written.occKey;
    if (em) this.atrasados.set(src, em);
    try {
      let pointsKey = null;
      if (r.type === "rotina") {
        await this.home.check(occKey, true, "ResolvIA", "rotina", who || "", 0, em);
        pointsKey = occKey;
      } else {
        const out = await this.home.maintDone(r.cal, r.evUid, "ResolvIA", who || "", em);
        pointsKey = out.moved ? `maint|${r.cal}|${r.evUid}|${localDay(em ? new Date(em) : new Date())}` : out.key;
      }
      r.lastDone = { occKey, at: Date.now(), pointsKey, who: who || null };
      this.log.info(`Feito pelo ResolvIA: ${r.written.summary}${who ? ` (${who})` : ""}`);
    } catch (err) {
      r.lastDone = { occKey, at: Date.now(), failed: err.message };
      this.log.warn(`Não consegui marcar "${r.written.summary}" como feito: ${err.message}`);
    } finally {
      this.atrasados.delete(src);
    }
    this.store.save();
    this.schedule(500);
  }

  find(list, uid) {
    for (const [src, r] of Object.entries(this.recs)) if (r.list === list && r.uid === uid) return [src, r];
    return [null, null];
  }

  /**
   * 1.232.4: a de só uma vez, feita, sai da lista em meio segundo, e o «Quem fez?», o «Foi Beto» e o Desfazer do ResolvIA chegam
   * depois. Sem isto, os pontos ficavam com a primeira pessoa (ou com ninguém) aqui, e com a certa lá.
   */
  lembrarSaida(r) {
    for (const [key, x] of this.saiu) if (!x.lastDone || Date.now() - x.lastDone.at > SAIU_MS) this.saiu.delete(key);
    if (r.uid && r.lastDone) this.saiu.set(`${r.list}|${r.uid}`, r);
  }

  /**
   * From the ResolvIA (cronologia_pontos with "espelho|list|uid"):
   * somar = concluded by `who`; desfazer = the completion was undone; trocar = it was someone else. em: when it was sent.
   */
  async onPoints(acao, list, uid, who, em = Date.now()) {
    const key = `${list}|${uid}`;
    const hint = this.hint(key);
    if (hint && acao !== "somar") {
      // 1.232.4: a conclusão que não tinha sido vista foi desfeita, ou era de outra pessoa
      if (acao === "desfazer") this.hints.delete(key);
      else hint.who = who;
      return;
    }
    const [src, naLista] = this.find(list, uid);
    const saiu = naLista ? null : this.saiu.get(key);
    const r = naLista || (saiu && saiu.lastDone && em - saiu.lastDone.at < SAIU_MS ? saiu : null);
    if (!r) {
      if (acao === "somar" && who) this.hints.set(key, { who, at: Date.now(), em });
      return;
    }
    if (acao === "somar") {
      if (this.pending.has(src)) return this.process(src, who, esperou(em));
      const ld = r.lastDone;
      if (ld && em - ld.at < 10 * 60000 && !ld.who && !ld.failed) {
        // processed before the name arrived (Quem fez? took a while): give the points now
        if (r.type === "rotina") await Promise.resolve(this.home.check(ld.occKey, true, "ResolvIA", "rotina", who, 0, esperou(em))).catch((err) => this.log.warn(`Quem fez (ResolvIA): ${err.message}`));
        else this.home.lateMaintPoints(ld.pointsKey, r.cal, r.evUid, r.written && r.written.summary, who);
        ld.who = who;
        this.store.save();
        return;
      }
      this.hints.set(key, { who, at: Date.now(), em });
      return;
    }
    if (acao === "desfazer") {
      if (this.pending.has(src)) {
        clearTimeout(this.pending.get(src).timer);
        this.pending.delete(src);
        return;
      }
      const ld = r.lastDone;
      if (!ld || ld.failed || em - ld.at > 30 * 60000) return;
      try {
        if (r.type === "rotina") await this.home.check(ld.occKey, false, "ResolvIA", "rotina", "");
        else await this.home.maintUndo(r.cal, r.evUid);
      } catch (err) {
        this.log.warn(`Desfazer pelo ResolvIA: ${err.message}`);
      }
      r.lastDone = null;
      this.store.save();
      this.schedule(500);
      return;
    }
    if (acao === "trocar") {
      const ld = r.lastDone;
      if (ld && ld.pointsKey && this.store.pointsByKey(ld.pointsKey)) {
        this.home.reassign(ld.pointsKey, who);
        ld.who = who;
        this.store.save();
      }
    }
  }
}

export { MARK_RE, mirrorLists };
