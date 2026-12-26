// 1.234.0 (a ideia RE-N04, a mesma do ResolvIA): Lembrar alguém, na ficha de uma rotina ou manutenção que falta: o botão abre
// as pessoas da casa por cima dela; o toque numa manda «Ana lembrou» ao celular dela, com Concluir e Mais tarde (o servidor:
// lib/lembrar.js).
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { colorVars, SEM_CONEXAO, semResposta } from "./util.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS["calendar-clock"])}</svg>`;
const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();
const junta = (nomes) => (nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}` : nomes[0]);

export const LembrarMixin = (Base) =>
  class extends Base {
    /** O botão, embaixo do Pular; it: {key, summary}. */
    _botaoLembrar(it) {
      return html`<button type="button" class="btn outline kind-act lembrar" @click=${() => this._abreLembrar(it)}>${icon("bell")}Lembrar alguém</button>`;
    }

    _abreLembrar(it) {
      this._openSubSheet("lembrar", { key: it.key, nome: it.summary, indo: "" });
      this._lePessoasDoLembrar();
    }

    async _lePessoasDoLembrar() {
      this._comCelular = undefined;
      this.requestUpdate();
      try {
        this._comCelular = await this.api.lembrarPessoas();
      } catch (err) {
        this._comCelular = null;
      }
      this.requestUpdate();
    }

    _renderLembrar() {
      const f = this._form;
      const todos = this._comCelular;
      const com = (todos || []).filter((p) => p.phone);
      const sem = (todos || []).filter((p) => !p.phone).map((p) => p.name);
      return html`${this._sheetHead("Lembrar alguém", null, "bell")}
        <p class="confirm-text">${f.nome}</p>
        <div class="field">
          ${todos === undefined
            ? html`<p class="field-hint">Procurando as pessoas da casa…</p>`
            : todos === null
              ? html`<p class="field-hint">Não consegui ver as pessoas da casa.</p><button type="button" class="btn outline" style="width:100%" @click=${() => this._lePessoasDoLembrar()}>${icon("rotate-ccw")}Tentar de novo</button>`
              : com.length
                ? html`<div class="who-grid" role="group" aria-label="Quem recebe o lembrete">${com.map(
                    (p) => html`<button type="button" class="who-btn" style=${colorVars(this._pColor(p.name), this._dark)} ?disabled=${!!f.indo} @click=${() => this._lembra(p)}><span class="avatar xl">${f.indo === p.id ? icon("loader-circle", "spin") : initial(p.name)}</span><b>${p.name}</b></button>`
                  )}</div>`
                : html`<p class="field-hint">${icon("info")}<span>${sem.length ? "Ninguém da casa tem o celular ligado no Home Assistant." : "Nenhuma pessoa da casa no Home Assistant."}</span></p>`}
          ${com.length && sem.length ? html`<p class="field-hint">${icon("info")}<span>Sem celular para ${junta(sem)}: ligue o celular à pessoa no Home Assistant.</span></p>` : nothing}
          ${f.falhou ? html`<p class="field-hint" role="alert">${icon("circle-alert")}<span>${f.falhou}</span></p>` : nothing}
        </div>`;
    }

    async _lembra(p) {
      const f = this._form;
      if (f.indo) return;
      this._haptic("light");
      this._setForm({ indo: p.id, falhou: "" });
      try {
        await this.api.lembrar(f.key, p.id);
        this._showToast(p.me ? "O lembrete foi para o seu celular." : `O lembrete foi para o celular de ${p.name}.`);
        if (this._sheet === "lembrar") this._fechar();
      } catch (err) {
        // o que o servidor diz já é a frase inteira («Beto recebeu este lembrete às 10:05…»)
        if (this._sheet === "lembrar") this._setForm({ indo: "", falhou: semResposta(err) ? SEM_CONEXAO : err.message });
      }
    }
  };
