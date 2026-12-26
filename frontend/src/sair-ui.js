// 1.238.0 (CR-N02): a Hora de sair: a escolha embaixo do Local na janela de um compromisso (fica nos dados do app, como o Avisar
// antes: lib/hora-de-sair.js), o lugar que o Google achou, a linha da ficha e o cartão das Integrações.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { antesDe, antesMin, tempoAntes } from "../../cronologia/rootfs/app/lib/avisar.js";
import { CHEGAR_MAX, CHEGAR_PRONTAS, chegarTexto, cleanChegar, podeSair } from "../../cronologia/rootfs/app/lib/sair.js";
import { outroBotao, outroLinha, faixa } from "./outro.js";
import { hm } from "./util.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;
const doOutro = (o) => cleanChegar(antesMin(o));

export const SairMixin = (Base) =>
  class extends Base {
    /** Ligada nas Integrações, e com o EconomIA dando o trânsito. */
    _sairOn() {
      return this._app("sair_on", false) === true && !!(this._ix().sair || {}).tem;
    }

    /** Quanto antes chegar, em minutos; null: sem aviso. O só deste dia vale mais que o da série. */
    _sairDe(e) {
      const de = (this._ix().sair || {}).de || {};
      if (!e || !e.uid || e.kind) return null;
      const min = de[e.key] === undefined ? de[`${e.cal}|${e.uid}`] : de[e.key];
      return min == null || min < 0 ? null : min;
    }

    /** O da janela para o Salvar: {sair: os minutos, ou null}; {}: nada mudou. Sem lugar para ir, o aviso sai. */
    _sairDoForm(f) {
      if (!this._sairOn()) return {};
      const min = f.sairOutro ? doOutro(f.sairOutro) : f.sair;
      const vai = podeSair(f);
      if (vai && f.sairOutro && min == null) throw new Error(`Avisar a hora de sair: ${faixa(f.sairOutro, CHEGAR_MAX).toLowerCase()}`);
      const [v, era] = [vai ? min : null, f.mode === "edit" ? f.sairEra : null].map((x) => (x == null ? null : x));
      return v === era ? {} : { sair: v };
    }

    /** O lugar que o Google acha para o que está escrito no Local: uma pergunta para cada texto. */
    async _sairProcura(local) {
      const k = String(local || "").trim();
      this._sairLugares = this._sairLugares || new Map();
      if (!k || this._sairLugares.has(k)) return;
      this._sairLugares.set(k, { busca: true });
      this.requestUpdate();
      try {
        this._sairLugares.set(k, await this.api.lugarDoLocal(k));
      } catch (err) {
        this._sairLugares.set(k, { erro: err.message || "O Google não respondeu." });
        setTimeout(() => this._sairLugares.delete(k), 30000); // o mesmo Local pode perguntar de novo
      }
      this.requestUpdate();
    }

    /** Saiu do Local com o aviso escolhido: o Google acha o lugar novo. */
    _sairMudouLocal() {
      const f = this._form || {};
      if (this._sairOn() && podeSair(f) && (f.sair != null || f.sairOutro)) this._sairProcura(f.location);
    }

    _renderHoraSair(f) {
      if (!this._sairOn() || !podeSair(f)) return nothing;
      const outro = f.sairOutro || (f.sair == null || CHEGAR_PRONTAS.some(([m]) => m === f.sair) ? null : antesDe(f.sair));
      const dito = outro ? doOutro(outro) : f.sair;
      const muda = (o) => {
        this._setForm(o);
        if (o.sair != null || o.sairOutro) this._sairProcura(f.location);
      };
      const bt = (min, nome, ic) => {
        const on = !outro && (f.sair == null ? null : f.sair) === min;
        return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => muda({ sair: min, sairOutro: null })}>${icon(ic)}<span>${nome}</span></button>`;
      };
      const lugar = (this._sairLugares || new Map()).get(String(f.location).trim());
      return html`<div class="field" data-f="sair">
        <span class="flabel">Avisar a hora de sair, para chegar<span class="fl-val">· ${dito == null ? (outro ? "Outro" : "Não") : dito ? chegarTexto(dito) : "Na hora"}</span></span>
        <div class="chip-row cinco">
          ${bt(null, "Não", "x")}${CHEGAR_PRONTAS.map(([m, nome]) => bt(m, nome, "car"))}
          ${outroBotao({ on: !!outro, dito: outro && dito != null ? `${tempoAntes(dito)} antes` : "", abre: () => !outro && muda({ sairOutro: antesDe(f.sair || 30) }) })}
        </div>
        ${outro ? outroLinha({ e: outro, max: CHEGAR_MAX, depois: "antes", rotulo: "Quanto antes chegar", muda: (e) => this._setForm({ sairOutro: e }) }) : nothing}
        ${dito == null && !outro ? nothing : html`<div class="field-hint" data-lugar>${icon(lugar && lugar.erro ? "info" : "map-pin")}<span>${!lugar ? "O app acha o lugar pelo Local." : lugar.busca ? "Procurando o lugar…" : lugar.erro || [lugar.lugar, lugar.endereco].filter(Boolean).join(" · ")}</span></div>
              <div class="field-hint">${icon("bell")}<span>${this._avisarQuem({ cal: f.cal })}</span></div>`}
      </div>`;
    }

    /** Na ficha: «Saia às 14:10 · 35 minutos de carro» ou, antes de saber, «Avisa a hora de sair, para chegar na hora». */
    _renderSairFato(e) {
      const min = this._sairOn() && !e.allDay ? this._sairDe(e) : null;
      if (min == null || !podeSair(e)) return nothing;
      const a = ((this._ix().sair || {}).agora || {})[e.key];
      return html`<div class="fact">${icon("car")}<span>${a && a.sai > this._now ? `Saia às ${hm(new Date(a.sai))} · ${tempoAntes(a.min)} de carro` : `Avisa a hora de sair, para chegar ${chegarTexto(min)}`}</span></div>`;
    }

    /** Configurações › Integrações › Hora de sair. */
    _renderSairPanel() {
      const on = this._app("sair_on", false) === true;
      return html`<div class="panel" id="sair">
        ${this._secHead("car", "Hora de sair", "O celular avisa quando sair de casa, com o trânsito.")}
        ${(this._ix().sair || {}).tem
          ? html`<div class="row switch-row">
              <div class="grow"><div class="label">Avisar a hora de sair</div><div class="hint">Você escolhe em cada compromisso com Local.</div></div>
              <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(ev) => this._saveAppPrefs({ sair_on: ev.target.checked ? true : null })} aria-label="Avisar a hora de sair" /><span class="track"></span></label>
            </div>`
          : html`<div class="field-hint">${icon("info")}<span>O trânsito vem do EconomIA. Lá, ligue Mais › Configurações › Integrações › Mais fontes de preço › Google Places › Hora de sair do CronologIA.</span></div>`}
      </div>`;
    }
  };
