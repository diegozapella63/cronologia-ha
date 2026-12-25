// 1.229.0: as novidades da versão, no Sobre: o que o CHANGELOG.md diz da versão que está rodando e das de antes. Este arquivo é
// igual nos apps em Node da família (tools/iguais.py); o dos apps em Python é o novidades.py, com a mesma leitura.
// Na imagem, o CHANGELOG.md fica ao lado do server.js (o Dockerfile copia); no repositório, ao lado do config.yaml.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const LUGARES = [path.join(AQUI, "..", "CHANGELOG.md"), path.join(AQUI, "..", "..", "..", "CHANGELOG.md")];
export const QUANTAS = 6; // a que está rodando e as cinco de antes

/** Uma linha só, sem as crases e com o nome de cada link; o **negrito** fica, para a tela. */
const limpa = (t) =>
  t
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** [{versao: "1.2.3", itens: ["**Nome**: o que mudou"]}], da mais nova para a mais velha. */
export function separar(texto, quantas = QUANTAS) {
  const versoes = [];
  let aberto = false;
  for (const linha of String(texto || "").split(/\r?\n/)) {
    const v = /^##\s+(\d[\d.]*)/.exec(linha);
    if (v) {
      if (versoes.length === quantas) break;
      versoes.push({ versao: v[1], itens: [] });
    } else if (versoes.length && linha.trim()) {
      const { itens } = versoes.at(-1);
      const item = /^\s*[-*]\s+(.*)$/.exec(linha);
      if (item || !aberto) itens.push(item ? item[1] : linha);
      else itens[itens.length - 1] += ` ${linha}`; // a linha quebrada continua o item
    }
    aberto = !!(versoes.length && linha.trim() && !linha.startsWith("##"));
  }
  return versoes.map((v) => ({ ...v, itens: v.itens.map(limpa).filter(Boolean) })).filter((v) => v.itens.length);
}

/** As versões do CHANGELOG.md; [] sem o arquivo: o cartão não aparece. */
export function ler(lugares = LUGARES, quantas = QUANTAS) {
  for (const arq of lugares) {
    try {
      return separar(fs.readFileSync(arq, "utf8"), quantas);
    } catch {
      /* o próximo lugar */
    }
  }
  return [];
}
