// Mais › Configurações › Integrações › Uso da IA, like the EconomIA: today, 7 days and this month,
// a bar per day (tap to see that day), the cost and, folded at the end of the card, where to see the use of each provider
// and the last calls, like the CorrerIA (the arrow that turns and the icon before the name).
// Shared by the CronologIA, the ResolvIA and the MemorIA (same file in the 3; tools/iguais.py).
// Organized like the CorrerIA 1.137.1 (o dono: "organizar isso aqui, olha a zona"; depois: "gostei, pode seguir assim no uso da
// ia para todos os apps"): the tiles, the bars and the day; the cost, when there is one; the notes, folded; the Últimos pedidos
// at the end. Each part has its own small title and its own gap. With the Agrupar por of the CorrerIA, the «Em 7 dias» with the
// kinds left (the owner: "agora que tem o agrupar que mostra token e número de pedidos, isso aqui me pareceu desnecessário,
// não acha? tirar fora esse em 7 dias de todos os apps").
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
// the generic names; each app gives its own (kinds), that say what each one is and where it comes from (the owner: "tudo que
// chama a IA precisa ter um nome claro do que é"; "sugestões do que? é as sugestões do Agora, do comece por aqui?")
const KIND = { mensagem: "Mensagens", fotos: "Fotos", sugestao: "Sugestões", conversa: "Conversa por chat", anexo: "Anexos", arquivo: "Arquivos pelo CorrerIA" };
// o dono: "«chamada» vira «pedido» e «cota» vira «limite»" (só o texto; os nomes no código ficam)
const RESULT = { erro: "erro", cota: "recusado pelo limite", formato: "resposta fora do formato" };
const pad = (n) => String(n).padStart(2, "0");
const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOf = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
/** An icon of the title of a fold (17 px, .ic-s). */
const iconS = (name) =>
  html`<svg class="ic-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || "")}</svg>`;
/** The arrow of a fold (turns when open), like the CorrerIA. */
const chevron = html`<svg class="ic-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>`;
const n1 = (v) => String(Math.round(v * 10) / 10).replace(".", ",");
const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || "")}</svg>`;
/** The small title of a part of the card (Custo pelo CorrerIA), with its icon, like the Como configurar of the family. */
const subTitle = (ic, text) => html`<div class="uso-sub">${icon(ic)}<span>${text}</span></div>`;
/** US$ 0,09 in a cost tile; below one cent, US$ 0 and «menos de 1 centavo» under it (like the CorrerIA). */
const costTile = (k, v) =>
  html`<div class="uso-tile din"><span class="k">${k}</span>${v > 0 && v < 0.01 ? html`<span class="v">US$\u00a00</span><span class="s">menos de 1 centavo</span>` : html`<span class="v">US$\u00a0${(Math.round((v || 0) * 100) / 100).toFixed(2).replace(".", ",")}</span>`}</div>`;
/** 850 tokens, 1,2 mil tokens. */
export const kTokens = (n) => (n >= 1000 ? `${n1(n / 1000)} mil` : String(Math.round(n || 0)));
const calls = (n) => `${n} ${n === 1 ? "pedido" : "pedidos"}`;
// the Claude and the Gemini of the CorrerIA (lib/correria.js, CENTRAL_IAS): the same name in every app
const CENTRAL = { "correria.claude": "Claude pelo CorrerIA", "correria.gemini": "Gemini pelo CorrerIA" };
/** The id of the AI chosen, in words, when it is not in the list any more: the ones of the CorrerIA (correria.claude: Claude
 *  pelo CorrerIA) and one that left Home Assistant, its code written as a name (ai_task.google_ai_task: Google AI Task). */
export const aiLabel = (id) =>
  CENTRAL[id] ||
  String(id || "")
    .replace(/^[^.]*\./, "")
    .split("_")
    .map((p) => (p === "ai" ? "AI" : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
const aiName = (id, names = {}) => CENTRAL[id] || names[id] || aiLabel(id) || "padrão do Home Assistant";
/** US$ 0,0042: what a call by the CorrerIA cost (the estimate of the CorrerIA); the sign and the number never apart. */
export const usd = (v) => `US$\u00a0${(v >= 0.01 ? v.toFixed(2) : v.toFixed(4)).replace(".", ",")}`;
const when = (iso, now) => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  const t = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return ymdOf(d) === ymdOf(now) ? `hoje ${t}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${t}`;
};

// Where the exact use and the balance are, for each provider of the AIs in use (by the entity id and its name; one
// line for each: Google for the chat and Claude for the photos shows both). The addresses are the ones each provider
// documents: the Gemini API in Google AI Studio (Dashboard > Usage; the credits in Billing), the Claude API in the
// Claude Console (Usage; the credit balance in Settings > Billing).
const link = (href, text) => html`<a href=${href} target="_blank" rel="noopener">${text}</a>`;
const PROVIDERS = [
  [/google|gemini/, () => html`Gemini: veja o consumo e o limite no ${link("https://aistudio.google.com/", "Google AI Studio")}, em Dashboard › Usage. O saldo fica em Billing.`],
  [/openai|chatgpt|gpt/, () => html`OpenAI: veja o consumo e o custo em ${link("https://platform.openai.com/usage", "platform.openai.com/usage")}.`],
  [/anthropic|claude/, () => html`Claude: veja o consumo e o custo no ${link("https://platform.claude.com/usage", "Claude Console")}. O saldo fica em ${link("https://platform.claude.com/settings/billing", "Billing")}.`],
];
// the fold of the notes: open or closed, only the session remembers (a variable here, like the S.usoOndeAberto of the CorrerIA)
let whereOpen = false;
// o dono: "Uso da IA nas configurações deixar em uma linha só ela inteira separando histórico e consultas em 2 colunas para
// melhor organização, vale para todos os apps": no computador, os Últimos pedidos ficam na coluna da direita, abertos de
// início; depois, como a pessoa deixou (só a sessão lembra)
let lastOpen = null;
const DESK = "(min-width: 1000px)";
function provider(ids, names = {}) {
  const j = ids.filter((id) => !CENTRAL[id]).map((id) => `${id} ${names[id] || ""}`).join(" ").toLowerCase();
  const found = PROVIDERS.filter(([re]) => re.test(j)).map(([, note]) => html`<p class="uso-note">${note()}</p>`);
  // the key is the CorrerIA's: the use and the limit of each app are there
  if (ids.some((id) => CENTRAL[id])) found.push(html`<p class="uso-note">Claude e Gemini pelo CorrerIA: o consumo e o custo ficam no Uso da IA do CorrerIA; o limite de cada app, em Chaves para os apps.</p>`);
  if (!found.length) return nothing; // T5 da revisão dos textos: sem a nota que não diz onde
  // the owner: "coloca isso dentro de uma sessão de informação retrátil para não aparecer sempre sem necessidade": in a
  // fold, closed at first, with the same look as the Últimos pedidos (the CorrerIA 1.152.0)
  return html`<details class="uso-ult uso-onde" ?open=${whereOpen} @toggle=${(e) => (whereOpen = e.target.open)}>
    <summary>${chevron}${iconS("info")}Onde ver o consumo e o saldo</summary>
    ${found}
  </details>`;
}

/**
 * u: the summary from the server (null while loading); day: the chosen bar; onDay(day);
 * head: the section heading; app: "CronologIA" | "ResolvIA"; using: the AI entity in use (or a list: the one to chat
 * and the one to read photos);
 * names: {entity_id: friendly name} of the AI tasks;
 * kinds: {kind: name} of the app, what each kind the server records is there (the name in the Últimos pedidos).
 */
export function usagePanel({ u, day, onDay, head, app, using = "", names = {}, kinds = {} }) {
  const kindName = (k) => kinds[k] || KIND[k] || k;
  if (!u || !u.hoje) return html`<div class="panel uso-panel" id="uso-ia">${head}<p class="panel-lead">Carregando…</p></div>`;
  const now = new Date();
  const today = ymdOf(now);
  const sub = (t) =>
    t.cota ? html`<span class="s alert">${t.cota} ${t.cota > 1 ? "recusados" : "recusado"} pelo limite</span>` : t.erros ? html`<span class="s alert">${t.erros} com erro</span>` : html`<span class="s">≈ ${kTokens(t.tokens)} tokens</span>`;
  const tile = (k, t) => html`<div class="uso-tile"><span class="k">${k}</span><span class="v">${t.chamadas || 0}</span>${sub(t)}</div>`;
  const days = u.dias || [];
  const max = Math.max(1, ...days.map((d) => d.chamadas || 0));
  const sel = days.find((d) => d.dia === day) || days.find((d) => d.dia === today) || { dia: today, chamadas: 0, erros: 0, cota: 0 };
  const label = (d) => (d.dia === today ? "hoje" : WD[dayOf(d.dia).getDay()]);
  // the AIs of the month and of the week, and the ones in use; with the ones in use all by the central of the CorrerIA
  // (Claude e Gemini pelo CorrerIA), only its line: the calls of before with the key of the app do not count (the owner:
  // "quando coloquei as opções DIRETO na ia ele deixou somente aquele informativo lá embaixo, que é o certo")
  const em = [].concat(using).filter(Boolean);
  const ids = em.length && em.every((id) => CENTRAL[id]) ? em : [...Object.keys((u.mes && u.mes.ias) || {}), ...Object.keys((u.semana && u.semana.ias) || {}), ...em].filter(Boolean);
  const last = u.ultimas || [];
  return html`<div class="panel uso-panel" id="uso-ia">
    ${head}
    <div class="uso-cols"><div class="uso-hist">
    <div class="uso-tiles">${tile("Hoje", u.hoje)}${tile("7 dias", u.semana)}${tile("Este mês", u.mes)}</div>
    <div class="uso-chart" role="group" aria-label="Pedidos à IA nos últimos 7 dias">
      ${days.map((d) => {
        const h = d.chamadas ? Math.max(4, Math.round((d.chamadas / max) * 100)) : 0;
        return html`<button type="button" class="uso-bar ${d.dia === today ? "today" : ""}" aria-pressed=${d.dia === sel.dia ? "true" : "false"} aria-label="${label(d)}: ${calls(d.chamadas)}" @click=${() => onDay(d.dia)}><i style="height:${h}%"></i></button>`;
      })}
    </div>
    <div class="uso-days" aria-hidden="true">${days.map((d) => html`<span>${label(d)}</span>`)}</div>
    ${/* only for another day: today's numbers are already in its tile (as in the CorrerIA) */ sel.dia === today ? nothing : html`<p class="uso-cap" aria-live="polite">${WD[dayOf(sel.dia).getDay()]}, ${pad(dayOf(sel.dia).getDate())}/${pad(dayOf(sel.dia).getMonth() + 1)}: <b>${calls(sel.chamadas)}</b>${sel.erros ? `, ${sel.erros} com erro` : ""}${sel.cota ? `, ${sel.cota} ${sel.cota > 1 ? "recusados" : "recusado"} pelo limite` : ""}.</p>`}
    ${u.mes && u.mes.custo_usd > 0
      ? // the cost comes only from the CorrerIA (its estimate, by call): the 3 tiles like the ones at the top, with no note under
        // them (the owner: «A lista é deste mês. Estimado com os preços de novembro de 2026. pode tirar fora esse comentário»)
        html`${subTitle("wallet", "Custo pelo CorrerIA")}
          <div class="uso-tiles">${costTile("Hoje", u.hoje.custo_usd)}${costTile("7 dias", u.semana && u.semana.custo_usd)}${costTile("Este mês", u.mes.custo_usd)}</div>`
      : nothing}
    ${provider(ids, names)}
    </div><div class="uso-cons">
    <details class="uso-ult" ?open=${lastOpen ?? (typeof matchMedia === "function" && matchMedia(DESK).matches)} @toggle=${(e) => (lastOpen = e.target.open)}>
      <summary>${chevron}<svg class="ic-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>Últimos pedidos${last.length ? ` (${last.length})` : ""}</summary>
      <ul>
        ${last.length
          ? last.map(
              (c) => html`<li><b>${kindName(c.tipo)}</b><span>${aiName(c.ia, names)}</span>${RESULT[c.resultado] ? html`<span class="r-err">${RESULT[c.resultado]}</span>` : nothing}
                <span class="t">${n1(c.segundos)} s · ≈ ${kTokens(c.tokens)} tokens${c.imagens ? ` · ${c.imagens} ${c.imagens > 1 ? "imagens" : "imagem"}` : ""}${c.custo_usd > 0 ? ` · ${usd(c.custo_usd)}` : ""} · ${when(c.quando, now)}</span></li>`,
            )
          : html`<li>Nenhum pedido.</li>`}
      </ul>
    </details>
    </div></div>
  </div>`;
}

export const usageStyles = `
  .uso-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 4px 0 12px; }
  .uso-sub + .uso-tiles { padding: 0; }
  .uso-tile.din .v { font-size: 20px; white-space: nowrap; }
  /* the owner, with the prints of the CronologIA and the ResolvIA: «o inventaria está certo»: the tiles with a border on the
     card, the bars in gray and the chosen day in the color of the app, like the InventarIA and the GerencIA */
  .uso-tile { background: var(--rv-surface); border: 1px solid var(--rv-line); border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .uso-tile .k { font-size: 13px; color: var(--rv-muted); }
  .uso-tile .v { font-family: var(--rv-display); font-weight: 700; font-size: 30px; line-height: 1.05; color: var(--rv-text); font-variant-numeric: tabular-nums; }
  .uso-tile .s { font-size: 13px; color: var(--rv-muted); line-height: 1.3; }
  .uso-tile .s.alert { color: var(--rv-late); font-weight: 600; }
  /* num celular de 320 px, o «US$ 0,43» cabe na caixinha */
  @media (max-width: 360px) {
    .uso-tile { padding: 10px 8px; }
    .uso-tile.din .v { font-size: 17px; }
  }
  .uso-chart { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; align-items: end; height: 118px; padding-top: 6px; border-bottom: 1px solid var(--rv-line); }
  .uso-bar { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; background: none; border: 0; padding: 0 4px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .uso-bar i { display: block; width: 100%; max-width: 24px; min-height: 2px; border-radius: 4px 4px 0 0; background: color-mix(in srgb, var(--rv-muted) 50%, transparent); transition: background 0.15s; }
  .uso-bar[aria-pressed="true"] i { background: var(--rv-accent); }
  .uso-bar:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 2px; border-radius: 4px; }
  .uso-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; font-size: 12px; color: var(--rv-muted); text-align: center; padding-top: 4px; }
  .uso-cap { font-size: 13.5px; color: var(--rv-muted); margin: 0; padding: 8px 0 10px; }
  .uso-cap b { color: var(--rv-text); font-weight: 600; }
  /* each part with its small title (like the CorrerIA): 16 px above it, 8 px below; no list touches a paragraph */
  .uso-sub { display: flex; align-items: center; gap: 8px; margin: 16px 0 8px; font-size: 14px; font-weight: 600; color: var(--rv-text); }
  .uso-sub .i { flex: none; width: 18px; height: 18px; color: var(--rv-accent-ink, var(--rv-accent)); }
  /* like the CorrerIA (.uso-ult): the last thing in the card; the arrow (turns when open) and the clock before the name */
  .uso-ult { margin: 10px 0 0; padding: 0 0 10px; }
  .uso-ult summary { display: inline-flex; align-items: center; gap: 6px; padding: 6px 0; color: var(--rv-accent-ink); font-weight: 600; cursor: pointer; list-style: none; }
  .uso-ult summary::-webkit-details-marker { display: none; }
  .uso-ult summary .ic-s { width: 17px; height: 17px; flex: none; transition: transform 0.15s; }
  .uso-ult[open] summary > .ic-s:first-child { transform: rotate(90deg); }
  .uso-ult ul { list-style: none; margin: 4px 0 0; padding: 0; }
  .uso-ult li { display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: baseline; padding: 8px 0; border-top: 1px solid var(--rv-line); font-size: 14px; color: var(--rv-muted); }
  .uso-ult li b { color: var(--rv-text); font-weight: 600; }
  .uso-ult li .r-err { color: var(--rv-late); font-weight: 600; }
  .uso-ult li .t { flex-basis: 100%; font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { .uso-ult summary .ic-s, .uso-bar i { transition: none; } }
  .uso-note { font-size: 13px; line-height: 1.5; color: var(--rv-muted); margin: 10px 0 0; }
  /* the fold of the notes right above the Últimos pedidos: one under the other, like a list */
  .uso-onde { padding-bottom: 4px; } /* o toque de 40 px de cada linha, sem uma entrar na outra */
  .uso-onde[open] { padding-bottom: 6px; }
  .uso-hist:has(> .uso-onde) + .uso-cons > .uso-ult { margin-top: 0; }
  /* the owner: "Uso da IA … em uma linha só ela inteira separando histórico e consultas em 2 colunas": on the computer, the card
     takes the whole width of the Configurações (.cfg-pares) and, inside, the history on the left and the Últimos pedidos on
     the right, 18 px apart */
  @media (min-width: 1000px) {
    .cfg-pares .uso-panel { grid-column: 1 / -1; }
    .uso-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; align-items: start; }
    .uso-hist, .uso-cons { min-width: 0; }
    .uso-cons > .uso-ult, .uso-hist:has(> .uso-onde) + .uso-cons > .uso-ult { margin-top: 0; }
    .uso-cons > .uso-ult > summary { padding-top: 0; }
  }
  .uso-onde .uso-note:first-of-type { margin-top: 4px; }
  .uso-note + .uso-note { margin-top: 4px; }
  .uso-note a { color: var(--rv-accent-ink); }
  .uso-note code { font-size: 12px; }
`;
