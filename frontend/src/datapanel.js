// Mais › Configurações › Dados, in the order of all the apps of the family: Exportar (ZIP, CSV, JSON, .ics),
// Backup na pasta share (share/cronologia), Importar (the app's data or the events of a .ics), Versões
// anteriores, Onde ficam os dados and Começar do zero. Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { plural, clip, hm, ymd, parseWhen, rruleLabel, freqOf, weekDaysOf, withWeekDays } from "./util.js";
import { naoVeio, deNovo } from "./busca.js";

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
  limite: () => "O app traz até 2.000 de cada vez. Faça de novo para trazer o resto.",
  ficou: (x) => `${x.eventos === 1 ? "Continua" : "Continuam"} no calendário: ${quais(x)}. Toque em Apagar tudo de novo.`,
  // o dia mudado, ou o tirado, de uma série que voltou
  dia_igual: (x) => `${x.eventos === 1 ? "Ficou" : "Ficaram"} como nos outros dias: ${quais(x)}. Mude de novo no Calendário.`,
  dia_a_mais: (x) => `${x.eventos === 1 ? "Ficou" : "Ficaram"} a mais: ${quais(x)}. Apague no Calendário.`,
};
export const porque = (x) => (PORQUE[x.motivo] || PORQUE.sem_resposta)(x);
const quantos = (x) => (/^dia_/.test(x.motivo) ? plural(x.eventos, "dia", "dias") : plural(x.eventos, "evento", "eventos"));
const p2 = (n) => String(n).padStart(2, "0");
export const dia = (d) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
/** Quando é um evento: «todo dia às 08:00», «toda semana (ter) às 19:00 até 5/1/2027» ou «24/12/2026 às 15:00». */
export function quando(e, desde = false) {
  const d = parseWhen(e.start);
  const hora = e.start.length > 10 ? ` às ${hm(d)}` : "";
  if (!e.rrule) return dia(d) + hora;
  const regra = freqOf(e.rrule) === "WEEKLY" ? withWeekDays(e.rrule, weekDaysOf(e.rrule, ymd(d))) : e.rrule;
  const nome = rruleLabel(regra.split(";").filter((x) => !/^(UNTIL|COUNT)=/.test(x)).join(";"));
  return `${nome[0].toLowerCase()}${nome.slice(1)}${hora}${desde ? `, desde ${dia(d)}` : ""}${rruleLabel(regra).slice(nome.length)}`;
}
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
        this._backups = { erro: naoVeio(err, "CronologIA"), backups: [] };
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

    /** Marca a janela aberta e devolve se ela ainda é a que está aberta: a pessoa pode fechar e abrir outra enquanto o app espera. */
    _destaJanela(changes) {
      const [sheet, vez] = [this._sheet, {}];
      this._setForm({ ...changes, vez });
      return () => this._sheet === sheet && !!this._form && this._form.vez === vez;
    }

    /**
     * 1.221.0: o Importar, o Restaurar e o Começar do zero mexem nos calendários e podem demorar: a janela fica aberta dizendo o
     * que faz; no fim, o aviso ou, se algo não voltou (ou não saiu), o que foi e o que fazer. conta: quantos eventos mudaram;
     * onde: de onde vieram. Fechada no meio, o fim não mexe na janela que a pessoa abriu: o que faltou espera ela fechar.
     */
    async _trocaDados(chama, { andando, pronto, titulo, falha = "", arquivo = false, onde = "", conta = (n) => `${plural(n, "evento voltou", "eventos voltaram")} aos calendários` }) {
      const aberta = this._destaJanela({ andando });
      let n;
      try {
        n = (await chama()) || {};
      } catch (err) {
        if (aberta()) this._setForm({ andando: "" });
        // a recusa de quem não administra já é a frase inteira
        this._showToast(falha && !/quem administra/.test(err.message) ? `${falha} ${err.message}` : err.message);
        return;
      }
      this._haptic("success");
      const foram = n.events ? conta(n.events) : "";
      const faltou = n.faltou || n.ficou || [];
      const parecidos = n.parecidos || [];
      let resto = null;
      if (faltou.length) resto = { titulo, texto: foram && `${foram}. O resto, não:`, itens: faltou.map((x) => ({ nome: x.eventos ? `${x.nome} · ${quantos(x)}` : x.nome, porque: porque(x) })), parecidos, onde };
      else if (parecidos.length) resto = { titulo: pronto, texto: foram && `${foram}.`, parecidos, onde };
      else if (arquivo && n.traz_eventos === false) resto = { titulo: pronto, texto: "Este backup é antigo e não traz os remédios, rotinas, contas e manutenções. Os que estão nos calendários continuam lá. Se faltar algum, crie de novo no Adicionar." };
      if (resto && aberta()) return this._openSheet("faltou", resto);
      if (resto && this._sheet) this._showToast(`${pronto}. ${titulo}: feche esta janela para ver.`);
      if (resto) return (this._faltouVer = resto), this._faltouAbre();
      if (aberta()) await this._closeSheet();
      this._showToast(`${pronto}${foram && !n.ficou ? `. ${foram}` : ""}`);
    }

    /** O que faltou com a pergunta já fechada: a lista abre quando não houver outra janela (o updated do app chama). */
    _faltouAbre() {
      if (!this._faltouVer || this._sheet || this._faltouT) return;
      // a janela que fecha às vezes abre outra em seguida: espera um pouco
      this._faltouT = setTimeout(() => {
        this._faltouT = 0;
        if (this._sheet || !this._faltouVer) return;
        const f = this._faltouVer;
        this._faltouVer = null;
        this._openSheet("faltou", f);
      }, 400);
    }

    /** O Adicionar de um que já está no calendário em outro dia ou horário: a pessoa quer os dois. */
    async _porTambem(i) {
      const x = this._form.parecidos[i];
      const muda = (ch) => ({ parecidos: this._form.parecidos.map((y, k) => (k === i ? { ...y, ...ch } : y)) });
      const aberta = this._destaJanela(muda({ estado: "andando", nota: "" }));
      let fim;
      try {
        const r = await this.api.bringEvents([{ entity_id: x.entity_id, name: x.name, events: [x.serie] }]);
        fim = { estado: r.events || r.haviam ? "feito" : "", nota: (r.faltou || []).map(porque).join(" ") };
      } catch (err) {
        fim = { estado: "", nota: err.message };
      }
      this._haptic(fim.estado ? "success" : "warning");
      if (aberta()) this._setForm(muda(fim));
      else this._showToast(fim.nota || `“${clip(x.serie.summary, 40)}” voltou ao calendário`);
    }

    /** O que não voltou aos calendários (ou não saiu deles), com o porquê e o que fazer; e o que já está lá, em outro dia ou horário. */
    _renderFaltou() {
      const f = this._form;
      const la = f.parecidos || [];
      const um = la.length === 1;
      const parado = la.some((x) => x.estado === "andando");
      const doisHorarios = (x) => {
        const iguais = quando(x.serie) === quando(x.la);
        return `${f.onde}: ${quando(x.serie, iguais)}. No calendário: ${quando(x.la, iguais)}.`;
      };
      return html`
        <div class="sheet-head"><h3 class="display">${icon("circle-alert", "sh-ic")}${f.titulo}</h3></div>
        ${f.texto ? html`<p class="confirm-text">${f.texto}</p>` : nothing}
        ${f.itens ? html`<div class="data-list">${f.itens.map((x) => html`<div class="data-item"><div><b>${x.nome}</b><p>${x.porque}</p></div></div>`)}</div>` : nothing}
        ${la.length
          ? html`<p class="confirm-text">${um ? "Este" : "Estes"}${f.itens ? " também" : ""} não ${um ? "voltou: já está no calendário" : "voltaram: já estão nos calendários"} em outro dia ou horário. Se você adicionar, ficam os dois.</p>
              <div class="data-list">
                ${la.map(
                  (x, i) => html`<div class="data-item"><div><b>${x.serie.summary} · ${x.name}</b><p>${x.nota || doisHorarios(x)}</p></div>
                    <button class="btn outline sm" ?disabled=${parado || x.estado === "feito"} @click=${() => this._porTambem(i)}>${icon(x.estado === "feito" ? "check" : "plus")}${{ andando: "Adicionando…", feito: "Adicionado" }[x.estado] || "Adicionar"}</button></div>`,
                )}
              </div>`
          : nothing}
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
        run: () => this._trocaDados(() => this.api.importData(file), { andando: "Importando…", pronto: "Dados importados", titulo: "Nem tudo voltou", falha: "Não consegui importar.", arquivo: true, onde: "No arquivo" }),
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
        ${b && b.erro
          ? deNovo(b.erro, () => { this._backups = null; this.requestUpdate(); this._loadBackups(); })
          : !b
          ? html`<div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>Carregando…</span></div>`
          : b.available === false
            ? html`<div class="imp-error">${icon("circle-alert")}<span>O app não consegue gravar na pasta do Home Assistant onde ficam os backups. Confira se há espaço livre e reinicie o CronologIA em Configurações › Aplicativos do Home Assistant.</span></div>`
            : !b.backups || !b.backups.length
              ? this._app("de_antes", null) === "tinha"
                ? html`<p class="sheet-note top">Nenhum backup na pasta share. Se você tem o arquivo, importe.</p>
                    <div class="sheet-actions"><button type="button" class="btn primary" @click=${() => this._go("/config/dados")}>${icon("upload")}Importar backup</button></div>`
                : html`<p class="sheet-note top">Nenhum backup. Toque em Criar backup.</p>`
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
        run: () => this._trocaDados(() => this.api.restoreBackup(b.name), { andando: "Restaurando…", pronto: "Backup restaurado", titulo: "Nem tudo voltou", arquivo: true, onde: "No backup" }),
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
        if (this._sheet === "versions") this._setForm({ error: naoVeio(err, "CronologIA") });
      }
    }

    _confirmRestoreVersion(v) {
      this._openSheet("confirm", {
        title: "Restaurar esta versão?",
        text: `Os dados do app voltam a ser os de ${this._dateTime(v.when)}.${v.events ? ` ${plural(v.events, "evento volta", "eventos voltam")} aos calendários.` : ""} Antes, o app guarda uma cópia do que existe hoje.`,
        label: "Restaurar",
        run: () => this._trocaDados(() => this.api.restoreVersion(v.name), { andando: "Restaurando…", pronto: "Versão restaurada", titulo: "Nem tudo voltou", onde: "Na versão" }),
      });
    }

    _renderVersions() {
      const f = this._form;
      return html`
        ${this._sheetHead("Versões anteriores")}
        ${f.error
          ? deNovo(f.error, () => this._openVersions())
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
      const pode = this._administra();
      return html`<div id="dados" class="cfg-junto">
        ${this._dadosCard(true)}
        <div class="panel">
          ${this._secHead("download", "Exportar")}
          <ul class="opts">
            ${line("Eventos (CSV)", "Abre no Excel e no Google Planilhas, com um evento por linha.", exp("csv", "Baixar CSV"), "sheet")}
            ${line("Agenda (.ics)", "Os eventos dos calendários que você escolher, para abrir no Google Agenda, no Outlook ou no iPhone.", html`<button class="btn outline sm" @click=${() => this._openExport()}>${icon("calendar")}Escolher</button>`, "calendar")}
            ${line("Dados completos (JSON)", "Os ajustes, os remédios, rotinas, contas e manutenções, as marcações e os pontos, para backup ou para outro sistema.", exp("json", "Baixar JSON"), "braces")}
            ${line("Tudo (ZIP)", "Os dados do app, os eventos de cada calendário em .ics e as planilhas de eventos e pontos num arquivo só. As chaves das Integrações não vão junto.", exp("zip", "Baixar ZIP"), "archive")}
          </ul>
        </div>
        <div class="panel">
          ${this._secHead("archive", "Backup na pasta share", "Uma cópia completa do app, para restaurar quando precisar.")}
          <div class="btn-row sec-actions ${pode ? "two" : ""}">
            <button class="btn primary sm" ?disabled=${naoAbriu || this._busy === "backup" || (b && b.available === false)} @click=${() => this._createBackup()}>${icon("archive")}${this._busy === "backup" ? "Criando…" : "Criar backup"}</button>
            ${pode ? html`<button class="btn outline sm" @click=${() => this._openBackups()}>${icon("archive-restore")}Ver backups</button>` : nothing}
          </div>
          ${b && b.available === false ? html`<p class="data-note">O app não consegue gravar na pasta do Home Assistant onde ficam os backups. Confira se há espaço livre e reinicie o CronologIA em Configurações › Aplicativos do Home Assistant.</p>` : nothing}
          ${b && b.sem_espaco && this._app("backup_auto", true) !== false ? html`<p class="data-note">O backup sozinho está parado: há menos de 2 GB livres no Home Assistant. Libere espaço.</p>` : nothing}
          <div class="row switch-row">
            <div class="grow"><div class="label">${icon("calendar-clock", "lbl-ic")}Criar backup sozinho</div><div class="hint">Um por semana. Ficam os 10 últimos.</div></div>
            <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("backup_auto", true) !== false} @change=${(e) => this._saveAppPrefs({ backup_auto: e.target.checked ? null : false })} aria-label="Criar backup sozinho" /><span class="track"></span></label>
          </div>
        </div>
        ${this._cartaoApagados()}
        ${this._cartaoCopias()}
        ${pode ? html`<div class="panel" id="importar">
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
` : nothing}
        <div class="panel">
          ${this._secHead("database", "Onde ficam os dados", "Os eventos ficam nos calendários. Os backups do Home Assistant guardam os ajustes do app.")}
        </div>
        ${pode ? html`<div class="panel" id="zerar">
          ${this._secHead("trash", "Começar do zero", "Apaga os remédios, rotinas, contas e manutenções do app nos calendários ligados aqui, as marcações e o placar. As configurações ficam. Antes, o app guarda uma cópia em Versões anteriores.")}
          <div class="btn-row sec-actions"><button class="btn danger sm" @click=${() => this._confirmReset()}>${icon("trash")}Apagar tudo</button></div>
        </div>
        <input id="cr-data-import" class="sr" type="file" accept=".zip,.json,application/zip,application/json" tabindex="-1" aria-hidden="true" @change=${(e) => this._onDataImport(e)} />` : nothing}
      </div>`;
    }
  };
