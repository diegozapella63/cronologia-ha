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
  /* a dica da tecla «/» no Procurar: só no computador, com o campo vazio */
  .busca-rapida, .search-box { position: relative; }
  .busca-rapida kbd, .search-box kbd { position: absolute; top: 50%; right: 12px; transform: translateY(-50%); padding: 3px 6px; border: 1px solid var(--rv-line-strong); border-bottom-width: 2px; border-radius: 5px; background: var(--rv-surface); color: var(--rv-muted); font-size: 12px; font-weight: 500; line-height: 1; pointer-events: none; }
  .busca-rapida input:focus ~ kbd, .search-box input:focus ~ kbd, .busca-rapida input:not(:placeholder-shown) ~ kbd, .search-box input:not(:placeholder-shown) ~ kbd { display: none; }
  @media (max-width: 999px), (pointer: coarse) { .busca-rapida kbd, .search-box kbd { display: none; } }
  .busca-nada { color: var(--rv-muted); margin: 0 0 18px; }
  .busca-nada[hidden] { display: none; }
  .busca-nada > p { margin: 0 0 12px; }
  .busca-nada > .btn { width: 100%; }
  @media (min-width: 700px) { .busca-nada > .btn { width: 280px; } }
  /* O Selecionar (o PADROES.md, «Selecionar»): a marca é o círculo de 26 px na ponta esquerda da linha; a barra dos botões
     tem fundo e encosta na barra de baixo, e a lista não aparece através deles. */
  .sel-mark { flex: none; box-sizing: border-box; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--rv-line-strong); color: transparent; }
  .sel-mark .i { width: 15px; height: 15px; stroke-width: 3; }
  .sel-mark.on { background: var(--rv-accent); border-color: var(--rv-accent); color: var(--rv-on-accent); }
  .sel-bar { position: sticky; z-index: 5; bottom: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin: 12px -6px 0; padding: 10px 6px; background: var(--rv-bg); border-top: 1px solid var(--rv-line); }
  .sel-bar.dois { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .sel-bar.tres { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .sel-bar .btn { width: 100%; min-width: 0; padding: 0 8px; }
  .sel-bar .btn.outline { background: var(--rv-surface); }
  /* o que não chegou (deNovo), com 18 px dos quatro lados; dentro de uma janela, sem outra moldura */
  .panel.nao-veio { padding-bottom: 18px; }
  .nao-veio > p { color: var(--rv-muted); margin: 0 0 12px; }
  .panel.nao-veio > p:first-child { margin-top: 12px; }
  .sheet .panel.nao-veio { background: none; border: 0; padding: 0; margin: 0; }
  .nao-veio > .btn { width: 100%; }
  @media (min-width: 700px) { .nao-veio > .btn { width: 280px; } }
  .busca-linha { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; }
  .busca-linha > .busca-rapida { flex: 1; min-width: 0; margin: 0; }
  .busca-linha > .dobrar-tudo { flex: none; }
  .busca-linha input { text-overflow: ellipsis; }
  [data-busca-fora] { display: none !important; }
  /* As Configurações em linhas de dois (o dono: "amei a ideia de duas colunas nas config. faz em TODOS os apps na config.";
     "deixar os cards sempre alinhados igual fizemos no ronda… eles sempre 'encerram' junto seus cards"): no computador, os
     cartões de cada aba dois a dois, na ordem de sempre, e os dois de uma linha com a altura do maior; um fechado fica só
     com o título; um cartão sozinho usa a largura toda. No celular, um embaixo do outro, como sempre. */
  @media (min-width: 1000px) {
    .cfg-pares { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; align-items: stretch; align-content: start; }
    .cfg-pares > .cfg-junto { display: contents !important; }
    .cfg-pares > *, .cfg-pares > .cfg-junto > * { min-width: 0; }
    .cfg-pares > :not(.cfg-junto), .cfg-pares > .cfg-junto > * { margin-top: 0 !important; margin-bottom: 0 !important; }
    .cfg-pares > .fechada, .cfg-pares > .cfg-junto > .fechada { align-self: start; }
    .cfg-pares.mos-um > *, .cfg-pares.mos-um > .cfg-junto > * { grid-column: 1 / -1; }
  }
  ::highlight(busca-rapida) { background-color: color-mix(in srgb, var(--rv-accent) 26%, var(--rv-surface)); color: var(--rv-text); text-decoration: underline 2px var(--rv-accent); text-underline-offset: 2px; }
`;

/**
 * O Filtros e o Agrupar por do alto de uma lista estão fechados? guardado: o que o aparelho lembra (true ou false). Sem nada
 * guardado, a primeira vez: fechados no celular, para a lista aparecer, e abertos no computador (o PADROES.md, «O alto das
 * listas»).
 */
export const altoFechado = (guardado) =>
  typeof guardado === "boolean" ? guardado : typeof matchMedia === "function" && !matchMedia("(min-width: 1000px)").matches;

/** Marca o termo na tela, sem mexer no texto: o realce do teclas.js (window.realcarBusca, o mesmo em todos os apps). */
export const realcarBusca = (raiz, termo, nome) =>
  typeof window !== "undefined" && typeof window.realcarBusca === "function" ? window.realcarBusca(raiz, termo, nome) : 0;

/** A busca que não achou nada: a mesma frase em todos os apps (o PADROES.md, «Vazio, espera e erro com as mesmas frases»). */
export const BUSCA_NADA = "Nada com esse nome. Tente outra palavra.";

/** O que não carregou: sem rede (o pedido que nem saiu, a conexão que caiu), a frase do Home Assistant; senão, quem não
 *  respondeu foi o app. O texto do navegador («Failed to fetch») nunca vai para a tela. */
export const naoVeio = (e, app) => (e instanceof TypeError || (e && e.code === "disconnected") ? "Sem conexão com o Home Assistant." : `O ${app} não respondeu.`);
/** O cartão do que não carregou: a frase e o Tentar de novo (quando a conexão volta, a tela carrega sozinha). */
export const deNovo = (texto, fn) =>
  html`<div class="panel nao-veio" role="status"><p>${texto}</p><button type="button" class="btn outline" @click=${fn}>${icon("rotate-ccw")}Tentar de novo</button></div>`;

/** O texto tem todas as palavras procuradas, em qualquer ordem («bolo vó» acha «Bolo da vó»); sem nada escrito, tem. */
export const temTudo = (texto, q) => {
  const t = dobra(texto);
  return dobra(q).split(" ").every((p) => t.includes(p));
};

// espera a tela parar de mudar antes de marcar: cada render com a busca refaz uma vez, não a cada tecla
export const REALCE_MS = 150;

/* As Configurações em linhas de dois (o CSS do buscaStyles, a partir de 1000 px): a grade põe os cartões dois a dois e
   estica os dois de uma linha até o maior; aqui, só o mos-um, quando sobra um cartão à vista (a busca que deixou um), que
   então usa a largura toda. O que está escondido (a busca, uma opção desligada) não conta. Uma caixa .cfg-junto (a do
   #dados) some no computador (display: contents) e os cartões dela entram na grade como os outros. */
export const cartoesDosPares = (g) => [...g.children].flatMap((c) => (c.classList.contains("cfg-junto") ? [...c.children] : [c]));
export function cfgParesGrade(g) {
  g.classList.toggle("mos-um", cartoesDosPares(g).filter((c) => c.getClientRects().length > 0).length < 2);
}

export const BuscaMixin = (Base) =>
  class extends Base {
    /** Há o que filtrar (algo escrito no campo). */
    _buscando(k) {
      return !!this._busca && !!dobra(this._busca[k]);
    }

    /** O texto casa com a busca (sem nada escrito, tudo casa). */
    _casa(k, ...txt) {
      return !this._buscando(k) || temTudo(txt.join(" "), this._busca[k]);
    }

    /** O campo, no alto da lista; ph: o nome dele para o leitor de tela («Procurar item»); dentro, só «Procurar» (o
     *  PADROES.md, «Toda busca igual»; o dono: "o padrão pode ser sempre procurar, não precisa ser procurar XXXXX"); nada:
     *  quando nada casou (o _buscaNada); lado: o que vai na mesma linha, à direita do campo (o Abrir tudo e o Fechar tudo;
     *  o dono: "Deixa o abrir e o fechar ao lado da busca"). */
    _buscaCampo(k, ph, nada = false, lado = nothing) {
      const v = (this._busca && this._busca[k]) || "";
      const campo = html`<div class="busca-rapida">${icon("search")}<input id=${`busca-${k}`} type="search" autocomplete="off" enterkeyhint="search" placeholder="Procurar" aria-label=${ph}
          .value=${v} @input=${(e) => (this._busca = { ...(this._busca || {}), [k]: e.target.value })}
          @keydown=${(e) => {
            if (e.key === "Escape" && v) {
              e.stopPropagation();
              this._buscaLimpar(k);
            }
          }} />${k === "mem" ? nothing : html`<kbd aria-hidden="true">/</kbd>`}
        ${v ? html`<button type="button" class="busca-x" aria-label="Limpar a busca" @click=${() => this._buscaLimpar(k)}>${icon("x")}</button>` : nothing}</div>`;
      return html`${lado === nothing ? campo : html`<div class="busca-linha">${campo}${lado}</div>`}
        ${nada && this._buscando(k) ? this._buscaNada(k) : nothing}`;
    }

    /** A frase da busca que não achou, com o Limpar. id: a que a tela mostra e esconde sozinha (a das Configurações);
     *  limpar: o da tela que guarda a busca noutro lugar (a de Buscar). */
    _buscaNada(k, id = "", limpar = () => this._buscaLimpar(k)) {
      return html`<div class="busca-nada" role="status" id=${id || nothing} ?hidden=${!!id}><p>${BUSCA_NADA}</p><button type="button" class="btn outline" @click=${limpar}>${icon("x")}Limpar</button></div>`;
    }

    _buscaLimpar(k) {
      const r = { ...(this._busca || {}) };
      delete r[k];
      this._busca = r;
    }

    /** Ao trocar de tela: a busca é da tela de onde se saiu. */
    _buscaSaiu() {
      if (this._busca && Object.keys(this._busca).length) this._busca = {};
      clearTimeout(this._realceT);
      this._realceQ = "";
      realcarBusca(null, "");
    }

    /** No updated do app: marca o termo da tela (o do Buscar, que o app passa, ou o da busca rápida) depois de
     *  REALCE_MS sem render novo; sem termo, tira a marca uma vez. */
    _realcarDepois(extra = "") {
      const q = dobra(extra) ? extra : Object.values(this._busca || {}).find((v) => dobra(v)) || "";
      clearTimeout(this._realceT);
      if (!dobra(q)) {
        if (this._realceQ) {
          this._realceQ = "";
          realcarBusca(null, "");
        }
        return;
      }
      this._realceT = setTimeout(() => {
        this._realceQ = q;
        realcarBusca(this.renderRoot, q);
      }, REALCE_MS);
    }

    /** As Configurações em linhas de dois no computador (o cfgParesGrade): quem usa põe a classe cfg-pares na caixa dos
     *  cartões e chama isto no updated(); depois do desenho (a busca esconde os cartões no updated), conta os que ficaram. */
    _cfgPares() {
      if (this._cfgParesRaf || !this.renderRoot?.querySelector(".cfg-pares")) return;
      this._cfgParesRaf = requestAnimationFrame(() => {
        this._cfgParesRaf = 0;
        if (this.renderRoot) for (const g of this.renderRoot.querySelectorAll(".cfg-pares")) cfgParesGrade(g);
      });
    }

    /** As Configurações com a busca: esconde os cartões (.panel) cujo texto não casa; true quando algum ficou. */
    _buscaCartoes(raiz, k) {
      const cards = [...raiz.querySelectorAll(".panel")].filter((c) => !c.parentElement.closest(".panel"));
      let algum = false;
      for (const c of cards) {
        const v = !this._buscando(k) || temTudo(c.textContent, this._busca[k]);
        if (v) {
          c.removeAttribute("data-busca-fora");
          algum = true;
        } else c.setAttribute("data-busca-fora", "");
      }
      return algum;
    }
  };
