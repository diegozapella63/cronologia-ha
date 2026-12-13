// Feriados nacionais (o dono: «os feriados aparecem no calendário, e a rotina pode pular o feriado»; «os prazos podem
// contar só os dias úteis»). A lista vem da BrasilAPI (lib/feriados-api.js guarda por ano em /data e passa por definir());
// o ano que não veio é calculado aqui: as datas fixas e, pela Páscoa, o Carnaval, a Sexta-feira Santa e o Corpus Christi.
// O app nunca depende da internet para isso. A mesma conta do calc.py do GerencIA. Puro (sem módulos do Node): o servidor
// e a tela usam. O mesmo arquivo no CronologIA e no ResolvIA.

const pad = (n) => String(n).padStart(2, "0");
const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dataDe = (s) => {
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const RE_DIA = /^\d{4}-\d{2}-\d{2}/;

export const FIXOS = [
  ["01-01", "Confraternização mundial"], ["04-21", "Tiradentes"], ["05-01", "Dia do trabalho"], ["09-07", "Independência do Brasil"],
  ["10-12", "Nossa Senhora Aparecida"], ["11-02", "Finados"], ["11-15", "Proclamação da República"], ["11-20", "Dia da consciência negra"],
  ["12-25", "Natal"],
];
export const DA_PASCOA = [[-48, "Carnaval"], [-47, "Carnaval"], [-2, "Sexta-feira Santa"], [0, "Páscoa"], [60, "Corpus Christi"]];

/** O domingo de Páscoa do ano (AAAA-MM-DD; o cálculo de Meeus, o gregoriano). */
export function pascoa(a) {
  const g = a % 19;
  const b = Math.floor(a / 100);
  const c = a % 100;
  const h = (19 * g + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((g + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return ymdOf(new Date(a, Math.floor(n / 31) - 1, (n % 31) + 1));
}

const calc = new Map();
/** {AAAA-MM-DD: nome} dos feriados nacionais do ano, sem internet (a Consciência negra a partir de 2024). */
export function calculados(a) {
  if (!calc.has(a)) {
    const p = dataDe(pascoa(a));
    const out = {};
    for (const [x, n] of DA_PASCOA) out[ymdOf(new Date(p.getFullYear(), p.getMonth(), p.getDate() + x))] = n;
    for (const [md, n] of FIXOS) if (md !== "11-20" || a >= 2024) out[`${a}-${md}`] = n; // Tiradentes na Páscoa
    calc.set(a, Object.fromEntries(Object.entries(out).sort(([x], [y]) => x.localeCompare(y))));
  }
  return calc.get(a);
}

let daApi = {};
/** Os da BrasilAPI, {ano: {AAAA-MM-DD: nome}}; o ano que não é uma lista de datas fica de fora. Devolve os anos aceitos. */
export function definir(mapa) {
  daApi = {};
  for (const [a, l] of Object.entries(mapa && typeof mapa === "object" ? mapa : {})) {
    if (!/^\d{4}$/.test(a) || !l || typeof l !== "object" || Array.isArray(l)) continue;
    const ok = Object.entries(l).filter(([d, n]) => d.startsWith(`${a}-`) && RE_DIA.test(d) && typeof n === "string" && n.trim());
    if (ok.length) daApi[Number(a)] = Object.fromEntries(ok.map(([d, n]) => [d.slice(0, 10), n.trim().slice(0, 60)]));
  }
  return Object.keys(daApi).map(Number);
}

/** Os anos que vieram da BrasilAPI, como definir() recebe. */
export const daApiAgora = () => ({ ...daApi });

export const doAno = (a) => daApi[a] || calculados(a);

/** O nome do feriado nacional no dia (Date ou AAAA-MM-DD); "" se não é feriado. */
export function feriado(d) {
  const s = d instanceof Date ? ymdOf(d) : String(d || "");
  return RE_DIA.test(s) ? doAno(Number(s.slice(0, 4)))[s.slice(0, 10)] || "" : "";
}

/** De segunda a sexta e sem feriado. */
export function diaUtil(d) {
  const x = d instanceof Date ? d : dataDe(d);
  return x.getDay() !== 0 && x.getDay() !== 6 && !feriado(x);
}

/** [{data, nome}] dos feriados de `de` a `ate` (AAAA-MM-DD, os dois inclusive). */
export function entre(de, ate) {
  const out = [];
  if (!RE_DIA.test(de || "") || !RE_DIA.test(ate || "") || ate < de) return out;
  for (let a = Number(de.slice(0, 4)); a <= Number(ate.slice(0, 4)); a++) {
    for (const [data, nome] of Object.entries(doAno(a))) if (data >= de.slice(0, 10) && data <= ate.slice(0, 10)) out.push({ data, nome });
  }
  return out;
}

/** Os próximos n feriados a partir de `desde` (Date ou AAAA-MM-DD, inclusive). */
export function proximos(desde = new Date(), n = 5) {
  const d = desde instanceof Date ? ymdOf(desde) : String(desde).slice(0, 10);
  const a = Number(d.slice(0, 4));
  return entre(d, `${a + 1}-12-31`).slice(0, Math.max(0, n));
}
