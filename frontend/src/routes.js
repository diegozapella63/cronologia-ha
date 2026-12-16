// Where each screen lives (the path is kept in history.state, not in the address bar).
// Mais is a menu, like the InventarIA: Calendários, Rotinas, Recompensas, Avisos and Férias, each its own
// screen, then Configurações, with its tabs (Integrações, Dados, Aparência, Opções: the same four in every app
// of the family), and Sobre last. The settings of Recompensas were a tab of Configurações until 1.64.0
// (/config/placar, before that /mais/placar): those addresses open Mais › Recompensas.

/** The rows of Mais, in order: [key, path, title, icon, the line under the title]. */
export const MENU = [
  ["calendarios", "/mais/calendarios", "Calendários", "layers", "Nome, cor e quais aparecem na agenda."],
  ["rotinas", "/mais/rotinas", "Rotinas", "repeat", "Rotinas, remédios, manutenções e contas cadastrados."],
  // 1.159.0 (o dono: "tem dois menus de recompensas, fica estranho, renomear algum deles"): a aba é Recompensas
  // 1.200.0 (o dono: "como transformar em uma palavra só?"; "Pontuação e Família"): um nome de uma palavra
  ["recompensas", "/mais/recompensas", "Pontuação", "award", "Deméritos e o que vale pontos."],
  // 1.162.0 (o dono: "Juntar férias e avisos, e a opção de avisar no celular deve ficar dentro de opções"): uma tela só,
  // com as pessoas e os pets e os dias fora; o aviso de remédio no celular foi para Configurações › Opções. O endereço
  // continua /mais/avisos (e /mais/ferias abre a mesma tela)
  ["avisos", "/mais/avisos", "Família", "users", "Pessoas, pets e os dias fora."],
  ["graficos", "/graficos", "Gráficos", "chart-column", "Agenda, dias da semana, remédios, rotinas e pontos."],
  ["relatorio", "/relatorio", "Relatório", "clipboard-list", "Resumo do período com opção de baixar em PDF."],
  ["config", "/config", "Configurações", "sliders-horizontal", "Integrações, dados e backup, aparência e opções."],
  ["sobre", "/mais/sobre", "Sobre", "info", "CorrerIA Code, os apps e o GitHub."],
];

/** The tabs of Mais › Configurações: [key, label, icon]. The first one is /config. */
export const CONFIG_TABS = [
  ["integracoes", "Integrações", "blocks"],
  ["dados", "Dados", "archive"],
  ["aparencia", "Aparência", "palette"],
  ["opcoes", "Opções", "toggle-right"],
];

const SCREENS = MENU.filter(([k]) => k !== "config").map(([k]) => k);
const TABS = CONFIG_TABS.map(([k]) => k);

/**
 * The screen of a path: {name: "now" | "calendar" | "rewards" | "routines" | "more", tab?, config?}.
 * routines (/rotinas): the Rotinas of Mais as a tab of the bottom bar, in place of Recompensas when it is off.
 * In Mais, tab is "menu", a screen of the menu (calendarios, rotinas, recompensas, avisos, sobre) or,
 * with config: true, a tab of Configurações. Old addresses still work: /mais/integracoes (and the other tabs
 * that moved to Configurações), /config/placar and /mais/placar (Mais › Recompensas) and /agendas (the Agendas
 * page, later Mais › Calendários).
 */
export function viewOf(path) {
  const p = (path || "").replace(/\/+$/, "");
  if (p === "/calendario") return { name: "calendar" };
  if (p === "/recompensas") return { name: "rewards" };
  if (p === "/rotinas") return { name: "routines" };
  if (p === "/graficos") return { name: "graficos" };
  if (p === "/relatorio") return { name: "relatorio" };
  if (p === "/agendas") return { name: "more", tab: "calendarios" };
  if (p === "/config") return { name: "more", tab: TABS[0], config: true };
  const m = /^\/(mais|config)\/([a-z]+)$/.exec(p);
  if (m && m[2] === "placar") return { name: "more", tab: "recompensas" };
  if (m && m[1] === "mais" && m[2] === "ferias") return { name: "more", tab: "avisos" };
  if (m && TABS.includes(m[2])) return { name: "more", tab: m[2], config: true };
  if (m && m[1] === "config") return { name: "more", tab: TABS[0], config: true };
  if (m && SCREENS.includes(m[2])) return { name: "more", tab: m[2] };
  if (p === "/mais" || (m && m[1] === "mais")) return { name: "more", tab: "menu" };
  return { name: "now" };
}

/** The path of a screen (the inverse of viewOf). */
export function pathOf(v) {
  if (v.name === "calendar") return "/calendario";
  if (v.name === "rewards") return "/recompensas";
  if (v.name === "routines") return "/rotinas";
  if (v.name === "graficos") return "/graficos";
  if (v.name === "relatorio") return "/relatorio";
  if (v.name !== "more") return "";
  if (v.config) return v.tab === TABS[0] ? "/config" : `/config/${v.tab}`;
  return v.tab === "menu" ? "/mais" : `/mais/${v.tab}`;
}

/** The address as it is now: an old one becomes the new one (/mais/dados → /config/dados). */
export const canonPath = (path) => pathOf(viewOf(path));

/** A screen under Mais other than the menu itself (its top has "‹ Mais"). */
export const underMore = (v) => (v.name === "more" && v.tab !== "menu") || v.name === "graficos" || v.name === "relatorio";

/** The title of a screen of Mais. */
export function moreTitle(v) {
  if (v.config) return "Configurações";
  const row = MENU.find(([k]) => k === v.tab);
  return row ? row[2] : "Mais";
}

/** Where the person is in Mais, in words (for the AI): "Mais › Configurações › Dados". */
export function moreName(v) {
  if (v.tab === "menu") return "Mais (o menu)";
  if (v.config) return `Mais › Configurações › ${CONFIG_TABS.find(([k]) => k === v.tab)[1]}`;
  return `Mais › ${moreTitle(v)}`;
}

/**
 * A notification of the placar opens the app with ?aba=recompensas, on the page of the Home Assistant
 * around the app (the same origin) or on the app's own address (outside the HA). The path to open, and
 * the "aba" taken out of the address (so a reload opens where it was).
 */
let room = "";
/** 1.109.1: the room of the last link that opened the Rotinas (?aba=rotinas&comodo=<name>), once: the search of the screen. */
export function openRoom() {
  const r = room;
  room = "";
  return r;
}

export function openTab(win = typeof window === "undefined" ? null : window) {
  // rotinas (1.109.0): Mais › Rotinas, the link of a round of the CorrerIA
  const TABS_OPEN = { recompensas: "/recompensas", calendario: "/calendario", agora: "/", rotinas: "/mais/rotinas" };
  const take = (w) => {
    const u = new URL(w.location.href);
    const p = TABS_OPEN[u.searchParams.get("aba")];
    if (!p) return null;
    room = p === "/mais/rotinas" ? String(u.searchParams.get("comodo") || "").trim().slice(0, 80) : "";
    u.searchParams.delete("aba");
    u.searchParams.delete("comodo");
    w.history.replaceState(w.history.state, "", u.href);
    return p;
  };
  if (!win) return null;
  try {
    const own = take(win);
    if (own) return own;
    if (win.parent && win.parent !== win) return take(win.parent);
  } catch (e) {
    // another origin around the app: nothing to read
  }
  return null;
}

/**
 * 1.109.1: inside the Home Assistant (2026.2 or newer), the panel of the app (/app/<slug>/<the rest>) passes the rest of the
 * address by message, at the start and whenever it changes, also to a screen that was already open (the ?aba= is only
 * read when the screen loads). onPath gets each new rest once ("" is the app itself). Returns the function that stops.
 */
export function watchHaPath(onPath, win = typeof window === "undefined" ? null : window) {
  if (!win || !win.parent || win.parent === win) return () => {};
  let seen = null;
  const on = (e) => {
    if (e.source !== win.parent || (win.location && e.origin && e.origin !== win.location.origin) || !e.data || e.data.type !== "home-assistant/properties") return;
    const p = String((e.data.route && e.data.route.path) || "").replace(/\/+$/, "");
    if (p === seen) return;
    seen = p;
    if (p) onPath(p);
  };
  win.addEventListener("message", on);
  try {
    win.parent.postMessage({ type: "home-assistant/subscribe-properties" }, "*");
  } catch (e) {
    /* outside the Home Assistant */
  }
  return () => win.removeEventListener("message", on);
}

/**
 * The screen of a rest of address the panel passed: {path, room}: Mais › Rotinas (with /comodo/<name>, only the ones
 * of that room: the search of the screen), the Calendário or Recompensas; or null.
 */
export function haLink(p) {
  const m = /^\/mais\/rotinas(?:\/comodo\/(.+))?$/.exec(p || "");
  if (m) {
    let r = m[1] || "";
    try {
      r = decodeURIComponent(r);
    } catch (e) {
      /* as it came */
    }
    return { path: "/mais/rotinas", room: r.trim().slice(0, 80) };
  }
  return ["/calendario", "/recompensas"].includes(p) ? { path: p, room: "" } : null;
}

/**
 * 1.151.0 («Adicionar pelo CorrerIA»): ?novo=<tipo>&janela=1, a página só com a janela de cadastro de um tipo (o NOVOS do
 * lib/kinds.js), dentro de um quadro do CorrerIA: {tipo} (o tipo como veio, até 20 letras; um que o app não tem, o app diz),
 * ou null fora desse modo.
 */
export function janelaDe(search) {
  const q = new URLSearchParams(search || "");
  if (!q.has("janela")) return null;
  // 1.183.0 (o dono: "ele poderia abrir o editar lá do cronologia quando é isso aqui, tanto no resolvia quanto no
  // inventaria"): ?editar=<calendário>|<uid>&janela=1, a janela Editar de uma rotina, manutenção, remédio ou conta
  if (q.has("editar")) {
    const v = String(q.get("editar") || "").slice(0, 400);
    const i = v.indexOf("|");
    return { tipo: "editar", cal: i > 0 ? v.slice(0, i) : "", uid: i > 0 ? v.slice(i + 1) : "" };
  }
  return q.has("novo") ? { tipo: String(q.get("novo") || "").slice(0, 20) } : null;
}

/** 1.151.0: o caminho /novo/<tipo> que o painel do Home Assistant passa (/app/<slug>/novo/<tipo>, sem o tela): o tipo, ou "". */
export function novoDoCaminho(p) {
  const m = /^\/novo\/([a-z_]{1,20})$/.exec(String(p || "").replace(/\/+$/, ""));
  return m ? m[1] : "";
}
