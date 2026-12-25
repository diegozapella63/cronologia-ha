// 1.231.0 (CR-R43), Mais › Configurações › Dados › Apagados, com os nomes e o desenho do ResolvIA e do MemorIA: o que a pessoa
// apagou pelo app nos últimos 30 dias (lib/apagados.js, no servidor), e o Trazer de volta, que é também o Desfazer do aviso de quem
// apagou. O calendário que não existe mais: a pessoa escolhe outro na própria janela.
import { html, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { plural, clip, naoDeu } from "./util.js";
import { naoVeio, deNovo } from "./busca.js";
import { calOpcoes, corCal, noCal } from "./donos.js";
import { quando, porque, dia } from "./datapanel.js";
import { KIND_UI } from "./models.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

/** O que era: «Rotina · todo dia às 20:00», «Rotina · só 25/12/2026 às 20:00», «Conta · todo mês, desde 10/01/2027». */
export const oQueEra = (x) => `${KIND_UI[x.tipo].label} · ${x.escopo === "vez" ? "só " : ""}${quando(x, x.escopo === "proximos")}`;
/** «apagada em 20/12». */
const saiuEm = (x) => `${["evento", "remedio"].includes(x.tipo) ? "apagado" : "apagada"} em ${dia(new Date(x.em)).slice(0, 5)}`;

export const ApagadosMixin = (Base) =>
  class extends Base {
    async _openApagados() {
      this._openSheet("apagados", { list: null, error: null });
      await this._lerApagados();
    }

    async _lerApagados() {
      const muda = (ch) => this._sheet === "apagados" && this._setForm(ch);
      try {
        muda({ list: await this.api.apagados(), error: null });
      } catch (err) {
        muda({ error: naoVeio(err, "CronologIA") });
      }
    }

    /** O Desfazer do aviso de quem apagou; ids: os do servidor (sem nenhum, ele não guardou). */
    _desfazApagar(ids) {
      const quais = (ids || []).filter(Boolean);
      return quais.length ? { label: "Desfazer", run: () => this._trazDeVolta(quais) } : null;
    }

    /** cal: outro calendário, quando o de antes não existe mais. */
    async _trazDeVolta(ids, cal = "") {
      const aberta = () => this._sheet === "apagados";
      if (aberta() && this._form.busy) return;
      if (aberta()) this._setForm({ busy: ids[0] });
      let texto;
      try {
        const r = await this.api.trazDeVolta(ids, cal);
        for (const c of r.cals) this._store.refresh(c);
        const n = r.voltaram;
        const onde = r.cals.length === 1 ? ` ${noCal(this, this._cal(r.cals[0]) || { name: r.calendario }, 28)}` : "";
        const foi = r.haviam === n ? (n > 1 ? "Já estavam" : "Já estava") : n > 1 ? `${n} de volta` : "De volta";
        const [falha] = r.falhas;
        this._haptic(n ? "success" : "warning");
        texto = !n ? falha.erro : `${foi}${onde}${falha ? `, menos ${r.falhas.length === 1 ? `“${clip(falha.nome, 28)}”` : plural(r.falhas.length, "item", "itens")}: ${falha.erro}` : ""}${r.faltou.map((x) => `. ${porque(x)}`).join("")}`;
        if (aberta() && n) this._setForm({ escolhe: null });
      } catch (err) {
        texto = naoDeu("Não consegui trazer de volta", err);
      }
      if (aberta()) this._setForm({ busy: "" });
      this._showToast(texto);
      if (aberta()) await this._lerApagados();
    }

    /** O calendário de antes não existe mais, ou não deixa criar: em qual ele volta. */
    _escolheOnde(x) {
      if (!this._writable().length) return this._openSheet("nocal", {});
      this._setForm({ escolhe: x, cal: this._defaultCal() });
    }

    _renderApagados() {
      const f = this._form;
      if (f.escolhe) return this._renderEscolheOnde(f);
      return html`
        ${this._sheetHead("Apagados", null, "rotate-ccw")}
        ${f.error
          ? deNovo(f.error, () => this._openApagados())
          : f.list == null
            ? html`<div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>Carregando…</span></div>`
            : !f.list.length
              ? html`<p class="sheet-note top">Nada apagado nos últimos 30 dias.</p>`
              : html`<div class="data-list apagados">
                  ${f.list.map(
                    (x) => html`<div class="data-item">
                      <div><b>${icon(KIND_UI[x.tipo].icon, "lbl-ic")}${x.summary}</b><span>${oQueEra(x)} · ${saiuEm(x)}</span></div>
                      <button class="btn outline sm" aria-label="Trazer de volta: ${x.summary}" ?disabled=${!!f.busy} @click=${() => (x.sem ? this._escolheOnde(x) : this._trazDeVolta([x.id]))}>${icon("rotate-ccw")}${f.busy === x.id ? "Trazendo…" : "Trazer de volta"}</button>
                    </div>`,
                  )}
                </div>`}
      `;
    }

    _renderEscolheOnde(f) {
      const x = f.escolhe;
      const op = calOpcoes(this, this._writable());
      return html`
        ${this._sheetHead("Trazer de volta", () => this._setForm({ escolhe: null }), "rotate-ccw")}
        <p class="sheet-note top">O calendário ${x.calendario} não está mais aqui. Escolha outro para “${clip(x.summary, 40)}”.</p>
        <div class="field">
          <span class="flabel">${op.pessoas ? "De quem" : "Calendário"}</span>
          <div class="chip-row">${op.lista.map(({ c, label }) => html`<button class="pick list ${f.cal === c.id ? "on" : ""}" style=${corCal(this, c)} @click=${() => this._setForm({ cal: c.id })}><span class="dot"></span><span>${label}</span></button>`)}</div>
        </div>
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${!f.cal || !!f.busy} @click=${() => this._trazDeVolta([x.id], f.cal)}>${icon("rotate-ccw")}${f.busy ? "Trazendo…" : "Trazer de volta"}</button>
        </div>
      `;
    }

    /** O cartão da aba Dados. */
    _cartaoApagados() {
      return html`<div class="panel" id="apagados">
        ${this._secHead("rotate-ccw", "Apagados", "Os itens apagados ficam aqui por 30 dias.")}
        <div class="btn-row sec-actions"><button class="btn outline sm" @click=${() => this._openApagados()}>${icon("rotate-ccw")}Ver apagados</button></div>
      </div>`;
    }
  };
