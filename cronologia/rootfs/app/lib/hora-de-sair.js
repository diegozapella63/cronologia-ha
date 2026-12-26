// 1.238.0 (CR-N02): o celular avisa a hora de sair de casa para um compromisso com Local, com o trânsito daquele momento. Quem
// pergunta ao Google é o EconomIA (1.155.0), com a chave dele: daqui vai só o Local. Meia hora antes de sair, a contagem na tela
// bloqueada; na hora, um aviso que toca, com o caminho no mapa. No dia de um voo acompanhado, também o portão.
import { AgendaAvisa, quandoE, hashDe } from "./agenda-avisa.js";
import { Compras } from "./compras.js";
import { parseKind, occurrenceKey, awayOn } from "./kinds.js";
import { cleanChegar, podeSair } from "./sair.js";
import { msDe, diaDe } from "./series.js";
import { horaDe } from "./voos.js";

const MIN = 60000;
const HORA = 60 * MIN;
const CEDO = 12 * HORA; // a primeira consulta: uma viagem de carro pode levar horas
const CONTAGEM = 30 * MIN; // antes de sair, a contagem na tela bloqueada
const VEZES = 10; // consultas de cada compromisso: cada uma na metade do tempo que falta, e de 5 em 5 minutos no fim
const soDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const pad = (n) => String(n).padStart(2, "0");
const hm = (ms) => `${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}`;
const minutosDe = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
export const NAO_SAIR = "O EconomIA não está compartilhando o trânsito. Lá, ligue Mais › Configurações › Integrações › Mais fontes de preço › Google Places › Hora de sair do CronologIA.";

/** 35 -> «35 minutos»; 95 -> «1 h 35 min». */
export const duracao = (min) => (min < 60 ? `${min} ${min === 1 ? "minuto" : "minutos"}` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);

/** O EconomIA, pela mesma pasta e com a mesma chave da lista de compras: aqui, só o trânsito. */
export class Rotas extends Compras {
  constructor(o) {
    super(o);
    this.recusa = NAO_SAIR;
  }

  aceita(j) {
    return String(j.sair || "").startsWith("/api/");
  }

  caminho(info) {
    return info.sair;
  }

  /** {lugar, endereco, lat, lon} e, sem o soLugar, {minutos, sem_transito, km}. sair: quando a pessoa deve sair (ms). */
  viagem(local, { soLugar = false, sair = null } = {}) {
    return this.pedir("POST", "", { local: String(local || "").replace(/\s+/g, " ").trim().slice(0, 200), ...(soLugar ? { so_lugar: true } : {}), ...(sair ? { sair_em: Math.round(sair / 1000) } : {}) });
  }
}

export class HoraDeSair extends AgendaAvisa {
  /** rotas: o EconomIA (Rotas); voos: () => os voos acompanhados. O resto, como no Avisar antes. */
  constructor({ rotas = null, voos = () => [], ...o }) {
    super({ ...o, campo: "sair", limpa: cleanChegar });
    Object.assign(this, { rotas, voos });
    this.viagens = new Map(); // compromisso -> {assina, vezes, pedir, sai, r, vivo, celulares, erro}
    this.busy = false;
  }

  /** O Google e o Outlook não sabem do trânsito: aqui valem todos os calendários. */
  fora() {
    return false;
  }

  tem() {
    return !!(this.rotas && this.rotas.info());
  }

  ligada() {
    return this.store.data.app.sair_on === true && this.tem();
  }

  /** Para a tela: se o EconomIA dá o trânsito, os escolhidos e a hora de sair que já se sabe. */
  indice() {
    const agora = [...this.viagens].filter(([, v]) => v.sai).map(([k, v]) => [k, { sai: v.sai, min: v.r.minutos }]);
    return { tem: this.tem(), de: super.indice(), ...(agora.length ? { agora: Object.fromEntries(agora) } : {}) };
  }

  async tick(agora = Date.now()) {
    if (this.busy) return; // o Google demorou mais que a volta do relógio
    this.busy = true;
    try {
      const perto = this.ligada() ? this.perto(agora) : new Map();
      for (const [key, v] of this.viagens) {
        if (perto.has(key)) continue; // saiu, mudou de dia ou perdeu o aviso
        this.viagens.delete(key);
        await this.apagaContagem(v);
      }
      for (const [key, o] of perto) await this.acompanha(key, o, agora);
    } finally {
      this.busy = false;
    }
  }

  /** Os compromissos com a hora de sair das próximas horas: Map chave -> {raw, inicio, chega, celulares, min}. */
  perto(agora) {
    const { app, checks, sent, sair } = this.store.data;
    const out = new Map();
    for (const cal of new Set(Object.keys(sair).map((k) => k.slice(0, k.indexOf("|"))))) {
      if (!this.home.calState().has(cal)) continue;
      this.segue(cal);
      for (const raw of this.home.eventosDe(cal)) {
        const a = raw.uid && this.doEvento(cal, raw);
        if (!a || parseKind(raw.description) || !podeSair({ location: raw.location, allDay: soDia(raw.start) })) continue;
        const inicio = msDe(raw.start);
        const chega = inicio - a.min * MIN;
        const key = occurrenceKey(cal, raw);
        // ninguém em casa: a conta sai de casa
        if (agora < chega - CEDO || agora >= inicio || awayOn(app.away, diaDe(raw.start)) || checks[key] || sent[`sair|${key}|${inicio}`]) continue;
        const { celulares } = this.deQuem(cal);
        if (celulares.length) out.set(key, { raw, inicio, chega, celulares, min: a.min });
      }
    }
    return out;
  }

  async acompanha(key, o, agora) {
    const { raw, inicio, chega, celulares, min } = o;
    const assina = `${raw.start}|${raw.location}|${min}`;
    let v = this.viagens.get(key);
    if (!v || v.assina !== assina) {
      if (v) await this.apagaContagem(v);
      v = { assina, vezes: 0, pedir: 0, sai: null, r: null, vivo: null, erro: "", celulares };
      this.viagens.set(key, v);
    }
    if (agora >= v.pedir && v.vezes < VEZES) await this.pergunta(v, o, agora);
    const feito = (tag) => (this.store.markSent(`sair|${key}|${inicio}`, "on", celulares), `cronologia-${tag}-${hashDe(key)}`);
    if (!v.sai) {
      // o Google não disse nada até uma hora antes: a pessoa fica sabendo que não virá a hora de sair
      if (agora < chega - HORA) return;
      await this.envia(celulares, `📅 ${raw.summary}`, `Não consegui ver o trânsito até lá. ${this.texto(raw, agora)}`, feito("sair"));
      return;
    }
    const caminho = `${duracao(v.r.minutos)} até ${v.r.lugar || String(raw.location).trim().slice(0, 80)}`;
    const voo = this.vooDe(raw);
    if (agora >= v.sai) {
      await this.envia(celulares, `🚗 Hora de sair: ${raw.summary}`, `${caminho}, para chegar às ${hm(chega)}.${voo ? ` ${voo}.` : ""}`, feito("sair"), { actions: [{ action: "URI", title: "Abrir o mapa", uri: this.mapa(v.r, raw) }] });
      await this.apagaContagem(v);
      return;
    }
    if (agora < v.sai - CONTAGEM && v.vivo == null) return;
    const mudou = v.vivo == null ? Infinity : v.vivo - v.sai;
    if (Math.abs(mudou) < 3 * MIN && v.voo === voo) return;
    // o trânsito piorou 5 minutos ou mais: toca de novo; o resto muda calado
    const calado = v.vivo != null && mudou < 5 * MIN;
    Object.assign(v, { vivo: v.sai, voo, celulares, tag: `cronologia-saindo-${hashDe(key)}` });
    await this.envia(celulares, `🚗 Saia às ${hm(v.sai)}: ${raw.summary}`, `${caminho}${voo ? ` · ${voo}` : ""}`, v.tag, {
      live_update: true, chronometer: true, when: Math.round(v.sai / 1000), ...(calado ? { silent: true, alert_once: true, push: { "interruption-level": "passive" } } : {}),
    });
  }

  async pergunta(v, { raw, chega }, agora) {
    v.vezes += 1;
    const supoe = v.sai || chega - 45 * MIN; // o trânsito da hora em que a pessoa vai sair, não o de agora
    try {
      const r = await this.rotas.viagem(raw.location, { sair: supoe > agora + 2 * MIN ? supoe : null });
      if (!(Number(r.minutos) > 0)) throw new Error("sem o tempo de carro");
      Object.assign(v, { r, sai: chega - r.minutos * MIN, erro: "" });
      v.pedir = agora + Math.max(5 * MIN, (v.sai - agora) / 2);
      this.home.changed();
    } catch (err) {
      if (v.erro !== err.message) this.log.warn(`Hora de sair para «${raw.summary}»: ${err.message}`);
      v.erro = err.message;
      v.pedir = agora + Math.max(5 * MIN, ((v.sai || chega - HORA) - agora) / 3);
    }
  }

  /** O voo acompanhado que sai até 8 horas depois do começo do compromisso: «Voo LA3021 às 16:40, terminal 2, portão 214». */
  vooDe(raw) {
    const comeca = minutosDe(hm(msDe(raw.start)));
    for (const { codigo, data, status } of this.voos()) {
      const hora = status && data === diaDe(raw.start) ? horaDe(status.partida_est || status.partida_prev) : "";
      if (!hora || minutosDe(hora) < comeca || minutosDe(hora) > comeca + 480) continue;
      return `Voo ${codigo} às ${hora}${status.terminal_partida ? `, terminal ${status.terminal_partida}` : ""}${status.portao_partida ? `, portão ${status.portao_partida}` : ""}`;
    }
    return "";
  }

  mapa(r, raw) {
    return `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent([r.lugar, r.endereco].filter(Boolean).join(", ") || raw.location)}`;
  }

  /** A contagem sai da tela bloqueada. */
  async apagaContagem(v) {
    if (v.vivo == null) return;
    v.vivo = null;
    for (const celular of v.celulares) await this.mandar(celular, { message: "clear_notification", data: { tag: v.tag } }).catch((err) => this.log.warn(`Agenda: a contagem de ${celular} não saiu: ${err.message}`));
  }
}
