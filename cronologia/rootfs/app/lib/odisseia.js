// O que sai no OdisseIA (o app de filmes, séries, jogos e livros da mesma família) nos próximos 30 dias, na agenda, só para
// ler (1.228.0). O OdisseIA (0.86.0 ou mais novo) grava share/odisseia/integracao.json: {app, nome, versao, gravado_em,
// painel, saem: [{id, tipo, titulo, episodio, dia, quem}]}; aqui só lemos esse arquivo.
import fs from "node:fs";
import path from "node:path";

const str = (v, max) => (typeof v === "string" ? v : "").trim().slice(0, max);
const TIPOS = new Set(["serie", "filme", "jogo"]);
const DIA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const MAX = 200;

/** One item of the file, only the known fields, with sizes and types checked (it is another app's data). */
export function cleanSai(x) {
  if (!x || typeof x !== "object" || !TIPOS.has(x.tipo) || !DIA.test(x.dia || "")) return null;
  const id = str(x.id, 64);
  const titulo = str(x.titulo, 160);
  if (!id || !titulo) return null;
  const quem = (Array.isArray(x.quem) ? x.quem : []).map((n) => str(n, 60)).filter(Boolean).slice(0, 20);
  return { id, tipo: x.tipo, titulo, episodio: str(x.episodio, 20), dia: x.dia, quem };
}

/** The OdisseIA in Home Assistant (/app/<slug>): anything else is not a link we open. */
const cleanPainel = (p) => (typeof p === "string" && /^\/app\/[a-z0-9_]{1,64}\/?$/.test(p) ? p : null);

export class Odisseia {
  /** enabled(): Mais › Configurações › Integrações › OdisseIA › O que sai na agenda (off by default). */
  constructor({ shareDir, log, onChange, enabled = () => false }) {
    this.file = path.join(shareDir, "odisseia", "integracao.json");
    this.log = log;
    this.onChange = onChange;
    this.enabled = enabled;
    this.state = { ligado: false, encontrado: false, versao: null, painel: null, saem: [] };
    this.timer = null;
  }

  /** The file, or null when the OdisseIA is not installed (or is older than 0.86.0). */
  info() {
    try {
      const j = JSON.parse(fs.readFileSync(this.file, "utf8"));
      return j && j.app === "odisseia" && Array.isArray(j.saem) ? j : null;
    } catch {
      return null;
    }
  }

  /** Reads the file again; the screens are told only when something changed. */
  refresh() {
    const before = JSON.stringify(this.state);
    const ligado = this.enabled();
    const j = this.info();
    this.state =
      ligado && j
        ? { ligado, encontrado: true, versao: str(j.versao, 20) || null, painel: cleanPainel(j.painel), saem: j.saem.slice(0, MAX).map(cleanSai).filter(Boolean) }
        : { ligado, encontrado: !!j, versao: null, painel: null, saem: [] };
    if (JSON.stringify(this.state) === before) return;
    if (ligado) this.log.info(j ? `OdisseIA ${this.state.versao || ""}: ${this.state.saem.length} na agenda` : "OdisseIA não encontrado");
    this.onChange();
  }

  /** At the start and every minute (one small file of the share folder). */
  start(every = 60000) {
    this.refresh();
    this.timer = setInterval(() => this.refresh(), every);
  }
}
