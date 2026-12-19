// A cor de cada pessoa e pet da casa (CronologIA 1.213.0; o dono: "também termos cores para as pessoas e pets e os botões
// se entenderem nessas cores em todos os apps"). A cor mora na CronologIA (Mais › Família) e vai no `pessoas` do
// share/cronologia/integracao.json: [{nome, pet, cor}], com a cor sempre preenchida (o id da paleta de 12, o mesmo em todos
// os apps). Este arquivo é igual na CronologIA, no ResolvIA e no MemorIA (tools/iguais.py) e não usa nada do Node, porque a
// tela também o importa: o servidor limpa a lista (`pessoasDaCronologia`) e a tela acha a pessoa pelo nome (`pessoaPorNome`).

export const CORES_PESSOAS = ["vermelho", "coral", "laranja", "ouro", "verde", "menta", "turquesa", "azul", "indigo", "lilas", "rosa", "grafite"];
const MAX = 80;

const dobra = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

/** O `pessoas` de um integracao.json da CronologIA já lido (JSON.parse), limpo: [{nome, pet, cor}], até 80; sem ele, []. */
export function pessoasDaCronologia(j) {
  const lista = j && Array.isArray(j.pessoas) ? j.pessoas : [];
  const out = [];
  for (const p of lista) {
    if (out.length >= MAX) break;
    if (!p || typeof p.nome !== "string" || !p.nome.trim() || !CORES_PESSOAS.includes(p.cor)) continue;
    const nome = p.nome.trim().slice(0, 40);
    if (out.some((x) => dobra(x.nome) === dobra(nome))) continue;
    out.push({ nome, pet: p.pet === true, cor: p.cor });
  }
  return out;
}

/**
 * A pessoa de um nome numa lista [{nome ou name, …}]: o nome inteiro sem acento nem maiúscula; senão o primeiro nome, se
 * só uma pessoa da lista tem esse primeiro nome. Sem achar: null (o botão fica neutro).
 */
export function pessoaPorNome(lista, nome) {
  const f = dobra(nome);
  if (!f || !Array.isArray(lista)) return null;
  const nomeDe = (p) => dobra((p && (p.nome != null ? p.nome : p.name)) || "");
  const exato = lista.find((p) => nomeDe(p) === f);
  if (exato) return exato;
  const primeiro = f.split(" ")[0];
  const hits = lista.filter((p) => nomeDe(p).split(" ")[0] === primeiro);
  return hits.length === 1 ? hits[0] : null;
}

/** A cor (o id da paleta) da pessoa de um nome, ou "" (neutro). */
export function corDaPessoa(lista, nome) {
  const p = pessoaPorNome(lista, nome);
  return p && CORES_PESSOAS.includes(p.cor) ? p.cor : "";
}
