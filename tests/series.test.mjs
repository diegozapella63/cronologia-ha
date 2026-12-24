// lib/series.js: o que se repete num calendário vira uma série só (a regra, os dias tirados e os mudados), e o que já está no
// calendário é reconhecido na volta (1.221.0). Tudo inventado.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { seriesDe, doApp, vezesDe, comparar, chaveSegue, diaDaVez, diaDe, noDia, emUTC } from "../cronologia/rootfs/app/lib/series.js";
import { diasDaSerie } from "../cronologia/rootfs/app/lib/repeticao.js";
import { isoWithOffset } from "../cronologia/rootfs/app/lib/kinds.js";

const as = (dia, h = 19, m = 0) => isoWithOffset(new Date(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8), h, m));
/** O fim da vez de um dia: o do dia todo é o dia seguinte. */
const fimNo = (s, dia) => (s.end.length === 10 ? isoWithOffset(new Date(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8) + 1)).slice(0, 10) : noDia(s.end, dia));
/** As vezes de uma série como o Home Assistant devolve: uma linha por dia, com a regra e o id da vez. */
const lidas = (s, { ate, tira = [], rid = (dia, e) => (e.start.length === 10 ? dia.replace(/-/g, "") : `${dia.replace(/-/g, "")}T${e.start.slice(11, 19).replace(/:/g, "")}`) }) =>
  diasDaSerie(s.start, s.rrule, { ate }).filter((d) => !tira.includes(d)).map((dia) => {
    const e = { ...s, start: noDia(s.start, dia), end: fimNo(s, dia) };
    return { ...e, recurrence_id: rid(dia, e) };
  });
const louca = { uid: "u-louca", summary: "Lavar a louça", start: "2026-12-01", end: "2026-12-02", description: "#rotina\nPontos: 10", rrule: "FREQ=DAILY" };
const calcio = (quem, uid = `u-${quem}`) => ({ uid, summary: "Cálcio", start: as("2026-12-01", 8), end: as("2026-12-01", 8, 15), description: `#remedio\nQuem toma: ${quem}`, rrule: "FREQ=DAILY" });

describe("seriesDe: o que se repete, uma vez só", () => {
  it("a rotina de todo dia é uma entrada, e não uma por dia", () => {
    const s = seriesDe(lidas(louca, { ate: "2026-12-30" }), { ate: "2026-12-30" });
    assert.deepEqual(s, [louca]);
  });
  it("os dias tirados e o dia mudado vão com ela", () => {
    const mudado = { uid: "u-louca", summary: "Lavar a louça da festa", start: as("2026-12-11", 22), end: as("2026-12-11", 23), description: "#rotina", location: "Salão", recurrence_id: "20261210" };
    const s = seriesDe([mudado, ...lidas(louca, { ate: "2026-12-20", tira: ["2026-12-05", "2026-12-10"] })], { ate: "2026-12-20" });
    assert.equal(s.length, 1);
    assert.deepEqual(s[0].fora, ["2026-12-05"]);
    assert.deepEqual(s[0].mudadas, [{ de: "2026-12-10", summary: "Lavar a louça da festa", start: mudado.start, end: mudado.end, description: "#rotina", location: "Salão" }]);
  });
  it("sem o último dia lido, só o que falta até a última vez conta como tirado", () => {
    assert.deepEqual(seriesDe(lidas(louca, { ate: "2026-12-06", tira: ["2026-12-03"] }))[0].fora, ["2026-12-03"]);
    assert.deepEqual(seriesDe(lidas(louca, { ate: "2026-12-06" }), { ate: "2026-12-08" })[0].fora, ["2026-12-07", "2026-12-08"]);
  });
  it("os que não se repetem e os sem uid são um cada; o que não tem começo ou fim fica de fora", () => {
    const solto = { uid: "a", summary: "Dentista", start: as("2026-12-08", 15), end: as("2026-12-08", 16), location: "Clínica" };
    const semUid = [{ summary: "Feira", start: "2026-12-05", end: "2026-12-06" }, { summary: "Feira", start: "2026-12-12", end: "2026-12-13" }];
    assert.deepEqual(seriesDe([null, { summary: "Sem fim", start: "2026-12-01" }, ...semUid, solto]), [...semUid, solto]);
    assert.deepEqual(seriesDe(null), []);
    assert.deepEqual(seriesDe([{ start: "2026-12-05", end: "2026-12-06" }]), [{ summary: "", start: "2026-12-05", end: "2026-12-06" }]);
  });
  it("a regra que o app não sabe contar, ou que não bate com o que veio, vai como está", () => {
    const e = [{ ...louca, rrule: "FREQ=YEARLY;BYWEEKNO=50" }, { ...louca, start: "2026-12-05", end: "2026-12-06", rrule: "FREQ=YEARLY;BYWEEKNO=50" }];
    assert.deepEqual(seriesDe(e, { ate: "2026-12-30" }), [{ ...louca, rrule: "FREQ=YEARLY;BYWEEKNO=50" }]);
    const outra = [{ ...louca, rrule: "RRULE:FREQ=WEEKLY" }, { ...louca, start: "2026-12-05", end: "2026-12-06", rrule: "RRULE:FREQ=WEEKLY" }];
    assert.deepEqual(seriesDe(outra, { ate: "2026-12-30" }), [{ ...louca, rrule: "FREQ=WEEKLY" }]);
  });
  it("contada (10 vezes) e começada antes do que foi lido: até a última vez; inteira, continua contada", () => {
    const dez = { ...louca, rrule: "FREQ=DAILY;COUNT=10" };
    const todas = lidas(dez, { ate: "2026-12-31" });
    assert.equal(seriesDe(todas, { ate: "2026-12-31" })[0].rrule, "FREQ=DAILY;COUNT=10");
    const fim = seriesDe(todas.slice(6), { ate: "2026-12-31" })[0];
    assert.equal(fim.rrule, "FREQ=DAILY;UNTIL=20261210");
    assert.equal(fim.fora, undefined);
    const hora = { ...calcio("Ana"), rrule: "FREQ=DAILY;COUNT=5" };
    assert.equal(seriesDe(lidas(hora, { ate: "2026-12-31" }).slice(2), { ate: "2026-12-31" })[0].rrule, `FREQ=DAILY;UNTIL=${emUTC(as("2026-12-05", 8))}`);
  });
  it("só as do app, e o id de cada vez por dia", () => {
    const evs = [...lidas(louca, { ate: "2026-12-03" }), { uid: "b", summary: "Reunião", start: as("2026-12-02", 9), end: as("2026-12-02", 10) }];
    assert.deepEqual(doApp(seriesDe(evs)).map((s) => s.uid), ["u-louca"]);
    assert.deepEqual([...vezesDe(evs, "u-louca")], [["2026-12-01", "20261201"], ["2026-12-02", "20261202"], ["2026-12-03", "20261203"]]);
    assert.deepEqual([...vezesDe(evs, "b")], [["2026-12-02", as("2026-12-02", 9)]]);
    assert.deepEqual([...vezesDe(null, "b")], []);
  });
  it("o dia da vez, do jeito de cada calendário", () => {
    const z = new Date(2026, 11, 24, 19).toISOString().replace(/[-:]/g, "").replace(".000", "");
    for (const rid of ["20261224", "20261224T190000", z, `abc_9d2_${z}`, "2026-12-24", as("2026-12-24")]) assert.equal(diaDaVez(rid), "2026-12-24", rid);
    for (const rid of ["", null, "fake-12", "abc_R", "2026-99-99T10:00:00"]) assert.equal(diaDaVez(rid), "", String(rid));
    assert.equal(diaDe(as("2026-12-24", 23)), "2026-12-24");
  });
});

describe("comparar: o que já está no calendário não volta em dobro", () => {
  const la = (novas, atuais) => comparar(novas, atuais).map((x) => (x.la ? x.la.uid : null));
  it("pelo uid, mesmo com o nome e a hora mudados depois", () => {
    assert.deepEqual(la([louca], [{ ...louca, summary: "Louça e pia", rrule: "FREQ=WEEKLY" }]), ["u-louca"]);
  });
  it("vários com o mesmo uid (o calendário que não diz a repetição): cada um com o do seu dia", () => {
    const dia = (d) => ({ uid: "x", summary: "Feira", start: d, end: noDia("2026-12-01", d) });
    assert.deepEqual(comparar([dia("2026-12-05"), dia("2026-12-12")], [dia("2026-12-12")]).map((x) => !!x.la), [false, true]);
    assert.deepEqual(comparar([dia("2026-12-05")], [dia("2026-12-12"), dia("2026-12-05")]).map((x) => x.la.start), ["2026-12-05"]);
    assert.deepEqual(comparar([{ ...louca, uid: "x" }], [dia("2026-12-05"), { ...louca, uid: "x", summary: "Pia" }]).map((x) => x.la.summary), ["Pia"]);
  });
  it("sem o uid, pelo nome, a hora, o tipo, a pessoa e os dias, mesmo com a primeira vez já fora da janela lida", () => {
    const depois = { ...louca, uid: "novo", start: "2027-01-10", end: "2027-01-11" };
    assert.deepEqual(la([louca], [depois]), ["novo"]);
    assert.deepEqual(la([{ ...louca, summary: "LAVAR A LOUCA " }], [depois]), ["novo"]);
    assert.deepEqual(la([louca], [{ ...depois, rrule: "FREQ=DAILY;INTERVAL=1;WKST=SU" }]), ["novo"], "a mesma regra escrita de outro jeito");
    assert.deepEqual(la([louca], [{ ...depois, rrule: "FREQ=WEEKLY" }]), [null], "outra frequência é outra");
    assert.deepEqual(la([louca], [{ ...depois, rrule: undefined }]), [null], "um dia só não é a série");
    assert.deepEqual(la([calcio("Ana")], [{ ...calcio("Beto"), uid: "x" }, { ...calcio("Ana"), uid: "y" }]), ["y"], "cada remédio com quem toma");
    assert.deepEqual(la([calcio("Ana")], [{ ...calcio("Ana"), uid: "z", start: as("2026-12-01", 20), end: as("2026-12-01", 20, 15) }]), [null], "outro horário é outra dose");
  });
  it("uma do calendário vale por uma só do arquivo; os dias soltos de um .ics de antes valem todos pela série deles", () => {
    const outra = { ...louca, uid: "novo" };
    assert.deepEqual(la([{ ...louca, uid: "a" }, { ...louca, uid: "b" }], [outra]), ["novo", null]);
    const soltos = ["2026-12-03", "2026-12-04"].map((d) => ({ uid: `u-louca-${d}`, summary: louca.summary, description: louca.description, start: d, end: noDia("2026-12-01", d) }));
    assert.deepEqual(la(soltos, [outra]), ["novo", "novo"]);
    assert.deepEqual(la([{ ...soltos[0], start: "2026-11-20", end: "2026-11-21" }], [outra]), [null], "antes da série começar, não");
  });
  it("as duas partes de uma série cortada pelas férias não se confundem", () => {
    const antes = { ...louca, uid: "1", rrule: "FREQ=DAILY;UNTIL=20261210" };
    const depois = { ...louca, uid: "2", start: "2026-12-20", end: "2026-12-21" };
    assert.deepEqual(la([{ ...depois, uid: "d" }, { ...antes, uid: "a" }], [antes, depois]), ["2", "1"]);
  });
  it("a manutenção e a rotina que volta depois de feita mudam de dia: valem o nome e onde é", () => {
    const man = (uid, dia, onde = "") => ({ uid, summary: "Trocar o filtro", start: dia, end: noDia("2026-01-01", dia), description: `#manutencao\nA cada: 6 meses${onde ? `\nEquipamento: ${onde}` : ""}` });
    assert.deepEqual(la([man("a", "2026-12-10")], [man("b", "2027-06-10")]), ["b"]);
    assert.deepEqual(la([man("a", "2026-12-10", "Geladeira")], [man("b", "2027-06-10", "Purificador")]), [null]);
    const rega = (uid, dia) => ({ uid, summary: "Regar", start: dia, end: noDia("2026-01-01", dia), description: "#rotina\nVolta: 3 dias depois de feita" });
    assert.deepEqual(la([rega("a", "2026-12-10")], [rega("b", "2026-12-13")]), ["b"]);
    const conta = (uid, dia) => ({ uid, summary: "IPVA", start: dia, end: noDia("2026-01-01", dia), description: "#conta\nValor: R$ 900,00" });
    assert.deepEqual(la([conta("a", "2027-01-10")], [conta("b", "2026-01-10")]), [null], "a conta de outro ano é outra");
    assert.deepEqual(la([conta("a", "2027-01-10")], [conta("b", "2027-01-10")]), ["b"]);
  });
  it("a regra que o app não sabe contar: só a igual, no mesmo começo", () => {
    const e = { ...louca, rrule: "FREQ=YEARLY;BYWEEKNO=50" };
    assert.deepEqual(la([e], [{ ...e, uid: "n" }]), ["n"]);
    assert.deepEqual(la([e], [{ ...e, uid: "n", start: "2026-12-02", end: "2026-12-03" }]), [null]);
  });
});

describe("chaveSegue: as marcações e os pontos seguem o evento que voltou com outro uid", () => {
  const trocas = new Map([["calendar.casa|velho", { para: "calendar.casa|novo", vezes: new Map([["2026-12-24", "calendar.casa|novo|novo_20261224"]]) }]]);
  it("troca o uid e o id da vez, onde a chave tiver", () => {
    assert.equal(chaveSegue("calendar.casa|velho|20261224", trocas), "calendar.casa|novo|novo_20261224");
    assert.equal(chaveSegue("calendar.casa|velho|velho_20261224|+1", trocas), "calendar.casa|novo|novo_20261224|+1");
    assert.equal(chaveSegue("calendar.casa|velho|20251224|parte|17", trocas), "calendar.casa|novo|20251224|parte|17", "um dia que não veio fica com o id de antes");
    assert.equal(chaveSegue("calendar.casa|velho|2026-12-20|2026-12-17", trocas), "calendar.casa|novo|2026-12-20|2026-12-17", "a marca de outra vez (1.220.1): o dia em que foi feita e a vez ficam");
    assert.equal(chaveSegue("maint|calendar.casa|velho|2026-12-24", trocas), "maint|calendar.casa|novo|2026-12-24");
    assert.equal(chaveSegue("calendar.casa|velho", trocas), "calendar.casa|novo");
  });
  it("as outras ficam como estão", () => {
    for (const k of ["calendar.casa|outro|20261224", "extra|abc", "demerito|d1|x", "todo|todo.casa|velho", "calendar.casa|name:Regar", "", undefined]) assert.equal(chaveSegue(k, trocas), k);
  });
});
