// Mais › Configurações › Integrações › Memória da IA: o que a casa pediu para a IA lembrar em toda conversa. Uma memória
// só, da casa, compartilhada por todos os apps da família (o servidor guarda na pasta share do Home Assistant:
// lib/memoria-ia.js). O cartão vem logo depois do IA, só com Usar IA ligado: escrever uma frase, ver a lista, apagar.
// Arquivo igual nos apps em Node (tools/iguais.py). Quem usa oferece _memoriaIaCall(acao, payload) -> {lista, max}
// (acao: get, add {texto}, del {frase: o id dela}), e tem o _secHead e o _showToast. A busca rápida (o campo no alto da
// lista, com mais de uma frase) é a do busca.js (o BuscaMixin), que quem usa também tem.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.star || "")}</svg>`;

export const MEMORIA_IA_RELER_MS = 30000;
export const MEMORIA_IA_LEAD = "Uma memória só, da casa, compartilhada por todos os apps: o que você escreve aqui a IA lembra em toda conversa, em qualquer um deles.";

/** "02/11/2026 09:30 · ResolvIA · Ana" de uma frase {em, app, quem}. */
export function memoriaIaDe(x) {
  const t = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec((x && x.em) || "");
  return [t ? `${t[3]}/${t[2]}/${t[1]} ${t[4]}:${t[5]}` : "", x && x.app, x && x.quem].filter(Boolean).join(" · ");
}

export const memoriaIaStyles = `
  .mem-ia .mem-campo { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
  .mem-ia .mem-campo .label { display: flex; align-items: center; gap: 8px; }
  .mem-ia textarea { width: 100%; box-sizing: border-box; height: auto; min-height: 50px; max-height: 40vh; field-sizing: content; resize: vertical; padding: 12px 14px; border-radius: 12px;
    border: 1px solid var(--rv-line-strong); background: var(--rv-surface-2); color: var(--rv-text); font: inherit; }
  .mem-ia textarea::placeholder { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mem-ia textarea:focus { outline: none; border-color: var(--rv-accent); }
  .mem-ia .ai-actions { margin-top: 10px; }
  .mem-ia .mem-lista { list-style: none; margin: 14px 0 0; padding: 0; }
  .mem-ia .busca-rapida { margin: 14px 0 0; }
  .mem-ia .busca-nada { margin: 10px 0 0; }
  .mem-ia .mem-lista li { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px solid var(--rv-line); }
  .mem-ia .mem-lista li:first-child { border-top: 0; padding-top: 0; }
  .mem-ia .mem-lista li > span { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
  .mem-ia .mem-lista small { color: var(--rv-muted); font-size: 13px; }
  /* PADROES.md, «Apagar sempre em vermelho»: o contorno e a lixeira vermelhos */
  .mem-ia .mem-del { flex: none; width: 44px; height: 44px; padding: 0; display: grid; place-items: center; border-radius: 12px;
    border: 1.5px solid color-mix(in srgb, var(--rv-late) 55%, transparent); background: transparent; color: var(--rv-late); cursor: pointer; }
  .mem-ia .mem-del svg { width: 20px; height: 20px; }
`;

export const MemoriaIaMixin = (Base) =>
  class extends Base {
    /** Reads the list when the card shows, and again when the last reading is older than half a minute (another app of
     *  the house may have written: the memory is one, of all of them). */
    _memoriaIaLoad(now = Date.now()) {
      if (this._memIaAt && now - this._memIaAt < MEMORIA_IA_RELER_MS) return;
      this._memIaAt = now;
      if (this._memIa === undefined) this._memIa = null;
      this._memoriaIaDo("get");
    }

    async _memoriaIaDo(acao, payload = {}) {
      try {
        const r = await this._memoriaIaCall(acao, payload);
        this._memIa = { lista: Array.isArray(r && r.lista) ? r.lista : [], max: (r && r.max) || 60 };
      } catch (e) {
        if (acao !== "get") this._showToast((e && e.message) || "Não consegui salvar");
        return false;
      }
      this.requestUpdate();
      return true;
    }

    async _memoriaIaAdd() {
      const ta = this.renderRoot && this.renderRoot.querySelector("#mem-ia-texto");
      if (!ta) return;
      if (await this._memoriaIaDo("add", { texto: ta.value })) {
        ta.value = "";
        this._showToast("A IA vai lembrar");
      }
    }

    async _memoriaIaDel(id) {
      if (await this._memoriaIaDo("del", { frase: id })) this._showToast("Apagado da memória");
    }

    _renderMemoriaIa() {
      this._memoriaIaLoad();
      const lista = (this._memIa && this._memIa.lista) || [];
      const vistas = this._casa ? lista.filter((x) => this._casa("mem", x.texto, x.app || "", x.quem || "")) : lista;
      return html`<div class="panel mem-ia" id="memoria-ia">
        ${this._secHead("sparkles", "Memória da IA", MEMORIA_IA_LEAD)}
        <div class="mem-campo">
          <label class="label" for="mem-ia-texto">${icon("star", "lbl-ic")}O que lembrar</label>
          <textarea id="mem-ia-texto" rows="1" maxlength="240" placeholder="O café é sempre o da marca azul" aria-label="O que lembrar"></textarea>
        </div>
        <div class="ai-actions"><button class="btn nova" id="mem-ia-salvar" @click=${() => this._memoriaIaAdd()}>${icon("plus")}Adicionar na memória</button></div>
        ${lista.length > 1 && this._buscaCampo ? this._buscaCampo("mem", "Procurar na memória", !vistas.length, "Nenhuma frase com isso.") : nothing}
        ${vistas.length
          ? html`<ul class="mem-lista">${vistas.map(
              (x) => html`<li><span><b>${x.texto}</b><small>${memoriaIaDe(x)}</small></span><button class="mem-del" tabindex="-1" aria-label="Apagar" @click=${() => this._memoriaIaDel(x.id)}>${icon("trash")}</button></li>`
            )}</ul>`
          : nothing}
      </div>`;
    }
  };
