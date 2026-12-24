// 1.193.0 (o dono: «Pode fazer conforme todas suas sugestões»): os Anexos das contas, das manutenções e dos remédios
// (lib/arquivos.js): o tipo pelos bytes, os limites, apagar, a faxina dos órfãos, o .zip e o Mandar ao Gemini Notebook.
// Só arquivos inventados (um PDF de poucos bytes feito aqui).
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Arquivos, tipoDoArquivo, hashDe, nomeLimpo, notebookEstado, deixarNoNotebook, slugDe, MAX_BYTES, MAX_POR_ITEM, ROTULOS } from "../cronologia/rootfs/app/lib/arquivos.js";
import { tmpDir } from "./helpers.mjs";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20)]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBPVP8 "), Buffer.alloc(8)]);
const CONTA = "calendar.casa|conta-luz";
const DIA = 86400000;

let dir;
let arq;
beforeEach(() => {
  dir = tmpDir("cronologia-anexos-");
  arq = new Arquivos({ dir: path.join(dir, "anexos") });
});

describe("os anexos: guardar e ler", () => {
  it("o tipo vem dos bytes, nunca do nome; o nome no disco não tem o texto de quem mandou", () => {
    assert.deepEqual([PDF, JPG, PNG, WEBP].map(tipoDoArquivo), ["application/pdf", "image/jpeg", "image/png", "image/webp"]);
    assert.equal(tipoDoArquivo(Buffer.from("PK\u0003\u0004 um docx qualquer")), null);
    assert.equal(tipoDoArquivo(Buffer.from("%PDF")), null, "curto demais");
    assert.equal(tipoDoArquivo("texto"), null);
    const a = arq.adicionar(CONTA, { tipo: "conta", rotulo: "boleto", dia: "2026-12-10", nome: "../../Boleto dezembro.pdf", buf: PDF });
    assert.match(a.id, /^[a-f0-9]{12}$/);
    assert.equal(a.hash, hashDe(CONTA));
    assert.equal(a.arquivo, `${a.id}.pdf`);
    assert.deepEqual([a.nome, a.mime, a.tamanho, a.rotulo, a.dia], ["Boleto dezembro.pdf", "application/pdf", PDF.length, "boleto", "2026-12-10"]);
    assert.deepEqual(fs.readdirSync(path.join(dir, "anexos", a.hash)), [a.arquivo]);
    if (process.platform !== "win32") assert.equal(fs.statSync(path.join(dir, "anexos", a.hash, a.arquivo)).mode & 0o777, 0o600);
    // um .pdf que é um docx: recusado
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", nome: "nota.pdf", buf: Buffer.from("PK\u0003\u0004 docx docx docx") }), /Só PDF, JPG, PNG ou WebP/);
    const { a: lido, buf } = arq.abrir(a.hash, a.id);
    assert.equal(lido.nome, "Boleto dezembro.pdf");
    assert.ok(buf.equals(PDF));
    assert.deepEqual(arq.lista(CONTA).map((x) => x.id), [a.id]);
    assert.deepEqual(arq.contagens(), { [CONTA]: 1 });
    assert.equal(nomeLimpo("", "image/png"), "arquivo.png");
    assert.equal(nomeLimpo('a:b*"c"<d>.jpg', "image/jpeg"), "abcd.jpg");
  });
  it("os limites: 15 MB, 6 por item, só contas, manutenções e remédios, os rótulos de cada um", () => {
    assert.deepEqual(Object.keys(ROTULOS), ["conta", "manutencao", "remedio"]);
    const grande = Buffer.concat([PDF, Buffer.alloc(MAX_BYTES)]);
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", buf: grande }), (e) => e.code === "too_big");
    assert.throws(() => arq.adicionar(CONTA, { tipo: "rotina", buf: PDF }), /Esse tipo não tem anexos/);
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", rotulo: "bula", buf: PDF }), /Rótulo inválido: boleto, fatura, comprovante/);
    assert.throws(() => arq.adicionar("nada", { tipo: "conta", buf: PDF }), /Item inválido/);
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", dia: "ontem", buf: PDF }), /Dia inválido/);
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", buf: Buffer.alloc(0) }), /Arquivo vazio/);
    for (let i = 0; i < MAX_POR_ITEM; i++) arq.adicionar(CONTA, { tipo: "conta", buf: i % 2 ? PNG : JPG });
    assert.throws(() => arq.adicionar(CONTA, { tipo: "conta", buf: PDF }), (e) => e.code === "limit" && /Até 6 anexos/.test(e.message));
  });
  it("apagar um, apagar a série inteira; o que não existe", () => {
    const a = arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    const b = arq.adicionar(CONTA, { tipo: "conta", buf: PNG });
    arq.apagar(a.hash, a.id);
    assert.deepEqual(arq.lista(CONTA).map((x) => x.id), [b.id]);
    assert.throws(() => arq.abrir(a.hash, a.id), (e) => e.code === "not_found");
    assert.throws(() => arq.abrir("../..", "x"), (e) => e.code === "not_found");
    arq.apagar(b.hash, b.id);
    assert.equal(fs.existsSync(path.join(dir, "anexos", a.hash)), false, "a pasta vazia sai");
    arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    assert.equal(arq.apagarItem(CONTA), 2);
    assert.equal(arq.apagarItem(CONTA), 0);
    assert.deepEqual(arq.lista(CONTA), []);
    // o arquivo que sumiu do disco
    const c = arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    fs.rmSync(path.join(dir, "anexos", c.hash, c.arquivo));
    assert.throws(() => arq.abrir(c.hash, c.id), /sumiu/);
  });
});

describe("a faxina dos órfãos (30 dias, como o sweepPhotos do ResolvIA)", () => {
  it("a série apagada fora do app sai depois de 30 dias; a que voltou fica; a que envelheceu fica; sem o calendário lido, nada", () => {
    const now = Date.parse("2026-12-13T12:00:00Z");
    arq.adicionar(CONTA, { tipo: "conta", titulo: "Conta de luz", buf: PDF });
    arq.adicionar("calendar.casa|filtro", { tipo: "manutencao", titulo: "Trocar o filtro", buf: PDF });
    arq.adicionar("calendar.fora|receita", { tipo: "remedio", buf: PDF });
    const lidos = (cal) => cal === "calendar.casa";
    const luz = (dia) => ({ [CONTA]: { dia, tipo: "conta", titulo: "Conta de luz" } });
    // a conta ainda está lá; o filtro não; o calendário fora não foi lido
    assert.equal(arq.varrer({ vistas: luz("2026-12-10"), lidos, desde: "2026-05-27", now }), 0);
    const idx = arq.ler().itens;
    assert.equal(idx[hashDe(CONTA)].ultimo_dia, "2026-12-10");
    assert.ok(idx[hashDe("calendar.casa|filtro")].sumiu_em);
    assert.equal(idx[hashDe("calendar.fora|receita")].sumiu_em, undefined);
    assert.equal(arq.varrer({ vistas: luz("2026-12-10"), lidos, desde: "2026-05-27", now: now + 29 * DIA }), 0, "29 dias: ainda não");
    assert.equal(arq.varrer({ vistas: luz("2026-12-10"), lidos, desde: "2026-05-27", now: now + 31 * DIA }), 1);
    assert.deepEqual(arq.lista("calendar.casa|filtro"), []);
    // a que voltou antes dos 30 dias fica; a que só tinha dias antes do começo da janela envelheceu: fica
    arq.varrer({ vistas: {}, lidos, desde: "2026-05-27", now });
    assert.equal(arq.varrer({ vistas: { [CONTA]: { dia: "2026-12-11", tipo: "conta", titulo: "Luz" } }, lidos, desde: "2026-05-27", now: now + DIA }), 0);
    assert.equal(arq.ler().itens[hashDe(CONTA)].titulo, "Luz", "o nome segue o da agenda");
    assert.equal(arq.ler().itens[hashDe(CONTA)].sumiu_em, undefined);
    assert.equal(arq.varrer({ vistas: {}, lidos, desde: "2027-01-01", now: now + 60 * DIA }), 0, "envelheceu");
    assert.equal(arq.lista(CONTA).length, 1);
    // uma pasta sem índice (uma gravação que caiu no meio) sai
    fs.mkdirSync(path.join(dir, "anexos", "0123456789abcdef"));
    arq.varrer({ lidos, now });
    assert.equal(fs.existsSync(path.join(dir, "anexos", "0123456789abcdef")), false);
  });
});

describe("revisão: o índice dos anexos que estraga (antes, a faxina apagava todos os arquivos)", () => {
  const now = Date.parse("2026-12-13T12:00:00Z");
  const luz = { [CONTA]: { dia: "2026-12-10", tipo: "conta", titulo: "Conta de luz" } };
  const indice = () => path.join(dir, "anexos", "indice.json");
  it("as séries que estão no calendário voltam para o índice; de quem não se sabe, a pasta fica", () => {
    const a = arq.adicionar(CONTA, { tipo: "conta", rotulo: "boleto", titulo: "Conta de luz", nome: "boleto.pdf", buf: PDF });
    const b = arq.adicionar("calendar.fora|receita", { tipo: "remedio", nome: "receita.png", buf: PNG });
    fs.writeFileSync(path.join(dir, "anexos", a.hash, "leia.txt"), "outra coisa, que não é um anexo");
    const avisos = [];
    arq.log = { info() {}, warn: (m) => avisos.push(m) };
    for (const ruim of ['{"versao": 1, "itens": {"cort', "null"]) {
      fs.writeFileSync(indice(), ruim);
      assert.equal(arq.varrer({ vistas: luz, lidos: (cal) => cal === "calendar.casa", desde: "2026-05-27", now }), 0);
      const [volta, ...mais] = arq.lista(CONTA);
      assert.deepEqual([volta.id, volta.nome, volta.mime, volta.tamanho, mais.length], [a.id, "arquivo.pdf", "application/pdf", PDF.length, 0]);
      assert.ok(arq.abrir(a.hash, a.id).buf.equals(PDF));
      assert.ok(fs.existsSync(path.join(dir, "anexos", b.hash, b.arquivo)), "o calendário dela não foi lido");
    }
    assert.equal(avisos.length, 2);
    assert.match(avisos[0], /^Anexos: o índice não abre e ficou guardado em indice\.json\.ilegivel-\d+\. Os arquivos continuam lá\.$/);
    // o calendário de fora voltou, dois meses depois: a série dele também
    const receita = { "calendar.fora|receita": { dia: "2026-12-11", tipo: "remedio", titulo: "Receita" } };
    assert.equal(arq.varrer({ vistas: { ...luz, ...receita }, lidos: () => true, desde: "2026-05-27", now: now + 60 * DIA }), 0);
    assert.deepEqual(arq.contagens(), { [CONTA]: 1, "calendar.fora|receita": 1 });
  });
  it("o índice está lá e não dá para ler: nada sai", () => {
    const a = arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    fs.rmSync(indice());
    fs.mkdirSync(indice());
    assert.throws(() => arq.varrer({ vistas: {}, lidos: () => true, desde: "2026-05-27", now }));
    assert.ok(fs.existsSync(path.join(dir, "anexos", a.hash, a.arquivo)));
  });
});

describe("o evento recriado e a mudança de calendário", () => {
  it("o Feito no Google apaga e cria: os anexos seguem a série nova do mesmo tipo e nome, no mesmo calendário", () => {
    const now = Date.parse("2026-12-13T12:00:00Z");
    const lidos = () => true;
    const a = arq.adicionar("calendar.google|velho", { tipo: "manutencao", titulo: "Trocar o filtro", dia: "2026-12-01", buf: PDF });
    arq.adicionar("calendar.google|outro", { tipo: "manutencao", titulo: "Limpar o ar", buf: PNG });
    const vistas = {
      "calendar.google|novo": { dia: "2027-06-01", tipo: "manutencao", titulo: "Trocar o Filtro" },
      "calendar.google|outro": { dia: "2027-01-01", tipo: "manutencao", titulo: "Limpar o ar" },
      "calendar.casa|novo2": { dia: "2027-06-01", tipo: "manutencao", titulo: "Trocar o filtro" },
    };
    assert.equal(arq.varrer({ vistas, lidos, desde: "2026-05-27", now }), 0);
    const [b] = arq.lista("calendar.google|novo");
    assert.equal(b.id, a.id);
    assert.equal(b.hash, hashDe("calendar.google|novo"));
    assert.ok(arq.abrir(b.hash, b.id).buf.equals(PDF));
    assert.deepEqual(arq.lista("calendar.google|velho"), []);
    assert.deepEqual(arq.lista("calendar.casa|novo2"), [], "outro calendário: não");
    assert.equal(arq.ler().itens[b.hash].ultimo_dia, "2027-06-01");
  });
  it("mover: o item foi para outro calendário, e nenhum arquivo fica pelo caminho", () => {
    const de = "calendar.casa|a";
    const para = "calendar.ana|b";
    for (let i = 0; i < 4; i++) arq.adicionar(de, { tipo: "remedio", titulo: "Losartana", buf: PDF });
    for (let i = 0; i < 3; i++) arq.adicionar(para, { tipo: "remedio", buf: JPG });
    // 1.222.0: antes iam até completar 6, e o resto saía do disco
    assert.equal(arq.mover(de, para), 4);
    assert.equal(arq.lista(para).length, 7);
    assert.deepEqual(arq.lista(de), []);
    assert.equal(arq.ler().itens[hashDe(para)].titulo, "Losartana");
    assert.equal(arq.mover(de, para), 0, "nada mais lá");
    assert.equal(arq.mover(para, para), 0);
    assert.equal(arq.mover(para, "nada"), 0);
  });
});

describe("o .zip do backup", () => {
  it("vão os anexos em uso e voltam no Importar e no Restaurar; os de fora do índice ou com outro tipo, não", () => {
    assert.deepEqual(arq.paraZip(), [], "sem anexos, nada no .zip");
    const a = arq.adicionar(CONTA, { tipo: "conta", rotulo: "comprovante", dia: "2026-12-10", nome: "pago.pdf", buf: PDF });
    const b = arq.adicionar("calendar.casa|filtro", { tipo: "manutencao", rotulo: "garantia", buf: JPG });
    const zip = arq.paraZip();
    assert.deepEqual(zip.map((f) => f.name).sort(), ["anexos/indice.json", `anexos/${a.hash}/${a.arquivo}`, `anexos/${b.hash}/${b.arquivo}`].sort());
    /** O Importar: o que o servidor faz com os arquivos do .zip. */
    const traz = (arqs, onde) => {
      const porNome = new Map(arqs.map((f) => [f.name, Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data)]));
      onde.preparar((nome) => porNome.get(`anexos/${nome}`));
      return onde.entrar();
    };
    const outro = new Arquivos({ dir: path.join(dir, "outro") });
    outro.adicionar("calendar.casa|velho", { tipo: "conta", buf: PNG });
    // um arquivo trocado (outro tipo) e um que não está no índice
    const mexido = zip.map((e) => (e.name.endsWith(b.arquivo) ? { ...e, data: PDF } : e)).concat([{ name: "anexos/0123456789abcdef/aaaaaaaaaaaa.pdf", data: PDF }]);
    assert.equal(traz(mexido, outro), 1);
    assert.deepEqual(outro.lista("calendar.casa|velho"), [], "o de antes sai: o backup manda");
    const [r] = outro.lista(CONTA);
    assert.deepEqual([r.nome, r.rotulo, r.dia], ["pago.pdf", "comprovante", "2026-12-10"]);
    assert.deepEqual(outro.lista("calendar.casa|filtro"), [], "o JPG trocado por um PDF não entra");
    assert.equal(traz([{ name: "cronologia.json", data: "{}" }], outro), 0, "um backup de antes: nada muda");
    assert.equal(outro.lista(CONTA).length, 1);
    assert.equal(traz([{ name: "anexos/indice.json", data: "não é json" }], outro), 0);
    assert.equal(traz([{ name: "anexos/indice.json", data: "{}" }], outro), 0);
    assert.equal(outro.lista(CONTA).length, 1);
  });

  it("1.222.0: voltam todos (o que mudou de item pode ter mais de 6), com o nome e o último dia, que a faxina usa", () => {
    for (let n = 0; n < 6; n++) arq.adicionar(CONTA, { tipo: "conta", titulo: "Luz", dia: "2025-01-10", buf: PDF });
    arq.adicionar("calendar.casa|outra", { tipo: "conta", buf: PNG });
    arq.mover("calendar.casa|outra", CONTA);
    const ler = (nome) => fs.readFileSync(path.join(dir, "anexos", nome));
    const outro = new Arquivos({ dir: path.join(dir, "outro") });
    outro.preparar(ler);
    assert.deepEqual([outro.entrar(), outro.lista(CONTA).length], [7, 7]);
    const [it] = Object.values(outro.ler().itens);
    assert.deepEqual([it.titulo, it.ultimo_dia], ["Luz", "2025-01-10"]);
  });

  it("1.222.0: sem espaço para os do backup, os de agora ficam e a pessoa lê o que fazer; parado no meio da troca, o app acaba ao abrir", () => {
    arq.adicionar(CONTA, { tipo: "conta", nome: "luz.pdf", buf: PDF });
    const ler = (nome) => fs.readFileSync(path.join(dir, "anexos", nome));
    const casa = path.join(dir, "casa");
    const outro = new Arquivos({ dir: casa });
    outro.adicionar("calendar.casa|agua", { tipo: "conta", nome: "agua.pdf", buf: PDF });
    fs.mkdirSync(`${casa}.novos`, { recursive: true });
    const { writeFileSync } = fs;
    fs.writeFileSync = () => { throw Object.assign(new Error("ENOSPC: no space left on device"), { code: "ENOSPC" }); };
    try {
      assert.throws(() => outro.preparar(ler), { code: "no_space", message: "Não consegui guardar os anexos do backup. Confira se há espaço livre e tente de novo." });
    } finally {
      fs.writeFileSync = writeFileSync;
    }
    assert.deepEqual([outro.entrar(), outro.lista("calendar.casa|agua").length, fs.existsSync(`${casa}.novos`)], [0, 1, false]);
    outro.preparar(ler);
    fs.rmSync(casa, { recursive: true });
    assert.deepEqual(new Arquivos({ dir: casa }).lista(CONTA).map((a) => a.nome), ["luz.pdf"]);
  });

  it("1.222.0: a cópia de antes leva os arquivos sem ocupar o dobro, e eles não dependem mais dos de agora", () => {
    const pasta = path.join(dir, "copia");
    arq.copiarPara(pasta);
    assert.equal(fs.existsSync(pasta), false, "sem anexos, sem pasta");
    const a = arq.adicionar(CONTA, { tipo: "conta", nome: "luz.pdf", buf: PDF });
    const some = arq.adicionar(CONTA, { tipo: "conta", nome: "sumiu.pdf", buf: PDF });
    fs.rmSync(path.join(dir, "anexos", some.hash, some.arquivo));
    arq.copiarPara(pasta);
    arq.copiarPara(pasta); // outra vez: só o que faltar
    assert.equal(fs.statSync(path.join(pasta, a.hash, a.arquivo)).nlink, 2, "o mesmo arquivo do disco");
    arq.apagar(a.hash, a.id);
    assert.ok(fs.readFileSync(path.join(pasta, a.hash, a.arquivo)).equals(PDF));
    // onde o disco não faz o link, uma cópia
    const { linkSync } = fs;
    fs.linkSync = () => { throw new Error("EPERM"); };
    try {
      const b = arq.adicionar(CONTA, { tipo: "conta", nome: "agosto.pdf", buf: PDF });
      arq.copiarPara(pasta);
      assert.equal(fs.statSync(path.join(pasta, b.hash, b.arquivo)).nlink, 1);
    } finally {
      fs.linkSync = linkSync;
    }
  });
});

describe("Mandar ao Gemini Notebook (a pasta de entrada daqui; o CorrerIA manda)", () => {
  it("o estado.json diz se está conectado e o que aconteceu com cada um; deixar escreve o arquivo e o <slug>.json", () => {
    const share = path.join(dir, "share");
    assert.deepEqual(notebookEstado(share), { conectado: false, ultimo: {} });
    fs.mkdirSync(path.join(share, "correria", "notebook"), { recursive: true });
    fs.writeFileSync(path.join(share, "correria", "notebook", "estado.json"), JSON.stringify({ conectado: true, ultimo: { "cronologia/x": { estado: "enviado" } } }));
    assert.deepEqual(notebookEstado(share), { conectado: true, ultimo: { "cronologia/x": { estado: "enviado" } } });
    fs.writeFileSync(path.join(share, "correria", "notebook", "estado.json"), JSON.stringify({ conectado: "sim" }));
    assert.deepEqual(notebookEstado(share), { conectado: false, ultimo: {} });
    const a = arq.adicionar(CONTA, { tipo: "conta", nome: "fatura.pdf", buf: PDF });
    const { buf } = arq.abrir(a.hash, a.id);
    const slug = deixarNoNotebook(share, { hash: a.hash, a, buf, titulo: "Conta de luz · fatura.pdf", agora: new Date("2026-12-13T21:40:00-03:00") });
    assert.equal(slug, slugDe(a.hash, a.id));
    const entrada = path.join(share, "cronologia", "notebook", "entrada");
    assert.deepEqual(fs.readdirSync(entrada).sort(), [`${slug}.json`, `${slug}.pdf`]);
    assert.ok(fs.readFileSync(path.join(entrada, `${slug}.pdf`)).equals(PDF));
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(entrada, `${slug}.json`), "utf8")), { titulo: "Conta de luz · fatura.pdf", app: "cronologia", pedido_em: "2026-12-14T00:40:00.000Z" });
  });
});

describe("os anexos: os cantos", () => {
  it("sem chave, mover para nada, o índice com lixo, o arquivo que sumiu, o Notebook sem título", () => {
    assert.throws(() => arq.adicionar(undefined, { tipo: "conta", buf: PDF }), /Item inválido/);
    const a = arq.adicionar(CONTA, { tipo: "conta", buf: PDF });
    assert.equal(arq.mover(CONTA, undefined), 0);
    assert.equal(arq.mover(CONTA, CONTA), 0);
    // o arquivo sumiu do disco: o .zip vai sem ele
    fs.rmSync(path.join(dir, "anexos", a.hash, a.arquivo));
    assert.deepEqual(arq.paraZip().map((f) => f.name), ["anexos/indice.json"]);
    // o índice do backup com um item sem a lista, um com o hash de outro e um arquivo sem data
    const b = new Arquivos({ dir: path.join(dir, "b") });
    const h = hashDe(CONTA);
    const indice = { versao: 1, itens: { [h]: { chave: CONTA, tipo: "conta", arquivos: [{ id: "aaaaaaaaaaaa", arquivo: "aaaaaaaaaaaa.pdf", nome: "x.pdf", mime: "application/pdf" }] }, ["0".repeat(16)]: { chave: CONTA, tipo: "conta", arquivos: [] }, [hashDe("calendar.casa|y")]: { chave: "calendar.casa|y", tipo: "conta" } } };
    b.preparar((nome) => ({ "indice.json": Buffer.from(JSON.stringify(indice)), [`${h}/aaaaaaaaaaaa.pdf`]: PDF })[nome]);
    assert.equal(b.entrar(), 1);
    assert.match(b.lista(CONTA)[0].em, /^\d{4}-\d{2}-\d{2}T/);
    // o Notebook sem título: o nome do arquivo
    const share = path.join(dir, "share");
    const [x] = b.lista(CONTA);
    const slug = deixarNoNotebook(share, { hash: h, a: x, buf: PDF, agora: new Date("2026-12-13T12:00:00Z") });
    assert.equal(JSON.parse(fs.readFileSync(path.join(share, "cronologia", "notebook", "entrada", `${slug}.json`), "utf8")).titulo, "x.pdf");
  });
});
