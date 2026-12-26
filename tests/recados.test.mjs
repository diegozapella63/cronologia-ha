// recados.js (1.232.4; o mesmo arquivo no CronologIA e no ResolvIA): o que um app manda ao outro por evento espera em
// share/<app>/recados.json, e o outro faz ao abrir, uma vez só. Aqui os dois lados são duas instâncias, com o relógio de mentira.
import { makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Recados, VALE_MS, MAX_RECADOS } from "../cronologia/rootfs/app/lib/recados.js";

const NOW = new Date(2026, 11, 31, 23, 50).getTime();
const MIN = 60000;
const DIA = 24 * 60 * MIN;
let share;
let agenda; // a pasta /data de quem recebe

beforeEach(() => {
  mock.timers.enable({ apis: ["Date"], now: NOW });
  share = tmpDir("recados-share-");
  agenda = tmpDir("recados-data-");
});
afterEach(() => mock.timers.reset());

const arquivo = (app) => path.join(share, app, "recados.json");
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const manda = (extra = {}) => new Recados({ app: "resolvia", outro: "cronologia", shareDir: share, dataDir: tmpDir("recados-outro-"), log: makeLog(), eventos: ["resolvia_comodo"], fazer: () => {}, ...extra });
/** Quem recebe: feitos guarda [evento, dados sem o id, quando foi mandado]. */
function recebe(extra = {}) {
  const feitos = [];
  const log = makeLog();
  const r = new Recados({ app: "cronologia", outro: "resolvia", shareDir: share, dataDir: agenda, log, eventos: ["cronologia_pontos"], fazer: (ev, { recado, ...d }, em) => void feitos.push([ev, d, em]), ...extra });
  return { r, feitos, log };
}

describe("recados: guardar e fazer", () => {
  it("o que foi mandado com o outro fechado é feito quando ele abre, na ordem, com a hora em que foi mandado, e uma vez só", async () => {
    recebe(); // ele já abriu uma vez, antes
    const de = manda();
    const ev = de.guardar("cronologia_pontos", { acao: "somar", chave: "a" });
    assert.match(ev.recado, /^[a-z0-9]{8}-[a-f0-9]{8}$/);
    assert.deepEqual(json(arquivo("resolvia")), { app: "resolvia", recados: [{ id: ev.recado, em: NOW, evento: "cronologia_pontos", dados: { acao: "somar", chave: "a" } }] });
    mock.timers.tick(MIN);
    de.guardar("cronologia_pontos", { acao: "desfazer", chave: "a" });
    mock.timers.tick(20 * MIN); // já é ano novo
    const a = recebe();
    await a.r.conferir();
    assert.deepEqual(a.feitos, [["cronologia_pontos", { acao: "somar", chave: "a" }, NOW], ["cronologia_pontos", { acao: "desfazer", chave: "a" }, NOW + MIN]]);
    await a.r.conferir();
    assert.equal(a.feitos.length, 2);
    const b = recebe();
    await b.r.conferir();
    assert.deepEqual(b.feitos, [], "nem depois de reabrir");
  });

  it("com os dois abertos, o evento e o arquivo são o mesmo recado; o que faltava antes dele é feito primeiro", async () => {
    const { r, feitos } = recebe();
    const de = manda();
    de.guardar("cronologia_pontos", { n: 1 }); // o evento deste se perdeu
    const ev = de.guardar("cronologia_pontos", { n: 2 });
    await r.chegou("cronologia_pontos", ev);
    await r.chegou("cronologia_pontos", ev);
    await r.conferir();
    assert.deepEqual(feitos.map((x) => x[1].n), [1, 2]);
  });

  it("o evento de um app de antes vem sem o id e vale na hora, a cada vez; um id estragado também", async () => {
    const { r, feitos } = recebe();
    r.chegou("cronologia_pontos", { n: 1 });
    assert.equal(feitos.length, 1, "sem esperar nada, como sempre");
    await r.chegou("cronologia_pontos", { n: 1 });
    await r.chegou("cronologia_pontos", { n: 1, recado: "../x" });
    assert.deepEqual(feitos.map((x) => [x[1].n, x[2]]), [[1, NOW], [1, NOW], [1, NOW]]);
  });

  it("na primeira vez que esta versão abre, o que já estava no arquivo não é feito: chegou pelo evento, na versão de antes", async () => {
    const de = manda();
    de.guardar("cronologia_pontos", { n: 1 });
    mock.timers.tick(MIN);
    const { r, feitos } = recebe();
    await r.conferir();
    assert.deepEqual(feitos, []);
    de.guardar("cronologia_pontos", { n: 2 });
    await r.conferir();
    assert.deepEqual(feitos.map((x) => x[1].n), [2]);
    // o arquivo do que já fez, estragado: recomeça do agora, sem repetir
    fs.writeFileSync(path.join(agenda, "recados.json"), "{");
    mock.timers.tick(MIN);
    const b = recebe();
    await b.r.conferir();
    assert.deepEqual(b.feitos, []);
  });

  it("espera 7 dias, e no máximo 300; os mais velhos saem também quando passa do tamanho", async () => {
    recebe();
    const de = manda();
    de.guardar("cronologia_pontos", { n: 0 });
    mock.timers.tick(VALE_MS - MIN);
    const a = recebe();
    a.r.pode = () => false; // só olha
    assert.equal(a.r.esperando().length, 1);
    mock.timers.tick(MIN);
    assert.equal(a.r.esperando().length, 0);
    const cheia = Array.from({ length: MAX_RECADOS }, (_, i) => ({ id: `my425arm-${String(i).padStart(8, "0")}`, em: Date.now(), evento: "cronologia_pontos", dados: { n: i + 1 } }));
    fs.writeFileSync(arquivo("resolvia"), JSON.stringify({ recados: cheia }));
    const outra = manda();
    outra.guardar("cronologia_pontos", { n: MAX_RECADOS + 1 });
    const fila = json(arquivo("resolvia")).recados;
    assert.deepEqual([fila.length, fila[0].dados.n, fila.at(-1).dados.n], [MAX_RECADOS, 2, MAX_RECADOS + 1]);
    for (let i = 0; i < 8; i++) outra.guardar("cronologia_pontos", { n: `g${i}`, tarefas: ["x".repeat(99000)] });
    assert.deepEqual(json(arquivo("resolvia")).recados.map((r) => r.dados.n), ["g3", "g4", "g5", "g6", "g7"]);
  });

  it("o que espera sobrevive a quem mandou reabrir", () => {
    const de = manda();
    de.guardar("cronologia_pontos", { n: 1 });
    manda().guardar("cronologia_pontos", { n: 2 });
    assert.deepEqual(json(arquivo("resolvia")).recados.map((r) => r.dados.n), [1, 2]);
  });
});

describe("recados: o que não dá para fazer", () => {
  it("pode: o que depende de uma lista que não chegou espera; os outros seguem", async () => {
    let chegou = false;
    const { r, feitos } = recebe({ pode: (ev, d) => d.lista !== "a" || chegou });
    const de = manda();
    const a = de.guardar("cronologia_pontos", { lista: "a" });
    de.guardar("cronologia_pontos", { lista: "b" });
    await r.chegou("cronologia_pontos", a);
    assert.deepEqual(feitos.map((x) => x[1].lista), ["b"], "nem pelo evento dele");
    chegou = true;
    await r.conferir();
    assert.deepEqual(feitos.map((x) => x[1].lista), ["b", "a"]);
  });

  it("um que falha fica no registro e não segura os outros nem se repete", async () => {
    const feitos = [];
    const { r, log } = recebe({ fazer: async (ev, d) => (d.n === 1 ? Promise.reject(new Error("sem o calendário")) : feitos.push(d.n)) });
    const de = manda();
    de.guardar("cronologia_pontos", { n: 1 });
    de.guardar("cronologia_pontos", { n: 2 });
    await r.conferir();
    await r.conferir();
    assert.deepEqual([feitos, log.lines], [[2], [["warn", "cronologia_pontos: sem o calendário"]]]);
  });

  it("outro evento, dados que não são dados, id inventado ou data estragada: nada; sem o arquivo, nada", async () => {
    const { r, feitos } = recebe();
    await r.conferir();
    fs.mkdirSync(path.dirname(arquivo("resolvia")), { recursive: true });
    const bom = { id: "my425arm-0a1b2c3d", em: NOW, evento: "cronologia_pontos", dados: { n: 1 } };
    fs.writeFileSync(arquivo("resolvia"), JSON.stringify({ recados: [{ ...bom, evento: "homeassistant_stop" }, { ...bom, dados: [1] }, { ...bom, id: "x" }, { ...bom, em: "ontem" }, { ...bom, em: NOW + 8 * DIA }, null, bom] }));
    await r.conferir();
    assert.deepEqual(feitos.map((x) => x[1]), [{ n: 1 }]);
    fs.writeFileSync(arquivo("resolvia"), JSON.stringify([bom]));
    assert.deepEqual(r.esperando(), []);
    fs.writeFileSync(arquivo("resolvia"), " ".repeat(4000001));
    assert.deepEqual(r.esperando(), [], "grande demais: não é lido");
  });

  it("sem conseguir anotar, o evento vale (como sempre) e o arquivo espera; ao voltar a anotar, não repete", async () => {
    const { r, feitos, log } = recebe();
    const de = manda();
    const { gravar } = r;
    r.gravar = (arq, x) => gravar.call(r, path.join(arq, "nao", String(x.desde)), x); // a pasta é um arquivo
    const um = de.guardar("cronologia_pontos", { n: 1 });
    await r.conferir();
    assert.deepEqual(feitos, [], "do arquivo, não: seria feito de novo ao reabrir");
    await r.chegou("cronologia_pontos", um);
    await r.chegou("cronologia_pontos", um);
    assert.deepEqual(feitos.map((x) => x[1].n), [1]);
    assert.equal(log.lines.length, 1, "avisa uma vez");
    delete r.gravar;
    await r.conferir();
    assert.equal(feitos.length, 1);
  });

  it("quem manda sem conseguir gravar: o evento leva o id, e quem recebe faz por ele, uma vez", async () => {
    const { r, feitos } = recebe();
    const de = manda();
    fs.writeFileSync(path.join(share, "resolvia"), "não é uma pasta");
    const ev = de.guardar("cronologia_pontos", { n: 1 });
    await r.chegou("cronologia_pontos", ev);
    await r.chegou("cronologia_pontos", ev);
    assert.deepEqual(feitos.map((x) => x[1].n), [1]);
  });

  it("dois ao mesmo tempo: o segundo espera o primeiro acabar, e nada é feito em dobro", async () => {
    const passos = [];
    let solta;
    const { r } = recebe({ fazer: async (ev, d) => (passos.push(`começa ${d.n}`), d.n === 1 && (await new Promise((ok) => (solta = ok))), passos.push(`acaba ${d.n}`)) });
    const de = manda();
    const um = de.guardar("cronologia_pontos", { n: 1 });
    const primeiro = r.chegou("cronologia_pontos", um);
    await r.chegou("cronologia_pontos", de.guardar("cronologia_pontos", { n: 2 }));
    assert.deepEqual(passos, ["começa 1"]);
    solta();
    await primeiro;
    assert.deepEqual(passos, ["começa 1", "acaba 1", "começa 2", "acaba 2"]);
  });
});

describe("recados: o arquivo do outro app", () => {
  it("a proteção do app deixa ler: o Home Assistant barra o que não está no apparmor.txt", () => {
    const perfil = fs.readFileSync(new URL("../cronologia/apparmor.txt", import.meta.url), "utf8");
    assert.match(perfil, /^\s*\/share\/resolvia\/recados\.json r,\r?$/m);
  });

  it("o que existe e não abre vai para o registro, uma vez, já ao ligar; o que não há, não", async () => {
    assert.deepEqual(recebe().log.lines, []);
    fs.mkdirSync(arquivo("resolvia"), { recursive: true });
    const { r, feitos, log } = recebe();
    await r.conferir();
    assert.deepEqual([log.lines.length, log.lines[0][0], feitos], [1, "warn", []]);
    assert.match(log.lines[0][1], /^Não consegui ler .*recados\.json: /);
  });
});

describe("recados: o Começar do zero", () => {
  it("tira o que este app mandou e o que ia receber, também no meio", async () => {
    const { r, feitos } = recebe({ fazer: (ev, d) => (feitos.push(d.n), d.n === 1 && r.zerar()) });
    r.guardar("resolvia_comodo", { tarefa: "Regar" });
    const de = manda();
    for (const n of [1, 2]) de.guardar("cronologia_pontos", { n });
    mock.timers.tick(MIN);
    await r.conferir();
    assert.deepEqual([feitos, json(arquivo("cronologia")).recados], [[1], []]);
    const b = recebe();
    await b.r.conferir();
    assert.deepEqual(b.feitos, []);
    de.guardar("cronologia_pontos", { n: 3 });
    await b.r.conferir();
    assert.deepEqual(b.feitos.map((x) => x[1].n), [3]);
  });
});
