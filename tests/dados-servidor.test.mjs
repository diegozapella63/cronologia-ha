// O servidor de verdade (com o Home Assistant de mentira do dev/) aberto com o arquivo dos dados estragado: o que as telas
// ouvem, o Entendi, o Exportar e o Criar backup recusados quando nenhuma versão abre, e o restaurar que traz a casa de volta
// (lib/dados-aviso.js; o PADROES.md, «O arquivo dos dados que estraga»). O mesmo arquivo no ResolvIA, no CronologIA e no
// MemorIA. Uma casa inventada.
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nome = ["resolvia", "cronologia", "memoria"].find((a) => fs.existsSync(path.join(RAIZ, a, "rootfs", "app", "server.js")));
const { Store } = await import(`../${nome}/rootfs/app/lib/store.js`);
const { NAO_ABRIU } = await import(`../${nome}/rootfs/app/lib/dados-aviso.js`);
const ARQ = `${nome}.json`;
const RUIM = '{"cortado": [1, 2';
const base = fs.mkdtempSync(path.join(os.tmpdir(), `${nome}-ruim-`));
const abertos = [];
let ha = 0;

const porta = () =>
  new Promise((ok) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });

/** Um programa do Node, pronto quando escreve `pronto`. */
function abrir(arquivo, env, pronto) {
  const limpo = { ...process.env };
  for (const k of ["SUPERVISOR_TOKEN", "HA_TOKEN", "NODE_TEST_CONTEXT", "NODE_OPTIONS"]) delete limpo[k];
  const p = spawn(process.execPath, [path.join(RAIZ, arquivo)], { cwd: RAIZ, env: { ...limpo, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  abertos.push(p);
  return new Promise((ok, falhou) => {
    let saida = "";
    const fim = setTimeout(() => falhou(new Error(`${arquivo} não abriu:\n${saida}`)), 15000);
    const ler = (d) => {
      saida += d;
      if (!pronto.test(saida)) return;
      clearTimeout(fim);
      ok(p);
    };
    p.stdout.on("data", ler);
    p.stderr.on("data", ler);
  });
}

/** O app numa pasta com o arquivo dos dados estragado e as versões {nome: texto}. */
async function app(qual, versoes = {}) {
  const dados = path.join(base, qual);
  for (const d of ["versoes", "share", "media"]) fs.mkdirSync(path.join(dados, d), { recursive: true });
  fs.writeFileSync(path.join(dados, ARQ), RUIM);
  for (const [v, texto] of Object.entries(versoes)) fs.writeFileSync(path.join(dados, "versoes", `${nome}-${v}.json`), texto);
  const port = await porta();
  await abrir(
    `${nome}/rootfs/app/server.js`,
    {
      [`${nome.toUpperCase()}_DEV`]: "1",
      PORT: String(port),
      HA_WS_URL: `ws://127.0.0.1:${ha}/api/websocket`,
      HA_REST_URL: `http://127.0.0.1:${ha}/api`,
      HA_TOKEN: "dev",
      BRASILAPI_URL: "http://127.0.0.1:9/api", // os feriados: nunca a BrasilAPI de verdade nos testes
      DATA_DIR: dados,
      SHARE_DIR: nome === "memoria" ? path.join(dados, "share", nome) : path.join(dados, "share"), // o MemorIA recebe já a pasta dele
      MEDIA_DIR: path.join(dados, "media"),
    },
    /ouvindo na porta/,
  );
  return { dados, url: `http://127.0.0.1:${port}`, telas: [] };
}

/** Uma tela aberta: o que ouviu dos dados e os pedidos dela. */
async function tela(a) {
  const ws = new WebSocket(`${a.url.replace("http", "ws")}/ws`);
  const ouviu = [];
  const espera = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.type === "dados") ouviu.push({ voltou: msg.voltou, nao_abriu: msg.nao_abriu, falha: msg.falha });
    else if (msg.type === "result" && espera.has(msg.id)) espera.get(msg.id)(msg);
  };
  await new Promise((ok, falhou) => {
    ws.onopen = ok;
    ws.onerror = falhou;
  });
  let n = 0;
  const pede = (tipo, resto = {}) =>
    new Promise((ok) => {
      espera.set(++n, ok);
      ws.send(JSON.stringify({ id: n, type: `${nome}/${tipo}`, ...resto }));
    });
  a.telas.push(ws);
  return { ouviu, pede };
}

const ate = async (fn) => {
  for (let i = 0; i < 200; i++) {
    if (fn()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return false;
};

/** O texto de uma casa boa. */
function casaBoa() {
  const d = fs.mkdtempSync(path.join(base, "boa-"));
  const s = new Store(d, { info() {}, warn() {}, error() {}, debug() {} });
  s.flush({ version: false });
  return fs.readFileSync(path.join(d, ARQ), "utf8");
}

let voltou;
let vazia;
before(async () => {
  ha = await porta();
  await abrir("dev/fake-ha.mjs", { FAKE_HA_PORT: String(ha), FAKE_HA_TOKEN: "dev", FAKE_MEDIA_DIR: base }, /fake Home Assistant on/);
  [voltou, vazia] = await Promise.all([app("voltou", { "20261222-221000-auto": casaBoa() }), app("vazia", { "20261222-221000-auto": "{ cortada também" })]);
});
after(async () => {
  for (const a of [voltou, vazia]) for (const ws of (a && a.telas) || []) ws.close();
  await Promise.all(abertos.map((p) => new Promise((ok) => (p.exitCode != null ? ok() : (p.once("exit", ok), p.kill("SIGKILL"))))));
  fs.rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe("o servidor com o arquivo dos dados estragado", () => {
  it("voltou à última versão boa: cada tela ouve a data ao entrar, o Entendi de uma vale para todas, e o Exportar funciona", async () => {
    const ana = await tela(voltou);
    const beto = await tela(voltou);
    const em = new Date(2026, 11, 22, 22, 10).toISOString();
    assert.ok(await ate(() => ana.ouviu.length && beto.ouviu.length));
    assert.deepEqual([ana.ouviu[0], beto.ouviu[0]], [{ voltou: em, nao_abriu: false, falha: "" }, { voltou: em, nao_abriu: false, falha: "" }]);
    assert.equal((await fetch(`${voltou.url}/api/export/json`)).status, 200);
    assert.equal((await ana.pede("dados/entendi")).success, true);
    assert.ok(await ate(() => beto.ouviu.length === 2));
    assert.deepEqual(beto.ouviu[1], { voltou: "", nao_abriu: false, falha: "" });
    const carla = await tela(voltou);
    assert.equal((await carla.pede("versions/list")).success, true);
    assert.deepEqual(carla.ouviu, [], "quem abre depois não ouve mais nada");
  });

  it("nenhuma versão abre: o Exportar e o Criar backup não guardam a casa vazia, e um backup traz a casa de volta", async () => {
    const ana = await tela(vazia);
    assert.ok(await ate(() => ana.ouviu.length));
    assert.deepEqual(ana.ouviu, [{ voltou: "", nao_abriu: true, falha: "" }]);
    for (const fmt of ["json", "csv", "zip"]) {
      const r = await fetch(`${vazia.url}/api/export/${fmt}`);
      assert.deepEqual([r.status, (await r.json()).error], [502, NAO_ABRIU], fmt);
    }
    const criar = await ana.pede("backups/create");
    assert.deepEqual([criar.success, criar.error && criar.error.message], [false, NAO_ABRIU]);
    assert.equal(fs.readFileSync(path.join(vazia.dados, ARQ), "utf8"), RUIM, "o arquivo ruim continua no lugar, inteiro");
    // um backup da pasta share, feito pelo app que voltou
    const feito = await (await tela(voltou)).pede("backups/create");
    assert.equal(feito.success, true, JSON.stringify(feito));
    const de = path.join(voltou.dados, "share", nome);
    const zip = fs.readdirSync(de).find((f) => f.endsWith(".zip"));
    fs.mkdirSync(path.join(vazia.dados, "share", nome), { recursive: true });
    fs.copyFileSync(path.join(de, zip), path.join(vazia.dados, "share", nome, zip));
    const volta = await ana.pede("backups/restore", { name: zip });
    assert.equal(volta.success, true, JSON.stringify(volta));
    assert.ok(await ate(() => ana.ouviu.length === 2));
    assert.deepEqual(ana.ouviu[1], { voltou: "", nao_abriu: false, falha: "" });
    assert.equal((await fetch(`${vazia.url}/api/export/json`)).status, 200);
    assert.ok(await ate(() => fs.readFileSync(path.join(vazia.dados, ARQ), "utf8") !== RUIM));
    assert.equal(fs.readdirSync(vazia.dados).filter((f) => f.startsWith(`${ARQ}.ilegivel-`)).length, 1);
  });
});
