// In-memory stand-in for the CronologIA server, used by the preview page.
import { createCalendars, createTodos } from "./fake-calendars.js";
import { MockApagados } from "./mock-apagados.js";
import { Todos } from "../../cronologia/rootfs/app/lib/todos.js";
import { linkDoZap, mensagem } from "../../cronologia/rootfs/app/lib/diarista-regras.js";
import { buildIndex, occurrenceKey, parseKind, maintDone, ymdOf } from "../../cronologia/rootfs/app/lib/kinds.js";
import { rotinasEsquecidas } from "../../cronologia/rootfs/app/lib/esquecidas.js";
import { scoreSettings, periodOf, tally, winnerOf } from "../../cronologia/rootfs/app/lib/score.js";
import { Noites } from "../../cronologia/rootfs/app/lib/sono.js";
import { medInfoKey as medKey } from "../src/medinfo-ui.js";
import { estoqueDaCasa, saiDaDose, tira, soma } from "../../cronologia/rootfs/app/lib/estoque.js";
import { etiquetaDo } from "../../cronologia/rootfs/app/lib/etiqueta.js";
import { turnosDe, depoisDe, aVez } from "../../cronologia/rootfs/app/lib/reveza.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));

export class MockApi {
  constructor() {
    this.model = createCalendars();
    this.fora = new MockApagados(this.model); // 1.231.0: Dados › Apagados
    this.prefs = { calendars: {}, app: { resolvia_on: true, gerencia_on: true, memoria_on: true, todo_hidden: ["todo.problem_list"], week_start: 1, score: { enabled: true, participants: ["Aurora", "Davi"], period: "semana", anchor: null, notify: true, manual: true }, demerits: [{ id: "toalha01", title: "Toalha molhada na cama", points: 5 }, { id: "louca001", title: "Louça suja na pia", points: 5 }, { id: "luzacesa", title: "Luz acesa sem ninguém", points: 2 }] } };
    this.evSubs = new Set();
    this.calSubs = new Set();
    this.prefSubs = new Set();
    this.homeSubs = new Set();
    this.todoModel = createTodos();
    this.todos = new Todos({ ha: { subscribe: () => ({ unsubscribe() {} }), send: async () => ({}) }, log: console, onChange() {}, readApp: () => ({ app: "ResolvIA", versao: "2.8.0", gravado_em: new Date().toISOString(), pontos: { "todo.casa": { "levar o carro na revisao": 20 }, "todo.trabalho": { "enviar proposta para o cliente": 10 } } }) });
    for (const id of this.todoModel.ids()) {
      this.todos.states.set(id, this.todoModel.stateOf(id));
      this.todos.items.set(id, this.todoModel.items(id));
    }
    this.checks = {};
    // 1.232.0 (CR-R03): quanto resta de cada remédio; na prévia, ninguém conta até preencher o Tenho em casa
    this.estoque = {};
    this.vez = {}; // 1.232.0 (CR-R02): de quem é a vez em cada rotina que reveza
    this.compras = true; // o EconomIA que aceita pedidos daqui
    this.naLista = new Set();
    // Morning doses already taken, so the preview shows every state.
    const d0 = new Date();
    d0.setHours(0, 0, 0, 0);
    for (const raw of this.model.occurrences("calendar.remedios", d0.getTime(), d0.getTime() + 86400000)) {
      if (/DPrev|Cálcio/.test(raw.summary)) this.checks[occurrenceKey("calendar.remedios", raw)] = { at: new Date(Date.parse(raw.start) + 7 * 60000).toISOString(), by: "Aurora", kind: "remedio" };
    }
    // Recompensas: this week so far, and the weeks before
    const at = (dOff, h, m = 0) => {
      const d = new Date(d0);
      d.setDate(d.getDate() + dOff);
      d.setHours(h, m);
      return d.toISOString();
    };
    const st = scoreSettings(this.prefs.app);
    const cur = periodOf(new Date(), st);
    const back = Math.round((new Date() - new Date(`${cur.start}T00:00:00`)) / 86400000);
    const E = (dOff, h, who, points, title, kind = "rotina") => ({ key: `demo|${dOff}|${h}|${title}`, at: at(Math.max(-back, dOff), h, 12), who, points, title, kind });
    this.score = {
      entries: [
        E(0, 8, "Aurora", 10, "Lavar a louça"),
        E(0, 7, "Davi", 5, "Regar as plantas"),
        E(-1, 21, "Aurora", 10, "Lavar a louça"),
        E(-1, 19, "Aurora", 10, "Tirar o lixo"),
        E(-1, 18, "Davi", 20, "Montou a estante", "extra"),
        E(-1, 7, "Davi", 5, "Regar as plantas"),
        E(-2, 22, "Davi", 10, "Lavar a louça"),
        E(-2, 9, "Davi", 15, "Limpar a caixa de areia"),
        E(-3, 20, "Aurora", 10, "Lavar a louça"),
        E(-3, 19, "Aurora", 10, "Tirar o lixo"),
        E(-3, 10, "Aurora", 30, "Faxina do banheiro", "extra"),
        E(-4, 21, "Davi", 10, "Lavar a louça"),
        { ...E(-1, 8, "Davi", -5, "Toalha molhada na cama", "demerito"), key: "demerito|toalha01|demo1" },
      ].filter((e) => Date.parse(e.at) <= Date.now()),
      history: [],
      rewards: {},
    };
    const prevWeek = (n) => {
      const s0 = new Date(`${cur.start}T00:00:00`);
      s0.setDate(s0.getDate() - 7 * n);
      const e0 = new Date(s0);
      e0.setDate(e0.getDate() + 7);
      const f = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return { key: f(s0), start: f(s0), end: f(e0) };
    };
    this.score.history = [
      { ...prevWeek(1), totals: { Aurora: 145, Davi: 120 }, winner: "Aurora", reward: "Escolher o restaurante de domingo", delivered: false },
      { ...prevWeek(2), totals: { Davi: 110, Aurora: 95 }, winner: "Davi", reward: "Massagem de 20 minutos", delivered: true },
      { ...prevWeek(3), totals: { Aurora: 100, Davi: 100 }, winner: null, reward: "Cinema", delivered: false },
    ];
    this.score.rewards[cur.key] = "Quem ganhar escolhe a série da semana";
    // Extrato: the points above, plus a few changes (marked by someone else, taken off, passed on)
    const seq = [...this.score.entries].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).map((e) => ({ at: e.at, type: e.points < 0 ? "perdeu" : "ganhou", key: e.key, who: e.who, points: e.points, title: e.title, kind: e.kind, ...(e.kind === "demerito" ? { by: "Aurora" } : e.title === "Tirar o lixo" ? { by: "Davi" } : {}) }));
    const h1 = this.score.history[0];
    seq.unshift({ at: new Date(`${h1.end}T00:00:05`).toISOString(), type: "fechou", period: { start: h1.start, end: h1.end }, totals: h1.totals, winner: h1.winner, reward: h1.reward, points: 0 });
    const later = (iso, min) => new Date(Date.parse(iso) + min * 60000).toISOString();
    const wash = seq.find((l) => l.title === "Lavar a louça" && l.who === "Davi");
    if (wash) seq.push({ at: later(wash.at, 40), type: "trocou", key: wash.key, from: "Davi", who: "Aurora", points: 10, title: "Lavar a louça", by: "Davi" }, { at: later(wash.at, 42), type: "trocou", key: wash.key, from: "Aurora", who: "Davi", points: 10, title: "Lavar a louça", by: "Davi" });
    const plants = seq.find((l) => l.title === "Regar as plantas");
    if (plants) seq.push({ at: later(plants.at, 90), type: "tirou", key: plants.key, who: "Davi", points: -5, title: "Regar as plantas", by: "Aurora" }, { at: later(plants.at, 91), type: "voltou", key: plants.key, who: "Davi", points: 5, title: "Regar as plantas", by: "Aurora" });
    this.score.log = seq.filter((l) => Date.parse(l.at) <= Date.now()).sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).map((l, i) => ({ id: i + 1, ...l }));
    // yesterday's chores were done (so only today's are open)
    for (const raw of this.model.occurrences("calendar.casa", d0.getTime() - 86400000, d0.getTime())) {
      const k = parseKind(raw.description);
      if (k && k.kind === "rotina" && Date.parse(raw.start) < d0.getTime()) this.checks[occurrenceKey("calendar.casa", raw)] = { at: new Date(d0.getTime() - 3 * 3600000).toISOString(), by: k.who || "Aurora", kind: "rotina" };
    }
    const day = (n) => {
      const d = new Date(d0);
      d.setDate(d.getDate() + n);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    this.gerencia = {
      ligado: true,
      erro: null,
      versao: "1.5.0",
      paga_com_data: true,
      repete: ["nao", "mensal", "anual", "meses"],
      no_mes: ["ultimo_dia", "ultimo_dia_util"], // 1.231.0
      categorias: [
        { id: "c-moradia", nome: "Moradia" },
        { id: "c-contas", nome: "Contas da casa" },
        { id: "c-saude", nome: "Saúde" },
      ],
      contas: [
        { id: "f:k-nu|1", tipo: "fatura", descricao: "Fatura Banco Coral · Davi", valor: 1843.27, vencimento: day(-1), pago: false, atrasada: true, itens: 23, categoria: "", conta: "Banco Coral · Davi" },
        { id: "v:r-plano:1", tipo: "fixo", descricao: "Plano de saúde", valor: 689.9, vencimento: day(0), pago: true, atrasada: false, categoria: "Saúde", conta: "Banco Índigo · Davi" },
        { id: "v:r-aluguel:1", tipo: "fixo", descricao: "Aluguel", valor: 2100, vencimento: day(2), pago: false, atrasada: false, categoria: "Moradia", conta: "Banco Índigo · Davi" },
        { id: "v:r-condominio:1", tipo: "fixo", descricao: "Condomínio", valor: 650, vencimento: day(6), pago: false, atrasada: false, categoria: "Moradia", conta: "Banco Índigo · Davi" },
        { id: "l-iptu", tipo: "conta", descricao: "IPTU 9/10", valor: 187.4, vencimento: day(15), pago: false, atrasada: false, categoria: "Moradia", conta: "" },
      ],
    };
  }

  // 1.232.0 (CR-R49): o Google Health da prévia, desligado de início como no app: um aparelho de cada pessoa, com a noite de hoje inventada
  _sono(names) {
    const noites = new Noites({ ha: { send: async () => [] }, log: console, onChange() {}, enabled: () => this.prefs.app.sono_on === true, escolhas: () => this.prefs.app.sono_de });
    const hoje = (h, m) => new Date().setHours(h, m, 0, 0);
    const contas = [
      ["sono_davi", "Pulseira Davi", hoje(6, 45), 455, { sleep_asleep: [440, "min"], sleep_deep: [70, "min"], sleep_light: [260, "min"], sleep_rem: [110, "min"], sleep_awake: [15, "min"], resting_heart_rate: [58, "bpm"], oxygen_saturation: [96, "%"] }],
      ["sono_aurora", "Relógio da Aurora", hoje(7, 10), 505, { sleep_awake: [25, "min"] }],
    ];
    const entities = [];
    const estados = [];
    for (const [id, , acordou, cama, sensores] of contas) {
      const fim = Math.max(hoje(0, 1), Math.min(acordou, Date.now() - 60000));
      for (const [tk, [state, unidade]] of Object.entries({ sleep_start_time: [new Date(fim - cama * 60000).toISOString()], sleep_end_time: [new Date(fim).toISOString()], ...sensores })) {
        entities.push({ ei: `sensor.${id}_${tk}`, pl: "google_health", di: id, tk });
        estados.push({ entity_id: `sensor.${id}_${tk}`, state: String(state), attributes: unidade ? { unit_of_measurement: unidade } : {} });
      }
    }
    noites.registro({ entities }, contas.map(([id, name]) => ({ id, name })));
    for (const st of estados) noites.estado(st.entity_id, st, false);
    return noites.index(names.map((name) => ({ name, pet: !!((this.prefs.app.people || {})[name] || {}).pet })));
  }

  // ---- models
  _homeIndex() {
    const now = Date.now();
    const occurrences = [];
    for (const cal of this.model.ids()) for (const raw of this.model.occurrences(cal, now - 200 * 86400000, now + 800 * 86400000)) if (parseKind(raw.description)) occurrences.push({ cal, raw });
    // the people of Home Assistant with a phone tied to them; one without a phone: the person chosen for it
    const phoned = ["Aurora", "Davi"];
    const careOf = (n) => (this.prefs.app.people || {})[n]?.care || "";
    const reach = (n) => phoned.includes(n) || phoned.includes(careOf(n));
    const turnos = this._turnos(occurrences, now);
    const ix = buildIndex({ occurrences, checks: this.checks, turnos, late: (this.prefs.app.alerts || {}).late || 30, features: (cal) => this.model.calendars[cal].features, reach, now });
    const names = [...new Set(["Aurora", "Davi", ...ix.names, ...Object.keys(this.prefs.app.people || {})])].sort();
    delete ix.names;
    return {
      ...ix,
      people: names.map((name) => {
        const person = phoned.includes(name);
        const p = (this.prefs.app.people || {})[name] || {};
        return { name, person: person ? `person.${name.toLowerCase()}` : null, pet: !!p.pet, perfil: p.perfil || null, phone: person, care: careOf(name) || null, reach: reach(name), ...(p.cor ? { cor: p.cor } : {}) };
      }),
      caregivers: (this.prefs.app.alerts || {}).caregivers || [],
      tracked: ["calendar.remedios", "calendar.casa"],
      avisar: this.avisar || {}, // 1.235.0: o Avisar antes
      etiquetas: this.etiquetas || {}, // 1.236.0: a Etiqueta de encostar
      tempo: this.tempo || { tem: true }, // 1.237.0: a previsão e os avisos do INMET
      diarista: this._diarista(), // 1.242.0: o dia da diarista
      sair: { tem: this.semEconomia !== true, de: this.sair || {}, ...(this.sairAgora ? { agora: this.sairAgora } : {}) }, // 1.238.0: a hora de sair
      // 1.191.0: as Mais puladas e as Esquecidas de Mais › Rotinas, como o servidor
      esquecidas: rotinasEsquecidas({ occurrences, checks: this.checks, away: this.prefs.app.away || null, now }),
      gerencia: this.prefs.app.gerencia_on ? clone(this.gerencia) : { ligado: false, desligado: true, contas: [], categorias: [] },
      sono: this._sono(names),
      estoque: estoqueDaCasa({ estoque: this.estoque, occurrences: occurrences.map(({ cal, raw }) => ({ key: occurrenceKey(cal, raw), start: Date.parse(raw.start), raw, k: parseKind(raw.description) })), checks: this.checks, chaveDe: medKey, now }).map((e) => ({ ...e, na_lista: this.compras && this.naLista.has(e.nome) })),
      compras: this.compras,
      score: this._scoreIndex(now),
      todos: !this.prefs.app.resolvia_on ? { lists: [], items: [] } : this.todos.index(now, this.prefs.app.todo_hidden || [], { undated: !!this.prefs.app.todo_undated }),
    };
  }

  _scoreIndex(now) {
    const st = scoreSettings(this.prefs.app);
    const cur = periodOf(new Date(now), st);
    const next = periodOf(new Date(Date.parse(`${cur.end}T12:00:00`)), st);
    const rows = tally(this.score.entries, st.participants, cur.start, cur.end);
    const t0 = new Date(`${cur.start}T00:00:00`).getTime();
    return {
      ...st,
      current: { ...cur, reward: this.score.rewards[cur.key] || "", prizes: (this.score.prizes || {})[cur.key] || {} },
      next: { ...next, reward: this.score.rewards[next.key] || "", prizes: (this.score.prizes || {})[next.key] || {} },
      rows,
      leader: winnerOf(rows),
      entries: this.score.entries.filter((e) => Date.parse(e.at) >= t0).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
      history: this.score.history,
      log: [...this.score.log].reverse().filter((l) => l.type !== "fechou" && Date.parse(l.at) >= t0).slice(0, 20),
      log_count: this.score.log.filter((l) => l.type !== "fechou" && Date.parse(l.at) >= t0).length,
    };
  }

  _pointsOf(key) {
    for (const cal of this.model.ids()) {
      const now = Date.now();
      for (const raw of this.model.occurrences(cal, now - 3 * 86400000, now + 3 * 86400000)) {
        if (occurrenceKey(cal, raw) === key) {
          const k = parseKind(raw.description);
          return { points: (k && k.points) || 0, title: raw.summary, kind: k && k.kind };
        }
      }
    }
    return { points: 0 };
  }

  async scoreReassign(key, who) {
    const e = this.score.entries.find((x) => x.key === key);
    if (e) e.who = who;
    if (this.checks[key]) this.checks[key].by = who;
    this._pushHome();
  }

  async scoreExtra(who, points, title) {
    this.score.entries.push({ key: `extra|${Date.now()}`, at: new Date().toISOString(), who, points, title, kind: "extra" });
    this._pushHome();
  }

  async scoreDemerit(id, who) {
    await wait(60);
    const d = (this.prefs.app.demerits || []).find((x) => x.id === id);
    const key = `demerito|${id}|${Date.now().toString(36)}`;
    this.score.entries.push({ key, at: new Date().toISOString(), who, points: -d.points, title: d.title, kind: "demerito" });
    this._pushHome();
    return { key, who, points: -d.points };
  }

  _log(rec) {
    const id = (this.score.log.at(-1) || { id: 0 }).id + 1;
    this.score.log.push({ id, at: new Date().toISOString(), by: "Davi", ...rec });
  }

  async scoreLog(before, limit = 40, from = "", to = "") {
    const f = from ? new Date(`${from}T00:00:00`).getTime() : 0;
    const t = to ? new Date(`${to}T00:00:00`).getTime() : Infinity;
    return [...this.score.log].reverse().filter((l) => l.type !== "fechou" && (!before || l.id < before) && Date.parse(l.at) >= f && Date.parse(l.at) < t).slice(0, limit);
  }

  async scoreRemove(key) {
    this._removed = this.score.entries.find((e) => e.key === key) || null;
    if (this._removed) this._log({ type: "tirou", key, who: this._removed.who, points: -this._removed.points, title: this._removed.title, kind: this._removed.kind });
    this.score.entries = this.score.entries.filter((e) => e.key !== key);
    this._pushHome();
  }

  async scoreRestore(key) {
    if (this._removed && this._removed.key === key) {
      this.score.entries.push(this._removed);
      this._log({ type: "voltou", key, who: this._removed.who, points: this._removed.points, title: this._removed.title, kind: this._removed.kind });
    }
    this._removed = null;
    this._pushHome();
  }

  async scorePrizes(period, shared, per) {
    await wait(60);
    if ((shared || "").trim()) this.score.rewards[period] = shared.trim();
    else delete this.score.rewards[period];
    this.score.prizes = this.score.prizes || {};
    if (per && Object.keys(per).length) this.score.prizes[period] = { ...per };
    else delete this.score.prizes[period];
    this._pushHome();
  }

  async scoreReward(period, text) {
    if ((text || "").trim()) this.score.rewards[period] = text.trim();
    else delete this.score.rewards[period];
    this._pushHome();
  }

  async scoreDelivered(period, delivered) {
    const h = this.score.history.find((x) => x.key === period);
    if (h) h.delivered = delivered;
    this._pushHome();
  }

  _pushHome() {
    setTimeout(() => {
      const ix = this._homeIndex();
      for (const cb of this.homeSubs) cb(clone(ix));
    }, 60);
  }

  subscribeHome(cb) {
    this.homeSubs.add(cb);
    setTimeout(() => this.homeSubs.has(cb) && cb(this._homeIndex()), 50);
    return Promise.resolve(() => this.homeSubs.delete(cb));
  }

  /** A vez de cada rotina que reveza, como no servidor (home.js, turnos). */
  _turnos(occurrences, now = Date.now()) {
    const os = occurrences.map(({ cal, raw }) => ({ cal, raw, k: parseKind(raw.description), key: occurrenceKey(cal, raw), start: Date.parse(raw.start) }));
    return turnosDe({ ocorrencias: os, vezes: this.vez, marcaDe: (o) => this.checks[o.key], now });
  }

  /** O Feito passa a vez, faça quem fizer, e o Desfazer devolve (home.js, passaAVez e devolveAVez). -> quem estava na vez. */
  _passaAVez(key, done) {
    const c = this.checks[key];
    const id = key.slice(0, key.lastIndexOf("|"));
    if (!done) {
      if (c && c.vez) this.vez[id] = { ...this.vez[id], ...c.vez };
      return null;
    }
    if (c && !c.skipped) return c.vez || null;
    const cal = key.split("|")[0];
    const now = Date.now();
    const occurrences = this.model.ids().includes(cal) ? this.model.occurrences(cal, now - 62 * 86400000, now + 400 * 86400000).map((raw) => ({ cal, raw })).filter((o) => parseKind(o.raw.description)) : [];
    const o = occurrences.find((x) => occurrenceKey(cal, x.raw) === key);
    const t = o && this._turnos(occurrences, now).get(id);
    if (!t) return null;
    const ordem = parseKind(o.raw.description).reveza;
    this.vez[id] = { ...aVez(ordem, depoisDe(t.ordem, t.vez)), rotina: o.raw.summary };
    return aVez(ordem, t.vez);
  }

  /** A dose sai da caixa no Tomei e volta no Desfazer e no Pular, como no servidor (home.js, doseDaCaixa). */
  _doseDaCaixa(key, done) {
    const c = this.checks[key];
    if (!done) {
      const e = c && c.tirou && this.estoque[c.tirou.chave];
      if (e) e.tem = soma(e.tem, c.tirou.n);
      return null;
    }
    if (c && !c.skipped) return c.tirou || null;
    const now = Date.now();
    for (const cal of this.model.ids()) for (const raw of this.model.occurrences(cal, now - 3 * 86400000, now + 3 * 86400000)) {
      if (occurrenceKey(cal, raw) !== key) continue;
      const k = parseKind(raw.description);
      const chave = k && k.kind === "remedio" ? medKey(raw.summary, k.who) : "";
      const e = this.estoque[chave];
      if (!e) return null;
      const r = tira(e.tem, saiDaDose(k.dose, e.sai));
      e.tem = r.tem;
      return r.saiu ? { chave, n: r.saiu } : null;
    }
    return null;
  }

  async estoqueSave({ nome, quem, tem, sai }) {
    const chave = medKey(nome, quem);
    if (tem === "" || tem == null) delete this.estoque[chave];
    else this.estoque[chave] = { nome, quem, tem: Number(String(tem).replace(",", ".")), ...(sai ? { sai: Number(String(sai).replace(",", ".")) } : {}) };
    this._pushHome();
    return { tem: this.estoque[chave] ? this.estoque[chave].tem : null };
  }

  async estoqueSoma({ nome, quem, n }) {
    const e = this.estoque[medKey(nome, quem)];
    e.tem = n < 0 ? tira(e.tem, -n).tem : soma(e.tem, n);
    this._pushHome();
    return { tem: e.tem };
  }

  async estoqueLista({ nome, por }) {
    if (por) this.naLista.add(nome);
    else this.naLista.delete(nome);
    this._pushHome();
    return { na_lista: por, texto: por ? `${nome} na lista Semanal.` : `${nome} saiu da lista.` };
  }

  async setCheck(key, done, kind, who) {
    this.score.entries = this.score.entries.filter((e) => e.key !== key);
    const tirou = this._doseDaCaixa(key, done);
    const vez = this._passaAVez(key, done);
    if (done) {
      this.checks[key] = { at: new Date().toISOString(), by: who || "Davi", kind, ...(tirou ? { tirou } : {}), ...(vez ? { vez } : {}) };
      const p = this._pointsOf(key);
      if (p.points > 0 && who) this.score.entries.push({ key, at: new Date().toISOString(), who, points: p.points, title: p.title, kind: p.kind });
    } else delete this.checks[key];
    this._pushHome();
  }

  /** Pular: a routine or a dose not done this time (in the preview, the routine stays on its day). */
  async skipCheck(key) {
    this.score.entries = this.score.entries.filter((e) => e.key !== key);
    this._doseDaCaixa(key, false);
    this._passaAVez(key, false);
    this.checks[key] = { at: new Date().toISOString(), by: "Davi", kind: key.includes("calendar.remedios") ? "remedio" : "rotina", skipped: true };
    this._pushHome();
    return { skipped: true };
  }

  async maintDone(cal, uid, who) {
    const ev = this.model.calendars[cal].events.find((e) => e.uid === uid);
    const raw = this.model.occurrences(cal, ev.start - 1, ev.end + 1).find((e) => e.uid === uid);
    this._maintBefore = { cal, uid, raw };
    const k = parseKind(raw.description);
    const event = maintDone(raw, k, new Date());
    const key = `maint|${cal}|${uid}|${new Date().toISOString().slice(0, 10)}`;
    if (k.points > 0 && who) this.score.entries.push({ key, at: new Date().toISOString(), who, points: k.points, title: raw.summary, kind: "manutencao" });
    this.model.update(cal, { uid, event });
    this._changed(cal);
    this._pushHome();
    return { moved: true, next: event.start.slice(0, 10), undo: true, key: k.points > 0 && who ? key : null };
  }

  async maintUndo(cal, uid) {
    const b = this._maintBefore;
    if (!b || b.uid !== uid) throw new Error("Não dá mais para desfazer");
    this.model.update(cal, { uid, event: { summary: b.raw.summary, start: b.raw.start, end: b.raw.end, description: b.raw.description } });
    this._changed(cal);
    this._pushHome();
  }

  async payBill(id) {
    await wait(150);
    const c = this.gerencia.contas.find((x) => x.id === id);
    if (c) Object.assign(c, { pago: true, atrasada: false });
    this._pushHome();
    return { ok: true, id };
  }

  async unpayBill(id) {
    const c = this.gerencia.contas.find((x) => x.id === id);
    if (c) Object.assign(c, { pago: false, atrasada: c.vencimento < new Date().toISOString().slice(0, 10) });
    this._pushHome();
    return { ok: true, id };
  }

  async newBill(conta) {
    await wait(150);
    const id = `l-${Date.now()}`;
    this.gerencia.contas.push({ id, tipo: conta.repete === "nao" ? "conta" : "fixo", descricao: conta.descricao, valor: conta.valor, vencimento: conta.vencimento, pago: false, atrasada: false, categoria: "", conta: "" });
    this.gerencia.contas.sort((a, b) => a.vencimento.localeCompare(b.vencimento));
    this._pushHome();
    return { ok: true, id };
  }

  // Dados in the preview: nothing leaves the page
  dataUrl() {
    return null;
  }

  async backups() {
    await wait(80);
    const d = Date.now();
    return { available: true, folder: "share/cronologia", backups: [{ name: "cronologia-2026-10-18-2140.zip", size: 214000, date: d - 6 * 86400000 }] };
  }

  async createBackup() {
    await wait(500);
    return { name: "cronologia-agora.zip", folder: "share/cronologia" };
  }

  async restoreBackup() {
    await wait(200);
    return { calendars: 2, points: 12, checks: 3, events: 0, haviam: 15, faltou: [], traz_eventos: true };
  }

  async versions() {
    await wait(150);
    const d = Date.now();
    return [
      { name: "cronologia-a.json", when: d - 40 * 60000, reason: "auto", calendars: 2, points: 12, checks: 4 },
      { name: "cronologia-b.json", when: d - 26 * 3600000, reason: "antes-de-importar", calendars: 2, points: 9, checks: 2 },
    ];
  }

  async restoreVersion() {
    await wait(200);
    return { calendars: 2, points: 12, checks: 4, events: 0, haviam: 0, faltou: [], traz_eventos: false };
  }

  async bringEvents(events) {
    await wait(200);
    for (const c of events) for (const e of c.events) this.model.create(c.entity_id, e);
    return { events: events.length, haviam: 0, faltou: [] };
  }

  /** Começar do zero: in the preview nothing is saved, so it only answers. */
  async resetData() {
    await wait(200);
    return { calendars: 2, points: 0, checks: 0, events: 15, ficou: [] };
  }

  async importData() {
    await wait(300);
    return { calendars: 2, points: 12, checks: 3, events: 0, haviam: 15, faltou: [], traz_eventos: true };
  }

  async addTodo(id, task) {
    await wait(120);
    const data = { item: task.summary };
    if (task.date) task.time ? (data.due_datetime = `${task.date} ${task.time}:00`) : (data.due_date = task.date);
    if (task.description) data.description = task.description;
    this.todoModel.add(id, data);
    this.todos.items.set(id, this.todoModel.items(id));
    this._pushHome();
  }

  /** Agora › MemorIA: an invented notebook with sheets at set times (the MemorIA answers this way since 1.13.0). */
  async memoriaNow(fresh = false, now = new Date(), casa = false) {
    await wait(80);
    if (!this.prefs.app.memoria_on) return { ligado: false, encontrado: true, erro: null, trechos: [] };
    const sheets = [
      { inicio: "07:00", bloco: "Diário", cor: "lilas", titulo: "Manhã", texto: "Manhã\n☑ Café com pouco açúcar\n☐ Regar as plantas\n☐ Separar a roupa da academia" },
      { inicio: "12:00", bloco: "Cozinha", cor: "laranja", titulo: "Almoço da semana", texto: "Almoço da semana\nSegunda: arroz, feijão e legumes\nTerça: macarrão ao sugo\nQuarta: peixe assado" },
      { inicio: "18:00", bloco: "Diário", cor: "lilas", titulo: "Noite", texto: "Noite\n☐ Ler 20 páginas do livro\n☐ Preparar a lancheira de amanhã\n☑ Conferir a agenda da semana\n☐ Tirar o lixo reciclável\nLembrar: a reunião da escola é quinta às 19h. Levar o caderno de recados e a autorização assinada.\nComprar pão integral e frutas para o café." },
    ].map((t) => ({ ...t, bloco_id: t.bloco.toLowerCase(), folha_id: `f-${t.inicio}`, tipo: "trecho", outros: 0, papel: t.bloco === "Cozinha" ? "quadriculado" : "pautado", letra: "mao" }));
    const d = new Date();
    const min = d.getHours() * 60 + d.getMinutes();
    const at = (t) => Number(t.inicio.slice(0, 2)) * 60 + Number(t.inicio.slice(3));
    let i = sheets.length - 1;
    sheets.forEach((t, k) => at(t) <= min && (i = k));
    const trechos = [0, 1, 2].map((k) => {
      const t = sheets[(i + k) % sheets.length];
      return { ...t, agora: k === 0, ontem: k === 0 && at(t) > min, amanha: k > 0 && at(t) <= min };
    });
    return { ligado: true, encontrado: true, erro: null, versao: "1.15.1", painel: null, pessoa: "Ana", trechos };
  }

  /** Memória da IA: na prévia, uma lista inventada que vive só nesta página. */
  async memoriaIa(acao, p = {}) {
    const m = (this._memIa = this._memIa || [{ id: "m1", texto: "O café é sempre o da marca azul", em: "2026-11-02T09:30:00-0300", app: "CronologIA", quem: "Ana" }]);
    if (acao === "add") {
      const texto = String(p.texto || "").replace(/\s+/g, " ").trim().slice(0, 240);
      if (texto.length < 3) throw new Error("Escreva o que é para lembrar.");
      m.push({ id: `m${m.length + 1}${Date.now()}`, texto, em: "2026-11-04T10:00:00-0300", app: "CronologIA", quem: "Ana" });
    } else if (acao === "del") this._memIa = m.filter((x) => x.id !== p.frase);
    return { lista: this._memIa.map((x) => ({ ...x })), max: 60 };
  }

  async aiUsage() {
    await wait(100);
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const day = (i) => {
      const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
      return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
    };
    const per = [2, 0, 3, 1, 0, 4, 2];
    const t = (n, e = 0) => ({ chamadas: n, erros: e, cota: 0, tokens: n * 420, imagens: Math.floor(n / 2), segundos: n * 6, tipos: { mensagem: Math.ceil(n / 2), fotos: Math.floor(n / 2) }, ias: { "ai_task.google_ai_task": n } });
    return {
      hoje: t(per[6]),
      semana: t(12, 1),
      mes: t(31, 1),
      dias: per.map((n, k) => ({ dia: day(6 - k), chamadas: n, erros: k === 2 ? 1 : 0, cota: 0 })),
      ultimas: [
        { quando: new Date(Date.now() - 3600000).toISOString(), tipo: "fotos", ia: "ai_task.google_ai_task", resultado: "ok", segundos: 8.4, tokens: 610, imagens: 1 },
        { quando: new Date(Date.now() - 7200000).toISOString(), tipo: "mensagem", ia: "ai_task.google_ai_task", resultado: "ok", segundos: 3.1, tokens: 380, imagens: 0 },
      ],
      desde: day(30),
      sensor: "sensor.cronologia_ia_hoje",
    };
  }

  async bringPreview(id) {
    await wait(150);
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const items = this.todoModel
      .items(id)
      .filter((i) => i.status !== "completed")
      .map((i, k) => ({ uid: i.uid, summary: i.summary, notes: i.description || "", points: this.todos.pointsOf(id, i.summary), every: k % 3 === 0 ? 2 : null, date: today, time: null, done: false, exists: false }));
    return { entity_id: id, name: (this.todoModel.stateOf(id).attributes || {}).friendly_name || id, canDelete: true, items };
  }

  async bring(id, calendar, uids) {
    await wait(300);
    this.todoModel.remove(id, { item: uids });
    this.todos.items.set(id, this.todoModel.items(id));
    this._pushHome();
    return { created: uids.length, removed: uids.length, calendar };
  }

  async setTodo(id, uid, done, who = "") {
    await wait(80);
    this.todoModel.update(id, { item: uid, status: done ? "completed" : "needs_action" });
    this.todos.items.set(id, this.todoModel.items(id));
    // like the server: the ResolvIA points of the task go to whoever did it
    const summary = this.todos.summaryOf(id, uid);
    const points = this.todos.pointsOf(id, summary);
    const d = new Date();
    const key = `resolvia|${id}|${uid}|${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    let out = null;
    this.score.entries = this.score.entries.filter((e) => e.key !== key);
    if (done && points && who) {
      this.score.entries.push({ key, at: new Date().toISOString(), who, points, title: summary, kind: "tarefa" });
      out = { key, who, points };
    }
    this._pushHome();
    return out;
  }

  async testAlert() {
    await wait(200);
    return { sent: 1 };
  }

  onStatus() {}
  onReconnect() {}

  _registry() {
    const entities = {};
    for (const e of this.model.registry()) entities[e.ei] = { entity_id: e.ei, platform: e.pl, device_id: e.di || null, name: e.en || null };
    const devices = Object.fromEntries(this.model.devices.map((d) => [d.id, d]));
    return { entities, devices };
  }

  async novidades() {
    return { versoes: typeof __NOVIDADES__ === "undefined" ? [] : __NOVIDADES__ };
  }

  async bootstrap() {
    await wait(60);
    const states = Object.fromEntries(this.model.ids().map((id) => [id, this.model.stateOf(id)]));
    // the version of config.yaml, put in by the build (build.mjs)
    return { version: typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev", user: { name: "Davi Souza", person: "Davi" }, time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone, ai: await this.aiStatus(), prefs: clone(this.prefs), states, ...this._registry() };
  }

  async registry() {
    return this._registry();
  }

  subscribeCalendars(cb) {
    this.calSubs.add(cb);
    return Promise.resolve(() => this.calSubs.delete(cb));
  }

  subscribePrefs(cb) {
    this.prefSubs.add(cb);
    return Promise.resolve(() => this.prefSubs.delete(cb));
  }

  subscribeEvents(id, start, end, cb) {
    const sub = { id, from: Date.parse(start), to: Date.parse(end), cb };
    this.evSubs.add(sub);
    setTimeout(() => this.evSubs.has(sub) && cb({ events: this.model.occurrences(id, sub.from, sub.to) }), 40);
    return Promise.resolve(() => this.evSubs.delete(sub));
  }

  async listEvents(id, start, end) {
    return { events: this.model.occurrences(id, Date.parse(start), Date.parse(end)) };
  }

  _changed(id) {
    this._pushHome();
    setTimeout(() => {
      for (const s of this.evSubs) if (s.id === id) s.cb({ events: this.model.occurrences(id, s.from, s.to) });
      for (const cb of this.calSubs) cb({ entity_id: id, new_state: this.model.stateOf(id) });
    }, 120);
  }

  /** 1.242.0: o dia da diarista, como o lib/diarista.js: o compromisso de amanhã e a guia, com a chave ligada. */
  _diarista() {
    const o = this.prefs.app.diarista;
    if (!o || !o.on) return null;
    const comodos = [{ nome: "Banheiro", itens: ["Limpar o box", "Lavar o piso"] }, { nome: "Cozinha", itens: ["Limpar o forno"] }];
    const falta = this.semEconomia ? [] : ["Água sanitária", "Esponja"];
    const texto = mensagem({ hora: "08:00", comodos, falta });
    const d = new Date();
    const dia = (n) => ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
    return {
      tem: this.semEconomia !== true,
      visita: { key: "calendar.casa|diarista", cal: "calendar.casa", titulo: o.palavra, quando: "amanhã às 08:00", hoje: false, comodos, falta, texto, link: linkDoZap(o.fone, texto) },
      ...(this.guiaDe === null ? {} : { guia: { mes: "2026-11", vence: dia(this.guiaDe || 1), dias: this.guiaDe || 1 } }),
    };
  }

  async guiaPaga(mes, paga = true) {
    await wait(60);
    this.guiaDe = paga ? null : 1;
    this._pushHome();
  }

  /** 1.238.0: o lugar do Local, como o Google acharia. */
  async lugarDoLocal(local) {
    await wait(300);
    if (/^\d*$/.test(local)) throw new Error("O Google não achou este lugar. Escreva o Local com a rua, o número e a cidade.");
    return { lugar: local, endereco: "Rua das Flores, 120, Centro" };
  }

  async createEvent(id, event, { avisar, sair, etiqueta } = {}) {
    await wait(80);
    this.model.create(id, event);
    if (etiqueta) this._etiqueta(event, etiqueta);
    this._avisa(id, this.model.calendars[id].events.at(-1).uid, avisar);
    this._avisa(id, this.model.calendars[id].events.at(-1).uid, sair, "", "sair");
    this._changed(id);
    return null;
  }

  /** 1.236.0: a Etiqueta de encostar, como o lib/etiquetas.js; na demonstração, a etiqueta chega sozinha. */
  _etiqueta(ev, tag) {
    const chave = etiquetaDo(ev);
    this.etiquetas = Object.fromEntries(Object.entries(this.etiquetas || {}).filter(([c, t]) => c !== chave && t !== tag));
    if (tag) this.etiquetas[chave] = tag;
    for (const cb of this.homeSubs) cb(clone(this._homeIndex()));
  }

  async lerEtiqueta() {
    await wait(1200);
    return { tag: `demo-${Object.keys(this.etiquetas || {}).length + 1}` };
  }

  async pararEtiqueta() {}

  async guardarEtiqueta(cal, uid, tag) {
    this._etiqueta(this.model.calendars[cal].events.find((e) => e.uid === uid), tag);
  }

  /** 1.236.0: Levar para o médico; sem servidor, o PDF não baixa. */
  async folhaMedica() {
    await wait(120);
    const nomes = new Set();
    for (const c of Object.values(this.model.calendars)) for (const e of c.events) {
      const m = parseKind(e.description);
      if (m && m.kind === "remedio" && m.who) nomes.add(m.who);
    }
    return { pessoas: [...nomes].sort().map((nome) => ({ nome, receitas: [] })), fora: [] };
  }

  folhaPdfUrl() {
    return "#";
  }

  /** 1.235.0: o Avisar antes, como o lib/agenda-avisa.js; 1.238.0: e a Hora de sair (onde: "sair"). */
  _avisa(cal, uid, min, rid = "", onde = "avisar") {
    if (min === undefined) return;
    this[onde] = { ...this[onde] };
    const k = `${cal}|${uid}${rid ? `|${rid}` : ""}`;
    if (min == null && !rid) delete this[onde][k];
    else this[onde][k] = min == null ? -1 : min;
  }

  /** Como o servidor (lib/trocar.js): onde o calendário não deixa mudar, ou para ir a outro, o novo entra e só então o de antes sai. */
  async updateEvent(de, deUid, event, { recurrenceId, range, para, outro, avisar, sair } = {}) {
    await wait(80);
    const { entity_id: id, uid } = await this.eventoAtual(de, deUid);
    const onde = para || id;
    const dele = { uid, recurrence_id: recurrenceId, recurrence_range: range };
    if (onde === id && !outro && this.model.calendars[id].features & 4) {
      this.model.update(id, { ...dele, event });
      this._avisa(id, uid, avisar, range ? "" : recurrenceId);
      this._avisa(id, uid, sair, range ? "" : recurrenceId, "sair");
      this._changed(id);
      return { entity_id: id, uid };
    }
    if (!(this.model.calendars[onde].features & 1 && this.model.calendars[id].features & 2)) throw Object.assign(new Error("Esse calendário não deixa mudar eventos"), { code: "not_supported" });
    this.model.create(onde, event);
    const novo = this.model.calendars[onde].events.at(-1).uid;
    this.model.remove(id, dele);
    this._avisa(onde, novo, avisar === undefined ? (this.avisar || {})[`${id}|${uid}`] : avisar);
    this._avisa(onde, novo, sair === undefined ? (this.sair || {})[`${id}|${uid}`] : sair, "", "sair");
    if (!recurrenceId) {
      this.caminho.set(`${id}|${uid}`, { entity_id: onde, uid: novo });
      if (this._anx().has(`${id}|${uid}`)) this._anx().set(`${onde}|${novo}`, this._anx().get(`${id}|${uid}`));
      this._anx().delete(`${id}|${uid}`);
    }
    for (const c of new Set([id, onde])) this._changed(c);
    return { entity_id: onde, uid: novo };
  }

  async eventoAtual(id, uid, rid) {
    this.caminho = this.caminho || new Map(); // de qual uid veio qual
    let e = { entity_id: id, uid };
    while (this.caminho.has(`${e.entity_id}|${e.uid}`)) e = this.caminho.get(`${e.entity_id}|${e.uid}`);
    return { ...e, recurrence_id: rid || null };
  }

  async deleteEvent(de, deUid, { recurrenceId, range } = {}) {
    await wait(80);
    const { entity_id: id, uid } = await this.eventoAtual(de, deUid);
    const apagado = this.fora.guarda(id, uid, recurrenceId, !!range);
    this.model.remove(id, { uid, recurrence_id: recurrenceId, recurrence_range: range });
    this._changed(id);
    return { entity_id: id, uid, apagado };
  }

  async apagados() {
    await wait(120);
    return this.fora.lista();
  }

  async trazDeVolta(ids, entityId) {
    await wait(300);
    const r = this.fora.voltar(ids, entityId);
    for (const id of r.cals) this._changed(id);
    return r;
  }

  /** As que o app esconde (o buildIndex), como o lib/copias.js. */
  _copias() {
    const chaves = this._homeIndex().copias || [];
    const [de, ate] = [Date.now() - 200 * 86400000, Date.now() + 800 * 86400000];
    return this.model.ids().flatMap((cal) => this.model.occurrences(cal, de, ate).map((raw) => ({ cal, raw }))).filter(({ cal, raw }) => chaves.includes(occurrenceKey(cal, raw)));
  }

  async copias() {
    await wait(120);
    return this._copias().map(({ cal, raw }) => ({ key: occurrenceKey(cal, raw), cal, summary: raw.summary, dia: raw.start.slice(0, 10) })).sort((a, b) => a.summary.localeCompare(b.summary, "pt-BR") || a.dia.localeCompare(b.dia));
  }

  async tirarCopias(keys) {
    await wait(300);
    const vao = this._copias().filter(({ cal, raw }) => keys.includes(occurrenceKey(cal, raw)));
    for (const { cal, raw } of vao) this.model.remove(cal, { uid: raw.uid });
    for (const id of new Set(vao.map((x) => x.cal))) this._changed(id);
    return { sairam: vao.length, faltam: 0, erro: "" };
  }

  _push() {
    for (const cb of this.prefSubs) cb(clone(this.prefs));
  }

  async setCalendarPrefs(id, changes) {
    const cur = { ...(this.prefs.calendars[id] || {}) };
    for (const [k, v] of Object.entries(changes)) v == null || v === "" ? delete cur[k] : (cur[k] = v);
    if (Object.keys(cur).length) this.prefs.calendars[id] = cur;
    else delete this.prefs.calendars[id];
    this._push();
    return clone(this.prefs);
  }

  async setAppPrefs(changes) {
    for (const [k, v] of Object.entries(changes)) v == null || v === "" ? delete this.prefs.app[k] : (this.prefs.app[k] = v);
    this._push();
    this._pushHome();
    return clone(this.prefs);
  }

  async aiStatus() {
    await wait(200);
    const entities = [
      { id: "ai_task.google_ai_task", name: "Google AI Task", images: true, available: true },
      { id: "ai_task.ollama_ai_task", name: "Ollama AI Task", images: false, available: true },
    ];
    const sel = this.prefs.app.ai_entity || "";
    const using = entities.find((e) => e.id === sel) || entities[0];
    return { ready: true, images: using.images, selected: sel, using: { id: using.id, name: using.name }, entities, reason: using.images ? null : `${using.name} não lê fotos. Escolha outra IA em Mais › Configurações › Integrações.` };
  }

  // In the preview nothing leaves the page.
  exportUrl() {
    return null;
  }

  async voiceStatus() {
    const sel = (this.prefs.app && this.prefs.app.voice_engine) || "";
    const options = [
      { id: "stt.home_assistant_cloud", name: "Home Assistant Cloud" },
      { id: "stt.faster_whisper", name: "faster-whisper" },
    ];
    const e = options.find((o) => o.id === sel) || options[0];
    return { ready: true, engine: e.id, language: "pt-BR", name: e.name, chosen: !!sel, selected: sel, missing: false, options, auto: { engine: options[0].id, name: options[0].name } };
  }

  async voiceText() {
    await wait(700);
    return { text: "Dentista quinta às 15 horas na Clínica Sorriso", engine: "stt.home_assistant_cloud" };
  }

  async extract({ text, images, tipo }) {
    await wait(1100);
    if (tipo) return { provider: "Google AI Task", item: this.model.aiItem({ tipo, text }) };
    return { provider: "Google AI Task", events: this.model.aiEvents({ photos: !!(images && images.length), text }) };
  }

  // 1.193.0: os Anexos, na memória (a prévia e os testes da tela); this.notebook: o CorrerIA conectado
  _anx() {
    if (!this.anexosMem) this.anexosMem = new Map();
    return this.anexosMem;
  }

  async anexos(chave) {
    const lista = [...(this._anx().get(chave) || [])].reverse();
    return { anexos: lista, notebook: !!this.notebook, receitas: this.prefs.app.notebook_receitas === true };
  }

  async anexar(q, file) {
    const chave = q.chave || `${q.cal}|novo-${String(q.titulo || "").toLowerCase()}`;
    const l = this._anx().get(chave) || [];
    if (l.length >= 6) throw new Error("Até 6 anexos por item: apague um antes.");
    const mime = file.type || "application/pdf";
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(mime)) throw new Error("Só PDF, JPG, PNG ou WebP.");
    this._anxSeq = (this._anxSeq || 0) + 1;
    const anexo = { hash: "0123456789abcdef", id: String(this._anxSeq).padStart(12, "0"), nome: file.name || "arquivo.pdf", mime, tamanho: file.size || 1, em: new Date(Date.now() + this._anxSeq).toISOString(), ...(q.tipo ? { tipo: q.tipo } : {}), ...(q.rotulo ? { rotulo: q.rotulo } : {}), ...(q.dia ? { dia: q.dia } : {}) };
    this._anx().set(chave, [...l, anexo]);
    return { anexo, chave };
  }

  anexoUrl(a) {
    return `data:${a.mime};base64,`;
  }

  async apagarAnexo(a) {
    for (const [k, l] of this._anx()) this._anx().set(k, l.filter((x) => x.id !== a.id));
    return { ok: true };
  }

  async lerAnexo(a) {
    await wait(600);
    const tipo = (this.tipoDosAnexos && this.tipoDosAnexos(a)) || a.tipo || (a.rotulo === "receita" || a.rotulo === "bula" ? "remedio" : ["nota", "laudo", "garantia", "manual"].includes(a.rotulo) ? "manutencao" : "conta");
    const item = this.model.aiItem({ tipo, text: "" });
    const dia = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    if (tipo === "manutencao") item.warranty_until = dia(365);
    if (tipo === "remedio") item.valid_until = dia(60);
    return { item, tipo, provider: "Google AI Task" };
  }

  async anexoNotebook(a) {
    for (const l of this._anx().values()) for (const x of l) if (x.id === a.id) x.notebook = { estado: "na_fila" };
    return { slug: `${a.hash}-${a.id}`, notebook: { estado: "na_fila" } };
  }
}
