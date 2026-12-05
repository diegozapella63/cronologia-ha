// 1.168.0 (o dono: "o recurso de trazer de mensagem ou foto deve valer para todos os tipos e não só EVENTO"): o Trazer de
// mensagem ou foto do Novo › Tarefa, Remédio, Conta, Rotina e Manutenção. O servidor devolve um item só (o cleanItem do
// lib/ai.js), e aqui ele vira os campos da janela daquele tipo: só o que veio, o resto fica como a janela estava.

/** Os tipos que a IA lê um por vez, com o nome que o aviso usa («Não encontrei uma conta nessa mensagem»). */
export const TIPOS_LIDOS = {
  tarefa: "uma tarefa",
  remedio: "um remédio",
  conta: "uma conta",
  rotina: "uma rotina",
  manutencao: "uma manutenção",
};

const FREQ_ROTINA = { daily: "diario", weekly: "semana", monthly: "mensal" };
const REPETE_CONTA = { monthly: "mensal", yearly: "anual" };

/** O item lido (cleanItem) → o que muda no formulário `f` do Novo daquele tipo. */
export function camposLidos(tipo, item, f = {}) {
  if (!item || !TIPOS_LIDOS[tipo]) return {};
  const ch = { title: item.title || f.title || "" };
  if (item.notes) ch.notes = item.notes;
  if (tipo === "tarefa") {
    if (item.date) Object.assign(ch, { date: item.date, noDue: false });
    if (item.time) Object.assign(ch, { timed: true, time: item.time });
    return ch;
  }
  if (tipo === "remedio") {
    if (item.dose) ch.dose = item.dose;
    if (item.times && item.times.length) ch.times = [...item.times];
    if (item.date) ch.date = item.date;
    if (item.days > 0) Object.assign(ch, { dur: "dias", days: item.days });
    return ch;
  }
  if (tipo === "conta") {
    if (item.value > 0) ch.value = item.value.toFixed(2).replace(".", ",");
    if (item.date) ch.date = item.date;
    ch.repeat = REPETE_CONTA[item.repeat] || "nao";
    return ch;
  }
  if (tipo === "rotina") {
    if (item.time) Object.assign(ch, { allDay: false, times: [item.time], period: "" });
    else if (item.period) Object.assign(ch, { allDay: true, period: item.period });
    if (FREQ_ROTINA[item.repeat]) ch.freq = FREQ_ROTINA[item.repeat];
    if (item.repeat === "weekly" && item.weekdays && item.weekdays.length) ch.byday = [...item.weekdays];
    if (item.date) ch.date = item.date;
    return ch;
  }
  if (item.every_n > 0 && item.every_unit) ch.every = { n: item.every_n, unit: item.every_unit };
  if (item.last) ch.last = item.last;
  return ch;
}
