// 1.176.1: Telas Gráficos e Relatório (com Baixar PDF) do CronologIA — padronizadas com ResolvIA, MemorIA e InventarIA.
import { html, nothing, css } from "../vendor/lit-all.min.js";
import { plural } from "./util.js";
import { appIcon } from "./appicon.js";
import { anelDe } from "./models.js";

/**
 * Um cartão do Resumo (os Gráficos e o Relatório): o ícone num quadrado e o nome em cima, o número grande embaixo e,
 * num que conta quantos de quantos (o dono: "isso vale para todos esses cards que tem quantidade X de X"), o anel dos
 * Remédios de hoje à direita («3/5»; o PADROES.md, «Quantos de quantos»). A ordem no HTML é a de antes (o número, o nome).
 */
export const kpiCartao = (icon, ic, valor, rotulo, sub = "", de = null) => {
  const anel = de && de[1] > 0;
  return html`<div class="g-kpi${anel ? " com-anel" : ""}"><span class="g-kpi-ic">${icon(ic)}</span><b>${valor}</b><span class="g-kpi-t">${rotulo}</span>${anel ? html`<span class="g-kpi-anel" role="img" aria-label="${de[0]} de ${de[1]}">${anelDe(de[0], de[1])}</span>` : nothing}${sub ? html`<small>${sub}</small>` : nothing}</div>`;
};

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
  /* 1.179.0 (o dono, com o print do Relatório: "espaçamento do card fora dos padrões"): os números no fim do cartão Resumo
     (o do Relatório e o dos Gráficos) a 18 px da borda de baixo, o mesmo respiro dos lados */
  .g-panel > .g-kpis:last-child {
    margin-bottom: 4px;
  }
  /* 1.179.0 (o dono: "deixar os filtros no mesmo padrão de cards dos filtros dos outros lugares dos apps"): o Filtros é o
     cartão do alto das listas (.panel.alto-lista, a linha .agrupar-l); dentro dele, o Calendário a 18 px do Período (os
     4 da grade e mais 14) e o título dele a 7 px da caixa (o PADROES.md, «Espaçamentos») */
  .g-filtros .field {
    margin: 14px 0 0;
    gap: 7px;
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
  /* 1.180.0: o ícone e o nome em cima, o número embaixo; o anel à direita num que conta (o kpiCartao) */
  .g-kpi {
    min-width: 0;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-surface-2);
    border: 1px solid var(--rv-line);
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr);
    align-items: center;
    align-content: start;
    column-gap: 10px;
    row-gap: 6px;
  }
  .g-kpi.com-anel {
    grid-template-columns: 30px minmax(0, 1fr) auto;
  }
  .g-kpi-ic {
    grid-column: 1;
    grid-row: 1;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .g-kpi-ic .i {
    width: 18px;
    height: 18px;
  }
  .g-kpi > .g-kpi-t {
    grid-column: 2 / -1;
    grid-row: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .g-kpi > b {
    grid-column: 1 / 3;
    grid-row: 2;
    min-width: 0;
    font-family: var(--rv-display);
    font-size: 26px;
    font-weight: 700;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  /* na linha do número, à direita: o nome fica com a linha de cima inteira (no celular, duas colunas estreitas) */
  .g-kpi > .g-kpi-anel {
    grid-column: 3;
    grid-row: 2;
    display: inline-flex;
  }
  .g-kpi > small {
    grid-column: 1 / -1;
    grid-row: 3;
    margin-top: -4px;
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

  /* ---------- Relatório (1.179.0, o dono: "relatório fora do padrão igual os outros apps"): as opções como no ResolvIA
     (o período e o calendário, as chaves em botões com contorno e o Baixar PDF, 280 px cada no computador), o cabeçalho
     dos apps (.rep-cab), os cartões em mosaico no computador (.rep-grade) e a marca da CorrerIA Code no fim ---------- */
  .rep-tools {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 8px;
    margin: 0 0 18px;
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
  .rep-tools .select.so,
  .rep-tools .rep-pdf {
    grid-column: 1 / -1;
  }
  /* até 420 px, uma coluna, como no ResolvIA */
  @media (max-width: 420px) {
    .rep-tools {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* 1.179.0 (o dono, com os prints do Relatório do ResolvIA e do CorrerIA: "veja o relatório do correria os campos se
     expandem na largura… faz igual do correria que ficou top"): as escolhas num cartão (.panel.rep-tools), na largura toda
     dele; no computador, as caixas e o Baixar PDF numa linha (12 colunas: as caixas e o PDF com 4 cada, ou o Período com
     8; 1.180.0: sem as chaves) */
  .panel.rep-tools {
    padding: 14px;
    margin: 0 0 18px;
    gap: 10px;
  }
  @media (min-width: 1000px) {
    .rep-tools {
      grid-template-columns: repeat(12, minmax(0, 1fr));
    }
    .rep-tools > .select {
      grid-column: span 4;
    }
    .rep-tools > .select.so {
      grid-column: span 8;
    }
    .rep-tools > .rep-pdf {
      grid-area: 1 / 9 / 2 / 13;
    }
  }
  /* o cabeçalho dos apps: a faixa na cor do app, o ícone, Cronolog**IA** · o que é, o título, o período, a contagem e quando */
  .rep-cab {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 18px;
    padding: 16px 18px;
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-left: 6px solid var(--rv-accent);
    border-radius: 22px;
  }
  .rep-cab .app-ic {
    flex: none;
    width: 52px;
    height: 52px;
    color: var(--rv-text);
  }
  .rep-cab-t {
    min-width: 0;
  }
  .rep-app {
    margin: 0;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--rv-muted);
  }
  .rep-wm {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    color: var(--rv-text);
  }
  .rep-wm b {
    color: var(--rv-accent-ink);
  }
  .rep-tit {
    margin: 4px 0;
    font-family: var(--rv-display);
    font-size: 30px;
    font-weight: 700;
    line-height: 1.05;
    text-wrap: balance;
  }
  .rep-meta {
    margin: 0;
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  /* a marca da CorrerIA Code, como no Sobre */
  .rep-marca {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 10px 0 6px;
    padding-top: 20px;
    border-top: 1px solid var(--rv-line);
  }
  .rep-raio {
    display: grid;
    place-items: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    transform: rotate(-8deg);
  }
  .rep-raio .i {
    width: 19px;
    height: 19px;
  }
  .rep-marca-nome {
    display: block;
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
  }
  .rep-marca-nome i {
    font-style: normal;
    color: var(--rv-accent-ink);
  }
  .rep-marca small {
    display: block;
    margin-top: 4px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--rv-muted);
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
`;

const GRAF_PERIODOS = [
  ["7d", "7 dias"],
  ["30d", "30 dias"],
  ["mes", "Este mês"],
  ["90d", "3 meses"],
  ["ano", "1 ano"],
];

/** 1.179.0: o Filtros dos Gráficos fechado ou aberto, guardado no aparelho (aberto de início). */
export const GRAF_FILTROS_FECHADO = "cronologia-graficos-filtros-fechado";
export function grafFiltrosFechado(store = aparelho()) {
  try {
    return JSON.parse((store && store.getItem(GRAF_FILTROS_FECHADO)) || "false") === true;
  } catch {
    return false;
  }
}
export function grafFiltrosFechar(fechado, host, store = aparelho()) {
  try {
    if (store) store.setItem(GRAF_FILTROS_FECHADO, JSON.stringify(!!fechado));
  } catch {
    // sem o aparelho guardar, vale até sair do app
  }
  if (host && host.requestUpdate) host.requestUpdate();
}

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

  const shut = grafFiltrosFechado();
  const nomePer = (GRAF_PERIODOS.find(([k]) => k === periodo) || GRAF_PERIODOS[1])[1];
  const calSel = cals.find((c) => c.id === cal);
  const valFiltros = cals.length > 1 ? `${nomePer}, ${calSel ? calSel.name : "Todos os calendários"}` : nomePer;

  const status = st && !busy ? { text: `${plural(st.resumo.total, "registro", "registros")} · ${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}` } : null;

  let body;
  if (err) {
    body = html`<div class="panel"><p class="g-empty">${err}</p></div>`;
  } else if (!st) {
    // 1.180.0 (o dono: "conforme eu vou mudando os filtros ele vai pipocando a tela… parece que refaz as coisas da
    // tela"): o esqueleto só na primeira vez; ao filtrar, os gráficos de antes ficam (.lendo) até os novos chegarem
    body = html`<p class="sr-only">Carregando gráficos…</p>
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

    body = html`<div class="g-grid${busy ? " lendo" : ""}" aria-busy=${busy ? "true" : "false"}>
      <div class="panel g-panel g-full" id="cg-resumo">
        ${host._secHead("chart-column", "Resumo", `${st.periodo.startBr} a ${st.periodo.endBr}`)}
        <div class="g-kpis">
          ${kpiCartao(icon, "calendar-range", r.total, "No período", `${String(r.mediaDia).replace(".", ",")} por dia`)}
          ${kpiCartao(icon, "calendar-days", r.eventos, "Compromissos", plural(st.periodo.dias, "dia", "dias"))}
          ${kpiCartao(icon, "spray-can", r.rotinasTotal ? `${r.rotinasPct}%` : "—", "Rotinas feitas", r.rotinasTotal ? "" : "Nenhuma", [r.rotinasFeitas, r.rotinasTotal])}
          ${kpiCartao(icon, "pill", r.remediosTotal ? `${r.remediosPct}%` : "—", "Remédios", r.remediosTotal ? "tomados" : "Nenhum", [r.remediosTomados, r.remediosTotal])}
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
    ${/* 1.179.0 (o dono, com o print do Filtros dos Gráficos: "deixar os filtros no mesmo padrão de cards dos filtros dos
      outros lugares dos apps"): o cartão do alto das listas (.panel.alto-lista, o do Agrupar por das Rotinas), com a linha
      Filtros de 40 px que fecha e abre (GRAF_FILTROS_FECHADO no aparelho); fechado, o período e o calendário ao lado */ ""}
    <div class="panel alto-lista g-filtros" id="cg-filtros">
      <div class="agrupar ${shut ? "fechado" : ""}">
        <button type="button" class="agrupar-l filtros-l" id="cg-filtros-l" tabindex="-1" aria-expanded=${shut ? "false" : "true"} @click=${() => grafFiltrosFechar(!shut, host)}>${icon("sliders-horizontal", "lbl-ic")}<span>Filtros</span>${shut ? html`<span class="agrupar-val">· ${valFiltros}</span>` : nothing}${icon("chevron-down", "seta")}</button>
        ${shut
          ? nothing
          : html`<div class="seg agrupar-seg" role="group" aria-labelledby="cg-filtros-l" aria-label="Período" style="--n:${GRAF_PERIODOS.length}">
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
                : nothing}`}
      </div>
    </div>
    ${body}
  </section>`;
}

/**
 * 1.180.0 (o dono, com o print das chaves Compromissos, Rotinas, Remédios e Pontos ao lado do Baixar PDF: "pode tirar fora
 * essas opções"): o relatório leva sempre tudo; ficam o período e o calendário, só na hora.
 */
export function relFiltroInicial() {
  return { periodo: "mes", inicio: "", fim: "", cal: "" };
}
// o aparelho (o Filtros dos Gráficos fechado, grafFiltrosFechado)
function aparelho() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

const pad2 = (n) => String(n).padStart(2, "0");
const quandoAgora = (d) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} às ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

export function renderCronologiaRelatorio(host, icon) {
  const f = host._relFiltro || relFiltroInicial();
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

  let body;
  if (err) {
    body = html`<div class="panel"><p class="g-empty">${err}</p></div>`;
  } else if (!st) {
    // 1.180.0: como nos Gráficos, o esqueleto só na primeira vez; ao filtrar, o relatório de antes fica (.lendo)
    body = html`<p class="sr-only">Montando relatório…</p>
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
    const calNome = f.cal ? (cals.find((c) => c.id === f.cal) || {}).name || "" : "";
    const meta = [st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`, calNome, plural(r.total, "registro", "registros"), quandoAgora(new Date(host._now || Date.now()))].filter(Boolean);
    const pctKpi = (pct, de) => (de ? `${pct}%` : "—");
    const lendo = busy ? " lendo" : "";

    body = html`
      <header class="rep-cab${lendo}">
        ${appIcon()}
        <div class="rep-cab-t">
          <p class="rep-app"><span class="rep-wm">Cronolog<b>IA</b></span> · agenda da família</p>
          <h2 class="rep-tit">Relatório da agenda</h2>
          <p class="rep-meta">${meta.join(" · ")}</p>
        </div>
      </header>

      <div class="panel g-panel${lendo}" id="cr-resumo">
        ${host._secHead("chart-column", "Resumo")}
        <div class="g-kpis">
          ${kpiCartao(icon, "calendar-range", r.total, "Total", `${String(r.mediaDia).replace(".", ",")}/dia`)}
          ${kpiCartao(icon, "calendar-days", pctKpi(r.eventosPct ?? 0, r.eventos), "Compromissos", r.eventos ? "realizados" : "Nenhum", [r.eventosRealizados || 0, r.eventos])}
          ${kpiCartao(icon, "spray-can", pctKpi(r.rotinasPct, r.rotinasTotal), "Rotinas", r.rotinasTotal ? "feitas" : "Nenhuma", [r.rotinasFeitas, r.rotinasTotal])}
          ${kpiCartao(icon, "pill", pctKpi(r.remediosPct, r.remediosTotal), "Remédios", r.remediosTotal ? "tomados" : "Nenhum", [r.remediosTomados, r.remediosTotal])}
        </div>
      </div>

      <div class="rep-grade${lendo}">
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

        ${st.compromissos.length
          ? html`<div class="panel" id="cr-eventos">
              ${host._secHead("calendar-days", "Compromissos", `${plural(st.compromissosTotal, "compromisso", "compromissos")}.`)}
              <ul class="rep-list">
                ${st.compromissos.map(
                  (c) => html`<li>
                    <span class="rep-main"><b>${c.nome}</b><small>${[c.calendario, c.quando, c.local].filter(Boolean).join(" · ")}</small></span>
                    <span class="rep-right">${c.realizados}/${c.total} (${c.pct}%)</span>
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

        ${st.pontos.length
          ? html`<div class="panel" id="cr-pontos">
              ${host._secHead("trophy", "Pontos e recompensas")}
              <ul class="rep-list">
                ${st.pontos.map((p) => html`<li><span class="rep-main"><b>${p.nome}</b></span><span class="rep-right">${p.pontos} pts</span></li>`)}
              </ul>
            </div>`
          : nothing}
      </div>

      <footer class="rep-marca${lendo}">
        <span class="rep-raio" aria-hidden="true">${icon("zap")}</span>
        <span><b class="rep-marca-nome">Correr<i>IA</i> Code</b><small>desenvolvimento de softwares</small></span>
      </footer>
    `;
  }

  // 1.179.0 (o dono: "do relatório do cronologia tirar o abrir tudo e fechar tudo"): sem a .dobrar-linha
  return html`<section class="page relatorio-tela" aria-busy=${st && busy ? "true" : "false"}>
    ${host._renderHead("Relatório", null, nothing, !host._desk)}
    <div class="panel rep-tools">
      <select class="select ${cals.length > 1 ? "" : "so"}" aria-label="Período" @change=${(e) => upd({ periodo: e.target.value })}>
        ${REL_PERIODOS.map(([k, lbl]) => html`<option value=${k} ?selected=${f.periodo === k}>${lbl}</option>`)}
      </select>
      ${cals.length > 1
        ? html`<select class="select" aria-label="Calendário" @change=${(e) => upd({ cal: e.target.value })}>
            <option value="" ?selected=${!f.cal}>Todos os calendários</option>
            ${cals.map((c) => html`<option value=${c.id} ?selected=${f.cal === c.id}>${c.name}</option>`)}
          </select>`
        : nothing}
      <a class="btn primary rep-pdf" href=${pdfUrl} download=${`cronologia-relatorio-${(st && st.periodo && st.periodo.startYmd) || "periodo"}.pdf`}>${icon("download")}Baixar PDF</a>
    </div>
    ${body}
  </section>`;
}
