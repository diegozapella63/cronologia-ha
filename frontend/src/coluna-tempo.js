// 1.221.0 (CR-T17 e CO-T22: com dois compromissos ao mesmo tempo, o Acontecendo agora saía cortado em cima e embaixo; o A
// seguir perdia o botão; o Depois mostrava uma linha e um pedaço da outra): a coluna do tempo da Tela cheia (o Acontecendo
// agora, o A seguir, o Depois e o placar) em linhas inteiras, na ordem do que importa. O repartir faz a conta, sem a tela; o
// medeColuna lê as alturas; o arrumaColuna escreve o resultado (o --pn-max de cada lista, o data-medida da coluna e o
// data-apertado do placar). Quem chama é o _placarCabe do painel.js, depois de cada desenho.

/** As linhas do Depois que vêm antes do placar grande (o da 1.183.3); sem lugar para elas, o placar fica mais baixo. */
export const DEPOIS_ANTES = 3;

/**
 * livre: a altura da coluna sem o que é fixo e sem os espaços. agora, seguir e depois: {cab, linhas} (a altura do cartão sem
 * as linhas, e a de cada linha, em ordem) ou null. placar: {grande, baixo} ou null. A ordem: a primeira linha do agora e do a
 * seguir (sempre), o resto do agora, três linhas do depois, o resto do a seguir, o placar grande, o resto do depois. Uma lista
 * só ganha uma linha que cabe inteira. Devolve {agora, seguir, depois, grande}: a altura de cada cartão, null com todas as
 * linhas à vista.
 */
export function repartir({ livre, agora = null, seguir = null, depois = null, placar = null }) {
  const listas = { agora, seguir, depois };
  const n = { agora: 0, seguir: 0, depois: 0 };
  let resta = livre - (placar ? placar.baixo : 0);
  for (const l of Object.values(listas)) if (l) resta -= l.cab;
  const mais = (k, ate, sempre = false) => {
    const linhas = listas[k] ? listas[k].linhas : [];
    const fim = Math.min(ate, linhas.length);
    while (n[k] < fim && (sempre || linhas[n[k]] <= resta)) resta -= linhas[n[k]++];
    return n[k] >= fim;
  };
  mais("agora", 1, true);
  mais("seguir", 1, true);
  const tudo = [mais("agora", Infinity), mais("depois", DEPOIS_ANTES), mais("seguir", Infinity)].every(Boolean);
  const grande = Boolean(placar) && tudo && placar.grande - placar.baixo <= resta;
  if (grande) resta -= placar.grande - placar.baixo;
  mais("depois", Infinity);
  const altura = (k) => {
    const l = listas[k];
    return !l || n[k] >= l.linhas.length ? null : l.cab + l.linhas.slice(0, n[k]).reduce((a, h) => a + h, 0);
  };
  return { agora: altura("agora"), seguir: altura("seguir"), depois: altura("depois"), grande };
}

const num = (v) => parseFloat(v) || 0;
const tem = (x, c) => x.classList.contains(c);

/**
 * As alturas das linhas de uma lista: um traço com nome (.pn-sep) vai junto da linha de baixo; o .pn-now-head fica fora. De um
 * fim ao outro, e não a altura de cada uma: elas são quebradas (50,75 px), e o erro de arredondar não pode se somar.
 */
function linhasDe(lista, estilo) {
  const out = [];
  let fim = null;
  for (const x of lista.children) {
    if (!x.offsetHeight || tem(x, "pn-now-head")) continue;
    if (fim == null) fim = x.offsetTop - num(estilo(x).marginTop);
    if (tem(x, "pn-sep")) continue;
    const ate = x.offsetTop + x.offsetHeight;
    out.push(ate - fim);
    fim = ate;
  }
  return out;
}

/** O nome da lista de um cartão da coluna e onde ficam as linhas dele; um cartão fechado não é lista. */
const listaDe = (c) =>
  tem(c, "fechada") ? null : tem(c, "pn-now") ? ["agora", ".pn-now-body"] : tem(c, "pn-later") ? ["depois", ".pn-tl"] : tem(c, "hero-ev") && tem(c, "many") ? ["seguir", ".tk-list"] : null;

/**
 * O que a coluna tem agora, sem o placar (o de quem chama): {listas: {agora, seguir, depois}: {el, cab, linhas}, livre}. Um
 * cartão que encolhe (a folha, a Conversa) conta com a altura mínima; com listar false, as listas também.
 */
export function medeColuna(col, placar, estilo, listar = true) {
  const listas = { agora: null, seguir: null, depois: null };
  let livre = col.clientHeight;
  for (const c of col.children) {
    if (c === placar) continue;
    const cs = estilo(c);
    if (cs.display === "none") continue;
    livre -= num(cs.marginBottom);
    const q = listar ? listaDe(c) : null;
    const lista = q && c.querySelector(q[1]);
    if (lista) {
      const linhas = linhasDe(lista, estilo);
      // a altura do cartão inteiro, também quando a lista dele está cortada (é ela que rola)
      const inteiro = c.offsetHeight - lista.offsetHeight + lista.scrollHeight;
      listas[q[0]] = { el: c, linhas, cab: inteiro - linhas.reduce((a, h) => a + h, 0) };
    } else livre -= num(cs.flexShrink) > 0 && num(cs.minHeight) > 0 ? num(cs.minHeight) : c.offsetHeight;
  }
  return { listas, livre };
}

/** As alturas quebradas das linhas somadas: uma folga, para o último cartão não passar da coluna. */
const FOLGA = 2;

/**
 * Arruma uma coluna da Tela cheia: as listas em linhas inteiras e o placar completo (só na coluna do tempo) grande ou mais
 * baixo. Com as Tarefas do dia na mesma coluna (os blocos do CorrerIA), as listas dividem o lugar pelo CSS, como antes.
 * Empilhadas (a tela estreita, em que a página rola), nada tem altura para repartir.
 */
export function arrumaColuna(col, estilo) {
  const filhos = [...col.children];
  const pl = tem(col, "pn-time") ? filhos.find((c) => c.id === "placar-agora" && !tem(c, "compacto") && !tem(c, "fechada")) : null;
  const lado = estilo(col).overflowY === "hidden";
  const listar = lado && !filhos.some((c) => tem(c, "pn-tasks") && !tem(c, "fechada"));
  col.toggleAttribute("data-medida", listar); // o CSS da coluna medida já vale na hora de medir
  if (!lado) {
    if (pl) pl.toggleAttribute("data-apertado", false);
    return;
  }
  const { listas, livre } = medeColuna(col, pl, estilo, listar);
  let placar = null;
  let cabe = true;
  if (pl) {
    const alto = (baixo) => (pl.toggleAttribute("data-apertado", baixo), pl.offsetHeight);
    placar = { baixo: alto(true), grande: alto(false) };
    cabe = pl.scrollHeight <= pl.clientHeight + 1;
  }
  const r = repartir({ livre: livre - FOLGA, ...listas, placar });
  // com a altura que a pessoa escolheu na divisória (1.135.0), vale o que cabe nela
  if (pl) pl.toggleAttribute("data-apertado", tem(col, "alto") ? !cabe : !r.grande);
  for (const [k, l] of Object.entries(listas)) {
    if (!l) continue;
    if (r[k] == null) l.el.style.removeProperty("--pn-max");
    else l.el.style.setProperty("--pn-max", `${r[k]}px`);
  }
  col.toggleAttribute("data-medida", Object.values(listas).some(Boolean));
}
