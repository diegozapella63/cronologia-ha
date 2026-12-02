// 1.151.2 (a lista de pendências do dono: "pode fazer todos aqui"; a sobra da 1.151.0: dentro da janela do Adicionar pelo
// CorrerIA, uma caixa de seleção (selectsheet.js) ou de horário (whenpick.js) aberta ainda punha e tirava a própria entrada no
// histórico do navegador): no ?novo=<tipo>&janela=1, o history da página anda numa pilha na memória, como o janela.js do
// ResolvIA 2.126.0 (o mesmo código). Os arquivos iguais em todos os apps ficam como estão; o Voltar é do CorrerIA.
const copia = (s) => {
  if (s == null) return null;
  try {
    return structuredClone(s);
  } catch (e) {
    return JSON.parse(JSON.stringify(s));
  }
};

/**
 * O histórico na memória da página: o pushState, o replaceState, o back, o forward, o go e o state do history deste
 * documento passam a andar numa pilha daqui, com o popstate de sempre (depois, como o do navegador); o do navegador fica
 * como estava. Para a página que é só a janela: o app continua voltando da janela de dentro para a de baixo, fechando a
 * caixa de seleção e a câmera, sem pôr nenhuma entrada no histórico do navegador. Devolve {pos, tamanho}.
 */
export function historicoNaMemoria(win = window) {
  const h = win.history;
  if (h.__naMemoria) return h.__naMemoria;
  const pilha = [copia(h.state)];
  let i = 0;
  const avisa = () => {
    const state = copia(pilha[i]);
    setTimeout(() => {
      const Ev = win.PopStateEvent;
      win.dispatchEvent(typeof Ev === "function" ? new Ev("popstate", { state }) : Object.assign(new win.Event("popstate"), { state }));
    }, 0);
  };
  const ir = (n) => {
    const j = i + n;
    if (!n || j < 0 || j >= pilha.length) return; // como o navegador: fora da pilha, nada
    i = j;
    avisa();
  };
  const api = {
    get pos() {
      return i;
    },
    get tamanho() {
      return pilha.length;
    },
  };
  Object.defineProperty(h, "state", { configurable: true, get: () => copia(pilha[i]) });
  h.pushState = (state) => {
    pilha.splice(i + 1, pilha.length, copia(state));
    i = pilha.length - 1;
  };
  h.replaceState = (state) => {
    pilha[i] = copia(state);
  };
  h.back = () => ir(-1);
  h.forward = () => ir(1);
  h.go = (n = 0) => ir(Number(n) || 0);
  h.__naMemoria = api;
  return api;
}
