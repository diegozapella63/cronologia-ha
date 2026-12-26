// Recompensas: the scoreboard tab. Chores and maintenance with points, who did
// them, the period's prize and the history. Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG, repeat } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { foldText, everyLabel, parseMoney, PERIODS as PERIODS_DAY, periodOfHour } from "../../cronologia/rootfs/app/lib/kinds.js";
import { PERIODS, SCORE_MAX, periodLabel } from "../../cronologia/rootfs/app/lib/score.js";
import { dizQuem } from "../../cronologia/rootfs/app/lib/reveza.js";
import { colorById, colorVars, plural, clip, soNumero, cap, ymd, hm, fromYmd, startOfDay, addDays, dayDiff, dateShort, dayLabel, comE, naoDeu, WEEKDAYS } from "./util.js";
import { routineSub, routineLate, routineLateRank, byPeriod, partLeft, KIND_UI, anelDe } from "./models.js";
import { pathOf } from "./routes.js";
import { pessoaPorNome } from "../../cronologia/rootfs/app/lib/cores.js";
import { corPessoa } from "./donos.js";
import { timeField } from "./whenpick.js";
import { dobra, temTudo } from "./busca.js";
import { quandoBusca } from "./painel.js";
import { outroNaHora, outroFecha } from "./outro.js";

/** 1.159.0: as linhas que a busca da aba Recompensas olha, cartão por cartão (o resto do cartão é o título dele). */
export const REC_LINHAS = ".chore, .demerit, .ext-row, .hist-row, .prize-person, .prize-next, .mesada-row";

/**
 * 1.159.0 (o dono, com o print da aba Recompensas: "opção de procurar e de abrir/fechar aqui"): esconde, em cada cartão
 * da raiz, as linhas que não casam com q (já dobrado), e o dia do Extrato que ficou sem linha; o cartão sem nenhuma linha
 * que case (e sem o texto dele casar, como o placar) some inteiro. Devolve true quando algum cartão ficou.
 */
export function buscaRecompensas(raiz, q) {
  let algum = false;
  for (const p of raiz.querySelectorAll(":scope > .panel")) {
    const linhas = [...p.querySelectorAll(REC_LINHAS)];
    let tem = false;
    for (const l of linhas) {
      const v = !q || temTudo(l.textContent, q);
      l.toggleAttribute("data-busca-fora", !v);
      tem = tem || v;
    }
    for (const d of p.querySelectorAll(".ext-day")) {
      let n = d.nextElementSibling;
      let vivo = false;
      while (n && !n.classList.contains("ext-day")) {
        if (n.matches(REC_LINHAS) && !n.hasAttribute("data-busca-fora")) vivo = true;
        n = n.nextElementSibling;
      }
      d.toggleAttribute("data-busca-fora", !!q && !vivo);
    }
    const fica = !q || tem || (!linhas.length && temTudo(p.textContent, q));
    p.toggleAttribute("data-busca-fora", !fica);
    algum = algum || fica;
  }
  return algum;
}

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;
// a text of one line in a box that shows all of it (1.77.0): Enter doesn't break the line
const oneLine = (e) => e.key === "Enter" && !e.shiftKey && e.preventDefault();

const P_COLORS = ["turquesa", "rosa", "laranja", "lilas", "verde", "azul", "ouro", "coral", "menta", "indigo"];
const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();
// 1.144.0 (o dono: "teria que ter um TODOS, pois os dois pontuaram"): quem fez Todos, cada pessoa do placar com os pontos
// inteiros (o servidor: o TODOS do lib/home.js)
export const TODOS = "*";
const quemTxt = (who) => (who === TODOS ? "todos" : who);
// 1.219.0: outro, o placar que fecha a cada N dias, semanas ou meses
const NOUN = { semana: "semana", quinzena: "quinzena", mes: "mês", outro: "período" };
const THIS = { semana: "desta semana", quinzena: "desta quinzena", mes: "deste mês", outro: "deste período" };
const NEXT = { semana: "da próxima semana", quinzena: "da próxima quinzena", mes: "do próximo mês", outro: "do próximo período" };
const POR = { semana: "Por semana", quinzena: "Por quinzena", mes: "Por mês", outro: "Por período" };
const LAST = { semana: "Semana passada", quinzena: "Quinzena passada", mes: "Mês passado", outro: "Período passado" };
// o Outro do O placar fecha abre com o de agora
const CADA_DE = { semana: { n: 7, unit: "dias" }, quinzena: { n: 2, unit: "semanas" }, mes: { n: 1, unit: "meses" } };
// Starting points for the list of deméritos (tap to add).
const DEMERIT_IDEAS = [
  ["Toalha molhada na cama", 5],
  ["Louça suja na pia", 5],
  ["Roupa no chão", 3],
  ["Luz acesa sem ninguém", 2],
];
const DEMERIT_PICKS = [2, 3, 5, 10, 20];
const IN = { semana: "nesta semana", quinzena: "nesta quinzena", mes: "neste mês", outro: "neste período" };
// the Extrato closed shows only the newest lines
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");

export const RewardsMixin = (Base) =>
  class extends Base {
    // ------------------------------------------------------------ data

    _score() {
      return this._ix().score || null;
    }

    _scoreOn() {
      const s = this._score();
      return !!(s && s.enabled && s.participants.length);
    }

    /** What a line gives on the placar (a routine, maintenance or ResolvIA task with points); 0 with the placar off. */
    _scorePoints(e) {
      if (!this._scoreOn()) return 0;
      const k = e.kind;
      return k && k.points > 0 ? k.points : e.todo && e.todo.points > 0 ? e.todo.points : 0;
    }

    _participant(name) {
      const s = this._score();
      if (!s || !name) return "";
      const f = foldText(name);
      return s.participants.find((p) => foldText(p) === f || foldText(p).split(" ")[0] === f.split(" ")[0]) || "";
    }

    /**
     * The color of a person: 1.213.0, the one of Mais › Família (the server gives it to each person of the list: the one
     * chosen there or, without it, the color of their calendar or the next free one; lib/cores.js), found by the name
     * like the other apps find it. Not in the list: the color of their calendar when one calendar has their name
     * ("Pessoal (Aurora)", "Agenda do Davi"); the others get the next free color.
     */
    _pColor(name) {
      const p = pessoaPorNome((this._ix && this._ix().people) || [], name);
      const cor = p && colorById(p.cor);
      if (cor) return cor;
      const key = foldText(name || "");
      const map = this._pColors();
      if (map.has(key)) return map.get(key);
      const own = this._personCal(name);
      return own ? own.color : colorById(P_COLORS[0]);
    }

    _pColors() {
      const s = typeof this._score === "function" ? this._score() : null;
      const parts = (s && s.participants) || [];
      const cals = this._cals ? this._cals() : [];
      const c = this._pColorCache;
      if (c && c.cals === cals && c.parts === parts.join("|")) return c.map;
      const map = new Map();
      const used = new Set();
      for (const p of parts) {
        const own = this._personCal(p);
        if (own) {
          map.set(foldText(p), own.color);
          used.add(own.color.id);
        }
      }
      let k = 0;
      for (const p of parts) {
        if (map.has(foldText(p))) continue;
        while (k < P_COLORS.length - 1 && used.has(P_COLORS[k])) k++;
        const id = P_COLORS[k % P_COLORS.length];
        map.set(foldText(p), colorById(id));
        used.add(id);
      }
      this._pColorCache = { cals, parts: parts.join("|"), map };
      return map;
    }

    /** The calendar named after a person (only when exactly one visible calendar has their first name as a word). */
    _personCal(name) {
      const first = foldText(name || "").split(" ")[0];
      if (!first || !this._cals) return null;
      const hits = this._cals().filter((c) => !c.hidden && foldText(c.name).split(/[^a-z0-9]+/).includes(first));
      return hits.length === 1 ? hits[0] : null;
    }

    _me() {
      return (this._user && this._user.person) || "";
    }

    // ------------------------------------------------------------ who did it

    /** Mais › Placar › Marcar por outras pessoas: the initials of each person next to Feito, one tap each. */
    _pickWho() {
      return this._scoreOn() && this._app("who_pick", false) === true;
    }

    /** The initials buttons (A, D) of a routine or maintenance row: `go(person)` marks it done by them. */
    /** Who got the points of this item (the placar's entry, so a "Foi Aurora" shows); else who marked it. */
    _pointsWho(key, fallback = "") {
      const s = this._score();
      if (s && (s.entries || []).some((x) => x.key.startsWith(`${key}|+`))) return TODOS;
      const e = s && (s.entries || []).find((x) => x.key === key);
      return (e && e.who) || this._participant(fallback || "") || "";
    }

    /** Done with points: the initial of who got them, in their color, and the points. */
    _renderWon(who, points) {
      if (!who) return html`<span class="pts got">+${points}</span>`;
      if (who === TODOS) return html`<span class="won todos" title="Todos ganharam ${points}" aria-label="Todos ganharam ${points} ${points === 1 ? "ponto" : "pontos"}"><span class="won-who">${icon("users")}</span>+${points}</span>`;
      return html`<span class="won" style=${colorVars(this._pColor(who), this._dark)} title="${who} ganhou ${points}" aria-label="${who} ganhou ${points} ${points === 1 ? "ponto" : "pontos"}"><span class="won-who">${initial(who)}</span>+${points}</span>`;
    }

    /** Header of a Recompensas section: an icon tile like the Prêmios one, the name and a count. */
    _panelHead(ic, tone, title, small = "", { cls = "", smallCls = "", extra = nothing, anel = null, cor = "" } = {}) {
      // 1.180.0 (o dono, com a Rotina da casa: "deixa aquela mesma vibe ali do 3/5 do remédios… isso vale para todos esses
      // cards que tem quantidade X de X"): `anel` [feitos, total, atrasado] no lugar do «X de Y»
      const ring = anel && anel[1] ? html`<span class="head-anel" aria-label="${anel[0]} de ${anel[1]}">${anelDe(...anel)}</span>` : nothing;
      // 1.214.0: cor, o ícone na cor de quem o grupo é (o cômodo, a pessoa), como o de uma lista; o resto na cor do app
      const sic = cor ? html`<span class="sec-ic cor" style=${cor}>${icon(ic)}</span>` : html`<span class="sec-ic ${tone}">${icon(ic)}</span>`;
      // 1.221.0: o título e a contagem no .sec-tx: sem lugar para os dois na linha, a contagem desce para baixo do título
      return html`<div class="chores-head sec-head ${cls}">${sic}<span class="sec-tx"><span class="overline">${title}</span>${small ? html`<small class=${smallCls}>${small}</small>` : nothing}</span>${ring}${extra}</div>`;
    }

    /**
     * The circle of a routine: Marcar (Desmarcar when done). Feito em parte (1.91.0): filled as much as was done (done
     * today in part: the circle shows it, without the ✓).
     */
    _renderChk(r) {
      const part = r.part ? r.part.done : null;
      const full = !!r.done && !r.done.part;
      return html`<button class="chk ${full ? "on" : ""} ${part != null ? "part" : ""}" style=${part != null ? `--f:${Math.round(part * 100)}%` : ""} @click=${() => (r.done ? this._undoCheck(r, "rotina") : this._markDone(r, "rotina"))} aria-label="${r.done ? "Desmarcar" : "Marcar"} ${r.summary}">${full ? icon(r.done.skipped ? "skip-forward" : "check") : nothing}</button>`;
    }

    /** 1.159.0: demerito, os mesmos botões para um demérito (quem foi, e Todos: cada um perde os pontos). */
    _renderQuickWho(title, points, go, demerito = false) {
      const s = this._score() || { participants: [] };
      const people = s.participants.slice(0, 4);
      const um = (p) => (demerito ? `${title}: descontar de ${p} (−${points})` : `${p} fez ${title}${points > 0 ? ` (+${points})` : ""}`);
      const dica = (p) => (demerito ? `Foi ${p} (−${points})` : `${p} fez${points > 0 ? ` (+${points})` : ""}`);
      const todos = demerito ? `${title}: descontar de todos (−${points} cada)` : `Todos fizeram ${title}${points > 0 ? ` (+${points} cada)` : ""}`;
      const todosDica = demerito ? `Foram todos (−${points} cada)` : `Todos fizeram${points > 0 ? ` (+${points} cada)` : ""}`;
      return html`<div class="qwho" role="group" aria-label="${demerito ? "Quem foi" : "Quem fez"} ${title}">
        ${people.map((p) => html`<button class="qw-btn" style=${colorVars(this._pColor(p), this._dark)} aria-label=${um(p)} title=${dica(p)} @click=${() => go(p)}>${initial(p)}</button>`)}
        ${s.participants.length > 1 ? html`<button class="qw-btn todos" aria-label=${todos} title=${todosDica} @click=${() => go(TODOS)}>${icon("users")}</button>` : nothing}
      </div>`;
    }

    /**
     * Runs `run(who)`: `preset` when given (a person's button), else the person using the app
     * when they are on the scoreboard, otherwise asks.
     */
    _withWho(points, title, run, preset = null) {
      if (preset) return run(preset);
      if (!this._scoreOn() || !(points > 0)) return run("");
      const me = this._participant(this._me());
      if (me) return run(me);
      return this._openSheet("who", { points, title, run });
    }

    _doneToast(it, who, points, { reassignKey, undo }) {
      const others = this._scoreOn() && who && who !== TODOS && points > 0 ? this._score().participants.filter((p) => foldText(p) !== foldText(who)) : [];
      const text = who === TODOS && points > 0 ? `Feito por todos · +${points} cada` : who && points > 0 ? `Feito por ${who} · +${points}` : `${clip(it.summary, 26)}: feito`;
      if (others.length === 1 && reassignKey) {
        const other = others[0];
        this._showToast(text, { label: `Foi ${other}`, run: () => this.api.scoreReassign(reassignKey, other).then(() => this._showToast(`Pontos para ${other}`)).catch((err) => this._showToast(err.message)) });
      } else if (others.length > 1 && reassignKey) {
        this._showToast(text, { label: "Trocar", run: () => this._openSheet("who", { points, title: it.summary, run: (w) => this.api.scoreReassign(reassignKey, w).then(() => this._closeSheet()) }) });
      } else this._showToast(text, undo ? { label: "Desfazer", run: undo } : null);
    }

    /** 1.220.1: the server had it done today already (another person, another screen): no Feito and no points in the message. */
    _jaFeita(it, by) {
      this._haptic("light");
      this._showToast(`${clip(it.summary, 26)}: já foi feita hoje${by ? ` por ${quemTxt(by)}` : ""}`);
    }

    /** Feito em parte (1.91.0): how much of the next routine marked was done; Tudo (1) by default and after each mark. */
    _partFrac() {
      return this._part || 1;
    }

    /** 25% · 50% · 75% · Tudo, above the routines to do; then the person (or the circle) marks that much. */
    _renderPartPick() {
      const cur = this._partFrac();
      const opt = (f, label) =>
        html`<button class="part-opt ${cur === f ? "on" : ""}" aria-pressed=${cur === f ? "true" : "false"} @click=${() => ((this._part = f), this.requestUpdate())}><span class="pie" style="--f:${f * 100}%" aria-hidden="true"></span><span>${label}</span></button>`;
      return html`<div class="part-pick" role="group" aria-label="Quanto foi feito">${opt(0.25, "25%")}${opt(0.5, "50%")}${opt(0.75, "75%")}${opt(1, "Tudo")}</div>`;
    }

    /**
     * Feito em parte: that part of the points to who did it, the rest to the next day (Desfazer in the message). More
     * than what is left: the rest, all done.
     */
    _markPart(it, frac, by = null) {
      this._part = 1;
      if (this._view().name === "now") this._choresHold = true;
      if (((it.part && it.part.done) || 0) + frac > 0.99) return this._markDone(it, "rotina", by);
      const points = it.points > 0 ? Math.round(it.points * frac) : 0;
      return this._withWho(points, it.summary, async (who) => {
        if (this._sheet === "who") await this._closeSheet();
        try {
          const r = await this.api.checkPart(it.key, frac, who);
          if (r && r.ja) return this._jaFeita(it, r.by);
          this._haptic("success");
          const got = r && r.points > 0 && who ? ` por ${quemTxt(who)} · +${r.points}${who === TODOS ? " cada" : ""}` : "";
          this._showToast(`${clip(it.summary, 30)}: ${Math.round(frac * 100)}%${got} · o resto amanhã`, { label: "Desfazer", run: () => this.api.setCheck(it.key, false, "rotina").catch((err) => this._showToast(err.message)) });
        } catch (err) {
          this._showToast(naoDeu("Não consegui marcar", err));
        }
      }, by);
    }

    /**
     * 1.96.0: Feito em parte, after who did it: O resto amanhã (the part now, the rest goes to the next day) or Concluir
     * com 50% (done now with only that part of the points; nothing for tomorrow).
     */
    _renderPartSheet() {
      const { it, frac, by } = this._form;
      const pct = Math.round(frac * 100);
      const pts = it.points > 0 && this._scoreOn() ? Math.round(it.points * frac) : 0;
      const go = (fn) => Promise.resolve(this._closeSheet()).then(fn);
      return html`${this._sheetHead("Feito em parte")}
        <p class="sheet-note top">${clip(it.summary, 40)} · <b>${pct}%</b>${by ? ` por ${quemTxt(by)}` : ""}${pts ? html` · <b>+${pts}${by === TODOS ? " cada" : ""}</b>` : nothing}</p>
        <div class="sheet-actions part-ask">
          <button class="btn outline" @click=${() => go(() => this._markPart(it, frac, by))}>${icon("calendar-clock")}O resto amanhã</button>
          <button class="btn primary" @click=${() => go(() => this._finishPart(it, frac, by))}>${icon("circle-check")}Concluir com ${pct}%</button>
        </div>`;
    }

    /** O aviso do Feito: o «Foi…» e o Desfazer vão com a chave da resposta (1.222.1: a tela podia estar com o dia de antes). */
    _feitoToast(it, kind, who, points, r) {
      const key = (r && r.key) || it.key;
      this._doneToast(it, who, points, { reassignKey: key, undo: () => this.api.setCheck(key, false, kind).catch((err) => this._showToast(err.message)) });
    }

    /** Concluir com uma parte (1.96.0): done now, with only that part of the points; no rest for the next day. */
    _finishPart(it, frac, by = null) {
      this._part = 1;
      if (this._view().name === "now") this._choresHold = true;
      const points = it.points > 0 ? Math.round(it.points * frac) : 0;
      return this._withWho(points, it.summary, async (who) => {
        if (this._sheet === "who") await this._closeSheet();
        try {
          const r = await this.api.setCheck(it.key, true, "rotina", who, frac);
          if (r && r.ja) return this._jaFeita(it, r.by);
          this._haptic("success");
          this._feitoToast(it, "rotina", who, points, r);
        } catch (err) {
          this._showToast(naoDeu("Não consegui marcar", err));
        }
      }, by);
    }

    /** Chore (or repeating maintenance) done; `by`: the person chosen on the sheet. */
    _markDone(it, kind, by = null) {
      // Feito em parte: 25, 50 or 75% chosen above the routines; 1.96.0: first, whether the rest stays for tomorrow or
      // it ends with that part (what is left or less: the rest, all done, nothing to ask)
      if (kind === "rotina" && this._partFrac() < 1) {
        const frac = this._partFrac();
        if (((it.part && it.part.done) || 0) + frac > 0.99) return this._markPart(it, frac, by);
        return this._openSheet("parte", { it, frac, by });
      }
      // the last routine done here: Rotina da casa stays until you leave Agora (then all done = it leaves)
      if (kind === "rotina" && this._view().name === "now") this._choresHold = true;
      // 1.220.1: the rest of one done in part gives only what is left, as its line says
      const points = partLeft(it);
      return this._withWho(points, it.summary, async (who) => {
        if (this._sheet === "who") await this._closeSheet();
        try {
          const r = await this.api.setCheck(it.key, true, kind, who);
          if (r && r.ja) return this._jaFeita(it, r.by);
          this._haptic("success");
          this._feitoToast(it, kind, who, points, r);
        } catch (err) {
          this._showToast(naoDeu("Não consegui marcar", err));
        }
      }, by);
    }

    /** Maintenance done: moves to the next date (and the points go to who did it). */
    _maintDone(m, by = null, keepSheet = false) {
      return this._withWho(m.points || 0, m.summary, async (who) => {
        if (this._sheet && (!keepSheet || this._sheet === "who")) await this._closeSheet();
        try {
          const r = await this.api.maintDone(m.cal, m.uid, who);
          this._haptic("success");
          const next = r && r.next ? `Próxima em ${dateShort(fromYmd(r.next), new Date(this._now))}` : "";
          if (r && r.key) this._doneToast(m, who, m.points, { reassignKey: r.key });
          else this._showToast(next ? `Feito. ${next}` : "Feito", r && r.undo ? { label: "Desfazer", run: () => this.api.maintUndo(m.cal, m.uid).catch((err) => this._showToast(err.message)) } : null);
        } catch (err) {
          this._showToast(naoDeu("Não consegui", err));
        }
      }, by);
    }

    /** Pular a maintenance (1.80.0): not done this time; it goes to the next one, with no points. */
    async _maintSkip(m) {
      if (this._sheet) await this._closeSheet();
      try {
        const r = await this.api.maintSkip(m.cal, m.uid);
        this._haptic("light");
        const next = r && r.next ? `, próxima em ${dateShort(fromYmd(r.next), new Date(this._now))}` : "";
        const undo = r && r.undo ? () => this.api.maintUndo(m.cal, m.uid) : r && r.key ? () => this.api.setCheck(r.key, false, "manutencao") : null;
        this._showToast(`${clip(m.summary, 24)}: pulada${next}`, undo ? { label: "Desfazer", run: () => undo().catch((err) => this._showToast(err.message)) } : null);
      } catch (err) {
        this._showToast(naoDeu("Não consegui", err));
      }
    }

    /** Event sheet with Marcar por outras pessoas: one button per person instead of Feito. */
    _renderWhoButtons(points, go) {
      const s = this._score() || { participants: [] };
      return html`<div class="field who-act">
        <span class="flabel">Quem fez?${points > 0 ? html` <b>+${points}</b>` : nothing}</span>
        <div class="who-grid inline">
          ${s.participants.map(
            (p) => html`<button class="who-btn" style=${colorVars(this._pColor(p), this._dark)} @click=${() => go(p)}><span class="avatar">${initial(p)}</span><b>${p}</b></button>`,
          )}
          ${s.participants.length > 1 ? html`<button class="who-btn todos" @click=${() => go(TODOS)} aria-label="Todos fizeram${points > 0 ? `: +${points} para cada um` : ""}"><span class="avatar">${icon("users")}</span><b>Todos</b></button>` : nothing}
        </div>
      </div>`;
    }

    _renderWhoSheet() {
      const f = this._form;
      const s = this._score() || { participants: [] };
      // 1.180.0: a demérito (the search of the Tela cheia) asks who it was, with the points it takes, and no «Ninguém»
      const dm = !!f.demerito;
      return html`${this._sheetHead(dm ? "Quem foi?" : "Quem fez?")}
        <p class="sheet-note top">${clip(f.title || "", 40)}${f.points ? html` · <b>${dm ? "−" : "+"}${f.points} pontos</b>` : nothing}</p>
        <div class="who-grid">
          ${s.participants.map(
            (p) => html`<button class="who-btn" style=${colorVars(this._pColor(p), this._dark)} @click=${() => f.run(p)}>
              <span class="avatar xl">${initial(p)}</span><b>${p}</b>
            </button>`,
          )}
          ${s.participants.length > 1 ? html`<button class="who-btn todos" @click=${() => f.run(TODOS)} aria-label="${dm ? `Foram todos: −${f.points} para cada um` : `Todos fizeram${f.points ? `: +${f.points} para cada um` : ""}`}"><span class="avatar xl">${icon("users")}</span><b>Todos</b></button>` : nothing}
        </div>
        ${dm ? nothing : html`<button class="btn outline" style="width:100%" @click=${() => f.run("")}>${icon("x")}Ninguém do placar (sem pontos)</button>`}`;
    }

    // ------------------------------------------------------------ the tab

    _renderRewards() {
      const s = this._score();
      // off, the bar shows Rotinas instead (_shownView); this only while the index catches up
      if (!s || !s.enabled || !s.participants.length) return this._renderRoutinesTab();
      const now = new Date(this._now);
      const cur = s.current;
      const left = dayDiff(fromYmd(cur.end), now);
      const closes = left <= 1 ? "fecha hoje à meia-noite" : `fecha em ${plural(left, "dia", "dias")}`;
      const lead = s.leader;
      const total = s.rows.reduce((a, r) => a + r.points, 0);
      // 1.159.0 (o dono: "opção de procurar e de abrir/fechar aqui"): o Procurar no alto, com o Abrir tudo na mesma linha
      // (como em Mais › Calendários); o _buscaRecompensas, no updated, esconde as linhas e os cartões que não casam
      const lado = html`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`;
      return html`<section class="page rewards">
        ${this._renderHead("Recompensas", { text: `${cap(NOUN[s.period])} de ${cur.label} · ${closes}` })}
        ${this._buscaCampo("recompensas", "Procurar nas recompensas", false, lado)}${this._buscando("recompensas") ? this._buscaNada("recompensas", "rec-nada") : nothing}
        ${this._renderLastResult(s)}
        <div class="panel board">
          ${s.rows.length === 2 ? this._renderDuel(s, total) : this._renderRanking(s)}
          ${this._boardFoot(s, total)}
        </div>
        ${this._renderPrize(s)}
        ${this._renderMesada(s)}
        ${s.manual ? this._renderToScore() : nothing}
        ${s.manual ? this._renderFutureScore() : nothing}
        ${this._renderDemerits(s)}
        ${this._renderExtrato(s)}
        ${this._renderHistory(s)}
      </section>`;
    }

    /** 1.159.0: a busca da aba Recompensas (no updated): as linhas e os cartões que não casam somem. */
    _buscaRecompensas() {
      const raiz = this.renderRoot && this.renderRoot.querySelector(".page.rewards");
      if (!raiz) return;
      const q = this._buscando("recompensas") ? dobra(this._busca.recompensas) : "";
      const algum = buscaRecompensas(raiz, q);
      const nada = raiz.querySelector("#rec-nada");
      if (nada) nada.hidden = algum || !q;
    }

    /** Who is ahead (and by how much), a tie, or nobody yet. */
    _boardFoot(s, total) {
      const lead = s.leader;
      return html`<div class="board-foot">${lead ? html`${icon("crown")}<span><b>${lead}</b> na frente${s.rows[1] ? ` por ${plural(s.rows[0].points - s.rows[1].points, "ponto", "pontos")}` : ""}</span>` : html`<span>${total ? "Empatados" : "Ninguém pontuou"}</span>`}</div>`;
    }

    /** Placar na tela cheia (Mais › Recompensas; on unless turned off): app.placar_cheia false is off. */
    _placarFullOn() {
      return this._app("placar_cheia", true) !== false;
    }

    /**
     * Agora › Placar (1.90.0): only in the Tela cheia (the screen of the house), with the placar on: the points of the
     * period and who is ahead, the same board as Recompensas.
     */
    /** 1.124.0: nav, the ‹ › of the block of the CorrerIA when the Placar is one of its lists. */
    /** 1.145.0 (o dono, no CorrerIA: "criar do placar o modo compacto e o modo conforto, que é o atual, para se eu quiser usar
     *  em um quadro menor, ele caber"): compacto, uma linha por pessoa, sem o duelo grande nem a linha de baixo. */
    _renderPlacarNow(nav = nothing, compacto = false) {
      if (!this._placarAqui()) return nothing;
      const s = this._score();
      const total = s.rows.reduce((a, r) => a + r.points, 0);
      return html`<div class="panel board now-board ${compacto ? "compacto" : ""}" id="placar-agora">
        ${this._panelHead("trophy", "gold", "Placar", nav === nothing ? s.current.label : "", { extra: nav })}
        ${compacto ? this._renderRanking(s) : s.rows.length === 2 ? this._renderDuel(s, total) : this._renderRanking(s)}
        ${compacto ? nothing : this._boardFoot(s, total)}
        ${compacto ? nothing : this._mesadaAlvos(s)}
      </div>`;
    }

    // ------------------------------------------------------------ Mesada pelos pontos (1.240.0, lib/mesada.js)

    /** Quanto falta para o que a pessoa quer comprar (o cofrinho do GerencIA), com a barra. */
    _mesadaFalta(m) {
      const pronto = m.falta <= 0;
      return html`<small>${pronto ? `Já dá para ${m.quer}` : `Faltam ${this._money(m.falta)} para ${m.quer}`}</small><span class="rank-bar"><i style="width:${Math.min(100, Math.max(0, (m.saldo / m.custa) * 100)).toFixed(1)}%"></i></span>`;
    }

    /** Recompensas › Mesada: o que os pontos já dão neste período, o que há no cofrinho e quanto falta. */
    _renderMesada(s) {
      const rows = s.mesada_agora || [];
      if (!rows.length) return nothing;
      return html`<div class="panel mesada" id="mesada">
        ${this._panelHead("wallet", "gold", `Mesada ${THIS[s.period]}`)}
        <div class="mesada-lista">${rows.map((m) => html`<div class="mesada-row" style=${colorVars(this._pColor(m.nome), this._dark)}>
          <span class="avatar">${initial(m.nome)}</span>
          <span class="rank-main"><b>${m.nome}</b>${m.saldo == null ? nothing : html`<small>No cofrinho: ${this._money(m.saldo)}</small>`}${m.quer ? this._mesadaFalta(m) : nothing}</span>
          <span class="rank-pts">${this._money(m.valor)}</span>
        </div>`)}</div>
      </div>`;
    }

    /** O Placar da Tela cheia: só quem quer comprar alguma coisa. */
    _mesadaAlvos(s) {
      const rows = (s.mesada_agora || []).filter((m) => m.quer);
      if (!rows.length) return nothing;
      return html`<div class="mesada-lista alvos">${rows.map((m) => html`<div class="mesada-row" style=${colorVars(this._pColor(m.nome), this._dark)}>
        <span class="avatar sm2">${initial(m.nome)}</span><span class="rank-main">${this._mesadaFalta(m)}</span>
      </div>`)}</div>`;
    }

    /**
     * Configurações › Opções › Placar › Mesada pelos pontos: para cada pessoa, um valor fixo e quanto vale cada ponto. Só com o
     * GerencIA ligado e que tenha os cofrinhos (1.209.0); sem ele, a chave diz o que falta.
     */
    _renderMesadaOpcao(s) {
      const m = s.mesada || { on: false, pessoas: {} };
      const g = (this._home && this._home.gerencia) || {};
      const tem = g.ligado && Array.isArray(g.cofrinhos);
      const on = m.on && this._app("gerencia_on", false) === true;
      const falta = on || tem ? "" : !g.ligado ? "Ligue antes o GerencIA em Integrações." : "Atualize o GerencIA para usar.";
      const muda = (nome, campo, texto) => {
        const v = parseMoney(texto) || 0;
        const de = m.pessoas[nome] || { fixo: 0, ponto: 0 };
        if (v !== de[campo]) this._scorePrefs({ mesada: { on: true, pessoas: { ...m.pessoas, [nome]: { ...de, [campo]: v } } } });
      };
      const campo = (nome, k, rotulo) => html`<label class="mesada-campo"><span>${rotulo}</span><span class="money"><span>R$</span><input type="text" inputmode="decimal" maxlength="10" placeholder="0,00" aria-label="${rotulo}, ${nome}" .value=${m.pessoas[nome] && m.pessoas[nome][k] ? m.pessoas[nome][k].toFixed(2).replace(".", ",") : ""} @change=${(e) => muda(nome, k, e.target.value)} /></span></label>`;
      return html`<div class="row switch-row">
          <div class="grow"><div class="label">Mesada pelos pontos</div><div class="hint">${falta || "Quando o placar fecha, o valor vai para o cofrinho no GerencIA."}</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} ?disabled=${!!falta} @change=${(e) => this._scorePrefs({ mesada: { ...m, on: e.target.checked } })} aria-label="Mesada pelos pontos" /><span class="track"></span></label>
        </div>
        ${on ? html`<div class="sub-op"><div class="sub-box mesada-op">${s.participants.map((n) => html`<div class="field mesada-quem"><span class="flabel">${icon("user-round", "lbl-ic")}${n}</span><div class="mesada-campos">${campo(n, "fixo", POR[s.period])}${campo(n, "ponto", "Por ponto")}</div></div>`)}</div></div>` : nothing}`;
    }

    /**
     * 1.145.0: which fixed lists of the panel have something to show now (the CorrerIA puts only those in its blocks).
     * 1.148.0: the Acontecendo agora only with something going on now (_pnAgoraTem, of the last draw of the panel).
     */
    _fixosTem() {
      return { agora: !!this._pnAgoraTem, aseguir: true, depois: true, tarefasdia: true, folha: !!this._folhaTem, placar: this._placarAqui() };
    }

    /** The Placar of the Tela cheia has something to show (1.124.0: the CorrerIA asks before putting it in a block). */
    _placarAqui() {
      try {
        return !!(this._fullOn && this._fullOn()) && this._scoreOn() && this._placarFullOn();
      } catch {
        return false; // before the data comes
      }
    }

    _renderDuel(s, total) {
      const [a, b] = s.participants.map((p) => s.rows.find((r) => r.name === p) || { name: p, points: 0, count: 0, demerits: 0 });
      // with deméritos a side can go below zero: measure both from the lowest
      const lo = Math.min(0, a.points, b.points);
      const span = a.points - lo + (b.points - lo);
      const share = span ? (a.points - lo) / span : 0.5;
      const side = (r, right) => html`<div class="duel-side ${right ? "right" : ""} ${s.leader === r.name ? "lead" : ""}" style=${colorVars(this._pColor(r.name), this._dark)}>
        <span class="avatar xl">${initial(r.name)}${s.leader === r.name ? html`<span class="crown">${icon("crown")}</span>` : nothing}</span>
        <b class="duel-name">${r.name}</b>
        <span class="duel-pts">${r.points}</span>
        <small>${plural(r.count, "tarefa", "tarefas")}${r.demerits ? html` · <span class="neg-text">${plural(r.demerits, "demérito", "deméritos")}</span>` : nothing}</small>
      </div>`;
      return html`<div class="duel">
          ${side(a, false)}
          <span class="duel-x">×</span>
          ${side(b, true)}
        </div>
        <div class="tug" style="--a:${this._pColor(a.name).fill};--b:${this._pColor(b.name).fill}" role="img" aria-label="${a.name} ${a.points} pontos, ${b.name} ${b.points} pontos">
          <span style="width:${(share * 100).toFixed(1)}%"></span>
        </div>`;
    }

    _renderRanking(s) {
      const max = Math.max(1, ...s.rows.map((r) => r.points));
      const bar = (r) => Math.max(0, (r.points / max) * 100).toFixed(1);
      return html`<div class="ranking">
        ${s.rows.map(
          (r, i) => html`<div class="rank-row ${s.leader === r.name ? "lead" : ""}" style=${colorVars(this._pColor(r.name), this._dark)}>
            <span class="rank-n">${i + 1}</span><span class="avatar">${initial(r.name)}</span>
            <span class="rank-main"><b>${r.name}</b><span class="rank-bar"><i style="width:${bar(r)}%"></i></span></span>
            <span class="rank-pts">${r.points}</span>
          </div>`,
        )}
      </div>`;
    }

    _renderLastResult(s) {
      const h = s.history && s.history[0];
      if (!h || h.delivered) return nothing;
      const now = new Date(this._now);
      if (dayDiff(now, fromYmd(h.end)) > 14) return nothing;
      const score = Object.values(h.totals || {}).join(" × ");
      return html`<div class="result-card ${h.winner ? "" : "tie"}" style=${h.winner ? colorVars(this._pColor(h.winner), this._dark) : ""}>
        <span class="result-ic">${icon("trophy")}</span>
        <div class="result-tx">
          <span class="overline">${LAST[s.period]} · ${periodLabel(h.start, h.end)}</span>
          <b>${h.winner ? `${h.winner} venceu` : "Empate"} <span class="result-score">${score}</span></b>
          ${h.reward ? html`<small>${h.winner ? "Prêmio" : "Prêmio em jogo"}: ${h.reward}</small>` : nothing}
        </div>
        ${h.winner && h.reward ? html`<button class="dose-btn agora" @click=${() => this._setDelivered(h.key, true)}>${icon("check")}Entregue</button>` : html`<button class="icon-btn" aria-label="Fechar" @click=${() => this._setDelivered(h.key, true)}>${icon("x")}</button>`}
      </div>`;
    }

    /** Prize of the period: one for whoever wins, or one for each person. */
    _renderPrize(s) {
      const cur = s.current;
      const nx = s.next;
      const per = (p) => Object.keys(p.prizes || {}).length > 0;
      const prizeOf = (p, n) => (p.prizes && p.prizes[n]) || p.reward || "";
      const curSet = per(cur) || !!cur.reward;
      const nextSet = per(nx) || !!nx.reward;
      // 1.179.0 (o dono, com o print do Prêmio desta semana: "espaçamento fora do padrão aqui"): o cabeçalho de todo
      // cartão (o _panelHead: o troféu num quadrado de 38 px, o título em 23 px, fecha pelo título) e, embaixo, a linha do
      // prêmio com o Definir; antes, o ícone de 44 px e o título pequeno em maiúsculas, com outro respiro
      return html`<div class="panel prize ${curSet ? "set" : ""}" id="premio">
        ${this._panelHead("trophy", "gold", `${per(cur) ? "Prêmios" : "Prêmio"} ${THIS[s.period]}`)}
        <div class="prize-head">
          ${per(cur) ? nothing : html`<div class="prize-tx">${cur.reward ? html`<b>${cur.reward}</b>` : html`<span class="prize-empty">Sem prêmio. Defina um para todos ou um para cada pessoa.</span>`}</div>`}
          <button class="text-btn" @click=${() => this._openPrize("current")}>${icon(curSet ? "pencil" : "plus")}${curSet ? "Mudar" : "Definir"}</button>
        </div>
        ${per(cur)
          ? html`<div class="prize-people">
              ${s.participants.map((n) => {
                const t = prizeOf(cur, n);
                return html`<div class="prize-person ${s.leader === n ? "lead" : ""}" style=${colorVars(this._pColor(n), this._dark)}>
                  <span class="avatar sm2">${initial(n)}</span>
                  <span class="pp-tx"><small>Se ${n} vencer</small>${t ? html`<b>${t}</b>` : html`<i>sem prêmio</i>`}</span>
                  ${s.leader === n ? html`<span class="pp-lead">${icon("crown")}</span>` : nothing}
                </div>`;
              })}
            </div>`
          : nothing}
        <div class="prize-next">
          <span>${icon("gift")}<span>${per(nx)
            ? html`${cap(NEXT[s.period].replace(/^d[ao] /, ""))}: <b>${s.participants.map((n) => `${n}: ${prizeOf(nx, n) || "sem prêmio"}`).join(" · ")}</b>`
            : nx.reward
              ? html`Prêmio ${NEXT[s.period]}: <b>${nx.reward}</b>`
              : `${cap(NEXT[s.period].replace(/^d[ao] /, ""))}: sem prêmio`}</span></span>
          <button class="text-btn" @click=${() => this._openPrize("next")}>${icon(nextSet ? "pencil" : "plus")}${nextSet ? "Mudar" : "Definir"}</button>
        </div>
      </div>`;
    }

    _openPrize(which) {
      const s = this._score();
      const p = which === "next" ? s.next : s.current;
      const per = p.prizes || {};
      const each = Object.keys(per).length > 0;
      this._openSheet("prize", {
        which,
        key: p.key,
        label: p.label,
        mode: each ? "cada" : "todos",
        shared: p.reward || "",
        per: Object.fromEntries(s.participants.map((n) => [n, per[n] || (each ? "" : p.reward || "")])),
      });
    }

    async _savePrize() {
      const f = this._form;
      const shared = f.mode === "todos" ? (f.shared || "").trim() : "";
      const per = f.mode === "cada" ? Object.fromEntries(Object.entries(f.per || {}).map(([n, t]) => [n, (t || "").trim()]).filter(([, t]) => t)) : {};
      await this._closeSheet();
      try {
        await this.api.scorePrizes(f.key, shared, per);
        this._haptic("success");
        this._showToast(shared || Object.keys(per).length ? (Object.keys(per).length ? "Prêmios salvos" : "Prêmio salvo") : "Prêmio apagado");
      } catch (err) {
        this._showToast(naoDeu("Não consegui salvar", err));
      }
    }

    _renderPrizeSheet() {
      const f = this._form;
      const s = this._score();
      const examples = ["Ex.: jantar fora", "Ex.: massagem", "Ex.: escolher o filme", "Ex.: folga da louça"];
      return html`${this._sheetHead(`Prêmio ${f.which === "next" ? NEXT[s.period] : THIS[s.period]}`)}
        <p class="sheet-note top">${cap(f.label || "")}</p>
        <div class="seg tipo-premio" role="radiogroup" aria-label="Tipo de prêmio">
          ${[
            ["todos", "O mesmo para todos"],
            ["cada", "Um para cada pessoa"],
          ].map(([k, l]) => html`<button class=${f.mode === k ? "on" : ""} role="radio" aria-checked=${f.mode === k ? "true" : "false"} @click=${() => this._setForm({ mode: k })}>${icon(k === "todos" ? "users" : "user-round")}<span>${l}</span></button>`)}
        </div>
        ${f.mode === "todos"
          ? html`<label class="field" data-sem-dobrar>
              <span class="flabel">Quem fizer mais pontos ganha</span>
              <textarea class="grow" rows="1" .value=${f.shared || ""} placeholder="Ex.: escolher o restaurante de domingo" maxlength="200" @keydown=${oneLine} @input=${(e) => this._setForm({ shared: e.target.value })}></textarea>
            </label>`
          : html`${s.participants.map(
                (n, i) => html`<label class="field" data-sem-dobrar style=${i ? "" : "margin-top:14px"}>
                  <span class="flabel">Se ${n} vencer</span>
                  <textarea class="grow" rows="1" .value=${(f.per && f.per[n]) || ""} placeholder=${examples[i % examples.length]} maxlength="200" @keydown=${oneLine} @input=${(e) => this._setForm({ per: { ...this._form.per, [n]: e.target.value } })}></textarea>
                </label>`,
              )}
              <span class="field-hint">${icon("info")}<span>Empate: ninguém leva.</span></span>`}
        <div class="sheet-actions">
          <button class="btn primary" @click=${() => this._savePrize()}>${icon("check")}Salvar</button>
        </div>`;
    }

    async _setDelivered(period, delivered) {
      try {
        await this.api.scoreDelivered(period, delivered);
        if (delivered) this._haptic("success");
      } catch (err) {
        this._showToast(err.message);
      }
    }

    /**
     * Para pontuar hoje › Concluídas hoje (n), closed until tapped (1.92.0): the routines and tasks with points done today,
     * the same lines as Agora's (the circle undoes; who got the points). 1.179.0 (o dono: "chamar de 'Concluidas hoje'
     * até porque é só as de hoje"): o «hoje» no nome.
     */
    _renderScoreDone(chores, tasks, now) {
      const n = chores.length + tasks.length;
      if (!n) return nothing;
      const open = !!this._scoreDoneOpen;
      return html`<button class="add-line done-fold score-done-fold" tabindex="-1" aria-expanded=${open ? "true" : "false"} @click=${() => ((this._scoreDoneOpen = !open), this.requestUpdate())}>
          ${icon(open ? "chevron-down" : "chevron-right")}<span>Concluídas hoje (${n})</span>
        </button>
        ${open
          ? html`${repeat(chores, (r) => r.key, (r) => this._choreRow(r, now))}
            ${repeat(tasks, (t) => t.key, (t) => html`<div class="chore todo done" data-resultado>
                <button class="chk sq on" @click=${() => this._todoDone(t, false)} aria-label="Reabrir ${t.summary}">${icon("check")}</button>
                <button class="chore-tx" data-abre @click=${() => this._abrirTarefa(t.key)}><b>${t.summary}</b><small>concluída · ${t.listName} · ResolvIA</small></button>
                <span class="pts got">+${t.points}</span>
              </div>`)}`
          : nothing}`;
    }

    /**
     * Rotinas futuras: the routines with points that are not for today, to do them earlier and score now. One that
     * comes back N days after done counts from the day it is marked. 1.179.0 (o dono: "as próximas rotinas chamar de
     * Rotinas futuras e criar em um novo card abaixo do 'para pontuar hoje'"): era o «Próximas rotinas (n)» recolhido no
     * fim do Para pontuar hoje; agora é o cartão #rotinas-futuras, que fecha pelo título (o aparelho lembra), fora das
     * férias.
     */
    _renderFutureScore() {
      if (this._awayNow && this._awayNow() && this._away()) return nothing;
      const ix = this._ix();
      const now = new Date(this._now);
      const pick = this._pickWho();
      const chores = (ix.routines || []).filter((r) => r.points > 0);
      const t = ymd(now);
      const todays = new Set(chores.map((r) => `${r.cal}|${r.uid}`));
      const list = (ix.catalog || [])
        .filter((c) => c.kind === "rotina" && c.points > 0 && !c.late && c.next > t && !todays.has(`${c.cal}|${c.uid}`) && !this._checkOf(c))
        .sort((a, b) => a.next.localeCompare(b.next) || (a.time || "").localeCompare(b.time || "") || a.summary.localeCompare(b.summary, "pt-BR"));
      if (!list.length) return nothing;
      // 1.167.0 (o dono: "organizar pela data em que vence (exemplo: primeiro as próximas amanhã, etc.)"): um título por
      // dia (Amanhã, Sexta, 20 de nov…), na ordem em que vencem
      const dias = [];
      for (const c of list) {
        const d = dias[dias.length - 1];
        if (d && d.ymd === c.next) d.list.push(c);
        else dias.push({ ymd: c.next, list: [c] });
      }
      return html`<div class="panel chores score-future" id="rotinas-futuras" data-resultados>
        ${this._panelHead("calendar-range", "ok", "Rotinas futuras", String(list.length))}
        <p class="future-note">Fez antes do dia? Marque aqui.</p>
              ${repeat(dias, (d) => d.ymd, (d) => html`<p class="future-dia">${icon("calendar-days")}<span>${dayLabel(fromYmd(d.ymd), now, { long: false })}</span><small>${d.list.length}</small></p>
              <div class="future-lista">${repeat(d.list, (c) => c.key, (c) => {
                const it = { key: c.key, summary: c.summary, points: c.points };
                // the day is in the title above; the line says the time, the back after and who
                const sub = [c.time || "", c.after ? `volta ${everyLabel(c.after)} depois` : "", dizQuem(c)].filter(Boolean).join(" · ");
                return html`<div class="chore future" data-resultado>
                  <button class="chk" @click=${() => this._markDone(it, "rotina")} aria-label="Marcar ${c.summary} como feita hoje"></button>
                  <button class="chore-tx" data-abre @click=${() => this._openIndexItem(c)}><b>${c.summary}</b>${pick || sub ? html`<small>${pick ? html`<span class="pts-inline">+${c.points}</span>${sub ? " · " : ""}` : nothing}${sub}</small>` : nothing}</button>
                  ${pick ? this._renderQuickWho(c.summary, c.points, (p) => this._markDone(it, "rotina", p)) : html`<span class="pts">+${c.points}</span>`}
                </div>`;
              })}</div>`)}
      </div>`;
    }

    _renderToScore() {
      const ix = this._ix();
      const now = new Date(this._now);
      const chores = (ix.routines || []).filter((r) => r.points > 0);
      // Modo férias: no maintenance to score (the routines are paused by the server), and it says so
      const away = this._awayNow && this._awayNow() ? this._away() : null;
      const maint = away ? [] : (ix.maint || []).filter((m) => m.points > 0 && m.state !== "ok");
      // ResolvIA tasks with points that are due (or were done) today
      const tasks = away ? [] : this._todos().items.filter((t) => t.points > 0 && (t.undated || (t.done ? t.days === 0 : t.overdue || t.days === 0)));
      const done = chores.filter((r) => r.done).length + tasks.filter((t) => t.done).length;
      const total = chores.length + tasks.length;
      // Marcar por outras pessoas: the initials on each row, as on the start screen
      const pick = this._pickWho();
      // what still gives points; the done ones of today at the end, folded (1.92.0: Concluídas (n), as on Agora)
      const openChores = byPeriod(chores.filter((r) => !r.done), now);
      const openTasks = tasks.filter((t) => !t.done);
      // 1.166.0 (o dono: "organiza primeiro os vencidos, está ficando sem organização"): uma lista só, os vencidos em
      // cima (as rotinas atrasadas, as tarefas atrasadas e a manutenção vencida), depois o resto; cada parte na ordem de
      // sempre (as rotinas pelo período, depois as tarefas, depois a manutenção)
      const linhas = [
        ...openChores.map((r) => ({ key: `r|${r.key}`, late: routineLateRank(r, now), row: () => html`<div class="chore" data-resultado>
            ${this._renderChk(r)}
            <button class="chore-tx" data-abre @click=${() => this._openIndexItem(r)}><b>${r.summary}</b><small class=${routineLate(r, now) ? "late" : ""}>${pick ? html`<span class="pts-inline">+${partLeft(r)}</span> · ` : nothing}${routineSub(r, now)}</small></button>
            ${pick ? this._renderQuickWho(r.summary, partLeft(r), (p) => this._markDone(r, "rotina", p)) : html`<span class="pts">+${partLeft(r)}</span>`}
          </div>` })),
        ...openTasks.map((t) => ({ key: `t|${t.key}`, late: !t.undated && t.overdue ? 2 : 0, row: () => html`<div class="chore" data-resultado>
            <button class="chk sq" @click=${() => this._todoDone(t, true)} aria-label="Concluir ${t.summary}"></button>
            <button class="chore-tx" data-abre @click=${() => this._abrirTarefa(t.key)}><b>${t.summary}</b><small class=${!t.undated && t.overdue ? "late" : ""}>${pick ? html`<span class="pts-inline">+${t.points}</span> · ` : nothing}${t.undated ? "sem prazo" : t.overdue ? "atrasada" : "hoje"} · ${t.listName} · ResolvIA</small></button>
            ${pick ? this._renderQuickWho(t.summary, t.points, (p) => this._todoDone(t, true, p)) : html`<span class="pts">+${t.points}</span>`}
          </div>` })),
        ...maint.map((m) => ({ key: `m|${m.key}`, late: m.days < 0 ? 2 : 0, row: () => html`<div class="chore maint-score" data-resultado>
            <span class="chk wrench ${m.state}">${icon("wrench")}</span>
            <button class="chore-tx" data-abre @click=${() => this._openIndexItem(m)}><b>${m.summary}</b><small>${pick ? html`<span class="pts-inline">+${m.points}</span> · ` : nothing}${m.days < 0 ? `venceu há ${plural(-m.days, "dia", "dias")}` : m.days === 0 ? "é hoje" : `em ${plural(m.days, "dia", "dias")}`} · manutenção</small></button>
            ${pick ? this._renderQuickWho(m.summary, m.points, (p) => this._maintDone(m, p)) : html`<button class="pts btn-pts" @click=${() => this._maintDone(m)}>${icon("check")}<span>+${m.points}</span></button>`}
          </div>` })),
      ];
      // 1.167.0 (o dono: "tem tarefas de ontem em atraso que não estão por primeiro"): os de um dia antes (o que ficou de
      // ontem também) em cima, depois os de hoje com o período passado, depois o resto
      const emOrdem = [2, 1, 0].flatMap((n) => linhas.filter((l) => l.late === n));
      return html`<div class="panel chores score-today" data-resultados>
        ${this._panelHead("star", "ok", "Para pontuar hoje", "", { anel: [done, total, emOrdem.some((l) => l.late)] })}
        ${openChores.length ? this._renderPartPick() : nothing}
        ${repeat(emOrdem, (l) => l.key, (l) => l.row())}
        ${total && !openChores.length && !openTasks.length && !maint.length ? html`<p class="empty-line all-done">${icon("circle-check")}Tudo pontuado hoje.</p>` : nothing}
        ${this._renderScoreDone(chores.filter((r) => r.done), tasks.filter((t) => t.done), now)}
        ${away
          ? html`<p class="empty-line away-line">${icon("plane")}<span><b>De férias até ${dayLabel(fromYmd(away.to), now, { long: false, cap: false })}</b>: rotinas, tarefas e manutenção pausadas.</span></p>`
          : html`${!chores.length && !maint.length && !tasks.length
              ? html`<p class="empty-line">Nenhuma tarefa com pontos hoje. Dê pontos às tarefas em <b>Adicionar › Rotina</b> ou <b>Manutenção</b>${this._resolviaOn() ? ", ou a uma tarefa no ResolvIA" : ""}.</p>`
              : nothing}`}
        ${away
          ? nothing
          : html`<div class="score-actions">
              <button class="btn outline sm" @click=${() => this._openSheet("extra", { who: this._participant(this._me()) || "", points: 10, title: "" })}>${icon("award")}Pontos avulsos</button>
            </div>`}
      </div>`;
    }

    // ------------------------------------------------------------ deméritos

    _demerits() {
      return this._app("demerits", null) || [];
    }

    _saveDemerits(list) {
      return this._saveAppPrefs({ demerits: list.length ? list : null });
    }

    async _addDemerit(title, points) {
      if ((await this._saveDemerits([...this._demerits(), { id: newId(), title, points }])) === false) return;
      this._haptic("light");
      this._showToast(`Demérito criado: ${clip(title, 28)} · −${points}`);
    }

    /** Tapping someone on a demérito: takes the points, with Desfazer. */
    async _markDemerit(d, who) {
      try {
        const r = await this.api.scoreDemerit(d.id, who);
        this._haptic("warning");
        this._showToast(`−${d.points}${who === TODOS ? " cada, para todos" : ` para ${who}`}: ${clip(d.title, 24)}`, {
          label: "Desfazer",
          run: () => this.api.scoreRemove(r.key).catch((err) => this._showToast(err.message)),
        });
      } catch (err) {
        this._showToast(err.message);
      }
    }

    _openDemeritForm(d = null) {
      this._openSheet("demerit", d ? { id: d.id, title: d.title, points: d.points, mode: "edit" } : { id: null, title: "", points: 5, mode: "add" });
    }

    async _saveDemeritForm(outro = false) {
      const f = this._form;
      const title = (f.title || "").trim();
      const points = Math.round(Math.abs(Number(f.points) || 0));
      if (!title || points < 1 || f.busy) return; // busy: o segundo toque, antes de gravar
      const list = this._demerits();
      const next = f.id ? list.map((x) => (x.id === f.id ? { ...x, title, points } : x)) : [...list, { id: newId(), title, points }];
      // 1.221.0: grava antes de fechar ou de limpar: se não deu, o aviso e a janela com o que foi escrito
      this._setForm({ busy: true });
      if ((await this._saveDemerits(next)) === false) return this._setForm({ busy: false });
      if (outro && !f.id) {
        // 1.188.0: a janela fica, limpa, com os mesmos pontos
        return this._abrirOutro(() => this._openSheet("demerit", { id: null, title: "", points, mode: "add" }));
      }
      if (this._janela) {
        // 1.209.0: na janela do CorrerIA, avisa salvo (ele fecha a moldura)
        this._janelaSalvo = true;
        return this._closeSheet();
      }
      await this._closeSheet();
      this._showToast(f.id ? "Demérito salvo" : `Demérito criado: ${clip(title, 28)} · −${points}`);
    }

    _deleteDemerit() {
      const f = this._form;
      this._openSheet("confirm", {
        title: "Apagar este demérito?",
        text: `“${clip(f.title || "", 40)}” sai da lista. Os pontos já descontados continuam no placar. Para devolver, tire cada um do placar no Extrato.`,
        label: "Apagar",
        danger: true,
        run: async () => {
          if ((await this._saveDemerits(this._demerits().filter((x) => x.id !== f.id))) === false) return;
          await this._closeSheet();
          this._showToast("Demérito apagado");
        },
      });
    }

    /** Recompensas › Deméritos: only the existing ones, to mark who did it (the list is set up in Mais › Placar). */
    _renderDemerits(s) {
      const list = this._demerits();
      if (!list.length) return nothing;
      // how many times each one was marked this period, by person
      const marks = (d) => {
        const by = {};
        for (const e of s.entries) if (e.kind === "demerito" && String(e.key).startsWith(`demerito|${d.id}|`)) by[e.who] = (by[e.who] || 0) + 1;
        return Object.entries(by).map(([w, n]) => `${w} ${n}×`).join(" · ");
      };
      const total = s.entries.filter((e) => e.kind === "demerito").length;
      // Modo férias: paused, like the routines (the server refuses them too)
      if (this._awayNow && this._awayNow())
        return html`<div class="panel chores demerits paused" id="demeritos">
          ${this._panelHead("thumbs-down", "late", "Deméritos", total ? `${plural(total, "vez", "vezes")} ${IN[s.period]}` : "tiram pontos")}
          <p class="dm-lead dm-away">${icon("plane")}<span>Pausados nas férias.</span></p>
        </div>`;
      return html`<div class="panel chores demerits" id="demeritos" data-resultados>
        ${this._panelHead("thumbs-down", "late", "Deméritos", total ? `${plural(total, "vez", "vezes")} ${IN[s.period]}` : "tiram pontos")}
        <p class="dm-lead">Toque em quem foi para descontar.</p>
        ${repeat(
          list,
          (d) => d.id,
          (d) => {
            const m = marks(d);
            // 1.159.0 (o dono: "coloca o A D dos deméritos igual lá de cima no para pontuar hoje e também coloca a opção
            // todos, que indica que os 2 passaram pelo demérito"): os botões redondos do _renderQuickWho, à direita do
            // nome, e os pontos na linha de baixo, como no Para pontuar hoje
            return html`<div class="demerit" data-resultado>
              <div class="dm-top">
                <div class="dm-tx"><b>${d.title}</b><small><span class="pts-inline neg">−${d.points}</span>${m ? ` · ${m} ${IN[s.period]}` : ""}</small></div>
                ${this._renderQuickWho(d.title, d.points, (p) => this._markDemerit(d, p), true)}
              </div>
            </div>`;
          },
        )}
      </div>`;
    }

    /** Mais › Placar › Deméritos: create, change and delete. */
    _renderDemeritsSettings() {
      const list = this._demerits();
      // 1.155.0 (o dono: "botão de procurar nos deméritos e também o botão de novo deve ficar no canto da direita… ou ficar
      // no mesmo padrão dos outros apps"): o Novo demérito como o Novo remédio de Mais › Rotinas (.cat-nova: na largura do
      // cartão no celular; no computador, 280 px à direita). 1.159.0 (o dono: "na aba recompensas coloca o procurar lá no
      // topo, igual nos outros, ele deve procurar nas duas sessões"): o Procurar saiu daqui e foi para o alto da tela
      // (_renderRewardsMais, a chave "rec"); procurando, o cartão sem nada que case some. 1.179.0 (o dono: "tirar o novo
      // demérito daqui, ele deve ir lá para o botão do topo de adicionar que já existe"): o + da barra (e o Adicionar do
      // alto no computador, o F2) cria o demérito nesta tela (o _addHere); o Novo demérito do fim, só com a lista vazia.
      const vistas = list.filter((d) => this._casa("rec", d.title));
      if (this._buscando("rec") && !vistas.length) return nothing;
      return html`<div class="panel chores demerits-set" id="demeritos-ajustes" data-resultados>
        ${this._secHead("thumbs-down", "Deméritos", "O que tira pontos de quem fizer.")}
        ${list.length
          ? repeat(
              vistas,
              (d) => d.id,
              (d) => html`<button class="demerit dm-edit" data-resultado @click=${() => this._openDemeritForm(d)}>
                <span class="dm-tx dm-nome">${d.title}</span>
                <span class="pts neg">−${d.points}</span>
                ${icon("chevron-right")}
              </button>`,
            )
          : html`<div class="chip-row dm-ideas">${DEMERIT_IDEAS.map(([t, n]) => html`<button class="pick" @click=${() => this._addDemerit(t, n)}>${icon("plus")}<span>${t} −${n}</span></button>`)}</div>`}
        ${list.length
          ? nothing
          : html`<div class="cat-nova">
              <button class="btn nova" @click=${() => this._openDemeritForm()}>${icon("plus")}Novo demérito</button>
            </div>`}
      </div>`;
    }

    _renderDemeritSheet() {
      const f = this._form;
      const n = Number(f.points) || 0;
      const custom = f.custom || (n > 0 && !DEMERIT_PICKS.includes(n));
      return html`${this._sheetHead(f.mode === "edit" ? "Editar demérito" : "Novo demérito")}
        <label class="field" data-sem-dobrar>
          <span class="flabel">O que foi</span>
          <textarea class="grow" rows="1" aria-required="true" .value=${f.title || ""} placeholder="Ex.: Toalha molhada na cama" maxlength="80" @keydown=${oneLine} @input=${(e) => this._setForm({ title: e.target.value })}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Quantos pontos tira</span>
          <div class="chip-row c4">
            ${DEMERIT_PICKS.map((v) => html`<button class="pick ${n === v && !custom ? "on" : ""}" @click=${() => this._setForm({ points: v, custom: false })}>${icon("thumbs-down")}<span>−${v}</span></button>`)}
            <button class="pick ${custom ? "on" : ""}" @click=${() => this._setForm({ custom: true })}>${icon("pencil")}<span>Outro</span></button>
          </div>
          ${custom
            ? html`<div class="time-row"><input type="text" inputmode="numeric" maxlength="4" class="num" .value=${String(n || "")} @input=${(e) => this._setForm({ points: Math.max(0, Math.min(1000, parseInt(soNumero(e), 10) || 0)) })} /><span class="tl">pontos</span></div>`
            : nothing}
        </div>
        <div class="sheet-actions">
          ${f.mode === "edit" ? html`<button class="btn danger" @click=${() => this._deleteDemerit()} aria-label="Apagar" title="Apagar">${icon("trash")}</button>` : nothing}
          ${f.mode === "edit" ? nothing : html`<button class="btn outline outro" ?disabled=${!(f.title || "").trim() || !(n > 0)} @click=${() => this._saveDemeritForm(true)}>${icon("plus")}Adicionar e abrir outro</button>`}
          <button class="btn primary" ?disabled=${!(f.title || "").trim() || !(n > 0)} @click=${() => this._saveDemeritForm()}>${icon(f.mode === "edit" ? "check" : "plus")}${f.mode === "edit" ? "Salvar" : "Adicionar"}</button>
        </div>`;
    }

    /** Recompensas › Pontos: a wrong score comes off the placar (what was done stays done). */
    async _removePoints(e) {
      try {
        await this.api.scoreRemove(e.key);
        const undo = () => this.api.scoreRestore(e.key).catch((err) => this._showToast(err.message));
        this._showToast(`${clip(e.title, 26)}: tirado do placar`, { label: "Desfazer", run: undo });
      } catch (err) {
        this._showToast(err.message);
      }
    }

    _renderExtraSheet() {
      const f = this._form;
      const s = this._score() || { participants: [] };
      const outro = !!f.custom || ![5, 10, 20, 30, 50].includes(Number(f.points));
      return html`${this._sheetHead("Pontos avulsos")}
        <p class="sheet-note top">Para o que não está na agenda.</p>
        <label class="field" data-sem-dobrar><span class="flabel">O que foi feito</span><textarea class="grow" rows="1" id="ex-title" aria-required="true" .value=${f.title} placeholder="Ex.: Lavou o carro" maxlength="120" @keydown=${oneLine} @input=${(e) => this._setForm({ title: e.target.value })}></textarea></label>
        <div class="field"><span class="flabel">Quem fez</span>
          <div class="chip-row">${s.participants.map((p) => html`<button class="pick person list ${f.who === p ? "on" : ""}" style=${corPessoa(this, p)} @click=${() => this._setForm({ who: p })}><span class="avatar sm">${initial(p)}</span><span>${p}</span></button>`)}${
            // 1.166.0 (o dono: "opção de Todos aqui para todos ganharem pontos"): cada pessoa do placar ganha os pontos
            s.participants.length > 1 ? html`<button class="pick person todos ${f.who === TODOS ? "on" : ""}" @click=${() => this._setForm({ who: TODOS })}><span class="avatar sm">${icon("users")}</span><span>Todos</span></button>` : nothing
          }</div>
        </div>
        <div class="field"><span class="flabel">Pontos</span>
          <div class="chip-row c3">
            ${[5, 10, 20, 30, 50].map((n) => html`<button class="pick ${Number(f.points) === n && !outro ? "on" : ""}" @click=${() => this._setForm({ points: n, custom: false })}>${icon("trophy")}<span>+${n}</span></button>`)}
            <button class="pick ${outro ? "on" : ""}" @click=${() => this._setForm({ custom: true })}>${icon("pencil")}<span>Outro</span></button>
          </div>
          ${outro ? html`<div class="time-row"><input type="text" inputmode="numeric" maxlength="4" class="num-input" .value=${String(f.points)} aria-label="Outro valor" @input=${(e) => this._setForm({ points: soNumero(e, true), custom: true })} /><span class="tl">pontos</span></div>` : nothing}
        </div>
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${!f.who || !(f.title || "").trim() || !Number(f.points)} @click=${() => this._saveExtra()}>${icon("trophy")}Dar ${Number(f.points) || 0} pontos${f.who === TODOS ? " a cada um" : ""}</button>
        </div>`;
    }

    async _saveExtra() {
      const f = this._form;
      try {
        await this.api.scoreExtra(f.who, Number(f.points), f.title.trim());
        this._haptic("success");
        await this._closeSheet();
        this._showToast(f.who === TODOS ? `+${f.points} para cada um` : `+${f.points} para ${f.who}`);
      } catch (err) {
        this._showToast(err.message);
      }
    }

    _renderHistory(s) {
      const h = s.history || [];
      if (!h.length) return nothing;
      const list = h.slice(0, 10);
      const wins = {};
      for (const x of h) if (x.winner) wins[x.winner] = (wins[x.winner] || 0) + 1;
      return html`<div class="panel history" data-resultados>
        ${this._panelHead("archive", "muted", "Histórico", Object.entries(wins).map(([n, c]) => `${n} ${c}`).join(" · "))}
        ${repeat(
          list,
          (x) => x.key,
          (x) => html`<div class="hist-row" data-resultado>
            <button class="hist-open" aria-label="Extrato de ${periodLabel(x.start, x.end)}" @click=${() => this._openPeriodLog(x)}>
              <span class="hist-ic ${x.winner ? "" : "tie"}" style=${x.winner ? colorVars(this._pColor(x.winner), this._dark) : ""}>${x.winner ? initial(x.winner) : "="}</span>
              <span class="hist-tx"><b>${x.winner ? `${x.winner} venceu` : "Empate"} · ${Object.values(x.totals || {}).join("\u00a0×\u00a0")}</b><small>${periodLabel(x.start, x.end)}${x.reward ? ` · ${x.reward}` : ""}</small></span>
              ${icon("chevron-right")}
            </button>
            ${/* 1.117.1 (o dono: "pq não aparece o verde ali no que já passou"; "no empate colocar um ícone igual o verde mas
                 outro que represente o empate"): toda vitória tem o prêmio para marcar, também sem o prêmio escrito; o empate,
                 o aperto de mãos (ninguém leva) */ ""}
            ${x.winner
              ? html`<button class="hist-gift ${x.delivered ? "on" : ""}" aria-pressed=${x.delivered ? "true" : "false"} aria-label="${x.delivered ? "Prêmio entregue" : "Marcar prêmio como entregue"}" @click=${() => this._setDelivered(x.key, !x.delivered)}>${icon(x.delivered ? "check" : "gift")}</button>`
              : html`<span class="hist-gift tie" role="img" aria-label="Empate: ninguém leva">${icon("handshake")}</span>`}
          </div>`,
        )}
      </div>`;
    }

    // ------------------------------------------------------------ Extrato

    /** Every change to the points, newest first: who won, lost, took, gave back. */
    /**
     * Extrato of this period (semana, quinzena or mês, as in Mais › Placar): every change to the points, the whole list
     * at once (1.130.2, PADROES.md, «A lista inteira de uma vez»; the owner: "sim", to take the Ver mais out): the older
     * lines come from the server by themselves, page after page, until the end.
     */
    _renderExtrato(s) {
      // a new period starts a new Extrato: what was loaded belongs to the old one
      if (this._extFor !== s.current.key) {
        this._extFor = s.current.key;
        this._extMore = [];
        this._extEnd = false;
      }
      const first = s.log || [];
      const low = first.length ? Math.min(...first.map((l) => l.id)) : Infinity;
      const list = [...first, ...(this._extMore || []).filter((l) => l.id < low)];
      const total = Math.max(s.log_count || 0, list.length);
      if (first.length && !this._extEnd && !this._extBusy && list.length < total) {
        const before = Math.min(...list.map((l) => l.id));
        Promise.resolve().then(() => this._loadExtrato(before, s.current));
      }
      // 1.159.0: o Abrir tudo e o Fechar tudo dos dias no título do cartão, à direita (o PADROES.md: o que fecha só o que
      // está dentro de um cartão); o Procurar é o do alto da aba (o _buscaRecompensas também olha estas linhas)
      const dobrar = html`<button type="button" class="dobrar-tudo" data-cabecas=".ext-dia > .ext-day" data-escopo="^.panel" data-min="1" hidden></button>`;
      return html`<div class="panel extrato">
        ${this._panelHead("file-text", "accent", `Extrato ${THIS[s.period]}`, list.length ? plural(total, "mudança", "mudanças") : "", { extra: list.length ? dobrar : nothing })}
        ${list.length ? this._extRows(list, s, new Map((s.entries || []).map((e) => [e.key, e])), { busca: "recompensas" }) : html`<p class="empty-line">Nada mexeu nos pontos ${IN[s.period]}.</p>`}
        ${this._extBusy ? html`<p class="empty-line">Carregando…</p>` : nothing}
      </div>`;
    }

    /**
     * The lines with a header per day. `live` (this period only): the entries still on the
     * placar; the × goes on the newest line of each.
     * 1.159.0 (o dono, no Extrato: "opção de abrir/retrair aqui pelo dia, opção de procurar e opção de abrir fechar
     * todos"): cada dia é um bloco (.ext-dia) que fecha e abre no título (.ext-day, com quantas linhas e a seta; os fechados
     * no _extFechados, pela data). `busca`: a chave do Procurar em volta; com algo escrito, os dias ficam abertos, para o
     * achado aparecer. `filtra`: só as linhas que casam (a janela do Extrato de um período; na aba, o _buscaRecompensas
     * esconde depois do desenho).
     * 1.165.3 (o dono, com o print dos dias: "colocar icone de dia algo assim aqui"): o calendário antes do nome do dia.
     */
    _extRows(list, s, live = null, { busca = "", filtra = false } = {}) {
      const now = new Date(this._now);
      const dayOf = (iso) => {
        const d = new Date(iso);
        const diff = dayDiff(d, now);
        return diff === 0 ? "Hoje" : diff === -1 ? "Ontem" : `${cap(WEEKDAYS[d.getDay()])}, ${dateShort(d, now)}`;
      };
      const fechados = this._extFechados || (this._extFechados = new Set());
      const procura = !!busca && this._buscando(busca);
      const seen = new Set();
      const dias = [];
      for (const l of list) {
        const k = ymd(new Date(l.at));
        let g = dias[dias.length - 1];
        if (!g || g.k !== k) dias.push((g = { k, label: dayOf(l.at), rows: [] }));
        const entry = live && l.key && !seen.has(l.key) && ["ganhou", "perdeu", "trocou", "voltou", "ajuste"].includes(l.type) ? live.get(l.key) : null;
        if (l.key) seen.add(l.key);
        if (filtra && !this._casa(busca, ...this._extBusca(l))) continue;
        g.rows.push(this._renderExtLine(l, s, entry, !!live));
      }
      return dias
        .filter((g) => g.rows.length)
        .map((g) => {
          const shut = fechados.has(g.k) && !procura;
          return html`<div class="ext-dia ${shut ? "shut" : ""}" data-dia=${g.k}>
            <button type="button" class="ext-day" tabindex="-1" aria-expanded=${shut ? "false" : "true"} @click=${() => this._extDobra(g.k)}>${icon("calendar-days", "ext-ic")}<span>${g.label}</span><small class="ext-n">${g.rows.length}</small>${icon(shut ? "chevron-right" : "chevron-down", "ext-seta")}</button>
            ${shut ? nothing : g.rows}
          </div>`;
        });
    }

    /** 1.159.0: um dia do Extrato fecha ou abre. */
    _extDobra(k) {
      const f = this._extFechados || (this._extFechados = new Set());
      if (f.has(k)) f.delete(k);
      else f.add(k);
      this.requestUpdate();
    }

    /** 1.159.0: o que o Procurar da janela do Extrato olha numa linha (as pessoas, o título e a frase dela). */
    _extBusca(l) {
      const base = [l.who, l.by, l.from, l.title, l.winner, l.reward].filter(Boolean);
      return l.type === "fechou" ? base : [...base, ...this._extText(l)];
    }

    async _loadExtrato(before, period) {
      this._extBusy = true;
      this.requestUpdate();
      try {
        const got = (await this.api.scoreLog(before, 40, period.start, period.end)) || [];
        const seen = new Set((this._extMore || []).map((l) => l.id));
        this._extMore = [...(this._extMore || []), ...got.filter((l) => !seen.has(l.id))];
        if (got.length < 40 || !got.some((l) => l.id < before)) this._extEnd = true;
      } catch (err) {
        this._showToast(err.message);
      }
      this._extBusy = false;
      this.requestUpdate();
    }

    /** Histórico › a period: its result and its Extrato (no ×: it is closed). */
    async _openPeriodLog(x) {
      this._buscaLimpar("plog"); // 1.159.0: cada abertura começa sem busca
      await this._openSheet("periodlog", { period: x, lines: null, end: false, busy: true });
      this._morePeriodLog();
    }

    async _morePeriodLog() {
      const f = this._form;
      if (!f || !f.period) return;
      const x = f.period;
      this._setForm({ busy: true });
      try {
        const before = f.lines && f.lines.length ? Math.min(...f.lines.map((l) => l.id)) : 0;
        const got = (await this.api.scoreLog(before, 60, x.start, x.end)) || [];
        if (!this._form || this._form.period !== x) return;
        const end = got.length < 60;
        this._setForm({ lines: [...(this._form.lines || []), ...got], end, busy: false });
        if (!end && got.length) this._morePeriodLog(); // 1.130.2: the whole list at once, page after page
      } catch (err) {
        if (this._form && this._form.period === x) this._setForm({ busy: false, lines: this._form.lines || [], end: true });
        this._showToast(err.message);
      }
    }

    _renderPeriodLogSheet() {
      const f = this._form;
      const s = this._score() || {};
      const x = f.period;
      const totals = Object.entries(x.totals || {});
      return html`${this._sheetHead(`Extrato · ${periodLabel(x.start, x.end)}`)}
        <div class="plog-result">
          <span class="hist-ic ${x.winner ? "" : "tie"}" style=${x.winner ? colorVars(this._pColor(x.winner), this._dark) : ""}>${x.winner ? initial(x.winner) : "="}</span>
          <span class="hist-tx"><b>${x.winner ? `${x.winner} venceu` : "Empate"}</b><small>${totals.map(([n, p]) => `${n} ${p}`).join(" × ")}${x.reward ? ` · ${x.reward}` : ""}</small></span>
        </div>
        ${f.lines && f.lines.length
          ? this._buscaCampo(
              "plog",
              "Procurar no extrato",
              !f.lines.some((l) => this._casa("plog", ...this._extBusca(l))),
              html`<button type="button" class="dobrar-tudo" data-cabecas=".ext-dia > .ext-day" data-escopo="^.sheet" data-min="1" hidden></button>`,
            )
          : nothing}
        <div class="extrato plog">
          ${f.lines == null
            ? html`<p class="empty-line">Carregando…</p>`
            : f.lines.length
              ? this._extRows(f.lines, s, null, { busca: "plog", filtra: true })
              : html`<p class="empty-line">Nada registrado nesse período.</p>`}
          ${f.lines && f.lines.length && !f.end ? html`<p class="empty-line">Carregando…</p>` : nothing}
        </div>`;
    }

    /** One line: "Davi tirou 10 pontos de Aurora", "Aurora ganhou 10 pontos, marcado por Davi". */
    _extText(l) {
      const same = (a, b) => foldText(a || "").split(" ")[0] === foldText(b || "").split(" ")[0];
      const who = l.who || "";
      const by = l.by && !same(l.by, who) ? l.by : "";
      const self = !!l.by && !by;
      const n = Math.abs(l.points || 0);
      const pts = plural(n, "ponto", "pontos");
      // the CorrerIA's tools say who asked through them (pelo Claude, pelo WhatsApp)
      const via = l.via === "ResolvIA" ? " no ResolvIA" : l.via === "Automação" ? " por automação" : ["Claude", "Gemini", "WhatsApp", "CorrerIA"].includes(l.via) ? ` pelo ${l.via}` : "";
      const t = l.title || "";
      const kindTag = l.kind === "extra" ? "Avulso: " : l.kind === "demerito" ? "Demérito: " : l.kind === "manutencao" ? "Manutenção: " : l.kind === "tarefa" ? "Tarefa do ResolvIA: " : "";
      switch (l.type) {
        case "ganhou":
          return [`${who} ganhou ${pts}${by ? `, marcado por ${by}` : ""}${via}`, `${kindTag}${t}`];
        case "perdeu":
          return [by ? `${by} tirou ${pts} de ${who}${via}` : `${who} perdeu ${pts}${via}`, `${kindTag}${t}`];
        case "tirou":
          if (l.points > 0) return [by ? `${by} devolveu ${pts} para ${who}` : `${who} recebeu ${pts} de volta`, `Tirado do placar: ${t}`];
          return [by ? `${by} tirou ${pts} de ${who}` : self ? `${who} tirou os próprios ${pts}` : `${who} perdeu ${pts}`, `Tirado do placar: ${t}`];
        case "desmarcou":
          return [`${who} ${l.points > 0 ? "recebeu de volta" : "perdeu"} ${pts}${by ? `, desmarcado por ${by}` : self ? " ao desmarcar" : via ? `, reaberto${via}` : ""}`, `Desmarcado: ${t}`];
        case "trocou":
          return [`${pts} passaram de ${l.from || "?"} para ${who}${by ? `, por ${by}` : ""}${via}`, t];
        case "voltou":
          return [l.points < 0 ? `${who} perdeu ${pts} de novo${by ? `, ${by} desfez` : ""}` : by ? `${by} desfez: ${pts} voltaram para ${who}` : `${pts} voltaram para ${who}`, `Desfeito: ${t}`];
        case "ajuste":
          return [`${who} ${l.points > 0 ? "ganhou mais" : "perdeu"} ${pts}${by ? `, por ${by}` : ""}`, `Pontos mudaram: ${t}`];
        default:
          return [`${who} ${l.points < 0 ? "perdeu" : "ganhou"} ${pts}`, t];
      }
    }

    _renderExtLine(l, s, entry, current = true) {
      const time = hm(new Date(l.at));
      if (l.type === "fechou") {
        const totals = Object.values(l.totals || {}).join(" × ");
        return html`<div class="ext-row closed">
          <span class="hist-ic" style=${l.winner ? colorVars(this._pColor(l.winner), this._dark) : ""}>${icon("trophy")}</span>
          <span class="feed-tx"><b>${l.winner ? `${l.winner} venceu` : "Empate"}${totals ? ` · ${totals}` : ""}</b><small>Fechou: ${l.period ? periodLabel(l.period.start, l.period.end) : ""}${l.reward && l.winner ? ` · ${l.reward}` : ""} · ${time}</small></span>
        </div>`;
      }
      const [main, sub] = this._extText(l);
      const n = Math.abs(l.points || 0);
      return html`<div class="ext-row" style=${colorVars(this._pColor(l.who), this._dark)}>
        <span class="avatar sm2">${initial(l.who)}</span>
        <span class="feed-tx"><b>${main}</b><small>${sub ? `${sub} · ` : ""}${time}</small></span>
        ${l.type === "trocou"
          ? html`<span class="pts swap" title="Passaram de ${l.from} para ${l.who}">${icon("repeat")}${n}</span>`
          : html`<span class="pts ${l.points < 0 ? "neg" : "got"}">${l.points > 0 ? "+" : l.points < 0 ? "−" : ""}${n}</span>`}
        ${entry
          ? html`<button class="icon-btn mini" aria-label="Tirar do placar: ${entry.title}" title="Tirar do placar" @click=${() => this._removePoints(entry)}>${icon("x")}</button>`
          : current
            ? html`<span class="ext-x-gap"></span>`
            : nothing}
      </div>`;
    }

    _scorePrefs(changes) {
      const s = this._score() || {};
      const cur = { enabled: !!s.enabled, participants: s.participants || [], period: s.period || "semana", ...(s.every ? { every: s.every } : {}), anchor: s.anchor || ymd(new Date()), notify: s.notify !== false, manual: !!s.manual, remind: s.remind || null, remind_to: Array.isArray(s.remind_to) ? s.remind_to : null, ...(s.mesada ? { mesada: s.mesada } : {}) };
      return this._saveAppPrefs({ score: { ...cur, ...changes } });
    }

    /**
     * Mais › Configurações › Recompensas: Usar recompensas at the top, like the other options. Off, nothing else
     * (no deméritos either). On: who plays, when the period closes, the result on the phones, the deméritos.
     */
    _renderScoreSettings() {
      const s = this._score();
      const on = !!(s && s.enabled && s.participants.length);
      // turned on here: who played before, else the people of Home Assistant (pets do not play)
      const start = s && s.participants && s.participants.length ? s.participants : (this._ix().people || []).filter((p) => p.person && !p.pet).map((p) => p.name);
      const sw = html`<div class="row switch-row">
        <div class="grow"><div class="label">Usar recompensas</div><div class="hint">${on || start.length ? "Placar da casa, prêmio e deméritos." : "Nenhuma pessoa da casa no Home Assistant."}</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} ?disabled=${!on && !start.length} @change=${(e) => this._scorePrefs(e.target.checked ? { enabled: true, participants: start, anchor: ymd(new Date()) } : { enabled: false })} aria-label="Usar recompensas" /><span class="track"></span></label>
      </div>`;
      // Mais › Recompensas (its own screen since 1.64.0: the title is already Recompensas)
      // 1.85.0: with a heading (Placar), the card closes and opens in a tap like the others
      if (!on) return html`<div class="panel score-set" id="placar">${this._secHead("trophy", "Placar")}${sw}</div>`;
      return this._renderScoreSettingsPanel(s, sw);
    }

    /**
     * 1.155.0 (o dono: "na aba de recompensas deve aparecer os deméritos configurados e os itens com recompensas"): Mais ›
     * Recompensas com os Deméritos (criar, mudar, apagar) e o que vale pontos (as rotinas, manutenções e remédios com
     * pontos; o toque abre a ficha). O Placar foi para Configurações › Opções; desligado, a tela diz onde ligar.
     */
    _renderRewardsMais(lado = nothing) {
      const s = this._score();
      if (!(s && s.enabled && s.participants.length))
        return html`<div class="panel score-off" id="recompensas-off">
          ${this._secHead("trophy", "Placar desligado", "Ligue o Usar recompensas em Configurações › Opções.")}
          <div class="ai-actions"><button class="btn outline" @click=${() => this._go(pathOf({ name: "more", tab: "opcoes", config: true }))}>${icon("settings-2")}Abrir as Opções</button></div>
        </div>`;
      // 1.159.0 (o dono: "na aba recompensas coloca o procurar lá no topo, igual nos outros, ele deve procurar nas duas
      // sessões"): um Procurar só, no alto, como nos Calendários (o Abrir tudo na mesma linha, `lado`), que procura nos
      // Deméritos e no Valem pontos
      const achou = this._demerits().some((d) => this._casa("rec", d.title)) || this._valemLista().some((c) => this._casa("rec", c.summary, dizQuem(c)));
      return html`${this._buscaCampo("rec", "Procurar nos deméritos e no que vale pontos", !achou, lado)}
        ${this._renderDemeritsSettings()} ${this._renderValemPontos()}`;
    }

    /** 1.155.0: o que vale pontos, do catálogo (Mais › Rotinas), do que vale mais para o que vale menos. */
    _valemLista() {
      const all = (this._ix().catalog || []).filter((c) => c.points > 0);
      const seen = new Set();
      const list = all
        .filter((c) => {
          // um remédio com vários horários é uma linha só
          const id = `${c.kind}|${c.cal}|${c.summary}|${c.who || ""}`;
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        })
        .sort((a, b) => b.points - a.points || String(a.summary).localeCompare(String(b.summary), "pt-BR"));
      return list;
    }

    _renderValemPontos() {
      const list = this._valemLista();
      // 1.179.0 (o dono, com o print do Valem pontos: "colocar a data da próxima execução prevista da rotina"): o quando
      // de cada uma depois do tipo e de quem («Rotina · Beto · amanhã às 07:00», «venceu há 2 dias»), o quandoBusca da
      // busca da Tela cheia, pelo next e o time do catálogo (a atrasada, sem a próxima, pelo late)
      const now = new Date(this._now);
      const quando = (c) => (c.next ? ` · ${quandoBusca({ when: c.next, time: c.time || "", late: !!c.late }, now)}` : "");
      const vistas = list.filter((c) => this._casa("rec", c.summary, dizQuem(c)));
      if (this._buscando("rec") && !vistas.length) return nothing;
      return html`<div class="panel valem-pontos" id="valem-pontos" data-resultados>
        ${this._secHead("star", "Valem pontos", list.length ? null : "Nenhuma rotina vale pontos. Escolha os pontos na ficha de cada rotina.")}
        ${repeat(
          vistas,
          (c) => c.key,
          (c) => html`<button class="row cat-row vp-row" data-resultado style=${colorVars(this._colorOfEvent(c), this._dark)} @click=${() => this._openIndexItem(c)}>
            <span class="tile" aria-hidden="true">${icon(KIND_UI[c.kind] ? KIND_UI[c.kind].icon : "repeat")}</span>
            <span class="grow"><div class="label">${c.summary}</div><div class="hint">${KIND_UI[c.kind] ? KIND_UI[c.kind].label : ""}${c.who ? ` · ${dizQuem(c)}` : ""}<span class="vp-quando">${quando(c)}</span></div></span>
            <span class="pts">+${c.points}</span>
            ${icon("chevron-right")}
          </button>`,
        )}
      </div>`;
    }

    _renderScoreSettingsPanel(s, sw) {
      // pets do not play
      const people = (this._ix().people || []).filter((p) => !p.pet).map((p) => p.name);
      const names = [...new Set([...s.participants, ...people])];
      // 1.219.0: conta do começo do período de agora: os pontos e o prêmio dele ficam
      const outro = outroNaHora(this, "placar", {
        seg: true,
        pronta: s.period !== "outro",
        atual: s.every || CADA_DE[s.period] || CADA_DE.semana,
        max: SCORE_MAX,
        antes: "A cada",
        rotulo: "De quanto em quanto tempo o placar fecha",
        dito: (e) => `A cada ${everyLabel(e)}`,
        base: (s.current && s.current.start) || ymd(new Date()),
        grava: (every, anchor) => this._scorePrefs({ period: "outro", every, anchor }),
      });
      const pronta = (period) => {
        outroFecha(this, "placar");
        if (s.period !== period) this._scorePrefs({ period, anchor: ymd(new Date()) });
      };
      return html`<div class="panel score-set" id="placar">
        ${this._secHead("trophy", "Placar")}
        ${sw}
        <div class="sub-op"><div class="sub-box">
        <div class="field"><span class="flabel">Quem participa</span>
          <div class="chip-row">${names.map((n) => {
            const on = s.participants.includes(n);
            return html`<button class="pick person list ${on ? "on" : ""}" style=${corPessoa(this, n)} aria-pressed=${on ? "true" : "false"} @click=${() => this._scorePrefs({ participants: on ? s.participants.filter((x) => x !== n) : [...s.participants, n] })}><span class="avatar sm">${initial(n)}</span><span>${n}</span></button>`;
          })}</div>
        </div>
        <div class="field"><span class="flabel">O placar fecha</span>
          <div class="seg quatro" role="radiogroup" aria-label="O placar fecha">${Object.entries(PERIODS).filter(([k]) => k !== "outro").map(([k, p]) => { const on = !outro.on && s.period === k; return html`<button type="button" class=${on ? "on" : ""} role="radio" aria-checked=${on ? "true" : "false"} @click=${() => pronta(k)}>${icon({ semana: "calendar-days", quinzena: "calendar-range", mes: "calendar" }[k])}<span>${p.label}</span></button>`; })}${outro.botao}</div>
          ${outro.linha}
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar pontos em Recompensas</div><div class="hint">Mostra o cartão <b>Para pontuar hoje</b>.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!s.manual} @change=${(e) => this._scorePrefs({ manual: e.target.checked })} aria-label="Marcar pontos em Recompensas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar por outras pessoas</div><div class="hint" style="white-space:normal">As iniciais de cada pessoa ao lado das tarefas.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("who_pick", false) === true} @change=${(e) => this._saveAppPrefs({ who_pick: e.target.checked ? true : null })} aria-label="Marcar por outras pessoas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Resultado no celular</div><div class="hint">Quem venceu, quando o período fecha.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${s.notify !== false} @change=${(e) => this._scorePrefs({ notify: e.target.checked })} aria-label="Resultado no celular" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Na tela cheia do Agora</div><div class="hint">Os pontos e quem está ganhando.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._placarFullOn()} @change=${(e) => this._saveAppPrefs({ placar_cheia: e.target.checked ? null : false })} aria-label="Placar na tela cheia do Agora" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Lembrete diário</div><div class="hint">Os pontos e quem está ganhando, no celular.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!s.remind} @change=${(e) => this._scorePrefs({ remind: e.target.checked ? "20:00" : null })} aria-label="Lembrete diário" /><span class="track"></span></label>
        </div>
        ${s.remind ? html`<div class="sub-op"><div class="sub-box">${this._renderScoreRemind(s)}</div></div>` : nothing}
        ${this._renderMesadaOpcao(s)}
        </div></div>
      </div>`;
    }

    /**
     * Lembrete diário, in the look of the alerts of every app of the family: when (Manhã, Tarde, Noite or the
     * exact time), Quem recebe (a button for each player, the same size, side by side) and, at the bottom,
     * Testar no meu celular.
     */
    _renderScoreRemind(s) {
      const SLOTS = Object.fromEntries(PERIODS_DAY.map((p) => [p.id, p.at]));
      const cur = periodOfHour(Number(s.remind.slice(0, 2)));
      // the phones are the ones tied to each person in Home Assistant (a child without one: the person chosen in Avisos)
      const people = this._ix().people || [];
      const reach = (n) => !!(people.find((p) => foldText(p.name) === foldText(n)) || {}).reach;
      const to = Array.isArray(s.remind_to) ? s.participants.filter((n) => s.remind_to.includes(n)) : s.participants;
      const without = to.filter((n) => !reach(n));
      const mine = reach(this._me ? this._me() : "");
      const toggle = (n) => {
        const next = to.includes(n) ? to.filter((x) => x !== n) : s.participants.filter((x) => x === n || to.includes(x));
        this._scorePrefs({ remind_to: next.length === s.participants.length ? null : next });
      };
      return html`<div class="field remind-field">
        <span class="flabel">Quando</span>
        <div class="seg remind-seg">${PERIODS_DAY.map((p) => html`<button class=${cur === p.id ? "on" : ""} @click=${() => this._scorePrefs({ remind: SLOTS[p.id] })}>${icon(p.icon)}${p.label}</button>`)}</div>
        <div class="remind-row">
          ${timeField(s.remind, (v) => this._scorePrefs({ remind: v }), { label: "Horário do lembrete", cls: "remind-time" })}
        </div>
        <span class="flabel quem-l">Quem recebe</span>
        <div class="chip-row quem" role="group" aria-label="Quem recebe o lembrete">${s.participants.map((n) => {
          const on = to.includes(n);
          return html`<button class="pick quem-p list ${on ? "on" : ""} ${reach(n) ? "" : "sem"}" style=${corPessoa(this, n)} aria-pressed=${on ? "true" : "false"} @click=${() => toggle(n)}>${icon("user-round", "dot-ic")}<b>${n}</b>${reach(n) ? nothing : html`<small>sem celular</small>`}</button>`;
        })}</div>
        ${to.length && without.length
            ? html`<span class="field-hint">${icon("info")}<span>Sem celular para ${comE(without)}: ligue o celular à pessoa no Home Assistant.</span></span>`
            : nothing}
        <button class="btn outline remind-test" ?disabled=${!mine} @click=${() => this._testScoreReminder()}>${icon("send")}Testar no meu celular</button>
        ${/* o porquê na tela, embaixo do botão (a skill textos, regra 6) */ ""}${mine ? nothing : html`<p class="field-hint test-why">${icon("info")}<span>Nenhum celular ligado a você no Home Assistant.</span></p>`}
      </div>`;
    }

    async _testScoreReminder() {
      try {
        await this.api.testScoreReminder();
        this._showToast("Lembrete enviado para o seu celular. Toque no lembrete para abrir Recompensas.");
      } catch (err) {
        this._showToast(naoDeu("Não consegui enviar o lembrete", err));
      }
    }
  };
