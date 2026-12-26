// 1.233.0 (a ideia RE-N03, a mesma do ResolvIA): a data escrita no nome, no Adicionar. «Dentista sexta às 10h» já marca o dia
// e a hora: o trecho fica pintado no campo, embaixo aparece o que o app entendeu, e o nome salvo vai sem ele. Um toque
// desfaz. Vale no Evento, na Tarefa e na Conta a pagar, que têm um dia só; numa rotina, «sexta» é o nome ou a repetição.
// O achar da data (data-no-nome.js) é o arquivo igual do ResolvIA.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { achaData, fundoMarcado, rolaFundo } from "./data-no-nome.js";
import { dayLabel, fromYmd, ymd } from "./util.js";

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

// os campos que a data do nome muda em cada janela, e o nome do campo de data dela
const JANELAS = {
  "": { campos: ["date", "endDate", "start", "end", "allDay"], rotulo: "Começa" },
  tarefa: { campos: ["date", "noDue", "timed", "time"], rotulo: "Prazo" },
  conta: { campos: ["date"], rotulo: "Vence" },
};
const quando = (f) => Object.fromEntries(((JANELAS[f.kind || ""] || {}).campos || []).map((c) => [c, f[c]]));
const sinal = (q) => JSON.stringify(q);
const minutos = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const relogio = (n) => `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/** Os campos da janela com a data achada no nome; a duração do evento é a que ele tinha. */
function comData(kind, antes, { date, time }) {
  if (kind === "conta") return { date };
  if (kind === "tarefa") return { date, noDue: false, timed: !!time, time: time || antes.time };
  if (!time) return { ...antes, date, endDate: "" };
  const dura = antes.allDay || antes.endDate ? 60 : (minutos(antes.end) - minutos(antes.start) + 1440) % 1440 || 60;
  return { date, endDate: "", start: time, end: relogio(minutos(time) + dura), allDay: false };
}

/** O dia da janela sem o que o nome disse: o que segue para a próxima, no Adicionar e abrir outro e na troca do Tipo. */
export const diaSemFrase = (f) => (f.antes || f).date;

export const TituloDataMixin = (Base) =>
  class extends Base {
    /** O formulário novo, com o dia de quando abriu: mudado pela pessoa, o nome não mexe mais nele. */
    _comInicio(f) {
      return { ...f, inicio: sinal(quando(f)) };
    }

    /** A janela tem um dia que o nome pode marcar? {hora: se ela guarda a hora}, ou null. */
    _dataCabe(f) {
      if (f.mode !== "add" || !JANELAS[f.kind || ""]) return null;
      if (f.kind === "conta") return { hora: false };
      return f.kind === "tarefa" ? this._prazoDaLista(f.list) : { hora: true };
    }

    /** O que muda na janela com o nome que a pessoa escreve. */
    _dataDoTitulo(title) {
      const f = this._form;
      const cabe = this._dataCabe(f);
      if (!cabe) return { title };
      const mexeu = sinal(quando(f)) !== (f.frase ? f.fraseQuando : f.inicio);
      if (!f.frase && mexeu) return { title };
      const nao = f.fraseNao || "";
      const antes = f.frase ? f.antes : quando(f);
      const a = achaData(title, { hora: cabe.hora, nao });
      if (!a) return f.frase ? { title, ...(mexeu ? {} : antes), frase: null, antes: null } : { title };
      // o mesmo trecho: fica o dia ou a hora que a pessoa trocou nos botões
      if (f.frase === a.trecho) return { title };
      // só a hora, na janela aberta num dia do calendário: o dia é o dele
      const soHora = a.time && !achaData(title, { hora: false, nao });
      const novo = comData(f.kind, antes, soHora && antes.date !== ymd(new Date()) ? { ...a, date: antes.date } : a);
      return { title, ...novo, frase: a.trecho, antes, fraseQuando: sinal(novo) };
    }

    /** O trecho do nome que é a data ({ini, fim, trecho, nome, diz}), ou null: o nome fica como foi escrito. */
    _fraseDe(f) {
      const cabe = f.frase && !f.noDue ? this._dataCabe(f) : null;
      const a = cabe && achaData(f.title, { hora: cabe.hora });
      if (!a) return null;
      const hora = f.kind === "tarefa" ? f.timed && f.time : !f.kind && a.time && !f.allDay && f.start;
      return { ...a, diz: `${dayLabel(fromYmd(f.date), new Date(), { long: false, cap: false })}${hora ? `, ${hora}` : ""}` };
    }

    /** Ao salvar: o nome sem o trecho que virou a data. */
    _tiraFrase() {
      const a = this._fraseDe(this._form);
      if (a) this._form = { ...this._form, title: a.nome, frase: null };
      return this._form;
    }

    /** O campo do nome (Título, Tarefa, Conta, O que fazer), com a data que ele diz embaixo. */
    _campoTitulo(rotulo, exemplo, enter = null) {
      const f = this._form;
      const a = this._fraseDe(f);
      const quem = (JANELAS[f.kind || ""] || {}).rotulo;
      return html`<label class="field" data-sem-dobrar>
        <span class="flabel">${rotulo}</span>
        <span class="com-marca">${fundoMarcado(html, f.title, a)}<textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta === "title" ? "true" : "false"} .value=${f.title} placeholder=${exemplo} @scroll=${rolaFundo} @input=${(e) => this._setForm(this._dataDoTitulo(e.target.value))} @keydown=${(e) => enter && e.key === "Enter" && !e.shiftKey && (e.preventDefault(), enter())}></textarea></span>
        ${a
          ? html`<button type="button" class="pick marca-acao" aria-label="${quem}: ${a.diz}. Tirar a data e deixar “${a.trecho}” no nome" @click=${(e) => (e.preventDefault(), this._setForm({ ...f.antes, frase: null, antes: null, fraseNao: a.trecho }))}>${icon("calendar")}<span>${quem}: ${a.diz}</span>${icon("x")}</button>`
          : nothing}
      </label>`;
    }
  };
