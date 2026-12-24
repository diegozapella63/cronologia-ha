import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { crc32, makeZip, readZip, openZip, zipStream } from "../cronologia/rootfs/app/lib/zip.js";
import { at as local, tmpDir } from "./helpers.mjs";

/** Deterministic bytes that do not compress. */
function noise(n, seed = 12345) {
  const b = Buffer.alloc(n);
  let x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) >>> 0;
    b[i] = x >>> 24;
  }
  return b;
}

/** Offsets of the structures of a zip made here. */
function layout(zip) {
  const eocd = zip.length - 22;
  assert.equal(zip.readUInt32LE(eocd), 0x06054b50);
  return { eocd, count: zip.readUInt16LE(eocd + 10), cdSize: zip.readUInt32LE(eocd + 12), cdAt: zip.readUInt32LE(eocd + 16) };
}

describe("crc32", () => {
  it("matches the standard check values", () => {
    assert.equal(crc32(Buffer.alloc(0)), 0);
    assert.equal(crc32(Buffer.from("123456789")), 0xcbf43926);
    assert.equal(crc32(Buffer.from("The quick brown fox jumps over the lazy dog")), 0x414fa339);
  });
});

describe("makeZip + readZip", () => {
  const files = [
    { name: "resolvia.json", data: JSON.stringify({ a: "ção", list: Array.from({ length: 50 }, (_, i) => `item ${i}`) }) },
    { name: "listas/Cômodos e Ações.md", data: "# Cômodos\n\n- [ ] Limpar\n" },
    { name: "bin.dat", data: noise(3000) },
    { name: "vazio.txt", data: "" },
  ];

  it("reads back exactly what was written (names in UTF-8, text and bytes)", () => {
    const out = readZip(makeZip(files));
    assert.deepEqual(
      out.map((f) => f.name),
      files.map((f) => f.name),
    );
    for (let i = 0; i < files.length; i++) {
      const want = Buffer.isBuffer(files[i].data) ? files[i].data : Buffer.from(files[i].data, "utf8");
      assert.ok(out[i].data.equals(want), files[i].name);
    }
  });

  it("deflates what compresses and stores what does not, with CRC and sizes in both headers", () => {
    const zip = makeZip([
      { name: "a.txt", data: "a".repeat(10000) },
      { name: "b.bin", data: noise(500) },
    ]);
    const { cdAt, count } = layout(zip);
    assert.equal(count, 2);
    let p = cdAt;
    const entries = [];
    for (let n = 0; n < count; n++) {
      assert.equal(zip.readUInt32LE(p), 0x02014b50);
      const nameLen = zip.readUInt16LE(p + 28);
      const e = { flags: zip.readUInt16LE(p + 8), method: zip.readUInt16LE(p + 10), crc: zip.readUInt32LE(p + 16), size: zip.readUInt32LE(p + 20), raw: zip.readUInt32LE(p + 24), local: zip.readUInt32LE(p + 42), name: zip.subarray(p + 46, p + 46 + nameLen).toString() };
      // the local header says the same
      assert.equal(zip.readUInt32LE(e.local), 0x04034b50);
      assert.equal(zip.readUInt16LE(e.local + 8), e.method);
      assert.equal(zip.readUInt32LE(e.local + 14), e.crc);
      assert.equal(zip.readUInt32LE(e.local + 18), e.size);
      assert.equal(zip.readUInt32LE(e.local + 22), e.raw);
      entries.push(e);
      p += 46 + nameLen;
    }
    assert.equal(entries[0].method, 8);
    assert.ok(entries[0].size < 200);
    assert.equal(entries[0].raw, 10000);
    assert.equal(entries[0].crc, crc32(Buffer.from("a".repeat(10000))));
    assert.equal(entries[1].method, 0);
    assert.equal(entries[1].size, 500);
    assert.ok(entries.every((e) => e.flags === 0x0800), "UTF-8 names flag");
  });

  it("stamps the given local date and time in DOS format", () => {
    const zip = makeZip([{ name: "x", data: "y" }], local(2026, 11, 2, 13, 45, 31));
    assert.equal(zip.readUInt16LE(10), (13 << 11) | (45 << 5) | 15);
    assert.equal(zip.readUInt16LE(12), ((2026 - 1980) << 9) | (11 << 5) | 2);
  });

  it("an empty zip is valid", () => {
    const zip = makeZip([]);
    assert.equal(zip.length, 22);
    assert.deepEqual(readZip(zip), []);
  });

  it("skips folders", () => {
    const out = readZip(makeZip([{ name: "listas/", data: "" }, { name: "listas/a.md", data: "x" }]));
    assert.deepEqual(out.map((f) => f.name), ["listas/a.md"]);
  });

  it("reads a zip with a comment at the end", () => {
    const zip = makeZip([{ name: "a.txt", data: "olá" }]);
    const comment = Buffer.from("Criado no Windows");
    zip.writeUInt16LE(comment.length, zip.length - 2);
    assert.equal(readZip(Buffer.concat([zip, comment]))[0].data.toString(), "olá");
  });

  it("reads entries with extra fields and comments (as Windows and macOS write them)", () => {
    const one = makeZip([{ name: "resolvia.json", data: '{"ok":true}' }]);
    const { cdAt, cdSize } = layout(one);
    const nameLen = one.readUInt16LE(26);
    const localEnd = 30 + nameLen;
    const extraL = Buffer.from([0x55, 0x54, 0x05, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00]); // "UT" timestamp, 9 bytes
    const local = Buffer.concat([one.subarray(0, localEnd), extraL, one.subarray(localEnd, cdAt)]);
    local.writeUInt16LE(extraL.length, 28);
    const cen = Buffer.from(one.subarray(cdAt, cdAt + cdSize));
    const extraC = Buffer.from([0x55, 0x54, 0x01, 0x00, 0x01]);
    const comm = Buffer.from("abc");
    const cen2 = Buffer.concat([cen, extraC, comm]);
    cen2.writeUInt16LE(extraC.length, 30);
    cen2.writeUInt16LE(comm.length, 32);
    const end = Buffer.from(one.subarray(one.length - 22));
    end.writeUInt32LE(cen2.length, 12);
    end.writeUInt32LE(local.length, 16);
    const out = readZip(Buffer.concat([local, cen2, end]));
    assert.deepEqual(out.map((f) => [f.name, f.data.toString()]), [["resolvia.json", '{"ok":true}']]);
  });

  it("reads names without the UTF-8 flag as Latin-1", () => {
    const zip = makeZip([{ name: "aç.txt", data: "x" }]);
    const { cdAt } = layout(zip);
    zip.writeUInt16LE(0, cdAt + 8);
    assert.equal(readZip(zip)[0].name, "aÃ§.txt");
  });
});

describe("readZip: broken or unsupported files", () => {
  it("not a zip, empty, or cut short", () => {
    const good = makeZip([{ name: "a", data: "b".repeat(100) }]);
    for (const buf of [Buffer.alloc(0), Buffer.from("{}"), Buffer.from("x".repeat(100)), good.subarray(0, good.length - 5)]) {
      assert.throws(() => readZip(buf), /incompleto ou não é um backup\. Baixe de novo/);
    }
  });

  it("a damaged central directory", () => {
    const zip = makeZip([{ name: "a", data: "b" }]);
    zip.writeUInt32LE(0, layout(zip).cdAt);
    assert.throws(() => readZip(zip), /danificado/);
  });

  it("a password-protected entry", () => {
    const zip = makeZip([{ name: "a", data: "b" }]);
    const { cdAt } = layout(zip);
    zip.writeUInt16LE(0x0801, cdAt + 8);
    assert.throws(() => readZip(zip), /tem senha/);
  });

  it("an unknown compression", () => {
    const zip = makeZip([{ name: "a", data: "b" }]);
    zip.writeUInt16LE(12, layout(zip).cdAt + 10);
    assert.throws(() => readZip(zip), /compactado de um jeito que o app não lê\. Use o arquivo do Exportar/);
  });

  it("a zip that would unpack to more than the limit", () => {
    const zip = makeZip([
      { name: "a", data: "x".repeat(600) },
      { name: "b", data: "y".repeat(600) },
    ]);
    assert.equal(readZip(zip, { maxTotal: 1200 }).length, 2);
    assert.throws(() => readZip(zip, { maxTotal: 1199 }), /o máximo para importar/);
  });

  it("corrupted deflate data throws instead of returning garbage", () => {
    const zip = makeZip([{ name: "a.txt", data: "abc".repeat(1000) }]);
    const body = 30 + 5;
    zip.fill(0xff, body, body + 8);
    assert.throws(() => readZip(zip));
  });

  it("2.175.0: a file cut in the middle, or that says a size it does not have, is damaged (never half of it)", () => {
    const zip = makeZip([{ name: "a.bin", data: noise(400) }, { name: "b.txt", data: "b".repeat(300) }]);
    const { cdAt, eocd } = layout(zip);
    // the index points past the end of the file
    const fora = Buffer.from(zip);
    fora.writeUInt32LE(zip.length + 10, eocd + 16);
    assert.throws(() => readZip(fora), /danificado/);
    // the beginning of a file is past the end
    const longe = Buffer.from(zip);
    longe.writeUInt32LE(zip.length - 5, cdAt + 42);
    assert.throws(() => readZip(longe), /danificado/);
    // stored: more bytes than there are; packed: many times the size it opens to
    const maior = Buffer.from(zip);
    maior.writeUInt32LE(1_000_000, cdAt + 20);
    maior.writeUInt32LE(1_000_000, cdAt + 24);
    assert.throws(() => readZip(maior), /danificado/);
    const inchado = Buffer.from(zip);
    inchado.writeUInt32LE(5000, cdAt + 46 + 5 + 20);
    assert.throws(() => readZip(inchado), /danificado/);
  });
});

// 2.175.0 (RE-F02): o .zip com os anexos sai e entra aos poucos: um arquivo de cada vez na memória (um Raspberry Pi)
describe("2.175.0: zipStream and openZip (a .zip of hundreds of MB, one file at a time)", () => {
  const inteiro = async (z) => {
    const partes = [];
    await z.write((b) => void partes.push(Buffer.from(b)));
    return Buffer.concat(partes);
  };
  const quando = local(2026, 11, 2, 13, 45, 31);
  const textos = [{ name: "resolvia.json", data: JSON.stringify({ a: "ção".repeat(50) }) }, { name: "bin.dat", data: noise(3000) }, { name: "vazio.txt", data: "" }];

  it("writes the same bytes as makeZip, and knows the size before writing", async () => {
    const z = zipStream(textos, quando);
    const buf = await inteiro(z);
    assert.ok(buf.equals(makeZip(textos, quando)));
    assert.equal(z.size, buf.length);
    assert.ok((await inteiro(zipStream([], quando))).equals(makeZip([], quando)));
  });

  it("a file of the disk goes as it is, read when its turn comes, and the slow side is waited for", async () => {
    const dir = tmpDir("cronologia-zip-");
    const foto = noise(200_000);
    fs.writeFileSync(path.join(dir, "a.jpg"), foto);
    const z = zipStream([textos[0], { name: "fotos/a.jpg", path: path.join(dir, "a.jpg"), size: foto.length }, { name: "fim.txt", data: "fim" }], quando);
    let aberto = 0;
    let juntos = 0;
    const partes = [];
    await z.write(async (b) => {
      juntos = Math.max(juntos, ++aberto);
      await new Promise((r) => setTimeout(r, 1));
      partes.push(Buffer.from(b));
      aberto--;
    });
    const buf = Buffer.concat(partes);
    assert.equal(juntos, 1, "one piece at a time");
    assert.equal(buf.length, z.size);
    const out = readZip(buf);
    assert.deepEqual(out.map((f) => f.name), ["resolvia.json", "fotos/a.jpg", "fim.txt"]);
    assert.ok(out[1].data.equals(foto));
  });

  it("a file that changed or left meanwhile stops it (the size was already said), and so does the other side", async () => {
    const dir = tmpDir("cronologia-zip-");
    const f = path.join(dir, "a.jpg");
    fs.writeFileSync(f, noise(100));
    const z = zipStream([{ name: "a.jpg", path: f, size: 100 }]);
    fs.writeFileSync(f, noise(90));
    await assert.rejects(inteiro(z), /mudou enquanto/);
    fs.rmSync(f);
    await assert.rejects(inteiro(z), { code: "ENOENT" });
    await assert.rejects(zipStream(textos).write(() => { throw new Error("a tela fechou"); }), /a tela fechou/);
  });

  it("more than a .zip holds (4 GB) is refused before anything is written", () => {
    const gb = (n) => ({ name: `${n}.pdf`, path: "nada", size: 1024 ** 3 });
    assert.throws(() => zipStream([1, 2, 3, 4].map(gb)), /passam de 4 GB/);
  });

  it("openZip: the index of a file of the disk; each file is read only when asked, and its beginning without opening it all", () => {
    const dir = tmpDir("cronologia-zip-");
    const f = path.join(dir, "x.zip");
    const texto = "linha de texto\n".repeat(5000);
    fs.writeFileSync(f, makeZip([{ name: "pasta/", data: "" }, { name: "a.txt", data: texto }, { name: "b.bin", data: noise(3000) }, { name: "c.txt", data: "" }]));
    const es = openZip(f);
    assert.deepEqual(es.map((e) => [e.name, e.size]), [["a.txt", texto.length], ["b.bin", 3000], ["c.txt", 0]]);
    assert.equal(es[0].data().toString(), texto);
    assert.equal(es[0].comeco(20).toString(), texto.slice(0, 20));
    assert.ok(es[1].comeco(16).equals(noise(3000).subarray(0, 16)));
    assert.deepEqual([es[2].comeco(16).length, es[2].data().length], [0, 0]);
    // in the memory too, with the same answers
    assert.equal(openZip(makeZip([{ name: "a.txt", data: texto }]))[0].comeco(5).toString(), "linha");
  });

  it("openZip: the beginning of a broken or unknown file is empty, without an error (the others still come)", () => {
    const zip = makeZip([{ name: "a.txt", data: "abc".repeat(1000) }, { name: "b", data: "b" }]);
    zip.fill(0xff, 35, 43);
    const { cdAt } = layout(zip);
    zip.writeUInt16LE(12, cdAt + 46 + 5 + 10);
    assert.deepEqual(openZip(zip).map((e) => e.comeco(8).length), [0, 0]);
    assert.throws(() => openZip(zip)[1].data(), /compactado de um jeito/);
  });
});
