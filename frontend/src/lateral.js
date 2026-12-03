// 1.159.0: a janela da busca dos compromissos, na Lista do Calendário (o dono: "na busca considerar somente dos ultimos
// 14 dias pra frente"; "ou seja, ultimos 14 dias e próximos 90 dias").
import { startOfDay, addDays } from "./util.js";

export const BUSCA_ATRAS = 14;
export const BUSCA_FRENTE = 90;
export const BUSCA_LISTA = `dos últimos ${BUSCA_ATRAS} dias aos próximos ${BUSCA_FRENTE}`;

/** A janela da busca: [hoje − 14, hoje + 90] (o fim exclusivo, o começo do dia 91). */
export function janelaBusca(now) {
  const d = startOfDay(now);
  return { start: addDays(d, -BUSCA_ATRAS), end: addDays(d, BUSCA_FRENTE + 1) };
}
