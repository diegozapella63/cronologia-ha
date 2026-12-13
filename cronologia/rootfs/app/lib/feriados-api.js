// Os feriados nacionais da BrasilAPI (GET /api/feriados/v1/{ano}), guardados por ano em /data/feriados.json: busca uma
// vez cada ano (o de hoje e, em dezembro, o que vem); falhou, espera TENTAR_HORAS e segue com a conta do lib/feriados.js.
// Só o servidor usa (fs e fetch). O mesmo arquivo no CronologIA e no ResolvIA.
import fs from "node:fs";
import path from "node:path";
import { definir, daApiAgora } from "./feriados.js";

export const BASE = process.env.BRASILAPI_URL || "https://brasilapi.com.br/api";
export const TENTAR_HORAS = 6;

/** {AAAA-MM-DD: nome} do ano, pela BrasilAPI (sem o nome do app no pedido, ela responde 403). */
export async function daApi(ano, { base = BASE, app = "CronologIA", timeout = 15000 } = {}) {
  const r = await fetch(`${base}/feriados/v1/${Number(ano)}`, { headers: { accept: "application/json", "user-agent": `${app}/1.0 (Home Assistant)` }, signal: AbortSignal.timeout(timeout) });
  if (!r.ok) throw new Error(`BrasilAPI: ${r.status}`);
  const lista = await r.json();
  const out = {};
  for (const x of Array.isArray(lista) ? lista : []) {
    const d = String((x && x.date) || "");
    const n = String((x && x.name) || "").trim();
    if (new RegExp(`^${Number(ano)}-\\d\\d-\\d\\d$`).test(d) && n && !out[d]) out[d] = n.slice(0, 60);
  }
  if (Object.keys(out).length < 5) throw new Error("A BrasilAPI não trouxe os feriados.");
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/** O ano de hoje e, em dezembro, o que vem. */
export const anosPrecisa = (hoje = new Date()) => [hoje.getFullYear(), ...(hoje.getMonth() === 11 ? [hoje.getFullYear() + 1] : [])];

export class FeriadosApi {
  constructor({ dir, log = { info() {}, warn() {} }, app = "CronologIA", base = BASE } = {}) {
    this.arq = path.join(dir, "feriados.json");
    this.log = log;
    this.app = app;
    this.base = base;
    this.andando = null;
  }

  ler() {
    try {
      const c = JSON.parse(fs.readFileSync(this.arq, "utf8"));
      return c && typeof c === "object" && !Array.isArray(c) ? c : {};
    } catch {
      return {};
    }
  }

  gravar(c) {
    const tmp = `${this.arq}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(c));
    fs.renameSync(tmp, this.arq);
  }

  /** Põe os anos guardados no lib/feriados.js. */
  carregar() {
    const c = this.ler();
    return definir(c.anos);
  }

  /** Busca os anos que faltam; devolve os buscados agora. Uma busca de cada vez. */
  atualizar(hoje = new Date()) {
    if (!this.andando) this.andando = this._atualizar(hoje).finally(() => (this.andando = null));
    return this.andando;
  }

  async _atualizar(hoje) {
    const c = this.ler();
    const anos = c.anos && typeof c.anos === "object" && !Array.isArray(c.anos) ? c.anos : {};
    const faltam = anosPrecisa(hoje).filter((a) => !anos[a] || !Object.keys(anos[a]).length);
    if (!faltam.length || (c.falhou_em && Date.now() - Date.parse(c.falhou_em) < TENTAR_HORAS * 3600000)) return [];
    const feitos = [];
    let falhou = false;
    for (const a of faltam) {
      try {
        anos[a] = await daApi(a, { base: this.base, app: this.app });
        feitos.push(a);
      } catch (e) {
        falhou = true;
        this.log.warn(`Feriados de ${a}: ${e.message}`);
      }
    }
    const novo = { anos: Object.fromEntries(Object.keys(anos).sort().slice(-6).map((a) => [a, anos[a]])), buscado_em: new Date().toISOString() };
    if (falhou) novo.falhou_em = novo.buscado_em;
    this.gravar(novo);
    this.carregar();
    if (feitos.length) this.log.info(`Feriados da BrasilAPI: ${feitos.join(", ")}`);
    return feitos;
  }

  /** {ano: {data: nome}} do ano passado ao que vem, os que vieram da BrasilAPI (a tela calcula o resto). */
  paraTela(hoje = new Date()) {
    const todos = daApiAgora();
    const a = hoje.getFullYear();
    return Object.fromEntries([a - 1, a, a + 1].filter((x) => todos[x]).map((x) => [String(x), todos[x]]));
  }
}
