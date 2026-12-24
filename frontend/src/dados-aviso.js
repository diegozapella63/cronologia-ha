// O que houve com o arquivo dos dados, contado na tela (igual no ResolvIA, no CronologIA e no MemorIA: tools/iguais.py; o
// servidor é o lib/dados-aviso.js): o cartão no alto do Agora e da aba Dados quando os dados não abriram, e a faixa
// vermelha em toda tela enquanto o que muda não fica guardado (o disco cheio).
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;
const p2 = (n) => String(n).padStart(2, "0");
/** 22/12/2026, 22:10 */
export const diaEHora = (iso) => {
  const d = new Date(iso);
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

export const DadosAvisoMixin = (Base) =>
  class extends Base {
    /** O que o servidor disse ({voltou, nao_abriu, falha}); nada (null, a cada conexão): tudo certo até ele dizer. */
    _dadosMudou(d) {
      if (!d && !this._dados) return;
      this._dados = d;
      this.requestUpdate();
    }

    /** Nenhuma versão abriu: o Exportar e o Criar backup guardariam uma casa vazia. */
    _dadosNaoAbriu() {
      return !!(this._dados && this._dados.nao_abriu);
    }

    /** Quem administra o Home Assistant: só ele importa, restaura e apaga tudo (o servidor confere). Cada app diz como sabe;
     *  sem saber, sim. */
    _administra() {
      return true;
    }

    /** A faixa do alto, em toda tela. */
    _dadosFaixa() {
      const d = this._dados || {};
      const texto = d.nao_abriu
        ? "O que você mudar agora não fica guardado: os dados não abriram."
        : d.falha === "cheio"
          ? "O disco do Home Assistant está cheio: o que você mudar agora não fica guardado. Apague backups antigos em Configurações › Sistema › Backups."
          : d.falha
            ? "Não consegui guardar o que mudou. Tento de novo sozinho."
            : "";
      return texto ? html`<div class="offline" role="alert">${icon("triangle-alert")}<span>${texto}</span></div>` : nothing;
    }

    /** O cartão do alto do Agora; sem nenhuma versão boa, também o da aba Dados (`aba`). Quem não administra lê quem pode
     *  restaurar, sem os botões que levam às cópias. */
    _dadosCard(aba = false) {
      const d = this._dados || {};
      const pode = this._administra();
      const cab = (texto) => this._secHead("triangle-alert", "Os dados não abriram", texto);
      if (d.nao_abriu)
        return html`<div class="panel dados-aviso">
          ${cab(`Não consegui abrir os dados guardados. Nada foi apagado. ${pode ? "Restaure um backup ou importe um arquivo." : "Quem administra o Home Assistant pode restaurar uma versão."}${aba ? " Até lá, o Exportar e o Criar backup ficam desligados, para não guardar uma casa vazia." : ""}`)}
          ${aba || !pode ? nothing : html`<div class="btn-row sec-actions"><button class="btn outline sm" @click=${() => this._openBackups()}>${icon("archive-restore")}Ver backups</button></div>`}
        </div>`;
      if (!d.voltou || aba) return nothing;
      return html`<div class="panel dados-aviso">
        ${cab(`O arquivo dos dados estragou. Voltei à versão de ${diaEHora(d.voltou)}. O que mudou depois dela se perdeu.`)}
        <div class="btn-row sec-actions ${pode ? "two" : ""}">
          <button class="btn outline sm" @click=${() => this._dadosEntendi()}>${icon("check")}Entendi</button>
          ${pode ? html`<button class="btn outline sm" @click=${() => this._openVersions()}>${icon("archive-restore")}Ver versões</button>` : nothing}
        </div>
      </div>`;
    }

    _dadosEntendido() {
      return this.api.dadosEntendi();
    }

    /** O recado sai para a casa toda: o servidor diz às telas abertas (também a esta). */
    async _dadosEntendi() {
      try {
        await this._dadosEntendido();
      } catch (err) {
        this._showToast(err.message);
      }
    }
  };

/* O cartão usa as medidas dos botões da aba Dados: 50 px, a largura do cartão no celular (dois dividem a linha) e 280 px à
   direita no computador. */
export const dadosAvisoStyles = `
  .dados-aviso .mais-ic { background: var(--rv-late-soft); color: var(--rv-late); }
  .dados-aviso .sec-actions { display: grid; grid-template-columns: 1fr; gap: 8px; }
  .dados-aviso .sec-actions.two { grid-template-columns: 1fr 1fr; }
  .dados-aviso .sec-actions .btn { width: 100%; min-width: 0; min-height: 50px; padding: 0 10px; font-size: 15px; justify-content: center; }
  @media (min-width: 1000px) {
    .dados-aviso .sec-actions { grid-template-columns: 280px; justify-content: end; }
    .dados-aviso .sec-actions.two { grid-template-columns: 280px 280px; }
    .cfg-pares .dados-aviso { grid-column: 1 / -1; } /* na aba Dados, a largura toda: é sobre os cartões de baixo */
  }
`;
