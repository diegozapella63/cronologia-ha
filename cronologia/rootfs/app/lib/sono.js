// 1.232.0 (CR-R49), «A noite»: the sleep of each person, from the Google Health integration of Home Assistant (platform google_health,
// one device per Google account). Pure: the registries and the states come from outside, and nothing here writes. The sensors are found
// by the translation_key, never by the entity_id: it changes with the language and with the name of the device.

const PLATAFORMA = "google_health";
const DURACOES = { dormiu: "sleep_asleep", profundo: "sleep_deep", leve: "sleep_light", rem: "sleep_rem", acordado: "sleep_awake", cama: "sleep_in_bed" };
const CORPO = { batimentos: "resting_heart_rate", variacao: "heart_rate_variability", oxigenio: "oxygen_saturation", respiracao: "respiratory_rate" };
const QUERO = new Set([...Object.values(DURACOES), ...Object.values(CORPO), "sleep_start_time", "sleep_end_time"]);
const EM_MINUTOS = { ms: 1 / 60000, s: 1 / 60, min: 1, h: 60, d: 1440 };

/** Lowercase, no accents: "Relógio Ana" → ["relogio", "ana"]. */
const palavras = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * The devices of Google Health that say the sleep: [{id, nome, sensores: {translation_key: entity_id}}], by name.
 * ents: config/entity_registry/list_for_display; devs: config/device_registry/list.
 */
export function aparelhosDoSono(ents, devs) {
  const porId = new Map((Array.isArray(devs) ? devs : []).map((d) => [d.id, d]));
  const out = new Map();
  for (const e of (ents && Array.isArray(ents.entities) && ents.entities) || []) {
    if (e.pl !== PLATAFORMA || !e.di || !QUERO.has(e.tk) || !/^sensor\./.test(e.ei || "")) continue;
    const d = porId.get(e.di) || {};
    const a = out.get(e.di) || { id: e.di, nome: d.name_by_user || d.name || "", sensores: {} };
    a.sensores[e.tk] = e.ei;
    out.set(e.di, a);
  }
  return [...out.values()].filter((a) => a.sensores.sleep_end_time).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** The device of a person, when only one says their first name; null when none or more than one does. pessoa: "Ana Souza". */
export function aparelhoDaPessoa(pessoa, aparelhos) {
  const nome = palavras(pessoa)[0];
  const acha = nome ? aparelhos.filter((a) => palavras(a.nome).includes(nome)) : [];
  return acha.length === 1 ? acha[0] : null;
}

const dois = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${dois(d.getHours())}:${dois(d.getMinutes())}`;
const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/**
 * The night that ended today, or null: {dormiu, inicio, fim, profundo, leve, rem, acordado, cama (minutes), batimentos, variacao, oxigenio,
 * respiracao}, only with what there is. estado(entity_id) → the state of Home Assistant ({state, attributes}). Yesterday's night
 * (nothing arrived today), a nap of the afternoon and a sensor without a value are no night.
 */
export function noiteDeHoje(sensores, estado, agora = new Date()) {
  const ler = (tk) => {
    const s = sensores[tk] && estado(sensores[tk]);
    return s && !["", "unknown", "unavailable"].includes(String(s.state ?? "")) ? s : null;
  };
  const hora = (tk) => {
    const s = ler(tk);
    const d = s ? new Date(s.state) : null;
    return d && !Number.isNaN(d.getTime()) ? d : null;
  };
  const numero = (s) => (s && Number.isFinite(Number(s.state)) && Number(s.state) >= 0 ? Number(s.state) : null);
  const minutos = (tk) => {
    const s = ler(tk);
    const n = numero(s);
    const vezes = EM_MINUTOS[(s && s.attributes && s.attributes.unit_of_measurement) || "min"];
    return n === null || !vezes ? null : Math.round(n * vezes);
  };

  const fim = hora("sleep_end_time");
  const inicio = hora("sleep_start_time");
  if (!fim || !mesmoDia(fim, agora) || fim > agora) return null;
  if (inicio && (inicio >= fim || (mesmoDia(inicio, agora) && inicio.getHours() >= 12))) return null;
  const out = {};
  for (const [nome, tk] of Object.entries(DURACOES)) {
    const n = minutos(tk);
    if (n !== null) out[nome] = n;
  }
  // without the total: the sum of the phases, or the time between the two hours, without the time awake
  if (!out.dormiu) {
    const fases = (out.profundo || 0) + (out.leve || 0) + (out.rem || 0);
    out.dormiu = fases || (inicio ? Math.round((fim - inicio) / 60000) - (out.acordado || 0) : 0);
  }
  if (!(out.dormiu > 0)) return null;
  if (inicio) out.inicio = hhmm(inicio);
  out.fim = hhmm(fim);
  for (const [nome, tk] of Object.entries(CORPO)) {
    const n = numero(ler(tk));
    if (n) out[nome] = Math.round(n * 10) / 10;
  }
  return out;
}

const semAcento = (t) => palavras(t).join(" ");

/**
 * A noite de cada pessoa ao vivo: o registro de entidades diz quais são os sensores (registro, a cada leitura do server.js), e os
 * estados do Home Assistant dizem os números (ler, tudo de uma vez; estado, um que mudou). Desligada (de início), não guarda
 * número de ninguém, e a tela só sabe se a integração existe. O sono fica na casa: não vai à IA, ao CorrerIA nem ao integracao.json.
 */
export class Noites {
  /** enabled(): Integrações › Google Health; escolhas(): {pessoa: o id do aparelho, ou false: não mostrar}. */
  constructor({ ha, log, onChange, enabled = () => false, escolhas = () => ({}) }) {
    this.ha = ha;
    this.log = log;
    this.onChange = onChange;
    this.enabled = enabled;
    this.escolhas = escolhas;
    this.aparelhos = [];
    this.quero = new Set(); // os sensores desses aparelhos
    this.estados = new Map();
    this.lendo = null;
  }

  /** O registro acabou de ser lido; com um aparelho novo, lê os números dele. */
  registro(ents, devs) {
    const lista = aparelhosDoSono(ents, devs);
    if (JSON.stringify(lista) === JSON.stringify(this.aparelhos)) return;
    this.aparelhos = lista;
    this.quero = new Set(lista.flatMap((a) => Object.values(a.sensores)));
    for (const id of [...this.estados.keys()]) if (!this.quero.has(id)) this.estados.delete(id);
    this.onChange();
    this.ler();
  }

  /** Os números de agora (ao ligar, ao voltar a falar com o Home Assistant e com um aparelho novo). */
  ler() {
    if (!this.enabled()) this.estados.clear();
    if (!this.enabled() || !this.quero.size) return Promise.resolve();
    this.lendo ||= this.ha
      .send({ type: "get_states" })
      .then((todos) => {
        for (const st of todos || []) this.estado(st.entity_id, st, false);
        this.onChange();
      })
      .catch((err) => this.log.warn(`Google Health: ${err.message}`))
      .finally(() => (this.lendo = null));
    return this.lendo;
  }

  /** Um estado que mudou; diz se era de um destes sensores. */
  estado(id, st, avisa = true) {
    if (!this.quero.has(id) || !this.enabled()) return false;
    if (st) this.estados.set(id, st);
    else this.estados.delete(id);
    if (avisa) this.onChange();
    return true;
  }

  /** O pedaço do índice da casa: pessoas são as de Mais › Família ({name, pet}); os pets não têm aparelho. */
  index(pessoas, agora = new Date()) {
    const tem = this.aparelhos.length > 0;
    if (!this.enabled()) return { ligado: false, tem };
    const dito = new Map(Object.entries(this.escolhas() || {}).map(([n, v]) => [semAcento(n), v]));
    const porId = new Map(this.aparelhos.map((a) => [a.id, a]));
    const livres = this.aparelhos.filter((a) => ![...dito.values()].includes(a.id)); // o que alguém escolheu não vai sozinho para outra pessoa
    const quem = pessoas
      .filter((p) => !p.pet)
      .map((p) => {
        const v = dito.get(semAcento(p.name));
        return { quem: p.name, aparelho: v === false ? null : porId.get(v) || aparelhoDaPessoa(p.name, livres) };
      });
    return {
      ligado: true,
      tem,
      aparelhos: this.aparelhos.map(({ id, nome }) => ({ id, nome: nome || "Google Health" })),
      pessoas: quem.map((p) => ({ quem: p.quem, aparelho: p.aparelho ? p.aparelho.id : "" })),
      noites: quem.flatMap((p) => {
        const n = p.aparelho && noiteDeHoje(p.aparelho.sensores, (id) => this.estados.get(id), agora);
        return n ? [{ quem: p.quem, ...n }] : [];
      }),
    };
  }
}
