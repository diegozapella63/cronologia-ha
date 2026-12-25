// 1.221.0: as contas dos Gráficos e do Relatório em palavras, as mesmas na tela e no PDF. A tela também importa este arquivo:
// nada do Node aqui.
import { milhar } from "./kinds.js";

const num = (v) => milhar(Number(v || 0));
const diaMes = (ymd) => `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}`;
/** «1 dose», «1.456 doses». */
export const umMuitos = (n, um, muitos) => `${num(n)} ${n === 1 ? um : muitos}`;

/** A conta de uma linha: «8/9 (89%)»; sem nada vencido até agora, «3 por vir» (uma vez só, «por vir»). */
export const contaDe = (feitos, de, pct, porVir = 0, quais = "feitas") => (de || !porVir ? `${feitos} de ${de} ${quais} (${pct}%)` : porVir === 1 ? "por vir" : `${num(porVir)} por vir`);

/** O que falta dela no período: «mais 8 até o dia 31» (ate: o periodo.ate); sem nada vencido, a conta já diz. */
export const restoDe = (de, porVir, ate) => (de && porVir ? `mais ${num(porVir)} ${ate}` : "");

/**
 * Os quatro cartões do Resumo, iguais nos Gráficos, no Relatório e no PDF: [{id, ic, nome, valor, anel, linhas}]. anel:
 * [feitos, de quantos] ou null; as porcentagens contam até agora, e o que falta do período vai na linha de baixo.
 */
export function cartoesDoResumo(r, { ate = "" } = {}) {
  const conta = (id, ic, nome, feitos, de, porVir, pct, um, muitos, nada) => ({
    id,
    ic,
    nome,
    valor: de ? `${pct}%` : "—",
    anel: de ? [feitos, de] : null,
    linhas: de ? [`${num(feitos)} de ${umMuitos(de, um, muitos)}`, restoDe(de, porVir, ate)].filter(Boolean) : [porVir ? `${num(porVir)} por vir ${ate}` : nada],
  });
  const nada = (t) => (r.semMarcas ? "Sem registro" : t);
  return [
    { id: "total", ic: "calendar-range", nome: "Tudo na agenda", valor: num(r.total), anel: null, linhas: [`${String(r.mediaDia).replace(".", ",")} por dia`] },
    conta("compromissos", "calendar-days", "Compromissos", r.eventosRealizados, r.eventosRealizados, r.eventosPorVir, r.eventosPct, "realizado", "realizados", "Nenhum"),
    conta("rotinas", "spray-can", "Rotinas", r.rotinasFeitas, r.rotinasTotal, r.rotinasPorVir, r.rotinasPct, "feita", "feitas", nada("Nenhuma")),
    conta("remedios", "pill", "Remédios", r.remediosTomados, r.remediosTotal, r.remediosPorVir, r.remediosPct, "tomado", "tomados", nada("Nenhum")),
  ];
}

// ------------------------------------------------------------------ os cartões, na ordem da casa

/**
 * 1.230.0 (o dono: «RELATORIOS DEIXAR TER ORDEM DOS CARTÕES EM TODOS OS APPS»): os cartões do Relatório, na ordem de sempre, com o
 * ícone e o nome da linha da Ordem dos cartões. A ordem e os escondidos da casa ficam nos ajustes do app (relatorio_ordem,
 * relatorio_ocultos), à parte dos Gráficos; a tela e o PDF saem iguais.
 */
export const CARTOES_RELATORIO = [
  { id: "resumo", ic: "chart-column", titulo: "Resumo" },
  { id: "quem", ic: "users", titulo: "Quem faz o quê" },
  { id: "doses", ic: "pill", titulo: "Doses de remédio" },
  { id: "mensal", ic: "chart-column", titulo: "Feito × esperado por mês" },
  { id: "pontos", ic: "trophy", titulo: "Pontos por pessoa" },
  { id: "atrasadas", ic: "door-open", titulo: "Rotinas atrasadas por cômodo" },
  { id: "eventos", ic: "calendar-days", titulo: "Compromissos" },
  { id: "rotinas", ic: "repeat", titulo: "Rotinas e manutenções" },
  { id: "remedios", ic: "pill", titulo: "Remédios" },
];

/** A ordem guardada primeiro (sem repetir e sem os que não existem mais); um cartão que ela não tem, um novo, no fim. */
export function ordemDosCartoes(guardada, todos) {
  const fica = (Array.isArray(guardada) ? guardada : []).filter((id, i, a) => todos.includes(id) && a.indexOf(id) === i);
  return [...fica, ...todos.filter((id) => !fica.includes(id))];
}

/** Com todos os cartões escondidos (o Agora, os Gráficos, o Relatório e o PDF): a frase dos outros apps. */
export const SEM_CARTOES = "Todos os cartões estão escondidos. Mostre algum em Ordem dos cartões.";
/** Os ids dos cartões do Relatório à vista, na ordem da casa (os ajustes relatorio_ordem e relatorio_ocultos). */
export function cartoesDoRelatorio(ordem, ocultos) {
  return ordemDosCartoes(ordem, CARTOES_RELATORIO.map((c) => c.id)).filter((id) => !(ocultos || []).includes(id));
}

// ------------------------------------------------------------------ o calendário das doses

const LETRAS = ["D", "S", "T", "Q", "Q", "S", "S"];
/** As letras dos dias, na ordem da opção Semana (0: de domingo; 1: de segunda). */
export const letrasDaSemana = (semana = 1) => LETRAS.map((_, i) => LETRAS[(i + semana) % 7]);

/** Os dias das doses em semanas de 7 (null: fora do período), na ordem da opção Semana. */
export function semanasDasDoses(dias, semana = 1) {
  const antes = (new Date(`${dias[0].dia}T12:00:00`).getDay() - semana + 7) % 7;
  const cel = [...Array(antes).fill(null), ...dias];
  while (cel.length % 7) cel.push(null);
  return Array.from({ length: cel.length / 7 }, (_, i) => cel.slice(i * 7, i * 7 + 7));
}

/** As datas em cima de um pedaço do calendário: a do primeiro dia na primeira semana e a do último na última; com menos de
 *  três semanas não cabem duas, e a primeira diz as duas. */
export function datasDoTopo(semanas) {
  const dias = semanas.flat().filter(Boolean);
  const [de, ate] = [diaMes(dias[0].dia), diaMes(dias[dias.length - 1].dia)];
  return semanas.map((_, i) => (semanas.length < 3 ? (i ? "" : de === ate ? de : `${de} a ${ate}`) : i === 0 ? de : i === semanas.length - 1 ? ate : ""));
}

/** A cor do quadrado de um dia: esquecida, atraso, ok, nada (sem dose) ou sem (sem registro). */
export const estadoDoDia = (c) => (c.sem ? "sem" : c.p ? "esquecida" : c.a ? "atraso" : c.t ? "ok" : "nada");

/** Um dia em palavras: «16/12: 1 esquecida, 2 no horário». */
export function textoDoDia(c) {
  const partes = c.sem ? ["sem registro"] : [c.p ? umMuitos(c.p, "esquecida", "esquecidas") : "", c.a ? `${c.a} com atraso` : "", c.t ? `${c.t} no horário` : ""].filter(Boolean);
  return `${diaMes(c.dia)}: ${partes.join(", ") || "nenhuma dose"}`;
}

/** Os dias com dose esquecida: «Esquecidas em 16/12 e 18/12.»; com mais de `max`, «… e mais 3 dias.»; sem nenhum, "". */
export function diasEsquecidos(dias, max = 40) {
  const ds = dias.filter((c) => c.p).map((c) => diaMes(c.dia));
  if (!ds.length) return "";
  const resto = ds.length - max;
  const fim = resto > 0 ? `mais ${umMuitos(resto, "dia", "dias")}` : ds.pop();
  const antes = resto > 0 ? ds.slice(0, max) : ds;
  return `Esquecidas em ${antes.length ? `${antes.join(", ")} e ` : ""}${fim}.`;
}
