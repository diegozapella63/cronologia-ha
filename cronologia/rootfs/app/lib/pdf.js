// A small PDF writer (no dependencies): A4 pages with text in Helvetica (regular and bold, WinAnsi, the accents of
// Portuguese), lines, rectangles (rounded too) and paths. Coordinates from the top-left, in points. It makes the
// report of the app a file to download, since the app Home Assistant on the phone doesn't print a page.
// The same file in the ResolvIA, the CronologIA and the MemorIA (tools/iguais.py): the name of the app goes in `producer`.
//
// The arrows and the signs Helvetica has not (→ ≥ ≤) come from Symbol; what neither has becomes something similar, and
// an emoji is left out with its space (plain). As the pdf.py of the apps in Python.
//
// Small pictures in the middle of a text (the emojis, which Helvetica has not): setGlyph(ch, {w, h, rgba}) gives a
// character of the Private Use Area (U+E000..U+F8FF) a picture (RGBA, 8 bits); in a text, that character is drawn as the
// picture, one em wide. A character of that area without a picture is left out.
import zlib from "node:zlib";

// Widths of the characters 32..255 (WinAnsi) in 1/1000 of the size, from the metrics of the standard fonts
const REGULAR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
const BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];

// the characters of WinAnsi outside Latin-1 (0x80..0x9F)
const EXTRA = {
  "€": 0x80, "‚": 0x82, "ƒ": 0x83, "„": 0x84, "…": 0x85, "†": 0x86, "‡": 0x87, "ˆ": 0x88, "‰": 0x89, "Š": 0x8a, "‹": 0x8b, "Œ": 0x8c, "Ž": 0x8e,
  "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97, "˜": 0x98, "™": 0x99, "š": 0x9a, "›": 0x9b, "œ": 0x9c, "ž": 0x9e, "Ÿ": 0x9f,
};
// the signs Helvetica has not and Symbol has (another font every PDF reader brings): the code and the width of each one
const SYMBOL = { "→": [174, 987], "←": [172, 987], "↑": [173, 603], "↓": [175, 603], "↔": [171, 1042], "≥": [179, 549], "≤": [163, 549], "≠": [185, 549], "∞": [165, 713] };
const PIECES = /[→←↑↓↔≥≤≠∞]+|[^→←↑↓↔≥≤≠∞]+/g;
// what neither has, as something similar (the minus sign and the "about" of the labels of the apps)
const SWAP = { "−": "–", "≈": "~", "‐": "-", "‑": "-", "⁄": "/", "′": "'", "″": '"', "⋯": "…", "‣": "•", "◦": "•", "▪": "•", "●": "•", "\u00ad": "" };

/** The byte of a character in WinAnsi (0 when it has none). */
function codeOf(ch) {
  const c = ch.codePointAt(0);
  return EXTRA[ch] || ((c >= 32 && c < 127) || (c >= 0xa0 && c <= 0xff) ? c : 0);
}
const byteOf = (ch) => codeOf(ch) || 63; // "?"

/** A character that stands for a picture (see setGlyph). */
export const isGlyph = (ch) => {
  const c = ch.codePointAt(0);
  return c >= 0xe000 && c <= 0xf8ff;
};
/** The character of the n-th picture (0..6399). */
export const glyphChar = (n) => String.fromCodePoint(0xe000 + n);
const GLYPH_W = 1000; // one em
const HAS_GLYPH = /[\ue000-\uf8ff]/;

const LATIN = /^[\x20-\x7e\xa0-\xac\xae-\xff]*$/;
const NO_LETTER = /[\p{So}\p{Sk}\p{M}\p{Cf}\p{Cc}\p{Cs}\p{Cn}]/u; // an emoji, a drawing or a mark nobody sees
const writes = (ch) => codeOf(ch) > 0 || !!SYMBOL[ch] || isGlyph(ch);

/** The text as the PDF can write it: a sign without a letter becomes a similar one, a letter from outside loses its
 * ornament ("ș" becomes "s") and an emoji is left out with its space. "?" is only for a letter with nothing similar (of
 * another alphabet). A character that stands for a picture stays. */
export function plain(s) {
  const t = String(s ?? "").normalize("NFC");
  if (LATIN.test(t)) return t;
  let out = "";
  for (const c of t) {
    const ch = c < " " ? " " : SWAP[c] ?? c;
    if (!ch || writes(ch)) {
      out += ch;
      continue;
    }
    const similar = [...ch.normalize("NFKD")].filter((x) => !/\p{M}/u.test(x)).map((x) => SWAP[x] ?? x);
    out += similar.length && similar.every(writes) ? similar.join("") : NO_LETTER.test(ch) ? "\0" : "?"; // "\0": the place of what goes
  }
  // between two words one space stays; at the start and at the end of the text, none
  return out.replace(/( ?)\0(?:[\0 ]*\0)?( ?)/g, (m, a, b, at, all) => ((a && b) || ((a || b) && at > 0 && at + m.length < all.length) ? " " : ""));
}

/** Text as WinAnsi bytes (the characters that stand for pictures are left out). */
export function winAnsi(s) {
  return Buffer.from([...plain(s)].filter((ch) => !isGlyph(ch)).map(byteOf));
}

/** The width of a text in points (spacing: points between the letters). */
export function textWidth(s, size, bold = false, spacing = 0) {
  const t = bold ? BOLD : REGULAR;
  const chars = [...plain(s)];
  let w = 0;
  for (const ch of chars) w += isGlyph(ch) ? GLYPH_W : SYMBOL[ch] ? SYMBOL[ch][1] : t[byteOf(ch) - 32] || 0;
  return (w * size) / 1000 + spacing * Math.max(0, chars.length - 1);
}

/** A text broken into lines that fit the width (a long word is cut). */
export function wrap(s, width, size, bold = false) {
  const out = [];
  let line = "";
  for (const word of String(s ?? "").split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next, size, bold) <= width) {
      line = next;
      continue;
    }
    if (line) out.push(line);
    line = word;
    while (textWidth(line, size, bold) > width && line.length > 1) {
      let n = line.length - 1;
      while (n > 1 && textWidth(line.slice(0, n), size, bold) > width) n--;
      out.push(line.slice(0, n));
      line = line.slice(n);
    }
  }
  if (line) out.push(line);
  return out.length ? out : [""];
}

/** "#ff8a65" -> "1 0.541 0.396". */
export function rgb(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "") || [0, "00", "00", "00"];
  return [m[1], m[2], m[3]].map((h) => +(parseInt(h, 16) / 255).toFixed(3)).join(" ");
}

const n = (v) => +v.toFixed(2);
// a literal string of PDF from bytes: ( ) \ escaped, the bytes outside ASCII in octal
const lit = (buf) => {
  let s = "(";
  for (const b of buf) s += b === 40 || b === 41 || b === 92 ? `\\${String.fromCharCode(b)}` : b < 32 || b > 126 ? `\\${b.toString(8).padStart(3, "0")}` : String.fromCharCode(b);
  return `${s})`;
};

// The screen's icons in the PDF (the owner: "nos relatórios pdf não tem os icones, igual da tela mesmo, pq? isso vale para
// todos os apps"): a 24 x 24 stroke icon (the same as the app's) as PDF curves. Handles path (with arcs), circle, ellipse,
// rect (with corners), line, polyline and polygon; a shape with fill is filled, stroke="none" has no stroke.
const SVG_NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
const SVG_CMD = /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g;
const SVG_ATR = /([a-zA-Z][\w-]*)\s*=\s*"([^"]*)"/g;
const SVG_TAG = /<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*)\/?>/g;
const SVG_TAM = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };

// um arco elíptico do SVG em curvas de Bézier cúbicas: [[c1x, c1y, c2x, c2y, x, y]]
function arcoSvg(x1, y1, rx, ry, rot, grande, horario, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const fi = ((rot % 360) * Math.PI) / 180, cf = Math.cos(fi), sf = Math.sin(fi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cf * dx + sf * dy, y1p = -sf * dx + cf * dy;
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { const k = Math.sqrt(lam); rx *= k; ry *= k; }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let co = den ? Math.sqrt(Math.max(0, num / den)) : 0;
  if (grande === horario) co = -co;
  const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
  const cx = cf * cxp - sf * cyp + (x1 + x2) / 2, cy = sf * cxp + cf * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!horario && dt > 0) dt -= 2 * Math.PI;
  else if (horario && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), passo = dt / n, k = (4 / 3) * Math.tan(passo / 4);
  const out = [];
  let t = t1;
  for (let i = 0; i < n; i++) {
    const c1 = Math.cos(t), s1 = Math.sin(t), c2 = Math.cos(t + passo), s2 = Math.sin(t + passo);
    const pts = [];
    for (const [ex0, ey0] of [[c1 - k * s1, s1 + k * c1], [c2 + k * s2, s2 - k * c2], [c2, s2]]) {
      const ex = ex0 * rx, ey = ey0 * ry;
      pts.push(cf * ex - sf * ey + cx, sf * ex + cf * ey + cy);
    }
    out.push(pts);
    t += passo;
  }
  return out;
}

// o d de um path do SVG em [[op, números]] (m, l, c, h), tudo absoluto
export function caminhoSvg(d) {
  const ops = [];
  let x = 0, y = 0, sx = 0, sy = 0, lc = null;
  for (const [, cmd, resto] of String(d).matchAll(SVG_CMD)) {
    let nums = (resto.match(SVG_NUM) || []).map(Number);
    const rel = cmd === cmd.toLowerCase();
    let C = cmd.toUpperCase();
    if (C === "Z") { ops.push(["h", []]); x = sx; y = sy; lc = null; continue; }
    let tam = SVG_TAM[C], prim = true;
    while (nums.length >= tam) {
      const a = nums.slice(0, tam); nums = nums.slice(tam);
      const abs = (i) => (rel ? a[i] + (i % 2 === 0 ? x : y) : a[i]);
      if (C === "M") {
        const nx = abs(0), ny = abs(1);
        if (prim) { ops.push(["m", [nx, ny]]); sx = nx; sy = ny; } else ops.push(["l", [nx, ny]]);
        x = nx; y = ny; lc = null;
      } else if (C === "L" || C === "H" || C === "V") {
        const nx = C === "V" ? x : C === "H" ? (rel ? x + a[0] : a[0]) : abs(0);
        const ny = C === "H" ? y : C === "V" ? (rel ? y + a[0] : a[0]) : abs(1);
        ops.push(["l", [nx, ny]]); x = nx; y = ny; lc = null;
      } else if (C === "C" || C === "S") {
        let p;
        if (C === "C") p = [0, 1, 2, 3, 4, 5].map(abs);
        else {
          const c1 = lc && lc[0] === "c" ? [2 * x - lc[1][0], 2 * y - lc[1][1]] : [x, y];
          p = [...c1, ...[0, 1, 2, 3].map(abs)];
        }
        ops.push(["c", p]); lc = ["c", [p[2], p[3]]]; x = p[4]; y = p[5];
      } else if (C === "Q" || C === "T") {
        let qc, fim;
        if (C === "Q") { const q = [0, 1, 2, 3].map(abs); qc = [q[0], q[1]]; fim = [q[2], q[3]]; }
        else { fim = [abs(0), abs(1)]; qc = lc && lc[0] === "q" ? [2 * x - lc[1][0], 2 * y - lc[1][1]] : [x, y]; }
        const c1 = [x + (2 / 3) * (qc[0] - x), y + (2 / 3) * (qc[1] - y)], c2 = [fim[0] + (2 / 3) * (qc[0] - fim[0]), fim[1] + (2 / 3) * (qc[1] - fim[1])];
        ops.push(["c", [...c1, ...c2, ...fim]]); lc = ["q", qc]; [x, y] = fim;
      } else {
        const fx = rel ? x + a[5] : a[5], fy = rel ? y + a[6] : a[6];
        for (const seg of arcoSvg(x, y, a[0], a[1], a[2], !!a[3], !!a[4], fx, fy)) ops.push(["c", seg]);
        x = fx; y = fy; lc = null;
      }
      prim = false;
      if (C === "M") { C = "L"; tam = 2; }
    }
  }
  return ops;
}

function circuloSvg(cx, cy, rx, ry) {
  const k = 0.5523;
  return [["m", [cx + rx, cy]], ["c", [cx + rx, cy + k * ry, cx + k * rx, cy + ry, cx, cy + ry]],
    ["c", [cx - k * rx, cy + ry, cx - rx, cy + k * ry, cx - rx, cy]], ["c", [cx - rx, cy - k * ry, cx - k * rx, cy - ry, cx, cy - ry]],
    ["c", [cx + k * rx, cy - ry, cx + rx, cy - k * ry, cx + rx, cy]], ["h", []]];
}

// as formas de dentro de um ícone (o miolo do <svg>, ou o <svg> inteiro) em operações, na ordem
export function formasSvg(svg) {
  const lista = [];
  for (const [, tag, atrs] of String(svg).matchAll(SVG_TAG)) {
    const a = Object.fromEntries([...atrs.matchAll(SVG_ATR)].map((m) => [m[1], m[2]]));
    const f = (k, p = 0) => (a[k] != null ? Number(a[k]) : p);
    const out = [];
    if (tag === "path") out.push(...caminhoSvg(a.d || ""));
    else if (tag === "circle") out.push(...circuloSvg(f("cx"), f("cy"), f("r"), f("r")));
    else if (tag === "ellipse") out.push(...circuloSvg(f("cx"), f("cy"), f("rx"), f("ry")));
    else if (tag === "line") out.push(["m", [f("x1"), f("y1")]], ["l", [f("x2"), f("y2")]]);
    else if (tag === "polyline" || tag === "polygon") {
      const p = (a.points || "").match(SVG_NUM)?.map(Number) || [];
      const pts = []; for (let i = 0; i + 1 < p.length; i += 2) pts.push([p[i], p[i + 1]]);
      if (pts.length) out.push(["m", pts[0]], ...pts.slice(1).map((q) => ["l", q]), ...(tag === "polygon" ? [["h", []]] : []));
    } else {
      const x = f("x"), y = f("y"), w = f("width"), h = f("height"), r = f("rx", f("ry", 0));
      if (r) out.push(...caminhoSvg(`M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`));
      else out.push(["m", [x, y]], ["l", [x + w, y]], ["l", [x + w, y + h]], ["l", [x, y + h]], ["h", []]);
    }
    lista.push([out, !["none", "", undefined].includes(a.fill), a.stroke !== "none"]);
  }
  return lista;
}

export class Pdf {
  constructor({ width = 595.28, height = 841.89, title = "", producer = "" } = {}) {
    this.W = width;
    this.H = height;
    this.title = title;
    this.producer = producer;
    this.pages = [];
    this.glyphs = new Map();
    this.jpegs = new Map();
    this.addPage();
  }

  /** A picture for a character of the Private Use Area: {w, h, rgba: Buffer of w × h × 4}. Wrong sizes are ignored. */
  setGlyph(ch, { w, h, rgba } = {}) {
    if (!isGlyph(String(ch || "")) || !Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 256 || h > 256 || !Buffer.isBuffer(rgba) || rgba.length !== w * h * 4) return this;
    const rgb = Buffer.alloc(w * h * 3);
    const alpha = Buffer.alloc(w * h);
    for (let i = 0; i < w * h; i++) {
      rgb[i * 3] = rgba[i * 4];
      rgb[i * 3 + 1] = rgba[i * 4 + 1];
      rgb[i * 3 + 2] = rgba[i * 4 + 2];
      alpha[i] = rgba[i * 4 + 3];
    }
    this.glyphs.set(ch, { name: `Im${this.glyphs.size + 1}`, w, h, rgb: zlib.deflateSync(rgb), alpha: zlib.deflateSync(alpha) });
    return this;
  }

  addPage() {
    this.ops = [];
    this.pages.push(this.ops);
    return this;
  }

  /** Text at x, with its baseline at y (from the top). align: left | right | center (x is that edge); spacing: points
   * between the letters (like letter-spacing). */
  text(x, y, text, { size = 11, bold = false, color = "#141a22", align = "left", spacing = 0 } = {}) {
    const s = plain(text);
    const w = align === "left" ? 0 : textWidth(s, size, bold, spacing);
    const left = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    if (HAS_GLYPH.test(s)) {
      // the text in pieces: the letters as text, each picture in its place (one em wide, a little under the baseline)
      let cx = left;
      let run = "";
      const flush = () => {
        if (!run) return;
        this.text(cx, y, run, { size, bold, color, spacing });
        cx += textWidth(run, size, bold, spacing) + spacing;
        run = "";
      };
      for (const ch of s) {
        if (!isGlyph(ch)) {
          run += ch;
          continue;
        }
        flush();
        const g = this.glyphs.get(ch);
        if (g) this.ops.push(`q ${n(size * 0.92)} 0 0 ${n(size * 0.92)} ${n(cx + size * 0.04)} ${n(this.H - y - size * 0.16)} cm /${g.name} Do Q`);
        cx += (GLYPH_W * size) / 1000 + spacing;
      }
      flush();
      return this;
    }
    // a sign of Symbol in the middle of the text: the font changes and comes back
    const font = `/${bold ? "F2" : "F1"} ${size} Tf`;
    const show = (s.match(PIECES) || [""]).map((p) => (SYMBOL[p[0]] ? `/F3 ${size} Tf ${lit(Buffer.from([...p].map((c) => SYMBOL[c][0])))} Tj ${font}` : `${lit(winAnsi(p))} Tj`));
    // the spacing is kept by the graphics state: q … Q gives it back to the next texts
    const t = `BT ${font} ${spacing ? `${n(spacing)} Tc ` : ""}${rgb(color)} rg ${n(left)} ${n(this.H - y)} Td ${show.join(" ")} ET`;
    this.ops.push(spacing ? `q ${t} Q` : t);
    return this;
  }

  /** A photo in the box (x, y, w, h), y from the top. foto: {w, h, cores: 1 | 3, data: the bytes of the JPEG, which go as they are};
   * key: the same photo drawn twice goes once in the file. */
  jpeg(x, y, w, h, key, foto) {
    if (!this.jpegs.has(key)) this.jpegs.set(key, { ...foto, name: `Jp${this.jpegs.size + 1}` });
    this.ops.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(this.H - y - h)} cm /${this.jpegs.get(key).name} Do Q`);
    return this;
  }

  line(x1, y1, x2, y2, { color = "#e3e7ec", width = 0.8, cap = 0 } = {}) {
    this.ops.push(`q ${rgb(color)} RG ${width} w ${cap} J ${n(x1)} ${n(this.H - y1)} m ${n(x2)} ${n(this.H - y2)} l S Q`);
    return this;
  }

  /** A rectangle (rounded with r), filled and/or stroked. */
  rect(x, y, w, h, { fill = null, stroke = null, width = 0.8, r = 0 } = {}) {
    const k = 0.5523 * r;
    const X = x;
    const Y = this.H - y - h; // bottom
    const p = !r
      ? `${n(X)} ${n(Y)} ${n(w)} ${n(h)} re`
      : [
          `${n(X + r)} ${n(Y)} m`,
          `${n(X + w - r)} ${n(Y)} l`,
          `${n(X + w - r + k)} ${n(Y)} ${n(X + w)} ${n(Y + r - k)} ${n(X + w)} ${n(Y + r)} c`,
          `${n(X + w)} ${n(Y + h - r)} l`,
          `${n(X + w)} ${n(Y + h - r + k)} ${n(X + w - r + k)} ${n(Y + h)} ${n(X + w - r)} ${n(Y + h)} c`,
          `${n(X + r)} ${n(Y + h)} l`,
          `${n(X + r - k)} ${n(Y + h)} ${n(X)} ${n(Y + h - r + k)} ${n(X)} ${n(Y + h - r)} c`,
          `${n(X)} ${n(Y + r)} l`,
          `${n(X)} ${n(Y + r - k)} ${n(X + r - k)} ${n(Y)} ${n(X + r)} ${n(Y)} c h`,
        ].join(" ");
    const paint = fill && stroke ? "B" : fill ? "f" : "S";
    this.ops.push(`q ${fill ? `${rgb(fill)} rg` : ""} ${stroke ? `${rgb(stroke)} RG ${width} w` : ""} ${p} ${paint} Q`);
    return this;
  }

  /** A path of points [[x, y], ...] (from the top), filled or stroked. */
  path(points, { fill = null, stroke = null, width = 1, close = false, round = false } = {}) {
    const p = points.map(([x, y], i) => `${n(x)} ${n(this.H - y)} ${i ? "l" : "m"}`).join(" ") + (close ? " h" : "");
    this.ops.push(`q ${round ? "1 J 1 j" : ""} ${fill ? `${rgb(fill)} rg` : ""} ${stroke ? `${rgb(stroke)} RG ${width} w` : ""} ${p} ${fill && stroke ? "B" : fill ? "f" : "S"} Q`);
    return this;
  }

  // a 24 x 24 icon (the inside of the <svg>, as on the screen) in the box (x, y, size, size), y from the top
  icon(x, y, size, svg, { color = "#141a22", width = 2 } = {}) {
    const s = size / 24, c = rgb(color), num = (v) => v.toFixed(3).replace(/\.?0+$/, "") || "0";
    const out = [`q ${s.toFixed(4)} 0 0 ${(-s).toFixed(4)} ${x.toFixed(2)} ${(this.H - y).toFixed(2)} cm ${c} RG ${c} rg ${width.toFixed(2)} w 1 J 1 j`];
    for (const [ops, cheia, traco] of formasSvg(svg)) {
      if (!ops.length || !(cheia || traco)) continue;
      for (const [op, v] of ops) out.push(op === "h" ? "h" : `${v.map(num).join(" ")} ${op}`);
      out.push(cheia && traco ? "B" : cheia ? "f" : "S");
    }
    this.ops.push(`${out.join(" ")} Q`);
    return this;
  }

  // the icon in a square with rounded corners (as in the cards and sections of the screen): the light fill and the icon in color
  iconBox(x, y, side, svg, { color = "#141a22", fill = "#eef1f4" } = {}) {
    this.rect(x, y, side, side, { fill, r: side * 0.27 });
    this.icon(x + side * 0.2, y + side * 0.2, side * 0.6, svg, { color, width: 2.2 });
    return this;
  }

  /** The file. */
  build() {
    const objs = [];
    const add = (body) => objs.push(body) && objs.length;
    const catalog = add(null);
    const pagesId = add(null);
    const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const f3 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Symbol >>");
    // the pictures (the emojis): each one with its transparency
    const stream = (dict, data) => Buffer.concat([Buffer.from(`<< ${dict} /Filter /FlateDecode /Length ${data.length} >>\nstream\n`), data, Buffer.from("\nendstream")]);
    const xobjs = [];
    for (const g of this.glyphs.values()) {
      const mask = add(stream(`/Type /XObject /Subtype /Image /Width ${g.w} /Height ${g.h} /ColorSpace /DeviceGray /BitsPerComponent 8`, g.alpha));
      xobjs.push(`/${g.name} ${add(stream(`/Type /XObject /Subtype /Image /Width ${g.w} /Height ${g.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /SMask ${mask} 0 R`, g.rgb))} 0 R`);
    }
    for (const j of this.jpegs.values()) {
      const head = `<< /Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /${j.cores === 1 ? "DeviceGray" : "DeviceRGB"} /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.data.length} >>\nstream\n`;
      xobjs.push(`/${j.name} ${add(Buffer.concat([Buffer.from(head), j.data, Buffer.from("\nendstream")]))} 0 R`);
    }
    const xres = xobjs.length ? ` /XObject << ${xobjs.join(" ")} >>` : "";
    const kids = [];
    for (const ops of this.pages) {
      const content = Buffer.from(ops.join("\n"), "latin1");
      const c = add(Buffer.concat([Buffer.from(`<< /Length ${content.length} >>\nstream\n`), content, Buffer.from("\nendstream")]));
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >>${xres} >> /Contents ${c} 0 R >>`));
    }
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
    const info = add(Buffer.concat([Buffer.from("<< /Producer "), Buffer.from(lit(winAnsi(this.producer)), "latin1"), Buffer.from(" /Title "), Buffer.from(lit(winAnsi(this.title)), "latin1"), Buffer.from(" >>")]));
    const parts = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
    let off = parts[0].length;
    const xref = [];
    objs.forEach((body, i) => {
      xref.push(off);
      const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), Buffer.isBuffer(body) ? body : Buffer.from(body, "latin1"), Buffer.from("\nendobj\n")]);
      parts.push(b);
      off += b.length;
    });
    const tail = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${xref.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${off}\n%%EOF\n`;
    parts.push(Buffer.from(tail, "latin1"));
    return Buffer.concat(parts);
  }
}
