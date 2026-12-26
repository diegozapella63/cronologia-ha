// 1.236.0 (CR-N06): a Etiqueta de encostar no Opções da rotina e do remédio: Ler agora, encostar o celular na etiqueta, e daí em
// diante cada toque marca Feito em nome de quem encostou (lib/etiquetas.js). No Editar ela vale na hora, como os Anexos; no
// Adicionar, vai junto ao salvar.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { LER_MS, etiquetaDo } from "../../cronologia/rootfs/app/lib/etiqueta.js";
import { naoDeu } from "./util.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

export const EtiquetaMixin = (Base) =>
  class extends Base {
    /** A etiqueta do item da janela; "" sem nenhuma. */
    _etiquetaDe(f) {
      if (f.mode !== "edit") return f.etiqueta || "";
      return (this._ix().etiquetas || {})[etiquetaDo(f.raw)] || "";
    }

    _renderEtiqueta(f) {
      const lendo = this._etq && this._etq.form === f.uid + f.kind;
      const tem = this._etiquetaDe(f);
      const hint = lendo
        ? "Encoste o celular na etiqueta. Etiqueta nova? Grave antes nas Tags do Home Assistant."
        : tem
          ? `Encostar o celular marca ${f.kind === "remedio" ? "a dose" : "Feito"} em nome de quem encostou.`
          : `Encoste o celular numa etiqueta NFC para marcar ${f.kind === "remedio" ? "a dose" : "Feito"}.`;
      return html`<div class="row" data-etiqueta>
        <div class="grow"><div class="label">Etiqueta de encostar</div><div class="hint" role="status">${hint}</div></div>
        ${lendo
          ? html`<button type="button" class="btn outline sm" @click=${() => this._etiquetaPara()}>${icon("x")}<span>Cancelar</span></button>`
          : tem
            ? html`<button type="button" class="btn outline sm" @click=${() => this._etiquetaMuda(f, "")}>${icon("x")}<span>Tirar</span></button>`
            : html`<button type="button" class="btn outline sm" @click=${() => this._etiquetaLe(f)}>${icon("nfc")}<span>Ler agora</span></button>`}
      </div>`;
    }

    /** O Ler agora: espera a etiqueta. O celular que lê pode perder a conexão por um instante: o mesmo pedido continua. */
    async _etiquetaLe(f) {
      const minha = (this._etq = { form: f.uid + f.kind, pedido: Math.random().toString(36).slice(2).padEnd(8, "0"), ate: Date.now() + LER_MS });
      this.requestUpdate();
      let r = null;
      let falha = null;
      while (this._etq === minha && !r) {
        try {
          r = await this.api.lerEtiqueta(minha.pedido);
        } catch (err) {
          if (Date.now() >= minha.ate) {
            falha = err;
            break;
          }
          await new Promise((ok) => setTimeout(ok, 1000));
        }
      }
      if (this._etq !== minha) return;
      this._etq = null;
      this.requestUpdate();
      if (falha) return this._showToast(naoDeu("Não consegui ler a etiqueta", falha));
      if (!r.tag) return this._showToast("Nenhuma etiqueta encostada em 1 minuto");
      await this._etiquetaMuda(this._form, r.tag, r.de);
    }

    _etiquetaPara() {
      const l = this._etq;
      this._etq = null;
      this.requestUpdate();
      if (l) this.api.pararEtiqueta(l.pedido).catch(() => {});
    }

    /** Liga ("" tira) a etiqueta; de: o item que a usava. */
    async _etiquetaMuda(f, tag, de = "") {
      const era = this._etiquetaDe(f);
      const nome = f.mode === "edit" ? f.raw.summary : "";
      if (f.mode !== "edit") this._setForm({ etiqueta: tag });
      else {
        try {
          await this.api.guardarEtiqueta(f.origCal, f.uid, tag);
        } catch (err) {
          return this._showToast(naoDeu("Não consegui guardar a etiqueta", err));
        }
      }
      const volta = () => this.api.guardarEtiqueta(f.origCal, f.uid, era).catch((err) => this._showToast(naoDeu("Não consegui ligar de novo", err)));
      const frase = !tag ? "Etiqueta tirada" : de && de !== nome ? `Etiqueta ligada; antes era de ${de}` : "Etiqueta ligada";
      this._showToast(frase, f.mode === "edit" && !tag ? { label: "Desfazer", run: volta } : undefined);
    }
  };
