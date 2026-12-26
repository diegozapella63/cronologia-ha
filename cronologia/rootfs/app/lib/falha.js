// O que a tela lê quando é o programa que falha: nunca a mensagem dele, em inglês, que vai para o registro. Igual no CronologIA
// e no MemorIA; o ResolvIA tem a mesma frase no lib/frase.js.
export const NAO_DEU = "Não deu certo. Tente de novo.";
export const DISCO_CHEIO = "O disco do Home Assistant está cheio. Nada foi salvo.";
const CHEIO = new Set(["ENOSPC", "EDQUOT"]);
const DO_PROGRAMA = [TypeError, RangeError, ReferenceError, SyntaxError];

/** A frase da tela quando o erro é do programa ou do sistema; "" quando a mensagem do erro já é do app. */
export function falhaDoPrograma(err) {
  if (err && CHEIO.has(err.code)) return DISCO_CHEIO;
  return !err || err.syscall || DO_PROGRAMA.some((E) => err instanceof E) ? NAO_DEU : "";
}
