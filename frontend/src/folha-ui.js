// 1.236.0 (CR-N03): Levar para o médico, em Rotinas › Remédios: a pessoa, o período (até 4 meses) e a folha em PDF, com as receitas
// dos Anexos à parte (lib/folha-medica.js). Só sai pela mão de quem pede.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { foldText } from "../../cronologia/rootfs/app/lib/kinds.js";
import { corPessoa } from "./donos.js";
import { outroBotao, outroLinha, vale } from "./outro.js";
import { ymd } from "./util.js";
import { dataBR, tamanhoTexto, formatoDe } from "./anexos-ui.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;

const inicial = (n) => (n || "?").trim().charAt(0).toUpperCase();
const PRONTAS = [[30, "30 dias"], [60, "2 meses"], [90, "3 meses"], [120, "4 meses"]];
const MAX = { dias: 120, semanas: 17, meses: 4 };
const DIAS = { dias: 1, semanas: 7, meses: 30 };

export const FolhaMixin = (Base) =>
  class extends Base {
    /** O botão, no fim dos remédios. */
    _renderFolhaBotao() {
      return html`<div class="comeco-acts"><button type="button" class="btn outline" @click=${() => this._abreFolha()}>${icon("stethoscope")}Levar para o médico</button></div>`;
    }

    _abreFolha() {
      this._openSheet("medico", { quem: "", dias: 30, outro: null });
      this._leFolha();
    }

    async _leFolha() {
      this._folha = null;
      this.requestUpdate();
      let r;
      try {
        r = await this.api.folhaMedica();
      } catch (err) {
        r = { erro: err.message };
      }
      this._folha = r;
      if (this._sheet === "medico" && r.pessoas && r.pessoas.length === 1) this._setForm({ quem: r.pessoas[0].nome });
      this.requestUpdate();
    }

    _renderFolhaSheet() {
      const f = this._form;
      const r = this._folha;
      const head = this._sheetHead("Levar para o médico");
      if (!r) return html`${head}<p class="field-hint">Lendo os remédios…</p>`;
      if (r.erro) return html`${head}<p class="field-hint" role="alert">${icon("circle-alert")}<span>${r.erro}</span></p><div class="sheet-actions"><button type="button" class="btn outline" @click=${() => this._leFolha()}>${icon("rotate-cw")}Tentar de novo</button></div>`;
      if (!r.pessoas.length) return html`${head}<p class="field-hint">${icon("info")}<span>Nenhum remédio nos últimos 4 meses.</span></p>`;
      const dias = f.outro ? (vale(f.outro, MAX) ? Number(f.outro.n) * DIAS[f.outro.unit] : 0) : f.dias;
      const p = r.pessoas.find((x) => x.nome === f.quem);
      const receitas = (p && p.receitas) || [];
      const acc = this._accent ? this._accent() : null;
      const isPet = (n) => (this._ix().people || []).some((x) => x.pet && foldText(x.name) === foldText(n));
      const arquivo = `remedios-${foldText(f.quem).replace(/[^a-z0-9]+/g, "-") || "pessoa"}-${ymd(new Date(this._now || Date.now()))}.pdf`;
      return html`${head}
        <div class="field">
          <span class="flabel">Quem</span>
          <div class="chip-row" role="group" aria-label="Quem">
            ${r.pessoas.map(({ nome: n }) => {
              const on = f.quem === n;
              return html`<button type="button" class="pick person list ${on ? "on" : ""}" style=${corPessoa(this, n)} aria-pressed=${on ? "true" : "false"} @click=${() => this._setForm({ quem: n })}><span class="avatar sm">${isPet(n) ? icon("paw-print") : inicial(n)}</span><span>${n}</span></button>`;
            })}
          </div>
        </div>
        <div class="field">
          <span class="flabel">Período</span>
          <div class="chip-row cinco">
            ${PRONTAS.map(([d, nome]) => {
              const on = !f.outro && f.dias === d;
              return html`<button type="button" class="pick ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => this._setForm({ dias: d, outro: null })}>${icon("calendar-range")}<span>${nome}</span></button>`;
            })}
            ${outroBotao({ on: !!f.outro, abre: () => !f.outro && this._setForm({ outro: { n: 6, unit: "semanas" } }) })}
          </div>
          ${f.outro ? outroLinha({ e: f.outro, max: MAX, antes: "Últimos", rotulo: "Quantos dias, semanas ou meses", muda: (e) => this._setForm({ outro: e }) }) : nothing}
        </div>
        ${receitas.length
          ? html`<div class="field anexos">
              <span class="flabel">Receitas</span>
              <ul class="anx-lista">${receitas.map((a) => html`<li class="anx">
                <span class="anx-ic">${icon(a.mime === "application/pdf" ? "file-text" : "images")}</span>
                <div class="anx-txt"><b class="anx-nome" title=${a.nome}>${a.nome}</b><span class="anx-meta">${[formatoDe(a.mime), tamanhoTexto(a.tamanho), dataBR(String(a.em || "").slice(0, 10))].filter(Boolean).join(" · ")}</span></div>
                <div class="anx-acts"><a class="btn outline sm" href=${this.api.anexoUrl(a)} download=${a.nome}>${icon("download")}<span>Baixar</span></a></div>
              </li>`)}</ul>
            </div>`
          : nothing}
        ${r.fora.length ? html`<p class="field-hint" role="alert">${icon("circle-alert")}<span>Falta o que está em ${r.fora.join(", ")}: o calendário não respondeu.</span></p>` : nothing}
        <div class="sheet-actions">
          ${p && dias
            ? html`<a class="btn primary" href=${this.api.folhaPdfUrl({ quem: p.nome, dias, cor: acc && acc.fill })} download=${arquivo}>${icon("download")}Baixar PDF</a>`
            : html`<button type="button" class="btn primary" disabled>${icon("download")}Baixar PDF</button>`}
        </div>`;
    }
  };
