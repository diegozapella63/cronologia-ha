// Mais puladas e Esquecidas (1.191.0; o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e
// outro card no final das rotinas menos realizadas, exemplo, eu posso ter uma rotina a cada 30 dias, mas se estou pulando
// ela faz 4 meses, eu não fiz nada nela. Pensa em algo»). Puro (sem módulos do Node): o servidor monta no índice da casa
// (o home.js), a tela mostra os dois cartões no fim de Mais › Rotinas e o CorrerIA lê pela ferramenta rotinas_esquecidas.
//
// Vem do que o app já guarda: as marcas de Feito e de Pular (store.data.checks, 120 dias) e o histórico de feitas da
// rotina que volta N dias depois de feita (as datas na descrição). O Amanhã só muda o dia do evento: não deixa marca.
//   - Mais puladas: as rotinas puladas MIN_PULOS vezes ou mais nos últimos JANELA dias e em MIN_TAXA% ou mais das vezes
//     (1.191.1, o dono: «se eu pulei menos de 80% então não tem porque aparecer»): puladas ÷ (puladas + feitas), só nos
//     dias em que era para ser; a de maior taxa primeiro, depois a mais pulada.
//   - Esquecidas: o tempo desde a última vez feita dividido pela frequência dela, RAZAO ou mais, a pior primeiro. A que
//     nunca foi feita conta da criação (a primeira vez na agenda; na que volta N dias depois de feita, o dia em que ela
//     venceu primeiro menos a frequência).
// O feriado de uma rotina com «Pular feriados» e os dias das férias não contam: nem como pulada, nem como feita na taxa,
// nem como atraso, nem como uma vez esperada.
import { parseKind, occurrenceKey, foldText, ymdOf, UNITS, cleanAway, awayOn, ondeDe, afterCopies } from "./kinds.js";
import { feriado } from "./feriados.js";
import { fimDoMesTexto } from "./repeticao.js";

export const JANELA = 90;
export const MIN_PULOS = 2;
export const MIN_TAXA = 80;
export const RAZAO = 2;
// as marcas ficam 120 dias (o KEEP_CHECKS_DAYS do store.js): antes disso, não se sabe se foi feita
export const GUARDA = 120;

const RE_DIA = /^\d{4}-\d{2}-\d{2}$/;
const dataDe = (s) => {
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const diaDe = (s) => (RE_DIA.test(String(s || "")) ? String(s) : ymdOf(new Date(s)));
const mais = (ymd, n) => {
  const d = dataDe(ymd);
  return ymdOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
};
const entre = (de, ate) => Math.round((dataDe(ate) - dataDe(de)) / 86400000);
const regra = (rrule) => Object.fromEntries(String(rrule || "").replace(/^RRULE:/, "").split(";").filter(Boolean).map((x) => x.split("=")));
const RR = { DAILY: "dias", WEEKLY: "semanas", MONTHLY: "meses", YEARLY: "anos" };
const UM = { dias: "Todo dia", semanas: "Toda semana", meses: "Todo mês", anos: "Todo ano" };
const SEMANA = { SU: "dom", MO: "seg", TU: "ter", WE: "qua", TH: "qui", FR: "sex", SA: "sáb" };

/** De quantos em quantos dias: a regra da agenda (uma semana com 3 dias: 7/3) ou a volta depois de feita. 0: uma vez. */
export function diasDe({ rrule, after }) {
  if (rrule) {
    const p = regra(rrule);
    const u = RR[p.FREQ];
    if (!u) return 0;
    const dias = p.FREQ === "WEEKLY" && p.BYDAY ? 7 / p.BYDAY.split(",").length : UNITS[u][0];
    return dias * Math.max(1, Number(p.INTERVAL) || 1);
  }
  return after && UNITS[after.unit] && after.n > 0 ? UNITS[after.unit][0] * after.n : 0;
}

/** «A cada 30 dias», «Toda semana (seg, qui)», «Todo mês, no último dia útil», «Todo dia». */
export function freqTexto({ rrule, after }) {
  let n, u, dias = "";
  if (rrule) {
    const p = regra(rrule);
    u = RR[p.FREQ];
    if (!u) return "Repete";
    n = Math.max(1, Number(p.INTERVAL) || 1);
    if (p.FREQ === "WEEKLY" && p.BYDAY) dias = ` (${p.BYDAY.split(",").map((d) => SEMANA[d] || d).join(", ")})`;
    else if (fimDoMesTexto(rrule)) dias = `, ${fimDoMesTexto(rrule)}`;
  } else if (after && UNITS[after.unit]) ({ n, unit: u } = after);
  else return "";
  return `${n === 1 ? UM[u] : `A cada ${n} ${UNITS[u][2]}`}${dias}`;
}

/** «hoje», «ontem», «há 5 dias», «há 3 semanas», «há 4 meses», «há 1 ano». */
export function haTexto(dias) {
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 14) return `há ${dias} dias`;
  if (dias < 60) return `há ${Math.floor(dias / 7)} semanas`;
  if (dias < 365) return `há ${Math.floor(dias / 30)} meses`;
  const a = Math.floor(dias / 365);
  return `há ${a} ${a === 1 ? "ano" : "anos"}`;
}

/** Quando foi feita pela última vez: «feita há 4 meses», «nunca feita», «não feita há mais de 4 meses» (antes das marcas). */
export const feitaTexto = (x) => (x.feita ? `feita ${haTexto(x.dias)}` : x.sem_registro ? `não feita ${haTexto(x.dias).replace(/^há /, "há mais de ")}` : "nunca feita");

/** «pulada 18 de 20 vezes (90%) em 90 dias» (nas Mais puladas, sempre 2 vezes ou mais). */
export const puladaTexto = (x) => `pulada ${x.puladas} de ${x.vezes} vezes (${x.taxa}%) em ${JANELA} dias`;

/** Uma rotina, fora a hora e a regra: o calendário, o tipo, o nome, quem faz e onde. */
const mesmoNome = ({ cal, raw }, k) => [cal, k.after && !raw.rrule ? "v" : "r", foldText(raw.summary), foldText(k.who || ""), ondeDe(k)].join("|");
/** Quando ela é: a hora, a parte do dia e a regra (sem o fim: as férias partem a série em duas, a mesma dos dois lados). */
const quandoE = (raw, k) => [RE_DIA.test(raw.start) ? "" : new Date(raw.start).toTimeString().slice(0, 5), k.period || "", k.after && !raw.rrule ? raw.uid || "" : String(raw.rrule || "").replace(/;?(UNTIL|COUNT)=[^;]*/g, "")].join("|");
/** As que valem hoje, ou daqui para a frente: Map(mesmoNome → os «quando» delas). */
function vivas(occurrences, hoje) {
  const m = new Map();
  for (const o of occurrences) {
    const k = o.k || parseKind(o.raw.description);
    if (!k || k.kind !== "rotina" || (!o.raw.rrule && !k.after) || (o.raw.rrule && diaDe(o.raw.start) < hoje)) continue;
    const id = mesmoNome(o, k);
    m.set(id, (m.get(id) || new Set()).add(quandoE(o.raw, k)));
  }
  return m;
}
/** O grupo de uma vez: com uma só valendo, as de antes (a hora que mudou) são dela; com duas ou mais, cada uma no seu «quando». */
function grupoDe(o, k, outras) {
  const id = mesmoNome(o, k);
  return (outras.get(id) || { size: 0 }).size > 1 ? `${id}|${quandoE(o.raw, k)}` : id;
}

/**
 * As duas listas, das ocorrências dos modelos ([{cal, raw, k?, key?}], como no buildIndex) e das marcas.
 * → {janela, puladas: [...], esquecidas: [...]}, cada uma {cal, uid, nome, quem, freq, a_cada, feita, nunca, sem_registro,
 * desde, dias, razao, feitas, esperadas, puladas, vezes (puladas + feitas na janela, sem os dias que não contam), taxa (% das
 * vezes pulada, para baixo)}.
 */
export function rotinasEsquecidas({ occurrences = [], checks = {}, away = null, now = Date.now(), feriados = true, quemFaz = (cal, raw, k) => k.who || "" }) {
  const t = new Date(now);
  const hoje = ymdOf(t);
  const ini = mais(hoje, -(JANELA - 1));
  const guarda = mais(hoje, -GUARDA);
  away = cleanAway(away);
  // os grupos: a mesma rotina no mesmo calendário (as férias partem uma série em duas, com outro uid). 1.229.0: a mesma é a do
  // mesmo nome, da mesma pessoa e no mesmo lugar; com outra ao mesmo tempo (a das 8h e a das 20h), cada uma é uma
  const grupos = new Map();
  const outras = vivas(occurrences, hoje);
  const copias = afterCopies(occurrences);
  for (const o of occurrences) {
    const { cal, raw } = o;
    const k = o.k || parseKind(raw.description);
    if (!k || k.kind !== "rotina") continue;
    const volta = !!k.after && !raw.rrule;
    if (!volta && !raw.rrule) continue; // uma vez só
    if (copias.has(raw)) continue;
    const id = grupoDe(o, k, outras);
    const dia = diaDe(raw.start);
    let g = grupos.get(id);
    if (!g) grupos.set(id, (g = { cal, volta, uids: new Set(), vezes: new Map(), ev: null, k, rrule: raw.rrule || null, primeira: dia, proxima: null }));
    g.uids.add(raw.uid || raw.summary || "");
    if (dia < g.primeira) g.primeira = dia;
    if (volta) {
      // duas cópias do mesmo evento: vale a de depois (o afterCopies do buildIndex)
      if (!g.ev || dia >= diaDe(g.ev.start)) Object.assign(g, { ev: raw, k });
    } else {
      g.vezes.set(o.key || occurrenceKey(cal, raw), dia);
      // a regra e o nome da vez que vem (a série de depois das férias)
      if (dia >= hoje && (!g.proxima || dia < g.proxima.dia)) Object.assign(g, { proxima: { dia, raw }, k, rrule: raw.rrule });
    }
  }
  // as marcas das rotinas, uma vez só para todas
  const marcas = Object.entries(checks || {}).filter(([, c]) => c && (!c.kind || c.kind === "rotina") && Number.isFinite(Date.parse(c.at)));
  const puladas = [];
  const esquecidas = [];
  const nomes = new Map(); // quantas rotinas há com cada nome
  for (const g of grupos.values()) {
    const n = `${g.cal}|${foldText((g.volta ? g.ev : (g.proxima || {}).raw || {}).summary || "")}`;
    nomes.set(n, (nomes.get(n) || 0) + 1);
  }
  for (const g of grupos.values()) {
    const k = g.k;
    const raw = g.volta ? g.ev : g.proxima && g.proxima.raw;
    if (!raw) continue; // a série acabou
    const nome = raw.summary || "";
    const a_cada = diasDe({ rrule: g.volta ? null : g.rrule, after: k.after });
    if (!a_cada) continue;
    // um dia que não conta: o das férias e, na que pula feriados, o feriado (1.192.0: com Opções › Feriados ligado)
    const fora = (d) => awayOn(away, d) || (feriados && !!k.skipHolidays && !!feriado(d));
    const prefixos = [...g.uids].map((u) => `${g.cal}|${u}|`);
    const nomeF = foldText(nome);
    // a marca de um evento recriado se acha pelo nome: só quando não há outra rotina com ele, ou quando ela diz de quem e onde é
    const doNome = (m) => foldText(m.summary) === nomeF && (nomes.get(`${g.cal}|${nomeF}`) === 1 || (m.onde !== undefined && m.onde === ondeDe(k) && foldText(m.who || "") === foldText(k.who || "")));
    const hist = g.volta ? (k.history || []).filter((d) => RE_DIA.test(d) && d <= hoje) : [];
    const feitasDias = new Set(hist);
    const vezesFeitas = new Set();
    // a taxa: as feitas na janela, uma por vez (a que a agenda repete, pela chave da vez; a que volta, pelo dia), sem os dias
    // que não contam, como as puladas
    const feitasTaxa = new Set();
    let pulos = 0;
    // a criação: na que a agenda repete, a primeira vez na agenda; na que volta N dias depois de feita, o dia em que venceu
    // menos a frequência, ou antes, a primeira feita ou pulada (com o histórico cheio, 8 datas, não se sabe: a janela toda)
    let criada = g.volta ? [mais(diaDe(raw.start), -a_cada), ...hist, ...(hist.length >= 8 ? [ini] : [])].sort()[0] : g.primeira;
    for (const [key, c] of marcas) {
      const m = c.moved;
      const minha = prefixos.some((p) => key.startsWith(p)) || (!!m && m.cal === g.cal && (g.uids.has(m.uid) || (!m.certo && doNome(m))));
      if (!minha) continue;
      const marcada = ymdOf(new Date(c.at));
      // o dia daquela vez: o da ocorrência (a que a agenda repete) ou o da marca
      const dia = g.vezes.get(key) || marcada;
      if (c.skipped) {
        if (marcada >= ini && !fora(dia)) pulos++;
        // a que volta N dias depois de feita: já existia no dia em que venceu
        if (g.volta && m && m.start) criada = [criada, mais(diaDe(m.start), -a_cada)].sort()[0];
      } else if (g.volta) {
        const d = m && RE_DIA.test(m.day || "") ? m.day : marcada;
        feitasDias.add(d);
        if (d < criada) criada = d;
      }
      else {
        feitasDias.add(marcada);
        vezesFeitas.add(key);
        if (marcada >= ini && !fora(dia)) feitasTaxa.add(key);
      }
    }
    if (g.volta) for (const d of feitasDias) if (d >= ini && d <= hoje && !fora(d)) feitasTaxa.add(d);
    const feita = [...feitasDias].sort().pop() || null;
    // nunca feita: conta da criação; na que a agenda repete, só até onde as marcas vão (antes, não se sabe)
    const semRegistro = !feita && !g.volta && criada < guarda;
    const desde = feita || (semRegistro ? guarda : criada);
    if (desde > hoje) continue; // ainda não começou
    // os dias desde então que contam (sem as férias e, na que pula, os feriados)
    let uteis = 0;
    for (let d = mais(desde, 1); d <= hoje; d = mais(d, 1)) if (!fora(d)) uteis++;
    const razao = Math.round((uteis / a_cada) * 10) / 10;
    // quantas vezes era para ter feito nos últimos JANELA dias, e quantas foi feita
    const comeco = [ini, criada].sort().pop();
    let esperadas, feitas;
    if (g.volta) {
      feitas = [...feitasDias].filter((d) => d >= comeco).length;
      let dias = 0;
      for (let d = comeco; d <= hoje; d = mais(d, 1)) if (!fora(d)) dias++;
      esperadas = Math.max(feitas, 1, Math.floor(dias / a_cada));
    } else {
      esperadas = 0;
      feitas = 0;
      for (const [key, dia] of g.vezes) {
        if (dia < comeco || dia > hoje) continue;
        const ok = vezesFeitas.has(key);
        if (ok) feitas++;
        // a de hoje só conta feita; o feriado e as férias, só se feita
        if (ok || (dia < hoje && !fora(dia))) esperadas++;
      }
    }
    const x = { cal: g.cal, uid: raw.uid || null, nome, quem: quemFaz(g.cal, raw, k), freq: freqTexto({ rrule: g.volta ? null : g.rrule, after: k.after }), a_cada: Math.round(a_cada * 10) / 10, feita, nunca: !feita && !semRegistro, sem_registro: semRegistro, desde, dias: entre(desde, hoje), razao, feitas, esperadas, puladas: pulos };
    x.vezes = pulos + feitasTaxa.size;
    x.taxa = x.vezes ? Math.floor((pulos * 100) / x.vezes) : 0;
    // em números inteiros: 80% é pulos × 100 ≥ vezes × 80 (sem o arredondado, 79,6% não passa)
    if (pulos >= MIN_PULOS && pulos * 100 >= x.vezes * MIN_TAXA) puladas.push(x);
    if (razao >= RAZAO) esquecidas.push(x);
  }
  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR");
  puladas.sort((a, b) => b.puladas / b.vezes - a.puladas / a.vezes || b.puladas - a.puladas || b.razao - a.razao || porNome(a, b));
  esquecidas.sort((a, b) => b.razao - a.razao || porNome(a, b));
  return { janela: JANELA, puladas, esquecidas };
}
