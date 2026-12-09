// 1.176.1: Telas Gráficos e Relatório (com Baixar PDF) do CronologIA — padronizadas com ResolvIA, MemorIA e InventarIA.
import { html, nothing, css } from "../vendor/lit-all.min.js";
import { plural } from "./util.js";

export const graficosRelatorioStyles = css`
  /* ---------- Gráficos: mesmo padrão do ResolvIA (g-grid, g-panel, g-split, g-row) ---------- */
  .g-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }
  @media (min-width: 1000px) {
    .g-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px 24px;
      align-items: stretch;
    }
    .g-grid > .g-panel.g-full {
      grid-column: 1 / -1;
    }
    .g-grid > .g-panel.fechada {
      align-self: start;
    }
  }
  .g-grid > .g-panel {
    margin: 0;
  }
  .g-panel {
    padding-bottom: 14px;
  }
  .g-panel.fechada {
    padding-bottom: 6px;
  }
  .g-filtros .seg.agrupar-seg {
    margin-top: 2px;
  }
  .g-filtros .field {
    margin: 14px 0 0;
  }
  .g-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 4px;
  }
  @media (min-width: 640px) {
    .g-kpis {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .g-kpi {
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-surface-2);
    border: 1px solid var(--rv-line);
    display: grid;
    gap: 3px;
  }
  .g-kpi b {
    font-family: var(--rv-display);
    font-size: 26px;
    font-weight: 700;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  .g-kpi span {
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .g-kpi small {
    font-size: 12px;
    color: var(--rv-muted);
  }
  .g-split {
    display: flex;
    gap: 2px;
    height: 12px;
    margin: 2px 0 12px;
  }
  .g-split i {
    display: block;
    min-width: 4px;
    background: var(--c, var(--rv-accent));
  }
  .g-split i:first-child {
    border-radius: 6px 0 0 6px;
  }
  .g-split i:last-child {
    border-radius: 0 6px 6px 0;
  }
  .g-split i:only-child {
    border-radius: 6px;
  }
  .g-row {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    column-gap: 12px;
    row-gap: 7px;
    align-items: center;
    padding: 8px 0;
    color: var(--rv-text);
  }
  .g-row.bare {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .g-tile {
    grid-row: 1 / 3;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    display: grid;
    place-items: center;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-text-2));
  }
  .g-tile .i {
    width: 18px;
    height: 18px;
  }
  .g-name {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    min-width: 0;
    height: 20px;
    overflow: hidden;
  }
  .g-name b {
    flex: 0 1 auto;
    max-width: 100%;
    min-width: 0;
    font-size: 15.5px;
    font-weight: 600;
    line-height: 20px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .g-name small {
    flex: none;
    font-size: 13px;
    line-height: 20px;
    color: var(--rv-muted);
    white-space: nowrap;
  }
  .g-n {
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .g-bar {
    grid-column: 2 / -1;
    height: 8px;
    border-radius: 4px;
    background: var(--rv-surface-2);
    overflow: hidden;
  }
  .g-row.bare .g-bar {
    grid-column: 1 / -1;
  }
  .g-row.with-pct .g-bar {
    grid-column: 2 / 3;
  }
  .g-row.bare.with-pct .g-bar {
    grid-column: 1 / 2;
  }
  .g-bar i {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--c, var(--rv-accent));
  }
  .g-pct {
    font-size: 12.5px;
    line-height: 1;
    color: var(--rv-muted);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .g-cols {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    align-items: end;
    height: 136px;
    margin-top: 8px;
  }
  .g-col {
    display: grid;
    grid-template-rows: auto 1fr auto;
    align-items: end;
    justify-items: center;
    gap: 6px;
    height: 100%;
  }
  .g-col b {
    font-family: var(--rv-display);
    font-size: 15px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .g-col-track {
    width: 100%;
    max-width: 30px;
    height: 100%;
    border-radius: 8px;
    background: var(--rv-surface-2);
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }
  .g-col-bar {
    width: 100%;
    border-radius: 8px;
    background: var(--rv-accent);
  }
  .g-col span {
    font-size: 12.5px;
    color: var(--rv-muted);
    text-transform: uppercase;
  }
  .g-empty {
    margin: 4px 0 6px;
    color: var(--rv-muted);
    font-size: 14.5px;
  }

  /* ---------- Relatório: mesmo padrão do MemorIA (.rep-tools) + InventarIA (chaves .row.switch-row) ---------- */
  .rep-tools {
    display: grid;
    grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr));
    gap: 12px 10px;
    margin: 0 0 18px;
    max-width: calc(280px * var(--n, 3));
  }
  .rep-tools .btn {
    justify-content: center;
    min-width: 0;
    text-decoration: none;
  }
  .rep-tools .select {
    min-width: 0;
    width: 100%;
  }
  @media (max-width: 600px) {
    .rep-tools {
      grid-template-columns: minmax(0, 1fr);
      max-width: none;
    }
  }
  .rep-hero {
    position: relative;
    overflow: hidden;
    padding-left: 24px;
  }
  .rep-hero::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6px;
    background: var(--rv-accent);
  }
  .rep-eyebrow {
    margin: 0 0 4px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-accent-ink);
  }
  .rep-hero h2 {
    margin: 0 0 4px;
    font-family: var(--rv-display);
    font-size: 24px;
    line-height: 1.1;
  }
  .rep-sub {
    margin: 0 0 14px;
    color: var(--rv-text-2);
    font-size: 14px;
  }
  .rep-list {
    list-style: none;
    margin: 4px 0 0;
    padding: 0;
    display: grid;
  }
  .rep-list li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--rv-line);
    font-size: 15px;
  }
  .rep-list li:first-child {
    border-top: 0;
  }
  .rep-main {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .rep-main b {
    font-weight: 600;
  }
  .rep-main small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .rep-right {
    flex: none;
    font-family: var(--rv-display);
    font-size: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .rep-foot {
    text-align: center;
    color: var(--rv-muted);
    font-size: 13px;
    margin: 18px 0 6px;
  }
`;

const GRAF_PERIODOS = [
  ["7d", "7 dias"],
  ["30d", "30 dias"],
  ["mes", "Este mês"],
  ["90d", "3 meses"],
  ["ano", "1 ano"],
];

const REL_PERIODOS = [
  ["semana", "Esta semana"],
  ["mes", "Este mês"],
  ["mes-passado", "Mês passado"],
  ["30d", "Últimos 30 dias"],
  ["90d", "Últimos 3 meses"],
  ["ano", "Último ano"],
];

const TIPO_IC = { evento: "calendar-days", rotina: "repeat", manutencao: "wrench", remedio: "pill", conta: "receipt" };
const PER_IC = { manha: "sunrise", tarde: "sun", noite: "moon", dia: "calendar-days" };

const share = (n, of) => (n && of ? Math.max(1, Math.round((n / of) * 100)) : 0);

function gSplit(label, parts) {
  if (parts.length < 2) return nothing;
  return html`<div class="g-split" role="img" aria-label="${label}: ${parts.map((p) => `${p.name} ${p.n}`).join(", ")}">
    ${parts.map((p) => html`<i style="flex:${p.n} 1 0;--c:${p.color}" title="${p.name}: ${p.n}"></i>`)}
  </div>`;
}

function gRow(icon, { name, sub = "", n, max, pct = null, tile = "", color = "var(--rv-accent)" }) {
  const style = `--c:${color};--ci:${color};--cs:color-mix(in srgb, ${color} 15%, transparent)`;
  return html`<div class="g-row ${tile ? "" : "bare"} ${pct != null ? "with-pct" : ""}" style=${style}>
    ${tile ? html`<span class="g-tile">${icon(tile)}</span>` : nothing}
    <span class="g-name"><b>${name}</b>${sub ? html`<small>${sub}</small>` : nothing}</span>
    <span class="g-n">${n}</span>
    <span class="g-bar"><i style="width:${share(n, max)}%"></i></span>
    ${pct != null ? html`<span class="g-pct">${pct}%</span>` : nothing}
  </div>`;
}

export function renderCronologiaGraficos(host, icon) {
  const periodo = host._grafPeriodo || "30d";
  const cal = host._grafCal || "";
  const cals = (host._cals ? host._cals() : []).filter((c) => !c.hidden);
  const st = host._grafData;
  const busy = !!host._grafBusy;
  const err = host._grafErr || "";

  const setFiltro = (p, c) => {
    host._grafPeriodo = p;
    host._grafCal = c;
    host._loadGrafRel("graf", true);
    host.requestUpdate();
  };

  const status = st && !busy ? { text: `${plural(st.resumo.total, "registro", "registros")} · ${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}` } : null;

  let body;
  if (err) {
    body = html`<div class="panel"><p class="g-empty">${err}</p></div>`;
  } else if (!st || busy) {
    body = html`<p class="sr-only" role="status">Carregando gráficos…</p>
      <div class="g-grid skeleton" aria-busy="true" aria-hidden="true">
        <div class="panel g-panel g-full"><div class="g-kpis"><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:45%"></div><div class="skel-bar" style="width:92%"></div><div class="skel-bar" style="width:74%"></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:52%"></div><div class="skel-bar" style="width:88%"></div><div class="skel-bar" style="width:66%"></div></div>
      </div>`;
  } else {
    const r = st.resumo;
    const maxSem = Math.max(1, ...st.porDiaSemana.map((d) => d.total));
    const maxTipo = Math.max(1, ...st.porTipo.map((t) => t.total));
    const totTipo = st.porTipo.reduce((s, t) => s + t.total, 0);
    const maxCal = Math.max(1, ...st.porCal.map((c) => c.total));
    const totCal = st.porCal.reduce((s, c) => s + c.total, 0);
    const maxPer = Math.max(1, ...st.porPeriodo.map((p) => p.total));
    const totPer = st.porPeriodo.reduce((s, p) => s + p.total, 0);
    const maxCom = Math.max(1, ...st.porComodo.map((c) => c.total));
    const maxPts = Math.max(1, ...st.pontos.map((p) => Math.abs(p.pontos)));

    body = html`<div class="g-grid">
      <div class="panel g-panel g-full" id="cg-resumo">
        ${host._secHead("chart-column", "Resumo", `${st.periodo.startBr} a ${st.periodo.endBr}`)}
        <div class="g-kpis">
          <div class="g-kpi"><b>${r.total}</b><span>No período</span><small>${String(r.mediaDia).replace(".", ",")} por dia</small></div>
          <div class="g-kpi"><b>${r.eventos}</b><span>Compromissos</span><small>${plural(st.periodo.dias, "dia", "dias")}</small></div>
          <div class="g-kpi"><b>${r.rotinasTotal ? `${r.rotinasPct}%` : "—"}</b><span>Rotinas feitas</span><small>${r.rotinasTotal ? `${r.rotinasFeitas} de ${r.rotinasTotal}` : "Nenhuma"}</small></div>
          <div class="g-kpi"><b>${r.remediosTotal ? `${r.remediosPct}%` : "—"}</b><span>Remédios</span><small>${r.remediosTotal ? `${r.remediosTomados} de ${r.remediosTotal}` : "Nenhum"}</small></div>
        </div>
      </div>

      <div class="panel g-panel" id="cg-tipo">
        ${host._secHead("layers", "Por tipo", "Compromissos, rotinas, manutenções e remédios.")}
        ${st.porTipo.length
          ? html`${gSplit("Por tipo", st.porTipo.map((t) => ({ name: t.label, n: t.total, color: t.color })))}
              ${st.porTipo.map((t) => gRow(icon, { name: t.label, n: t.total, max: maxTipo, pct: share(t.total, totTipo), tile: TIPO_IC[t.id] || "calendar-days", color: t.color }))}`
          : html`<p class="g-empty">Nada registrado nesse período.</p>`}
      </div>

      <div class="panel g-panel" id="cg-cal">
        ${host._secHead("users", "Por calendário", "Distribuição entre pessoas e calendários.")}
        ${st.porCal.length
          ? html`${gSplit("Por calendário", st.porCal.map((c) => ({ name: c.nome, n: c.total, color: c.cor })))}
              ${st.porCal.map((c) => gRow(icon, { name: c.nome, n: c.total, max: maxCal, pct: share(c.total, totCal), tile: "calendar-days", color: c.cor }))}`
          : html`<p class="g-empty">Nenhum calendário com ocorrências.</p>`}
      </div>

      <div class="panel g-panel" id="cg-semana">
        ${host._secHead("calendar-days", "Por dia da semana", "Quais dias concentram mais compromissos e rotinas.")}
        <div class="g-cols" role="img" aria-label="Distribuição por dia da semana">
          ${st.porDiaSemana.map(
            (d) => html`<div class="g-col">
              <b>${d.total || ""}</b>
              <div class="g-col-track"><span class="g-col-bar" style=${`height:${d.total ? Math.max(8, Math.round((d.total / maxSem) * 100)) : 0}%`}></span></div>
              <span>${d.label}</span>
            </div>`,
          )}
        </div>
      </div>

      <div class="panel g-panel" id="cg-periodo">
        ${host._secHead("clock", "Por período do dia", "Manhã, tarde, noite e dia inteiro.")}
        ${st.porPeriodo.length
          ? html`${gSplit("Por período", st.porPeriodo.map((p) => ({ name: p.label, n: p.total, color: "var(--rv-accent)" })))}
              ${st.porPeriodo.map((p) => gRow(icon, { name: p.label, n: p.total, max: maxPer, pct: share(p.total, totPer), tile: PER_IC[p.id] || "clock", color: "var(--rv-accent)" }))}`
          : html`<p class="g-empty">Sem horários nesse período.</p>`}
      </div>

      ${st.remedios.length
        ? html`<div class="panel g-panel" id="cg-remedios">
            ${host._secHead("pill", "Remédios", "Doses tomadas sobre as previstas no período.")}
            ${st.remedios.map((m) => gRow(icon, { name: m.nome, sub: m.quem || m.dose, n: `${m.tomadas}/${m.previstas}`, max: m.previstas, pct: m.pct, tile: "pill", color: m.pct >= 80 ? "#4ED3A6" : "#FF5A4F" }))}
          </div>`
        : nothing}

      ${st.pontos.length
        ? html`<div class="panel g-panel" id="cg-pontos">
            ${host._secHead("trophy", "Pontos e recompensas", `${r.pontosTotal} pontos no período.`)}
            ${st.pontos.map((p) => gRow(icon, { name: p.nome, n: p.pontos, max: maxPts, tile: "trophy", color: "var(--rv-accent)" }))}
          </div>`
        : nothing}

      ${st.porComodo.length
        ? html`<div class="panel g-panel" id="cg-comodos">
            ${host._secHead("wrench", "Por cômodo", "Onde se concentram rotinas e manutenções.")}
            ${st.porComodo.map((c) => gRow(icon, { name: c.nome, n: c.total, max: maxCom, color: "#FFA23E" }))}
          </div>`
        : nothing}
    </div>`;
  }

  return html`<section class="page">
    ${host._renderHead("Gráficos", status, nothing, !host._desk)}
    <div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div>
    <div class="panel g-filtros" id="cg-filtros">
      ${host._secHead("sliders-horizontal", "Filtros")}
      <div class="seg agrupar-seg" role="group" aria-label="Período" style="--n:${GRAF_PERIODOS.length}">
        ${GRAF_PERIODOS.map(([k, lbl]) => html`<button type="button" class=${periodo === k ? "on" : ""} aria-pressed=${periodo === k ? "true" : "false"} @click=${() => setFiltro(k, cal)}><span>${lbl}</span></button>`)}
      </div>
      ${cals.length > 1
        ? html`<label class="field">
            <span class="flabel">Calendário</span>
            <select class="select" aria-label="Calendário" @change=${(e) => setFiltro(periodo, e.target.value)}>
              <option value="" ?selected=${!cal}>Todos os calendários</option>
              ${cals.map((c) => html`<option value=${c.id} ?selected=${cal === c.id}>${c.name}</option>`)}
            </select>
          </label>`
        : nothing}
    </div>
    ${body}
  </section>`;
}

export function renderCronologiaRelatorio(host, icon) {
  const f = host._relFiltro || { periodo: "mes", cal: "", eventos: true, rotinas: true, remedios: true, pontos: true };
  const cals = (host._cals ? host._cals() : []).filter((c) => !c.hidden);
  const st = host._relData;
  const busy = !!host._relBusy;
  const err = host._relErr || "";

  const upd = (patch) => {
    host._relFiltro = { ...f, ...patch };
    host._loadGrafRel("rel", true);
    host.requestUpdate();
  };

  const qs = host._relQuery ? host._relQuery() : "";
  const pdfUrl = host.api && host.api.reportPdfUrl ? host.api.reportPdfUrl(qs) : "#";
  const nTools = cals.length > 1 ? 3 : 2;
  const swRow = (k, title, hint) => html`<div class="row switch-row">
    <div class="grow"><div class="label">${title}</div><div class="hint">${hint}</div></div>
    <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!f[k]} @change=${(e) => upd({ [k]: e.target.checked })} aria-label=${title} /><span class="track"></span></label>
  </div>`;

  let body;
  if (err) {
    body = html`<div class="panel"><p class="g-empty">${err}</p></div>`;
  } else if (!st || busy) {
    body = html`<p class="sr-only" role="status">Montando relatório…</p>
      <div class="panel skeleton" aria-busy="true" aria-hidden="true">
        <div class="skel-bar" style="width:38%"></div>
        <div class="g-kpis"><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div></div>
        <div class="skel-bar" style="width:86%"></div>
        <div class="skel-bar" style="width:68%"></div>
      </div>`;
  } else {
    const r = st.resumo;
    const maxTipo = Math.max(1, ...st.porTipo.map((t) => t.total));
    const totTipo = st.porTipo.reduce((s, t) => s + t.total, 0);
    const maxCal = Math.max(1, ...st.porCal.map((c) => c.total));
    const totCal = st.porCal.reduce((s, c) => s + c.total, 0);

    body = html`
      <div class="panel rep-hero">
        <p class="rep-eyebrow">CronologIA · Relatório</p>
        <h2>${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}</h2>
        <p class="rep-sub">${st.periodo.startBr} a ${st.periodo.endBr} · ${plural(r.total, "registro", "registros")}</p>
        <div class="g-kpis">
          <div class="g-kpi"><b>${r.total}</b><span>Total</span><small>${String(r.mediaDia).replace(".", ",")}/dia</small></div>
          <div class="g-kpi"><b>${r.eventos}</b><span>Compromissos</span></div>
          <div class="g-kpi"><b>${r.rotinasTotal ? `${r.rotinasPct}%` : "—"}</b><span>Rotinas</span><small>${r.rotinasTotal ? `${r.rotinasFeitas}/${r.rotinasTotal}` : "Nenhuma"}</small></div>
          <div class="g-kpi"><b>${r.remediosTotal ? `${r.remediosPct}%` : "—"}</b><span>Remédios</span><small>${r.remediosTotal ? `${r.remediosTomados}/${r.remediosTotal}` : "Nenhum"}</small></div>
        </div>
      </div>

      ${st.porTipo.length
        ? html`<div class="panel g-panel" id="cr-tipos">
            ${host._secHead("layers", "Por tipo")}
            ${gSplit("Por tipo", st.porTipo.map((t) => ({ name: t.label, n: t.total, color: t.color })))}
            ${st.porTipo.map((t) => gRow(icon, { name: t.label, n: t.total, max: maxTipo, pct: share(t.total, totTipo), tile: TIPO_IC[t.id] || "calendar-days", color: t.color }))}
          </div>`
        : nothing}

      ${st.porCal.length > 1
        ? html`<div class="panel g-panel" id="cr-cals">
            ${host._secHead("users", "Por calendário")}
            ${gSplit("Por calendário", st.porCal.map((c) => ({ name: c.nome, n: c.total, color: c.cor })))}
            ${st.porCal.map((c) => gRow(icon, { name: c.nome, n: c.total, max: maxCal, pct: share(c.total, totCal), tile: "calendar-days", color: c.cor }))}
          </div>`
        : nothing}

      ${st.remedios.length
        ? html`<div class="panel" id="cr-remedios">
            ${host._secHead("pill", "Remédios", `${plural(st.remedios.length, "remédio", "remédios")}.`)}
            <ul class="rep-list">
              ${st.remedios.map(
                (m) => html`<li>
                  <span class="rep-main"><b>${m.nome}</b><small>${[m.quem, m.dose, m.horarios.join(", ")].filter(Boolean).join(" · ")}</small></span>
                  <span class="rep-right">${m.tomadas}/${m.previstas} (${m.pct}%)</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.rotinas.length
        ? html`<div class="panel" id="cr-rotinas">
            ${host._secHead("repeat", "Rotinas e manutenções", `${plural(st.rotinas.length, "item", "itens")}.`)}
            <ul class="rep-list">
              ${st.rotinas.map(
                (rt) => html`<li>
                  <span class="rep-main"><b>${rt.nome}</b><small>${[rt.tipo === "manutencao" ? "Manutenção" : "Rotina", rt.quem, rt.comodos.join(", ")].filter(Boolean).join(" · ")}</small></span>
                  <span class="rep-right">${rt.feitas}/${rt.previstas} (${rt.pct}%)</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.compromissos.length
        ? html`<div class="panel" id="cr-eventos">
            ${host._secHead("calendar-days", "Compromissos", `${plural(st.compromissosTotal, "compromisso", "compromissos")}.`)}
            <ul class="rep-list">
              ${st.compromissos.map(
                (c) => html`<li>
                  <span class="rep-main"><b>${c.resumo}</b><small>${[c.calendario, c.local].filter(Boolean).join(" · ")}</small></span>
                  <span class="rep-right">${c.dataBr} · ${c.hora}</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.pontos.length
        ? html`<div class="panel" id="cr-pontos">
            ${host._secHead("trophy", "Pontos e recompensas")}
            <ul class="rep-list">
              ${st.pontos.map((p) => html`<li><span class="rep-main"><b>${p.nome}</b></span><span class="rep-right">${p.pontos} pts</span></li>`)}
            </ul>
          </div>`
        : nothing}

      <p class="rep-foot">CorrerIA Code · CronologIA</p>
    `;
  }

  return html`<section class="page">
    ${host._renderHead("Relatório", null, nothing, !host._desk)}
    <div class="rep-tools" style=${`--n:${nTools}`}>
      <select class="select" aria-label="Período" @change=${(e) => upd({ periodo: e.target.value })}>
        ${REL_PERIODOS.map(([k, lbl]) => html`<option value=${k} ?selected=${f.periodo === k}>${lbl}</option>`)}
      </select>
      ${cals.length > 1
        ? html`<select class="select" aria-label="Calendário" @change=${(e) => upd({ cal: e.target.value })}>
            <option value="" ?selected=${!f.cal}>Todos os calendários</option>
            ${cals.map((c) => html`<option value=${c.id} ?selected=${f.cal === c.id}>${c.name}</option>`)}
          </select>`
        : nothing}
      <a class="btn primary" href=${pdfUrl} download=${`cronologia-relatorio-${(st && st.periodo && st.periodo.startYmd) || "periodo"}.pdf`}>${icon("download")}Baixar PDF</a>
    </div>
    <div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div>
    <div class="panel" id="cr-opcoes">
      ${host._secHead("sliders-horizontal", "O que entra no relatório")}
      ${swRow("eventos", "Compromissos", "Eventos da agenda no período.")}
      ${swRow("rotinas", "Rotinas e manutenções", "Rotinas da casa e manutenções.")}
      ${swRow("remedios", "Remédios", "Doses tomadas e adesão.")}
      ${host._scoreOn && host._scoreOn() ? swRow("pontos", "Pontos e recompensas", "Placar do período.") : nothing}
    </div>
    ${body}
  </section>`;
}
