// 1.221.0: dois editando o mesmo compromisso. Antes valia o último Salvar, e o que o outro mudou se perdia sem ninguém saber. Agora o
// Salvar de um que já existe lê o de agora no calendário e compara com o que a janela abriu. Se mudou, ou se não está mais lá,
// pergunta por cima da janela: a seta e o X voltam para ela, com o que a pessoa escreveu.
import { html, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { toEvent } from "./events.js";
import { KIND_UI } from "./models.js";
import { addDays, startOfDay, dayDiff, hm, ymd, comE } from "./util.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

/** Quanto o Salvar espera pelo de agora: um calendário lento não segura quem está salvando. */
export const ESPERA_MS = 5000;

const texto = (v) => String(v || "").replace(/\r\n?/g, "\n").trim();
const regra = (v) => String(v || "").replace(/^RRULE:/i, "");

/** O que mudou de um para o outro (os eventos como o Home Assistant dá), com as palavras da pergunta; nada mudou: []. */
export function oQueMudou(antes, agora) {
  const [a, b] = [antes, agora].map((r) => toEvent("", r));
  const dias = a.allDay && b.allDay && dayDiff(a.end, a.start) !== dayDiff(b.end, b.start);
  const hora = (e) => (e.allDay ? "" : `${hm(e.start)} ${e.end - e.start}`);
  return [
    texto(antes.summary) !== texto(agora.summary) && "o nome",
    (ymd(a.start) !== ymd(b.start) || dias) && "a data",
    hora(a) !== hora(b) && "o horário",
    regra(a.rrule) !== regra(b.rrule) && "a repetição",
    texto(a.location) !== texto(b.location) && "o local",
    texto(a.description) !== texto(b.description) && (a.kind || b.kind ? "os detalhes" : "as observações"),
  ].filter(Boolean);
}

export const MudouMixin = (Base) =>
  class extends Base {
    /** O compromisso da janela como está agora no calendário: o evento, "saiu" (não está mais lá) ou null (não deu para ler). */
    async _comoEsta(f) {
      const ler = async (de, ate) => (await this.api.listEvents(f.origCal, de.toISOString(), ate.toISOString())).events.find((e) => e.uid === f.uid && (e.recurrence_id || null) === (f.rid || null));
      const hoje = startOfDay(new Date());
      // no dia dele; se não está ali, foi para outro: o que o app já sabe (uma manutenção feita vai para daqui a anos) ou a procura
      const daqui = (this._ix().catalog || []).find((c) => c.cal === f.origCal && c.uid === f.uid);
      const dias = new Set([f.raw, daqui].filter(Boolean).map((x) => +startOfDay(toEvent("", x).start)));
      const achar = async () => {
        for (const d of dias) {
          const e = await ler(new Date(d), addDays(new Date(d), 1));
          if (e) return e;
        }
        return (await ler(addDays(hoje, -200), addDays(hoje, 600))) || "saiu";
      };
      let t;
      const demorou = new Promise((r) => (t = setTimeout(() => r(null), ESPERA_MS)));
      return Promise.race([achar().catch(() => null), demorou]).finally(() => clearTimeout(t));
    }

    /** Antes de salvar um que já existe: true quando a pergunta abriu (ou a janela fechou no meio), e o Salvar para ali. */
    async _outroMudou(f) {
      if (f.mode !== "edit" || !f.raw || !f.uid || f.porCima || f.saiu) return false;
      this._setForm({ saving: true });
      const agora = await this._comoEsta(f);
      if (this._sheet !== "form" || !this._form || this._form.raw !== f.raw) return true;
      this._setForm({ saving: false });
      const saiu = agora === "saiu";
      const oQue = agora && !saiu ? oQueMudou(f.raw, agora) : [];
      if (!saiu && !oQue.length) return false;
      this._openSubSheet("mudou", { saiu, oQue, agora, cal: f.origCal, dia: toEvent("", f.raw).start, tipo: f.kind || "" });
      return true;
    }

    /** Ver o novo: a janela do compromisso como está agora. */
    _verNovo() {
      const { cal, agora } = this._form;
      this._voltarAoPai();
      this._openForm({ ev: toEvent(cal, agora) });
    }

    /** Salvar o meu (por cima do novo) ou, do que não está mais lá, Adicionar de novo. */
    _salvarMeu() {
      this._voltarAoPai(this._form.saiu ? { mode: "add", dup: true, uid: null, rid: null, raw: null } : { porCima: true });
      return this._saveForm();
    }

    _renderMudou() {
      const f = this._form;
      const este = `${["", "remedio"].includes(f.tipo) ? "Este" : "Esta"} ${KIND_UI[f.tipo].label.toLowerCase()}`;
      const opt = (ic, title, sub, fn) => html`<button class="imp-opt" @click=${fn}>
        <span class="imp-ic">${icon(ic)}</span>
        <span class="imp-tx"><b>${title}</b><small>${sub}</small></span>${icon("chevron-right")}
      </button>`;
      return html`
        ${this._sheetHead(`${este} ${f.saiu ? "saiu do calendário" : "mudou"}`, () => this._fechar(), "users")}
        <p class="sheet-note top">Outra pessoa ${f.saiu ? "apagou ou mudou de calendário" : `mudou ${comE(f.oQue)}`} com a sua janela aberta.</p>
        <div class="imp-options">
          ${f.saiu
            ? [opt("calendar-days", "Ver o dia", "Abre o Calendário. O que você escreveu se perde.", () => this._openDay(f.dia)), opt("plus", "Adicionar de novo", "Cria com o que está na sua janela.", () => this._salvarMeu())]
            : [opt("eye", "Ver o novo", "Abre como está agora. O que você escreveu se perde.", () => this._verNovo()), opt("check", "Salvar o meu", "Vale o que está na sua janela.", () => this._salvarMeu())]}
        </div>
      `;
    }
  };
