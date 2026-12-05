// Os ramos dos módulos pequenos: o dono do calendário (donos.js), as etiquetas do lugar (place-tags.js) e os arquivos
// que o CorrerIA manda (anexos.js). A cobertura mínima é 95% dos caminhos (o PADROES.md).
import "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nothing } from "../frontend/vendor/lit-all.min.js";
import { calLabel, emCal, calOpcoes } from "../frontend/src/donos.js";
import { isAllRooms, roomsShown, placeTags, ALL_ROOMS, MANY_ROOMS, MANY_EQUIPS } from "../frontend/src/place-tags.js";
import { correriaFiles, noArquivo } from "../cronologia/rootfs/app/lib/anexos.js";

const flat = (v) => {
  if (v === nothing || v == null || v === false) return "";
  if (Array.isArray(v)) return v.map(flat).join("");
  if (typeof v === "object" && v.strings) return v.strings.map((s, i) => s + (i < v.values.length ? flat(v.values[i]) : "")).join("");
  return String(v);
};

describe("donos.js: the name of the person in place of the calendar", () => {
  const casa = { id: "calendar.casa", name: "Casa da família" };
  const ana = { id: "calendar.ana", name: "Agenda Ana" };
  const app = { _donosCal: () => new Map([["calendar.ana", "Ana"]]), _cal: (id) => [casa, ana].find((c) => c.id === id) || null };
  it("calLabel: the person, the calendar, the id, nothing", () => {
    assert.equal(calLabel(app, ana), "Ana");
    assert.equal(calLabel(app, casa), "Casa da família");
    assert.equal(calLabel(app, "calendar.ana"), "Ana");
    assert.equal(calLabel(app, "calendar.sumiu"), "calendar.sumiu");
    assert.equal(calLabel(null, "calendar.casa"), "calendar.casa", "without the app, the id");
    assert.equal(calLabel(null, casa), "Casa da família", "without the app, nobody is the owner");
    assert.equal(calLabel(app, null), "");
  });
  it("emCal: «para Ana», «em …», another prep, no calendar", () => {
    assert.equal(emCal(app, ana), "para Ana");
    assert.equal(emCal(app, casa, 4), "em Cas…");
    assert.equal(emCal(app, casa, 30, "de"), "de Casa da família");
    assert.equal(emCal({}, null), "em ");
  });
  it("calOpcoes: the people first", () => {
    assert.deepEqual(calOpcoes(app, [casa, ana]), { pessoas: true, lista: [{ c: ana, label: "Ana" }, { c: casa, label: "Casa da família" }] });
    assert.deepEqual(calOpcoes(undefined, [casa]), { pessoas: false, lista: [{ c: casa, label: "Casa da família" }] });
  });
});

describe("place-tags.js: the rooms and the equipments under the line", () => {
  const casa = ["Sala", "Cozinha", "Quarto"];
  it("isAllRooms and roomsShown", () => {
    assert.equal(isAllRooms(["Sala", "Cozinha", "Quarto", ""], casa), true);
    assert.equal(isAllRooms(["Sala"], casa), false);
    assert.equal(isAllRooms(["Sala"], ["Sala"]), false, "one room is not all the house");
    assert.equal(isAllRooms(null, null), false);
    assert.equal(isAllRooms(), false);
    assert.deepEqual(roomsShown(casa, casa), [ALL_ROOMS]);
    assert.deepEqual(roomsShown(["Sala", ""], casa), ["Sala"]);
    assert.deepEqual(roomsShown(null, casa), []);
    assert.deepEqual(roomsShown(), []);
  });
  it("placeTags: nothing, one room, many, all, the equipments", () => {
    assert.equal(placeTags(), nothing);
    assert.equal(placeTags(null, null, null), nothing);
    assert.match(flat(placeTags(["Sala"])), /Sala/);
    assert.match(flat(placeTags(["Sala", "Cozinha"], [], casa)), new RegExp(MANY_ROOMS));
    assert.match(flat(placeTags(casa, [], casa)), new RegExp(ALL_ROOMS));
    const um = flat(placeTags(["Sala"], ["Ar-condicionado"], casa));
    assert.ok(um.includes("Sala") && um.includes("Ar-condicionado"));
    assert.match(flat(placeTags([], ["Geladeira"])), /Geladeira/);
    assert.match(flat(placeTags(["Sala"], ["Geladeira", "Fogão"])), new RegExp(MANY_EQUIPS));
  });
});

describe("anexos.js: the files the CorrerIA sends to the ler_arquivo", () => {
  const foto = (tipo = "image/jpeg", b64 = "data:image/jpeg;base64,/9j/ AA\nAA") => ({ tipo, nome: "a.jpg", b64 });
  it("all of the message, or just the anexo; the types the AI does not read and the empty ones left out", () => {
    assert.deepEqual(correriaFiles(foto(), null), { files: [{ mime: "image/jpeg", data: "/9j/AAAA" }], total: 1 });
    assert.deepEqual(correriaFiles(foto(), []).total, 1, "an empty list: the anexo");
    const r = correriaFiles(null, [foto("IMAGE/PNG", "iVBO"), foto("image/heic"), { tipo: "image/jpeg", b64: 5 }, null, "x", foto("application/pdf", "JVBERi0=")]);
    assert.deepEqual(r, { files: [{ mime: "image/png", data: "iVBO" }, { mime: "application/pdf", data: "JVBERi0=" }], total: 3 });
    assert.deepEqual(correriaFiles({ b64: "/9j/" }, null), { files: [], total: 1 }, "without the type");
    assert.deepEqual(correriaFiles(null, null), { files: [], total: 0 });
    assert.equal(correriaFiles(null, Array.from({ length: 9 }, () => foto())).files.length, 6);
  });
  it("noArquivo", () => {
    assert.equal(noArquivo(1), "No arquivo");
    assert.equal(noArquivo(0), "No arquivo");
    assert.equal(noArquivo(3), "Nos 3 arquivos");
  });
});
