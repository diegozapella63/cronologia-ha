// 1.231.0 (CR-R48, Mais › Configurações › Dados): num calendário que só cria e apaga (o do Google), a rotina que volta depois de
// feita muda de dia criando outra, e a de antes às vezes ficou lá. O app já esconde essas cópias (o afterCopies do lib/kinds.js); aqui
// a pessoa as vê e as tira. Antes de apagar, cada calendário é lido de novo e a mesma conta é refeita: só sai o que continua sendo
// cópia. A rotina de verdade, as marcações e os pontos não mudam, e a cópia não vai para os Apagados.
import { afterCopies, occurrenceKey, parseKind, ymdOf } from "./kinds.js";
import { SEM_RESPOSTA } from "./voltar.js";

const APAGAR = 2; // o que o calendário deixa fazer (supported_features)

/** As que o app esconde agora, nos calendários que deixam apagar: [{key, cal, summary, dia}], por nome e por dia. */
export function copiasAntigas(home) {
  const escondidas = new Set((home.index || {}).copias || []);
  if (!escondidas.size) return [];
  return [...home.occurrences()]
    .filter((o) => escondidas.has(o.key) && o.raw.uid && home.features(o.cal) & APAGAR)
    .map((o) => ({ key: o.key, cal: o.cal, summary: o.raw.summary || "", dia: ymdOf(new Date(o.start)) }))
    .sort((a, b) => a.summary.localeCompare(b.summary, "pt-BR") || a.dia.localeCompare(b.dia));
}

/** Tira do calendário as cópias destas chaves: {sairam, faltam, erro: o que a última recusa disse, ou null}. */
export async function tirarCopias(home, chaves, log) {
  const quais = new Set(chaves);
  const casa = home.trocas.casa();
  const vao = [];
  for (const cal of new Set([...quais].map((k) => k.split("|")[0]))) {
    if (!(home.features(cal) & APAGAR)) continue;
    const lidos = (await casa.ler(cal)).filter((raw) => !home.trocas.emTroca(cal, raw));
    const copias = afterCopies(lidos.map((raw) => ({ cal, raw, k: parseKind(raw.description) })));
    const ficam = new Set(lidos.filter((raw) => !copias.has(raw)).map((raw) => raw.uid));
    for (const raw of copias) if (raw.uid && !ficam.has(raw.uid) && quais.has(occurrenceKey(cal, raw))) vao.push({ cal, uid: raw.uid, summary: raw.summary });
  }
  let sairam = 0;
  let erro = null;
  for (const { cal, uid, summary } of vao) {
    try {
      await casa.mandar({ type: "calendar/event/delete", entity_id: cal, uid });
      sairam++;
    } catch (err) {
      log.warn(`Cópias antigas: «${summary}» continua em ${cal}: ${err.message}`);
      erro = err;
      if (SEM_RESPOSTA.has(err.code)) break; // a conexão caiu: as outras também não sairiam
    }
  }
  for (const cal of new Set(vao.map((x) => x.cal))) home.refreshCalendar(cal);
  log.info(`Cópias antigas: ${sairam} de ${vao.length} saíram do calendário`);
  return { sairam, faltam: vao.length - sairam, erro };
}
