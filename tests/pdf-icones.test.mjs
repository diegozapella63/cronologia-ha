// Os ícones da tela no PDF (o dono: "nos relatórios pdf não tem os icones, igual da tela mesmo, pq? isso vale para todos os
// apps"): o lib/pdf.js (igual no ResolvIA, na CronologIA e no MemorIA) desenha um ícone de traço de 24 x 24 (path com os
// arcos, circle, ellipse, rect, line, polyline, polygon) em curvas do PDF. O mesmo teste nos três (e o test_pdf_icones.py
// nos apps em Python).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

const app = ["resolvia", "cronologia", "memoria"].find((a) => existsSync(new URL(`../${a}/rootfs/app/lib/pdf.js`, import.meta.url)));
const { Pdf, formasSvg, caminhoSvg, plain, winAnsi, textWidth, glyphChar } = await import(new URL(`../${app}/rootfs/app/lib/pdf.js`, import.meta.url));

// arredondados, sem o -0 de uma conta que chega no zero por baixo
const pontos = (ops) => ops.filter(([op]) => op !== "h").map(([, v]) => [+v.at(-2).toFixed(3) + 0, +v.at(-1).toFixed(3) + 0]);
const meio = (p0, c) => [(p0[0] + 3 * c[0] + 3 * c[2] + c[4]) / 8, (p0[1] + 3 * c[1] + 3 * c[3] + c[5]) / 8];
const pagina = (pdf) => pdf.pages[pdf.pages.length - 1].join(" ");

test("as formas simples", () => {
  const [[linha, cheia, traco]] = formasSvg('<line x1="3" x2="21" y1="9" y2="9"/>');
  assert.deepEqual(linha, [["m", [3, 9]], ["l", [21, 9]]], "os atributos com número no nome (x1, y2)");
  assert.deepEqual([cheia, traco], [false, true], "de início, só o traço");
  assert.deepEqual(pontos(formasSvg('<polyline points="1,2 3,4 5,6"/>')[0][0]), [[1, 2], [3, 4], [5, 6]]);
  assert.deepEqual(formasSvg('<polygon points="1 2 3 4 5 6"/>')[0][0].at(-1), ["h", []], "o polígono fecha");
  assert.deepEqual(formasSvg("<polyline/>")[0][0], [], "sem pontos, nada");
  assert.deepEqual(pontos(formasSvg('<rect x="3" y="3" width="18" height="18"/>')[0][0]), [[3, 3], [21, 3], [21, 21], [3, 21]]);
  const redondo = formasSvg('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>')[0][0];
  assert.equal(redondo.filter(([op]) => op === "c").length, 4, "os quatro cantos em curva");
  assert.deepEqual(pontos(formasSvg('<circle cx="12" cy="12" r="10"/>')[0][0]), [[22, 12], [12, 22], [2, 12], [12, 2], [22, 12]]);
  assert.deepEqual(pontos(formasSvg('<ellipse cx="12" cy="12" rx="10" ry="5"/>')[0][0])[1], [12, 17]);
  assert.deepEqual(formasSvg(""), []);
  assert.deepEqual(formasSvg("<path/>")[0][0], [], "o path sem d");
});

test("cheia e sem traço", () => {
  assert.deepEqual(formasSvg('<circle cx="16" cy="13.5" r="1.3" fill="currentColor" stroke="none"/>')[0].slice(1), [true, false]);
  assert.deepEqual(formasSvg('<path d="M1 1h2" fill="none"/>')[0].slice(1), [false, true]);
});

test("o caminho relativo e os atalhos", () => {
  let ops = caminhoSvg("M2 2h4v4H2V2zm10 0l2 2 2-2");
  assert.deepEqual(pontos(ops), [[2, 2], [6, 2], [6, 6], [2, 6], [2, 2], [12, 2], [14, 4], [16, 2]]);
  assert.deepEqual(ops[5], ["h", []], "o z fecha e o m seguinte é relativo ao começo");
  assert.deepEqual(caminhoSvg("M0 0 10 0 10 10").map(([op]) => op), ["m", "l", "l"], "os pares depois do primeiro de um M são linhas");
  assert.deepEqual(caminhoSvg("M0 0v5h5V0").map(([, v]) => v), [[0, 0], [0, 5], [5, 5], [5, 0]], "o v e o h relativos, o V absoluto");
  ops = caminhoSvg("M0 0C0 5 5 10 10 10S20 5 20 0");
  assert.deepEqual(ops[2][1].slice(0, 2), [15, 10], "o S reflete o controle de antes");
  assert.deepEqual(caminhoSvg("M0 0s5 10 10 10")[1][1].slice(0, 2), [0, 0], "um S sem C antes começa no ponto");
  ops = caminhoSvg("M0 0Q5 10 10 0T20 0");
  assert.deepEqual(pontos(ops), [[0, 0], [10, 0], [20, 0]]);
  assert.ok(Math.abs(ops[2][1][0] - (10 + (2 / 3) * 5)) < 1e-3, "o T reflete o controle da Q");
  assert.deepEqual(pontos(caminhoSvg("M0 0q5 10 10 0t10 0c1 1 2 2 3 3")).at(-1), [23, 3]);
  assert.deepEqual(pontos(caminhoSvg("M0 0t10 0")), [[0, 0], [10, 0]], "um T sem Q antes");
});

test("os arcos", () => {
  const ops = caminhoSvg("M2 12A10 10 0 0 1 22 12");
  assert.deepEqual(pontos(ops).at(-1), [22, 12]);
  const m = meio([2, 12], ops[1][1]);
  assert.ok(Math.abs(Math.hypot(m[0] - 12, m[1] - 12) - 10) < 0.1, "o arco fica no círculo");
  const outro = caminhoSvg("M2 12A10 10 0 0 0 22 12");
  assert.ok(meio([2, 12], outro[1][1])[1] > 12, "o outro sentido passa embaixo");
  assert.ok(m[1] < 12);
  assert.ok(caminhoSvg("M12 2a10 10 0 1 1-7.07 2.93").filter(([op]) => op === "c").length >= 3, "o arco grande, em mais de uma curva");
  assert.deepEqual(pontos(caminhoSvg("M0 0A1 1 0 0 1 10 0")).at(-1), [10, 0], "o raio pequeno demais cresce até caber");
  assert.deepEqual(caminhoSvg("M0 0A0 5 0 0 1 10 0").at(-1), ["c", [0, 0, 10, 0, 10, 0]], "o raio zero vira uma linha");
  assert.equal(caminhoSvg("M3 3A5 5 0 0 1 3 3").length, 1, "o mesmo ponto, nada");
  assert.deepEqual(pontos(caminhoSvg("M0 0A10 5 30 0 1 10 10")).at(-1), [10, 10], "a elipse girada também chega no ponto");
});

test("o ícone no PDF", () => {
  const pdf = new Pdf({ title: "t" });
  pdf.icon(10, 20, 24, '<path d="M20 6 9 17l-5-5"/>', { color: "#ff0000" });
  const s = pagina(pdf);
  assert.ok(s.includes(`q 1.0000 0 0 -1.0000 10.00 ${(pdf.H - 20).toFixed(2)} cm`), "a escala e o y de cima");
  assert.ok(s.includes("1 0 0 RG"), "o traço na cor");
  assert.ok(s.includes("1 J 1 j"), "as pontas e as juntas redondas");
  assert.ok(s.endsWith("20 6 m 9 17 l 4 12 l S Q"), s);
});

test("cheio, sem traço e vazio", () => {
  const pdf = new Pdf();
  pdf.icon(0, 0, 12, '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><rect x="1" y="1" width="2" height="2" fill="#000"/>');
  const s = pagina(pdf) + " ";
  assert.ok(s.includes(" f "), "a forma cheia sem o traço");
  assert.ok(s.includes(" B "), "cheia e com o traço");
  const vazio = new Pdf();
  vazio.icon(0, 0, 12, '<path d="M1 1" fill="none" stroke="none"/><path/>');
  assert.ok(pagina(vazio).endsWith("j Q"), "sem nada para pintar, só o q e o Q");
});

test("o quadrado", () => {
  const pdf = new Pdf();
  assert.equal(pdf.iconBox(10, 10, 20, '<path d="M1 1h2"/>', { color: "#0000ff", fill: "#e6e6ff" }), pdf, "encadeia");
  const s = pagina(pdf);
  assert.ok(s.includes("0.902 0.902 1 rg"), "o fundo claro");
  assert.ok(s.includes("0 0 1 RG"), "o ícone na cor");
  assert.ok(s.includes("0.5000 0 0 -0.5000 14.00"), "o ícone com 60% do lado, no meio");
  assert.ok(s.includes("2.20 w"), "o traço um pouco mais grosso");
});

// O que a letra do PDF não tem, e que antes virava «?»: a seta e os sinais de conta saem na Symbol, um parecido entra no
// lugar do que não há, e o emoji sai com o espaço dele (o mesmo no pdf.py dos apps em Python)
test("o emoji sai do texto com o espaço dele", () => {
  for (const [antes, depois] of [["Comprar 🎂 para a Ana", "Comprar para a Ana"], ["Casa 🏠", "Casa"], ["🏠 Casa", "Casa"], ["a🎂b", "ab"], ["a 🎂🎉 🎂 b", "a b"],
    [" 🎂 meio", " meio"], ["1️⃣ Leite 🇧🇷 👨‍👩‍👧 fim", "1 Leite fim"], ["🎂", ""]]) {
    assert.equal(plain(antes), depois);
    assert.equal(plain(depois), depois, "já legível, fica como está");
    assert.equal(textWidth(antes, 10), textWidth(depois, 10), "a medida é a do que sai no papel");
  }
  assert.equal(plain(`x${glyphChar(3)} 🎂 y`), `x${glyphChar(3)} y`, "a letra que é uma figura fica");
  const pdf = new Pdf();
  pdf.text(10, 20, "🎂");
  assert.ok(pagina(pdf).endsWith("Td () Tj ET"), "só um emoji: nada escrito");
});

test("um parecido no lugar do que a letra não tem", () => {
  assert.equal(plain("−2 ≈ 3 · ◦ item · ⅓ · ș · a\tb · re\u00adal · Ana\u0301"), "–2 ~ 3 · • item · 1/3 · s · a b · real · Aná");
  assert.equal(plain("Привет"), "??????", "a letra de outro alfabeto");
  assert.deepEqual([...winAnsi("‹Š›")], [0x8b, 0x8a, 0x9b], "os outros sinais da WinAnsi");
  assert.equal(plain(null), "");
});

test("a seta sai na Symbol", () => {
  const pdf = new Pdf();
  pdf.text(10, 20, "Ana → sábado", { size: 10 });
  assert.ok(pagina(pdf).endsWith("Td (Ana ) Tj /F3 10 Tf (\\256) Tj /F1 10 Tf ( s\\341bado) Tj ET"), pagina(pdf));
  assert.equal(+textWidth("→", 10).toFixed(2), 9.87);
  pdf.text(10, 40, "≥≤", { size: 10, bold: true });
  assert.ok(pagina(pdf).endsWith("Td /F3 10 Tf (\\263\\243) Tj /F2 10 Tf ET"), "a letra volta para o negrito");
  assert.ok(pdf.build().toString("latin1").includes("/BaseFont /Symbol"));
});
