// Os arquivos iguais da revisão completa (zip.js e memoria-ia.js, iguais nos apps em Node): os mesmos testes do MemorIA,
// aqui, para a cobertura do que a revisão pôs neles (o zip bomb e o arquivo da memória que não abre).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeZip, readZip } from "../cronologia/rootfs/app/lib/zip.js";
import * as M from "../cronologia/rootfs/app/lib/memoria-ia.js";
import { tmpDir } from "./helpers.mjs";

/** O começo do diretório central (a 1ª entrada) de um zip. */
const central = (buf) => buf.readUInt32LE(buf.length - 22 + 16);
const novo = () => path.join(tmpDir("mem-ia-"), "familia", "memoria_ia.json");

test("revisão: zip bomb: o que diz um tamanho pequeno e abre muito mais é recusado, sem abrir tudo na memória", () => {
  // 50 MB de zeros cabem em ~50 KB comprimidos; o cabeçalho diz 100 bytes (passa do limite do total declarado)
  const bomba = makeZip([{ name: "memoria.json", data: Buffer.alloc(50 * 1024 * 1024) }]);
  assert.ok(bomba.length < 200 * 1024);
  const p = central(bomba);
  bomba.writeUInt32LE(100, p + 24);
  assert.throws(() => readZip(bomba), /^Error: O arquivo está danificado\. Exporte de novo e tente outra vez\.$/);
  // e o total: muitas entradas pequenas que, somadas, passam do limite
  const varias = makeZip(Array.from({ length: 5 }, (_, i) => ({ name: `f${i}.txt`, data: "Ana ".repeat(100) })));
  assert.equal(readZip(varias, { maxTotal: 2000 }).length, 5);
  assert.throws(() => readZip(varias, { maxTotal: 1999 }), /o máximo para importar/);
  // o comprimido estragado: danificado (e não a mensagem do zlib, em inglês)
  const estragado = makeZip([{ name: "memoria.json", data: JSON.stringify({ a: "Beto ".repeat(200) }) }]);
  estragado.fill(0xff, 30 + "memoria.json".length, 30 + "memoria.json".length + 8);
  assert.throws(() => readZip(estragado), /^Error: O arquivo está danificado\. Exporte de novo e tente outra vez\.$/);
  // o guardado (sem comprimir) com o tamanho diferente do que diz: danificado (várias entradas no mesmo pedaço)
  const guardado = makeZip([{ name: "a.bin", data: Buffer.from([1, 2, 3]) }]);
  guardado.writeUInt32LE(2, central(guardado) + 24);
  assert.throws(() => readZip(guardado), /danificado/);
  // o que abre no tamanho exato que diz continua abrindo
  const certo = makeZip([{ name: "x", data: "x".repeat(50) }]);
  assert.equal(readZip(certo)[0].data.toString(), "x".repeat(50));
});

test("revisão: o arquivo que existe e não abre não é gravado por cima (lembrar não apaga as frases que estão nele)", () => {
  const arq = novo();
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  const cortado = '{"versao": 1, "lista": [{"id": "a1", "texto": "A feira é no sábado"}, {"id": "a2", "texto": "O ca';
  for (const ruim of [cortado, "", JSON.stringify({ versao: 2, frases: ["outro formato"] }), "null"]) {
    fs.writeFileSync(arq, ruim);
    assert.deepEqual(M.ler(arq, Date.now(), true), [], "a leitura: nada (a IA segue sem a memória)");
    assert.throws(() => M.lembrar("O café é o da marca azul", "CronologIA", "Ana", arq), (e) => e instanceof M.ErroMemoria && e.message === "Não consegui ler a memória na pasta share. Nada mudou. Veja o motivo no Registro do app.");
    assert.throws(() => M.esquecer("a1", arq), /Nada mudou/);
    assert.throws(() => M.comando("add", { texto: "O café é o da marca azul" }, "CronologIA", "", arq), M.ErroMemoria);
    assert.equal(fs.readFileSync(arq, "utf8"), ruim, "o arquivo fica como estava");
  }
  assert.deepEqual(fs.readdirSync(path.dirname(arq)), ["memoria_ia.json"], "sem trava nem temporário");
  // uma pasta no lugar do arquivo (EISDIR): o código do erro
  const pasta = novo();
  fs.mkdirSync(pasta, { recursive: true });
  assert.throws(() => M.lembrar("O café é o da marca azul", "CronologIA", "", pasta), /Não consegui ler a memória na pasta share\. Nada mudou\./);
  // sem o arquivo, grava como sempre
  fs.rmSync(arq);
  assert.equal(M.lembrar("O café é o da marca azul", "CronologIA", "", arq).length, 1);
});
