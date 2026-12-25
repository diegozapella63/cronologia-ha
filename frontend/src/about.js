// Mais › Sobre: CorrerIA Code (who makes the apps), what is new in the version, the apps of the family with a line
// each and the GitHub. The same page in each app of the family: only `app`, `version` and `novidades` change.
import { html, css, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";

export const GITHUB = "https://github.com/diegozapella63";

/** The apps of the family, in order: [name, repository, icon, the line about it]. */
export const PRODUCTS = [
  ["CronologIA", "cronologia-ha", "calendar-days", "Agenda da família, remédios, rotinas e placar."],
  ["ResolvIA", "resolvia-ha", "list-checks", "Listas de tarefas com prazos, pontos e repetição."],
  ["GerencIA", "gerencia-ha", "wallet", "Finanças da casa: caixa, cartões e investimentos."],
  ["InventarIA", "inventario-ha", "package", "Inventário da casa: cômodos, itens e valores."],
  ["EconomIA", "economia-ha", "receipt", "Lista de compras com o melhor preço perto de casa."],
  ["MemorIA", "memoria-ha", "book-open", "Cadernos de anotação que abrem na hora certa."],
  ["OdisseIA", "odisseia", "clapperboard", "Filmes, séries, jogos e livros da casa."],
  ["CorrerIA", "correria-ha", "message-circle", "Pergunte e peça a qualquer app, na Conversa ou no WhatsApp."],
];

const icon = (name) =>
  html`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.info)}</svg>`;

/** "CronologIA" with the "IA" in the accent color (one piece: the name never breaks). */
const wordmark = (name) => html`<span class="ab-wm">${name.slice(0, -2)}<span>${name.slice(-2)}</span></span>`;

const link = (href, body, cls) => html`<a class=${cls} href=${href} target="_blank" rel="noopener">${body}</a>`;

/** «**Nome**: o que mudou», com o nome em negrito; um ** sem par sai como veio. */
const rico = (t) => {
  const p = String(t).split("**");
  return p.length % 2 ? p.map((x, i) => (i % 2 ? html`<b>${x}</b>` : x)) : t;
};
const versaoNova = (v) => html`<h3 class="nov-v">Versão ${v.versao}</h3>
  <ul class="nov-l">
    ${v.itens.map((t) => html`<li>${rico(t)}</li>`)}
  </ul>`;
const dobra = (e) => {
  const fechado = e.currentTarget.parentElement.classList.toggle("fechado");
  e.currentTarget.setAttribute("aria-expanded", String(!fechado));
};

/** Novidades da versão: a que está rodando e, numa linha que dobra, as de antes. versoes: [{versao, itens}] (lib/novidades.js). */
export function novidadesCard(versoes) {
  const [esta, ...antes] = versoes || [];
  if (!esta) return "";
  return html`<div class="panel about-nov">
    <div class="mais-head"><span class="mais-ic" aria-hidden="true">${icon("megaphone")}</span><h2>Novidades da versão</h2></div>
    ${versaoNova(esta)}
    ${antes.length
      ? html`<div class="nov-antes fechado">
          <button type="button" class="agrupar-l" tabindex="-1" aria-expanded="false" @click=${dobra}>${icon("archive-restore")}<span>Versões anteriores</span>${icon("chevron-down")}</button>
          <div class="nov-velhas">${antes.map(versaoNova)}</div>
        </div>`
      : ""}
  </div>`;
}

/** The page. app: the name of this app (marked "Este app", with its version); novidades: as versões do CHANGELOG.md. */
export function aboutPage({ app, version, novidades }) {
  return html`<div class="about">
    <div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel > .mais-head" data-escopo=".about" data-min="1" hidden></button></div>
    <div class="about-hero">
      <span class="ab-mark" aria-hidden="true">${icon("zap")}</span>
      <h2 class="ab-name">Correr<span>IA</span> Code</h2>
      <p class="ab-what">desenvolvimento de softwares</p>
      <p class="ab-tag">Feito na correria, rodado pela IA.</p>
    </div>

    ${novidadesCard(novidades)}

    <div class="panel about-why">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${icon("hourglass")}</span><h2>Por que CorrerIA?</h2></div>
      <p>Porque eu sou um programador sem tempo: vivo na correria. Então eu uso a IA para rodar tudo isso aqui. Ela escreve, testa e publica; eu dou as ideias e reclamo dos botões tortos.</p>
    </div>

    <div class="panel">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${icon("layers")}</span><h2>Os apps</h2></div>
      <ul class="about-apps" aria-label="Os apps">
        ${PRODUCTS.map(
          ([name, repo, ic, line]) => html`<li>
            ${link(
              `${GITHUB}/${repo}`,
              html`<span class="mais-ic" aria-hidden="true">${icon(ic)}</span>
                <span class="mb"><b class="ab-app">${wordmark(name)}${name === app ? html`<em class="ab-here">Este app · v${version}</em>` : ""}</b><span>${line}</span></span>
                ${icon("external-link")}`,
              `ab-row${name === app ? " here" : ""}`,
            )}
          </li>`,
        )}
      </ul>
    </div>

    ${link(GITHUB, html`${icon("external-link")}Meu GitHub`, "btn primary ab-github")}
  </div>`;
}

export const aboutStyles = css`
  .about-hero {
    position: relative;
    overflow: hidden;
    text-align: center;
    padding: 30px 20px 26px;
    margin-bottom: 18px;
    border-radius: var(--rv-r-card, 20px);
    border: 1px solid var(--rv-line);
    background:
      radial-gradient(120% 90% at 50% 0%, var(--rv-accent-soft), transparent 70%),
      var(--rv-surface);
  }
  .ab-mark {
    display: inline-grid;
    place-items: center;
    width: 58px;
    height: 58px;
    border-radius: 18px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    transform: rotate(-8deg);
    box-shadow: 0 10px 24px -12px var(--rv-accent);
  }
  .ab-mark .i {
    width: 30px;
    height: 30px;
    fill: currentColor;
    stroke-width: 1.4;
  }
  .ab-name {
    margin: 16px 0 4px;
    font-family: var(--rv-display);
    font-size: 34px;
    font-weight: 700;
    line-height: 1.05;
    color: var(--rv-text);
  }
  .ab-name span,
  .ab-wm span {
    color: var(--rv-accent-ink);
  }
  .ab-what {
    margin: 0;
    color: var(--rv-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  @media (max-width: 360px) {
    .ab-what {
      font-size: 11px;
      letter-spacing: 0.06em;
    }
  }
  .ab-tag {
    margin: 14px 0 0;
    color: var(--rv-text);
    font-size: 16px;
    font-style: italic;
  }
  .about-why p {
    margin: 0 0 16px;
    color: var(--rv-text);
    font-size: 15px;
    line-height: 1.55;
  }
  .nov-v {
    margin: 0 0 8px;
    color: var(--rv-muted);
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
  }
  .nov-l {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0 0 0 20px;
    font-size: 15px;
    line-height: 1.55;
  }
  .nov-l li::marker {
    color: var(--rv-accent-ink);
  }
  .nov-antes {
    margin: 12px 0 10px;
  }
  .about-nov > .nov-l:last-child {
    margin-bottom: 20px;
  }
  .nov-antes > .agrupar-l {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 40px;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--rv-text);
    font: inherit;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.2;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .nov-antes > .agrupar-l > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .nov-antes > .agrupar-l > .i:last-child {
    margin-left: auto;
    color: var(--rv-muted);
    transition: transform 0.2s;
  }
  .nov-antes.fechado > .agrupar-l > .i:last-child {
    transform: rotate(-90deg);
  }
  .nov-velhas {
    display: grid;
    padding-top: 8px;
  }
  .nov-velhas > .nov-l + .nov-v {
    margin-top: 18px;
  }
  .nov-velhas > .nov-l:last-child {
    margin-bottom: 10px;
  }
  .nov-antes.fechado > .nov-velhas {
    display: none;
  }
  .about-apps {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
  }
  .ab-row {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 68px;
    padding: 10px 0;
    color: inherit;
    text-decoration: none;
    border-top: 1px solid var(--rv-line);
  }
  .about-apps > li:first-child > .ab-row {
    border-top: 0;
  }
  .ab-row .mb {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .ab-row b {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 8px;
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 600;
    line-height: 1.2;
  }
  .ab-row .mb > span {
    color: var(--rv-muted);
    font-size: 14px;
    line-height: 1.35;
  }
  .ab-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }
  .ab-here {
    font-family: var(--rv-body, inherit);
    font-size: 12px;
    font-style: normal;
    font-weight: 600;
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
    border-radius: 999px;
    padding: 2px 8px;
  }
  .ab-github {
    display: flex;
    width: 100%;
    margin: 4px 0 8px;
    text-decoration: none;
  }
  .ab-github .i {
    width: 19px;
    height: 19px;
  }
`;
