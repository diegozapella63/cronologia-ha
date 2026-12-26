// 1.235.0 (CR-N07): a agenda avisa no celular. O Avisar antes de um compromisso (sem tipo: o remédio tem o aviso dele, lib/home.js)
// fica nos dados do app (store.data.avisar), e não no evento: a descrição é da pessoa. Quem recebe é a pessoa do calendário; no de
// ninguém, todos da casa que têm celular. E, com a opção ligada, quando outra pessoa cria, muda ou apaga um compromisso no
// calendário de alguém, essa pessoa fica sabendo. O Google e o Outlook já avisam sozinhos: os calendários deles ficam de fora.
import crypto from "node:crypto";
import { parseKind, occurrenceKey, personCalendar, foldText } from "./kinds.js";
import { HORA_DO_DIA, avisaSozinho, cleanAntes } from "./avisar.js";
import { actor } from "./actor.js";
import { msDe, diaDe } from "./series.js";

const DIA = 86400000;
const CRIAR = 1;
const DEPOIS = 3 * 3600000; // o «no dia», às 9h, ainda sai até o meio-dia (o app podia estar desligado)
const MAX = 500; // de quantos compromissos o app guarda o aviso
const NAO = -1; // só este dia da série, sem aviso
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const pad = (n) => String(n).padStart(2, "0");
const soDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
export const hashDe = (key) => crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
const doMesmo = (a, b) => !!a && !!b && foldText(a) === foldText(b);
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** O instante que o aviso conta: o começo; no de dia todo, as 9h do primeiro dia. */
export const contaDe = (ev) => msDe(ev.start) + (soDia(ev.start) ? HORA_DO_DIA * 3600000 : 0);

/** «hoje às 15:00», «amanhã, o dia todo», «quinta, 31/12 às 15:00». */
export function quandoE(ev, agora = Date.now()) {
  const d = new Date(msDe(ev.start));
  const hoje = new Date(agora);
  const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / DIA);
  const dia = { [-1]: "ontem", 0: "hoje", 1: "amanhã" }[n] || `${SEMANA[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  return `${dia}${soDia(ev.start) ? ", o dia todo" : ` às ${pad(d.getHours())}:${pad(d.getMinutes())}`}`;
}

/** Os avisos guardados, conferidos: {"cal|uid" ou "cal|uid|vez": {min, em}}. */
export function limpaAvisar(raw, limpa = cleanAntes) {
  const out = {};
  for (const [k, v] of Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}).slice(-MAX)) {
    if (!/^calendar\.[a-z0-9_]+\|./.test(k) || k.length > 600 || !v || typeof v !== "object") continue;
    const min = v.min === NAO ? NAO : limpa(v.min);
    if (min != null) out[k] = { min, em: Number.isFinite(Date.parse(v.em)) ? v.em : new Date(0).toISOString() };
  }
  return out;
}

export class AgendaAvisa {
  /**
   * home: as pessoas, os celulares e os calendários lidos; achar(cal, título, começo) -> "cal|uid": o Home Assistant não devolve o
   * uid do evento que cria; mandar(celular, {title, message, data}); espera: quanto junta as mudanças antes de avisar; campo e
   * limpa: onde o aviso fica nos dados e o que serve (1.238.0: a Hora de sair, lib/hora-de-sair.js, guarda do mesmo jeito).
   */
  constructor({ store, log, home, achar, mandar, url = () => null, espera = 20000, campo = "avisar", limpa = cleanAntes }) {
    Object.assign(this, { store, log, home, achar, mandar, url, espera, campo, limpa });
    this.mudancas = new Map(); // "de quem|quem mudou" -> [{oque, ev, ...}]
    this.relogio = null;
  }

  sozinho(cal) {
    return avisaSozinho(((this.home.calReg() || {})[cal] || {}).platform);
  }

  /** Os calendários em que este aviso não vale. */
  fora(cal) {
    return this.sozinho(cal);
  }

  /** O calendário é de quem: {nome, celulares}; o de ninguém, nome "" e os celulares de todos. */
  deQuem(cal) {
    const people = this.store.data.app.people || {};
    const nomes = this.nomes();
    const cals = [...this.home.calState()].filter(([id, st]) => st && this.home.features(id) & CRIAR).map(([id, st]) => ({ id, name: (this.store.data.calendars[id] || {}).name || (st.attributes || {}).friendly_name || id }));
    const nome = nomes.find((n) => (personCalendar(n, people, cals) || {}).id === cal) || "";
    return { nome, celulares: nome ? this.home.phonesOf(nome) : this.todos(nomes) };
  }

  /** Quem é da casa, sem os pets. */
  nomes() {
    return ((this.home.index && this.home.index.people) || [...this.home.persons.values()]).filter((p) => !p.pet && p.name).map((p) => p.name);
  }

  /** Os celulares de todos da casa. */
  todos(nomes = this.nomes()) {
    return [...new Set(nomes.flatMap((n) => this.home.ownPhones(n)))];
  }

  // ------------------------------------------------------------------ o Avisar antes

  /** O aviso deste dia: o só dele ou o da série. */
  doEvento(cal, raw) {
    const avisar = this.store.data[this.campo];
    const a = avisar[occurrenceKey(cal, raw)] || avisar[`${cal}|${raw.uid}`];
    return a && a.min !== NAO ? a : null;
  }

  /** min: em minutos; null tira. rid: só aquele dia da série. */
  guarda(cal, uid, min, rid = "") {
    const avisar = this.store.data[this.campo];
    const [serie, chave] = [`${cal}|${uid}`, `${cal}|${uid}${rid ? `|${rid}` : ""}`];
    const v = this.limpa(min);
    delete avisar[chave];
    // a série toda com outro aviso: vale para todos os dias dela
    if (!rid) for (const k of Object.keys(avisar)) if (k.startsWith(`${serie}|`)) delete avisar[k];
    if (v != null || (rid && avisar[serie])) avisar[chave] = { min: v == null ? NAO : v, em: new Date().toISOString() };
    for (const velho of Object.keys(avisar).slice(0, -MAX)) delete avisar[velho];
    this.store.save();
    if (v != null) this.segue(cal);
    this.home.changed();
  }

  /** O calendário entra nos que o app acompanha: é por ali que ele sabe da hora de agora. */
  segue(cal) {
    if (!this.home.tracked.has(cal)) this.home.track(cal);
  }

  /** O evento que acabou de ser criado: o aviso entra quando ele aparece no calendário. */
  async guardaNovo(cal, ev, min) {
    if (this.limpa(min) == null || parseKind(ev.description) || this.fora(cal)) return;
    try {
      const chave = await this.achar(cal, ev.summary, ev.start);
      this.guarda(cal, chave.slice(cal.length + 1), min);
    } catch (err) {
      this.log.warn(`${this.campo === "sair" ? "Hora de sair" : "Avisar antes"} de «${ev.summary}»: ${err.message}`);
    }
  }

  /** Para a tela: {"cal|uid": minutos}; o dia sem aviso de uma série com aviso, -1. */
  indice() {
    return Object.fromEntries(Object.entries(this.store.data[this.campo]).map(([k, v]) => [k, v.min]));
  }

  /** A cada volta do relógio: o que chegou na hora de avisar. */
  async tick(agora = Date.now()) {
    // com o aviso de quando outra pessoa muda, os calendários das pessoas também: é deles o «era» e o «agora é»
    if (this.store.data.app.agenda_mudou === true) for (const cal of this.home.calState().keys()) if (!this.sozinho(cal) && this.deQuem(cal).nome) this.segue(cal);
    const cals = new Set(Object.keys(this.store.data.avisar).map((k) => k.slice(0, k.indexOf("|"))));
    for (const cal of cals) {
      if (this.sozinho(cal) || !this.home.calState().has(cal)) continue;
      this.segue(cal);
      for (const raw of this.home.eventosDe(cal)) {
        const a = raw.uid && this.doEvento(cal, raw);
        if (!a || parseKind(raw.description)) continue;
        const key = occurrenceKey(cal, raw);
        const quando = contaDe(raw) - a.min * 60000;
        const acaba = contaDe(raw) + (a.min ? 0 : DEPOIS);
        // o aviso posto depois da hora dele não toca na hora de salvar
        if (agora < quando || agora >= acaba || Date.parse(a.em) > quando) continue;
        if ((this.store.data.sent[key] || {}).antes || this.store.data.checks[key]) continue;
        const { celulares } = this.deQuem(cal);
        this.store.markSent(key, "antes", celulares);
        await this.envia(celulares, `📅 ${raw.summary}`, this.texto(raw, agora), `cronologia-agenda-${hashDe(key)}`);
      }
    }
  }

  /** «Hoje às 15:00 · Clínica Boa Vista». */
  texto(ev, agora = Date.now()) {
    const local = String(ev.location || "").replace(/\s+/g, " ").trim().slice(0, 120);
    return `${maiuscula(quandoE(ev, agora))}${local ? ` · ${local}` : ""}`;
  }

  async envia(celulares, title, message, tag, mais = {}) {
    const url = this.url();
    const data = { tag, group: "cronologia-agenda", channel: "Agenda", importance: "high", priority: "high", ttl: 0, push: { "interruption-level": "time-sensitive" }, ...(url ? { url, clickAction: url } : {}), ...mais };
    for (const celular of celulares) {
      await this.mandar(celular, { title, message, data }).then(
        () => this.log.info(`Agenda: aviso para ${celular}`),
        (err) => this.log.warn(`Agenda: o aviso para ${celular} falhou: ${err.message}`),
      );
    }
  }

  // ------------------------------------------------------------------ outra pessoa mudou

  /**
   * Um compromisso criado (antes: null), mudado ou apagado (depois: null) por aqui. A pessoa do calendário recebe, se não foi ela.
   * As mudanças de uma vez só (o Trazer eventos, o Selecionar) chegam juntas num aviso.
   */
  mudou({ cal, para = cal, antes = null, depois = null }) {
    const { by } = actor();
    if (this.store.data.app.agenda_mudou !== true || !by || [antes, depois].some((e) => e && parseKind(e.description))) return;
    const vivo = (e) => !!e && (msDe(e.start) >= Date.now() || !!e.rrule);
    if (![antes, depois].some(vivo)) return;
    if (antes && depois && cal === para && !["summary", "start", "end", "location", "description", "rrule"].some((c) => String(antes[c] || "").replace(/^RRULE:/, "") !== String(depois[c] || ""))) return;
    const anota = (onde, o) => {
      if (this.sozinho(onde)) return;
      const { nome } = this.deQuem(onde);
      if (!nome || doMesmo(nome, by)) return;
      const k = `${nome}|${by}`;
      this.mudancas.set(k, [...(this.mudancas.get(k) || []), o]);
      clearTimeout(this.relogio);
      this.relogio = setTimeout(() => this.manda(), this.espera);
      if (this.relogio.unref) this.relogio.unref();
    };
    if (cal !== para) {
      anota(cal, { oque: "tirou", ev: antes || depois });
      anota(para, { oque: "criou", ev: depois });
    } else anota(cal, { oque: !antes ? "criou" : !depois ? "tirou" : "mudou", ev: depois || antes, antes });
  }

  async manda() {
    clearTimeout(this.relogio);
    const todas = [...this.mudancas];
    this.mudancas.clear();
    for (const [k, lista] of todas) {
      const [nome, by] = k.split("|");
      const celulares = this.home.phonesOf(nome);
      if (!celulares.length) continue;
      const [{ oque, ev, antes }] = lista;
      const nomes = [...new Set(lista.map((x) => x.ev.summary))];
      const title = lista.length > 1 ? `📅 ${by} mudou a sua agenda` : `📅 ${by} ${{ criou: "adicionou", tirou: "apagou", mudou: "mudou" }[oque]} ${ev.summary}`;
      const outraHora = oque === "mudou" && (antes.start !== ev.start || antes.end !== ev.end) && quandoE(antes) !== quandoE(ev);
      const message =
        lista.length > 1
          ? `${lista.length} mudanças: ${nomes.slice(0, 3).join(", ")}${nomes.length > 3 ? ` e mais ${nomes.length - 3}` : ""}`
          : outraHora
            ? `Era ${quandoE(antes)}. Agora é ${quandoE(ev)}.`
            : this.texto(ev);
      await this.envia(celulares, title, message, `cronologia-mudou-${hashDe(`${k}|${ev.summary}|${diaDe(ev.start)}`)}`);
    }
  }
}
