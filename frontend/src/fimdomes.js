// 1.231.0 (CR-R41, o fim do mês): embaixo do Todo mês (e do «A cada N meses») da conta e da rotina, em que dia do mês: no da
// data, no último dia do mês ou no último dia útil (de segunda a sexta). O dia que a pessoa escolheu fica no f.date; o que a
// janela mostra e grava é o da dataDaJanela, já no dia certo daquele mês.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { ymd } from "./util.js";
import { comFimDoMes, noFimDoMes } from "../../cronologia/rootfs/app/lib/repeticao.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

/** Só a conta e a rotina que se repetem em meses. */
const porMes = (f) =>
  f.kind === "conta" ? f.repeat === "mensal" || (f.repeat === "outro" && f.cada.unit === "meses") : f.kind === "rotina" && (f.freq === "mensal" || (f.freq === "intervalo" && f.intervalU === "meses"));

/** "ultimo", "util" ou "" (no dia da data, ou outra repetição). */
export const fimDaJanela = (f) => (porMes(f) && f.noMes !== "dia" && f.noMes) || "";

/**
 * O dia que vale. Numa série que já era do fim do mês (noMesDe: como abriu), a data fica solta, para mudar só esta vez; com
 * serie (Este e os próximos), ela vai para o dia certo do mês. Na nova, o dia que já passou neste mês fica para o que vem.
 */
export function dataDaJanela(f, serie = false, hoje = ymd(new Date())) {
  const solta = f.mode === "edit" && f.noMes === f.noMesDe && !serie;
  return solta ? f.date : noFimDoMes(f.date, fimDaJanela(f), f.mode === "add" ? hoje : "");
}

/** A regra de todo mês da janela, com o fim do mês escolhido. */
export const regraDaJanela = (rrule, f) => (fimDaJanela(f) ? comFimDoMes(rrule, fimDaJanela(f)) : rrule);

/** O mesmo para o GerencIA ({no_mes}), quando ele diz que aceita. */
export const noMesDaConta = (f) => ({ ultimo: { no_mes: "ultimo_dia" }, util: { no_mes: "ultimo_dia_util" } })[fimDaJanela(f)] || {};

/** Os três botões. muda(noMes): o escolhido. */
export function noMesLinha(f, muda) {
  if (!porMes(f)) return nothing;
  const dia = Number(String(f.date).slice(8));
  const opcoes = [
    ["dia", "calendar-days", dia ? `No dia ${dia}` : "No dia da data", dia ? `no dia ${dia}` : nothing],
    ["ultimo", "calendar-check", "Último dia do mês", "no último dia"],
    ["util", "briefcase", "Último dia útil", "no último dia útil"],
  ];
  return html`<div class="chip-row c3 no-mes" role="radiogroup" aria-label="Em que dia do mês">${opcoes.map(([k, ic, nome, dito]) => {
    const on = f.noMes === k;
    return html`<button type="button" class="pick ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} data-valor=${on ? dito : nothing} @click=${() => muda(k)}>${icon(ic)}<span>${nome}</span></button>`;
  })}</div>`;
}
