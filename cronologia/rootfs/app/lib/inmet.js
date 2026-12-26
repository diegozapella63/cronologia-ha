// 1.237.0 (CR-N04): os avisos de tempo do INMET (a lista pública, que pode ser reproduzida citando a fonte). Cada aviso diz as regiões
// (as mesorregiões do IBGE, com os mesmos nomes) e a gravidade; a casa escolhe a dela. Puro: a tela importa as regiões e as frases.

/** {sigla: [estado, ...regiões]}: https://servicodados.ibge.gov.br/api/v1/localidades/mesorregioes */
export const REGIOES = {
  AC: ["Acre", "Vale do Acre", "Vale do Juruá"],
  AL: ["Alagoas", "Agreste Alagoano", "Leste Alagoano", "Sertão Alagoano"],
  AP: ["Amapá", "Norte do Amapá", "Sul do Amapá"],
  AM: ["Amazonas", "Centro Amazonense", "Norte Amazonense", "Sudoeste Amazonense", "Sul Amazonense"],
  BA: ["Bahia", "Centro Norte Baiano", "Centro Sul Baiano", "Extremo Oeste Baiano", "Metropolitana de Salvador", "Nordeste Baiano", "Sul Baiano", "Vale São-Franciscano da Bahia"],
  CE: ["Ceará", "Centro-Sul Cearense", "Jaguaribe", "Metropolitana de Fortaleza", "Noroeste Cearense", "Norte Cearense", "Sertões Cearenses", "Sul Cearense"],
  DF: ["Distrito Federal", "Distrito Federal"],
  ES: ["Espírito Santo", "Central Espírito-santense", "Litoral Norte Espírito-santense", "Noroeste Espírito-santense", "Sul Espírito-santense"],
  GO: ["Goiás", "Centro Goiano", "Leste Goiano", "Noroeste Goiano", "Norte Goiano", "Sul Goiano"],
  MA: ["Maranhão", "Centro Maranhense", "Leste Maranhense", "Norte Maranhense", "Oeste Maranhense", "Sul Maranhense"],
  MT: ["Mato Grosso", "Centro-Sul Mato-grossense", "Nordeste Mato-grossense", "Norte Mato-grossense", "Sudeste Mato-grossense", "Sudoeste Mato-grossense"],
  MS: ["Mato Grosso do Sul", "Centro Norte de Mato Grosso do Sul", "Leste de Mato Grosso do Sul", "Pantanais Sul Mato-grossense", "Sudoeste de Mato Grosso do Sul"],
  MG: ["Minas Gerais", "Campo das Vertentes", "Central Mineira", "Jequitinhonha", "Metropolitana de Belo Horizonte", "Noroeste de Minas", "Norte de Minas", "Oeste de Minas", "Sul/Sudoeste de Minas", "Triângulo Mineiro/Alto Paranaíba", "Vale do Mucuri", "Vale do Rio Doce", "Zona da Mata"],
  PA: ["Pará", "Baixo Amazonas", "Marajó", "Metropolitana de Belém", "Nordeste Paraense", "Sudeste Paraense", "Sudoeste Paraense"],
  PB: ["Paraíba", "Agreste Paraibano", "Borborema", "Mata Paraibana", "Sertão Paraibano"],
  PR: ["Paraná", "Centro Ocidental Paranaense", "Centro Oriental Paranaense", "Centro-Sul Paranaense", "Metropolitana de Curitiba", "Noroeste Paranaense", "Norte Central Paranaense", "Norte Pioneiro Paranaense", "Oeste Paranaense", "Sudeste Paranaense", "Sudoeste Paranaense"],
  PE: ["Pernambuco", "Agreste Pernambucano", "Mata Pernambucana", "Metropolitana de Recife", "São Francisco Pernambucano", "Sertão Pernambucano"],
  PI: ["Piauí", "Centro-Norte Piauiense", "Norte Piauiense", "Sudeste Piauiense", "Sudoeste Piauiense"],
  RJ: ["Rio de Janeiro", "Baixadas", "Centro Fluminense", "Metropolitana do Rio de Janeiro", "Noroeste Fluminense", "Norte Fluminense", "Sul Fluminense"],
  RN: ["Rio Grande do Norte", "Agreste Potiguar", "Central Potiguar", "Leste Potiguar", "Oeste Potiguar"],
  RS: ["Rio Grande do Sul", "Centro Ocidental Rio-grandense", "Centro Oriental Rio-grandense", "Metropolitana de Porto Alegre", "Nordeste Rio-grandense", "Noroeste Rio-grandense", "Sudeste Rio-grandense", "Sudoeste Rio-grandense"],
  RO: ["Rondônia", "Leste Rondoniense", "Madeira-Guaporé"],
  RR: ["Roraima", "Norte de Roraima", "Sul de Roraima"],
  SC: ["Santa Catarina", "Grande Florianópolis", "Norte Catarinense", "Oeste Catarinense", "Serrana", "Sul Catarinense", "Vale do Itajaí"],
  SP: ["São Paulo", "Araçatuba", "Araraquara", "Assis", "Bauru", "Campinas", "Itapetininga", "Litoral Sul Paulista", "Macro Metropolitana Paulista", "Marília", "Metropolitana de São Paulo", "Piracicaba", "Presidente Prudente", "Ribeirão Preto", "São José do Rio Preto", "Vale do Paraíba Paulista"],
  SE: ["Sergipe", "Agreste Sergipano", "Leste Sergipano", "Sertão Sergipano"],
  TO: ["Tocantins", "Ocidental do Tocantins", "Oriental do Tocantins"],
};

/** O estado de uma região: a sigla, ou "". */
export const ufDe = (regiao) => Object.keys(REGIOES).find((uf) => regiao && REGIOES[uf].lastIndexOf(regiao) > 0) || "";

const GRAU = { "Perigo Potencial": 1, Perigo: 2, "Grande Perigo": 3 };
export const GRAU_NOME = ["", "Perigo potencial", "Perigo", "Grande perigo"];
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const pad = (n) => String(n).padStart(2, "0");
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const semHtml = (s) => String(s || "").replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** «2026-12-30 14:00:00.0», no horário de Brasília. */
const instante = (s) => {
  const m = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d)/.exec(s || "");
  return m ? Date.parse(`${m[1]}T${m[2]}:00-03:00`) : NaN;
};

/** A lista do INMET: [{id, evento, grau, inicio, fim, texto, regioes}]; o que veio sem gravidade, sem hora ou sem região fica de fora. */
export function lerAvisos(xml) {
  const out = [];
  for (const [, item] of String(xml || "").matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const c = {};
    for (const [, nome, valor] of item.matchAll(/<th[^>]*>([^<]*)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g)) c[nome.trim()] = semHtml(valor);
    const id = (/avisos\/rss\/(\d+)/.exec(item) || [])[1];
    const [inicio, fim, grau] = [instante(c["Início"]), instante(c.Fim), GRAU[c.Severidade]];
    const regioes = String(c["Área"] || "").replace(/^[^:]*:/, "").split(",").map((r) => r.trim()).filter(Boolean);
    if (!id || !c.Evento || !grau || !(fim > inicio) || !regioes.length || /^cancel/i.test(c.Status || "")) continue;
    // «INMET publica aviso iniciando em: 30/12/2026 00:00.»: a hora já vem à parte
    const texto = (c["Descrição"] || "").replace(/^INMET publica aviso[^.]*\.\s*/i, "").slice(0, 400);
    out.push({ id, evento: c.Evento.slice(0, 60), grau, inicio, fim, texto, regioes });
  }
  return out;
}

export const linkDoAviso = (a) => `https://avisos.inmet.gov.br/${a.id}`;
/** «Tempestade: perigo». */
export const nomeDoAviso = (a) => `${a.evento}: ${GRAU_NOME[a.grau].toLowerCase()}`;

/** «Até hoje às 23:59», «Hoje, das 14:00 às 23:59», «Amanhã, o dia todo», «De hoje às 14:00 até amanhã às 10:00». */
export function quandoAviso(a, agora = Date.now()) {
  const [de, ate, hoje] = [new Date(a.inicio), new Date(a.fim), new Date(agora)];
  const zero = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dia = (d) => {
    const n = Math.round((zero(d) - zero(hoje)) / 86400000);
    return { 0: "hoje", 1: "amanhã" }[n] || `${SEMANA[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  };
  const h = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (a.inicio <= agora) return `Até ${dia(ate)} às ${h(ate)}`;
  if (+zero(de) !== +zero(ate)) return `De ${dia(de)} às ${h(de)} até ${dia(ate)} às ${h(ate)}`;
  return h(de) === "00:00" && h(ate) >= "23:00" ? `${maiuscula(dia(de))}, o dia todo` : `${maiuscula(dia(de))}, das ${h(de)} às ${h(ate)}`;
}
