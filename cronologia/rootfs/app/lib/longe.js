// 1.221.0: a manutenção e a rotina que volta depois de feita são um evento só, sempre no dia da próxima vez. O app acompanha cada
// calendário de 200 dias atrás a 800 à frente (lib/home.js), e as de fora disso sumiam da lista: a de 3 em 3 anos, logo depois
// do Feito, e a que venceu há mais tempo (e os anexos delas saíam 30 dias depois). Aqui ficam anotados os dias delas
// (store.data.longe: {calendário: {dias, varrido}}), lidos um a um, e a procura das que já estavam longe, uma vez só.
import { ymdOf } from "./kinds.js";
import { diaDe, esperaFeito, msDe } from "./series.js";

const PEDACO = 200; // dias de cada leitura da procura: um calendário cheio não vem inteiro de uma vez
const [ATRAS, A_FRENTE] = [3, 10]; // até onde ela vai, em anos (o «A cada» chega a 10: CADA_MAX)
const DE_NOVO = 5 * 60000; // entre duas leituras dos mesmos dias (o calendário avisa a cada mudança)
const HORA = 3600000;

const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const comecoDe = (dia) => new Date(msDe(dia));
const fora = (c, dia) => dia < c.de || dia >= c.ate;
const longeDe = (c, eventos) => eventos.filter((e) => esperaFeito(e) && fora(c, diaDe(e.start)));
/** Um relógio que não segura o app aberto. */
const daquiA = (ms, fn) => {
  const t = setTimeout(fn, ms);
  if (t.unref) t.unref();
  return t;
};

export class Longe {
  /**
   * ler(cal, de, ate): os eventos do calendário entre duas datas; mudou(): a lista mudou; pausa: ms entre as leituras da
   * procura (o Raspberry Pi tem mais o que fazer).
   */
  constructor({ store, ler, mudou, log, pausa = 1000 }) {
    Object.assign(this, { store, ler, mudou, log, pausa });
    this.cals = new Map(); // calendário -> {de, ate: a janela, eventos: os de fora dela, lido, em: a última leitura, vez}
    this.fila = Promise.resolve();
    this.procuras = Promise.resolve();
    this.pressa = false;
  }

  /** O que está anotado de um calendário: {dias: os de cada uma, varrido: o dia da procura}. */
  guardado(cal) {
    const { data } = this.store;
    if (!data.longe) data.longe = {};
    return data.longe[cal] || { dias: [], varrido: "" };
  }

  _anota(cal, dias, varrido = this.guardado(cal).varrido) {
    const novo = { dias: [...new Set(dias)].sort(), varrido };
    if (JSON.stringify(novo) === JSON.stringify(this.guardado(cal))) return;
    this.store.data.longe[cal] = novo;
    this.store.save();
  }

  /** As de fora da janela de um calendário (como o Home Assistant as dá). */
  eventos(cal) {
    return (this.cals.get(cal) || { eventos: [] }).eventos;
  }

  /** Nenhuma ficou por achar nem por ler: só assim a que não aparece saiu mesmo do calendário (a faxina dos anexos). */
  sabe(cal) {
    return !!(this.cals.get(cal) || {}).lido && !!this.guardado(cal).varrido;
  }

  /**
   * Os eventos da janela (a cada mudança do calendário, e com a janela nova de cada dia): os dias das que esperam o Feito ficam
   * anotados. antes: os que estavam nela. A promessa termina com as de fora lidas.
   */
  chegou(cal, { de, ate, antes = [], eventos }) {
    const c = this.cals.get(cal) || { eventos: [], lido: false, em: 0, vez: 0 };
    this.cals.set(cal, c);
    const outroDia = c.de !== de;
    Object.assign(c, { de, ate, vez: c.vez + 1 });
    const naJanela = new Set(eventos.map((e) => e.uid));
    const jaTem = new Set(c.eventos.map((e) => e.uid));
    // a vencida que completou 200 dias acabou de sair da janela: segue na lista enquanto o dia dela é lido
    c.eventos = longeDe(c, [...c.eventos, ...antes.filter((e) => !jaTem.has(e.uid))]).filter((e) => !naJanela.has(e.uid));
    const { dias, varrido } = this.guardado(cal);
    const longe = dias.filter((d) => fora(c, d));
    this._anota(cal, [...longe, ...eventos.filter((e) => esperaFeito(e)).map((e) => diaDe(e.start))]);
    if (!varrido) this._procuraLogo(cal, c);
    if (!longe.length) c.lido = true;
    const falta = c.em + DE_NOVO - Date.now();
    if (longe.length && (outroDia || !c.lido || falta <= 0)) return this.reler(cal);
    clearTimeout(c.relogio);
    if (longe.length) c.relogio = daquiA(falta, () => this.reler(cal));
    return Promise.resolve();
  }

  /** Lê de novo os dias de fora da janela, um calendário por vez. */
  reler(cal) {
    clearTimeout(this.cals.get(cal).relogio);
    return this._naFila(() => this._reler(cal));
  }

  _naFila(fn) {
    this.fila = this.fila.then(fn).catch((err) => this.log.warn(`Manutenções de longe: ${err.message}`));
    return this.fila;
  }

  /** 1.229.0: uma linha no registro por queda do calendário (era uma por dia anotado, a cada 5 minutos). */
  _avisa(c, texto) {
    if (!c.avisou) this.log.warn(texto);
    c.avisou = true;
  }

  async _reler(cal, daProcura = false) {
    const c = this.cals.get(cal);
    const { vez } = c;
    const achadas = [];
    const vazios = new Set();
    let falhou = false;
    for (const dia of this.guardado(cal).dias.filter((d) => fora(c, d))) {
      try {
        const daqui = longeDe(c, await this.ler(cal, comecoDe(dia), somaDias(comecoDe(dia), 1))).filter((e) => diaDe(e.start) === dia);
        if (!daqui.length) vazios.add(dia);
        achadas.push(...daqui);
      } catch (err) {
        // sem resposta, nada sai da lista: ficam as deste dia, e ele é lido de novo
        falhou = true;
        achadas.push(...c.eventos.filter((e) => diaDe(e.start) === dia));
        this._avisa(c, `Manutenções de longe: ${cal} não respondeu (${err.message})`);
      }
    }
    if (c.vez !== vez) return this._reler(cal, daProcura); // mudou enquanto lia
    const mudou = JSON.stringify(achadas) !== JSON.stringify(c.eventos);
    Object.assign(c, { eventos: achadas, lido: !falhou, em: Date.now() });
    if (!falhou) c.avisou = false;
    if (falhou) c.relogio = daquiA(DE_NOVO, () => this.reler(cal));
    if (vazios.size) {
      // saiu do dia dela sem ser por aqui (outro app a mudou ou apagou): procura uma vez para onde foi
      this._anota(cal, this.guardado(cal).dias.filter((d) => !vazios.has(d)), daProcura ? undefined : "");
      if (!daProcura) this._procuraLogo(cal, c);
    }
    if (mudou) this.mudou();
  }

  /** O app gravou num calendário (criou, mudou ou apagou): a que foi para longe já entra na lista, a que saiu de lá deixa a dela. */
  mandou({ type, entity_id: cal, uid, recurrence_id, event }) {
    if (recurrence_id || !/^calendar\/event\/(create|update|delete)$/.test(type)) return;
    const c = this.cals.get(cal);
    const velha = c && uid && c.eventos.find((e) => e.uid === uid);
    if (velha) c.eventos = c.eventos.filter((e) => e !== velha);
    const { dtstart, dtend, ...resto } = event || {};
    const nova = event ? { uid, ...resto, start: dtstart, end: dtend } : null;
    const dia = nova && esperaFeito(nova) ? diaDe(dtstart) : "";
    const vago = velha && !c.eventos.some((e) => diaDe(e.start) === diaDe(velha.start)) ? diaDe(velha.start) : "";
    this._anota(cal, [...this.guardado(cal).dias.filter((d) => d !== vago), ...(dia ? [dia] : [])]);
    if (!c) return;
    c.vez++;
    const foi = dia && fora(c, dia);
    if (foi && uid) c.eventos = [...c.eventos, nova];
    if (foi && !uid) this.reler(cal); // o uid de um evento novo só o calendário sabe
    if (velha || foi) this.mudou();
  }

  _procuraLogo(cal, c) {
    if (c.procura || c.espera) return;
    c.espera = daquiA(c.falhou ? HORA : 60 * this.pausa, () => {
      c.espera = null;
      this.procuras = this.procuras.then(() => this.procura(cal));
    });
  }

  /** As que já estavam longe quando o app não as anotava: de 3 anos atrás a 10 à frente, em pedaços. */
  procura(cal) {
    const c = this.cals.get(cal);
    if (!c) return Promise.resolve();
    if (!c.procura) c.procura = this._procura(cal, c).finally(() => (c.procura = null));
    return c.procura;
  }

  async _procura(cal, c) {
    const hoje = new Date();
    const daqui = (anos, dias = 0) => new Date(hoje.getFullYear() + anos, hoje.getMonth(), hoje.getDate() + dias);
    const dias = [];
    try {
      for (const [de, ate] of [[daqui(-ATRAS), comecoDe(c.de)], [comecoDe(c.ate), daqui(A_FRENTE, 60)]]) {
        for (let d = de; d < ate; d = somaDias(d, PEDACO)) {
          if (!this.pressa) await new Promise((r) => setTimeout(r, this.pausa));
          const fim = somaDias(d, PEDACO);
          dias.push(...longeDe(c, await this.ler(cal, d, fim < ate ? fim : ate)).map((e) => diaDe(e.start)));
        }
      }
    } catch (err) {
      c.falhou = true;
      this._avisa(c, `Manutenções de longe: não consegui procurar em ${cal} (${err.message})`);
      return;
    }
    c.falhou = false;
    this._anota(cal, [...this.guardado(cal).dias, ...dias], ymdOf(hoje));
    await this._naFila(() => this._reler(cal, true));
  }

  /** Para o backup, o Restaurar e o Começar do zero: a procura agora, sem as pausas, se não foi feita. false: alguma ficou sem ler. */
  async garante(cal) {
    const c = this.cals.get(cal);
    if (!c) return true;
    if (!this.guardado(cal).varrido) {
      this.pressa = true;
      await this.procura(cal);
      this.pressa = false;
    }
    if (!c.lido) await this.reler(cal);
    return this.sabe(cal);
  }
}
