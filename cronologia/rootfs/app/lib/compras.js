// 1.232.0 (CR-R03): o Pôr na lista do remédio que está acabando: a lista de compras do EconomIA (o app de compras da mesma família,
// 1.151.0 ou mais novo). Ele deixa em /share/economia/integracao.json o endereço, uma chave e de quais apps aceita pedidos
// (compras_de): só com o CronologIA ali (a chave Remédios do CronologIA, na Reposição de lá) o botão aparece. Só o nome do remédio
// vai; quem toma, a dose e quanto resta ficam aqui.
import fs from "node:fs";
import path from "node:path";
import { foldText } from "./kinds.js";

const coded = (code, message, mais) => Object.assign(new Error(message), { code }, mais);
export const NAO_COMPARTILHA = "O EconomIA não está compartilhando. Lá, ligue Mais › Configurações › Opções › Reposição › Remédios do CronologIA.";
const CALADO = "O EconomIA não respondeu.";
export const VALE = 10 * 60 * 1000;

export class Compras {
  constructor({ shareDir, log, onChange = () => {}, prazo = 8000 }) {
    this.file = path.join(shareDir, "economia", "integracao.json");
    this.log = log;
    this.onChange = onChange;
    this.prazo = prazo;
    this.sabe = new Map(); // nome → {em, na}
    this.busy = null;
    this.dito = "";
    this.recusa = NAO_COMPARTILHA;
  }

  /** O que tem de estar no arquivo de lá para pedir. 1.238.0: a Hora de sair olha outro campo (lib/hora-de-sair.js). */
  aceita(j) {
    return String(j.compras || "").startsWith("/api/") && Array.isArray(j.compras_de) && j.compras_de.includes("CronologIA");
  }

  caminho(info) {
    return info.compras;
  }

  /** O endereço e a chave de lá; null sem o EconomIA ou quando ele não aceita pedidos daqui. */
  info() {
    try {
      const j = JSON.parse(fs.readFileSync(this.file, "utf8"));
      return j && j.chave && (j.url || j.ip_url) && this.aceita(j) ? j : null;
    } catch (err) {
      return null;
    }
  }

  async pedir(method, query = "", body = null) {
    const info = this.info();
    if (!info) throw coded("economia_off", this.recusa);
    for (const base of [info.url, info.ip_url].filter(Boolean)) {
      let res;
      try {
        res = await fetch(`${String(base).replace(/\/+$/, "")}${this.caminho(info)}${query}`, {
          method,
          headers: { authorization: `Bearer ${info.chave}`, "x-app": "CronologIA", ...(body ? { "content-type": "application/json" } : {}) },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(this.prazo),
        });
      } catch (err) {
        continue; // o outro endereço
      }
      const out = await res.json().catch(() => null);
      if (res.ok && out && typeof out === "object") return out;
      if (res.status === 401 || res.status === 403) throw coded("economia_off", this.recusa);
      throw coded("economia_error", res.status === 400 && out && out.erro ? String(out.erro).slice(0, 300) : "O EconomIA não aceitou o pedido. Atualize o EconomIA.");
    }
    throw coded("economia_error", CALADO);
  }

  /** Se o remédio está na lista de lá, pelo que ele disse por último. */
  naLista(nome) {
    return (this.sabe.get(foldText(nome)) || {}).na === true;
  }

  guarda(nome, na) {
    const mudou = this.naLista(nome) !== na;
    this.sabe.set(foldText(nome), { em: Date.now(), na });
    return mudou;
  }

  /** Pergunta de cada nome que não sabe, ou que soube há mais de 10 minutos (quem compra dá baixa por lá). Uma volta por vez. */
  olha(nomes) {
    if (this.busy) return this.busy;
    const faltam = [...new Set(nomes)].filter((n) => !(Date.now() - (this.sabe.get(foldText(n)) || { em: 0 }).em < VALE));
    if (!faltam.length || !this.info()) return Promise.resolve();
    this.busy = (async () => {
      let mudou = false;
      for (const nome of faltam) {
        let na = this.naLista(nome);
        try {
          na = (await this.pedir("GET", `?nome=${encodeURIComponent(nome)}`)).na_lista === true;
          this.dito = "";
        } catch (err) {
          if (this.dito !== err.message) this.log.warn(`EconomIA: ${err.message}`);
          this.dito = err.message;
        }
        if (this.guarda(nome, na)) mudou = true;
      }
      if (mudou) this.onChange();
    })().finally(() => {
      this.busy = null;
    });
    return this.busy;
  }

  /**
   * O Pôr na lista e o Tirar da lista: {na_lista, texto} (o texto é o de lá, com o nome da lista). 1.232.4: desfazer, no Pôr do
   * Desfazer: o item que acabou de sair volta como era (a quantidade, o setor e as listas). Um EconomIA de antes não conhece.
   */
  async muda(nome, por, desfazer = false) {
    const out = await this.pedir("POST", "", { nome, acao: por ? "lista" : "tirar_lista", ...(por && desfazer ? { desfazer: true } : {}) });
    const na = out.na_lista === true;
    if (this.guarda(nome, na)) this.onChange();
    return { na_lista: na, texto: typeof out.texto === "string" ? out.texto.slice(0, 300) : "" };
  }
}
