// 1.221.0: dois editando o mesmo compromisso. Antes valia o último Salvar, e o que o outro mudou se perdia sem ninguém saber. Agora o
// Salvar de um que já existe lê o de agora no calendário e compara com o que a janela abriu. Se mudou, ou se não está mais lá,
// pergunta por cima da janela: a seta e o X voltam para ela, com o que a pessoa escreveu. O calendário do Google não edita: a
// mudança do outro cria e apaga, e o evento tem outro uid. 1.222.0: o servidor sabe de qual uid veio qual (lib/trocar.js); o que
// mudou por fora do app é achado pelo que é, entre os que não havia ao abrir a janela.
import { html, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { toEvent } from "./events.js";
import { KIND_UI, rruleToForm } from "./models.js";
import { foldText } from "../../cronologia/rootfs/app/lib/kinds.js";
import { parecidas } from "../../cronologia/rootfs/app/lib/series.js";
import { addDays, startOfDay, dayDiff, dateShort, fromYmd, hm, ymd, clip, comE } from "./util.js";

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
  // 1.229.0: o outro mudou Só este: a mesma vez da série, que o calendário dá sem a regra
  const soEsta = a.uid === b.uid && !!a.rid && a.rid === b.rid && !b.rrule;
  const hora = (e) => (e.allDay ? "" : `${hm(e.start)} ${e.end - e.start}`);
  return [
    texto(antes.summary) !== texto(agora.summary) && "o nome",
    (ymd(a.start) !== ymd(b.start) || dias) && "a data",
    hora(a) !== hora(b) && "o horário",
    !soEsta && regra(a.rrule) !== regra(b.rrule) && "a repetição",
    texto(a.location) !== texto(b.location) && "o local",
    texto(a.description) !== texto(b.description) && (a.kind || b.kind ? "os detalhes" : "as observações"),
  ].filter(Boolean);
}

const comeco = (raw) => toEvent("", raw).start;
/** Dois nomes com mais da metade das palavras em comum: «Consulta da Ana» e «Consulta da Ana (Beto leva)». */
function quaseNome(a, b) {
  const [x, y] = [a, b].map((s) => foldText(s || "").split(/[^a-z0-9]+/).filter((p) => p.length > 2));
  return x.filter((p) => y.includes(p)).length * 2 > Math.min(x.length, y.length);
}
/** O mesmo dia com outro nome, mas na mesma hora, no mesmo lugar ou com as mesmas observações. */
function pista(a, b) {
  const [x, y] = [a, b].map((r) => toEvent("", r));
  const igual = (campo) => !!texto(a[campo]) && texto(a[campo]) === texto(b[campo]);
  return (!x.allDay && !y.allDay && +x.start === +y.start && +x.end === +y.end) || igual("location") || (!x.kind && igual("description"));
}
/** A janela f passa a ser deste evento: o Salvar grava nele. Se ele foi para outro calendário, e a pessoa não escolheu um, fica lá. */
const passaASer = (f, e, cal) => ({ uid: e.uid, rid: e.recurrence_id || null, raw: e, origCal: cal, ...(f.cal === f.origCal ? { cal } : {}) });
/** A janela aberta num dia de uma série, sem a repetição: a série continua no calendário. */
const soEsteDia = (f) => (!f.rid || f.freq === "depois" ? {} : !f.kind ? { repeat: "", rrule: "", cada: null } : f.kind === "conta" ? { repeat: "nao" } : { ...rruleToForm("", fromYmd(f.date)), regra: "" });

export const MudouMixin = (Base) =>
  class extends Base {
    /**
     * Ao abrir a janela de um que já existe: o que o app já conhecia do calendário dele, com o dia dele lido, se ainda não estava.
     * Só valem as leituras em que ele está: a que não o tem é de depois de o outro mudar, e o novo pareceria um que já havia.
     */
    async _oQueHavia(ev) {
      this._havia = null;
      try {
        const ix = this._ix();
        const { uids, dias } = this._store.lidos(ev.cal, ev.uid);
        const doIndice = [...(ix.catalog || []).filter((c) => c.cal === ev.cal).map((c) => c.uid), ...(ix.copias || []).map((k) => k.split("|")[1])];
        this._havia = { cal: ev.cal, uids, dias, indice: doIndice.includes(ev.uid) };
        if (this._havia.indice) for (const u of doIndice) uids.add(u);
        const d = startOfDay(ev.start);
        if (dias.some(([de, ate]) => d >= de && d < ate)) return;
        const { events } = await this.api.listEvents(ev.cal, d.toISOString(), addDays(d, 1).toISOString());
        if (!events.some((e) => e.uid === ev.uid)) return;
        for (const e of events) uids.add(e.uid);
        dias.push([d, addDays(d, 1)]);
      } catch (err) {
        /* sem saber o que havia, o que aparecer com outro uid é só uma dica */
      }
    }

    /**
     * Este já estava no calendário quando a janela abriu: true, false ou null, o app não sabe (o índice só tem os modelos, e da
     * rotina pausada nas férias, que são duas séries, só uma).
     */
    _jaHavia(f, e) {
      const h = this._havia;
      if (!h || h.cal !== f.origCal) return null;
      if (h.uids.has(e.uid)) return true;
      const { start, kind } = toEvent("", e);
      return h.dias.some(([de, ate]) => start >= de && start < ate) || (h.indice && !!kind && !e.rrule && start >= startOfDay(new Date())) ? false : null;
    }

    /**
     * O da janela com outro uid: {agora} é ele com certeza, {talvez} pode ser, {} não há. O que já havia ao abrir é outro, mesmo
     * com o nome igual (a dose das 20 h, a conta do outro mês): o Salvar o meu gravaria por cima dele.
     */
    _comOutroUid(f, lista) {
      const igual = lista.find((e) => !oQueMudou(f.raw, e).length);
      if (igual) return { agora: igual };
      // o mesmo tipo, nome, pessoa e cômodo, no dia mais perto (lib/series.js)
      const mesmoNome = (l) => {
        const [dele, soltos] = [{ ...f.raw, rrule: "" }, new Map(l.map((e) => [{ ...e, rrule: "" }, e]))];
        return soltos.get(parecidas([{ serie: dele, la: null }], [...soltos.keys()]).get(dele));
      };
      const tipo = (e) => (toEvent("", e).kind || {}).kind;
      const noDia = (l) => l.filter((e) => ymd(comeco(e)) === ymd(comeco(f.raw)) && tipo(e) === tipo(f.raw));
      const quase = (l) => mesmoNome(noDia(l)) || mesmoNome(l) || noDia(l).find((e) => quaseNome(e.summary, f.raw.summary));
      const [novos, duvida] = [false, null].map((v) => lista.filter((e) => this._jaHavia(f, e) === v));
      const agora = quase(novos);
      if (agora) return { agora };
      // em outro dia, com outra pessoa, outro cômodo ou o nome um pouco diferente; no mesmo dia, com outro nome: só uma dica
      const longe = (e) => Math.abs(comeco(e) - comeco(f.raw));
      const outros = [...novos, ...duvida].filter((e) => tipo(e) === tipo(f.raw)).sort((a, b) => longe(a) - longe(b));
      const talvez = quase(duvida) || outros.find((e) => foldText(e.summary) === foldText(f.raw.summary) || (novos.includes(e) && quaseNome(e.summary, f.raw.summary))) || noDia(outros).find((e) => pista(e, f.raw));
      return talvez ? { talvez } : {};
    }

    /**
     * O compromisso da janela como está agora: {agora: o evento, cal: o calendário dele}; {talvez: um que pode ser ele} ou {}, não
     * está mais lá; null, não deu para ler. continua: a série de antes segue depois deste dia.
     */
    async _comoEsta(f) {
      const era = comeco(f.raw);
      const procura = async () => {
        const { entity_id: cal, uid, recurrence_id: rid = null } = await this.api.eventoAtual(f.origCal, f.uid, f.rid);
        const ler = async (de, ate) => (await this.api.listEvents(cal, de.toISOString(), ate.toISOString())).events;
        const doDia = (d) => ler(startOfDay(d), addDays(startOfDay(d), 1));
        const hoje = startOfDay(new Date());
        const [de, ate] = [addDays(hoje, -200), addDays(hoje, 600)];
        const este = (e) => e.uid === uid && (e.recurrence_id || null) === rid;
        const doUid = (l) => l.filter((e) => e.uid === uid).sort((a, b) => Math.abs(comeco(a) - era) - Math.abs(comeco(b) - era))[0];
        // no dia dele (com outra hora, a vez da série tem outro id); se não está ali, foi para outro: o que o app já sabe (uma
        // manutenção feita vai para daqui a anos) ou a procura
        const catalogo = (this._ix().catalog || []).filter((c) => c.cal === cal).map((c) => ({ ...c, recurrence_id: c.rid }));
        const noDia = await doDia(era);
        const daqui = catalogo.find((c) => c.uid === uid);
        const agora = noDia.find(este) || doUid(noDia) || (daqui && (await doDia(comeco(daqui))).find(este));
        if (agora) return { agora, cal };
        const todos = await ler(de, ate);
        const foi = todos.find(este) || (!rid && doUid(todos));
        if (foi) return { agora: foi, cal };
        const longe = catalogo.filter((c) => comeco(c) < de || comeco(c) >= ate);
        return { ...this._comOutroUid(f, [...noDia, ...todos, ...longe].filter((e) => e.uid !== uid)), cal, continua: todos.some((e) => e.uid === uid && comeco(e) > era) };
      };
      let t;
      const demorou = new Promise((r) => (t = setTimeout(() => r(null), ESPERA_MS)));
      return Promise.race([procura().catch(() => null), demorou]).finally(() => clearTimeout(t));
    }

    /** Antes de salvar um que já existe: true quando a pergunta abriu (ou a janela fechou no meio), e o Salvar para ali. */
    async _outroMudou(f) {
      if (f.mode !== "edit" || !f.raw || !f.uid || f.porCima) return false;
      this._setForm({ saving: true });
      const r = await this._comoEsta(f);
      if (this._sheet !== "form" || !this._form || this._form.raw !== f.raw) return true;
      this._setForm({ saving: false });
      if (!r) return false;
      const { agora = null, talvez = null, continua = false, cal } = r;
      const oQue = agora ? [...(cal === f.origCal ? [] : ["o calendário"]), ...oQueMudou(f.raw, agora)] : [];
      if (agora && (!oQue.length || (f.pedi && !oQueMudou(f.pedi, agora).length))) {
        // o mesmo, com outro id, ou como esta janela já tinha pedido (a resposta se perdeu): a janela passa a ser dele, sem perguntar
        if (oQue.length || agora.uid !== f.uid || (agora.recurrence_id || null) !== (f.rid || null)) this._setForm(passaASer(f, agora, cal));
        return false;
      }
      this._openSubSheet("mudou", { saiu: !agora, oQue, agora, talvez, outro: !!agora && agora.uid !== f.uid, umDia: !!f.rid, continua, cal, dia: comeco(talvez || f.raw), tipo: f.kind || "" });
      return true;
    }

    /** Ver o novo: a janela do compromisso como está agora. */
    _verNovo() {
      const { cal, agora } = this._form;
      this._voltarAoPai();
      this._openForm({ ev: toEvent(cal, agora) });
    }

    /**
     * Salvar o meu (por cima do novo) ou, do que não está mais lá, Adicionar de novo: de um dia de uma série, só ele (antes, criava
     * outra série ao lado da que continua).
     */
    async _salvarMeu() {
      const { saiu, agora, continua, cal } = this._form;
      const pai = this._parentSheet.form;
      const umDia = soEsteDia(pai);
      this._voltarAoPai(saiu ? { mode: "add", dup: true, deNovo: true, uid: null, rid: null, raw: null, ...umDia } : { porCima: true, ...passaASer(pai, agora, cal), ...(continua && !agora.rrule ? umDia : {}) }, true);
      await this._saveForm(); // (a da série, «Só este evento», abre no lugar desta)
      this._sobraSai();
    }

    _renderMudou() {
      const f = this._form;
      const este = `${["", "remedio"].includes(f.tipo) ? "Este" : "Esta"} ${KIND_UI[f.tipo].label.toLowerCase()}`;
      const qual = (r) => `“${clip(r.summary, 40)}”, ${dateShort(comeco(r))}${toEvent("", r).allDay ? "" : ` às ${hm(comeco(r))}`}`;
      const opt = (ic, title, sub, fn) => html`<button class="imp-opt" @click=${fn}>
        <span class="imp-ic">${icon(ic)}</span>
        <span class="imp-tx"><b>${title}</b><small>${sub}</small></span>${icon("chevron-right")}
      </button>`;
      return html`
        ${this._sheetHead(`${este} ${f.saiu ? "saiu do calendário" : "mudou"}`, () => this._fechar(), "users")}
        <p class="sheet-note top">Outra pessoa ${f.saiu ? "apagou ou mudou de calendário" : `mudou ${comE(f.oQue)}`} com a sua janela aberta.${f.outro ? ` Agora é ${qual(f.agora)}.` : f.talvez ? ` Talvez agora seja ${qual(f.talvez)}.` : ""}</p>
        <div class="imp-options">
          ${f.saiu
            ? [opt("calendar-days", "Ver o dia", "Abre o Calendário. O que você escreveu se perde.", () => this._openDay(f.dia)), opt("plus", "Adicionar de novo", `Cria ${f.umDia ? "só este dia, " : ""}com o que está na sua janela.`, () => this._salvarMeu())]
            : [opt("eye", "Ver o novo", "Abre como está agora. O que você escreveu se perde.", () => this._verNovo()), opt("check", "Salvar o meu", "Vale o que está na sua janela.", () => this._salvarMeu())]}
        </div>
      `;
    }
  };
