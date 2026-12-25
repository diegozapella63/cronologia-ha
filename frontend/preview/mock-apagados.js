// Os Apagados da prévia (1.231.0, Dados › Apagados): o que o lib/apagados.js faz no servidor, só na memória, com alguns de início.
import { seriesDe, donoDe, msDe } from "../../cronologia/rootfs/app/lib/series.js";
import { parseKind } from "../../cronologia/rootfs/app/lib/kinds.js";

const DIA = 86400000;

export class MockApagados {
  constructor(model) {
    this.model = model;
    this.n = 0;
    const as = (dias, h, m = 0) => {
      const d = new Date(new Date().setHours(h, m, 0, 0));
      d.setDate(d.getDate() + dias);
      return d.toISOString();
    };
    const dia = (n) => as(n, 12).slice(0, 10);
    const de = (dias, cal, nome, serie, mais = {}) => ({ id: `ap${++this.n}`, em: Date.now() - dias * DIA, cal, nome, series: [serie], ...mais });
    this.itens = [
      de(1, "calendar.casa", "Casa", { summary: "Tirar o lixo", start: as(-20, 20), end: as(-20, 20, 15), rrule: "FREQ=WEEKLY;BYDAY=MO,TH", description: "#rotina\nQuem faz: Davi\nPontos: 10" }),
      de(3, "calendar.casa", "Casa", { summary: "Regar as plantas", start: as(2, 7), end: as(2, 7, 15), description: "#rotina\nQuem faz: Aurora" }, { escopo: "vez" }),
      de(9, "calendar.chacara", "Chácara", { summary: "Conta de luz da chácara", start: dia(4), end: dia(5), rrule: "FREQ=MONTHLY", description: "#conta\nValor: 92,40" }),
      de(16, "calendar.casa", "Casa", { summary: "Almoço na casa da vó", start: as(-6, 12), end: as(-6, 15), description: "Levar a sobremesa", location: "Rua das Flores, 100" }),
    ];
  }

  /** Antes de apagar, como no servidor. */
  guarda(cal, uid, rid, proximos) {
    let vezes = this.model.occurrences(cal, Date.now() - 365 * DIA, Date.now() + 400 * DIA).filter((e) => donoDe(e) === uid);
    const corte = rid && vezes.find((e) => e.recurrence_id === rid);
    if (corte) vezes = proximos ? vezes.filter((e) => msDe(e.start) >= msDe(corte.start)) : [{ ...corte, rrule: "" }];
    const [serie] = seriesDe(vezes);
    if (!serie) return "";
    const x = { id: `ap${++this.n}`, em: Date.now(), cal, nome: this.model.calendars[cal].name, series: [serie], ...(corte ? { escopo: proximos ? "proximos" : "vez" } : {}) };
    this.itens.unshift(x);
    return x.id;
  }

  lista() {
    return this.itens.map(({ series: [s], nome, ...x }) => ({
      ...x,
      calendario: nome,
      ...(this.model.calendars[x.cal] ? {} : { sem: true }),
      tipo: (parseKind(s.description) || {}).kind || "evento",
      summary: s.summary,
      start: s.start,
      end: s.end,
      ...(s.rrule ? { rrule: s.rrule } : {}),
    }));
  }

  voltar(ids, para) {
    const quais = this.itens.filter((x) => ids.includes(x.id));
    for (const x of quais) for (const { uid, ...s } of x.series) this.model.create(para || x.cal, s);
    this.itens = this.itens.filter((x) => !quais.includes(x));
    const cals = [...new Set(quais.map((x) => para || x.cal))];
    return { voltaram: quais.length, haviam: 0, calendario: this.model.calendars[cals[0]].name, cals, falhas: [], faltou: [] };
  }
}
