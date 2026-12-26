// 1.232.0 (CR-R03), «Quanto resta do remédio» (as contas estão no lib/estoque.js): o Tenho em casa nas Opções do cadastro, quanto
// resta e o Comprei mais na ficha, e no cartão dos remédios do Agora o que acaba em 5 dias ou menos, com o Pôr na lista (a lista de
// compras do EconomIA; na lista, o mesmo toque tira). Sem o número preenchido, nada disso aparece. Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { clip, naoDeu } from "./util.js";
import { medInfoKey } from "./medinfo-ui.js";
import { parseKind } from "../../cronologia/rootfs/app/lib/kinds.js";
import { acabaTexto, quantoTexto, quantoSai, numeroDe, soma, TEM_MAX, SAI_MAX } from "../../cronologia/rootfs/app/lib/estoque.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.pill)}</svg>`;

const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
/** «12 comprimidos, acaba em 12 dias»; com doses que acabam antes da caixa, só o número. */
export const restaTexto = (e) => [quantoTexto(e.tem, e), minuscula(acabaTexto(e))].filter(Boolean).join(", ");

/** O campo de quantidade: só números e a vírgula («7,5»); o que não é sai ao digitar. Devolve o que ficou. */
export const soQuantidade = (e) => {
  const t = e.target.value;
  const [inteiro, ...resto] = t.replace(/\./g, ",").replace(/[^\d,]/g, "").split(",");
  const v = resto.length ? `${inteiro},${resto.join("")}` : inteiro;
  if (v !== t) e.target.value = v;
  return v;
};

const noCampo = (n) => String(n).replace(".", ",");

export const EstoqueMixin = (Base) =>
  class extends Base {
    /** O que há em casa deste remédio desta pessoa; null quando ela não conta. */
    _estoqueDe(nome, quem = "") {
      const chave = medInfoKey(nome || "", quem || "");
      return (this._ix().estoque || []).find((e) => e.chave === chave) || null;
    }

    /** Os que acabam em 5 dias ou menos, para o Agora (na Tela cheia, só as doses). */
    _acabando() {
      return this._fullOn && this._fullOn() ? [] : (this._ix().estoque || []).filter((e) => e.acaba);
    }

    // ---------------------------------------------------------------- o cadastro

    /** Editar e Adicionar › Opções: o Tocar no silencioso (1.235.0, CR-N01: só com os Avisos de remédio ligados, e no que avisa), o
     *  Tenho em casa e, quando a dose não diz a quantidade («50 mg»), o Sai a cada dose. */
    _renderEstoqueForm(f) {
      const atual = this._estoqueDe(f.title, f.who);
      const tem = f.tem != null ? f.tem : atual ? noCampo(atual.tem) : "";
      const sai = f.sai != null ? f.sai : noCampo((atual && atual.sai) || 1);
      const lido = quantoSai(f.dose);
      const n = numeroDe(tem);
      const campo = (nome, valor, muda) => html`<input type="text" inputmode="decimal" maxlength="8" class="num-input" aria-label=${nome} .value=${valor} @input=${(e) => this._setForm({ [muda]: soQuantidade(e) })} />`;
      const avisa = f.alert && (this._app("alerts", null) || {}).meds !== false;
      const ditas = [avisa && f.alto ? "Toca no silencioso" : "", this._etiquetaDe(f) ? "com etiqueta" : "", n != null ? `${quantoTexto(n, lido || {})} em casa` : ""].filter(Boolean);
      return html`<div class="field" data-f="opcoes">
        <span class="flabel">Opções${ditas.length ? html`<span class="fl-val">· ${ditas.join(", ")}</span>` : nothing}</span>
        <div class="opt-rows">
          ${avisa
            ? html`<div class="row">
                <div class="grow"><div class="label">Tocar no silencioso</div><div class="hint">Se ninguém marcar Tomei, o segundo aviso toca como um despertador.</div></div>
                <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!f.alto} @change=${(ev) => this._setForm({ alto: ev.target.checked })} aria-label="Tocar no silencioso" /><span class="track"></span></label>
              </div>`
            : nothing}
          <div class="row">
            <div class="grow"><div class="label">Tenho em casa</div><div class="hint">O Agora avisa 5 dias antes de acabar. Cada dose tomada desconta daqui.${lido && lido.un === "gota" ? " 1 ml tem cerca de 20 gotas." : ""}</div></div>
            ${campo("Tenho em casa", tem, "tem")}
          </div>
          ${tem !== "" && !lido
            ? html`<div class="row">
                <div class="grow"><div class="label">Sai a cada dose</div><div class="hint">Quantos comprimidos, cápsulas ou gotas.</div></div>
                ${campo("Sai a cada dose", sai, "sai")}
              </div>`
            : nothing}
          ${this._renderEtiqueta(f)}
        </div>
      </div>`;
    }

    /** O que está errado no Tenho em casa e no Sai a cada dose, para o Salvar dizer; "" quando está certo. */
    _estoqueErro(f) {
      if (f.kind !== "remedio") return "";
      if (f.tem && numeroDe(f.tem) == null) return `Tenho em casa: de 0 a ${quantoTexto(TEM_MAX)}`;
      if (f.sai != null && f.tem !== "" && !quantoSai(f.dose) && numeroDe(f.sai, SAI_MAX, 0.01) == null) return `Sai a cada dose: mais que 0, até ${SAI_MAX}`;
      return "";
    }

    /** Só o Tenho em casa mudou na janela do Editar: grava o número, sem mexer na agenda (nem perguntar «só este dia?»). */
    _soEstoque(f) {
      const g = this._guarda;
      if (f.kind !== "remedio" || f.mode !== "edit" || (f.tem == null && f.sai == null) || !g || g.sheet !== "form") return false;
      return JSON.stringify(g.chaves.map((k) => (k === "tem" || k === "sai" ? null : f[k]))) === g.sinal;
    }

    /** Grava o que a pessoa mudou nos dois campos. "" quando deu, ou a frase do erro (o remédio já está na agenda). */
    async _saveEstoqueFromForm(f, { nome = f.title, quem = f.who } = {}) {
      if (f.kind !== "remedio" || (f.tem == null && f.sai == null)) return "";
      const atual = this._estoqueDe(nome, quem);
      const tem = f.tem != null ? f.tem : atual ? atual.tem : "";
      if (tem === "" && !atual) return "";
      try {
        await this.api.estoqueSave({ nome: nome.trim(), quem: quem || "", tem, sai: quantoSai(f.dose) ? "" : f.sai != null ? f.sai : (atual && atual.sai) || "" });
        return "";
      } catch (err) {
        return naoDeu("Não consegui gravar quanto há em casa", err);
      }
    }

    /** «Só este dia» muda a dose de um dia, e o que há em casa continua do remédio da série. */
    _estoqueDaSerie(f) {
      const raw = f.raw || {};
      const k = parseKind(raw.description) || {};
      return { nome: raw.summary || f.title, quem: k.who || "" };
    }

    // ---------------------------------------------------------------- a ficha

    _estoqueFato(e) {
      const x = this._estoqueDe(e.summary, e.kind.who);
      return x ? ["package", `Em casa: ${restaTexto(x)}`] : null;
    }

    _renderEstoqueAcoes(e) {
      const x = this._estoqueDe(e.summary, e.kind.who);
      if (!x) return nothing;
      const lista = x.acaba || x.na_lista ? this._listaBtn(x, "btn outline") : nothing;
      return html`<div class="kind-later estoque-acts ${lista === nothing ? "" : "two"}">${lista}${this._compreiBtn(x, "btn outline")}</div>`;
    }

    _compreiBtn(x, cls) {
      return html`<button class="${cls} comprei-mais" aria-label="Comprei mais: ${x.nome}" @click=${() => this._openSubSheet("comprei", { chave: x.chave, nome: x.nome, quem: x.quem, n: "" })}>${icon("plus")}Comprei mais</button>`;
    }

    /** O botão que põe também tira (o PADROES.md). Sem o EconomIA que aceita pedidos daqui, não há botão. */
    _listaBtn(x, cls) {
      if (!this._ix().compras) return nothing;
      const na = !!x.na_lista;
      return html`<button class="${cls} na-lista ${na ? "on" : ""}" aria-pressed=${na ? "true" : "false"} aria-label="${na ? "Tirar da lista de compras" : "Pôr na lista de compras"}: ${x.nome}" ?disabled=${this._naListaIndo === x.chave} @click=${() => this._naLista(x, !na)}>${icon("shopping-cart")}${na ? "Na lista" : "Pôr na lista"}</button>`;
    }

    async _naLista(x, por, desfaz = true) {
      if (this._naListaIndo) return;
      this._naListaIndo = x.chave;
      this.requestUpdate();
      try {
        const r = await this.api.estoqueLista({ nome: x.nome, por, ...(desfaz ? {} : { desfazer: true }) });
        this._haptic("success");
        this._showToast(r.texto || (r.na_lista ? `${clip(x.nome, 26)}: na lista de compras` : `${clip(x.nome, 26)}: saiu da lista de compras`), desfaz ? { label: "Desfazer", run: () => this._naLista(x, !por, false) } : null);
      } catch (err) {
        this._showToast(naoDeu(por ? "Não consegui pôr na lista" : "Não consegui tirar da lista", err));
      }
      this._naListaIndo = "";
      this.requestUpdate();
    }

    // ---------------------------------------------------------------- o Comprei mais

    _renderCompreiSheet() {
      const f = this._form;
      const x = (this._ix().estoque || []).find((e) => e.chave === f.chave) || { tem: 0 };
      const n = numeroDe(f.n, TEM_MAX, 0.01);
      return html`${this._sheetHead("Comprei mais")}
        <label class="field">
          <span class="flabel">Quantos você comprou</span>
          <input type="text" inputmode="decimal" maxlength="8" data-obrigatorio="n" aria-required="true" aria-invalid=${this._falta === "n" ? "true" : "false"} .value=${f.n} placeholder="Ex.: 30" @input=${(e) => this._setForm({ n: soQuantidade(e) })} @keydown=${(e) => e.key === "Enter" && !e.isComposing && this._saveComprei()} />
          ${x.un === "gota" ? html`<div class="field-hint">1 ml tem cerca de 20 gotas.</div>` : nothing}
        </label>
        <p class="next-line com-prev">${icon("package")}<span>${f.nome}${f.quem ? ` de ${f.quem}` : ""}: ${n ? html`fica com <b>${quantoTexto(soma(x.tem, n), x)}</b>` : html`<b>${quantoTexto(x.tem, x)}</b> em casa`}</span></p>
        <div class="sheet-actions"><button class="btn primary" ?disabled=${f.saving} @click=${() => this._saveComprei()}>${icon("check")}${f.saving ? "Salvando…" : "Salvar"}</button></div>`;
    }

    async _saveComprei() {
      const f = this._form;
      if (f.saving) return;
      const n = numeroDe(f.n, TEM_MAX, 0.01);
      if (n == null) {
        this._showToast("Escreva quantos você comprou");
        return this._recusar("n");
      }
      this._setForm({ saving: true });
      const de = { nome: f.nome, quem: f.quem };
      const un = this._estoqueDe(f.nome, f.quem) || {};
      try {
        const r = await this.api.estoqueSoma({ ...de, n });
        this._haptic("success");
        this._closeSheet();
        this._showToast(`${clip(f.nome, 26)}: ${quantoTexto(r.tem, un)} em casa`, { label: "Desfazer", run: () => this.api.estoqueSoma({ ...de, n: -n }).catch((err) => this._showToast(err.message)) });
      } catch (err) {
        if (this._sheet === "comprei") this._setForm({ saving: false });
        this._showToast(naoDeu("Não consegui gravar", err));
      }
    }

    // ---------------------------------------------------------------- o Agora

    /** A ficha do remédio, na próxima vez dele. */
    _abreEstoque(x) {
      const c = (this._ix().catalog || []).find((y) => y.kind === "remedio" && medInfoKey(y.summary, y.who || "") === x.chave);
      if (c) this._openIndexItem(c);
    }

    /** sub: embaixo das doses de hoje, no mesmo cartão. */
    _renderAcabando(sub) {
      const l = this._acabando();
      if (!l.length) return nothing;
      return html`${this._panelHead("package", l.some((x) => x.dias === 0 && !x.na_lista) ? "late" : "gold", "Remédios acabando", "", { cls: sub ? "sub" : "" })}
        ${l.map(
          (x) => html`<div class="bill acaba ${x.dias === 0 && !x.na_lista ? "late" : ""}" data-chave=${x.chave}>
            <button class="bill-main" @click=${() => this._abreEstoque(x)}>
              <span class="bill-due gav-ic">${icon("pill")}</span>
              <span class="bill-tx"><b>${x.nome}</b><small>${[acabaTexto(x), x.tem > 0 ? quantoTexto(x.tem, x) : "", x.quem].filter(Boolean).join(" · ")}</small></span>
            </button>
            <div class="acaba-bts">${this._listaBtn(x, "dose-btn")}${this._compreiBtn(x, "dose-btn")}</div>
          </div>`,
        )}`;
    }
  };
