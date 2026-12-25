// Agora › a folhinha e o Resumo (1.182.0; o dono: "no agora do cronologia faltou a parte de resumos e um card bonitinho
// algo para ficar aparecendo, igual o resolvia, inventaria, etc..."). 1.183.0 (o dono, com o caderno igual ao do ResolvIA:
// "deixa diferente para que cada app tenha a sua 'assinatura' na entrada"): a folhinha, o calendário de mesa da casa: a
// faixa do mês e do ano na cor do app, com as duas argolas; a folha do dia (o número grande e o dia da semana) e, ao lado,
// o olá e o que ainda falta hoje; sem nada, o carimbo EM DIA; embaixo, as folhas dos próximos dias. No computador, ao lado
// dela, o cartão Resumo (o _renderHomeFacts do ResolvIA): uma linha por assunto, que leva ao cartão dele; os dois ficam no
// alto da grade dos cartões (filaDoAgora). Na Tela cheia, nada disso.
// Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG, css } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { greeting, plural, ymd, hm, startOfDay, fromYmd, dayLabel, MONTHS, WEEKDAYS, cap } from "./util.js";
import { formatMoney } from "../../cronologia/rootfs/app/lib/kinds.js";
import { routineLate } from "./models.js";
import { proximos } from "../../cronologia/rootfs/app/lib/feriados.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

/** Até 2 nomes, «e mais N» depois. */
export const nomes = (lista) => (lista.length > 2 ? `${lista.slice(0, 2).join(", ")} e mais ${lista.length - 2}` : lista.join(", "));

/** Os cartões do Agora que ocupam a largura toda no computador (styles.js, .now-grade); os outros, meia largura. */
const LARGOS = new Set(["gavisos", "home", "todos"]);

/**
 * 1.221.0 (o PADROES.md, «Tela grande»: «sem buraco embaixo de um cartão baixo»; a folhinha ficava solta no meio, com 200 px
 * vazios em cima e embaixo): os cartões do Agora no computador, na grade em que a folhinha e o Resumo são os dois primeiros. A
 * ordem é a da pessoa, com o primeiro grupo de meia largura antes dos largos que vinham na frente dele: ele começa embaixo da
 * folhinha. solo: um só de meia largura fica na largura toda (1.153.0), e a folhinha e o Resumo, com a mesma altura.
 */
export function filaDoAgora(ids) {
  const meia = (id) => !LARGOS.has(id);
  if (ids.filter(meia).length < 2) return { fila: ids, solo: true };
  const de = ids.findIndex(meia);
  let ate = de;
  while (ate < ids.length && meia(ids[ate])) ate++;
  return { fila: [...ids.slice(de, ate), ...ids.slice(0, de), ...ids.slice(ate)], solo: false };
}

/**
 * O que ainda falta hoje, de quem olha: as doses não tomadas (as puladas não contam), as rotinas não feitas e as tarefas
 * com prazo hoje ou atrasadas (nas férias, a casa e as tarefas descansam), e as contas que vencem hoje ou já venceram.
 */
export function hojeFalta(c, now) {
  const ix = c._ix();
  const away = c._awayNow();
  const meds = (ix.meds || []).filter((m) => m.state !== "pulado");
  const medsFalta = meds.filter((m) => !m.taken);
  const rot = away ? [] : ix.routines || [];
  const rotFalta = rot.filter((r) => !r.done);
  const todos = away ? [] : c._todos().items.filter((t) => !t.done && !t.undated && (t.overdue || t.days === 0));
  const hoje = ymd(startOfDay(now));
  const abertas = c._billsList().filter((b) => !b.paid);
  const contas = abertas.filter((b) => b.overdue || b.due <= hoje);
  const atrasados = [
    ...medsFalta.filter((m) => m.state === "atrasado").map((m) => ({ nome: m.summary, card: "remedios-hoje" })),
    ...rotFalta.filter((r) => routineLate(r, now)).map((r) => ({ nome: r.summary, card: "casa" })),
    ...todos.filter((t) => t.overdue).map((t) => ({ nome: t.summary, card: "tarefas" })),
    ...contas.filter((b) => b.overdue).map((b) => ({ nome: b.title, card: "contas" })),
  ];
  const acabando = c._acabando().filter((e) => !e.na_lista); // 1.232.0: não é de hoje, mas pede uma compra
  return { meds, medsFalta, rot, rotFalta, todos, abertas, contas, atrasados, acabando, total: medsFalta.length + rotFalta.length + todos.length + contas.length };
}

export const AgoraResumoMixin = (Base) =>
  class extends Base {
    /**
     * 1.190.0 (o dono: «os feriados aparecem no calendário»): na folhinha, o feriado de hoje ou o próximo, em até 7 dias,
     * com o nome; sem nenhum, nada.
     */
    _feriadoFolhinha(now) {
      if (this._app("feriados", true) === false) return nothing; // 1.192.0: Opções › Feriados desligado
      const hoje = ymd(startOfDay(now));
      const f = proximos(hoje, 1)[0];
      if (!f || (fromYmd(f.data) - startOfDay(now)) / 86400000 > 7) return nothing;
      const quando = f.data === hoje ? "Hoje é feriado" : `Feriado ${dayLabel(fromYmd(f.data), now, { long: false, cap: false })}`;
      return html`<div class="fl-feriado">${icon("party-popper")}<span>${quando}: ${f.nome}</span></div>`;
    }

    /** A folhinha do alto do Agora; antes de o índice chegar, nada (senão diria «em dia» à toa). */
    _renderNowHero(now) {
      if (!this._home) return nothing;
      const f = hojeFalta(this, now);
      const bits = [
        f.medsFalta.length ? plural(f.medsFalta.length, "remédio", "remédios") : "",
        f.rotFalta.length ? plural(f.rotFalta.length, "rotina", "rotinas") : "",
        f.todos.length ? plural(f.todos.length, "tarefa", "tarefas") : "",
        f.contas.length ? plural(f.contas.length, "conta", "contas") : "",
        f.acabando.length ? plural(f.acabando.length, "remédio acabando", "remédios acabando") : "",
      ].filter(Boolean);
      const acaba = f.acabando.length;
      return html`<div class="folhinha now-hero">
        <div class="fl-topo"><span class="fl-argola" aria-hidden="true"></span><span class="fl-argola" aria-hidden="true"></span><span class="fl-mes">${MONTHS[now.getMonth()]}</span><span class="fl-ano">${now.getFullYear()}</span></div>
        <div class="fl-folha">
          <div class="fl-dia"><b class="fl-num">${now.getDate()}</b><span class="fl-sem">${cap(WEEKDAYS[now.getDay()])}</span></div>
          <div class="fl-info">
            <div class="fl-ola">${greeting(this._userName(), now)}</div>
            ${f.total
              ? html`<div class="fl-big">${f.total}<small>para hoje${f.atrasados.length ? `, ${plural(f.atrasados.length, "atrasado", "atrasados")}` : ""}</small></div>
                  <div class="fl-sub">${bits.join(" · ")}</div>`
              : acaba
              ? html`<div class="fl-big">${acaba}<small>${acaba === 1 ? "remédio acabando" : "remédios acabando"}</small></div>
                  <div class="fl-sub">${nomes(f.acabando.map((e) => e.nome))}</div>`
              : html`<div class="fl-big">Tudo<small>em dia</small></div>
                  <div class="fl-sub">Nada pendente hoje. Aproveita.</div>`}
            ${this._feriadoFolhinha(now)}
            ${f.total || acaba ? nothing : html`<div class="fl-carimbo">EM DIA</div>`}
          </div>
        </div>
        <div class="fl-baixo" aria-hidden="true"></div>
        <div class="fl-baixo dois" aria-hidden="true"></div>
      </div>`;
    }

    /** Leva ao cartão do Agora (aberto, se estava fechado: o fechado sempre tem o título que fecha). */
    _irCartao(id) {
      const el = this.renderRoot.querySelector(`#${id}`);
      if (!el) return;
      if (el.classList.contains("fechada")) this._toggleFold(el.querySelector(":scope > .fold-head"));
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    /** As linhas do Resumo: cada uma {ic, tom, nome, valor, lado, ir}. */
    _resumoLinhas(now, { current = null, next = null } = {}) {
      const f = hojeFalta(this, now);
      const ir = (id) => () => this._irCartao(id);
      const out = [];
      if (f.atrasados.length) out.push({ ic: "circle-alert", tom: "late", nome: "Atrasados", valor: nomes(f.atrasados.map((a) => a.nome)), lado: String(f.atrasados.length), ir: ir(f.atrasados[0].card) });
      if (current) out.push({ ic: "clock-3", tom: "accent", nome: "Agora", valor: current.summary, lado: `até ${hm(current.end)}`, ir: () => this._openEvent(current) });
      if (next) out.push({ ic: "calendar-clock", tom: "accent", nome: "A seguir", valor: next.summary, lado: hm(next.start), ir: () => this._openEvent(next) });
      if (f.meds.length) {
        const prox = f.medsFalta[0];
        const tomados = f.meds.length - f.medsFalta.length;
        out.push({ ic: "pill", tom: f.medsFalta.some((m) => m.state === "atrasado") ? "late" : "accent", nome: "Remédios", valor: prox ? `${prox.summary}${prox.who ? ` · ${prox.who}` : ""}` : "Todos tomados", lado: `${tomados}/${f.meds.length}`, ir: prox ? ir("remedios-hoje") : null });
      }
      if (f.acabando.length) out.push({ ic: "package", tom: f.acabando.some((e) => e.dias === 0) ? "late" : "gold", nome: "Acabando", valor: nomes(f.acabando.map((e) => e.nome)), lado: String(f.acabando.length), ir: ir("remedios-hoje") });
      if (f.rot.length) {
        const prox = f.rotFalta[0];
        out.push({ ic: "spray-can", tom: f.rotFalta.some((r) => routineLate(r, now)) ? "late" : "ok", nome: "Rotinas", valor: prox ? prox.summary : "Tudo feito hoje", lado: `${f.rot.length - f.rotFalta.length}/${f.rot.length}`, ir: prox ? ir("casa") : null });
      }
      if (f.todos.length) out.push({ ic: "list-checks", tom: f.todos.some((t) => t.overdue) ? "late" : "violet", nome: "Tarefas", valor: nomes(f.todos.map((t) => t.summary)), lado: String(f.todos.length), ir: ir("tarefas") });
      if (f.abertas.length) {
        const b = f.abertas[0];
        const hoje = ymd(startOfDay(now));
        const quando = b.overdue ? "atrasada" : b.due === hoje ? "vence hoje" : `vence ${dayLabel(fromYmd(b.due), now, { long: false, cap: false })}`;
        out.push({ ic: "receipt", tom: b.overdue ? "late" : "gold", nome: "Contas", valor: `${b.title} · ${quando}`, lado: b.value != null ? formatMoney(b.value) : String(f.abertas.length), ir: ir("contas") });
      }
      if (!out.length) out.push({ ic: "circle-check", tom: "ok", nome: "Hoje", valor: "Nada pendente", lado: "Em dia", ir: null });
      return out;
    }

    /** O cartão Resumo (só no computador, ao lado da folhinha). */
    _renderNowResumo(now, quando = {}) {
      if (!this._home) return nothing;
      const linhas = this._resumoLinhas(now, quando);
      return html`<section class="panel home-resumo" id="agora-resumo">
        ${this._panelHead("clipboard-list", "accent", "Resumo")}
        <dl class="facts">
          ${linhas.map(
            (l) => html`<div class="fact-row ${l.ir ? "go" : ""}" role=${l.ir ? "link" : "group"} tabindex=${l.ir ? "0" : "-1"} @click=${l.ir || nothing} @keydown=${l.ir ? (e) => e.key === "Enter" && !e.isComposing && e.keyCode !== 229 && l.ir() : nothing}>
              <dt><span class="sec-ic ${l.tom}" aria-hidden="true">${icon(l.ic)}</span>${l.nome}</dt>
              <dd>${l.valor}</dd>
              <dd class="fv ${l.tom === "late" ? "late" : ""}">${l.lado}</dd>
            </div>`,
          )}
        </dl>
      </section>`;
    }
  };

// A folhinha (a assinatura da CronologIA no Agora), o lado dela e o Resumo (o do ResolvIA).
export const agoraResumoStyles = css`
  .folhinha {
    position: relative;
    margin: 24px 4px 18px;
    filter: drop-shadow(0 6px 14px rgb(0 0 0 / 0.1));
  }
  .fl-topo {
    position: relative;
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 16px 20px 12px;
    border-radius: 16px 16px 0 0;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-family: var(--rv-display);
    text-transform: uppercase;
    letter-spacing: 1.5px;
  }
  /* as duas argolas do calendário de mesa, passando pela faixa */
  .fl-argola {
    position: absolute;
    top: -13px;
    left: 24%;
    width: 13px;
    height: 27px;
    border: 3px solid var(--rv-text-2);
    border-radius: 7px;
    opacity: 0.85;
  }
  .fl-argola + .fl-argola {
    left: auto;
    right: 24%;
  }
  .fl-argola::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -6px;
    width: 9px;
    height: 9px;
    margin-left: -4.5px;
    border-radius: 50%;
    background: var(--rv-bg);
    box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.35);
  }
  .fl-mes {
    font-size: 20px;
    font-weight: 700;
  }
  .fl-ano {
    margin-left: auto;
    font-size: 15px;
    font-weight: 600;
    opacity: 0.8;
  }
  /* a folha do dia, com o picotado em cima (onde se arranca a de ontem) */
  .fl-folha {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 18px;
    align-items: center;
    padding: 20px 20px 20px 18px;
    background-color: var(--rv-surface);
    background-image: radial-gradient(circle at 6px 0, var(--rv-bg) 2.5px, transparent 3px);
    background-size: 12px 8px;
    background-repeat: repeat-x;
    color: var(--rv-text);
    border: 1px solid var(--rv-line);
    border-top: 0;
    border-radius: 0 0 16px 16px;
  }
  .fl-dia {
    display: grid;
    justify-items: center;
    min-width: 76px;
    padding-right: 18px;
    border-right: 2px dashed var(--rv-line);
  }
  .fl-num {
    font-family: var(--rv-display);
    font-size: clamp(56px, 16vw, 84px);
    font-weight: 800;
    line-height: 0.9;
    color: var(--rv-accent-ink);
    font-variant-numeric: tabular-nums;
  }
  /* 1.211.0 (a skill padroes-tela: «Nunca maiúsculas espaçadas num título»): o dia da semana em frase normal («Sexta») */
  .fl-sem {
    margin-top: 6px;
    font-size: 15px;
    font-weight: 500;
    color: var(--rv-muted);
  }
  .fl-ola {
    margin-bottom: 6px;
    font-size: 15px;
    font-weight: 500;
    color: var(--rv-muted);
  }
  .fl-big {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
    font-family: var(--rv-display);
    font-size: clamp(36px, 10vw, 52px);
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .fl-big small {
    font-size: 20px;
    font-weight: 600;
  }
  .fl-sub {
    margin-top: 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  .fl-feriado {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-late);
  }
  .fl-feriado svg {
    width: 16px;
    height: 16px;
    flex: none;
  }
  /* 1.222.0: no celular o carimbo tem a linha dele, e não cai em cima do texto */
  @media (max-width: 600px) {
    .folhinha .fl-carimbo {
      position: static;
      width: fit-content;
      margin: 8px 0 0 auto;
    }
  }
  .fl-carimbo {
    position: absolute;
    right: 18px;
    bottom: 18px;
    padding: 4px 10px 3px;
    border: 3px solid var(--rv-accent-ink);
    border-radius: 10px;
    color: var(--rv-accent-ink);
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 1.5px;
    opacity: 0.4;
    transform: rotate(-8deg);
    animation: fl-carimbo 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  @keyframes fl-carimbo {
    from {
      transform: rotate(-8deg) scale(1.6);
      opacity: 0;
    }
  }
  /* as folhas dos próximos dias, embaixo */
  .fl-baixo {
    height: 6px;
    margin: 0 9px;
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-top: 0;
    border-radius: 0 0 12px 12px;
  }
  .fl-baixo.dois {
    margin: 0 18px;
  }
  @media (max-width: 360px) {
    .fl-folha {
      gap: 14px;
      padding: 18px 14px;
    }
    .fl-dia {
      min-width: 62px;
      padding-right: 14px;
    }
  }
  .facts {
    display: none;
  }
  @media (min-width: 1000px) {
    /* 1.202.0 (o dono: "deixar alinhado, veja que o card de remédios está maior que o card de resumo em cima e o procurar"):
       as mesmas colunas dos cartões; 1.221.0: na própria grade deles (o .now-grade), a folhinha à esquerda e o Resumo à
       direita, com o alto na mesma linha, e o primeiro cartão embaixo da folhinha. Para ficar com a altura do Resumo, quem
       cresce é a folha do dia */
    .now-grade > .folhinha {
      grid-column: 1;
      display: flex;
      flex-direction: column;
      margin: 0 0 18px;
    }
    .now-grade > .folhinha > .fl-folha {
      flex: 1 0 auto;
    }
    .now-grade > .panel.home-resumo {
      grid-column: 2;
      padding: 0 0 4px;
    }
    .now-grade > .home-resumo + * {
      grid-column: 1;
    }
    /* (o ícone de cada linha embaixo do ícone do título) */
    .facts {
      display: grid;
      margin: 0;
      padding: 0 18px;
      container-type: inline-size;
    }
    .fact-row {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr) auto;
      gap: 12px;
      align-items: center;
      padding: 9px 0;
      border-bottom: 1px solid var(--rv-line);
    }
    .fact-row:last-child {
      border-bottom: 0;
    }
    .fact-row.go {
      cursor: pointer;
    }
    .fact-row dt {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--rv-muted);
      font-size: 14px;
    }
    .fact-row .sec-ic {
      display: grid;
      place-items: center;
      flex: none;
      width: 32px;
      height: 32px;
      border-radius: 9px;
    }
    .fact-row .sec-ic .i {
      width: 18px;
      height: 18px;
    }
    .fact-row dd {
      margin: 0;
      min-width: 0;
      overflow-wrap: anywhere; /* 1.222.0: o nome inteiro (a 1000 px saía com «…») */
      font-weight: 500;
    }
    .fact-row .fv {
      font-family: var(--rv-display);
      font-size: 18px;
      font-weight: 600;
      text-align: right;
    }
    .fact-row .fv.late {
      color: var(--rv-late);
    }
    @container (max-width: 420px) {
      .fact-row {
        grid-template-columns: minmax(0, 1fr) auto;
        row-gap: 0;
      }
      .fact-row dd:not(.fv) {
        grid-row: 2;
        grid-column: 1 / -1;
        padding-left: 44px;
      }
    }
  }
`;
