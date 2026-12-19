// 1.213.0 (o dono: "igual fizemos nas cores dos comodos, também termos cores para as pessoas e pets e os botões se
// entenderem nessas cores em todos os apps"): lib/cores.js, a cor de cada pessoa e pet, no índice (Home.peopleInfo) e no
// `pessoas` do share/cronologia/integracao.json (Home.pessoasComCor); a paleta igual à da tela e à do store.
import { makeLog, tmpDir } from "./helpers.mjs";
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CORES, CAL_AUTO, PESSOA_AUTO, PLATAFORMAS, plataforma, ordemCalendarios, calendariosComCor, coresDasPessoas, corMenosUsada, pessoaPorNome } from "../cronologia/rootfs/app/lib/cores.js";
import { COLORS, Store } from "../cronologia/rootfs/app/lib/store.js";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { CORES_PESSOAS, pessoasDaCronologia, corDaPessoa } from "../cronologia/rootfs/app/lib/cor-pessoas.js";
import { PALETTE, autoColor } from "../frontend/src/util.js";

const dirs = [];
after(() => dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

describe("1.213.0: lib/cores.js", () => {
  it("a paleta é a mesma da tela e do store; as automáticas são dela", () => {
    assert.deepEqual(CORES, PALETTE.map((c) => c.id));
    assert.deepEqual(CORES, COLORS);
    assert.deepEqual([...CAL_AUTO].sort(), [...CORES].sort());
    assert.ok(PESSOA_AUTO.every((c) => CORES.includes(c)));
    assert.deepEqual(CAL_AUTO.map((_, i) => autoColor(i).id), CAL_AUTO, "a tela usa a mesma ordem para os calendários sem cor");
  });

  it("o grupo de cada integração: o nome conhecido; senão o id com a primeira maiúscula; sem nada, Outros", () => {
    assert.equal(plataforma("google"), PLATAFORMAS.google);
    assert.equal(plataforma("meu_calendario"), "Meu calendario");
    assert.equal(plataforma(null), "Outros");
    assert.equal(plataforma(""), "Outros");
    assert.deepEqual(ordemCalendarios([{ grupo: "B", orig: "a" }, { grupo: "A", orig: "z" }, { grupo: "A", orig: "b" }]).map((r) => r.orig), ["b", "z", "a"]);
  });

  it("os calendários na ordem de Mais › Calendários, com a cor escolhida ou a automática pela posição", () => {
    const states = new Map([
      ["calendar.trabalho", { attributes: { friendly_name: "Trabalho" } }],
      ["calendar.ana", { attributes: { friendly_name: "Pessoal (Ana)" } }],
      ["calendar.casa", { attributes: {} }],
    ]);
    const ents = { "calendar.trabalho": { platform: "google" }, "calendar.ana": { platform: "google" }, "calendar.casa": { platform: "local_calendar" } };
    const prefs = { "calendar.trabalho": { color: "rosa", hidden: true }, "calendar.ana": { name: "Agenda da Ana", color: "nada" } };
    assert.deepEqual(calendariosComCor(states, ents, prefs), [
      { id: "calendar.casa", name: "calendar.casa", cor: "turquesa", hidden: false },
      { id: "calendar.ana", name: "Agenda da Ana", cor: "lilas", hidden: false },
      { id: "calendar.trabalho", name: "Trabalho", cor: "rosa", hidden: true },
    ]);
    assert.deepEqual(calendariosComCor({ "calendar.x": null }, null, null), [{ id: "calendar.x", name: "calendar.x", cor: "turquesa", hidden: false }], "um objeto, sem registro nem preferências");
    assert.deepEqual(calendariosComCor(null), []);
    assert.deepEqual(calendariosComCor(new Map([["calendar.y", {}]])).map((c) => c.cor), ["turquesa"], "sem o registro: todos em Outros");
  });

  it("a cor de cada um: a escolhida; sem ela, a do calendário; sem calendário, a livre, quem joga o placar primeiro", () => {
    const cals = [
      { id: "calendar.ana", name: "Agenda da Ana", cor: "azul" },
      { id: "calendar.rex", name: "Rex", cor: "ouro" },
      { id: "calendar.casa", name: "Casa", cor: "turquesa" },
    ];
    const people = { Beto: { cor: "verde" }, Rex: { pet: true }, Caio: { cal: "calendar.casa" }, Duda: { cal: false }, Fábio: { cor: "nada" } };
    const m = coresDasPessoas({ nomes: ["Ana", "Beto", "Caio", "Duda", "Rex", "Eva", "Fabio"], people, cals, primeiro: ["Eva", "eva", ""] });
    assert.deepEqual(Object.fromEntries(m), { beto: "verde", ana: "azul", caio: "turquesa", eva: "rosa", duda: "laranja", rex: "lilas", fabio: "ouro" }, "o ouro do calendário Rex não conta: o Rex é pet");
    assert.equal(m.size, 7, "Eva uma vez só");
    assert.deepEqual(Object.fromEntries(coresDasPessoas()), {}, "sem ninguém");
  });

  it("com as 12 cores tomadas, a seguinte volta ao começo da ordem", () => {
    const nomes = Array.from({ length: 14 }, (_, i) => `Pessoa ${String(i).padStart(2, "0")}`);
    const m = coresDasPessoas({ nomes });
    assert.equal(new Set([...m.values()].slice(0, 12)).size, 12);
    assert.deepEqual([...m.values()].slice(12), ["turquesa", "rosa"]);
  });

  it("a cor de quem entra agora: a menos usada, na ordem das pessoas", () => {
    assert.equal(corMenosUsada(), "turquesa");
    assert.equal(corMenosUsada(["turquesa"]), "rosa");
    assert.equal(corMenosUsada(["turquesa", "turquesa", "rosa", "xx", undefined]), "laranja");
    assert.equal(corMenosUsada(CORES), "turquesa", "todas uma vez: de novo a primeira");
  });

  it("os outros apps acham a pessoa pelo nome inteiro sem acento; senão pelo primeiro nome, se for um só", () => {
    const lista = [{ nome: "Ana Souza", cor: "azul" }, { nome: "Beto", cor: "verde" }, { nome: "Beto Lima", cor: "rosa" }, { name: "Rex", cor: "ouro" }];
    assert.equal(pessoaPorNome(lista, "Ána SOUZA").cor, "azul");
    assert.equal(pessoaPorNome(lista, "ana").cor, "azul", "o primeiro nome, de uma pessoa só");
    assert.equal(pessoaPorNome(lista, "Beto").cor, "verde", "o nome inteiro vem antes");
    assert.equal(pessoaPorNome(lista, "Beto Silva"), null, "dois Betos: neutro");
    assert.equal(pessoaPorNome(lista, " rex ").cor, "ouro", "a lista da tela (name)");
    assert.equal(pessoaPorNome(lista, "Zé"), null);
    assert.equal(pessoaPorNome(lista, ""), null);
    assert.equal(pessoaPorNome(null, "Ana"), null);
    assert.equal(pessoaPorNome([null, { nome: "Ana" }], "Ana").nome, "Ana");
    assert.equal(pessoaPorNome([{ nome: "Ana  Maria" }], "ana maria").nome, "Ana  Maria", "os espaços a mais não contam");
  });

  it("lib/cor-pessoas.js (igual no ResolvIA e no MemorIA): a lista limpa do integracao.json e a cor pelo nome", () => {
    assert.deepEqual(CORES_PESSOAS, CORES);
    const j = { pessoas: [{ nome: " Ana ", pet: false, cor: "rosa" }, { nome: "Rex", pet: true, cor: "ouro" }, { nome: "ana", cor: "azul" }, { nome: "Zé", cor: "roxo" }, { nome: "", cor: "rosa" }, null, { nome: 3, cor: "rosa" }, { nome: "Beto", pet: "sim", cor: "menta" }] };
    assert.deepEqual(pessoasDaCronologia(j), [{ nome: "Ana", pet: false, cor: "rosa" }, { nome: "Rex", pet: true, cor: "ouro" }, { nome: "Beto", pet: false, cor: "menta" }]);
    assert.deepEqual(pessoasDaCronologia({}), []);
    assert.deepEqual(pessoasDaCronologia(null), []);
    assert.equal(pessoasDaCronologia({ pessoas: Array.from({ length: 90 }, (_, i) => ({ nome: `P${i}`, cor: "rosa" })) }).length, 80, "até 80");
    assert.equal(pessoasDaCronologia({ pessoas: [{ nome: "x".repeat(60), cor: "rosa" }] })[0].nome.length, 40);
    const lista = pessoasDaCronologia(j);
    assert.equal(corDaPessoa(lista, "ANA"), "rosa");
    assert.equal(corDaPessoa(lista, "Rex"), "ouro");
    assert.equal(corDaPessoa(lista, "Zé"), "", "sem achar: neutro");
    assert.equal(corDaPessoa([{ nome: "Lia", cor: "nada" }], "Lia"), "", "uma cor fora da paleta: neutro");
  });
});

describe("1.213.0: Home, a cor das pessoas no índice e no integracao.json", () => {
  const casa = (app, { states, reg } = {}) => {
    const dir = tmpDir("cronologia-cores-");
    dirs.push(dir);
    const store = new Store(dir, makeLog());
    store.setApp(app);
    const calStates = states || new Map([["calendar.pessoal_ana", { attributes: { friendly_name: "Pessoal (Ana)" } }], ["calendar.casa", { attributes: { friendly_name: "Casa" } }]]);
    const home = new Home({ ha: { send: async () => null, subscribe: () => ({ unsubscribe() {} }), on() {} }, store, log: makeLog(), calState: () => calStates, calReg: reg, gerencia: { state: { ligado: false } }, onChange() {} });
    home.persons.set("person.ana", { id: "person.ana", name: "Ana", trackers: [] });
    home.persons.set("person.beto", { id: "person.beto", name: "Beto", trackers: [] });
    return { home, store };
  };

  it("a escolhida em Mais › Família, a do calendário da pessoa e a livre; o pet sem calendário", () => {
    const { home } = casa({ people: { Rex: { pet: true }, Beto: { cor: "menta" } } });
    const info = home.peopleInfo([]);
    assert.deepEqual(info.map((p) => [p.name, p.cor]), [["Ana", "lilas"], ["Beto", "menta"], ["Rex", "turquesa"]]);
    home.index = { people: info };
    assert.deepEqual(home.pessoasComCor(), [{ nome: "Ana", pet: false, cor: "lilas" }, { nome: "Beto", pet: false, cor: "menta" }, { nome: "Rex", pet: true, cor: "turquesa" }]);
  });

  it("a ordem dos calendários segue o registro (o grupo), como na tela; sem índice, ninguém", () => {
    const reg = () => ({ "calendar.casa": { platform: "local_calendar" }, "calendar.pessoal_ana": { platform: "google" } });
    const states = new Map([["calendar.pessoal_ana", { attributes: { friendly_name: "Agenda da Ana" } }], ["calendar.casa", { attributes: { friendly_name: "Casa" } }]]);
    const { home } = casa({}, { states, reg });
    assert.equal(home.peopleInfo([]).find((p) => p.name === "Ana").cor, "lilas", "Calendário local, depois Google Agenda: o 2º da ordem");
    const sem = casa({}, { states, reg: () => null }).home;
    assert.equal(sem.peopleInfo([]).find((p) => p.name === "Ana").cor, "turquesa", "sem registro, os dois em Outros: Agenda da Ana, depois Casa");
    assert.deepEqual(sem.pessoasComCor(), []);
  });

  it("o calendário escondido não dá a cor; a Home sem calState não quebra", () => {
    const { home, store } = casa({ score: { enabled: true, participants: ["Beto"] } });
    store.setCalendar("calendar.pessoal_ana", { hidden: true });
    assert.deepEqual(home.peopleInfo([]).map((p) => [p.name, p.cor]), [["Ana", "rosa"], ["Beto", "turquesa"]], "Beto joga o placar: a primeira livre");
    home.calState = undefined;
    assert.equal(home.peopleInfo([]).length, 2);
  });
});
