// 1.213.0 (o dono: "igual fizemos nas cores dos comodos, também termos cores para as pessoas e pets e os botões se
// entenderem nessas cores em todos os apps"): a paleta de 12 da família (o mesmo id em todos os apps) e a cor de cada
// pessoa e pet. A cor escolhida em Mais › Família (`app.people[nome].cor`) vale; sem ela, a do calendário da pessoa (o
// `personCalendar`); sem calendário, a próxima livre. O servidor põe a cor no índice (as pessoas da tela) e no `pessoas`
// do share/cronologia/integracao.json, que os outros apps leem; a tela usa as mesmas regras para ordenar os calendários.
import { foldText, personCalendar } from "./kinds.js";
import { corDaPessoa } from "./cor-pessoas.js";

export const CORES = ["vermelho", "coral", "laranja", "ouro", "verde", "menta", "turquesa", "azul", "indigo", "lilas", "rosa", "grafite"];
// os calendários sem cor escolhida, nesta ordem (o autoColor do frontend/src/util.js)
export const CAL_AUTO = ["turquesa", "lilas", "laranja", "verde", "rosa", "azul", "ouro", "coral", "menta", "indigo", "vermelho", "grafite"];
// as pessoas sem cor e sem calendário, nesta ordem (as do placar antes da 1.213.0); depois, as que faltam da paleta
export const PESSOA_AUTO = ["turquesa", "rosa", "laranja", "lilas", "verde", "azul", "ouro", "coral", "menta", "indigo"];
const ORDEM = [...PESSOA_AUTO, ...CORES.filter((c) => !PESSOA_AUTO.includes(c))];

// o nome do grupo de cada integração de calendário (Mais › Calendários); a tela põe o ícone
export const PLATAFORMAS = {
  local_calendar: "Calendário local",
  google: "Google Agenda",
  caldav: "CalDAV",
  ms365_calendar: "Outlook (Microsoft 365)",
  o365: "Outlook (Office 365)",
  remote_calendar: "Calendário remoto (.ics)",
  ics_calendar: "Calendário .ics",
  holiday: "Feriados",
  workday: "Dias úteis",
  todo: "Tarefas",
};
export function plataforma(pl) {
  if (PLATAFORMAS[pl]) return PLATAFORMAS[pl];
  const s = String(pl || "").replace(/_/g, " ");
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Outros";
}

/** Os calendários na ordem de Mais › Calendários (o grupo, depois o nome do Home Assistant): rows [{id, grupo, orig}]. */
export const ordemCalendarios = (rows) => [...rows].sort((a, b) => a.grupo.localeCompare(b.grupo, "pt-BR") || a.orig.localeCompare(b.orig, "pt-BR"));

/**
 * Os calendários com a cor de cada um, como a tela os mostra: states (Map ou objeto id → estado do HA), entities (o
 * registro: id → {platform}), prefs (`calendars` do store: id → {name, color, hidden}) → [{id, name, cor, hidden}].
 */
export function calendariosComCor(states, entities = {}, prefs = {}) {
  const lista = states instanceof Map ? [...states] : Object.entries(states || {});
  const rows = lista.map(([id, st]) => ({ id, grupo: plataforma(((entities || {})[id] || {}).platform), orig: (st && st.attributes && st.attributes.friendly_name) || id }));
  return ordemCalendarios(rows).map((r, i) => {
    const p = (prefs || {})[r.id] || {};
    return { id: r.id, name: p.name || r.orig, cor: CORES.includes(p.color) ? p.color : CAL_AUTO[i % CAL_AUTO.length], hidden: !!p.hidden };
  });
}

/** A chave da pessoa em `app.people` (sem acento nem maiúscula), ou "". */
const chave = (people, nome) => Object.keys(people || {}).find((n) => foldText(n) === foldText(nome)) || "";

/**
 * A cor de cada pessoa e pet: Map nome dobrado → id da paleta, sempre preenchida. nomes: as pessoas de Mais › Família
 * (na ordem da lista); people: `app.people`; cals: os calendários visíveis com a cor ([{id, name, cor}]); primeiro: quem
 * joga o placar, que escolhe a cor livre antes (as cores do placar continuam as de antes).
 */
export function coresDasPessoas({ nomes = [], people = {}, cals = [], primeiro = [] } = {}) {
  const ordem = [];
  for (const n of [...primeiro, ...nomes]) if (n && !ordem.some((x) => foldText(x) === foldText(n))) ordem.push(n);
  const mapa = new Map();
  const usadas = new Set();
  const dar = (n, c) => (mapa.set(foldText(n), c), usadas.add(c));
  for (const n of ordem) {
    const p = (people || {})[chave(people, n)] || {};
    if (CORES.includes(p.cor)) dar(n, p.cor);
  }
  for (const n of ordem) {
    if (mapa.has(foldText(n)) || ((people || {})[chave(people, n)] || {}).pet) continue;
    const pc = personCalendar(n, people, cals);
    const c = pc && cals.find((x) => x.id === pc.id);
    if (c) dar(n, c.cor);
  }
  let i = 0;
  for (const n of ordem) {
    if (mapa.has(foldText(n))) continue;
    const livre = ORDEM.find((c) => !usadas.has(c));
    dar(n, livre || ORDEM[i++ % ORDEM.length]);
  }
  return mapa;
}

/**
 * 1.221.0 (FA-X09): a cor de cada nome de um gráfico (Quem faz o quê, Pontos por pessoa), a mesma da pessoa em Mais ›
 * Família (pessoas: [{nome ou name, cor}]). Quem não está lá («Todos», quem saiu da casa) fica com a primeira livre, que
 * ninguém da casa usa. Map nome → id da paleta.
 */
export function coresDosNomes(nomes, pessoas = []) {
  const mapa = new Map();
  for (const n of nomes) if (corDaPessoa(pessoas, n)) mapa.set(n, corDaPessoa(pessoas, n));
  const usadas = new Set([...(pessoas || []).map((p) => p && p.cor), ...mapa.values()]);
  let i = 0;
  for (const n of nomes) {
    if (mapa.has(n)) continue;
    mapa.set(n, ORDEM.find((c) => !usadas.has(c)) || ORDEM[i++ % ORDEM.length]);
    usadas.add(mapa.get(n));
  }
  return mapa;
}

/** A cor de uma pessoa nova (a janela Nova pessoa ou pet): a menos usada, na ordem da paleta das pessoas. */
export function corMenosUsada(cores = []) {
  const conta = new Map(ORDEM.map((c) => [c, 0]));
  for (const c of cores) if (conta.has(c)) conta.set(c, conta.get(c) + 1);
  const min = Math.min(...conta.values());
  return ORDEM.find((c) => conta.get(c) === min);
}

// a pessoa de um nome, como os outros apps acham a cor (lib/cor-pessoas.js, igual no ResolvIA e no MemorIA)
export { pessoaPorNome } from "./cor-pessoas.js";
