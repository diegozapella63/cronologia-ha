// O «Vamos começar» da casa nova (igual no ResolvIA, no CronologIA e no MemorIA: tools/iguais.py; nos outros 5 apps, o mesmo
// cartão no código de cada um): uma frase, o passo certo e até três opções embaixo. Some quando o primeiro item entra. O
// <div> em volta do título deixa o cartão sem dobrar.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

/** botoes: [[ícone, nome, o que faz, classe do botão]]; o primeiro é o passo certo. */
export const comeco = (texto, botoes = []) => html`<div class="panel comeco"><div>
  <div class="mais-head"><span class="mais-ic" aria-hidden="true">${icon("flag")}</span><h2>Vamos começar</h2></div>
  <p class="panel-lead">${texto}</p>
  ${botoes.length
    ? html`<div class="comeco-acts">${botoes.map(([ic, nome, run, classe = "outline"]) => html`<button type="button" class="btn ${classe}" @click=${run}>${icon(ic)}${nome}</button>`)}</div>`
    : nothing}
</div></div>`;

export const comecoStyles = `
  .comeco .panel-lead { margin: 0 0 16px; }
  .comeco-acts { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding-bottom: 16px; }
  .comeco-acts > .btn { width: 100%; min-width: 0; margin: 0; }
  @media (min-width: 1000px) {
    .comeco-acts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .comeco-acts:not(.sc-linha) > :first-child:nth-last-child(odd) { grid-column: 1 / -1; }
  }
`;
