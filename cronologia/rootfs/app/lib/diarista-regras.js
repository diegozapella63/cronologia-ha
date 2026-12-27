// 1.242.0 (FA-S02): as contas do dia da diarista, sem nada do servidor: as opções, a mensagem do WhatsApp e a guia do eSocial. A
// tela também usa (o telefone e o que vale como palavra).
import { foldText, ymdOf } from "./kinds.js";
import { diaUtil } from "./feriados.js";

export const PALAVRA = "Diarista";
const VALOR_MAX = 10000;
const MAX_CONTAS = 60;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const linha = (s, n) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n);
const minuscula = (s) => (/^.[A-ZÀ-Ý]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)); // a sigla fica como está

/** O telefone para o wa.me: o país, o DDD e o número, só os dígitos; "" quando não é um telefone do Brasil. */
export function foneLimpo(s) {
  const d = String(s || "").replace(/\D/g, "").replace(/^0+/, "");
  if (/^[1-9]\d{9,10}$/.test(d)) return `55${d}`;
  return /^55[1-9]\d{9,10}$/.test(d) ? d : "";
}

/** 5551999991234 -> «(51) 99999-1234». */
export const foneBonito = (d) => (d ? d.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3") : "");

/** As opções guardadas: {on, palavra, fone, avisar, conta, valor}; null: tudo como no começo. */
export function limpaDiarista(raw) {
  if (!raw || typeof raw !== "object") return null;
  const palavra = linha(raw.palavra, 40);
  const valor = Math.min(VALOR_MAX, Math.max(0, Math.round((Number(raw.valor) || 0) * 100) / 100));
  const out = { on: raw.on === true, palavra: /[a-z0-9]/.test(foldText(palavra)) ? palavra : PALAVRA, fone: foneLimpo(raw.fone), avisar: raw.avisar === true, conta: raw.conta === true, valor };
  return out.on || out.palavra !== PALAVRA || out.fone || out.avisar || out.conta || out.valor ? out : null;
}

/** O que já foi feito: guia, o último mês (AAAA-MM) da guia paga; contas, {compromisso: o dia} do que já foi para o GerencIA. */
export function limpaFaxina(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const contas = Object.entries(r.contas && typeof r.contas === "object" ? r.contas : {}).filter(([k, v]) => k.length <= 600 && YMD.test(v));
  return { guia: /^\d{4}-\d{2}$/.test(r.guia || "") ? r.guia : "", contas: Object.fromEntries(contas.slice(-MAX_CONTAS)) };
}

const palavras = (s) => ` ${foldText(s).replace(/[^a-z0-9]+/g, " ").trim()} `;
/** «Diarista: Carla» é dela; «Diaristas do bairro», não. */
export const ehDela = (titulo, palavra) => palavras(titulo).includes(palavras(palavra));

const lista = (l) => l.map((x) => `- ${x}`).join("\n");

/** A mensagem pronta. comodos: [{nome, itens: [o que está atrasado]}]; falta: os produtos. */
export function mensagem({ hoje = false, hora = "", comodos = [], falta = [] }) {
  const partes = [hoje ? "Oi! Tudo certo para hoje?" : `Oi! Tudo certo para amanhã${hora ? `, às ${hora}` : ""}?`];
  partes.push(comodos.length ? `Se puder, comece por aqui:\n${lista(comodos.map((c) => `${c.nome}: ${c.itens.map(minuscula).join(", ")}`))}` : "A limpeza é a de sempre.");
  if (falta.length) partes.push(`Produtos que estão faltando:\n${lista(falta)}`);
  return partes.join("\n\n");
}

/** Abre a conversa com a mensagem escrita; sem o telefone, o WhatsApp pergunta para quem. */
export const linkDoZap = (fone, texto) => `https://wa.me/${fone || ""}?text=${encodeURIComponent(texto)}`;

/** A guia do mês (AAAA-MM) vence no dia 20 do mês seguinte; no fim de semana ou no feriado, no dia útil de antes. */
export function venceGuia(ym) {
  const [a, m] = ym.split("-").map(Number);
  const d = new Date(a, m, 20);
  while (!diaUtil(d)) d.setDate(d.getDate() - 1);
  return ymdOf(d);
}

/** Vem mais de 2 dias por semana (a Lei Complementar 150: emprego doméstico) em pelo menos 2 semanas do mês. dias: AAAA-MM-DD. */
export function temGuia(dias) {
  const semanas = new Map();
  for (const dia of new Set(dias)) {
    const d = new Date(`${dia}T12:00:00`);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // a segunda-feira
    const k = ymdOf(d);
    semanas.set(k, (semanas.get(k) || 0) + 1);
  }
  return [...semanas.values()].filter((n) => n > 2).length >= 2;
}
