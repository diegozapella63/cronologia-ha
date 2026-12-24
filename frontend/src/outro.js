// 1.219.0 (o dono, com o O placar fecha e o Avisar de novo se não tomar: "todos esses casos deve ter uma opção 'Outros' para
// que a pessoa tenha a liberdade total de indicar a cada quantos dias ela quer fazer/ quantas horas"; o PADROES.md, «O Outro
// em toda escolha de tempo»): o último botão da fileira, com o lápis, e a linha que ele abre logo abaixo, com o número e a
// unidade em botões. O campo fechado diz o escolhido (o data-valor, do campovalor.js), nunca «Outro».
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { soNumero, addDays, dateShort, fromYmd, ymd } from "./util.js";
import { periodLabel } from "../../cronologia/rootfs/app/lib/score.js";
import { datePickField } from "./datepick.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;
const sim = (x) => (x ? "true" : "false");

/** As unidades: uma e várias. */
const TEMPO = {
  minutos: ["minuto", "minutos"], horas: ["hora", "horas"], dias: ["dia", "dias"], semanas: ["semana", "semanas"], meses: ["mês", "meses"], anos: ["ano", "anos"],
};
/** {n: 10, unit: "dias"} -> «10 dias»; {n: 1, unit: "meses"} -> «1 mês»; sem o número (a pessoa apagou), «… dias». */
export const quanto = (e) => `${String(e.n) === "" ? "…" : Number(e.n)} ${TEMPO[e.unit][Number(e.n) === 1 ? 0 : 1]}`;
/** O número escrito vale nessa unidade? max: até quanto vai cada uma ({dias: 365}). */
export const vale = (e, max, min = 1) => /^\d+$/.test(String(e.n)) && Number(e.n) >= min && Number(e.n) <= Number(max[e.unit] || 0);
/** «De 1 a 365 dias»: o que vale na unidade. */
export const faixa = (e, max, min = 1) => `De ${min} a ${max[e.unit]} ${TEMPO[e.unit][1]}`;

/** O botão Outro. seg: dentro de uma .seg (radiogroup); senão, um .pick da .chip-row. */
export const outroBotao = ({ on, dito = "", abre, seg = false }) =>
  seg
    ? html`<button type="button" class=${on ? "on" : ""} role="radio" aria-checked=${sim(on)} data-valor=${on && dito ? dito : nothing} @click=${abre}>${icon("pencil")}<span>Outro</span></button>`
    : html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${sim(on)} data-valor=${on && dito ? dito : nothing} @click=${abre}>${icon("pencil")}<span>Outro</span></button>`;

/**
 * A linha do Outro: «A cada [10] [dias|semanas|meses]». e: {n, unit} (n como a pessoa escreveu); max: as unidades, na ordem,
 * com o máximo de cada uma; antes: o texto antes do número; depois: o de depois da unidade, quando ela é uma só («45 dias
 * antes»); muda(e): o que ela mudou; sai: ao sair do número. Fora da faixa, o número fica com a borda vermelha e a faixa
 * aparece embaixo.
 */
export function outroLinha({ e, max, min = 1, antes = "", depois = "", rotulo, muda, sai = null }) {
  const unidades = Object.keys(max);
  const bom = vale(e, max, min);
  return html`<div class="time-row outro-row" data-do-outro>
      ${antes ? html`<span class="tl">${antes}</span>` : nothing}
      <input type="text" inputmode="numeric" maxlength="3" class="num-input" aria-label=${rotulo} aria-invalid=${sim(!bom)} .value=${String(e.n)} @input=${(ev) => muda({ ...e, n: soNumero(ev) })} @change=${() => sai && sai()} />
      ${unidades.length > 1
        ? html`<div class="seg compact" role="radiogroup" aria-label="Unidade">${unidades.map((u) => html`<button type="button" class=${e.unit === u ? "on" : ""} role="radio" aria-checked=${sim(e.unit === u)} @click=${() => muda({ ...e, unit: u })}>${icon(u === "minutos" || u === "horas" ? "clock" : "calendar")}<span>${u}</span></button>`)}</div>`
        : html`<span class="tl">${TEMPO[unidades[0]][Number(e.n) === 1 ? 0 : 1]}${depois ? ` ${depois}` : ""}</span>`}
    </div>
    ${bom ? nothing : html`<span class="field-hint outro-faixa" role="status">${icon("info")}<span>${faixa(e, max, min)}.</span></span>`}`;
}

const ESPERA = 700; // depois da última tecla, o número grava

/**
 * O Outro de uma configuração, que grava na hora. O que a pessoa escreve fica em host._outros[chave] até ela sair da tela
 * (outroSai, no _go) ou escolher uma das prontas (outroFecha); o que vale grava ao trocar a unidade, ao sair do número ou um
 * instante depois da última tecla; o que não vale fica na tela com a faixa embaixo, e nada se grava.
 *   pronta: o guardado é uma das opções prontas; atual: o guardado, em {n, unit}; inicio: com que ele abre, quando o guardado
 *   não dá um número (o Não), e aí já grava; base: o que grava() recebe de volta como estava ao abrir (o placar conta do
 *   começo do período de quando a pessoa abriu, e não do que um número pela metade deu)
 * Devolve {on, botao, linha}.
 */
export function outroNaHora(host, chave, { seg = false, pronta, atual, inicio = null, max, min = 1, antes = "", depois = "", rotulo, dito = quanto, base = null, grava }) {
  const meu = (host._outros || {})[chave];
  const on = !!meu || !pronta;
  const e = meu ? meu.e : atual;
  const guarda = (novo) => {
    const antigo = (host._outros || {})[chave];
    if (antigo) clearTimeout(antigo.t);
    const reg = { e: novo, base: antigo ? antigo.base : base, feito: antigo ? antigo.feito : atual ? quanto(atual) : "", t: 0 };
    reg.salva = () => {
      clearTimeout(reg.t);
      if (!vale(reg.e, max, min) || quanto(reg.e) === reg.feito) return;
      reg.feito = quanto(reg.e);
      grava({ n: Number(reg.e.n), unit: reg.e.unit }, reg.base);
    };
    host._outros = { ...host._outros, [chave]: reg };
    host.requestUpdate();
    return reg;
  };
  const muda = (novo) => {
    const reg = guarda(novo);
    if (novo.unit !== e.unit) reg.salva();
    else reg.t = setTimeout(reg.salva, ESPERA);
  };
  // com um número guardado, ele abre com esse, e nada muda até a pessoa escrever; sem (o Não), já grava o do começo
  const abre = () => {
    if (!on) guarda(atual || inicio).salva();
  };
  return {
    on,
    botao: outroBotao({ on, seg, abre, dito: on && vale(e, max, min) ? dito(e) : "" }),
    linha: on ? outroLinha({ e, max, min, antes, depois, rotulo, muda, sai: () => (host._outros || {})[chave] && host._outros[chave].salva() }) : nothing,
  };
}

/** Uma das prontas escolhida: o Outro fecha. */
export function outroFecha(host, chave) {
  const { [chave]: meu, ...resto } = host._outros || {};
  if (meu) clearTimeout(meu.t);
  host._outros = resto;
  host.requestUpdate();
}

/** A pessoa saiu da tela: o que ela acabou de escrever grava, e na volta cada Outro abre com o guardado. */
export function outroSai(host) {
  for (const reg of Object.values(host._outros || {})) reg.salva();
  host._outros = {};
}

// ---------------------------------------------------------------- o Outro de um período: De e Até

/** O fim acompanha o começo: nunca antes dele nem mais que max dias depois. */
export function ateDe(de, ate, max) {
  const teto = ymd(addDays(fromYmd(de), max));
  return !ate || ate < de ? de : ate > teto ? teto : ate;
}

/** «1 a 15 de dez», «23 dez a 5 jan»; com o ano, quando não é o de agora: «23 dez 2025 a 5 jan». */
export function datasTexto(de, ate, agora = new Date()) {
  const [a, b] = [fromYmd(de), fromYmd(ate)];
  const deste = (d) => d.getFullYear() === agora.getFullYear();
  return deste(a) && deste(b) ? periodLabel(a, addDays(b, 1)) : de === ate ? dateShort(a, agora) : `${dateShort(a, agora)} a ${dateShort(b, agora)}`;
}

/** O De e o Até embaixo dos períodos. max: até quantos dias depois do De vai o Até; limite: a frase, quando ele chegou lá. */
export function datasLinha({ de, ate, max, limite, semana = 1, bid, muda }) {
  const teto = ymd(addDays(fromYmd(de), max));
  return html`<div class="per-datas" data-do-outro>
      ${datePickField("De", de, (v) => v && muda({ de: v, ate: ateDe(v, ate, max) }), { kind: "nenhum", weekStart: semana, bid: `${bid}-de` })}
      ${datePickField("Até", ate, (v) => v && muda({ de, ate: v }), { kind: "nenhum", min: de, max: teto, weekStart: semana, bid: `${bid}-ate` })}
    </div>
    ${ate >= teto ? html`<span class="field-hint outro-faixa">${icon("info")}<span>${limite}</span></span>` : nothing}`;
}
