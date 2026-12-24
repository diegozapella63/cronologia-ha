// Acompanhamento de voos nas Férias pela AirLabs API v9 (https://airlabs.co/api/v9):
// - Chave em /data/segredos.json (600; nunca volta para a tela).
// - Voos acompanhados e cota mensal em /data/voos.json (plano grátis: 1.000 consultas/mês).
// - Conferência automática só na janela do voo (véspera ao dia seguinte) para economizar cota e avisar atraso, portão e cancelamento.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { milhar } from "./kinds.js";

export const AIRLABS_BASE = process.env.AIRLABS_URL || "https://airlabs.co/api/v9";
export const LIMITE_MES_PADRAO = 1000;
export const CACHE_MIN = 10;
export const MAX_VOOS = 20;

export const SITUACOES = {
  scheduled: "Programado",
  active: "Em voo",
  "en-route": "Em voo",
  landed: "Pousou",
  cancelled: "Cancelado",
  diverted: "Desviado",
  unknown: "Sem informação",
};

const CODIGO_RE = /^[A-Z0-9]{2}\d{1,4}[A-Z]?$/;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Normaliza o código IATA do voo (ex.: "la 3021" -> "LA3021"); vazio se inválido. */
export function limparCodigo(v) {
  const s = String(v || "").toUpperCase().replace(/[\s-]+/g, "").trim();
  return CODIGO_RE.test(s) ? s : "";
}

/** Valida AAAA-MM-DD; vazio se inválido. */
export function limparData(v) {
  const s = String(v || "").trim().slice(0, 10);
  if (!DATA_RE.test(s)) return "";
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? s : "";
}

/** Extrai HH:MM de "2026-12-20 14:30" ou ISO. */
export function horaDe(s) {
  const m = String(s || "").match(/(?:^|[\sT])(\d{2}:\d{2})(?:$|[:\sZ+-])/);
  return m ? m[1] : "";
}

function mesDe(agora = new Date()) {
  const d = agora instanceof Date ? agora : new Date(agora);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function ymdDe(agora = new Date()) {
  const d = agora instanceof Date ? agora : new Date(agora);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function somarDias(ymd, n) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

function erroCod(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

/** Converte um registro da AirLabs (/flight ou /schedules) para o formato do app. */
export function normalizarStatus(raw, agoraIso = new Date().toISOString()) {
  if (!raw || typeof raw !== "object") return null;
  const stRaw = String(raw.status || "").toLowerCase().trim();
  const situacao = stRaw === "en-route" ? "active" : stRaw in SITUACOES ? stRaw : "unknown";
  const atraso = Math.max(0, Math.round(Number(raw.dep_delayed ?? raw.delayed ?? 0) || 0));
  const txt = (v, n = 24) => String(v == null ? "" : v).trim().slice(0, n);
  return {
    situacao,
    situacao_txt: SITUACOES[situacao] || SITUACOES.unknown,
    companhia: txt(raw.airline_iata || raw.airline_icao, 8).toUpperCase(),
    origem: txt(raw.dep_iata || raw.dep_icao, 8).toUpperCase(),
    destino: txt(raw.arr_iata || raw.arr_icao, 8).toUpperCase(),
    partida_prev: txt(raw.dep_time, 20),
    partida_est: txt(raw.dep_estimated, 20),
    partida_real: txt(raw.dep_actual, 20),
    terminal_partida: txt(raw.dep_terminal, 12),
    portao_partida: txt(raw.dep_gate, 12),
    atraso_min: atraso,
    chegada_prev: txt(raw.arr_time, 20),
    chegada_est: txt(raw.arr_estimated, 20),
    chegada_real: txt(raw.arr_actual, 20),
    terminal_chegada: txt(raw.arr_terminal, 12),
    portao_chegada: txt(raw.arr_gate, 12),
    atualizado_em: agoraIso,
  };
}

function gravarAtomico(arq, obj, modo = null) {
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  const tmp = `${arq}.${process.pid}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), modo ? { mode: modo } : undefined);
  fs.renameSync(tmp, arq);
  if (modo) {
    try {
      fs.chmodSync(arq, modo);
    } catch {
      /* sistemas sem permissão POSIX */
    }
  }
}

function lerJson(arq) {
  try {
    const d = JSON.parse(fs.readFileSync(arq, "utf8"));
    return d && typeof d === "object" && !Array.isArray(d) ? d : {};
  } catch {
    return {};
  }
}

export class Voos {
  constructor({ dir, base = AIRLABS_BASE, log = { info() {}, warn() {} }, notify = null, fetchFn = fetch } = {}) {
    this.dir = dir;
    this.base = String(base || AIRLABS_BASE).replace(/\/+$/, "");
    this.log = log;
    this.notify = notify;
    this.fetchFn = fetchFn;
    this.segredosArq = path.join(dir, "segredos.json");
    this.arq = path.join(dir, "voos.json");
  }

  chave() {
    const s = lerJson(this.segredosArq);
    return String((s.airlabs && s.airlabs.key) || "").trim();
  }

  salvarChave(key) {
    const s = lerJson(this.segredosArq);
    const limpa = String(key == null ? "" : key).trim();
    if (!limpa) delete s.airlabs;
    else s.airlabs = { key: limpa };
    gravarAtomico(this.segredosArq, s, 0o600);
    return this.estado();
  }

  _lerDados() {
    const d = lerJson(this.arq);
    const voos = Array.isArray(d.voos) ? d.voos.filter((v) => v && v.id && v.codigo) : [];
    const cota = d.cota && typeof d.cota === "object" ? d.cota : null;
    return { voos, cota };
  }

  _gravarDados(d) {
    gravarAtomico(this.arq, { voos: d.voos || [], cota: d.cota || null });
  }

  cota(agora = new Date()) {
    if (!this.chave()) return null;
    const mes = mesDe(agora);
    const c = this._lerDados().cota;
    const limite = c && Number(c.limite) > 0 ? Math.round(Number(c.limite)) : LIMITE_MES_PADRAO;
    const usadas = c && c.mes === mes ? Math.max(0, Math.round(Number(c.usadas) || 0)) : 0;
    return { mes, usadas, limite, restam: Math.max(0, limite - usadas), real: false };
  }

  _contar(reqKey, agora = new Date()) {
    const d = this._lerDados();
    const mes = mesDe(agora);
    const prev = d.cota && d.cota.mes === mes ? d.cota : { mes, usadas: 0, limite: LIMITE_MES_PADRAO };
    const limApi = reqKey && Number(reqKey.limits_by_month) > 0 ? Math.round(Number(reqKey.limits_by_month)) : 0;
    const limite = limApi || prev.limite || LIMITE_MES_PADRAO;
    const usadas = (Number(prev.usadas) || 0) + 1;
    d.cota = { mes, usadas, limite, restam: Math.max(0, limite - usadas), real: false };
    this._gravarDados(d);
    return d.cota;
  }

  listar() {
    return [...this._lerDados().voos].sort((a, b) => `${a.data}|${a.codigo}`.localeCompare(`${b.data}|${b.codigo}`));
  }

  estado(agora = new Date()) {
    return { tem_chave: Boolean(this.chave()), cota: this.cota(agora), voos: this.listar() };
  }

  adicionar({ codigo, data, nota = "" } = {}) {
    const cod = limparCodigo(codigo);
    if (!cod) throw erroCod("invalid_code", "Informe o código do voo (ex.: LA3021 ou G31234).");
    const dt = limparData(data);
    if (!dt) throw erroCod("invalid_date", "Informe a data do voo (AAAA-MM-DD).");
    const obs = String(nota || "").trim().slice(0, 80);
    const d = this._lerDados();
    const ja = d.voos.find((v) => v.codigo === cod && v.data === dt);
    if (ja) {
      if (obs) ja.nota = obs;
      this._gravarDados(d);
      return ja;
    }
    if (d.voos.length >= MAX_VOOS) throw erroCod("limit", `Limite de ${MAX_VOOS} voos acompanhados atingido.`);
    const novo = { id: `v${crypto.randomBytes(5).toString("hex")}`, codigo: cod, data: dt, nota: obs, status: null, avisado: {} };
    d.voos.push(novo);
    this._gravarDados(d);
    return novo;
  }

  remover(idOuCodigo) {
    const alvo = String(idOuCodigo || "").trim();
    if (!alvo) return false;
    const low = alvo.toLowerCase();
    const cod = limparCodigo(alvo);
    const d = this._lerDados();
    const antes = d.voos.length;
    d.voos = d.voos.filter((v) => v.id !== alvo && v.id.toLowerCase() !== low && (!cod || v.codigo !== cod));
    if (d.voos.length === antes) return false;
    this._gravarDados(d);
    return true;
  }

  async _pedir(rota, params = {}, agora = new Date()) {
    const key = this.chave();
    if (!key) throw erroCod("no_key", "Cole a chave da AirLabs em Mais › Configurações › Integrações.");
    const qs = new URLSearchParams({ ...params, api_key: key });
    let r;
    try {
      r = await this.fetchFn(`${this.base}/${rota}?${qs}`, {
        headers: { accept: "application/json", "user-agent": "CronologIA/1.0 (Home Assistant)" },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw erroCod("network", "Não consegui falar com a AirLabs agora. Tente de novo em instantes.");
    }
    const body = await r.json().catch(() => ({}));
    const err = body && body.error;
    const errCode = String((err && err.code) || "").toLowerCase();
    if (r.status === 401 || r.status === 403 || errCode === "unknown_api_key" || errCode === "expired_api_key") {
      throw erroCod("auth", "A AirLabs recusou a chave. Confira em airlabs.co.");
    }
    if (r.status === 429 || errCode.includes("limit")) {
      throw erroCod("quota", "O limite de consultas da AirLabs acabou por agora.");
    }
    if (!r.ok || err) {
      if (errCode === "not_found") {
        this._contar(body.request && body.request.key, agora);
        return null;
      }
      throw erroCod("api", (err && err.message) || `A AirLabs respondeu ${r.status}.`);
    }
    this._contar(body.request && body.request.key, agora);
    return body.response ?? null;
  }

  async testar(agora = new Date()) {
    if (!this.chave()) return { ok: false, msg: "Cole a chave da AirLabs antes de testar." };
    try {
      await this._pedir("ping", {}, agora);
      const c = this.cota(agora);
      return { ok: true, msg: `Pronta: ${milhar(c.usadas)} de ${milhar(c.limite)} consultas usadas neste mês (restam ${milhar(c.restam)}).`, cota: c };
    } catch (e) {
      return { ok: false, msg: e.message || "Não deu para testar a AirLabs agora." };
    }
  }

  async consultarCodigo(codigo, { data = "", agora = new Date() } = {}) {
    const cod = limparCodigo(codigo);
    if (!cod) throw erroCod("invalid_code", "Código de voo inválido (ex.: LA3021).");
    const iso = (agora instanceof Date ? agora : new Date(agora)).toISOString();
    const live = await this._pedir("flight", { flight_iata: cod }, agora);
    if (live && typeof live === "object" && !Array.isArray(live) && (live.flight_iata || live.dep_iata || live.status)) {
      return normalizarStatus(live, iso);
    }
    const lista = await this._pedir("schedules", { flight_iata: cod }, agora);
    if (Array.isArray(lista) && lista.length) {
      const dt = limparData(data);
      const item = (dt && lista.find((x) => String(x.dep_time || "").startsWith(dt))) || lista[0];
      return normalizarStatus(item, iso);
    }
    return null;
  }

  _ativoNaJanela(v, agora = new Date()) {
    const hoje = ymdDe(agora);
    const de = somarDias(hoje, -1);
    const ate = somarDias(hoje, 1);
    if (v.data < de || v.data > ate) return false;
    const st = v.status && v.status.situacao;
    return st !== "landed" && st !== "cancelled";
  }

  async _avisarSeMudou(v, novo) {
    if (!novo) return [];
    const av = v.avisado && typeof v.avisado === "object" ? v.avisado : {};
    const rota = novo.origem && novo.destino ? ` (${novo.origem} → ${novo.destino})` : "";
    const enviados = [];
    const disparar = async (titulo, msg, sufixo) => {
      enviados.push({ titulo, msg });
      if (this.notify) {
        try {
          await this.notify(titulo, msg, `cronologia-voo-${v.id}-${sufixo}`);
        } catch (e) {
          this.log.warn(`Aviso do voo ${v.codigo}: ${e.message}`);
        }
      }
    };
    if (novo.situacao === "cancelled" && !av.cancelado) {
      av.cancelado = true;
      await disparar(`✈️ Voo ${v.codigo} cancelado`, `${v.codigo}${rota} aparece como cancelado.`, "canc");
    }
    if (novo.atraso_min >= 10 && novo.atraso_min >= (Number(av.atraso) || 0) + 10) {
      av.atraso = novo.atraso_min;
      const hora = horaDe(novo.partida_est || novo.partida_prev);
      const extra = [hora ? `nova partida ${hora}` : "", novo.portao_partida ? `Portão ${novo.portao_partida}` : ""].filter(Boolean).join(" · ");
      await disparar(`✈️ Voo ${v.codigo} atrasado`, `${v.codigo}${rota} atrasou ${novo.atraso_min} min${extra ? ` · ${extra}` : ""}.`, "atraso");
    }
    if (novo.portao_partida && novo.portao_partida !== av.portao) {
      const mudou = Boolean(av.portao);
      av.portao = novo.portao_partida;
      const hora = horaDe(novo.partida_est || novo.partida_prev);
      const local = [novo.terminal_partida ? `Terminal ${novo.terminal_partida}` : "", `Portão ${novo.portao_partida}`].filter(Boolean).join(", ");
      const titulo = mudou ? `✈️ Mudou o portão do voo ${v.codigo}` : `✈️ Portão do voo ${v.codigo}`;
      await disparar(titulo, `${v.codigo}${rota}: embarque no ${local}${hora ? ` · partida ${hora}` : ""}.`, "portao");
    }
    v.avisado = av;
    return enviados;
  }

  async atualizarVoo(id, { forcar = false, agora = new Date() } = {}) {
    const d = this._lerDados();
    const v = d.voos.find((x) => x.id === id);
    if (!v) throw erroCod("not_found", "Voo não encontrado.");
    const ms = agora instanceof Date ? agora.getTime() : Date.parse(agora);
    const ult = v.status && v.status.atualizado_em ? Date.parse(v.status.atualizado_em) : 0;
    if (!forcar && ult && ms - ult < CACHE_MIN * 60 * 1000) return { voo: v, alertas: [], cache: true };
    const st = await this.consultarCodigo(v.codigo, { data: v.data, agora });
    const alertas = [];
    if (st) {
      v.status = st;
      alertas.push(...(await this._avisarSeMudou(v, st)));
      this._gravarDados(d);
    }
    return { voo: v, alertas, cache: false };
  }

  async atualizarTodos({ forcar = false, soAtivos = false, agora = new Date() } = {}) {
    if (!this.chave()) return { atualizados: 0, alertas: [], voos: this.listar() };
    const lista = this.listar().filter((v) => !soAtivos || this._ativoNaJanela(v, agora));
    let atualizados = 0;
    const alertas = [];
    for (const v of lista) {
      try {
        const r = await this.atualizarVoo(v.id, { forcar, agora });
        if (!r.cache && r.voo.status) atualizados += 1;
        alertas.push(...r.alertas);
      } catch (e) {
        this.log.warn(`Voo ${v.codigo}: ${e.message}`);
        if (e.code === "auth" || e.code === "quota") break;
      }
    }
    return { atualizados, alertas, voos: this.listar() };
  }
}
