// 1.222.0: cem ordens sorteadas (a semente é fixa) na casa inventada, com o Home Assistant caindo, demorando ou recusando no meio:
// criar, editar, Feito, Desfazer, Refazer, Pular, mudar de dia e de calendário, apagar. As ordens chegam de duas janelas, a que
// sabe do evento de agora e a que ainda o chama pelo uid de antes. No fim, e a cada ordem, cada item está uma vez só, no
// calendário certo, com os anexos e as marcações dele.
import { ymd, addDaysYmd } from "./helpers.mjs";
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { casaViva } from "./casa-viva.mjs";
import { buildDescription } from "../cronologia/rootfs/app/lib/kinds.js";

const CALS = ["calendar.casa", "calendar.remedios"];
const PDF = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(64)]);
const ORDENS = 100;
const COMO = ["cai", "cai_depois", "demora", "recusa"];
afterEach(() => mock.timers.reset());

/** Números sempre iguais para a mesma semente (mulberry32). */
function sorteio(s) {
  const r = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const n = (x) => Math.floor(r() * x);
  return { n, um: (l) => l[n(l.length)], vale: (p) => r() < p };
}

const TIPOS = {
  compromisso: { hora: 15 },
  conta: { anexo: "conta", k: { kind: "conta", value: 50 } },
  mensal: { anexo: "conta", rrule: "FREQ=MONTHLY", k: { kind: "conta", value: 80 } },
  remedio: { anexo: "remedio", hora: 8, rrule: "FREQ=DAILY", k: { kind: "remedio", dose: "1", alert: true } },
  semanal: { hora: 9, rrule: "FREQ=WEEKLY", k: { kind: "rotina", points: 5 } },
  volta: { k: { kind: "rotina", points: 10, after: { n: 2, unit: "dias" } } },
  manutencao: { anexo: "manutencao", k: { kind: "manutencao", points: 30, every: { n: 2, unit: "meses" } } },
};

async function rodar(google, semente) {
  mock.timers.enable({ apis: ["Date"], now: new Date(2026, 10, 2, 10).getTime() });
  const casa = casaViva({ google, cals: CALS });
  const { n, um, vale } = sorteio(semente);
  const itens = [];
  const feitas = {};
  let relato = "";
  const hoje = () => ymd(new Date());
  const as = (d, h, m = 0) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), h, m).toISOString();
  /** O evento de um item, com o número dele nas observações: é por ele que o teste o acha. */
  const evento = (i) => {
    const t = TIPOS[i.tipo];
    const nota = `Nº ${i.n}.`;
    return {
      summary: i.nome,
      ...(t.hora ? { start: as(i.dia, t.hora, i.minuto), end: as(i.dia, t.hora + 1, i.minuto) } : { start: i.dia, end: addDaysYmd(i.dia, 1) }),
      // (a mesma rotina da mesma pessoa em outro cômodo é outra; sem nada diferente, seria uma cópia)
      description: t.k ? buildDescription({ ...t.k, who: i.quem, notes: nota, ...(t.k.points ? { rooms: [`Quarto ${i.n}`] } : {}), ...(i.tipo === "volta" || i.tipo === "manutencao" ? { history: i.feitoEm || [] } : {}) }) : nota,
      ...(t.rrule ? { rrule: t.rrule } : {}),
    };
  };
  const doItem = (i) => CALS.flatMap((cal) => casa.eventos(cal).filter((e) => e.description.includes(`Nº ${i.n}.`)).map((e) => ({ cal, e })));
  /** O que a janela tem dele: a vez de agora ou, na que não releu, a de antes. */
  const janela = (i) => {
    const { cal, e } = doItem(i)[0];
    const raw = casa.home.tracked.get(cal).events.filter((x) => x.uid === e.uid).sort((a, b) => Math.abs(Date.parse(a.start) - Date.now()) - Math.abs(Date.parse(b.start) - Date.now()))[0];
    const vez = { cal, uid: e.uid, raw, key: casa.chave(raw, cal) };
    const velha = i.vista && i.vista.uid !== vez.uid && vale(0.5) ? i.vista : null;
    i.vista = vez;
    return velha && velha.raw.start === raw.start ? velha : vez;
  };
  const vivos = (f = () => true) => itens.filter((i) => i.vivo && f(i));
  /** A vez mais perto de agora já está marcada (a série que só começa daqui a dias)? Marcar outra vez seria desmarcar. */
  const marcada = (i, v) => i.feitos.some((f) => casa.home.trocas.chave(f.key) === casa.home.trocas.chave(v.key));
  const confere = (quando) => {
    assert.deepEqual(casa.store.data.trocas, [], `${quando}: nada pela metade`);
    let arquivos = 0;
    for (const i of itens) {
      const la = doItem(i);
      assert.equal(la.length, i.vivo ? 1 : 0, `${quando}: o nº ${i.n} (${i.tipo}) está ${la.length} vezes`);
      if (!i.vivo) continue;
      const [{ cal, e }] = la;
      assert.deepEqual([cal, e.summary], [i.cal, i.nome], `${quando}: o nº ${i.n}`);
      assert.deepEqual(casa.arquivos.lista(`${cal}|${e.uid}`).map((a) => a.id).sort(), [...i.anexos].sort(), `${quando}: os anexos do nº ${i.n} (${i.tipo})`);
      arquivos += i.anexos.length;
      for (const f of i.feitos) {
        // (a rotina feita antes da hora, que volta no mesmo dia: a marcação de antes fica com o dia dela na chave)
        const key = Object.keys(casa.store.data.checks).find((k) => k.startsWith(`${cal}|${e.uid}|${f.dia}|`)) || casa.home.trocas.chave(f.key);
        const c = casa.store.data.checks[key];
        assert.ok(c, `${quando}: a marcação do nº ${i.n} (${i.tipo}): ${f.key} → ${key}`);
        assert.ok(key.includes(`${cal}|${e.uid}`), `${quando}: a marcação do nº ${i.n} é do evento de agora: ${key}`);
        const p = casa.store.pointsByKey(key);
        assert.deepEqual([!!c.skipped, p ? [p.who, p.points] : null], [!!f.pulou, f.pontos ? [f.quem, f.pontos] : null], `${quando}: os pontos do nº ${i.n} (${i.tipo})`);
      }
    }
    const feitos = itens.filter((i) => i.vivo || i.feitos.length).flatMap((i) => i.feitos);
    assert.equal(Object.keys(casa.store.data.checks).length, feitos.length, `${quando}: as marcações, uma por vez feita`);
    assert.equal(casa.store.data.score.entries.length, feitos.filter((f) => f.pontos).length, `${quando}: os pontos não dobram`);
    assert.ok(Object.values(casa.arquivos.contagens()).reduce((a, b) => a + b, 0) >= arquivos);
  };

  const ordens = {
    criar: () => {
      const i = { n: itens.length + 1, tipo: um(Object.keys(TIPOS)), cal: um(CALS), quem: um(["Ana", "Beto"]), dia: addDaysYmd(hoje(), n(5)), minuto: 0, vivo: true, anexos: [], feitos: [] };
      i.nome = um(["Luz", "Cama", "Filtro"]); // nomes que se repetem, em pessoas e tipos diferentes
      const pedido = `janela-${i.n}`;
      const ev = evento(i);
      return { i, faz: (deNovo) => casa.home.trocas.criar(i.cal, ev, pedido, deNovo), foi: () => itens.push(i), insiste: true };
    },
    editar: () => {
      const i = um(vivos());
      const v = janela(i);
      // (onde o calendário deixa mudar, a série que muda de hora muda no lugar, e a vez marcada fica com a hora de antes)
      const depois = { ...i, nome: `${i.nome.split(" ")[0]} ${n(90)}`, minuto: TIPOS[i.tipo].hora && (google || !TIPOS[i.tipo].rrule) ? n(50) : i.minuto };
      if (vale(0.4) && !TIPOS[i.tipo].rrule) depois.dia = addDaysYmd(hoje(), 1 + n(6));
      if (vale(0.4)) depois.cal = um(CALS);
      return { i, faz: () => muda(i, v, depois), foi: () => Object.assign(i, { nome: depois.nome, minuto: depois.minuto, dia: depois.dia, cal: depois.cal }), insiste: true };
    },
    feito: () => {
      const i = um(vivos((x) => TIPOS[x.tipo].k && !x.feitos.some((f) => f.dia === hoje())));
      if (!i) return null;
      const v = janela(i);
      if (marcada(i, v)) return null;
      const quem = um(["Ana", "Beto"]);
      const pontos = TIPOS[i.tipo].k.points || 0;
      if (i.tipo === "manutencao") {
        const f = { key: `maint|${v.cal}|${v.uid}|${hoje()}`, vez: v, quem, pontos, dia: hoje(), era: i.dia, manut: true };
        return { i, faz: () => casa.home.maintDone(v.cal, v.uid, "App", quem), foi: () => anda(i, f) };
      }
      const f = { key: v.key, vez: v, quem, pontos, dia: hoje(), era: i.dia, uid: v.uid };
      return { i, faz: () => casa.home.check(v.key, true, "App", TIPOS[i.tipo].k.kind, quem), foi: () => anda(i, f) };
    },
    pular: () => {
      const i = um(vivos((x) => ["remedio", "semanal", "volta"].includes(x.tipo) && !x.feitos.some((f) => f.dia === hoje())));
      if (!i) return null;
      const v = janela(i);
      if (marcada(i, v)) return null;
      const f = { key: v.key, vez: v, quem: "", pontos: 0, dia: hoje(), era: i.dia, pulou: true };
      return { i, faz: () => casa.home.skip(v.key, "App"), foi: () => anda(i, f) };
    },
    desfazer: () => {
      const i = um(vivos((x) => x.feitos.some((f) => f.dia === hoje())));
      if (!i) return null;
      const f = i.feitos.at(-1);
      return { i, faz: () => casa.home.check(f.key, false, "App", TIPOS[i.tipo].k.kind), foi: () => desanda(i, f) };
    },
    refazer: () => {
      const i = um(vivos((x) => x.desfeito && x.desfeito.dia === hoje() && !x.feitos.some((f) => f.dia === hoje()) && !x.desfeito.pulou));
      if (!i) return null;
      const f = i.desfeito;
      const faz = () => (f.manut ? casa.home.maintDone(f.vez.cal, f.vez.uid, "App", f.quem) : casa.home.check(f.key, true, "App", TIPOS[i.tipo].k.kind, f.quem));
      return { i, faz, foi: () => anda(i, { ...f, era: i.dia }) };
    },
    amanha: () => {
      const i = um(vivos((x) => ["volta", "manutencao"].includes(x.tipo) && x.dia <= hoje()));
      if (!i) return null;
      const v = janela(i);
      return { i, faz: () => casa.home.toTomorrow(v.cal, v.uid), foi: () => Object.assign(i, { dia: addDaysYmd(hoje(), 1), desfeito: null }) }; // (o aviso dele toma o lugar do que tinha o Refazer)
    },
    anexar: () => {
      const i = um(vivos((x) => TIPOS[x.tipo].anexo && x.anexos.length < 3));
      if (!i) return null;
      const v = janela(i);
      return { i, faz: async () => casa.arquivos.adicionar(casa.home.trocas.chave(`${v.cal}|${v.uid}`), { tipo: TIPOS[i.tipo].anexo, nome: "a.pdf", buf: PDF }).id, foi: (id) => i.anexos.push(id) };
    },
    apagar: () => {
      const i = um(vivos());
      const v = janela(i);
      return { i, faz: () => casa.home.trocas.mudar({ cal: v.cal, uid: v.uid }), foi: () => Object.assign(i, { vivo: false }), insiste: true };
    },
  };
  /** O Salvar da janela: o Google recomeça a série neste dia; o que deixa mudar muda a série toda. */
  function muda(i, v, depois) {
    const serie = TIPOS[i.tipo].rrule;
    const dia = serie ? ymd(new Date(google || depois.cal !== i.cal ? v.raw.start : casa.eventos(i.cal).find((e) => e.uid === doItem(i)[0].e.uid).start)) : depois.dia;
    return casa.home.trocas.mudar({ cal: v.cal, uid: v.uid, para: depois.cal, raw: v.raw, event: evento({ ...depois, dia }) });
  }
  function anda(i, f) {
    i.feitos.push(f);
    i.desfeito = null;
    if (i.tipo === "volta") i.dia = addDaysYmd(f.pulou ? [i.dia, hoje()].sort().pop() : hoje(), 2);
    if (["volta", "manutencao"].includes(i.tipo)) {
      f.feitoEm = i.feitoEm || [];
      if (!f.pulou) i.feitoEm = [hoje(), ...f.feitoEm];
      i.dia = ymd(new Date(`${String(doItem(i)[0].e.start).length > 10 ? ymd(new Date(doItem(i)[0].e.start)) : doItem(i)[0].e.start}T00:00:00`));
    }
  }
  function desanda(i, f) {
    i.feitos.pop();
    i.desfeito = f;
    if (["volta", "manutencao"].includes(i.tipo)) Object.assign(i, { dia: f.era, feitoEm: f.feitoEm });
  }

  const PESO = ["criar", "criar", "editar", "editar", "editar", "feito", "feito", "feito", "desfazer", "refazer", "pular", "amanha", "anexar", "anexar", "apagar"];
  for (let q = 0, passo = 0; q < ORDENS; passo++) {
    if (passo % 12 === 11) mock.timers.setTime(Date.now() + 86400000);
    const nome = vivos().length < 4 ? "criar" : um(PESO);
    casa.sincroniza();
    const o = ordens[nome]();
    if (!o) continue;
    q++;
    feitas[nome] = (feitas[nome] || 0) + 1;
    const cai = vale(0.4) ? { qual: casa.mandadas.length + 1 + n(2), como: um(COMO) } : null;
    casa.falhar = (_, m) => (cai && m === cai.qual ? cai.como : undefined);
    relato = `semente ${semente}, ordem ${q}: ${nome} o nº ${o.i.n} (${o.i.tipo})${cai ? `, ${cai.como} na ${cai.qual - casa.mandadas.length}ª` : ""}`;
    if (process.env.ACASO_VER) console.log(relato);
    let [erro, veio] = [null, null];
    const manda = async (deNovo) => o.faz(deNovo);
    await manda(false).then((r) => (veio = r), (e) => (erro = e));
    casa.falhar = () => {};
    if (vale(0.3)) casa.abre(); // o app também reinicia
    mock.timers.setTime(Date.now() + 1000);
    await casa.volta();
    // a pessoa lê o erro e toca de novo no que o app não prometeu terminar
    if (erro && erro.code !== "termina" && erro.code !== "failed" && o.insiste) await manda(true).then((r) => ((veio = r), (erro = null)), (e) => (erro = /not found/i.test(e.message) ? null : e));
    casa.sincroniza();
    if (!erro || erro.code === "termina") o.foi(veio);
    if (process.env.ACASO_VER) console.log(erro && erro.message, JSON.stringify(o.i), JSON.stringify(casa.store.data.score.entries.map((e) => [e.key, e.who])), JSON.stringify(casa.store.data.caminho.map((c) => [c.de, c.para, c.vezes])));
    confere(relato);
  }
  return { feitas, itens };
}

describe("cem ordens sorteadas, com o Home Assistant caindo no meio", () => {
  for (const [nome, google] of [["no calendário do Google (só cria e apaga)", true], ["no calendário que também muda", false]]) {
    it(nome, async () => {
      const { feitas } = await rodar(google, 1222);
      assert.ok(Object.keys(feitas).length >= 9, `todas as ordens saíram: ${JSON.stringify(feitas)}`);
    });
  }
});
export { rodar };
