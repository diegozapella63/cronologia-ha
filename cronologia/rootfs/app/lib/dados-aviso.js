// O arquivo dos dados e o que a tela conta dele (igual no ResolvIA, no CronologIA e no MemorIA: tools/iguais.py; a tela é
// o frontend/src/dados-aviso.js). A família (PADROES.md, «O arquivo dos dados que estraga»):
//  - o arquivo que não abre fica guardado ao lado (<arquivo>.ilegivel-<data>), e o app volta sozinho à última versão boa e
//    diz a que dia voltou, até alguém tocar em Entendi (também depois de reiniciar: fica no voltou.json);
//  - sem nenhuma versão boa, nada é gravado por cima até alguém restaurar, importar ou começar do zero;
//  - o app só diz que guardou quando guardou: a gravação que falha (o disco cheio) aparece na tela, e o app tenta de novo.
import fs from "node:fs";
import path from "node:path";

/** De quanto em quanto tempo a gravação que falhou é tentada de novo. */
export const TENTAR_DE_NOVO = 30000;
export const NAO_ABRIU = "Os dados não abriram. Restaure um backup ou importe um arquivo.";
const CHEIO = new Set(["ENOSPC", "EDQUOT"]);
const pad = (n) => String(n).padStart(2, "0");
const carimbo = (d = new Date()) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;

/** Quando a versão foi guardada, pelo nome dela (<app>-AAAAMMDD-HHMMSS[mmm]-motivo.json): ISO, ou "". */
export function quandoFoi(nome) {
  const m = /-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})(\d{3})?-/.exec(nome || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6], +(m[7] || 0)).toISOString() : "";
}

/** O que ficou pela metade (o disco encheu no meio) sai; o que não der para apagar fica. */
export function tirar(arq) {
  try {
    fs.rmSync(arq, { force: true });
  } catch (e) {
    /* uma pasta com esse nome, ou sem permissão */
  }
}

/**
 * Pede ao disco para gravar de verdade o arquivo que acabou de ser trocado e a pasta dele, sem segurar o app. Sem isto, uma
 * falta de luz nos segundos seguintes levava a última mudança. No Windows (só os testes), não dá para pedir numa pasta.
 */
export async function noDisco(file, sistema = process.platform) {
  if (sistema === "win32") return;
  for (const alvo of [file, path.dirname(file)]) {
    let f = null;
    try {
      f = await fs.promises.open(alvo, "r");
      await f.sync();
    } catch (e) {
      /* o arquivo já foi trocado de novo, ou o disco não aceita o pedido: vale a gravação de sempre */
    } finally {
      if (f) await f.close().catch(() => {});
    }
  }
}

export class DadosAviso {
  constructor(file, log) {
    this.file = file;
    this.log = log;
    this.marca = path.join(path.dirname(file), "voltou.json");
    this.ruim = false; // o arquivo que não abre ainda está no lugar…
    this.guardado = false; // …e a cópia dele já está ao lado
    this.naoAbriu = false;
    this.falha = "";
    this.voltou = "";
    this.telas = new Set();
    try {
      const { em } = JSON.parse(fs.readFileSync(this.marca, "utf8"));
      if (!Number.isNaN(Date.parse(em))) this.voltou = em;
    } catch (e) {
      /* nenhum recado */
    }
  }

  /**
   * O arquivo existe e não abre (`porque`). `versao`: a versão anterior mais nova que abre ({name}), ou null. Devolve se a
   * casa abre com ela (e aí o app grava já por cima do ruim, guardado ao lado).
   */
  estragou(porque, versao) {
    this.ruim = true;
    if (!versao) {
      this.naoAbriu = true;
      this.log.warn(`Não consegui ler ${this.file}: ${porque}. Nenhuma versão anterior abre: nada é gravado por cima até restaurar um backup, importar ou começar do zero.`);
      return false;
    }
    const nome = this._guardar();
    this.log.warn(
      `Não consegui ler ${this.file}: ${porque}. ${nome ? `Ele ficou guardado em ${path.basename(nome)}.` : "Não deu para guardar uma cópia dele: nada é salvo por cima."} Abri a versão anterior ${versao.name}.`,
    );
    this.voltou = quandoFoi(versao.name) || new Date().toISOString();
    try {
      fs.writeFileSync(this.marca, JSON.stringify({ em: this.voltou }));
    } catch (e) {
      /* sem o arquivo, o recado vale até reiniciar */
    }
    return true;
  }

  /** O arquivo ruim, guardado ao lado: uma cópia ou, sem conseguir ler, ele mesmo, movido. O caminho, ou null (não deu). */
  _guardar() {
    let nome = `${this.file}.ilegivel-${carimbo()}`;
    for (let n = 2; fs.existsSync(nome); n++) nome = `${this.file}.ilegivel-${carimbo()}-${n}`;
    try {
      fs.copyFileSync(this.file, nome, fs.constants.COPYFILE_EXCL);
    } catch (e) {
      try {
        tirar(nome); // o disco encheu no meio da cópia
        fs.renameSync(this.file, nome);
        this.ruim = false;
      } catch (err) {
        return null;
      }
    }
    this.guardado = true;
    return nome;
  }

  /**
   * Grava os dados (num arquivo à parte, e só então troca) e devolve se gravou. Nunca por cima do arquivo que não abre sem
   * antes guardar uma cópia dele; sem nenhuma versão boa, só depois de alguém escolher (trocados).
   */
  gravar(texto) {
    if (this.naoAbriu) return false;
    const tmp = `${this.file}.tmp`;
    try {
      if (this.ruim && !this.guardado && !this._guardar()) throw new Error("o arquivo que não abre ainda não foi guardado");
      fs.writeFileSync(tmp, texto);
      fs.renameSync(tmp, this.file);
      this._pedirDisco();
    } catch (err) {
      tirar(tmp);
      this._falhou(CHEIO.has(err.code) ? "cheio" : "erro", () => this.log.error(`Não consegui salvar ${this.file}: ${err.message}. Tento de novo a cada 30 segundos.`));
      return false;
    }
    this.ruim = false;
    this._falhou("", () => this.log.info(`${this.file}: a gravação voltou.`));
    return true;
  }

  /** Um pedido por vez: o que é gravado enquanto o disco trabalha entra num pedido só, no fim. */
  _pedirDisco() {
    this.pedir = true;
    if (this.pedindo) return;
    this.pedindo = (async () => {
      while (this.pedir) {
        this.pedir = false;
        await noDisco(this.file);
      }
      this.pedindo = null;
    })();
  }

  _falhou(falha, registrar) {
    if (falha === this.falha) return;
    this.falha = falha;
    registrar();
    this._dizer();
  }

  /** Os dados trocados por outros (Importar, Restaurar, Começar do zero): o recado sai, e o app volta a gravar. */
  trocados() {
    this.naoAbriu = false;
    this.entendi();
  }

  /** O Entendi do cartão: o recado sai para a casa toda. */
  entendi() {
    this.voltou = "";
    tirar(this.marca);
    this._dizer();
  }

  /** O Exportar e o Criar backup não guardam uma casa vazia no lugar da que não abriu. */
  conferir() {
    if (this.naoAbriu) throw Object.assign(new Error(NAO_ABRIU), { code: "nao_abriu" });
  }

  /** Uma tela aberta: ouve o estado ao entrar, se há o que contar, e cada mudança. */
  avisar(ws) {
    this.telas.add(ws);
    ws.on("close", () => this.telas.delete(ws));
    if (this.voltou || this.naoAbriu || this.falha) ws.send(this._texto());
  }

  _texto() {
    return JSON.stringify({ type: "dados", voltou: this.voltou, nao_abriu: this.naoAbriu, falha: this.falha });
  }

  _dizer() {
    for (const ws of this.telas) ws.send(this._texto());
  }
}
