// 1.176.0: Telas Gráficos e Relatório (com Baixar PDF) do CronologIA.
import { html, nothing, css } from "../vendor/lit-all.min.js";
import { plural } from "./util.js";

export const graficosRelatorioStyles = css`
  .cg-page .cg-filtros,
  .cr-page .cr-filtros {
    display: grid;
    gap: 12px;
    margin-bottom: 14px;
  }
  .cg-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .cg-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    border: 1px solid var(--rv-line);
    background: var(--rv-surface);
    color: var(--rv-text-2);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }
  .cg-chip.on {
    border-color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-weight: 600;
  }
  .cg-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .cg-row .select,
  .cr-tools .select,
  .cr-dates input {
    min-height: 44px;
    padding: 0 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    background: var(--rv-surface);
    color: var(--rv-text);
    font: inherit;
    font-size: 15px;
  }
  .cg-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }
  @media (min-width: 1000px) {
    .cg-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .cg-grid > .cg-full {
      grid-column: 1 / -1;
    }
  }
  .cg-grid > .panel {
    margin: 0;
  }
  .cg-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 10px;
  }
  @media (min-width: 640px) {
    .cg-kpis {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .cg-kpi {
    padding: 12px 14px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
    border: 1px solid var(--rv-line);
    display: grid;
    gap: 3px;
  }
  .cg-kpi b {
    font-family: var(--rv-display);
    font-size: 26px;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  .cg-kpi span {
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .cg-kpi small {
    font-size: 12px;
    color: var(--rv-text-2);
    opacity: 0.85;
  }
  .cg-bars {
    display: grid;
    gap: 10px;
    margin-top: 10px;
  }
  .cg-bar-row {
    display: grid;
    gap: 5px;
  }
  .cg-bar-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    font-size: 14.5px;
  }
  .cg-bar-name {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-weight: 600;
  }
  .cg-bar-name > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cg-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: none;
  }
  .cg-bar-val {
    flex: none;
    font-size: 13.5px;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .cg-bar-val b {
    color: var(--rv-text);
    font-weight: 700;
  }
  .cg-track {
    height: 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--rv-text) 8%, transparent);
    overflow: hidden;
  }
  .cg-fill {
    display: block;
    height: 100%;
    border-radius: 999px;
    min-width: 4px;
  }
  .cg-cols {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    align-items: end;
    height: 132px;
    margin-top: 12px;
    padding-top: 8px;
  }
  .cg-col {
    display: grid;
    grid-template-rows: auto 1fr auto;
    align-items: end;
    justify-items: center;
    gap: 6px;
    height: 100%;
  }
  .cg-col b {
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .cg-col-track {
    width: 100%;
    max-width: 30px;
    height: 100%;
    border-radius: 10px;
    background: color-mix(in srgb, var(--rv-text) 6%, transparent);
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }
  .cg-col-bar {
    width: 100%;
    border-radius: 10px;
    background: var(--rv-accent-ink);
  }
  .cg-col span {
    font-size: 12px;
    color: var(--rv-text-2);
    text-transform: uppercase;
  }
  .cr-tools {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 10px;
    align-items: center;
  }
  .cr-dates {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .cr-dates label {
    display: grid;
    gap: 4px;
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .cr-switches {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 8px 16px;
    padding-top: 8px;
    border-top: 1px solid var(--rv-line);
  }
  .cr-sw {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 14.5px;
  }
  .cr-hero {
    position: relative;
    overflow: hidden;
    padding-left: 22px;
  }
  .cr-hero::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6px;
    background: var(--rv-accent);
  }
  .cr-hero .eyebrow {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-accent-ink);
    margin: 0 0 4px;
  }
  .cr-hero h2 {
    margin: 0 0 4px;
    font-size: 21px;
  }
  .cr-hero p {
    margin: 0;
    color: var(--rv-text-2);
    font-size: 14px;
  }
  .cr-list {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    display: grid;
  }
  .cr-list li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 2px;
    border-top: 1px solid var(--rv-line);
    font-size: 14.5px;
  }
  .cr-list li:first-child {
    border-top: 0;
  }
  .cr-list .cr-main {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .cr-list .cr-main b {
    font-weight: 600;
  }
  .cr-list .cr-main small {
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .cr-list .cr-right {
    flex: none;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .cg-empty {
    margin: 10px 0 0;
    font-size: 14px;
    color: var(--rv-text-2);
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
  ["outro", "Outro período"],
];

function secHead(icon, ic, title, sub = "") {
  return html`<div class="fold-head" role="button" aria-expanded="true">
    <span class="mais-ic" aria-hidden="true">${icon(ic)}</span>
    <span class="fh-t"><b>${title}</b>${sub ? html`<small>${sub}</small>` : nothing}</span>
    ${icon("chevron-down", "chev")}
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

  let body;
  if (err) {
    body = html`<div class="panel"><p class="cg-empty">${err}</p></div>`;
  } else if (!st || busy) {
    body = html`<div class="panel"><p class="cg-empty">Carregando gráficos…</p></div>`;
  } else {
    const r = st.resumo;
    const maxSem = Math.max(1, ...st.porDiaSemana.map((d) => d.total));
    const maxTipo = Math.max(1, ...st.porTipo.map((t) => t.total));
    const maxCal = Math.max(1, ...st.porCal.map((c) => c.total));
    const maxPer = Math.max(1, ...st.porPeriodo.map((p) => p.total));
    const maxCom = Math.max(1, ...st.porComodo.map((c) => c.total));
    const maxPts = Math.max(1, ...st.pontos.map((p) => Math.abs(p.pontos)));

    body = html`<div class="cg-grid">
      <div class="panel dobra cg-full" id="cg-resumo">
        ${secHead(icon, "chart-column", "Resumo", `${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}`)}
        <div class="cg-kpis">
          <div class="cg-kpi"><b>${r.total}</b><span>No período</span><small>${String(r.mediaDia).replace(".", ",")} por dia</small></div>
          <div class="cg-kpi"><b>${r.eventos}</b><span>Compromissos</span><small>${st.periodo.startBr} a ${st.periodo.endBr}</small></div>
          <div class="cg-kpi"><b>${r.rotinasTotal ? `${r.rotinasPct}%` : "—"}</b><span>Rotinas feitas</span><small>${r.rotinasTotal ? `${r.rotinasFeitas} de ${r.rotinasTotal}` : "Nenhuma no período"}</small></div>
          <div class="cg-kpi"><b>${r.remediosTotal ? `${r.remediosPct}%` : "—"}</b><span>Adesão remédios</span><small>${r.remediosTotal ? `${r.remediosTomados} de ${r.remediosTotal}` : "Nenhum no período"}</small></div>
        </div>
      </div>

      <div class="panel dobra" id="cg-semana">
        ${secHead(icon, "calendar-days", "Carga por dia da semana", "Quais dias têm mais compromissos e rotinas")}
        <div class="cg-cols" role="img" aria-label="Distribuição por dia da semana">
          ${st.porDiaSemana.map(
            (d) => html`<div class="cg-col">
              <b>${d.total || ""}</b>
              <div class="cg-col-track"><span class="cg-col-bar" style=${`height:${d.total ? Math.max(8, Math.round((d.total / maxSem) * 100)) : 0}%`}></span></div>
              <span>${d.label}</span>
            </div>`,
          )}
        </div>
      </div>

      <div class="panel dobra" id="cg-tipo">
        ${secHead(icon, "layers", "Por tipo", "Compromissos, rotinas, manutenções e remédios")}
        ${st.porTipo.length
          ? html`<div class="cg-bars">
              ${st.porTipo.map(
                (t) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><i class="cg-dot" style=${`background:${t.color}`}></i><span>${t.label}</span></span>
                    <span class="cg-bar-val"><b>${t.total}</b></span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((t.total / maxTipo) * 100)}%;background:${t.color}`}></span></div>
                </div>`,
              )}
            </div>`
          : html`<p class="cg-empty">Nada registrado nesse período.</p>`}
      </div>

      <div class="panel dobra" id="cg-periodo">
        ${secHead(icon, "clock", "Por período do dia", "Manhã, tarde, noite e dia inteiro")}
        ${st.porPeriodo.length
          ? html`<div class="cg-bars">
              ${st.porPeriodo.map(
                (p) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><span>${p.label}</span></span>
                    <span class="cg-bar-val"><b>${p.total}</b></span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((p.total / maxPer) * 100)}%;background:var(--rv-accent-ink)`}></span></div>
                </div>`,
              )}
            </div>`
          : html`<p class="cg-empty">Sem horários nesse período.</p>`}
      </div>

      <div class="panel dobra" id="cg-cal">
        ${secHead(icon, "users", "Por calendário", "Distribuição entre pessoas e calendários")}
        ${st.porCal.length
          ? html`<div class="cg-bars">
              ${st.porCal.map(
                (c) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><i class="cg-dot" style=${`background:${c.cor}`}></i><span>${c.nome}</span></span>
                    <span class="cg-bar-val"><b>${c.total}</b></span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((c.total / maxCal) * 100)}%;background:${c.cor}`}></span></div>
                </div>`,
              )}
            </div>`
          : html`<p class="cg-empty">Nenhum calendário com ocorrências nesse período.</p>`}
      </div>

      ${st.remedios.length
        ? html`<div class="panel dobra" id="cg-remedios">
            ${secHead(icon, "pill", "Remédios (adesão)", "Doses tomadas sobre as previstas")}
            <div class="cg-bars">
              ${st.remedios.map(
                (m) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><span>${m.nome}${m.quem ? ` · ${m.quem}` : ""}</span></span>
                    <span class="cg-bar-val"><b>${m.tomadas}/${m.previstas}</b> · ${m.pct}%</span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${m.pct}%;background:${m.pct >= 80 ? "#4ED3A6" : "#FF5A4F"}`}></span></div>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}

      ${st.pontos.length
        ? html`<div class="panel dobra" id="cg-pontos">
            ${secHead(icon, "trophy", "Pontos e recompensas", `${r.pontosTotal} pts no período`)}
            <div class="cg-bars">
              ${st.pontos.map(
                (p) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><span>${p.nome}</span></span>
                    <span class="cg-bar-val"><b>${p.pontos}</b> pts</span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.max(5, Math.round((Math.abs(p.pontos) / maxPts) * 100))}%;background:var(--rv-accent-ink)`}></span></div>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}

      ${st.porComodo.length
        ? html`<div class="panel dobra" id="cg-comodos">
            ${secHead(icon, "wrench", "Por cômodo", "Onde se concentram rotinas e manutenções")}
            <div class="cg-bars">
              ${st.porComodo.map(
                (c) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top">
                    <span class="cg-bar-name"><span>${c.nome}</span></span>
                    <span class="cg-bar-val"><b>${c.total}</b></span>
                  </div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((c.total / maxCom) * 100)}%;background:#FFA23E`}></span></div>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}
    </div>`;
  }

  return html`<section class="page cg-page">
    ${host._renderHead("Gráficos", null, nothing, !host._desk)}
    <div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".cg-page" data-min="1" hidden></button></div>
    <div class="panel cg-filtros">
      <div class="cg-chips" role="group" aria-label="Período">
        ${GRAF_PERIODOS.map(([k, lbl]) => html`<button type="button" class="cg-chip ${periodo === k ? "on" : ""}" @click=${() => setFiltro(k, cal)}>${lbl}</button>`)}
      </div>
      ${cals.length > 1
        ? html`<div class="cg-row">
            <select class="select" aria-label="Calendário" @change=${(e) => setFiltro(periodo, e.target.value)}>
              <option value="" ?selected=${!cal}>Todos os calendários</option>
              ${cals.map((c) => html`<option value=${c.id} ?selected=${cal === c.id}>${c.name}</option>`)}
            </select>
          </div>`
        : nothing}
    </div>
    ${body}
  </section>`;
}

export function renderCronologiaRelatorio(host, icon) {
  const f = host._relFiltro || { periodo: "mes", inicio: "", fim: "", cal: "", eventos: true, rotinas: true, remedios: true, pontos: true };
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
  const sw = (k, lbl) => html`<label class="cr-sw"><span>${lbl}</span><input type="checkbox" role="switch" .checked=${!!f[k]} @change=${(e) => upd({ [k]: e.target.checked })} /></label>`;

  let body;
  if (err) {
    body = html`<div class="panel"><p class="cg-empty">${err}</p></div>`;
  } else if (!st || busy) {
    body = html`<div class="panel"><p class="cg-empty">Montando relatório…</p></div>`;
  } else {
    const r = st.resumo;
    const maxTipo = Math.max(1, ...st.porTipo.map((t) => t.total));
    const maxCal = Math.max(1, ...st.porCal.map((c) => c.total));
    body = html`
      <div class="panel cr-hero">
        <p class="eyebrow">CronologIA · Relatório</p>
        <h2>${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}</h2>
        <p>${st.periodo.startBr} a ${st.periodo.endBr} · ${plural(r.total, "registro", "registros")}</p>
        <div class="cg-kpis">
          <div class="cg-kpi"><b>${r.total}</b><span>Total</span><small>${String(r.mediaDia).replace(".", ",")}/dia</small></div>
          <div class="cg-kpi"><b>${r.eventos}</b><span>Compromissos</span></div>
          <div class="cg-kpi"><b>${r.rotinasTotal ? `${r.rotinasPct}%` : "—"}</b><span>Rotinas</span><small>${r.rotinasTotal ? `${r.rotinasFeitas}/${r.rotinasTotal}` : "Nenhuma"}</small></div>
          <div class="cg-kpi"><b>${r.remediosTotal ? `${r.remediosPct}%` : "—"}</b><span>Remédios</span><small>${r.remediosTotal ? `${r.remediosTomados}/${r.remediosTotal}` : "Nenhum"}</small></div>
        </div>
      </div>

      ${st.porTipo.length
        ? html`<div class="panel dobra" id="cr-tipos">
            ${secHead(icon, "layers", "Por tipo")}
            <div class="cg-bars">
              ${st.porTipo.map(
                (t) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top"><span class="cg-bar-name"><i class="cg-dot" style=${`background:${t.color}`}></i><span>${t.label}</span></span><span class="cg-bar-val"><b>${t.total}</b></span></div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((t.total / maxTipo) * 100)}%;background:${t.color}`}></span></div>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}

      ${st.porCal.length > 1
        ? html`<div class="panel dobra" id="cr-cals">
            ${secHead(icon, "users", "Por calendário")}
            <div class="cg-bars">
              ${st.porCal.map(
                (c) => html`<div class="cg-bar-row">
                  <div class="cg-bar-top"><span class="cg-bar-name"><i class="cg-dot" style=${`background:${c.cor}`}></i><span>${c.nome}</span></span><span class="cg-bar-val"><b>${c.total}</b></span></div>
                  <div class="cg-track"><span class="cg-fill" style=${`width:${Math.round((c.total / maxCal) * 100)}%;background:${c.cor}`}></span></div>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}

      ${st.remedios.length
        ? html`<div class="panel dobra" id="cr-remedios">
            ${secHead(icon, "pill", "Remédios", `${plural(st.remedios.length, "remédio", "remédios")}`)}
            <ul class="cr-list">
              ${st.remedios.map(
                (m) => html`<li>
                  <span class="cr-main"><b>${m.nome}</b><small>${[m.quem, m.dose, m.horarios.join(", ")].filter(Boolean).join(" · ")}</small></span>
                  <span class="cr-right">${m.tomadas}/${m.previstas} (${m.pct}%)</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.rotinas.length
        ? html`<div class="panel dobra" id="cr-rotinas">
            ${secHead(icon, "repeat", "Rotinas e manutenções", `${plural(st.rotinas.length, "item", "itens")}`)}
            <ul class="cr-list">
              ${st.rotinas.map(
                (rt) => html`<li>
                  <span class="cr-main"><b>${rt.nome}</b><small>${[rt.tipo === "manutencao" ? "Manutenção" : "Rotina", rt.quem, rt.comodos.join(", ")].filter(Boolean).join(" · ")}</small></span>
                  <span class="cr-right">${rt.feitas}/${rt.previstas} (${rt.pct}%)</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.compromissos.length
        ? html`<div class="panel dobra" id="cr-eventos">
            ${secHead(icon, "calendar-days", "Compromissos", `${plural(st.compromissosTotal, "compromisso", "compromissos")}`)}
            <ul class="cr-list">
              ${st.compromissos.map(
                (c) => html`<li>
                  <span class="cr-main"><b>${c.resumo}</b><small>${[c.calendario, c.local].filter(Boolean).join(" · ")}</small></span>
                  <span class="cr-right">${c.dataBr} · ${c.hora}</span>
                </li>`,
              )}
            </ul>
          </div>`
        : nothing}

      ${st.pontos.length
        ? html`<div class="panel dobra" id="cr-pontos">
            ${secHead(icon, "trophy", "Pontos e recompensas")}
            <ul class="cr-list">
              ${st.pontos.map((p) => html`<li><span class="cr-main"><b>${p.nome}</b></span><span class="cr-right">${p.pontos} pts</span></li>`)}
            </ul>
          </div>`
        : nothing}
    `;
  }

  return html`<section class="page cr-page">
    ${host._renderHead("Relatório", null, nothing, !host._desk)}
    <div class="panel cr-filtros">
      <div class="cr-tools">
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
      ${f.periodo === "outro"
        ? html`<div class="cr-dates">
            <label>De<input type="date" .value=${f.inicio || ""} @change=${(e) => upd({ inicio: e.target.value })} /></label>
            <label>Até<input type="date" .value=${f.fim || ""} @change=${(e) => upd({ fim: e.target.value })} /></label>
          </div>`
        : nothing}
      <div class="cr-switches">
        ${sw("eventos", "Compromissos")}
        ${sw("rotinas", "Rotinas e manutenções")}
        ${sw("remedios", "Remédios")}
        ${host._scoreOn && host._scoreOn() ? sw("pontos", "Pontos e recompensas") : nothing}
      </div>
    </div>
    ${body}
  </section>`;
}
