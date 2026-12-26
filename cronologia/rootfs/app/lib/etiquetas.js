// 1.236.0 (CR-N06): a Etiqueta de encostar de uma rotina ou de um remédio: a etiqueta NFC gravada no Home Assistant (o evento
// tag_scanned). A pessoa toca em Ler agora na janela do item e encosta o celular; daí em diante, cada toque marca Feito em nome de
// quem encostou. A etiqueta é do item, e não de um dia nem do uid do evento: fica pelo tipo, pelo nome e por quem faz ou toma (o
// remédio com três horários são três eventos).
import crypto from "node:crypto";
import { foldText, ymdOf } from "./kinds.js";
import { LER_MS, etiquetaDo } from "./etiqueta.js";
import { asActor } from "./actor.js";

const HORA = 3600000;
const GUARDA = 3 * LER_MS; // a resposta fica à espera da tela que caiu enquanto o celular lia
const DE_NOVO = 5000; // o mesmo toque lido duas vezes; pouco, para quem lê e já experimenta
const ANTES = HORA; // a dose de daqui a até 1 hora já vale
const DEPOIS = 12 * HORA;
const MAX = 300;
const pad = (n) => String(n).padStart(2, "0");
const hm = (ms) => (({ d }) => `${pad(d.getHours())}:${pad(d.getMinutes())}`)({ d: new Date(ms) });
const texto = (s, n = 200) => (typeof s === "string" ? s.trim().slice(0, n) : "");

/** As etiquetas guardadas, conferidas: {id da etiqueta: {chave, nome}}. */
export function limpaEtiquetas(raw) {
  const out = {};
  for (const [tag, v] of Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}).slice(-MAX)) {
    if (!tag || tag.length > 255 || !v || !/^(rotina|remedio)\|[^|]+\|/.test(v.chave || "")) continue;
    out[tag] = { chave: String(v.chave).slice(0, 200), nome: texto(v.nome) };
  }
  return out;
}

export class Etiquetas {
  /** home: as ocorrências, as pessoas e o Feito; mandar(celular, {title, message, data}). */
  constructor({ store, log, home, mandar, espera = LER_MS }) {
    Object.assign(this, { store, log, home, mandar, espera });
    this.leituras = new Map(); // o número do pedido -> {pessoa, ate, r, pronto, resolve}
    this.ultima = { tag: "", em: 0 };
  }

  get todas() {
    return this.store.data.etiquetas;
  }

  /** Para a tela: {chave do item: id da etiqueta}. */
  indice() {
    return Object.fromEntries(Object.entries(this.todas).map(([tag, v]) => [v.chave, tag]));
  }

  // ------------------------------------------------------------------ o Ler agora

  /**
   * A próxima etiqueta que a pessoa encostar: {tag, de}; de: o nome do item que já a usa. {} quando ninguém encostou a tempo.
   * pedido: o número da janela; o mesmo de novo (o celular que lê perde a conexão por um instante) continua o que estava.
   */
  ler(pedido, pessoa = "", agora = Date.now()) {
    for (const [k, l] of this.leituras) if (agora > l.ate + GUARDA) this.leituras.delete(k);
    const era = this.leituras.get(pedido);
    if (era) return era.pronto;
    const l = { pessoa, ate: agora + this.espera };
    l.pronto = new Promise((ok) => (l.resolve = ok));
    l.relogio = setTimeout(() => l.resolve({}), this.espera);
    if (l.relogio.unref) l.relogio.unref();
    this.leituras.set(pedido, l);
    return l.pronto;
  }

  /** A pessoa desistiu (Cancelar) ou fechou a janela. */
  para(pedido) {
    const l = this.leituras.get(pedido);
    if (!l) return;
    clearTimeout(l.relogio);
    l.resolve({});
    this.leituras.delete(pedido);
  }

  // ------------------------------------------------------------------ de que item é

  /** tag: o id dela; "" tira a do item. Um item tem uma etiqueta, e a etiqueta é de um item só. */
  guarda(ev, tag) {
    const chave = etiquetaDo(ev);
    if (!chave) return;
    const { etiquetas } = this.store.data;
    for (const [t, v] of Object.entries(etiquetas)) if (v.chave === chave || t === tag) delete etiquetas[t];
    if (texto(tag, 255)) etiquetas[texto(tag, 255)] = { chave, nome: texto(ev.summary) };
    for (const t of Object.keys(etiquetas).slice(0, -MAX)) delete etiquetas[t];
    this.store.save();
    this.home.changed();
  }

  /** O nome ou quem faz mudou: a etiqueta vai junto, quando nenhum outro horário ficou com o de antes. */
  mudou(era, ev, uid) {
    const [de, para] = [etiquetaDo(era), etiquetaDo(ev)];
    const tag = de && para && de !== para && this.indice()[de];
    if (!tag) return;
    const hoje = new Date().setHours(0, 0, 0, 0);
    for (const o of this.home.occurrences()) if (o.start >= hoje && o.raw.uid !== uid && etiquetaDo(o.raw) === de) return;
    this.guarda(ev, tag);
  }

  // ------------------------------------------------------------------ o toque

  /** O evento tag_scanned do Home Assistant. */
  async lida(ev, agora = Date.now()) {
    const tag = texto(ev && ev.data && ev.data.tag_id, 255);
    if (!tag) return null;
    const quem = this.home.quemEncostou(String(ev.data.device_id || ""), String((ev.context && ev.context.user_id) || ""));
    const item = this.todas[tag];
    // o Ler agora aberto; a de um item, encostada por outra pessoa da casa, é o Feito dela
    const espera = [...this.leituras.values()].find((l) => !l.r && agora <= l.ate && (!item || !quem || !l.pessoa || foldText(quem) === foldText(l.pessoa)));
    if (espera) {
      clearTimeout(espera.relogio);
      espera.r = { tag, ...(item ? { de: item.nome } : {}) };
      espera.resolve(espera.r);
      this.ultima = { tag, em: agora };
      return espera.r;
    }
    if (!item || (this.ultima.tag === tag && agora - this.ultima.em < DE_NOVO)) return null;
    this.ultima = { tag, em: agora };
    const [title, message] = await asActor({ by: this.home.participant(quem) || quem || "Etiqueta", via: "" }, () => this.marca(item, quem, agora)).catch((err) => {
      this.log.warn(`Etiqueta de «${item.nome}»: ${err.message}`);
      return [`⚠️ ${item.nome}`, "Não consegui marcar. Marque no CronologIA."];
    });
    await this.responde(quem, title, message, tag);
    return { title, message };
  }

  /** Marca o que é de agora; devolve o título e a frase do aviso. */
  async marca(item, quem, agora) {
    const dele = [...this.home.occurrences()].filter((o) => etiquetaDo(o.raw) === item.chave);
    const kind = item.chave.split("|")[0];
    const nome = dele.length ? dele[0].raw.summary : item.nome;
    const por = quem || (dele[0] && dele[0].k.who) || "";
    if (!dele.length) return [`🏷️ ${nome}`, "Não está mais na agenda."];
    const feito = async (o, palavra) => {
      await this.home.check(o.key, true, `${quem || "Etiqueta"} (etiqueta)`, kind, por);
      this.log.info(`Etiqueta: ${nome} ${palavra}${quem ? ` por ${quem}` : ""}`);
    };
    if (kind === "remedio") {
      const hoje = ymdOf(new Date(agora));
      const vale = (o) => (o.allDay ? String(o.raw.start).slice(0, 10) === hoje : o.start <= agora + ANTES && o.start >= agora - DEPOIS);
      // a dose mais perto; a que ainda vem conta em dobro: às 9h05, a das 8h que ninguém tomou vem antes da das 10h
      const longe = (o) => (o.allDay ? 0 : o.start > agora ? 2 * (o.start - agora) : agora - o.start);
      const [o] = dele.filter(vale).sort((a, b) => longe(a) - longe(b));
      if (!o) return [`💊 ${nome}`, `Nada para tomar agora${this.proxima(dele, agora)}.`];
      const dose = o.allDay ? "de hoje" : `das ${hm(o.start)}`;
      // já marcada: o toque de novo não marca outra dose
      if (this.home.marcaDe(o)) return [`💊 ${nome}`, `A dose ${dose} já estava marcada.`];
      await feito(o, "tomado");
      return [`💊 ${nome}`, `Tomado: a dose ${dose}.`];
    }
    const chaves = new Set(dele.map((o) => o.key));
    const doDia = ((this.home.index && this.home.index.routines) || []).filter((r) => chaves.has(r.key) || (r.uid && dele.some((o) => o.cal === r.cal && o.raw.uid === r.uid)));
    const falta = doDia.find((r) => !r.done);
    if (falta) {
      await feito(falta, "feita");
      return [`✅ ${nome}`, quem ? `Feita por ${quem}.` : "Feita."];
    }
    return [`✅ ${nome}`, doDia.length ? "Já estava feita hoje." : `Não é de hoje${this.proxima(dele, agora)}.`];
  }

  proxima(dele, agora) {
    const o = dele.filter((x) => x.start > agora && !this.home.marcaDe(x)).sort((a, b) => a.start - b.start)[0];
    if (!o) return "";
    const d = new Date(o.start);
    const dia = ymdOf(d) === ymdOf(new Date(agora)) ? "hoje" : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    return `; a próxima é ${dia}${o.allDay ? "" : ` às ${hm(o.start)}`}`;
  }

  /** No celular de quem encostou: o que o toque marcou. */
  async responde(quem, title, message, tag) {
    const data = { tag: `cronologia-etiqueta-${crypto.createHash("sha1").update(tag).digest("hex").slice(0, 10)}`, group: "cronologia-etiqueta", channel: "Etiquetas", ttl: 0, priority: "high", timeout: 600 };
    for (const celular of quem ? this.home.ownPhones(quem) : []) await this.mandar(celular, { title, message, data }).catch((err) => this.log.warn(`Etiqueta: o aviso não foi para ${celular}: ${err.message}`));
  }
}
