// Agora › MemorIA: the sheet of the MemorIA (the notes app of the family) that holds now, of whoever is looking, at
// the clock of their phone, drawn like a sheet of the MemorIA (1.62.0: the spiral, the paper of the block, its letters);
// nothing holds now, no card. And Mais › Configurações › Integrações › MemorIA (Trechos no Agora, off by default).
// Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG, css, unsafeCSS } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { BUSCA_NADA } from "./busca.js";
import { colorById, colorVars } from "./util.js";
import { outroNaHora, outroFecha } from "./outro.js";
// the handwriting of the MemorIA (Caveat; the file is loaded by fonts.js, which the tests outside the browser can't import)
const FONT_HAND = `"CR Caveat", "Segoe Print", "Bradley Hand", cursive`;

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

// the MemorIA palette has one color this app doesn't
const EXTRA = { framboesa: { id: "framboesa", fill: "#E8508A", ink: "#A3124F" } };
const CHECK = /^\s*(☐|☑|\[ \]|\[[xX]\])/;
const DONE = /^\s*(☑|\[[xX]\])/;
const SHOWN_LINES = 6;
// 1.98.0: in the Tela cheia, a next sheet shown goes back to the one of now by itself after this (no touch); 1.99.0:
// Integrações › MemorIA › Voltar para a folha de agora (memo_back: 1, 5 or 10 minutes; 3 by default; 1.219.0: o Outro, de 1
// a 120)
export const MEMO_BACK_MS = 3 * 60 * 1000;
export const MEMO_BACK = [1, 3, 5, 10];
const MEMO_BACK_MAX = { minutos: 120 };
/**
 * O Recolher a Conversa sozinha que o CorrerIA manda ({conversa: {recolher_ms}}), em ms: de 1 a 120 minutos, como ele deixa
 * escolher (1.221.0: aqui, mais de 1 hora valia por nada); fora disso, 0.
 */
export function recolherMs(v) {
  const n = Number(v);
  return n >= 60000 && n <= MEMO_BACK_MAX.minutos * 60000 ? n : 0;
}
/** A time of the MemorIA, the same across the answers of the minute (to keep the one shown). */
export const memoKey = (t) => `${t.bloco_id}|${t.inicio}|${t.amanha ? 1 : 0}`;
// 1.150.0 (o dono, no CorrerIA: "ele deve abrir a anotação atual do memoria ou a última que estava aberta… e também deve ter o
// botão de fixar, igual o modo conversa"): no aparelho, a folha aberta por último ({folha_id, bloco_id}) e o Fixar
export const MEMO_ULTIMA_KEY = "cronologia-memo-ultima";
export const MEMO_FIXA_KEY = "cronologia-memo-fixa";
const guardado = {
  get(k) {
    try {
      return globalThis.localStorage ? globalThis.localStorage.getItem(k) : null;
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      if (!globalThis.localStorage) return;
      if (v == null) globalThis.localStorage.removeItem(k);
      else globalThis.localStorage.setItem(k, v);
    } catch {
      /* private mode: only for now */
    }
  },
};
/** The time to open with the button: the one of now; else the last one opened here (its sheet or its block); else the next. */
export function memoAbrirEm(trechos, ultima) {
  const list = trechos || [];
  if (!list.length || list[0].agora) return 0;
  const u = ultima && typeof ultima === "object" ? ultima : {};
  const i = u.folha_id ? list.findIndex((t) => t.folha_id === u.folha_id) : -1;
  const j = i < 0 && u.bloco_id ? list.findIndex((t) => t.bloco_id === u.bloco_id) : i;
  return Math.max(0, j);
}
// MemorIA 1.32.0 (texto_formatado): **negrito**, ++maior++ and {cor:texto}, as in its lib/format.js (one line each, no
// braces inside); the colors are the five of its bar of the writing
const FORMAT_COLORS = ["vermelho", "laranja", "verde", "azul", "lilas"];
const FMT = () => new RegExp(`\\*\\*(?=\\S)([^\\n]*?\\S)\\*\\*|\\+\\+(?=\\S)([^\\n]*?\\S)\\+\\+|\\{(${FORMAT_COLORS.join("|")}):([^{}\\n]+)\\}`, "g");
const RINGS = Array.from({ length: 7 }, () => html`<i></i>`);

/** The parts of a line of the MemorIA without the marks: [{text, bold, big, color}] (a part can be bold and colored). */
export function memoParts(s, inherit = {}) {
  const src = String(s || "");
  const out = [];
  const re = FMT();
  let at = 0;
  let m;
  const plain = (to) => to > at && out.push({ text: src.slice(at, to), bold: !!inherit.bold, big: !!inherit.big, color: inherit.color || "" });
  while ((m = re.exec(src))) {
    plain(m.index);
    if (m[1] != null) out.push(...memoParts(m[1], { ...inherit, bold: true }));
    else if (m[2] != null) out.push(...memoParts(m[2], { ...inherit, big: true }));
    else out.push(...memoParts(m[4], { ...inherit, color: m[3] }));
    at = m.index + m[0].length;
  }
  plain(src.length);
  return out;
}

const inked = (line) =>
  memoParts(line).map((p) => (p.bold || p.big || p.color ? html`<span class="fmt ${p.bold ? "b" : ""} ${p.big ? "big" : ""} ${p.color ? `c-${p.color}` : ""}">${p.text}</span>` : p.text));

/** Whether a text takes more than the lines shown folded (about 36 letters per line on a phone). */
export const memoLong = (text) => String(text || "").split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 36)), 0) > SHOWN_LINES;

/**
 * When the trecho of now changes: the start of the next one (today or tomorrow) or, sooner, the end of the one of now
 * (fim: its Fica no Agora in the MemorIA 1.14.0), as ms (Infinity: none).
 */
export function memoNextChange(trechos, now = new Date()) {
  const when = (hhmm, tomorrow) => {
    const [h, m] = hhmm.split(":").map(Number);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    if (tomorrow || at.getTime() <= now.getTime()) at.setDate(at.getDate() + 1);
    return at.getTime();
  };
  const list = trechos || [];
  const next = list.find((t) => !t.agora);
  const cur = list.find((t) => t.agora);
  const times = [...(next ? [when(next.inicio, next.amanha)] : []), ...(cur && cur.fim ? [when(cur.fim, false)] : [])];
  return times.length ? Math.min(...times) : Infinity;
}

export const MemoriaMixin = (Base) =>
  class extends Base {
    _memoriaOn() {
      return this._app("memoria_on", false) === true;
    }

    _memoColor(id) {
      return colorById(id) || EXTRA[id] || this._accent();
    }

    /**
     * Asks the server again (the trechos of this person; in the Tela cheia, 1.89.0, the house's, every block, like the
     * Tela cheia of the MemorIA); fresh: past its cache (Configurações).
     */
    async _loadMemoria(fresh = false) {
      if (!this.api || !this.api.memoriaNow) return;
      this._memoBusy = true;
      this._memoAt = Date.now();
      const casa = !!this._full;
      try {
        this._memo = await this.api.memoriaNow(fresh, new Date(), casa);
        this._memoCasa = casa;
      } catch (err) {
        this._memo = { ligado: true, encontrado: true, erro: err.message || String(err), trechos: [] };
      }
      this._memoBusy = false;
      this._memoUntil = memoNextChange(this._memo.trechos);
      this.requestUpdate();
    }

    /**
     * Integrações › MemorIA › Voltar para a folha de agora, in ms (3 minutes by default). 1.150.0: inside the CorrerIA, the
     * Recolher of its Conversa (Configurações › Opções › Tela cheia), that it tells in {conversa: {recolher_ms}}.
     */
    _memoBackMs() {
      const rec = this._embedChat && this._conv ? recolherMs(this._conv.recolher_ms) : 0;
      if (rec) return rec;
      const mins = Number(this._app ? this._app("memo_back", null) : null);
      return Number.isInteger(mins) && mins >= 1 && mins <= MEMO_BACK_MAX.minutos ? mins * 60000 : MEMO_BACK_MS;
    }

    /** 1.150.0: the integration on and answering (also with no sheet at any time). */
    _memoResponde() {
      const m = this._memo;
      return !!(this._memoriaOn() && m && m.ligado && m.encontrado !== false && !m.erro);
    }

    /** 1.150.0: the Fixar of the sheet opened by the button (on this device): it doesn't leave by itself. */
    _memoFixa() {
      return guardado.get(MEMO_FIXA_KEY) === "1";
    }

    _memoFixar(on = !this._memoFixa()) {
      guardado.set(MEMO_FIXA_KEY, on ? "1" : null);
      this._memoArmar();
      this.requestUpdate();
    }

    /** 1.150.0: inside the CorrerIA, the sheet opened by the button goes where its Conversa goes. */
    _memoNaConversa() {
      return !!(this._embedChat && this._memoForce);
    }

    /** 1.150.0: the sheet on the screen, opened by the button, is the last one opened on this device. */
    _memoGuardar(t) {
      if (t && this._memoForce) guardado.set(MEMO_ULTIMA_KEY, JSON.stringify({ folha_id: t.folha_id || null, bloco_id: t.bloco_id || "" }));
    }

    _memoUltima() {
      try {
        return JSON.parse(guardado.get(MEMO_ULTIMA_KEY) || "null");
      } catch {
        return null;
      }
    }

    /**
     * 1.150.0: the CorrerIA told whether its Conversa is open: it opening takes the sheet away (they share the place).
     * 1.184.0 (o dono: "se eu fixar o conversar e o anotacoes, deve ficar um embaixo do outro"): the sheet fixed stays,
     * under the Conversa (the .pn-junto of the painel.js).
     * 1.197.3 (o dono: «quando nenhum esta pinado, o youtube deve seguir o mesmo padrao de clicar em anotacoes ou conversar,
     * ele mostra somente o youtube no lado direito, quando pina é que muda a regra»): the YouTube of the CorrerIA opening
     * (youtube_aberto) takes the sheet away too, the same as the Conversa; the sheet fixed stays, under it.
     */
    _memoConversa(antes, agora) {
      const abriu = (k) => !!(agora && agora[k]) && !(antes && antes[k]);
      if ((abriu("aberta") || abriu("youtube_aberto")) && this._memoForce && !this._memoFixa()) this._memoAbrir(false);
      else if (this._memoForce && (antes && antes.recolher_ms) !== (agora && agora.recolher_ms)) this._memoArmar();
    }

    /** 1.175.0: blocos disponíveis para escolher no título da folha na Tela cheia (todos do MemorIA, ou os dos trechos). */
    _memoBlocos() {
      const m = this._memo;
      const trechos = (m && m.trechos) || [];
      const porId = new Map();
      for (const t of trechos) if (t.bloco_id && !porId.has(t.bloco_id)) porId.set(t.bloco_id, t);
      const base = (m && Array.isArray(m.blocos) && m.blocos.length) ? m.blocos : [...porId.values()];
      return base.map((b) => {
        const t = porId.get(b.bloco_id);
        return t ? { ...b, inicio: t.inicio, agora: t.agora, amanha: t.amanha } : b;
      });
    }

    /** 1.175.0: reinicia o tempo de volta automática para a folha do horário atual/próximo (respeitando _memoBackMs e Fixar). */
    _memoArmarVolta() {
      clearTimeout(this._memoBack);
      if (this._memoForce && this._memoFixa()) return;
      if (!this._memoPick && !this._memoBloco && !this._memoPicker) return;
      this._memoBack = setTimeout(() => {
        this._memoPick = null;
        this._memoBloco = null;
        this._memoPicker = false;
        this._memoPickerQ = "";
        this._memoTop();
      }, this._memoBackMs());
    }

    _memoToggleBlocos() {
      this._memoPicker = !this._memoPicker;
      this._memoPickerQ = "";
      this._memoArmarVolta();
      this._memoArmar();
      this.requestUpdate();
    }

    _memoEscolherBloco(b) {
      this._memoBloco = b && b.bloco_id ? b.bloco_id : null;
      this._memoPick = null;
      this._memoPicker = false;
      this._memoPickerQ = "";
      if (b) this._memoGuardar(b);
      this._memoArmarVolta();
      this._memoArmar();
      this._memoTop();
    }

    /** 1.98.0: the Tela cheia, one time ahead (1) or back (-1); after 3 minutes without a step, the one of now again. */
    _memoStep(d) {
      const m = this._memo;
      const list = (m && m.trechos) || [];
      if (!list.length || (!list[0].agora && !this._memoForce)) return false;
      this._memoBloco = null;
      this._memoPicker = false;
      const at = this._memoPick ? Math.max(0, list.findIndex((t) => memoKey(t) === this._memoPick)) : 0;
      const to = Math.max(0, Math.min(list.length - 1, at + d));
      if (to === at) return false;
      this._memoPick = to ? memoKey(list[to]) : null;
      this._memoArmarVolta();
      this._memoGuardar(list[to]);
      this._memoArmar();
      this._memoTop();
      return true;
    }

    /**
     * 1.140.0 (o dono: "no tela cheia ao lado do conversar, caso use a integração memoria, ter botão para abrir o bloco de
     * anotações… se ele estiver fora do horário padrão dele, e eu clicar ali, ele deve sumir com a tela automaticamente, igual
     * acontece na parte do chat/conversar"): the button of the top of the Tela cheia opens the sheet also outside its time
     * (the next one, with ‹ and › to the others); opened like this, it leaves by itself after the Voltar para a folha de
     * agora without a touch (3 minutes by default; _memoArmar on every touch, wheel or key on it), or on the button again.
     */
    _memoAbrir(on = !this._memoForce) {
      clearTimeout(this._memoForceT);
      clearTimeout(this._memoBack);
      this._memoForce = !!on;
      this._memoPick = null;
      this._memoBloco = null;
      this._memoPicker = false;
      this._memoPickerQ = "";
      // 1.150.0: no sheet now: the last one opened here (memoAbrirEm), else the next
      const list = (this._memo && this._memo.trechos) || [];
      if (on && list.length) {
        const at = memoAbrirEm(list, this._memoUltima());
        if (at) this._memoPick = memoKey(list[at]);
        this._memoGuardar(list[at]);
      }
      this._memoArmar();
      this._memoTop();
    }

    /** The sheet opened by the button: counts again from now (any use of it); 1.150.0: fixed, never. */
    _memoArmar() {
      clearTimeout(this._memoForceT);
      if (!this._memoForce || this._memoFixa()) return;
      this._memoForceT = setTimeout(() => {
        this._memoForce = false;
        this._memoPick = null;
        this._memoBloco = null;
        this._memoPicker = false;
        this._memoPickerQ = "";
        this._memoTop();
      }, this._memoBackMs());
    }

    /** The trechos to show in the Tela cheia: some holds now, or the button opened the next ones. */
    _memoTem() {
      const m = this._memo;
      return !!(this._memoriaOn() && m && m.ligado && !m.erro && (m.trechos || []).length);
    }

    /** The button of the top of the Tela cheia (next to the Conversar): on while the sheet is on the screen. */
    _renderMemoBtn(chatAberta = false, fecharChat = null) {
      // 1.150.0 (o dono: "no correria tem que ter do lado esquerdo do botão conversa o botão de Anotações"): inside the CorrerIA,
      // always with the integration answering; it opens the sheet in the place of the Conversa (one or the other)
      if (this._embedChat) {
        if (!this._memoResponde()) return nothing;
        // 1.184.0: with the Conversa fixed (the pin of the CorrerIA), the sheet opens under it, and the Conversa stays
        const aberta = !!this._memoForce;
        const toque = () => {
          if (aberta) return this._memoAbrir(false);
          if (chatAberta && fecharChat && !(this._conv && this._conv.fixa)) fecharChat();
          this._memoAbrir(true);
        };
        return html`<button class="full-btn memo-btn ${aberta ? "on" : ""}" aria-pressed=${aberta ? "true" : "false"} @click=${toque} aria-label="Anotações do MemorIA" title="Anotações do MemorIA">${icon("notebook-pen")}<span class="top-lbl">Anotações</span></button>`;
      }
      if (!this._memoTem()) return nothing;
      const agora = !!this._memo.trechos[0].agora;
      const vis = (agora || !!this._memoForce) && !chatAberta;
      const tap = () => {
        if (chatAberta && fecharChat) { fecharChat(); if (!agora) this._memoAbrir(true); return; }
        if (vis && this._memoForce) this._memoAbrir(false);
        else if (vis) { clearTimeout(this._memoBack); this._memoPick = null; this._memoTop(); } // the one of now again
        else this._memoAbrir(true);
      };
      return html`<button class="full-btn memo-btn ${vis ? "on" : ""}" aria-pressed=${vis ? "true" : "false"} @click=${tap} aria-label="Anotações do MemorIA" title="Anotações do MemorIA">${icon("notebook-pen")}<span class="top-lbl">Anotações</span></button>`;
    }

    /** Draws the sheet again, from its top (another time: its text starts at the beginning). */
    _memoTop() {
      this.requestUpdate();
      Promise.resolve(this.updateComplete).then(() => {
        const ink = this.renderRoot && this.renderRoot.querySelector && this.renderRoot.querySelector(".memo-full .memo-ink");
        if (ink) ink.scrollTop = 0;
      });
    }

    /** From updated(): while Agora is open, once a minute and when the next start time comes. */
    _memoriaTick() {
      if (!this._ready || !this._memoriaOn() || this._memoBusy || this._view().name !== "now") return;
      const now = Date.now();
      // the Tela cheia turned on or off: the house's sheets or the person's, right away
      const same = !!this._memoCasa === !!this._full;
      if (same && this._memoAt && now - this._memoAt < 60000 && now < (this._memoUntil || Infinity)) return;
      this._loadMemoria();
    }

    /** full: the Tela cheia of Agora (1.88.0): the whole text, no Ver mais. */
    _renderMemoriaPanel(full = false) {
      const m = this._memo;
      const blocos = full ? this._memoBlocos() : [];
      // 1.150.0: opened by the button inside the CorrerIA, with no block that opens by itself: says so in the place of the sheet
      if (full && this._memoNaConversa() && this._memoResponde() && !(m.trechos || []).length && !blocos.length)
        return html`<div class="panel memo memo-full memo-vazia" id="memoria"><span class="sec-ic memo-ic">${icon("notebook-pen")}</span><span>Nenhum bloco do MemorIA abre sozinho.</span></div>`;
      if (!this._memoriaOn() || !m || !m.ligado || m.erro || (!(m.trechos || []).length && !(full && this._memoForce && blocos.length))) return nothing;
      // only the sheet that holds now (the MemorIA 1.14.0 may have none: the time of the one before is over); the next
      // ones only say when to ask again (memoNextChange)
      const now = (m.trechos || [])[0] && m.trechos[0].agora ? m.trechos[0] : null;
      // 1.140.0: in the Tela cheia, the button of the top opens it also outside its time (_memoForce)
      const forced = full && !!this._memoForce;
      if (!now && !forced) return nothing;
      // 1.98.0: in the Tela cheia, ‹ and › (or the arrows of the keyboard) step through the next times without leaving
      // it; 1.175.0: tocar no título do bloco abre a lista para escolher outro bloco (com volta automática após X min sem uso)
      const list = full ? (m.trechos || []) : [now];
      const at = full && this._memoPick ? Math.max(0, list.findIndex((t) => memoKey(t) === this._memoPick)) : 0;
      const custom = full && this._memoBloco ? blocos.find((b) => b.bloco_id === this._memoBloco) || null : null;
      const cur = custom || list[at] || blocos[0];
      if (!cur) return nothing;
      const ahead = !!custom || at > 0 || !cur.agora; // a sheet of another time or manually chosen block
      const text = cur.texto || "";
      // MemorIA 1.32.0: with the bold, the bigger and the colors (the plain text only says how long it is)
      const ink = cur.texto_formatado || text;
      const long = !full && memoLong(text);
      const open = full || (!!this._memoOpen && long);
      const lines = ink.split("\n");
      const since = cur.inicio ? `desde ${cur.ontem ? "ontem às " : ""}${cur.inicio}${cur.fim ? ` até ${cur.fim}` : ""}` : "";
      const podeEscolher = full && blocos.length > 1;
      const pickerOpen = podeEscolher && !!this._memoPicker;
      const normQ = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
      const q = normQ(this._memoPickerQ);
      const filtrados = pickerOpen ? blocos.filter((b) => !q || normQ(b.bloco).includes(q) || normQ(b.titulo).includes(q)) : [];
      const picker = pickerOpen
        ? html`<div class="memo-picker" role="listbox" aria-label="Escolher bloco">
            ${blocos.length >= 6
              ? html`<div class="memo-pick-search"><input class="memo-pick-inp" type="search" placeholder="Procurar" aria-label="Procurar bloco" .value=${this._memoPickerQ || ""} @input=${(e) => { this._memoPickerQ = e.target.value; this._memoArmarVolta(); this.requestUpdate(); }}></div>`
              : nothing}
            <div class="memo-pick-lista" role="presentation" data-resultados>
            ${custom && list.length
              ? html`<button type="button" class="memo-pick-it memo-pick-back" data-resultado @click=${() => this._memoEscolherBloco(null)}>${icon("clock")}<span class="memo-pick-txt"><b>Voltar para o horário</b><small>${list[0].bloco} · ${list[0].amanha ? "amanhã " : ""}${list[0].inicio}</small></span></button>`
              : nothing}
            ${filtrados.length
              ? filtrados.map((b) => {
                  const ativo = b.bloco_id === cur.bloco_id;
                  const c = this._memoColor(b.cor);
                  return html`<button type="button" class="memo-pick-it ${ativo ? "on" : ""}" role="option" aria-selected=${ativo ? "true" : "false"} @click=${() => this._memoEscolherBloco(b)}>
                    <span class="memo-pick-dot" style=${`background:${c.fill}`}></span>
                    <span class="memo-pick-txt"><b>${b.bloco}</b>${b.inicio ? html`<small>${b.agora ? "agora" : `${b.amanha ? "amanhã " : ""}${b.inicio}`}</small>` : b.titulo ? html`<small>${b.titulo}</small>` : nothing}</span>
                    ${ativo ? icon("check", "memo-pick-ok") : nothing}
                  </button>`;
                })
              : html`<p class="memo-pick-empty">${BUSCA_NADA}</p>`}
            </div>
          </div>`
        : nothing;
      // like the sheet of the Agora of the MemorIA: the cover in the color of the block, the spiral, its paper and letters
      const titleEl = podeEscolher
        ? html`<button type="button" class="memo-name memo-name-btn" aria-haspopup="listbox" aria-expanded=${pickerOpen ? "true" : "false"} aria-label="Escolher outro bloco" title="Escolher outro bloco" @click=${() => this._memoToggleBlocos()}><span>${cur.bloco}${!custom && cur.outros ? html` <small>+${cur.outros}</small>` : nothing}</span>${icon("chevron-down", `memo-chev${pickerOpen ? " open" : ""}`)}</button>`
        : html`<span class="memo-name">${cur.bloco}${!custom && cur.outros ? html` <small>+${cur.outros}</small>` : nothing}</span>`;
      const sheet = html`<span class="memo-cover"></span><span class="memo-stack"></span>
        <span class="memo-leaf ${cur.papel || "pautado"}">
          <span class="memo-top">${titleEl}${full
            ? html`<span class="memo-nav">
                ${custom && list.length
                  ? html`<button type="button" class="memo-back-btn" @click=${() => this._memoEscolherBloco(null)} aria-label="Voltar para o horário" title="Voltar para o horário">${icon("clock")}<span>${list[0].inicio}</span></button>`
                  : list.length
                    ? html`<button class="memo-step" ?hidden=${at === 0} aria-label="Horário anterior" title="Horário anterior" @click=${() => this._memoStep(-1)}>${icon("chevron-left")}</button>
                        <span class="memo-pin ${ahead ? "next" : ""}">${icon("clock")}${cur.amanha ? "amanhã " : ""}${cur.inicio}</span>
                        <button class="memo-step" ?hidden=${at >= list.length - 1} aria-label="Próximo horário" title="Próximo horário" @click=${() => this._memoStep(1)}>${icon("chevron-right")}</button>`
                    : nothing}
              </span>${forced ? this._renderMemoFixar() : nothing}`
            : html`<span class="memo-pin">${icon("clock")}${cur.inicio}</span>`}</span>
          ${picker}
          ${!pickerOpen
            ? text.trim()
              ? html`<span class="memo-ink ${cur.letra === "normal" ? "normal" : ""} ${open ? "open" : ""}">${lines.map((l, i) => {
                  const ck = CHECK.test(l);
                  const body = ck ? l.replace(CHECK, "").trimStart() : l;
                  // 1.167.0 (o dono: "sem quebra de linha"): a quebra vai dentro da linha; solta entre dois elementos, o
                  // -webkit-box do .memo-ink (o Ver mais) a jogava fora e as linhas ficavam emendadas
                  const nl = i < lines.length - 1 ? "\n" : "";
                  return ck ? html`<span class="ck ${DONE.test(l) ? "done" : ""}"><span class="box">${icon("check")}</span><span>${inked(body)}</span>${nl}</span>` : html`<span>${inked(body)}${nl}</span>`;
                })}</span>`
              : html`<span class="memo-ink empty">Folha em branco.</span>`
            : nothing}
        </span>
        <span class="memo-spiral" aria-hidden="true">${RINGS}</span>`;
      // tapping opens the MemorIA (its address in Home Assistant), from the page around this one; not in the Tela cheia
      // (1.98.0: it would leave it), where the sheet stays here
      const label = custom ? `${cur.bloco}: bloco escolhido` : ahead ? `${cur.bloco}: a folha de ${cur.amanha ? "amanhã às " : ""}${cur.inicio}` : `${cur.bloco}: a folha de agora, ${since}`;
      const pad =
        m.painel && !full
          ? html`<a class="memo-pad" href=${m.painel} target="_top" aria-label=${label}>${sheet}</a>`
          : html`<div class="memo-pad" role="group" aria-label=${label}>${sheet}</div>`;
      const style = colorVars(this._memoColor(cur.cor), this._dark);
      // Tela cheia (1.93.0): only the sheet, no heading (the sheet says the block and the time), the height of the
      // screen; what doesn't fit scrolls inside the sheet (another time starts at the top: _memoTop)
      // 1.140.0 / 1.175.0: qualquer uso reinicia a contagem de volta automática (_memoArmar e _memoArmarVolta)
      const uso = () => { this._memoArmar(); this._memoArmarVolta(); };
      if (full) return html`<div class="panel memo memo-full${ahead ? " memo-ahead" : ""}${forced && !now ? " memo-aberta" : ""}" id="memoria" style=${style} @pointerdown=${uso} @wheel=${uso} @touchmove=${uso} @keydown=${uso}>${pad}</div>`;
      return html`<div class="panel memo" id="memoria" style=${style}>
        <div class="chores-head sec-head"><span class="sec-ic memo-ic">${icon("notebook-pen")}</span><span class="sec-tx"><span class="overline">MemorIA</span><small>${since}</small></span></div>
        ${pad}
        ${long ? html`<button class="add-line done-fold memo-more" tabindex="-1" aria-expanded=${open ? "true" : "false"} @click=${() => ((this._memoOpen = !open), this.requestUpdate())}>${icon(open ? "chevron-down" : "chevron-right")}<span>${open ? "Ver menos" : "Ver mais"}</span></button>` : nothing}
      </div>`;
    }

    /**
     * 1.159.0 (o dono, com o print do cartão ao lado dos Remédios de hoje: "o caderno pode se expandir sempre ao maximo que
     * der na borda que ele cabe e dai sim o ver mais no final"): no mosaico do Agora, o _mosaico chama com `medir` false
     * antes de medir (as 6 linhas de sempre) e true depois de esticar: a folha mostra as linhas que cabem no cartão
     * (--memo-linhas) e, com o texto inteiro à vista, o Ver mais some (data-cabe).
     */
    _memoEncher(medir) {
      const p = this.renderRoot && this.renderRoot.querySelector(".now-grade .panel.memo");
      if (!p) return;
      p.removeAttribute("data-cabe");
      const ink = p.querySelector(".memo-ink:not(.open):not(.empty)");
      if (!ink) return;
      ink.style.removeProperty("--memo-linhas");
      if (!medir) return;
      ink.style.setProperty("--memo-linhas", "none"); // o texto inteiro, para saber a altura dele
      const tudo = ink.scrollHeight;
      const cabe = ink.clientHeight;
      if (tudo <= cabe + 1) return p.setAttribute("data-cabe", "");
      const linha = parseFloat(getComputedStyle(ink).lineHeight) || 28;
      ink.style.setProperty("--memo-linhas", Math.max(1, Math.floor((cabe + 1) / linha)));
    }

    /** 1.150.0: the Fixar at the top of the sheet opened by the button, like the Fixar of the Conversa of the CorrerIA. */
    _renderMemoFixar() {
      const f = this._memoFixa();
      const label = f ? "Soltar a folha" : "Fixar a folha aberta";
      return html`<button class="memo-fixar ${f ? "on" : ""}" aria-pressed=${f ? "true" : "false"} aria-label=${label} title=${label} @click=${() => this._memoFixar(!f)}>${icon("pin")}</button>`;
    }

    /** Mais › Configurações › Integrações › MemorIA: Trechos no Agora (off by default), then whether it answers. */
    _renderMemoriaSettings() {
      const on = this._memoriaOn();
      const m = this._memo;
      const toggle = html`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Trechos no Agora</div><div class="hint" style="white-space:normal">A folha de agora do MemorIA, de cada pessoa.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveMemoria(e.target.checked)} aria-label="Trechos do MemorIA no Agora" /><span class="track"></span></label>
      </div>`;
      let state = nothing;
      if (on && m && m.ligado) {
        const tone = !m.encontrado ? "off" : m.erro ? "warn" : "ok";
        const n = (m.trechos || []).length;
        state = html`<div class="sub-op"><div class="sub-box"><div class="ai-state ${tone}" id="memoria-estado"><span class="dot"></span><div>
          <b>${!m.encontrado ? "MemorIA não encontrado" : m.erro ? "Não consegui falar com o MemorIA" : `Conectado ao MemorIA ${m.versao || ""}`}</b>
          <span>${!m.encontrado ? "Instale o MemorIA 1.13.0 ou mais novo no mesmo Home Assistant." : m.erro ? m.erro : n && m.trechos[0].agora ? `Agora: ${m.trechos[0].bloco}, desde ${m.trechos[0].inicio}.` : "Nada agora."}</span>
        </div></div></div></div>`;
      }
      // 1.99.0: on, in the Tela cheia: how long a next sheet stays before the one of now comes back
      const back = Number(this._app("memo_back", null)) || 3;
      const volta = (n) => this._saveAppPrefs({ memo_back: n === 3 ? null : n });
      const outro = outroNaHora(this, "memo_back", { pronta: MEMO_BACK.includes(back), atual: { n: back, unit: "minutos" }, max: MEMO_BACK_MAX, antes: "Depois de", rotulo: "Minutos até voltar", grava: (e) => volta(e.n) });
      const pronta = (n) => {
        outroFecha(this, "memo_back");
        volta(n);
      };
      const backRow = on
        ? html`<div class="sub-op"><div class="sub-box"><div class="field" id="memoria-volta">
            <span class="flabel">Voltar para a folha de agora</span>
            <div class="chip-row">${MEMO_BACK.map((n) => { const on = !outro.on && back === n; return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => pronta(n)}>${icon("hourglass")}<span>${n} min</span></button>`; })}${outro.botao}</div>
            ${outro.linha}
            <span class="field-hint">${icon("info")}<span>Na tela cheia, depois de ver os próximos horários.</span></span>
          </div></div></div>`
        : nothing;
      return html`<div class="panel" id="memoria-config">
        ${this._secHead("notebook-pen", "MemorIA")}
        ${toggle}
        ${state}
        ${backRow}
      </div>`;
    }

    async _saveMemoria(on) {
      if ((await this._saveAppPrefs({ memoria_on: on ? true : null })) === false) return;
      this._memo = null;
      this._memoAt = 0;
      if (on) await this._loadMemoria(true);
      else this.requestUpdate();
    }
  };

export const memoriaStyles = css`
  .panel.memo {
    padding: 0 0 6px;
    overflow: hidden;
  }
  .memo-ic {
    background: var(--cs);
    color: var(--ci);
  }
  /* the sheet of now, like a sheet of the MemorIA (its colors: the paper, the ink, the lines, the spiral) */
  .memo-pad {
    --paper: #fffcf3;
    --paper-back: #f4eddb;
    --paper-edge: #e3d9bf;
    --ink: #253354;
    --ink-soft: #5f6977; /* 1.221.0: como no MemorIA (o #7a7f90 dava 3,9 sobre o papel) */
    --rule: rgba(72, 125, 200, 0.3);
    --rule-dot: rgba(72, 105, 160, 0.38);
    --margin: rgba(226, 88, 88, 0.55);
    --wire: #9ba1aa;
    position: relative;
    display: block;
    margin: 4px 22px 18px 26px;
    color: inherit;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  :host([dark]) .memo-pad {
    --paper: #2a2622;
    --paper-back: #221f1c;
    --paper-edge: #3b3631;
    --ink: #f1e8d6;
    --ink-soft: #a99f8e;
    --rule: rgba(150, 180, 235, 0.15);
    --rule-dot: rgba(170, 190, 235, 0.24);
    --margin: rgba(240, 110, 110, 0.36);
    --wire: #8d9198;
  }
  .memo-cover {
    position: absolute;
    inset: 6px -6px -8px 4px;
    border-radius: 5px 13px 13px 5px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.14), transparent 45%), var(--c);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
  }
  .memo-stack {
    position: absolute;
    inset: 2px -2px -3px 1px;
    border-radius: 4px 10px 10px 4px;
    background: var(--paper-back);
    box-shadow: 1px 1px 0 var(--paper-edge), 2px 2px 0 var(--paper-back);
  }
  .memo-leaf {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-height: 150px;
    padding-bottom: 14px;
    border-radius: 4px 10px 10px 4px;
    background: var(--paper);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }
  .memo-leaf.pautado::before {
    /* the red margin line */
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 40px;
    width: 1.5px;
    background: var(--margin);
    pointer-events: none;
  }
  .memo-top {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    padding: 4px 12px 0 50px;
    color: var(--ink-soft);
    font-family: ${unsafeCSS(FONT_HAND)};
    font-size: 19px;
  }
  .memo-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-name small {
    font-size: 15px;
  }
  /* 1.175.0: título clicável na Tela cheia para trocar de bloco */
  .memo-name-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px 4px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .memo-name-btn > span {
    min-width: 0;
    padding: 2px 6px 2px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-chev {
    width: 17px;
    height: 17px;
    flex: none;
    opacity: 0.72;
    transition: transform 0.15s;
  }
  .memo-chev.open {
    transform: rotate(180deg);
  }
  .memo-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--ci) 35%, transparent);
    background: color-mix(in srgb, var(--ci) 14%, transparent);
    color: var(--ci);
    font-family: var(--rv-body);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .memo-back-btn .i {
    width: 15px;
    height: 15px;
  }
  .memo-picker {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 14px 14px 50px;
    font-family: var(--rv-body);
  }
  .memo-pick-lista {
    display: contents;
  }
  .memo-pick-search {
    margin-bottom: 4px;
  }
  .memo-pick-inp {
    width: 100%;
    box-sizing: border-box;
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--paper-edge);
    background: color-mix(in srgb, var(--ink) 5%, var(--paper));
    color: var(--ink);
    font: inherit;
    font-size: 15px;
  }
  .memo-pick-it {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--paper-edge);
    border-radius: 12px;
    background: color-mix(in srgb, var(--paper-back) 55%, var(--paper));
    color: var(--ink);
    font: inherit;
    font-size: 15px;
    text-align: left;
    cursor: pointer;
  }
  .memo-pick-it.on {
    border-color: var(--ci);
    background: color-mix(in srgb, var(--ci) 14%, var(--paper));
  }
  .memo-pick-back {
    border-style: dashed;
    color: var(--ci);
  }
  .memo-pick-back .memo-pick-txt small {
    color: inherit;
    opacity: 0.82;
  }
  .memo-pick-back .i {
    width: 18px;
    height: 18px;
    flex: none;
  }
  .memo-pick-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    flex: none;
  }
  .memo-pick-txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .memo-pick-txt b {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-pick-txt small {
    font-size: 13px;
    color: var(--ink-soft);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-pick-ok {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--ci);
  }
  .memo-pick-empty {
    margin: 12px 4px;
    color: var(--ink-soft);
    font-size: 14px;
  }
  .memo-pin {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: none;
    color: var(--ci);
  }
  :host([dark]) .memo-pin {
    color: var(--c);
  }
  .memo-pin .i {
    width: 15px;
    height: 15px;
  }
  /* 1.98.0: the Tela cheia: ‹ the time › (a next one: in the color of the ink, not of now) */
  .memo-nav {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
  }
  .memo-pin.next {
    color: var(--ink);
    font-weight: 700;
  }
  .memo-step {
    width: 38px;
    height: 38px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: var(--ink-soft);
    background: color-mix(in srgb, var(--ink-soft) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--ink-soft) 25%, transparent);
    font: inherit;
    cursor: pointer;
  }
  /* 1.152.2 (o dono: "o modo fixar das anotações deixar o mesmo botão da conversa"): o Fixar da folha aberta pelo botão é
     o da Conversa do CorrerIA na Tela cheia: só o alfinete, num círculo de 40 px, o fundo na cor do bloco clarinha e, fixado,
     cheio */
  .memo-fixar {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
    color: var(--ci);
    background: color-mix(in srgb, var(--ci) 17%, transparent);
    border: 0;
    font: inherit;
    cursor: pointer;
  }
  .memo-fixar .i {
    width: 20px;
    height: 20px;
  }
  .memo-fixar.on {
    color: var(--paper);
    background: var(--ci);
  }
  .memo-vazia {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px;
    color: var(--rv-muted);
  }
  .memo-step[hidden] {
    display: grid;
    visibility: hidden;
  }
  .memo-step .i {
    width: 22px;
    height: 22px;
  }
  .memo-ink {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 6;
    overflow: hidden;
    padding: 0 16px 0 50px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--ink);
    font-family: ${unsafeCSS(FONT_HAND)};
    font-size: 22px;
    font-weight: 500;
    line-height: 28px;
    background-position: 0 0;
  }
  .memo-ink.normal {
    font-family: var(--rv-body);
    font-size: 16px;
    font-weight: 400;
  }
  .memo-ink.open {
    display: block;
    -webkit-line-clamp: unset;
  }
  .memo-ink.empty {
    color: var(--ink-soft);
  }
  .pautado .memo-ink {
    background-image: repeating-linear-gradient(to bottom, transparent 0 27px, var(--rule) 27px 28px);
  }
  .quadriculado .memo-ink {
    background-image: linear-gradient(var(--rule) 1px, transparent 1px), linear-gradient(90deg, var(--rule) 1px, transparent 1px);
    background-size: 28px 28px;
  }
  .pontilhado .memo-ink {
    background-image: radial-gradient(circle at 1px 1px, var(--rule-dot) 1.4px, transparent 1.9px);
    background-size: 28px 28px;
    background-position: 10px 26px;
  }
  /* Caixas de marcar, as in the MemorIA: ☐ to do, ☑ done (crossed out) */
  .memo-ink .box {
    display: inline-grid;
    place-items: center;
    width: 19px;
    height: 19px;
    margin-right: 8px;
    vertical-align: -2px;
    border: 2px solid var(--ink-soft);
    border-radius: 5px;
    color: transparent;
  }
  .memo-ink .box .i {
    width: 13px;
    height: 13px;
    stroke-width: 3;
  }
  .memo-ink .ck.done .box {
    background: var(--ci);
    border-color: var(--ci);
    color: var(--paper);
  }
  /* MemorIA 1.32.0: a part in bold, bigger (for a title, in the same line of the paper) or in a color, as there */
  .memo-ink .fmt.b {
    font-weight: 700;
  }
  .memo-ink .fmt.big {
    font-size: 1.35em;
  }
  .memo-ink .fmt[class*="c-"] {
    color: var(--fc);
  }
  .memo-ink .c-vermelho { --fc: #c42a1f; }
  .memo-ink .c-laranja { --fc: #b45309; }
  .memo-ink .c-verde { --fc: #3f7a17; }
  .memo-ink .c-azul { --fc: #0b67a8; }
  .memo-ink .c-lilas { --fc: #6d3fd6; }
  :host([dark]) .memo-ink .c-vermelho { --fc: #ff7a70; }
  :host([dark]) .memo-ink .c-laranja { --fc: #ffa23e; }
  :host([dark]) .memo-ink .c-verde { --fc: #8bd45f; }
  :host([dark]) .memo-ink .c-azul { --fc: #62b5ff; }
  :host([dark]) .memo-ink .c-lilas { --fc: #b99bff; }
  .memo-ink .ck.done .box ~ span {
    text-decoration: line-through;
    opacity: 0.7;
  }
  .memo-spiral {
    position: absolute;
    left: -11px;
    top: 10px;
    bottom: 10px;
    width: 30px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    z-index: 2;
    pointer-events: none;
  }
  .memo-spiral i {
    position: relative;
    height: 10px;
  }
  .memo-spiral i::before {
    content: "";
    position: absolute;
    left: 17px;
    top: 1px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--rv-surface, var(--rv-bg));
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.4);
  }
  .memo-spiral i::after {
    content: "";
    position: absolute;
    left: 0;
    top: 1px;
    width: 24px;
    height: 8px;
    border-radius: 5px;
    border: 2.2px solid var(--wire);
    border-right-color: transparent;
    transform: rotate(-9deg);
  }
  /* 1.160.1 (o dono: "o ver mais deve ficar igual o tomados"): o .add-line.done-fold do Tomados (n), cinza, a seta para
     o lado; só sobe um pouco, para ficar junto da folha */
  .memo-more {
    margin-top: -6px;
  }
  a.memo-pad:active .memo-leaf {
    filter: brightness(0.97);
  }
  /* computer: the inside lines up with the page, like the other sections */
  @media (min-width: 1000px) {
    .page:not(.cal-page) .panel.memo .memo-pad {
      margin-left: 12px;
      margin-right: 6px;
    }
    /* 1.159.0: no mosaico do Agora, a folha enche o cartão (esticado até o mais comprido da linha) e o Ver mais fica no
       fim; as linhas que cabem são o --memo-linhas do _memoEncher */
    .now-grade.mosaico > .panel.memo {
      display: flex;
      flex-direction: column;
    }
    .now-grade.mosaico > .panel.memo > .memo-pad {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .now-grade.mosaico > .panel.memo .memo-leaf {
      flex: 1 1 auto;
    }
    .now-grade.mosaico > .panel.memo .memo-ink {
      flex: 1 1 auto;
      min-height: 0;
      -webkit-line-clamp: var(--memo-linhas, 6);
    }
    .now-grade.mosaico > .panel.memo .memo-ink.open {
      -webkit-line-clamp: unset;
    }
    .now-grade.mosaico > .panel.memo > .memo-more {
      align-self: flex-start;
    }
    .now-grade.mosaico > .panel.memo[data-cabe] > .memo-more {
      display: none;
    }
    a.memo-pad:hover .memo-name {
      text-decoration: underline;
    }
  }
`;
