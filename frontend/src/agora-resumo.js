// Agora › o caderno e o Resumo (1.182.0; o dono: "no agora do cronologia faltou a parte de resumos e um card bonitinho
// algo para ficar aparecendo, igual o resolvia, inventaria, etc..."). O caderno do ResolvIA (o _renderHero dele): o olá, o
// que ainda falta hoje e, sem nada, o carimbo EM DIA. No computador, ao lado dele, a busca e o cartão Resumo (o
// _renderHomeFacts do ResolvIA): uma linha por assunto, que leva ao cartão dele. Na Tela cheia, nada disso.
// Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG, css } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { greeting, plural, ymd, hm, startOfDay, fromYmd, dayLabel } from "./util.js";
import { formatMoney } from "../../cronologia/rootfs/app/lib/kinds.js";
import { routineLate } from "./models.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

/** Até 2 nomes, «e mais N» depois. */
export const nomes = (lista) => (lista.length > 2 ? `${lista.slice(0, 2).join(", ")} e mais ${lista.length - 2}` : lista.join(", "));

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
  return { meds, medsFalta, rot, rotFalta, todos, abertas, contas, atrasados, total: medsFalta.length + rotFalta.length + todos.length + contas.length };
}

export const AgoraResumoMixin = (Base) =>
  class extends Base {
    /** O cartão de caderno do alto do Agora; antes de o índice chegar, nada (senão diria «em dia» à toa). */
    _renderNowHero(now) {
      if (!this._home) return nothing;
      const f = hojeFalta(this, now);
      const bits = [
        f.atrasados.length ? plural(f.atrasados.length, "atrasado", "atrasados") : "",
        f.medsFalta.length ? plural(f.medsFalta.length, "remédio", "remédios") : "",
        f.rotFalta.length ? plural(f.rotFalta.length, "rotina", "rotinas") : "",
        f.todos.length ? plural(f.todos.length, "tarefa", "tarefas") : "",
        f.contas.length ? plural(f.contas.length, "conta", "contas") : "",
      ].filter(Boolean);
      return html`<div class="hero now-hero">
        <div class="rings">${Array.from({ length: 9 }, () => html`<span class="ring"></span>`)}</div>
        <div class="hero-card">
          <div class="hero-kicker">${greeting(this._userName(), now)}</div>
          ${f.total
            ? html`<div class="hero-big">${f.total}<small>para hoje</small></div>
                <div class="hero-sub">${bits.join(" · ")}</div>`
            : html`<div class="hero-big">Tudo<small>em dia</small></div>
                <div class="hero-sub">Nada pendente hoje. Aproveita.</div>
                <div class="stamp">EM DIA</div>`}
          <div class="hero-fold"></div>
        </div>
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

    /** O cartão Resumo (só no computador, ao lado do caderno). */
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

// O CSS do caderno (.hero, .hero-card, .rings…) já está no styles.js; aqui o lado dele e o Resumo (o do ResolvIA).
export const agoraResumoStyles = css`
  .facts,
  .home-side > .panel.home-resumo {
    display: none;
  }
  @media (min-width: 1000px) {
    .home-top {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
      gap: 40px;
      align-items: center;
      margin: 0 0 18px;
    }
    .home-top .hero {
      margin: 18px 4px 0;
    }
    .home-side {
      margin: 0;
      min-width: 0;
    }
    .home-side > .panel.home-resumo {
      display: block;
      margin: 0;
    }
    .facts {
      display: grid;
      margin: 0;
      container-type: inline-size;
    }
    .fact-row {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr) auto;
      gap: 12px;
      align-items: center;
      padding: 9px 4px;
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
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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
