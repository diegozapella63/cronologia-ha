// Connection to Home Assistant Core's websocket API (through the Supervisor
// proxy when running as an app). Reconnects forever and re-creates
// subscriptions after each reconnect.
import { AsyncLocalStorage } from "node:async_hooks";
import { EventEmitter } from "node:events";

/** What the person reads when Home Assistant does not answer. */
export const HA_FORA = "O Home Assistant não respondeu. Espere um pouco e tente de novo.";
/** How long a request of a screen waits for the connection: a short drop is not noticed; a long one is said. */
export const ESPERA_DA_TELA = 8000;
const semHA = (code) => Object.assign(new Error(HA_FORA), { code });
const daTela = new AsyncLocalStorage();
/**
 * Runs a request of a screen: while it has no answer, the wait for the connection has a limit. Before, a task marked done
 * with Home Assistant away vanished from the list and nothing was said. What goes on after the answer (a job it started)
 * waits for as long as it takes, like the jobs of the app.
 */
export const pedidoDaTela = (fn) => {
  const pedido = { esperando: true };
  return daTela.run(pedido, async () => {
    try {
      return await fn();
    } finally {
      pedido.esperando = false;
    }
  });
};
const limiteDaTela = () => ((daTela.getStore() || {}).esperando ? ESPERA_DA_TELA : 0);

export class HAClient extends EventEmitter {
  constructor(url, token, log) {
    super();
    this.url = url;
    this.token = token;
    this.log = log;
    this.ws = null;
    this.ready = false;
    this.nextId = 1;
    this.pending = new Map(); // id -> {resolve, reject, timer}
    this.subs = new Set(); // active subscription records
    this.subsById = new Map(); // upstream id -> record
    this.waiters = [];
    this.telas = new Set(); // the screens open, that hear when Home Assistant goes away and comes back
    this.backoff = 1000;
    this.stopped = false;
  }

  start() {
    if (typeof WebSocket !== "function") {
      throw new Error("This Node.js has no global WebSocket (needs Node 22.4+)");
    }
    this._connect();
  }

  stop() {
    this.stopped = true;
    if (this.ws) this.ws.close();
  }

  _connect() {
    if (this.stopped) return;
    let ws;
    try {
      ws = new WebSocket(this.url);
    } catch (err) {
      this.log.warn(`Could not open ${this.url}: ${err.message}`);
      this._scheduleReconnect();
      return;
    }
    this.ws = ws;
    // once per connection: a failure can come as "error", "close" or both
    let opened = false;
    let over = false;
    const closed = () => {
      if (over) return;
      over = true;
      this._onClose();
    };
    ws.onopen = () => (opened = true);
    ws.onmessage = (ev) => {
      opened = true;
      let msg;
      try {
        msg = JSON.parse(typeof ev.data === "string" ? ev.data : Buffer.from(ev.data).toString());
      } catch (e) {
        return;
      }
      const list = Array.isArray(msg) ? msg : [msg];
      for (const m of list) this._onMessage(m);
    };
    ws.onclose = closed;
    // Node's WebSocket reports a refused connection (Home Assistant restarting) with "error" and
    // no "close": without this, the first try that fails would stop the reconnecting for good
    ws.onerror = () => {
      if (!opened) closed();
    };
  }

  _onMessage(msg) {
    switch (msg.type) {
      case "auth_required":
        this.ws.send(JSON.stringify({ type: "auth", access_token: this.token }));
        return;
      case "auth_ok":
        this.ready = true;
        this.backoff = 1000;
        this.log.info(`Connected to Home Assistant ${msg.ha_version || ""}`.trim());
        for (const sub of this.subs) this._startSub(sub);
        for (const w of this.waiters.splice(0)) w();
        for (const ws of this.telas) this._dizer(ws);
        this.emit("ready");
        return;
      case "auth_invalid":
        this.log.error(`Home Assistant rejected the token: ${msg.message || ""}`);
        this.ws.close();
        return;
      case "result": {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.success) p.resolve(msg.result);
        else {
          const err = new Error((msg.error && msg.error.message) || "Request failed");
          err.code = msg.error && msg.error.code;
          err.doHA = true; // o texto é do Home Assistant, em inglês (server.js, dizer)
          p.reject(err);
        }
        return;
      }
      case "event": {
        const sub = this.subsById.get(msg.id);
        if (sub) sub.onEvent(msg.event);
        return;
      }
      default:
    }
  }

  _onClose() {
    const wasReady = this.ready;
    this.ready = false;
    this.ws = null;
    this.subsById.clear();
    for (const [, p] of this.pending) {
      clearTimeout(p.timer);
      p.reject(semHA("disconnected"));
    }
    this.pending.clear();
    if (wasReady) {
      this.log.warn("Disconnected from Home Assistant, retrying…");
      for (const ws of this.telas) this._dizer(ws);
      this.emit("disconnected");
    }
    this._scheduleReconnect();
  }

  _scheduleReconnect() {
    if (this.stopped) return;
    setTimeout(() => this._connect(), this.backoff);
    this.backoff = Math.min(this.backoff * 2, 30000);
  }

  /**
   * A screen (its websocket) hears when the app loses Home Assistant and gets it back ({type: "ha", up}), to show «Sem
   * conexão com o Home Assistant»; one that opens while it is away hears it at once.
   */
  avisar(ws) {
    this.telas.add(ws);
    ws.on("close", () => this.telas.delete(ws));
    if (!this.ready) this._dizer(ws);
  }

  _dizer(ws) {
    ws.send(JSON.stringify({ type: "ha", up: this.ready }));
  }

  /** Waits for the connection; limite (ms): it fails after that (0: for ever, unless a screen asked: pedidoDaTela). */
  whenReady(limite = limiteDaTela()) {
    if (this.ready) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let timer = null;
      const pronto = () => {
        clearTimeout(timer);
        resolve();
      };
      this.waiters.push(pronto);
      if (!limite) return;
      timer = setTimeout(() => {
        this.waiters = this.waiters.filter((w) => w !== pronto);
        reject(semHA("ha_fora"));
      }, limite);
    });
  }

  _raw(msg, timeout = 30000) {
    const id = this.nextId++;
    return {
      id,
      promise: new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pending.delete(id);
          this.log.warn(`Home Assistant did not answer in time (${msg.type})`);
          reject(semHA("timeout"));
        }, timeout);
        this.pending.set(id, { resolve, reject, timer });
        this.ws.send(JSON.stringify({ ...msg, id }));
      }),
    };
  }

  /** Send a command and wait for its result. Waits for the connection if needed (whenReady). */
  async send(msg, timeout) {
    await this.whenReady();
    return this._raw(msg, timeout).promise;
  }

  /** Same as send() but fails immediately when disconnected. */
  sendNow(msg, timeout) {
    if (!this.ready) return Promise.reject(semHA("disconnected"));
    return this._raw(msg, timeout).promise;
  }

  /**
   * Subscribe; survives reconnects. Returns {ready: Promise, unsubscribe()}.
   * onError is called when Home Assistant refuses the subscription.
   */
  subscribe(msg, onEvent, onError) {
    const sub = { msg, onEvent, onError, id: null, active: true };
    let resolveReady;
    let rejectReady;
    sub.ready = new Promise((res, rej) => {
      resolveReady = res;
      rejectReady = rej;
    });
    sub.ready.catch(() => {});
    sub.settle = { resolveReady, rejectReady };
    this.subs.add(sub);
    if (this.ready) this._startSub(sub);
    return {
      ready: sub.ready,
      unsubscribe: () => {
        if (!sub.active) return;
        sub.active = false;
        this.subs.delete(sub);
        if (sub.id != null) {
          this.subsById.delete(sub.id);
          if (this.ready) {
            this.sendNow({ type: "unsubscribe_events", subscription: sub.id }).catch(() => {});
          }
        }
      },
    };
  }

  _startSub(sub) {
    if (!sub.active || !this.ready) return;
    const { id, promise } = this._raw(sub.msg);
    sub.id = id;
    this.subsById.set(id, sub);
    promise.then(
      () => sub.settle.resolveReady(),
      (err) => {
        if (err.code === "disconnected") return; // retried on reconnect
        this.subs.delete(sub);
        this.subsById.delete(id);
        sub.active = false;
        sub.settle.rejectReady(err);
        if (sub.onError) sub.onError(err);
      },
    );
  }
}
