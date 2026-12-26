// 1.237.0 (CR-N04): o tempo na agenda: a chuva e a temperatura na hora de cada compromisso (a linha, o cartão do Agora e a ficha), a
// faixa do aviso de tempestade no alto do Agora e o cartão Tempo das Integrações. A conta é a do servidor (lib/tempo-evento.js).
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { REGIOES, linkDoAviso, nomeDoAviso, quandoAviso, ufDe } from "../../cronologia/rootfs/app/lib/inmet.js";
import { pelaInternet, tempoDoEvento, tempoTexto } from "../../cronologia/rootfs/app/lib/tempo-evento.js";
import { TEMPO_IC } from "./painel.js";
import { ymd } from "./util.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

export const TempoMixin = (Base) =>
  class extends Base {
    /** O tempo na hora de um compromisso; null: desligado, sem previsão, de outro tipo, pela internet ou com ninguém em casa. */
    _tempoDe(e) {
      const t = this._ix().tempo;
      if (!t || !t.horas || this._app("tempo_on", false) !== true || e.kind || e.todo || e.gerencia || e.odisseia || pelaInternet(e.location)) return null;
      const fora = this._away();
      const dia = ymd(e.start);
      if (fora && dia >= fora.from && dia <= fora.to) return null;
      return tempoDoEvento(t, e.allDay ? { start: dia, end: ymd(e.end) } : e, this._now);
    }

    /** «Chuva às 16h · 24°», para as linhas que juntam tudo num texto. O de dia todo (um feriado, um aniversário) só tem na ficha. */
    _tempoTexto(e) {
      return e.allDay ? "" : tempoTexto(this._tempoDe(e));
    }

    /** O mesmo, com o ícone; antes: o que separa do que vem antes. */
    _renderTempo(e, antes = "") {
      const t = e.allDay ? null : this._tempoDe(e);
      const texto = tempoTexto(t);
      return texto ? html`${antes}<span class="ev-tempo ${t.chove ? "chove" : ""}">${icon(TEMPO_IC[t.como] || (t.chove ? "cloud-rain" : "cloud"))}${texto}</span>` : "";
    }

    /** Na ficha, com a chance quando o serviço de tempo diz. */
    _renderTempoFato(e) {
      const t = this._tempoDe(e);
      const texto = tempoTexto(t);
      return texto ? html`<div class="fact">${icon(TEMPO_IC[t.como] || (t.chove ? "cloud-rain" : "cloud"))}<span>${texto}${t.chance ? ` · ${Math.round(t.chance)}% de chance${t.chove ? "" : " de chuva"}` : ""}</span></div>` : nothing;
    }

    /** No alto do Agora: o Perigo e o Grande Perigo do INMET, até acabar. */
    _renderTempoAvisos() {
      const lista = (this._ix().tempo || {}).avisos || [];
      return lista
        .filter((a) => a.fim > this._now)
        .map(
          (a) => html`<details class="aviso-det tempo-aviso ${a.grau > 2 ? "grave" : ""}">
            <summary>${icon("cloud-lightning")}<span class="av-t">${nomeDoAviso(a)}<small>${quandoAviso(a, this._now)}</small></span>${icon("chevron-down", "av-ch")}</summary>
            <div class="av-corpo"><p>${a.texto}</p><a class="site" href=${linkDoAviso(a)} target="_blank" rel="noopener noreferrer">Ver no INMET</a></div>
          </details>`,
        );
    }

    /** Configurações › Integrações › Tempo. */
    _renderTempoPanel() {
      const t = this._ix().tempo || {};
      const regiao = this._app("inmet", "") || "";
      const uf = this._tempoUf == null ? ufDe(regiao) : this._tempoUf;
      const chave = (id, nome, frase) => {
        const on = this._app(id, false) === true;
        return html`<div class="row switch-row">
          <div class="grow"><div class="label">${nome}</div><div class="hint">${frase}</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(ev) => this._saveAppPrefs({ [id]: ev.target.checked ? true : null })} aria-label=${nome} /><span class="track"></span></label>
        </div>`;
      };
      const poe = (r) => {
        if (r !== regiao) this._saveAppPrefs({ inmet: r || null });
      };
      const estado = (sigla) => {
        const [, so, outra] = REGIOES[sigla] || [];
        this._tempoUf = so ? sigla : "";
        poe(so && !outra ? so : ""); // o Distrito Federal tem uma região só
        this.requestUpdate();
      };
      return html`<div class="panel" id="tempo">
        ${this._secHead("cloud-rain", "Tempo", "A chuva na sua agenda e os avisos de tempestade.")}
        ${t.tem
          ? html`${chave("tempo_on", "Mostrar o tempo nos compromissos", "A chuva e a temperatura na hora de cada um.")}
              ${chave("chuva_vespera", "Avisar na véspera se vai chover", "Às 18h, no celular de quem tem o compromisso.")}`
          : html`<div class="field-hint">${icon("info")}<span>Para ver a chuva nos compromissos, adicione uma previsão do tempo no Home Assistant, em Configurações › Dispositivos e serviços.</span></div>`}
        <div class="field">
          <span class="flabel">Avisos de tempestade</span>
          <select class="select" aria-label="Estado" @change=${(ev) => estado(ev.target.value)}>
            <option value="" ?selected=${!uf}>Desligados</option>
            ${Object.entries(REGIOES).map(([sigla, [nome]]) => html`<option value=${sigla} ?selected=${sigla === uf}>${nome}</option>`)}
          </select>
        </div>
        ${uf
          ? html`<div class="field">
              <span class="flabel">Região</span>
              <select class="select" aria-label="Região" @change=${(ev) => poe(ev.target.value)}>
                ${regiao ? nothing : html`<option value="" selected>Escolha a região</option>`}
                ${REGIOES[uf].slice(1).map((r) => html`<option value=${r} ?selected=${r === regiao}>${r}</option>`)}
              </select>
              ${regiao ? html`<div class="field-hint">${icon("info")}<span>${t.mudo ? "O INMET não está respondendo. O app tenta de novo sozinho." : "Perigo e Grande Perigo chegam no celular de todos da casa. Fonte: INMET."}</span></div>` : nothing}
            </div>`
          : nothing}
      </div>`;
    }
  };
