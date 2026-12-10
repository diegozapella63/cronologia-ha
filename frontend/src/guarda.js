// Mudanças sem salvar (o PADROES.md; o dono: "se eu altero algo e clico em fechar ou voltar, deve perguntar se quero mesmo
// descartar sem salvar ou salvar as alterações"): numa janela com Salvar, o que estava no formulário ao abrir fica guardado
// (_guardaAbriu); mudou e a pessoa toca no X, no Cancelar, fora da janela (_fechar) ou no Voltar (_guardaPop), aparece a
// pergunta «Salvar as mudanças?», com Descartar e Salvar. Tocar fora da pergunta continua editando; o Voltar de novo fecha
// sem salvar (o dono: "O voltar deve fechar a tela").
// O Voltar já tirou a entrada da janela quando o app fica sabendo: o app volta para ela com o history.forward(), que não
// cria entrada nova (uma entrada posta sem um toque o Chrome pula, e o Voltar seguinte sairia do app).
// Arquivo igual nos três apps em Lit (tools/iguais.py). Quem usa tem o _sheet, o _form, o _closeSheet() e diz, em
// _guardaSalvar(sheet), o que salva cada janela guardada (o nome do método), ou nada para as outras.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.star || "")}</svg>`;

// o que é só da tela (uma busca dentro da janela, o mostrar mais, o carregando, o erro) não conta como mudança
const SO_DA_TELA = /(Q|More|Adding|Busy|Open|Shut)$|^(busy|err|erro|step|rec|shut|aberto|loading)$/;

export const guardaStyles = `
  .sair-fundo { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, .45); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .sair-caixa { width: 100%; max-width: 420px; box-sizing: border-box; background: var(--rv-surface, var(--rv-bg)); color: var(--rv-text); border-radius: 22px; padding: 20px 18px 18px; box-shadow: 0 20px 60px rgba(0, 0, 0, .4); }
  .sair-caixa .sair-cab { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .sair-caixa .sair-cab .ic { flex: none; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--rv-accent-soft); color: var(--rv-accent-ink); }
  .sair-caixa .sair-cab .ic .i { width: 20px; height: 20px; }
  .sair-caixa h2 { margin: 0; font-family: var(--rv-display); font-size: 23px; font-weight: 700; line-height: 1.1; }
  .sair-caixa p { margin: 0 0 16px; color: var(--rv-muted); }
  .sair-caixa .sair-bts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .sair-caixa .sair-bts button { height: 50px; border-radius: 12px; font: inherit; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; }
  .sair-caixa .sair-bts .i { width: 18px; height: 18px; }
  .sair-caixa .sair-descartar { background: transparent; border: 1.5px solid color-mix(in srgb, var(--rv-late) 55%, transparent); color: var(--rv-late); }
  .sair-caixa .sair-salvar { background: var(--acao, #1a7f37); border: 0; color: #fff; }
`;

const sinal = (f, chaves) => JSON.stringify(chaves.map((k) => (f ? f[k] : undefined)));

export const GuardaMixin = (Base) =>
  class extends Base {
    /** Ao abrir uma janela: guarda o que estava no formulário (só as janelas com Salvar). */
    _guardaAbriu() {
      const f = this._form;
      if (!this._sheet || !f || !this._guardaSalvar(this._sheet)) {
        this._guarda = null;
        return;
      }
      const chaves = Object.keys(f).filter((k) => !SO_DA_TELA.test(k));
      this._guarda = { sheet: this._sheet, chaves, sinal: sinal(f, chaves) };
      this._sair = false;
    }

    /** Mudou algo na janela aberta desde que ela abriu. */
    _mudou() {
      const g = this._guarda;
      return !!(g && this._sheet === g.sheet && this._form && sinal(this._form, g.chaves) !== g.sinal);
    }

    /** O X, o Cancelar e o toque fora da janela: com mudança, a pergunta; sem, fecha. */
    _fechar() {
      if (this._mudou()) {
        this._sair = true;
        this.requestUpdate();
        return;
      }
      this._closeSheet();
    }

    /** No popstate, quando o Voltar tirou a entrada da janela: true quando a janela fica (a pergunta aparece ou some). */
    _guardaPop() {
      if (this._guardaPula) {
        this._guardaPula = false;
        this.requestUpdate();
        return true;
      }
      if (!this._mudou()) return false;
      // o Voltar com a pergunta aberta fecha sem salvar (o dono: "O voltar deve fechar a tela")
      if (this._sair) {
        this._sair = false;
        this._guarda = null;
        return false;
      }
      this._guardaPula = true;
      this._sair = true;
      history.forward();
      setTimeout(() => {
        if (this._guardaPula) {
          this._guardaPula = false;
          this.requestUpdate();
        }
      }, 800);
      return true;
    }

    _sairDescartar() {
      this._sair = false;
      this._guarda = null;
      this._closeSheet();
    }

    async _sairSalvar() {
      this._sair = false;
      const m = this._guardaSalvar(this._sheet);
      this.requestUpdate();
      if (m && typeof this[m] === "function") await this[m]();
    }

    _renderSair() {
      if (!this._sair || !this._mudou()) return nothing;
      return html`<div class="sair-fundo" @click=${(e) => {
        if (e.target === e.currentTarget) {
          this._sair = false;
          this.requestUpdate();
        }
      }}>
        <div class="sair-caixa" role="alertdialog" aria-modal="true" aria-labelledby="sair-t">
          <div class="sair-cab"><span class="ic">${icon("circle-alert")}</span><h2 id="sair-t">Salvar as mudanças?</h2></div>
          <p>Você mudou e ainda não salvou.</p>
          <div class="sair-bts">
            <button class="sair-descartar" @click=${() => this._sairDescartar()}>${icon("x")}Descartar</button>
            <button class="sair-salvar" @click=${() => this._sairSalvar()}>${icon("check")}Salvar</button>
          </div>
        </div>
      </div>`;
    }
  };
