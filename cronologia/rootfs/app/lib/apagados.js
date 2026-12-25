// 1.231.0 (Mais › Configurações › Dados › Apagados, com os nomes e o prazo do ResolvIA e do MemorIA): o que a pessoa apaga pelo app
// (na tela, no Selecionar e pelo CorrerIA) fica 30 dias em /data/apagados.json (permissão 600), como o calendário o mostrava: a série
// com os dias tirados e os mudados, só um dia dela, ou ela de um dia em diante. Os anexos da série inteira esperam em
// /data/apagados/<id>. O Trazer de volta cria de novo (lib/voltar.js), e as marcações, os pontos, os avisos e os anexos seguem para o
// evento novo, como numa troca (lib/trocar.js). O que o app apaga por conta própria (a cópia, a troca, as férias, o Começar do zero)
// não passa por aqui. Não vai no Exportar nem no backup. Um erro ao ler ou gravar só vai para o log: nunca segura nem derruba o
// pedido de apagar.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { foldText, parseKind } from "./kinds.js";
import { seriesDe, vezesDe, donoDe, comparar, noDia, msDe, diaDe, diaDaVez } from "./series.js";
import { criarSeries } from "./voltar.js";
import { HA_FORA } from "./ha.js";

export const GUARDA = 30 * 86400000;
export const MAX_ITENS = 300;
const CRIAR = 1; // o que o calendário deixa fazer (supported_features)
const erro = (code, message) => Object.assign(new Error(message), { code });
const itemOk = (x) =>
  !!x && Number.isFinite(x.em) && ["id", "cal", "uid"].every((k) => typeof x[k] === "string" && x[k]) && Array.isArray(x.series) && x.series.length > 0 && x.series.every((s) => !!s && typeof s.start === "string" && typeof s.end === "string");
const mesmoNome = (a, b) => foldText(a.summary) === foldText(b.summary);

export class Apagados {
  /**
   * dir: a pasta /data; home: a casa (os eventos lidos, os calendários e as trocas); arquivos: os anexos (lib/arquivos.js); nome(id): o
   * nome do calendário; dizer(err): o erro como a pessoa o lê; agora: o relógio; espera (ms): quanto o Apagar espera pela leitura.
   */
  constructor({ dir, log, home, arquivos, nome = (id) => id, dizer = (err) => err.message, agora = () => Date.now(), espera = 8000 }) {
    Object.assign(this, { log, home, arquivos, nome, dizer, agora, espera, leu: true });
    this.arq = path.join(dir, "apagados.json");
    this.pastas = path.join(dir, "apagados");
    let lido = null;
    try {
      lido = JSON.parse(fs.readFileSync(this.arq, "utf8"));
    } catch (err) {
      this.leu = err.code === "ENOENT"; // está lá e não abre: os anexos ficam até alguém ver
      if (!this.leu) log.warn(`Não consegui ler ${this.arq}: ${err.message}. A lista recomeça.`);
    }
    this.itens = (lido && Array.isArray(lido.itens) ? lido.itens : []).filter(itemOk);
  }

  // ------------------------------------------------------------------ o que sai

  /**
   * Antes de apagar: o evento como está no calendário, na forma do arquivo; null: ninguém sabe como ele era. O que o app já tem lido
   * basta para um dia e para uma parte da série (o Selecionar apaga vários de uma vez); a série inteira é lida de novo, porque volta
   * também com o que passou, de um ano para cá. uid, rid e proximos: os do lib/trocar.js; raw: o evento como quem pediu o conhece.
   */
  async olha(o) {
    try {
      return await this._olha(o);
    } catch (err) {
      this.log.warn(`Apagados: não consegui ler ${o.uid} de ${o.cal}: ${err.message}`);
      return null;
    }
  }

  async _olha({ cal, uid, rid = "", proximos = false, raw = null }) {
    const casa = this.home.trocas.casa();
    const dele = (lista) => lista.filter((e) => donoDe(e) === uid);
    const tem = (lista) => lista.some((e) => !rid || e.recurrence_id === rid);
    let vezes = dele(this.home.eventosDe(cal));
    const inteira = !rid && [raw, ...vezes].some((e) => e && e.rrule);
    if (inteira || !tem(vezes)) {
      const dia = raw ? diaDe(raw.start) : diaDaVez(rid);
      const lidas = dele(await this.noPrazo(casa.perto(cal, dia ? [dia] : [], inteira || proximos || !dia)));
      if (tem(lidas)) vezes = lidas;
    }
    if (!tem(vezes)) vezes = raw ? [{ ...raw, uid, ...(rid ? { recurrence_id: rid } : {}) }] : [];
    if (!vezes.length) return null;
    const corte = rid ? vezes.find((e) => e.recurrence_id === rid) : null;
    if (corte) vezes = proximos ? vezes.filter((e) => msDe(e.start) >= msDe(corte.start)) : [{ ...corte, rrule: "" }];
    // (o que o app tem lido vai mais longe do que a conta dos dias tirados)
    const perto = vezes.filter((e) => diaDe(e.start) <= casa.ate);
    const series = seriesDe(perto.length ? perto : vezes, perto.length ? { ate: casa.ate } : {});
    return {
      cal,
      uid,
      ...(corte ? { rid, escopo: proximos ? "proximos" : "vez" } : {}),
      ...(!rid && this.home.store.data.vez[`${cal}|${uid}`] ? { vez: this.home.store.data.vez[`${cal}|${uid}`] } : {}), // 1.232.0: de quem é a vez (o Revezar)
      series: [...series.filter((s) => s.rrule), ...series.filter((s) => !s.rrule)].map(({ uid: _, ...s }) => s),
    };
  }

  /** O que o calendário respondeu a tempo; sem resposta, nada. */
  async noPrazo(leitura) {
    let relogio;
    const demorou = new Promise((r) => (relogio = setTimeout(r, this.espera, [])));
    try {
      return await Promise.race([leitura.catch(() => []), demorou]);
    } finally {
      clearTimeout(relogio);
    }
  }

  /** Saiu do calendário: fica aqui por 30 dias, com os anexos da série inteira (os de uma parte continuam com ela). Devolve o id. */
  saiu(x) {
    const id = crypto.randomBytes(6).toString("hex");
    let anexos = null;
    try {
      if (!x.rid && this.arquivos) anexos = this.arquivos.tirarPara(`${x.cal}|${x.uid}`, this.pasta(id));
    } catch (err) {
      this.log.warn(`Apagados: os anexos de «${x.series[0].summary}» não vieram: ${err.message}`);
    }
    this.itens = [{ id, em: this.agora(), nome: this.nome(x.cal), ...x, ...(anexos ? { anexos } : {}) }, ...this.itens].slice(0, MAX_ITENS);
    this.gravar();
    return id;
  }

  // ------------------------------------------------------------------ o que volta

  /** Os dos últimos 30 dias, o mais novo primeiro. */
  validos() {
    const limite = this.agora() - GUARDA;
    return this.itens.filter((x) => x.em > limite);
  }

  /** O calendário existe e deixa criar (sem a lista deles, o Home Assistant acabou de abrir: não se sabe). */
  aceita(cal) {
    return !this.home.calState().size || !!(this.home.features(cal) & CRIAR);
  }

  /** Para a tela e o CorrerIA. sem: o calendário dele não existe mais, ou não deixa criar; escopo: "vez" (só um dia da série) ou "proximos". */
  lista() {
    return this.validos().map((x) => {
      const [s] = x.series;
      const aceita = this.aceita(x.cal);
      return {
        id: x.id,
        em: x.em,
        cal: x.cal,
        calendario: aceita ? this.nome(x.cal) : x.nome || x.cal,
        ...(aceita ? {} : { sem: true }),
        tipo: (parseKind(s.description) || {}).kind || "evento",
        ...(x.escopo ? { escopo: x.escopo } : {}),
        summary: s.summary,
        start: s.start,
        end: s.end,
        ...(s.rrule ? { rrule: s.rrule } : {}),
      };
    });
  }

  /**
   * Trazer de volta: cria de novo no calendário de antes, ou em para (o de antes não existe mais, e a pessoa escolheu outro). O que já
   * está lá não entra em dobro. Devolve {voltaram, haviam: os que já estavam lá, calendario: o nome do último, cals: [os que mudaram],
   * falhas: [{nome, erro}], faltou: os dias de uma série que ficaram como os outros, ou a mais, como no lib/voltar.js}.
   */
  async voltar(ids, para = "") {
    const quais = this.validos().filter((x) => [].concat(ids).includes(x.id));
    if (!quais.length) throw erro("not_found", "Já voltou, ou passou dos 30 dias.");
    const out = { voltaram: 0, haviam: 0, calendario: "", cals: [], falhas: [], faltou: [] };
    for (const cal of new Set(quais.map((x) => para || x.cal))) {
      const deles = quais.filter((x) => (para || x.cal) === cal);
      try {
        await this._voltar(cal, deles, out);
      } catch (err) {
        const texto = this.dizer(err);
        out.falhas.push(...deles.filter((x) => this.itens.includes(x)).map((x) => ({ nome: x.series[0].summary, erro: texto })));
      }
    }
    return out;
  }

  async _voltar(cal, deles, out) {
    if (!this.aceita(cal)) throw erro("sem_calendario", `O calendário ${deles[0].cal === cal ? deles[0].nome || cal : this.nome(cal)} não está mais aqui. Escolha outro.`);
    const casa = this.home.trocas.casa();
    const lidos = await casa.ler(cal, Math.min(...deles.flatMap((x) => x.series).map((s) => msDe(s.start))));
    const atuais = seriesDe(lidos, { ate: casa.ate });
    const eram = out.voltaram;
    const pronto = (x, la, vezes) => {
      this.segue(x, cal, la, vezes, lidos);
      this.itens = this.itens.filter((i) => i !== x);
      this.gravar();
      if (!out.cals.includes(cal)) out.cals.push(cal);
      Object.assign(out, { voltaram: out.voltaram + 1, calendario: this.nome(cal) });
    };
    const faltam = deles.filter((x) => {
      const la = this.jaEsta(x, lidos, atuais);
      if (la) out.haviam++, pronto(x, la, vezesDe(lidos, donoDe(la)));
      return !la;
    });
    if (faltam.length) {
      const { criadas, iguais, aMais, erro: porque } = await criarSeries(cal, faltam.flatMap((x) => x.series), casa, { lidos, chaves: true });
      for (const x of faltam) {
        const [principal, ...outras] = x.series.map((s) => criadas.find((c) => c.serie === s));
        if (!principal) out.falhas.push({ nome: x.series[0].summary, erro: this.dizer(porque || erro("ha_error", HA_FORA)) });
        else {
          // (o dia solto que não se soube de qual era: um evento à parte, com a marca do dia dele)
          for (const c of outras) if (c && c.la && !principal.vezes.has(diaDe(c.serie.start))) principal.vezes.set(diaDe(c.serie.start), { uid: donoDe(c.la), vez: c.la.start });
          pronto(x, principal.la, principal.vezes);
        }
      }
      for (const [motivo, dias] of [["dia_igual", iguais], ["dia_a_mais", aMais]]) if (dias.length) out.faltou.push({ nome: this.nome(cal), eventos: dias.length, motivo, quais: dias.slice(0, 3).map((d) => d.summary) });
    }
    if (deles.some((x) => parseKind(x.series[0].description))) this.home.noteCalendar(cal);
    this.home.refreshCalendar(cal);
    this.home.changed();
    this.log.info(`Apagados: ${out.voltaram - eram} de ${deles.length} de volta em ${cal}`);
  }

  /** O mesmo, já no calendário: um backup o trouxe, ou alguém o criou de novo. */
  jaEsta(x, lidos, atuais) {
    const [s] = x.series;
    if (x.escopo === "vez") return lidos.find((e) => msDe(e.start) === msDe(s.start) && mesmoNome(e, s)) || null;
    return comparar([{ ...s, uid: x.rid ? "" : x.uid }], atuais)[0].la;
  }

  /** O que é dele vai para o evento novo (la), como numa troca; o calendário que ainda não o mostrou diz o uid numa das próximas leituras. */
  segue(x, cal, la, vezes, lidos) {
    const { trocas } = this.home;
    const [s] = x.series;
    const de = x.rid ? trocas.atual(x.cal, x.uid) : { cal: x.cal, uid: x.uid }; // a série de onde o dia saiu pode ter outro uid agora
    if (x.vez) this.home.store.setVez(`${x.cal}|${x.uid}`, x.vez); // e segue com o resto para o evento novo
    try {
      if (x.anexos) this.arquivos.porDe(this.pasta(x.id), x.anexos, la ? `${cal}|${donoDe(la)}` : `${de.cal}|${de.uid}`);
    } catch (err) {
      this.log.warn(`Apagados: os anexos de «${s.summary}» não voltaram: ${err.message}`);
    }
    if (la && de.cal === cal && de.uid === donoDe(la)) return; // voltou por fora daqui, o mesmo
    const t = {
      em: new Date(this.agora()).toISOString(),
      ...de,
      para: cal,
      antes: x.escopo === "vez" ? { ...s, start: noDia(s.start, diaDaVez(x.rid) || diaDe(s.start)) } : s,
      depois: s,
      passo: "seguir",
      ...(x.rid ? { rid: x.rid } : {}),
      ...(x.escopo === "proximos" ? { proximos: true } : {}),
    };
    if (la) trocas.segue(t, la, vezes);
    else trocas.lista.push({ ...t, novo: "", havia: [...new Set([de.uid, ...lidos.filter((e) => mesmoNome(e, s)).map(donoDe)])] });
    trocas.grava();
  }

  // ------------------------------------------------------------------ o arquivo

  pasta(id) {
    return path.join(this.pastas, id);
  }

  /** O Restaurar e o Importar trouxeram (trocas: as do lib/voltar.js, de cada uid de antes para o novo): saem daqui. */
  voltou(trocas) {
    this.fica((x) => x.rid || !trocas.has(`${x.cal}|${x.uid}`));
  }

  /** Os que fizeram 30 dias saem, com os anexos. */
  limpa() {
    const ok = new Set(this.validos());
    this.fica((x) => ok.has(x));
  }

  /** Começar do zero. */
  zerar() {
    this.fica(() => false);
  }

  /** Só os que ficam, e as pastas deles (a de quem saiu, ou de um pedido que parou no meio, vai embora). */
  fica(quem) {
    const ficam = this.itens.filter(quem);
    if (ficam.length !== this.itens.length) {
      this.itens = ficam;
      this.gravar();
    }
    const ids = new Set(ficam.map((x) => x.id));
    try {
      if (this.leu && fs.existsSync(this.pastas)) for (const d of fs.readdirSync(this.pastas)) if (!ids.has(d)) fs.rmSync(this.pasta(d), { recursive: true, force: true });
    } catch (err) {
      this.log.warn(`Apagados: a limpeza falhou: ${err.message}`);
    }
  }

  gravar() {
    const tmp = `${this.arq}.tmp`;
    try {
      fs.writeFileSync(tmp, JSON.stringify({ versao: 1, itens: this.itens }), { mode: 0o600 });
      fs.renameSync(tmp, this.arq);
    } catch (err) {
      this.log.warn(`Não consegui gravar ${this.arq}: ${err.message}`);
    }
  }
}
