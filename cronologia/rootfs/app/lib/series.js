// 1.221.0: as séries dos calendários: o que se repete, uma vez só, com a regra, os dias tirados e os mudados. É assim que os
// eventos vão no backup, no .zip, no .json e no .ics, e é por elas que o Restaurar e o Importar sabem o que já está no
// calendário (antes, a rotina de todo dia virava um evento por dia no .ics, e importar de novo dobrava tudo). Puro (nada do
// Node): a tela também importa.
import { parseKind, foldText, lugares, ymdOf, isoWithOffset } from "./kinds.js";
import { diasDaSerie, soDia } from "./repeticao.js";

const DIAS_A_FRENTE = 800; // até onde duas séries são comparadas
/** O instante de um começo ou fim (o do dia todo: a meia-noite daqui). */
export const msDe = (s) => (soDia(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)).getTime() : Date.parse(s));
/** O dia (AAAA-MM-DD) de um começo do Home Assistant, na hora daqui. */
export const diaDe = (s) => (soDia(s) ? s : ymdOf(new Date(s)));
const horaDe = (s) => (soDia(s) ? "" : new Date(s).toTimeString().slice(0, 5));
const regraDe = (e) => String(e.rrule || "").trim().replace(/^RRULE:/i, "");

/** O instante da vez que um recurrence_id diz: 20261224, 20261224T190000, 20261224T220000Z, o do Google (id_20261224T220000Z) ou a data. */
export function msDaVez(rid) {
  const m = /(?:^|_)(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(String(rid || ""));
  if (m) return m[7] ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)).getTime();
  return /^\d{4}-\d{2}-\d{2}(T|$)/.test(String(rid || "")) ? msDe(rid) : NaN;
}
/** O dia dela (AAAA-MM-DD). */
export const diaDaVez = (rid) => (Number.isFinite(msDaVez(rid)) ? ymdOf(new Date(msDaVez(rid))) : "");

/** O começo da série noutro dia, na mesma hora daqui. */
export function noDia(inicio, dia) {
  if (soDia(inicio)) return dia;
  const t = new Date(inicio);
  return isoWithOffset(new Date(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8, 10), t.getHours(), t.getMinutes(), t.getSeconds()));
}

const campos = (e) => ({ summary: e.summary || "", start: e.start, end: e.end, ...(e.description ? { description: e.description } : {}), ...(e.location ? { location: e.location } : {}) });

/** «20261224T220000Z», como o .ics e o fim das regras querem a hora. */
export const emUTC = (s) => new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");

/** A regra contada (COUNT) de uma série que começou antes do que foi lido: até a última vez vista. */
function ateAUltima(rrule, ultimo) {
  const fim = soDia(ultimo) ? ultimo.replace(/-/g, "") : emUTC(ultimo);
  return [...rrule.split(";").filter((x) => !/^COUNT=/.test(x)), `UNTIL=${fim}`].join(";");
}

/** Os dias que faltam na série e os que foram mudados (as soltas: as vezes sem a regra, com o dia de antes no recurrence_id). */
function excecoes(vezes, soltas, rrule, ate) {
  const vistos = new Set(vezes.map((e) => diaDe(e.start)));
  const esperados = new Set(diasDaSerie(vezes[0].start, rrule, { ate: ate || diaDe(vezes[vezes.length - 1].start) }));
  // a regra que o app não sabe contar, ou que não bate com o que o calendário trouxe: vai como está
  if ([...vistos].some((d) => !esperados.has(d))) return { rrule };
  const faltam = new Set([...esperados].filter((d) => !vistos.has(d)));
  const mudadas = [];
  for (const e of soltas) {
    const de = diaDaVez(e.recurrence_id);
    if (!faltam.delete(de)) continue;
    mudadas.push({ de, ...campos(e) });
    e.usada = true;
  }
  if (/(^|;)COUNT=/.test(rrule)) {
    const ultimo = [...vistos, ...mudadas.map((m) => m.de)].sort().pop();
    const depois = [...faltam].filter((d) => d > ultimo);
    if (depois.length) {
      rrule = ateAUltima(rrule, noDia(vezes[0].start, ultimo));
      for (const d of depois) faltam.delete(d);
    }
  }
  return { rrule, ...(faltam.size ? { fora: [...faltam] } : {}), ...(mudadas.length ? { mudadas } : {}) };
}

/**
 * Os eventos lidos de um calendário (uma linha por vez) → uma entrada por evento: {uid, summary, start, end, description,
 * location} e, no que se repete, rrule, fora ([dias tirados]) e mudadas ([{de: o dia de antes, summary, start, end…}]). A série
 * começa na primeira vez lida; ate: o último dia lido (sem ele, o dia da última vez): o que falta até lá foi tirado.
 */
export function seriesDe(eventos, { ate = "" } = {}) {
  const lidos = (eventos || []).filter((e) => e && e.start && e.end).map((e) => ({ ...e, start: String(e.start), end: String(e.end) }));
  const out = [];
  let n = 0;
  for (const lista of grupos(lidos, (e) => (e.uid ? `u${e.uid}` : `n${n++}`)).values()) {
    lista.sort((a, b) => msDe(a.start) - msDe(b.start));
    const uid = lista[0].uid ? { uid: lista[0].uid } : {};
    const soltas = lista.filter((e) => !e.rrule);
    for (const rrule of new Set(lista.filter((e) => e.rrule).map(regraDe))) {
      const vezes = lista.filter((e) => e.rrule && regraDe(e) === rrule);
      out.push({ ...uid, ...campos(vezes[0]), ...excecoes(vezes, soltas, rrule, ate) });
    }
    for (const e of soltas) if (!e.usada) out.push({ ...uid, ...campos(e) });
  }
  return out;
}

/** Só as do app: os remédios, as rotinas, as contas e as manutenções (as que têm a marca na descrição). */
export const doApp = (series) => series.filter((s) => parseKind(s.description));

/** De quem é cada vez: o uid; sem ele (o CalDAV), o nome, como nas chaves das marcações (occurrenceKey). */
export const donoDe = (e) => e.uid || e.summary || "";
/** O id de cada vez de um evento por dia: Map(AAAA-MM-DD → recurrence_id, ou o começo do que não se repete). */
export const vezesDe = (eventos, dono) => new Map((eventos || []).filter((e) => donoDe(e) === dono).map((e) => [diaDe(e.start), e.recurrence_id || e.start]));

// ------------------------------------------------------------------ o que já está no calendário

/** A manutenção e a rotina que volta depois de feita: um evento só, que muda de dia a cada Feito. */
export const esperaFeito = (s, k = parseKind(s.description)) => !!k && !s.rrule && (k.kind === "manutencao" || (k.kind === "rotina" && !!k.after));

/** O que faz de dois eventos o mesmo, fora o dia: o nome, a hora, o tipo e a pessoa; no que muda de dia, o nome e onde é. */
function marca(s) {
  const k = parseKind(s.description);
  if (esperaFeito(s, k)) return JSON.stringify([k.kind, foldText(s.summary), lugares(k)]);
  return JSON.stringify([k ? k.kind : "", foldText(s.summary), foldText((k && k.who) || ""), horaDe(s.start)]);
}

/** Duas séries que caem nos mesmos dias, a partir da que começa depois (a regra pode vir escrita de outro jeito, ou com outro fim). */
function mesmosDias(a, b) {
  const de = diaDe(a.start) > diaDe(b.start) ? diaDe(a.start) : diaDe(b.start);
  const d = new Date(msDe(de));
  const ate = ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + DIAS_A_FRENTE));
  const [x, y] = [a, b].map((s) => diasDaSerie(s.start, s.rrule, { de, ate, max: 8 }) || []);
  const n = Math.min(x.length, y.length);
  return n ? x.slice(0, n).join() === y.slice(0, n).join() : regraDe(a) === regraDe(b) && diaDe(a.start) === diaDe(b.start);
}

/** Duas com a mesma marca que são a mesma também no dia. */
const mesma = (a, b) => (a.rrule || b.rrule ? !!a.rrule && !!b.rrule && mesmosDias(a, b) : esperaFeito(a) || msDe(a.start) === msDe(b.start));

const grupos = (lista, chave) => {
  const m = new Map();
  for (const s of lista) {
    const k = chave(s);
    if (k && !m.has(k)) m.set(k, []);
    if (k) m.get(k).push(s);
  }
  return m;
};

/**
 * As séries de um arquivo diante das de um calendário: [{serie, la}], la: a do calendário que é a mesma, ou null. Primeiro
 * pelo uid (vários com o mesmo, num calendário que não diz a repetição: o do mesmo dia); depois cada uma do calendário vale
 * por uma só do arquivo. O dia solto de um arquivo de antes (um evento por dia) vale pela série que cai nele.
 */
export function comparar(novas, atuais) {
  const [daqui, dela] = [grupos(atuais, (s) => s.uid), grupos(novas, (s) => s.uid)];
  const peloUid = (serie) => {
    const lista = daqui.get(serie.uid) || [];
    if (lista.length === 1 && dela.get(serie.uid).length === 1) return lista[0];
    return lista.find((s) => (serie.rrule ? regraDe(s) === regraDe(serie) : !s.rrule && diaDe(s.start) === diaDe(serie.start)));
  };
  const usadas = new Set(novas.map(peloUid).filter(Boolean));
  const porMarca = grupos(atuais, marca);
  return novas.map((serie) => {
    const mesmoUid = peloUid(serie);
    if (mesmoUid) return { serie, la: mesmoUid };
    const iguais = porMarca.get(marca(serie)) || [];
    const la = iguais.find((s) => !usadas.has(s) && mesma(serie, s));
    if (la) return usadas.add(la), { serie, la };
    const dia = diaDe(serie.start);
    return { serie, la: (!serie.rrule && iguais.find((s) => s.rrule && (diasDaSerie(s.start, s.rrule, { de: dia, ate: dia }) || []).length)) || null };
  });
}

/**
 * As do arquivo sem igual (os pares do comparar) que têm no calendário uma do mesmo tipo, nome e pessoa em outro dia ou
 * horário: Map(a do arquivo → a do calendário). Pode ser a mesma, mudada depois do backup (no Google, mudar dá outro uid):
 * quem decide é a pessoa. Cada uma do calendário vale por uma só, primeiro a que se repete como ela, no horário (ou no dia)
 * mais perto; a de outro cômodo, ou de outro equipamento, é outra.
 */
export function parecidas(pares, atuais) {
  const quem = (s) => {
    const k = parseKind(s.description) || {};
    return JSON.stringify([k.kind || "", foldText(s.summary), foldText(k.who || "")]);
  };
  const outroLugar = (a, b) => {
    const [x, y] = [a, b].map((s) => lugares(parseKind(s.description) || {}));
    return x.length > 0 && y.length > 0 && !x.some((l) => y.includes(l));
  };
  const minuto = (s) => new Date(msDe(s.start)).getHours() * 60 + new Date(msDe(s.start)).getMinutes();
  const longe = (a, b) => (!a.rrule !== !b.rrule ? Number.MAX_VALUE : Math.abs(a.rrule ? minuto(a) - minuto(b) : msDe(a.start) - msDe(b.start)));
  const usadas = new Set(pares.map((p) => p.la));
  const livres = grupos(atuais.filter((s) => !usadas.has(s)), quem);
  const out = new Map();
  const possiveis = pares.filter((p) => !p.la).flatMap(({ serie }) => (livres.get(quem(serie)) || []).filter((la) => !outroLugar(serie, la)).map((la) => ({ serie, la, d: longe(serie, la) })));
  for (const { serie, la } of possiveis.sort((a, b) => a.d - b.d)) {
    if (out.has(serie) || usadas.has(la)) continue;
    out.set(serie, la);
    usadas.add(la);
  }
  return out;
}

// ------------------------------------------------------------------ o que o app guarda delas

/**
 * As chaves guardadas (as marcações, as partes, os pontos, o extrato) têm o uid do evento e o id da vez: quando ele volta
 * com outro uid, elas seguem com ele. trocas: Map("cal|uid" → {para: "cal|uid", vezes: Map(dia → "cal|uid|vez")}); parte
 * (1.222.0): só as vezes ditas trocaram de evento, e a série continua com o uid dela.
 */
export function chaveSegue(chave, trocas) {
  const p = String(chave || "").split("|");
  const i = p.findIndex((x) => /^calendar\.[a-z0-9_]+$/.test(x));
  const t = i >= 0 && trocas.get(`${p[i]}|${p[i + 1]}`);
  if (!t) return chave;
  const vez = p[0] !== "maint" && p[i + 2] && t.vezes.get(diaDaVez(p[i + 2]));
  if (t.parte && !vez) return chave;
  return [...p.slice(0, i), vez || t.para, ...p.slice(i + (vez ? 3 : 2))].join("|");
}

/** O aviso de uma dose que mudou de chave (1.222.0): o botão que já está no celular tem a de antes (era); noutra hora, ela avisa de novo. */
function avisada(v, de, para) {
  const [antes, agora] = [de, para].map((k) => msDaVez(k.split("|").pop()));
  const era = [...(v.era || []), de].slice(-9);
  return antes === agora ? { ...v, era } : { targets: v.targets || [], era, mudou: v.on || v.late || new Date().toISOString() };
}

/** Os dados do app (lib/store.js) com as chaves dos eventos que trocaram de uid: muda e devolve os mesmos dados. */
export function dadosSeguem(data, trocas, segue = (k) => chaveSegue(k, trocas)) {
  if (!trocas || !trocas.size) return data;
  const chaves = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [segue(k), v]));
  const partes = (p) => ({ ...p, ...(p.de ? { de: segue(p.de) } : {}), list: (p.list || []).map((x) => (x.entry ? { ...x, entry: segue(x.entry) } : x)) });
  data.checks = chaves(data.checks);
  for (const c of Object.values(data.checks)) {
    const m = c.moved;
    const foi = m ? segue(`${m.cal}|${m.uid}`) : "";
    // certo: o uid é o do evento novo (sem ele, o recriado se acha pelo nome: home.js, movedRaw)
    if (m && foi !== `${m.cal}|${m.uid}`) Object.assign(m, { cal: foi.slice(0, foi.indexOf("|")), uid: foi.slice(foi.indexOf("|") + 1), ...(m.recreated ? { certo: true } : {}) });
    if (c.part) c.part = { ...c.part, entry: segue(c.part.entry), id: segue(c.part.id) };
    if (c.parts) c.parts = { ...partes(c.parts), id: segue(c.parts.id) };
  }
  data.parts = Object.fromEntries(Object.entries(data.parts || {}).map(([k, v]) => [segue(k), partes(v)]));
  data.vez = chaves(data.vez); // 1.232.0: de quem é a vez (lib/reveza.js)
  data.avisar = chaves(data.avisar); // 1.235.0: o Avisar antes (lib/agenda-avisa.js)
  data.sair = chaves(data.sair); // 1.238.0: a Hora de sair (lib/hora-de-sair.js)
  data.sent = Object.fromEntries(Object.entries(data.sent || {}).map(([k, v]) => (segue(k) === k ? [k, v] : [segue(k), avisada(v, k, segue(k))])));
  for (const x of [...data.score.entries, ...data.score.log]) if (x.key) x.key = segue(x.key);
  return data;
}
