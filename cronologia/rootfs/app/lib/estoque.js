// 1.232.0 (CR-R03), «Quanto resta do remédio»: o que há em casa de cada remédio de cada pessoa. O número é opcional; com ele, cada
// Tomei tira a dose, o Desfazer devolve, o Pular não mexe, e com 5 dias ou menos o Agora diz «Acaba em 5 dias». A chave é a das
// Informações médicas (o nome e quem toma, lib/medinfo.js): os horários do mesmo remédio dividem a mesma caixa. A tela usa este
// arquivo também: nada do Node aqui.
import { milhar } from "./kinds.js";

export const ACABANDO = 5; // dias
export const TEM_MAX = 99999;
export const SAI_MAX = 999;
const DIAS_A_FRENTE = 400;
const DIA = 86400000;
const EPS = 0.01; // 1/3 de comprimido: três doses acabam com um

const mil = (n) => Math.round(n * 1000) / 1000;
const semAcento = (s) =>
  String(s || "")
    .replace(/½/g, " 1/2")
    .replace(/¼/g, " 1/4")
    .replace(/¾/g, " 3/4")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** O número que a pessoa escreve («30», «7,5»), de min a max, com até 3 casas; null se não é um número. */
export function numeroDe(v, max = TEM_MAX, min = 0) {
  const t = typeof v === "number" ? String(v) : String(v == null ? "" : v).trim().replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const n = mil(Number(t));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

// o que se conta: como a pessoa escreve (sem acento), o singular e o plural da tela
const UNIDADES = [
  ["comprimidos?|comps?|cps?|cprs?", "comprimido", "comprimidos"],
  ["capsulas?|caps?", "cápsula", "cápsulas"],
  ["gotas?|gts?", "gota", "gotas"],
  ["mls?|mililitros?", "ml", "ml"],
  ["canetas?", "caneta", "canetas"],
  ["ampolas?", "ampola", "ampolas"],
  ["saches?", "sachê", "sachês"],
  ["envelopes?", "envelope", "envelopes"],
  ["drageas?", "drágea", "drágeas"],
  ["pastilhas?", "pastilha", "pastilhas"],
  ["tabletes?", "tablete", "tabletes"],
  ["gomas?", "goma", "gomas"],
  ["adesivos?", "adesivo", "adesivos"],
  ["supositorios?", "supositório", "supositórios"],
  ["injec(?:ao|oes)", "injeção", "injeções"],
  ["seringas?", "seringa", "seringas"],
  ["aplicac(?:ao|oes)", "aplicação", "aplicações"],
  ["inalac(?:ao|oes)", "inalação", "inalações"],
  ["jatos?", "jato", "jatos"],
  ["borrifadas?", "borrifada", "borrifadas"],
  ["puffs?", "puff", "puffs"],
  ["colher(?:es)?", "colher", "colheres"],
  ["medidas?", "medida", "medidas"],
  ["scoops?", "scoop", "scoops"],
  ["flaconetes?", "flaconete", "flaconetes"],
  ["pipetas?", "pipeta", "pipetas"],
  ["petiscos?", "petisco", "petiscos"],
  ["unidades?|unids?|un", "unidade", "unidades"],
  ["doses?", "dose", "doses"],
];
const NOMES = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, meio: 0.5, meia: 0.5 };
const PARTE = "\\d+ ?/ ?\\d+|mei[oa]";
const QUANTO = `(${PARTE}|\\d+(?:[.,]\\d+)?|${Object.keys(NOMES).join("|")})(?: ?(?:e |\\+ ?)?(${PARTE}))?`;
const COM_UNIDADE = new RegExp(`(?:^|[^\\w/.,])${QUANTO} ?(?:de )?(${UNIDADES.map(([r]) => r).join("|")})(?![\\w/])(?: e (${PARTE})(?![\\w/]))?`);
const SO_O_NUMERO = new RegExp(`^${QUANTO}$`);

const valor = (t) => {
  if (!t) return 0;
  if (t in NOMES) return NOMES[t];
  const [a, b] = t.split("/").map((x) => Number(x.trim().replace(",", ".")));
  return b === undefined ? a : b ? a / b : 0;
};

/**
 * Quanto sai em cada dose, lido do que está escrito nela: «1 comprimido», «1/4 de comprimido», «um comprimido e meio», «5 ml»,
 * «10 gotas» → {n, un, uns} (a unidade, no singular e no plural; "" quando a dose é só um número). «50 mg», «2.000 UI» e o que
 * não tem número não dizem quantos saem da caixa: null, e a tela pergunta.
 */
export function quantoSai(dose) {
  const t = semAcento(dose);
  const m = COM_UNIDADE.exec(t);
  const so = m ? null : SO_O_NUMERO.exec(t);
  if (!m && !so) return null;
  const [, a, b, un, c] = m || so;
  const n = mil(valor(a) + valor(b) + valor(c));
  if (!(n > 0) || n > SAI_MAX) return null;
  const u = un ? UNIDADES.find(([r]) => new RegExp(`^(?:${r})$`).test(un)) : null;
  return { n, un: u ? u[1] : "", uns: u ? u[2] : "" };
}

/** O que sai de verdade numa dose: o que ela diz ou, sem quantidade, o que a pessoa escreveu (sem nada, 1). */
export const saiDaDose = (dose, sai) => (quantoSai(dose) || { n: sai > 0 ? sai : 1 }).n;

const txt = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const quando = (v) => (typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : null);

/** Como fica gravado (cronologia.json, estoque): null se não confere. */
export function cleanEstoque(v) {
  if (!v || typeof v !== "object") return null;
  const nome = txt(v.nome, 120);
  const tem = numeroDe(v.tem);
  if (!nome || tem == null) return null;
  const sai = numeroDe(v.sai, SAI_MAX);
  return { nome, quem: txt(v.quem, 40), tem, ...(sai ? { sai } : {}), em: quando(v.em) || new Date(0).toISOString() };
}

/** O que a dose tira, sem passar do que há: {tem, saiu}. */
export function tira(tem, n) {
  const saiu = mil(Math.min(tem, n));
  const resta = mil(tem - saiu);
  return { tem: resta < EPS ? 0 : resta, saiu };
}
export const soma = (tem, n) => Math.min(TEM_MAX, mil(tem + n));

const ymd = (ms) => {
  const d = new Date(ms);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
};

/**
 * Em quantos dias acaba: até o dia da primeira dose que não dá mais. doses: [{start (ms), n}], as que faltam tomar, na ordem.
 * null: dá para todas (o tratamento acaba antes da caixa) ou não há nenhuma marcada.
 */
export function acabaEm(tem, doses, agora) {
  let resta = tem;
  for (const d of doses) {
    resta -= d.n;
    if (resta < -EPS) return Math.max(0, Math.round((ymd(d.start) - ymd(agora)) / DIA));
  }
  return null;
}

/**
 * O que a tela mostra: uma linha por remédio com o número preenchido e que está na agenda. dias: em quantos dias acaba (null: dá
 * para todas as doses); acaba: 5 dias ou menos. chaveDe(nome, quem): a do lib/medinfo.js. As doses de hoje já marcadas, também as
 * puladas, não contam.
 */
export function estoqueDaCasa({ estoque = {}, occurrences, checks = {}, chaveDe, now = Date.now() }) {
  if (!Object.keys(estoque).length) return [];
  const hoje = new Date(now);
  const t0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
  const fim = t0 + DIAS_A_FRENTE * DIA;
  const de = new Map();
  for (const o of occurrences) {
    if (o.k.kind !== "remedio") continue;
    const chave = chaveDe(o.raw.summary, o.k.who);
    const e = estoque[chave];
    if (!e) continue;
    let x = de.get(chave);
    if (!x) de.set(chave, (x = { doses: [], un: null }));
    const sai = quantoSai(o.k.dose);
    if (sai && sai.un && !x.un) x.un = sai;
    if (o.start >= t0 && o.start < fim && !checks[o.key]) x.doses.push({ start: o.start, n: sai ? sai.n : e.sai || 1 });
  }
  return [...de]
    .map(([chave, x]) => {
      const e = estoque[chave];
      const dias = acabaEm(e.tem, x.doses.sort((a, b) => a.start - b.start), now);
      return { chave, nome: e.nome, quem: e.quem, tem: e.tem, ...(e.sai ? { sai: e.sai } : {}), un: x.un ? x.un.un : "", uns: x.un ? x.un.uns : "", dias, acaba: dias != null && dias <= ACABANDO };
    })
    .sort((a, b) => (a.dias ?? 1e9) - (b.dias ?? 1e9) || a.nome.localeCompare(b.nome, "pt-BR") || a.quem.localeCompare(b.quem, "pt-BR"));
}

/** «Acabou», «Acaba hoje», «Acaba amanhã», «Acaba em 5 dias»; "" quando dá para todas as doses. */
export const acabaTexto = ({ tem, dias }) => (dias == null ? "" : tem === 0 ? "Acabou" : dias === 0 ? "Acaba hoje" : dias === 1 ? "Acaba amanhã" : `Acaba em ${dias} dias`);

/** «12 comprimidos», «1 cápsula», «7,5 ml»; sem a unidade, só o número. */
export function quantoTexto(n, { un = "", uns = "" } = {}) {
  const [i, c] = String(Math.round(Number(n || 0) * 100) / 100).split(".");
  const t = `${milhar(i)}${c ? `,${c}` : ""}`;
  return un ? `${t} ${n > 0 && n <= 1 ? un : uns}` : t;
}
