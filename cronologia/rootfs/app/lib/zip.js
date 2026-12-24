// Minimal ZIP writer and reader (deflate or stored, no ZIP64), enough for the
// app's own backups and for .zip files re-packed by Windows or macOS.
// Whole in the memory (makeZip, readZip) or, for the ones with attachments (hundreds of MB on a Raspberry Pi), one file at
// a time: zipStream writes to the disk or to the browser, openZip reads from the disk.
import fs from "node:fs";
import zlib from "node:zlib";

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

/** A file of the .zip ({name, data: Buffer|string}), packed when it gets smaller: {name, body, stored, size, rawSize, crc}. */
function empacotar(f) {
  const raw = Buffer.isBuffer(f.data) ? f.data : Buffer.from(String(f.data), "utf8");
  const packed = zlib.deflateRawSync(raw, { level: 9 });
  const stored = packed.length >= raw.length;
  const body = stored ? raw : packed;
  return { name: Buffer.from(f.name, "utf8"), body, stored, size: body.length, rawSize: raw.length, crc: crc32(raw) };
}

/** What comes before each file in the .zip (without its name). */
function cabeca(e, { time, day }) {
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(e.stored ? 0 : 8, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(day, 12);
  local.writeUInt32LE(e.crc, 14);
  local.writeUInt32LE(e.size, 18);
  local.writeUInt32LE(e.rawSize, 22);
  local.writeUInt16LE(e.name.length, 26);
  local.writeUInt16LE(0, 28);
  return local;
}

/** The index at the end of the .zip: each file and where it begins (at). */
function indiceDe(itens, { time, day }) {
  const central = [];
  let offset = 0;
  for (const e of itens) {
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(e.stored ? 0 : 8, 10);
    cen.writeUInt16LE(time, 12);
    cen.writeUInt16LE(day, 14);
    cen.writeUInt32LE(e.crc, 16);
    cen.writeUInt32LE(e.size, 20);
    cen.writeUInt32LE(e.rawSize, 24);
    cen.writeUInt16LE(e.name.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, e.name);
    offset += 30 + e.name.length + e.size;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(itens.length, 8);
  end.writeUInt16LE(itens.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([cd, end]);
}

/** files: [{name, data: Buffer|string}] -> Buffer */
export function makeZip(files, date = new Date()) {
  const quando = dosTime(date);
  const itens = files.map(empacotar);
  return Buffer.concat([...itens.flatMap((e) => [cabeca(e, quando), e.name, e.body]), indiceDe(itens, quando)]);
}

/**
 * A .zip written piece by piece. files: {name, data} as in makeZip, or {name, path, size}, a file of the disk that is
 * packed by nature (JPG, PNG, PDF): it goes as it is and is only read when its turn comes. -> {size: of the whole .zip,
 * known before writing (Content-Length), write(out)}; out(bytes) may return a promise (a slow disk or network), waited for.
 */
export function zipStream(files, date = new Date()) {
  const quando = dosTime(date);
  const itens = files.map((f) => (f.path ? { name: Buffer.from(f.name, "utf8"), path: f.path, stored: true, size: f.size, rawSize: f.size, crc: 0 } : empacotar(f)));
  const size = itens.reduce((n, e) => n + 30 + e.name.length + e.size + 46 + e.name.length, 22);
  if (size >= 0xffffffff || itens.length >= 0xffff) throw new Error("Os anexos passam de 4 GB, o máximo de um arquivo .zip.");
  return {
    size,
    async write(out) {
      for (const e of itens) {
        let body = e.body;
        if (e.path) {
          body = await fs.promises.readFile(e.path);
          if (body.length !== e.size) throw new Error("Um anexo mudou enquanto o arquivo era montado. Tente de novo.");
          e.crc = crc32(body);
        }
        await out(Buffer.concat([cabeca(e, quando), e.name]));
        if (body.length) await out(body);
      }
      await out(indiceDe(itens, quando));
    },
  };
}

// o mesmo texto do CorrerIA 1.138.1 (textos-familia.md): quanto é o máximo
const tooBig = (max) => `O arquivo passa de ${Math.round(max / (1024 * 1024))} MB, o máximo para importar.`;

const DANIFICADO = "O arquivo está danificado. Exporte de novo e tente outra vez.";
const INDICE_MAX = 32 * 1024 * 1024; // o índice de 65 mil arquivos fica em uns 8 MB

/** A Buffer, or the path of a file of the disk: {size, ler(at, n) -> the bytes that are there (fewer at the end)}. */
export function fonte(x) {
  if (Buffer.isBuffer(x)) return { size: x.length, ler: (at, n) => x.subarray(at, at + n) };
  const { size } = fs.statSync(x);
  return {
    size,
    ler(at, n) {
      const buf = Buffer.alloc(Math.max(0, Math.min(n, size - at)));
      const fd = fs.openSync(x, "r"); // aberto só para esta leitura: nada fica preso se quem lê parar no meio
      try {
        let k = 0;
        for (let li = 1; k < buf.length && li > 0; k += li) li = fs.readSync(fd, buf, k, buf.length - k, at + k);
        return buf.subarray(0, k);
      } finally {
        fs.closeSync(fd);
      }
    },
  };
}

/**
 * The index of a .zip, a Buffer or the path of one on the disk: [{name, size (open), data() -> Buffer, comeco(n) -> its
 * first bytes}] (folders skipped). Only what is asked is read. Throws on a broken file or one that unpacks to more than
 * maxTotal.
 */
export function openZip(x, { maxTotal = 200 * 1024 * 1024 } = {}) {
  const f = fonte(x);
  const rabo = Math.max(0, f.size - 22 - 65535);
  const fim = f.ler(rabo, f.size - rabo);
  let eocd = -1;
  for (let i = fim.length - 22; i >= 0; i--) {
    if (fim.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("O arquivo está incompleto ou não é um backup. Baixe de novo e tente outra vez.");
  const count = fim.readUInt16LE(eocd + 10);
  const cdAt = fim.readUInt32LE(eocd + 16);
  const cd = f.ler(cdAt, Math.min(Math.max(0, rabo + eocd - cdAt), INDICE_MAX));
  let p = 0;
  const out = [];
  let total = 0;
  for (let n = 0; n < count; n++) {
    if (p + 46 > cd.length || cd.readUInt32LE(p) !== 0x02014b50) throw new Error(DANIFICADO);
    const flags = cd.readUInt16LE(p + 8);
    const method = cd.readUInt16LE(p + 10);
    const size = cd.readUInt32LE(p + 20);
    const rawSize = cd.readUInt32LE(p + 24);
    const nameLen = cd.readUInt16LE(p + 28);
    const extraLen = cd.readUInt16LE(p + 30);
    const commentLen = cd.readUInt16LE(p + 32);
    const localAt = cd.readUInt32LE(p + 42);
    const name = cd.subarray(p + 46, p + 46 + nameLen).toString(flags & 0x0800 ? "utf8" : "latin1");
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    if (flags & 1) throw new Error("O .zip tem senha. Use um backup sem senha.");
    total += rawSize;
    if (total > maxTotal) throw new Error(tooBig(maxTotal));
    /** The first n bytes of the file as it is in the .zip (packed or not). */
    const corpo = (n) => {
      const local = f.ler(localAt, 30);
      if (local.length < 30) throw new Error(DANIFICADO);
      return f.ler(localAt + 30 + local.readUInt16LE(26) + local.readUInt16LE(28), n);
    };
    out.push({
      name,
      size: rawSize,
      data() {
        if (method !== 0 && method !== 8) throw new Error("O arquivo foi compactado de um jeito que o app não lê. Use o arquivo do Exportar como veio.");
        // guardado: o tamanho é o mesmo (senão, várias entradas no mesmo pedaço passavam do limite); compactado, nunca muito
        // maior que aberto
        if (method === 0 ? size !== rawSize : size > rawSize + (rawSize >> 8) + 64) throw new Error(DANIFICADO);
        const body = corpo(size);
        if (body.length !== size) throw new Error(DANIFICADO);
        if (method === 0) return Buffer.from(body);
        // nunca mais que o tamanho que o .zip diz (e a soma deles, até maxTotal): o que diz pouco e abre muito (zip bomb) é recusado
        try {
          return zlib.inflateRawSync(body, { maxOutputLength: Math.max(1, rawSize) });
        } catch (err) {
          throw new Error(err.code === "ERR_BUFFER_TOO_LARGE" ? tooBig(maxTotal) : DANIFICADO);
        }
      },
      comeco(n) {
        try {
          if (method === 0) return Buffer.from(corpo(Math.min(n, size)));
          return zlib.inflateRawSync(corpo(Math.min(4096, size)), { finishFlush: zlib.constants.Z_SYNC_FLUSH }).subarray(0, n);
        } catch (err) {
          return Buffer.alloc(0);
        }
      },
    });
  }
  return out;
}

/** Buffer -> [{name, data: Buffer}] (folders skipped). Throws on a broken file or one that unpacks to more than maxTotal. */
export function readZip(buf, opts) {
  return openZip(buf, opts).map((e) => ({ name: e.name, data: e.data() }));
}
