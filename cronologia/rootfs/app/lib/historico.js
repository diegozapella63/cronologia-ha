// 1.194.0 (o dono, sobre os gráficos: «Gostei de todas as sugestões, faça todas»; «Pode seguir em todas»): o histórico que
// os gráficos que importam pedem e o app não guardava. Cada dia fechado, por calendário: as rotinas e manutenções esperadas
// e feitas, quem fez cada uma, e as doses de remédio no horário, atrasadas (com os minutos) e esquecidas; e o contador de
// cada mês. Fica em /data/historico.json (600), gravado num .tmp e trocado de uma vez: os dias por 400 dias, os meses por
// 36. Só números e os nomes de quem já está no app (quem fez), nunca o nome dos itens.
// 1.221.0: o dia fechado se acerta enquanto as marcações dele existem (acertado): o feito que veio depois do dia entra.
import fs from "node:fs";
import { parseKind, occurrenceKey, awayOn, afterStuck, milhar } from "./kinds.js";
import { umMuitos } from "./relatorio-textos.js";
import { feriado } from "./feriados.js";
import { KEEP_CHECKS_DAYS } from "./store.js";

export const DIAS_GUARDA = 400;
export const MESES_GUARDA = 36;
export const DIAS_ATRAS = 90; // na primeira vez: os últimos 90 dias (as marcações ficam 120)
export const MIN_DIAS = 14; // com menos dias que isso, o gráfico diz que ainda está juntando dados
export const MIN_MESES = 2;
export const DIAS_MARCAS = KEEP_CHECKS_DAYS; // o dia de hoje menos (DIAS_MARCAS - 1): o primeiro com todas as marcações
const DIA = 86400000;
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const pad = (n) => String(n).padStart(2, "0");
export const ymdDe = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const meioDia = (ymd) => new Date(`${ymd}T12:00:00`);
export const somaDias = (ymd, n) => ymdDe(new Date(meioDia(ymd).getTime() + n * DIA));
const entre = (a, b) => Math.round((meioDia(b) - meioDia(a)) / DIA);
const ehDia = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const ehMes = (s) => /^\d{4}-\d{2}$/.test(String(s || ""));
const nomeDe = (s) => String(s || "").trim().slice(0, 40) || "Sem nome";
const curto = (ymd) => `${Number(ymd.slice(8, 10))}/${Number(ymd.slice(5, 7))}`;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);

const vazio = () => ({ e: 0, f: 0, pes: {}, d: { t: 0, a: 0, p: 0, min: 0 } });

/** Soma o registro b em a (de um calendário, num dia ou num mês); com vezes = -1, tira (nunca abaixo de zero). */
function somar(a, b, vezes = 1) {
  const mais = (x, y) => Math.max(0, x + vezes * (y || 0));
  a.e = mais(a.e, b.e);
  a.f = mais(a.f, b.f);
  for (const [n, x] of Object.entries(b.pes || {})) {
    const o = a.pes[n] || (a.pes[n] = { r: 0, m: 0 });
    o.r = mais(o.r, x.r);
    o.m = mais(o.m, x.m);
  }
  for (const k of ["t", "a", "p", "min"]) a.d[k] = mais(a.d[k], b.d && b.d[k]);
  return a;
}

/** Um registro lido do arquivo, só com números (o que não for, sai). */
function registro(r) {
  const n = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
  const out = vazio();
  if (!r || typeof r !== "object") return out;
  out.e = n(r.e);
  out.f = Math.min(n(r.f), out.e);
  for (const [nome, x] of Object.entries(r.pes && typeof r.pes === "object" ? r.pes : {})) if (x && typeof x === "object") out.pes[nomeDe(nome)] = { r: n(x.r), m: n(x.m) };
  for (const k of ["t", "a", "p", "min"]) out.d[k] = n(r.d && r.d[k]);
  return out;
}

function limpo(raw) {
  const h = { versao: 1, desde: "", fechado: "", dias: {}, meses: {} };
  if (!raw || typeof raw !== "object") return h;
  if (ehDia(raw.desde)) h.desde = raw.desde;
  if (ehDia(raw.fechado)) h.fechado = raw.fechado;
  for (const [k, cals] of Object.entries(raw.dias && typeof raw.dias === "object" ? raw.dias : {})) {
    if (!ehDia(k) || !cals || typeof cals !== "object") continue;
    h.dias[k] = {};
    for (const [cal, r] of Object.entries(cals)) if (/^calendar\.[a-z0-9_]+$/.test(cal)) h.dias[k][cal] = registro(r);
  }
  for (const [k, cals] of Object.entries(raw.meses && typeof raw.meses === "object" ? raw.meses : {})) {
    if (!ehMes(k) || !cals || typeof cals !== "object") continue;
    h.meses[k] = {};
    for (const [cal, r] of Object.entries(cals)) if (/^calendar\.[a-z0-9_]+$/.test(cal)) h.meses[k][cal] = registro(r);
  }
  return h;
}

/** O dia de uma marcação pela chave dela (`cal|uid|2026-12-20…` ou `…|20261220T080000`). */
export function diaDaChave(key) {
  const p = String(key || "").split("|");
  const v = p[p.length - 1] || "";
  if (ehDia(v.slice(0, 10))) return v.slice(0, 10);
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
}

/**
 * 1.221.0: o dia de um feito que mudou o evento de data (a rotina que volta depois de feita, a manutenção: o `moved` da
 * marcação): o dia em que vencia (o `due` da que o calendário deixou parada no dia em que foi feita; 1.220.1); feito antes
 * de vencer, ou mais de 30 dias depois, o dia em que foi feito. Sem `moved`, o da chave.
 */
export function diaDaMarca(key, chk) {
  const m = (chk && chk.moved) || {};
  const vencia = String(m.due || m.start || "").slice(0, 10);
  if (!ehDia(vencia)) return diaDaChave(key);
  return ehDia(m.day) && (m.day < vencia || entre(vencia, m.day) > 30) ? m.day : vencia;
}

/**
 * 1.221.0: a marcação debaixo da chave de um evento é de outra vez? A rotina que volta depois de feita, feita antes da hora,
 * cai de novo na mesma data (a outraVez do kinds.js): a marcação conta no dia dela, e esta vez ainda está por fazer.
 */
export const deOutraVez = (key, chk, ymd) => !!(chk && chk.moved) && diaDaMarca(key, chk) !== ymd;

/** 1.221.0: a vez de antes ainda está na agenda? (a manutenção que alguém pôs de volta no dia dela: ela está por fazer) */
export const voltou = (chk, vistas) => !!chk.moved && vistas.has(`${chk.moved.cal}|${chk.moved.uid}|${chk.moved.start}`);

/** 1.221.0: o dia que não conta para uma rotina, como no Agora: o das férias e, na que pula feriados, o feriado. */
export const foraDoDia = (k, dia, { ferias = null, feriados = true } = {}) => k.kind === "rotina" && (awayOn(ferias, dia) || (feriados && !!k.skipHolidays && !!feriado(dia)));

// os minutos da hora da dose até o fim do dia dela
const ateMeiaNoite = (ms) => {
  const d = new Date(ms);
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 60000);
};

/**
 * Os dias de `desde` a `ate` (os dois inclusive): {dia: {calendário: registro}}, das ocorrências dos calendários e das
 * marcações. Rotina e manutenção: esperada, e feita com a marcação (quem fez, pelo `by` dela); a que voltou depois de feita
 * (o evento já foi para a próxima data) conta pela marcação, no dia dela (diaDaMarca). Remédio: com a marcação, no horário
 * até `late` minutos depois da hora, atrasada depois disso (os minutos somam; a marcada noutro dia, até a meia-noite do dia
 * dela); sem ela, esquecida. O Pular não conta em nada, nem a rotina não feita num dia que não conta (foraDoDia: ferias, o
 * Dias fora já limpo, e feriados, a opção), nem a cópia antiga que ficou no calendário (`copias`, as chaves, do índice;
 * 1.220.1).
 */
export function resumoDosDias({ calendars = [], checks = {}, desde, ate, late = 30, ferias = null, feriados = true, copias = [] }) {
  const sobras = new Set(copias);
  const out = {};
  const reg = (ymd, cal) => {
    const dia = out[ymd] || (out[ymd] = {});
    return dia[cal] || (dia[cal] = vazio());
  };
  const fez = (r, by, kind) => {
    r.f += 1;
    const o = r.pes[nomeDe(by)] || (r.pes[nomeDe(by)] = { r: 0, m: 0 });
    o[kind === "rotina" ? "r" : "m"] += 1;
  };
  const vistas = new Set();
  const cals = new Set();
  for (const cal of calendars) {
    cals.add(cal.entity_id);
    for (const ev of cal.events || []) {
      const ymd = String(ev.start || "").slice(0, 10);
      if (!ehDia(ymd) || ymd < desde || ymd > ate) continue;
      const k = parseKind(ev.description);
      if (!k || !["rotina", "manutencao", "remedio"].includes(k.kind)) continue;
      const key = occurrenceKey(cal.entity_id, ev);
      const outra = deOutraVez(key, checks[key], ymd);
      const chk = outra ? null : checks[key];
      // a cópia antiga e a que o calendário deixou parada no dia em que já foi feita não são uma vez por fazer
      if (!chk && (sobras.has(key) || (outra && afterStuck(ev, k)))) continue;
      if (!outra) vistas.add(key);
      if ((chk && chk.skipped) || (!chk && foraDoDia(k, ymd, { ferias, feriados }))) continue;
      const r = reg(ymd, cal.entity_id);
      if (k.kind === "remedio") {
        if (!chk) r.d.p += 1;
        else {
          const hora = ehDia(ev.start) ? NaN : Date.parse(ev.start);
          const atraso = Number.isFinite(hora) ? Math.round((Date.parse(chk.at) - hora) / 60000) : 0;
          if (atraso > late) {
            r.d.a += 1;
            r.d.min += Math.min(atraso, Math.max(late + 1, ateMeiaNoite(hora)));
          } else r.d.t += 1;
        }
      } else {
        r.e += 1;
        if (chk) fez(r, chk.by, k.kind);
      }
    }
  }
  // a que voltou depois de feita: o evento foi para a próxima data, fica a marcação
  for (const [key, chk] of Object.entries(checks)) {
    if (vistas.has(key) || !chk || chk.skipped || !["rotina", "manutencao"].includes(chk.kind) || voltou(chk, vistas)) continue;
    const cal = (chk.moved && chk.moved.cal) || key.split("|")[0];
    const ymd = diaDaMarca(key, chk);
    if (!cals.has(cal) || !ymd || ymd < desde || ymd > ate) continue;
    const r = reg(ymd, cal);
    r.e += 1;
    fez(r, chk.by, chk.kind);
  }
  return out;
}

/** O registro de um dia fechado com o que as marcações dizem agora, ou null (nada a mais do que já estava). */
function melhor(velho, novo) {
  const nomes = (p) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b)));
  const feitas = novo.f > velho.f || (novo.f > 0 && novo.f === velho.f && nomes(novo.pes) !== nomes(velho.pes));
  const [antes, agora] = [velho.d, novo.d];
  const tomadas = agora.t + agora.a;
  const doses = tomadas > antes.t + antes.a;
  if (!feitas && !doses) return null;
  return {
    e: feitas ? Math.max(velho.e, novo.f) : velho.e,
    f: feitas ? novo.f : velho.f,
    pes: feitas ? novo.pes : velho.pes,
    d: doses ? { t: agora.t, a: agora.a, p: Math.max(0, antes.t + antes.a + antes.p - tomadas), min: agora.min } : antes,
  };
}

/**
 * 1.221.0 (o Relatório não contava a manutenção nem a rotina feitas depois do dia delas): os dias já fechados com o que as
 * marcações dizem agora. `dias`: o resumoDosDias dos mesmos dias. Só para mais: um dia nunca perde um feito nem um esperado
 * (a série que mudou ou saiu do calendário não apaga o que foi feito); o contador do mês anda junto. Devolve outro
 * histórico (o de antes fica como está) ou, sem nada novo, o mesmo.
 */
export function acertado(h, dias) {
  let out = h;
  for (const [d, porCal] of Object.entries(dias)) {
    if (!h.dias[d]) continue;
    for (const [cal, novo] of Object.entries(porCal)) {
      const velho = registro(h.dias[d][cal]);
      const r = melhor(velho, novo);
      if (!r) continue;
      if (out === h) out = { ...h, dias: { ...h.dias }, meses: { ...h.meses } };
      out.dias[d] = { ...out.dias[d], [cal]: r };
      const mes = out.meses[d.slice(0, 7)] || {};
      const soma = somar(somar(somar(vazio(), mes[cal] || {}), velho, -1), r);
      for (const [n, x] of Object.entries(soma.pes)) if (!x.r && !x.m) delete soma.pes[n];
      out.meses[d.slice(0, 7)] = { ...mes, [cal]: soma };
    }
  }
  return out;
}

export class Historico {
  constructor({ arquivo, log = null }) {
    this.arquivo = arquivo;
    this.log = log;
    this.dados = null;
  }

  ler() {
    if (this.dados) return this.dados;
    let raw = null;
    try {
      raw = JSON.parse(fs.readFileSync(this.arquivo, "utf8"));
    } catch {
      raw = null;
    }
    this.dados = limpo(raw);
    return this.dados;
  }

  /** De que dia até que dia fechar agora: [desde, ate] ou null (já está em dia). Na primeira vez, os últimos 90 dias. */
  falta(hoje) {
    const h = this.ler();
    const ate = somaDias(hoje, -1);
    const desde = h.fechado ? somaDias(h.fechado, 1) : somaDias(hoje, -DIAS_ATRAS);
    const limite = somaDias(hoje, -DIAS_ATRAS);
    const de = desde < limite ? limite : desde;
    return de <= ate ? [de, ate] : null;
  }

  /** Fecha os dias de `desde` a `ate` com o que resumoDosDias deu: cada um no mês dele; guarda e poda o velho. */
  fechar(dias, desde, ate) {
    const h = this.ler();
    for (let d = desde; d <= ate; d = somaDias(d, 1)) {
      if (h.fechado && d <= h.fechado) continue;
      const porCal = dias[d] || {};
      h.dias[d] = porCal;
      const mes = h.meses[d.slice(0, 7)] || (h.meses[d.slice(0, 7)] = {});
      for (const [cal, r] of Object.entries(porCal)) somar(mes[cal] || (mes[cal] = vazio()), r);
    }
    if (!h.desde || desde < h.desde) h.desde = desde;
    if (!h.fechado || ate > h.fechado) h.fechado = ate;
    const corteDia = somaDias(ate, -DIAS_GUARDA);
    for (const d of Object.keys(h.dias)) if (d <= corteDia) delete h.dias[d];
    if (h.desde <= corteDia) h.desde = somaDias(corteDia, 1);
    const meses = Object.keys(h.meses).sort();
    for (const m of meses.slice(0, Math.max(0, meses.length - MESES_GUARDA))) delete h.meses[m];
    this.gravar();
  }

  /** 1.221.0: acerta os dias já fechados (o acertado) e guarda; devolve quantos dias mudaram. */
  acertar(dias) {
    const h = this.ler();
    const novo = acertado(h, dias);
    if (novo === h) return 0;
    this.dados = novo;
    this.gravar();
    return Object.keys(novo.dias).filter((d) => novo.dias[d] !== h.dias[d]).length;
  }

  gravar() {
    const tmp = `${this.arquivo}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.dados), { mode: 0o600 });
    fs.renameSync(tmp, this.arquivo);
  }
}

// ------------------------------------------------------------------ os gráficos, do histórico

// de um calendário (cal) ou de todos, menos os de `fora` (1.221.0: os ocultos, que o Relatório também não lista)
const doCal = (porCal, cal, fora = null) => {
  const out = vazio();
  for (const [c, r] of Object.entries(porCal || {})) if ((!cal || c === cal) && !(fora && fora.has(c))) somar(out, r);
  return out;
};

/** 1.221.0: a soma dos dias fechados de `de` a `ate`, com o primeiro que tem registro (desde; "" sem nenhum). */
export function somaDosDias(h, { de, ate, cal = "", fora = null }) {
  const out = vazio();
  let desde = "";
  for (let d = h.desde && de < h.desde ? h.desde : de; d <= ate; d = somaDias(d, 1)) {
    if (!h.dias[d]) continue;
    if (!desde) desde = d;
    somar(out, doCal(h.dias[d], cal, fora));
  }
  return { ...out, desde };
}

/** As semanas, os dias ou os meses do período (até 13 colunas, ou os dias com até 14). */
function baldes(inicio, fim) {
  const n = entre(inicio, fim) + 1;
  const out = [];
  if (n <= 14) {
    for (let d = inicio; d <= fim; d = somaDias(d, 1)) out.push({ de: d, ate: d, rotulo: curto(d) });
  } else if (n <= 100) {
    for (let ate = fim; ate >= inicio; ate = somaDias(ate, -7)) {
      const de = somaDias(ate, -6) < inicio ? inicio : somaDias(ate, -6);
      out.unshift({ de, ate, rotulo: curto(de) });
    }
  } else {
    let m = fim.slice(0, 7);
    while (`${m}-31` >= inicio && out.length < 13) {
      const de = `${m}-01` < inicio ? inicio : `${m}-01`;
      const ultimo = ymdDe(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0));
      out.unshift({ de, ate: ultimo > fim ? fim : ultimo, rotulo: MESES[Number(m.slice(5, 7)) - 1] });
      const y = Number(m.slice(0, 4));
      const mm = Number(m.slice(5, 7));
      m = mm === 1 ? `${y - 1}-12` : `${y}-${pad(mm - 1)}`;
    }
  }
  return out;
}

/**
 * Os três gráficos que vêm do histórico, no período (os dias fechados: até ontem) e no calendário escolhido:
 * quemFaz (por pessoa e ao longo do tempo), doses (o calendário dos dias) e mensal (feito × esperado dos últimos 12
 * meses). Cada um com a frase que diz se a notícia é boa ou ruim (sinal: bom, ruim, neutro) e `ainda` quando falta
 * histórico. fora: os calendários que não entram (os ocultos).
 */
export function graficosDoHistorico(h, { inicio, fim, cal = "", hoje, fora = null }) {
  const ontem = somaDias(hoje, -1);
  const ate = fim > ontem ? ontem : fim;
  const de = h.desde && inicio < h.desde ? h.desde : inicio;
  const temDias = h.fechado && h.desde ? entre(h.desde, h.fechado) + 1 : 0;
  const dias = [];
  if (h.desde && de <= ate) for (let d = de; d <= ate; d = somaDias(d, 1)) if (h.dias[d]) dias.push([d, doCal(h.dias[d], cal, fora)]);
  const ainda = temDias < MIN_DIAS ? `Ainda juntando dados: o gráfico aparece com 2 semanas de histórico (${umMuitos(temDias, "dia", "dias")} até agora).` : "";

  // quem faz o quê
  const pessoas = new Map();
  for (const [, r] of dias) {
    for (const [nome, x] of Object.entries(r.pes)) {
      const p = pessoas.get(nome) || { nome, rotinas: 0, manutencoes: 0, total: 0 };
      p.rotinas += x.r;
      p.manutencoes += x.m;
      p.total += x.r + x.m;
      pessoas.set(nome, p);
    }
  }
  const lista = [...pessoas.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"));
  const nomeadas = lista.filter((p) => p.nome !== "Todos" && p.nome !== "Sem nome");
  const totNomeadas = nomeadas.reduce((s, p) => s + p.total, 0);
  for (const p of lista) p.pct = totNomeadas && nomeadas.includes(p) ? Math.round((p.total / totNomeadas) * 100) : null;
  const serie = de <= ate ? baldes(de, ate).map((b) => {
    const valores = {};
    for (const [d, r] of dias) if (d >= b.de && d <= b.ate) for (const [nome, x] of Object.entries(r.pes)) valores[nome] = (valores[nome] || 0) + x.r + x.m;
    return { ...b, valores };
  }) : [];
  let qf;
  if (ainda) qf = { frase: ainda, sinal: "neutro" };
  else if (!lista.length) qf = { frase: "Ninguém marcou rotina ou manutenção feita no período.", sinal: "ruim" };
  else if (nomeadas.length < 2) qf = { frase: nomeadas.length ? `Só ${nomeadas[0].nome} marcou feito no período.` : "Os feitos do período não dizem quem fez.", sinal: "neutro" };
  else {
    const [a, b] = nomeadas;
    qf = a.pct >= 70
      ? { frase: `${a.nome} fez ${a.pct}% do que foi feito: a casa está pesando para ${a.nome}.`, sinal: "ruim" }
      : { frase: `Bem dividido: ${a.nome} fez ${a.pct}% e ${b.nome}, ${b.pct}%.`, sinal: "bom" };
  }
  const quemFaz = { pessoas: lista, serie, ...qf, ainda: !!ainda };
  const esperadas = dias.reduce((s, [, r]) => ({ e: s.e + r.e, f: s.f + r.f }), { e: 0, f: 0 });

  // as doses
  const t = dias.reduce((s, [, r]) => ({ t: s.t + r.d.t, a: s.a + r.d.a, p: s.p + r.d.p, min: s.min + r.d.min }), { t: 0, a: 0, p: 0, min: 0 });
  const total = t.t + t.a + t.p;
  const media = t.a ? Math.round(t.min / t.a) : 0;
  let df;
  if (ainda) df = { frase: ainda, sinal: "neutro" };
  else if (!total) df = { frase: "Nenhuma dose de remédio no período.", sinal: "neutro" };
  else if (t.p) df = { frase: `${umMuitos(t.p, "dose esquecida", "doses esquecidas")}${t.a ? ` e ${umMuitos(t.a, "atrasada", "atrasadas")}` : ""} de ${milhar(total)}: veja os remédios abaixo.`, sinal: "ruim" };
  else if (t.a) df = { frase: `Nenhuma esquecida, mas ${umMuitos(t.a, "dose tomada", "doses tomadas")} com atraso (em média ${media} min).`, sinal: t.a * 10 > total ? "ruim" : "neutro" };
  else df = { frase: `Todas as ${milhar(total)} doses no horário.`, sinal: "bom" };
  const diasDose = [];
  if (de <= ate) for (let d = de; d <= ate; d = somaDias(d, 1)) {
    const r = h.dias[d] ? doCal(h.dias[d], cal, fora).d : null;
    diasDose.push({ dia: d, t: r ? r.t : 0, a: r ? r.a : 0, p: r ? r.p : 0, sem: !r });
  }
  const doses = { dias: diasDose, ...t, total, media, ...df, ainda: !!ainda };

  // feito × esperado por mês (os 12 últimos, com o de agora até ontem)
  const meses = Object.keys(h.meses).sort().slice(-12).map((m) => {
    const r = doCal(h.meses[m], cal, fora);
    const dt = r.d.t + r.d.a + r.d.p;
    return { mes: m, rotulo: MESES[Number(m.slice(5, 7)) - 1], esperado: r.e, feito: r.f, pct: pct(r.f, r.e), doses: dt, tomadas: r.d.t + r.d.a, dosesPct: pct(r.d.t + r.d.a, dt) };
  });
  const cheios = meses.filter((m) => m.mes < hoje.slice(0, 7) && m.pct !== null);
  let mf;
  if (cheios.length < MIN_MESES) mf = { frase: `Ainda juntando dados: o gráfico compara os meses quando houver ${MIN_MESES} meses fechados com rotinas ou manutenções.`, sinal: "neutro", ainda: true };
  else {
    const [a, b] = cheios.slice(-2).reverse();
    const nome = MESES_LONGOS[Number(a.mes.slice(5, 7)) - 1];
    const antes = MESES_LONGOS[Number(b.mes.slice(5, 7)) - 1];
    const cap = nome[0].toUpperCase() + nome.slice(1);
    mf = a.pct > b.pct + 2
      ? { frase: `${cap}: ${a.pct}% do esperado, melhor que ${antes} (${b.pct}%).`, sinal: "bom" }
      : a.pct < b.pct - 2
        ? { frase: `${cap}: ${a.pct}% do esperado, pior que ${antes} (${b.pct}%).`, sinal: "ruim" }
        : { frase: `${cap}: ${a.pct}% do esperado, como ${antes} (${b.pct}%).`, sinal: a.pct >= 80 ? "bom" : "neutro" };
    mf.ainda = false;
  }
  const mensal = { meses, ...mf };

  return { quemFaz, doses, mensal, feitas: { ...esperadas, pct: pct(esperadas.f, esperadas.e) }, ate, temDias };
}

const max24 = (xs) => xs.slice(-24);
const nm = (s) => String(s || "").slice(0, 40);
// 1.195.0: quando vem (hoje, amanhã ou o dia, e a hora; o que começou antes de hoje e não acabou: hoje) e os 3 primeiros
// pelo nome, como no detalhe do InventarIA («e mais N»)
const quandoVem = (hoje, dia, hora = "") => `${dia <= hoje ? "hoje" : dia === somaDias(hoje, 1) ? "amanhã" : `em ${curto(dia)}`}${hora && dia >= hoje ? ` às ${hora}` : ""}`;
const proximos = (xs) => xs.slice(0, 3).map((x) => `${String(x.titulo || "").slice(0, 30).trim() || "(sem título)"} ${x.quando}`).join("; ") + (xs.length > 3 ? ` e mais ${xs.length - 3}` : "");

/**
 * 1.194.0: a ferramenta indicadores do CorrerIA (o contrato do config/graficos: {app, em, itens, mensal, pessoas?,
 * graficos?}). Os 30 dias até ontem vêm do histórico; o de agora (atrasadas, vencidas, contas), do índice (ix);
 * pontos: {pontos, pontosFrase} do relatório dos 30 dias, só com o placar ligado (sem ele, null: nada de pontos).
 * 1.195.0: compromissos: [{titulo, dia, hora}] de hoje até daqui a 7 dias, lidos na hora pela ferramenta (null: sem o item);
 * semResposta: os calendários que não responderam.
 */
export function indicadores({ hoje, h, ix = {}, pontos = null, comGraficos = false, compromissos = null, semResposta = [] }) {
  const g = graficosDoHistorico(h, { inicio: somaDias(hoje, -30), fim: somaDias(hoje, -1), hoje });
  const juntando = g.temDias < MIN_DIAS ? ` (juntando dados: ${umMuitos(g.temDias, "dia", "dias")} de histórico)` : "";
  const itens = [];
  const fe = g.feitas;
  if (fe.e) itens.push({ id: "feito_esperado", titulo: "Rotinas e manutenções feitas (30 dias)", valor: fe.pct, unidade: "%", sinal: fe.pct >= 80 ? "bom" : fe.pct < 60 ? "ruim" : "neutro", detalhe: `${fe.f} de ${fe.e}${juntando}` });
  const atrasadas = (ix.routines || []).filter((r) => r.late > 0 && !r.done).length;
  itens.push({ id: "rotinas_atrasadas", titulo: "Rotinas atrasadas agora", valor: atrasadas, unidade: "itens", sinal: atrasadas ? "ruim" : "bom" });
  const vencidas = (ix.maint || []).filter((m) => m.state === "vencida").length;
  itens.push({ id: "manutencoes_vencidas", titulo: "Manutenções vencidas", valor: vencidas, unidade: "itens", sinal: vencidas ? "ruim" : "bom" });
  // 1.195.0 (o «vence logo» do CorrerIA lê os ids em _14_dias e _7_dias): as que vencem de hoje até daqui a 14 dias, as
  // próximas pelo nome; é aviso, não notícia ruim (a vencida já está em manutencoes_vencidas)
  const em14 = (ix.maint || []).filter((m) => m.state !== "vencida" && m.days >= 0 && m.days <= 14).sort((a, b) => a.days - b.days);
  itens.push({ id: "manutencoes_14_dias", titulo: "Manutenções nos próximos 14 dias", valor: em14.length, unidade: "manutenções", sinal: "neutro", ...(em14.length ? { detalhe: proximos(em14.map((m) => ({ titulo: m.summary, quando: quandoVem(hoje, m.due) }))) } : {}) });
  const d = g.doses;
  if (d.total) {
    itens.push({ id: "doses_esquecidas", titulo: "Doses esquecidas (30 dias)", valor: d.p, unidade: "doses", sinal: d.p ? "ruim" : "bom", detalhe: `de ${d.total}${juntando}` });
    itens.push({ id: "doses_atrasadas", titulo: "Doses tomadas com atraso (30 dias)", valor: d.a, unidade: "doses", sinal: d.a * 10 > d.total ? "ruim" : d.a ? "neutro" : "bom", ...(d.a ? { detalhe: `em média ${d.media} min` } : {}) });
  }
  const contas = (ix.bills || []).filter((b) => !b.paid);
  const atrasadasC = contas.filter((b) => b.overdue).length;
  const ate14 = somaDias(hoje, 14);
  const prox = contas.filter((b) => !b.overdue && b.due >= hoje && b.due <= ate14);
  const soma = prox.reduce((s, b) => s + (Number(b.value) || 0), 0);
  itens.push({ id: "contas_atrasadas", titulo: "Contas atrasadas", valor: atrasadasC, unidade: "contas", sinal: atrasadasC ? "ruim" : "bom" });
  itens.push({ id: "contas_14_dias", titulo: "Contas nos próximos 14 dias", valor: prox.length, unidade: "contas", sinal: "neutro", ...(soma ? { detalhe: `R$ ${soma.toFixed(2).replace(".", ",")}` } : {}) });
  // 1.195.0: os compromissos de hoje até daqui a 7 dias, os próximos pelo nome; a agenda cheia não é boa nem ruim
  if (compromissos) {
    const cs = compromissos.map((c) => ({ titulo: c.titulo, quando: quandoVem(hoje, c.dia, c.hora) }));
    const det = [proximos(cs), semResposta.length ? `sem resposta: ${semResposta.join(", ")}` : ""].filter(Boolean).join(" · ");
    itens.push({ id: "compromissos_7_dias", titulo: "Compromissos nos próximos 7 dias", valor: cs.length, unidade: "compromissos", sinal: "neutro", ...(det ? { detalhe: det } : {}) });
  }
  const mensal = Object.keys(h.meses).sort().slice(-12).map((m) => {
    const r = doCal(h.meses[m], "");
    return { mes: m, feito_esperado: pct(r.f, r.e), doses_esquecidas: r.d.p, doses_atrasadas: r.d.a, doses_no_horario: r.d.t };
  });
  const out = { app: "cronologia", em: hoje, itens, mensal };
  const pessoas = {};
  for (const p of g.quemFaz.pessoas) pessoas[nm(p.nome)] = { feitas_30_dias: p.total };
  if (pontos) for (const p of pontos.pontos) pessoas[nm(p.nome)] = { ...(pessoas[nm(p.nome)] || { feitas_30_dias: 0 }), pontos_30_dias: p.pontos };
  if (Object.keys(pessoas).length) out.pessoas = pessoas;
  if (comGraficos) {
    const ainda = (x) => (x.ainda ? { ainda: x.frase } : {});
    out.graficos = [
      { id: "quem_faz", titulo: "Quem faz o quê", pergunta: "Quem está fazendo as rotinas e manutenções da casa?", sinal: g.quemFaz.sinal, frase: g.quemFaz.frase, serie: max24(g.quemFaz.pessoas.map((p) => ({ nome: nm(p.nome), rotinas: p.rotinas, manutencoes: p.manutencoes }))), ...ainda(g.quemFaz) },
      { id: "doses", titulo: "Doses de remédio", pergunta: "Os remédios estão sendo tomados no horário?", sinal: d.sinal, frase: d.frase, serie: max24(d.dias.filter((x) => !x.sem).map((x) => ({ dia: x.dia, no_horario: x.t, atrasadas: x.a, esquecidas: x.p }))), ...ainda(d) },
      { id: "feito_esperado", titulo: "Feito × esperado por mês", pergunta: "A casa está dando conta do que precisa ser feito?", sinal: g.mensal.sinal, frase: g.mensal.frase, serie: g.mensal.meses.map((m) => ({ mes: m.mes, pct: m.pct, doses_pct: m.dosesPct })), ...ainda(g.mensal) },
    ];
    if (pontos) out.graficos.push({ id: "pontos", titulo: "Pontos por pessoa", pergunta: "Quem está na frente no placar?", sinal: pontos.pontosFrase.sinal, frase: pontos.pontosFrase.frase, serie: max24(pontos.pontos.map((p) => ({ nome: nm(p.nome), n: p.pontos }))) });
  }
  return out;
}
