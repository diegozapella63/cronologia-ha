// 1.235.0 (CR-N07): a agenda avisa no celular: o Avisar antes na janela de um compromisso (o aviso fica nos dados do app, não no
// evento: lib/agenda-avisa.js), a linha dele na ficha, o «Bate com» de quem já tem outro na mesma hora e a chave das Opções.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { ANTES_MAX, ANTES_PRONTAS, HORA_DO_DIA, antesDe, antesMin, antesNoDia, antesTexto, avisaSozinho, tempoAntes } from "../../cronologia/rootfs/app/lib/avisar.js";
import { outroBotao, outroLinha, faixa } from "./outro.js";
import { addDays, fromYmd, hm } from "./util.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

export const AvisarMixin = (Base) =>
  class extends Base {
    /** O calendário já avisa no celular sozinho (o do Google, o do Outlook). */
    _calAvisa(cal) {
      return avisaSozinho(((this._entities || {})[cal] || {}).platform);
    }

    /** O aviso de um compromisso, em minutos; null: nenhum. O só deste dia vale mais que o da série. */
    _avisarDe(e) {
      if (!e || !e.uid || e.kind || this._calAvisa(e.cal)) return null;
      const a = this._ix().avisar || {};
      const min = a[e.key] === undefined ? a[`${e.cal}|${e.uid}`] : a[e.key];
      return min == null || min < 0 ? null : min;
    }

    /** O da janela para o Salvar: {avisar: os minutos, ou null}; {}: nada mudou. Um número fora da faixa recusa, com a frase. */
    _avisarDoForm(f) {
      if (this._calAvisa(f.cal)) return {};
      const min = f.avisarOutro ? antesMin(f.avisarOutro) : f.avisar;
      if (f.avisarOutro && min == null) throw new Error(`Avisar antes: ${faixa(f.avisarOutro, ANTES_MAX).toLowerCase()}`);
      const [v, era] = [min, f.mode === "edit" ? f.avisarEra : null].map((x) => (x == null ? null : x));
      return v === era ? {} : { avisar: v };
    }

    /** O Dia todo ligado ou desligado: o aviso em minutos vira o do próprio dia, e o do dia, 1 hora antes. */
    _avisarDiaTodo(f, allDay) {
      return { avisar: antesNoDia(f.avisarOutro ? antesMin(f.avisarOutro) : f.avisar, allDay), avisarOutro: null };
    }

    _renderAvisarAntes(f) {
      if (this._calAvisa(f.cal)) return nothing;
      const prontas = ANTES_PRONTAS[f.allDay ? 1 : 0];
      const pronta = !f.avisarOutro && (f.avisar == null || prontas.some(([m]) => m === f.avisar));
      const outro = f.avisarOutro || (pronta ? null : antesDe(f.avisar));
      const dito = outro ? antesMin(outro) : f.avisar;
      const marca = (min) => this._setForm({ avisar: min, avisarOutro: null });
      const bt = (min, nome, ic) => {
        const on = !outro && (f.avisar == null ? null : f.avisar) === min;
        return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => marca(min)}>${icon(ic)}<span>${nome}</span></button>`;
      };
      const max = f.allDay ? { dias: ANTES_MAX.dias } : ANTES_MAX;
      return html`<div class="field" data-f="avisar">
        <span class="flabel">Avisar antes<span class="fl-val">· ${dito == null ? (outro ? "Outro" : "Não") : dito === 0 ? "No dia" : tempoAntes(dito)}</span></span>
        <div class="chip-row ${f.allDay ? "c4" : "cinco"}">
          ${bt(null, "Não", "x")}${prontas.map(([m, nome]) => bt(m, nome, "bell"))}
          ${outroBotao({ on: !!outro, dito: outro && dito != null ? tempoAntes(dito) : "", abre: () => !outro && this._setForm({ avisarOutro: antesDe(f.allDay ? 2 * 1440 : f.avisar && f.avisar < 1440 ? f.avisar : 30) }) })}
        </div>
        ${outro ? outroLinha({ e: outro, max, depois: "antes", rotulo: "Quanto antes avisar", muda: (e) => this._setForm({ avisarOutro: e }) }) : nothing}
        ${dito == null ? nothing : html`<div class="field-hint">${icon("bell")}<span>${this._avisarQuem(f)}</span></div>`}
      </div>`;
    }

    /** Embaixo do aviso escolhido: em que celular ele chega e, no de dia todo, a hora. */
    _avisarQuem(f) {
      const dono = (this._peopleCals().find((x) => x.cal === f.cal) || {}).name || "";
      const quem = dono ? this._phoneOwner(dono) : ((this._ix().people || []).some((p) => p.phone) ? "todos" : "");
      if (!quem) return dono ? `Nenhum celular ligado a ${dono} no Home Assistant.` : "Nenhum celular ligado a uma pessoa no Home Assistant.";
      return `Chega ${f.allDay ? `às ${HORA_DO_DIA}h ` : ""}${quem === "todos" ? "nos celulares de todos da casa" : `no celular de ${quem}`}.`;
    }

    /** Na ficha: «Avisa 1 hora antes». */
    _renderAvisarFato(e) {
      const min = this._avisarDe(e);
      return min == null ? nothing : html`<div class="fact">${icon("bell-ring")}<span>${min === 0 ? "Avisa no dia, às 9h" : `Avisa ${antesTexto(min)}`}</span></div>`;
    }

    /** Os compromissos do mesmo calendário na hora do da janela (os com hora; os remédios, as rotinas e ele mesmo, não). */
    _bateCom(f) {
      if (f.allDay || !/^\d{4}-\d{2}-\d{2}$/.test(f.date || "") || !this._store) return [];
      const no = (dia, h) => {
        const [hh, mm] = String(h || "").split(":").map(Number);
        const d = fromYmd(dia);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh || 0, mm || 0);
      };
      const s = no(f.date, f.start);
      let e = no(f.endDate && f.endDate > f.date ? f.endDate : f.date, f.end);
      if (e <= s) e = addDays(e, 1);
      this._store.ensure(s, addDays(e, 1));
      return this._store.query(s, e, [f.cal]).filter((x) => !x.allDay && !x.kind && !(f.mode === "edit" && x.uid === f.uid));
    }

    _renderBateCom(f) {
      const [x, ...mais] = this._bateCom(f);
      return x ? html`<div class="field-hint" data-bate>${icon("info")}<span>Bate com ${x.summary}, ${hm(x.start)}${mais.length ? ` e mais ${mais.length}` : ""}</span></div>` : nothing;
    }

    /** Configurações › Opções: quem é do calendário fica sabendo do que os outros mudam nele. */
    _renderAgendaAvisos() {
      const on = this._app("agenda_mudou", false) === true;
      return html`<div class="panel" id="avisos-agenda">
        ${this._secHead("bell", "Avisos da agenda no celular", html`O <b>Avisar antes</b> fica em cada compromisso.`)}
        <div class="row switch-row">
          <div class="grow"><div class="label">Avisar quando outra pessoa mudar</div><div class="hint">Se alguém adiciona, muda ou apaga um compromisso seu, chega no seu celular.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(ev) => this._saveAppPrefs({ agenda_mudou: ev.target.checked ? true : null })} aria-label="Avisar quando outra pessoa mudar" /><span class="track"></span></label>
        </div>
      </div>`;
    }
  };
