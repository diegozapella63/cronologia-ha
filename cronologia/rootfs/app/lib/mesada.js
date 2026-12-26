// A mesada pelos pontos (1.240.0, a GE-S03): Mais › Configurações › Opções › Placar › Mesada pelos pontos diz, para cada
// pessoa, um valor fixo por período e quanto vale cada ponto. Quando o placar fecha, o valor vai para o cofrinho da pessoa
// no GerencIA (POST /api/integracao/cofrinho, GerencIA 1.209.0). Este app não guarda dinheiro: lê de lá quanto cada um tem.
import { foldText, formatMoney } from "./kinds.js";
import { periodLabel, tally } from "./score.js";

const FIXO_MAX = 10000;
const PONTO_MAX = 1000;
const FILA_MAX = 60;

const centavos = (v) => Math.round((Number(v) || 0) * 100) / 100;
const dias = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** O que se guarda no app.score: {on, pessoas: {Nome: {fixo, ponto}}} (só quem participa e só valores que contam), ou null. */
export function mesadaLimpa(raw, participants) {
  if (!raw || typeof raw !== "object") return null;
  const pessoas = {};
  for (const n of participants) {
    const r = raw.pessoas && raw.pessoas[n];
    if (!r || typeof r !== "object") continue;
    const fixo = Math.min(FIXO_MAX, Math.max(0, centavos(r.fixo)));
    const ponto = Math.min(PONTO_MAX, Math.max(0, centavos(r.ponto)));
    if (fixo || ponto) pessoas[n] = { fixo, ponto };
  }
  return raw.on || Object.keys(pessoas).length ? { on: !!raw.on, pessoas } : null;
}

/** A fila das mesadas que ainda não chegaram ao GerencIA, como foi guardada. */
export function filaLimpa(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((m) => m && typeof m === "object" && typeof m.ref === "string" && m.ref && typeof m.pessoa === "string" && m.pessoa && centavos(m.valor) > 0)
    .map((m) => ({ ref: m.ref.slice(0, 120), pessoa: m.pessoa.slice(0, 40), valor: centavos(m.valor), nome: String(m.nome || "Mesada").slice(0, 80), data: /^\d{4}-\d{2}-\d{2}$/.test(m.data || "") ? m.data : "" }))
    .slice(-FILA_MAX);
}

/** Quanto dá: o fixo (a parte dele, se o período já foi pago em parte) e os pontos; nunca abaixo de zero. */
export const valorDe = (regra, pontos, parte = 1) => Math.max(0, centavos(regra.fixo * parte + pontos * regra.ponto));

const nomeDe = (p) => {
  const l = periodLabel(p.start, p.end);
  return `Mesada de ${/^\d/.test(l) ? l : l.toLowerCase()}`;
};

export class Mesada {
  constructor({ store, log, gerencia }) {
    this.store = store;
    this.log = log;
    this.gerencia = gerencia;
    this.abrir = new Set(); // quem ganhou uma mesada agora e ainda não tem cofrinho
    this.indo = null;
    this.ultimo = "";
  }

  /** Os cofrinhos do GerencIA ligado, ou null (desligado, sem resposta ainda, ou de antes da 1.209.0). */
  cofrinhos() {
    const g = this.gerencia && this.gerencia.state;
    return g && g.ligado && Array.isArray(g.cofrinhos) ? g.cofrinhos : null;
  }

  cofre(nome) {
    return (this.cofrinhos() || []).find((c) => foldText(c.nome) === foldText(nome)) || null;
  }

  /** Ligada aqui, com a integração do GerencIA ligada: [[nome, {fixo, ponto}]] de quem participa. */
  regras() {
    const app = this.store.data.app || {};
    const m = app.score && app.score.mesada;
    if (!m || !m.on || app.gerencia_on !== true) return [];
    return (app.score.participants || []).filter((n) => m.pessoas[n]).map((n) => [n, m.pessoas[n]]);
  }

  /**
   * [{nome, pontos, valor}] de um período. O que já foi pago (o placar fechava toda semana e passou para o mês) não entra de novo:
   * os pontos contam do fim do último pagamento, e o fixo, os dias que faltam pagar.
   */
  contas(p) {
    const regras = this.regras();
    if (!regras.length) return [];
    const sc = this.store.data.score;
    const de = sc.mesada_ate && sc.mesada_ate > p.start ? (sc.mesada_ate < p.end ? sc.mesada_ate : p.end) : p.start;
    const parte = de === p.start ? 1 : dias(de, p.end) / dias(p.start, p.end);
    const linhas = tally(sc.entries, regras.map(([n]) => n), de, p.end);
    return regras.map(([nome, r]) => {
      const pontos = (linhas.find((l) => l.name === nome) || { points: 0 }).points;
      return { nome, pontos, valor: valorDe(r, pontos, parte) };
    });
  }

  /** O que a tela mostra do período de agora: cada pessoa com o que já dá e o cofrinho dela no GerencIA. */
  indice(p) {
    return this.contas(p).map(({ nome, valor }) => {
      const c = this.cofre(nome);
      return { nome, valor, ...(c ? { saldo: c.saldo, ...(c.quer ? { quer: c.quer, custa: c.custa, falta: c.falta } : {}) } : {}) };
    });
  }

  /** O período fechou: o que cada um ganhou vai para a fila (o GerencIA pode estar fechado agora). {Nome: valor}, ou null. */
  fechar(p) {
    const contas = this.contas(p);
    if (!contas.length) return null;
    const novas = contas.filter((c) => c.valor > 0).map((c) => ({ ref: `${p.start}|${p.end}|${c.nome}`, pessoa: c.nome, valor: c.valor, nome: nomeDe(p), data: p.end }));
    this.store.guardarMesadas(novas, p.end);
    return Object.fromEntries(contas.map((c) => [c.nome, c.valor]));
  }

  /** Os ajustes mudaram: quem ganhou uma mesada agora já abre o cofrinho lá (para dizer o que quer comprar). */
  mudou() {
    this.abrir = new Set(this.regras().map(([n]) => n));
    return this.enviar();
  }

  /** Manda o que está esperando. A mesma mesada mandada de novo não soma lá (o ref), então o que ficou sem resposta vai de novo. */
  enviar() {
    if (this.indo) return this.indo;
    const fila = [...this.store.data.score.mesadas];
    if ((!fila.length && !this.abrir.size) || !this.cofrinhos()) return Promise.resolve(false);
    this.indo = (async () => {
      let foi = false;
      const mandar = async (corpo, depois) => {
        try {
          await this.gerencia.request("POST", "/api/integracao/cofrinho", corpo);
          depois();
          foi = true;
          this.ultimo = "";
        } catch (err) {
          if (err.message !== this.ultimo) this.log.warn(`Mesada: ${err.message}`);
          this.ultimo = err.message;
        }
      };
      for (const nome of [...this.abrir]) {
        if (this.cofre(nome)) this.abrir.delete(nome);
        else await mandar({ pessoa: nome, valor: 0 }, () => this.abrir.delete(nome));
      }
      for (const { ref, pessoa, valor, nome, data } of fila) {
        await mandar({ ref, pessoa, valor, nome, data }, () => {
          this.store.mesadaFoi(ref);
          this.log.info(`Mesada no cofrinho do GerencIA: ${pessoa}, ${formatMoney(valor)}`);
        });
      }
      if (foi) await this.gerencia.refresh();
      return foi;
    })().finally(() => {
      this.indo = null;
    });
    return this.indo;
  }
}
