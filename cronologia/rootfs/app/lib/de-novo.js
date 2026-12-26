// A ligação com outro app da família que não respondeu: tenta de novo em 5, 15 e 30 segundos, e depois de minuto em minuto até
// ela responder.
// Depois de uma queda de luz os apps abrem juntos, e um pode ficar pronto antes do outro.
export const DE_NOVO = [5000, 15000, 30000, 60000];

/**
 * deNovo(ler)(falhou): diz, a cada leitura, se ela falhou. A próxima tentativa fica marcada (ou sai, quando deu certo); uma
 * leitura que falha com a tentativa já marcada (uma tela que abriu) não gasta outra.
 */
export function deNovo(ler) {
  let vez = 0;
  let timer = null;
  return (falhou) => {
    if (!falhou) {
      clearTimeout(timer);
      timer = null;
      vez = 0;
    } else if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        ler();
      }, DE_NOVO[Math.min(vez++, DE_NOVO.length - 1)]);
      timer.unref?.();
    }
  };
}

/** A leitura que uma ferramenta pede, para achar o que acabou de ser cadastrado lá: espera a resposta até 8 segundos. */
export async function leAgora(ligacao, ms = 8000) {
  let relogio;
  await Promise.race([ligacao.refresh().catch(() => {}), new Promise((ok) => (relogio = setTimeout(ok, ms)))]);
  clearTimeout(relogio);
}
