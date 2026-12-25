// 1.176.1: Telas Gráficos e Relatório (com Baixar PDF) do CronologIA — padronizadas com ResolvIA, MemorIA e InventarIA.
import { html, nothing, css } from "../vendor/lit-all.min.js";
import { contaDe, restoDe, cartoesDoResumo, letrasDaSemana, semanasDasDoses, datasDoTopo, estadoDoDia, textoDoDia, diasEsquecidos, umMuitos, CARTOES_RELATORIO, ordemDosCartoes, cartoesDoRelatorio } from "../../cronologia/rootfs/app/lib/relatorio-textos.js";
import { milhar } from "../../cronologia/rootfs/app/lib/kinds.js";
import { plural, colorById, ymd, addDays } from "./util.js";
import { altoFechado, deNovo } from "./busca.js";
import { calLabel, calOpcoes, corCal } from "./donos.js";
import { appIcon } from "./appicon.js";
import { anel } from "./models.js";
import { ordemJanela, semCartoes } from "./ordem-cartoes.js";
import { outroBotao, datasLinha, datasTexto } from "./outro.js";

/**
 * Um cartão do Resumo (os Gráficos e o Relatório): o ícone num quadrado e o nome em cima, o número grande embaixo e,
 * num que conta quantos de quantos (o dono: "isso vale para todos esses cards que tem quantidade X de X"), o anel dos
 * Remédios de hoje à direita (o PADROES.md, «Quantos de quantos»). 1.221.0: o anel só com o desenho e a conta embaixo, em
 * palavras («87 de 111 tomados»): «87/111» encostava no traço. sub: uma linha ou uma lista delas. A ordem no HTML é a de
 * antes (o número, o nome).
 */
export const kpiCartao = (icon, ic, valor, rotulo, sub = "", de = null) => {
  const conta = de && de[1] > 0;
  return html`<div class="g-kpi${conta ? " com-anel" : ""}"><span class="g-kpi-ic">${icon(ic)}</span><b>${valor}</b><span class="g-kpi-t">${rotulo}</span>${conta ? html`<span class="g-kpi-anel">${anel(de[0] / de[1], de[0] >= de[1] ? "ok" : "acc")}</span>` : nothing}${[sub].flat().filter(Boolean).map((s) => html`<small>${s}</small>`)}</div>`;
};
// 1.221.0: os mesmos quatro cartões nos Gráficos, no Relatório e no PDF (lib/relatorio-textos.js)
const gNada = (st) => (st.resumo.total ? nothing : html`<p class="g-empty">Nada registrado nesse período.</p>`);
const gResumo = (icon, st) => html`<div class="g-kpis">${cartoesDoResumo(st.resumo, st.periodo).map((c) => kpiCartao(icon, c.ic, c.valor, c.nome, c.linhas, c.anel))}</div>
  ${gNada(st)}`;
/**
 * 1.230.0: os cartões à vista (ids, na ordem; vistos: o que cada um mostra, do gVistos). Com o Resumo escondido, o que ele diz do
 * período inteiro (o calendário que não respondeu, desde quando conta, «Nada registrado») vai para cima; e, com tudo escondido, a
 * frase dos irmãos. grade: o desenho em volta deles.
 */
const gVistos = (ids, cartao) => ids.map((id) => cartao[id]()).filter((x) => x !== nothing);
const gNenhum = (st, vistos) => !vistos.length && !!st.resumo.total;
function gCartoes(st, ids, vistos, grade) {
  return html`${ids.includes("resumo") ? nothing : html`${(st.notas || []).length ? html`<p class="g-empty g-nota">${st.notas.join(" ")}</p>` : nothing}${gNada(st)}`}
    ${vistos.length ? grade(vistos) : gNenhum(st, vistos) ? semCartoes() : nothing}`;
}

/**
 * 1.199.0 (o dono: «em todos os apps na parte de gráficos ter a opção de ordem dos cards»; «no mesmo padrão do agora do
 * correria»): os cartões dos Gráficos, na ordem de sempre, com o ícone e o nome da linha da Ordem dos cartões (1.199.2: o
 * botão no fim dos Gráficos). A ordem e os escondidos ficam nos ajustes do app (charts_order, charts_hidden): os mesmos
 * em todo aparelho.
 */
export const CARTOES_GRAFICOS = [
  { id: "resumo", ic: "chart-column", titulo: "Resumo" },
  { id: "quem", ic: "users", titulo: "Quem faz o quê" },
  { id: "doses", ic: "pill", titulo: "Doses de remédio" },
  { id: "mensal", ic: "chart-column", titulo: "Feito × esperado por mês" },
  { id: "pontos", ic: "trophy", titulo: "Pontos por pessoa" },
  { id: "atrasadas", ic: "door-open", titulo: "Rotinas atrasadas por cômodo" },
  { id: "remedios", ic: "pill", titulo: "Remédios" },
  { id: "cotas", ic: "gauge", titulo: "Cotas das integrações" },
];

/** A ordem guardada dos Gráficos (ordemDosCartoes, a mesma do Relatório). */
export const ordemGraficos = (guardada, todos = CARTOES_GRAFICOS.map((c) => c.id)) => ordemDosCartoes(guardada, todos);

/** O cartão solto no lugar de outro, na ordem inteira. */
export function moverGrafico(ordem, id, para) {
  const ids = [...ordem];
  const i = ids.indexOf(id);
  const j = ids.indexOf(para);
  if (i < 0 || j < 0 || i === j) return ids;
  ids.splice(i, 1);
  ids.splice(j, 0, id);
  return ids;
}

/**
 * Gráficos › Ordem dos cartões (1.199.2; o dono: «falei para você fazer a ordem dos cards igual do resolvia que fica direto
 * na aba lá embaixo num botão ordem dos cards»; «E você tá jogando isso para dentro das configs?»): a janela da Agora
 * (ordem-cartoes.js), com a chave Mostrar de cada cartão. 1.230.0: a do Relatório, igual, com a ordem dele.
 */
export const renderGraficosOrdem = (host, icon) => janelaDaOrdem(host, icon, CARTOES_GRAFICOS, ["charts_order", "charts_hidden"], "A ordem dos Gráficos e quais cartões aparecem, para todos da casa.");
export const renderRelatorioOrdem = (host, icon) => janelaDaOrdem(host, icon, CARTOES_RELATORIO, ["relatorio_ordem", "relatorio_ocultos"], "A ordem do Relatório e do PDF e quais cartões aparecem, para todos da casa.");

/** cartoes: [{id, ic, titulo}] na ordem de sempre; os ajustes da ordem e dos escondidos. */
function janelaDaOrdem(host, icon, cartoes, [kOrdem, kOcultos], note) {
  const sempre = cartoes.map((c) => c.id);
  const ocultos = new Set(host._app(kOcultos, null) || []);
  const ordem = ordemDosCartoes(host._app(kOrdem, null), sempre);
  const mostrar = (id, on) => {
    const h = [...ocultos].filter((x) => x !== id);
    if (!on) h.push(id);
    host._saveAppPrefs({ [kOcultos]: h.length ? h : null });
  };
  return ordemJanela(host, icon, {
    note,
    rows: ordem.map((id) => {
      const c = cartoes.find((x) => x.id === id);
      return { id, ic: c.ic, name: c.titulo, off: ocultos.has(id) };
    }),
    drop: (id, para) => host._saveAppPrefs({ [kOrdem]: moverGrafico(ordem, id, para) }),
    reset: ordem.join() !== sempre.join() ? () => host._saveAppPrefs({ [kOrdem]: null }) : null,
    show: mostrar,
  });
}

export const graficosRelatorioStyles = css`
  /* ---------- Gráficos: mesmo padrão do ResolvIA (g-grid, g-panel, g-row) ---------- */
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
  /* 1.219.0: as oito do Período: duas por linha no celular, quatro no computador */
  .per-field > .chip-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (min-width: 700px) {
    .per-field > .chip-row {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .g-kpis {
    container-type: inline-size;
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
  /* 1.221.0: numa tela estreita o número e o anel não cabem em meia largura: um cartão por linha */
  @media (max-width: 357px) {
    .g-kpis {
      grid-template-columns: minmax(0, 1fr);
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
    line-height: 1.25;
    color: var(--rv-text);
    overflow-wrap: anywhere;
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
  /* 1.221.0: o número na mesma altura nos quatro, com o anel ao lado ou sem ele */
  .g-kpis:has(.com-anel) .g-kpi > b {
    line-height: 44px;
  }
  /* na linha do número, à direita: o nome fica com a linha de cima inteira (no celular, duas colunas estreitas) */
  .g-kpi > .g-kpi-anel {
    grid-column: 3;
    grid-row: 2;
    display: inline-flex;
  }
  .g-kpi > small {
    grid-column: 1 / -1;
    margin-top: -4px;
    font-size: 13px;
    line-height: 1.3;
    color: var(--rv-muted);
  }
  /* 1.221.0: num cartão estreito «Compromissos» não cabe ao lado do ícone: em todos, o ícone em cima e o nome embaixo dele */
  @container ((min-width: 284px) and (max-width: 336px)) or ((min-width: 560px) and (max-width: 684px)) {
    .g-kpi {
      grid-template-columns: minmax(0, 1fr);
      padding: 12px;
    }
    .g-kpi.com-anel {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .g-kpi > .g-kpi-t {
      grid-column: 1 / -1;
      grid-row: 2;
    }
    .g-kpi > b {
      grid-column: 1;
      grid-row: 3;
    }
    .g-kpi > .g-kpi-anel {
      grid-column: 2;
      grid-row: 3;
    }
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
    font-size: 15px;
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
  /* 1.206.0: Cotas das integrações nos Gráficos (padrão .vis-bar do CorrerIA / InventarIA / EconomIA) */
  .vis-bar { list-style: none; margin: 6px 0 4px; padding: 0; display: grid; gap: 12px; }
  .vis-bar li { display: grid; gap: 4px; min-width: 0; }
  .vis-b-l { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; min-width: 0; }
  .vis-b-l > span { overflow-wrap: anywhere; font-size: 15px; font-weight: 600; color: var(--rv-text); }
  .vis-b-l b { flex: none; font-family: var(--rv-display); font-weight: 700; font-size: 18px; line-height: 1.1; font-variant-numeric: tabular-nums; color: var(--rv-text); }
  .vis-bar small { color: var(--rv-muted); font-size: 13.5px; }
  .vis-b-t { position: relative; display: block; height: 10px; border-radius: 5px; background: var(--rv-surface-2); overflow: hidden; }
  .vis-b-t i { display: block; height: 100%; border-radius: 5px; background: var(--rv-accent); }
  .vis-bar li.atrasado .vis-b-l b { color: var(--rv-danger, #FF5A4F); }
  .vis-bar li.atrasado .vis-b-t i { background: var(--rv-danger, #FF5A4F); }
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
    font-size: 13px;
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
    font-size: 13px;
    color: var(--rv-muted);
    text-transform: uppercase;
  }
  /* 1.194.0 (o dono: «Gostei de todas as sugestões, faça todas»): a frase de cada gráfico (bom, ruim ou neutro), as
     colunas do tempo empilhadas por pessoa, o calendário das doses (as semanas em colunas) e os meses com as duas barras (rotinas e manutenções; remédios) */
  .g-frase {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 2px 0 12px;
    font-size: 15px;
    line-height: 1.4;
  }
  .g-frase .i {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 1px;
    color: var(--rv-muted);
  }
  .g-frase.bom .i {
    color: #2e9d6f;
  }
  .g-frase.ruim .i {
    color: #e5484d;
  }
  .g-cols.g-tempo,
  .g-cols.g-meses {
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    gap: 4px;
  }
  .g-tempo .g-col span,
  .g-meses .g-col span {
    font-size: 12px;
    text-transform: none;
    white-space: nowrap;
  }
  .g-tempo .g-col b,
  .g-meses .g-col b {
    font-size: 12px;
  }
  .g-col b i {
    font-style: normal;
  }
  /* 1.221.0: num cartão estreito as datas e os meses encostavam um no outro: um sim, um não (o último, sempre), e as
     porcentagens dos meses só com o número. O nome não alarga a coluna dele */
  .g-cols.g-tempo,
  .g-cols.g-meses {
    container-type: inline-size;
  }
  .g-tempo .g-col,
  .g-meses .g-col {
    grid-template-columns: minmax(0, 1fr);
  }
  @container (max-width: 400px) {
    .g-cols.muitas.datas .g-col:nth-last-child(even) > span {
      visibility: hidden;
    }
  }
  @container (max-width: 300px) {
    .g-cols.muitas .g-col:nth-last-child(even) > span {
      visibility: hidden;
    }
    .g-meses .g-col b i {
      display: none;
    }
  }
  .g-col-track.pilha {
    flex-direction: column-reverse;
    align-items: stretch;
  }
  .g-col-track.pilha .g-col-bar {
    border-radius: 0;
    flex: none;
  }
  .g-col-track.duas {
    gap: 2px;
  }
  .g-col-track.duas .g-col-bar {
    width: 50%;
  }
  .g-col-bar.rem,
  .g-legenda i.rem {
    background: #4ed3a6;
  }
  /* 1.221.0: as letras dos dias à esquerda e as datas em cima; mais de meio ano, em dois pedaços, um embaixo do outro */
  .g-dosecal {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(8, auto);
    grid-template-columns: 14px repeat(var(--sem), minmax(0, 26px));
    gap: 3px;
    align-items: center;
    margin: 4px 0 10px;
  }
  .g-dosecal b,
  .g-dosecal span {
    font-size: 12px;
    font-weight: 500;
    line-height: 1.4;
    color: var(--rv-muted);
    white-space: nowrap;
  }
  .g-dosecal b {
    line-height: 0;
  }
  .g-dosecal span {
    width: 0;
  }
  .g-dosecal span.fim {
    justify-self: end;
    display: flex;
    justify-content: flex-end;
  }
  .g-dosecal.longo b:nth-of-type(even) {
    visibility: hidden;
  }
  .g-dosecal i,
  .g-legenda i {
    display: block;
    aspect-ratio: 1;
    border-radius: 3px;
    background: var(--rv-surface-2);
  }
  .g-dosecal i.fora {
    visibility: hidden;
  }
  .g-dosecal i.sem {
    opacity: 0.35;
  }
  .g-dosecal i.ok,
  .g-legenda i.ok {
    background: #4ed3a6;
  }
  .g-dosecal i.atraso,
  .g-legenda i.atraso {
    background: #ffa23e;
  }
  /* 1.221.0: um traço na esquecida, para quem não separa o vermelho do verde */
  .g-dosecal i.esquecida,
  .g-legenda i.esquecida {
    background: linear-gradient(#fff, #fff) center / 56% 16% no-repeat #ff5a4f;
  }
  .g-legenda.g-dia {
    margin: 0 0 8px;
  }
  .g-legenda {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .g-legenda span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .g-legenda i {
    width: 10px;
  }
  .g-legenda i.rot {
    background: var(--rv-accent);
  }
  .g-empty {
    margin: 4px 0 6px;
    color: var(--rv-muted);
    font-size: 15px;
  }
  .g-kpis + .g-empty {
    margin-top: 12px;
  }

  /* ---------- Relatório (1.179.0, o dono: "relatório fora do padrão igual os outros apps"): as opções como no ResolvIA
     (o período e o calendário, as chaves em botões com contorno e o Baixar PDF, 280 px cada no computador), o cabeçalho
     dos apps (.rep-cab), os cartões em mosaico no computador (.rep-grade) e a marca da CorrerIA Code no fim ---------- */
  /* 1.222.2: o cartão do Filtros e, embaixo, o Baixar PDF: a largura toda no celular, 280 px à direita no computador */
  .rep-tools {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    margin: 0 0 18px;
  }
  .rep-tools > .panel.alto-lista {
    margin: 0;
  }
  .rep-tools > .btn {
    justify-content: center;
    min-width: 0;
    text-decoration: none;
  }
  @media (min-width: 1000px) {
    .rep-tools > .btn {
      justify-self: end;
      width: 280px;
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
    font-size: 12px;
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

// 1.219.0 (o dono: "o filtro dos gráficos do cronologia está diferente dos filtros do relatório do cronologia, onde lá mostra
// Ultima semana, ultimo mes, oq ue é bem mais bonito"; "filtros por data também precisam de um Outro"): o mesmo Período nas
// duas telas, com as mesmas opções e o mesmo desenho (o PADROES.md, «O mesmo Período nos Gráficos e no Relatório»)
export const PERIODOS = [
  ["semana", "Esta semana"],
  ["7d", "Últimos 7 dias"],
  ["mes", "Este mês"],
  ["mes-passado", "Mês passado"],
  ["30d", "Últimos 30 dias"],
  ["90d", "Últimos 3 meses"],
  ["ano", "Último ano"],
];
const UM_ANO = 365; // o servidor leva até um ano por vez (o rangeFromKey do lib/relatorio.js)

/** O nome do período escolhido; no Outro, as datas («1 a 15 de dez»). */
const nomePeriodo = (f, agora) => (f.periodo === "outro" ? datasTexto(f.inicio, f.fim, agora) : (PERIODOS.find(([k]) => k === f.periodo) || PERIODOS[4])[1]);

/**
 * O Período dos Gráficos e do Relatório, em botões, com o Outro no fim: ele abre com as datas do que está na tela (st, os
 * dados do servidor) e o De e o Até embaixo. f: {periodo, inicio, fim}; upd(patch): o que mudou.
 */
function periodoField(host, icon, f, st, upd) {
  const outro = f.periodo === "outro";
  const abre = () => {
    const hoje = new Date(host._now || Date.now());
    const p = (st && st.periodo) || { startYmd: ymd(addDays(hoje, -29)), endYmd: ymd(hoje) };
    if (!outro) upd({ periodo: "outro", inicio: p.startYmd, fim: p.endYmd });
  };
  return html`<div class="field per-field" role="group" aria-label="Período">
    <span class="flabel">${icon("calendar-range", "lbl-ic")}Período</span>
    <div class="chip-row">
      ${PERIODOS.map(([k, lbl]) => html`<button type="button" class="pick ${f.periodo === k ? "on" : ""}" aria-pressed=${f.periodo === k ? "true" : "false"} @click=${() => upd({ periodo: k })}>${icon("calendar-range")}<span>${lbl}</span></button>`)}
      ${outroBotao({ on: outro, abre })}
    </div>
    ${outro
      ? datasLinha({ de: f.inicio, ate: f.fim, max: UM_ANO, limite: "Até 1 ano por vez.", semana: host._app ? host._app("week_start", 1) : 1, bid: "per", muda: ({ de, ate }) => upd({ periodo: "outro", inicio: de, fim: ate }) })
      : nothing}
  </div>`;
}

/** 1.179.0: o Filtros dos Gráficos fechado ou aberto, guardado no aparelho (na primeira vez, fechado só no celular). */
export const GRAF_FILTROS_FECHADO = "cronologia-graficos-filtros-fechado";
export function grafFiltrosFechado(store = aparelho()) {
  try {
    return altoFechado(JSON.parse((store && store.getItem(GRAF_FILTROS_FECHADO)) || "null"));
  } catch {
    return altoFechado(null);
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

const SINAL_IC = { bom: "circle-check", ruim: "triangle-alert", neutro: "info" };
// 1.221.0 (FA-X09): a cor da pessoa em Mais › Família, que o servidor põe em cada uma (coresDosNomes do lib/cores.js)
const corPessoa = (p) => (colorById(p.cor) || { fill: "var(--rv-accent)" }).fill;

// 1.221.0: com muitas colunas, num cartão estreito só cabe o nome de uma sim, uma não (o CSS de .muitas); as datas, antes
const colunas = (nomes) => `${nomes.length > 8 ? " muitas" : ""}${nomes[0].includes("/") ? " datas" : ""}`;

const share = (n, of) => (n && of ? Math.max(1, Math.round((n / of) * 100)) : 0);

// parte (1.221.0): a barra na porcentagem dada (a de cada remédio), no lugar de n sobre o maior da lista
function gRow(icon, { name, sub = "", n, max, parte = null, pct = null, tile = "", color = "var(--rv-accent)", tileStyle = "" }) {
  const style = `--c:${color};--ci:${color};--cs:color-mix(in srgb, ${color} 15%, transparent)`;
  // 1.214.0: tileStyle, o ícone na cor de quem a linha é (o cômodo), a barra com o sinal (o vermelho das atrasadas)
  return html`<div class="g-row ${tile ? "" : "bare"} ${pct != null ? "with-pct" : ""}" style=${style}>
    ${tile ? (tileStyle ? html`<span class="g-tile" style=${tileStyle}>${icon(tile)}</span>` : html`<span class="g-tile">${icon(tile)}</span>`) : nothing}
    <span class="g-name"><b>${name}</b>${sub ? html`<small>${sub}</small>` : nothing}</span>
    <span class="g-n">${n}</span>
    <span class="g-bar"><i style="width:${parte ?? share(n, max)}%"></i></span>
    ${pct != null ? html`<span class="g-pct">${pct}%</span>` : nothing}
  </div>`;
}

/** 1.194.0: a frase de cada gráfico, que diz se a notícia é boa ou ruim. */
function gFrase(icon, x) {
  if (!x || !x.frase) return nothing;
  return html`<p class="g-frase ${x.sinal || "neutro"}">${icon(SINAL_IC[x.sinal] || "info")}<span>${x.frase}</span></p>`;
}

/** 1.194.0: Quem faz o quê: cada pessoa (as rotinas e as manutenções) e, embaixo, o período em colunas, por pessoa. */
function gQuemFaz(icon, q) {
  if (q.ainda || !q.pessoas.length) return gFrase(icon, q);
  const max = Math.max(1, ...q.pessoas.map((p) => p.total));
  const somaDe = (b) => Object.values(b.valores).reduce((s, n) => s + n, 0);
  const maxCol = Math.max(1, ...q.serie.map(somaDe));
  const sub = (p) => [p.rotinas ? plural(p.rotinas, "rotina", "rotinas") : "", p.manutencoes ? plural(p.manutencoes, "manutenção", "manutenções") : ""].filter(Boolean).join(" · ");
  return html`${gFrase(icon, q)}
    ${q.pessoas.map((p) => gRow(icon, { name: p.nome, sub: sub(p), n: p.total, max, pct: p.pct, color: corPessoa(p) }))}
    ${q.serie.length > 1
      ? html`<div class="g-cols g-tempo${colunas(q.serie.map((b) => b.rotulo))}" style="--n:${q.serie.length}" role="img" aria-label="Feitos ao longo do período: ${q.serie.map((b) => `${b.rotulo} ${somaDe(b)}`).join(", ")}">
          ${q.serie.map(
            (b) => html`<div class="g-col">
              <b>${somaDe(b) || ""}</b>
              <div class="g-col-track pilha">
                ${q.pessoas.map((p) => (b.valores[p.nome] ? html`<span class="g-col-bar" style="height:${(b.valores[p.nome] / maxCol) * 100}%;background:${corPessoa(p)}" title="${p.nome}: ${b.valores[p.nome]}"></span>` : nothing))}
              </div>
              <span>${b.rotulo}</span>
            </div>`,
          )}
        </div>`
      : nothing}`;
}

const MEIO_ANO = 27; // semanas num pedaço do calendário das doses: com mais, os quadrados somem no celular, e ele se divide
/**
 * 1.194.0: o calendário das doses: cada dia um quadrado (no horário, com atraso, esquecida), as semanas em colunas. 1.221.0:
 * diz que dia é cada um: as letras à esquerda, na ordem da opção Semana, e a primeira e a última data em cima. 1.222.2 (o dono:
 * "gráfico é gráfico"): sem o toque num dia; os das esquecidas ficam por escrito embaixo, como no PDF.
 */
function gDoses(icon, d, semana) {
  if (d.ainda || !d.total) return gFrase(icon, d);
  const semanas = semanasDasDoses(d.dias, semana);
  // em partes iguais, para os quadrados terem o mesmo tamanho em todas
  const cada = Math.ceil(semanas.length / Math.ceil(semanas.length / MEIO_ANO));
  const pedacos = [];
  for (let i = 0; i < semanas.length; i += cada) pedacos.push(semanas.slice(i, i + cada));
  const quais = diasEsquecidos(d.dias);
  const pedaco = (ws) => {
    const datas = datasDoTopo(ws);
    return html`<div class="g-dosecal${cada > 20 ? " longo" : ""}" style="--sem:${cada}">
      <span></span>${letrasDaSemana(semana).map((l) => html`<b>${l}</b>`)}
      ${ws.map((w, i) => html`<span class=${i && i === ws.length - 1 ? "fim" : ""}>${datas[i]}</span>${w.map((c) => (c ? html`<i class=${estadoDoDia(c)} title=${textoDoDia(c)}></i>` : html`<i class="fora"></i>`))}`)}
    </div>`;
  };
  return html`${gFrase(icon, d)}
    <div role="img" aria-label="Doses: ${d.t} no horário, ${d.a} com atraso, ${d.p} ${d.p === 1 ? "esquecida" : "esquecidas"}. ${quais}">${pedacos.map(pedaco)}</div>
    ${quais ? html`<p class="g-legenda g-dia">${quais}</p>` : nothing}
    <div class="g-legenda"><span><i class="ok"></i>No horário</span><span><i class="atraso"></i>Com atraso</span><span><i class="esquecida"></i>Esquecida</span></div>`;
}

/** 1.194.0: feito × esperado de cada mês (os 12 últimos): as rotinas e manutenções e, ao lado, os remédios tomados. */
function gMensal(icon, m) {
  if (m.ainda) return gFrase(icon, m);
  const pc = (v) => (v == null ? "—" : `${v}%`);
  return html`${gFrase(icon, m)}
    <div class="g-cols g-meses${colunas(m.meses.map((x) => x.rotulo))}" style="--n:${m.meses.length}" role="img" aria-label="Feito × esperado: ${m.meses.map((x) => `${x.rotulo} ${pc(x.pct)}`).join(", ")}">
      ${m.meses.map(
        (x) => html`<div class="g-col">
          <b>${x.pct == null ? "—" : html`${x.pct}<i>%</i>`}</b>
          <div class="g-col-track duas"><span class="g-col-bar" style="height:${x.pct || 0}%" title="Rotinas e manutenções: ${pc(x.pct)}"></span><span class="g-col-bar rem" style="height:${x.dosesPct || 0}%" title="Remédios: ${pc(x.dosesPct)}"></span></div>
          <span>${x.rotulo}</span>
        </div>`,
      )}
    </div>
    <div class="g-legenda"><span><i class="rot"></i>Rotinas e manutenções</span><span><i class="rem"></i>Remédios tomados</span></div>`;
}

// 1.194.0: os três gráficos do histórico, iguais nos Gráficos e no Relatório (id: cg- ou cr-)
function gQuemCartao(host, icon, st, pre) {
  if (!st.quemFaz) return nothing;
  return html`<div class="panel g-panel" id="${pre}-quem">
      ${host._secHead("users", "Quem faz o quê", "As rotinas e manutenções marcadas como feitas, por pessoa.")}
      ${gQuemFaz(icon, st.quemFaz)}
    </div>`;
}
function gDosesCartao(host, icon, st, pre) {
  if (!st.quemFaz || !(st.doses.total || st.doses.ainda)) return nothing;
  return html`<div class="panel g-panel" id="${pre}-doses">
          ${host._secHead("pill", "Doses de remédio", "Cada dia, até ontem: no horário, com atraso ou esquecida.")}
          ${gDoses(icon, st.doses, st.periodo.semana)}
        </div>`;
}
function gMensalCartao(host, icon, st, pre) {
  if (!st.quemFaz) return nothing;
  return html`<div class="panel g-panel" id="${pre}-mensal">
      ${host._secHead("chart-column", "Feito × esperado por mês", "Os 12 últimos meses.")}
      ${gMensal(icon, st.mensal)}
    </div>`;
}

/** Pontos por pessoa, igual nos Gráficos e no Relatório (id: cg- ou cr-), cada uma na cor dela (1.221.0). */
function gPontosCartao(host, icon, st, pre) {
  if (!st.pontos.length) return nothing;
  const max = Math.max(1, ...st.pontos.map((p) => p.pontos));
  return html`<div class="panel g-panel" id="${pre}-pontos">
    ${host._secHead("trophy", "Pontos por pessoa", `${umMuitos(st.resumo.pontosTotal, "ponto", "pontos")} no período.`)}
    ${gFrase(icon, st.pontosFrase)}
    ${st.pontos.map((p) => gRow(icon, { name: p.nome, n: milhar(p.pontos), parte: share(p.pontos, max), tile: "trophy", color: corPessoa(p) }))}
  </div>`;
}

/**
 * 1.195.0 (o dono, sobre os gráficos: «gráficos que realmente importam, que tragam coisas boas ou ruins»): Rotinas
 * atrasadas por cômodo, no lugar do Por cômodo (que só contava), igual nos Gráficos e no Relatório (id: cg- ou cr-): as
 * atrasadas de agora (lib/relatorio.js, atrasadasPorComodo), a frase que diz por onde começar e as barras em vermelho.
 * Sem cômodo nas rotinas, nada. 1.199.4 (o dono: «Tirar o botão ver no agora»): sem o Ver no Agora.
 */
function gAtrasadas(host, icon, st, pre) {
  const a = st.atrasadas;
  if (!a) return nothing;
  const max = Math.max(1, ...a.comodos.map((c) => c.total));
  const qual = (c) => [c.rotinas ? plural(c.rotinas, "rotina", "rotinas") : "", c.manutencoes ? plural(c.manutencoes, "manutenção", "manutenções") : ""].filter(Boolean).join(" · ");
  return html`<div class="panel g-panel" id="${pre}-atrasadas">
    ${host._secHead("door-open", "Rotinas atrasadas por cômodo", "Agora: as rotinas atrasadas e as manutenções vencidas.")}
    ${gFrase(icon, a)}
    ${a.comodos.map((c) => gRow(icon, { name: c.nome, sub: qual(c), n: c.total, max, tile: c.sem ? "house" : "door-open", color: "#FF5A4F", tileStyle: !c.sem && typeof host._comodoCor === "function" ? host._comodoCor(c.nome) : "" }))}
  </div>`;
}

/** 1.206.0: Cotas das integrações nos Gráficos (AirLabs), no padrão de barras do CorrerIA. */
function gCotasCartao(host) {
  const v = host._voos;
  if (!v || !v.tem_chave) return nothing;
  const c = v.cota || { usadas: 0, limite: 1000, restam: 1000 };
  const u = Math.max(0, Number(c.usadas) || 0);
  const lim = Math.max(1, Number(c.limite) || 1000);
  const r = Math.max(0, Number(c.restam != null ? c.restam : lim - u) || 0);
  const pct = Math.min(100, Math.round((u * 100) / lim));
  const alerta = pct >= 80 || r === 0;
  const sub = alerta ? "1 perto do limite neste mês." : "1 integração configurada neste mês.";
  return html`<div class="panel g-panel" id="cg-cotas">
    ${host._secHead("gauge", "Cotas das integrações", sub)}
    <ul class="vis-bar">
      <li class=${alerta ? "atrasado" : ""}>
        <div class="vis-b-l"><span>Voos (AirLabs)</span><b>${u.toLocaleString("pt-BR")}/${lim.toLocaleString("pt-BR")}</b></div>
        <span class="vis-b-t"><i style="width:${pct}%"></i></span>
        <small>restam ${r.toLocaleString("pt-BR")} ${r === 1 ? "consulta" : "consultas"} no mês</small>
      </li>
    </ul>
  </div>`;
}

/**
 * 1.212.0 (o dono, com o print do Filtros dos Gráficos: "se o calendário tem pessoa vinculada, mostra a pessoa e não o
 * calendário..."; "e não deixa nesse modelo combobox, deixar tudo na tela mesmo as pessoas e 'quem é'"): o De quem é em
 * botões na tela, no lugar da caixa Calendário: Todos e, depois, cada calendário, as pessoas primeiro, com o nome da
 * pessoa vinculada (o mesmo do De quem da janela, o calOpcoes) e a cor do calendário dela (as pessoas ainda não têm cor
 * própria na CronologIA: quando tiverem, a troca é aqui, no colorVars do botão). O filtro continua sendo o id do
 * calendário. 1.219.0: só nos Gráficos (o dono: "tirar o de quem é do filtro de relatóprios").
 */
export function deQuemField(host, icon, cals, sel, set) {
  const on = (x) => (x ? "true" : "false");
  return html`<div class="field quem-field" role="group" aria-label="De quem é">
    <span class="flabel">${icon("user-round", "lbl-ic")}De quem é</span>
    <div class="chip-row">
      <button type="button" class="pick ${sel ? "" : "on"}" aria-pressed=${on(!sel)} @click=${() => set("")}>${icon("users")}<span>Todos</span></button>
      ${calOpcoes(host, cals).lista.map(({ c, label }) => html`<button type="button" class="pick list ${sel === c.id ? "on" : ""}" style=${corCal(host, c)} aria-pressed=${on(sel === c.id)} @click=${() => set(c.id)}><span class="dot"></span><span>${label}</span></button>`)}
    </div>
  </div>`;
}

export function renderCronologiaGraficos(host, icon) {
  const f = { periodo: host._grafPeriodo || "30d", inicio: host._grafInicio || "", fim: host._grafFim || "" };
  const cal = host._grafCal || "";
  const cals = (host._cals ? host._cals() : []).filter((c) => !c.hidden);
  const st = host._grafData;
  const busy = !!host._grafBusy;
  const err = host._grafErr || "";

  const filtrou = () => {
    host._loadGrafRel("graf", true);
    host.requestUpdate();
  };
  const setPeriodo = ({ periodo, inicio = "", fim = "" }) => {
    Object.assign(host, { _grafPeriodo: periodo, _grafInicio: inicio, _grafFim: fim });
    filtrou();
  };
  const setCal = (c) => {
    host._grafCal = c;
    filtrou();
  };

  const shut = grafFiltrosFechado();
  const nomePer = nomePeriodo(f, new Date(host._now || Date.now()));
  const calSel = cals.find((c) => c.id === cal);
  const valFiltros = cals.length > 1 ? `${nomePer}, ${calSel ? calLabel(host, calSel) : "Todos"}` : nomePer; // 1.212.0: o nome da pessoa

  const status = st && !busy ? { text: `${umMuitos(st.resumo.total, "registro", "registros")} · ${st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`}` } : null;

  let body;
  if (err) {
    body = deNovo(err, () => host._loadGrafRel("graf", true));
  } else if (!st) {
    // 1.180.0 (o dono: "conforme eu vou mudando os filtros ele vai pipocando a tela… parece que refaz as coisas da
    // tela"): o esqueleto só na primeira vez; ao filtrar, os gráficos de antes ficam (.lendo) até os novos chegarem
    body = html`<p class="sr-only">Carregando gráficos…</p>
      <div class="g-grid skeleton" aria-busy="true" aria-hidden="true">
        <div class="panel g-panel g-full"><div class="g-kpis"><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:45%"></div><div class="skel-bar" style="width:92%"></div><div class="skel-bar" style="width:74%"></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:52%"></div><div class="skel-bar" style="width:88%"></div><div class="skel-bar" style="width:66%"></div></div>
      </div>`;
  } else if (!st.resumo.total && host._casaNova && host._casaNova(new Date(host._now || Date.now()))) {
    // 1.224.0 (o começo igual nos 8 apps): na casa nova, a frase e o botão que resolve, no lugar dos cartões zerados
    body = html`<div class="panel g-panel g-full" id="cg-vazio">
      <div class="empty"><div class="em-icon">${icon("chart-column")}</div><h3>Nada para mostrar ainda</h3><p>Os gráficos aparecem com a primeira rotina ou o primeiro evento.</p></div>
      <div class="comeco-acts"><button type="button" class="btn nova" @click=${() => host._openKindForm({ kind: "rotina" })}>${icon("plus")}Nova rotina</button></div>
    </div>`;
  } else {
    // 1.199.0: na ordem e sem os escondidos da Ordem dos cartões (cada um segue a regra dele quando não
    // tem o que mostrar no período)
    const ajuste = (k) => (host._app ? host._app(k, null) : null);
    const ocultos = new Set(ajuste("charts_hidden") || []);
    const cartao = {
      resumo: () => html`<div class="panel g-panel g-full" id="cg-resumo">
        ${host._secHead("chart-column", "Resumo", [`${st.periodo.startBr} a ${st.periodo.endBr}${(st.notas || []).length ? "." : ""}`, ...(st.notas || [])].join(" "))}
        ${gResumo(icon, st)}
      </div>`,
      quem: () => gQuemCartao(host, icon, st, "cg"),
      doses: () => gDosesCartao(host, icon, st, "cg"),
      mensal: () => gMensalCartao(host, icon, st, "cg"),
      pontos: () =>
        gPontosCartao(host, icon, st, "cg"),
      atrasadas: () => gAtrasadas(host, icon, st, "cg"),
      remedios: () =>
        st.remedios.length
        ? html`<div class="panel g-panel" id="cg-remedios">
            ${host._secHead("pill", "Remédios", `Doses tomadas sobre as previstas${st.periodo.listas ? `, desde ${st.periodo.listas}` : ""}.`)}
            ${st.remedios.map((m) => gRow(icon, { name: m.nome, sub: m.quem || m.dose, n: m.previstas ? `${m.tomadas}/${m.previstas}` : contaDe(0, 0, 0, m.porVir), parte: m.pct || 0, pct: m.pct, tile: "pill", color: m.pct == null ? "var(--rv-muted)" : m.pct >= 80 ? "#4ED3A6" : "#FF5A4F" }))}
          </div>`
        : nothing,
      cotas: () => gCotasCartao(host),
    };
    const ids = ordemGraficos(ajuste("charts_order")).filter((id) => !ocultos.has(id));
    body = gCartoes(st, ids, gVistos(ids, cartao), (vistos) => html`<div class="g-grid${busy ? " lendo" : ""}" aria-busy=${busy ? "true" : "false"}>${vistos}</div>`);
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
          : html`${periodoField(host, icon, f, st, setPeriodo)}
              ${cals.length > 1 ? deQuemField(host, icon, cals, cal, setCal) : nothing}`}
      </div>
    </div>
    ${body}
    ${/* 1.199.2: no fim da aba, como na Agora */ ""}
    ${st && !err ? html`<button class="add-line now-order" @click=${() => host._openSheet("graficos")}>${icon("sliders-horizontal")}Ordem dos cartões</button>` : nothing}
  </section>`;
}

/**
 * 1.180.0 (o dono, com o print das chaves Compromissos, Rotinas, Remédios e Pontos ao lado do Baixar PDF: "pode tirar fora
 * essas opções"): o relatório leva sempre tudo; fica o período, só na hora. 1.219.0 (o dono: "tirar o de quem é do filtro de
 * relatóprios"): é sempre da casa toda (o PADROES.md, «O Relatório não filtra por pessoa»).
 */
export function relFiltroInicial() {
  return { periodo: "mes", inicio: "", fim: "" };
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
  const st = host._relData;
  const busy = !!host._relBusy;
  const err = host._relErr || "";

  const upd = (patch) => {
    host._relFiltro = { ...f, ...patch };
    host._loadGrafRel("rel", true);
    host.requestUpdate();
  };

  const pdfUrl = host.api && host.api.reportPdfUrl ? host.api.reportPdfUrl(host._relQuery ? host._relQuery() : "") : "#";

  let body;
  let semPdf = false; // 1.231.0: com todos os cartões escondidos não há o que baixar (como no ResolvIA)
  if (err) {
    body = deNovo(err, () => host._loadGrafRel("rel", true));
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
    const { ate, listas } = st.periodo;
    const meta = [st.periodoLabel || `${st.periodo.startBr} a ${st.periodo.endBr}`, umMuitos(st.resumo.total, "registro", "registros"), quandoAgora(new Date(host._now || Date.now()))];
    const lendo = busy ? " lendo" : "";
    // uma linha das três listas: o nome e a conta (1.221.0: até agora; o que falta do período vai embaixo, com os detalhes)
    const linhaDe = (nome, detalhes, conta) => html`<li>
      <span class="rep-main"><b>${nome}</b><small>${detalhes.filter(Boolean).join(" · ")}</small></span>
      <span class="rep-right">${conta}</span>
    </li>`;
    const quantos = (n, um, muitos) => `${umMuitos(n, um, muitos)}${listas ? `, desde ${listas}` : ""}.`;
    const lista = (id, ic, titulo, sub, linhas) =>
      linhas.length
        ? html`<div class="panel" id="cr-${id}">
            ${host._secHead(ic, titulo, sub)}
            <ul class="rep-list">
              ${linhas}
            </ul>
          </div>`
        : nothing;
    // 1.230.0: na ordem e sem os escondidos da Ordem dos cartões, como o PDF (lib/relatorio.js)
    const cartao = {
      resumo: () => html`<div class="panel g-panel g-full" id="cr-resumo">
        ${host._secHead("chart-column", "Resumo", (st.notas || []).join(" "))}
        ${gResumo(icon, st)}
      </div>`,
      quem: () => gQuemCartao(host, icon, st, "cr"),
      doses: () => gDosesCartao(host, icon, st, "cr"),
      mensal: () => gMensalCartao(host, icon, st, "cr"),
      pontos: () => gPontosCartao(host, icon, st, "cr"),
      atrasadas: () => gAtrasadas(host, icon, st, "cr"),
      eventos: () =>
        lista("eventos", "calendar-days", "Compromissos", `${umMuitos(st.compromissosTotal, "compromisso", "compromissos")}.`, st.compromissos.map((c) => linhaDe(c.nome, [c.calendario, c.quando, c.local, restoDe(c.realizados, c.porVir, ate)], contaDe(c.realizados, c.realizados, c.pct, c.porVir, "realizados")))),
      rotinas: () =>
        lista("rotinas", "repeat", "Rotinas e manutenções", quantos(st.rotinas.length, "item", "itens"), st.rotinas.map((rt) => linhaDe(rt.nome, [rt.tipo === "manutencao" ? "Manutenção" : "Rotina", rt.quem, rt.comodos.join(", "), restoDe(rt.previstas, rt.porVir, ate)], contaDe(rt.feitas, rt.previstas, rt.pct, rt.porVir)))),
      remedios: () =>
        lista("remedios", "pill", "Remédios", quantos(st.remedios.length, "remédio", "remédios"), st.remedios.map((m) => linhaDe(m.nome, [m.quem, m.dose, m.horarios.join(", "), restoDe(m.previstas, m.porVir, ate)], contaDe(m.tomadas, m.previstas, m.pct, m.porVir, "tomadas")))),
    };
    const ajuste = (k) => (host._app ? host._app(k, null) : null);
    const ids = cartoesDoRelatorio(ajuste("relatorio_ordem"), ajuste("relatorio_ocultos"));
    const vistos = gVistos(ids, cartao);
    semPdf = gNenhum(st, vistos);

    body = html`
      <header class="rep-cab${lendo}">
        ${appIcon()}
        <div class="rep-cab-t">
          <p class="rep-app"><span class="rep-wm">Cronolog<b>IA</b></span> · agenda da família</p>
          <h2 class="rep-tit">Relatório</h2>
          <p class="rep-meta">${meta.join(" · ")}</p>
        </div>
      </header>

      ${gCartoes(st, ids, vistos, (v) => html`<div class="rep-grade${lendo}">${v}</div>`)}

      <footer class="rep-marca${lendo}">
        <span class="rep-raio" aria-hidden="true">${icon("zap")}</span>
        <span><b class="rep-marca-nome">Correr<i>IA</i> Code</b><small>desenvolvimento de softwares</small></span>
      </footer>
    `;
  }

  // 1.179.0 (o dono: "do relatório do cronologia tirar o abrir tudo e fechar tudo"): sem a .dobrar-linha
  const shut = grafFiltrosFechado();
  return html`<section class="page relatorio-tela" aria-busy=${st && busy ? "true" : "false"}>
    ${host._renderHead("Relatório", null, nothing, !host._desk)}
    ${/* 1.222.2 (o dono, com o print do Relatório: "cade opção de retrair? só dos filtros no caso dos relatórios"; "e o baixar pdf deve estar fora do retrair"; "igual o gerencia"): o Período no Filtros (o dos Gráficos), e só o Baixar PDF fora */ ""}
    <div class="rep-tools">
      <div class="panel alto-lista g-filtros"><div class="agrupar ${shut ? "fechado" : ""}">
      <button type="button" class="agrupar-l filtros-l" id="cr-filtros-l" tabindex="-1" aria-expanded=${shut ? "false" : "true"} @click=${() => grafFiltrosFechar(!shut, host)}>${icon("sliders-horizontal", "lbl-ic")}<span>Filtros</span>${shut ? html`<span class="agrupar-val">· ${nomePeriodo(f, new Date(host._now || Date.now()))}</span>` : nothing}${icon("chevron-down", "seta")}</button>
      ${/* 1.216.0 (o dono, na lista das sobras: "pode ajustar"; a regra das Escolhas em botões): o Período em botões, no
        lugar da caixa de seleção */ ""}
      ${shut ? nothing : periodoField(host, icon, f, st, upd)}
      </div></div>
      ${semPdf
        ? html`<button type="button" class="btn primary rep-pdf" disabled>${icon("download")}Baixar PDF</button>`
        : html`<a class="btn primary rep-pdf" href=${pdfUrl} download=${`cronologia-relatorio-${(st && st.periodo && st.periodo.startYmd) || "periodo"}.pdf`}>${icon("download")}Baixar PDF</a>`}
    </div>
    ${body}
    ${st && !err ? html`<button class="add-line now-order" @click=${() => host._openSheet("relatorio")}>${icon("sliders-horizontal")}Ordem dos cartões</button>` : nothing}
  </section>`;
}
