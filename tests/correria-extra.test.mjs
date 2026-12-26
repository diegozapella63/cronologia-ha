// lib/correria.js (o mesmo no ResolvIA, na CronologIA e na MemorIA; este teste também é igual nos três): o que cada app
// põe a mais no share/<app>/correria.json (o extra: a tela e os novos do «Adicionar pelo CorrerIA») e o endereço da tela
// no navegador, que vem do cabeçalho X-Ingress-Path do ingress e fica no /data/tela.txt (600).
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = ["resolvia", "cronologia", "memoria"].find((a) => fs.existsSync(path.join(RAIZ, a, "rootfs", "app", "lib", "correria.js")));
const { Correria, lembrarTela, telaGuardada, TELA_RE, ROTA } = await import(pathToFileURL(path.join(RAIZ, APP, "rootfs", "app", "lib", "correria.js")).href);

// as pastas temporárias saem no fim, também quando um teste falha (nada fica na pasta Temp)
const pastas = [];
const pasta = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "correria-extra-"));
  pastas.push(d);
  return d;
};
after(() => {
  for (const d of pastas) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 });
});
const modo = (f) => fs.statSync(f).mode & 0o777;
const winSemModo = process.platform === "win32"; // o Windows não guarda o 600
function registro() {
  const linhas = [];
  return { linhas, info: (m) => linhas.push(["info", m]), warn: (m) => linhas.push(["warn", m]), error: (m) => linhas.push(["error", m]) };
}
const ABOUT = { app: "ana", nome: "AnaIA", assunto: "um app inventado para o teste" };
function fazer(extra) {
  const dir = pasta();
  const log = registro();
  const c = new Correria({ about: ABOUT, dir: path.join(dir, "share", "ana"), dataDir: path.join(dir, "data"), port: 8099, version: "1.2.3", log,
    enabled: () => true, host: () => "a0d7b954-ana", ip: () => "172.30.33.9", ...(extra ? { extra } : {}) });
  const ler = () => JSON.parse(fs.readFileSync(path.join(dir, "share", "ana", "correria.json"), "utf8"));
  return { c, log, ler, dir };
}
const TOKEN = "/api/hassio_ingress/Ab3_x-Yz9QwErTyUiOp";

describe("correria.json: o extra de cada app", () => {
  it("sem extra, o arquivo de sempre (os campos e a ordem do contrato)", () => {
    const { c, ler } = fazer();
    assert.equal(c.publish(), true);
    assert.deepEqual(Object.keys(ler()), ["app", "nome", "assunto", "url", "ip_url", "chave", "versao", "ferramentas", "gravado_em"]);
    assert.equal(ler().ferramentas, ROTA);
  });

  it("o extra entra depois do endereço e antes da chave, lido de novo a cada vez que grava", () => {
    let novos = [{ tipo: "folha", nome: "Folha", ic: "file-text" }];
    const { c, ler } = fazer(() => ({ tela: TOKEN, novos }));
    c.publish();
    const j = ler();
    assert.deepEqual(Object.keys(j), ["app", "nome", "assunto", "url", "ip_url", "tela", "novos", "chave", "versao", "ferramentas", "gravado_em"]);
    assert.equal(j.tela, TOKEN);
    assert.deepEqual(j.novos, novos);
    novos = [];
    c.publish();
    assert.deepEqual(ler().novos, [], "o que muda no app vai na próxima gravação");
  });

  it("o extra não troca os campos fixos, e o que vem sem valor (a tela ainda sem saber) fica de fora", () => {
    const { c, ler } = fazer(() => ({ app: "beto", nome: "Beto", url: "http://outro", ip_url: "x", chave: "roubada", versao: "0", ferramentas: "/x", gravado_em: "ontem", assunto: "?", tela: undefined, novos: [] }));
    c.publish();
    const j = ler();
    assert.equal(j.app, "ana");
    assert.equal(j.nome, "AnaIA");
    assert.equal(j.assunto, ABOUT.assunto);
    assert.equal(j.url, "http://a0d7b954-ana:8099");
    assert.equal(j.ip_url, "http://172.30.33.9:8099");
    assert.equal(j.chave, c.chave());
    assert.equal(j.versao, "1.2.3");
    assert.equal(j.ferramentas, ROTA);
    assert.match(j.gravado_em, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
    assert.equal("tela" in j, false, "sem a tela, sem a chave tela");
    assert.deepEqual(j.novos, []);
  });

  it("um extra que não é um objeto não põe nada; um que falha grava o de sempre e avisa uma vez só", () => {
    for (const ruim of [() => null, () => "texto", () => 7]) {
      const { c, ler } = fazer(ruim);
      assert.equal(c.publish(), true);
      assert.equal(Object.keys(ler()).length, 9);
    }
    let falha = true;
    const { c, ler, log } = fazer(() => {
      if (falha) throw new Error("sem as opções");
      return { novos: [{ tipo: "folha", nome: "Folha", ic: "file-text" }] };
    });
    assert.equal(c.publish(), true, "o arquivo sai assim mesmo");
    assert.equal(c.publish(), true);
    assert.equal(ler().novos, undefined);
    assert.equal(log.linhas.filter((l) => l[0] === "warn").length, 1);
    assert.match(log.linhas[0][1], /CorrerIA: não consegui montar o que vai a mais .*sem as opções/);
    falha = false;
    c.publish();
    assert.equal(ler().novos.length, 1, "voltou a dar certo");
    falha = true;
    c.publish();
    assert.equal(log.linhas.filter((l) => l[0] === "warn").length, 2, "depois de dar certo, avisa de novo");
  });
});

describe("a tela: o X-Ingress-Path guardado", () => {
  it("só /api/hassio_ingress/<token> (letras, números, _ e -)", () => {
    assert.equal(TELA_RE.test(TOKEN), true);
    for (const ruim of ["", "/", "/api/hassio_ingress/", "/api/hassio_ingress/a/b", "/api/hassio_ingress/a b", "/api/hassio_ingress/a.b", "http://x/api/hassio_ingress/abc", "/api/hassio_ingress/abc?x=1", "/api/other/abc"]) {
      assert.equal(TELA_RE.test(ruim), false, ruim);
    }
  });

  it("a primeira vez grava (600) e diz que mudou; o mesmo de novo não grava; outro token grava de novo", () => {
    const dir = pasta();
    const arq = path.join(dir, "data", "tela.txt");
    assert.equal(telaGuardada(arq), "", "nunca aberto");
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN }, arq), { tela: TOKEN, mudou: true });
    assert.equal(fs.readFileSync(arq, "utf8"), TOKEN);
    if (!winSemModo) assert.equal(modo(arq), 0o600);
    assert.deepEqual(fs.readdirSync(path.dirname(arq)), ["tela.txt"], "sem arquivo temporário");
    const antes = fs.statSync(arq).mtimeMs;
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN + "/" }, arq), { tela: TOKEN, mudou: false }, "a barra do fim não conta");
    assert.equal(fs.statSync(arq).mtimeMs, antes, "não gravou de novo");
    const outro = "/api/hassio_ingress/Novo_Token-2";
    assert.deepEqual(lembrarTela({ "x-ingress-path": outro }, arq), { tela: outro, mudou: true });
    assert.equal(telaGuardada(arq), outro);
  });

  it("o cabeçalho novo do Home Assistant (X-Forwarded-Prefix) vale quando o de sempre não vem", () => {
    const arq = path.join(pasta(), "tela.txt");
    assert.deepEqual(lembrarTela({ "x-forwarded-prefix": TOKEN + "/" }, arq), { tela: TOKEN, mudou: true });
    const outro = "/api/hassio_ingress/Novo_Token-3";
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN, "x-forwarded-prefix": outro }, arq), { tela: TOKEN, mudou: false }, "com os dois, o de sempre");
    assert.deepEqual(lembrarTela({ "x-forwarded-prefix": "/outro" }, arq), { tela: TOKEN, mudou: false });
  });

  it("um pedido sem o cabeçalho, ou com outro caminho, não muda nada e devolve o que já sabia", () => {
    const dir = pasta();
    const arq = path.join(dir, "tela.txt");
    assert.deepEqual(lembrarTela({}, arq), { tela: "", mudou: false });
    assert.deepEqual(lembrarTela(null, arq), { tela: "", mudou: false });
    assert.deepEqual(lembrarTela({ "x-ingress-path": "/api/hassio_ingress/../../etc" }, arq), { tela: "", mudou: false });
    assert.equal(fs.existsSync(arq), false, "nada gravado");
    lembrarTela({ "x-ingress-path": TOKEN }, arq);
    assert.deepEqual(lembrarTela({ "x-ingress-path": "/outro" }, arq), { tela: TOKEN, mudou: false });
    assert.deepEqual(lembrarTela({}, arq), { tela: TOKEN, mudou: false });
  });

  it("depois de reiniciar: o guardado vale (e o mesmo token não grava de novo); um arquivo estragado não vale", () => {
    const dir = pasta();
    const arq = path.join(dir, "tela.txt");
    fs.writeFileSync(arq, TOKEN + "\n");
    assert.equal(telaGuardada(arq), TOKEN);
    assert.deepEqual(lembrarTela({}, arq), { tela: TOKEN, mudou: false });
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN }, arq), { tela: TOKEN, mudou: false });
    const estragado = path.join(dir, "estragado.txt");
    fs.writeFileSync(estragado, "/api/hassio_ingress/a b c");
    assert.equal(telaGuardada(estragado), "");
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN }, estragado), { tela: TOKEN, mudou: true });
    assert.equal(telaGuardada(estragado), TOKEN, "trocado pelo certo");
  });

  it("uma pasta /data que não grava: a tela vale assim mesmo até reiniciar", () => {
    const dir = pasta();
    fs.writeFileSync(path.join(dir, "arquivo"), "não é uma pasta");
    const arq = path.join(dir, "arquivo", "tela.txt");
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN }, arq), { tela: TOKEN, mudou: true });
    assert.deepEqual(lembrarTela({ "x-ingress-path": TOKEN }, arq), { tela: TOKEN, mudou: false }, "não tenta gravar a cada pedido");
    assert.equal(telaGuardada(arq), "");
  });

  it("com o extra: a tela lembrada vai no correria.json", () => {
    const { c, ler, dir } = fazer(() => {
      const t = telaGuardada(path.join(dir, "data", "tela.txt"));
      return t ? { tela: t } : {};
    });
    c.publish();
    assert.equal("tela" in ler(), false);
    if (lembrarTela({ "x-ingress-path": TOKEN }, path.join(dir, "data", "tela.txt")).mudou) c.publish();
    assert.equal(ler().tela, TOKEN);
  });
});
