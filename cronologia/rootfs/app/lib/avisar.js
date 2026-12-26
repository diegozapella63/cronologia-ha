// 1.235.0 (CR-N07): o Avisar antes de um compromisso. Puro (nada do Node): a tela também importa. O aviso é guardado em minutos;
// 0 é o próprio dia, só no de dia todo, que conta das 9 da manhã.
import { foldText } from "./kinds.js";

const [HORA, DIA] = [60, 1440];
/** Até quanto antes, por unidade do Outro. */
export const ANTES_MAX = { minutos: 600, horas: 72, dias: 30 };
export const HORA_DO_DIA = 9; // o de dia todo não tem hora: conta desta
/** As prontas da janela, em minutos: [as do compromisso com hora, as do de dia todo]. */
export const ANTES_PRONTAS = [
  [[10, "10 minutos"], [60, "1 hora"], [DIA, "1 dia"]],
  [[0, "No dia"], [DIA, "1 dia"]],
];
/** Quem avisa no celular por conta própria: a agenda do Google e a do Outlook. */
const AVISAM = new Set(["google", "ms365_calendar", "office365"]);
export const avisaSozinho = (platform) => AVISAM.has(platform || "");

/** O que serve de aviso: um número inteiro de minutos, de 0 a 30 dias; senão, null. */
export const cleanAntes = (v) => (Number.isInteger(v) && v >= 0 && v <= ANTES_MAX.dias * DIA ? v : null);
/** 90 -> {n: 90, unit: "minutos"}; 120 -> {n: 2, unit: "horas"}; 2880 -> {n: 2, unit: "dias"}. */
export const antesDe = (min) => (min % DIA === 0 ? { n: min / DIA, unit: "dias" } : min % HORA === 0 ? { n: min / HORA, unit: "horas" } : { n: min, unit: "minutos" });
/** O do Outro em minutos; fora da faixa, null. */
export const antesMin = ({ n, unit }) => (/^\d+$/.test(String(n)) && Number(n) >= 1 && Number(n) <= (ANTES_MAX[unit] || 0) ? Number(n) * { minutos: 1, horas: HORA, dias: DIA }[unit] : null);
const UM = { minutos: "minuto", horas: "hora", dias: "dia" };
/** «10 minutos», «1 hora», «2 dias». */
export const tempoAntes = (min) => (({ n, unit }) => `${n} ${n === 1 ? UM[unit] : unit}`)(antesDe(min));
/** «10 minutos antes», «No dia, às 9h». */
export const antesTexto = (min) => (min === 0 ? `No dia, às ${HORA_DO_DIA}h` : `${tempoAntes(min)} antes`);
/** O aviso que serve ao trocar o Dia todo: em minutos ou horas não há dia todo; e «no dia» é só dele. */
export const antesNoDia = (min, allDay) => (min == null ? null : allDay ? (min % DIA === 0 ? min : 0) : min || HORA);
/** O pedido à ferramenta do CorrerIA: «10 minutos», «1 hora antes», «no dia» ou «nao» (null). Não entendeu: undefined. */
export function antesPedido(v) {
  const t = foldText(v).trim().replace(/\s+antes$/, "");
  if (t === "nao") return null;
  if (t === "no dia") return 0;
  const m = /^(\d{1,3})\s*(min|minutos?|h|horas?|dias?)$/.exec(t);
  const min = m && antesMin({ n: m[1], unit: m[2][0] === "m" ? "minutos" : m[2][0] === "h" ? "horas" : "dias" });
  return min || undefined;
}
