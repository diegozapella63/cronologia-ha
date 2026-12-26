// 1.236.0 (CR-N06): de que item é uma etiqueta (o servidor, lib/etiquetas.js, e a tela, etiqueta-ui.js, usam a mesma conta).
import { parseKind, foldText } from "./kinds.js";

export const LER_MS = 60000; // quanto o Ler agora espera

/** «remedio|dipirona|davi»; "" para o que não pode ter uma. */
export const chaveDaEtiqueta = (kind, nome, quem) =>
  (kind === "rotina" || kind === "remedio") && foldText(nome) ? `${kind}|${foldText(nome).slice(0, 120)}|${foldText(quem || "").slice(0, 40)}` : "";

/** A de um evento, como ele está no calendário. */
export const etiquetaDo = (ev) => {
  const k = (ev && parseKind(ev.description)) || {};
  return chaveDaEtiqueta(k.kind, ev && ev.summary, k.who);
};
