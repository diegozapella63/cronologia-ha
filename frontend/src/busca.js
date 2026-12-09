// A busca rápida (o PADROES.md, «O alto das listas»; o dono: "botões de busca rápida… vale para todos os apps"; "deixar o
// buscar igual os outros apps, direto num campo em cima"): o campo fica sempre no alto da lista, com a lupa dentro, e filtra
// enquanto se escreve, sem acento nem maiúscula; o X (só com algo escrito) limpa, e a lista volta inteira.
// Arquivo igual nos três apps em Lit (tools/iguais.py). Quem usa guarda a busca em this._busca ({chave: texto}, uma
// propriedade reativa) e chama _buscaSaiu() ao trocar de tela.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.star || "")}</svg>`;

/** O texto para comparar: sem acento, minúsculo, os espaços juntos. */
export const dobra = (t) =>
  String(t == null ? "" : t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// o PADROES.md, «Espaçamentos» (o dono: "espaçamentos devem ter um padrão"): 18 px entre a busca e o que vem embaixo,
// o mesmo vão entre os blocos de uma tela
export const buscaStyles = `
  .busca-rapida { display: flex; align-items: center; position: relative; margin: 0 0 18px; }
  .busca-rapida > .i { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--rv-muted); pointer-events: none; }
  .busca-rapida input { flex: 1; min-width: 0; box-sizing: border-box; height: 50px; padding: 0 46px 0 42px; border-radius: 12px;
    border: 1px solid var(--rv-line-strong); background: var(--rv-surface-2); color: var(--rv-text); font: inherit; font-size: 16px; }
  .busca-rapida input:focus { outline: none; border-color: var(--rv-accent); }
  .busca-rapida input::-webkit-search-cancel-button { display: none; }
  .busca-rapida .busca-x { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; padding: 0;
    display: grid; place-items: center; border: 0; border-radius: 50%; background: none; color: var(--rv-muted); cursor: pointer;
    -webkit-tap-highlight-color: transparent; }
  .busca-rapida .busca-x .i { width: 18px; height: 18px; }
  .busca-nada { color: var(--rv-muted); margin: 0 0 18px; }
  .busca-linha { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; }
  .busca-linha > .busca-rapida { flex: 1; min-width: 0; margin: 0; }
  .busca-linha > .dobrar-tudo { flex: none; }
  .busca-linha input { text-overflow: ellipsis; }
  [data-busca-fora] { display: none !important; }
  ::highlight(busca-rapida) { background-color: color-mix(in srgb, var(--rv-accent) 26%, transparent); color: inherit; text-decoration: underline 2px var(--rv-accent); text-underline-offset: 2px; }
`;

/** Destaca trechos que casam com a busca via CSS Custom Highlight API sem mexer no DOM. */
export function realcarBusca(raiz, termo, nome = "busca-rapida") {
  if (typeof CSS === "undefined" || !CSS.highlights || typeof Highlight === "undefined" || typeof Range === "undefined") return 0;
  CSS.highlights.delete(nome);
  const q = dobra(termo);
  if (!q || !raiz || typeof document === "undefined" || !document.createTreeWalker) return 0;
  const walker = document.createTreeWalker(raiz, 4); // NodeFilter.SHOW_TEXT
  const ranges = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const pai = n.parentElement;
    if (!pai || pai.closest("script, style, input, textarea, .busca-rapida, [data-busca-fora]")) continue;
    const raw = n.nodeValue || "";
    if (!raw.trim()) continue;
    // Mapeia cada caractere normalizado (sem acento/minúsculo) ao índice original para casar acentos com precisão
    const norm = [];
    const idx = [];
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      for (let k = 0; k < ch.length; k++) {
        norm.push(ch[k]);
        idx.push(i);
      }
    }
    const hay = norm.join("");
    let pos = hay.indexOf(q);
    while (pos !== -1) {
      const r = new Range();
      r.setStart(n, idx[pos]);
      r.setEnd(n, idx[pos + q.length - 1] + 1);
      ranges.push(r);
      pos = hay.indexOf(q, pos + q.length);
    }
  }
  if (ranges.length) CSS.highlights.set(nome, new Highlight(...ranges));
  return ranges.length;
}

export const BuscaMixin = (Base) =>
  class extends Base {
    /** Há o que filtrar (algo escrito no campo). */
    _buscando(k) {
      return !!this._busca && !!dobra(this._busca[k]);
    }

    /** O texto casa com a busca (sem nada escrito, tudo casa). */
    _casa(k, ...txt) {
      if (!this._buscando(k)) return true;
      return dobra(txt.join(" ")).includes(dobra(this._busca[k]));
    }

    /** O campo, no alto da lista; ph: o nome dele para o leitor de tela («Procurar item»); dentro, só «Procurar» (o
     *  PADROES.md, «Toda busca igual»; o dono: "o padrão pode ser sempre procurar, não precisa ser procurar XXXXX"); nada:
     *  quando nada casou (o «Nada encontrado»); lado: o que vai na mesma linha, à direita do campo (o Abrir tudo e o
     *  Fechar tudo; o dono: "Deixa o abrir e o fechar ao lado da busca"). */
    _buscaCampo(k, ph, nada = false, vazio = "Nada encontrado.", lado = nothing) {
      const v = (this._busca && this._busca[k]) || "";
      const campo = html`<div class="busca-rapida">${icon("search")}<input id=${`busca-${k}`} type="search" autocomplete="off" enterkeyhint="search" placeholder="Procurar" aria-label=${ph}
          .value=${v} @input=${(e) => (this._busca = { ...(this._busca || {}), [k]: e.target.value })}
          @keydown=${(e) => {
            if (e.key === "Escape" && v) {
              e.stopPropagation();
              this._buscaLimpar(k);
            }
          }} />
        ${v ? html`<button type="button" class="busca-x" aria-label="Limpar a busca" @click=${() => this._buscaLimpar(k)}>${icon("x")}</button>` : nothing}</div>`;
      return html`${lado === nothing ? campo : html`<div class="busca-linha">${campo}${lado}</div>`}
        ${nada && this._buscando(k) ? html`<p class="busca-nada" role="status">${vazio}</p>` : nothing}`;
    }

    _buscaLimpar(k) {
      const r = { ...(this._busca || {}) };
      delete r[k];
      this._busca = r;
    }

    /** Ao trocar de tela: a busca é da tela de onde se saiu. */
    _buscaSaiu() {
      if (this._busca && Object.keys(this._busca).length) this._busca = {};
      realcarBusca(null, "");
    }

    /** Destaca a busca atual nos resultados visíveis via CSS Custom Highlight API. */
    _realcarBusca(raiz, k) {
      return realcarBusca(raiz, this._buscando(k) ? this._busca[k] : "");
    }

    /** As Configurações com a busca: esconde os cartões (.panel) cujo texto não casa; true quando algum ficou. */
    _buscaCartoes(raiz, k) {
      const cards = [...raiz.querySelectorAll(".panel")].filter((c) => !c.parentElement.closest(".panel"));
      let algum = false;
      const q = this._buscando(k) ? dobra(this._busca[k]) : "";
      for (const c of cards) {
        const v = !q || dobra(c.textContent).includes(q);
        if (v) {
          c.removeAttribute("data-busca-fora");
          algum = true;
        } else c.setAttribute("data-busca-fora", "");
      }
      realcarBusca(raiz, q);
      return algum;
    }
  };
