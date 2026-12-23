// 1.193.0 (o dono: «Pode fazer conforme todas suas sugestões»): os Anexos das contas (boleto, fatura e o comprovante do
// Paguei), das manutenções (nota, laudo, garantia e manual) e dos remédios (receita e bula), na janela do item e no
// formulário. Cada arquivo: Baixar, Apagar (com confirmação), Ler com a IA (só com o Usar IA; só sugestões, cada uma
// marcada por quem usa) e Mandar ao Gemini Notebook (só com o CorrerIA conectado; a receita e a bula, só com Opções ›
// Anexos › Permitir mandar receitas ao Gemini Notebook). Rotina, tarefa, placar, feriados e evento comum: sem anexos.
// O que está escrito nos arquivos nunca vai para as observações. Mixed into <cronologia-app>.
import { html, nothing, css, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { ymd, fromYmd, addDays, clip } from "./util.js";
import { camposLidos } from "./lidos.js";
import { everyLabel, addEvery } from "../../cronologia/rootfs/app/lib/kinds.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.circle)}</svg>`;

/** O que cada tipo guarda, na ordem dos botões (o primeiro é o de início). */
export const ROTULOS = {
  conta: [["boleto", "Boleto"], ["fatura", "Fatura"], ["comprovante", "Comprovante"]],
  manutencao: [["nota", "Nota"], ["laudo", "Laudo"], ["garantia", "Garantia"], ["manual", "Manual"]],
  remedio: [["receita", "Receita"], ["bula", "Bula"]],
};
export const ACEITA = "application/pdf,image/jpeg,image/png,image/webp";
export const MAX_ANEXOS = 6;
const MAX_BYTES = 15 * 1024 * 1024;
const TIPO_OK = /^(application\/pdf|image\/(jpeg|png|webp))$/;
const NOME_OK = /\.(pdf|jpe?g|png|webp)$/i;

export const tamanhoTexto = (n) => (n >= 1024 * 1024 ? `${(n / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round((n || 0) / 1024))} KB`);
export const formatoDe = (mime) => (mime === "application/pdf" ? "PDF" : String(mime || "").split("/")[1] === "jpeg" ? "JPG" : String(String(mime || "").split("/")[1] || "").toUpperCase());
const dataBR = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}` : "");
/** 1.201.0 (PADROES.md, «Todo botão com texto tem o ícone»): o ícone de cada rótulo, antes do nome. */
export const ROTULO_IC = { boleto: "receipt", fatura: "file-text", comprovante: "circle-check", nota: "receipt", laudo: "clipboard-list", garantia: "shield", manual: "book-open", receita: "stethoscope", bula: "pill" };
const rotuloDe = (tipo, k) => ((ROTULOS[tipo] || []).find(([x]) => x === k) || [])[1] || "";

/** O estado no Gemini Notebook, em palavras (o do estado.json do CorrerIA, ou na fila daqui). */
export function notebookTexto(nb) {
  if (!nb || !nb.estado) return "";
  if (nb.estado === "na_fila") return "Na fila do Gemini Notebook";
  if (nb.estado === "enviado") return `Enviado ao Gemini Notebook${dataBR(String(nb.em || "").slice(0, 10)) ? ` em ${dataBR(String(nb.em).slice(0, 10)).slice(0, 5)}` : ""}`;
  if (nb.estado === "repetido") return "Já estava no Gemini Notebook";
  return `O Gemini Notebook não recebeu${nb.motivo ? `: ${clip(nb.motivo, 60)}` : ""}`;
}

/** O item e o dia de uma vez, pelo key do índice (o calendário, o uid e o dia ou o recurrence_id). */
export function chaveDaVez(key) {
  const p = String(key || "").split("|");
  if (p.length < 3 || !/^calendar\./.test(p[0]) || !p[1]) return null;
  const m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(p.slice(2).join("|"));
  return { chave: `${p[0]}|${p[1]}`, cal: p[0], dia: m ? `${m[1]}-${m[2]}-${m[3]}` : "" };
}

/** Um arquivo que dá para anexar: PDF, JPG, PNG ou WebP, até 15 MB (o servidor confere de novo, pelos bytes). */
export function arquivoRecusado(file) {
  if (!file) return "Nenhum arquivo";
  if (file.size > MAX_BYTES) return "grande demais (até 15 MB)";
  if (!TIPO_OK.test(file.type || "") && !NOME_OK.test(file.name || "")) return "só PDF, JPG, PNG ou WebP";
  return "";
}

/**
 * As sugestões da IA (o item lido de um anexo) para os campos do formulário f (ou do item, na janela: f null). Cada uma:
 * {label, texto, muda} (o que muda no formulário) ou {label, texto, lembrete: {summary, date}} (um evento no dia).
 * Sem as observações: o que está escrito no arquivo não vai para lá.
 */
export function sugestoesDe(tipo, item, ctx = {}, f = null, hoje = ymd(new Date())) {
  if (!item) return [];
  const ch = camposLidos(tipo, item, {});
  const add = f && f.mode === "add";
  const out = [];
  const sug = (label, texto, muda) => texto && out.push({ label, texto, muda });
  if (ch.title && ch.title !== (f ? f.title : ctx.titulo)) sug("Nome", ch.title, { title: ch.title });
  if (tipo === "conta") {
    if (ch.value) sug("Valor", `R$\u00a0${ch.value}`, { value: ch.value });
    if (ch.date) sug("Vencimento", dataBR(ch.date), { date: ch.date });
    if (item.repeat === "monthly" || item.repeat === "yearly") sug("Repete", item.repeat === "monthly" ? "Todo mês" : "Todo ano", { repeat: ch.repeat });
  }
  if (tipo === "manutencao") {
    if (ch.every) sug("A cada", everyLabel(ch.every), { every: ch.every });
    if (ch.last) {
      const every = ch.every || (f && f.every) || ctx.every;
      // no Editar, a data é a da próxima vez: a última mais o intervalo
      if (add) sug("Feito pela última vez", dataBR(ch.last), { last: ch.last });
      else if (every && every.n > 0) {
        const prox = ymd(addEvery(fromYmd(ch.last), every));
        sug("Próxima vez", `${dataBR(prox)} (a última foi em ${dataBR(ch.last)})`, { date: prox });
      }
    }
  }
  if (tipo === "remedio") {
    if (ch.dose) sug("Dose", ch.dose, { dose: ch.dose });
    if (add && ch.times && ch.times.length) sug("Horários", ch.times.join(", "), { times: ch.times });
    if (ch.days) sug("Por quanto tempo", `${ch.days} dias`, { dur: "dias", days: ch.days });
    if (ch.date) sug("Começa em", dataBR(ch.date), { date: ch.date });
  }
  const nome = (f && f.title) || ctx.titulo || ch.title || "";
  const lembrete = (label, data, summary) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(data || "") && data > hoje) out.push({ label, texto: `${dataBR(data)} · criar um lembrete no dia`, lembrete: { summary, date: data } });
  };
  if (tipo === "manutencao") lembrete("Garantia até", item.warranty_until, `Fim da garantia: ${nome}`);
  if (tipo === "remedio") lembrete("Receita vale até", item.valid_until, `Renovar a receita: ${nome}`);
  return out;
}

export const AnexosMixin = (Base) =>
  class extends Base {
    /** Os anexos de um evento na janela: só conta, manutenção e remédio do calendário (com o uid). */
    _anexosDoEvento(e) {
      const tipo = e && e.kind && e.kind.kind;
      if (!ROTULOS[tipo] || !e.uid || e.gerencia || e.todo) return null;
      const dia = e.day || (e.start instanceof Date ? ymd(e.start) : String(e.start || "").slice(0, 10));
      return { chave: `${e.cal}|${e.uid}`, tipo, titulo: e.summary, dia, cal: e.cal, every: e.kind.every || null, ev: e };
    }

    /** No formulário do Editar: o item que já existe (o calendário de antes e o uid). */
    _anexosDoForm(f) {
      if (!ROTULOS[f.kind] || f.mode !== "edit" || !f.uid || !f.origCal) return null;
      return { chave: `${f.origCal}|${f.uid}`, tipo: f.kind, titulo: f.title, dia: f.date || "", cal: f.origCal, every: f.every || null };
    }

    _anxEstado(ctx) {
      if (!this._anxSt || this._anxSt.chave !== ctx.chave) {
        this._anxSt = { chave: ctx.chave, lista: null, notebook: false, receitas: false, rotulo: "", apagar: null, lendo: null, sug: null, mandando: null, enviando: 0 };
        this._anxCarregar(ctx.chave);
      }
      return this._anxSt;
    }

    async _anxCarregar(chave) {
      let r = null;
      try {
        r = await this.api.anexos(chave);
      } catch (err) {
        r = { anexos: [], erro: err.message };
      }
      const s = this._anxSt;
      if (!s || s.chave !== chave) return;
      Object.assign(s, { lista: r.anexos || [], notebook: !!r.notebook, receitas: !!r.receitas, erro: r.erro || "" });
      this.requestUpdate();
    }

    async _anxEscolheu(ev, ctx) {
      const files = [...((ev.target && ev.target.files) || [])];
      if (ev.target) ev.target.value = "";
      const s = this._anxEstado(ctx);
      for (const file of files) {
        const ruim = arquivoRecusado(file);
        if (ruim) {
          this._showToast(`${clip(file.name || "Arquivo", 30)}: ${ruim}`);
          continue;
        }
        if ((s.lista || []).length >= MAX_ANEXOS) {
          this._showToast(`Até ${MAX_ANEXOS} anexos por item: apague um antes`);
          break;
        }
        s.enviando++;
        this.requestUpdate();
        try {
          const { anexo } = await this.api.anexar({ chave: ctx.chave, tipo: ctx.tipo, rotulo: s.rotulo, dia: ctx.dia || "", titulo: ctx.titulo || "" }, file);
          s.lista = [anexo, ...(s.lista || [])];
          if (this._haptic) this._haptic("success");
        } catch (err) {
          this._showToast(`Não anexei ${clip(file.name || "o arquivo", 30)}: ${err.message}`);
        }
        s.enviando--;
        this.requestUpdate();
      }
    }

    async _anxApagar(a) {
      const s = this._anxSt;
      try {
        await this.api.apagarAnexo(a);
        s.lista = (s.lista || []).filter((x) => x.id !== a.id);
        if (s.sug && s.sug.id === a.id) s.sug = null;
        this._showToast(`${clip(a.nome, 30)}: apagado`);
      } catch (err) {
        this._showToast(`Não apaguei: ${err.message}`);
      }
      s.apagar = null;
      this.requestUpdate();
    }

    /** Ler com a IA: as sugestões aparecem embaixo do arquivo, nenhuma marcada; nada muda sem o Usar. */
    async _anxLer(a, ctx, f) {
      const s = this._anxSt;
      Object.assign(s, { lendo: a.id, sug: null });
      this.requestUpdate();
      try {
        const r = await this.api.lerAnexo(a);
        const itens = sugestoesDe(r.tipo || ctx.tipo, r.item, ctx, f);
        if (!itens.length) this._showToast("Não achei nada para sugerir nesse arquivo");
        else s.sug = { id: a.id, nome: a.nome, itens, marcados: new Set() };
      } catch (err) {
        this._showToast(err.code === "ai_off" ? "A IA está desligada em Mais › Configurações › Integrações" : `Não li: ${err.message}`);
      }
      s.lendo = null;
      this.requestUpdate();
    }

    /** Usar as marcadas: os campos vão para o formulário (no Editar, para conferir e salvar) e os lembretes viram eventos. */
    async _anxUsar(ctx, f) {
      const s = this._anxSt;
      const sel = s.sug.itens.filter((_, i) => s.sug.marcados.has(i));
      s.sug = null;
      this.requestUpdate();
      const muda = Object.assign({}, ...sel.filter((x) => x.muda).map((x) => x.muda));
      let lembretes = 0;
      for (const l of sel.filter((x) => x.lembrete)) {
        try {
          await this.api.createEvent(ctx.cal, { summary: l.lembrete.summary, start: l.lembrete.date, end: ymd(addDays(fromYmd(l.lembrete.date), 1)) });
          lembretes++;
        } catch (err) {
          this._showToast(`O lembrete não foi: ${err.message}`);
        }
      }
      if (lembretes && this._store) this._store.refresh(ctx.cal);
      if (Object.keys(muda).length) {
        if (!f && ctx.ev) this._openForm({ ev: ctx.ev });
        if (this._sheet === "form") this._setForm(muda);
        this._showToast(`${lembretes ? `${lembretes === 1 ? "Lembrete criado" : `${lembretes} lembretes criados`}; ` : ""}confira e salve`);
      } else if (lembretes) this._showToast(lembretes === 1 ? "Lembrete criado" : `${lembretes} lembretes criados`);
    }

    async _anxMandar(a) {
      const s = this._anxSt;
      s.mandando = a.id;
      this.requestUpdate();
      try {
        const r = await this.api.anexoNotebook(a);
        a.notebook = r.notebook || { estado: "na_fila" };
        this._showToast("Na fila do CorrerIA para o Gemini Notebook");
      } catch (err) {
        this._showToast(`Não consegui mandar ao Gemini Notebook: ${err.message}`);
      }
      s.mandando = null;
      this.requestUpdate();
    }

    _anxRotulos(tipo, atual, escolher) {
      return html`<div class="seg compact anx-rotulos" role="radiogroup" aria-label="O que é o arquivo">${ROTULOS[tipo].map(
        ([k, t]) => html`<button role="radio" aria-checked=${atual === k ? "true" : "false"} class=${atual === k ? "on" : ""} @click=${() => escolher(k)}>${icon(ROTULO_IC[k])}<span>${t}</span></button>`,
      )}</div>`;
    }

    _anxBotoes(onPick, enviando = false) {
      return html`<div class="anx-add">
        <label class="btn outline anx-pick">${icon("paperclip")}<span>${enviando ? "Anexando…" : "Escolher arquivo"}</span><input type="file" accept=${ACEITA} multiple hidden @change=${onPick} /></label>
        <label class="btn outline anx-pick">${icon("camera")}<span>Tirar foto</span><input type="file" accept="image/*" capture="environment" hidden @change=${onPick} /></label>
      </div>`;
    }

    /** A seção Anexos de um item que já existe (a janela do evento e o Editar): f é o formulário, no Editar. */
    _renderAnexos(ctx, f = null) {
      const s = this._anxEstado(ctx);
      const lista = s.lista || [];
      const ia = this._aiOn ? this._aiOn() : false;
      const mandar = s.notebook && (ctx.tipo !== "remedio" || s.receitas);
      return html`<div class="field anexos" data-anexos=${ctx.tipo}>
        <span class="flabel">Anexos${lista.length ? html`<span class="fl-val">· ${lista.length}</span>` : nothing}</span>
        ${s.lista == null ? html`<p class="hint">Carregando…</p>` : nothing}
        ${s.erro ? html`<p class="hint anx-erro">Não abri os anexos: ${clip(s.erro, 80)}</p>` : nothing}
        ${lista.length ? html`<ul class="anx-lista">${lista.map((a) => this._renderAnexo(a, ctx, s, ia, mandar, f))}</ul>` : nothing}
        ${lista.length < MAX_ANEXOS
          ? this._anxBotoes((e) => this._anxEscolheu(e, ctx), s.enviando > 0)
          : nothing}
        ${/* 1.202.0 (o dono: "PDF, JPG, PNG ou WebP, até 15 MB; até 6 por item. tirar essa informação"): sem os tipos e o
             tamanho (um arquivo que não serve diz o porquê ao escolher) */ ""}
        ${ctx.tipo === "remedio" && s.notebook && !s.receitas ? html`<p class="hint anx-hint">Para mandar a receita ao Gemini Notebook: Mais › Configurações › Opções › Anexos.</p>` : nothing}
      </div>`;
    }

    _renderAnexo(a, ctx, s, ia, mandar, f) {
      if (s.apagar === a.id)
        return html`<li class="anx confirma"><span class="anx-txt">Apagar <b>${clip(a.nome, 40)}</b>? Não volta.</span><div class="anx-acts">
          <button class="btn outline sm" @click=${() => ((s.apagar = null), this.requestUpdate())}>${icon("x")}<span>Cancelar</span></button>
          <button class="btn danger sm" @click=${() => this._anxApagar(a)}>${icon("trash")}<span>Apagar</span></button>
        </div></li>`;
      const meta = [rotuloDe(ctx.tipo, a.rotulo), formatoDe(a.mime), tamanhoTexto(a.tamanho), dataBR(String(a.em || "").slice(0, 10))].filter(Boolean).join(" · ");
      const nb = notebookTexto(a.notebook);
      return html`<li class="anx">
        <span class="anx-ic">${icon(a.mime === "application/pdf" ? "file-text" : "images")}</span>
        <div class="anx-txt"><b class="anx-nome" title=${a.nome}>${a.nome}</b><span class="anx-meta">${meta}</span>${nb ? html`<span class="anx-nb">${icon("notebook-pen", "sm")}${nb}</span>` : nothing}</div>
        <div class="anx-acts">
          <a class="btn outline sm" href=${this.api.anexoUrl(a)} download=${a.nome}>${icon("download")}<span>Baixar</span></a>
          ${ia ? html`<button class="btn outline sm" ?disabled=${!!s.lendo} @click=${() => this._anxLer(a, ctx, f)}>${icon("sparkles")}<span>${s.lendo === a.id ? "Lendo…" : "Ler com a IA"}</span></button>` : nothing}
          ${mandar ? html`<button class="btn outline sm" ?disabled=${s.mandando === a.id} @click=${() => this._anxMandar(a)}>${icon("notebook-pen")}<span>Mandar ao Gemini Notebook</span></button>` : nothing}
          <button class="btn outline sm anx-apagar" aria-label=${`Apagar ${a.nome}`} @click=${() => ((s.apagar = a.id), this.requestUpdate())}>${icon("trash")}<span>Apagar</span></button>
        </div>
        ${s.sug && s.sug.id === a.id ? this._renderAnxSug(ctx, s, f) : nothing}
      </li>`;
    }

    _renderAnxSug(ctx, s, f) {
      const g = s.sug;
      const marca = (i, on) => {
        if (on) g.marcados.add(i);
        else g.marcados.delete(i);
        this.requestUpdate();
      };
      return html`<div class="anx-sug" role="group" aria-label="Sugestões da IA">
        <p class="anx-sug-t">${icon("sparkles", "sm")}A IA sugere (marque o que usar):</p>
        ${g.itens.map(
          (x, i) => html`<label class="anx-sug-l"><input type="checkbox" .checked=${g.marcados.has(i)} @change=${(e) => marca(i, e.target.checked)} /><span><b>${x.label}</b> ${x.texto}</span></label>`,
        )}
        <div class="anx-acts">
          <button class="btn outline sm" @click=${() => ((s.sug = null), this.requestUpdate())}>${icon("x")}<span>Agora não</span></button>
          <button class="btn outline sm" ?disabled=${!g.marcados.size} @click=${() => this._anxUsar(ctx, f)}>${icon("check")}<span>Usar ${g.marcados.size > 1 ? `as ${g.marcados.size}` : "a marcada"}</span></button>
        </div>
      </div>`;
    }

    // ---------------------------------------------------------------- o Adicionar (o item ainda não existe)

    _anxNovos(ev) {
      const f = this._form;
      const files = [...((ev.target && ev.target.files) || [])];
      if (ev.target) ev.target.value = "";
      const novos = [...(f.anexosNovos || [])];
      for (const file of files) {
        const ruim = arquivoRecusado(file);
        if (ruim) {
          this._showToast(`${clip(file.name || "Arquivo", 30)}: ${ruim}`);
          continue;
        }
        if (novos.length >= MAX_ANEXOS) {
          this._showToast(`Até ${MAX_ANEXOS} anexos por item`);
          break;
        }
        novos.push({ file, rotulo: "" });
      }
      this._setForm({ anexosNovos: novos });
    }

    /** No Adicionar: os arquivos escolhidos ficam aqui e vão depois de salvar. */
    _renderAnexosNovos(f) {
      const novos = f.anexosNovos || [];
      return html`<div class="field anexos" data-anexos=${f.kind}>
        <span class="flabel">Anexos${novos.length ? html`<span class="fl-val">· ${novos.length}</span>` : nothing}</span>
        ${novos.length
          ? html`<ul class="anx-lista">${novos.map(
              (n, i) => html`<li class="anx"><span class="anx-ic">${icon(/pdf/i.test(n.file.type || n.file.name) ? "file-text" : "images")}</span>
                <div class="anx-txt"><b class="anx-nome">${n.file.name}</b><span class="anx-meta">${[rotuloDe(f.kind, n.rotulo), tamanhoTexto(n.file.size), "vai junto ao salvar"].filter(Boolean).join(" · ")}</span></div>
                <div class="anx-acts"><button class="icon-btn" aria-label=${`Tirar ${n.file.name}`} @click=${() => this._setForm({ anexosNovos: novos.filter((_, j) => j !== i) })}>${icon("x")}</button></div></li>`,
            )}</ul>`
          : nothing}
        ${novos.length < MAX_ANEXOS ? this._anxBotoes((e) => this._anxNovos(e)) : nothing}
      </div>`;
    }

    /** A seção no formulário de um tipo: a do item (Editar) ou a dos escolhidos (Adicionar). */
    _renderAnexosForm(f) {
      if (!ROTULOS[f.kind]) return nothing;
      const ctx = this._anexosDoForm(f);
      if (ctx) return this._renderAnexos(ctx, f);
      return f.mode === "add" ? this._renderAnexosNovos(f) : nothing;
    }

    /** Depois do Salvar de um item novo: os escolhidos vão para ele (achado pelo calendário, o título e o início). */
    async _anexarNovos(f, ev) {
      const novos = f.anexosNovos || [];
      if (!novos.length) return 0;
      let ok = 0;
      let chave = null;
      let erro = "";
      for (const n of novos) {
        try {
          const onde = chave ? { chave } : { cal: f.cal, titulo: ev.summary, inicio: ev.start };
          const r = await this.api.anexar({ ...onde, tipo: f.kind, rotulo: n.rotulo, dia: String(ev.start).slice(0, 10), titulo: ev.summary }, n.file);
          chave = r.chave || chave;
          ok++;
        } catch (err) {
          erro = err.message;
        }
      }
      this._showToast(ok === novos.length ? (ok === 1 ? "Anexo salvo" : `${ok} anexos salvos`) : `Anexei ${ok} de ${novos.length}: ${erro}`);
      return ok;
    }

    /** O item mudou de calendário (um evento novo lá): os anexos vão junto, antes de o de antes sair. */
    async _moverAnexos(f, ev) {
      const de = `${f.origCal}|${f.uid}`;
      if (!this._anxSt || this._anxSt.chave !== de || !(this._anxSt.lista || []).length) return 0;
      try {
        const r = await this.api.moverAnexos({ de, cal: f.cal, titulo: ev.summary, inicio: ev.start });
        this._anxSt = null;
        return r.movidos || 0;
      } catch (err) {
        this._showToast(`Os anexos ficaram no item de antes: ${err.message}`);
        return 0;
      }
    }

    // ---------------------------------------------------------------- o comprovante do Paguei

    /** Depois do Paguei de uma conta do calendário: anexar o comprovante? (dá para pular) */
    _pedirComprovante(it) {
      const v = chaveDaVez(it && it.key);
      if (!v || this._janela) return;
      this._openSheet("comprovante", { chave: v.chave, cal: v.cal, dia: v.dia, titulo: it.summary || "", enviando: false });
    }

    async _anxComprovante(ev) {
      const f = this._form;
      const file = ev.target && ev.target.files && ev.target.files[0];
      if (ev.target) ev.target.value = "";
      if (!file) return;
      const ruim = arquivoRecusado(file);
      if (ruim) return this._showToast(`${clip(file.name || "Arquivo", 30)}: ${ruim}`);
      this._setForm({ enviando: true });
      try {
        await this.api.anexar({ chave: f.chave, tipo: "conta", rotulo: "comprovante", dia: f.dia, titulo: f.titulo }, file);
        if (this._haptic) this._haptic("success");
        if (this._anxSt && this._anxSt.chave === f.chave) this._anxSt = null;
        this._closeSheet();
        this._showToast("Comprovante anexado");
      } catch (err) {
        if (this._sheet === "comprovante") this._setForm({ enviando: false });
        this._showToast(`Não anexei: ${err.message}`);
      }
    }

    _renderComprovanteSheet() {
      const f = this._form || {};
      return html`
        ${this._sheetHead("Comprovante", null, "receipt")}
        <p class="sheet-note anx-pago">${icon("circle-check")}<span><b>${clip(f.titulo || "A conta", 40)}</b> está paga. Quer anexar o comprovante?</span></p>
        ${this._anxBotoes((e) => this._anxComprovante(e), f.enviando)}
        <div class="sheet-actions"><button class="btn outline" @click=${() => this._closeSheet()}>${icon("x")}Agora não</button></div>
      `;
    }
  };

export const anexosStyles = css`
  .anexos .anx-lista {
    list-style: none;
    margin: 6px 0 8px;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .anx {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 8px 10px;
    border: 1px solid var(--rv-line, rgba(127, 127, 127, 0.25));
    border-radius: 12px;
    background: var(--rv-card, transparent);
  }
  .anx-ic {
    display: inline-flex;
    color: var(--rv-accent-ink, currentColor);
    flex: none;
  }
  .anx-txt {
    flex: 1 1 160px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .anx-nome {
    overflow-wrap: anywhere;
    font-weight: 600;
  }
  .anx-meta,
  .anx-nb {
    font-size: 0.85em;
    opacity: 0.75;
  }
  .anx-nb {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .anx-acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .anx .btn.sm {
    min-height: 38px;
    padding: 4px 10px;
    font-size: 0.88em;
  }
  /* 1.215.0 (o dono, com o cartão de Anexos do InventarIA: "padronizar os botões dentro do card de anexos, deixar eles
     harmonizados"; conferir nos outros apps): abaixo de 720 px, os botões embaixo do nome em 2 colunas iguais, como no
     InventarIA; o último, sozinho, ocupa a linha; o Apagar com o nome, como os outros */
  @container anexos (max-width: 719.98px) {
    .anx > .anx-acts:has(> .btn) {
      flex: 1 1 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .anx > .anx-acts:has(> .btn) > * {
      min-width: 0;
      height: auto;
      justify-content: center;
      text-align: center;
    }
    .anx > .anx-acts:has(> .btn) > :last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }
  /* a pergunta do Apagar numa linha de texto só («Apagar boleto.pdf? Não volta.»), não uma palavra embaixo da outra */
  .anx.confirma > .anx-txt {
    display: block;
  }
  /* 1.197.4 (o dono: «em telas grandes, deixa os botoes ali na mesma linha do nome do arquivo alinhados na direita»; e,
     com o print de uma linha estreita numa tela grande: «em telas grandes aqui deixar os botões em 2 linhas»): pela
     largura da lista, não da tela (a mesma linha fica na ficha e nas janelas). De 720 px: uma linha só, o nome (cortado,
     com o tipo embaixo) e os botões na direita; de 480 a 719: os botões embaixo do nome, dois por linha e da mesma
     largura (um que não cabe na metade vai sozinho na linha; o último, sozinho, fica na metade); abaixo de 480, como era */
  .anx-lista {
    container: anexos / inline-size;
  }
  @container anexos (min-width: 480px) and (max-width: 719.98px) {
    .anx > .anx-acts:has(> .btn) > * {
      white-space: nowrap;
    }
  }
  @container anexos (min-width: 720px) {
    .anx > .anx-txt {
      flex: 1 1 0;
    }
    .anx-nome {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .anx > .anx-acts {
      flex: none;
      flex-wrap: nowrap;
      white-space: nowrap;
    }
  }
  .anx-sug {
    flex: 1 1 100%;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--rv-accent-soft, rgba(127, 127, 127, 0.1));
  }
  .anx-sug-t {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .anx-sug-l {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    cursor: pointer;
  }
  .anx-sug-l input {
    margin-top: 3px;
  }
  .anx-add {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 2px;
  }
  .anx-lista + .anx-add {
    margin-top: 8px;
  }
  .anx-pick {
    cursor: pointer;
  }
  .anx-rotulos {
    margin-top: 4px;
  }
  .anx-hint {
    margin: 6px 0 0;
  }
  .anx-pago {
    display: flex;
    align-items: center;
    gap: 8px;
  }
`;
