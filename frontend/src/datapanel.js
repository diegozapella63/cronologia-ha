// Mais › Configurações › Dados, in the order of all the apps of the family: Exportar (ZIP, CSV, JSON, .ics),
// Backup na pasta share (share/cronologia), Importar (the app's data or the events of a .ics), Versões
// anteriores, Onde ficam os dados and Começar do zero. Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { plural, clip } from "./util.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const lista = (nomes) => nomes.join(", ").replace(/, ([^,]*)$/, " e $1");
const quais = (x) => lista(x.eventos > x.quais.length ? [...x.quais, "outros"] : x.quais);
/** 1.221.0: por que os eventos de um calendário não voltaram (ou não saíram), com o que fazer. */
const PORQUE = {
  sem_calendario: () => "Este calendário não existe mais. Crie um com esse nome no Home Assistant e tente de novo.",
  sem_resposta: () => "O calendário não respondeu. Tente de novo daqui a pouco.",
  so_leitura: () => "O calendário só deixa ler. Libere a edição no Home Assistant e tente de novo.",
  recusou: (x) => `O calendário não aceitou ${quais(x)}. Crie de novo no Adicionar.`,
  ficou: (x) => `${x.eventos === 1 ? "Continua" : "Continuam"} no calendário: ${quais(x)}. Toque em Apagar tudo de novo.`,
};
const WHY = { "antes-de-importar": "antes de importar", "antes-de-restaurar": "antes de restaurar", "antes-de-zerar": "antes de começar do zero" };

export const DataMixin = (Base) =>
  class extends Base {
    _dateTime(ms) {
      const d = new Date(ms);
      const p = (n) => String(n).padStart(2, "0");
      return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} às ${p(d.getHours())}:${p(d.getMinutes())}`;
    }

    async _loadBackups() {
      if (!this.api.backups) return;
      try {
        this._backups = await this.api.backups();
      } catch (err) {
        this._backups = { available: false, error: err.message, backups: [] };
      }
      this.requestUpdate();
    }

    async _createBackup() {
      this._busy = "backup";
      this.requestUpdate();
      try {
        const out = await this.api.createBackup();
        const fora = out.fora || [];
        this._showToast(fora.length ? `Backup criado sem ${lista(fora)}: ${fora.length === 1 ? "o calendário não respondeu" : "os calendários não responderam"}.` : "Backup criado");
        this._haptic("success");
        await this._loadBackups();
      } catch (err) {
        this._showToast(`Não consegui criar o backup. ${err.message}`);
      }
      this._busy = null;
      this.requestUpdate();
    }

    _exportData(fmt, ev) {
      if (!this.api.dataUrl || !this.api.dataUrl(fmt)) {
        ev.preventDefault();
        this._showToast("Na prévia os arquivos não são baixados.");
      } else if (this._semConexao && this._semConexao()) {
        ev.preventDefault();
        this._showToast(`Sem conexão com ${this._semConexao()}. Tente de novo.`);
      } else this._showToast("Juntando os eventos de todos os calendários…");
    }

    /**
     * 1.221.0: o Importar, o Restaurar e o Começar do zero mexem nos calendários e podem demorar: a janela fica aberta dizendo o
     * que faz; no fim, o aviso ou, se algo não voltou (ou não saiu), o que foi e o que fazer. conta: quantos eventos mudaram.
     */
    async _trocaDados(chama, { andando, pronto, titulo, falha = "", arquivo = false, conta = (n) => `${plural(n, "evento voltou", "eventos voltaram")} aos calendários` }) {
      this._setForm({ andando });
      let n;
      try {
        n = (await chama()) || {};
      } catch (err) {
        if (this._sheet === "confirm") this._setForm({ andando: "" });
        this._showToast(falha ? `${falha} ${err.message}` : err.message);
        return;
      }
      this._haptic("success");
      const faltou = n.faltou || n.ficou || [];
      if (faltou.length) return this._openSheet("faltou", { titulo, texto: n.events ? `${conta(n.events)}. O resto, não:` : "", itens: faltou.map((x) => ({ nome: x.nome, eventos: x.eventos, porque: (PORQUE[x.motivo] || PORQUE.sem_resposta)(x) })) });
      if (arquivo && n.traz_eventos === false) return this._openSheet("faltou", { titulo: pronto, texto: "Este backup é antigo e não traz os remédios, rotinas, contas e manutenções. Os que estão nos calendários continuam lá. Se faltar algum, crie de novo no Adicionar." });
      await this._closeSheet();
      this._showToast(`${pronto}${n.events && !n.ficou ? `. ${conta(n.events)}` : ""}`);
    }

    /** O que não voltou aos calendários (ou não saiu deles), com o porquê e o que fazer. */
    _renderFaltou() {
      const f = this._form;
      return html`
        <div class="sheet-head"><h3 class="display">${icon("circle-alert", "sh-ic")}${f.titulo}</h3></div>
        ${f.texto ? html`<p class="confirm-text">${f.texto}</p>` : nothing}
        ${f.itens ? html`<div class="data-list">${f.itens.map((x) => html`<div class="data-item"><div><b>${x.nome}${x.eventos ? ` · ${plural(x.eventos, "evento", "eventos")}` : ""}</b><p>${x.porque}</p></div></div>`)}</div>` : nothing}
        <div class="sheet-actions"><button class="btn primary" @click=${() => this._closeSheet()}>${icon("check")}Entendi</button></div>
      `;
    }

    _pickDataImport() {
      const input = this.renderRoot.querySelector("#cr-data-import");
      if (!input) return;
      input.value = "";
      input.click();
    }

    _onDataImport(ev) {
      const file = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (!file) return;
      this._openSheet("confirm", {
        title: "Importar arquivo?",
        text: `Os ajustes, as pessoas, o placar e as marcações passam a ser os de “${clip(file.name, 40)}”. Os remédios, rotinas, contas e manutenções que faltarem voltam aos calendários. Os outros eventos não mudam. Antes, o app guarda uma cópia do que existe hoje em Versões anteriores.`,
        label: "Importar",
        run: () => this._trocaDados(() => this.api.importData(file), { andando: "Importando…", pronto: "Dados importados", titulo: "Nem tudo voltou", falha: "Não consegui importar.", arquivo: true }),
      });
    }

    /** 1.128.0 (PADROES.md: "o restaurar backup deve estar dentro de um botão de backups, igual o ver versões"). */
    async _openBackups() {
      this._openSheet("backups", {});
      await this._loadBackups();
      if (this._sheet === "backups") this.requestUpdate();
    }

    _renderBackups() {
      const b = this._backups;
      return html`
        ${this._sheetHead("Backups")}
        ${!b
          ? html`<div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>Carregando…</span></div>`
          : b.available === false
            ? html`<div class="imp-error">${icon("circle-alert")}<span>O app não consegue gravar na pasta do Home Assistant onde ficam os backups. Confira se há espaço livre e reinicie o CronologIA em Configurações › Aplicativos do Home Assistant.</span></div>`
            : !b.backups || !b.backups.length
              ? html`<p class="sheet-note top">Nenhum backup. Toque em Criar backup.</p>`
              : html`<div class="data-list">
                  ${b.backups.slice(0, 10).map(
                    (x) => html`<div class="data-item"><div><b>${this._dateTime(x.date)}</b><span title=${x.name}>${size(x.size)} · ${x.name}</span></div>
                      <button class="btn outline sm" @click=${() => this._confirmRestoreBackup(x)}>${icon("archive-restore")}Restaurar</button></div>`,
                  )}
                </div>`}
      `;
    }

    _confirmRestoreBackup(b) {
      this._openSheet("confirm", {
        title: "Restaurar este backup?",
        text: `Os dados do app passam a ser os do backup de ${this._dateTime(b.date)}. Os remédios, rotinas, contas e manutenções que faltarem voltam aos calendários. Os outros eventos não mudam. Antes, o app guarda uma cópia do que existe hoje.`,
        label: "Restaurar",
        run: () => this._trocaDados(() => this.api.restoreBackup(b.name), { andando: "Restaurando…", pronto: "Backup restaurado", titulo: "Nem tudo voltou", arquivo: true }),
      });
    }

    /**
     * Começar do zero (1.128.0, PADROES.md: "começar do zero é começar do zero mesmo, fora as configurações"): the app's
     * events in the calendars that are on here (1.176.16: only those, the others stay), the marks and the placar go; a copy
     * stays in Versões anteriores, and restoring it brings the events back.
     */
    _confirmReset() {
      this._openSheet("confirm", {
        title: "Começar do zero?",
        text: "Apaga tudo, menos as configurações: os remédios, rotinas, contas e manutenções do app nos calendários ligados aqui, as marcações e o placar. Os outros compromissos ficam. Antes, o app guarda uma cópia em Versões anteriores; restaurar traz os eventos de volta.",
        label: "Apagar tudo",
        danger: true,
        run: () => this._trocaDados(() => this.api.resetData(), { andando: "Apagando…", pronto: "Pronto: começou do zero", titulo: "Nem tudo saiu", falha: "Não consegui apagar.", conta: (n) => `${plural(n, "evento saiu", "eventos saíram")} dos calendários` }),
      });
    }

    async _openVersions() {
      this._openSheet("versions", { list: null, error: null });
      try {
        const list = await this.api.versions();
        if (this._sheet === "versions") this._setForm({ list });
      } catch (err) {
        if (this._sheet === "versions") this._setForm({ error: err.message });
      }
    }

    _confirmRestoreVersion(v) {
      this._openSheet("confirm", {
        title: "Restaurar esta versão?",
        text: `Os dados do app voltam a ser os de ${this._dateTime(v.when)}.${v.events ? ` ${plural(v.events, "evento volta", "eventos voltam")} aos calendários.` : ""} Antes, o app guarda uma cópia do que existe hoje.`,
        label: "Restaurar",
        run: () => this._trocaDados(() => this.api.restoreVersion(v.name), { andando: "Restaurando…", pronto: "Versão restaurada", titulo: "Nem tudo voltou" }),
      });
    }

    _renderVersions() {
      const f = this._form;
      return html`
        ${this._sheetHead("Versões anteriores")}
        ${f.error
          ? html`<div class="imp-error">${icon("circle-alert")}<span>${f.error}</span></div>`
          : f.list == null
            ? html`<div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>Carregando…</span></div>`
            : !f.list.length
              ? html`<p class="sheet-note top">Nenhuma versão anterior. A primeira aparece depois que você mudar alguma coisa.</p>`
              : html`<div class="data-list">
                  ${f.list.map(
                    (v) => html`<div class="data-item"><div><b>${this._dateTime(v.when)}</b><span>${plural(v.calendars, "agenda", "agendas")} · ${plural(v.points, "ponto", "pontos")}${v.events ? html` · ${plural(v.events, "evento", "eventos")}` : nothing} · ${WHY[v.reason] || "automática"}</span></div>
                      <button class="btn outline sm" @click=${() => this._confirmRestoreVersion(v)}>${icon("archive-restore")}Restaurar</button></div>`,
                  )}
                </div>`}
      `;
    }

    _renderDataPanel() {
      const b = this._backups;
      const writable = this._writable();
      // Exportar like the InventarIA and the ResolvIA: one line per file, what it is and its button, a border between them
      // 1.123.1 (o PADROES.md, A aba Dados): cada formato com o ícone pequeno antes do nome
      const line = (title, text, btn, ic) => html`<li><div class="ot"><b>${icon(ic, "lbl-ic")}${title}</b><span>${text}</span></div>${btn}</li>`;
      const naoAbriu = this._dadosNaoAbriu();
      const exp = (fmt, label) =>
        naoAbriu
          ? html`<button class="btn outline sm" disabled>${icon("download")}${label}</button>`
          : html`<a class="btn outline sm" href=${(this.api.dataUrl && this.api.dataUrl(fmt)) || "#"} download @click=${(e) => this._exportData(fmt, e)}>${icon("download")}${label}</a>`;
      return html`<div id="dados" class="cfg-junto">
        ${this._dadosCard(true)}
        <div class="panel">
          ${this._secHead("download", "Exportar")}
          <ul class="opts">
            ${line("Eventos (CSV)", "Abre no Excel e no Google Planilhas, com um evento por linha.", exp("csv", "Baixar CSV"), "sheet")}
            ${line("Agenda (.ics)", "Os eventos dos calendários que você escolher, para abrir no Google Agenda, no Outlook ou no iPhone.", html`<button class="btn outline sm" @click=${() => this._openExport()}>${icon("calendar")}Escolher</button>`, "calendar")}
            ${line("Dados completos (JSON)", "Os ajustes, os remédios, rotinas, contas e manutenções, as marcações e os pontos, para backup ou para outro sistema.", exp("json", "Baixar JSON"), "braces")}
            ${line("Tudo (ZIP)", "Os dados do app, os eventos de cada calendário em .ics e as planilhas de eventos e pontos num arquivo só.", exp("zip", "Baixar ZIP"), "archive")}
          </ul>
        </div>
        <div class="panel">
          ${this._secHead("archive", "Backup na pasta share", "Uma cópia completa do app, para restaurar quando precisar.")}
          <div class="btn-row sec-actions two">
            <button class="btn primary sm" ?disabled=${naoAbriu || this._busy === "backup" || (b && b.available === false)} @click=${() => this._createBackup()}>${icon("archive")}${this._busy === "backup" ? "Criando…" : "Criar backup"}</button>
            <button class="btn outline sm" @click=${() => this._openBackups()}>${icon("archive-restore")}Ver backups</button>
          </div>
          ${b && b.available === false ? html`<p class="data-note">O app não consegue gravar na pasta do Home Assistant onde ficam os backups. Confira se há espaço livre e reinicie o CronologIA em Configurações › Aplicativos do Home Assistant.</p>` : nothing}
        </div>
        <div class="panel" id="importar">
          ${this._secHead("upload", "Importar", "Um .zip ou .json exportado pelo CronologIA, ou um .ics com eventos, como um convite ou outra agenda.")}
          <div class="btn-row sec-actions">
            <button class="btn outline sm" @click=${() => this._pickDataImport()}>${icon("upload")}Escolher arquivo</button>
            <button class="btn outline sm" ?disabled=${!writable.length} @click=${() => this._openImport("ics")}>${icon("calendar-plus")}Escolher .ics</button>
          </div>
        </div>
        <div class="panel">
          ${this._secHead("archive-restore", "Versões anteriores", "O app guarda uma cópia sozinho enquanto você usa e antes de importar, restaurar ou começar do zero.")}
          <div class="btn-row sec-actions"><button class="btn outline sm" @click=${() => this._openVersions()}>${icon("archive-restore")}Ver versões</button></div>
        </div>
        <div class="panel">
          ${this._secHead("database", "Onde ficam os dados", "Os eventos ficam nos calendários. Os backups do Home Assistant guardam os ajustes do app.")}
        </div>
        <div class="panel" id="zerar">
          ${this._secHead("trash", "Começar do zero", "Apaga os remédios, rotinas, contas e manutenções do app nos calendários ligados aqui, as marcações e o placar. As configurações ficam. Antes, o app guarda uma cópia em Versões anteriores.")}
          <div class="btn-row sec-actions"><button class="btn danger sm" @click=${() => this._confirmReset()}>${icon("trash")}Apagar tudo</button></div>
        </div>
        <input id="cr-data-import" class="sr" type="file" accept=".zip,.json,application/zip,application/json" tabindex="-1" aria-hidden="true" @change=${(e) => this._onDataImport(e)} />
      </div>`;
    }
  };
