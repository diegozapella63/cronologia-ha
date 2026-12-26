// Lembrar alguém (a ideia RE-N04): a pessoa escolhe quem, e no celular dela aparece «Ana lembrou: Tirar o lixo», com
// Concluir e Mais tarde (daqui a 1 hora). O botão tocado volta como o evento mobile_app_notification_action do Home Assistant.
// Um lembrete por tarefa a cada hora, para não virar cobrança. Feita a tarefa em qualquer lugar, o aviso sai do celular.
// Arquivo igual no ResolvIA e no CronologIA (tools/iguais.py): o que é uma tarefa e como se conclui, cada app diz.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { appTitle } from "./phones.js";

export const UMA_HORA = 3600 * 1000;
const GUARDA = 7 * 24 * UMA_HORA; // depois disso, o botão de um aviso esquecido no celular não acha mais a tarefa
const pad = (n) => String(n).padStart(2, "0");
const relogio = (ms) => `${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}`;
const coded = (code, message) => Object.assign(new Error(message), { code });
export const marcaDe = (chave) => crypto.createHash("sha1").update(chave).digest("hex").slice(0, 10);

export class Lembrar {
  /**
   * app: o nome («ResolvIA»). acha(chave) → {nome, mais} de uma tarefa que falta, null da feita ou apagada, undefined
   * quando ainda não dá para saber (a lista não chegou). icone: o do aviso no Android. conclui(chave, {id, name, user_id}): conclui por essa pessoa.
   * acabou: a frase para quem lembra de uma já feita. url(chave): a tela que o toque no aviso abre.
   */
  constructor({ app, ha, dir, icone, acha, conclui, acabou, url = () => null, log, agora = Date.now }) {
    Object.assign(this, { app, ha, icone, acha, conclui, acabou, url, log, agora });
    this.id = app.toLowerCase();
    this.arquivo = path.join(dir, "lembretes.json");
    this.mapa = {}; // chave → {em, titulo, pessoa: {id, name, user_id}, alvos, de_novo?}
    try {
      const m = JSON.parse(fs.readFileSync(this.arquivo, "utf8"));
      if (m && typeof m === "object") for (const [k, r] of Object.entries(m)) if (r && Number.isFinite(r.em) && r.pessoa && Array.isArray(r.alvos)) this.mapa[k] = r;
    } catch {
      /* a primeira vez, ou um arquivo cortado: só se perdem os lembretes de agora */
    }
  }

  salva() {
    const tmp = `${this.arquivo}.tmp`;
    try {
      fs.writeFileSync(tmp, JSON.stringify(this.mapa), { mode: 0o600 });
      fs.renameSync(tmp, this.arquivo);
    } catch (err) {
      this.log.warn(`Lembretes: não consegui gravar (${err.message})`);
    }
  }

  zerar() {
    this.mapa = {};
    this.salva();
  }

  /** Manda o lembrete a uma pessoa {id, name, user_id, phones}. de: quem lembrou; titulo: outro começo do aviso. */
  async manda(chave, pessoa, { de = "", titulo = "" } = {}) {
    const a = this.acha(chave);
    if (!a) throw coded("gone", this.acabou);
    if (!(pessoa.phones || []).length) throw coded("no_phone", `${pessoa.name} não tem celular ligado no Home Assistant.`);
    const t = this.agora();
    const antes = this.mapa[chave];
    if (antes && t - antes.em < UMA_HORA) throw coded("wait", `${antes.pessoa.name} recebeu este lembrete às ${relogio(antes.em)}. Outro, só depois das ${relogio(antes.em + UMA_HORA)}.`);
    const r = { em: t, titulo: titulo || (de ? `🔔 ${de} lembrou` : "🔔 Lembrete"), pessoa: { id: pessoa.id, name: pessoa.name, user_id: pessoa.user_id || null }, alvos: pessoa.phones };
    this.mapa[chave] = r; // antes de mandar: dois toques seguidos mandam um só
    if (!(await this.avisa(chave, r, a))) {
      if (antes) this.mapa[chave] = antes;
      else delete this.mapa[chave];
      throw coded("send_failed", "O Home Assistant não entregou o lembrete. Tente de novo.");
    }
    this.salva();
    return { nome: a.nome, para: pessoa.name };
  }

  /** O aviso em cada celular da pessoa; devolve em quantos chegou. */
  async avisa(chave, r, a) {
    const h = marcaDe(chave);
    const url = this.url(chave);
    const nome = this.id.toUpperCase();
    return this.envia(r.alvos, {
      title: appTitle(this.app, r.titulo),
      message: [a.nome, a.mais].filter(Boolean).join("\n"),
      data: {
        tag: `${this.id}-lembrete-${h}`,
        group: `${this.id}-lembretes`,
        channel: "Lembretes",
        notification_icon: this.icone,
        importance: "high",
        priority: "high",
        ttl: 0,
        actions: [
          { action: `${nome}_LEMBRETE_FEITO_${h}`, title: "Concluir" },
          { action: `${nome}_LEMBRETE_DEPOIS_${h}`, title: "Mais tarde (1 h)" },
        ],
        ...(url ? { url, clickAction: url } : {}),
      },
    });
  }

  async envia(alvos, service_data) {
    let foram = 0;
    for (const service of alvos) {
      try {
        await this.ha.send({ type: "call_service", domain: "notify", service, service_data });
        foram++;
        this.log.info(`Lembrete para notify.${service}`);
      } catch (err) {
        this.log.warn(`Lembrete para notify.${service}: ${err.message}`);
      }
    }
    return foram;
  }

  /** Um botão do aviso tocado no celular; devolve se era deste app. */
  async chegou(data) {
    const m = /^([A-Z]+)_LEMBRETE_(FEITO|DEPOIS)_([a-f0-9]{10})$/.exec((data && data.action) || "");
    if (!m || m[1] !== this.id.toUpperCase()) return false;
    const chave = Object.keys(this.mapa).find((k) => marcaDe(k) === m[3]);
    if (!chave) {
      this.log.warn("Botão de um lembrete que não está mais guardado");
      return true;
    }
    const r = this.mapa[chave];
    if (m[2] === "DEPOIS") {
      r.de_novo = this.agora() + UMA_HORA;
      this.salva();
      return true;
    }
    const a = this.acha(chave);
    try {
      if (a !== null) await this.conclui(chave, r.pessoa);
      await this.tira(chave);
    } catch (err) {
      this.log.warn(`Concluir pelo celular: ${err.message}`);
      const url = this.url(chave);
      await this.envia(r.alvos, {
        title: appTitle(this.app, "Não consegui concluir"),
        message: `${(a && a.nome) || "A tarefa"} continua pendente. Abra o ${this.app} para concluir.`,
        data: { tag: `${this.id}-lembrete-${m[3]}`, channel: "Lembretes", notification_icon: this.icone, ...(url ? { url, clickAction: url } : {}) },
      });
    }
    return true;
  }

  /** O aviso sai dos celulares, e o lembrete, da memória. */
  async tira(chave) {
    const r = this.mapa[chave];
    if (!r) return;
    delete this.mapa[chave];
    this.salva();
    for (const service of r.alvos)
      await this.ha.send({ type: "call_service", domain: "notify", service, service_data: { message: "clear_notification", data: { tag: `${this.id}-lembrete-${marcaDe(chave)}` } } }).catch(() => {});
  }

  /** De minuto em minuto: o Mais tarde que deu a hora, e os de tarefas já feitas, que saem do celular. */
  async tick() {
    if (!this.ha.ready) return;
    const t = this.agora();
    for (const [chave, r] of Object.entries(this.mapa)) {
      const a = this.acha(chave);
      if (a === null || t - r.em > GUARDA) await this.tira(chave);
      else if (a && r.de_novo && t >= r.de_novo) {
        delete r.de_novo;
        r.em = t;
        this.salva();
        await this.avisa(chave, r, a);
      }
    }
  }
}
