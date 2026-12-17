// 1.204.0 (o dono: "Depois dos detalhes ter a opção abaixo de Informações Médicas que trará detalhes do remédio usando a
// IA. Esses detalhes poderão ser buscados na hora de cadastrar o remédio. Deve trazer as informações principais, efeitos
// colaterais, etc... Você deve receber o contexto, quem toma, se é mulher, homem, cachorro, etc.. quantas vezes por dia,
// doses"): seção retraível Informações médicas na ficha do remédio e no cadastro/edição, usando a IA configurada.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { foldText } from "../../cronologia/rootfs/app/lib/kinds.js";
import { hm, dateShort, rruleLabel } from "./util.js";

export const PERFIL_PESSOA = [
  ["mulher", "Mulher", "user-round"],
  ["homem", "Homem", "user-round"],
  ["crianca", "Criança", "baby"],
];
export const PERFIL_PET = [
  ["cachorro", "Cachorro", "dog"],
  ["gato", "Gato", "paw-print"],
  ["outro", "Outro pet", "paw-print"],
];
const PERFIS_PET = ["cachorro", "gato", "outro"];
export const PERFIL_LABEL = Object.fromEntries([...PERFIL_PESSOA, ...PERFIL_PET].map(([k, l]) => [k, l]));
export const perfilOpts = (pet) => (pet ? PERFIL_PET : PERFIL_PESSOA);
export const medInfoKey = (nome, quem = "") => `${foldText(nome).slice(0, 120)}|${foldText(quem).slice(0, 40)}`;

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.info)}</svg>`;

const FREQ_TEXTO = { diario: "Todo dia", alternado: "Dia sim, dia não", semana: "Dias da semana", intervalo: "A cada alguns dias", uma: "Só uma vez" };

/** Resumo curto do contexto enviado à IA ("Para cachorro · 1 comprimido · 2x por dia (08:00, 20:00)"). */
export function medContextSummary({ perfil = "", pet = false, dose = "", horarios = [], frequencia = "" } = {}) {
  const bits = [];
  if (perfil && PERFIL_LABEL[perfil]) bits.push(`Para ${PERFIL_LABEL[perfil].toLowerCase()}`);
  else if (pet) bits.push("Para pet");
  if (dose) bits.push(dose);
  if (horarios.length) bits.push(`${horarios.length}x por dia (${horarios.join(", ")})`);
  if (frequencia && !horarios.length) bits.push(frequencia);
  return bits.join(" · ");
}

export const MedInfoMixin = (Base) =>
  class extends Base {
    _medInfoOf(nome, quem = "") {
      const map = this._medInfo || {};
      const k = medInfoKey(nome, quem);
      return map[k] || (quem ? map[medInfoKey(nome, "")] : null) || null;
    }

    /** Metadados de quem toma (pet e perfil salvo em Família). */
    _personMeta(who = "") {
      if (!who) return { pet: false, perfil: "" };
      const p = (this._ix().people || []).find((x) => foldText(x.name) === foldText(who));
      const manual = this._app("people", null) || {};
      const mk = Object.keys(manual).find((n) => foldText(n) === foldText(who));
      const m = mk ? manual[mk] : null;
      const pet = !!(p ? p.pet : m && m.pet);
      const perfil = (p && p.perfil) || (m && m.perfil) || "";
      return { pet, perfil };
    }

    /** Todos os horários diários cadastrados para o mesmo remédio e pessoa. */
    _medHorariosDe(e) {
      const k = e.kind || {};
      const cat = (this._ix().catalog || []).filter(
        (c) => c.kind === "remedio" && foldText(c.summary) === foldText(e.summary) && foldText(c.who || "") === foldText(k.who || ""),
      );
      const hs = cat.map((c) => c.time).filter((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || ""));
      if (!e.allDay && e.start) hs.push(hm(e.start));
      return [...new Set(hs)].sort().slice(0, 8);
    }

    async _savePersonPerfil(who, perfil) {
      if (!who) return;
      const manual = this._app("people", null) || {};
      const mk = Object.keys(manual).find((n) => foldText(n) === foldText(who)) || who;
      const prev = manual[mk] || {};
      if ((prev.perfil || "") === (perfil || "")) return;
      const next = { ...prev };
      if (perfil) next.perfil = perfil;
      else delete next.perfil;
      await this._saveAppPrefs({ people: { ...manual, [mk]: next } });
    }

    async _fetchMedInfoForEvent(e) {
      const k = e.kind || {};
      const who = k.who || "";
      const meta = this._personMeta(who);
      const perfil = (this._form && this._form.medPerfil) || meta.perfil || "";
      const pet = perfil ? PERFIS_PET.includes(perfil) : meta.pet;
      this._medBusy = true;
      this._medErr = "";
      this.requestUpdate();
      try {
        const res = await this.api.medInfoFetch({
          nome: e.summary,
          quem: who,
          dose: k.dose || "",
          horarios: this._medHorariosDe(e),
          frequencia: e.rrule ? rruleLabel(e.rrule) : "",
          perfil,
          pet,
          observacoes: k.notes || "",
          salvar: true,
        });
        this._medInfo = { ...(this._medInfo || {}), [res.key]: res.info };
        if (who && perfil && perfil !== meta.perfil) this._savePersonPerfil(who, perfil).catch(() => {});
        this._haptic("success");
      } catch (err) {
        this._medErr = err.message || "Não consegui buscar as informações.";
        this._showToast(this._medErr);
      } finally {
        this._medBusy = false;
        this.requestUpdate();
      }
    }

    async _deleteMedInfo(nome, quem = "") {
      const key = medInfoKey(nome, quem);
      this._medBusy = true;
      this.requestUpdate();
      try {
        await this.api.medInfoDelete({ key, nome, quem });
        const next = { ...(this._medInfo || {}) };
        delete next[key];
        this._medInfo = next;
        this._haptic("light");
        this._showToast("Informações médicas apagadas");
      } catch (err) {
        this._showToast(`Não consegui apagar: ${err.message}`);
      } finally {
        this._medBusy = false;
        this.requestUpdate();
      }
    }

    async _fetchMedInfoForForm() {
      const f = this._form;
      if (!f) return;
      const nome = (f.title || "").trim();
      if (!nome) {
        this._showToast("Escreva o nome do remédio primeiro");
        return this._recusar("title");
      }
      const meta = this._personMeta(f.who);
      const perfil = f.perfil || meta.perfil || "";
      const pet = perfil ? PERFIS_PET.includes(perfil) : meta.pet;
      const freq = f.freq === "intervalo" ? `A cada ${f.interval || 2} dias` : FREQ_TEXTO[f.freq] || "";
      this._setForm({ medBusy: true, medErr: "" });
      try {
        const res = await this.api.medInfoFetch({
          nome,
          quem: f.who || "",
          dose: (f.dose || "").trim(),
          horarios: Array.isArray(f.times) ? f.times : [],
          frequencia: freq,
          perfil,
          pet,
          observacoes: (f.notes || "").trim(),
          salvar: f.mode === "edit",
        });
        if (f.mode === "edit") this._medInfo = { ...(this._medInfo || {}), [res.key]: res.info };
        if (this._sheet === "form") this._setForm({ medInfo: res.info, medBusy: false, medErr: "" });
        this._haptic("success");
      } catch (err) {
        const msg = err.message || "Não consegui buscar as informações.";
        if (this._sheet === "form") this._setForm({ medBusy: false, medErr: msg });
        this._showToast(msg);
      }
    }

    async _saveMedInfoFromForm(f) {
      if (!f || f.kind !== "remedio") return;
      const nome = (f.title || "").trim();
      const who = (f.who || "").trim();
      if (who && f.perfil) {
        const meta = this._personMeta(who);
        if (f.perfil !== meta.perfil) await this._savePersonPerfil(who, f.perfil).catch(() => {});
      }
      if (f.medInfo && nome) {
        try {
          const res = await this.api.medInfoSave({ nome, quem: who, info: { ...f.medInfo, perfil: f.perfil || f.medInfo.perfil || "" } });
          this._medInfo = { ...(this._medInfo || {}), [res.key]: res.info };
        } catch {
          /* o remédio já foi salvo */
        }
      }
    }

    _renderPerfilChips(cur, { who = "", pet = false, onPick }) {
      const opts = who ? perfilOpts(pet) : [...PERFIL_PESSOA, ...PERFIL_PET];
      return html`<div class="med-perfil">
        <span class="med-sub">Perfil de quem toma</span>
        <div class="chip-row">${opts.map(
          ([k, l, ic]) => html`<button type="button" class="pick ${cur === k ? "on" : ""}" aria-pressed=${cur === k ? "true" : "false"} @click=${() => onPick(cur === k ? "" : k)}>${icon(ic)}<span>${l}</span></button>`,
        )}</div>
      </div>`;
    }

    _renderMedInfoBody(info, { pet = false, busy = false, onFetch = null, onDelete = null }) {
      const em = info.em && Number.isFinite(Date.parse(info.em)) ? ` em ${dateShort(new Date(info.em), new Date(this._now || Date.now()))}` : "";
      const list = (title, items) =>
        items && items.length
          ? html`<div class="med-block"><b>${title}</b><ul class="med-list">${items.map((x) => html`<li>${x}</li>`)}</ul></div>`
          : nothing;
      return html`
        ${info.confere === false && info.aviso_dose
          ? html`<div class="med-warn" role="alert">${icon("triangle-alert")}<span>${info.aviso_dose}</span></div>`
          : nothing}
        <div class="med-block"><b>Para que serve</b><p>${info.resumo}</p></div>
        ${list(pet ? "Como dar" : "Como tomar", info.como_tomar)}
        ${list("Efeitos colaterais", info.efeitos_colaterais)}
        ${list("Cuidados", info.cuidados)}
        ${list("Não misturar com", info.interacoes)}
        <p class="med-note">${icon("info")}<span>Gerado pela IA${em}. Não substitui o ${pet ? "veterinário" : "médico"}.</span></p>
        ${onFetch || onDelete
          ? html`<div class="med-acts">
              ${onDelete ? html`<button type="button" class="btn danger lixeira" ?disabled=${busy} aria-label="Apagar informações médicas" @click=${onDelete}>${icon("trash")}</button>` : nothing}
              ${onFetch ? html`<button type="button" class="btn outline med-fetch-btn" ?disabled=${busy} @click=${onFetch}>${icon(busy ? "loader-circle" : "sparkles", busy ? "spin" : "")}${busy ? "Buscando…" : "Atualizar com a IA"}</button>` : nothing}
            </div>`
          : nothing}
      `;
    }

    /** Seção retraível Informações médicas na ficha do remédio, logo abaixo de Detalhes. */
    _renderMedInfoSection(e) {
      const k = e.kind || {};
      const who = k.who || "";
      const info = this._medInfoOf(e.summary, who);
      const aiOn = this._aiOn && this._aiOn();
      if (!info && !aiOn) return nothing;
      const meta = this._personMeta(who);
      const perfil = (this._form && this._form.medPerfil) || (info && info.perfil) || meta.perfil || "";
      const pet = perfil ? PERFIS_PET.includes(perfil) : meta.pet;
      const horarios = this._medHorariosDe(e);
      const busy = !!this._medBusy;
      const ctx = medContextSummary({ perfil, pet, dose: k.dose || "", horarios, frequencia: e.rrule ? rruleLabel(e.rrule) : "" });
      return html`<div class="field ev-info med-info">
        <span class="flabel">Informações médicas<span class="fl-val" hidden></span></span>
        <div class="med-info-body">
          ${info
            ? this._renderMedInfoBody(info, {
                pet,
                busy,
                onFetch: aiOn ? () => this._fetchMedInfoForEvent(e) : null,
                onDelete: () => this._deleteMedInfo(e.summary, who),
              })
            : html`
                ${!meta.perfil
                  ? this._renderPerfilChips(perfil, {
                      who,
                      pet,
                      onPick: (v) => this._setForm({ medPerfil: v }),
                    })
                  : nothing}
                ${ctx ? html`<p class="med-ctx">${ctx}</p>` : nothing}
                ${this._medErr ? html`<div class="imp-error">${icon("circle-alert")}<span>${this._medErr}</span></div>` : nothing}
                <button type="button" class="btn outline med-fetch-btn" ?disabled=${busy} @click=${() => this._fetchMedInfoForEvent(e)}>
                  ${icon(busy ? "loader-circle" : "sparkles", busy ? "spin" : "")}${busy ? "Buscando informações médicas…" : "Buscar com a IA"}
                </button>
              `}
        </div>
      </div>`;
    }

    /** Seção retraível Informações médicas no cadastro/edição do remédio. */
    _renderMedInfoForm(f) {
      const aiOn = this._aiOn && this._aiOn();
      if (!aiOn && !f.medInfo) return nothing;
      const meta = this._personMeta(f.who);
      const perfil = f.perfil || meta.perfil || "";
      const pet = perfil ? PERFIS_PET.includes(perfil) : meta.pet;
      const busy = !!f.medBusy;
      const semNome = !(f.title || "").trim();
      const ctx = medContextSummary({ perfil, pet, dose: (f.dose || "").trim(), horarios: Array.isArray(f.times) ? f.times : [] });
      return html`<div class="field med-info med-info-form">
        <span class="flabel">Informações médicas<span class="fl-val" hidden></span></span>
        <div class="med-info-body">
          ${aiOn
            ? this._renderPerfilChips(perfil, {
                who: f.who || "",
                pet,
                onPick: (v) => this._setForm({ perfil: v }),
              })
            : nothing}
          ${f.medInfo
            ? this._renderMedInfoBody(f.medInfo, {
                pet,
                busy,
                onFetch: aiOn ? () => this._fetchMedInfoForForm() : null,
                onDelete: () => {
                  if (f.mode === "edit") this._deleteMedInfo(f.title, f.who || "");
                  this._setForm({ medInfo: null, medErr: "" });
                },
              })
            : html`
                ${ctx ? html`<p class="med-ctx">${ctx}</p>` : nothing}
                ${f.medErr ? html`<div class="imp-error">${icon("circle-alert")}<span>${f.medErr}</span></div>` : nothing}
                <button type="button" class="btn outline med-fetch-btn" ?disabled=${busy || semNome} @click=${() => this._fetchMedInfoForForm()}>
                  ${icon(busy ? "loader-circle" : "sparkles", busy ? "spin" : "")}${busy ? "Buscando informações médicas…" : "Buscar com a IA"}
                </button>
                ${semNome ? html`<p class="med-note">${icon("info")}<span>Escreva o nome do remédio para buscar.</span></p>` : nothing}
              `}
        </div>
      </div>`;
    }
  };

export const medInfoStyles = `
  .med-info-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .med-perfil {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .med-sub {
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .med-ctx {
    margin: 0;
    font-size: 13.5px;
    color: var(--rv-muted);
    line-height: 1.4;
  }
  .med-warn {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--rv-late) 12%, var(--rv-surface));
    border: 1px solid color-mix(in srgb, var(--rv-late) 32%, transparent);
    color: var(--rv-late);
    font-size: 13.5px;
    line-height: 1.4;
  }
  .med-warn .i {
    width: 18px;
    height: 18px;
    flex: none;
    margin-top: 1px;
  }
  .med-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .med-block > b {
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .med-block > p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.45;
    color: var(--rv-text);
  }
  .med-list {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14px;
    line-height: 1.45;
    color: var(--rv-text);
  }
  .med-note {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 0;
    font-size: 12.5px;
    color: var(--rv-muted);
    line-height: 1.4;
  }
  .med-note .i {
    width: 15px;
    height: 15px;
    flex: none;
    margin-top: 2px;
  }
  .med-acts {
    display: flex;
    gap: 8px;
    align-items: stretch;
  }
  .med-acts .med-fetch-btn {
    flex: 1;
    min-width: 0;
  }
  .med-fetch-btn {
    width: 100%;
  }
`;
