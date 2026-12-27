// 1.242.0 (FA-S02): o dia da diarista. Na véspera e no dia do compromisso dela, o Agora mostra por onde a limpeza começa (os cômodos
// com rotina ou manutenção atrasada) e os produtos que faltam (o EconomIA 1.160.0 diz), com a mensagem pronta para o WhatsApp: quem
// manda é a pessoa. No dia, o valor entra em Contas a pagar no GerencIA. Para quem vem 3 dias ou mais por semana, a guia do eSocial.
import { hashDe, quandoE } from "./agenda-avisa.js";
import { Compras, VALE } from "./compras.js";
import { awayOn, foldText, occurrenceKey, parseKind, ymdOf } from "./kinds.js";
import { atrasadasDaCasa, salasDe } from "./relatorio.js";
import { diaDe, msDe } from "./series.js";
import { ehDela, linkDoZap, mensagem, temGuia, venceGuia } from "./diarista-regras.js";

const DIA = 86400000;
const AVISO = [18, 21]; // o aviso da véspera, na mesma hora do da chuva
const COMODOS = 6;
const ITENS = 4;
const PRODUTOS = 12;
const GUIA_ANTES = 7; // dias antes do vencimento em que o cartão aparece
const GUIA_DEPOIS = 10;
const DE_NOVO = 5 * 60000; // a conta que não chegou ao GerencIA
const pad = (n) => String(n).padStart(2, "0");
const soDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const mais = (dia, n) => ymdOf(new Date(Date.parse(`${dia}T12:00:00`) + n * DIA));

/** O EconomIA, pela mesma pasta e com a mesma chave da lista de compras: aqui, só os produtos de limpeza. */
export class Limpeza extends Compras {
  aceita(j) {
    return String(j.limpeza || "").startsWith("/api/");
  }

  caminho(info) {
    return info.limpeza;
  }

  async produtos() {
    const { produtos } = await this.pedir("GET");
    return [...new Set((Array.isArray(produtos) ? produtos : []).map((p) => String(p || "").replace(/\s+/g, " ").trim().slice(0, 80)).filter(Boolean))].slice(0, PRODUTOS);
  }
}

/** [{nome, itens}] dos cômodos com limpeza atrasada, do que tem mais para o que tem menos. */
export function porOndeComecar(ix, agora) {
  const por = new Map();
  for (const x of atrasadasDaCasa(ix, agora))
    for (const nome of salasDe(x)) {
      const itens = por.get(nome) || [];
      if (!itens.some((i) => foldText(i) === foldText(x.summary))) itens.push(x.summary);
      por.set(nome, itens);
    }
  return [...por]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "pt-BR"))
    .slice(0, COMODOS)
    .map(([nome, itens]) => ({ nome, itens: itens.slice(0, ITENS) }));
}

export class Diarista {
  /** limpeza: o EconomIA (Limpeza); agenda: quem recebe e como o aviso vai (lib/agenda-avisa.js); gerencia: as contas. */
  constructor({ store, log, home, gerencia, agenda, limpeza = null }) {
    Object.assign(this, { store, log, home, gerencia, agenda, limpeza });
    this.falta = { em: 0, itens: [] };
    this.tentou = 0;
    this.dito = "";
    this.busy = false;
  }

  /** As opções, com a chave ligada; senão, null. */
  opcoes() {
    const o = this.store.data.app.diarista;
    return o && o.on ? o : null;
  }

  /** Os compromissos dela: [{cal, raw}]. */
  *dela(o) {
    for (const cal of this.home.calState().keys())
      for (const raw of this.home.eventosDe(cal)) if (raw.start && ehDela(raw.summary, o.palavra) && !parseKind(raw.description)) yield { cal, raw };
  }

  /** O de hoje que ainda não acabou ou, sem ele, o de amanhã; null sem nenhum e com a casa vazia. */
  visita(o, agora) {
    const hoje = ymdOf(new Date(agora));
    const amanha = mais(hoje, 1);
    const l = [...this.dela(o)]
      .map((x) => ({ ...x, dia: diaDe(x.raw.start) }))
      .filter((x) => (x.dia === hoje && (soDia(x.raw.start) || !(msDe(x.raw.end || x.raw.start) <= agora))) || x.dia === amanha)
      .filter((x) => !awayOn(this.store.data.app.away, x.dia))
      .sort((a, b) => msDe(a.raw.start) - msDe(b.raw.start));
    return l.length ? { ...l[0], hoje: l[0].dia === hoje } : null;
  }

  /** {mes, vence, dias} da guia do mês passado, perto de vencer ou vencida e não marcada; senão, null. */
  guia(o, agora) {
    const d = new Date(agora);
    const mes = ymdOf(new Date(d.getFullYear(), d.getMonth() - 1, 1)).slice(0, 7);
    if (this.store.data.faxina.guia >= mes) return null;
    const vence = venceGuia(mes);
    const dias = Math.round((Date.parse(`${vence}T12:00:00`) - Date.parse(`${ymdOf(d)}T12:00:00`)) / DIA);
    if (dias > GUIA_ANTES || dias < -GUIA_DEPOIS) return null;
    return temGuia([...this.dela(o)].map(({ raw }) => diaDe(raw.start)).filter((x) => x.startsWith(mes))) ? { mes, vence, dias } : null;
  }

  /** Para a tela: {tem: o EconomIA diz os produtos, visita, guia}; null com a chave desligada. */
  indice(ix, agora = Date.now()) {
    const o = this.opcoes();
    if (!o) return null;
    const v = this.visita(o, agora);
    const guia = this.guia(o, agora);
    return { tem: !!(this.limpeza && this.limpeza.info()), ...(v ? { visita: this.pronta(o, v, ix, agora) } : {}), ...(guia ? { guia } : {}) };
  }

  /** O cartão: o que falta, por onde começar e a mensagem. */
  pronta(o, { cal, raw, hoje }, ix, agora) {
    const d = new Date(msDe(raw.start));
    const comodos = porOndeComecar(ix, agora);
    const falta = this.falta.itens;
    const texto = mensagem({ hoje, hora: soDia(raw.start) ? "" : `${pad(d.getHours())}:${pad(d.getMinutes())}`, comodos, falta });
    return { key: occurrenceKey(cal, raw), cal, titulo: String(raw.summary).slice(0, 120), quando: quandoE(raw, agora), hoje, comodos, falta, texto, link: linkDoZap(o.fone, texto) };
  }

  /** Marcou (ou desmarcou) a guia como paga. */
  pagouGuia(mes, sim = true) {
    if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error("Mês inválido.");
    this.store.data.faxina.guia = sim ? mes : "";
    this.store.save();
    this.home.changed();
  }

  async tick(agora = Date.now()) {
    const o = this.opcoes();
    if (!o || this.busy) return;
    this.busy = true;
    try {
      for (const cal of this.home.calState().keys()) this.agenda.segue(cal);
      const v = this.visita(o, agora);
      if (v) await this.leFalta(agora);
      if (v && v.hoje && o.conta && o.valor) await this.conta(o, v, agora);
      const h = new Date(agora).getHours();
      if (o.avisar && h >= AVISO[0] && h < AVISO[1]) await this.avisa(o, v, agora);
    } finally {
      this.busy = false;
    }
  }

  async leFalta(agora) {
    if (!this.limpeza) return;
    const tem = !!this.limpeza.info(); // ligou (ou desligou) no EconomIA: vale na volta seguinte, não em 10 minutos
    if (tem && agora - this.falta.em < VALE) return;
    const era = this.falta.itens.join("|");
    let itens = [];
    if (tem)
      try {
        itens = await this.limpeza.produtos();
        this.dito = "";
      } catch (err) {
        itens = this.falta.itens; // o que ele disse por último
        this.diz(`Dia da diarista: ${err.message}`);
      }
    this.falta = { em: tem ? agora : 0, itens };
    if (itens.join("|") !== era) this.home.changed();
  }

  diz(frase) {
    if (this.dito !== frase) this.log.warn(frase);
    this.dito = frase;
  }

  /** O pagamento do dia em Contas a pagar, uma vez. O pedido que ficou sem resposta pode ter chegado: a lista de lá diz. */
  async conta(o, { cal, raw, dia }, agora) {
    const { contas } = this.store.data.faxina;
    const key = occurrenceKey(cal, raw);
    const g = this.gerencia.state;
    if (contas[key] || !g.ligado || agora - this.tentou < DE_NOVO) return;
    const descricao = String(raw.summary).replace(/\s+/g, " ").trim().slice(0, 120);
    if (!(g.contas || []).some((c) => c.vencimento === dia && foldText(c.descricao) === foldText(descricao))) {
      this.tentou = agora;
      try {
        await this.gerencia.act("nova", { descricao, valor: o.valor, vencimento: dia, repete: "nao" });
      } catch (err) {
        return this.diz(`Dia da diarista: o pagamento não foi ao GerencIA (${err.message})`);
      }
      this.log.info(`Dia da diarista: ${descricao} em Contas a pagar`);
    }
    contas[key] = dia;
    for (const velha of Object.keys(contas).slice(0, -60)) delete contas[velha];
    this.store.save();
  }

  /** Às 18h da véspera: a visita de amanhã, com o WhatsApp no aviso, e a guia que vence amanhã. */
  async avisa(o, v, agora) {
    if (v && !v.hoje) {
      const p = this.pronta(o, v, this.home.index, agora);
      const chave = `diarista|${p.key}`;
      if (!this.store.data.sent[chave]) {
        const { celulares } = this.agenda.deQuem(v.cal);
        this.store.markSent(chave, "on", celulares);
        const partes = [p.comodos.length ? `Começar por: ${p.comodos.map((c) => c.nome).join(", ")}.` : "", p.falta.length ? `Falta: ${p.falta.join(", ")}.` : ""].filter(Boolean);
        await this.agenda.envia(celulares, `🧹 ${p.titulo}, ${p.quando}`, partes.join("\n") || "Nenhum cômodo atrasado.", `cronologia-diarista-${hashDe(p.key)}`, { actions: [{ action: "URI", title: "Mandar no WhatsApp", uri: p.link }] });
      }
    }
    const guia = this.guia(o, agora);
    const chave = guia && `guia|${guia.mes}`;
    if (guia && guia.dias === 1 && !this.store.data.sent[chave]) {
      const celulares = this.agenda.todos();
      this.store.markSent(chave, "on", celulares);
      await this.agenda.envia(celulares, "🧾 A guia do eSocial vence amanhã", `É a de ${guia.mes.slice(5)}/${guia.mes.slice(0, 4)}. Depois de pagar, marque no Agora.`, "cronologia-guia");
    }
  }
}
