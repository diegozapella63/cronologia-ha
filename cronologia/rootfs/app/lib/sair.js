// 1.238.0 (CR-N02): a Hora de sair de um compromisso com Local. Puro (nada do Node): a tela também importa. Guarda quanto antes do
// começo a pessoa quer chegar, em minutos; 0 é na hora.
import { foldText } from "./kinds.js";
import { antesPedido, tempoAntes } from "./avisar.js";
import { pelaInternet } from "./tempo-evento.js";

/** Até quanto antes, por unidade do Outro. */
export const CHEGAR_MAX = { minutos: 600, horas: 12 };
/** As prontas da janela, em minutos. */
export const CHEGAR_PRONTAS = [[0, "Na hora"], [10, "10 min antes"], [120, "2 h antes"]];
/** O que serve: um número inteiro de minutos, de 0 a 12 horas; senão, null. */
export const cleanChegar = (v) => (Number.isInteger(v) && v >= 0 && v <= CHEGAR_MAX.horas * 60 ? v : null);
/** O compromisso tem hora e um lugar para ir. */
export const podeSair = ({ location, allDay }) => !allDay && !!String(location || "").trim() && !pelaInternet(location);
/** «na hora», «10 minutos antes». */
export const chegarTexto = (min) => (min ? `${tempoAntes(min)} antes` : "na hora");
/** O pedido à ferramenta do CorrerIA: «na hora», «2 horas antes» ou «nao» (null). Não entendeu: undefined. */
export function chegarPedido(v) {
  const t = foldText(v).trim();
  if (t === "na hora") return 0;
  if (t === "no dia") return undefined;
  const min = antesPedido(v);
  return min === null ? null : min === undefined || cleanChegar(min) == null ? undefined : min;
}
