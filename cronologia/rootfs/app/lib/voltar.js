// 1.221.0: os eventos do app que voltam aos calendários. Um backup, um .zip, um .json e a cópia de antes do Começar do zero
// levam as séries dos remédios, das rotinas, das contas e das manutenções (lib/series.js); o Restaurar e o Importar criam só as
// que faltam, e as marcações, os pontos e os anexos seguem com elas (o Home Assistant dá outro uid ao evento criado).
import { seriesDe, vezesDe, donoDe, comparar } from "./series.js";
import { foldText } from "./kinds.js";
import { toHAEvent, cleanEvent } from "./events.js";

const MAX_EVENTOS = 2000; // por calendário
const [CRIAR, APAGAR] = [1, 2]; // o que o calendário deixa fazer (supported_features)
/** Os erros de quem não respondeu (o lib/ha.js): insistir no próximo evento não adianta. */
export const SEM_RESPOSTA = new Set(["ha_fora", "disconnected", "timeout", "ha_error"]);

/** As séries de um arquivo: [{entity_id, name, events}], só com o que parece um evento (a cópia de antes da 1.221.0 não tem name). */
export function eventosDoArquivo(raw) {
  const cals = (raw && raw.calendars && typeof raw.calendars === "object" && raw.calendars) || {};
  return (Array.isArray(raw && raw.events) ? raw.events : [])
    .filter((c) => c && /^calendar\.[a-z0-9_]+$/.test(c.entity_id || "") && Array.isArray(c.events))
    .map((c) => ({ entity_id: c.entity_id, name: String(c.name || (cals[c.entity_id] || {}).name || "").slice(0, 120), events: c.events.filter((e) => e && typeof e === "object" && e.start && e.end).slice(0, MAX_EVENTOS) }))
    .filter((c) => c.events.length);
}

/**
 * Cria as séries num calendário, com os dias tirados e os mudados (que viram um evento à parte: vale em qualquer calendário).
 * casa: {ler(id) → as vezes, mandar(msg), pode(id) → supported_features, ate: o último dia lido, espera(ms), log}. Devolve
 * {criadas: [{serie, la, vezes}], recusadas: [série], semResposta: [série], erro: o último}; la: a série criada, como o
 * calendário a mostra (null: ele ainda não mostrou). lidos: o que o calendário tinha, se já foi lido; chaves: achar também
 * os dias mudados, para as marcações deles seguirem.
 */
export async function criarSeries(id, series, casa, { lidos: tinha = null, chaves = false } = {}) {
  const espera = casa.espera || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const antes = new Set((tinha || (await casa.ler(id))).map((e) => e.uid));
  const criar = (e) => casa.mandar({ type: "calendar/event/create", entity_id: id, event: toHAEvent(cleanEvent(e)) });
  let erro = null;
  const novas = [];
  const recusadas = [];
  let semResposta = [];
  for (const [i, serie] of series.entries()) {
    try {
      await criar(serie);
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
      lidos = await casa.ler(id).catch(() => lidos);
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
  // os dias tirados saem, e os mudados saem e entram à parte
  const mudadas = [];
  for (const c of criadas) {
    if (!c.la || !c.la.uid || !(casa.pode(id) & APAGAR)) continue;
    for (const dia of [...(c.serie.fora || []), ...(c.serie.mudadas || []).map((m) => m.de)]) {
      const vez = c.vezes.get(dia);
      if (!vez) continue;
      try {
        await casa.mandar({ type: "calendar/event/delete", entity_id: id, uid: c.la.uid, recurrence_id: vez });
        c.vezes.delete(dia);
        const m = (c.serie.mudadas || []).find((x) => x.de === dia);
        if (!m) continue;
        await criar(m);
        mudadas.push({ c, m });
      } catch (err) {
        casa.log.warn(`O dia ${dia} de «${c.serie.summary}» ficou como os outros: ${err.message}`);
      }
    }
  }
  if (chaves && mudadas.length) {
    const dias = await achar(mudadas.map((x) => x.m));
    dias.pares.forEach(({ la }, i) => la && mudadas[i].c.vezes.set(mudadas[i].m.de, { uid: donoDe(la), vez: la.start }));
  }
  return { criadas, recusadas, semResposta, erro };
}

/** Para onde vão as chaves de uma série que está no calendário com outro uid (lib/series.js, chaveSegue). */
const troca = (id, uid, vezes) => ({
  para: `${id}|${uid}`,
  vezes: new Map([...vezes].map(([dia, v]) => [dia, typeof v === "string" ? `${id}|${uid}|${v}` : `${id}|${v.uid}|${v.vez}`])),
});

/**
 * Os eventos de um arquivo de volta aos calendários. casa: a do criarSeries e {calendarios() → [{id, nomes, responde}], pode(id)}.
 * O calendário que não existe mais é procurado pelo nome; o que não respondeu fica de fora (criar tudo dobraria o que ele tem).
 * Devolve {voltaram, haviam, faltou: [{nome, eventos, motivo, quais}], calendarios: [os que mudaram], trocas}.
 */
export async function voltarEventos(cals, casa) {
  const out = { voltaram: 0, haviam: 0, faltou: [], calendarios: [], trocas: new Map() };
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
      lidos = await casa.ler(la.id);
    } catch (err) {
      casa.log.warn(`Restaurar: ${la.id} ficou de fora (${err.message})`);
      falta("sem_resposta", c.events);
      continue;
    }
    const segue = (serie, uid, vezes) => (uid !== donoDe(serie) || la.id !== c.entity_id) && out.trocas.set(`${c.entity_id}|${donoDe(serie)}`, troca(la.id, uid, vezes));
    const faltam = [];
    for (const { serie, la: igual } of comparar(c.events.map((e) => ({ ...e, start: String(e.start), end: String(e.end) })), seriesDe(lidos, { ate: casa.ate }))) {
      if (!igual) faltam.push(serie);
      else {
        out.haviam++;
        segue(serie, donoDe(igual), vezesDe(lidos, donoDe(igual)));
      }
    }
    if (!faltam.length) continue;
    if (!(casa.pode(la.id) & CRIAR)) {
      falta("so_leitura", faltam);
      continue;
    }
    const { criadas, recusadas, semResposta } = await criarSeries(la.id, faltam, casa, { lidos, chaves: true });
    out.voltaram += criadas.length;
    if (criadas.length) out.calendarios.push(la.id);
    for (const x of criadas) if (x.la) segue(x.serie, donoDe(x.la), x.vezes);
    falta("recusou", recusadas);
    falta("sem_resposta", semResposta);
  }
  return out;
}
