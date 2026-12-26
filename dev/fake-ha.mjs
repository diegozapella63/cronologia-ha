// A small fake of Home Assistant for developing and testing CronologIA without
// a real Home Assistant: calendar entities (local, "Outlook", holidays, a
// read-only remote calendar), the calendar websocket commands (subscribe,
// create, update, delete, with simple recurrence), the REST events API, the
// entity registry, an AI Task, people with phones (notify.mobile_app_*), the
// event bus and the REST states API (sensors).
//   Test helpers: GET /dev/notifications, POST /dev/fire {event_type, data},
//   POST /dev/falhas {ws: [commands], rest: [calendars], longe: [calendars] (only the reads of over 500 days from now), como: {command: "cai" | "cai_depois" | "demora"}} (what fails from now
//   on; como, only the next one: Home Assistant goes away before doing it, after doing it, or does it and never answers. Away
//   until the next POST: the calendars stay), POST /dev/calendario {id} (one of the house that arrives later, with the
//   FAKE_NO_CALENDARS), POST /dev/renomeia {de, para} (a to-do list with another entity_id), GET /api/states/<entity>.
//   Variants for the tests (env): FAKE_NO_UPDATE=calendar.x (creates and deletes, no
//   update, like Google), FAKE_FEATURES=calendar.x=0,calendar.y=1 (supported_features),
//   FAKE_EXTRA_CALENDARS=1 (a CalDAV, a Google and a read-only Outlook calendar too),
//   FAKE_HA_TIME_ZONE (what get_config says), FAKE_FAIL=get_config,... (those websocket
//   commands fail), FAKE_FAIL_REST=calendar.x (its REST events answer 500),
//   FAKE_NO_CALENDARS=1 (a Home Assistant without any calendar).
//   TZ=America/Sao_Paulo node dev/fake-ha.mjs
//   (ws://127.0.0.1:8123/api/websocket and http://127.0.0.1:8123/api, token "dev")
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { acceptUpgrade } from "../cronologia/rootfs/app/lib/ws.js";
import { TIPOS } from "../cronologia/rootfs/app/lib/ai.js";
import { createCalendars, createTodos } from "../frontend/preview/fake-calendars.js";

const PORT = Number(process.env.FAKE_HA_PORT || 8123);
const TOKEN = process.env.FAKE_HA_TOKEN || "dev";
const MEDIA_DIR = process.env.FAKE_MEDIA_DIR || process.env.MEDIA_DIR || "./.data/media";
const WITH_AI = process.env.FAKE_HA_NO_AI !== "1";
const FAILS = new Set((process.env.FAKE_FAIL || "").split(",").filter(Boolean));
const FAILS_REST = new Set((process.env.FAKE_FAIL_REST || "").split(",").filter(Boolean));
const LONGE = new Set();
const COMO = new Map();
let fora = false;

const model = createCalendars();
// FAKE_EXTRA_CALENDARS=1: the integrations that allow less (CalDAV creates only; Google creates and
// deletes; MS365 without its edit option only reads), each with a plain and a repeating event
if (process.env.FAKE_EXTRA_CALENDARS === "1") {
  let seq = 1;
  const at = (off, h, m = 0) => {
    const d = new Date();
    d.setHours(h, m, 0, 0);
    d.setDate(d.getDate() + off);
    return d.getTime();
  };
  const mk = (summary, start, end, extra = {}) => ({ uid: `extra-${seq++}`, summary, start, end, allDay: false, rrule: null, exdates: new Set(), description: "", location: "", ...extra });
  model.calendars["calendar.nextcloud"] = { name: "Nextcloud", platform: "caldav", features: 1, events: [mk("Reunião do condomínio", at(0, 20), at(0, 21), { location: "Salão de festas" }), mk("Coral", at(-7, 18), at(-7, 19), { rrule: "FREQ=WEEKLY" })] };
  model.calendars["calendar.familia"] = { name: "Família", platform: "google", features: 3, events: [mk("Consulta do Theo", at(0, 16), at(0, 17), { description: "Levar a carteirinha" }), mk("Natação", at(-14, 7), at(-14, 8), { rrule: "FREQ=WEEKLY" })] };
  model.calendars["calendar.outlook_leitura"] = { name: "Outlook da empresa", platform: "ms365_calendar", features: 0, events: [mk("Treinamento de vendas", at(0, 14), at(0, 15, 30)), mk("Comitê", at(-7, 11), at(-7, 12), { rrule: "FREQ=WEEKLY" })] };
}
const daCasa = { ...model.calendars }; // POST /dev/calendario {id}: um que chega depois
if (process.env.FAKE_NO_CALENDARS === "1") for (const id of Object.keys(model.calendars)) delete model.calendars[id];
// FAKE_NO_UPDATE=calendar.casa: that calendar creates and deletes but can't change events (like Google)
for (const id of (process.env.FAKE_NO_UPDATE || "").split(",").filter(Boolean)) if (model.calendars[id]) model.calendars[id].features = 3;
// FAKE_FEATURES=calendar.trabalho=0: what each calendar allows (1 create, 2 delete, 4 update)
for (const pair of (process.env.FAKE_FEATURES || "").split(",").filter(Boolean)) {
  const [id, n] = pair.split("=");
  if (model.calendars[id]) model.calendars[id].features = Number(n) || 0;
}
const todos = createTodos();
const notifications = [];
const restStates = new Map();
const PERSONS = [
  // Davi's phone, as in a real house: the tracker has its own id (meu_celular), the service of the app is named
  // after the device (Pixel 8); and a tracker of the router, which is no phone
  { entity_id: "person.davi", state: "home", attributes: { friendly_name: "Davi", user_id: "u-davi", device_trackers: ["device_tracker.meu_celular", "device_tracker.note_davi"] } },
  { entity_id: "person.aurora", state: "home", attributes: { friendly_name: "Aurora", user_id: "u-aurora", device_trackers: ["device_tracker.galaxy_s23"] } },
];
// 1.237.0 (CR-N04): a previsão do tempo (FAKE_TEMPO=1): por 4 dias, seco e 27° até as 15h, chuva e 22° das 16h em diante; 8 dias por dia.
// GET /dev/inmet: a lista do INMET, com um Perigo e um Grande Perigo no Norte Catarinense e um Perigo Potencial, que não aparece
const TEMPO = process.env.FAKE_TEMPO === "1";
const previsao = (type) => {
  const d0 = new Date().setHours(0, 0, 0, 0);
  if (type === "daily") return Array.from({ length: 8 }, (_, i) => ({ datetime: new Date(d0 + (i * 24 + 12) * 3600000).toISOString(), condition: "rainy", temperature: 27.4, templow: 18.6, precipitation_probability: 80, precipitation: 12 }));
  return Array.from({ length: 96 }, (_, i) => new Date(d0 + i * 3600000)).map((d) => ({ datetime: d.toISOString(), condition: d.getHours() < 16 ? "partlycloudy" : "rainy", temperature: d.getHours() < 16 ? 27 : 22, precipitation_probability: d.getHours() < 16 ? 10 : 75 }));
};
const doInmet = () => {
  const br = (ms) => new Date(ms - 3 * 3600000).toISOString().slice(0, 19).replace("T", " ") + ".0";
  const linha = (th, td) => `<tr><th align="left">${th}</th><td>${td}</td></tr>`;
  const item = (id, evento, grau, de, ate, texto, area) => `<item><title>Aviso de ${evento}. Severidade Grau: ${grau}</title><link>https://apiprevmet3.inmet.gov.br/avisos/rss/${id}</link><description><![CDATA[<table>${linha("Status", "Alert")}${linha("Evento", evento)}${linha("Severidade", grau)}${linha("Início", br(de))}${linha("Fim", br(ate))}${linha("Descrição", `INMET publica aviso iniciando em: 01/01/2027 00:00. ${texto}`)}${linha("Área", `Aviso para as Áreas: ${area}`)}</table>]]></description></item>`;
  const [n, h] = [Date.now(), 3600000];
  return `<?xml version="1.0"?><rss version="2.0"><channel><title>Avisos</title>${item(101, "Tempestade", "Perigo", n - h, n + 5 * h, "Chuva entre 30 e 60 mm/h, ventos intensos (60-100 km/h), e queda de granizo. Risco de corte de energia elétrica, queda de árvores e de alagamentos.", "Vale do Itajaí, Norte Catarinense")}${item(102, "Baixa Umidade", "Perigo Potencial", n - h, n + 5 * h, "Umidade baixa.", "Norte Catarinense")}${item(103, "Acumulado de Chuva", "Grande Perigo", n + h, n + 30 * h, "Chuva superior a 60 mm/h ou acima de 100 mm/dia. Grande risco de alagamentos e transbordamentos de rios.", "Norte Catarinense")}</channel></rss>`;
};
// 1.232.0 (CR-R49): a integração Google Health (FAKE_SONO=1): um aparelho por conta do Google. A de Davi mede tudo; a de Aurora, só
// as horas. As noites acabaram hoje (de madrugada, há 1 minuto). POST /dev/sono {entity_id, state}: um sensor que mudou
const SONO = new Map();
const SONO_ENTS = [];
const SONO_DEVS = [];
if (process.env.FAKE_SONO === "1") {
  const hoje = (h, m) => new Date().setHours(h, m, 0, 0);
  const conta = (id, nome, acordou, noCama, sensores) => {
    SONO_DEVS.push({ id, name: nome, name_by_user: null, identifiers: [["google_health", id]] });
    const fim = Math.max(hoje(0, 1), Math.min(acordou, Date.now() - 60000));
    const todos = { sleep_start_time: [new Date(fim - noCama * 60000).toISOString()], sleep_end_time: [new Date(fim).toISOString()], ...sensores };
    for (const [tk, [state, unidade]] of Object.entries(todos)) {
      const ei = `sensor.${id}_${tk}`;
      SONO_ENTS.push({ ei, pl: "google_health", di: id, tk });
      SONO.set(ei, { entity_id: ei, state: String(state), attributes: unidade ? { unit_of_measurement: unidade } : { device_class: "timestamp" } });
    }
  };
  conta("dev_sono_davi", "Pulseira Davi", hoje(6, 45), 455, {
    sleep_asleep: [7.3333, "h"], sleep_deep: [70, "min"], sleep_light: [260, "min"], sleep_rem: [110, "min"], sleep_awake: [15, "min"], sleep_in_bed: [455, "min"],
    resting_heart_rate: [58, "bpm"], heart_rate_variability: [42.5, "ms"], oxygen_saturation: [96, "%"], respiratory_rate: ["unavailable", "br/min"],
  });
  conta("dev_sono_aurora", "Relógio da Aurora", hoje(7, 10), 505, { sleep_asleep: ["unknown", "min"], sleep_awake: [25, "min"] });
}
const NOTIFY = ["mobile_app_pixel_8", "mobile_app_galaxy_s23", "mobile_app_note_davi", "persistent_notification"];

function fire(eventType, data) {
  for (const c of conns) for (const [sid, sub] of c.subs) if (sub.type === "bus" && (!sub.event_type || sub.event_type === eventType)) c.event(sid, { event_type: eventType, data, origin: "LOCAL", time_fired: new Date().toISOString() });
}

function fail(code, message) {
  const e = new Error(message);
  e.code = code;
  throw e;
}

// ------------------------------------------------------------------ websocket

const conns = new Set();
/** The id of a to-do list in the registry: the one of when it was made, whatever its entity_id is now. */
const idNoRegistro = (id) => (todos.lists[id].reg ||= `reg_${id.slice(5)}`);

function changed(id) {
  for (const c of conns) {
    for (const [sid, sub] of c.subs) {
      if (sub.type === "events" && sub.entity_id === id) c.event(sid, { events: model.occurrences(id, sub.from, sub.to) });
      if (sub.type === "state") c.event(sid, { event_type: "state_changed", data: { entity_id: id, new_state: model.stateOf(id) } });
    }
  }
}

function todoChanged(id) {
  for (const c of conns) {
    for (const [sid, sub] of c.subs) {
      if (sub.type === "todo" && sub.entity_id === id) c.event(sid, { items: todos.items(id) });
      if (sub.type === "state") c.event(sid, { event_type: "state_changed", data: { entity_id: id, new_state: todos.stateOf(id) } });
    }
  }
}

// Pretend AI: checks the attachments exist where Home Assistant would look for them.
function fakeAI(msg) {
  if (!WITH_AI) fail("not_found", "Service not found");
  if (!msg.return_response) fail("service_validation_error", "return_response required");
  const d = msg.service_data || {};
  // Conversa: answers the last thing the person said; "marca X dia AAAA-MM-DD às HH:MM", "fiz X" and
  // "tomei X" become actions; "o que tem hoje" lists the agenda it got
  if (/: [Cc]onversa por chat$/.test(d.task_name || "") && d.structure && d.structure.resposta) {
    // the clip of the Conversa: the files must be where Home Assistant looks for them
    const sent = (d.attachments || []).map((a) => {
      const p = path.join(MEDIA_DIR, String(a.media_content_id || "").replace("media-source://media_source/local/", ""));
      if (!fs.existsSync(p)) fail("service_validation_error", `attachment not found: ${p}`);
      return { path: p, bytes: fs.statSync(p).size, type: a.media_content_type };
    });
    if (sent.length) {
      console.log("fake AI chat", JSON.stringify({ entity_id: d.entity_id, files: sent }));
      return { context: { id: "ctx" }, response: { conversation_id: "c1", data: { resposta: `Li ${sent.length === 1 ? "o arquivo" : `os ${sent.length} arquivos`} (${sent.map((f) => f.type).join(", ")}).`, acoes: [] } } };
    }
    const ins = d.instructions || "";
    const last = (ins.match(/Pessoa: (.*)$/) || [])[1] || "";
    console.log("fake AI chat", JSON.stringify({ entity_id: d.entity_id, last }));
    if (process.env.FAKE_AI_CHAT_FAIL) fail("home_assistant_error", "IA fora do ar");
    let m;
    const acoes = [];
    let resposta;
    if ((m = /marca (.+?) dia (\d{4}-\d{2}-\d{2})(?: às (\d{2}:\d{2}))?$/i.exec(last))) {
      acoes.push(`evento | ${m[1]} | ${m[2]} | ${m[3] || ""} |`);
      resposta = `Posso marcar ${m[1]} em ${m[2]}.`;
    } else if ((m = /^fiz (.+)$/i.exec(last))) {
      acoes.push(`feito | ${m[1]}`);
      resposta = `Posso marcar ${m[1]} como feita.`;
    } else if ((m = /^tomei (.+)$/i.exec(last))) {
      acoes.push(`tomei | ${m[1]} |`);
      resposta = `Posso marcar ${m[1]} como tomado.`;
    } else if (/hoje/i.test(last)) {
      // the routines: the lines right under their title, until the next section
      const after = (ins.split("Rotinas da casa de hoje:")[1] || "").split("\n").slice(1);
      const block = [];
      for (const r of after) {
        if (!/^\s+- /.test(r)) break;
        block.push(r.replace(/^\s+- /, "").replace(/( às | \(|, |: ).*$/, ""));
      }
      resposta = block.length ? `Hoje: ${block.slice(0, 3).join(", ")}.` : "Nada hoje.";
    } else {
      const tela = (ins.match(/A pessoa está na tela: (.*)\./) || [])[1] || "?";
      resposta = `Resposta de teste para "${last}" (tela: ${tela}).`;
    }
    return { context: { id: "ctx" }, response: { conversation_id: "c1", data: { resposta, acoes } } };
  }
  const files = (d.attachments || []).map((a) => {
    const prefix = "media-source://media_source/local/";
    if (!a.media_content_id.startsWith(prefix)) fail("service_validation_error", "bad media id");
    const p = path.join(MEDIA_DIR, a.media_content_id.slice(prefix.length));
    if (!fs.existsSync(p)) fail("service_validation_error", `attachment not found: ${p}`);
    return { path: p, bytes: fs.statSync(p).size };
  });
  if (files.length && d.entity_id === "ai_task.ollama_ai_task") fail("home_assistant_error", "This entity does not support attachments");
  console.log("fake AI call", JSON.stringify({ entity_id: d.entity_id, files }));
  const text = ((d.instructions || "").split('"""')[1] || "").trim();
  // 1.168.0: o Trazer de mensagem ou foto do Novo de um tipo: um item só. 1.209.1: o task_name é o nome do Uso da IA, sem o
  // tipo; o tipo sai das instruções (itemInstructions: «encontre <o nome do tipo> para colocar no app»)
  const tipo = Object.keys(TIPOS).find((k) => (d.instructions || "").includes(`encontre ${TIPOS[k].nome} para colocar no app`));
  if (tipo) {
    const item = model.aiItem({ tipo, text });
    // 1.193.0 (os Anexos): a foto ou o PDF de uma nota traz o número de série e o IMEI (o servidor tira) e a garantia;
    // o da receita, a validade
    const daqui = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    if (item && files.length && tipo === "manutencao") Object.assign(item, { notes: `${item.notes}, série: SN4821377 IMEI 356938035643809`, warranty_until: daqui(365) });
    if (item && files.length && tipo === "remedio") item.valid_until = daqui(60);
    return { context: { id: "ctx" }, response: { conversation_id: "c1", data: JSON.stringify({ item }) } };
  }
  const events = model.aiEvents({ photos: files.length > 0, text });
  // No "structure": Home Assistant gives back the text, here with a code fence like real models do.
  return { context: { id: "ctx" }, response: { conversation_id: "c1", data: "```json\n" + JSON.stringify({ events }) + "\n```" } };
}

// Like Home Assistant's WEBSOCKET_EVENT_SCHEMA: writing takes dtstart/dtend (reading gives start/end).
const EVENT_KEYS = ["dtstart", "dtend", "summary", "description", "location", "rrule"];
function fromHAEvent(ev) {
  for (const k of Object.keys(ev || {})) {
    if (!EVENT_KEYS.includes(k)) fail("invalid_format", `extra keys not allowed @ data['event']['${k}']${k === "end" ? ". Got not a valid option, did you mean 'dtend'?" : ""}`);
  }
  if (!ev.dtstart || !ev.dtend || !ev.summary) fail("invalid_format", "required key not provided @ data['event']");
  const { dtstart, dtend, ...rest } = ev;
  return { ...rest, start: dtstart, end: dtend };
}

class Conn {
  constructor(ws) {
    this.ws = ws;
    this.auth = false;
    this.subs = new Map();
    ws.on("message", (t) => this.onMessage(JSON.parse(t)));
    ws.on("close", () => conns.delete(this));
    this.send({ type: "auth_required", ha_version: "2026.10.2" });
  }
  send(o) {
    this.ws.send(JSON.stringify(o));
  }
  event(id, event) {
    this.send({ id, type: "event", event });
  }
  onMessage(msg) {
    if (!this.auth) {
      if (msg.type === "auth" && msg.access_token === TOKEN) {
        this.auth = true;
        conns.add(this);
        return this.send({ type: "auth_ok", ha_version: "2026.10.2" });
      }
      this.send({ type: "auth_invalid", message: "Invalid access token" });
      return this.ws.close();
    }
    const como = COMO.get(msg.type);
    COMO.delete(msg.type);
    const cai = () => {
      console.log("fake Home Assistant away", msg.type);
      fora = true;
      for (const c of conns) c.ws.close();
      conns.clear();
    };
    const ok = (result = null) => (como === "cai_depois" ? cai() : como !== "demora" && this.send({ id: msg.id, type: "result", success: true, result }));
    if (como === "cai") return cai();
    try {
      if (FAILS.has(msg.type)) fail("home_assistant_error", `${msg.type} failed (FAKE_FAIL)`);
      switch (msg.type) {
        case "ping":
          return this.send({ id: msg.id, type: "pong" });
        // quem administra (lib/administra.js): o Davi e a Ana; o Beto, não
        case "config/auth/list":
          return ok([
            { id: "u-ana", name: "Ana", is_owner: true, group_ids: ["system-admin"] },
            { id: "u-davi", name: "Davi", is_owner: false, group_ids: ["system-admin"] },
            { id: "u-beto", name: "Beto", is_owner: false, group_ids: ["system-users"] },
          ]);
        case "get_states":
          return ok([
            ...model.ids().map(model.stateOf),
            { entity_id: "light.sala", state: "on", attributes: {} },
            ...PERSONS,
            ...SONO.values(),
            ...(TEMPO ? [{ entity_id: "weather.casa", state: "partlycloudy", attributes: { friendly_name: "Casa", temperature: 26, supported_features: 3 } }] : []),
            ...todos.ids().map(todos.stateOf),
            // Falar: the speech-to-text engines (Home Assistant Cloud, and a local Whisper that names Portuguese "pt")
            ...(process.env.FAKE_NO_STT
              ? []
              : [
                  { entity_id: "stt.home_assistant_cloud", state: "unknown", attributes: { friendly_name: "Home Assistant Cloud" } },
                  { entity_id: "stt.faster_whisper", state: "unknown", attributes: { friendly_name: "faster-whisper" } },
                ]),
            ...(WITH_AI
              ? [
                  { entity_id: "ai_task.google_ai_task", state: "unknown", attributes: { friendly_name: "Google AI Task", supported_features: 3 } },
                  { entity_id: "ai_task.ollama_ai_task", state: "unknown", attributes: { friendly_name: "Ollama AI Task", supported_features: 1 } },
                ]
              : []),
          ]);
        // Falar: the Assist pipelines (FAKE_NO_STT=1: none, like a Home Assistant without voice)
        case "assist_pipeline/pipeline/list":
          return ok(process.env.FAKE_NO_STT ? { pipelines: [], preferred_pipeline: null } : { pipelines: [{ id: "p1", name: "Home Assistant", language: "pt", stt_engine: "stt.home_assistant_cloud", stt_language: "pt-BR" }], preferred_pipeline: "p1" });
        case "ai_task/preferences/get":
          return ok({ gen_data_entity_id: WITH_AI ? "ai_task.google_ai_task" : null });
        case "get_config":
          return ok({ time_zone: process.env.FAKE_HA_TIME_ZONE || process.env.TZ || "America/Sao_Paulo", version: "2026.10.2" });
        case "config/entity_registry/list_for_display":
          return ok({
            entity_categories: {},
            entities: [...model.registry(), ...SONO_ENTS, { ei: "light.sala", pl: "hue" }, { ei: "device_tracker.meu_celular", pl: "mobile_app", di: "dev_phone_davi" }, { ei: "device_tracker.note_davi", pl: "nmap_tracker", di: "dev_note_davi" }],
          });
        case "config/entity_registry/get_entries":
          return ok(Object.fromEntries(msg.entity_ids.map((id) => [id, todos.lists[id] ? { id: idNoRegistro(id), entity_id: id, platform: "local_todo" } : null])));
        case "config/device_registry/list":
          return ok([
            ...model.devices,
            ...SONO_DEVS,
            { id: "dev_phone_davi", name: "Pixel 8", name_by_user: "Celular Davi", identifiers: [["mobile_app", "a1b2c3"]] },
            // the router's tracker: no phone even with a mobile app named like it
            { id: "dev_note_davi", name: "note_davi", name_by_user: null, identifiers: [["mac", "02:00:00:00:00:01"]] },
          ]);
        case "subscribe_events":
          this.subs.set(msg.id, !msg.event_type || msg.event_type === "state_changed" ? { type: "state" } : { type: "bus", event_type: msg.event_type });
          return ok();
        case "todo/item/subscribe": {
          if (process.env.FAKE_HA_OLD === "1") fail("unknown_command", "Unknown command.");
          const items = todos.items(msg.entity_id);
          this.subs.set(msg.id, { type: "todo", entity_id: msg.entity_id });
          ok();
          return this.event(msg.id, { items });
        }
        case "todo/item/list":
          return ok({ items: todos.items(msg.entity_id) });
        case "get_services":
          return ok({ notify: Object.fromEntries(NOTIFY.map((n) => [n, { fields: {} }])), light: { turn_on: {} } });
        case "unsubscribe_events":
          if (!this.subs.delete(msg.subscription)) fail("not_found", "Subscription not found.");
          return ok();
        case "calendar/event/subscribe": {
          if (process.env.FAKE_HA_OLD === "1") fail("unknown_command", "Unknown command.");
          const from = Date.parse(msg.start);
          const to = Date.parse(msg.end);
          if (!(to > from)) fail("invalid_format", "Start must be before end");
          const events = model.occurrences(msg.entity_id, from, to);
          this.subs.set(msg.id, { type: "events", entity_id: msg.entity_id, from, to });
          ok();
          return this.event(msg.id, { events });
        }
        case "calendar/event/create": {
          model.create(msg.entity_id, fromHAEvent(msg.event));
          console.log("event created", msg.entity_id, JSON.stringify(msg.event));
          ok();
          return changed(msg.entity_id);
        }
        case "calendar/event/update": {
          model.update(msg.entity_id, { ...msg, event: fromHAEvent(msg.event) });
          console.log("event updated", msg.entity_id, msg.uid, msg.recurrence_id || "", msg.recurrence_range || "");
          ok();
          return changed(msg.entity_id);
        }
        case "calendar/event/delete": {
          model.remove(msg.entity_id, msg);
          console.log("event deleted", msg.entity_id, msg.uid, msg.recurrence_id || "", msg.recurrence_range || "");
          ok();
          return changed(msg.entity_id);
        }
        case "call_service":
          if (msg.domain === "ai_task") return ok(fakeAI(msg));
          if (msg.domain === "todo") {
            const ids = [].concat((msg.target && msg.target.entity_id) || []);
            if (!["update_item", "add_item", "remove_item"].includes(msg.service) || !ids.length) fail("not_found", "Service not found");
            for (const id of ids) ({ add_item: todos.add, update_item: todos.update, remove_item: todos.remove })[msg.service](id, msg.service_data || {});
            console.log("todo updated", ids.join(","), JSON.stringify(msg.service_data));
            ok({ context: { id: "ctx" } });
            return ids.forEach(todoChanged);
          }
          if (msg.domain === "weather" && TEMPO && msg.return_response) return ok({ context: { id: "ctx" }, response: { "weather.casa": { forecast: previsao(msg.service_data.type) } } });
          if (msg.domain === "notify") {
            if (!NOTIFY.includes(msg.service)) fail("not_found", `Service notify.${msg.service} not found`);
            notifications.push({ service: msg.service, ...msg.service_data, at: new Date().toISOString() });
            console.log("notify", msg.service, JSON.stringify(msg.service_data));
            return ok({ context: { id: "ctx" } });
          }
          fail("not_found", "Service not found");
          break;
        case "fire_event": {
          fire(msg.event_type, msg.event_data || {});
          console.log("fired", msg.event_type, JSON.stringify(msg.event_data || {}));
          return ok();
        }
        default:
          fail("unknown_command", `Unknown command ${msg.type}`);
      }
    } catch (err) {
      this.send({ id: msg.id, type: "result", success: false, error: { code: err.code || "error", message: err.message } });
    }
  }
}

// ------------------------------------------------------------------ REST

const readBody = (req) =>
  new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString() || "{}"));
      } catch (e) {
        resolve({});
      }
    });
  });
const sendJson = (res, obj) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(obj));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  // test helpers (no token)
  if (url.pathname === "/dev/notifications") return sendJson(res, notifications);
  if (url.pathname === "/dev/inmet") return res.writeHead(200, { "content-type": "application/xml" }).end(doInmet());
  // Test helpers for the to-do lists: GET /dev/todo?entity_id=todo.x, POST /dev/todo {entity_id, service, data}
  // (as if the ResolvIA, the Alexa or the Home Assistant screen changed the list)
  if (url.pathname === "/dev/todo" && req.method === "GET") return sendJson(res, todos.items(url.searchParams.get("entity_id")));
  if (url.pathname === "/dev/todo" && req.method === "POST") {
    const b = await readBody(req);
    ({ add_item: todos.add, update_item: todos.update, remove_item: todos.remove })[b.service](b.entity_id, b.data || {});
    console.log("todo changed outside", b.entity_id, b.service, JSON.stringify(b.data || {}));
    todoChanged(b.entity_id);
    return sendJson(res, { ok: true });
  }
  // the entity_id of a list changed in Configurações › Entidades: the event of the registry first, then the old one goes and the new one
  // comes, as Home Assistant does
  if (url.pathname === "/dev/renomeia" && req.method === "POST") {
    const { de, para } = await readBody(req);
    idNoRegistro(de);
    todos.lists[para] = todos.lists[de];
    delete todos.lists[de];
    fire("entity_registry_updated", { action: "update", entity_id: para, old_entity_id: de, changes: { entity_id: de } });
    for (const c of conns) for (const [sid, sub] of c.subs) if (sub.type === "state") c.event(sid, { event_type: "state_changed", data: { entity_id: de, new_state: null } });
    todoChanged(para);
    return sendJson(res, { ok: true });
  }
  if (url.pathname === "/dev/fire" && req.method === "POST") {
    const b = await readBody(req);
    fire(b.event_type, b.data || {});
    console.log("fired", b.event_type, JSON.stringify(b.data || {}));
    return sendJson(res, { ok: true });
  }
  if (url.pathname === "/dev/sono" && req.method === "POST") {
    const { entity_id, state } = await readBody(req);
    const st = { ...SONO.get(entity_id), entity_id, state };
    SONO.set(entity_id, st);
    for (const c of conns) for (const [sid, sub] of c.subs) if (sub.type === "state") c.event(sid, { event_type: "state_changed", data: { entity_id, new_state: st } });
    return sendJson(res, { ok: true });
  }
  if (url.pathname === "/dev/calendario" && req.method === "POST") {
    const { id } = await readBody(req);
    model.calendars[id] = daCasa[id];
    changed(id);
    return sendJson(res, { ok: true });
  }
  if (url.pathname === "/dev/falhas" && req.method === "POST") {
    const b = await readBody(req);
    for (const [quais, novas] of [[FAILS, b.ws], [FAILS_REST, b.rest], [LONGE, b.longe]]) {
      quais.clear();
      for (const x of novas || []) quais.add(x);
    }
    COMO.clear();
    for (const [x, v] of Object.entries(b.como || {})) COMO.set(x, v);
    fora = false;
    return sendJson(res, { ok: true });
  }
  if (fora) return req.socket.destroy();
  if (req.headers.authorization !== `Bearer ${TOKEN}`) return res.writeHead(401).end("401: Unauthorized");
  // Falar: speech-to-text like Home Assistant's REST API (the transcript is FAKE_STT_TEXT)
  const stt = url.pathname.match(/^\/api\/stt\/(stt\.[a-z0-9_]+)$/);
  // GET /api/stt/<engine>: what it accepts (the languages, as each engine names them)
  if (stt && req.method === "GET") return sendJson(res, { languages: stt[1] === "stt.faster_whisper" ? ["en", "es", "pt"] : ["en-US", "pt-BR", "pt-PT"], formats: ["wav"], codecs: ["pcm"], sample_rates: [16000], bit_rates: [16], channels: [1] });
  if (stt && req.method === "POST") {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const bytes = Buffer.concat(chunks).length;
    // like the Supervisor's proxy (supervisor/api/proxy.py, FORWARD_HEADERS): only "X-Speech-Content",
    // spelled exactly like that, reaches Home Assistant; otherwise HA answers 400
    const raw = req.rawHeaders;
    const at = raw.findIndex((h, i) => i % 2 === 0 && h === "X-Speech-Content");
    const head = at >= 0 ? String(raw[at + 1]) : "";
    console.log("stt", stt[1], bytes, head);
    if (!head) return res.writeHead(400).end("Missing X-Speech-Content header");
    const lang = stt[1] === "stt.faster_whisper" ? /language=pt(;|$)/ : /language=pt-BR/;
    if (!/format=wav/.test(head) || !/sample_rate=16000/.test(head) || !lang.test(head)) return res.writeHead(415).end("Unsupported");
    return sendJson(res, process.env.FAKE_STT_FAIL ? { text: null, result: "error" } : { text: process.env.FAKE_STT_TEXT || "Dentista quinta às 15 horas na Clínica Sorriso", result: "success" });
  }
  const st = url.pathname.match(/^\/api\/states\/([a-z_]+\.[a-z0-9_]+)$/);
  if (st && req.method === "POST") {
    const b = await readBody(req);
    restStates.set(st[1], { entity_id: st[1], state: String(b.state), attributes: b.attributes || {}, last_changed: new Date().toISOString() });
    return sendJson(res, restStates.get(st[1]));
  }
  if (st && req.method === "GET") return restStates.has(st[1]) ? sendJson(res, restStates.get(st[1])) : res.writeHead(404).end();
  // DELETE /api/states/<entity>: the app removes its sensors (Sensores no Home Assistant off)
  if (st && req.method === "DELETE") {
    const had = restStates.delete(st[1]);
    console.log("delete state", st[1], had);
    return had ? sendJson(res, { message: "Entity removed." }) : res.writeHead(404).end();
  }
  const m = url.pathname.match(/^\/api\/calendars\/(calendar\.[a-z0-9_]+)$/);
  if (m && req.method === "GET") {
    if (!model.calendars[m[1]]) return res.writeHead(400).end();
    const from = Date.parse(url.searchParams.get("start"));
    if (FAILS_REST.has(m[1]) || (LONGE.has(m[1]) && from > Date.now() + 500 * 86400000)) return res.writeHead(500).end("500: Internal Server Error");
    const to = Date.parse(url.searchParams.get("end"));
    if (!(to > from)) return res.writeHead(400).end();
    const api = model.occurrences(m[1], from, to).map((e) => ({
      ...e,
      start: e.all_day ? { date: e.start } : { dateTime: e.start },
      end: e.all_day ? { date: e.end } : { dateTime: e.end },
      all_day: undefined,
    }));
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify(api));
  }
  res.writeHead(404).end();
});
server.on("upgrade", (req, socket, head) => {
  if (fora) return socket.destroy();
  const ws = acceptUpgrade(req, socket, head);
  if (ws) new Conn(ws);
});
server.listen(PORT, () => console.log(`fake Home Assistant on http://127.0.0.1:${PORT} (token "${TOKEN}"), ${model.ids().length} calendars`));
