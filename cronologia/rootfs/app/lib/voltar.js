// 1.221.0: os eventos do app que voltam aos calendários. Um backup, um .zip, um .json e a cópia de antes do Começar do zero
// levam as séries dos remédios, das rotinas, das contas e das manutenções (lib/series.js); o Restaurar e o Importar criam só as
// que faltam, e as marcações, os pontos e os anexos seguem com elas (o Home Assistant dá outro uid ao evento criado). A que já
// tem uma parecida no calendário, em outro dia ou horário, só volta se a pessoa pedir.
import { seriesDe, vezesDe, donoDe, comparar, parecidas, msDe, diaDe } from "./series.js";
import { foldText } from "./kinds.js";
import { toHAEvent, cleanEvent } from "./events.js";

export const MAX_EVENTOS = 2000; // que voltam por calendário, de cada vez
const [CRIAR, APAGAR] = [1, 2]; // o que o calendário deixa fazer (supported_features)
/** Os erros de quem não respondeu (o lib/ha.js): insistir no próximo evento não adianta. */
export const SEM_RESPOSTA = new Set(["ha_fora", "disconnected", "timeout", "ha_error"]);

/** As séries de um arquivo: [{entity_id, name, events}], só com o que parece um evento (a cópia de antes da 1.221.0 não tem name). */
export function eventosDoArquivo(raw) {
  const cals = (raw && raw.calendars && typeof raw.calendars === "object" && raw.calendars) || {};
  return (Array.isArray(raw && raw.events) ? raw.events : [])
    .filter((c) => c && /^calendar\.[a-z0-9_]+$/.test(c.entity_id || "") && Array.isArray(c.events))
    .map((c) => ({ entity_id: c.entity_id, name: String(c.name || (cals[c.entity_id] || {}).name || "").slice(0, 120), events: c.events.filter((e) => e && typeof e === "object" && e.start && e.end) }))
    .filter((c) => c.events.length);
}

/** O começo da primeira (ms): o calendário é lido desde ali, porque um backup velho traz eventos de mais de um ano atrás. */
const primeiro = (series) => series.flatMap((s) => [s, ...(Array.isArray(s.mudadas) ? s.mudadas : [])]).map((s) => msDe(String((s || {}).start))).filter(Number.isFinite).reduce((a, b) => Math.min(a, b), Infinity);
/** Um dia de uma série, para a pessoa ler: «Fisioterapia em 01/01/2027». */
const oDia = (serie, dia) => ({ summary: `${String(serie.summary || "").slice(0, 44)} em ${dia.split("-").reverse().join("/")}` });

const criar = (casa, id, e) => casa.mandar({ type: "calendar/event/create", entity_id: id, event: toHAEvent(cleanEvent(e)) });

/**
 * De uma série criada (c: {serie, la, vezes}), os dias tirados saem, e os mudados entram à parte antes de o da série sair: se o
 * calendário recusa, o dia não some. ja(m) (1.222.0): o dia mudado já entrou, numa troca que parou no meio. Devolve {iguais,
 * aMais: os dias que não saíram, mudadas: os que entraram, caiu: o Home Assistant parou de responder}.
 */
export async function tirarDias(id, c, casa, ja = () => false) {
  const out = { iguais: [], aMais: [], mudadas: [], caiu: false };
  const deixa = c.la && c.la.uid && casa.pode(id) & APAGAR;
  for (const dia of [...(c.serie.fora || []), ...(c.serie.mudadas || []).map((m) => m.de)]) {
    const vez = c.vezes.get(dia);
    if (deixa && !vez) continue;
    const m = (c.serie.mudadas || []).find((x) => x.de === dia);
    let entrou = !m;
    try {
      if (!deixa) throw new Error("o calendário não deixa tirar um dia da série");
      if (m && !ja(m)) await criar(casa, id, m);
      if (m) out.mudadas.push(m);
      entrou = true;
      await casa.mandar({ type: "calendar/event/delete", entity_id: id, uid: c.la.uid, recurrence_id: vez });
      c.vezes.delete(dia);
    } catch (err) {
      (entrou ? out.aMais : out.iguais).push(oDia(c.serie, dia));
      if (SEM_RESPOSTA.has(err.code)) out.caiu = true;
      casa.log.warn(`O dia ${dia} de «${c.serie.summary}» ${entrou ? "continua na série" : "ficou como os outros"}: ${err.message}`);
    }
  }
  return out;
}

/**
 * Cria as séries num calendário, com os dias tirados e os mudados (que viram um evento à parte: vale em qualquer calendário).
 * casa: {ler(id, desde) → as vezes, mandar(msg), pode(id) → supported_features, ate: o último dia lido, espera(ms), log}.
 * Devolve {criadas: [{serie, la, vezes}], recusadas: [série], semResposta: [série], iguais: [os dias mudados que ficaram como
 * os outros], aMais: [os dias que sobraram na série], erro: o último, caiu: parou de responder nos dias de uma}; la: a série
 * criada, como o calendário a mostra (null: ele ainda não mostrou). lidos: o que o calendário tinha, se já foi lido; chaves: achar também os dias mudados, para as
 * marcações deles seguirem.
 */
export async function criarSeries(id, series, casa, { lidos: tinha = null, chaves = false } = {}) {
  const espera = casa.espera || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const desde = primeiro(series);
  const antes = new Set((tinha || (await casa.ler(id, desde))).map((e) => e.uid));
  let erro = null;
  const novas = [];
  const recusadas = [];
  let semResposta = [];
  for (const [i, serie] of series.entries()) {
    try {
      await criar(casa, id, serie);
      novas.push(serie);
    } catch (err) {
      erro = err;
      casa.log.warn(`Não consegui criar «${serie.summary}» em ${id}: ${err.message}`);
      if (SEM_RESPOSTA.has(err.code)) {
        semResposta = series.slice(i); // sem conexão: as outras também não iriam (esta pode ter ido: a leitura diz)
        break;
      }
      recusadas.push(serie);
    }
  }
  /** As vezes do calendário e a série criada de cada uma pedida (o uid novo só aparece relendo, e às vezes demora). */
  const achar = async (pedidas) => {
    let lidos = [];
    let pares = [];
    for (let n = 0; n < 5; n++) {
      if (n) await espera(300 * n);
      lidos = await casa.ler(id, desde).catch(() => lidos);
      pares = comparar(pedidas, seriesDe(lidos.filter((e) => !e.uid || !antes.has(e.uid)), { ate: casa.ate }));
      if (pares.every((p) => p.la)) break;
    }
    return { lidos, pares };
  };
  const pedidas = [...novas, ...semResposta.slice(0, 1)];
  const { lidos, pares } = pedidas.length ? await achar(pedidas.map((s) => ({ ...s, uid: "" }))) : { lidos: [], pares: [] };
  const criadas = pedidas.map((serie, i) => ({ serie, la: pares[i].la, vezes: pares[i].la ? vezesDe(lidos, donoDe(pares[i].la)) : new Map() }));
  if (semResposta.length) {
    if (criadas[novas.length].la) semResposta = semResposta.slice(1);
    else criadas.pop();
  }
  const mudadas = [];
  const [iguais, aMais] = [[], []];
  let caiu = false;
  for (const c of criadas) {
    const r = await tirarDias(id, c, casa);
    caiu = caiu || r.caiu;
    iguais.push(...r.iguais);
    aMais.push(...r.aMais);
    mudadas.push(...r.mudadas.map((m) => ({ c, m })));
  }
  if (chaves && mudadas.length) {
    const dias = await achar(mudadas.map((x) => x.m));
    dias.pares.forEach(({ la }, i) => la && mudadas[i].c.vezes.set(mudadas[i].m.de, { uid: donoDe(la), vez: la.start }));
  }
  return { criadas, recusadas, semResposta, iguais, aMais, erro, caiu };
}

/** Para onde vão as chaves de uma série que está no calendário com outro uid (lib/series.js, chaveSegue). */
export const troca = (id, uid, vezes) => ({
  para: `${id}|${uid}`,
  vezes: new Map([...vezes].map(([dia, v]) => [dia, typeof v === "string" ? `${id}|${uid}|${v}` : `${id}|${v.uid}|${v.vez}`])),
});

/**
 * Os eventos de um arquivo de volta aos calendários. casa: a do criarSeries e {calendarios() → [{id, nomes, responde}], pode(id),
 * agora(cal, uid) → {cal, uid, vezes}: o que mudou pelo app depois do backup, com o uid (ou o calendário) de hoje; ou null}.
 * O calendário que não existe mais é procurado pelo nome; o que não respondeu fica de fora (criar tudo dobraria o que ele tem).
 * Devolve {voltaram, haviam, faltou: [{nome, eventos, motivo, quais}], parecidos: [{entity_id, name, serie, la}], calendarios:
 * [os que mudaram], trocas}. Os parecidos (la: o que já está no calendário, em outro dia ou horário) não são criados; com
 * todos, são: a pessoa pediu.
 */
export async function voltarEventos(cals, casa, { todos = false } = {}) {
  const out = { voltaram: 0, haviam: 0, faltou: [], parecidos: [], calendarios: [], trocas: new Map() };
  const daqui = casa.calendarios();
  const usados = new Set(cals.map((c) => c.entity_id));
  for (const c of cals) {
    const nome = c.name || c.entity_id;
    const falta = (motivo, series) => series.length && out.faltou.push({ nome, eventos: series.length, motivo, quais: series.slice(0, 3).map((s) => String(s.summary || "").slice(0, 60)) });
    const la = daqui.find((x) => x.id === c.entity_id) || daqui.find((x) => c.name && !usados.has(x.id) && casa.pode(x.id) & CRIAR && x.nomes.some((n) => foldText(n) === foldText(c.name)));
    if (!la) {
      falta("sem_calendario", c.events);
      continue;
    }
    let lidos;
    try {
      if (!la.responde) throw new Error("indisponível");
      lidos = await casa.ler(la.id, primeiro(c.events));
    } catch (err) {
      casa.log.warn(`Restaurar: ${la.id} ficou de fora (${err.message})`);
      falta("sem_resposta", c.events);
      continue;
    }
    const segue = (serie, uid, vezes) => (uid !== donoDe(serie) || la.id !== c.entity_id) && out.trocas.set(`${c.entity_id}|${donoDe(serie)}`, troca(la.id, uid, vezes));
    const faltam = [];
    const cria = casa.pode(la.id) & CRIAR;
    // 1.222.0: o que mudou pelo app depois do backup (no Google, com outro uid) é o mesmo evento: não volta em dobro
    const mudados = new Set();
    const novas = c.events.map((e) => ({ ...e, start: String(e.start), end: String(e.end) })).filter((serie) => {
      const hoje = serie.uid && casa.agora ? casa.agora(c.entity_id, serie.uid) : null;
      if (!hoje) return true;
      const [vez] = hoje.vezes.values();
      const vezes = serie.rrule ? hoje.vezes : new Map([...hoje.vezes, [diaDe(serie.start), vez]]);
      out.trocas.set(`${c.entity_id}|${serie.uid}`, troca(hoje.cal, hoje.uid, vezes));
      out.haviam++;
      mudados.add(`${hoje.cal}|${hoje.uid}`);
      return false;
    });
    const atuais = seriesDe(lidos, { ate: casa.ate }).filter((s) => !mudados.has(`${la.id}|${s.uid}`));
    const pares = comparar(novas, atuais);
    const outras = todos || !cria ? new Map() : parecidas(pares, atuais);
    for (const { serie, la: igual } of pares) {
      const outra = outras.get(serie);
      if (igual) {
        out.haviam++;
        segue(serie, donoDe(igual), vezesDe(lidos, donoDe(igual)));
      } else if (outra) out.parecidos.push({ entity_id: c.entity_id, name: nome, serie, la: { start: outra.start, end: outra.end, ...(outra.rrule ? { rrule: outra.rrule } : {}) } });
      else faltam.push(serie);
    }
    if (!faltam.length) continue;
    if (!cria) {
      falta("so_leitura", faltam);
      continue;
    }
    falta("limite", faltam.splice(MAX_EVENTOS)); // 1.222.0: os outros vêm no Restaurar de novo
    const { criadas, recusadas, semResposta, iguais, aMais } = await criarSeries(la.id, faltam, casa, { lidos, chaves: true });
    out.voltaram += criadas.length;
    if (criadas.length) out.calendarios.push(la.id);
    for (const x of criadas) if (x.la) segue(x.serie, donoDe(x.la), x.vezes);
    falta("recusou", recusadas);
    falta("sem_resposta", semResposta);
    falta("dia_igual", iguais);
    falta("dia_a_mais", aMais);
  }
  return out;
}
