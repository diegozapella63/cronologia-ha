// 1.221.0: a repetição da agenda (a RRULE da RFC 5545) em dias, contada como o Home Assistant conta. O servidor, a tela, o
// .ics, o backup e a casa de mentira dos testes leem a regra por aqui. Puro (nada do Node): a tela também importa.

const DIAS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const FREQS = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];
const PARTES = new Set(["FREQ", "INTERVAL", "COUNT", "UNTIL", "BYDAY", "BYMONTHDAY", "BYMONTH", "BYSETPOS", "WKST"]);
export const MAX_VEZES = 5000;

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const soDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const dataDe = (s) => (soDia(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : new Date(s));

/** "RRULE:FREQ=WEEKLY;BYDAY=MO" -> {FREQ: "WEEKLY", BYDAY: "MO"}. */
export const partesDaRegra = (rrule) => Object.fromEntries(String(rrule || "").trim().replace(/^RRULE:/i, "").split(";").filter(Boolean).map((x) => x.split("=")));

/** O fim da regra (o UNTIL): {dia, ms}, o último dia e o último instante que ainda valem; sem ele, null. */
export function fimDaRegra(until) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(until || "");
  if (!m) return null;
  const [a, me, d, h, mi, s] = m.slice(1, 7).map((x) => (x == null ? null : Number(x)));
  const ms = m[7] ? Date.UTC(a, me - 1, d, h, mi, s) : new Date(a, me - 1, d, h ?? 23, mi ?? 59, s ?? 59).getTime();
  return { dia: `${m[1]}-${m[2]}-${m[3]}`, ms };
}

/** A regra em números, ou null quando ela tem algo que o app não sabe contar (de hora em hora, a semana do ano…). */
export function lerRegra(rrule) {
  const p = partesDaRegra(rrule);
  if (!FREQS.includes(p.FREQ) || Object.keys(p).some((k) => !PARTES.has(k))) return null;
  const nums = (v) => (v ? v.split(",").map(Number) : []);
  const dias = (p.BYDAY ? p.BYDAY.split(",") : []).map((x) => /^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x));
  const r = {
    freq: p.FREQ,
    cada: Math.max(1, Math.floor(Number(p.INTERVAL)) || 1),
    vezes: p.COUNT ? Number(p.COUNT) : null,
    fim: fimDaRegra(p.UNTIL),
    dias: dias.map((m) => m && { n: Number(m[1] || 0), dia: DIAS.indexOf(m[2]) }),
    diasDoMes: nums(p.BYMONTHDAY),
    meses: nums(p.BYMONTH),
    posicoes: nums(p.BYSETPOS),
    semana: Math.max(0, DIAS.indexOf(p.WKST || "MO")),
  };
  if (r.dias.includes(null) || [...r.diasDoMes, ...r.meses, ...r.posicoes, r.vezes || 1].some((n) => !Number.isInteger(n) || !n) || (p.UNTIL && !r.fim)) return null;
  // «a segunda terça» só dentro de um mês
  if (r.dias.some((x) => x.n) && !(r.freq === "MONTHLY" || (r.freq === "YEARLY" && r.meses.length))) return null;
  return r;
}

/** Os dias de um mês que a regra escolhe (padrao: o dia do começo da série; o mês sem ele fica de fora). */
function noMes(ano, mes, r, padrao) {
  const ultimo = new Date(ano, mes + 1, 0).getDate();
  const semana = (n) => new Date(ano, mes, n).getDay();
  const todos = Array.from({ length: ultimo }, (_, i) => i + 1);
  let ns = r.diasDoMes.length ? r.diasDoMes.map((n) => (n < 0 ? ultimo + 1 + n : n)) : r.dias.length ? todos : [padrao];
  if (r.dias.length) {
    const certos = new Set(r.dias.flatMap(({ n, dia }) => {
      const desse = todos.filter((x) => semana(x) === dia);
      return n ? [desse.at(n > 0 ? n - 1 : n)] : desse;
    }));
    ns = ns.filter((n) => certos.has(n));
  }
  return [...new Set(ns)].filter((n) => n >= 1 && n <= ultimo).sort((a, b) => a - b).map((n) => new Date(ano, mes, n));
}

/** O período `k` da série (o dia, a semana, o mês ou o ano): {de: o primeiro dia dele, dias: os que a regra escolhe}. */
function periodo(t, r, k) {
  const [a, m, d] = [t.getFullYear(), t.getMonth(), t.getDate()];
  const mesVale = (x) => !r.meses.length || r.meses.includes(x.getMonth() + 1);
  let de;
  let dias;
  if (r.freq === "DAILY") {
    de = new Date(a, m, d + k * r.cada);
    dias = mesVale(de) && (r.diasDoMes.length || r.dias.length ? noMes(de.getFullYear(), de.getMonth(), r, 0).some((x) => ymd(x) === ymd(de)) : true) ? [de] : [];
  } else if (r.freq === "WEEKLY") {
    de = new Date(a, m, d - ((t.getDay() - r.semana + 7) % 7) + 7 * k * r.cada);
    const certos = r.dias.length ? r.dias.map((x) => x.dia) : [t.getDay()];
    dias = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(de.getFullYear(), de.getMonth(), de.getDate() + i)).filter((x) => certos.includes(x.getDay()) && mesVale(x));
  } else if (r.freq === "MONTHLY") {
    de = new Date(a, m + k * r.cada, 1);
    dias = mesVale(de) ? noMes(de.getFullYear(), de.getMonth(), r, d) : [];
  } else {
    de = new Date(a + k * r.cada, 0, 1);
    const meses = r.meses.length ? [...r.meses].sort((x, y) => x - y).map((n) => n - 1) : r.diasDoMes.length || r.dias.length ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [m];
    dias = meses.flatMap((x) => noMes(de.getFullYear(), x, r, d));
  }
  if (!r.posicoes.length) return { de, dias };
  const certos = new Set(r.posicoes.map((n) => dias.at(n > 0 ? n - 1 : n)));
  return { de, dias: dias.filter((x) => certos.has(x)) };
}

/**
 * Os dias (AAAA-MM-DD) das vezes de uma série, do começo dela (inicio: o dia, ou a data com a hora) até `ate`, incluído, e
 * no máximo `max`; de: só a partir dele (os de antes contam para o COUNT). Num mês sem o dia do começo não há vez (a RFC):
 * quem é do fim do mês usa a regraDoMes. null: a regra tem algo que o app não sabe contar.
 */
export function diasDaSerie(inicio, rrule, { de = "", ate = "9999-12-31", max = MAX_VEZES } = {}) {
  const r = lerRegra(rrule);
  if (!r) return null;
  const t = dataDe(inicio);
  const primeiro = ymd(t);
  const naHora = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), t.getHours(), t.getMinutes(), t.getSeconds()).getTime();
  const acabou = (d, s) => !!r.fim && (soDia(inicio) ? s > r.fim.dia : naHora(d) > r.fim.ms);
  const out = [];
  let contadas = 0;
  for (let k = 0, vazios = 0; vazios < 1500; k++) {
    const p = periodo(t, r, k);
    if (ymd(p.de) > ate) break;
    vazios = p.dias.length ? 0 : vazios + 1; // uma regra que nunca acontece (31 de fevereiro)
    for (const d of p.dias) {
      const s = ymd(d);
      if (s < primeiro) continue;
      if (s > ate || acabou(d, s) || out.length >= max || (r.vezes && contadas >= r.vezes)) return out;
      contadas++;
      if (s >= de) out.push(s);
    }
  }
  return out;
}

/**
 * O fim da regra de todo mês para um dia do mês: do dia 29 em diante, nos meses curtos vale o último dia (o BYSETPOS=-1
 * escolhe o maior dos que existem). Sem isso, a conta do dia 31 não aparecia em fevereiro, abril, junho, setembro e novembro.
 */
export const regraDoMes = (dia) => (dia > 28 ? `;BYMONTHDAY=${Array.from({ length: dia - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1` : "");

/** O mesmo para a data do começo: todo mês, ou todo ano em 29 de fevereiro (nos anos sem ele, o dia 28). */
const fimDaData = (freq, mes, dia) => (freq === "MONTHLY" ? regraDoMes(dia) : freq === "YEARLY" && mes === 2 && dia === 29 ? `;BYMONTH=2${regraDoMes(dia)}` : "");

/** O dia (29, 30 ou 31) de uma regra com o fim da fimDaData; 0 nas outras. */
export function diaDoFim(rrule) {
  const p = partesDaRegra(rrule);
  const dias = String(p.BYMONTHDAY || "").split(",").map(Number).sort((a, b) => a - b);
  const dia = dias[dias.length - 1];
  const certa = p.FREQ === "MONTHLY" ? !p.BYMONTH : p.FREQ === "YEARLY" && p.BYMONTH === "2" && dia === 29;
  return certa && p.BYSETPOS === "-1" && !p.BYDAY && dia > 28 && dias.every((n, i) => n === 28 + i) ? dia : 0;
}

/**
 * A regra de todo mês (ou de todo ano) no dia da data (AAAA-MM-DD), com o último dia nos meses que não o têm. dia: o da série,
 * quando a data é a de uma vez dela (a conta do dia 31 aberta em 28 de fevereiro continua do dia 31). Uma regra com outros dias
 * (a segunda terça, os dias 5 e 20) fica como está.
 */
export function noDiaCerto(rrule, data, dia = 0) {
  const p = partesDaRegra(rrule);
  if (!["MONTHLY", "YEARLY"].includes(p.FREQ) || p.BYDAY || (!diaDoFim(rrule) && (p.BYMONTHDAY || p.BYMONTH || p.BYSETPOS))) return rrule;
  const sem = String(rrule).split(";").filter((x) => !/^(BYMONTHDAY|BYMONTH|BYSETPOS)=/.test(x)).join(";");
  return sem + fimDaData(p.FREQ, Number(data.slice(5, 7)), dia || Number(data.slice(8, 10)));
}

// 1.231.0 (CR-R41): a repetição de todo mês no fim do mês, que a pessoa escolhe: o último dia («ultimo») ou o último dia útil
// («util», de segunda a sexta; o feriado não muda)
const NO_FIM = { ultimo: ";BYMONTHDAY=-1", util: ";BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1" };
const TEXTO_DO_FIM = { ultimo: "no último dia", util: "no último dia útil" };

/** "ultimo", "util" ou "" (as outras regras). Em qualquer ordem, e o último dia também como o iPhone escreve (os sete da semana). */
export function fimDoMes(rrule) {
  const p = partesDaRegra(rrule);
  if (p.FREQ !== "MONTHLY" || p.BYMONTH) return "";
  if (p.BYMONTHDAY) return p.BYMONTHDAY === "-1" && !p.BYDAY && (!p.BYSETPOS || p.BYSETPOS === "-1") ? "ultimo" : "";
  if (p.BYSETPOS !== "-1") return "";
  const dias = String(p.BYDAY || "").split(",").sort().join();
  return dias === "FR,MO,TH,TU,WE" ? "util" : dias === "FR,MO,SA,SU,TH,TU,WE" ? "ultimo" : "";
}

/** A regra de todo mês com o fim escolhido; com outra escolha («dia»), sem ele. */
export const comFimDoMes = (rrule, qual) =>
  String(rrule).replace(/^RRULE:/i, "").split(";").filter((x) => x && !/^(BYMONTHDAY|BYDAY|BYSETPOS)=/.test(x)).join(";") + (NO_FIM[qual] || "");

/** Como a regra se chama depois do «Todo mês»: "no último dia útil"; as outras, "". */
export const fimDoMesTexto = (rrule) => TEXTO_DO_FIM[fimDoMes(rrule)] || "";

/** O dia certo no mês de uma data. hoje: na série que começa agora, o que já passou neste mês fica para o que vem. */
export function noFimDoMes(data, qual, hoje = "") {
  if (!NO_FIM[qual] || !soDia(data)) return data;
  const fim = (mes) => {
    const d = new Date(+data.slice(0, 4), mes, 0);
    if (qual === "util") while (d.getDay() % 6 === 0) d.setDate(d.getDate() - 1);
    return ymd(d);
  };
  const deste = fim(+data.slice(5, 7));
  return deste < hoje && data >= hoje ? fim(+data.slice(5, 7) + 1) : deste;
}
