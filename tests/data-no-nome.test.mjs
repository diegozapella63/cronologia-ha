// 1.233.0 (a ideia RE-N03, «A data escrita no nome»): o que é data e o que é do nome (frontend/src/data-no-nome.js, igual no
// ResolvIA), e o Adicionar que segue o que a pessoa escreve (titulo-data.js). O dia dos testes: sábado, 26/12/2026, 9h.
import "./_lit.mjs";
import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { html } from "../frontend/vendor/lit-all.min.js";
import { achaData, fundoMarcado, rolaFundo, estilosMarca } from "../frontend/src/data-no-nome.js";
import { render, text } from "./_lit.mjs";
import { diaSemFrase, TituloDataMixin } from "../frontend/src/titulo-data.js";
import { at as local } from "./helpers.mjs";

const now = local(2026, 12, 26, 9);
const acha = (t, o = {}) => achaData(t, { now, ...o });

const SIM = [
  ["Ligar para o dentista sexta às 10h", "2027-01-01", "10:00", "Ligar para o dentista"],
  ["Pagar o boleto até sexta", "2027-01-01", null, "Pagar o boleto"],
  ["Amanhã ligar para a Ana", "2026-12-27", null, "Ligar para a Ana"],
  ["Comprar pão amanhã cedo", "2026-12-27", null, "Comprar pão cedo"],
  ["Buscar o Davi hoje às 18:30", "2026-12-26", "18:30", "Buscar o Davi"],
  ["Buscar o Davi às 18h30 hoje", "2026-12-26", "18:30", "Buscar o Davi"],
  ["Reunião na segunda com o Beto", "2026-12-28", null, "Reunião com o Beto"],
  ["Segunda-feira levar o carro", "2026-12-28", null, "Levar o carro"],
  ["Sexta: ligar para o banco", "2027-01-01", null, "Ligar para o banco"],
  ["Entregar o relatório dia 15", "2027-01-15", null, "Entregar o relatório"],
  ["Entregar o relatório até o dia 28", "2026-12-28", null, "Entregar o relatório"],
  ["Pagar o IPTU 15/01", "2027-01-15", null, "Pagar o IPTU"],
  ["Pagar o IPTU em 5/2", "2027-02-05", null, "Pagar o IPTU"],
  ["Pagar o IPTU 15/01/2027", "2027-01-15", null, "Pagar o IPTU"],
  ["Festa da Ana 15 de fevereiro às 3 da tarde", "2027-02-15", "15:00", "Festa da Ana"],
  ["Festa da Ana 1º de março", "2027-03-01", null, "Festa da Ana"],
  ["Trocar o filtro daqui a 2 semanas", "2027-01-09", null, "Trocar o filtro"],
  ["Trocar o filtro daqui a três dias", "2026-12-29", null, "Trocar o filtro"],
  ["Ver o seguro na semana que vem", "2026-12-28", null, "Ver o seguro"],
  ["Ver o seguro mês que vem", "2027-01-01", null, "Ver o seguro"],
  ["Lavar o carro no fim de semana", "2026-12-26", null, "Lavar o carro"],
  ["Fechar as contas até o fim do mês", "2026-12-31", null, "Fechar as contas"],
  ["Tomar o remédio às 8 da noite", "2026-12-26", "20:00", "Tomar o remédio"],
  ["Tomar o remédio às 8h", "2026-12-27", "08:00", "Tomar o remédio"],
  ["Almoço com a Carla domingo ao meio-dia", "2026-12-27", "12:00", "Almoço com a Carla"],
  ["Comprar gelo sábado que vem", "2027-01-02", null, "Comprar gelo"],
  ["Dentista terça, 14h", "2026-12-29", "14:00", "Dentista"],
  ["Dentista terça às 14", "2026-12-29", "14:00", "Dentista"],
  ["Dentista quarta de manhã", "2026-12-30", null, "Dentista de manhã"],
  ["Dentista quarta à noite às 8h", "2026-12-30", "20:00", "Dentista"],
  ["Ligar para a escola depois de amanhã", "2026-12-28", null, "Ligar para a escola"],
  ["Levar o Davi na quinta para a escola", "2026-12-31", null, "Levar o Davi para a escola"],
  ["Reservar o hotel para o próximo sábado", "2027-01-02", null, "Reservar o hotel"],
  ["Consulta às 10h de quinta", "2026-12-31", "10:00", "Consulta"],
  ["Pagar a luz, amanhã.", "2026-12-27", null, "Pagar a luz."],
];
const NAO = [
  "Pão de segunda",
  "Segunda via do boleto",
  "Pagar a segunda parcela",
  "Conferir a reunião de sexta",
  "Regar as plantas toda sexta",
  "Colocar 1/2 xícara de açúcar",
  "Comprar tubo de 3/4 de polegada",
  "Comprar cano 3/4",
  "Ver a nota fiscal de 10/11/2026",
  "Fazer o almoço de amanhã",
  "Hoje",
  "Amanhã às 10h",
  "Ligar hoje ou amanhã",
  "Abrir das 8h às 18h",
  "Comprar 10 ovos",
  "Buscar as 3 caixas",
  "Comprar 2h de estacionamento",
  "Terça parte da herança",
  "Quinta da Ana",
  "Sexta edição do livro",
  "Trocar a quarta lâmpada",
  "Férias de 10/01 a 20/01",
  "Férias dia 10 a 20",
  "Rever o que faço hoje em dia",
  "Ler Uma sexta-feira muito louca",
  "Comprar 24/7",
  "Hotel a 2h de São Paulo",
  "Pagar o IPTU 15/01/2020",
  "Conta do dia 15",
  "Todo dia 5 pagar a luz",
  "Pôr na segunda gaveta",
  "Consertar a 2ª porta"
];

describe("a data escrita no nome", () => {
  for (const [t, date, time, nome] of SIM) {
    it(`«${t}»`, () => {
      const a = acha(t);
      assert.deepEqual(a && [a.date, a.time, a.nome], [date, time, nome]);
      assert.equal(t.slice(a.ini, a.fim), a.trecho, "o trecho marcado é o do texto da pessoa");
    });
  }
  it("o que é do nome fica no nome", () => {
    for (const t of NAO) assert.equal(acha(t), null, t);
  });
  it("na sexta, «sexta» é a da outra semana; a data que já passou é a do ano que vem", () => {
    const sexta = local(2027, 1, 1, 9);
    assert.equal(acha("Ligar sexta", { now: sexta }).date, "2027-01-08");
    assert.equal(acha("Ligar 20/12", { now: sexta }).date, "2027-12-20");
    assert.equal(acha("Festa 29/02", { now: sexta }).date, "2028-02-29");
    assert.equal(acha("Pagar dia 31", { now: local(2027, 2, 3) }).date, "2027-03-31", "o próximo mês que tem o dia 31");
    assert.equal(acha("Revisar daqui a um mês", { now: local(2027, 1, 31) }).date, "2027-02-28");
    assert.equal(acha("Lavar o carro no fim de semana", { now: local(2027, 1, 3) }).date, "2027-01-03", "no domingo, é hoje");
    for (const t of ["Ligar 31/02", "Ligar 10/13", "Ligar dia 45", "Ligar daqui a 0 dias"]) assert.equal(acha(t), null, t);
  });
  it("a hora: a de tarde sem dizer, a madrugada escrita, e o que não é hora", () => {
    const h = (t) => (acha(t) || {}).time;
    assert.deepEqual([h("Ligar hoje às 3"), h("Ligar hoje às 03:00"), h("Ligar hoje às 3 da manhã"), h("Ligar hoje às 9 e meia")], ["15:00", "03:00", "03:00", "09:30"]);
    assert.equal(acha("Ligar hoje às 27h").time, null);
    assert.equal(acha("Ligar às 25h"), null);
  });
  it("com duas datas, vale a última; uma lista sem hora fica com ela no nome", () => {
    assert.equal(acha("Amanhã confirmar o dentista para sexta").date, "2027-01-01");
    const a = acha("Dentista sexta às 10h", { hora: false });
    assert.deepEqual([a.date, a.time, a.nome], ["2027-01-01", null, "Dentista às 10h"]);
    assert.equal(acha("Remédio às 10h", { hora: false }), null);
  });
  it("o trecho desfeito não volta, nem mais comprido", () => {
    assert.equal(acha("Filme Sexta", { nao: "Sexta" }), null);
    assert.equal(acha("Filme Sexta às 10h", { nao: "Sexta" }), null);
    assert.equal(acha("Filme Sexta amanhã", { nao: "Sexta" }).date, "2026-12-27", "outra data, sim");
    for (const t of ["", null, undefined]) assert.equal(acha(t), null);
  });
  it("o fundo do campo: o mesmo texto, com o trecho pintado", () => {
    const t = "Ligar sexta às 10h";
    const v = render(fundoMarcado(html, t, acha(t))).html;
    assert.match(v, /Ligar <mark>sexta às 10h<\/mark>/);
    assert.equal(text(fundoMarcado(html, t, null)), "");
    const fundo = { scrollTop: 0 };
    rolaFundo({ target: { scrollTop: 12, previousElementSibling: fundo } });
    rolaFundo({ target: { scrollTop: 12, previousElementSibling: null } });
    assert.equal(fundo.scrollTop, 12);
    assert.match(estilosMarca({ cor: "red", fundo: "blue", canto: "3px" }), /mark \{[^}]*background: red/);
  });
});

describe("o Adicionar com a data no nome", () => {
  const abre = (f, prazo = { hora: true }) => {
    const p = new (TituloDataMixin(class {}))();
    p._prazoDaLista = () => prazo;
    p._setForm = (c) => (p._form = { ...p._form, ...c });
    p._form = p._comInicio({ mode: "add", title: "", ...f });
    p.escreve = (t) => (p._setForm(p._dataDoTitulo(t)), p._form);
    return p;
  };
  const evento = (mais = {}) => abre({ date: "2026-12-26", endDate: "", start: "10:00", end: "11:30", allDay: false, ...mais });
  const tarefa = (prazo) => abre({ kind: "tarefa", list: "todo.casa", date: "2026-12-26", noDue: false, timed: false, time: "09:00" }, prazo);
  const pega = (f, ...c) => c.map((k) => f[k]);
  before(() => mock.timers.enable({ apis: ["Date"], now }));
  after(() => mock.timers.reset());

  it("no evento, o dia e a hora, com a duração que ele tinha", () => {
    const p = evento();
    p.escreve("Dentista sexta");
    assert.deepEqual(pega(p._form, "date", "start", "end"), ["2027-01-01", "10:00", "11:30"], "só o dia: as horas ficam");
    p.escreve("Dentista sexta às 15h");
    assert.deepEqual(pega(p._form, "date", "start", "end", "allDay"), ["2027-01-01", "15:00", "16:30", false]);
    assert.match(text(p._campoTitulo("Título", "Ex.")), /Começa: sexta, 1 de jan de 2027, 15:00/);
    assert.equal(diaSemFrase(p._form), "2026-12-26", "o dia que segue para o próximo é o de antes");
    p._tiraFrase();
    assert.deepEqual(pega(p._form, "title", "date", "start"), ["Dentista", "2027-01-01", "15:00"]);
    assert.equal(p._tiraFrase().title, "Dentista", "de novo, nada muda");
  });
  it("de dia todo, a hora do nome tira o Dia todo e dura 1 hora; tarde da noite, passa da meia-noite", () => {
    assert.deepEqual(pega(evento({ allDay: true, endDate: "2026-12-28" }).escreve("Festa amanhã às 20h"), "allDay", "endDate", "start", "end"), [false, "", "20:00", "21:00"]);
    assert.deepEqual(pega(evento().escreve("Festa amanhã às 23h"), "start", "end"), ["23:00", "00:30"]);
  });
  it("aberto num dia do calendário, só a hora fica nesse dia; o dia escrito vale mais", () => {
    assert.deepEqual(pega(evento({ date: "2027-01-20" }).escreve("Dentista às 15h"), "date", "start"), ["2027-01-20", "15:00"]);
    assert.equal(evento({ date: "2027-01-20" }).escreve("Dentista amanhã às 15h").date, "2026-12-27");
    assert.equal(evento().escreve("Dentista às 8h").date, "2026-12-27", "hoje, a hora que já passou é a de amanhã");
  });
  it("o dia que a pessoa escolheu nos botões não muda; editar e duplicar, também não", () => {
    const p = evento();
    p._setForm({ date: "2027-02-02" });
    assert.equal(p.escreve("Dentista sexta").date, "2027-02-02");
    assert.equal(p._fraseDe(p._form), null);
    const e = evento();
    e._form = { ...e._form, mode: "edit" };
    assert.equal(e.escreve("Dentista sexta").date, "2026-12-26");
    const d = evento();
    delete d._form.inicio; // o Duplicar não passa pelo _comInicio
    assert.equal(d.escreve("Dentista sexta").date, "2026-12-26");
  });
  it("apagada do nome, a data volta à de antes; trocada nos botões, fica a trocada", () => {
    const p = evento();
    p.escreve("Dentista sexta às 15h");
    p.escreve("Dentista s");
    assert.deepEqual(pega(p._form, "date", "start", "frase", "title"), ["2026-12-26", "10:00", null, "Dentista s"]);
    p.escreve("Dentista sexta");
    p._setForm({ date: "2027-01-02" });
    assert.equal(p.escreve("Dentista sexta!").date, "2027-01-02", "o mesmo trecho não desfaz a troca");
    assert.equal(p.escreve("Dentista").date, "2027-01-02");
  });
  it("um toque no que o app entendeu desfaz, e a data fica no nome", () => {
    const p = evento();
    p.escreve("Filme Sexta");
    const v = render(p._campoTitulo("Título", "Ex.")); // os toques do campo: rolar, escrever, teclar, desfazer
    assert.match(v.html, /<mark>Sexta<\/mark>/);
    v.fns.at(-1)({ preventDefault() {} });
    assert.deepEqual(pega(p._form, "date", "frase", "title"), ["2026-12-26", null, "Filme Sexta"]);
    assert.equal(p.escreve("Filme Sexta 2").date, "2026-12-26", "desfeito, não volta");
    assert.equal(p._tiraFrase().title, "Filme Sexta 2");
  });
  it("na tarefa, o prazo que a lista guarda: com hora, sem hora ou nenhum", () => {
    assert.deepEqual(pega(tarefa().escreve("Ligar amanhã às 10h"), "date", "timed", "time"), ["2026-12-27", true, "10:00"]);
    assert.deepEqual(pega(tarefa().escreve("Ligar amanhã"), "date", "timed", "time"), ["2026-12-27", false, "09:00"]);
    const s = tarefa({ hora: false });
    s.escreve("Ligar amanhã às 10h");
    assert.deepEqual([s._form.date, s._form.timed, s._tiraFrase().title], ["2026-12-27", false, "Ligar às 10h"]);
    assert.equal(tarefa(null).escreve("Ligar amanhã").frase, undefined);
    const p = tarefa();
    p.escreve("Ligar amanhã às 10h");
    assert.match(text(p._campoTitulo("Tarefa", "Ex.")), /Prazo: amanhã, 10:00/);
    p._setForm({ noDue: true });
    assert.equal(p._tiraFrase().title, "Ligar amanhã às 10h", "com o Sem prazo, a data é do nome");
  });
  it("na conta, o vencimento, sem hora; na rotina e no remédio, nada", () => {
    const c = abre({ kind: "conta", date: "2026-12-26" });
    assert.equal(c.escreve("Conta de luz dia 15").date, "2027-01-15");
    assert.match(text(c._campoTitulo("Conta", "Ex.")), /Vence: sexta, 15 de jan de 2027/);
    for (const kind of ["rotina", "remedio", "manutencao"]) assert.deepEqual(pega(abre({ kind, date: "2026-12-26" }).escreve("Lavar sexta"), "date", "frase"), ["2026-12-26", undefined]);
  });
  it("o Enter salva só onde a janela pede; com o Shift, quebra a linha", () => {
    const p = evento();
    let salvou = 0;
    const tecla = (enter, e) => render(p._campoTitulo("Título", "Ex.", enter)).fns.at(-1)({ key: "Enter", preventDefault() {}, ...e });
    tecla(() => salvou++, {});
    tecla(() => salvou++, { shiftKey: true });
    tecla(null, {});
    assert.equal(salvou, 1);
  });
});
