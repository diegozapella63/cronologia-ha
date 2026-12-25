// As novidades da versão no Sobre (lib/novidades.js): o que sai do CHANGELOG.md. Igual nos três em Node (tools/iguais.py).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = ["resolvia", "cronologia", "memoria"].find((n) => fs.existsSync(path.join(RAIZ, n, "config.yaml")));
const { separar, ler } = await import(new URL(`../${APP}/rootfs/app/lib/novidades.js`, import.meta.url));

const TEXTO = `# Mudanças

## 1.2.0

- **Lista**: agora em duas
  colunas, com o \`código\` e o [guia](https://exemplo.com).
- **Fotos**: maiores.

Um parágrafo solto.

## 1.1.1

  - Um item recuado.

## 1.1.0

## 0.8.0 a 0.8.5

- As primeiras.
`;

describe("as novidades da versão", () => {
  it("cada versão com os itens, um por linha; a sem linhas não aparece", () => {
    const v = separar(TEXTO);
    assert.deepEqual(v.map((x) => x.versao), ["1.2.0", "1.1.1", "0.8.0"]);
    assert.deepEqual(v[0].itens, ["**Lista**: agora em duas colunas, com o código e o guia.", "**Fotos**: maiores.", "Um parágrafo solto."]);
    assert.deepEqual(v[1].itens, ["Um item recuado."]);
  });
  it("só as seis últimas, também com o fim de linha do Windows", () => {
    const t = Array.from({ length: 20 }, (_, i) => `## 1.${20 - i}.0\r\n\r\n- item ${20 - i}\r\n`).join("\r\n");
    assert.deepEqual(separar(t).map((x) => x.versao), ["1.20.0", "1.19.0", "1.18.0", "1.17.0", "1.16.0", "1.15.0"]);
    assert.deepEqual(separar(t, 1), [{ versao: "1.20.0", itens: ["item 20"] }]);
  });
  it("sem o arquivo, ou vazio: nada", (c) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "novidades-"));
    c.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    assert.deepEqual([separar(null), ler([path.join(dir, "nada.md")])], [[], []]);
    fs.writeFileSync(path.join(dir, "CHANGELOG.md"), TEXTO);
    assert.equal(ler([path.join(dir, "nada.md"), path.join(dir, "CHANGELOG.md")])[0].versao, "1.2.0");
  });
  it("o deste app começa pela versão que está rodando", () => {
    const versao = /^version:\s*"?([\d.]+)/m.exec(fs.readFileSync(path.join(RAIZ, APP, "config.yaml"), "utf8"))[1];
    assert.equal(ler()[0].versao, versao);
  });
});
