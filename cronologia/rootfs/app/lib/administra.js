// Só quem administra o Home Assistant importa, restaura e apaga tudo (o combinado dos 8 apps; igual nos três em Node, e o
// administra.py é o mesmo nos cinco em Python). A tela esconde os botões de quem não administra; quem decide é o servidor.
const SO = "Só quem administra o Home Assistant";
export const SO_QUEM = {
  importar: `${SO} importa dados.`,
  restaurar: `${SO} restaura uma cópia.`,
  zerar: `${SO} apaga tudo.`,
  listas: `${SO} cria listas.`,
};
export const NAO_SEI = "Não consegui conferir quem administra o Home Assistant. Espere um pouco e tente de novo.";

/**
 * A pessoa administra o Home Assistant? true, false ou, sem a resposta dele, null. ha: a conexão do app (ha.send). Sem ninguém
 * identificado (a prévia e os testes), sim só no modo de desenvolvimento (dev).
 */
export async function administra(ha, userId, dev = false) {
  if (!userId) return !!dev;
  const usuarios = await Promise.resolve()
    .then(() => ha.send({ type: "config/auth/list" }))
    .catch(() => null);
  if (!Array.isArray(usuarios)) return null;
  const u = usuarios.find((x) => x && x.id === userId);
  return !!(u && (u.is_owner || (u.group_ids || []).includes("system-admin")));
}

/** null quando a pessoa pode; senão, o que responder a ela: {code, status, message}. acao: uma chave do SO_QUEM. */
export async function recusa(ha, userId, acao, dev = false) {
  const sim = await administra(ha, userId, dev);
  if (sim) return null;
  return sim === null ? { code: "unavailable", status: 503, message: NAO_SEI } : { code: "unauthorized", status: 403, message: SO_QUEM[acao] };
}
