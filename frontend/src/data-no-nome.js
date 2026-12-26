// A data escrita no nome (ResolvIA 2.186.0 e CronologIA 1.233.0; a ideia RE-N03): «Ligar para o dentista sexta às 10h» já vem
// com o prazo, sem IA e sem internet. O app marca o trecho no próprio campo e diz embaixo o que entendeu; um toque desfaz,
// e o trecho fica no nome. Funções puras (achaData, nomeSem) e o que a tela desenha (campoMarcado, estilosMarca). O mesmo
// arquivo no ResolvIA e no CronologIA (tools/iguais.py).
//
// Na dúvida, não marca: «pão de segunda», «segunda via», «reunião de sexta», «toda sexta» e «1/2 xícara» não são prazos.

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Sem acento e em minúsculas, com o mesmo tamanho: a posição no texto liso é a do texto da pessoa. */
const liso = (s) => [...String(s || "")].map((c) => ((x) => (x.length === c.length ? x : c))(c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())).join("");

const DIAS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
const MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, quinze: 15, vinte: 20, trinta: 30 };
const N = `\\d{1,2}|${Object.keys(NUM).join("|")}`;
const MES = `${MESES.join("|")}|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez`;
const mesDe = (t) => (/^\d/.test(t) ? Number(t) : MESES.findIndex((m) => m.startsWith(t.slice(0, 3))) + 1);

const INI = "(?<![\\p{L}\\d/])";
const FIM = "(?![\\p{L}\\d/]|[-,.:]\\d)";
/** O que vem antes da data e sai junto: «até», «para a», «no», «nesta»… */
const ANTES = /(?<![\p{L}\d])(?:(?:(?:ate|para|pra|pro)(?: [oa])?|n[oa]|em|nest[ea]|ness[ea]|est[ea]|ess[ea]) +){1,2}$/u;
/** O que vem antes e diz que a data é do nome («pão de segunda», «toda sexta», «entre segunda e quarta»). */
const DO_NOME = /(?:^|[^\p{L}\d])(?:d[eao]s?|tod[ao]s?(?: [oa]s?)?|cada|[ao]s?|u(?:m|ma)|e|ou|entre|desde|menos|exceto|pel[ao]s?|sem|dest[ea]|dess[ea])[ ,]+$/u;
/** Depois de «segunda», «terça», «quarta», «quinta» e «sexta» sozinhos (segunda via, sexta edição), só isto diz que é o dia. */
const DEPOIS_DO_DIA = /^(?:$|\s*[,.;:!?)–—-]|\s+(?:as? \d|\d{1,2}(?:h|:\d)|ao meio|ate |de (?:manha|tarde|noite)|a (?:tarde|noite)|cedo|com |para |pra |n[oa] |em |sem falta|\p{L}{2,}(?:ar|er|ir)(?![\p{L}])))/u;
/** Um intervalo («hoje ou amanhã», «dia 1 a 5») não é um prazo. */
const INTERVALO = new RegExp(`^ +(?:e|ou|a|ate|ao?) +(?:o? *dia +)?(?:\\d|amanha|${DIAS.join("|")})`, "u");
const PARTE = "(?:(?:da|de|a) (manha|tarde|noite|madrugada))";

/** A data de cada jeito de dizer: [expressão, (achado, hoje, contexto) => Date ou null]. */
const JEITOS = [
  ["depois de amanha", (m, h) => mais(h, 2)],
  ["amanha", (m, h) => mais(h, 1)],
  ["hoje(?! em dia)", (m, h) => h],
  [
    `(?:proxim[oa] )?(${DIAS.join("|")})([- ]feira)?( que vem| proxim[oa])?`,
    (m, h, { antes, depois }) => {
      const dia = DIAS.indexOf(m[1]);
      const certo = m[2] || m[3] || m[0].startsWith("proxim");
      // «segunda via», «na quinta parcela»: sem a feira, o que vem depois decide; no começo da frase, só quem não é também um número
      if (!certo && !(DEPOIS_DO_DIA.test(depois) && (antes.trim() || dia === 0 || dia >= 5 || /^\s*[,:–—-]/.test(depois))) && !(dia % 6 === 0)) return null;
      return mais(h, (dia - h.getDay() + 7) % 7 || 7);
    },
  ],
  [
    `dia (\\d{1,2})(?:(?:/| de )(\\d{1,2}|${MES})(?:(?:/| de )(\\d{4}|\\d{2}))?)?`,
    (m, h) => {
      if (m[2]) return doAno(m[1], m[2], m[3], h);
      const d = Number(m[1]);
      if (d < 1 || d > 31) return null;
      for (let k = 0; k < 3; k++) {
        const x = new Date(h.getFullYear(), h.getMonth() + k, d);
        if (x.getDate() === d && x >= h) return x;
      }
      return null;
    },
  ],
  // «3/4 de polegada» não é uma data: o mês com dois algarismos, o ano, ou um «até», «em» antes
  ["(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?", (m, h, { antes }) => (m[2].length === 2 || m[3] || ANTES.test(antes) || (Number(m[1]) > 12 && m[0] !== "24/7") ? doAno(m[1], m[2], m[3], h) : null)],
  [`(\\d{1,2}|primeiro)[oº°]? de (${MES})(?: de (\\d{4}))?`, (m, h) => doAno(m[1] === "primeiro" ? 1 : m[1], m[2], m[3], h)],
  [
    `daqui (?:a |ha )?(${N}) (dias?|semanas?|mes(?:es)?)`,
    (m, h) => {
      const n = NUM[m[1]] || Number(m[1]);
      if (!n) return null;
      if (!m[2].startsWith("mes")) return mais(h, n * (m[2][0] === "s" ? 7 : 1));
      const fim = new Date(h.getFullYear(), h.getMonth() + n + 1, 0);
      return new Date(fim.getFullYear(), fim.getMonth(), Math.min(h.getDate(), fim.getDate()));
    },
  ],
  ["semana que vem|proxima semana", (m, h) => mais(h, (8 - h.getDay()) % 7 || 7)],
  ["mes que vem|proximo mes", (m, h) => new Date(h.getFullYear(), h.getMonth() + 1, 1)],
  ["(?:proximo )?fi(?:m|nal) de semana", (m, h) => (h.getDay() === 0 ? h : mais(h, 6 - h.getDay()))],
  ["fi(?:m|nal) do mes", (m, h) => new Date(h.getFullYear(), h.getMonth() + 1, 0)],
].map(([re, data]) => [new RegExp(`${INI}(?:${re})${FIM}`, "gu"), data]);

/** O dia e o mês: o deste ano ou, se já passou, o do ano que vem; com o ano escrito, uma data que já passou não é prazo. */
function doAno(dia, mes, ano, h) {
  const d = Number(dia);
  const m = mesDe(String(mes));
  if (m < 1 || m > 12 || d < 1) return null;
  const em = (a) => ((x) => (x.getDate() === d ? x : null))(new Date(a, m - 1, d));
  if (ano) return ((x) => (x && x >= h ? x : null))(em(Number(ano) + (Number(ano) < 100 ? 2000 : 0)));
  for (let k = 0; k < 9; k++) {
    const x = em(h.getFullYear() + k); // 29 de fevereiro espera o ano que o tem
    if (x && x >= h) return x;
  }
  return null;
}

// A hora: «às 10h», «às 10:30», «às 3 da tarde», «ao meio-dia»; perto do dia, também «10h» e «às 10»
const HORA = `(\\d{1,2})(?:(?: ?h(?:oras?|s)?|:)(\\d{2})?(?:min)?)?( e meia)?(?: ${PARTE})?`;
const HORA_DEPOIS = new RegExp(`^(?: ${PARTE}| cedo)?,? +(?:(?:ate )?(as? )?${HORA}|(?:ao |ate o? ?)?(meio[- ]dia))${FIM}`, "u");
const HORA_ANTES = new RegExp(`(?:^|(?<=[^\\p{L}\\d]))(?:ate )?(?:as? ${HORA}|(?:ao )?(meio[- ]dia)),?(?: +d[eao])? +$`, "u");
const HORA_SO = new RegExp(`${INI}(?:ate )?(?:as? ${HORA}|(?:ao|ate o?) ?(meio[- ]dia))${FIM}`, "gu");

/** "10:30" dos pedaços da expressão, ou null. escrita: disse «h», «:», «da tarde» ou «e meia» (um número só não é uma hora). */
function horaDe([h, min, meia, parte, meioDia], t) {
  if (meioDia) return { hora: "12:00", escrita: true };
  let n = Number(h);
  const m = meia ? 30 : Number(min || 0);
  if (h == null || n > 23 || m > 59) return null;
  if ((parte === "tarde" || parte === "noite") && n < 12) n += 12;
  // «às 3» é de tarde; quem quer a madrugada escreve 03:00 ou «da manhã»
  else if (!parte && n >= 1 && n <= 5 && h.length === 1) n += 12;
  return { hora: `${pad(n)}:${pad(m)}`, escrita: !!(min || meia || parte || /\d ?h|\d:/.test(t)) };
}

/** Tira o trecho e o que sobrou em volta («Pagar a luz ,» vira «Pagar a luz»); no começo da frase, a maiúscula passa adiante. */
function semTrecho(texto, ini, fim) {
  const nome = `${texto.slice(0, ini)} ${texto.slice(fim)}`
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:!?])/g, "$1")
    .replace(/,+([.;:!?])/g, "$1")
    .replace(/^[\s,;:.–—-]+|[\s,;:–—-]+$/g, "");
  return ini === 0 || !texto.slice(0, ini).trim() ? nome.charAt(0).toUpperCase() + nome.slice(1) : nome;
}

/**
 * A data escrita no texto: {ini, fim, trecho, date: "2027-01-01", time: "10:00" ou null, nome: o texto sem ela}, ou null.
 * hora: a lista guarda a hora (sem isso, «às 10h» fica no nome). nao: o trecho que a pessoa desfez. Com duas, vale a última.
 */
export function achaData(texto, { now = new Date(), hora = true, nao = "" } = {}) {
  const s = String(texto || "");
  const t = liso(s);
  if (t.length !== s.length) return null;
  const hoje = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let melhor = null;
  let sobrou = true; // «Amanhã às 10h»: a frase é só a data, e o nome ficaria vazio
  const guarda = (ini, fim, dia, time) => {
    const nome = semTrecho(s, ini, fim);
    const trecho = s.slice(ini, fim);
    const recusou = liso(nao);
    if (!/\p{L}{2}/u.test(nome)) return void (sobrou = false);
    if (recusou && (liso(trecho).includes(recusou) || recusou.includes(liso(trecho)))) return void (sobrou = false);
    if (!melhor || fim > melhor.fim || (fim === melhor.fim && ini < melhor.ini)) melhor = { ini, fim, trecho, date: ymd(dia), time, nome };
  };
  for (const [re, data] of JEITOS) {
    for (const m of t.matchAll(re)) {
      let ini = m.index;
      let fim = ini + m[0].length;
      const depois = t.slice(fim);
      if (INTERVALO.test(depois)) continue;
      const dia = data(m, hoje, { antes: t.slice(0, ini), depois });
      if (!dia) continue;
      let time = null;
      const ate = t.slice(0, ini).match(ANTES);
      if (ate) ini -= ate[0].length;
      const antes = hora && t.slice(0, ini).match(HORA_ANTES);
      const h1 = antes && horaDe(antes.slice(1), antes[0]);
      if (h1 && h1.escrita) [ini, time] = [antes.index, h1.hora];
      else if (DO_NOME.test(t.slice(0, ini))) continue;
      const seg = !time && hora && depois.match(HORA_DEPOIS);
      const h2 = seg && horaDe([seg[3], seg[4], seg[5], seg[6] || seg[1], seg[7]], seg[0]);
      if (h2 && (h2.escrita || seg[2])) [fim, time] = [fim + seg[0].length, h2.hora];
      guarda(ini, fim, dia, time);
    }
  }
  if (melhor || !hora || !sobrou) return melhor;
  // só a hora: hoje ou, se já passou, amanhã
  for (const m of t.matchAll(HORA_SO)) {
    const h = horaDe(m.slice(1), m[0]);
    const antes = t.slice(0, m.index);
    if (!h || !h.escrita || DO_NOME.test(antes) || /\d\s?h?\s*$/.test(antes) || /^a (?!1(?:h|:))/.test(m[0]) || INTERVALO.test(t.slice(m.index + m[0].length))) continue;
    const [hh, mm] = h.hora.split(":").map(Number);
    const passou = now.getHours() * 60 + now.getMinutes() >= hh * 60 + mm;
    guarda(m.index, m.index + m[0].length, mais(hoje, passou ? 1 : 0), h.hora);
  }
  return melhor;
}

/** O texto igual ao do campo, por trás dele, com o trecho pintado (só a tinta: quem lê a tela ouve o botão de baixo). */
export function fundoMarcado(html, texto, achado) {
  if (!achado) return html`<div class="marca-fundo" aria-hidden="true"></div>`;
  const s = String(texto || "");
  // o espaço no fim segura a última linha, como no campo
  return html`<div class="marca-fundo" aria-hidden="true">${s.slice(0, achado.ini)}<mark>${s.slice(achado.ini, achado.fim)}</mark>${s.slice(achado.fim)} </div>`;
}

/** O campo cresceu e rola: o fundo rola junto. */
export const rolaFundo = (e) => {
  const fundo = e.target.previousElementSibling;
  if (fundo) fundo.scrollTop = e.target.scrollTop;
};

/** cor: a do trecho pintado; fundo, canto, letra e peso: os do campo do app. */
export const estilosMarca = ({ cor, fundo, canto, letra = "16px", peso = "inherit" }) => `
  .com-marca { position: relative; display: grid; border-radius: ${canto}; background: ${fundo}; }
  .com-marca > textarea, .field .com-marca > textarea { position: relative; background: transparent; }
  .marca-fundo {
    position: absolute;
    inset: 0;
    padding: 12px 14px;
    border: 1.5px solid transparent;
    font-size: ${letra};
    font-weight: ${peso};
    line-height: 1.4;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    hyphens: manual;
    overflow: hidden;
    color: transparent;
    pointer-events: none;
  }
  .marca-fundo mark { color: transparent; border-radius: 4px; background: ${cor}; box-shadow: 0 0 0 2px ${cor}; }
  /* o Safari do iPhone põe 3 px a mais dos lados dentro de um campo de texto */
  @supports (-webkit-touch-callout: none) {
    .marca-fundo { padding-inline: 17px; }
  }
  .marca-acao { width: 100%; }
  .marca-acao > span { flex: 1; min-width: 0; text-align: left; }
`;
