// 1.231.0 (CR-R48), Mais › Configurações › Dados: as cópias antigas de rotinas que ficaram no Google (lib/copias.js, no servidor). O
// cartão só aparece quando há alguma.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { plural, naoDeu } from "./util.js";
import { naoVeio, deNovo } from "./busca.js";
import { calLabel } from "./donos.js";
import { KIND_UI } from "./models.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;
const calDe = (chave) => chave.split("|")[0];
const br = (dia) => dia.split("-").reverse().join("/");

export const CopiasMixin = (Base) =>
  class extends Base {
    /** As que dão para tirar, e onde estão: num calendário do Google ou em outro que também só cria e apaga. */
    _copias() {
      const chaves = (this._ix().copias || []).filter((k) => (this._cal(calDe(k)) || {}).canDelete);
      const google = chaves.every((k) => ((this._entities || {})[calDe(k)] || {}).platform === "google");
      return { chaves, no: google ? "no Google" : "no calendário", do: google ? "do Google" : "do calendário" };
    }

    _cartaoCopias() {
      const c = this._copias();
      const n = c.chaves.length;
      if (!n) return nothing;
      return html`<div class="panel" id="copias">
        ${this._secHead("copy", `Limpeza ${c.do}`, `${n === 1 ? "1 cópia antiga de uma rotina" : `${n} cópias antigas de rotinas`} ${c.no}.`)}
        <div class="btn-row sec-actions">
          <button class="btn outline sm" @click=${() => this._openCopias()}>${icon("eye")}Ver as cópias</button>
          <button class="btn danger sm" @click=${() => this._confirmCopias()}>${icon("trash")}Tirar ${c.do}</button>
        </div>
      </div>`;
    }

    async _openCopias() {
      this._openSheet("copias", { list: null, error: null });
      const muda = (ch) => this._sheet === "copias" && this._setForm(ch);
      try {
        muda({ list: await this.api.copias() });
      } catch (err) {
        muda({ error: naoVeio(err, "CronologIA") });
      }
    }

    _renderCopias() {
      const f = this._form;
      const varios = new Set((f.list || []).map((x) => x.cal)).size > 1;
      return html`
        ${this._sheetHead("Cópias antigas", null, "copy")}
        ${f.error
          ? deNovo(f.error, () => this._openCopias())
          : f.list == null
            ? html`<div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>Carregando…</span></div>`
            : !f.list.length
              ? html`<p class="sheet-note top">Nenhuma cópia antiga.</p>`
              : html`<p class="sheet-note top">Ficaram ${this._copias().no} quando a rotina mudou de dia. O app já esconde todas.</p>
                <div class="data-list">
                  ${f.list.map((x) => html`<div class="data-item"><div><b>${icon(KIND_UI.rotina.icon, "lbl-ic")}${x.summary}</b><span>${br(x.dia)}${varios ? ` · ${calLabel(this, x.cal)}` : ""}</span></div></div>`)}
                </div>`}
      `;
    }

    _confirmCopias() {
      const c = this._copias();
      const n = c.chaves.length;
      this._openSheet("confirm", {
        title: `Tirar ${plural(n, "cópia", "cópias")} ${c.do}?`,
        text: "As rotinas de verdade e o que já foi feito ficam como estão.",
        label: `Tirar ${c.do}`,
        icon: "trash",
        danger: true,
        run: async () => {
          const aberta = this._destaJanela({ andando: "Tirando…" });
          try {
            const r = await this.api.tirarCopias(c.chaves);
            if (aberta()) await this._closeSheet();
            this._haptic(r.sairam ? "medium" : "warning");
            const sairam = plural(r.sairam, "cópia saiu", "cópias saíram");
            this._showToast(!r.faltam ? (r.sairam ? `${sairam} ${c.do}` : `As cópias já saíram ${c.do}`) : `${sairam} e ${plural(r.faltam, "falta", "faltam")}. ${r.erro}`);
          } catch (err) {
            if (aberta()) this._setForm({ andando: "" });
            this._showToast(naoDeu("Não consegui tirar", err));
          }
        },
      });
    }
  };
