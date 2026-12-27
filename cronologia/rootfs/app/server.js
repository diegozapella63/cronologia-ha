// CronologIA app server.
// - Serves the agenda UI through Home Assistant ingress.
// - Relays ONLY calendar commands (calendar.* entities) from the UI to Home
//   Assistant, with the Supervisor token.
// - Keeps how each calendar looks (name, color, hidden) in /data.
// - Finds events in pasted messages and photos with the AI configured in
//   Home Assistant, and exports calendars as .ics.
// - Models (remédio, conta, rotina, manutenção): doses taken, chores done,
//   phone alerts for doses, sensors, and the bills of the GerencIA app.
import { recusa } from "./lib/administra.js";
import { falhaDoPrograma, NAO_DEU } from "./lib/falha.js";
import { NAO_ABRIU } from "./lib/dados-aviso.js";
import { NextSensor } from "./lib/proximo.js";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { AsyncLocalStorage } from "node:async_hooks";
import { fileURLToPath } from "node:url";
import { acceptUpgrade } from "./lib/ws.js";
import { HAClient, HA_FORA, ESPERA_DA_TELA, pedidoDaTela } from "./lib/ha.js";
import { Store } from "./lib/store.js";
import { AI, comLembrancas } from "./lib/ai.js";
import { medKey, cleanMedCtx } from "./lib/medinfo.js";
import * as memoriaIa from "./lib/memoria-ia.js";
import { csp } from "./lib/seguranca.js";
import { AiUsage } from "./lib/usage.js";
import { normalizeApiEvent, toICS, cleanEvent } from "./lib/events.js";
import { seriesDe, doApp, donoDe, msDe, vezesDe } from "./lib/series.js";
import { eventosDoArquivo, voltarEventos, SEM_RESPOSTA } from "./lib/voltar.js";
import { parseKind, medsList, novosDaqui, foldText, KINDS, cleanAway } from "./lib/kinds.js";
import { rangeFromKey, cronologiaReportData, cronologiaReportPdf } from "./lib/relatorio.js";
import { cartoesDoRelatorio } from "./lib/relatorio-textos.js";
import { FOLHA_DIAS, dosesDe, pessoasDaFolha, dadosDaFolha, folhaPdf } from "./lib/folha-medica.js";
import { anoDaCasa } from "./lib/ano.js";
import { Historico, resumoDosDias, somaDias, ymdDe, indicadores, DIAS_MARCAS } from "./lib/historico.js";
import { Home, ingressUrl } from "./lib/home.js";
import { Lembrar } from "./lib/lembrar.js";
import { FeriadosApi } from "./lib/feriados-api.js";
import { Voos } from "./lib/voos.js";
import { AwayCal } from "./lib/awaycal.js";
import { Gerencia, pagarCom } from "./lib/gerencia.js";
import { Memoria } from "./lib/memoria.js";
import { Odisseia } from "./lib/odisseia.js";
import { Noites } from "./lib/sono.js";
import { Compras } from "./lib/compras.js";
import { Rotas } from "./lib/hora-de-sair.js";
import { Limpeza } from "./lib/diarista.js";
import { numeroDe, TEM_MAX } from "./lib/estoque.js";
import { Todos } from "./lib/todos.js";
import { Mirror } from "./lib/mirror.js";
import { Recados } from "./lib/recados.js";
import { appData, eventsCSV, backupZip, parseImport, zipEntries, Backups, listVersions, readVersion, fileStamp } from "./lib/data.js";
import { Arquivos, ROTULOS, MAX_BYTES as MAX_ANEXO, MAX_POR_ITEM, hashDe, notebookEstado, deixarNoNotebook, slugDe } from "./lib/arquivos.js";
import { Apagados } from "./lib/apagados.js";
import { copiasAntigas, tirarCopias } from "./lib/copias.js";
import { asActor } from "./lib/actor.js";
import { Voice, readRaw, MAX_VOICE_BYTES } from "./lib/voice.js";
import { Correria, ROTA as FERRAMENTAS_ROTA, lembrarTela, telaGuardada } from "./lib/correria.js";
import { Ferramentas, INSTRUCOES, repeteTexto } from "./lib/ferramentas.js";
// the version is written only in config.yaml (copied into the image next to this file)
import { VERSION } from "./lib/version.js";
import { ler as lerNovidades } from "./lib/novidades.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WWW = path.join(HERE, "www");
const DEV = process.env.CRONOLOGIA_DEV === "1";
const PORT = Number(process.env.PORT || 8099);
const HA_URL = process.env.HA_WS_URL || "ws://supervisor/core/websocket";
const HA_REST = process.env.HA_REST_URL || "http://supervisor/core/api";
const TOKEN = process.env.SUPERVISOR_TOKEN || process.env.HA_TOKEN || "";
const DATA_DIR = process.env.DATA_DIR || "/data";
const MEDIA_DIR = process.env.MEDIA_DIR || "/media";
const SHARE_DIR = process.env.SHARE_DIR || "/share";
const INGRESS_IPS = new Set(["172.30.32.2"]);
// 1.95.0: the address of this app in the browser, inside the Home Assistant (/api/hassio_ingress/<token>), from the
// header the ingress sends (X-Ingress-Path); it goes to share/cronologia/integracao.json (tela), so the CorrerIA shows
// the panel of the Tela cheia beside its Conversa. Kept in /data (600), for the restarts. 1.151.0: also in the
// correria.json (the «Adicionar pelo CorrerIA»), by the lembrarTela and the telaGuardada of lib/correria.js
const TELA_FILE = path.join(DATA_DIR, "tela.txt");
let telaPath = telaGuardada(TELA_FILE);
const MAX_UPLOAD = 30 * 1024 * 1024;
// 1.101.0: the search of the Calendário (a year back and one ahead) with the 62 days each window holds before it
// (BACK_DAYS in events.js) and the week after: 801 days, and the 800 of before left it empty
const MAX_RANGE_DAYS = 900;

const stamp = () => new Date().toISOString().replace("T", " ").slice(0, 19);
const log = {
  info: (m) => console.log(`${stamp()} INFO ${m}`),
  warn: (m) => console.warn(`${stamp()} WARNING ${m}`),
  error: (m) => console.error(`${stamp()} ERROR ${m}`),
};
if (!TOKEN) log.error("Sem SUPERVISOR_TOKEN. O homeassistant_api está ligado no app?");

const store = new Store(DATA_DIR, log);
// 1.130.2 (PADROES.md, «De início, o básico»; o dono: o aviso dos remédios "desligado"): numa instalação nova, o aviso no
// celular começa desligado; uma casa que já usava (com o arquivo) fica como estava
// (e a que não abriu: sem saber o que já foi tomado, o aviso tocaria à toa até alguém restaurar)
// (1.230.0, de_antes: a casa nova olha se os calendários já tinham eventos do app: home.js, deAntes)
if (store.nova || store.arquivo.naoAbriu) store.setApp({ alerts: { meds: false, late: 30, caregivers: [] }, ...(store.nova ? { de_antes: "ver" } : {}) });
store.trimVersions(); // Versões anteriores: the 3 newest automatic and the 3 newest of before (older installs kept up to 60)
// Mais › Configurações › Integrações: the ResolvIA and the GerencIA are off until turned on there
const resolviaOn = () => store.data.app.resolvia_on === true;
const gerenciaOn = () => store.data.app.gerencia_on === true;
// Mais › Configurações › Integrações › CorrerIA: the WhatsApp, the Claude and the Gemini read and change the agenda (off by default)
const correriaOn = () => store.data.app.correria_on === true;
// as lembranças da casa (do CorrerIA) vão para a IA daqui, só com a opção CorrerIA ligada
// 1 memória só, da casa, de todos os apps da família: na pasta share do Home Assistant, fora da pasta de cada app
const MEMORIA_ARQ = process.env.MEMORIA_IA_ARQ || path.join(SHARE_DIR, "familia", "memoria_ia.json");
comLembrancas(() => memoriaIa.memoriaTexto(MEMORIA_ARQ));
// Mais › Configurações › Integrações › MemorIA: the trechos of now in Agora (off by default)
const memoriaOn = () => store.data.app.memoria_on === true;
// Mais › Configurações › Integrações › OdisseIA: the episodes, the films and the games coming out, in the agenda (off by default)
const odisseiaOn = () => store.data.app.odisseia_on === true;
// dev only (tests written before 1.16.0): start with both on
if (DEV && process.env.CRONOLOGIA_DEV_INTEGRATIONS === "1" && store.data.app.resolvia_on == null && store.data.app.gerencia_on == null) store.setApp({ resolvia_on: true, gerencia_on: true });
const ha = new HAClient(HA_URL, TOKEN, log);
// 1.222.0 (CR-F13): marca o erro que veio do Home Assistant (em inglês), para o dizer() trocar; o ha.js é igual nos apps
const cru = ha._raw.bind(ha);
ha._raw = (msg, timeout) => {
  const r = cru(msg, timeout);
  return { ...r, promise: r.promise.catch((err) => { err.doHA = true; throw err; }) };
};
/**
 * 1.221.0: o pedido que chega com o Home Assistant fora não grava quando ele volta: falha na hora. Antes esperava: a pessoa lia
 * «Salvando…», fechava a janela, tentava de novo, e ele voltava e criava os dois. A leitura espera um pouco (pedidoDaTela), e
 * o que o app faz sozinho espera o quanto for preciso.
 */
const semHA = new AsyncLocalStorage();
const grava = (m) => /^calendar\/event\/(create|update|delete)$/.test(m.type) || (m.type === "call_service" && !m.return_response);
const mandar = ha.send.bind(ha);
ha.send = async (msg, limite) => {
  const out = await (!ha.ready && (semHA.getStore() || {}).aberto && grava(msg) ? ha.sendNow(msg, limite) : mandar(msg, limite));
  home.longe.mandou(msg); // a manutenção que foi para daqui a 3 anos segue na lista (lib/longe.js)
  return out;
};
const pedido = (fn) => {
  const p = { aberto: !ha.ready };
  return semHA.run(p, () => pedidoDaTela(fn)).finally(() => (p.aberto = false));
};
const SEM_CONEXAO = "Sem conexão com o Home Assistant. Tente de novo.";
/** O que a pessoa lê do que falhou: sem a conexão, a frase da família (a demora tem a dela: HA_FORA). */
/** 1.222.0 (CR-F13): o que o Home Assistant diz em inglês; o que não está aqui vai para o Registro, com uma frase geral. */
const DO_HA = [
  [/quota|429|resource[_ ]?exhausted|rate.?limit|too many requests/i, "A IA chegou ao limite de uso por agora. Tente de novo mais tarde."],
  [/event not found|no existing (event|item)|event.*does not exist/i, "Esse evento já não está no calendário. Feche e tente de novo."],
  [/(calendar|entity).*not found/i, "O calendário não foi encontrado no Home Assistant. Recarregue e tente de novo."],
  [/minimum event duration|end.*(before|after).*start|must be after/i, "O fim precisa ser depois do começo. Acerte e tente de novo."],
];
function dizer(err) {
  if (["ha_fora", "disconnected"].includes(err.code) || (err.message === HA_FORA && !ha.ready)) return SEM_CONEXAO;
  const texto = err.message || String(err);
  if (!err.doHA) {
    const frase = falhaDoPrograma(err); // 1.232.1: a mensagem do programa, em inglês, fica no registro
    if (frase) log.warn(`Falhou: ${err.stack || texto}`);
    return frase || texto;
  }
  log.warn(`Home Assistant: ${texto}`);
  return (DO_HA.find(([re]) => re.test(texto)) || [0, "O Home Assistant recusou. Veja o motivo no Registro do app e tente de novo."])[1];
}
// Falar: the speech-to-text of Home Assistant (Assist)
const voice = new Voice({ ha, rest: HA_REST, token: TOKEN, log, pick: () => store.data.app.voice_engine || "" });
const usage = new AiUsage({ dir: DATA_DIR, sensor: "sensor.cronologia_ia_hoje", label: "CronologIA", rest: HA_REST, token: TOKEN, log, enabled: () => store.data.app.sensors_on === true && !store.data.app.ai_off });
const ai = new AI({ ha, log, mediaDir: MEDIA_DIR, selected: () => store.data.app.ai_entity || "", selectedPhotos: () => store.data.app.ai_photos || "", selectedSearch: () => store.data.app.ai_search || "", usage });
const calStates = new Map();
const calWatchers = new Set(); // {session, id}
const prefWatchers = new Set();
const homeWatchers = new Set();
let registryCache = null;
// 1.213.0: the last registry read (id -> {platform}), kept: the order of the calendars gives the color of a person
let regKnown = {};

const pushHome = (index) => {
  for (const w of homeWatchers) w.session.event(w.id, index);
  publishPresence(); // people or scoreboard may have changed (writes only on a change)
  correriaSync(); // 1.151.0: the lists of tasks (the Tarefa of the novos) may have changed
  mirror.schedule();
  nextSensor.schedule(); // a calendar or a Feito changed: the next appointment may be another
  clearTimeout(varrerTimer); // 1.193.0: os anexos de um item apagado fora daqui (ou recriado pelo Google)
  varrerTimer = setTimeout(varrerAnexos, 3000);
};
let varrerTimer = null;
const gerencia = new Gerencia({ shareDir: SHARE_DIR, log, onChange: () => home.changed(), enabled: gerenciaOn });
const memoria = new Memoria({ shareDir: SHARE_DIR, log, enabled: memoriaOn });
const odisseia = new Odisseia({ shareDir: SHARE_DIR, log, onChange: () => home.changed(), enabled: odisseiaOn });
// 1.232.0 (CR-R49), Integrações › Google Health: a noite de cada pessoa no Agora (desligado de início)
const noites = new Noites({ ha, log, onChange: () => home.changed(), enabled: () => store.data.app.sono_on === true, escolhas: () => store.data.app.sono_de });
// 1.232.0 (CR-R03): a lista de compras do EconomIA, para o Pôr na lista do remédio que está acabando
const compras = new Compras({ shareDir: SHARE_DIR, log, onChange: () => home.changed() });
const todos = new Todos({ ha, log, onChange: () => (home.changed(), mirror.schedule()), readApp: () => JSON.parse(fs.readFileSync(path.join(SHARE_DIR, "resolvia", "integracao.json"), "utf8")) });
const backups = new Backups({ dir: path.join(SHARE_DIR, "cronologia"), ...(DEV && process.env.CRONOLOGIA_LIVRE ? { livre: () => Number(process.env.CRONOLOGIA_LIVRE) } : {}) });
// 1.193.0 (o dono: «Pode fazer conforme todas suas sugestões»): os Anexos das contas, das manutenções e dos remédios
const arquivos = new Arquivos({ dir: path.join(DATA_DIR, "anexos"), log });
store.anexos = arquivos;
// 1.194.0 (o dono, sobre os gráficos: «Gostei de todas as sugestões, faça todas»): o histórico dos gráficos que importam
const historico = new Historico({ arquivo: path.join(DATA_DIR, "historico.json"), log });
const home = new Home({ ha, store, log, rest: HA_REST, token: TOKEN, calState: () => calStates, calReg: () => regKnown, gerencia, odisseia, todos, onChange: pushHome, pausaLonge: Number(process.env.CRONOLOGIA_LONGE_MS) || undefined }); // o env: só nos testes
// Levar para o ResolvIA: maintenance and routines as tasks in a to-do list
const mirror = new Mirror({ ha, store, todos, home, log, onChange: () => home.changed(), enabled: resolviaOn, scored: () => home.placarInfo().ativo });
home.mirror = mirror;
// 1.232.4: o que este app e o ResolvIA mandam um ao outro espera o que estava fechado (lib/recados.js)
const recados = new Recados({
  app: "cronologia",
  outro: "resolvia",
  shareDir: SHARE_DIR,
  dataDir: DATA_DIR,
  log,
  eventos: ["cronologia_pontos"],
  pode: (_, d) => home.podeDoResolvia(d),
  fazer: async (_, d, em) => {
    await home.doResolvia(d, em);
    store.flush(); // o recado já está anotado como feito: os pontos não esperam a próxima gravação (a luz pode cair)
  },
});
home.recados = recados;
setInterval(() => recados.conferir(), 60 * 1000);
home.noites = noites;
home.compras = compras;
home.sair.rotas = new Rotas({ shareDir: SHARE_DIR, log, prazo: 15000 }); // 1.238.0 (CR-N02)
home.diarista.limpeza = new Limpeza({ shareDir: SHARE_DIR, log }); // 1.242.0 (FA-S02)
// 1.190.0: os feriados nacionais da BrasilAPI (/data/feriados.json, um pedido por ano); sem ela, a conta do lib/feriados.js
const feriadosApi = new FeriadosApi({ dir: DATA_DIR, log });
feriadosApi.carregar();
home.feriados = () => (feriadosOn() ? feriadosApi.paraTela() : {});
// 1.192.0 (a revisão das configurações, o dono: «Sim, todos»): Opções › Feriados (ligado de início); desligado, nenhum
// pedido à BrasilAPI, nem feriado na tela, na ferramenta ou no Pular feriados das rotinas
const feriadosOn = () => store.data.app.feriados !== false;
const buscarFeriados = () =>
  !feriadosOn() ? Promise.resolve() : feriadosApi
    .atualizar()
    .then((novos) => novos.length && home.changed())
    .catch((err) => log.warn(`Feriados: ${err.message}`));
// CorrerIA: share/cronologia/correria.json and the key of /api/integracao/ferramentas; the screen shows the last use
const correria = new Correria({
  about: { app: "cronologia", nome: "CronologIA", assunto: "agenda da família: compromissos, rotinas da casa, remédios, contas, manutenção e placar" },
  dir: path.join(SHARE_DIR, "cronologia"), dataDir: DATA_DIR, port: PORT, version: VERSION, log, enabled: correriaOn,
  url: process.env.CRONOLOGIA_URL_INTERNA || "", onUse: () => home.changed(),
  // 1.151.0 («Adicionar pelo CorrerIA»): the address of the screen (none before it was first opened) and what the + of
  // this app creates (tipo, nome, ic), which the CorrerIA opens in its own window: <tela>/?novo=<tipo>&janela=1
  extra: () => ({ tela: telaPath || undefined, novos: novosAgora(), recursos: recursosAgora() }),
});
// 1.196.0 (o dono: «tem que ter como configurar os dois [Claude e Gemini] e em todos os apps… lá nas caixas de seleção das
// IAs»): the Claude and the Gemini of the CorrerIA in the AI selects, with this option on (lib/correria.js)
ai.correria = correria;
// 1.226.0: the Gemini of the CorrerIA in the Falar too, for who chooses it (lib/voice.js)
voice.gemini = correria.paraFalar(usage);
/**
 * 1.192.0 (a revisão das configurações, o dono: «Sim, todos»): o que está ligado aqui, para o CorrerIA (o recursos do
 * correria.json; o CONTRATO.md de lá). Sem chave própria, sempre true: remédios, manutenção e as contas daqui.
 */
function recursosAgora() {
  const app = store.data.app || {};
  return { recompensas: !!home.placarInfo().ativo, remedios: true, manutencao: true, contas: true, feriados: feriadosOn(), resolvia: app.resolvia_on === true, ia: !app.ai_off, anexos: true };
}
/** The novos of now: the Tarefa only with a list of tasks that takes new ones (the ResolvIA on). */
const novosAgora = () => novosDaqui(home.index && home.index.todos && home.index.todos.lists, { recompensas: !!home.placarInfo().ativo });
let correriaLast = "";
/** 1.151.0: the correria.json written again when its tela or its novos change. */
function correriaSync() {
  const now = JSON.stringify([telaPath, novosAgora(), recursosAgora()]);
  if (now === correriaLast) return;
  correriaLast = now;
  publicarCorreria();
}
/** 1.222.0: com os dados que não abriram, as opções são as de casa nova: o correria.json (e a chave) fica como está. */
function publicarCorreria() {
  if (!store.arquivo.naoAbriu) correria.publish();
}
home.correria = () => correria.state();
// Modo férias nos calendários que avisam no celular (Google…): the routines out of the days away, back on the day back
const awayCal = new AwayCal({
  ha,
  store,
  log,
  tracked: () => home.tracked,
  features: (cal) => home.features(cal),
  platform: async (cal) => ((await registry()).entities[cal] || {}).platform || null,
  refresh: (cal) => home.refreshCalendar(cal),
});
// Avisos: the phones picked before 1.54.0 became people (the screens get the new prefs)
home.onPrefs = () => pushPrefs();

const isCal = (id) => typeof id === "string" && /^calendar\.[a-z0-9_]+$/.test(id);
const isTodo = (id) => typeof id === "string" && /^todo\.[a-z0-9_]+$/.test(id);
const coded = (code, message) => Object.assign(new Error(message), { code });

// ------------------------------------------------------------------ Home Assistant side

function setCalState(entityId, state) {
  if (state) calStates.set(entityId, state);
  else calStates.delete(entityId);
  for (const w of calWatchers) w.session.event(w.id, { entity_id: entityId, new_state: state || null });
}

async function loadStates() {
  const states = await ha.send({ type: "get_states" });
  const seen = new Set();
  const seenTodo = new Set();
  for (const st of states) {
    if (isTodo(st.entity_id)) {
      seenTodo.add(st.entity_id);
      todos.setState(st.entity_id, st);
    }
    if (!isCal(st.entity_id)) continue;
    seen.add(st.entity_id);
    setCalState(st.entity_id, st);
  }
  for (const id of [...calStates.keys()]) if (!seen.has(id)) setCalState(id, null);
  for (const id of [...todos.states.keys()]) if (!seenTodo.has(id)) todos.setState(id, null);
}

/**
 * 1.232.4: a lista de tarefas pode mudar de id no Home Assistant (Configurações › Entidades). O que o app guarda dela vai para o novo,
 * como no ResolvIA: antes, o Levar dizia que a lista não existia mais, e o que era concluído lá não contava.
 */
function trocarListas(troca) {
  if (!Object.keys(troca).length || !store.renameLists(troca)) return;
  for (const [de, para] of Object.entries(troca)) log.info(`A lista ${de} agora é ${para} no Home Assistant: o que o app guarda dela foi junto`);
  home.changed();
  pushPrefs();
}
/** Qual id cada lista tem agora, pelo registro do Home Assistant: as que mudaram com o app fechado. */
async function conferirListas() {
  if (!todos.states.size) return;
  try {
    const regs = (await ha.send({ type: "config/entity_registry/get_entries", entity_ids: [...todos.states.keys()] })) || {};
    const agora = Object.fromEntries(Object.entries(regs).filter(([, e]) => e && e.id).map(([id, e]) => [e.id, id]));
    trocarListas(Object.fromEntries(Object.entries(store.data.ids).filter(([k, id]) => agora[k] && agora[k] !== id).map(([k, id]) => [id, agora[k]])));
    store.setIds(agora);
  } catch (err) {
    log.warn(`Registro das listas indisponível: ${err.message}`);
  }
}
let olhaListas;
ha.subscribe({ type: "subscribe_events", event_type: "entity_registry_updated" }, (ev) => {
  const { action, entity_id: id, old_entity_id: antes } = (ev && ev.data) || {};
  if (!isTodo(id)) return;
  // (o Home Assistant avisa antes de o estado da nova chegar)
  if (action === "update" && isTodo(antes) && antes !== id) trocarListas({ [antes]: id });
  clearTimeout(olhaListas);
  olhaListas = setTimeout(conferirListas, 1000);
});

let procurar;
ha.subscribe({ type: "subscribe_events", event_type: "state_changed" }, (ev) => {
  const id = ev && ev.data && ev.data.entity_id;
  if (isTodo(id)) return todos.setState(id, ev.data.new_state);
  if (noites.estado(id, ev.data.new_state)) return;
  if (!isCal(id)) return;
  // A new calendar (or one removed) changes the groups too.
  const novo = !calStates.has(id);
  if (novo || !ev.data.new_state) registryCache = null;
  setCalState(id, ev.data.new_state);
  // 1.230.0: o que acabou de chegar já tem os remédios e as rotinas procurados (antes, só na volta de 6 em 6 horas)
  if (novo && ev.data.new_state) {
    clearTimeout(procurar);
    procurar = setTimeout(() => home.discover().catch(() => {}), 3000);
  }
});

let sensorsCleaned = false;
ha.on("ready", async () => {
  registryCache = null;
  // Sensores no Home Assistant off (the default): the ones left by an older version go away, once
  if (!sensorsCleaned && store.data.app.sensors_on !== true) {
    sensorsCleaned = true;
    home.removeSensors().catch(() => {});
    usage.remove().catch(() => {});
  } else if (!sensorsCleaned && !usage.enabled()) {
    sensorsCleaned = true;
    usage.remove().catch(() => {});
    nextSensor.remove().catch(() => {});
  }
  try {
    const config = await ha.send({ type: "get_config" });
    if (config && config.time_zone && process.env.TZ !== config.time_zone) {
      process.env.TZ = config.time_zone;
      log.info(`Fuso horário: ${config.time_zone}`);
    }
  } catch (err) {
    log.warn(`get_config falhou: ${err.message}`);
  }
  try {
    await loadStates();
    log.info(`${calStates.size} calendários encontrados`);
    conferirListas();
    home.trocas.terminar(true); // 1.222.0: a mudança que ele deixou no meio
    // 1.213.0: the groups of the calendars, for the colors of the people (share/cronologia/integracao.json, pessoas)
    registry()
      .then(() => noites.ler())
      .catch(() => {});
    nextSensor.schedule();
    home.discover().catch((err) => log.warn(`Procurando modelos: ${err.message}`));
  } catch (err) {
    log.error(`Não consegui ler os calendários: ${err.message}`);
  }
});

/** Names, integration and device of each calendar, for grouping. */
async function registry() {
  if (registryCache && Date.now() - registryCache.at < 15000) return registryCache;
  const entities = {};
  const devices = {};
  try {
    const [ents, devs] = await Promise.all([ha.send({ type: "config/entity_registry/list_for_display" }), ha.send({ type: "config/device_registry/list" })]);
    const need = new Set();
    for (const e of (ents && ents.entities) || []) {
      if (!isCal(e.ei)) continue;
      entities[e.ei] = { entity_id: e.ei, platform: e.pl || null, device_id: e.di || null, name: e.en || null };
      if (e.di) need.add(e.di);
    }
    for (const d of devs || []) if (need.has(d.id)) devices[d.id] = { id: d.id, name: d.name, name_by_user: d.name_by_user || null };
    // 1.213.0: a new group of a calendar may change the color of a person (the one of their calendar)
    const antes = JSON.stringify(regKnown);
    regKnown = entities;
    noites.registro(ents, devs);
    if (JSON.stringify(entities) !== antes) home.changed();
  } catch (err) {
    log.warn(`Registro de entidades indisponível: ${err.message}`);
  }
  registryCache = { at: Date.now(), entities, devices };
  return registryCache;
}

/** Events through the REST API (older Home Assistant, and the .ics export). */
async function fetchEvents(entityId, start, end) {
  const url = `${HA_REST}/calendars/${entityId}?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
  // away (it restarts, no answer in 30 s): the person reads it in plain words, and what happened goes to the log
  const fora = (motivo) => {
    log.warn(`Home Assistant: os eventos de ${entityId} não vieram (${motivo})`);
    return coded("ha_error", HA_FORA);
  };
  let res;
  let list;
  try {
    res = await fetch(url, { headers: { authorization: `Bearer ${TOKEN}` }, signal: AbortSignal.timeout(30000) });
    if (res.ok) list = await res.json();
  } catch (err) {
    throw fora(err.message);
  }
  if (res.status >= 500) throw fora(`respondeu ${res.status}`);
  if (!res.ok) throw coded("ha_error", `O Home Assistant respondeu ${res.status} para ${entityId}`);
  return (Array.isArray(list) ? list : []).map(normalizeApiEvent);
}

function checkRange(start, end) {
  const a = Date.parse(start);
  const b = Date.parse(end);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) throw coded("invalid_format", "Período inválido");
  if (b - a > MAX_RANGE_DAYS * 86400000) throw coded("invalid_format", "Período grande demais");
}

/** Novo › Evento (and the tools of the CorrerIA): a new event; a model one makes the app follow that calendar. */
/** avisar (1.235.0, CR-N07): com quantos minutos o celular avisa antes do compromisso (lib/agenda-avisa.js); sair (1.238.0, CR-N02):
 *  quanto antes a pessoa quer chegar, para o aviso da hora de sair (lib/hora-de-sair.js). */
async function createEvent(entityId, ev, { pedido, de_novo, avisar, sair, etiqueta } = {}) {
  if (!isCal(entityId)) throw coded("invalid_format", "Não é um calendário");
  const event = cleanEvent(ev);
  if (parseKind(event.description)) home.comecouAqui();
  const out = await home.trocas.criar(entityId, ev, typeof pedido === "string" ? pedido.slice(0, 80) : "", de_novo === true);
  if (parseKind(event.description)) home.noteCalendar(entityId);
  home.refreshCalendar(entityId);
  home.agenda.guardaNovo(entityId, event, avisar); // sem esperar: o evento leva um instante para aparecer no calendário
  home.sair.guardaNovo(entityId, event, sair);
  if (typeof etiqueta === "string" && etiqueta) home.etiquetas.guarda(event, etiqueta); // 1.236.0
  home.agenda.mudou({ cal: entityId, depois: event });
  return out;
}

/**
 * Editar and Apagar (one day, this and the next ones, or the whole series of a repeating event). 1.222.0: also para, another
 * calendar, and outro, a series that turns into another event («depois de feita»); antes: the event as the screen knows it
 * (lib/trocar.js, mudar). The uid may be the one of before. avisar (1.235.0): the minutes of the Avisar antes; null: none; not
 * sent: as it was. sair (1.238.0): the same, for the Hora de sair.
 */
async function changeEvent(type, entityId, uid, ev, { recurrence_id, recurrence_range, para, outro, antes, avisar, sair } = {}) {
  if (!isCal(entityId) || (para && !isCal(para))) throw coded("invalid_format", "Não é um calendário");
  if (typeof uid !== "string" || !uid) throw coded("invalid_format", "Evento sem identificador");
  const event = type === "calendar/event/update" ? cleanEvent(ev) : null;
  const raw = antes && !Number.isNaN(Date.parse(antes.start)) ? antes : null;
  if (event && parseKind(event.description)) home.comecouAqui();
  const so = !!recurrence_id && recurrence_range !== "THISANDFUTURE";
  const era = event && !so ? raw || home.findRaw(entityId, uid) : null;
  const deAntes = raw || home.vezDe(entityId, uid, recurrence_id); // para o aviso de quem é dono
  const avisava = [home.agenda, home.sair].map((o) => o.doEvento(entityId, { uid, recurrence_id }));
  const res = await home.trocas.mudar({ cal: entityId, uid, rid: typeof recurrence_id === "string" ? recurrence_id : "", proximos: recurrence_range === "THISANDFUTURE", para, outro: outro === true, event, raw });
  if (event && parseKind(event.description)) home.noteCalendar(res.entity_id);
  if (era) home.remedioMudou(era, event, uid); // 1.232.0: o que há em casa vai com o nome novo
  if (era) home.etiquetas.mudou(era, event, uid); // 1.236.0: e a etiqueta também
  if (event) {
    for (const [i, [onde, pediu]] of [[home.agenda, avisar], [home.sair, sair]].entries()) {
      const min = pediu === undefined && recurrence_range === "THISANDFUTURE" ? (avisava[i] ? avisava[i].min : undefined) : pediu;
      // este e os próximos: a parte nova da série pode ser outro evento
      if (recurrence_range === "THISANDFUTURE" && min != null) onde.guardaNovo(res.entity_id, event, min);
      else if (min !== undefined && !parseKind(event.description)) onde.guarda(res.entity_id, res.uid, min, so ? recurrence_id : "");
    }
  }
  if (deAntes) home.agenda.mudou({ cal: entityId, para: res.entity_id, antes: deAntes, depois: event });
  return res;
}

// ------------------------------------------------------------------ os eventos do app nos dados (1.221.0)

/** Com o Home Assistant fora, nada é trocado nem apagado pela metade: a pessoa lê o porquê e tenta de novo. */
const conectado = () => ha.whenReady(ESPERA_DA_TELA).catch(() => Promise.reject(coded("ha_fora", SEM_CONEXAO)));

const daquiA = (dias, anos = 0) => {
  const t = new Date();
  return new Date(t.getFullYear() + anos, t.getMonth(), t.getDate() + dias);
};
const nomeDoCal = (id) => (store.data.calendars[id] || {}).name || ((calStates.get(id) || {}).attributes || {}).friendly_name || id;

const vez = (e) => `${e.uid || e.summary}|${e.recurrence_id || ""}|${e.start}`;
/**
 * As vezes de um calendário, de um ano atrás a 400 dias à frente, e o que o app vê fora disso (a manutenção de 2 em 2 anos).
 * desde (ms): o primeiro dia de um backup mais velho; até ele, em pedaços de 800 dias, no máximo 12 (como a tela no .ics):
 * o que passou de um ano atrás voltava em dobro.
 */
async function lerCalendario(id, desde = Infinity, semLonge = null) {
  let de = daquiA(0, -1);
  const fim = daquiA(400);
  const events = await fetchEvents(id, de.toISOString(), fim.toISOString());
  const vistas = new Set(events.map(vez));
  for (let n = 0; n < 12 && +de > desde; n++) {
    const ate = de;
    de = new Date(ate.getFullYear(), ate.getMonth(), ate.getDate() - 800);
    // o que cruza os dois pedaços vem nos dois
    events.push(...(await fetchEvents(id, de.toISOString(), ate.toISOString())).filter((e) => !vistas.has(vez(e)) && vistas.add(vez(e))));
  }
  const tem = new Set(events.map((e) => e.uid));
  const longe = await home.maisLonge(id, de, fim, () => {
    if (!semLonge) throw coded("ha_error", HA_FORA); // o Restaurar criaria de novo a que já está lá
    semLonge();
  });
  return [...events, ...longe.filter((e) => !tem.has(e.uid))];
}
/** 1.222.0: o que o backup, ou o Começar do zero, diz que ficou de fora quando só as de longe não responderam. */
const deLonge = (name) => `as manutenções de ${name} para daqui a mais de um ano`;

/** 1.222.0: as vezes em volta dos dias ditos e, com serie, também as de um ano atrás a 400 dias à frente (lib/trocar.js). */
async function lerPerto(id, dias, serie) {
  const janelas = dias.map((d) => [-1, 2].map((n) => new Date(`${somaDias(d, n)}T00:00:00`)));
  if (serie) janelas.push([daquiA(0, -1), daquiA(400)]);
  const lidas = await Promise.all(janelas.map(([de, ate]) => fetchEvents(id, de.toISOString(), ate.toISOString())));
  return [...new Map(lidas.flat().map((e) => [vez(e), e])).values()];
}

/** Os calendários daqui, para o lib/voltar.js criar o que falta. */
const casa = () => ({
  calendarios: () => [...calStates].map(([id, st]) => ({ id, responde: !!st && st.state !== "unavailable", nomes: [nomeDoCal(id), String(((st && st.attributes) || {}).friendly_name || "")] })),
  pode: (id) => home.features(id),
  ler: (id, desde) => lerCalendario(id, desde),
  mandar: (msg) => ha.send(msg),
  agora: (id, uid) => {
    const foi = home.trocas.atual(id, uid);
    const vezes = vezesDe(home.eventosDe(foi.cal), foi.uid);
    return (foi.cal !== id || foi.uid !== uid) && vezes.size ? { cal: foi.cal, uid: foi.uid, vezes } : null;
  },
  ate: ymdDe(daquiA(399)),
  log,
});
// 1.222.0: a troca e o Adicionar esperam a resposta por mais tempo que a pessoa: um calendário lento não cria em dobro
Object.assign(home.trocas, {
  casa: () => ({ ...casa(), perto: lerPerto, mandar: (msg) => ha.send(msg, 5 * 60000) }),
  anexos: arquivos,
  espera: Number(process.env.CRONOLOGIA_ESPERA_MS) || 30000, // o env: só nos testes
});
// 1.231.0: Dados › Apagados: o que a tela, o Selecionar e o CorrerIA apagam (pelo changeEvent)
const apagados = (home.trocas.apagados = new Apagados({ dir: DATA_DIR, log, home, arquivos, nome: nomeDoCal, dizer }));

/**
 * Os eventos de cada calendário (o .zip, o .csv e os do app nos dados): {cals: [{entity_id, name, events: as vezes, series}],
 * fora: os nomes dos que não responderam, range}. Um escondido e sem resposta só conta quando tem eventos do app.
 */
async function allEvents() {
  const ate = ymdDe(daquiA(399));
  const cals = [];
  const fora = [];
  for (const [id, st] of calStates) {
    const name = nomeDoCal(id);
    try {
      if (!st || st.state === "unavailable") throw new Error("indisponível");
      const events = await lerCalendario(id, Infinity, () => fora.push(deLonge(name)));
      cals.push({ entity_id: id, name, events, series: seriesDe(events, { ate }) });
    } catch (err) {
      log.warn(`Backup: ${id} ficou de fora (${err.message})`);
      if (!(store.data.calendars[id] || {}).hidden || store.data.kind_cals.includes(id)) fora.push(name);
    }
  }
  return { cals, fora, range: "do último ano aos próximos 13 meses" };
}

/** Os remédios, as rotinas, as contas e as manutenções de cada calendário, como vão nos dados: [{entity_id, name, events: as séries}]. */
const eventosDoApp = (cals) => cals.map((c) => ({ entity_id: c.entity_id, name: c.name, events: doApp(c.series) })).filter((c) => c.events.length);

/** Uma troca dos dados de cada vez (um segundo toque criaria os eventos em dobro), sem mandar aviso das doses no meio. */
let trocando = false;
async function trocarDados(fn) {
  if (trocando) throw coded("busy", "Os dados já estão sendo trocados. Espere terminar.");
  trocando = home.quieto = true;
  try {
    return await fn();
  } finally {
    trocando = home.quieto = false;
    arquivos.largar();
  }
}

/** Os anexos de um .zip (o Importar e o backup), ou da pasta ao lado de uma versão anterior, um a um. */
const anexosDoZip = (buf) => {
  const porNome = new Map(zipEntries(buf).map((e) => [e.name, e.data]));
  return (nome) => porNome.get(`anexos/${nome}`);
};
const anexosDaVersao = (name) => (nome) => {
  const arq = path.join(store.versionsDir, name.replace(/json$/, "anexos"), nome);
  return fs.existsSync(arq) ? fs.readFileSync(arq) : null;
};

/** Os eventos que voltaram: os anexos vão com eles, e as telas leem de novo os calendários que mudaram. */
function voltaram(v) {
  for (const [de, t] of v.trocas) arquivos.mover(de, t.para);
  apagados.voltou(v.trocas);
  for (const id of v.calendarios) {
    home.noteCalendar(id);
    home.refreshCalendar(id);
  }
}

/**
 * Importar, Restaurar e Versões anteriores: primeiro voltam aos calendários os eventos do app que faltam, depois entram os
 * dados do arquivo, com as marcações, os pontos e os anexos nas chaves deles. Os parecidos com um do calendário, em outro dia
 * ou horário, ficam de fora: a resposta diz quais, e o botão deles chama o porTambem. 1.222.0: antes de tudo, os anexos do
 * arquivo (lerAnexo: lib/arquivos.js, preparar) e a cópia de antes já no disco; sem espaço para um dos dois, nada muda.
 */
const trazerDados = (raw, motivo, oque, lerAnexo) =>
  trocarDados(async () => {
    const cals = eventosDoArquivo(raw);
    if (cals.length) await conectado();
    arquivos.preparar(lerAnexo);
    const copia = store.copiaDeAntes(motivo);
    const v = await voltarEventos(cals, casa());
    replaced(store.replaceAll(raw, motivo, null, v.trocas, copia), oque);
    const n = arquivos.entrar();
    if (n) log.info(`Anexos: ${n} ${n === 1 ? "arquivo voltou" : "arquivos voltaram"} do backup`);
    voltaram(v);
    if (cals.length) log.info(`Dados do app trocados: ${v.voltaram} eventos de volta aos calendários, ${v.haviam} já estavam lá, ${v.parecidos.length} em outro dia ou horário`);
    return { ...counts(), events: v.voltaram, haviam: v.haviam, faltou: v.faltou, parecidos: v.parecidos, traz_eventos: Array.isArray(raw.events) };
  });

/** O Adicionar de um que ficou de fora: a pessoa quer os dois. events: [{entity_id, name, events: [a série]}], como a resposta trouxe. */
const porTambem = (events) =>
  trocarDados(async () => {
    const cals = eventosDoArquivo({ events });
    if (!cals.length) throw coded("invalid_format", "Evento inválido");
    await conectado();
    const v = await voltarEventos(cals, casa(), { todos: true });
    store.seguir(v.trocas);
    voltaram(v);
    home.changed();
    return { events: v.voltaram, haviam: v.haviam, faltou: v.faltou };
  });

/** 1.231.0: o Trazer de volta dos Apagados, e o Desfazer de quem apagou. para: outro calendário, quando o de antes não existe mais. */
const trazerDeVolta = (ids, para = "") =>
  trocarDados(async () => {
    await conectado();
    return apagados.voltar(ids, para);
  });
/** 1.231.0: as cópias antigas de rotinas saem do Google (lib/copias.js). -> {sairam, faltam, erro: a frase} */
const semCopias = (chaves) =>
  trocarDados(async () => {
    await conectado();
    const r = await tirarCopias(home, chaves, log);
    return { ...r, erro: r.erro ? dizer(r.erro) : "" };
  });

/**
 * Começar do zero (1.128.0, PADROES.md: "começar do zero é começar do zero mesmo, fora as configurações"): the calendars
 * that are on here (not hidden, that let the app delete), with their events from a year back to 400 days ahead, one per
 * series. Only what the app put there (the revisão completa de 9/12): the events with its mark (#remédio, #rotina, #conta,
 * #manutenção: `parseKind`); what the person made outside the app stays, and so the copy of before (and restoring it) has
 * only what was erased. 1.221.0: sem conexão, nada sai; o que não saiu é dito ({nome, eventos, motivo}).
 */
const comecarDoZero = () =>
  trocarDados(async () => {
    await conectado();
    const ate = ymdDe(daquiA(399));
    const cals = [];
    const ficou = [];
    for (const [id, st] of calStates) {
      if ((store.data.calendars[id] || {}).hidden) continue;
      const name = nomeDoCal(id);
      try {
        if (!st || st.state === "unavailable") throw new Error("indisponível");
        if (!(home.features(id) & 2)) continue;
        const lidos = await lerCalendario(id, Infinity, () => ficou.push({ nome: deLonge(name), eventos: 0, motivo: "sem_resposta", quais: [] }));
        const events = doApp(seriesDe(lidos, { ate })).filter((e) => e.uid);
        if (events.length) cals.push({ entity_id: id, name, events });
      } catch (err) {
        log.warn(`Começar do zero: ${id} ficou de fora (${err.message})`);
        if (store.data.kind_cals.includes(id)) ficou.push({ nome: name, eventos: 0, motivo: "sem_resposta", quais: [] });
      }
    }
    replaced(store.resetAll({ events: cals }), "começar do zero");
    recados.zerar(); // 1.232.4
    lembrar.zerar(); // 1.234.0
    let apagados = 0;
    for (const c of cals) {
      const uids = [...new Map(c.events.map((e) => [e.uid, e.summary]))];
      const resta = ha.ready ? [] : uids.map(([, s]) => s); // a conexão caiu no meio: não espera por ela em cada um
      for (const [i, [uid, summary]] of ha.ready ? uids.entries() : []) {
        try {
          await ha.send({ type: "calendar/event/delete", entity_id: c.entity_id, uid });
          apagados++;
        } catch (err) {
          log.warn(`Começar do zero: não consegui apagar «${summary}» de ${c.entity_id}: ${err.message}`);
          resta.push(summary);
          if (!SEM_RESPOSTA.has(err.code)) continue;
          resta.push(...uids.slice(i + 1).map(([, s]) => s)); // a conexão caiu: os outros também não sairiam
          break;
        }
      }
      if (resta.length) ficou.push({ nome: c.name, eventos: resta.length, motivo: "ficou", quais: resta.slice(0, 3) });
      home.refreshCalendar(c.entity_id);
    }
    fs.rmSync(historico.arquivo, { force: true }); // 1.222.0: os Gráficos também começam do zero
    home.trocas.apagados.zerar(); // 1.231.0
    log.info(`Começar do zero: ${apagados} eventos apagados de ${cals.length} calendários`);
    mirror.schedule(0);
    return { ...counts(), events: apagados, ficou };
  });

/** inteiro (1.230.0): com um calendário sem resposta, não cria; só diz quais (fora). */
let fazendoBackup = 0;
async function makeBackup({ inteiro = false } = {}) {
  store.arquivo.conferir(); // never an empty house in the place of the one that did not open
  fazendoBackup++;
  try {
    await conectado(); // 1.221.0: nem um backup sem os eventos do app
    const { cals, fora, range } = await allEvents();
    if (inteiro && fora.length) return { fora };
    const out = backups.save(backupZip(appData(store, VERSION, eventosDoApp(cals), fora), cals, VERSION, range, arquivos.paraZip(), fora));
    log.info(`Backup criado em ${out.folder}/${out.name} (${cals.length} calendários)`);
    return { ...out, fora };
  } finally {
    fazendoBackup--;
  }
}

/**
 * 1.230.0, Dados › Criar backup sozinho: o mesmo .zip, quando não há nenhum dos últimos 7 dias. Os 10 últimos ficam: por isso
 * não cria com a casa vazia nem com a que tem um backup para restaurar (de_antes), que tirariam o lugar de um bom; e com um
 * calendário sem resposta espera a próxima hora, por até um dia. Nunca enche o disco do Home Assistant: com pouco espaço, espera.
 */
let esperas = 0;
async function backupSozinho() {
  const { backup_auto, de_antes } = store.data.app;
  if (fazendoBackup || trocando || backup_auto === false || de_antes === "tinha" || store.arquivo.naoAbriu || !ha.ready || !calStates.size) return;
  if (store.vazia() && !((home.index || {}).catalog || []).length) return;
  try {
    if (!backups.falta()) return;
    if (backups.semEspaco()) return log.warn("Backup sozinho: há menos de 2 GB livres na pasta share");
    esperas = (await makeBackup({ inteiro: esperas < 24 })).name ? 0 : esperas + 1;
  } catch (err) {
    log.warn(`Backup sozinho: ${err.message}`);
  }
}

/** Mais › Configurações (and the tools of the CorrerIA, 1.123.0): the settings saved, with what each one sets going. */
function applyApp(p) {
  const prefs = store.setApp(p);
  if (p && "gerencia_on" in p) gerencia.refresh().catch(() => {});
  if (p && "backup_auto" in p) backupSozinho(); // ligou: já olha se falta um
  if (p && "memoria_on" in p) memoria.forget();
  if (p && "odisseia_on" in p) odisseia.refresh();
  if (p && ("sono_on" in p || "sono_de" in p)) noites.ler().then(() => home.changed());
  // CorrerIA: on writes share/cronologia/correria.json, off removes it (and the key stops working)
  if (p && "correria_on" in p) {
    correria.publish();
    home.changed();
  }
  // Modo férias: Agora (and the sensors) change at once; the calendars that alert on the phone, too
  if (p && "away" in p) {
    home.rebuild();
    awayCal.sync();
  }
  if (p && "diarista" in p) {
    home.changed(); // 1.242.0: o cartão entra (ou sai) na hora, e os produtos vêm em seguida
    if (ha.ready) home.diarista.tick().catch((err) => log.warn(`Dia da diarista: ${err.message}`));
  }
  if (p && ["tempo_on", "chuva_vespera", "inmet"].some((k) => k in p)) home.tempo.mudou().catch((err) => log.warn(`Tempo: ${err.message}`));
  // 1.192.0: Opções › Feriados: ligado, busca na hora (a tela e as rotinas que pulam os feriados mudam junto)
  if (p && "feriados" in p) {
    home.changed();
    buscarFeriados();
  }
  // 1.192.0: o recursos do correria.json acompanha as chaves (o placar, os feriados, o ResolvIA e o Usar IA)
  if (p && ("score" in p || "feriados" in p || "resolvia_on" in p || "ai_off" in p)) correriaSync();
  // 1.123.1 (o dono: "se o usar IA tá desativado não faz sentido esse sensor de IA"): o sensor de IA só com o Usar IA ligado
  if (p && ("sensors_on" in p || "ai_off" in p)) (usage.enabled() ? usage.publish() : usage.remove()).catch(() => {});
  // Sensores no Home Assistant: on creates them now, off removes them
  if (p && "sensors_on" in p) {
    if (store.data.app.sensors_on === true) {
      home.sensorsJson = "";
      home.publishSensors().catch(() => {});
      usage.publish().catch(() => {});
      nextSensor.publish().catch(() => {});
    } else {
      home.removeSensors().catch(() => {});
      usage.remove().catch(() => {});
      nextSensor.remove().catch(() => {});
    }
  }
  if (p && ("people" in p || "alerts" in p || "score" in p || "week_start" in p || "todo_hidden" in p || "todo_undated" in p || "mirror" in p || "resolvia_on" in p)) {
    if ("mirror" in p || "resolvia_on" in p) mirror.schedule(0);
    if ("resolvia_on" in p) publishPresence();
    // a new setup (or a different period length) starts counting from the current period, without closing one
    if ("score" in p) home.mesada.mudou();
    if ("score" in p || "week_start" in p) {
      home.resetPeriod();
      publishPresence();
    }
    home.changed();
  }
  pushPrefs();
  return prefs;
}

// The tools of the CorrerIA (lib/ferramentas.js): the same functions as the screen's commands
const ferramentas = new Ferramentas({
  indicadores: indicadoresAgora,
  arquivos,
  voos: null,
  store,
  home,
  gerencia,
  gerenciaOn,
  calStates: () => calStates,
  fetchEvents,
  createEvent,
  updateEvent: (cal, uid, ev, opts) => changeEvent("calendar/event/update", cal, uid, ev, opts),
  // 1.113.0: cronologia_ferias: o Agora, os sensores e os calendários que avisam no celular mudam na hora, como pela tela
  awaySync: () => {
    home.rebuild();
    awayCal.sync();
  },
  // 1.123.0: as opções pela IA, com tudo o que a tela põe para andar; e o Backup na pasta share
  setApp: (p) => applyApp(p),
  backup: () => makeBackup(),
  prefsChanged: () => pushPrefs(), // 1.120.0: cronologia_mudar_calendario: as telas abertas veem na hora
  deleteEvent: (cal, uid, opts) => changeEvent("calendar/event/delete", cal, uid, null, opts),
  apagados: () => apagados.lista(),
  lembrar: (key, person, de) => lembrarDe(key, person, de), // 1.234.0
  trazerDeVolta,
  copias: () => copiasAntigas(home),
  tirarCopias: semCopias,
  log,
  // 1.110.0: the reading of a photo or a PDF by the AI of this app (the Leitura por IA of the screen), for cronologia_ler_arquivo
  ler: async ({ text, images }) => {
    if (store.data.app.ai_off) throw new Error("a IA está desligada no CronologIA (Mais › Configurações › Integrações › Usar IA).");
    return ai.extract({ text, images, kind: "arquivo" }); // Uso da IA: Ler arquivo pelo CorrerIA
  },
});
// 1.234.0 (a ideia RE-N04): Lembrar alguém: uma rotina ou manutenção que falta, no celular da pessoa, com Concluir e Mais
// tarde (lib/lembrar.js, igual no ResolvIA). A chave é a da ocorrência, a do Feito
const lembrar = new Lembrar({
  app: "CronologIA",
  ha,
  dir: DATA_DIR,
  icone: "mdi:calendar-clock",
  log,
  acabou: "Essa já foi feita ou saiu da agenda.",
  acha: (key) => home.paraLembrar(key),
  conclui: (key, p) => ferramentas.chamar("marcar_feito", { id: key }, { pessoa: { id: p.id, nome: p.name }, cliente: "celular" }),
  url: () => ingressUrl(),
});
ha.subscribe({ type: "subscribe_events", event_type: "mobile_app_notification_action" }, (ev) => lembrar.chegou(ev && ev.data).catch((err) => log.warn(`Lembrete: ${err.message}`)));
setInterval(() => lembrar.tick().catch((err) => log.warn(`Lembretes: ${err.message}`)), 60 * 1000);
/** Lembra a pessoa (o person.* dela) de uma rotina ou manutenção; de: o nome de quem pediu. */
async function lembrarDe(key, person, de) {
  await home.loadPeople(); // um celular ligado agora à pessoa já vale
  const p = home.persons.get(person);
  if (!p) throw Object.assign(new Error("Essa pessoa não está no Home Assistant."), { code: "not_a_person" });
  return lembrar.manda(key, { ...p, phones: home.celularesDe(p) }, { de });
}
// sensor.cronologia_proximo (1.78.0): the next appointment, with Sensores no Home Assistant on
const nextSensor = new NextSensor({
  rest: HA_REST, token: TOKEN, log, enabled: () => store.data.app.sensors_on === true,
  events: (from, to) => ferramentas.eventos(from, to),
  checks: () => store.data.checks || {},
});
setInterval(() => nextSensor.publish().catch(() => {}), 5 * 60000);
// 1.198.0 (sensores.md, SE-VA2, como o CorrerIA 1.138.0): o Home Assistant que reiniciou esquece os sensores; a cada 5
// minutos, o de remédios sumido manda todos de novo, também o próximo compromisso e o do Uso da IA
setInterval(() => {
  home
    .checkSensors()
    .then((voltou) => {
      if (!voltou) return;
      nextSensor.last = "";
      nextSensor.publish().catch(() => {});
      if (usage.enabled()) usage.publish().catch(() => {});
    })
    .catch(() => {});
}, (DEV && Number(process.env.CRONOLOGIA_SENSORES_MS)) || 5 * 60000);

const pushPrefs = () => {
  for (const w of prefWatchers) w.session.event(w.id, store.prefs);
};

// ------------------------------------------------------------------ browser side

const NOVIDADES = lerNovidades(); // o CHANGELOG.md não muda com o app aberto

/** O que só quem administra o Home Assistant faz (lib/administra.js): Restaurar e Começar do zero (o Importar é no /api/import). */
const SO_QUEM_ADMINISTRA = { "cronologia/versions/restore": "restaurar", "cronologia/backups/restore": "restaurar", "cronologia/data/reset": "zerar" };
/** null quando a pessoa pode; senão, o que responder: {code, status, message}. */
// sem o Home Assistant não há como conferir (e a pergunta ficaria esperando a conexão): o aviso de sem conexão
const soQuemAdministra = async (userId, acao) => (ha.ready ? recusa(ha, userId, acao, DEV) : { code: "ha_fora", status: 400, message: SEM_CONEXAO });

class Session {
  constructor(ws, headers) {
    this.ws = ws;
    this.subs = new Map(); // client subscription id -> {unsubscribe}
    this.user = { id: headers["x-remote-user-id"] || "", name: headers["x-remote-user-display-name"] || headers["x-remote-user-name"] || "" };
    // dev only (tests): the browser can't send the ingress headers on a WebSocket
    if (DEV && !this.user.id && process.env.CRONOLOGIA_DEV_USER_ID) this.user = { id: process.env.CRONOLOGIA_DEV_USER_ID, name: process.env.CRONOLOGIA_DEV_USER_NAME || "" };
    ws.on("message", (text) => this.onMessage(text));
    ws.on("close", () => this.dispose());
    ha.avisar(ws); // without Home Assistant, the screen says so
    store.arquivo.avisar(ws); // the data that did not open or is not being saved (a full disk), too
  }

  send(obj) {
    this.ws.send(JSON.stringify(obj));
  }
  result(id, result = null) {
    this.send({ id, type: "result", success: true, result });
  }
  error(id, code, message) {
    this.send({ id, type: "result", success: false, error: { code, message } });
  }
  event(id, event) {
    this.send({ id, type: "event", event });
  }

  dispose() {
    for (const [, sub] of this.subs) sub.unsubscribe();
    this.subs.clear();
    for (const set of [calWatchers, prefWatchers, homeWatchers]) for (const w of set) if (w.session === this) set.delete(w);
  }

  watch(set, id) {
    const w = { session: this, id };
    set.add(w);
    this.subs.set(id, { unsubscribe: () => set.delete(w) });
  }

  async onMessage(text) {
    let msg;
    try {
      msg = JSON.parse(text);
    } catch (e) {
      return;
    }
    const { id, type } = msg || {};
    if (!Number.isInteger(id)) return;
    try {
      // the Extrato of the placar says who did it: the person of this Home Assistant user
      const person = home.personOfUser(this.user.id, this.user.name) || this.user.name || "";
      await asActor({ by: home.participant(person) || person }, () => pedido(() => this.handle(id, type, msg)));
    } catch (err) {
      this.error(id, err.code || "failed", dizer(err));
    }
  }

  async handle(id, type, msg) {
    // 1.222.0 (o dono, 24/12: «sim para todos»): restaurar e começar do zero, só quem administra; antes de qualquer outra coisa
    const nao = Object.hasOwn(SO_QUEM_ADMINISTRA, type) && (await soQuemAdministra(this.user.id, SO_QUEM_ADMINISTRA[type]));
    // sem o Home Assistant não há como conferir: o aviso é o de sem conexão, como nos outros comandos
    if (nao) return this.error(id, nao.code, nao.message);
    switch (type) {
      case "ping":
        return this.send({ id, type: "pong" });

      // 1.229.0: o Sobre › Novidades da versão, o que o CHANGELOG.md diz
      case "cronologia/novidades":
        return this.result(id, { versoes: NOVIDADES });

      case "cronologia/bootstrap": {
        await ha.whenReady(0); // for as long as it takes: the screen says what it waits for
        if (!calStates.size) await loadStates().catch(() => {});
        const [reg, aiStatus] = await Promise.all([registry(), ai.status().catch((err) => ({ ready: false, images: false, entities: [], reason: err.message }))]);
        return this.result(id, {
          version: VERSION,
          user: { ...this.user, person: home.personOfUser(this.user.id, this.user.name) },
          time_zone: process.env.TZ || null,
          // Opções › Atalho no celular: the path of the panel (null outside Home Assistant)
          atalho: ingressUrl(),
          ai: aiStatus,
          prefs: store.prefs,
          med_info: store.allMedInfo(),
          states: Object.fromEntries(calStates),
          entities: reg.entities,
          devices: reg.devices,
        });
      }

      case "cronologia/home/subscribe":
        this.watch(homeWatchers, id);
        this.result(id);
        if (home.index) this.event(id, home.index);
        else home.changed();
        gerencia.refresh().catch(() => {});
        return;

      case "cronologia/check/set": {
        if (typeof msg.key !== "string" || !msg.key) return this.error(id, "invalid_format", "Item inválido");
        // Pular: not done this time (a routine)
        if (msg.skip) return this.result(id, await home.skip(msg.key, this.user.name || ""));
        // frac (1.96.0): Concluir com 25, 50 or 75% (a routine done with only that part, no rest for tomorrow)
        // 1.220.1: the answer says when it was already done today (`ja`): the screen can't say Feito, nor its points
        // 1.222.1: and the key the mark got, when the event was on another day than the screen had
        return this.result(id, await home.check(msg.key, !!msg.done, this.user.name || "", String(msg.kind || ""), String(msg.who || home.personOfUser(this.user.id, this.user.name) || ""), Number(msg.frac) || 0));
      }

      // 1.236.0 (CR-N06): o Ler agora da Etiqueta de encostar: a próxima que a pessoa encostar; {} quando ninguém encostou em 1 minuto
      case "cronologia/etiqueta/ler":
      case "cronologia/etiqueta/parar": {
        if (typeof msg.pedido !== "string" || !/^[a-z0-9]{6,40}$/.test(msg.pedido)) return this.error(id, "invalid_format", "Pedido inválido");
        if (type === "cronologia/etiqueta/parar") return this.result(id, home.etiquetas.para(msg.pedido) || {});
        return this.result(id, await home.etiquetas.ler(msg.pedido, home.personOfUser(this.user.id, this.user.name)));
      }

      // a etiqueta de um item que já existe: na hora, sem o Salvar; "" tira
      case "cronologia/etiqueta/guardar": {
        const raw = isCal(msg.entity_id) && typeof msg.uid === "string" && home.findRaw(msg.entity_id, msg.uid);
        if (!raw) return this.error(id, "not_found", "Não achei na agenda. Feche e abra de novo.");
        home.etiquetas.guarda(raw, String(msg.etiqueta || ""));
        return this.result(id, {});
      }

      // Feito em parte (1.91.0): 25, 50 or 75% of a routine; the rest goes to the next day
      case "cronologia/check/part": {
        if (typeof msg.key !== "string" || !msg.key) return this.error(id, "invalid_format", "Item inválido");
        return this.result(id, await home.part(msg.key, Number(msg.frac), this.user.name || "", String(msg.who || home.personOfUser(this.user.id, this.user.name) || "")));
      }

      // 1.114.0: Mais › Rotinas › Selecionar: Alterar (quem, pontos, cômodos) ou Apagar vários de uma vez
      case "cronologia/catalog/bulk": {
        const nome = home.personOfUser(this.user.id, this.user.name) || this.user.name || "";
        return this.result(id, await ferramentas.lote(String(msg.acao || ""), msg.itens, { nome }));
      }

      case "cronologia/maint/done": {
        if (!isCal(msg.entity_id) || typeof msg.uid !== "string") return this.error(id, "invalid_format", "Item inválido");
        return this.result(id, await home.maintDone(msg.entity_id, msg.uid, this.user.name || "", String(msg.who || home.personOfUser(this.user.id, this.user.name) || "")));
      }

      case "cronologia/maint/skip": {
        if (!isCal(msg.entity_id) || typeof msg.uid !== "string") return this.error(id, "invalid_format", "Item inválido");
        return this.result(id, await home.maintSkip(msg.entity_id, msg.uid, this.user.name || ""));
      }

      case "cronologia/event/tomorrow": {
        // Amanhã (1.81.0): this time of a routine or a maintenance goes to tomorrow
        if (!isCal(msg.entity_id) || typeof msg.uid !== "string") return this.error(id, "invalid_format", "Item inválido");
        // para: "hoje" (1.122.0, a late one; 1.180.0, also a future one, and recurrence_id: this time of one the calendar repeats)
        const rid = typeof msg.recurrence_id === "string" && msg.recurrence_id ? msg.recurrence_id.slice(0, 200) : null;
        return this.result(id, await home.toTomorrow(msg.entity_id, msg.uid, msg.para === "hoje", rid));
      }

      case "cronologia/maint/undo": {
        if (!isCal(msg.entity_id) || typeof msg.uid !== "string") return this.error(id, "invalid_format", "Item inválido");
        await home.maintUndo(msg.entity_id, msg.uid);
        return this.result(id);
      }

      case "cronologia/contas/pagar":
      case "cronologia/contas/desfazer": {
        if (typeof msg.conta !== "string" || !msg.conta) return this.error(id, "invalid_format", "Conta inválida");
        if (type.endsWith("desfazer")) return this.result(id, await gerencia.act("desfazer", { id: msg.conta }));
        return this.result(id, await gerencia.act("pagar", pagarCom(gerencia.state, { id: msg.conta, valor: msg.valor, data: msg.data })));
      }

      case "cronologia/contas/nova": {
        const c = msg.conta || {};
        const body = { descricao: String(c.descricao || "").slice(0, 120), valor: Number(c.valor), vencimento: String(c.vencimento || ""), repete: ["nao", "mensal", "anual", "meses"].includes(c.repete) ? c.repete : "nao" };
        // 1.219.0: o Outro do Repete: de N em N meses (1 ano são 12), que o GerencIA guarda assim
        if (body.repete === "meses") {
          body.cada = Number(c.cada);
          if (!(Number.isInteger(body.cada) && body.cada >= 2 && body.cada <= 120)) return this.error(id, "invalid_format", "A conta se repete de 2 a 120 meses");
        }
        if (c.categoria) body.categoria = String(c.categoria).slice(0, 60);
        // 1.231.0 (CR-R41): no último dia do mês ou no último dia útil, só com o GerencIA que diz que sabe
        if (["mensal", "meses"].includes(body.repete) && (gerencia.state.no_mes || []).includes(c.no_mes)) body.no_mes = c.no_mes;
        return this.result(id, await gerencia.act("nova", body));
      }

      // Agora › MemorIA: the sheet of now (and the next times), of the person of this screen, at the clock of their
      // phone (hora, dia: like the Agora of the MemorIA, also in another time zone); Configurações: fresh
      case "cronologia/memoria/agora": {
        // casa (1.89.0, the Tela cheia, the screen of the house): every block, like the Tela cheia of the MemorIA (no user, no person)
        const casa = msg.casa === true;
        const usuario = !casa && this.user.id && /^[A-Za-z0-9_-]{1,80}$/.test(this.user.id) ? this.user.id : "";
        const hora = typeof msg.hora === "string" ? msg.hora : "";
        const dia = typeof msg.dia === "string" ? msg.dia : "";
        // 1.98.0: the Tela cheia steps through the next sheets: 8 times ahead
        return this.result(id, await memoria.agora({ usuario, pessoa: casa ? "" : home.personOfUser(this.user.id, this.user.name) || "", hora, dia, proximos: casa ? 8 : 0 }, { fresh: !!msg.fresh }));
      }

      case "cronologia/score/reassign":
        home.reassign(String(msg.key || ""), String(msg.who || ""));
        return this.result(id);

      case "cronologia/score/extra":
        home.extraPoints(String(msg.who || ""), msg.points, msg.title);
        return this.result(id);

      case "cronologia/score/demerit":
        return this.result(id, home.demerit(String(msg.demerit || ""), String(msg.who || "")));

      case "cronologia/score/remove":
        home.removePoints(String(msg.key || ""));
        return this.result(id);

      case "cronologia/score/log":
        return this.result(id, home.scoreLog(msg.before, msg.limit, msg.from, msg.to));

      case "cronologia/score/restore":
        home.restorePoints(String(msg.key || ""));
        return this.result(id);

      case "cronologia/score/prizes":
        store.setPrizes(String(msg.period || ""), msg.shared, msg.per);
        home.changed();
        return this.result(id);

      case "cronologia/score/reward":
        store.setReward(String(msg.period || ""), msg.text);
        home.changed();
        return this.result(id);

      case "cronologia/score/delivered":
        store.setDelivered(String(msg.period || ""), !!msg.delivered);
        home.changed();
        return this.result(id);

      case "cronologia/todo/add": {
        if (!resolviaOn()) return this.error(id, "resolvia_off", "A integração com o ResolvIA está desligada em Mais › Configurações › Integrações.");
        const t = msg.task || {};
        const added = await todos.add(String(msg.entity_id || ""), { summary: t.summary, date: t.date, time: t.time, description: t.description });
        // the room and the equipment (InventarIA in the ResolvIA): the ResolvIA keeps them, by the task name
        const okId = (v) => v && /^[A-Za-z0-9_-]{1,64}$/.test(String(v));
        // several items (ResolvIA 2.31): the ResolvIA takes the room from them
        const equips = (Array.isArray(t.equips) ? t.equips : [t.equip]).filter(okId).map(String).slice(0, 10);
        // several rooms (without items): a list (ResolvIA 2.39.2)
        const rooms = [...new Set((Array.isArray(t.rooms) ? t.rooms : [t.room]).filter(okId).map(String))].slice(0, 40);
        // prazo: the deadline of a list without dates, kept by the ResolvIA (2.59.0+)
        if (rooms.length || equips.length || added.prazo) {
          const event_data = { entity_id: String(msg.entity_id || ""), tarefa: String(t.summary || "").trim(), origem: "CronologIA" };
          if (rooms.length) event_data.comodo = rooms.length === 1 ? rooms[0] : rooms;
          if (equips.length) event_data.equipamento = equips.length === 1 ? equips[0] : equips;
          if (added.prazo) event_data.prazo = added.prazo;
          await home.paraResolvia("resolvia_comodo", event_data);
        }
        return this.result(id);
      }

      // Mais › Configurações › Integrações › Trazer uma lista do ResolvIA: preview, then create the routines
      case "cronologia/todo/bring_preview":
        return this.result(id, home.bringPreview(String(msg.entity_id || "")));

      case "cronologia/todo/bring":
        if (!resolviaOn()) return this.error(id, "resolvia_off", "A integração com o ResolvIA está desligada em Mais › Configurações › Integrações.");
        return this.result(id, await home.bring({ entity_id: String(msg.entity_id || ""), calendar: String(msg.calendar || ""), uids: msg.uids, remove: msg.remove !== false }));

      case "cronologia/todo/set": {
        if (!resolviaOn()) return this.error(id, "resolvia_off", "A integração com o ResolvIA está desligada em Mais › Configurações › Integrações.");
        await todos.setDone(msg.entity_id, msg.uid, !!msg.done);
        const summary = todos.summaryOf(msg.entity_id, msg.uid);
        const points = todos.pointsOf(msg.entity_id, summary);
        const who = String(msg.who || home.personOfUser(this.user.id, this.user.name) || "");
        return this.result(id, points ? home.todoPoints(msg.entity_id, msg.uid, summary, points, !!msg.done, who) : null);
      }

      // ---- Dados: versions, backups in share/cronologia
      // the card «Os dados não abriram» of Agora, read: it goes away for the whole house
      case "cronologia/dados/entendi":
        store.arquivo.entendi();
        return this.result(id);

      case "cronologia/versions/list":
        return this.result(id, listVersions(store.versionsDir));

      case "cronologia/versions/restore": {
        // 1.128.0: the copy of before Começar do zero has the events: they come back to the calendars
        const raw = readVersion(store.versionsDir, String(msg.name || ""));
        return this.result(id, await trazerDados(raw, "antes-de-restaurar", `versão ${msg.name}`, anexosDaVersao(msg.name)));
      }

      // 1.221.0: o que o Restaurar deixou de fora por já estar no calendário em outro dia ou horário, e a pessoa quer também
      case "cronologia/data/bring":
        return this.result(id, await porTambem(msg.events));

      // 1.231.0: Dados › Apagados, os nomes do MemorIA
      case "cronologia/apagados/list":
        return this.result(id, apagados.lista());
      case "cronologia/apagados/voltar": {
        const para = String(msg.entity_id || "");
        if (para && !isCal(para)) return this.error(id, "invalid_format", "Não é um calendário");
        return this.result(id, await trazerDeVolta([].concat(msg.ids || []).map(String), para));
      }
      case "cronologia/copias/list":
        return this.result(id, copiasAntigas(home));
      case "cronologia/copias/tirar":
        return this.result(id, await semCopias([].concat(msg.keys || []).map(String)));

      // Começar do zero (1.128.0): the marks, the placar and the app's events in the calendars that are on here go (only
      // those with its mark, 1.176.16); the settings stay. The copy in Versões anteriores keeps them, and restoring brings them back.
      case "cronologia/data/reset":
        return this.result(id, await comecarDoZero());

      case "cronologia/backups/list":
        return this.result(id, backups.list());

      case "cronologia/backups/create":
        return this.result(id, await makeBackup());

      case "cronologia/backups/restore": {
        const raw = backups.read(String(msg.name || ""));
        return this.result(id, await trazerDados(raw, "antes-de-restaurar", `backup ${msg.name}`, anexosDoZip(backups.bytes(String(msg.name)))));
      }

      // the tests go to a person (on the phones tied to them in Home Assistant), never to a device picked here
      // 1.234.0: Lembrar alguém, na ficha: {key, para: "person.x"}
      case "cronologia/lembrar":
        if (typeof msg.key !== "string" || !msg.key) return this.error(id, "invalid_format", "Item inválido");
        return this.result(id, await lembrarDe(msg.key, String(msg.para || ""), home.personOfUser(this.user.id, this.user.name)));
      case "cronologia/lembrar/people":
        await home.loadPeople();
        return this.result(id, [...home.persons.values()].map((p) => ({ id: p.id, name: p.name, phone: home.celularesDe(p).length > 0, me: !!p.user_id && p.user_id === this.user.id })).sort((a, b) => a.name.localeCompare(b.name, "pt-BR")));

      case "cronologia/score/remind_test":
        await home.testScoreReminder(home.personOfUser(this.user.id, this.user.name));
        return this.result(id);
      case "cronologia/notify/test":
        return this.result(id, await home.testAlert(String(msg.person || "")));

      case "cronologia/registry":
        registryCache = null;
        return this.result(id, await registry());

      case "cronologia/ai/status":
        return this.result(id, await ai.status());

      // Conversa (the chat beside the microphone): one turn -> {reply, actions, provider}
      case "cronologia/ai/chat": {
        if (store.data.app.ai_off) return this.error(id, "ai_off", "A IA está desligada em Mais › Configurações › Integrações");
        return this.result(id, await ai.chat({ messages: msg.messages, context: msg.context }));
      }

      case "cronologia/voice/status":
        return this.result(id, await voice.status({ fresh: !!msg.fresh }));

      // Mais › Configurações › Integrações › Uso da IA
      // Mais › Configurações › Integrações › Memória da IA: uma memória só, da casa, de todos os apps (lib/memoria-ia.js)
      case "cronologia/memoria_ia/get":
      case "cronologia/memoria_ia/add":
      case "cronologia/memoria_ia/del":
        return this.result(id, memoriaIa.comando(type.split("/")[2], msg, "CronologIA", (this.user && this.user.name) || "", MEMORIA_ARQ));

      case "cronologia/ai/usage":
        return this.result(id, usage.summary());

      // 1.204.0: Informações médicas dos remédios (pela IA, guardadas por nome e quem toma)
      case "cronologia/med_info/list":
        return this.result(id, { items: store.allMedInfo() });

      case "cronologia/med_info/fetch": {
        if (store.data.app.ai_off) return this.error(id, "ai_off", "A IA está desligada em Mais › Configurações › Integrações");
        const quem = typeof msg.quem === "string" ? msg.quem.trim() : "";
        const people = store.data.app.people || {};
        const pk = quem ? Object.keys(people).find((n) => foldText(n) === foldText(quem)) : null;
        const pInfo = pk ? people[pk] : null;
        const ctx = cleanMedCtx({
          nome: msg.nome,
          quem,
          dose: msg.dose,
          horarios: msg.horarios,
          frequencia: msg.frequencia,
          perfil: msg.perfil || (pInfo && pInfo.perfil) || "",
          pet: msg.pet !== undefined ? !!msg.pet : !!(pInfo && pInfo.pet),
          observacoes: msg.observacoes,
        });
        const got = await ai.medInfo(ctx);
        const key = medKey(ctx.nome, ctx.quem);
        const saved = { ...got.info, nome: ctx.nome, quem: ctx.quem, perfil: ctx.perfil, em: new Date().toISOString() };
        if (msg.salvar !== false) store.setMedInfo(key, saved);
        return this.result(id, { key, info: saved, provider: got.provider });
      }

      case "cronologia/med_info/save": {
        const nome = typeof msg.nome === "string" ? msg.nome.trim() : "";
        const quem = typeof msg.quem === "string" ? msg.quem.trim() : "";
        const key = typeof msg.key === "string" && msg.key ? msg.key : medKey(nome, quem);
        const saved = store.setMedInfo(key, { ...(msg.info || {}), nome: nome || (msg.info && msg.info.nome) || "", quem: quem || (msg.info && msg.info.quem) || "", em: new Date().toISOString() });
        return this.result(id, { key, info: saved });
      }

      case "cronologia/med_info/delete": {
        const key = typeof msg.key === "string" && msg.key ? msg.key : medKey(msg.nome || "", msg.quem || "");
        return this.result(id, { ok: store.deleteMedInfo(key), key });
      }

      // 1.232.0 (CR-R03), «Quanto resta do remédio»: o que há em casa (sem tem, para de contar), o Comprei mais e a lista do EconomIA
      case "cronologia/estoque/save": {
        const [nome, quem] = [msg.nome, msg.quem].map((x) => (typeof x === "string" ? x.trim() : ""));
        const vazio = msg.tem == null || msg.tem === "";
        const e = store.setEstoque(medKey(nome, quem), vazio ? null : { nome, quem, tem: msg.tem, sai: msg.sai });
        home.changed();
        return this.result(id, { tem: e ? e.tem : null });
      }

      case "cronologia/estoque/soma": {
        // n menor que zero: o Desfazer do Comprei mais
        const n = numeroDe(Math.abs(Number(msg.n)), TEM_MAX, 0.01);
        if (n == null) return this.error(id, "invalid_format", "Escreva quantos você comprou, só o número.");
        const chave = medKey(msg.nome || "", msg.quem || "");
        if (!store.allEstoque()[chave]) return this.error(id, "not_found", "Esse remédio não está sendo contado. Preencha Tenho em casa.");
        if (msg.n < 0) store.tiraEstoque(chave, n);
        else store.somaEstoque(chave, n);
        home.changed();
        return this.result(id, { tem: store.allEstoque()[chave].tem });
      }

      // 1.238.0 (CR-N02): o lugar que o Google acha para o Local, para a pessoa conferir
      case "cronologia/sair/lugar": {
        const { lugar, endereco } = await home.sair.rotas.viagem(msg.local, { soLugar: true });
        return this.result(id, { lugar, endereco });
      }

      // 1.242.0 (FA-S02): a guia do eSocial do mês, paga (ou o Desfazer)
      case "cronologia/diarista/guia": {
        home.diarista.pagouGuia(String(msg.mes || ""), msg.paga !== false);
        return this.result(id);
      }

      case "cronologia/estoque/lista": {
        const nome = typeof msg.nome === "string" ? msg.nome.trim().slice(0, 120) : "";
        if (!((home.index && home.index.estoque) || []).some((e) => foldText(e.nome) === foldText(nome))) return this.error(id, "not_found", "Esse remédio não está sendo contado. Preencha Tenho em casa.");
        return this.result(id, await compras.muda(nome, msg.por !== false, msg.desfazer === true));
      }

      case "cronologia/voos/estado":
        return this.result(id, voos.estado());
      case "cronologia/voos/chave":
        return this.result(id, voos.salvarChave(msg.key));
      case "cronologia/voos/testar":
        return this.result(id, await voos.testar());
      case "cronologia/voos/adicionar": {
        const v = voos.adicionar({ codigo: msg.codigo, data: msg.data, nota: msg.nota });
        if (voos.chave() && voos._ativoNaJanela(v)) await voos.atualizarVoo(v.id, { forcar: true }).catch(() => {});
        return this.result(id, voos.estado());
      }
      case "cronologia/voos/remover":
        voos.remover(msg.voo_id || msg.codigo);
        return this.result(id, voos.estado());
      case "cronologia/voos/atualizar":
        if (msg.voo_id) await voos.atualizarVoo(String(msg.voo_id), { forcar: true });
        else await voos.atualizarTodos({ forcar: true });
        return this.result(id, voos.estado());

      case "cronologia/subscribe_calendars":
        this.watch(calWatchers, id);
        return this.result(id);

      case "cronologia/prefs/subscribe":
        this.watch(prefWatchers, id);
        return this.result(id);

      case "cronologia/prefs/set_calendar": {
        const prefs = store.setCalendar(msg.entity_id, msg.prefs);
        this.result(id, prefs);
        // 1.213.0: the color of a calendar is the one of its person (without a color chosen in Mais › Família)
        home.changed();
        return pushPrefs();
      }

      case "cronologia/prefs/set_app":
        return this.result(id, applyApp(msg.prefs));

      case "calendar/event/subscribe": {
        if (!isCal(msg.entity_id)) return this.error(id, "invalid_format", "Não é um calendário");
        checkRange(msg.start, msg.end);
        const sub = ha.subscribe(
          { type, entity_id: msg.entity_id, start: msg.start, end: msg.end },
          (ev) => this.event(id, ev),
          () => this.subs.delete(id),
        );
        this.subs.set(id, sub);
        await sub.ready;
        return this.result(id);
      }

      case "cronologia/events/list": {
        if (!isCal(msg.entity_id)) return this.error(id, "invalid_format", "Não é um calendário");
        checkRange(msg.start, msg.end);
        return this.result(id, { events: await fetchEvents(msg.entity_id, msg.start, msg.end) });
      }

      case "unsubscribe_events": {
        const sub = this.subs.get(msg.subscription);
        if (!sub) return this.error(id, "not_found", "Subscription not found.");
        sub.unsubscribe();
        this.subs.delete(msg.subscription);
        return this.result(id);
      }

      case "calendar/event/create":
        return this.result(id, await createEvent(msg.entity_id, msg.event, msg));

      case "calendar/event/update":
      case "calendar/event/delete":
        return this.result(id, await changeEvent(type, msg.entity_id, msg.uid, msg.event, msg));

      // 1.222.0: o uid de agora de um evento que a janela aberta ainda chama pelo de antes
      case "cronologia/event/atual": {
        if (!isCal(msg.entity_id) || typeof msg.uid !== "string") return this.error(id, "invalid_format", "Item inválido");
        const { cal, uid, rid } = await home.trocas.onde({ cal: msg.entity_id, uid: msg.uid, rid: typeof msg.recurrence_id === "string" ? msg.recurrence_id : "" });
        return this.result(id, { entity_id: cal, uid, recurrence_id: rid || null });
      }

      default:
        return this.error(id, "unknown_command", `Comando desconhecido: ${type}`);
    }
  }
}

// ------------------------------------------------------------------ Dados

const counts = () => ({ calendars: Object.keys(store.data.calendars).length, points: store.data.score.entries.length, checks: Object.keys(store.data.checks).length });

/** Everything changed at once (import, restore): every screen gets the new settings. */
function replaced(data, what) {
  log.info(`Dados do app trocados (${what})`);
  pushPrefs();
  publicarCorreria(); // a opção CorrerIA pode ter vindo no arquivo
  // 1.222.0: a semana que passou no arquivo fecha antes de abrir a de agora (sem aviso no celular)
  home.rollover(true).catch((err) => log.warn(`Placar: ${err.message}`));
  home.resetPeriod();
  home.changed();
}

// ------------------------------------------------------------------ HTTP

const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/cronologia.js": ["cronologia.js", "text/javascript; charset=utf-8"],
};

function allowed(req) {
  if (DEV) return true;
  const ip = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
  return INGRESS_IPS.has(ip);
}

const SEC_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Permissions-Policy": "geolocation=(), payment=(), usb=(), camera=(self), microphone=(self)",
  "Cross-Origin-Resource-Policy": "same-origin",
};
const HTML_CSP = csp("", { connect: "ws: wss:" });  // o WebSocket do app: o Safari não aceita o 'self' para ws/wss
const acceptsGzip = (req) => /\bgzip\b/i.test(String((req && req.headers && req.headers["accept-encoding"]) || ""));
const parseUrl = (u) => { try { return new URL(u || "/", "http://x"); } catch { return null; } };
const etagMatch = (req, etag) => String((req && req.headers && req.headers["if-none-match"]) || "").split(",").some((t) => t.trim().replace(/^W\//, "") === etag.replace(/^W\//, ""));
const gzipCache = new Map();
// o gzip fora do laço do Node: comprimir um arquivo grande da tela no Raspberry Pi parava todos os pedidos
const gzipAsync = (buf, opts = {}) => new Promise((ok, falhou) => zlib.gzip(buf, opts, (err, gz) => (err ? falhou(err) : ok(gz))));
// com a pilha: só a mensagem não diz de onde veio
process.on("unhandledRejection", (err) => log.warn(`Rejeição não tratada: ${err && err.stack ? err.stack : err}`));

function sendJson(res, status, obj) {
  // uma resposta só: com o gzip assíncrono, um 500 de um erro depois não passa na frente da resposta que já saiu
  if (res.headersSent || res.respondendo) return;
  res.respondendo = true;
  let body = Buffer.from(JSON.stringify(obj));
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Accept-Encoding", ...SEC_HEADERS };
  const enviar = (corpo, extra) => {
    if (res.writableEnded || res.destroyed) return;
    res.writeHead(status, { ...headers, ...extra, "Content-Length": corpo.length });
    res.end(corpo);
  };
  if (body.length < 1024 || !acceptsGzip(res.req)) return enviar(body);
  gzipAsync(body, { level: 1 }).then((gz) => enviar(gz, { "Content-Encoding": "gzip" }), () => enviar(body));
}

/**
 * POST /api/chat {messages, context, files: [{data (base64), mime, nome}]} -> {reply, actions, provider}: the Conversa with
 * the clip (1.84.0: Tirar foto, Escolher fotos, Escolher arquivo). Without files, the screen uses cronologia/ai/chat.
 */
function handleChat(req, res) {
  const chunks = [];
  let size = 0;
  let aborted = false;
  req.on("data", (c) => {
    size += c.length;
    if (aborted) {
      if (size > MAX_UPLOAD * 4) req.destroy();
      return;
    }
    if (size > MAX_UPLOAD) {
      aborted = true;
      chunks.length = 0;
      return;
    }
    chunks.push(c);
  });
  req.on("end", async () => {
    if (aborted) return sendJson(res, 413, { error: "Arquivo grande demais" });
    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch (e) {
      return sendJson(res, 400, { error: "JSON inválido" });
    }
    if (store.data.app.ai_off) return sendJson(res, 409, { error: "A IA está desligada em Mais › Configurações › Integrações", code: "ai_off" });
    try {
      sendJson(res, 200, await ai.chat({ messages: body.messages, context: body.context }, new Date(), body.files));
    } catch (err) {
      log.warn(`Conversa com arquivo falhou: ${err.message}`);
      const code = err.code || "failed";
      sendJson(res, code === "invalid_format" ? 400 : ["no_ai", "no_vision", "gone", "unavailable", "no_media"].includes(code) ? 409 : 502, { error: dizer(err), code });
    }
  });
}

/** POST /api/extract {text?, images?: [{data(base64), mime}]} -> {events, provider} */
function handleExtract(req, res) {
  const chunks = [];
  let size = 0;
  let aborted = false;
  req.on("data", (c) => {
    size += c.length;
    // too big: stop keeping it, but read to the end so the answer (413) reaches the browser
    // (closing mid-upload made it see a broken connection); far too big: close
    if (aborted) {
      if (size > MAX_UPLOAD * 4) req.destroy();
      return;
    }
    if (size > MAX_UPLOAD) {
      aborted = true;
      chunks.length = 0;
      return;
    }
    chunks.push(c);
  });
  req.on("end", async () => {
    if (aborted) return sendJson(res, 413, { error: "Arquivo grande demais" });
    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch (e) {
      return sendJson(res, 400, { error: "JSON inválido" });
    }
    if (store.data.app.ai_off) return sendJson(res, 409, { error: "A IA está desligada em Mais › Configurações › Integrações", code: "ai_off" });
    const started = Date.now();
    try {
      const out = await ai.extract({ text: body.text, images: body.images, tipo: body.tipo || undefined });
      const achou = out.events ? `${out.events.length} eventos` : `${out.item ? 1 : 0} ${body.tipo}`;
      log.info(`Leitura por IA via ${out.provider}: ${achou} em ${((Date.now() - started) / 1000).toFixed(1)}s`);
      sendJson(res, 200, out);
    } catch (err) {
      log.warn(`Leitura por IA falhou: ${err.message}`);
      const setup = ["no_ai", "no_vision", "gone", "unavailable", "no_media"].includes(err.code);
      sendJson(res, err.code === "bad_kind" ? 400 : setup ? 409 : 502, { error: dizer(err), code: err.code || "failed" });
    }
  });
}

// ------------------------------------------------------------------ Anexos (1.193.0)

/**
 * As séries de um item: a dele e, num remédio, as dos outros horários (cada horário é um evento: o mesmo nome e quem
 * toma, no mesmo calendário), para a receita aparecer em todos.
 */
function chavesDoItem(chave) {
  const cal = chave.split("|")[0];
  const daqui = new Map();
  for (const o of home.occurrences()) {
    if (o.cal === cal && o.k.kind === "remedio") daqui.set(`${o.cal}|${o.raw.uid || o.raw.summary}`, o);
  }
  const alvo = daqui.get(chave);
  if (!alvo) return [chave];
  const igual = (o) => foldText(o.raw.summary) === foldText(alvo.raw.summary) && foldText(o.k.who || "") === foldText(alvo.k.who || "");
  return [chave, ...[...daqui].filter(([c, o]) => c !== chave && igual(o)).map(([c]) => c)];
}

const semCaminho = (a) => ({ hash: a.hash, id: a.id, nome: a.nome, mime: a.mime, tamanho: a.tamanho, em: a.em, ...(a.rotulo ? { rotulo: a.rotulo } : {}), ...(a.dia ? { dia: a.dia } : {}) });

/** GET /api/anexos?chave=: os arquivos do item (sem o conteúdo), o estado do Gemini Notebook e a chave das receitas. */
function anexosDe(chave) {
  const nb = notebookEstado(SHARE_DIR);
  const entrada = path.join(SHARE_DIR, "cronologia", "notebook", "entrada");
  const anexos = chavesDoItem(chave)
    .flatMap((c) => arquivos.lista(c))
    .sort((a, b) => b.em.localeCompare(a.em))
    .map((a) => {
      const out = semCaminho(a);
      const slug = slugDe(a.hash, a.id);
      const u = nb.ultimo[`cronologia/${slug}`];
      if (fs.existsSync(path.join(entrada, `${slug}.${a.arquivo.split(".").pop()}`))) out.notebook = { estado: "na_fila" };
      else if (u && typeof u === "object") out.notebook = { estado: String(u.estado || ""), em: String(u.em || ""), ...(u.motivo ? { motivo: String(u.motivo).slice(0, 200) } : {}) };
      return out;
    });
  return { anexos, notebook: nb.conectado, receitas: store.data.app.notebook_receitas === true };
}

const isDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const mesmoInicio = (a, b) => (isDia(a) || isDia(b) ? String(a).slice(0, 10) === String(b).slice(0, 10) : Math.abs(Date.parse(a) - Date.parse(b)) < 60000);

/**
 * O item novo do formulário (os anexos escolhidos antes de salvar): o Home Assistant não devolve o uid do evento criado,
 * então ele é achado pelo calendário, o título e o início.
 */
async function acharChave(cal, titulo, inicio) {
  if (!isCal(cal) || !titulo || !inicio || Number.isNaN(Date.parse(inicio))) throw coded("invalid_format", "Item inválido.");
  const t = Date.parse(isDia(inicio) ? `${inicio}T12:00:00` : inicio);
  const de = new Date(t - 2 * 86400000).toISOString();
  const ate = new Date(t + 2 * 86400000).toISOString();
  for (let i = 0; i < 5; i++) {
    const evs = await home.fetchRange(cal, de, ate).catch(() => []);
    const e = evs.find((x) => x.summary === titulo && mesmoInicio(x.start, inicio) && x.uid);
    if (e) return `${cal}|${e.uid}`;
    await new Promise((r) => setTimeout(r, 300 * (i + 1)));
  }
  throw coded("not_found", "Não achei o item no calendário: abra-o e anexe de novo.");
}

home.agenda.achar = home.sair.achar = acharChave; // 1.235.0 (CR-N07)

/** A pasta de agora dos anexos que uma janela ainda aberta chama pela de antes (o item trocou de uid). */
function pastaDeAgora(hash) {
  const c = store.data.caminho.find((x) => hashDe(x.de) === hash);
  return c && !c.parte ? hashDe(home.trocas.chave(c.de)) : hash;
}

/** A faxina dos anexos: as séries de conta, manutenção e remédio dos calendários lidos (o último dia de cada uma). */
function varrerAnexos() {
  try {
    const vistas = {};
    for (const o of home.occurrences()) {
      if (!ROTULOS[o.k.kind]) continue;
      const c = `${o.cal}|${o.raw.uid || o.raw.summary}`;
      const dia = String(o.raw.start).slice(0, 10);
      if (!vistas[c] || vistas[c].dia < dia) vistas[c] = { dia, tipo: o.k.kind, titulo: o.raw.summary || "" };
    }
    const d = new Date(Date.now() - 190 * 86400000);
    const desde = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    // 1.221.0: e com as de longe lidas (a manutenção de 3 em 3 anos, feita, perdia os anexos em 30 dias)
    arquivos.varrer({ vistas, lidos: (cal) => home.leu(cal) && home.longe.sabe(cal), desde });
  } catch (err) {
    log.warn(`Anexos: a faxina falhou: ${err.message}`);
  }
}

function baixarAnexo(res, a, buf) {
  const ascii = a.nome.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "");
  res.writeHead(200, { ...SEC_HEADERS, "Content-Type": a.mime, "Content-Length": buf.length, "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(a.nome)}`, "Cache-Control": "no-store" });
  res.end(buf);
}

/**
 * /api/anexos (só pela tela, com o ingress): GET ?chave= a lista; POST ?chave= (ou ?cal=&titulo=&inicio=, o item novo)
 * &tipo=&rotulo=&dia=&titulo= com o arquivo no corpo; GET e DELETE /<hash>/<id>;
 * POST /<hash>/<id>/ler (a IA lê e devolve sugestões; nada muda sozinho) e /<hash>/<id>/notebook (a pasta de entrada).
 */
async function handleAnexos(req, res, url) {
  const m = url.pathname.match(/^\/api\/anexos(?:\/([a-f0-9]{16})\/([a-f0-9]{12})(?:\/(ler|notebook))?)?$/);
  if (!m) return sendJson(res, 404, { error: "Não encontrado" });
  const [, era, id, acao] = m;
  const hash = era && pastaDeAgora(era);
  const q = url.searchParams;
  const pedida = home.trocas.chave(q.get("chave") || "");
  try {
    if (!hash && req.method === "GET") return sendJson(res, 200, anexosDe(pedida));
    if (!hash && req.method === "POST") {
      let buf;
      try {
        buf = await readRaw(req, MAX_ANEXO);
      } catch (err) {
        return sendJson(res, err.code === "too_big" ? 413 : 400, { error: err.code === "too_big" ? "Arquivo grande demais: até 15 MB." : "Não recebi o arquivo.", code: err.code || "failed" });
      }
      const chave = pedida || (await acharChave(q.get("cal"), q.get("titulo"), q.get("inicio")));
      if (chavesDoItem(chave).flatMap((c) => arquivos.lista(c)).length >= MAX_POR_ITEM) throw coded("limit", `Até ${MAX_POR_ITEM} anexos por item: apague um antes.`);
      let nome = "";
      try {
        nome = decodeURIComponent(req.headers["x-file-name"] || "");
      } catch (e) {
        /* fica sem nome */
      }
      const tipo = String(q.get("tipo") || "");
      const a = arquivos.adicionar(chave, { tipo, rotulo: q.get("rotulo") || "", dia: q.get("dia") || "", titulo: q.get("titulo") || "", nome, buf });
      log.info(`Anexo guardado: ${tipo}${a.rotulo ? ` (${a.rotulo})` : ""}, ${Math.max(1, Math.round(a.tamanho / 1024))} KB`);
      return sendJson(res, 200, { anexo: semCaminho(a), chave });
    }
    if (hash && !acao && req.method === "GET") {
      const { a, buf } = arquivos.abrir(hash, id);
      return baixarAnexo(res, a, buf);
    }
    if (hash && !acao && req.method === "DELETE") {
      const a = arquivos.apagar(hash, id);
      log.info(`Anexo apagado${a.rotulo ? ` (${a.rotulo})` : ""}`);
      return sendJson(res, 200, { ok: true });
    }
    if (acao === "ler" && req.method === "POST") {
      if (store.data.app.ai_off) return sendJson(res, 409, { error: "A IA está desligada em Mais › Configurações › Integrações", code: "ai_off" });
      const { a, it, buf } = arquivos.abrir(hash, id);
      const out = await ai.extract({ images: [{ data: buf.toString("base64"), mime: a.mime }], tipo: it.tipo, kind: "anexo" });
      log.info(`Anexo lido por IA via ${out.provider}: ${out.item ? "sugestões" : "nada"} (${it.tipo})`);
      return sendJson(res, 200, { item: out.item, tipo: it.tipo, provider: out.provider || null });
    }
    if (acao === "notebook" && req.method === "POST") {
      if (!notebookEstado(SHARE_DIR).conectado) return sendJson(res, 409, { error: "O Gemini Notebook não está ligado no CorrerIA.", code: "notebook_off" });
      const { a, it, buf } = arquivos.abrir(hash, id);
      // a receita e a bula são dados de saúde: só com Opções › Anexos › Permitir mandar receitas ao Gemini Notebook
      if (it.tipo === "remedio" && store.data.app.notebook_receitas !== true) return sendJson(res, 403, { error: "Ligue em Opções › Anexos › Permitir mandar receitas ao Gemini Notebook.", code: "receitas_off" });
      const slug = deixarNoNotebook(SHARE_DIR, { hash, a, buf, titulo: `${it.titulo || KINDS[it.tipo].label} · ${a.nome}` });
      log.info(`Anexo deixado para o Gemini Notebook (${it.tipo})`);
      return sendJson(res, 200, { slug, notebook: { estado: "na_fila" } });
    }
    return sendJson(res, 405, { error: "Método não permitido" });
  } catch (err) {
    const setup = ["no_ai", "no_vision", "gone", "unavailable", "no_media"].includes(err.code);
    const st = { not_found: 404, too_big: 413, invalid_format: 400, limit: 400, bad_kind: 400 }[err.code] || (setup ? 409 : 502);
    if (st >= 500) log.warn(`Anexos: ${err.message}`);
    return sendJson(res, st, { error: dizer(err), code: err.code || "failed" });
  }
}

/** POST /api/voice (raw PCM, 16 kHz, 16-bit, mono) -> {text, engine}: Falar, through the speech-to-text of Home Assistant */
async function handleVoice(req, res) {
  // 1.192.0 (a revisão: «Sim, todos»): com o Usar IA desligado, nada vai para a fala para texto (como no MemorIA)
  if (store.data.app.ai_off) return sendJson(res, 409, { error: "A IA está desligada em Mais › Configurações › Integrações", code: "ai_off" });
  const started = Date.now();
  try {
    const pcm = await readRaw(req, MAX_VOICE_BYTES + 1024);
    const out = await voice.text(pcm);
    log.info(`Falar: ${(pcm.length / 32000).toFixed(1)}s de áudio, texto em ${((Date.now() - started) / 1000).toFixed(1)}s (${out.engine})`);
    sendJson(res, 200, out);
  } catch (err) {
    log.warn(`Falar: ${err.message}`);
    sendJson(res, err.code === "too_big" ? 413 : err.code === "no_stt" ? 409 : err.code === "invalid_format" || err.code === "not_understood" ? 422 : 502, { error: dizer(err), code: err.code || "failed" });
  }
}

/** GET /api/export/ics?calendars=a,b&start=ISO&end=ISO -> .ics file */
function download(res, body, type, name) {
  res.writeHead(200, { "Content-Type": type, "Content-Length": body.length, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store", ...SEC_HEADERS });
  res.end(body);
}

/** GET /api/export/json | csv | zip */
async function handleData(fmt, res) {
  const name = `cronologia-${fileStamp()}`;
  try {
    store.arquivo.conferir();
    await conectado(); // the file never comes without the events
    const { cals, fora, range } = await allEvents();
    if (fmt === "csv") return download(res, eventsCSV(cals), "text/csv; charset=utf-8", `${name}.csv`);
    const data = appData(store, VERSION, eventosDoApp(cals), fora);
    if (fmt === "json") return download(res, Buffer.from(JSON.stringify(data, null, 1)), "application/json; charset=utf-8", `${name}.json`);
    return download(res, backupZip(data, cals, VERSION, range, arquivos.paraZip(), fora), "application/zip", `${name}.zip`);
  } catch (err) {
    sendJson(res, 502, { error: dizer(err) });
  }
}

/** POST /api/import (body = the .zip or .json file, header x-file-name). */
async function handleImport(req, res) {
  // só quem administra; a pergunta vem antes de ler o arquivo, que é jogado fora enquanto chega
  const nao = await soQuemAdministra(req.headers["x-remote-user-id"] || (DEV && process.env.CRONOLOGIA_DEV_USER_ID) || "", "importar");
  if (nao) {
    req.resume();
    return sendJson(res, nao.status, { error: nao.message, code: nao.code });
  }
  const chunks = [];
  let size = 0;
  let aborted = false;
  req.on("data", (c) => {
    size += c.length;
    // too big: stop keeping it, but read to the end so the answer (413) reaches the browser
    // (closing mid-upload made it see a broken connection); far too big: close
    if (aborted) {
      if (size > MAX_UPLOAD * 4) req.destroy();
      return;
    }
    if (size > MAX_UPLOAD) {
      aborted = true;
      chunks.length = 0;
      return;
    }
    chunks.push(c);
  });
  req.on("end", async () => {
    if (aborted) return sendJson(res, 413, { error: "O arquivo passa de 30 MB, o máximo para importar." });
    let name = "";
    try {
      name = decodeURIComponent(req.headers["x-file-name"] || "");
    } catch (e) {
      /* keep empty */
    }
    try {
      const buf = Buffer.concat(chunks);
      const raw = parseImport(buf, name);
      sendJson(res, 200, await pedidoDaTela(() => trazerDados(raw, "antes-de-importar", `importado de ${name || "arquivo"}`, anexosDoZip(buf))));
    } catch (err) {
      log.warn(`Importação falhou: ${err.message}`);
      sendJson(res, 400, { error: dizer(err), code: err.code || "failed" });
    }
  });
}

/** 1.221.0: como as doses e as rotinas contam (o Agora, os gráficos e o Relatório): a tolerância da dose e os dias que não contam. */
const comoConta = () => ({ late: home.settings().atraso, ferias: cleanAway(store.data.app.away), feriados: store.data.app.feriados !== false });

/**
 * 1.194.0: fecha no histórico os dias que faltam (ontem; na primeira vez, os 90 de antes), pelos eventos e as marcações.
 * Roda sozinho (30 s depois de começar e a cada hora), nunca dentro de um pedido; um calendário que não respondeu deixa
 * para a próxima vez, para não contar como esquecido o que não foi lido. 1.221.0: ao fechar um dia, relê os que ainda têm
 * as marcações e acerta os já fechados (a rotina de anteontem marcada ontem).
 */
let fechando = null;
function fecharHistorico() {
  if (fechando) return fechando;
  fechando = (async () => {
    try {
      const hoje = ymdDe(new Date());
      const falta = historico.falta(hoje);
      const ids = [...calStates.keys()];
      if (!falta || !ids.length) return;
      const [desde, ate] = falta;
      const marcas = somaDias(hoje, 1 - DIAS_MARCAS);
      const inicio = new Date(`${marcas}T00:00:00`).toISOString();
      const fim = new Date(`${somaDias(ate, 1)}T00:00:00`).toISOString();
      const calendars = [];
      for (const id of ids) calendars.push({ entity_id: id, events: await fetchEvents(id, inicio, fim) });
      const dias = resumoDosDias({ calendars, checks: store.data.checks || {}, desde: marcas, ate, copias: (home.index || {}).copias, ...comoConta() });
      historico.fechar(dias, desde, ate);
      const acertados = historico.acertar(dias);
      log.info(`Histórico dos gráficos: ${desde === ate ? `o dia ${desde}` : `de ${desde} a ${ate}`} fechado${acertados ? `; dias acertados: ${acertados}` : ""}`);
    } catch (err) {
      log.warn(`Histórico dos gráficos: ${err.message} (tento de novo daqui a uma hora)`);
    } finally {
      fechando = null;
    }
  })();
  return fechando;
}

/**
 * 1.194.0: a ferramenta indicadores: o histórico dos 30 dias até ontem, o índice de agora e, com o placar, os pontos;
 * 1.195.0: os compromissos dos 7 dias, que a ferramenta lê na hora.
 */
function indicadoresAgora({ graficos = false, compromissos = null, semResposta = [], ano = 0 } = {}) {
  if (ano) return anoDaCasa({ h: historico.ler(), fora: new Set(Object.entries(store.data.calendars || {}).filter(([, p]) => p && p.hidden).map(([id]) => id)), ano });
  const hoje = ymdDe(new Date());
  const scoreOn = !!(store.data.app && store.data.app.score && store.data.app.score.enabled);
  const pontos = scoreOn ? cronologiaReportData({ score: store.data.score || null, scoreOn, startYmd: somaDias(hoje, -29), endYmd: hoje }) : null;
  return indicadores({ hoje, h: historico.ler(), ix: home.index || {}, pontos, comGraficos: graficos, compromissos, semResposta });
}

async function handleRelatorio(url, res, pdfMode) {
  try {
    // sem os dados guardados, os números não são verdade
    if (store.arquivo.naoAbriu) return sendJson(res, 502, { error: NAO_ABRIU });
    await ha.whenReady();
    const periodo = url.searchParams.get("periodo") || "30d";
    const inicio = url.searchParams.get("inicio") || "";
    const fim = url.searchParams.get("fim") || "";
    const calId = url.searchParams.get("cal") || "";
    const semana = store.data.app && store.data.app.week_start === 0 ? 0 : 1;
    const r = rangeFromKey(periodo, new Date(), { inicio, fim, semana });
    const prefs = store.data.calendars || {};
    const ids = [...calStates.keys()].filter((id) => {
      if (calId && id !== calId) return false;
      const p = prefs[id];
      return !(p && p.hidden);
    });
    const calendars = [];
    for (const id of ids) {
      const st = calStates.get(id);
      const p = prefs[id] || {};
      const name = p.name || (st && st.attributes && st.attributes.friendly_name) || id;
      let evs = null;
      try {
        evs = await fetchEvents(id, r.startIso, r.endIso);
      } catch (e) {
        log.warn(`Relatório: não li ${id}: ${e.message}`);
      }
      calendars.push({ entity_id: id, name, color: p.color || "", events: evs || [], semResposta: !evs });
    }
    // 1.221.0: nenhum calendário respondeu: o erro com o Tentar de novo, e não um relatório vazio
    if (calendars.length && calendars.every((c) => c.semResposta)) throw coded("ha_error", HA_FORA);
    const scoreOn = !!(store.data.app && store.data.app.score && store.data.app.score.enabled);
    const data = cronologiaReportData({
      calendars,
      checks: store.data.checks || {},
      score: store.data.score || null,
      scoreOn,
      startYmd: r.startYmd,
      endYmd: r.endYmd,
      dias: r.dias,
      calId,
      historico: historico.ler(),
      ix: home.index || null, // 1.195.0: as Rotinas atrasadas por cômodo, do índice de agora
      ...comoConta(),
      ocultos: Object.keys(prefs).filter((id) => prefs[id] && prefs[id].hidden),
      pessoas: (home.index && home.index.people) || [],
      semana,
    });
    if (!pdfMode) return sendJson(res, 200, { ...data, periodoLabel: r.label });
    // 1.219.0 (o dono: "tirar o de quem é do filtro de relatórios"): o PDF é da casa toda; só com o cal ele diz de qual
    const calLabel = calId ? (calendars[0] && calendars[0].name) || calId : "";
    const accent = url.searchParams.get("cor") || "#62B5FF";
    const { relatorio_ordem, relatorio_ocultos } = store.data.app; // 1.230.0: a Ordem dos cartões, a mesma da tela
    const body = cronologiaReportPdf(data, { periodLabel: r.label, calLabel, accent, cartoes: cartoesDoRelatorio(relatorio_ordem, relatorio_ocultos) });
    download(res, body, "application/pdf", `cronologia-relatorio-${r.startYmd}.pdf`);
  } catch (err) {
    sendJson(res, 500, { error: dizer(err) });
  }
}

/**
 * 1.236.0 (CR-N03): Levar para o médico, só pela tela: GET /api/folha-medica (quem tem remédio e as receitas dos Anexos de cada
 * um); /api/folha-medica.pdf?quem=&dias=&cor=, a folha. Um calendário que não responde não some calado: a tela e a folha dizem.
 */
async function handleFolha(url, res, pdf) {
  try {
    const de = daquiA(-FOLHA_DIAS);
    const cals = [...home.tracked.keys()].filter((id) => calStates.has(id));
    const lidos = await Promise.all(cals.map((id) => fetchEvents(id, de.toISOString(), daquiA(400).toISOString()).then((evs) => dosesDe(id, evs), () => null)));
    // o que não respondeu só faz falta se tem remédio nele
    const tem = new Set([...home.occurrences()].filter((o) => o.k.kind === "remedio").map((o) => o.cal));
    const fora = cals.filter((id, i) => !lidos[i] && (tem.has(id) || !home.leu(id))).map(nomeDoCal);
    const ocorrencias = lidos.flatMap((x) => x || []);
    if (fora.length && !ocorrencias.length) throw coded("ha_error", HA_FORA);
    if (!pdf) {
      const receitas = (itens) => itens.flatMap((c) => arquivos.lista(c)).filter((a) => a.rotulo === "receita").sort((a, b) => b.em.localeCompare(a.em)).map(semCaminho);
      return sendJson(res, 200, { pessoas: pessoasDaFolha({ ocorrencias, nomeDoCal }).map((p) => ({ nome: p.nome, receitas: receitas(p.itens) })), fora });
    }
    const q = url.searchParams;
    const folha = dadosDaFolha({ ocorrencias, checks: store.data.checks || {}, nomeDoCal, quem: String(q.get("quem") || "").slice(0, 60), dias: q.get("dias"), late: home.settings().atraso, lido: +de, repete: repeteTexto, fora });
    if (!folha.emUso.length && !folha.parou.length) return sendJson(res, 404, { error: "Nenhum remédio dessa pessoa no período." });
    download(res, folhaPdf(folha, { accent: q.get("cor") || "" }), "application/pdf", `remedios-${foldText(folha.quem).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pessoa"}-${folha.ate}.pdf`);
  } catch (err) {
    sendJson(res, 502, { error: dizer(err) });
  }
}

async function handleExport(url, res) {
  try {
    const ids = (url.searchParams.get("calendars") || "").split(",").filter(isCal);
    if (!ids.length) throw coded("invalid_format", "Escolha pelo menos um calendário");
    const start = url.searchParams.get("start");
    const end = url.searchParams.get("end");
    checkRange(start, end);
    // 1.221.0: o período diz quais eventos vão; o que se repete vai inteiro, com a regra (por isso a leitura é maior)
    const [a, b] = [Date.parse(start), Date.parse(end)];
    const [de, fim] = [new Date(Math.min(a, daquiA(0, -1))), new Date(Math.max(b, daquiA(400)))];
    const nele = (e) => msDe(e.start) < b && msDe(e.end) > a;
    const cals = [];
    for (const id of ids) {
      const events = await fetchEvents(id, de.toISOString(), fim.toISOString());
      const vao = new Set(events.filter(nele).map(donoDe));
      cals.push({ entity_id: id, name: nomeDoCal(id), series: seriesDe(events, { ate: ymdDe(new Date(fim - 1)) }).filter((e) => (e.rrule ? vao.has(donoDe(e)) : nele(e))) });
    }
    const body = Buffer.from(toICS(cals), "utf8");
    const t = new Date();
    const day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    res.writeHead(200, {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Length": body.length,
      "Content-Disposition": `attachment; filename="cronologia-${day}.ics"`,
      "Cache-Control": "no-store",
    });
    res.end(body);
    log.info(`Exportado .ics: ${cals.map((c) => `${c.entity_id} (${c.series.length})`).join(", ")}`);
  } catch (err) {
    sendJson(res, err.code === "invalid_format" ? 400 : 502, { error: dizer(err) });
  }
}

/**
 * GET /api/integracao/ferramentas -> {versao, instrucoes, ferramentas}; POST {nome, argumentos, pessoa, cliente} ->
 * {texto} (400 {erro}: what is valid; 404: an unknown tool). The CorrerIA comes through the network of the apps (not
 * through ingress), with the key of share/cronologia/correria.json; off or a wrong key: 401.
 */
async function handleTools(req, res) {
  if (!correria.authorized(req.headers)) return sendJson(res, 401, { erro: "Chave inválida ou CorrerIA desligado no CronologIA." });
  if (req.method === "GET") return sendJson(res, 200, { versao: VERSION, instrucoes: INSTRUCOES, ferramentas: ferramentas.listar() });
  if (req.method !== "POST") return sendJson(res, 405, { erro: "Use GET ou POST." });
  let body;
  try {
    body = JSON.parse((await readRaw(req, 22 * 1024 * 1024)).toString("utf8") || "{}"); // 1.110.0: with the file of ler_arquivo (up to 15 MB, in base64)
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("JSON inválido");
  } catch (err) {
    return sendJson(res, err.code === "too_big" ? 413 : 400, { erro: err.code === "too_big" ? "Pedido grande demais." : "JSON inválido." });
  }
  const nome = String(body.nome || "");
  try {
    const out = await ferramentas.chamar(nome, body.argumentos, {
      pessoa: body.pessoa,
      cliente: body.cliente,
      anexo: body.anexo && typeof body.anexo === "object" ? body.anexo : null,
      anexos: Array.isArray(body.anexos) ? body.anexos : null, // 1.171.0: all the photos of the message
    });
    if (nome !== "agora") correria.used(body.cliente, nome); // 1.126.0: the Agora of the CorrerIA asks every minute: not a use
    return sendJson(res, 200, { texto: out.texto });
  } catch (err) {
    if (err.status === 400 || err.status === 404) return sendJson(res, err.status, { erro: err.message });
    log.warn(`CorrerIA: ${nome} falhou: ${err.message}`);
    const frase = dizer(err);
    return sendJson(res, 500, { erro: frase === NAO_DEU ? frase : `Não deu certo: ${frase}` });
  }
}

const server = http.createServer((req, res) => {
  const safeAsync = (fn) => pedido(fn).catch((err) => { log.warn(`HTTP: ${err.message}`); if (!res.headersSent) sendJson(res, 500, { erro: "Erro interno." }); });
  // the CorrerIA reaches this app through the network of the apps, with its key (not through ingress)
  if (req.url && req.url.split("?")[0] === FERRAMENTAS_ROTA) return safeAsync(() => handleTools(req, res));
  if (!allowed(req)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  noteIngress(req);
  const url = parseUrl(req.url);
  if (!url) { res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Endereço inválido."); return; }
  if (url.pathname === "/api/extract" && req.method === "POST") return handleExtract(req, res);
  if (url.pathname === "/api/chat" && req.method === "POST") return handleChat(req, res);
  if (url.pathname === "/api/voice" && req.method === "POST") return handleVoice(req, res);
  if (url.pathname === "/api/export/ics" && req.method === "GET") return safeAsync(() => handleExport(url, res));
  if (url.pathname === "/api/relatorio" && req.method === "GET") return safeAsync(() => handleRelatorio(url, res, false));
  if (url.pathname === "/api/relatorio.pdf" && req.method === "GET") return safeAsync(() => handleRelatorio(url, res, true));
  if ((url.pathname === "/api/folha-medica" || url.pathname === "/api/folha-medica.pdf") && req.method === "GET") return safeAsync(() => handleFolha(url, res, url.pathname.endsWith(".pdf")));
  const exp = url.pathname.match(/^\/api\/export\/(json|csv|zip)$/);
  if (exp && req.method === "GET") return safeAsync(() => handleData(exp[1], res));
  if (url.pathname === "/api/import" && req.method === "POST") return handleImport(req, res);
  if (url.pathname === "/api/anexos" || url.pathname.startsWith("/api/anexos/")) return safeAsync(() => handleAnexos(req, res, url));
  const font = url.pathname.match(/^\/fonts\/([a-z0-9-]+\.woff2)$/);
  const file = font ? [`fonts/${font[1]}`, "font/woff2", true] : FILES[url.pathname];
  if (!file || (req.method !== "GET" && req.method !== "HEAD")) {
    res.writeHead(404).end("Not found");
    return;
  }
  const full = path.join(WWW, file[0]);
  fs.stat(full, (err, st) => {
    if (err) {
      res.writeHead(404).end("Not found");
      return;
    }
    const etag = `W/"${st.size.toString(16)}-${Math.trunc(st.mtimeMs).toString(16)}"`;
    const headers = {
      "Content-Type": file[1],
      "Cache-Control": file[2] ? "public, max-age=604800" : "no-cache",
      ETag: etag,
      Vary: "Accept-Encoding",
      ...SEC_HEADERS,
      ...(file[1].startsWith("text/html") ? { "Content-Security-Policy": HTML_CSP } : {}),
    };
    if (etagMatch(req, etag)) {
      res.writeHead(304, headers).end();
      return;
    }
    const zip = st.size >= 1024 && acceptsGzip(req) && /^(text\/|application\/javascript|image\/svg\+xml)/.test(file[1]);
    if (zip) {
      const key = `${st.size}-${st.mtimeMs}`;
      let hit = gzipCache.get(full);
      if (!hit || hit.key !== key) {
        // um pedido comprime; os que chegam junto esperam o mesmo resultado
        hit = { key, gz: fs.promises.readFile(full).then((buf) => gzipAsync(buf)) };
        hit.gz.catch(() => { if (gzipCache.get(full) === hit) gzipCache.delete(full); });
        gzipCache.set(full, hit);
      }
      hit.gz.then((gz) => {
        if (res.writableEnded || res.destroyed) return;
        res.writeHead(200, { ...headers, "Content-Encoding": "gzip", "Content-Length": gz.length });
        res.end(req.method === "HEAD" ? undefined : gz);
      }, () => { if (!res.headersSent) res.writeHead(404); res.end("Not found"); });
      return;
    }
    res.writeHead(200, { ...headers, "Content-Length": st.size });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(full).on("error", () => { if (!res.headersSent) res.writeHead(404); res.end(); }).pipe(res);
  });
});

server.on("upgrade", (req, socket, head) => {
  const url = parseUrl(req.url);
  if (!url || !allowed(req) || url.pathname !== "/ws") {
    socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
    return;
  }
  const ws = acceptUpgrade(req, socket, head);
  if (ws) new Session(ws, req.headers);
});

/**
 * Tells the other apps (ResolvIA) that the CronologIA runs here and how its
 * scoreboard is set up: share/cronologia/integracao.json. Rewritten when the
 * scoreboard or the people change, and every 15 minutes. No key: the points
 * come back as the cronologia_pontos event.
 */
let presenceLast = "";
let presenceAt = 0;
let presenceWarned = false;
/** A request through the ingress: its address in the browser (X-Ingress-Path), kept (600) and told to the other apps. */
function noteIngress(req) {
  const { tela, mudou } = lembrarTela(req.headers, TELA_FILE);
  if (!mudou) return;
  telaPath = tela;
  publishPresence();
  correriaSync();
}
function publishPresence() {
  const placar = home.placarInfo();
  const espelho = mirror.published();
  // resolvia: Mais › Configurações › Integrações › Tarefas do ResolvIA (false: the ResolvIA gives no points and shows why)
  const resolvia = resolviaOn();
  // donos_listas: whose each list was here (De quem é, before 1.53.0), so the ResolvIA takes it once; it is chosen there now
  const donos_listas = store.data.app.todo_owner || {};
  // tela (1.95.0): the address of this app in the browser (the CorrerIA opens the panel of the Tela cheia with ?painel=1)
  const tela = telaPath || null;
  // remedios (1.106.0): the medicines registered (name, dose, how many times), for the Reposição of the EconomIA
  const remedios = medsList(home.index && home.index.catalog);
  // recados (1.232.4): what the ResolvIA sends while this app is closed waits for it (lib/recados.js): there it shows the points longer
  // pessoas (1.213.0): every person and pet of Mais › Família with the color (a palette id, always filled), for the buttons
  // of the other apps, which find a person by the name
  const pessoas = home.pessoasComCor();
  const body = JSON.stringify({ placar, espelho, resolvia, donos_listas, tela, remedios, pessoas });
  if (body === presenceLast && Date.now() - presenceAt < 15 * 60 * 1000) return;
  try {
    const dir = path.join(SHARE_DIR, "cronologia");
    fs.mkdirSync(dir, { recursive: true });
    const tmp = path.join(dir, ".integracao.json.tmp");
    // espelho: the maintenance and routines taken to a ResolvIA list ({list: {uid: {pontos, tipo, cal, ev}}}; 1.183.0: cal and ev)
    // the start is the same in every app of the family (app, nome, versao, gravado_em); app is still the name here, for the
    // ResolvIA of before 2.55 (it checks it): the id ("cronologia") comes in a next version, the readers already take both
    fs.writeFileSync(tmp, JSON.stringify({ app: "CronologIA", nome: "CronologIA", versao: VERSION, gravado_em: new Date().toISOString(), resolvia, placar, espelho, donos_listas, tela, remedios, pessoas, recados: true }, null, 1));
    fs.renameSync(tmp, path.join(dir, "integracao.json"));
    presenceLast = body;
    presenceAt = Date.now();
    presenceWarned = false;
  } catch (err) {
    if (!presenceWarned) log.warn(`Não consegui gravar share/cronologia/integracao.json: ${err.message}`);
    presenceWarned = true;
  }
}
publishPresence();
setInterval(publishPresence, 30 * 1000);
// CorrerIA: the file of this start (the address may change after a restart); removed while off
publicarCorreria();
correriaLast = JSON.stringify([telaPath, novosAgora(), recursosAgora()]);
setInterval(() => correria.ensure(), 60 * 1000);
// Modo férias: a routine made during the days away, a restart, the end of the vacation (every 30 min; first once
// the events have been read)
setTimeout(() => awayCal.sync(), 90 * 1000);
setInterval(() => awayCal.sync(), 30 * 60 * 1000);
const voos = new Voos({ dir: DATA_DIR, log, notify: (t, m, tag) => home.notifyFlight(t, m, tag) });
ferramentas.voos = voos;
home.sair.voos = () => voos.listar();
setTimeout(() => voos.atualizarTodos({ soAtivos: true }).catch(() => {}), 120 * 1000);
setInterval(() => voos.atualizarTodos({ soAtivos: true }).catch(() => {}), 15 * 60 * 1000);
setTimeout(buscarFeriados, Number(process.env.CRONOLOGIA_FERIADOS_MS) || 20 * 1000); // o env: só nos testes
setInterval(buscarFeriados, 6 * 3600 * 1000);
setTimeout(fecharHistorico, Number(process.env.CRONOLOGIA_HISTORICO_MS) || 30 * 1000); // o env: só nos testes
setInterval(fecharHistorico, 3600 * 1000);
// 1.230.0: Criar backup sozinho, um minuto depois de abrir e de hora em hora (o env: só nos testes, a primeira vez e as outras)
const BACKUP_MS = DEV ? Number(process.env.CRONOLOGIA_BACKUP_MS) || 0 : 0;
setTimeout(backupSozinho, BACKUP_MS || 60 * 1000);
setInterval(backupSozinho, BACKUP_MS || 3600 * 1000);

// 1.231.0: os Apagados que fizeram 30 dias saem
apagados.limpa();
setInterval(() => apagados.limpa(), 3600 * 1000);

server.listen(PORT, () => log.info(`CronologIA ${VERSION} ouvindo na porta ${PORT}${DEV ? " (modo dev)" : ""}`));
home.start();
mirror.start();
gerencia.start(() => homeWatchers.size > 0);
odisseia.start();
ha.start();

const shutdown = () => {
  log.info("Encerrando…");
  store.flush();
  ha.stop();
  server.close();
  setTimeout(() => process.exit(0), 300);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
