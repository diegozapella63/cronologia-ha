// CronologIA 1.228.0 (a ideia OD-R44, aprovada pelo dono em 25/12): o que sai no OdisseIA na agenda, só para ler. O arquivo
// é o share/odisseia/integracao.json; tudo aqui é inventado (Ana e Beto).
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Odisseia, cleanSai } from "../cronologia/rootfs/app/lib/odisseia.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";

const EP = { id: "t0000a001", tipo: "serie", titulo: "Mar Alto", episodio: "T1 E6", dia: "2026-11-24", quem: ["Ana"] };
const FILME = { id: "t0000b001", tipo: "filme", titulo: "Rio Lua", episodio: "", dia: "2026-11-25", quem: [] };

describe("1.228.0: o que sai no OdisseIA", () => {
  let dir, on, vezes, app, diz;
  const grava = (x) => fs.writeFileSync(path.join(dir, "odisseia", "integracao.json"), typeof x === "string" ? x : JSON.stringify(x));
  const arquivo = (saem, mais = {}) => ({ app: "odisseia", nome: "OdisseIA", versao: "0.86.0", painel: "/app/a1b2c3d4_odisseia/", gravado_em: "2026-11-24T10:00:00-03:00", saem, ...mais });

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-odisseia-"));
    fs.mkdirSync(path.join(dir, "odisseia"));
    on = true;
    vezes = 0;
    diz = [];
    app = new Odisseia({ shareDir: dir, log: { info: (t) => diz.push(t) }, onChange: () => vezes++, enabled: () => on });
  });
  afterEach(() => {
    clearInterval(app.timer);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("cada item só com os campos conhecidos", () => {
    assert.deepEqual(cleanSai({ ...EP, titulo: "  Mar Alto ", extra: 1 }), EP);
    assert.deepEqual(cleanSai({ ...FILME, episodio: null, quem: ["Ana", 3, "", " Beto "] }), { ...FILME, quem: ["Ana", "Beto"] });
    assert.deepEqual(cleanSai({ ...FILME, quem: "Ana" }).quem, []);
    assert.equal(cleanSai({ ...EP, titulo: "x".repeat(300) }).titulo.length, 160);
    for (const x of [null, "x", { ...EP, dia: "24/11/2026" }, { ...EP, dia: "2026-13-01" }, { ...EP, tipo: "livro" }, { ...EP, id: "" }, { ...EP, titulo: " " }]) assert.equal(cleanSai(x), null);
  });

  it("ligado, lê o arquivo e só avisa a tela quando algo muda", () => {
    grava(arquivo([EP, { ...EP, tipo: "livro" }, FILME]));
    app.refresh();
    assert.deepEqual(app.state, { ligado: true, encontrado: true, versao: "0.86.0", painel: "/app/a1b2c3d4_odisseia/", saem: [EP, FILME] });
    assert.deepEqual(diz, ["OdisseIA 0.86.0: 2 na agenda"]);
    grava(arquivo([EP, FILME], { gravado_em: "2026-11-24T10:15:00-03:00" }));
    app.refresh();
    assert.equal(vezes, 1, "gravado de novo, igual: nada");
    grava(arquivo([FILME], { painel: "https://exemplo.com/" }));
    app.refresh();
    assert.deepEqual([vezes, app.state.saem, app.state.painel], [2, [FILME], null], "um endereço de fora não vira botão");
    grava(arquivo(Array.from({ length: 300 }, (_, i) => ({ ...FILME, id: `t${i}` }))));
    app.refresh();
    assert.equal(app.state.saem.length, 200);
  });

  it("desligado ou sem o OdisseIA, nada na agenda", () => {
    app.refresh();
    assert.deepEqual([app.state.ligado, app.state.encontrado, diz], [true, false, ["OdisseIA não encontrado"]]);
    for (const x of ["{ quebrado", { app: "memoria", saem: [] }, { app: "odisseia" }]) {
      grava(x);
      app.refresh();
      assert.equal(app.state.encontrado, false);
    }
    on = false;
    grava(arquivo([EP]));
    app.refresh();
    assert.deepEqual(app.state, { ligado: false, encontrado: true, versao: null, painel: null, saem: [] });
    on = true;
    app.start(20);
    assert.equal(app.state.saem.length, 1);
  });

  it("de minuto em minuto, lê de novo", async () => {
    app.start(15);
    grava(arquivo([EP]));
    for (let i = 0; i < 200 && !app.state.saem.length; i++) await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(app.state.saem, [EP]);
  });

  it("a chave das Configurações, desligada de início", () => {
    const store = new Store(dir, { info() {}, warn() {}, error() {} });
    assert.equal(store.data.app.odisseia_on, undefined);
    store.setApp({ odisseia_on: 1 });
    assert.equal(store.data.app.odisseia_on, true);
    store.setApp({ odisseia_on: false });
    assert.equal(store.data.app.odisseia_on, undefined);
  });
});
