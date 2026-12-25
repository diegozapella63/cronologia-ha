// 1.222.0: trocar um evento num calendário que só cria e apaga (o do Google, no Home Assistant), e mudar um evento de calendário. É
// a única ordem de todos: o Salvar da janela, o Feito que muda de dia, o Pular, o Amanhã, o Desfazer e a IA. O novo entra antes de
// o de antes sair: em nenhum instante o evento está só na memória. O pedido inteiro fica no arquivo (store.data.trocas) até acabar;
// se o Home Assistant cai no meio, o app lê o calendário quando ele volta e faz só o que falta. As marcações, os pontos e os anexos
// vão para o uid novo, e store.data.caminho diz de qual uid veio qual: a janela aberta em outro aparelho, o botão de um aviso que
// já está no celular, o Desfazer e o Refazer chegam com o de antes.
import { criarSeries, tirarDias, troca, SEM_RESPOSTA } from "./voltar.js";
import { seriesDe, vezesDe, donoDe, comparar, chaveSegue, diaDaVez, diaDe, msDe } from "./series.js";
import { diasDaSerie, soDia } from "./repeticao.js";
import { toHAEvent, cleanEvent, cleanExcecoes } from "./events.js";
import { foldText, parseKind, buildDescription } from "./kinds.js";
import { actor, asActor } from "./actor.js";
import { HA_FORA } from "./ha.js";

const [CRIAR, APAGAR, MUDAR] = [1, 2, 4]; // o que o calendário deixa fazer (supported_features)
const DIA = 86400000;
const DESISTE = 7 * DIA; // a troca parada há mais tempo não se refaz: o calendário já é outro
const OLHA = 2 * 60000; // de quanto em quanto tempo a que ficou no meio olha o calendário
const [CAMINHO_MAX, CAMINHO_DIAS] = [500, 30];
const PEDIDO_VALE = 15 * 60000;
const NAO_MUDA = "Esse calendário não deixa mudar eventos";
const SAIU = "Esse evento não está mais no calendário.";
const TERMINA = "O Home Assistant não respondeu. Quando ele voltar, o app termina a mudança.";

const erro = (code, message) => Object.assign(new Error(message), { code });
/** Ninguém respondeu: pode ter ido. */
const semResposta = (err) => err.code === "termina" || SEM_RESPOSTA.has(err.code);
const texto = (v) => String(v || "").replace(/\r\n?/g, "\n").trim();
const regra = (e) => String(e.rrule || "").trim().replace(/^RRULE:/i, "");
/** O mesmo evento, sem nada a mudar. */
const igual = (a, b) =>
  soDia(a.start) === soDia(b.start) && msDe(a.start) === msDe(b.start) && msDe(a.end) === msDe(b.end) && regra(a) === regra(b) && ["summary", "description", "location"].every((c) => texto(a[c]) === texto(b[c]));
/** A mesma rotina, com um «Feito em» que não diz nada a mais (ele guarda 8 dias): a cópia atrasada que ficou de uma tentativa. */
const atrasada = (e, novo) => {
  const [k, n] = [e, novo].map((x) => parseKind(x.description));
  if (!k || !n) return false;
  const [seus, h] = [k, n].map((x) => x.history || []);
  const semFeitos = (x, tipo) => ({ ...x, description: buildDescription({ ...tipo, history: [] }) });
  return seus.every((d) => h.includes(d) || (h.length >= 8 && d < h[h.length - 1])) && igual(semFeitos(e, k), semFeitos(novo, n));
};
/** Os dias que a pessoa tirou da série, ou mudou, continuam assim na que entra no lugar dela. */
function diasDela(antes, event) {
  if (!event.rrule || !(antes.fora || antes.mudadas)) return {};
  const dias = new Set(diasDaSerie(event.start, event.rrule) || []);
  const [fora, mudadas] = [(antes.fora || []).filter((d) => dias.has(d)), (antes.mudadas || []).filter((m) => dias.has(m.de))];
  return { ...(fora.length ? { fora } : {}), ...(mudadas.length ? { mudadas } : {}) };
}
/** Os eventos de antes de uma troca: o do uid; numa vez só da série (rid), ela; com proximos, ela e as seguintes. */
const deAntes = (t) => (e) => donoDe(e) === t.uid && (!t.rid || (t.proximos ? msDe(e.start) >= msDe(t.antes.start) : e.recurrence_id === t.rid));

export class Trocas {
  /**
   * casa(): a do lib/voltar.js, e perto(id, dias, serie): os eventos em volta dos dias ditos e, com serie, também os do ano;
   * anexos: {mover(de, para, fica), apagarItem(chave)} (lib/arquivos.js); home: quem marca (fecha) e relê os calendários;
   * apagados (1.231.0): quem guarda o que a pessoa apagou (lib/apagados.js), posto pelo server.js;
   * espera (ms): quanto a pessoa espera pela resposta.
   */
  constructor({ store, log, home, casa, anexos = null, espera = 30000 }) {
    Object.assign(this, { store, log, home, casa, anexos, espera });
    this.filas = new Map(); // "cal|uid" -> as ordens dele, uma de cada vez
    this.pedidos = []; // o que as janelas do Adicionar pediram há pouco
  }

  get lista() {
    return this.store.data.trocas;
  }

  /** Há troca pela metade nos calendários: não é hora de tirar cópias. */
  get pendente() {
    return this.filas.size > 0 || this.lista.some((t) => t.passo !== "seguir");
  }

  /** O evento novo de uma troca, com o de antes ainda lá: até ele sair, vale o de antes (os dois juntos avisariam a dose duas vezes). */
  emTroca(cal, raw) {
    return this.lista.some((t) => t.para === cal && ["criar", "apagar"].includes(t.passo) && !t.copia && !t.havia.includes(donoDe(raw)) && foldText(raw.summary) === foldText(t.depois.summary));
  }

  grava() {
    this.store.flush({ version: false });
  }

  tira(t) {
    this.store.data.trocas = this.lista.filter((x) => x !== t);
    this.grava();
  }

  // ------------------------------------------------------------------ de qual uid veio qual

  /** O caminho como o lib/series.js usa: Map("cal|uid" → {para, vezes, parte}). */
  get mapa() {
    const { caminho } = this.store.data;
    if (this._de !== caminho) {
      this._de = caminho;
      this._mapa = new Map(caminho.map((c) => [c.de, { para: c.para, vezes: new Map(Object.entries(c.vezes || {})), parte: !!c.parte }]));
    }
    return this._mapa;
  }

  /** A chave de agora de uma que pode ser de antes («cal|uid|vez», «maint|cal|uid|dia»…). */
  chave(key) {
    for (let n = 0; n < CAMINHO_MAX; n++) {
      const nova = chaveSegue(key, this.mapa);
      if (nova === key) break;
      key = nova;
    }
    return key;
  }

  /** {cal, uid, rid} de agora do evento que alguém ainda chama pelo uid de antes; vez: o rid, ou o começo do que virou um só. */
  atual(cal, uid, rid = "") {
    const chave = this.chave(`${cal}|${uid}|${rid || ""}`);
    const [i, f] = [chave.indexOf("|"), chave.lastIndexOf("|")];
    const vez = chave.slice(f + 1);
    return { cal: chave.slice(0, i), uid: chave.slice(i + 1, f), vez, rid: /^\d{4}-\d{2}-\d{2}/.test(vez) ? "" : vez };
  }

  /** Onde está agora o evento de uma janela aberta: depois da ordem que estiver andando; no meio de uma, ninguém sabe ainda. */
  onde(o) {
    return this.noAtual(o, (agora) => {
      if (this.lista.some((t) => t.cal === agora.cal && t.uid === agora.uid)) throw erro("ha_error", HA_FORA);
      return agora;
    });
  }

  guarda(de, { para, vezes, parte }) {
    const agora = Date.now();
    const velho = this.store.data.caminho.find((c) => c.de === de);
    // da série, só as vezes de perto: é delas que ainda há aviso no celular e janela aberta
    const perto = [...vezes].filter(([dia]) => vezes.size < 20 || Math.abs(msDe(dia) - agora) < 10 * DIA);
    // 1.229.0: a mesma série muda de hora duas vezes: o que ia para a hora do meio vai para a de agora
    const daqui = new Map([[de, { para, vezes: new Map(vezes), parte }]]);
    const antes = velho ? Object.fromEntries(Object.entries(velho.vezes).map(([dia, v]) => [dia, chaveSegue(v, daqui)])) : {};
    const novo = { de, para, vezes: { ...Object.fromEntries(perto), ...antes }, ...(parte ? { parte } : {}), em: new Date(agora).toISOString() };
    this.store.data.caminho = [...this.store.data.caminho.filter((c) => c !== velho && agora - Date.parse(c.em) < CAMINHO_DIAS * DIA), novo].slice(-CAMINHO_MAX);
  }

  // ------------------------------------------------------------------ a troca

  /** Uma ordem de cada vez para o mesmo evento, com o uid que ele tiver. */
  async naVez(chave, fn) {
    const fila = this.filas.get(chave) || { fim: Promise.resolve(), n: 0 };
    this.filas.set(chave, fila);
    fila.n++;
    const vez = fila.fim.then(fn);
    fila.fim = vez.catch(() => {});
    try {
      return await vez;
    } finally {
      if (!--fila.n) for (const [k, f] of this.filas) if (f === fila) this.filas.delete(k);
    }
  }

  /** fn({cal, uid, rid, vez}) no evento como ele está: na vez dele, e depois de acabar a troca que tiver ficado no meio. */
  noAtual(o, fn) {
    const { cal, uid } = this.atual(o.cal, o.uid);
    return this.naVez(`${cal}|${uid}`, async () => {
      const era = this.atual(o.cal, o.uid);
      for (const t of this.lista.filter((x) => x.passo !== "seguir" && x.cal === era.cal && x.uid === era.uid)) {
        await this.anda(t, true).catch((err) => this.lista.includes(t) && Promise.reject(err));
        if (this.lista.includes(t) && t.passo !== "seguir") throw erro("ha_error", HA_FORA);
      }
      return fn(this.atual(o.cal, o.uid, o.rid));
    });
  }

  /** A pessoa espera a resposta por um tempo; o pedido segue, e acaba quando o Home Assistant responder. */
  async noPrazo(pedido, code, message) {
    let relogio;
    const demorou = new Promise((_, nao) => (relogio = setTimeout(() => nao(erro(code, message)), this.espera)));
    pedido.catch(() => {});
    try {
      return await Promise.race([pedido, demorou]);
    } finally {
      clearTimeout(relogio);
    }
  }

  /**
   * Mudar um evento (event) ou apagar (sem ele): ele todo, só aquela vez da série (rid) ou (proximos) ela e as seguintes. Muda no
   * lugar, se o calendário deixa; se não deixa, se vai para outro calendário (para) ou se vira outro evento (outro: a série que
   * passa a voltar depois de feita), troca. raw, move e fim: como no trocar. Devolve {entity_id, uid} do que ficou.
   */
  async mudar({ para = "", outro = false, ...o }) {
    const { event = null, proximos = false, fim = null } = o;
    const casa = this.casa();
    const { cal: onde } = this.atual(o.cal, o.uid, o.rid);
    if (event && (outro || (para && para !== onde) || !(casa.pode(onde) & MUDAR))) return this.trocar({ ...o, para });
    const pedido = this.noAtual(o, async ({ cal, uid, rid }) => {
      if (fim) return this.noLugar(o, { cal, uid });
      const qual = { ...(rid ? { recurrence_id: rid } : {}), ...(proximos ? { recurrence_range: "THISANDFUTURE" } : {}) };
      const marcas = event && (!rid || proximos) ? await this.marcasDe({ cal, uid, rid, raw: o.raw, event: cleanEvent(event) }) : null;
      const era = !event && this.apagados ? await this.apagados.olha({ cal, uid, rid, proximos, raw: o.raw }) : null;
      await casa.mandar({ type: `calendar/event/${event ? "update" : "delete"}`, entity_id: cal, uid, ...qual, ...(event ? { event: toHAEvent(cleanEvent(event)) } : {}) });
      if (marcas) await marcas();
      // 1.193.0: a série apagada (toda) leva os anexos dela (1.231.0: para os Apagados); um dia só, ou este e os próximos, não
      const apagado = era ? this.apagados.saiu(era) : "";
      const n = !event && !rid && !apagado && this.anexos ? this.anexos.apagarItem(`${cal}|${uid}`) : 0;
      if (n) this.log.info(`Anexos: ${n} ${n === 1 ? "arquivo saiu" : "arquivos saíram"} com o item apagado`);
      if (!event && !rid && this.store.data.vez[`${cal}|${uid}`]) this.store.setVez(`${cal}|${uid}`, null); // 1.232.0: e a vez dela
      this.home.refreshCalendar(cal);
      return { entity_id: cal, uid, ...(apagado ? { apagado } : {}) };
    });
    return this.noPrazo(pedido, "timeout", HA_FORA);
  }

  /**
   * 1.229.0: onde o calendário deixa mudar, o evento fica com o uid, mas a hora nova da série (ou o dia novo do que não se repete)
   * dá outro id às vezes dele, e o Tomei, o Paguei e o aviso do celular ficavam na hora de antes. Lê como ele está e devolve quem,
   * depois da mudança, leva o que é de cada dia para a vez de agora; null: nada guardado dele.
   */
  async marcasDe({ cal, uid, rid = "", raw, event }) {
    const { data } = this.store;
    const de = `${cal}|${uid}`;
    if (![data.checks, data.parts, data.sent].some((o) => Object.keys(o || {}).some((k) => k.startsWith(`${de}|`)))) return null;
    const t = { cal, uid, antes: raw || event, depois: event };
    const olha = () => this.ler(cal, t, true).catch(() => null);
    const antes = await olha();
    return async () => {
      const agora = antes && (await olha());
      if (!agora) return;
      const [era, seria] = [vezesDe(antes, uid), vezesDe(agora, uid)];
      // este e os próximos: a parte nova da série é outro evento
      const havia = new Set(antes.map(donoDe));
      const outro = rid ? agora.find((e) => !havia.has(donoDe(e)) && foldText(e.summary) === foldText(event.summary)) : null;
      const novas = outro ? vezesDe(agora, donoDe(outro)) : seria;
      const dono = outro ? donoDe(outro) : uid;
      const dias = new Map();
      for (const [dia, vez] of era) {
        const la = seria.get(dia) === vez ? "" : novas.get(dia);
        if (la && (outro || la !== vez)) dias.set(dia, la);
      }
      // o que não se repete, noutro dia
      if (era.size === 1 && novas.size === 1 && !dias.size && [...era.values()][0] !== [...novas.values()][0]) dias.set([...era.keys()][0], [...novas.values()][0]);
      if (!dias.size) return;
      const nova = { ...troca(cal, dono, dias), parte: true };
      this.store.seguir(new Map([[de, nova]]));
      this.guarda(de, nova);
      this.grava();
      if (outro && this.anexos) this.anexos.mover(de, nova.para, true);
    };
  }

  /** O Feito, o Pular ou o Desfazer onde o calendário deixa mudar: a mesma garantia, com o evento no lugar dele. */
  async noLugar({ event, raw, fim }, { cal, uid }) {
    const depois = cleanEvent(event);
    const t = { em: new Date().toISOString(), cal, uid, para: cal, antes: raw || depois, depois, havia: [uid], passo: "mudar", fim, quem: actor() };
    this.lista.push(t);
    this.grava();
    try {
      await this.casa().mandar({ type: "calendar/event/update", entity_id: cal, uid, event: toHAEvent(depois) });
    } catch (err) {
      if (!SEM_RESPOSTA.has(err.code)) {
        this.tira(t);
        throw err;
      }
      const la = (await this.ler(cal, t).catch(() => [])).find((e) => donoDe(e) === uid);
      if (!la || !igual(la, depois)) throw erro("termina", TERMINA);
    }
    this.vale(t);
    this.tira(t);
    return { entity_id: cal, uid };
  }

  /** O que ficou no meio num calendário que deixa mudar: se o evento ainda é o de antes, muda; se alguém já o mudou, fica assim. */
  async andaNoLugar(t) {
    const dele = async (tudo) => (await this.ler(t.cal, t, tudo)).find((e) => donoDe(e) === t.uid);
    const la = (await dele()) || (await dele(true)); // (alguém o levou para outro dia)
    if (la && !igual(la, t.depois) && !igual(la, t.antes)) return this.tira(t);
    if (!la) return;
    if (!igual(la, t.depois)) {
      await this.casa().mandar({ type: "calendar/event/update", entity_id: t.cal, uid: t.uid, event: toHAEvent(t.depois) }).catch((err) => {
        if (!SEM_RESPOSTA.has(err.code)) this.tira(t); // recusou: o evento fica como estava
        throw err;
      });
    }
    this.vale(t);
    this.tira(t);
    this.home.changed();
  }

  /**
   * A ordem: o evento uid do calendário cal vira event (em para: noutro calendário). rid: só aquela vez da série, ou (proximos) ela e
   * as seguintes. raw: o evento como quem pediu o conhece. move: ele só muda de dia (o Feito, o Pular, o Amanhã, o Desfazer): as
   * marcações ficam nos dias delas, e a cópia de uma tentativa de antes serve. fim: os passos do home.js, fecha. Devolve
   * {entity_id, uid} do que ficou no lugar.
   */
  async trocar(o) {
    if (!o.uid) throw erro("not_supported", NAO_MUDA);
    return this.noPrazo(this.noAtual(o, (agora) => this._trocar(o, agora)), "termina", TERMINA);
  }

  async _trocar({ para = "", proximos = false, event, raw = null, move = false, fim = null }, { cal, uid, vez }) {
    const casa = this.casa();
    const novo = cleanEvent(event);
    const t = { cal, uid, ...(vez ? { rid: vez } : {}), para: para || cal, antes: raw || novo, depois: novo };
    if (!(casa.pode(t.para) & CRIAR && casa.pode(cal) & APAGAR)) throw erro("not_supported", NAO_MUDA);
    const dela = (e) => donoDe(e) === uid && (!vez || (e.recurrence_id || e.start) === vez || diaDe(e.start) === diaDaVez(vez));
    let daqui = await this.ler(cal, t);
    if (!daqui.some(dela)) daqui = await this.ler(cal, t, true); // foi para outro dia
    const dele = daqui.filter(dela);
    if (!dele.length) throw erro("not_found", SAIU);
    const so = vez && dele[0].recurrence_id ? dele[0] : null;
    delete t.rid;
    if (so) Object.assign(t, { rid: so.recurrence_id, ...(proximos ? { proximos: true } : {}) });
    const series = seriesDe(so ? [{ ...so, rrule: "" }] : dele, { ate: casa.ate });
    t.antes = series.find((s) => s.rrule) || series[0];
    if (!so && t.para === cal && dele.some((e) => igual(e, novo))) {
      // já está assim (o segundo toque, ou a resposta que se perdeu)
      if (fim) this.fecha(fim);
      this.grava();
      return { entity_id: cal, uid };
    }
    t.depois = { ...novo, ...(so ? {} : diasDela(t.antes, novo)) };
    const la = t.para === cal ? daqui : await this.ler(t.para, t);
    // a cópia que uma tentativa de antes deixou no dia novo serve: igual em tudo, com o mesmo «Feito em», e nunca por uma série
    const outra = (serve) => (move && t.para === cal && !novo.rrule && la.find((e) => donoDe(e) !== uid && !e.rrule && serve(e, novo))) || null;
    const copia = outra(igual);
    const sobra = copia ? null : outra(atrasada); // (com o «Feito em» atrasado, ela sai depois de o novo entrar)
    Object.assign(t, {
      em: new Date().toISOString(),
      havia: [...new Set([uid, ...la.filter((e) => foldText(e.summary) === foldText(novo.summary)).map(donoDe)])],
      passo: copia ? "apagar" : "criar",
      novo: copia ? donoDe(copia) : "",
      ...(copia ? { copia: true } : {}),
      ...(sobra ? { sobra: donoDe(sobra) } : {}),
      ...(move ? { move: true } : {}),
      ...(fim ? { fim, quem: actor() } : {}),
    });
    this.lista.push(t);
    this.grava();
    await this.anda(t, false, { daqui, la });
    return { entity_id: t.para, uid: t.novo };
  }

  /** Os passos do home.js (fecha) com as chaves de agora: a ordem pode ter esperado a vez. */
  fecha(passos) {
    this.home.fecha(JSON.parse(JSON.stringify(passos), (_, v) => (typeof v === "string" && v.includes("|") ? this.chave(v) : v)));
    this.store.seguir(this.mapa, (k) => this.chave(k));
  }

  /** Os eventos em volta da troca: os dias dos dois e, numa série, também os do ano. */
  ler(id, t, tudo = t.depois.rrule || (t.antes.rrule && !t.rid)) {
    const casa = this.casa();
    return casa.perto ? casa.perto(id, [...new Set([t.antes, t.depois].map((e) => diaDe(e.start)))], !!tudo) : casa.ler(id);
  }

  /** O novo de uma troca, se já entrou: pelo uid, ou pelo que ele é, entre os que não havia antes. */
  novoDe(t, la) {
    if (t.novo) return la.find((e) => donoDe(e) === t.novo) || null;
    const { depois } = t;
    const novos = la.filter((e) => !t.havia.includes(donoDe(e)) && (depois.rrule || (!e.rrule && diaDe(e.start) === diaDe(depois.start))));
    const [{ la: achei }] = comparar([{ ...depois, uid: "" }], seriesDe(novos, { ate: this.casa().ate }));
    return achei && !achei.rrule === !depois.rrule ? achei : null;
  }

  /**
   * Faz o que falta de uma troca, passo a passo (criar, apagar, seguir). deNovo: ela parou no meio, e só vale o que o calendário
   * mostra: o novo que já entrou não se cria, e o de antes só sai com o novo à vista.
   */
  async anda(t, deNovo, lidos = null) {
    if (t.passo === "mudar") return this.andaNoLugar(t);
    const casa = { ...this.casa(), ler: (id) => this.ler(id, t) };
    const daqui = lidos ? lidos.daqui : await casa.ler(t.cal);
    const la = lidos ? lidos.la : t.para === t.cal ? daqui : await casa.ler(t.para);
    const velho = daqui.some(deAntes(t));
    let novo = deNovo || t.novo ? this.novoDe(t, la) : null;
    let vezes = novo ? vezesDe(la, donoDe(novo)) : new Map();
    // nem um nem outro (alguém apagou, ou o calendário ainda não carregou): nada se cria nem se apaga no escuro
    if (deNovo && !novo && (t.passo !== "criar" || !velho)) return;
    if (t.passo === "criar") {
      if (!novo) {
        // (a conexão que caiu e voltou logo: o que foi pedido ainda pode entrar)
        if (deNovo && Date.now() - (t.pediu || Date.parse(t.em)) < this.espera) throw erro("termina", TERMINA);
        t.pediu = Date.now();
        const { fora, mudadas, ...evento } = t.depois;
        const { criadas, recusadas, erro: porque } = await criarSeries(t.para, [evento], casa, { lidos: la });
        if (recusadas.length) {
          this.tira(t);
          throw porque;
        }
        if (!criadas.length) throw erro("termina", TERMINA);
        [{ la: novo, vezes }] = criadas;
      }
      Object.assign(t, { passo: "apagar", novo: novo ? donoDe(novo) : "" });
      this.grava();
    }
    if (t.passo === "apagar") {
      if (t.depois.fora || t.depois.mudadas) {
        if (!novo) return; // os dias tirados saem quando o calendário mostrar a série nova; a de antes fica até lá
        const ja = (m) => deNovo && this.novoDe({ havia: [...t.havia, t.novo], depois: m }, la);
        if ((await tirarDias(t.para, { serie: t.depois, la: novo, vezes }, casa, ja)).caiu) return;
      }
      if (velho && !(await this.apaga(t, casa))) return this.vale(t); // o de antes sai depois; o que a pessoa fez já vale
      t.passo = "seguir";
    }
    this.vale(t);
    if (!novo) return; // criado, e o calendário ainda não mostrou: o uid vem numa das próximas leituras
    for (const m of t.depois.mudadas || []) {
      const dia = this.novoDe({ havia: [...t.havia, t.novo], depois: m }, await casa.ler(t.para).catch(() => []));
      if (dia) vezes.set(m.de, { uid: donoDe(dia), vez: dia.start });
    }
    this.segue(t, novo, vezes);
    // a cópia atrasada sai, e o que era dela segue também; se o calendário não deixar, ela fica como estava
    if (t.sobra)
      await casa.mandar({ type: "calendar/event/delete", entity_id: t.para, uid: t.sobra }).then(
        () => this.segue({ ...t, uid: t.sobra }, novo, vezes),
        (err) => this.log.warn(`A cópia de «${t.depois.summary}» ficou em ${t.para}: ${err.message}`),
      );
    this.tira(t);
    for (const id of new Set([t.cal, t.para])) this.home.refreshCalendar(id);
    this.home.changed();
  }

  /** O que o Feito, o Pular ou o Desfazer muda nos dados, uma vez só, por quem pediu (o pedido e as marcações: o mesmo arquivo). */
  vale(t) {
    if (!t.fim) return;
    asActor(t.quem, () => this.fecha(t.fim));
    delete t.fim;
    this.store.save();
  }

  /** Tira o de antes, com o novo já no lugar. false: ninguém respondeu, e ele sai quando o Home Assistant voltar. */
  async apaga(t, casa) {
    const tirar = (cal, uid, mais = {}) => casa.mandar({ type: "calendar/event/delete", entity_id: cal, uid, ...mais });
    try {
      await tirar(t.cal, t.uid, { ...(t.rid ? { recurrence_id: t.rid } : {}), ...(t.proximos ? { recurrence_range: "THISANDFUTURE" } : {}) });
    } catch (err) {
      const agora = await casa.ler(t.cal).catch(() => null);
      if (agora && !agora.some(deAntes(t))) return true; // saiu, e só a resposta se perdeu
      if (SEM_RESPOSTA.has(err.code)) return false;
      // o calendário não deixa apagar o de antes: o novo sai, e tudo fica como estava
      if (t.novo && !t.copia) await tirar(t.para, t.novo).catch((e) => this.log.warn(`«${t.depois.summary}» ficou em dobro em ${t.para}: ${e.message}`));
      this.tira(t);
      throw err;
    }
    return true;
  }

  /** As marcações, os pontos, os avisos e os anexos vão para o uid novo, e o caminho fica anotado. */
  segue(t, novo, vezes) {
    const dias = new Map(t.move || (t.rid && !t.proximos) ? [] : vezes);
    if (!t.depois.rrule && (t.rid || !t.move)) dias.set(diaDe(t.antes.start), novo.start);
    const de = `${t.cal}|${t.uid}`;
    const nova = { ...troca(t.para, donoDe(novo), dias), ...(t.rid ? { parte: true } : {}) };
    // a rotina que volta depois de feita, levada a um dia em que já foi feita: das duas marcações, a mais antiga fica com o dia dela
    const { checks } = this.store.data;
    const duas = [t.antes, novo].map((e) => ({ vez: e.start, c: checks[`${de}|${e.start}`] }));
    if (!t.move && !t.depois.rrule && duas[0].vez !== duas[1].vez && duas.every((m) => m.c && m.c.moved)) {
      const [velha] = duas.sort((a, b) => Date.parse(a.c.at) - Date.parse(b.c.at));
      this.store.mudaChave(`${de}|${velha.vez}`, `${de}|${velha.c.moved.day}|${velha.vez}`);
    }
    this.store.seguir(new Map([[de, nova]]));
    this.guarda(de, nova);
    if (!t.rid && this.filas.has(de)) this.filas.set(nova.para, this.filas.get(de));
    try {
      if (this.anexos) this.anexos.mover(de, nova.para, !!t.rid);
    } catch (err) {
      this.log.warn(`Anexos de «${t.depois.summary}»: ${err.message}`);
    }
  }

  /** O que ficou no meio acaba: quando o Home Assistant volta (ja), quando o app abre, e de tempos em tempos enquanto houver. */
  async terminar(ja = false) {
    for (const t of [...this.lista]) {
      const chave = `${t.cal}|${t.uid}`;
      if (this.filas.has(chave) || (!ja && t.olha > Date.now())) continue;
      if (Date.now() - Date.parse(t.em) > (t.passo === "seguir" ? DIA : DESISTE)) {
        this.log.warn(`A mudança de «${t.antes.summary}» em ${t.cal} ficou no meio, e o app desistiu dela`);
        this.tira(t);
        continue;
      }
      t.olha = Date.now() + OLHA;
      await this.naVez(chave, () => this.lista.includes(t) && this.anda(t, true)).then(
        () => this.lista.includes(t) || this.log.info(`A mudança de «${t.depois.summary}» que tinha ficado no meio terminou`),
        (err) => {
          if (err.code === "termina") t.olha = 0;
          this.log.warn(`A mudança de «${t.depois.summary}» ficou no meio: ${err.message}`);
        },
      );
    }
  }

  // ------------------------------------------------------------------ o Adicionar

  /**
   * Um evento novo. pedido: o número da janela: o mesmo de novo (a resposta se perdeu no caminho) acha o que já entrou, em vez de
   * criar outro, e com o texto mudado no meio muda o que entrou. Sem ele (a IA, a janela fechada e aberta de novo), vale o próprio
   * evento, enquanto ninguém respondeu. deNovo: a janela já tinha tentado, mesmo que o app tenha reiniciado desde então.
   */
  async criar(cal, ev, pedido = "", deNovo = false) {
    const agora = Date.now();
    this.pedidos = this.pedidos.filter((p) => agora - p.em < PEDIDO_VALE);
    const igualA = (p) => p.tentou[0].cal === cal && JSON.stringify(p.tentou[0].ev) === JSON.stringify(ev);
    const antes = this.pedidos.find((p) => (pedido && p.pedido === pedido) || (!p.foi && igualA(p))) || (deNovo ? { tentou: [{ cal, ev }], vez: null } : null);
    const p = { pedido, em: agora, foi: false, tentou: [{ cal, ev }, ...(antes ? antes.tentou : [])].slice(0, 9) };
    p.vez = antes ? this._deNovo(antes, cal, ev) : this._cria(cal, ev);
    this.pedidos = [...this.pedidos.filter((x) => x !== antes), p];
    const esquece = () => (this.pedidos = this.pedidos.filter((x) => x !== p));
    p.vez.then(() => (pedido ? (p.foi = true) : esquece()), (err) => semResposta(err) || esquece());
    return this.noPrazo(p.vez, "timeout", HA_FORA);
  }

  async _cria(cal, ev) {
    const casa = this.casa();
    const event = cleanEvent(ev);
    // 1.221.0: a série de um .ics, com os dias tirados e os mudados
    const excecoes = event.rrule ? cleanExcecoes(ev) : null;
    if (excecoes) {
      const { criadas, caiu, erro: porque } = await criarSeries(cal, [{ ...event, ...excecoes }], { ...casa, ler: (id) => this.lerSerie(id, event, excecoes) });
      if (!criadas.length) throw porque;
      if (caiu) throw erro("disconnected", HA_FORA); // o segundo toque acaba os dias dela
      return null;
    }
    try {
      return await casa.mandar({ type: "calendar/event/create", entity_id: cal, event: toHAEvent(event) });
    } catch (err) {
      // entrou, e só a resposta se perdeu?
      if (!SEM_RESPOSTA.has(err.code) || !(await this.jaEntrou(cal, event).catch(() => null))) throw err;
      return null;
    }
  }

  /** Em volta do começo de uma série e dos dias dela que saíram ou mudaram. */
  lerSerie(id, event, { fora = [], mudadas = [] } = {}) {
    const casa = this.casa();
    const dias = [diaDe(event.start), ...fora, ...mudadas.flatMap((m) => [m.de, diaDe(m.start)])];
    return casa.perto ? casa.perto(id, [...new Set(dias)], false) : casa.ler(id);
  }

  /** O evento pedido, se já está no calendário, igual em tudo (a regra pode voltar escrita de outro jeito). */
  async jaEntrou(cal, event) {
    return (await this.lerSerie(cal, event)).find((e) => igual(e, { ...event, rrule: (event.rrule && e.rrule) || event.rrule }));
  }

  /** O pedido de novo: a resposta ainda não veio, se perdeu, ou o app reiniciou. O que já entrou não se cria outra vez. */
  async _deNovo(antes, cal, ev) {
    const mesmo = (x) => x.cal === cal && JSON.stringify(x.ev) === JSON.stringify(ev);
    const excecoes = ev && ev.rrule ? cleanExcecoes(ev) : null;
    const entrou = async () => {
      for (const x of antes.tentou) {
        const event = cleanEvent(x.ev);
        const la = await this.jaEntrou(x.cal, event);
        if (!la) continue;
        if (!mesmo(x)) await this.trocar({ cal: x.cal, uid: donoDe(la), raw: la, para: cal, event: ev });
        else if (excecoes) {
          const lidos = await this.lerSerie(cal, event, excecoes);
          await tirarDias(cal, { serie: { ...event, ...excecoes }, la, vezes: vezesDe(lidos, donoDe(la)) }, this.casa(), (m) => lidos.some((e) => igual(e, m)));
        }
        return true;
      }
      return false;
    };
    if (antes.foi ? mesmo(antes.tentou[0]) : !excecoes && (await entrou())) return null;
    // (sem vez: o app reiniciou desde então, e a resposta não vem mais)
    const foi = antes.vez ? await antes.vez.then(() => "sim", (err) => (semResposta(err) ? "talvez" : "nao")) : "talvez";
    if (foi === "sim" && mesmo(antes.tentou[0])) return null;
    return foi !== "nao" && (await entrou()) ? null : this._cria(cal, ev);
  }
}
