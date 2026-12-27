import { css } from "../vendor/lit-all.min.js";

export const calStyles = css`
  /* ---------- agenda rows ---------- */
  .panel.agenda {
    padding: 6px 14px 8px;
  }
  .panel.agenda > .overline {
    padding: 14px 4px 6px;
  }
  .ev-row {
    display: flex;
    align-items: stretch;
    gap: 10px;
    width: 100%;
    padding: 9px 4px;
    text-align: left;
    border-radius: 12px;
  }
  .ev-row:active {
    background: var(--rv-surface-2);
  }
  /* a line with the initials of each person on the right (Marcar por outras pessoas); 1.221.0, como no Depois da Tela cheia
     (1.151.1): o nome fica com pelo menos 140 px (218: a hora, a barra, os espaços e ele); sem lugar, os botões descem para
     baixo dele, à direita. O mesmo nas linhas do Agora e das Recompensas (.chore, .maint e .dm-top) */
  .ev-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 6px;
  }
  .ev-line > .ev-row {
    flex: 1 1 218px;
    min-width: 0;
  }
  .ev-line > .qwho {
    padding: 4px 2px 4px 0;
  }
  .ev-time {
    width: 46px;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding-top: 1px;
    font-family: var(--rv-display);
    font-variant-numeric: tabular-nums;
  }
  .ev-time b {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.15;
  }
  /* a routine or task without a time: "Qualquer hora" */
  .ev-time b.any {
    font-size: 13.5px;
    letter-spacing: -0.01em;
    padding-top: 2px;
  }
  /* a routine for a part of the day: "Manhã" and its little sun */
  .ev-time small.per {
    display: flex;
    justify-content: flex-end;
  }
  .ev-time small.per .i {
    width: 15px;
    height: 15px;
  }
  .ev-time small {
    font-size: 13px;
    font-weight: 500;
    color: var(--rv-muted);
    line-height: 1.2;
  }
  .ev-bar {
    width: 4px;
    flex: none;
    border-radius: 4px;
    background: var(--c);
  }
  .ev-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .ev-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  /* the calendar's name in the row: smaller, in italics */
  .ev-sub .ev-cal {
    font-size: 0.86em;
    font-style: italic;
  }
  .ev-sub {
    font-size: 14px;
    color: var(--rv-muted);
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @media (max-width: 360px) {
    .ev-sub {
      white-space: normal; /* em 320 px, a linha de baixo inteira, em mais linhas */
    }
  }
  /* 1.237.0: a chuva e a temperatura na hora do compromisso */
  .ev-tempo {
    white-space: nowrap;
  }
  .ev-tempo .i {
    display: inline-block;
    width: 16px;
    height: 16px;
    margin-right: 4px;
    vertical-align: -3px;
  }
  .ev-tempo.chove {
    color: var(--rv-text-2);
    font-weight: 600;
  }
  .ev-rep {
    align-self: center;
    color: var(--rv-faint);
  }
  .ev-rep .i {
    width: 16px;
    height: 16px;
  }
  .ev-row.live {
    background: var(--cs);
  }
  .ev-row.live .ev-time small,
  .ev-row.live .ev-sub,
  .ev-row.live .ev-cal {
    color: var(--rv-text-2);
  }
  .now-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 2px 4px;
    color: var(--rv-late);
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .now-line::after {
    content: "";
    flex: 1;
    height: 2px;
    border-radius: 2px;
    background: var(--rv-late);
  }
  .now-line span {
    width: 46px;
    text-align: right;
  }
  .empty-line {
    margin: 6px 4px 10px;
    color: var(--rv-muted);
    font-size: 15px;
  }
  /* 1.129.0: agrupado por Quem faz, Cômodo ou Frequência, a Nova rotina no fim, na largura do cartão */
  .cat-nova {
    display: flex;
    margin: 4px 0 12px;
  }
  .cat-nova .btn {
    width: 100%;
    min-height: 50px;
  }
  @media (min-width: 1000px) {
    .cat-nova {
      justify-content: flex-end;
    }
    .cat-nova .btn {
      width: 280px;
    }
  }
  .add-line {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 4px 8px 60px;
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 14px;
  }
  .add-line .i {
    width: 18px;
    height: 18px;
  }
  /* Agora › Ordem dos cartões: the button at the end of Agora and the list in the sheet */
  .add-line.now-order {
    justify-content: center;
    padding: 14px 4px 18px;
    color: var(--rv-muted);
  }
  .now-cards {
    list-style: none;
    margin: 0;
    padding: 0 4px;
  }
  .now-cards .row {
    gap: 10px;
    padding: 8px 0;
  }
  .now-cards .tile {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .now-cards .row.off .label {
    color: var(--rv-muted);
  }
  .now-cards .icon-btn:disabled {
    opacity: 0.3;
  }
  /* Rotina da casa: the done ones folded */
  /* Pular: a routine skipped this time (not done): gray, the yellow skip mark in place of the check */
  .chore.done.skipped .chk.on {
    background: var(--rv-warn-soft);
    border-color: transparent;
    color: var(--rv-warn);
  }
  .chore.done.skipped .chore-tx b {
    color: var(--rv-muted);
    text-decoration: none;
  }
  .btn.kind-skip {
    width: 100%;
    margin-top: 8px;
  }
  /* 1.81.0: Pular e Amanhã lado a lado, do mesmo tamanho */
  .kind-later {
    display: grid;
    gap: 8px;
    margin-top: 8px;
  }
  .kind-later.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* 1.122.0: Pular, Hoje e Amanhã (num atrasado) */
  .kind-later.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .kind-later.three > .btn {
    padding-inline: 6px;
  }
  .kind-later > .btn {
    width: 100%;
    margin-top: 0;
    min-width: 0;
  }
  /* 1.180.0: o Pagar hoje e o Pagar amanhã da conta do GerencIA; o marcado cheio na cor do app (o mesmo toque tira). 1.230.0:
     e o Outro dia, embaixo deles no celular, na largura toda; numa janela larga, os três numa linha. O mês abre embaixo */
  .kind-later.pagar-em {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin: 0 0 14px;
  }
  .kind-later.pagar-em > :last-child {
    grid-column: 1 / -1;
  }
  @media (min-width: 560px) {
    .kind-later.pagar-em {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .kind-later.pagar-em > :last-child {
      grid-column: auto;
    }
  }
  .pagar-mes {
    margin: 0 0 14px;
  }
  .pagar-mes > .field-hint {
    margin-top: 8px;
  }
  .pagar-quando.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .kind-state.skipped .i {
    color: var(--rv-warn);
  }
  .add-line.done-fold {
    padding-left: 18px;
    color: var(--rv-muted);
  }
  .empty-line.all-done {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--rv-ok-ink);
    font-weight: 600;
  }
  .empty-line.all-done .i {
    width: 18px;
    height: 18px;
  }
  /* Modo férias in Recompensas: what is paused, with the plane */
  .empty-line.away-line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .empty-line.away-line .i {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 2px;
    color: var(--rv-accent-ink);
  }
  /* a day in a list: a calendar leaf (weekday, day), the date, how many */
  .day-head {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    margin-top: 10px;
    padding: 16px 4px 6px;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    text-align: left;
    border-top: 2px solid var(--rv-line);
  }
  .panel.agenda > .overline + .day-head,
  .panel.agenda > .day-head:first-child,
  .panel.agenda.lista > .ag-dia:first-child > .day-head {
    margin-top: 0;
    border-top: 0;
    padding-top: 10px;
  }
  /* 1.159.0 (o dono: "no modo lista em tela grande, quebra em 2 colunas, igual nos outros apps"); 1.160.0 (o dono: "as
     colunas organizar, da esquerda para direita Hoje, amanhã, etc."; "hoje | amanha / depois de amanha | depois de depois
     de amanha"): os dias da Lista numa grade de duas colunas, linha por linha, com a linha fina em pé no meio (o ::before,
     no meio do cartão: os dois lados com o mesmo respiro); na primeira linha, o dia sem a linha de cima; um dia só, na
     largura toda */
  @media (min-width: 1000px) {
    .panel.agenda.lista {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 28px;
      align-items: start;
    }
    .panel.agenda.lista:has(> .ag-dia:only-child) {
      grid-template-columns: minmax(0, 1fr);
    }
    .panel.agenda.lista:has(> .ag-dia:nth-child(2))::before {
      content: "";
      position: absolute;
      top: 14px;
      bottom: 14px;
      left: 50%;
      width: 1px;
      background: var(--rv-line);
    }
    .panel.agenda.lista > .ag-dia {
      min-width: 0;
    }
    .panel.agenda.lista > .ag-dia:nth-child(-n + 2) > .day-head {
      margin-top: 0;
      border-top: 0;
      padding-top: 10px;
    }
    /* 1.160.0 (o dono, com a lista do dia no Mês: "pode colocar em 2 colunas no modo mês também, igual do modo lista"):
       os compromissos do dia e, depois do «Rotinas, tarefas e lembretes», o resto, cada parte (.dia-grupo) numa grade de
       duas colunas, linha por linha, com a linha fina em pé no meio */
    .mes-linhas > .dia-grupo {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 28px;
    }
    .mes-linhas > .dia-grupo:has(> :nth-child(2))::before {
      content: "";
      position: absolute;
      top: 4px;
      bottom: 4px;
      left: 50%;
      width: 1px;
      background: var(--rv-line);
    }
    .mes-linhas > .dia-grupo > * {
      min-width: 0;
    }
  }
  .dh-cal {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: 42px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid var(--rv-line-strong);
    background: var(--rv-surface-2);
    text-align: center;
  }
  /* 1.211.0 (a skill padroes-tela: «Nunca maiúsculas espaçadas», a escala das letras): «seg», em 12px */
  .dh-cal small {
    font-family: var(--rv-body);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    padding: 2px 0 1px;
    background: var(--rv-accent-soft);
    color: color-mix(in srgb, var(--rv-accent-ink) 82%, var(--rv-text)); /* a letra pequena sobre o fundo clarinho: 4,5 ou mais nas 11 cores */
  }
  .dh-cal b {
    font-size: 19px;
    line-height: 1;
    padding: 4px 0 5px;
  }
  .day-head.today .dh-cal,
  .day-title.today .dh-cal {
    border-color: var(--rv-accent);
  }
  .day-head.today .dh-cal small,
  .day-title.today .dh-cal small {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .dh-label {
    flex: 1;
    min-width: 0;
  }
  .dh-count {
    font-family: var(--rv-body);
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
    background: var(--rv-surface-2);
    border-radius: 8px;
    padding: 2px 8px;
  }
  .day-head.today {
    color: var(--rv-accent-ink);
  }

  /* ---------- Agora ---------- */
  .hero-ev {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    width: 100%;
    text-align: left;
    padding: 16px 18px 16px;
    margin-bottom: 14px;
    border-radius: var(--rv-r-card);
    background: linear-gradient(135deg, var(--cs), transparent 140%), var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-left: 6px solid var(--c);
  }
  .hero-ev .overline {
    color: var(--ci);
    font-weight: 700;
  }
  .hero-ev.empty {
    border-left-color: var(--rv-line-strong);
  }
  .hero-ev.empty .overline {
    color: var(--rv-muted);
  }
  .hero-title {
    font-family: var(--rv-display);
    font-size: 25px;
    font-weight: 600;
    line-height: 1.1;
    margin-top: 2px;
    overflow-wrap: anywhere;
  }
  .hero-meta {
    font-size: 15px;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .hero-bar {
    align-self: stretch;
    height: 6px;
    border-radius: 6px;
    background: var(--rv-surface-2);
    margin-top: 10px;
    overflow: hidden;
  }
  .hero-bar i {
    display: block;
    height: 100%;
    border-radius: 6px;
    background: var(--c);
  }
  .hero-next {
    margin-top: 10px;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .hero-next b {
    font-family: var(--rv-display);
    font-weight: 600;
    color: var(--rv-text-2);
  }
  /* appointment ticket ("Agora" / "A seguir") */
  .hero-ev.ticket {
    position: relative;
    padding: 0;
    gap: 0;
    border: 1px solid var(--rv-line);
    border-left: 1px solid var(--rv-line);
    background: radial-gradient(120% 140% at 0% 0%, var(--cs) 0%, transparent 55%), var(--rv-surface);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.07);
    overflow: visible;
  }
  :host([dark]) .hero-ev.ticket {
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  }
  .tk-main {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 16px 16px 14px 14px;
  }
  .tk-clock {
    flex: none;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: var(--cs);
    display: grid;
    place-items: center;
  }
  .tk-clock svg {
    width: 80px;
    height: 80px;
    overflow: visible;
  }
  /* 1.221.0: em 320 px, o relógio menor: o «A seguir» quebrava em duas linhas ao lado do «em 1 h 56 min» */
  @media (max-width: 359px) {
    .tk-clock,
    .tk-clock svg {
      width: 64px;
      height: 64px;
    }
  }
  .tk-clock .dial {
    fill: var(--rv-surface);
  }
  .tk-clock .tick {
    stroke: var(--rv-faint);
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .tk-clock .tick.major {
    stroke: var(--rv-muted);
    stroke-width: 2.2;
  }
  .tk-clock .span {
    fill: none;
    stroke: var(--c);
    stroke-width: 6;
    stroke-linecap: round;
  }
  .tk-clock .span.faint {
    stroke: var(--cs);
    stroke-width: 6;
  }
  .tk-clock .hand {
    stroke: var(--rv-text);
    stroke-linecap: round;
  }
  .tk-clock .hand.hour {
    stroke-width: 4;
  }
  .tk-clock .hand.min {
    stroke-width: 2.6;
  }
  .tk-clock .pin {
    fill: var(--ci);
  }
  .tk-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tk-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .tk-top .overline {
    color: var(--ci);
    font-weight: 700;
  }
  .tk-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: none;
    font-size: 12px;
    font-weight: 600;
    padding: 3px 9px 3px 7px;
    border-radius: 999px;
    background: var(--c);
    color: var(--rv-on-accent);
    white-space: nowrap;
  }
  .tk-pill .i.sm {
    width: 13px;
    height: 13px;
  }
  .ticket .hero-title {
    margin-top: 2px;
  }
  .tk-when {
    font-size: 15px;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .tk-when b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .tk-cut {
    position: relative;
    display: block;
    align-self: stretch;
    height: 0;
    margin: 0 14px;
    border-top: 2px dashed var(--rv-line-strong);
  }
  .tk-cut::before,
  .tk-cut::after {
    content: "";
    position: absolute;
    top: -11px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--rv-bg);
    border: 1px solid var(--rv-line);
  }
  .tk-cut::before {
    left: -26px;
    clip-path: inset(0 0 0 50%);
  }
  .tk-cut::after {
    right: -26px;
    clip-path: inset(0 50% 0 0);
  }
  .tk-stub {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 18px 12px;
    font-size: 14px;
    color: var(--rv-muted);
    min-width: 0;
  }
  .tk-stub > span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-stub .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .tk-next b {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 16px;
    color: var(--rv-text-2);
    margin: 0 2px;
  }
  /* 1.93.0: A seguir with more than one appointment at the same time: one line each, with its color */
  .tk-list {
    display: flex;
    flex-direction: column;
    align-self: stretch;
    padding: 6px 8px 8px;
  }
  .tk-row {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    border-radius: 14px;
    text-align: left;
  }
  .tk-row:active {
    background: var(--cs);
  }
  .tk-row > .kind-ic .i {
    width: 18px;
    height: 18px;
  }
  .tk-row-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .tk-row-tx b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--rv-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-row-tx small {
    font-size: 14px;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }
  .hero-ev.ticket.empty .tk-main {
    padding-bottom: 16px;
  }
  .hero-ev.ticket.empty .tk-clock {
    background: var(--rv-surface-2);
  }

  /* the all-day ones, in the Hoje card under its title */
  .allday {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 2px 0 12px;
  }
  .ad-chip small {
    font-size: 13px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  .ad-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    max-width: 100%;
    padding: 6px 12px 6px 10px;
    border-radius: 10px;
    background: var(--cs);
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text);
  }
  /* 1.227.0: o nome comprido em mais linhas, em vez de cortado (o «até 27 dez» sumia em 320 px) */
  .ad-chip span:last-child {
    min-width: 0;
    overflow-wrap: anywhere;
    text-align: left;
  }
  .ad-chip .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .ad-chip.more > .i {
    width: 16px;
    height: 16px;
  }
  .ad-chip.more {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
    font-weight: 600;
  }

  /* ---------- Calendário ---------- */
  /* the top line (app name, Conversar, microphone) spans the whole width, like on the other screens */
  .cal-page > .head-row {
    margin-left: 2px;
  }
  .cal-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 2px 0 12px 2px;
  }
  .cal-mes-box {
    min-width: 0;
  }
  /* 1.161.0: o mês embaixo do título Calendário, menor */
  .cal-mes {
    font-family: var(--rv-display);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    margin: 0;
  }
  .cal-mes-box .cal-mes {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cal-nav {
    display: flex;
    align-items: center;
    margin-right: -8px;
  }
  .cal-nav > .hoje-btn {
    flex: none;
    height: 40px;
    min-height: 40px;
    padding: 0 14px;
    margin-right: 6px;
  }
  .cal-tools {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }
  .seg.compact {
    flex: 1;
  }
  .seg.compact button {
    font-size: 14px;
    gap: 5px;
    padding-left: 4px;
    padding-right: 4px;
  }
  .seg.compact .i {
    width: 16px;
    height: 16px;
  }
  /* 1.215.0 (o dono, com o print do Calendário: "Faltou ícone nos botões"): no celular, as cinco abas com o ícone em cima
     do nome (cabem as cinco na largura toda, agora que o Hoje subiu para a linha do mês) */
  .month {
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-radius: var(--rv-r-card);
    padding: 10px 8px 8px;
    margin-bottom: 14px;
    touch-action: pan-y;
  }
  .wd {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr)); /* 1.222.0: em 320 px a última coluna saía do cartão */
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--rv-muted);
    padding-bottom: 6px;
  }
  .cells {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 2px;
  }
  .cell {
    position: relative;
    height: 50px;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 3px;
    padding-top: 6px;
  }
  .cell .num {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .cell.out .num {
    color: var(--rv-muted);
    font-weight: 500;
  }
  /* 1.190.0: o feriado nacional, o número em vermelho como nas folhinhas */
  .cell.fer:not(.sel):not(.today) .num,
  .ws-day.fer:not(.sel) b {
    color: var(--rv-late);
  }
  .fer-linha {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 2px 4px 10px;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-late);
  }
  .fer-linha svg {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .dh-fer {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-late);
  }
  .dh-fer svg {
    width: 14px;
    height: 14px;
  }
  .cell.today .num {
    color: var(--rv-accent-ink);
    box-shadow: inset 0 0 0 2px var(--rv-accent);
  }
  .cell.sel .num {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* Mês: everything done that day (green), something left behind (red) */
  .cell.all-done:not(.sel) .num {
    color: var(--rv-ok-ink);
    background: var(--rv-ok-soft);
  }
  .cell.left:not(.sel) .num {
    color: var(--rv-late);
    background: var(--rv-late-soft);
  }
  /* 1.221.0: os dias do outro mês, sem o círculo (com 60% de força, o número dava 2,7) */
  .cell.out.all-done:not(.sel) .num,
  .cell.out.left:not(.sel) .num {
    background: none;
  }
  .cell .dots {
    display: flex;
    gap: 3px;
    align-items: center;
    height: 6px;
  }
  .cell .dots i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .cell .dots b {
    font-size: 12px;
    line-height: 6px;
    color: var(--rv-muted);
  }
  .cell.out .dots i {
    opacity: 0.5;
  }
  .cell:active {
    background: var(--rv-surface-2);
  }
  .day-title {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 4px 6px;
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
  }
  /* the day of Mês: the same calendar leaf as the days of Lista */
  .day-title .dt-label {
    flex: 1;
    min-width: 0;
  }
  .day-title .text-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: var(--rv-body);
  }
  .day-title .text-btn .i {
    width: 17px;
    height: 17px;
  }

  /* week strip and hour grid */
  .week-strip {
    display: grid;
    grid-template-columns: 34px repeat(var(--n, 7), 1fr);
    gap: 2px;
    margin-bottom: 6px;
  }
  .week-strip::before {
    content: "";
  }
  .week-strip.day-strip {
    grid-template-columns: repeat(7, 1fr);
  }
  .week-strip.day-strip::before {
    display: none;
  }
  .ws-day {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4px 0 6px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
    text-transform: lowercase;
  }
  .ws-day b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    color: var(--rv-text);
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-variant-numeric: tabular-nums;
  }
  .ws-day.today b {
    color: var(--rv-accent-ink);
    box-shadow: inset 0 0 0 2px var(--rv-accent);
  }
  .ws-day.sel b {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* everything done that day (green), something left behind (red), as in the Mês */
  .ws-day.all-done:not(.sel) b {
    color: var(--rv-ok-ink);
    background: var(--rv-ok-soft);
  }
  .ws-day.left:not(.sel) b {
    color: var(--rv-late);
    background: var(--rv-late-soft);
  }
  /* Semana / Dia › Qualquer hora: a counter per day (done/total), the list opens from it */
  .tgrid-any {
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    align-items: center;
    padding: 2px 0 6px;
  }
  .tg-label.any-ic {
    display: grid;
    place-items: center;
    padding-top: 0;
  }
  .tg-label.any-ic .i {
    width: 17px;
    height: 17px;
  }
  .tg-any {
    justify-self: center;
    min-width: 0;
    max-width: 100%;
    padding: 3px 6px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
    white-space: nowrap;
  }
  /* all done that day: green */
  .tg-any.all {
    color: var(--rv-ok-ink);
    background: var(--rv-ok-soft);
  }
  .any-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin: 0 0 8px;
    padding: 11px 14px;
    border-radius: 14px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 15px;
    text-align: left;
  }
  .any-bar span {
    flex: 1;
  }
  .any-bar b {
    font-variant-numeric: tabular-nums;
  }
  .any-bar .i {
    width: 18px;
    height: 18px;
  }
  .any-bar.all {
    background: var(--rv-ok-soft);
    color: var(--rv-ok-ink);
  }
  .any-list .chore .chk.ro {
    display: grid;
    place-items: center;
    border: 0;
    background: var(--cs);
    color: var(--ci);
  }
  .any-list .chore .chk.ro .i {
    width: 15px;
    height: 15px;
  }
  .tgrid-allday {
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    align-items: start;
    padding: 4px 0 6px;
    border-bottom: 1px solid var(--rv-line);
  }
  .tg-label {
    font-size: 12px;
    line-height: 1.1;
    color: var(--rv-muted);
    padding-top: 3px;
  }
  .tg-adcol {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .tg-ad {
    font-size: 12px;
    font-weight: 600;
    line-height: 1.25;
    padding: 2px 5px;
    border-radius: 6px;
    background: var(--cs);
    color: var(--rv-text);
    border-left: 3px solid var(--c);
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tg-admore {
    font-size: 12px;
    color: var(--rv-muted);
    padding-left: 4px;
  }
  .tgrid-scroll {
    max-height: calc(100vh - 330px);
    min-height: 360px;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 0 0 16px 16px;
  }
  .tgrid {
    position: relative;
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    height: calc(24 * var(--hh));
    background-image: repeating-linear-gradient(to bottom, var(--rv-line) 0 1px, transparent 1px var(--hh));
    background-position: 34px 0;
    background-size: calc(100% - 34px) 100%;
    background-repeat: no-repeat;
  }
  .tg-hours {
    position: relative;
  }
  .tg-hours span {
    position: absolute;
    right: 4px;
    transform: translateY(-50%);
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
  }
  .tg-col {
    position: relative;
    min-width: 0;
  }
  .tg-col.today {
    background: var(--rv-accent-faint);
    border-radius: 6px;
  }
  .tg-ev {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    overflow: hidden;
    padding: 3px 0;
    container-type: inline-size;
    border-radius: 7px;
    background: var(--cs);
    border-left: 3px solid var(--c);
    color: var(--rv-text);
    text-align: left;
    box-shadow: 0 0 0 1px var(--rv-bg);
    background-color: var(--rv-surface);
    background-image: linear-gradient(var(--cs), var(--cs));
  }
  /* 1.221.0 (CR-T18): o nome nas linhas inteiras que cabem (linhasDoBloco, no events.js), e a hora embaixo, nunca por cima */
  .tg-ev b {
    flex: none;
    margin: 0 5px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: var(--ln, 1);
    -webkit-box-orient: vertical;
    overflow-wrap: break-word;
  }
  .tg-ev.uma b {
    display: block;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  /* a medicine dose: pill icon, dashed border all around and stripes, so it doesn't look like an event */
  .tg-ev.med {
    border: 1.5px dashed var(--c);
    border-radius: 10px;
    background-image: repeating-linear-gradient(135deg, var(--cs) 0 6px, transparent 6px 11px), linear-gradient(var(--cs), var(--cs));
  }
  .tg-ev.med b .i {
    display: inline-block;
    width: 12px;
    height: 12px;
    margin-right: 3px;
    vertical-align: -2px;
    color: var(--ci);
  }
  /* taken: solid green (the color comes from the element), no stripes */
  .tg-ev.med.done {
    border-style: solid;
    background-image: linear-gradient(var(--cs), var(--cs));
  }
  .tg-ev small {
    flex: none;
    margin: 0 5px;
    font-size: 12px;
    line-height: 1.1;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* num bloco estreito (vários lado a lado, a Semana no celular), só o nome, em todas as linhas que cabem: a altura já diz a
     hora; o ícone do remédio fica, menor (o dono: "Botões devem ter ícone"), com o nome ao lado, sem quebrar depois dele */
  @container (max-width: 52px) {
    .tg-ev b,
    .tg-ev.uma b {
      display: block;
      max-height: calc(var(--ls, 1) * 14.4px);
      margin: 0 2px;
      white-space: normal;
      overflow-wrap: normal; /* 1.222.0: só entre as palavras; a que não cabe termina com «…» */
      text-overflow: ellipsis;
    }
    .tg-ev small {
      display: none;
    }
    .tg-ev.med b {
      word-break: break-all;
    }
    .tg-ev.med b .i {
      width: 10px;
      height: 10px;
      margin-right: 2px;
      vertical-align: -1px;
    }
  }
  /* mais estreito ainda, da dose só o desenho */
  @container (max-width: 26px) {
    .tg-ev.med b {
      font-size: 0;
      text-align: center;
    }
    .tg-ev.med b .i {
      margin: 0;
    }
  }
  .tg-now {
    position: absolute;
    left: -2px;
    right: 0;
    height: 2px;
    background: var(--rv-late);
    border-radius: 2px;
    z-index: 2;
    pointer-events: none;
  }
  .tg-now::before {
    content: "";
    position: absolute;
    left: -4px;
    top: -4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--rv-late);
  }

  /* ---------- Agendas ---------- */
  .cal-row.off .tile,
  .cal-row.off .label {
    opacity: 0.5;
  }

  /* ---------- event sheet ---------- */
  /* o alto da ficha: o mesmo das outras janelas (.sheet-head), com o pontinho do calendário antes do nome dele */
  .ev-swatch {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 6px;
    border-radius: 50%;
    background: var(--c);
  }
  .ev-head-text {
    flex: 1;
    min-width: 0;
  }
  .ev-head-text h3 {
    font-size: 22px;
    font-weight: 600;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .ev-cal {
    margin: 4px 0 0;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .ev-cal b {
    color: var(--ci);
    font-weight: 600;
  }
  .ev-cal b.atrasada {
    color: var(--rv-late);
  }
  .ev-facts {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }
  /* 1.202.0: as informações na seção Detalhes (fecha como os outros campos da janela) */
  .ev-info > .ev-facts {
    margin-bottom: 0;
  }
  /* 1.202.0 (o dono, com o Quem fez? da janela: "espaçamentos fora de padrão aqui, padronizar"): os botões da janela (Feito,
     Quem fez?, Pular, Amanhã) e os do pé com o mesmo vão de 10 px entre as linhas, como entre as pessoas do Quem fez */
  .ev-acts {
    display: grid;
    gap: 10px;
    margin-bottom: 10px;
  }
  .ev-acts:empty {
    display: none;
  }
  .ev-acts > .field.who-act,
  .ev-acts > .btn.kind-act,
  .ev-acts > .btn.lembrar,
  .ev-acts > .btn.kind-skip,
  .ev-acts > .btn.ev-done-btn,
  .ev-acts > .kind-later,
  .ev-acts > .kind-state {
    margin: 0;
  }
  .ev-acts + .sheet-actions,
  .ev-acts + .sheet-note {
    margin-top: 0;
  }
  /* 1.229.0: o pé preso a 10 px dos botões de cima, sem cobrir a borda deles */
  .ev-acts + .sheet-actions {
    --pe-alto: -9px;
  }
  /* 1.206.4: alinha a divisão entre Duplicar e Editar exatamente com a divisão entre os dois botões de cima (Tomou/Pular ou Pular/Amanhã) */
  .ev-acts > .kind-later {
    gap: 10px;
  }
  @media (min-width: 520px) {
    .ev-acts:is(.sc-linha, :has(> .kind-later.two:last-child), :has(> .kind-later.two + .lembrar)) + .sheet-actions:has(> .btn.lixeira):has(> .btn:nth-child(3):last-child) {
      display: grid;
      grid-template-columns: 50px calc(50% - 65px) 1fr;
    }
  }
  /* 1.202.0 (o dono: "o volta 1 dia depois de feita ali pode ficar do lado do botão em telas grandes"; "em telas grandes ali
     para configurar um horário específico deixa na mesma linha"; "mesma coisa aqui em telas grandes para deixar o a cada x
     dias na mesma linha"; e no Por quanto tempo, o Por N dias e o Até uma data): na tela grande, as escolhas à esquerda e o
     número, os horários ou a data à direita, na mesma linha; no celular, um embaixo do outro, como antes */
  .chip-row.com-baixo {
    margin-bottom: 10px;
  }
  /* 1.202.1 (o dono, com o print do Horário: "campos de hora ali estão desalinhados"): pelo pé, não pelo meio. O
     .chip-row.dur tem 10 px de margem em cima e o horário não: centrados, os botões ficavam 5 px abaixo das horas. E,
     com as escolhas em duas linhas (a Frequência), o número fica na linha do A cada…, a de baixo */
  @media (min-width: 1000px) {
    .sheet .field:has(> :is(.seg, .chip-row) + :is(.time-row:not(.outro-row), .times, .dp-until)) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: end;
      column-gap: 14px;
    }
    .sheet .field:has(> :is(.seg, .chip-row) + :is(.time-row:not(.outro-row), .times, .dp-until)) > * {
      grid-column: 1 / -1;
    }
    .sheet .field:has(> :is(.seg, .chip-row) + :is(.time-row:not(.outro-row), .times, .dp-until)) > :is(.seg, .chip-row):has(+ :is(.time-row, .times, .dp-until)) {
      grid-column: 1;
      grid-row: 2;
      margin-bottom: 0;
    }
    .sheet .field:has(> :is(.seg, .chip-row) + :is(.time-row:not(.outro-row), .times, .dp-until)) > :is(.seg, .chip-row) + :is(.time-row, .times, .dp-until) {
      grid-column: 2;
      grid-row: 2;
      margin: 0;
    }
    .sheet .field > .dp-until {
      min-width: 260px;
    }
  }
  /* 1.202.2 (o dono: "A data e o por cabem na mesma linha ali"): no remédio, as três escolhas do Por quanto tempo em duas
     colunas deixam um lugar vazio ao lado do Até uma data; o Por N dias e a data vão para lá, em vez de numa linha só deles.
     O calendário aberto da data ocupa a largura toda, embaixo */
  @media (min-width: 360px) and (max-width: 999.98px) {
    .sheet .field:has(> .chip-row.dur-op[data-n="3"]) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .sheet .field:has(> .chip-row.dur-op[data-n="3"]) > * {
      grid-column: 1 / -1;
    }
    .sheet .field > .chip-row.dur-op[data-n="3"] {
      display: contents;
    }
    .sheet .field > .chip-row.dur-op[data-n="3"] > .pick {
      grid-column: auto;
    }
    .sheet .field > .chip-row.dur-op[data-n="3"] + :is(.time-row, .dp-until) {
      grid-column: 2;
      margin: 0;
      min-width: 0;
    }
    .sheet .field > .chip-row.dur-op[data-n="3"] + .time-row {
      flex-wrap: nowrap;
      justify-content: center;
      align-items: center;
    }
    .sheet .field > .chip-row.dur-op[data-n="3"] + .dp-until:has(> .cal) {
      grid-column: 1 / -1;
    }
  }
  .fact {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 16px;
    line-height: 1.4;
    color: var(--rv-text);
    text-decoration: none;
  }
  .fact > .i {
    color: var(--rv-muted);
    margin-top: 0;
  }
  .fact.link span {
    color: var(--rv-accent-ink);
    font-weight: 500;
  }
  .fact .i.sm {
    width: 16px;
    height: 16px;
    margin-top: 3px;
    color: var(--rv-accent-ink);
  }
  .fact.notes span {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--rv-text-2);
    font-size: 15px;
  }
  .fact.notes a {
    color: var(--rv-accent-ink);
  }
  .sheet-note .i {
    display: inline-block;
    width: 15px;
    height: 15px;
    vertical-align: -2px;
  }

  /* ---------- event form ---------- */
  .flabel-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .flabel-row .flabel {
    font-size: 14px;
    font-weight: 500;
  }
  .mini-switch {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  /* 1.77.0: a text of one line that can be long (a title, a demérito, a prize, a place) shows all of it, growing with
     the text (and the corner makes it bigger, textareas.js) */
  .field textarea.grow,
  textarea.rv-title {
    field-sizing: content;
    min-height: 50px;
    max-height: 40vh;
  }
  textarea.rv-title {
    min-height: 0;
    resize: none;
    line-height: 1.35;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .ev-title-input {
    font-size: 18px !important;
    font-weight: 600;
    resize: none;
  }
  .field .time-row {
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .chip-row.dur {
    margin-top: 10px;
  }
  .chip-row.dur .pick {
    padding-left: 12px;
    padding-right: 12px;
  }

  /* ---------- import review ---------- */
  .rv-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .rv-card {
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 16px;
    padding: 10px 10px 8px 12px;
  }
  /* 1.221.0: o que não vai esmaece; a linha de baixo, não (é onde diz que já está no calendário) */
  .rv-card.off .rv-title,
  .rv-card.off .rv-when {
    opacity: 0.5;
  }
  .rv-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rv-title {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    font-size: 16px;
    font-weight: 600;
    padding: 6px 0;
  }
  .rv-when {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin: 6px 0 2px 44px;
  }
  .rv-times {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  /* o Dia todo ao lado da data: a mesma altura e o mesmo canto do campo pequeno (.pickf.sm) */
  .rv-when .pick {
    min-height: 36px;
    padding: 4px 10px;
    border-radius: 10px;
  }
  .rv-meta {
    margin: 4px 0 0 44px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .rv-card .imp-error {
    margin: 8px 0 0;
  }
  .help-card {
    border: 1px solid var(--rv-line);
    background: var(--rv-surface-2);
    border-radius: 16px;
    padding: 12px 14px;
    margin-bottom: 10px;
  }
  .help-card > b {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }
  .help-card > b .i {
    width: 19px;
    height: 19px;
    color: var(--rv-accent-ink);
  }
  .help-card p {
    margin: 6px 0 4px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--rv-text-2);
  }
  .help-card .text-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    text-decoration: none;
  }
  .help-card .text-btn .i {
    width: 15px;
    height: 15px;
  }
  .imp-opt.danger .imp-ic {
    color: var(--rv-late);
  }
  .imp-opt.danger b {
    color: var(--rv-late);
  }

  /* ---------- modelos: remédios, contas, rotina, manutenção ---------- */
  :host {
    --rv-ok: #1f9d63;
    --rv-ok-ink: #167547; /* 1.221.0: o verde das letras, 4,5:1 também sobre o --rv-ok-soft (o #1f9d63 dava 2,9) */
    --rv-ok-soft: rgba(31, 157, 99, 0.13);
    --rv-warn: #9a5d00;
    --rv-warn-soft: rgba(232, 163, 23, 0.16);
  }
  :host([dark]) {
    --rv-ok: #4fd18f;
    --rv-ok-ink: #4fd18f;
    --rv-ok-soft: rgba(79, 209, 143, 0.15);
    --rv-warn: #ffbe4d;
    --rv-warn-soft: rgba(255, 190, 77, 0.15);
  }
  .model-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    margin: 0 0 16px;
  }
  .model-field > .model-strip {
    margin: 0;
  }
  .model {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    min-height: 42px;
    padding: 6px 6px;
    border-radius: var(--rv-r-ctl);
    border: 1.5px solid var(--rv-line-strong);
    font-size: 13.5px;
    font-weight: 600;
    color: var(--rv-text-2);
  }
  .model > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .model .i {
    width: 18px;
    height: 18px;
    flex: none;
  }
  .model.on {
    background: var(--rv-accent-soft);
    border-color: var(--rv-accent);
    color: var(--rv-accent-ink);
  }

  .ring2 {
    position: relative;
    width: 44px;
    height: 44px;
    flex: none;
    display: inline-grid;
    place-items: center;
    color: var(--rv-accent-ink);
  }
  .ring2 svg.rg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }
  .ring2 circle {
    fill: none;
    stroke-width: 3.6;
  }
  .ring2 .r-bg {
    stroke: var(--rv-line);
  }
  .ring2 .r-fg {
    stroke: var(--rv-accent);
    stroke-linecap: round;
  }
  .ring2 b {
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 700;
    color: var(--rv-text);
    font-variant-numeric: tabular-nums;
  }
  .ring2 b.longo {
    font-size: 10px;
    letter-spacing: -0.2px;
  }
  .ring2 .i {
    width: 18px;
    height: 18px;
  }
  .ring2.ok .r-fg {
    stroke: var(--rv-ok);
  }
  .ring2.ok {
    color: var(--rv-ok-ink);
  }
  .ring2.warn .r-fg {
    stroke: var(--rv-warn);
  }
  .ring2.warn {
    color: var(--rv-warn);
  }
  .ring2.bad .r-fg {
    stroke: var(--rv-late);
  }
  .ring2.bad {
    color: var(--rv-late);
  }

  /* a pet: the paw in place of the initial */
  .avatar .i {
    width: 58%;
    height: 58%;
  }
  /* 1.178.0: a janela Nova pessoa ou pet (era o .person-add, direto na tela) */
  .seg.pessoa-tipo button {
    gap: 6px;
  }
  .seg.pessoa-tipo .i {
    width: 16px;
    height: 16px;
  }
  .avatar {
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    display: inline-grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 14px;
  }
  .avatar.sm {
    width: 22px;
    height: 22px;
    font-size: 12px;
    margin-left: -4px;
  }
  .pick.on .avatar.sm {
    background: rgba(255, 255, 255, 0.4);
    color: inherit;
  }
  /* 1.213.0 (o dono: "também termos cores para as pessoas e pets e os botões se entenderem nessas cores em todos os apps"):
     a pessoa ou o pet com a cor de Mais › Família. O botão é o .pick.list (marcado, o fundo tingido e a borda na cor), e o
     avatar fica na cor dela, no lugar do pontinho; o avatar da linha de Mais › Família e dos Remédios de hoje também */
  .pick.list .avatar.sm,
  .pick.list.on .avatar.sm,
  .avatar.pc {
    background: var(--cs, var(--rv-accent-soft));
    color: color-mix(in srgb, var(--ci, var(--rv-accent-ink)) 85%, var(--rv-text)); /* 1.227.0: a letra se lê sobre o fundo clarinho da cor (era 4,4 no escuro) */
  }
  /* 1.221.0: no botão marcado (tingido), o fundo da letra por cima do cartão, para ela se ler */
  .pick.list.on .avatar.sm {
    background: linear-gradient(var(--cs, var(--rv-accent-soft)), var(--cs, var(--rv-accent-soft))), var(--rv-surface);
  }

  /* Remédios de hoje: the critical card */
  .panel.meds {
    padding: 0 0 4px;
    overflow: hidden;
    border-width: 1.5px;
  }
  .panel.meds.alert {
    border-color: var(--rv-late);
    box-shadow: 0 0 0 4px var(--rv-late-soft);
  }
  .meds-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 12px;
  }
  /* 1.215.0: o quadrado do PADROES.md e dos outros cartões, 38 px, cantos 11 (antes, 42 e 14) */
  .meds-ic {
    width: 38px;
    height: 38px;
    flex: none;
    border-radius: 11px;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .panel.meds.alert .meds-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .panel.meds.all .meds-ic {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .meds-tt {
    flex: 1;
    min-width: 0;
  }
  .meds-tt b {
    display: block;
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    line-height: 1.15;
  }
  /* 1.221.0: em 320 px, a letra da contagem, e não a do título, que ficava espremido em cima dela */
  @media (max-width: 359px) {
    .meds-tt b {
      font-family: inherit;
      font-size: 15px;
      font-weight: 400;
      line-height: 1.3;
      color: var(--rv-muted);
    }
  }
  .meds-alert {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin: 0 12px 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--rv-late);
    color: #fff;
    font-size: 15px;
    line-height: 1.35;
  }
  :host([dark]) .meds-alert {
    color: #1a0806;
  }
  .meds-alert .i {
    flex: none;
    width: 20px;
    height: 20px;
    margin-top: 1px;
  }
  .meds-who {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px 2px;
    font-size: 15px;
  }
  .meds-who small {
    color: var(--rv-muted);
    font-size: 13px;
  }
  /* 1.159.0: o que foi tomado, embaixo do Tomados (n) (até a 1.158.0, «Ana tomou todos» em cima dele) */
  .meds-tomados {
    padding: 0 0 4px;
  }
  .who-bell {
    margin-left: auto;
    color: var(--rv-muted);
  }
  .who-bell .i {
    width: 16px;
    height: 16px;
  }
  .dose {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px 4px 8px;
    margin: 2px 8px;
    border-radius: 14px;
  }
  .dose.agora {
    background: var(--rv-accent-faint);
  }
  .dose.atrasado {
    background: var(--rv-late-soft);
  }
  .dose-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    text-align: left;
  }
  .dose-time {
    width: 48px;
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .dose.atrasado .dose-time,
  .dose.atrasado .dose-tx small {
    color: var(--rv-late-ink, var(--rv-late));
  }
  .dose-tx {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .dose-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .dose-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
    line-height: 1.3;
  }
  .dose.tomado .dose-tx b {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: var(--rv-faint);
  }
  .dose.tomado .dose-time,
  .dose.pulado .dose-time {
    color: var(--rv-muted);
  }
  /* Pular: a dose skipped on purpose: gray, the yellow skip mark in place of the check */
  .dose.pulado .dose-tx b {
    color: var(--rv-muted);
  }
  .dose-done.skipped,
  :host([dark]) .dose-done.skipped {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .dose-btn {
    flex: none;
    min-width: 84px;
    min-height: 40px;
    padding: 0 14px;
    border-radius: 13px;
    font-weight: 700;
    font-size: 15px;
    border: 1.5px solid var(--rv-line-strong);
    color: var(--rv-text-2);
    transition: transform 0.12s;
  }
  .dose-btn:active {
    transform: scale(0.95);
  }
  /* a auditoria UX de 9/12 (o PADROES.md, «A cor só no que importa»): num cartão, um botão só cheio, o verde da ação
     principal, no primeiro de agora ou atrasado; os seguintes ficam com o contorno. O vermelho é só do Apagar (o atraso
     já aparece na hora e no texto da linha). */
  .dose-btn.agora,
  .dose-btn.atrasado {
    background: var(--acao, #1a7f37);
    border-color: var(--acao, #1a7f37);
    color: #fff;
  }
  :is(.dose, .bill, .maint, .pn-line):has(.dose-btn:is(.agora, .atrasado))
    ~ :is(.dose, .bill, .maint, .pn-line)
    .dose-btn:is(.agora, .atrasado) {
    background: transparent;
    border-color: var(--rv-line-strong);
    color: var(--rv-text-2);
  }
  .dose-btn.later {
    min-width: 0;
  }
  .dose-done {
    flex: none;
    width: 40px;
    height: 40px;
    margin: 0 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-ok);
    color: #fff;
  }
  :host([dark]) .dose-done {
    color: #06210f;
  }
  .dose-done .i {
    width: 20px;
    height: 20px;
    stroke-width: 3;
  }
  .panel-foot {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin-top: 6px;
    padding: 11px 16px 10px;
    border-top: 1px solid var(--rv-line);
    color: var(--rv-muted);
    font-size: 13.5px;
    text-align: left;
    line-height: 1.35;
  }
  .panel-foot > span {
    flex: 1;
  }
  .panel-foot .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .panel-foot.warn {
    color: var(--rv-warn);
  }

  /* Contas a pagar */
  .panel.bills {
    padding: 0 0 4px;
    overflow: hidden;
  }
  .panel.bills.alert {
    border-color: var(--rv-late);
  }
  .bills-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 14px 16px 6px;
  }
  .bills-sum {
    text-align: right;
    line-height: 1.1;
  }
  .bills-sum b {
    display: block;
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .bills-sum small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .panel.bills.alert .bills-sum small {
    color: var(--rv-late);
    font-weight: 600;
  }
  .bill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 12px 2px 8px;
    margin: 2px 8px;
    border-radius: 14px;
  }
  .bill.late {
    background: var(--rv-late-soft);
  }
  .bill.today {
    background: var(--rv-warn-soft);
  }
  .bill-cod {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 2px 16px 12px;
  }
  .ficha-cod {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 18px 0 8px;
  }
  .bill-cod > .btn,
  .ficha-cod > .btn {
    width: 100%;
  }
  .cod-aviso {
    margin: 0;
    color: var(--rv-late);
    font-size: 13px;
    line-height: 1.45;
  }
  .bill-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 0;
    text-align: left;
  }
  .bill-due {
    width: 42px;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 3px 0;
    border-radius: 10px;
    background: var(--rv-surface-2);
    line-height: 1.05;
  }
  .bill-due b {
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 700;
  }
  .bill-due small {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--rv-muted);
  }
  .bill.late .bill-due {
    background: var(--rv-late);
    color: #fff;
  }
  /* no escuro, o vermelho é claro (#ff6b5e): o dia e o mês em escuro, como no aviso dos remédios */
  :host([dark]) .bill.late .bill-due {
    color: #1a0806;
  }
  .bill.late .bill-due small {
    color: inherit;
    opacity: 0.85;
  }
  .bill-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .bill-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .bill-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
    line-height: 1.35;
  }
  .bill.late .bill-tx small {
    color: var(--rv-late);
  }
  .bill-val {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 15px;
    color: var(--rv-text);
    font-variant-numeric: tabular-nums;
  }
  .bill.paid .bill-tx b,
  .bill.paid .bill-val {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-color: var(--rv-faint);
  }
  .bill .dose-btn {
    min-width: 76px;
  }
  .bill .dose-done {
    margin: 0 18px;
  }
  .panel-foot.plain {
    margin-top: 4px;
  }
  /* Avisos do GerencIA (1.79.0): as linhas das contas, com o ícone no lugar do dia (um card à parte: .panel.bills é só o
     das contas) */
  .panel.gavisos,
  .panel.diarista,
  .panel.noites {
    padding: 0 0 4px;
    overflow: hidden;
  }
  /* 1.232.0: A noite, uma linha por pessoa, com a letra dela no lugar do ícone */
  .panel.noites .bill {
    width: calc(100% - 16px);
    text-align: left;
  }
  /* 1.232.0: os Remédios acabando, no cartão dos remédios: os botões ao lado do nome quando cabem; sem lugar (o celular, meia tela
     no computador), numa linha só deles, na largura do cartão */
  .bill.acaba {
    flex-wrap: wrap;
    row-gap: 1px;
    padding-bottom: 6px;
  }
  .bill.acaba > .bill-main {
    flex: 999 1 240px;
  }
  .acaba-bts {
    display: grid;
    flex: 1 1 308px;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: 8px;
  }
  .acaba-bts:has(> :only-child) {
    flex-basis: 150px;
  }
  .bill .acaba-bts > .dose-btn {
    min-width: 0;
  }
  .na-lista.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .opt-rows .num-input {
    flex: none;
    min-height: 50px;
  }
  /* 1.242.0: o dia da diarista: os dois botões na largura do cartão, lado a lado quando cabem; as opções como as da noite */
  .di-acoes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    margin: 12px 16px 14px;
  }
  .empty-line.di-frase {
    margin: 8px 16px 0;
  }
  .sub-box.di-op > .row {
    padding: 0;
  }
  .sub-box.di-op,
  .sub-box.sono-de {
    display: grid;
    gap: 18px;
  }
  .sub-box.di-op > .field,
  .sub-box.sono-de > .field {
    margin: 0;
  }
  a.bill.gav {
    color: inherit;
    text-decoration: none;
  }
  .bill.gav {
    gap: 10px;
    padding-top: 7px;
    padding-bottom: 7px;
  }
  .gav-ic {
    height: 42px;
    justify-content: center;
    color: #b58200;
    background: rgba(242, 193, 78, 0.22);
  }
  :host([dark]) .gav-ic {
    color: #f2c14e;
  }
  .gav-ic .i {
    width: 20px;
    height: 20px;
  }
  .bill.gav.alerta .gav-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .gav-n {
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 17px;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .gav-n.late {
    color: var(--rv-late);
  }
  .gav-n small {
    display: block;
    font-family: var(--rv-font, inherit);
    font-size: 12px;
    font-weight: 400;
    color: var(--rv-muted);
  }
  .gav-chev {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }

  /* Rotina e manutenção */
  .panel.chores {
    padding: 0 0 4px;
  }
  .chores-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 14px 16px 4px;
  }
  .chores-head.sub {
    border-top: 1px solid var(--rv-line);
    margin-top: 6px;
  }
  .chores-head small {
    color: var(--rv-muted);
    font-size: 13px;
  }
  .chore {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 16px;
  }
  .chk {
    width: 30px;
    height: 30px;
    flex: none;
    border-radius: 50%;
    border: 2px solid var(--rv-line-strong);
    display: grid;
    place-items: center;
  }
  .chk.on {
    background: var(--rv-ok);
    border-color: var(--rv-ok);
    color: #fff;
  }
  .chk .i {
    width: 17px;
    height: 17px;
    stroke-width: 3;
  }
  /* 1.221.0 (o PADROES.md: 44 px nos botões redondos do alto; o erro no dedo dava o ponto para a pessoa errada): a área do
     toque dos pequenos tem 44 px, uma caixa invisível em volta; o desenho é o mesmo (e, entre os de quem fez, uma acaba
     onde a outra começa: 38 px e 6 de vão) */
  button.chk,
  .qw-btn,
  .dose-done,
  .hist-gift,
  .ext-row .icon-btn.mini {
    position: relative;
  }
  button.chk::before,
  .qw-btn::before,
  .dose-done::before,
  .hist-gift::before,
  .ext-row .icon-btn.mini::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
  }
  /* Feito em parte (1.91.0): the circle filled as much as was done */
  .chk.part {
    border-color: var(--rv-ok);
    background: conic-gradient(var(--rv-ok) var(--f), transparent 0);
  }
  .part-pick {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 2px 16px 8px;
  }
  /* a auditoria UX de 9/12 (o PADROES.md, «Escolhas em botões» e «Uma altura só»): 50 px, com a borda e os cantos dos
     botões, e a marcada cheia na cor do app (era a pílula de 36 px) */
  .part-opt {
    min-height: 50px;
    border-radius: 12px;
    border: 1px solid var(--rv-line-strong);
    background: transparent;
    color: var(--rv-text);
    font: 600 13px/1 var(--rv-body, inherit);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 0 6px;
    white-space: nowrap;
  }
  .part-opt.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .part-opt .pie {
    width: 14px;
    height: 14px;
    flex: none;
    border-radius: 50%;
    background: conic-gradient(currentColor var(--f), transparent 0);
    box-shadow: inset 0 0 0 1.5px currentColor;
  }
  .chore-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 7px 0;
    text-align: left;
  }
  /* 1.221.0: com os botões de quem fez, o nome com pelo menos 140 px, ou eles descem (o .ev-line) */
  .chore:has(> .qwho),
  .maint:has(> .qwho) {
    flex-wrap: wrap;
    align-content: center;
    row-gap: 2px;
  }
  .chore:has(> .qwho) > .chore-tx {
    flex-basis: 140px;
  }
  .maint:has(> .qwho) > .maint-main {
    flex-basis: 196px;
  }
  .chore > .qwho,
  .maint > .qwho {
    padding: 4px 0;
  }
  .chore-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .chore-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  /* 1.99.2: late or due today, in a tag as in the ResolvIA */
  .due-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 1px 7px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
    vertical-align: 1px;
  }
  .due-tag .i {
    width: 13px;
    height: 13px;
  }
  .due-tag.today {
    background: var(--rv-today-soft);
    color: var(--rv-today);
  }
  .due-tag.late {
    background: color-mix(in srgb, var(--rv-late) 12%, transparent);
    color: var(--rv-late);
  }
  :host([dark]) .due-tag.late {
    color: color-mix(in srgb, var(--rv-late) 85%, #fff);
  }
  .chore.done .chore-tx b {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-color: var(--rv-faint);
  }
  .maint {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 12px 2px 10px;
    margin: 2px 6px;
    border-radius: 14px;
  }
  .maint.vencida {
    background: var(--rv-late-soft);
  }
  .maint-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 0;
    text-align: left;
  }
  .maint-tx {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .maint-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .maint-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .maint.vencida .maint-tx small {
    color: var(--rv-late);
  }
  .maint .dose-btn {
    min-width: 72px;
  }
  .maint-list {
    margin: 0 -8px 8px;
  }
  .panel.bills .add-line,
  .panel.chores .add-line {
    padding-left: 16px;
  }

  /* model events in the calendar screens */
  .kind-ic {
    display: inline-flex;
    vertical-align: -2px;
    margin-right: 5px;
    color: var(--ci);
  }
  .kind-ic .i {
    width: 15px;
    height: 15px;
  }
  /* 1.92.0: the same circle as Agora's (.chk.on), a bit smaller: green with the ✓; a task of the ResolvIA, the square.
     1.92.1: under the time (Manhã, Qualquer hora, 18:00), not after the title */
  .ev-done {
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 20px;
    margin-top: 5px;
    border-radius: 50%;
    background: var(--rv-ok);
    color: #fff;
  }
  .ev-done.sq {
    border-radius: 6px;
  }
  .ev-done .i {
    width: 12px;
    height: 12px;
    stroke-width: 3.5;
  }
  /* Feito em parte (1.91.1): the circle filled as much as was done (done in part, or the rest still to do), as .chk.part */
  .ev-done.part {
    background: conic-gradient(var(--rv-ok) var(--f), transparent 0);
    box-shadow: inset 0 0 0 2px var(--rv-ok);
  }
  /* in the Calendário, under Rotinas, tarefas e lembretes: the width of the list */
  .day-sep + .part-pick {
    margin: 10px 0 6px;
  }
  /* Modo férias: the banner of Agora, the mark of the days away */
  /* sky to sand, the same every day (not the color of the day): it has to stand out */
  .away-card {
    --aw-ink: #0c4a6e;
    --aw-sky: #0284c7;
    position: relative;
    overflow: hidden;
    margin: -2px 0 16px;
    padding: 16px 16px 14px;
    border-radius: var(--rv-r-card);
    border: 1px solid #bae6fd;
    background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 52%, #fef3c7 100%);
    color: var(--aw-ink);
  }
  :host([dark]) .away-card {
    --aw-ink: #e0f2fe;
    --aw-sky: #38bdf8;
    border-color: rgba(56, 189, 248, 0.32);
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.26) 0%, rgba(14, 165, 233, 0.1) 55%, rgba(245, 158, 11, 0.16) 100%);
  }
  /* a big faint plane in the corner */
  .away-card::after {
    content: "";
    position: absolute;
    right: -26px;
    bottom: -34px;
    width: 130px;
    height: 130px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.55), transparent 70%);
    pointer-events: none;
  }
  :host([dark]) .away-card::after {
    background: radial-gradient(circle, rgba(56, 189, 248, 0.16), transparent 70%);
  }
  .aw-top {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .aw-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: var(--aw-sky);
    color: #fff;
    box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
  }
  :host([dark]) .aw-ic {
    color: #082f49;
  }
  .aw-ic .i {
    width: 28px;
    height: 28px;
  }
  .aw-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .aw-over {
    font-size: 14px;
    font-weight: 700;
    color: color-mix(in srgb, var(--aw-sky) 60%, var(--aw-ink));
  }
  .aw-title {
    font-family: var(--rv-display);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--aw-ink);
  }
  .aw-tx small {
    margin-top: 2px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--aw-ink);
    opacity: 0.75;
  }
  .away-card .aw-end {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: center;
    width: 100%;
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid rgba(2, 132, 199, 0.28);
    background: rgba(255, 255, 255, 0.7);
    color: var(--aw-ink);
    font-weight: 700;
  }
  :host([dark]) .away-card .aw-end {
    background: rgba(255, 255, 255, 0.1);
  }
  .aw-bar {
    position: relative;
    height: 8px;
    margin: 14px 0 2px;
    border-radius: 99px;
    background: rgba(2, 132, 199, 0.16);
    overflow: hidden;
  }
  .aw-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--aw-sky), #f59e0b);
  }
  .aw-chips {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }
  .aw-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.72);
    color: var(--aw-ink);
    font-size: 13px;
    font-weight: 600;
  }
  :host([dark]) .aw-chip {
    background: rgba(255, 255, 255, 0.07);
  }
  .aw-chip .i {
    width: 15px;
    height: 15px;
    color: var(--aw-sky);
  }
  .aw-chip.meds .i {
    color: var(--rv-ok);
  }
  .away-day {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 10px;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--rv-accent-soft);
    color: var(--rv-text-2);
    font-size: 13.5px;
    font-weight: 600;
  }
  .away-day .i {
    width: 16px;
    height: 16px;
    color: var(--rv-accent-ink);
  }
  /* 1.159.0: o Procurar da lista do dia, no Mês; 1.161.0: em cima do cartão do dia, como o da Lista */
  .day-busca {
    margin: 0 0 12px;
  }
  .day-busca .busca-rapida {
    margin: 0;
  }
  .cell.away:not(.sel) b {
    color: var(--rv-accent-ink);
  }
  .cell.away::after {
    content: "";
    position: absolute;
    left: 12%;
    right: 12%;
    bottom: 2px;
    height: 3px;
    border-radius: 2px;
    background: var(--rv-accent);
    opacity: 0.45;
  }
  .away-dates {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    margin-top: 12px;
  }
  .away-dates .field {
    margin: 0;
  }
  .field-hint.away-cal {
    margin-top: 10px;
  }
  .aw-voos {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 12px;
  }
  .aw-voo {
    padding: 12px 14px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.84);
    border: 1px solid rgba(2, 132, 199, 0.22);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    font-size: 13px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .aw-voo.alerta {
    border-color: color-mix(in srgb, var(--rv-danger, #dc2626) 45%, transparent);
  }
  :host([dark]) .aw-voo {
    background: rgba(15, 23, 42, 0.5);
    border-color: rgba(56, 189, 248, 0.26);
  }
  .aw-voo-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .aw-voo-cod {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: 99px;
    background: color-mix(in srgb, var(--rv-accent) 14%, transparent);
    color: var(--rv-accent-ink);
    font-family: var(--rv-display);
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .aw-voo-cod .i {
    width: 14px;
    height: 14px;
  }
  .aw-voo-st {
    padding: 2px 9px;
    border-radius: 99px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
  }
  .aw-voo-st.ok {
    background: color-mix(in srgb, var(--rv-ok, #16a34a) 14%, transparent);
    color: var(--rv-ok-ink);
  }
  .aw-voo-st.live {
    background: color-mix(in srgb, var(--rv-accent) 16%, transparent);
    color: var(--rv-accent-ink);
  }
  .aw-voo-st.bad {
    background: var(--rv-danger, #dc2626);
    color: #fff;
  }
  .aw-voo-nota,
  .aw-voo-data {
    font-size: 12px;
    color: var(--rv-muted);
  }
  .aw-voo-data {
    margin-left: auto;
    font-weight: 600;
  }
  .aw-voo-trilha {
    display: grid;
    grid-template-columns: auto minmax(56px, 1fr) auto;
    align-items: center;
    gap: 12px;
    padding: 4px 2px;
  }
  .aw-voo-pt {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
  .aw-voo-pt.dir {
    align-items: flex-end;
  }
  .aw-voo-pt b {
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: 0.03em;
    color: var(--rv-text);
  }
  .aw-voo-pt small {
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--rv-muted);
  }
  .aw-voo-linha {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--rv-accent-ink);
  }
  .aw-voo-linha i {
    flex: 1;
    height: 0;
    border-top: 2px dashed color-mix(in srgb, var(--rv-accent) 42%, transparent);
  }
  .aw-voo-linha .i {
    width: 17px;
    height: 17px;
    flex: none;
    transform: rotate(45deg);
  }
  .aw-voo-sub {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--rv-muted);
  }
  .aw-voo-sub:empty {
    display: none;
  }
  .aw-voo-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 9px;
    border-radius: 8px;
    background: var(--rv-surface-2);
    color: var(--rv-text);
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .aw-voo-chip .i {
    width: 13px;
    height: 13px;
    color: var(--rv-muted);
  }
  .aw-voo-chip.destaque {
    background: color-mix(in srgb, var(--rv-accent) 14%, transparent);
    color: var(--rv-accent-ink);
  }
  .aw-voo-atraso {
    padding: 1px 7px;
    border-radius: 99px;
    background: var(--rv-danger, #dc2626);
    color: #fff;
    font-weight: 600;
    font-size: 12px;
    white-space: nowrap;
  }
  .voo-ic {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    flex: none;
    background: color-mix(in srgb, var(--rv-accent) 14%, transparent);
    color: var(--rv-accent-ink);
  }
  .voo-ic .i {
    width: 17px;
    height: 17px;
  }
  /* 1.222.0: com o Ninguém em casa desligado, os voos são a primeira coisa do quadro: sem a faixa vazia e a linha */
  .sub-box > .voos-box:first-child {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }
  .voos-box {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--rv-line);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .voos-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  /* 1.221.0: o título de um campo (o ícone de 18 px na cor do app e 14 px, peso 500) */
  .voos-head .label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  .voos-head .label .i {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--rv-accent-ink);
  }
  .voos-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .voo-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    background: var(--rv-card);
  }
  .voo-info {
    min-width: 0;
    flex: 1;
  }
  .voo-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 14px;
  }
  .voo-meta {
    margin-top: 2px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--rv-muted);
  }
  .voo-acts {
    display: flex;
    gap: 4px;
    flex: none;
  }
  /* 1.221.0: no celular, os botões na linha do código do voo, e o texto embaixo, na largura toda */
  @media (max-width: 699px) {
    .voo-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 4px 10px;
    }
    .voo-ic {
      display: none;
    }
    .voo-info {
      display: contents;
    }
    .voo-acts {
      grid-area: 1 / 2;
      margin: -4px -8px 0 0;
    }
    .voo-meta {
      grid-column: 1 / -1;
      margin-top: 0;
    }
  }
  .voo-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    margin-top: 4px;
  }
  .voo-form .field {
    margin: 0;
  }
  .airlabs-st {
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-muted);
    margin: 0 0 12px;
  }
  .airlabs-st.ok {
    color: var(--rv-ok-ink);
  }
  .airlabs-help {
    margin: 0 0 12px;
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .airlabs-cota {
    --c: var(--rv-ok, #1a7f37);
    display: grid;
    gap: 8px;
    margin: 0 0 14px;
    padding: 11px 13px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c) 11%, var(--rv-bg));
    border: 1px solid color-mix(in srgb, var(--c) 32%, var(--rv-line));
  }
  .airlabs-cota.aviso { --c: var(--rv-warn, #c27803); }
  .airlabs-cota.erro { --c: var(--rv-late, #dc2626); }
  .airlabs-cota-top {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: 14px;
  }
  .airlabs-cota-k {
    font-size: 14px;
    font-weight: 600;
    color: var(--c);
  }
  .airlabs-cota-v {
    font-size: 16px;
    font-weight: 700;
    color: var(--rv-ink);
    font-variant-numeric: tabular-nums;
  }
  .airlabs-cota-r {
    margin-left: auto;
    font-size: 13px;
    font-weight: 600;
    color: var(--c);
    font-variant-numeric: tabular-nums;
  }
  .airlabs-cota-bar {
    height: 7px;
    border-radius: 999px;
    overflow: hidden;
    background: color-mix(in srgb, var(--c) 18%, transparent);
  }
  .airlabs-cota-bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--c);
    transition: width 0.2s;
  }
  .airlabs-badge {
    display: inline-flex;
    align-items: center;
    margin-left: 6px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    background: var(--rv-accent-soft);
    color: var(--rv-accent);
  }
  /* Levar para o ResolvIA: a list for the maintenance and one for the routines */
  .field.mirror-pick {
    margin: 6px 0 10px;
  }
  /* Casa ou Bens (1.76.0): before the rooms of a task, two halves of the same size */
  .seg.where {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr)); /* 1.107.0: Nenhum, Casa, Bens */
  }
  .seg.where button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    padding-left: 4px;
    padding-right: 4px;
  }
  /* a site named in a text opens it (1.107.0) */
  a.site {
    color: var(--accent);
    font-weight: 600;
  }
  .seg.where .i {
    width: 18px;
    height: 18px;
  }
  /* Cômodo locked by the equipment (Novo › Tarefa): the rooms of the items stay marked, the others fade */
  .chip-row.locked .pick:disabled {
    cursor: default;
    opacity: 0.4;
  }
  .chip-row.locked .pick.on:disabled {
    opacity: 1;
  }
  .ev-done.missed {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .ev-done.skipped {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .ev-row.done .ev-title {
    color: var(--rv-muted);
  }
  /* done or skipped: faded (only these: one whose time passed but is not done stays clear) */
  /* 1.92.0: everything faded but the mark, which stays as on Agora; 1.221.0: as letras no cinza médio, que se lê (com 50%
     de força, davam 1,9 a 3,3), e a barra e os ícones com 60% */
  .ev-row.done > .ev-time > b {
    color: var(--rv-muted);
  }
  .ev-row.done > .ev-bar,
  .ev-row.done > .ev-rep,
  .ev-row.done .kind-ic {
    opacity: 0.6;
  }
  /* done in the grid: green (the color comes from the element), a bit faded */
  /* Mais › Rotinas: everything registered, one line each */
  .cat-search {
    margin-bottom: 14px;
  }
  .busca-linha.cat-busca > .cat-search {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  .cat-sec .chores-head.sec-head {
    padding: 4px 0 8px;
  }
  .cat-row > .i,
  .person-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .cat-row .hint {
    white-space: normal;
    line-height: 1.35;
  }
  .cat-row .hint .late {
    color: var(--rv-late);
  }
  .cat-sec .chores-head + .cat-row {
    border-top: 0;
  }
  /* 1.180.0 (o dono: "adicionar lápis no canto direito um botão para abrir a edição"): a linha do cadastro e o lápis
     lado a lado; a linha fina entre os cadastros passa para a .cat-linha (sem ela no primeiro, logo depois do título) */
  .cat-linha {
    display: flex;
    align-items: center;
    gap: 6px;
    border-top: 1px solid var(--rv-line);
  }
  .cat-linha > .cat-row {
    flex: 1;
    min-width: 0;
    border-top: 0;
  }
  .cat-sec .chores-head + .cat-linha,
  .panel > .cat-linha:first-child {
    border-top: 0;
  }
  .cat-linha > .cat-edit {
    flex: none;
    color: var(--rv-muted);
  }
  /* 1.191.0: as Mais puladas e as Esquecidas, no fim de Mais › Rotinas: a linha (o anel à direita, nas Esquecidas) e
     embaixo dela o Fazer hoje e o Mudar a repetição, do mesmo tamanho; a linha fina entre uma rotina e outra */
  .esq-linha {
    border-top: 1px solid var(--rv-line);
    padding-bottom: 12px;
  }
  .cat-sec .chores-head + .esq-linha {
    border-top: 0;
  }
  .esq-linha > .esq-row {
    border-top: 0;
  }
  .esq-row .hint {
    white-space: normal;
    line-height: 1.35;
  }
  .esq-row .hint .late {
    color: var(--rv-late);
  }
  .esq-row > .esq-anel {
    flex: none;
    display: inline-flex;
  }
  .esq-acoes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .esq-acoes.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* 1.114.0: Selecionar (como no ResolvIA e no GerencIA): a linha da contagem com o Selecionar, a marca em cada linha e a
     barra de baixo com Apagar e Alterar */
  /* 1.117.0 (PADROES.md): a contagem à esquerda, 15 px, cinza; o Selecionar à direita, na cor do app */
  .res-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 0 2px 12px;
    min-height: 40px;
  }
  .res-head:not(.sel-head) > .res-n {
    color: var(--rv-muted);
    font-size: 15px;
  }
  .res-head .text-btn {
    font-size: 15px;
  }
  /* 1.154.0: o Abrir tudo das Rotinas, logo à esquerda do Selecionar */
  .res-head > .dobrar-tudo {
    margin-left: auto;
  }
  .res-head.end {
    justify-content: flex-end;
  }
  .res-head.sel-head {
    justify-content: flex-start;
  }
  .res-head.sel-head .res-n {
    flex: 1;
    min-width: 0;
    font-size: 16px;
  }
  /* Selecionar (a marca e a barra: busca.js): a linha marcada tem o fundo suave, de cantos redondos, 10 px além do texto */
  .cat-linha > .cat-row.selr {
    align-self: stretch; /* em duas colunas, da altura da vizinha */
    margin: 0 -10px;
    padding-inline: 10px;
    border-radius: 14px;
  }
  .cat-row.selr.on {
    background: var(--rv-accent-soft);
  }
  .cat-linha:has(> .selr.on) {
    border-top-color: transparent;
  }
  @media (max-width: 999px) {
    .cat-linha:has(> .selr.on) + .cat-linha {
      border-top-color: transparent;
    }
  }
  .cat-row.fora {
    opacity: 0.45;
  }
  .cat-note {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .cat-note .i {
    width: 15px;
    height: 15px;
    flex: none;
  }
  .tg-ev.done,
  .tg-ad.done {
    opacity: 0.8;
  }
  .kind-state {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 10px 0 2px;
    padding: 10px 12px;
    border-radius: 14px;
    background: var(--rv-ok-soft);
    color: var(--rv-text);
    font-size: 15px;
  }
  .kind-state > .i {
    color: var(--rv-ok);
    flex: none;
  }
  .kind-state > span {
    flex: 1;
  }
  /* Feito em parte (1.92.2): the circle filled as much as was done, in place of the icon */
  .kind-state > .kind-pie {
    flex: none;
    margin-top: 0;
  }
  .fact > .kind-pie {
    flex: none;
    margin-top: 1px;
  }
  .btn.kind-act,
  .btn.lembrar {
    width: 100%;
    margin: 12px 0 2px;
  }

  /* model forms */
  .times {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .time-pill {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 4px 2px 2px;
    border-radius: var(--rv-r-ctl);
    border: 1.5px solid var(--rv-line-strong);
  }
  .time-pill .pickf {
    min-height: 40px;
    padding: 0 6px 0 10px;
    border: 0;
    background: none;
  }
  .time-pill .pickf.t .pf-v {
    font-size: 17px;
  }
  /* 1.206.4: Horário junto da Dose na mesma seção do remédio */
  .med-dose-row {
    display: flex;
    align-items: stretch;
    gap: 10px;
  }
  .med-dose-row > input[type="text"] {
    flex: 1;
    min-width: 0;
  }
  .med-dose-row > .times {
    flex: none;
  }
  .med-dose-row .time-pill {
    height: 100%;
    box-sizing: border-box;
  }
  .med-times {
    margin-top: 10px;
  }
  @media (min-width: 1000px) {
    .med-times {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: end;
      column-gap: 14px;
    }
    .med-times > .chip-row {
      margin-bottom: 0;
    }
  }
  /* 1.180.0 (o dono: "deixar os dias ali d s t ocuparem a largura inteira da tela"): os 7 dias na largura do campo, do
     mesmo tamanho, com a altura e os cantos das escolhas em botões (50 px, 12 px) */
  .wdp-row {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin-top: 10px;
  }
  .wdp {
    width: 100%;
    min-width: 0;
    height: 50px;
    border-radius: 12px;
    border: 1.5px solid var(--rv-line-strong);
    font-weight: 700;
    color: var(--rv-text-2);
  }
  /* 1.202.0 (o dono: "em telas grandes não precisa abreviar o nome da semana, pode chamar de Domingo, Segunda, etc."): a
     letra no celular; o nome inteiro na tela grande */
  .wdp-n {
    display: none;
  }
  @media (min-width: 1000px) {
    .wdp {
      padding-inline: 2px;
      font-size: 14px;
    }
    .wdp-l {
      display: none;
    }
    .wdp-n {
      display: inline;
    }
  }
  .wdp.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  /* 1.210.0 (a skill padroes-tela, «Proibido» 5; o dono: "campo de parcelas totalmente fora do padrão dos apps"): o campo
     de número é um campo de texto com inputmode="numeric", sem as setas do navegador, com a medida dos outros campos
     (o .field input[type="text"]); só mais estreito */
  .num-input {
    width: 78px !important;
    text-align: center;
  }
  /* 1.219.0 (o PADROES.md, «O Outro em toda escolha de tempo»): a linha que o Outro abre, logo abaixo das escolhas: «A cada
     [10] [dias|semanas|meses]»; as unidades descem para uma linha delas quando não cabem ao lado do número */
  .outro-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
  }
  .outro-row > .seg.compact {
    flex: 1 1 170px;
    min-width: 0;
  }
  /* as quatro unidades: numa linha quando cabem com a letra de sempre (376 px); num cartão mais estreito, em duas colunas */
  .outro-row > .seg.compact:has(> button:nth-child(4)) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(clamp(25% - 6px, (376px - 100%) * 999, 50% - 4px), 1fr));
    flex-basis: 376px;
  }
  /* da mesma largura, também num cartão estreito: o que não couber é com o semcorte.js */
  .outro-row .seg.compact > button {
    flex: 1 1 0;
    min-width: 0;
    min-height: 50px;
  }
  .field-hint.outro-faixa {
    margin-top: 8px;
  }
  /* no computador, a rotina que só pode ser Depois de feita (editando) tem o Volta em ao lado do botão (o dono, na 1.202.0:
     "o volta 1 dia depois de feita ali pode ficar do lado do botão em telas grandes"); numa janela mais estreita (com a
     Conversa do lado), numa linha só dele, embaixo */
  @media (min-width: 1000px) {
    .sheet .field:has(> .seg-grid[data-n="1"] + .outro-row) {
      flex-flow: row wrap;
      column-gap: 14px;
    }
    .sheet .field:has(> .seg-grid[data-n="1"] + .outro-row) > * {
      flex: 0 0 100%;
    }
    .sheet .field:has(> .seg-grid[data-n="1"] + .outro-row) > .seg-grid {
      flex: 1 1 180px;
    }
    .sheet .field:has(> .seg-grid[data-n="1"] + .outro-row) > .outro-row {
      flex: 2 1 534px;
      margin: 0;
    }
    /* 1.222.0: no Adicionar, as outras escolhas na linha de cima, na largura toda */
    .sheet .field:has(> .seg-grid[data-n="1"] + .outro-row) > .seg-grid:not([data-n="1"]) {
      flex: 0 0 100%;
      margin-bottom: 8px;
    }
  }
  /* o De e o Até do Outro de um período: um embaixo do outro no celular, lado a lado no computador */
  .per-datas {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 14px 8px;
    margin-top: 14px;
  }
  .per-datas > .field.dp-field {
    margin: 0;
  }
  @media (min-width: 700px) {
    .per-datas {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .money {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1.5px solid var(--rv-line-strong);
    border-radius: var(--rv-r-ctl);
    padding: 0 14px;
    background: var(--rv-surface-2);
  }
  .money > span {
    font-weight: 600;
    color: var(--rv-muted);
  }
  .field .money input {
    border: 0 !important;
    background: none !important;
    padding-left: 0 !important;
    font-family: var(--rv-display);
    font-size: 22px;
    font-weight: 600;
  }
  .who-input {
    margin-top: 10px;
  }
  /* Horário of a routine: or a part of the day */
  .chip-row.per-row {
    margin-top: 8px;
  }
  /* 1.231.0: em que dia do mês (embaixo do Todo mês), à distância dos dias da semana e da linha do Outro */
  .chip-row.no-mes {
    margin-top: 10px;
  }
  /* em 320 px, dois por linha e o terceiro na linha toda: em três, o «Último dia do mês» tomava três linhas */
  @media (max-width: 359px) {
    .chip-row.c3.no-mes {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .chip-row.no-mes > :last-child {
      grid-column: 1 / -1;
    }
  }

  .next-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -6px 2px 18px;
    color: var(--rv-text-2);
    font-size: 15px;
  }
  .next-line .i {
    color: var(--rv-accent-ink);
    flex: none;
  }
  .switch-row {
    margin-bottom: 8px;
  }
  .switch-row .hint {
    white-space: normal;
  }
  /* 1.221.0: a pessoa em Mais › Família é uma linha comum (o avatar, o nome, o resumo e o lápis), que abre a janela dela */
  .people-field {
    gap: 0;
  }
  /* o respiro de baixo é o da última linha (o do aviso e o do Adicionar, o do campo) */
  .people-field:has(> .person-row:last-child) {
    margin-bottom: 0;
  }
  .person-row:first-of-type {
    border-top: 0;
  }
  /* do tamanho do quadro do ícone das outras linhas (.row .tile) */
  .person-row > .avatar {
    width: 40px;
    height: 40px;
    font-size: 17px;
  }
  .person-row .hint {
    white-space: normal;
    line-height: 1.35;
  }
  /* Mais › Avisos: a person or a pet, added only here */
  .people-field .add-line {
    padding-left: 0;
    border-top: 1px solid var(--rv-line);
  }
  /* "No Home Assistant": information, not a warning */
  .steps-box .data-note {
    color: var(--rv-text-2);
    font-size: 13.5px;
    line-height: 1.45;
  }
  .steps-box .data-note code,
  .panel-lead code {
    font-size: 13px;
    word-break: break-all;
  }

  /* ---------- Recompensas ---------- */
  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin: 0 0 -4px -6px;
    padding: 6px 8px 6px 2px;
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 15px;
  }
  .avatar.xl {
    position: relative;
    width: 56px;
    height: 56px;
    font-size: 24px;
    background: var(--cs, var(--rv-accent-soft));
    color: var(--ci, var(--rv-accent-ink));
  }
  .avatar.sm2 {
    width: 30px;
    height: 30px;
    font-size: 14px;
    background: var(--cs, var(--rv-accent-soft));
    color: var(--ci, var(--rv-accent-ink));
  }
  .panel.board {
    padding: 18px 16px 0;
    overflow: hidden;
  }
  .duel {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
  }
  .duel-side {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  .duel-name {
    margin-top: 6px;
    font-size: 16px;
    font-weight: 600;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .duel-pts {
    font-family: var(--rv-display);
    font-size: 46px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--rv-text);
  }
  .duel-side.lead .duel-pts {
    color: var(--ci);
  }
  .duel-side small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .duel-x {
    font-family: var(--rv-display);
    font-size: 22px;
    color: var(--rv-muted);
    padding: 0 6px;
  }
  .crown {
    position: absolute;
    top: -15px;
    left: 50%;
    transform: translateX(-50%) rotate(-8deg);
    color: #e8a317;
    display: flex;
  }
  .crown .i {
    width: 22px;
    height: 22px;
    fill: #f2c14e;
  }
  .tug {
    position: relative;
    height: 10px;
    margin: 16px 0 0;
    border-radius: 6px;
    background: var(--b);
    overflow: hidden;
  }
  .tug > span {
    position: absolute;
    inset: 0 auto 0 0;
    background: var(--a);
    border-right: 3px solid var(--rv-surface);
    transition: width 0.4s ease;
  }
  .board-foot {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin: 0 -16px;
    padding: 11px 16px 12px;
    color: var(--rv-text-2);
    font-size: 15px;
  }
  .board-foot .i {
    width: 18px;
    height: 18px;
    color: #e8a317;
  }
  .ranking {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 6px;
  }
  .rank-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rank-n {
    width: 18px;
    text-align: center;
    font-family: var(--rv-display);
    font-weight: 700;
    color: var(--rv-muted);
  }
  .rank-row .avatar {
    background: var(--cs);
    color: var(--ci);
  }
  .rank-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .rank-bar {
    height: 8px;
    border-radius: 5px;
    background: var(--rv-surface-2);
    overflow: hidden;
  }
  .rank-bar i {
    display: block;
    height: 100%;
    background: var(--c);
    border-radius: 5px;
  }
  .rank-pts {
    font-family: var(--rv-display);
    font-size: 22px;
    font-weight: 700;
    min-width: 40px;
    text-align: right;
  }
  /* 1.145.0: o Placar compacto (o CorrerIA 1.76.0, para um bloco menor): as linhas mais baixas, a barra fina e os pontos menores */
  .now-board.compacto .ranking {
    gap: 6px;
    padding-bottom: 16px; /* 1.221.0: o respiro de baixo igual ao de cima (a última barra encostava na borda) */
  }
  .now-board.compacto .rank-row .avatar {
    width: 28px;
    height: 28px;
    font-size: 13px;
  }
  .now-board.compacto .rank-bar {
    height: 5px;
  }
  .now-board.compacto .rank-pts {
    font-size: 17px;
    min-width: 32px;
  }

  .result-card {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 18px;
    padding: 12px 14px;
    border-radius: 18px;
    background: var(--cs, var(--rv-surface-2));
    border: 1.5px solid var(--c, var(--rv-line));
  }
  /* 1.221.0: em 320 px, o nome tinha 72 px ao lado do Entregue; ali o botão desce, na largura do cartão */
  @media (max-width: 360px) {
    .result-card {
      flex-wrap: wrap;
    }
    .result-card > .dose-btn {
      flex: 1 0 100%;
    }
  }
  .result-ic {
    width: 40px;
    height: 40px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: #f2c14e;
    color: #6b4a00;
  }
  .result-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .result-tx b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    line-height: 1.2;
  }
  .result-score {
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .result-tx small {
    font-size: 14px;
    color: var(--rv-text-2);
  }

  /* 1.179.0 (o dono: "espaçamento fora do padrão aqui"): o Prêmio como os outros cartões das Recompensas (o .panel.chores):
     o cabeçalho do _panelHead e, embaixo, a linha do prêmio, as pessoas e o da próxima vez, 16 px dos lados como ele */
  .panel.prize {
    padding: 0 0 6px;
  }
  .prize-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 2px 16px 0;
  }
  .prize-head > .text-btn {
    margin-left: auto;
  }
  /* the other Recompensas sections: the same icon tile as the Prêmios one */
  .chores-head.sec-head {
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    padding: 16px 16px 8px;
  }
  .sec-head .overline {
    flex: 1;
    min-width: 0;
  }
  /* 1.221.0: o título e a contagem na mesma linha, a contagem à direita; sem lugar para os dois (o Extrato e os Deméritos no
     celular), a contagem desce para baixo do título, e um nunca fica por cima do outro */
  .sec-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 12px;
  }
  .sec-head > .sec-tx > .overline {
    flex: 0 1 auto;
  }
  /* no celular, o Fechar tudo do título (o Extrato) tem uma linha só dele, à direita, até onde vai a seta; ela continua na
     linha do título */
  @media (max-width: 699px) {
    .sec-head:has(> .dobrar-tudo:not([hidden])) {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      row-gap: 0;
    }
    .sec-head:has(> .dobrar-tudo:not([hidden]))::after {
      grid-row: 1 / 2;
    }
    .sec-head > .dobrar-tudo {
      grid-column: 1 / -1;
      justify-self: end;
      margin: 0 -30px -8px 0;
    }
  }
  /* 1.180.0: o anel dos Remédios de hoje no cabeçalho de um cartão que conta X de Y */
  .head-anel {
    flex: none;
    display: inline-flex;
  }
  /* 1.130.3 (PADROES.md: o ícone da seção num quadrado de 38 px; o de um grupo, 36 px) */
  .sec-ic {
    width: 38px;
    height: 38px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 11px;
  }
  .sec-ic .i {
    width: 20px;
    height: 20px;
  }
  .cat-sec > .sec-head .sec-ic {
    width: 36px;
    height: 36px;
  }
  .sec-ic.ok {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .sec-ic.late {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .sec-ic.accent {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  /* 1.214.0: o ícone de um grupo na cor do cômodo ou da pessoa (Mais › Rotinas › Agrupar por) */
  .sec-ic.cor {
    background: var(--cs);
    color: var(--ci);
  }
  .sec-ic.muted {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .sec-ic.gold {
    background: rgba(242, 193, 78, 0.22);
    color: #b58200;
  }
  :host([dark]) .sec-ic.gold {
    color: #f2c14e;
  }
  .sec-ic.violet {
    background: rgba(185, 155, 255, 0.2);
    color: #7b5cd6;
  }
  :host([dark]) .sec-ic.violet {
    color: #b99bff;
  }
  /* inside the day's agenda (its own padding) and next to the bills' total */
  .panel.agenda > .sec-head {
    padding: 10px 2px 6px;
  }
  .bills-head {
    align-items: center !important;
    gap: 12px;
  }
  .bills-head .overline {
    flex: 1;
    min-width: 0;
  }
  .panel.prize.set > .sec-head .sec-ic {
    background: #f2c14e;
    color: #5b3e00;
  }
  .prize-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .prize-tx b {
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .prize-empty {
    color: var(--rv-muted);
    font-size: 15px;
    line-height: 1.35;
  }
  /* 1.240.0: a mesada pelos pontos: o cartão de Recompensas, as linhas no Placar da Tela cheia e os dois valores de cada pessoa */
  .mesada-lista {
    display: grid;
    gap: 14px;
    padding: 0 16px 18px;
  }
  .mesada-lista.alvos {
    padding: 14px 0 4px;
  }
  .mesada-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .mesada-row .avatar {
    background: var(--cs);
    color: var(--ci);
  }
  .mesada-row .rank-main {
    gap: 3px;
  }
  .mesada-row small {
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .mesada-row .rank-pts {
    white-space: nowrap;
  }
  .mesada-op {
    display: grid;
    gap: 18px;
  }
  .mesada-op .field {
    margin: 0;
  }
  .mesada-campos {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
    gap: 8px 18px;
  }
  .mesada-campo {
    display: grid;
    grid-template-columns: 82px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    font-size: 15px;
  }
  .mesada-campo .money {
    padding: 0 10px;
  }
  .field .mesada-campo .money input {
    padding-right: 0 !important;
    font-size: 16px;
  }
  /* a prize for each person */
  .prize-people {
    display: grid;
    gap: 8px;
    margin: 12px 16px 0;
  }
  .prize-person {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px 8px 8px;
    border-radius: 14px;
    background: var(--cs, var(--rv-surface-2));
  }
  .prize-person.lead {
    box-shadow: inset 0 0 0 1.5px var(--ci, var(--rv-accent));
  }
  .pp-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .pp-tx small {
    font-size: 13px;
    color: var(--rv-text-2);
  }
  .pp-tx b {
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 600;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .pp-tx i {
    font-style: normal;
    color: var(--rv-muted);
  }
  .pp-lead {
    color: #e0a100;
    display: grid;
  }
  :host([dark]) .pp-lead {
    color: #f2c14e;
  }
  .prize-next {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    margin: 12px 16px 0;
    padding: 10px 0 6px;
    border-top: 1px solid var(--rv-line);
    font-size: 15px;
    color: var(--rv-text-2);
  }
  .prize-next > span:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
  }
  .prize-next .i {
    width: 17px;
    height: 17px;
    flex: none;
    color: var(--rv-muted);
  }

  .pts {
    flex: none;
    min-width: 46px;
    padding: 4px 8px;
    border-radius: 10px;
    text-align: center;
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 15px;
    background: rgba(242, 193, 78, 0.2);
    color: #8a6100;
    font-variant-numeric: tabular-nums;
  }
  :host([dark]) .pts {
    color: #f2c14e;
  }
  .pts.got {
    background: var(--cs, var(--rv-ok-soft));
    color: var(--ci, var(--rv-ok-ink));
  }
  .chore.done .pts.got {
    text-decoration: none;
  }
  /* done with points: who got them (initial in their color) and the points */
  .won {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 46px;
    padding: 3px 10px 3px 3px;
    border-radius: 12px;
    background: var(--cs, var(--rv-ok-soft));
    color: var(--ci, var(--rv-ok-ink));
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }
  /* 1.144.0: Todos (feito por todos): o ícone das pessoas, sem a cor de uma pessoa */
  .qw-btn.todos {
    background: var(--rv-surface-2);
    color: var(--rv-accent);
  }
  .qw-btn.todos .i {
    width: 20px;
    height: 20px;
  }
  .who-btn.todos {
    border-color: var(--rv-line-strong);
    background: var(--rv-surface-2);
  }
  .who-btn.todos .avatar {
    background: var(--rv-accent-soft, var(--rv-surface));
    color: var(--rv-accent);
  }
  .who-btn.todos .avatar .i {
    width: 60%;
    height: 60%;
  }
  .won.todos {
    background: var(--rv-ok-soft);
    color: var(--rv-ok-ink);
  }
  .won.todos .won-who {
    background: var(--rv-ok);
  }
  .won.todos .won-who .i {
    width: 15px;
    height: 15px;
  }
  .won-who {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--c);
    color: #fff;
    font-size: 13px;
  }
  :host([dark]) .won-who {
    color: #1b1b1b;
  }
  /* 1.201.0: o +N da manutenção é um botão (Feito, com os pontos): o ícone antes */
  .btn-pts {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 58px;
    padding: 8px 10px;
    background: #f2c14e;
    color: #4a3200;
  }
  .btn-pts > .i {
    width: 15px;
    height: 15px;
  }
  .chk.wrench {
    border: 0;
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .chk.wrench.vencida {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .chk.wrench.perto {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .chk.wrench .i {
    width: 16px;
    height: 16px;
    stroke-width: 2;
  }
  .score-actions {
    display: flex;
    gap: 8px;
    padding: 10px 16px 12px;
    margin-top: 4px;
    border-top: 1px solid var(--rv-line);
  }
  /* 1.77.0: Novo demérito, Tarefa com pontos and Pontos avulsos at the width of the card on the phone (two share the line),
     250 px on the computer, like the other buttons of the family */
  .score-actions {
    flex-wrap: wrap;
  }
  .score-actions .btn {
    flex: 1 1 calc(50% - 4px);
    min-width: fit-content;
    min-height: 50px;
    font-size: 15px;
    padding: 0 12px;
    white-space: nowrap;
  }
  /* 1.171.1 (o dono: "botão de pontos avulsos deixa lá no lado direito"): no computador, à direita, com 280 px, como os
     botões dos cartões da família */
  @media (min-width: 1000px) {
    .score-actions {
      justify-content: flex-end;
    }
    .score-actions .btn {
      flex: none;
      width: 280px;
    }
  }
  .panel.score-today .empty-line {
    padding: 4px 16px 8px;
  }

  .panel.history {
    padding: 0 0 6px;
  }
  .hist-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 16px;
  }
  .feed-tx,
  .hist-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .feed-tx b,
  .hist-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* 1.221.0: quem venceu e o placar inteiros; em 320 px, em duas linhas */
  .hist-tx b {
    white-space: normal;
  }
  .feed-tx small,
  .hist-tx small {
    font-size: 13px;
    color: var(--rv-muted);
    overflow-wrap: anywhere; /* 1.222.0: a segunda linha inteira, em duas se precisar */
  }
  .hist-ic {
    width: 34px;
    height: 34px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-family: var(--rv-display);
    font-weight: 700;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-muted));
    box-shadow: 0 0 0 2px #f2c14e;
  }
  .hist-ic.tie {
    box-shadow: none;
  }

  /* ---------- Recompensas: Extrato ---------- */
  /* 1.159.0: o título de cada dia fecha e abre o dia (quantas linhas e a seta, à direita) */
  .extrato .ext-day {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 36px;
    padding: 8px 16px 2px;
    background: none;
    border: 0;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-align: left;
    color: var(--rv-muted);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  /* 1.165.3: o ícone do dia, antes do nome, na cor do app */
  .extrato .ext-day .ext-ic {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
  }
  .extrato .ext-day .ext-n {
    font-weight: 500;
    letter-spacing: 0;
  }
  .extrato .ext-day .ext-seta {
    flex: none;
    width: 18px;
    height: 18px;
    order: 2;
  }
  /* 1.183.0 (o dono, com o print do Extrato desta semana: "linha divisora vale aqui também"; e no Extrato de um período,
     "também vale aqui"): a linha fina do nome do dia até a seta, como nas Rotinas futuras */
  .extrato .ext-day::after,
  .future-dia::after {
    content: "";
    flex: 1 1 24px;
    min-width: 16px;
    height: 1px;
    background: var(--rv-line);
    order: 1;
  }
  .extrato.plog > .ext-dia:first-child > .ext-day {
    padding-top: 0;
  }
  .panel.extrato {
    padding: 0 0 6px;
  }
  .ext-more {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .ext-more .add-line {
    width: auto;
    padding: 10px 16px 8px;
  }
  .ext-more .add-line.less {
    margin-left: auto;
    color: var(--rv-muted);
  }
  .ext-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 7px 6px 7px 16px;
  }
  .hist-row:has(.hist-open) {
    padding: 0 8px 0 0;
  }
  .hist-open {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 4px 7px 16px;
    text-align: left;
    border-radius: 12px;
  }
  .hist-open > .i {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--rv-faint);
  }
  /* 1.179.0 (o dono, com o print do Extrato de um período: "espaçamento fora do padrão lá em cima no procurar e na
     linha"): a linha 14 px embaixo do resultado e o Procurar 18 px depois dela, como a linha embaixo do título das telas
     (o PADROES.md, «O alto das telas» e «Espaçamentos») */
  .plog-result {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0 14px;
    margin-bottom: 18px;
    border-bottom: 1px solid var(--rv-line);
  }
  .extrato.plog {
    margin: 0 -16px;
  }
  .extrato.plog .ext-row {
    padding-right: 16px;
  }
  .extrato .empty-line {
    padding: 4px 16px 10px;
    color: var(--rv-muted);
  }
  .ext-row .icon-btn.mini,
  .ext-x-gap {
    flex: none;
    width: 36px;
    margin-top: -1px;
  }
  .ext-row .avatar,
  .ext-row .hist-ic {
    margin-top: 2px;
  }
  .ext-row .feed-tx b {
    white-space: normal;
    font-weight: 600;
    font-size: 15px;
  }
  .ext-row .pts {
    margin-top: 2px;
  }
  .ext-row.closed .hist-ic .i {
    width: 17px;
    height: 17px;
  }
  .pts.swap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .pts.swap .i {
    width: 13px;
    height: 13px;
  }
  .hist-gift {
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    border: 1.5px solid var(--rv-line-strong);
    color: var(--rv-muted);
  }
  .hist-gift.on {
    background: var(--rv-ok);
    border-color: var(--rv-ok);
    color: #fff;
  }
  .hist-gift .i {
    width: 17px;
    height: 17px;
  }
  /* 1.117.1: o empate, igual ao entregue (o círculo cheio), no amarelo e com o aperto de mãos */
  .hist-gift.tie {
    background: var(--rv-warn);
    border-color: var(--rv-warn);
    color: #fff;
  }
  :host([dark]) .hist-gift.tie {
    color: #2a1d02;
  }

  .who-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }
  /* event sheet with Marcar por outras pessoas: the people side by side, in place of Feito */
  .who-act {
    margin: 6px 0 4px;
  }
  .who-act .flabel b {
    color: var(--rv-accent-ink);
    font-weight: 700;
  }
  .who-grid.inline {
    margin-bottom: 0;
  }
  /* 1.191.0 (o dono, com a foto da ficha no painel do CorrerIA: «ficou feio assim»): o Quem fez da ficha em duas colunas
     iguais, cada botão com os 50 px da família (o Todos também, sozinho na linha de baixo); antes, numa ficha larga, a
     grade fazia 3 ou 4 colunas, as pessoas ficavam na metade da linha e o Todos numa faixa embaixo */
  .who-grid.inline {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* 1.187.1 (o dono, com o print do Quem fez?: "O todos deixa ocupar a largura inteira"): o Todos, o último, sozinho na linha
     (duas pessoas: A e D em cima, o Todos embaixo), na largura toda; o mesmo no Quem fez dos Pontos avulsos. Numa linha só
     (o .sc-linha do semcorte.js, no computador), fica como os outros. */
  .who-grid > .who-btn.todos:last-child:nth-child(odd),
  .chip-row:not(.sc-linha) > .pick.person.todos:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  .who-grid.inline .who-btn {
    flex-direction: row;
    justify-content: center;
    min-width: 0;
    min-height: 50px;
    padding: 0 10px;
    font-size: 15px;
  }
  .who-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 16px 8px 14px;
    border-radius: 18px;
    border: 1.5px solid var(--c);
    background: var(--cs);
    font-size: 16px;
  }

  details.score-set {
    padding: 0 16px;
  }
  .add-line.center {
    width: 100%;
    justify-content: center;
    padding-left: 4px;
    margin: 4px 0 8px;
    color: var(--rv-text-2);
  }
  details.score-set summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 0;
    cursor: pointer;
  }
  details.score-set summary::-webkit-details-marker {
    display: none;
  }
  details.score-set summary > .i:last-child {
    transform: rotate(-90deg);
  }
  details.score-set[open] summary > .i:last-child {
    transform: none;
  }
  details.score-set summary .i {
    color: var(--rv-muted);
    transition: transform 0.2s;
  }

  /* ---------- tarefas com prazo (ResolvIA) ---------- */
  .panel.todos {
    padding: 0 0 4px;
  }
  .panel.todos.alert {
    border-color: var(--rv-late);
  }
  .chores-head small.late {
    color: var(--rv-late);
    font-weight: 600;
  }
  .chk.sq {
    border-radius: 9px;
  }
  /* a day's list: the events, then "Rotinas, tarefas e lembretes" */
  .day-sep {
    margin: 10px 0 2px;
    padding-top: 12px;
    border-top: 1px dashed var(--rv-line);
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--rv-text-2);
  }
  .day-sep.first {
    margin-top: 2px;
    padding-top: 4px;
    border-top: 0;
  }
  /* Tarefas do ResolvIA › whose the list is, as chosen in the ResolvIA (2.42.0+): only shown */
  .owner-of {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 6px;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .owner-of .i {
    width: 14px;
    height: 14px;
  }
  /* Tarefas do ResolvIA › De quem é (Todos, or one person): embaixo da linha da lista, na largura dela */
  .row:has(> .owner-pick) {
    flex-wrap: wrap;
  }
  .owner-pick {
    flex: 0 0 100%;
    display: grid;
    gap: 8px;
  }
  .owner-pick .op-l {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--rv-text-2);
  }
  /* Trazer do ResolvIA: review of the tasks of a list */
  .bring-list {
    display: grid;
    gap: 2px;
    margin: 4px 0 6px;
  }
  .bring-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 6px;
    border-radius: 12px;
    text-align: left;
    width: 100%;
  }
  .bring-row .chk {
    flex: none;
    pointer-events: none;
  }
  .bring-row.off .bring-tx {
    opacity: 0.55;
  }
  .bring-tx {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .bring-tx b {
    font-weight: 600;
    color: var(--rv-text);
    overflow-wrap: anywhere;
  }
  .bring-tx small {
    font-size: 13px;
    color: var(--rv-muted);
    line-height: 1.4;
  }
  .bring-all {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
  }
  .bring-lists .row {
    width: 100%;
    text-align: left;
  }
  .chore.todo.late .chore-tx small,
  .chore-tx small.late {
    color: var(--rv-late);
  }
  .chore.todo.late {
    background: var(--rv-late-soft);
    margin: 2px 8px;
    padding: 4px 8px;
    border-radius: 14px;
  }
  .row.switch-row.off .label {
    color: var(--rv-muted);
  }

  /* ---------- Mais › Configurações: tabs at the top ---------- */
  .more-tabs {
    position: sticky;
    top: 0;
    z-index: 4;
    margin: 0 0 14px;
    box-shadow: 0 0 0 6px var(--rv-bg);
  }
  /* the tabs of Configurações: they keep their width and the bar scrolls sideways if the screen is too narrow */
  .more-tabs {
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .more-tabs::-webkit-scrollbar {
    display: none;
  }
  .seg.compact.more-tabs button {
    flex: 1 0 auto;
    padding-left: 6px;
    padding-right: 6px;
    white-space: nowrap;
  }
  /* phones: smaller, so the five fit */
  @media (max-width: 440px) {
    .seg.compact.more-tabs {
      gap: 4px;
    }
    .seg.compact.more-tabs button {
      font-size: 13px;
      padding-left: 4px;
      padding-right: 4px;
    }
  }
  /* 320 px: the five (with Recompensas, 1.55.0) still fit */
  @media (max-width: 360px) {
    .seg.compact.more-tabs button {
      font-size: 12px;
      padding-left: 1px;
      padding-right: 1px;
      letter-spacing: -0.1px;
    }
  }
  /* the icons only where there is room for them */
  @media (max-width: 600px) {
    .more-tabs .i {
      display: none;
    }
  }

  .sub-overline {
    margin: 16px 0 2px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--rv-text-2);
  }

  /* ---------- Recompensas: deméritos ---------- */
  .pts.neg,
  :host([dark]) .pts.neg {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  :host([dark]) .btn-pts {
    color: #4a3200;
  }
  .neg-text {
    color: var(--rv-late);
  }
  .dm-lead {
    margin: 0;
    padding: 0 16px 4px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .demerit {
    padding: 10px 16px 12px;
    border-top: 1px solid var(--rv-line);
  }
  /* Mais › Recompensas › Lembrete diário */
  .remind-seg button {
    gap: 6px;
  }
  .remind-seg .i {
    width: 16px;
    height: 16px;
  }
  /* the exact time, then the line of who gets it and Testar no meu celular */
  .remind-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
    margin-top: 10px;
  }
  .remind-row .pickf.remind-time {
    width: 100%;
  }
  /* Quem recebe (and Quem cuida): a button for each person, the same size, side by side; who has no phone says so */
  .flabel.quem-l {
    display: block;
    margin-top: 14px;
  }
  /* 1.153.0 (o dono, com o print do Quem participa: "não fica com os botões na largura grande da tela? revisar isto"): toda
     escolha de pessoas (o Quem participa, o Quem faz, o De quem, o Quem fez) é uma grade de dois por linha, na largura do
     campo, como o Quem recebe dos outros apps */
  .chip-row.quem,
  .chip-row.care-pick,
  .chip-row:has(> .pick.person) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .chip-row > .pick.person {
    justify-content: center;
    min-width: 0;
  }
  .chip-row > .pick.quem-p {
    flex-wrap: wrap;
    gap: 0 7px;
    min-width: 0;
  }
  .pick.quem-p b {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  .pick.quem-p small {
    width: 100%;
    color: var(--rv-muted);
    font-size: 13px;
    line-height: 1.2;
    white-space: nowrap;
  }
  .pick.quem-p.on small {
    color: inherit;
    opacity: 0.8;
  }
  .pick.quem-p .i {
    width: 17px;
    height: 17px;
    flex: none;
  }
  /* Testar no meu celular: the whole width, at the bottom (the same in all the apps) */
  #avisos .aviso-test,
  .field > .aviso-test {
    display: flex;
    width: 100%;
    min-height: 50px;
    margin: 4px 0 2px;
  }
  .remind-field .remind-test {
    display: flex;
    width: 100%;
    margin: 12px 0 0;
    min-height: 50px;
  }
  /* Modo férias: the deméritos rest */
  .dm-lead.dm-away {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px 14px;
    font-size: 15px;
  }
  .dm-lead.dm-away .i {
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .dm-lead + .demerit {
    border-top: 0;
  }
  .dm-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
  }
  .dm-tx {
    flex: 1 1 140px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    text-align: left;
  }
  .dm-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .dm-tx small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .dm-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 4px 14px 4px 4px;
    border-radius: 999px;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-text));
    font-weight: 600;
    font-size: 14px;
    transition: transform 0.12s;
  }
  .dm-btn:active {
    transform: scale(0.96);
  }
  .dm-ideas {
    padding: 2px 16px 8px;
  }
  .demerit.dm-edit {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    text-align: left;
    color: inherit;
  }
  /* 1.179.0 (o dono, com o print de Mais › Pontos e deméritos: "tirar os deméritos ali de negrito, pode deixar normal"):
     o nome de cada demérito da lista com o peso normal (o Deméritos do Agora continua com o nome em destaque) */
  .dm-edit .dm-nome {
    font-weight: 400;
    line-height: 1.3;
  }
  .demerit.dm-edit > .i {
    flex: none;
    color: var(--rv-muted);
  }
  /* 1.180.0 (o dono: "em telas grandes a aba de pontos e deméritos pode deixar em 2 colunas, no padrão que fizemos do
     resolvia"): no computador, as linhas dos Deméritos e do Valem pontos em duas colunas, na ordem (da esquerda para a
     direita), cada cartão na largura toda; a linha fina em pé entre as colunas vai no da esquerda, também no último
     sozinho na linha, e não num item sozinho na lista (o ResolvIA 2.115.0); o título e o resto na largura toda */
  @media (min-width: 1000px) {
    .panel.demerits-set,
    .panel.valem-pontos {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-content: start;
    }
    .panel.demerits-set > :not(.dm-edit),
    .panel.valem-pontos > :not(.vp-row) {
      grid-column: 1 / -1;
    }
    .panel.demerits-set > .dm-edit:nth-child(odd of .dm-edit),
    .panel.valem-pontos > .vp-row:nth-child(odd of .vp-row) {
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    .panel.valem-pontos > .vp-row:nth-child(odd of .vp-row) {
      padding-right: 14px;
    }
    .panel.valem-pontos > .vp-row:nth-child(even of .vp-row) {
      padding-left: 14px;
    }
    .panel.demerits-set > .dm-edit:nth-child(1 of .dm-edit):nth-last-child(1 of .dm-edit),
    .panel.valem-pontos > .vp-row:nth-child(1 of .vp-row):nth-last-child(1 of .vp-row) {
      box-shadow: none;
    }
    /* 1.180.0 (o dono, com o print das Pessoas e pets: "separar em 2 colunas em telas grandes"): as pessoas em duas
       colunas, na ordem, com a linha em pé entre elas; o aviso e o botão embaixo, na largura toda */
    #pessoas > .people-field {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      /* 1.182.0 (o dono, com o print: "a linha nao chga até o final no pessoas e férias"): o vão de 8 px do .field entre as
         linhas da grade cortava a linha em pé */
      row-gap: 0;
      align-content: start;
    }
    #pessoas > .people-field > :not(.person-row) {
      grid-column: 1 / -1;
    }
    #pessoas > .people-field > .person-row:nth-child(odd of .person-row) {
      padding-right: 14px;
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    #pessoas > .people-field > .person-row:nth-child(even of .person-row) {
      padding-left: 14px;
    }
    #pessoas > .people-field > .person-row:nth-child(2 of .person-row) {
      border-top: 0;
    }
    #pessoas > .people-field > .person-row:nth-child(1 of .person-row):nth-last-child(1 of .person-row) {
      box-shadow: none;
    }
  }
  /* 1.182.0 (o dono, com o print do Para pontuar hoje e das Rotinas futuras: "em telas maiores no ponmtuar hoje e futuras,
     colocar 2 colunas"; com o da aba Rotinas: "aqui também deixar nessa aba tudo com 2 colunas em telas grandes"): no
     computador, as linhas em duas colunas, na ordem (da esquerda para a direita), com a linha fina em pé no da esquerda; o
     resto (o título, as partes, o Concluídas, os botões, a seção dos pausados) na largura toda. Nas Rotinas futuras, cada
     dia é uma .future-lista (o dia em cima, na largura toda) */
  @media (min-width: 1000px) {
    /* 1.191.1 (o dono, com o print do computador: «deixar uma linha para cada card e deixar em 2 colunas»; antes, 1.191.0, os
       dois lado a lado): as Mais puladas e as Esquecidas, cada uma na largura toda, uma embaixo da outra, e as rotinas
       delas em duas colunas, como as seções de cima (o .g-duas do GerencIA 1.165.1): o Fazer hoje e o Mudar a repetição
       embaixo de cada uma; com um número ímpar, a última fica sozinha à esquerda e a linha em pé vai até embaixo */
    .panel.cat-sec.esq-card > .esq-linha {
      grid-column: auto;
      min-width: 0;
    }
    .panel.cat-sec.esq-card > .esq-linha:nth-child(odd of .esq-linha) {
      padding-right: 12px;
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    .panel.cat-sec.esq-card > .esq-linha:nth-child(even of .esq-linha) {
      padding-left: 12px;
    }
    .panel.cat-sec.esq-card > .esq-linha:nth-child(2 of .esq-linha) {
      border-top: 0;
    }
    .panel.chores.score-today,
    .panel.chores.score-future .future-lista,
    .panel.cat-sec {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      align-content: start;
    }
    .panel.chores.score-today > :not(.chore),
    .panel.cat-sec > :not(.cat-linha) {
      grid-column: 1 / -1;
    }
    .panel.chores.score-today > .chore:not(.done):nth-child(odd of .chore:not(.done)),
    .panel.chores.score-today > .chore.done:nth-child(odd of .chore.done),
    .panel.chores.score-future .future-lista > .chore:nth-child(odd of .chore),
    .panel.cat-sec > .cat-linha:nth-child(odd of .cat-linha) {
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    .panel.cat-sec > .cat-linha:nth-child(odd of .cat-linha) {
      padding-right: 12px;
    }
    .panel.cat-sec > .cat-linha:nth-child(even of .cat-linha) {
      padding-left: 12px;
    }
    /* a primeira linha das duas colunas sem a linha deitada em cima (a do título já separa) */
    .panel.cat-sec > .cat-linha:nth-child(2 of .cat-linha) {
      border-top: 0;
    }
    /* 1.189.0 (o dono, com o print dos Deméritos do Placar: "em telas grandes deixar em 2 colunas"): os deméritos em duas
       colunas, na ordem, com a linha em pé entre elas; o título e a frase de cima na largura toda */
    .panel.chores.demerits {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      align-content: start;
    }
    .panel.chores.demerits > :not(.demerit) {
      grid-column: 1 / -1;
    }
    .panel.chores.demerits > .demerit:nth-child(odd of .demerit) {
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    .panel.chores.demerits > .demerit:nth-child(1 of .demerit):nth-last-child(1 of .demerit) {
      box-shadow: none;
    }
    .panel.chores.demerits > .demerit:nth-child(2 of .demerit) {
      border-top: 0;
    }
  }
  /* Recompensas › Rotinas futuras (1.179.0, um cartão dele; antes, o Próximas rotinas do Para pontuar hoje); 1.167.0 (o
     dono: "nome do fez antes está colado com a borda"): o mesmo recuo das linhas, também no computador */
  .future-note {
    margin: 0;
    padding: 2px 18px 6px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  /* 1.167.0: o dia em que vencem, por cima das rotinas dele (o ícone na cor do app, como os dias do Extrato) */
  .future-dia {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 0;
    padding: 4px 18px;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .future-dia .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
  }
  /* 1.183.0 (o dono, com o print das Rotinas futuras: "colocar uma linha divisora tipo meu exemplo aqui"): a linha fina
     (o ::after, junto do Extrato) entre o dia e quantas */
  .future-dia small {
    order: 2;
    font-size: 13px;
    font-weight: 400;
    color: var(--rv-muted);
  }
  /* Mais › Placar › Deméritos: the card has no padding of its own (the rows go edge to edge),
     so the heading and the text get the same 16 px as the rows */
  .panel.demerits-set > .mais-head,
  .panel.demerits-set > .panel-lead,
  .panel.demerits-set > .busca-rapida,
  .panel.demerits-set > .busca-nada,
  .panel.demerits-set > .cat-nova {
    padding-left: 16px;
    padding-right: 16px;
  }

  /* Agora › Tarefas: quick "who did it" buttons on tasks worth points */
  .qwho {
    flex: none;
    display: flex;
    gap: 6px;
    margin-left: auto;
  }
  .qw-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--cs, var(--rv-surface-2));
    color: color-mix(in srgb, var(--ci, var(--rv-text)) 85%, var(--rv-text)); /* 1.230.0: a letra da pessoa se lê também na linha tingida (era 4,1 no escuro) */
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 17px;
    transition: transform 0.12s;
  }
  .qw-btn:active {
    transform: scale(0.92);
  }
  .pts-inline {
    font-weight: 700;
    color: #8a6100;
    font-variant-numeric: tabular-nums;
  }
  :host([dark]) .pts-inline {
    color: #f2c14e;
  }
  /* 1.159.0: os pontos de um demérito, na linha de baixo, no vermelho dos deméritos */
  .pts-inline.neg,
  :host([dark]) .pts-inline.neg {
    color: var(--rv-late);
  }

  /* Mais › Configurações › Integrações › Levar para o ResolvIA */
  .sub-lead {
    margin: 4px 0 8px;
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  .sub-lead .i {
    width: 15px;
    height: 15px;
    vertical-align: -2px;
    color: var(--rv-ok);
  }
  .sub-lead.with-icon {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin-top: 10px;
  }
  .sub-lead.with-icon .i {
    flex: none;
    margin-top: 2px;
  }
  /* ---------- one height, the same in every app of the family (50 px): buttons, fields, boxes of choice and the
     choices in buttons (the tabs of Configurações, Tema, Semana, Repete, the dates and De quem é). Out of it: the
     buttons with only an icon, the tiles of the AI, the rows of the lists and of the calendar, the switches and the colors. */
  .btn,
  .btn.sm,
  .dose-btn,
  .model,
  .pickf,
  .select,
  .field input[type="text"],
  .field input[type="password"],
  .money,
  .search-box {
    min-height: 50px;
  }
  .seg {
    min-height: 50px;
    align-items: stretch;
  }
  .seg button {
    padding-top: 0;
    padding-bottom: 0;
  }
  .pick,
  .chip-row.grid .pick,
  .chip-row.c3 > .pick,
  .chip-row.c4 > .pick {
    min-height: 50px;
  }
  .chip-row.grid .pick {
    padding-top: 6px;
    padding-bottom: 6px;
  }
  .chip-row > .pick,
  .chip-row > .num-input,
  .chip-row > .inline-time,
  .field .time-row input,
  .time-row .num-input {
    min-height: 50px;
  }
  .chip-row > .pick {
    padding-top: 6px;
    padding-bottom: 6px;
  }
  /* the times of a medicine: the pill is the box of 50 */
  .time-pill {
    min-height: 50px;
  }
  /* 1.215.0 (o dono, com o print do Novo remédio: "Mais horário fora do padrão, os botoes devem ter harmonia"): os
     horários e o + Horário na mesma grade de 2 colunas das frequências de cima, cada um na largura da coluna */
  .times:not(.med-dose-row > .times) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .times:not(.med-dose-row > .times) > .time-pill {
    display: flex;
    justify-content: space-between;
    min-width: 0;
  }
  .times:not(.med-dose-row > .times) > .pick {
    min-height: 50px;
    width: 100%;
  }
  .time-pill .pickf.t .pf-v {
    font-size: 16px;
    font-weight: 500;
  }
  .time-pill .pickf {
    min-height: 42px;
  }
  .field .money input {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    min-height: 0;
  }
  /* the date field (datepick.js): the shortcuts in columns of the same width (as in the ResolvIA), the month under them */
  date-pick {
    display: block;
  }
  .chip-row.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5em), 1fr));
    gap: 8px;
  }
  .chip-row.grid .pick {
    justify-content: center;
    text-align: center;
    white-space: normal;
    line-height: 1.2;
    min-width: 0;
    padding-left: 10px;
    padding-right: 10px;
  }
  .chip-row.grid .pick > span {
    overflow: visible;
    text-overflow: clip;
  }
  date-pick .cal {
    margin-top: 8px;
  }
  .field .flabel .tl {
    font-weight: 500;
    color: var(--rv-muted);
  }
  .dp-until {
    margin-top: 10px;
  }
  /* Opções › Atalho no celular: the steps, and the path on the whole width (never cut) with Copiar under it */
  .shortcut .steps {
    margin: 0 0 14px;
    padding-left: 22px;
    font-size: 14px;
  }
  .shortcut .steps b {
    color: var(--rv-text);
    font-weight: 600;
  }
  /* 1.178.0 (o dono, com o print do Caminho e do Copiar: "espaçamento lixo"): embaixo do Copiar, o respiro de todo
     cartão (16 + os 6 do .panel), e no computador o Copiar à direita com 280 px (o PADROES.md, «Botões de ação») */
  .shortcut .field {
    margin-bottom: 16px;
  }
  .copy-row {
    display: grid;
    gap: 8px;
  }
  @media (min-width: 1000px) {
    .copy-row > .btn {
      justify-self: end;
      width: 280px;
    }
  }
  .copy-row input[type="text"] {
    min-width: 0;
    font-family: ui-monospace, monospace;
    font-size: 14px;
  }

  /* ---------- 1.82.0, the pattern of the family ---------- */
  /* the tabs that don't fit: the end where there are more fades, with an arrow */
  .tabs-wrap {
    position: sticky;
    top: 0;
    z-index: 4;
    margin: 0 0 14px;
  }
  .tabs-wrap > .more-tabs {
    position: relative;
    top: auto;
    z-index: 0;
    margin: 0;
  }
  .tabs-fim {
    position: absolute;
    top: 1px;
    bottom: 1px;
    z-index: 1;
    width: 48px;
    display: none;
    align-items: center;
    pointer-events: none;
    color: var(--rv-text);
  }
  .tabs-fim.dir {
    right: 1px;
    justify-content: flex-end;
    padding-right: 6px;
    border-radius: 0 12px 12px 0;
    background: linear-gradient(to right, transparent, var(--rv-bg) 62%);
  }
  .tabs-fim.esq {
    left: 1px;
    padding-left: 6px;
    border-radius: 12px 0 0 12px;
    background: linear-gradient(to left, transparent, var(--rv-bg) 62%);
  }
  .tabs-fim .i {
    width: 18px;
    height: 18px;
    display: block !important;
  }
  .tabs-wrap.tem-dir > .tabs-fim.dir,
  .tabs-wrap.tem-esq > .tabs-fim.esq {
    display: flex;
  }

  /* 1.161.1 (o dono, com o print das abas das Configurações: "Pq os botões ali da aba do Resolvia ficaram tão feios?
     Padronizar em todos os apps da tela de config o padrão ali do correria"): as abas são uma barra, como no CorrerIA, e
     não escolhas em botões: o fundo cinza com a borda fina e a escolhida um tom acima, sem a cor do app */
  .tabs-wrap > .seg.compact.more-tabs {
    display: flex;
    gap: 2px;
    padding: 4px;
    min-height: 50px;
    align-items: center;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .tabs-wrap > .seg.compact.more-tabs > button {
    flex: 1 0 auto;
    height: 40px;
    min-height: 0;
    padding: 0 10px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--rv-muted);
    font-size: 15px;
    font-weight: 500;
    gap: 6px;
  }
  .tabs-wrap > .seg.compact.more-tabs > button.on {
    background: var(--rv-surface);
    color: var(--rv-text);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  :host([dark]) .tabs-wrap > .seg.compact.more-tabs > button.on {
    background: color-mix(in srgb, var(--rv-surface) 84%, var(--rv-text));
  }
  .tabs-wrap > .tabs-fim.dir {
    border-radius: 0 13px 13px 0;
    background: linear-gradient(to right, transparent, var(--rv-surface-2) 62%);
  }
  .tabs-wrap > .tabs-fim.esq {
    border-radius: 13px 0 0 13px;
    background: linear-gradient(to left, transparent, var(--rv-surface-2) 62%);
  }
  @media (max-width: 400px) {
    .tabs-wrap > .seg.compact.more-tabs > button {
      padding: 0 6px;
      font-size: 14px;
    }
  }
  @media (max-width: 360px) {
    .tabs-wrap > .seg.compact.more-tabs {
      gap: 0;
      padding: 3px;
    }
    .tabs-wrap > .seg.compact.more-tabs > button {
      padding: 0 4px;
      font-size: 13.5px;
    }
  }
  /* 1.174.0 (o dono, com o print do Caixa do GerencIA: "são abas, deveria estar no padrão de abas igual das configs. Vale
     para todos os apps"): o Mês, a Semana, o Dia e a Lista do Calendário são abas, as mesmas das Configurações */
  .cal-tools > .seg.compact.cal-modo {
    display: flex;
    gap: 2px;
    padding: 4px;
    min-height: 50px;
    align-items: center;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
    min-width: 0;
  }
  .cal-tools > .seg.compact.cal-modo > button {
    flex: 1 1 auto;
    min-width: 0;
    height: 40px;
    min-height: 0;
    padding: 0 8px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--rv-muted);
    font-size: 15px;
    font-weight: 500;
    gap: 6px;
    white-space: nowrap;
  }
  .cal-tools > .seg.compact.cal-modo > button.on {
    background: var(--rv-surface);
    color: var(--rv-text);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  :host([dark]) .cal-tools > .seg.compact.cal-modo > button.on {
    background: color-mix(in srgb, var(--rv-surface) 84%, var(--rv-text));
  }
  @media (max-width: 480px) {
    .cal-tools > .seg.compact.cal-modo {
      gap: 0;
      padding: 3px;
    }
    .cal-tools > .seg.compact.cal-modo > button {
      flex: 1 1 0;
      flex-direction: column;
      height: 52px;
      gap: 3px;
      padding: 0 2px;
      font-size: 14px;
      line-height: 1.1;
    }
  }
  @media (max-width: 340px) {
    .cal-tools > .seg.compact.cal-modo > button {
      font-size: 13px; /* em 320 px, «Semana» encostava na borda */
    }
  }
  /* every title of an option or a field with its icon; no line between the options of a section (the lists with the
     square of the icon keep it) */
  .label:has(> .lbl-ic),
  .flabel:has(> .lbl-ic) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lbl-ic {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .row .grow:has(> .label > .lbl-ic) > .hint {
    padding-left: 26px;
    white-space: normal;
  }
  .panel > .row:not(:has(> .tile)):not(:has(> .em-icon)),
  .sub-box > .row:not(:has(> .tile)):not(:has(> .em-icon)) {
    border-top: 0;
  }
  /* the sub-options: in a box under the switch, to see whose they are */
  .sub-op {
    padding: 0 0 14px 26px;
  }
  .sub-box {
    padding: 12px 14px 14px;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .sub-box > .ai-state {
    padding: 0;
    margin: 0;
    background: none;
  }
  .sub-box > .row:first-child {
    padding-top: 0;
  }
  .sub-box > .row:last-child {
    padding-bottom: 0;
  }
  .sub-box > .ai-actions {
    margin-top: 12px;
  }
  @media (max-width: 360px) {
    .sub-op {
      padding-left: 10px;
    }
    .sub-box {
      padding: 10px;
    }
  }
  .sub-box.sensor-list {
    display: grid;
    padding: 4px 14px;
  }
  .sensor-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    padding: 9px 0;
    border-top: 1px solid var(--rv-line);
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .sensor-row:first-child {
    border-top: 0;
  }
  .sensor-row code {
    font-size: 13px;
    padding: 1px 6px;
    border-radius: 6px;
    background: var(--rv-bg);
    color: var(--rv-text);
    overflow-wrap: anywhere;
  }
  /* the title of each screen and each window with its icon */
  .page-title:has(> .page-ic) {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .page-title > .page-ic {
    width: 42px;
    height: 42px;
    border-radius: 12px;
  }
  .page-title > .page-ic .i {
    width: 23px;
    height: 23px;
  }
  .sheet-head h3:has(> .sh-ic) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .sh-ic {
    flex: none;
    width: 32px;
    height: 32px;
    padding: 7px;
    border-radius: 9px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .text-btn:has(> .i) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .text-btn > .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .pick > .i + span {
    min-width: 0;
  }
  /* every card with a heading folds (a tap on it, the arrow at the end); each field of choices of a window too */
  .panel.dobra > .fold-head,
  .sheet .field.dobravel > .flabel,
  .sheet .field.dobravel > .flabel-row {
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .panel.dobra > .fold-head {
    position: relative;
    /* 1.155.0: a seta vai para dentro (--seta-x, o _setas): o lugar dela cresce junto */
    padding-right: calc(30px + max(var(--seta-x, 0px), 0px)) !important;
  }
  .sheet .field.dobravel > .flabel {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  /* 1.115.0: the title with a control beside it (Horário with Dia todo): the arrow after the control */
  .sheet .field.dobravel > .flabel-row {
    justify-content: flex-start;
    gap: 8px;
  }
  .sheet .field.dobravel > .flabel-row > .flabel {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .sheet .field.dobravel > .flabel-row > .mini-switch {
    margin-left: auto;
  }
  .sheet .field.dobravel.shut > .flabel-row > .mini-switch {
    display: none;
  }
  .panel.dobra > .fold-head::after,
  .sheet .field.dobravel > .flabel::after,
  .sheet .field.dobravel > .flabel-row::after {
    content: "";
    flex: none;
    width: 20px;
    height: 20px;
    background: var(--rv-muted);
    -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / 20px no-repeat;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / 20px no-repeat;
    transition: transform 0.2s;
  }
  .panel.dobra > .fold-head::after {
    position: absolute;
    right: var(--seta-x, 0px);
    top: 50%;
    margin-top: -10px;
  }
  .sheet .field.dobravel > .flabel::after {
    margin-left: auto;
    order: 2;
  }
  .sheet .field.dobravel.shut > .flabel-row::after {
    margin-left: auto;
  }
  /* closed: what is chosen or written, after the title */
  .sheet .field > .flabel > .fl-val,
  .sheet .field > .flabel-row > .flabel > .fl-val {
    display: none;
  }
  /* 1.115.0: closed, what is chosen or written comes after the title, also in the fields without their own .fl-val */
  .sheet .field.dobravel.shut > .flabel[data-val]::before {
    content: "· " attr(data-val);
    order: 1;
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .sheet .field.dobravel.shut > .flabel-row > .flabel > .fl-val,
  .sheet .field.dobravel.shut > .flabel > .fl-val {
    display: block;
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .panel.dobra.fechada > .fold-head::after,
  .sheet .field.dobravel.shut > .flabel::after,
  .sheet .field.dobravel.shut > .flabel-row::after {
    transform: rotate(-90deg);
  }
  .panel.dobra.fechada > :not(.fold-head),
  .sheet .field.dobravel.shut > :not(.flabel):not(.flabel-row),
  /* 1.117.2: o que vem logo depois do campo e é dele (o aviso e o Sem prazo do Prazo, a Próxima da manutenção) fecha junto */
  .sheet .field.dobravel.shut + .com-prev,
  .sheet .field.dobravel.shut + .com-prev + .com-prev {
    display: none !important;
  }
  /* 1.174.2 (padrão do GerencIA): linha fina separando campos fixos (como Nome/Título) dos campos dobráveis */
  .sheet .field:not(.dobravel):has(+ .field.dobravel) {
    border-bottom: 1px solid var(--rv-line);
    padding-bottom: 18px;
  }
  .sheet .field.dobravel + .field:not(.dobravel) {
    border-top: 1px solid var(--rv-line);
    padding-top: 18px;
  }
  .cat-pick .pick .cat-dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
  }
  .panel.dobra.fechada > .fold-head {
    margin-bottom: 0;
  }
  .panel.dobra.fechada > .mais-head {
    padding-bottom: 16px;
  }
  /* 1.165.2 (o dono: "A borda de baixo o espaçamento dos cards está fora do padrão, menor que a borda de cima"; "coloca como
     padrão isso e revisa todos os apps"; o PADROES.md, «Seções e ícones»): fechado, o mesmo respiro embaixo do título que em
     cima (o do cartão mais o do título) */
  .panel.dobra.fechada > .bills-head,
  .panel.dobra.fechada > .meds-head {
    padding-bottom: 10px;
  }
  .panel.dobra.fechada > .chores-head {
    padding-bottom: 12px;
  }
  .panel.agenda.dobra.fechada > .fold-head {
    padding-bottom: 8px;
  }
  .panel.cat-sec.dobra.fechada > .fold-head {
    padding-bottom: 4px;
  }
  .panel.chores.dobra.fechada > .mais-head {
    padding-bottom: 12px;
  }
  .panel.alto-lista > .agrupar.fechado:first-child {
    margin-top: 0;
  }
  .panel.dobra > .fold-head:focus-visible,
  .sheet .field.dobravel > .flabel:focus-visible,
  .sheet .field.dobravel > .flabel-row:focus-visible {
    outline: 2px solid var(--rv-accent);
    outline-offset: 2px;
    border-radius: 10px;
  }
  /* inside a box of sub-options, the choices two by row, as everywhere */
  .sub-box .chip-row:not(.care-pick):not(.quem) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7em), 1fr));
    gap: 8px;
  }
  .sub-box .chip-row .pick {
    justify-content: center;
    min-width: 0;
  }
  /* the buttons of the Agora (Tomei, Paguei, Feito, Entregue), the camera and the toast with their icons */
  .dose-btn,
  .cam-done,
  .toast button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
  }
  .dose-btn > .i,
  .cam-done > .i,
  .toast button > .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  /* 1.163.0 (o PADROES.md, «Espaçamentos»; o dono: "espaçamentos devem ter um padrão"): entre dois blocos de uma tela, 18 px
     (a busca, o cartão do Filtros e do Agrupar por, as abas, cada cartão); a linha sem cartão (a da contagem com o
     Selecionar, a do Abrir tudo sozinha, o mês do Calendário com as setas), a 8 px do bloco de cima e do de baixo */
  .panel.alto-lista {
    margin-bottom: 18px;
  }
  .page > .res-head {
    margin: -10px 2px 8px;
  }
  .page > .dobrar-linha {
    margin: -10px 0 8px;
  }
  .tabs-wrap {
    margin-bottom: 18px;
  }
  .hero-ev {
    margin-bottom: 18px;
  }
  .cal-top {
    margin: -10px 0 8px 2px;
  }
  .cal-tools,
  .month,
  .day-busca {
    margin-bottom: 18px;
  }
  /* 1.215.0 (o dono, com os prints do Recompensas e do Rotinas: "Cards fora do tamanho padrão, revisar todos os apps, os
     cards devem ter uma altura padrão em TODOS os APPS"): fechado, todo cartão com título tem a mesma altura, 78 px por
     dentro (o respiro de 20 px, o quadrado de 38 px e o respiro de 20 px), com o título no meio; antes, de 64 a 89 px */
  .panel.dobra.fechada {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
  }
  .panel.dobra.fechada > .fold-head {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    min-height: 78px;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 8px !important;
    padding-bottom: 8px !important;
  }
  /* 40 px para o dedo (o tests/regua.py confere): a área do toque cresce em volta do que é pequeno, sem mudar o desenho */
  @media (max-width: 999.98px), (pointer: coarse) {
    :where(.brand.marca, .pick, .chat-ed-open, .uso-ult > summary, .uso-onde > summary, .ronda-ult > summary, .text-btn, .ad-chip, .btn-pts, .ext-day) { position: relative; }
    :where(.brand.marca, .pick, .chat-ed-open, .uso-ult > summary, .uso-onde > summary, .ronda-ult > summary, .text-btn, .ad-chip, .btn-pts, .ext-day)::before { content: ""; position: absolute; left: 50%; top: 50%; width: max(100%, 40px); height: max(100%, 40px); transform: translate(-50%, -50%); }
    .field.dobravel > .flabel { padding-block: 10px; margin-block: -10px; }
    .field.dobravel > .flabel-row { padding-block: 5px; margin-block: -5px; }
  }
`;
