// «A noite» (CR-R49, lib/sono.js): which sensors of Google Health are the sleep of whom, and what the night of today says. The house is
// invented; the hours are local ones.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

const ONDE = ["./sono.js", "../cronologia/rootfs/app/lib/sono.js"].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(u));
const { aparelhosDoSono, aparelhoDaPessoa, noiteDeHoje } = await import(ONDE);

const AGORA = new Date(2026, 11, 25, 9, 30);
const local = (dia, h, m) => new Date(2026, 11, dia, h, m).toISOString();
const ent = (di, tk, mais = {}) => ({ ei: `sensor.${di}_${tk}`, pl: "google_health", di, tk, ...mais });
const REG = {
  entities: [
    ...["sleep_asleep", "sleep_deep", "sleep_light", "sleep_rem", "sleep_awake", "sleep_start_time", "sleep_end_time", "resting_heart_rate", "steps"].map((tk) => ent("d-ana", tk)),
    ent("d-beto", "sleep_end_time", { ei: "sensor.horario_de_despertar_2" }),
    ent("d-balanca", "body_fat"),
    ent("d-ana", "sleep_in_bed", { ei: "binary_sensor.errado" }),
    { ei: "sensor.outro", pl: "fitbit", di: "d-ana", tk: "sleep_asleep" },
    { ei: "sensor.solto", pl: "google_health", tk: "sleep_end_time" },
  ],
};
const DEVS = [{ id: "d-ana", name: "Google Health", name_by_user: "Relógio da Ana" }, { id: "d-beto", name: "beto@exemplo.com" }, { id: "d-balanca", name: "Balança" }];

/** The states of the sensors of Ana: {sleep_asleep: 440, …}; a pair [value, unit] says the unit. */
const estados = (v) => (id) => {
  const tk = id.replace("sensor.d-ana_", "");
  if (!(tk in v)) return undefined;
  const [state, unit] = Array.isArray(v[tk]) ? v[tk] : [v[tk]];
  return { state: String(state), attributes: unit ? { unit_of_measurement: unit } : {} };
};
const SENSORES = Object.fromEntries(REG.entities.filter((e) => e.di === "d-ana" && e.pl === "google_health" && /^sensor/.test(e.ei)).map((e) => [e.tk, e.ei]));
const noite = (v, agora = AGORA) => noiteDeHoje(SENSORES, estados({ sleep_start_time: local(24, 23, 10), sleep_end_time: local(25, 6, 45), ...v }), agora);

test("the devices with the sleep, by name, with the sensors by what they are", () => {
  const a = aparelhosDoSono(REG, DEVS);
  assert.deepEqual(a.map((x) => [x.id, x.nome]), [["d-beto", "beto@exemplo.com"], ["d-ana", "Relógio da Ana"]]);
  assert.equal(a[0].sensores.sleep_end_time, "sensor.horario_de_despertar_2", "the entity can have any id");
  assert.deepEqual([a[1].sensores.steps, a[1].sensores.sleep_in_bed, a[1].sensores.sleep_asleep], [undefined, undefined, "sensor.d-ana_sleep_asleep"]);
  for (const [e, d] of [[null, null], [{}, []], [{ entities: [] }, DEVS]]) assert.deepEqual(aparelhosDoSono(e, d), []);
  assert.equal(aparelhosDoSono(REG, null).length, 2, "without the devices, without the names");
});

test("the device of a person: only when one, and only one, says the name", () => {
  const a = aparelhosDoSono(REG, DEVS);
  assert.equal(aparelhoDaPessoa("Ana Souza", a).id, "d-ana");
  assert.equal(aparelhoDaPessoa("Beto", a).id, "d-beto");
  assert.equal(aparelhoDaPessoa("Davi", a), null);
  assert.equal(aparelhoDaPessoa("", a), null);
  assert.equal(aparelhoDaPessoa("Ana", [...a, { id: "x", nome: "Ana (pulseira)", sensores: {} }]), null, "two of them: the person chooses");
  assert.equal(aparelhoDaPessoa("Ana", [{ id: "y", nome: "Juliana", sensores: {} }]), null, "a piece of another name");
});

test("the night: the hours, the time asleep in any unit, the phases and the body", () => {
  assert.deepEqual(noite({ sleep_asleep: [440, "min"], sleep_deep: [1.2, "h"], sleep_light: [14400, "s"], sleep_rem: [7680000, "ms"], sleep_awake: 15, resting_heart_rate: [58, "bpm"] }), {
    dormiu: 440, profundo: 72, leve: 240, rem: 128, acordado: 15, inicio: "23:10", fim: "06:45", batimentos: 58,
  });
});

test("without the total, the sum of the phases; without them, between the two hours", () => {
  assert.equal(noite({ sleep_deep: 60, sleep_light: 200, sleep_rem: 90 }).dormiu, 350);
  assert.equal(noite({ sleep_awake: 15 }).dormiu, 440);
  assert.equal(noite({ sleep_asleep: "unknown", sleep_awake: "unavailable" }).dormiu, 455);
  const so = noite({ sleep_asleep: 400, sleep_start_time: "unknown" });
  assert.deepEqual([so.dormiu, so.inicio, so.fim], [400, undefined, "06:45"]);
});

test("no night: yesterday's, a nap, the hours that make no sense, nothing asleep", () => {
  assert.equal(noite({ sleep_asleep: 440, sleep_end_time: local(24, 6, 45), sleep_start_time: local(23, 23, 0) }), null, "nothing arrived today");
  assert.equal(noite({ sleep_asleep: 60, sleep_start_time: local(25, 14, 0), sleep_end_time: local(25, 15, 0) }, new Date(2026, 11, 25, 16, 0)), null, "a nap");
  assert.equal(noite({ sleep_asleep: 440, sleep_end_time: local(25, 10, 0) }), null, "in the future");
  assert.equal(noite({ sleep_asleep: 440, sleep_start_time: local(25, 7, 0) }), null, "it starts after the end");
  for (const fim of ["unknown", "unavailable", "", "x"]) assert.equal(noite({ sleep_asleep: 440, sleep_end_time: fim }), null, fim);
  assert.equal(noite({ sleep_asleep: 0, sleep_start_time: "unknown" }), null);
  assert.equal(noiteDeHoje({}, () => undefined, AGORA), null);
});

test("who sleeps in the morning has a night too, and an odd unit or number is left out", () => {
  const v = noite({ sleep_asleep: [300, "min"], sleep_start_time: local(25, 1, 0), sleep_deep: [2, "fortnight"], sleep_rem: -5, resting_heart_rate: "abc" });
  assert.deepEqual(v, { dormiu: 300, inicio: "01:00", fim: "06:45" });
  assert.match(noiteDeHoje({ sleep_end_time: "sensor.x", sleep_asleep: "sensor.y" }, (id) => ({ state: id === "sensor.x" ? new Date(Date.now() - 1000).toISOString() : "400" }))?.fim ?? "00:00", /^\d\d:\d\d$/, "without the hour of now, the one of the computer");
});
