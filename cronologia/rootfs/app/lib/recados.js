// Os recados entre o CronologIA e o ResolvIA (este arquivo é o mesmo nos dois). Um avisa o outro por um evento do Home Assistant,
// que não chega a quem está fechado (uma atualização, o computador reiniciando): os pontos, o cômodo, o prazo e o fim de uma
// repetição se perdiam, e a tela dizia que deu certo. Quem manda guarda o recado em share/<app>/recados.json antes do evento, que
// leva o id dele (recado). Quem recebe faz, ao abrir e a cada minuto, os que não chegaram, na ordem, e anota cada um em
// /data/recados.json antes de fazer: nenhum é feito duas vezes.
// Com um app de antes do outro lado, tudo segue pelo evento: ele não lê o arquivo nem o id, e o evento dele, sem id, vale como sempre.
// Um recado espera até 7 dias, e no máximo 300 deles. Não vão no backup, e o Começar do zero os tira, nos dois lados.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DIA = 86400000;
export const VALE_MS = 7 * DIA;
export const MAX_RECADOS = 300;
const MAX_LETRAS = 500000; // o que o arquivo guarda, em letras; ele nunca passa muito disso, e o maior não é lido
const MAX_VISTOS = 2000;
const ID = /^[a-z0-9]{6,12}-[a-f0-9]{8}$/;

/** O JSON de um arquivo; null se não há, se não abre (falhou(erro)) ou se é grande demais. */
function ler(arquivo, falhou = () => {}) {
  try {
    return fs.statSync(arquivo).size > 8 * MAX_LETRAS ? null : JSON.parse(fs.readFileSync(arquivo, "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") falhou(err);
    return null;
  }
}

const vale = (r) => !!r && ID.test(r.id) && Math.abs(Date.now() - r.em) < VALE_MS && typeof r.evento === "string" && !!r.dados && typeof r.dados === "object" && !Array.isArray(r.dados);
const lista = (j) => (j && Array.isArray(j.recados) ? j.recados : []).filter(vale);

export class Recados {
  /**
   * app e outro: as pastas dos dois em share; eventos: os que este app recebe; pode(evento, dados, em): se já dá para fazer (a lista ou o
   * calendário chegou); fazer(evento, dados, em): faz (em: quando foi mandado).
   */
  constructor({ app, outro, shareDir, dataDir, log, eventos, fazer, pode = () => true }) {
    Object.assign(this, { app, log, eventos, fazer, pode, ocupado: false, denovo: false, avisou: false, naoLi: false });
    this.meus = path.join(shareDir, app, "recados.json");
    this.deles = path.join(shareDir, outro, "recados.json");
    this.feitos = path.join(dataDir, "recados.json");
    this.fila = lista(ler(this.meus));
    const f = ler(this.feitos);
    const lido = !!f && Number.isFinite(f.desde) && !!f.vistos && typeof f.vistos === "object";
    this.vistos = new Map(lido ? Object.entries(f.vistos) : []);
    // na primeira vez, só o que for mandado daqui em diante: o de antes já chegou pelo evento
    this.desde = lido ? f.desde : Date.now();
    this.anotou = lido || this.anotar();
    this.esperando(); // já ao ligar: o registro diz se o arquivo do outro não abre (o apparmor.txt deste app tem de deixar)
  }

  gravar(arquivo, conteudo) {
    try {
      fs.mkdirSync(path.dirname(arquivo), { recursive: true });
      fs.writeFileSync(`${arquivo}.tmp`, JSON.stringify(conteudo));
      fs.renameSync(`${arquivo}.tmp`, arquivo);
      this.avisou = false;
      return true;
    } catch (err) {
      if (!this.avisou) this.log.warn(`Não consegui gravar ${arquivo}: ${err.message}`);
      this.avisou = true;
      return false;
    }
  }

  // ---------------------------------------------------------------- quem manda

  /** Guarda o que vai ser mandado e devolve os dados do evento, com o id do recado. */
  guardar(evento, dados) {
    const em = Date.now();
    const id = `${em.toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
    const fila = [...this.fila, { id, em, evento, dados }].filter(vale).slice(-MAX_RECADOS);
    let letras = 0;
    const de = fila.findLastIndex((r) => (letras += JSON.stringify(r).length) > MAX_LETRAS); // os mais velhos saem
    this.fila = fila.slice(de + 1);
    this.gravar(this.meus, { app: this.app, recados: this.fila });
    return { ...dados, recado: id };
  }

  // ---------------------------------------------------------------- quem recebe

  /** Os recados do outro app que este não fez, na ordem. */
  esperando() {
    const falhou = (err) => {
      if (!this.naoLi) this.log.warn(`Não consegui ler ${this.deles}: ${err.message}`);
      this.naoLi = true;
    };
    return lista(ler(this.deles, falhou)).filter((r) => r.em >= this.desde && this.eventos.includes(r.evento) && !this.vistos.has(r.id));
  }

  /** O evento chegou. O recado dele é feito na vez dele, depois dos que faltavam; o de um app de antes (sem id), na hora. */
  async chegou(evento, dados) {
    const id = String((dados && dados.recado) || "");
    if (!ID.test(id)) return this.faz({ evento, dados, em: Date.now() });
    await this.conferir();
    if (this.vistos.has(id) || (this.anotou && this.esperando().some((r) => r.id === id))) return;
    this.anotar(id); // quem mandou não conseguiu guardar (ou este app, anotar): só o evento
    await this.faz({ evento, dados, em: Date.now() });
  }

  /** Faz o que o outro mandou com este app fechado. */
  async conferir() {
    this.denovo = true;
    if (this.ocupado) return;
    this.ocupado = true;
    try {
      while (this.denovo) {
        this.denovo = false;
        for (const r of this.esperando()) {
          if (r.em < this.desde || !this.pode(r.evento, r.dados, r.em)) continue; // (o Começar do zero no meio)
          if (!this.anotar(r.id)) return void this.vistos.delete(r.id); // sem anotar, seria feito de novo ao reabrir o app
          await this.faz(r);
        }
      }
    } finally {
      this.ocupado = false;
    }
  }

  async faz({ evento, dados, em }) {
    try {
      await this.fazer(evento, dados, em);
    } catch (err) {
      this.log.warn(`${evento}: ${err.message}`);
    }
  }

  anotar(id) {
    if (id) this.vistos.set(id, Date.now());
    const vistos = [...this.vistos].filter(([, em]) => Math.abs(Date.now() - em) < 2 * VALE_MS).slice(-MAX_VISTOS);
    this.vistos = new Map(vistos);
    this.anotou = this.gravar(this.feitos, { desde: this.desde, vistos: Object.fromEntries(vistos) });
    return this.anotou;
  }

  /** O Começar do zero: o que esperava sai, o que este app mandou e o que ia receber. */
  zerar() {
    this.fila = [];
    this.gravar(this.meus, { app: this.app, recados: [] });
    this.vistos.clear();
    this.desde = Date.now();
    this.anotar();
  }
}
