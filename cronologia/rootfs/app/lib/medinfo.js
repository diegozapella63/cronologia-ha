// 1.204.0 (o dono: "Depois dos detalhes ter a opção abaixo de Informações Médicas que trará detalhes do remédio usando a
// IA. Esses detalhes poderão ser buscados na hora de cadastrar o remédio. Deve trazer as informações principais, efeitos
// colaterais, etc... Você deve receber o contexto, quem toma, se é mulher, homem, cachorro, etc.. quantas vezes por dia,
// doses"): o pedido à IA, a resposta conferida e a chave de cada remédio (o nome e quem toma).
// O nome da pessoa nunca vai à IA: só o perfil (mulher, homem, criança, cachorro, gato, outro pet).
import { extractJson, semNumeros, PRIVACIDADE } from "./ai.js";

/** Os perfis de quem toma (Família): os da pessoa e os do pet. */
export const PERFIS = {
  mulher: "mulher adulta",
  homem: "homem adulto",
  crianca: "criança",
  cachorro: "cachorro",
  gato: "gato",
  outro: "outro animal de estimação",
};
export const PERFIS_PET = ["cachorro", "gato", "outro"];

const fold = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** A chave de um remédio: o nome e quem toma, sem acento nem maiúscula ("dipirona 500 mg|ana"). */
export const medKey = (nome, quem = "") => `${fold(nome).slice(0, 120)}|${fold(quem).slice(0, 40)}`;
export const KEY_RE = /^[^|]{1,120}\|[^|]{0,40}$/;
export const MAX_MED_INFO = 200;

const str = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const lista = (v, n, max) =>
  [...new Set((Array.isArray(v) ? v : typeof v === "string" && v ? [v] : []).map((x) => semNumeros(str(x, max))).filter(Boolean))].slice(0, n);

/** O que a tela manda: o nome, a dose, os horários, a frequência, o perfil, se é pet e as observações. */
export function cleanMedCtx(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  const nome = str(r.nome, 120);
  if (!nome) throw Object.assign(new Error("Escreva o nome do remédio."), { code: "invalid_format" });
  const horarios = [...new Set((Array.isArray(r.horarios) ? r.horarios : []).filter((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort().slice(0, 8);
  const perfil = PERFIS[r.perfil] ? r.perfil : "";
  return {
    nome,
    quem: str(r.quem, 40),
    dose: semNumeros(str(r.dose, 120)),
    horarios,
    frequencia: str(r.frequencia, 80),
    perfil,
    pet: perfil ? PERFIS_PET.includes(perfil) : r.pet === true,
    observacoes: semNumeros(str(r.observacoes, 400)),
  };
}

/** Quem toma, em palavras, para a IA (sem o nome). */
export function quemToma(c) {
  if (c.perfil) return PERFIS[c.perfil];
  return c.pet ? "um animal de estimação (espécie não informada)" : "uma pessoa (sexo e idade não informados)";
}

export function medInfoInstructions(c) {
  const vezes = c.horarios.length;
  return [
    `Explique o remédio "${c.nome}" para quem cuida dele em casa, em português do Brasil, com linguagem simples.`,
    `Quem toma: ${quemToma(c)}.`,
    c.dose ? `Dose cadastrada: ${c.dose}.` : "",
    vezes ? `${vezes === 1 ? "1 vez" : `${vezes} vezes`} por dia (${c.horarios.join(", ")}).` : "",
    c.frequencia ? `Frequência: ${c.frequencia}.` : "",
    c.observacoes ? `Observações de quem cadastrou: ${c.observacoes}.` : "",
    c.pet
      ? "É um remédio de uso veterinário para esse animal: fale do uso nele (e diga se o remédio é de uso humano e pede cuidado no animal)."
      : "Leve em conta o perfil (sexo, criança ou adulto) quando mudar alguma coisa, como gravidez e amamentação para mulher ou a dose para criança.",
    "Devolva:",
    "- resumo: para que serve, em 1 ou 2 frases;",
    "- como_tomar: como tomar ou dar (com comida, em jejum, horário, o que fazer se esquecer), até 5 itens curtos;",
    "- efeitos_colaterais: os mais comuns, até 6 itens curtos;",
    "- cuidados: atenção e quando procurar o médico ou o veterinário, até 5 itens curtos;",
    "- interacoes: o que não misturar (outros remédios, álcool, alimentos), até 4 itens curtos;",
    "- confere: true se a dose e as vezes por dia cadastradas parecem de acordo com o uso comum para esse perfil; false se parecem diferentes;",
    "- aviso_dose: uma frase curta quando confere for false (senão vazio).",
    "Se tiver busca na web disponível, consulte a bula oficial (Anvisa ou fabricante) para confirmar as informações.",
    "Regras: não invente; o que não souber fica vazio. Sem saber que remédio é, devolva resumo vazio. Não substitui o médico ou o veterinário.",
    PRIVACIDADE,
    "Responda somente com JSON válido, sem markdown e sem texto antes ou depois, neste formato:",
    '{"resumo":"","como_tomar":[],"efeitos_colaterais":[],"cuidados":[],"interacoes":[],"confere":true,"aviso_dose":""}',
  ]
    .filter(Boolean)
    .join("\n");
}

/** A resposta da IA, campo a campo; null sem o resumo (a IA não reconheceu o remédio). */
export function cleanMedInfo(raw) {
  const p = extractJson(raw);
  const o = p && typeof p === "object" && !Array.isArray(p) ? p.info && typeof p.info === "object" ? p.info : p : null;
  if (!o) return null;
  const resumo = semNumeros(str(o.resumo, 400));
  if (!resumo) return null;
  const confere = o.confere === false ? false : true;
  return {
    resumo,
    como_tomar: lista(o.como_tomar, 5, 200),
    efeitos_colaterais: lista(o.efeitos_colaterais, 6, 160),
    cuidados: lista(o.cuidados, 5, 200),
    interacoes: lista(o.interacoes, 4, 160),
    confere,
    aviso_dose: confere ? "" : semNumeros(str(o.aviso_dose, 200)),
  };
}

/** O que fica gravado (cronologia.json, med_info): a resposta, o remédio, quem e quando; null se não confere. */
export function cleanSaved(v) {
  if (!v || typeof v !== "object") return null;
  const info = cleanMedInfo(v);
  if (!info) return null;
  const em = Number.isFinite(Date.parse(v.em)) ? v.em : new Date().toISOString();
  return { ...info, nome: str(v.nome, 120), quem: str(v.quem, 40), perfil: PERFIS[v.perfil] ? v.perfil : "", em };
}
