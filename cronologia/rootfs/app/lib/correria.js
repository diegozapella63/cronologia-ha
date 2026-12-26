// The connection with the CorrerIA (the contact of CorrerIA Code on the WhatsApp, and the MCP server the Claude and
// the Gemini connect to): with Mais › Configurações › Integrações › CorrerIA on (off by default), the app writes
// share/<app>/correria.json ({app, nome, assunto, url, ip_url, chave, versao, ferramentas, gravado_em}: the same
// contract for every app of the family, see the AGENTS.md of the CorrerIA) and answers /api/integracao/ferramentas
// with "Authorization: Bearer <chave>". The key is its own, kept in /data/correria.key (600). Off: the file goes away
// and no key works (401). The last use (who, when and which tool) goes to /data/correria-uso.json, for the screen.
// The same file in the ResolvIA, the CronologIA and the MemorIA (tools/iguais.py): what changes is in the options.
// The helpers (writePrivate, keyIn, addressOf, bearerIs, localIso) also serve the share/<app>/integracao.json.
// extra(): what this app adds to the file (the contract «Adicionar pelo CorrerIA»: tela, novos); lembrarTela and
// telaGuardada keep the address of the screen in the browser (/data/tela.txt), from the header of the ingress.
// The central of the CorrerIA (CorrerIA 1.131.0, «Central do CorrerIA (v1)» in its CONTRATO.md): the Claude and the
// Gemini of the CorrerIA in the AI selects of this app (centrais) and the one way to the AI (gerarDados).
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeAttachments } from "./anexos.js";
import { resultOf } from "./usage.js";

export const ROTA = "/api/integracao/ferramentas";

/**
 * Um campo que a ferramenta não tem: a frase que diz à IA quais valem, e ela chama de novo (a mesma do InventarIA e do
 * OdisseIA). Sem isto, o campo sumia e a IA dizia à pessoa que tinha gravado. campos: todos os da ferramenta, também os de
 * uma opção desligada (a ferramenta diz qual opção); valem: os que ela tem agora. "" quando está tudo certo.
 */
export function argumentoDesconhecido(args, campos, valem = campos) {
  const sobra = Object.keys(args).filter((k) => !campos.includes(k)).sort();
  return sobra.length ? `Argumento desconhecido: ${sobra.join(", ")}. Valem: ${valem.join(", ") || "nenhum"}.` : "";
}

const pad = (n) => String(n).padStart(2, "0");
/** "2026-11-08T09:41:00": the local time (the time of the house), as the other apps write it. */
export const localIso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

/** Writes a file only the owner reads (600), all at once (tmp + rename). */
export function writePrivate(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.tmp`);
  fs.writeFileSync(tmp, text, { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, file);
}

/** The first IPv4 address of this container that is not the loopback (the internal network of the apps), or null. */
export function ipOf(nets = os.networkInterfaces()) {
  for (const list of Object.values(nets || {})) for (const n of list || []) if (n && (n.family === "IPv4" || n.family === 4) && !n.internal) return n.address;
  return null;
}

/** {url, ip_url}: how the other apps reach this one, by its name on the network of the apps and, as a spare, by its
 * address. url: an address given by hand (the *_URL_INTERNA of development), used as it is. */
export function addressOf(port, url = "", host = () => os.hostname(), ip = () => ipOf()) {
  if (url) return { url: url.replace(/\/+$/, ""), ip_url: null };
  const a = ip();
  return { url: `http://${host()}:${port}`, ip_url: a ? `http://${a}:${port}` : null };
}

/** The key of a connection (32 random bytes, urlsafe), made once and kept in a file only the owner reads. */
export function keyIn(file) {
  let k = "";
  try {
    k = fs.readFileSync(file, "utf8").trim();
  } catch {
    /* the first time */
  }
  if (k.length < 32) {
    k = crypto.randomBytes(32).toString("base64url");
    writePrivate(file, k);
  }
  try {
    fs.chmodSync(file, 0o600);
  } catch {
    /* the file system may not keep modes */
  }
  return k;
}

/** The same key? Compared in constant time (the hashes have the same length, whatever was sent). */
export function sameKey(given, key) {
  if (typeof given !== "string" || typeof key !== "string" || !key) return false;
  const digest = (s) => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(digest(given), digest(key));
}

/** The request brings the key ("Authorization: Bearer <key>")? */
export function bearerIs(headers, key) {
  const h = String((headers && headers.authorization) || "");
  return h.startsWith("Bearer ") && sameKey(h.slice(7).trim(), key);
}

/** The address of the screen of this app in the browser, inside the Home Assistant: /api/hassio_ingress/<token>. */
export const TELA_RE = /^\/api\/hassio_ingress\/[A-Za-z0-9_-]+$/;
const telas = new Map(); // arquivo -> the address last kept there (one read of the disk per start, not one per request)

/** The address of the screen kept in the file (/data/tela.txt), checked; "" before the first time the screen opened. */
export function telaGuardada(arquivo) {
  try {
    const t = fs.readFileSync(arquivo, "utf8").trim();
    return TELA_RE.test(t) ? t : "";
  } catch {
    return "";
  }
}

/** A request of the screen (through the ingress): its address in the browser, the X-Ingress-Path the ingress sends with
 * every request, kept in the file (600) when it changes. {tela: the address known ("" none yet), mudou: it changed now,
 * so the files that carry it are written again}. Anything else in the header (another path, a direct request) is ignored.
 * The Home Assistant 2027.12 sends only the X-Forwarded-Prefix, with the same address. While both come, the X-Ingress-Path
 * is the one read: an older Home Assistant lets a X-Forwarded-Prefix of the browser through. */
export function lembrarTela(headers, arquivo) {
  const p = String((headers && (headers["x-ingress-path"] || headers["x-forwarded-prefix"])) || "").replace(/\/+$/, "");
  if (!telas.has(arquivo)) telas.set(arquivo, telaGuardada(arquivo));
  const antes = telas.get(arquivo);
  if (!TELA_RE.test(p) || p === antes) return { tela: antes, mudou: false };
  telas.set(arquivo, p);
  try {
    writePrivate(arquivo, p);
  } catch {
    /* only after a restart it is missing, until the screen is opened again */
  }
  return { tela: p, mudou: true };
}

/** The fields every correria.json has (the contract): extra() never changes them. */
const FIXOS = new Set(["app", "nome", "assunto", "url", "ip_url", "chave", "versao", "ferramentas", "gravado_em"]);

/** The last use kept on disk, checked ({cliente, em, nome}), or null. Also reads the name of before (correria_uso.json). */
function readUse(files) {
  for (const f of files) {
    try {
      const u = JSON.parse(fs.readFileSync(f, "utf8"));
      if (u && typeof u.cliente === "string" && Number.isFinite(Date.parse(u.em))) return { cliente: u.cliente.slice(0, 40), em: u.em, nome: String(u.nome || "").slice(0, 40) };
    } catch {
      /* never used */
    }
  }
  return null;
}

export class Correria {
  /**
   * about: {app, nome, assunto}, what goes in the file (app: the id, the prefix of the tools). dir: the folder of this
   * app in share (share/<app>). enabled(): the switch is on. url: the address the other apps use (the *_URL_INTERNA of
   * development; none: the name of this machine and the port). host and ip: the tests swap them. onUse(): a tool was used.
   * extra(): {campo: valor} this app adds to the file, after the address (tela, novos...); a fixed field is never changed.
   */
  constructor({ about, dir, dataDir, port, version, log, enabled = () => false, url = "", host = () => os.hostname(), ip = () => ipOf(), onUse = () => {}, extra = () => ({}), central = "" }) {
    this.about = { app: about.app, nome: about.nome, assunto: about.assunto };
    // the central of the CorrerIA: share/correria/central.json, beside share/<app> (central: another file, in the tests)
    this.centralFile = central || path.join(path.dirname(dir), "correria", "central.json");
    this.centralTimeout = 120000;
    this.keyFile = path.join(dataDir, "correria.key");
    this.useFile = path.join(dataDir, "correria-uso.json");
    this.file = path.join(dir, "correria.json");
    this.port = port;
    this.version = version;
    this.log = log;
    this.enabled = enabled;
    this.url = url;
    this.host = host;
    this.ip = ip;
    this.onUse = onUse;
    this.extra = extra;
    this.key = null;
    this.warned = false;
    this.warnedExtra = false;
    this.last = readUse([this.useFile, path.join(dataDir, "correria_uso.json")]); // {cliente, em, nome}
  }

  /** The key of this connection, made once and kept in /data/correria.key (600). */
  chave() {
    if (!this.key) this.key = keyIn(this.keyFile);
    return this.key;
  }

  /** {url, ip_url}: how the other apps reach this one. */
  address() {
    return addressOf(this.port, this.url, this.host, this.ip);
  }

  /** What extra() gives, without the fixed fields and the undefined ones; an extra() that fails: nothing more (warned once). */
  extras() {
    let e;
    try {
      e = this.extra();
      this.warnedExtra = false;
    } catch (err) {
      if (!this.warnedExtra) this.log.warn(`CorrerIA: não consegui montar o que vai a mais em ${this.file}: ${err.message}`);
      this.warnedExtra = true;
      return {};
    }
    const out = {};
    for (const [k, v] of Object.entries(e && typeof e === "object" ? e : {})) if (!FIXOS.has(k) && v !== undefined) out[k] = v;
    return out;
  }

  /** Writes (on) or removes (off) share/<app>/correria.json, atomically and only for the owner (600). True when written. */
  publish() {
    try {
      if (!this.enabled()) {
        fs.rmSync(this.file, { force: true });
        return false;
      }
      const body = { ...this.about, ...this.address(), ...this.extras(), chave: this.chave(), versao: this.version, ferramentas: ROTA, gravado_em: localIso() };
      writePrivate(this.file, JSON.stringify(body, null, 1));
      this.warned = false;
      return true;
    } catch (err) {
      if (!this.warned) this.log.warn(`CorrerIA: não consegui gravar ${this.file}: ${err.message}`);
      this.warned = true;
      return false;
    }
  }

  /** On, but the file is gone (removed by hand, a share folder restored): write it again. */
  ensure() {
    if (this.enabled() && !fs.existsSync(this.file)) this.publish();
  }

  /** On, and the header carries this key ("Bearer <key>"); off, no key works. */
  authorized(headers) {
    return this.enabled() && bearerIs(headers, this.chave());
  }

  /** A tool was used: who (Claude, Gemini, WhatsApp, CorrerIA), when and which tool, for the screen. Gives it back. */
  used(cliente, nome) {
    const who = String(cliente || "").replace(/\s+/g, " ").trim().slice(0, 40);
    this.last = { cliente: who || "CorrerIA", em: localIso(), nome: String(nome || "").slice(0, 40) };
    try {
      writePrivate(this.useFile, JSON.stringify(this.last));
    } catch {
      /* only the screen misses it */
    }
    this.onUse();
    return this.last;
  }

  /** What the screen shows (Mais › Configurações › Integrações › CorrerIA). */
  state() {
    return { on: this.enabled(), ultimo: this.last };
  }

  /**
   * The Claude and the Gemini of the CorrerIA for the AI selects, shaped as the AI tasks of Home Assistant ({id, name,
   * images, available, central, modelo}): only with the CorrerIA option on here and listed in central.json.
   */
  centrais() {
    const c = this.enabled() ? lerCentral(this.centralFile) : null;
    return c ? c.ia.map((x) => ({ id: x.id, name: x.nome, images: true, available: true, central: true, modelo: x.modelo, ...(c.pesquisar ? { pesquisar: true } : {}) })) : [];
  }

  /**
   * One request to the central: POST <url><rota> (ip_url when url does not answer at all) -> {data, ia, modelo, uso}.
   * The errors, short, for the person: 429 the limit of the day (and when to try again), 401/403 the CorrerIA did not
   * let, 400 the request, 502/503/no answer the AI did not answer.
   */
  async gerar(ia, pedido, arquivos = [], { pesquisar = false } = {}) {
    const c = this.enabled() ? lerCentral(this.centralFile) : null;
    if (!c || !c.ia.some((x) => x.id === ia) || (pesquisar && !c.pesquisar)) throw coded("gone", centralSaiu(ia));
    const anexos = pesquisar ? [] : anexosCentral(arquivos);
    const corpo = { ia, task_name: pedido.task_name, instructions: pedido.instructions };
    if (pedido.structure) corpo.structure = pedido.structure;
    if (pesquisar) corpo.pesquisar = true;
    if (anexos.length) corpo.anexos = anexos;
    const out = await this._pedir(c, c.rota, corpo);
    if (!out || typeof out !== "object" || !("data" in out)) throw coded("formato", "A IA pelo CorrerIA não respondeu no formato esperado. Tente de novo.");
    return { data: out.data, ia: typeof out.ia === "string" ? out.ia : ia, modelo: typeof out.modelo === "string" ? out.modelo : "", uso: usoDe(out.uso) };
  }

  /**
   * The Gemini of the CorrerIA for the Falar (lib/voice.js): opcao() is one more engine, {id, name}, or null (the option off
   * here, or no Gemini key there); texto(pcm) is what was said ("" when nothing was understood), counted in the Uso da IA.
   */
  paraFalar(usage) {
    const central = () => (this.enabled() ? lerCentral(this.centralFile) : null);
    return {
      opcao: () => {
        const c = central();
        return c && c.fala ? { id: "correria.gemini", name: c.fala.nome } : null;
      },
      texto: async (pcm) => {
        const c = central();
        if (!c || !c.fala) throw coded("gone", centralSaiu("correria.gemini"));
        const comeco = Date.now();
        let out = null;
        let falha = null;
        try {
          out = await this._pedir(c, c.fala.rota, { audio: Buffer.from(pcm).toString("base64") }, "O Gemini pelo CorrerIA");
          if (!out || typeof out.texto !== "string") throw coded("formato", "O Gemini pelo CorrerIA não respondeu no formato esperado. Tente de novo.");
          return out.texto.trim();
        } catch (err) {
          falha = err;
          throw err;
        } finally {
          usage.record({ kind: "voz", entity: "correria.gemini", seconds: (Date.now() - comeco) / 1000, result: resultOf(falha), uso: out ? usoDe(out.uso) : null });
        }
      },
    };
  }

  /** POST <url><rota> (ip_url when url does not answer at all): what a 200 brought, or the error in plain words. */
  async _pedir(c, rota, corpo, quem = "A IA pelo CorrerIA") {
    const body = JSON.stringify(corpo);
    const headers = { authorization: `Bearer ${this.chave()}`, "x-app": this.about.app, "content-type": "application/json" };
    let res = null;
    let falha = null;
    for (const base of [...new Set([c.url, c.ip_url].filter(Boolean))]) {
      try {
        res = await fetch(`${base}${rota}`, { method: "POST", headers, body, signal: AbortSignal.timeout(this.centralTimeout) });
        break;
      } catch (err) {
        falha = err;
        if (err.name === "TimeoutError" || err.name === "AbortError") break; // it was asked: not again by the other way
      }
    }
    if (!res) {
      this.log.warn(`CorrerIA: a central não respondeu (${falha.message})`);
      throw coded("central_fora", `${quem} não respondeu. Tente de novo.`);
    }
    let out = null;
    try {
      out = await res.json();
    } catch {
      /* not JSON */
    }
    if (res.status === 200) return out;
    const erro = out && typeof out.erro === "string" ? out.erro.replace(/\s+/g, " ").trim().replace(/[.!]+$/, "").slice(0, 200) : "";
    this.log.warn(`CorrerIA: a central respondeu ${res.status}${erro ? ` (${erro})` : ""}`);
    if (res.status === 429) {
      const quando = esperaTexto(out && out.espera != null ? out.espera : res.headers.get("retry-after"));
      throw coded("cota", `O limite do dia no CorrerIA acabou. Tente de novo ${quando ? `em ${quando}` : "mais tarde"}.`);
    }
    if (res.status === 401 || res.status === 403) throw coded("central_negou", "O CorrerIA não deixou: confira Chaves para os apps no CorrerIA.");
    if (res.status === 400) throw coded("central_recusou", `O CorrerIA recusou o pedido${erro ? `: ${erro}` : ""}.`);
    throw coded("central_fora", `${quem} não respondeu. Tente de novo.`);
  }
}

// ---------- the central of the CorrerIA
// (o dono: «tem que ter como configurar os dois [Claude e Gemini] e em todos os apps… lá nas caixas de seleção das IAs»;
// «só no correria»): the keys of the Claude and the Gemini stay only in the CorrerIA. With the CorrerIA option on here and
// the key there, share/correria/central.json lists them (ia) and this app asks by POST <url><gerar.rota>, with the key of
// its own correria.json (Bearer) and its id (X-App). The same request of ai_task.generate_data: only the way changes.

/** The ids of the selects and the names of Uso da IA. */
export const CENTRAL_IAS = { "correria.claude": "Claude pelo CorrerIA", "correria.gemini": "Gemini pelo CorrerIA" };
export const ehCentral = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(CENTRAL_IAS, id);
/** What the central takes in one request: up to 5 files, 20 MB in all, photos and PDFs. */
export const CENTRAL_MAX_ANEXOS = 5;
const CENTRAL_MAX_BYTES = 20 * 1024 * 1024;
const CENTRAL_TIPOS = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"]);
const CENTRAL_LIMITE = "Pelo CorrerIA vão até 5 arquivos de cada vez (fotos e PDFs), 20 MB ao todo.";
const coded = (code, message) => Object.assign(new Error(message), { code });

/** The chosen one is gone from central.json (the key removed there, or the CorrerIA option off here): said in plain words. */
export const centralSaiu = (id) => `O ${CENTRAL_IAS[id] || "CorrerIA"} não está mais disponível. Ligue em Mais › Configurações › Integrações › CorrerIA e confira as Chaves para os apps no CorrerIA.`;

/** 45 s, 12 min, 3 h 20 min: how long until the CorrerIA takes again (the espera of a 429, in seconds). */
export function esperaTexto(segundos) {
  const n = Math.ceil(Number(segundos));
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n < 60) return `${n} s`;
  if (n < 3600) return `${Math.ceil(n / 60)} min`;
  const m = Math.floor((n % 3600) / 60);
  return `${Math.floor(n / 3600)} h${m ? ` ${m} min` : ""}`;
}

const urlDe = (u) => (typeof u === "string" && /^https?:\/\/[^\s]+$/i.test(u) ? u.replace(/\/+$/, "") : "");

const rotaDe = (x) => (x && typeof x.rota === "string" && /^\/[A-Za-z0-9/_-]*$/.test(x.rota) ? x.rota : "");

/** share/correria/central.json, checked: {url, ip_url, rota, ia: [{id, nome, modelo}]} (ia empty without gerar) and fala: {rota,
 *  nome}, with the Gemini key there; or null. */
export function lerCentral(arquivo) {
  let c;
  try {
    c = JSON.parse(fs.readFileSync(arquivo, "utf8"));
  } catch {
    return null; // no CorrerIA, or no key there
  }
  if (!c || typeof c !== "object" || Array.isArray(c)) return null;
  const url = urlDe(c.url);
  const ipUrl = urlDe(c.ip_url);
  const rota = rotaDe(c.gerar);
  const pesquisar = Boolean(c.gerar && c.gerar.pesquisar === true);
  const nomeDe = (x, id) => (typeof x.nome === "string" && x.nome.trim() ? x.nome.replace(/\s+/g, " ").trim().slice(0, 60) : CENTRAL_IAS[id]);
  const fala = rotaDe(c.transcrever) && (url || ipUrl) ? { rota: c.transcrever.rota, nome: nomeDe(c.transcrever, "correria.gemini") } : null;
  const ia = [];
  for (const x of Array.isArray(c.ia) && rota && (url || ipUrl) ? c.ia : []) {
    if (!x || !ehCentral(x.id) || ia.some((y) => y.id === x.id)) continue;
    ia.push({ id: x.id, nome: nomeDe(x, x.id), modelo: typeof x.modelo === "string" ? x.modelo.slice(0, 80) : "" });
  }
  return { url, ip_url: ipUrl, rota, ia, ...(pesquisar ? { pesquisar: true } : {}), ...(fala ? { fala } : {}) };
}

/** The files of a request ([{data (base64), mime, nome?}]) as the central takes them: [{nome, tipo, base64}], checked. */
export function anexosCentral(arquivos) {
  const list = Array.isArray(arquivos) ? arquivos : [];
  if (list.length > CENTRAL_MAX_ANEXOS) throw coded("invalid_format", CENTRAL_LIMITE);
  let bytes = 0;
  const out = list.map((f, i) => {
    const tipo = String((f && f.mime) || "image/jpeg").toLowerCase();
    if (!CENTRAL_TIPOS.has(tipo)) throw coded("invalid_format", CENTRAL_LIMITE);
    const base64 = String((f && f.data) || "").replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
    bytes += Math.floor((base64.length * 3) / 4);
    const ext = tipo === "application/pdf" ? "pdf" : tipo.slice(6).replace("jpeg", "jpg");
    const nome = String((f && f.nome) || "").replace(/\s+/g, " ").trim().slice(0, 80) || `arquivo-${i + 1}.${ext}`;
    return { nome, tipo, base64 };
  });
  if (bytes > CENTRAL_MAX_BYTES) throw coded("invalid_format", CENTRAL_LIMITE);
  return out;
}

/** {entrada, saida, custo_usd} of the answer, as numbers (0 when missing), and precos_de (the month of the CorrerIA's
 *  price table, "2026-11"; the owner: «Pode colocar o mês»), only when it came right. */
const usoDe = (u) => {
  const n = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  const out = { entrada: Math.round(n(u && u.entrada)), saida: Math.round(n(u && u.saida)), custo_usd: n(u && u.custo_usd) };
  if (u && typeof u.precos_de === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(u.precos_de)) out.precos_de = u.precos_de;
  return out;
};

/** What the person reads when the AI of Home Assistant fails. */
export const IA_LIMITE = "A IA chegou ao limite de uso por agora. Tente de novo mais tarde.";
export const IA_FORA = "A IA não respondeu. Tente de novo.";
export const IA_FORA_DO_AR = "A IA está fora do ar ou sobrecarregada agora. Tente de novo daqui a pouco.";
const FORA_DO_AR = /\b(500|503|529)\b|UNAVAILABLE|overloaded|internal (server )?error/i;
/**
 * The error of the AI of Home Assistant in plain words. What it said («Error generating content due to: 429
 * RESOURCE_EXHAUSTED…») goes to the log; the code tells Uso da IA what happened. Home Assistant away has its own words.
 */
export function erroDaIa(err, log = null) {
  if (err && ["ha_fora", "disconnected"].includes(err.code)) return err;
  const como = resultOf(err || new Error("erro"));
  const crua = String((err && err.message) || err).replace(/\s+/g, " ").trim().slice(0, 400);
  if (log) log.warn(`IA do Home Assistant: ${crua}`);
  return coded(como === "erro" ? "ha_error" : como, como === "cota" ? IA_LIMITE : FORA_DO_AR.test(crua) ? IA_FORA_DO_AR : IA_FORA);
}

/**
 * The one way to the AI: the AI task of Home Assistant (ai_task.generate_data; the files written in the media folder `dir`,
 * at `rel`, for it to read, and removed after) or, for correria.claude and correria.gemini, the central of the CorrerIA
 * (the files as base64). pedido: {task_name, instructions, structure?}. -> {data, uso} (uso only by the CorrerIA).
 * Never another AI in place of the chosen one: a CorrerIA that fails is an error, said to the person.
 */
export async function gerarDados({ ha, correria, entity, pedido, arquivos = [], dir, rel, timeout = 120000, pesquisar = false }) {
  if (ehCentral(entity)) {
    if (!correria) throw coded("gone", centralSaiu(entity));
    const r = await correria.gerar(entity, pedido, arquivos, { pesquisar });
    return { data: r.data, uso: r.uso };
  }
  if (typeof entity === "string" && entity.startsWith("conversation.")) {
    const res = await ha
      .send({ type: "call_service", domain: "conversation", service: "process", service_data: { text: pedido.instructions, agent_id: entity }, return_response: true }, timeout)
      .catch((err) => {
        throw erroDaIa(err, ha.log);
      });
    const resp = res && res.response && res.response.response ? res.response.response : {};
    const speech = (resp.speech && resp.speech.plain && resp.speech.plain.speech) || "";
    if (resp.response_type === "error") {
      throw erroDaIa(new Error(speech || "o assistente de conversa respondeu com erro"), ha.log);
    }
    return { data: speech, uso: null };
  }
  const att = arquivos.length ? writeAttachments(dir, rel, arquivos) : null;
  try {
    const data = { task_name: pedido.task_name, instructions: pedido.instructions, entity_id: entity };
    if (pedido.structure) data.structure = pedido.structure;
    if (att) data.attachments = att.attachments;
    const res = await ha.send({ type: "call_service", domain: "ai_task", service: "generate_data", service_data: data, return_response: true }, timeout);
    return { data: res && res.response ? res.response.data : null, uso: null };
  } catch (err) {
    throw erroDaIa(err, ha.log);
  } finally {
    if (att) att.done();
  }
}
