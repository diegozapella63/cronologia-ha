// 1.237.0 (CR-N04): o tempo na agenda. A previsão vem do Home Assistant (a primeira weather.* que responde, como o Tempo do CorrerIA),
// por hora e por dia; os avisos de tempestade, do INMET, para a região que a casa escolheu. Desligado de início: sem nada ligado, o app
// não pergunta nada a ninguém. O que a tela mostra vai no índice da casa (home.index.tempo).
import { parseKind, occurrenceKey, awayOn } from "./kinds.js";
import { lerAvisos, linkDoAviso, nomeDoAviso, quandoAviso } from "./inmet.js";
import { pelaInternet, tempoDoEvento } from "./tempo-evento.js";
import { diaDe } from "./series.js";

const MIN = 60000;
const HORA = 60 * MIN;
const CADA = 30 * MIN; // de quanto em quanto pergunta; falhou, em 5 minutos
const VALE = 3 * HORA; // a leitura de antes serve até aí
const VESPERA = [18, 21]; // o aviso da véspera sai às 18h; o app desligado nessa hora ainda manda até as 21h
const ACORDADO = [7, 22]; // o aviso do INMET que ainda demora espera a manhã
const [DIARIA, POR_HORA] = [1, 2]; // supported_features do weather
export const INMET = process.env.INMET_URL || "https://apiprevmet3.inmet.gov.br/avisos/rss";

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const soDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** A primeira previsão do tempo da casa que responde: {id, faz}, ou null. */
export function acharTempo(states) {
  const w = (states || [])
    .filter((s) => s && String(s.entity_id).startsWith("weather.") && !["unavailable", "unknown"].includes(s.state))
    .sort((a, b) => a.entity_id.localeCompare(b.entity_id))[0];
  return w ? { id: w.entity_id, faz: Number((w.attributes || {}).supported_features) || 0 } : null;
}

export class Tempo {
  constructor({ store, log, home, url = INMET, buscar = (...a) => fetch(...a) }) {
    Object.assign(this, { store, log, home, url, buscar });
    this.casa = null; // {id, faz}
    this.prev = { horas: [], dias: [] };
    this.avisos = [];
    this.em = { previsao: 0, inmet: 0 }; // a última leitura que deu certo
    this.de = { previsao: 0, inmet: 0 }; // a última tentativa
    this.dito = {};
  }

  opcoes() {
    const { tempo_on, chuva_vespera, inmet } = this.store.data.app;
    return { mostrar: tempo_on === true, vespera: chuva_vespera === true, regiao: inmet || "" };
  }

  /** Os estados do Home Assistant, a cada leitura das pessoas (home.loadPeople). */
  estados(states) {
    const casa = acharTempo(states);
    if ((casa || {}).id !== (this.casa || {}).id) this.de.previsao = 0;
    this.casa = casa;
  }

  /** Mudou nas Configurações: pergunta já. */
  mudou() {
    this.de = { previsao: 0, inmet: 0 };
    this.home.changed();
    return this.tick();
  }

  /** Para a tela: se a casa tem previsão, ela (se ligada) e os avisos de perigo da região. */
  indice(agora = Date.now()) {
    const { mostrar, vespera, regiao } = this.opcoes();
    return {
      tem: !!this.casa,
      ...((mostrar || vespera) && this.fresca(agora) ? this.prev : {}),
      ...(regiao ? { avisos: this.daRegiao(regiao, agora).filter((a) => a.grau > 1).map(({ regioes, ...a }) => a), mudo: !!this.dito.inmet && agora - this.em.inmet > VALE } : {}),
    };
  }

  fresca(agora) {
    return !!this.casa && agora - this.em.previsao < VALE;
  }

  daRegiao(regiao, agora) {
    return this.avisos.filter((a) => a.fim > agora && a.regioes.includes(regiao)).sort((a, b) => b.grau - a.grau || a.inicio - b.inicio);
  }

  /** O tempo de um evento do calendário; null: o de outro tipo, a reunião pela internet e o dia em que ninguém está em casa. */
  doEvento(raw, agora = Date.now()) {
    if (parseKind(raw.description) || pelaInternet(raw.location) || !this.fresca(agora) || awayOn(this.store.data.app.away, diaDe(raw.start))) return null;
    return tempoDoEvento(this.prev, raw, agora);
  }

  /** A cada volta do relógio (20 s): lê o que está na hora de ler e manda o que está na hora de mandar. */
  async tick(agora = Date.now()) {
    const { mostrar, vespera, regiao } = this.opcoes();
    const leu = await Promise.all([
      (mostrar || vespera) && this.casa ? this.le("previsao", agora, () => this.lePrevisao()) : false,
      regiao ? this.le("inmet", agora, () => this.leInmet()) : false,
    ]);
    if (leu.some(Boolean)) this.home.changed();
    if (vespera) await this.avisaVespera(agora);
    if (regiao) await this.avisaPerigo(regiao, agora);
  }

  async le(qual, agora, ler) {
    if (agora - this.de[qual] < (this.em[qual] >= this.de[qual] ? CADA : 5 * MIN)) return false;
    this.de[qual] = agora;
    try {
      await ler();
      this.em[qual] = agora;
      this.dito[qual] = "";
    } catch (err) {
      const nome = qual === "inmet" ? "Avisos do INMET" : "Previsão do tempo";
      if (this.dito[qual] !== err.message) this.log.warn(`${nome}: ${err.message}`);
      this.dito[qual] = err.message;
    }
    return true;
  }

  async previsaoDe(type) {
    const { id } = this.casa;
    const r = await this.home.ha.send({ type: "call_service", domain: "weather", service: "get_forecasts", service_data: { type }, target: { entity_id: id }, return_response: true });
    const lista = (((r || {}).response || {})[id] || {}).forecast;
    return (Array.isArray(lista) ? lista : []).filter((x) => x && Number.isFinite(Date.parse(x.datetime)));
  }

  async lePrevisao() {
    const { faz } = this.casa;
    const [horas, dias] = await Promise.all([faz & POR_HORA ? this.previsaoDe("hourly") : [], faz & DIARIA ? this.previsaoDe("daily") : []]);
    const como = (x) => String(x.condition || "").slice(0, 30);
    this.prev = {
      horas: horas.slice(0, 96).map((x) => [Math.floor(Date.parse(x.datetime) / HORA) * HORA, num(x.temperature), num(x.precipitation_probability), num(x.precipitation), como(x)]),
      dias: dias.slice(0, 10).map((x) => [ymd(new Date(x.datetime)), num(x.temperature), num(x.templow), num(x.precipitation_probability), num(x.precipitation), como(x)]),
    };
  }

  async leInmet() {
    const r = await this.buscar(this.url, { headers: { "user-agent": "CronologIA/1.0 (Home Assistant)" }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`o INMET respondeu ${r.status}`);
    this.avisos = lerAvisos(await r.text());
  }

  // ------------------------------------------------------------------ os avisos no celular

  /** Às 18h: a chuva dos compromissos de amanhã com hora, num aviso só para cada celular. */
  async avisaVespera(agora) {
    const hoje = new Date(agora);
    if (hoje.getHours() < VESPERA[0] || hoje.getHours() >= VESPERA[1] || !this.fresca(agora)) return;
    const { agenda } = this.home;
    const amanha = ymd(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1));
    const porCelular = new Map();
    for (const cal of this.home.calState().keys()) {
      agenda.segue(cal);
      for (const raw of this.home.eventosDe(cal)) {
        if (soDia(raw.start) || diaDe(raw.start) !== amanha) continue;
        const t = this.doEvento(raw, agora);
        const chave = `chuva|${occurrenceKey(cal, raw)}`;
        if (!t || !t.chove || this.store.data.sent[chave]) continue;
        const { celulares } = agenda.deQuem(cal);
        this.store.markSent(chave, "on", celulares);
        for (const c of celulares) porCelular.set(c, [...(porCelular.get(c) || []), { raw, t }]);
      }
    }
    for (const [celular, lista] of porCelular) {
      lista.sort((a, b) => Date.parse(a.raw.start) - Date.parse(b.raw.start));
      const quando = ({ t }) => (t.dia ? "no dia" : `às ${new Date(t.hora).getHours()}h`);
      const hm = ({ raw }) => `${pad(new Date(raw.start).getHours())}:${pad(new Date(raw.start).getMinutes())}`;
      const [um] = lista;
      const local = String(um.raw.location || "").replace(/\s+/g, " ").trim().slice(0, 120);
      const title = lista.length > 1 ? "🌧️ Chuva nos compromissos de amanhã" : `🌧️ Chuva amanhã${um.t.dia ? "" : ` ${quando(um)}`}`;
      const message = lista.length > 1 ? lista.slice(0, 6).map((x) => `${hm(x)} ${x.raw.summary}: chuva ${quando(x)}`).join("\n") : `${um.raw.summary}, às ${hm(um)}${local ? ` · ${local}` : ""}`;
      await agenda.envia([celular], title, message, `cronologia-chuva-${amanha}`);
    }
  }

  /** O Perigo e o Grande Perigo da região, uma vez cada um, nos celulares de todos. O que demora mais de 3 horas espera a manhã. */
  async avisaPerigo(regiao, agora) {
    const h = new Date(agora).getHours();
    for (const a of this.daRegiao(regiao, agora)) {
      if (a.grau < 2 || a.inicio - agora > 24 * HORA || (a.inicio - agora > 3 * HORA && (h < ACORDADO[0] || h >= ACORDADO[1]))) continue;
      const chave = `inmet|${a.evento}|${a.grau}|${ymd(new Date(a.fim))}`; // o INMET republica o mesmo aviso com outro número
      const ja = this.store.data.sent[chave];
      if (ja) {
        if (agora - Date.parse(ja.on) > 24 * HORA) this.store.markSent(chave, "on", []); // o que já foi sai da memória em 3 dias
        continue;
      }
      const celulares = this.home.agenda.todos();
      this.store.markSent(chave, "on", celulares);
      const link = linkDoAviso(a);
      await this.home.agenda.envia(celulares, `⚠️ ${nomeDoAviso(a)}`, `${quandoAviso(a, agora)}. ${a.texto} Fonte: INMET, ${regiao}.`, `cronologia-inmet-${a.id}`, { url: link, clickAction: link, group: "cronologia-tempo", channel: "Tempestade" });
    }
  }
}
