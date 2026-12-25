// 1.232.0 (CR-R49), «A noite»: quanto cada pessoa da casa dormiu, do Google Health do Home Assistant (as contas estão no
// lib/sono.js). No Agora, um cartão com uma linha por pessoa; o toque abre a ficha, com o que o aparelho mediu. Em Configurações ›
// Integrações, o cartão Google Health: a chave, desligada de início, e o aparelho de cada pessoa, que pode não mostrar a noite
// dela. Só os números: nada de conselho. Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { corPessoa } from "./donos.js";
import { durationLabel, plural } from "./util.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.moon)}</svg>`;

const dura = (min) => durationLabel(min * 60000);
const num = (n) => n.toLocaleString("pt-BR");

/** «das 23:10 às 06:45»; sem a hora de dormir, «até as 06:45». */
export const noiteHoras = (n) => (n.inicio ? `das ${n.inicio} às ${n.fim}` : `até as ${n.fim}`);

// o que a ficha mostra, na ordem: o campo da noite, o ícone, o nome e o texto do valor; o que o aparelho não mediu não aparece
const MEDIDAS = [
  ["dormiu", "moon", "Dormiu", dura],
  ["profundo", "layers", "Sono profundo", dura],
  ["leve", "layers", "Sono leve", dura],
  ["rem", "layers", "Sono REM", dura],
  ["acordado", "eye", "Sem dormir", dura],
  ["cama", "clock", "Na cama", dura],
  ["batimentos", "heart", "Batimentos em repouso", (n) => `${num(n)} por minuto`],
  ["variacao", "activity", "Variação dos batimentos", (n) => `${num(n)} ms`],
  ["oxigenio", "droplet", "Oxigênio no sangue", (n) => `${num(n)}%`],
  ["respiracao", "wind", "Respiração", (n) => `${num(n)} por minuto`],
];
/** O que há para mostrar da noite de uma pessoa: [[ícone, nome, valor]]. */
export const noiteMedidas = (n) => MEDIDAS.filter(([k]) => n[k] != null).map(([k, ic, nome, txt]) => [ic, nome, txt(n[k])]);

export const SonoMixin = (Base) =>
  class extends Base {
    _sono() {
      return this._ix().sono || {};
    }
    _sonoOn() {
      return this._app("sono_on", false) === true;
    }

    /** Agora › A noite: a de hoje, de quem tem; sem nenhuma, sem cartão. */
    _renderNoite() {
      const s = this._sono();
      const lista = s.ligado ? s.noites || [] : [];
      if (!lista.length) return nothing;
      return html`<div class="panel noites" id="noite">
        ${this._panelHead("moon", "accent", "A noite")}
        ${lista.map((n) => html`<button class="bill gav" @click=${() => this._openSheet("noite", { quem: n.quem })}>
          <span class="avatar pc" style=${corPessoa(this, n.quem)} aria-hidden="true">${n.quem.trim().charAt(0).toUpperCase()}</span>
          <span class="bill-tx"><b>${n.quem} dormiu ${dura(n.dormiu)}</b><small>${noiteHoras(n).replace(/^./, (c) => c.toUpperCase())}</small></span>
          ${icon("chevron-right", "gav-chev")}
        </button>`)}
      </div>`;
    }

    /** A ficha: o que o aparelho mediu na noite de hoje. A noite que saiu (outro dia, ou o aparelho trocado) fecha a janela. */
    _renderNoiteSheet() {
      const { quem } = this._form;
      const n = (this._sono().noites || []).find((x) => x.quem === quem);
      return html`
        ${this._fichaHead("moon", `A noite de ${quem}`, n ? html`Google Health · <b>${noiteHoras(n)}</b>` : "Google Health")}
        ${n
          ? html`<div class="ev-facts">${noiteMedidas(n).map(([ic, nome, valor]) => html`<div class="fact">${icon(ic)}<span>${nome}: <b>${valor}</b></span></div>`)}</div>`
          : html`<p class="sheet-note">${icon("info")} Nada da noite de hoje.</p>`}`;
    }

    /** Integrações › Google Health: só aparece quando o Home Assistant tem a integração (ou enquanto a chave está ligada). */
    _renderSonoPanel() {
      const on = this._sonoOn();
      const s = this._sono();
      if (!on && !s.tem) return nothing;
      const escolhe = (quem, v) => this._saveAppPrefs({ sono_de: { ...(this._app("sono_de", null) || {}), [quem]: v } });
      const botao = (p, v, ic, nome) => {
        const este = v ? p.aparelho === v : !p.aparelho;
        return html`<button type="button" class="pick ${este ? "on" : ""}" aria-pressed=${este ? "true" : "false"} @click=${() => escolhe(p.quem, v)}>${icon(ic)}<span>${nome}</span></button>`;
      };
      const n = (s.noites || []).length;
      return html`<div class="panel" id="google-health">
        ${this._secHead("moon", "Google Health")}
        <div class="row switch-row integ-switch">
          <div class="grow"><div class="label">A noite no Agora</div><div class="hint" style="white-space:normal">Quanto cada pessoa da casa dormiu.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ sono_on: e.target.checked ? true : null })} aria-label="Mostrar no Agora quanto cada pessoa dormiu" /><span class="track"></span></label>
        </div>
        ${on && s.ligado
          ? html`<div class="sub-op"><div class="sub-box"><div class="ai-state ${s.tem ? "ok" : "off"}"><span class="dot"></span><div>
              <b>${s.tem ? "Conectado ao Google Health" : "Google Health não encontrado"}</b>
              <span>${!s.tem ? "Configure a integração Google Health no Home Assistant." : n ? `${plural(n, "noite", "noites")} de hoje no Agora.` : "Nada da noite de hoje."}</span>
            </div></div></div></div>
            ${s.tem ? html`<div class="sub-op"><div class="sub-box sono-de">${(s.pessoas || []).map((p) => html`<div class="field">
              <span class="flabel">${icon("user-round", "lbl-ic")}${p.quem}</span>
              <div class="chip-row grid" role="group" aria-label="Google Health de ${p.quem}">
                ${(s.aparelhos || []).map((a) => botao(p, a.id, "heart", a.nome))}
                ${botao(p, false, "eye-off", "Não mostrar")}
              </div>
            </div>`)}</div></div>` : nothing}`
          : nothing}
      </div>`;
    }
  };
