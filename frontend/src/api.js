// Connection to the MemorIA app server (/ws) plus helpers to talk to the
// Home Assistant frontend around us (theme, user, haptics, navigation).

import { SEM_CONEXAO } from "./util.js";

/** Home Assistant away from the app for this long, the screen says so (a short drop is not noticed). */
const HA_FORA_MS = 3000;

class AppConnection {
  constructor(url, onStatus, onHa, onDados) {
    this.url = url;
    this.onStatus = onStatus;
    this.onHa = onHa;
    this.onDados = onDados; // the data that did not open or is not being saved (dados-aviso.js)
    this.haUp = true; // the app has Home Assistant (the server says when it goes away and comes back)
    this.nextId = 1;
    this.pending = new Map();
    this.subs = new Set();
    this.byId = new Map();
    this.queue = [];
    this.open = false;
    this.everOpened = false;
    this.backoff = 1000;
    this.reconnectHandlers = [];
    this._connect();
  }

  _connect() {
    const ws = new WebSocket(this.url);
    this.ws = ws;
    ws.onopen = () => {
      this.open = true;
      this.backoff = 1000;
      const again = this.everOpened;
      this.everOpened = true;
      for (const sub of this.subs) this._startSub(sub);
      for (const q of this.queue.splice(0)) ws.send(q.text);
      // the server says right away when Home Assistant is still away: a second without that, it is back
      if (!this.haUp) this._haT = setTimeout(() => this._ha(true), 1000);
      if (this.onDados) this.onDados(null); // the server says it again, if there still is something to say
      if (this.onStatus) this.onStatus(true);
      if (again) for (const f of this.reconnectHandlers) f();
    };
    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch (e) {
        return;
      }
      if (msg.type === "result") {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        if (msg.success) p.resolve(msg.result);
        else {
          const err = new Error((msg.error && msg.error.message) || "Falhou");
          err.code = msg.error && msg.error.code;
          if (msg.error && msg.error.page) err.page = msg.error.page;
          p.reject(err);
        }
      } else if (msg.type === "event") {
        const sub = this.byId.get(msg.id);
        if (sub) sub.cb(msg.event);
      } else if (msg.type === "ha") this._ha(msg.up !== false);
      else if (msg.type === "dados" && this.onDados) this.onDados({ voltou: msg.voltou, nao_abriu: msg.nao_abriu, falha: msg.falha });
    };
    ws.onclose = () => {
      const was = this.open;
      this.open = false;
      clearTimeout(this._haT);
      this.byId.clear();
      // a revisão: o que esperava na fila e a tela já ouviu como falha («Sem conexão») nunca vai depois, quando a conexão volta
      // (o Começar do zero ou o Apagar minutos depois; tentar de novo criava em dobro)
      this.queue = this.queue.filter((q) => !this.pending.has(q.id));
      for (const [, p] of this.pending) {
        const err = new Error(SEM_CONEXAO);
        err.code = "disconnected";
        p.reject(err);
      }
      this.pending.clear();
      if (was && this.onStatus) this.onStatus(false);
      setTimeout(() => this._connect(), this.backoff);
      this.backoff = Math.min(this.backoff * 2, 15000);
    };
  }

  onReconnect(fn) {
    this.reconnectHandlers.push(fn);
  }

  /** {type: "ha", up}: back is told at once; away, only when it lasts. */
  _ha(up) {
    clearTimeout(this._haT);
    if (up === this.haUp) return;
    const dizer = () => {
      this.haUp = up;
      if (this.onHa) this.onHa(up);
    };
    if (up) dizer();
    else this._haT = setTimeout(dizer, HA_FORA_MS);
  }

  _send(obj) {
    const text = JSON.stringify(obj);
    if (this.open) this.ws.send(text);
    else this.queue.push({ id: obj.id, text });
  }

  sendMessagePromise(msg) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this._send({ ...msg, id });
    });
  }

  subscribeMessage(cb, msg) {
    const sub = { cb, msg, id: null, first: null };
    this.subs.add(sub);
    const ready = new Promise((resolve, reject) => {
      sub.first = { resolve, reject };
    });
    if (this.open) this._startSub(sub);
    return ready.then(() => async () => {
      this.subs.delete(sub);
      if (sub.id != null) {
        this.byId.delete(sub.id);
        if (this.open) this.sendMessagePromise({ type: "unsubscribe_events", subscription: sub.id }).catch(() => {});
      }
    });
  }

  _startSub(sub) {
    const id = this.nextId++;
    sub.id = id;
    this.byId.set(id, sub);
    this.pending.set(id, {
      resolve: () => {
        if (sub.first) sub.first.resolve();
        sub.first = null;
      },
      reject: (err) => {
        if (err.code === "disconnected") return; // retried after reconnect
        this.byId.delete(id);
        this.subs.delete(sub);
        if (sub.first) sub.first.reject(err);
        sub.first = null;
      },
    });
    this.ws.send(JSON.stringify({ ...sub.msg, id }));
  }
}

/**
 * The Home Assistant frontend around us (same origin under ingress), if reachable: the page around the app or, inside
 * another app of the family (1.95.0: the panel in the CorrerIA), the top one.
 */
function parentHass() {
  for (const w of [window.parent, window.top]) {
    try {
      if (!w || w === window) continue;
      const el = w.document.querySelector("home-assistant");
      if (el && el.hass) return el.hass;
    } catch (e) {
      /* another origin */
    }
  }
  return null;
}

const mql = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function detectDark() {
  const p = parentHass();
  if (p && p.themes && typeof p.themes.darkMode === "boolean") return p.themes.darkMode;
  return !!(mql && mql.matches);
}

/** The window of the Home Assistant around us (the parent, or the top one inside another app), or the parent. */
function haWindow() {
  for (const w of [window.parent, window.top]) {
    try {
      if (w && w !== window && w.document.querySelector("home-assistant")) return w;
    } catch (e) {
      /* another origin */
    }
  }
  return window.parent;
}

export function appEnv() {
  const embedded = window.parent !== window;
  return {
    topbar: !embedded,
    haptic(type) {
      try {
        const p = haWindow();
        if (p !== window) p.dispatchEvent(new p.CustomEvent("haptic", { detail: type }));
      } catch (e) {
        /* not same origin */
      }
    },
    openInHA(path) {
      try {
        const p = haWindow();
        if (p !== window && p.document) {
          p.history.pushState(null, "", path);
          p.dispatchEvent(new p.CustomEvent("location-changed", { detail: { replace: false } }));
          return;
        }
      } catch (e) {
        /* fall through */
      }
      window.open(path, "_top");
    },
  };
}

export { parentHass, detectDark };

/** Live API used by the agenda screens. */
export class Api {
  constructor() {
    const url = new URL("ws", location.href);
    url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    this.statusHandlers = [];
    this.haHandlers = [];
    this.dadosHandlers = [];
    this.conn = new AppConnection(url.href, (up) => this.statusHandlers.forEach((f) => f(up)), (up) => this.haHandlers.forEach((f) => f(up)), (d) => this.dadosHandlers.forEach((f) => f(d)));
  }

  onStatus(fn) {
    this.statusHandlers.push(fn);
  }

  /** The app without Home Assistant (false, after 3 s) and with it again (true). */
  onHa(fn) {
    this.haHandlers.push(fn);
  }

  /** What happened to the data file ({voltou, nao_abriu, falha}); null: nothing to say (dados-aviso.js). */
  onDados(fn) {
    this.dadosHandlers.push(fn);
  }

  /** The card «Os dados não abriram», read: it goes away for the whole house. */
  dadosEntendi() {
    return this.call("cronologia/dados/entendi");
  }

  onReconnect(fn) {
    this.conn.onReconnect(fn);
  }

  call(type, payload = {}) {
    return this.conn.sendMessagePromise({ type, ...payload });
  }

  bootstrap() {
    return this.call("cronologia/bootstrap");
  }

  registry() {
    return this.call("cronologia/registry");
  }

  /** cb({entity_id, new_state}) whenever a calendar entity changes. */
  subscribeCalendars(cb) {
    return this.conn.subscribeMessage(cb, { type: "cronologia/subscribe_calendars" });
  }

  subscribePrefs(cb) {
    return this.conn.subscribeMessage(cb, { type: "cronologia/prefs/subscribe" });
  }

  /** cb({events}) now and on every change. Resolves to an unsubscribe function. */
  subscribeEvents(entityId, start, end, cb) {
    return this.conn.subscribeMessage(cb, { type: "calendar/event/subscribe", entity_id: entityId, start, end });
  }

  listEvents(entityId, start, end) {
    return this.call("cronologia/events/list", { entity_id: entityId, start, end });
  }

  /** 1.238.0 (CR-N02): o lugar que o Google acha para o Local de um compromisso: {lugar, endereco}. */
  lugarDoLocal(local) {
    return this.call("cronologia/sair/lugar", { local });
  }

  /** 1.242.0 (FA-S02): a guia do eSocial do mês (AAAA-MM), paga ou não. */
  guiaPaga(mes, paga = true) {
    return this.call("cronologia/diarista/guia", { mes, paga });
  }

  /** avisar (1.235.0): os minutos do Avisar antes; null tira; sair (1.238.0): quanto antes chegar, para a Hora de sair. pedido (1.222.0): o número da janela; com ele, o Salvar de novo (deNovo) acha o que já entrou, em vez de criar outro. */
  createEvent(entityId, event, { pedido, deNovo, avisar, sair, etiqueta } = {}) {
    return this.call("calendar/event/create", { entity_id: entityId, event, ...(pedido ? { pedido, de_novo: !!deNovo } : {}), ...(avisar == null ? {} : { avisar }), ...(sair == null ? {} : { sair }), ...(etiqueta ? { etiqueta } : {}) });
  }

  /** 1.236.0 (CR-N06): a próxima etiqueta que a pessoa encostar: {tag, de}; {} em 1 minuto sem nenhuma. O mesmo pedido continua o de antes. */
  lerEtiqueta(pedido) {
    return this.call("cronologia/etiqueta/ler", { pedido });
  }

  pararEtiqueta(pedido) {
    return this.call("cronologia/etiqueta/parar", { pedido });
  }

  /** A etiqueta de um item da agenda; "" tira. */
  guardarEtiqueta(entityId, uid, etiqueta) {
    return this.call("cronologia/etiqueta/guardar", { entity_id: entityId, uid, etiqueta });
  }

  /**
   * Mudar um evento, numa ordem só: {entity_id, uid} do que ficou. Onde o calendário não deixa mudar, o servidor troca (lib/trocar.js).
   * para: vai para outro calendário; outro: vira outro evento (a série que passa a voltar depois de feita); antes: como a janela o abriu;
   * avisar (1.235.0): os minutos do Avisar antes; sair (1.238.0): quanto antes chegar; null tira.
   */
  updateEvent(entityId, uid, event, { recurrenceId, range, para, outro, antes, avisar, sair } = {}) {
    const msg = { entity_id: entityId, uid, event };
    if (recurrenceId) msg.recurrence_id = recurrenceId;
    if (range) msg.recurrence_range = range;
    if (para) msg.para = para;
    if (outro) msg.outro = true;
    if (antes) msg.antes = antes;
    if (avisar !== undefined) msg.avisar = avisar;
    if (sair !== undefined) msg.sair = sair;
    return this.call("calendar/event/update", msg);
  }

  /** 1.222.0: onde está agora, e com que uid, o evento que a janela aberta conhece: {entity_id, uid, recurrence_id}. */
  eventoAtual(entityId, uid, recurrenceId) {
    return this.call("cronologia/event/atual", { entity_id: entityId, uid, ...(recurrenceId ? { recurrence_id: recurrenceId } : {}) });
  }

  /** antes (1.231.0): o evento como a tela o conhece, para os Apagados. -> {entity_id, uid, apagado: o id dele lá} */
  deleteEvent(entityId, uid, { recurrenceId, range, antes } = {}) {
    const msg = { entity_id: entityId, uid, ...(antes ? { antes } : {}) };
    if (recurrenceId) msg.recurrence_id = recurrenceId;
    if (range) msg.recurrence_range = range;
    return this.call("calendar/event/delete", msg);
  }

  setCalendarPrefs(entityId, prefs) {
    return this.call("cronologia/prefs/set_calendar", { entity_id: entityId, prefs });
  }

  setAppPrefs(prefs) {
    return this.call("cronologia/prefs/set_app", { prefs });
  }

  aiStatus() {
    return this.call("cronologia/ai/status");
  }

  // ---- models: doses, chores, bills, maintenance (see lib/home.js on the server)

  /** cb(index) now and whenever today's doses, chores, bills or maintenance change. */
  subscribeHome(cb) {
    return this.conn.subscribeMessage(cb, { type: "cronologia/home/subscribe" });
  }

  /** Pular: a routine or a dose not done this time -> {skipped, next?} */
  skipCheck(key) {
    return this.call("cronologia/check/set", { key, done: true, kind: "rotina", skip: true });
  }

  /** frac (1.96.0): a routine concluded with only that part (0.25, 0.5, 0.75), no rest for tomorrow. */
  setCheck(key, done, kind, who, frac) {
    return this.call("cronologia/check/set", { key, done, kind, ...(who ? { who } : {}), ...(frac ? { frac } : {}) });
  }

  /** Feito em parte (1.91.0): 25, 50 or 75% of a routine; the rest goes to the next day. */
  checkPart(key, frac, who) {
    return this.call("cronologia/check/part", { key, frac, ...(who ? { who } : {}) });
  }

  maintDone(entityId, uid, who) {
    return this.call("cronologia/maint/done", { entity_id: entityId, uid, ...(who ? { who } : {}) });
  }

  /** 1.114.0: Mais › Rotinas › Selecionar. acao "alterar" with itens [{id, campos: {quem?, pontos?, comodos?}}], or
   * "apagar" with itens [id] -> {feitos, falhas: [{nome, erro}], desfazer: [{id, campos}]} */
  catalogBulk(acao, itens) {
    return this.call("cronologia/catalog/bulk", { acao, itens });
  }

  /** Amanhã (1.81.0): this time of a routine or a maintenance goes to tomorrow -> {moved, next, undo}; Desfazer: maintUndo */
  toTomorrow(entityId, uid, hoje = false, rid = null) {
    // rid (1.180.0, Fazer hoje): this time of one the calendar repeats
    return this.call("cronologia/event/tomorrow", { entity_id: entityId, uid, ...(hoje ? { para: "hoje" } : {}), ...(rid ? { recurrence_id: rid } : {}) });
  }

  /** Pular a maintenance: not done this time -> {skipped, moved, next?, undo?, key?} */
  maintSkip(entityId, uid) {
    return this.call("cronologia/maint/skip", { entity_id: entityId, uid });
  }

  // ---- Recompensas
  scoreReassign(key, who) {
    return this.call("cronologia/score/reassign", { key, who });
  }

  scoreExtra(who, points, title) {
    return this.call("cronologia/score/extra", { who, points, title });
  }

  scoreDemerit(id, who) {
    return this.call("cronologia/score/demerit", { demerit: id, who });
  }

  scoreRemove(key) {
    return this.call("cronologia/score/remove", { key });
  }

  scoreLog(before, limit, from, to) {
    return this.call("cronologia/score/log", { before, limit, ...(from ? { from, to } : {}) });
  }

  scoreRestore(key) {
    return this.call("cronologia/score/restore", { key });
  }

  scorePrizes(period, shared, per) {
    return this.call("cronologia/score/prizes", { period, shared, per });
  }

  scoreReward(period, text) {
    return this.call("cronologia/score/reward", { period, text });
  }

  scoreDelivered(period, delivered) {
    return this.call("cronologia/score/delivered", { period, delivered });
  }

  maintUndo(entityId, uid) {
    return this.call("cronologia/maint/undo", { entity_id: entityId, uid });
  }

  /** data (1.230.0): paga num dia que já passou. */
  payBill(id, valor, data) {
    return this.call("cronologia/contas/pagar", { conta: id, ...(valor ? { valor } : {}), ...(data ? { data } : {}) });
  }

  unpayBill(id) {
    return this.call("cronologia/contas/desfazer", { conta: id });
  }

  newBill(conta) {
    return this.call("cronologia/contas/nova", { conta });
  }

  // ---- Dados: exports, backups, import, versions
  dataUrl(fmt) {
    return new URL(`api/export/${fmt}`, location.href).href;
  }

  async importData(file) {
    const res = await fetch(new URL("api/import", location.href), {
      method: "POST",
      headers: { "content-type": "application/octet-stream", "x-file-name": encodeURIComponent(file.name || "") },
      body: file,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(body.error || `Erro ${res.status}`), { code: body.code });
    return body;
  }

  versions() {
    return this.call("cronologia/versions/list");
  }

  restoreVersion(name) {
    return this.call("cronologia/versions/restore", { name });
  }

  backups() {
    return this.call("cronologia/backups/list");
  }

  createBackup() {
    return this.call("cronologia/backups/create");
  }

  restoreBackup(name) {
    return this.call("cronologia/backups/restore", { name });
  }

  /** 1.221.0: o que o Restaurar deixou de fora por já estar no calendário em outro dia ou horário, e a pessoa quer também. */
  bringEvents(events) {
    return this.call("cronologia/data/bring", { events });
  }

  /** 1.231.0: Dados › Apagados: [{id, em, cal, calendario, sem, tipo, escopo, summary, start, end, rrule}], o mais novo primeiro. */
  apagados() {
    return this.call("cronologia/apagados/list");
  }

  /** entityId: outro calendário, quando o de antes não existe mais. -> {voltaram, haviam, calendario, cals, falhas, faltou} */
  trazDeVolta(ids, entityId = "") {
    return this.call("cronologia/apagados/voltar", { ids, ...(entityId ? { entity_id: entityId } : {}) });
  }

  /** 1.231.0: as cópias antigas de rotinas que o app esconde: [{key, cal, summary, dia}]. */
  copias() {
    return this.call("cronologia/copias/list");
  }

  /** -> {sairam, faltam, erro: a frase} */
  tirarCopias(keys) {
    return this.call("cronologia/copias/tirar", { keys });
  }

  /** Mais › Configurações › Dados › Começar do zero. */
  resetData() {
    return this.call("cronologia/data/reset");
  }

  addTodo(entityId, task) {
    return this.call("cronologia/todo/add", { entity_id: entityId, task });
  }

  /** Agora › MemorIA: the trecho of now and the next two, of the person of this screen (fresh: past the cache). */
  /** The sheet of now of the MemorIA, at the clock of this phone (like the Agora of the MemorIA, in any time zone). */
  memoriaNow(fresh = false, now = new Date(), casa = false) {
    const two = (n) => String(n).padStart(2, "0");
    return this.call("cronologia/memoria/agora", { fresh, ...(casa ? { casa: true } : {}), hora: `${two(now.getHours())}:${two(now.getMinutes())}`, dia: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}` });
  }

  /** Mais › Configurações › Integrações › Uso da IA. */
  /** Memória da IA (uma só, de todos os apps): get, add {texto}, del {frase} -> {lista, max}. */
  memoriaIa(acao, payload = {}) {
    return this.call(`cronologia/memoria_ia/${acao}`, payload);
  }

  novidades() {
    return this.call("cronologia/novidades");
  }

  aiUsage() {
    return this.call("cronologia/ai/usage");
  }

  // 1.204.0: Informações médicas dos remédios
  medInfoList() {
    return this.call("cronologia/med_info/list");
  }

  medInfoFetch(payload) {
    return this.call("cronologia/med_info/fetch", payload);
  }

  medInfoSave(payload) {
    return this.call("cronologia/med_info/save", payload);
  }

  medInfoDelete(payload) {
    return this.call("cronologia/med_info/delete", payload);
  }

  // 1.232.0: quanto resta do remédio: o que há em casa, o Comprei mais (n menor que zero desfaz) e a lista de compras do EconomIA
  estoqueSave(payload) {
    return this.call("cronologia/estoque/save", payload);
  }

  estoqueSoma(payload) {
    return this.call("cronologia/estoque/soma", payload);
  }

  estoqueLista(payload) {
    return this.call("cronologia/estoque/lista", payload);
  }

  voosEstado() {
    return this.call("cronologia/voos/estado");
  }

  voosChave(key) {
    return this.call("cronologia/voos/chave", { key });
  }

  voosTestar() {
    return this.call("cronologia/voos/testar");
  }

  voosAdicionar({ codigo, data, nota = "" }) {
    return this.call("cronologia/voos/adicionar", { codigo, data, nota });
  }

  voosRemover(vooId) {
    return this.call("cronologia/voos/remover", { voo_id: vooId });
  }

  voosAtualizar(vooId = "") {
    return this.call("cronologia/voos/atualizar", vooId ? { voo_id: vooId } : {});
  }

  /** Trazer uma lista do ResolvIA: what each task would become, then create the routines. */
  bringPreview(entityId) {
    return this.call("cronologia/todo/bring_preview", { entity_id: entityId });
  }

  bring(entityId, calendar, uids, remove = true) {
    return this.call("cronologia/todo/bring", { entity_id: entityId, calendar, uids, remove });
  }

  setTodo(entityId, uid, done, who = "") {
    return this.call("cronologia/todo/set", { entity_id: entityId, uid, done, who });
  }

  /** Testar (Mais › Avisos): a test alert on the phones of this person (never a device picked here). */
  testAlert(person) {
    return this.call("cronologia/notify/test", { person });
  }

  /** Lembrete diário › Testar: on the phones of the one using the app. */
  testScoreReminder() {
    return this.call("cronologia/score/remind_test", {});
  }

  /** 1.234.0: Lembrar alguém: quem da casa tem celular, e o lembrete de uma rotina ou manutenção. */
  lembrarPessoas() {
    return this.call("cronologia/lembrar/people");
  }

  lembrar(key, para) {
    return this.call("cronologia/lembrar", { key, para });
  }

  exportUrl({ calendars, start, end }) {
    const u = new URL("api/export/ics", location.href);
    u.searchParams.set("calendars", calendars.join(","));
    u.searchParams.set("start", start);
    u.searchParams.set("end", end);
    return u.href;
  }

  // ---- Falar: the speech-to-text of Home Assistant
  voiceStatus(fresh = false) {
    return this.call("cronologia/voice/status", fresh ? { fresh: true } : {});
  }

  /** Raw PCM (Int16, 16 kHz, mono) -> {text} */
  async voiceText(pcm) {
    const res = await fetch(new URL("api/voice", location.href), {
      method: "POST",
      headers: { "content-type": "application/octet-stream" },
      body: pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(body.error || `Erro ${res.status}`);
      err.code = body.code;
      throw err;
    }
    return body;
  }

  /** Conversa with the clip (1.84.0): the files go by POST. */
  async chat(payload) {
    const res = await fetch(new URL("api/chat", location.href), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(body.error || `Erro ${res.status}`);
      err.code = body.code;
      throw err;
    }
    return body;
  }

  async extract(payload) {
    const res = await fetch(new URL("api/extract", location.href), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(body.error || `Erro ${res.status}`);
      err.code = body.code;
      throw err;
    }
    return body;
  }

  // 1.193.0 (os Anexos): os arquivos das contas, das manutenções e dos remédios (/api/anexos)
  async _anexoPedido(caminho, init = {}) {
    const res = await fetch(new URL(caminho, location.href), init);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(body.error || `Erro ${res.status}`);
      err.code = body.code;
      throw err;
    }
    return body;
  }

  /** {anexos, notebook (o CorrerIA conectado), receitas (a chave das receitas)} de um item (o calendário e o uid). */
  anexos(chave) {
    return this._anexoPedido(`api/anexos?${new URLSearchParams({ chave })}`);
  }

  /** Guarda um arquivo: q = {chave} (ou {cal, titulo, inicio}, o item novo) + {tipo, rotulo, dia, titulo}. */
  anexar(q, file) {
    return this._anexoPedido(`api/anexos?${new URLSearchParams(q)}`, { method: "POST", body: file, headers: { "x-file-name": encodeURIComponent(file.name || "") } });
  }

  anexoUrl(a) {
    return new URL(`api/anexos/${a.hash}/${a.id}`, location.href).href;
  }

  apagarAnexo(a) {
    return this._anexoPedido(`api/anexos/${a.hash}/${a.id}`, { method: "DELETE" });
  }

  /** Ler com a IA: {item, tipo}, as sugestões (nada muda sozinho). */
  lerAnexo(a) {
    return this._anexoPedido(`api/anexos/${a.hash}/${a.id}/ler`, { method: "POST" });
  }

  /** Mandar ao Gemini Notebook: deixa na pasta de entrada daqui; o CorrerIA manda. */
  anexoNotebook(a) {
    return this._anexoPedido(`api/anexos/${a.hash}/${a.id}/notebook`, { method: "POST" });
  }

  /** 1.236.0 (CR-N03): quem tem remédio e as receitas de cada um: {pessoas: [{nome, receitas}], fora}. */
  async folhaMedica() {
    const res = await fetch(new URL("api/folha-medica", location.href));
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Erro ${res.status}`);
    return body;
  }

  folhaPdfUrl({ quem, dias, cor }) {
    return new URL(`api/folha-medica.pdf?${new URLSearchParams({ quem, dias, ...(cor ? { cor } : {}) })}`, location.href).href;
  }

  /** 1.176.0: dados para Gráficos e Relatório (e URL do PDF). */
  async reportData(qs = "") {
    const res = await fetch(new URL(`api/relatorio${qs ? `?${qs}` : ""}`, location.href));
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Erro ${res.status}`);
    return body;
  }

  reportPdfUrl(qs = "") {
    return new URL(`api/relatorio.pdf${qs ? `?${qs}` : ""}`, location.href).href;
  }
}
