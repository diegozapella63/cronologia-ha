// A casa inventada para os testes das trocas de evento (1.222.0): o Home, o Store no disco, os anexos e os calendários do modelo
// (frontend/preview/fake-calendars.js), com um Home Assistant que cai, demora ou recusa no ponto que o teste pedir. google: o
// calendário só cria e apaga; sem ele, também muda.
import path from "node:path";
import { makeLog, tmpDir, ymd } from "./helpers.mjs";
import { createCalendars } from "../frontend/preview/fake-calendars.js";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { Arquivos } from "../cronologia/rootfs/app/lib/arquivos.js";
import { occurrenceKey } from "../cronologia/rootfs/app/lib/kinds.js";

const DIA = 86400000;
const falha = (code) => Object.assign(new Error(`o Home Assistant: ${code}`), { code });

export function casaViva({ google = true, cals = ["calendar.casa", "calendar.remedios"], app = {}, dir = tmpDir("cronologia-viva-") } = {}) {
  const modelo = createCalendars();
  for (const id of modelo.ids()) modelo.calendars[id].events = [];
  for (const id of cals) modelo.calendars[id].features = google ? 3 : 7;
  const casa = {
    modelo,
    dir,
    cals,
    mandadas: [],
    quieto: false, // o calendário não mostra o que mudou (o Google que ainda não sincronizou)
    /** falhar: (msg, n) → undefined | "recusa" (não faz, e diz) | "cai" (não faz, e cai) | "cai_depois" (faz, e cai) | "demora" (faz, sem resposta). */
    falhar: () => {},
    ligado: true,
  };
  const faz = ({ type, entity_id, uid, event, recurrence_id, recurrence_range }) => {
    const ev = event && { ...event, start: event.dtstart, end: event.dtend };
    if (type.endsWith("create")) modelo.create(entity_id, ev);
    else if (type.endsWith("delete")) modelo.remove(entity_id, { uid, recurrence_id, recurrence_range });
    else modelo.update(entity_id, { uid, event: ev, recurrence_id, recurrence_range });
  };
  casa.ha = {
    ready: true,
    subscribe: () => ({ unsubscribe() {} }),
    on() {},
    async send(msg) {
      if (!casa.ligado) throw falha("disconnected");
      if (!msg.type.startsWith("calendar/event/")) return null;
      casa.mandadas.push(msg);
      const como = casa.falhar(msg, casa.mandadas.length);
      if (como === "recusa") throw falha("failed");
      if (como === "cai") throw (casa.cai(), falha("disconnected"));
      faz(msg);
      if (como === "cai_depois") throw (casa.cai(), falha("disconnected"));
      if (como === "demora") throw falha("timeout");
      return null;
    },
  };
  casa.cai = () => (casa.ligado = casa.ha.ready = false);
  const hoje = () => new Date().setHours(0, 0, 0, 0);
  const janela = () => [hoje() - 365 * DIA, hoje() + 400 * DIA];
  const ler = async (id, de, ate) => {
    if (!casa.ligado) throw falha("ha_error");
    return modelo.occurrences(id, de, ate);
  };
  const sincroniza = () => cals.forEach((id) => (casa.home.tracked.get(id).events = modelo.occurrences(id, ...janela())));
  /** O app abre (de novo): o que está no disco, e os calendários de agora. */
  casa.abre = () => {
    if (casa.store) casa.store.flush({ version: false });
    casa.log = makeLog();
    casa.store = new Store(dir, casa.log);
    casa.store.setApp({ score: { enabled: true, participants: ["Ana", "Beto"], period: "semana" }, ...app });
    casa.arquivos = new Arquivos({ dir: path.join(dir, "anexos"), log: casa.log });
    const estados = () => new Map(modelo.ids().map((id) => [id, { state: "off", attributes: { supported_features: modelo.calendars[id].features } }]));
    casa.home = new Home({ ha: casa.ha, store: casa.store, log: casa.log, rest: "", token: "", calState: estados, gerencia: { state: { ligado: false } }, onChange() {} });
    for (const id of cals) casa.home.tracked.set(id, { sub: null, poll: null, events: [], day: "", lido: true });
    casa.home.refreshCalendar = () => casa.ligado && !casa.quieto && sincroniza();
    casa.home.changed = () => {};
    casa.home.longe.garante = async () => true;
    Object.assign(casa.home.trocas, {
      casa: () => ({
        ler: (id) => (casa.quieto ? Promise.resolve(casa.home.tracked.get(id).events) : ler(id, ...janela())),
        perto: async (id, dias, serie) => {
          if (casa.quieto) return casa.home.tracked.get(id).events;
          const janelas = [...dias.map((d) => +new Date(`${d}T00:00:00`)).map((t) => [t - DIA, t + 2 * DIA]), ...(serie ? [janela()] : [])];
          const lidas = await Promise.all(janelas.map(([de, ate]) => ler(id, de, ate)));
          return [...new Map(lidas.flat().map((e) => [occurrenceKey(id, e), e])).values()];
        },
        pode: (id) => modelo.calendars[id].features,
        mandar: (msg) => casa.ha.send(msg),
        espera: async () => {},
        ate: ymd(new Date(hoje() + 399.5 * DIA)),
        log: casa.log,
      }),
      anexos: casa.arquivos,
      espera: 0,
    });
    casa.home.trocas.noPrazo = (pedido) => pedido;
    if (casa.ligado) sincroniza();
  };
  /** O Home Assistant volta: o app relê e acaba o que ficou no meio. */
  casa.volta = async () => {
    casa.ligado = casa.ha.ready = true;
    sincroniza();
    await casa.home.trocas.terminar(true);
    sincroniza();
  };
  casa.sincroniza = sincroniza;
  /** Os eventos de um calendário, uma linha por cadastro. */
  casa.eventos = (id = cals[0]) => modelo.calendars[id].events;
  casa.criar = (event, id = cals[0]) => {
    modelo.create(id, event);
    sincroniza();
    return casa.eventos(id).at(-1);
  };
  casa.vez = (nome, dia, id = cals[0]) => casa.home.tracked.get(id).events.find((e) => e.summary === nome && (!dia || String(e.start).startsWith(dia)));
  casa.chave = (e, id = cals[0]) => occurrenceKey(id, e);
  casa.abre();
  return casa;
}
