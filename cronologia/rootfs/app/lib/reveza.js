// 1.232.0 (CR-R02): Revezar. Quem se reveza numa rotina fica escrito no evento, na ordem («Reveza: Davi; Aurora»); de quem é a vez
// fica no app (store.data.vez, por "cal|uid"). A vez passa quando a rotina fica feita, faça quem fizer; o Pular, o Amanhã e o dia
// que ninguém fez não passam, e o Desfazer devolve. Puro (nada do Node): o servidor, a prévia e a tela contam por aqui.
import { foldText, awayOn, ymdOf } from "./kinds.js";
import { diaDe } from "./series.js";
import { feriado } from "./feriados.js";

const [VEZES, LONGE] = [100, 400]; // quantas vezes adiante, e até quantos dias, a agenda diz de quem são
const mesmo = (a) => (b) => foldText(a) === foldText(b);
const temFim = (o) => /UNTIL=/.test(o.raw.rrule || "");

/** Onde a vez de uma rotina fica guardada: o calendário e o evento. */
export const idDaVez = (cal, raw) => `${cal}|${raw.uid || raw.summary || ""}`;

/** Se a rotina é de revezar: duas pessoas ou mais. */
export const revezam = (k) => !!k && k.kind === "rotina" && Array.isArray(k.reveza) && k.reveza.length > 1;

/** A ordem sem quem saiu da casa (fora); se todos saíram, a ordem inteira. */
export function ordemDaCasa(ordem, fora = []) {
  const aqui = ordem.filter((n) => !fora.some(mesmo(n)));
  return aqui.length ? aqui : ordem;
}

/**
 * De quem é a vez: de quem está guardado ({nome, i}); sem ninguém guardado, do primeiro. Quem saiu da ordem, ou da casa, dá a vez
 * a quem vinha depois (i: o lugar que essa pessoa tinha).
 */
export function vezAgora(ordem, guardada, fora = []) {
  const aqui = ordemDaCasa(ordem, fora);
  const { nome = "", i = 0 } = guardada || {};
  if (!nome) return aqui[0];
  const la = aqui.find(mesmo(nome));
  if (la) return la;
  const lugar = ordem.findIndex(mesmo(nome));
  const de = lugar < 0 ? i : lugar + 1;
  return ordem.map((_, n) => ordem[(de + n) % ordem.length]).find((n) => aqui.includes(n));
}

/** Quem vem depois na ordem. */
export const depoisDe = (ordem, nome) => ordem[(ordem.findIndex(mesmo(nome)) + 1) % ordem.length];

/** O que se guarda da vez: quem, e o lugar na ordem. */
export const aVez = (ordem, nome) => ({ nome, i: Math.max(0, ordem.findIndex(mesmo(nome))) });

/**
 * A vez de cada rotina que reveza: Map("cal|uid" → {ordem, vez, de, ate, dias}). A vez é da que falta fazer: de `de` (a mais antiga
 * na tela) até `ate` (a de hoje, ou a próxima); `dias`: os das seguintes, em que a ordem continua. A que volta depois de feita só tem
 * a próxima na agenda: sem `dias`. ocorrencias: as do home.js (cal, raw, k, key, start); marcaDe(o): a marca dela; fora: quem saiu da casa.
 */
export function turnosDe({ ocorrencias, vezes = {}, fora = [], marcaDe = () => null, now = Date.now(), away = null, feriados = true }) {
  const grupos = new Map();
  for (const o of ocorrencias) {
    if (!revezam(o.k)) continue;
    const id = idDaVez(o.cal, o.raw);
    if (!grupos.has(id)) grupos.set(id, []);
    grupos.get(id).push(o);
  }
  const out = new Map();
  const d = new Date(now);
  const [hoje, ontem, semana, longe] = [0, -1, -7, LONGE].map((n) => ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)));
  for (const [id, os] of grupos) {
    os.sort((a, b) => a.start - b.start);
    const { cal, raw, k } = os[os.length - 1];
    const guardada = vezes[id] || daOutraParte(id, cal, raw, vezes, grupos);
    const t = { ordem: ordemDaCasa(k.reveza, fora), vez: vezAgora(k.reveza, guardada, fora) };
    out.set(id, t);
    if (k.after && !raw.rrule) continue;
    // o que falta fazer: sem a marca, ou com o resto do Feito em parte (que fica na tela por uma semana)
    const falta = os.map((o) => [diaDe(o.raw.start), marcaDe(o)]).filter(([dia, c]) => (c ? !!c.part && dia >= semana : dia >= ontem));
    const [ate, adiante] = [falta.filter(([dia]) => dia <= hoje), falta.filter(([dia]) => dia > hoje).map(([dia]) => dia)];
    const seguintes = adiante.filter((dia) => !awayOn(away, dia) && !(k.skipHolidays && feriados && feriado(dia)));
    if (!ate.length) ate.push([seguintes.shift() || hoje]);
    Object.assign(t, { de: ate[0][0], ate: ate[ate.length - 1][0], dias: [...new Set(seguintes)].filter((dia) => dia <= longe).slice(0, VEZES) });
  }
  return out;
}

/**
 * As Férias e o «Este e os próximos» dividem uma série em duas, e a parte nova tem outro uid: a vez dela é a da outra parte (a que
 * acaba, ou que já acabou). Duas rotinas do mesmo nome, cada uma com a sua vez, não se misturam.
 */
function daOutraParte(id, cal, raw, vezes, grupos) {
  const nome = foldText(raw.summary);
  const partes = Object.entries(vezes).filter(([outro, v]) => outro !== id && outro.startsWith(`${cal}|`) && v.rotina === nome && (!grupos.has(outro) || grupos.get(outro).some(temFim)));
  return partes.length ? partes.sort((a, b) => String(b[1].em || "").localeCompare(String(a[1].em || "")))[0][1] : null;
}

/** De quem é a vez num dia da agenda; "" num dia que já passou sem ninguém fazer, ou longe demais para dizer. */
export function vezNoDia(t, dia) {
  if (!t) return "";
  if (!t.dias || (dia >= t.de && dia <= t.ate)) return t.vez;
  const n = t.dias.indexOf(dia);
  return n < 0 ? "" : t.ordem[(t.ordem.findIndex(mesmo(t.vez)) + n + 1) % t.ordem.length];
}

/** Quem faz, como a tela diz: a pessoa ou, na linha de uma rotina que reveza (who: quem está na vez), «vez de Davi». */
export const dizQuem = (x) => (x.reveza && x.who ? `vez de ${x.who}` : x.who || "");

/** O mesmo de uma rotina da agenda (o evento e o que ele diz, k), pela vez de agora: vezes, as do índice (buildIndex). */
export function dizQuemFaz(vezes, cal, raw, k) {
  const t = k.reveza && (vezes || {})[idDaVez(cal, raw)];
  return t ? dizQuem({ who: t.vez, reveza: t.ordem }) : k.who || "";
}

/** Uma vez guardada, conferida campo a campo; null: não serve. */
export function limpaVez(v) {
  if (!v || typeof v !== "object" || typeof v.nome !== "string" || !v.nome.trim()) return null;
  const em = Number.isFinite(Date.parse(v.em)) ? v.em : "";
  return { nome: v.nome.trim().slice(0, 60), i: Math.min(20, Math.max(0, Math.floor(Number(v.i)) || 0)), rotina: String(v.rotina || "").slice(0, 200), ...(em ? { em } : {}) };
}
