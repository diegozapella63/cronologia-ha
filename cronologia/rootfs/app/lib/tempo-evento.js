// 1.237.0 (CR-N04): o tempo na hora de um compromisso, pela previsão do Home Assistant. Puro: o servidor (a véspera, a ferramenta da
// agenda) e a tela (a linha e a ficha) fazem a mesma conta. A previsão é a de casa: {horas: [[instante, graus, chance, mm, como]],
// dias: [[AAAA-MM-DD, máxima, mínima, chance, mm, como]]}; o que o serviço de tempo não diz vem null.
const HORA = 3600000;
const CHANCE = 50; // por cento: daí para cima, chove
const MM = 0.2; // sem a chance, a chuva da hora
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const soDia = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const chove = (chance, mm, como) => (chance != null ? chance >= CHANCE : mm != null ? mm >= MM : /rain|pouring|hail/.test(como || ""));

/** Uma reunião pela internet: a chuva não muda nada. */
export const pelaInternet = (local) => /https?:\/\/|\b(meet\.google|google meet|zoom\.us|zoom|teams\.microsoft|microsoft teams|skype|online|on-line|videochamada)\b/i.test(local || "");

/**
 * {hora, chove, chance, como, graus} (a hora em que a chuva começa) ou, sem a previsão da hora, {dia: true, chove, chance, como, max,
 * min}; null: sem previsão, ou já passou. start e end: Date, ou o AAAA-MM-DD do dia todo.
 */
export function tempoDoEvento(prev, { start, end }, agora = Date.now()) {
  if (!prev) return null;
  const dia = soDia(start);
  const [de, ate] = dia ? [new Date(`${start}T00:00:00`), new Date(`${end}T00:00:00`)] : [new Date(start), new Date(end)];
  if (!(ate > agora) && !(+ate === +de && de > agora)) return null;
  if (!dia && ate - de <= 12 * HORA) {
    // o que falta dele: do começo (ou de agora) ao fim, pelas horas cheias
    const t0 = Math.floor(Math.max(+de, agora) / HORA) * HORA;
    const horas = (prev.horas || []).filter(([t]) => t >= t0 && (t < +ate || t === t0));
    if (horas.length && horas[0][0] < t0 + HORA) {
      const molha = horas.find(([, , chance, mm, como]) => chove(chance, mm, como));
      const [t, , chance, , como] = molha || horas[0];
      return { hora: Math.max(t, Math.floor(+de / HORA) * HORA), chove: !!molha, chance, como, graus: horas[0][1] };
    }
  }
  const d = (prev.dias || []).find(([x]) => x === ymd(new Date(Math.max(+de, agora))));
  return d ? { dia: true, chove: chove(d[3], d[4], d[5]), chance: d[3], como: d[5], max: d[1], min: d[2] } : null;
}

/** «Chuva às 16h · 24°», «24°»; sem a previsão da hora, a do dia: «Chuva no dia · 18° a 27°». */
export function tempoTexto(t) {
  if (!t) return "";
  const g = (n) => (n == null ? "" : `${Math.round(n)}°`);
  const graus = t.dia ? [g(t.min), g(t.max)].filter(Boolean).join(" a ") : g(t.graus);
  return [t.chove ? (t.dia ? "Chuva no dia" : `Chuva às ${new Date(t.hora).getHours()}h`) : "", graus].filter(Boolean).join(" · ");
}
