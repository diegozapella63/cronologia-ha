// 1.193.0 (o dono: «Pode fazer conforme todas suas sugestões»): os Anexos das contas (boleto, fatura e o comprovante do
// Paguei), das manutenções (nota, laudo, garantia e manual) e dos remédios (receita e bula). Os itens são eventos dos
// calendários do Home Assistant, sem um lugar daqui para cada um: os arquivos ficam em /data/anexos/<hash da série>/<id>.<ext>
// (o nome no disco nunca tem texto de quem mandou) e o índice em /data/anexos/indice.json. Só deste app (o lib/anexos.js,
// igual nos apps, é o das fotos que vão para a IA, e fica como está).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const MAX_BYTES = 15 * 1024 * 1024;
export const MAX_POR_ITEM = 6;
export const ORFAO_DIAS = 30;
// o que cada tipo guarda (o rótulo de cada arquivo); nos outros (rotina, tarefa, compromisso), nada
export const ROTULOS = {
  conta: { boleto: "Boleto", fatura: "Fatura", comprovante: "Comprovante" },
  manutencao: { nota: "Nota", laudo: "Laudo", garantia: "Garantia", manual: "Manual" },
  remedio: { receita: "Receita", bula: "Bula" },
};
const EXT = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const CHAVE_RE = /^calendar\.[a-z0-9_]+\|[^|\n]{1,300}$/;
const ID_RE = /^[a-f0-9]{12}$/;
const HASH_RE = /^[a-f0-9]{16}$/;
const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86400000;

const erro = (code, msg) => Object.assign(new Error(msg), { code });

/** O tipo pelos primeiros bytes (nunca pelo nome): PDF, JPEG, PNG ou WebP; o resto, null. */
export function tipoDoArquivo(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

/** A pasta de uma série (o calendário e o uid): 16 letras do sha1, nada do nome. */
export const hashDe = (chave) => crypto.createHash("sha1").update(String(chave)).digest("hex").slice(0, 16);

/** O nome para mostrar (sem pasta, sem controle, até 120); vazio vira «arquivo». */
export function nomeLimpo(nome, mime) {
  const base = String(nome || "").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f"<>|*?:]/g, "").trim().slice(0, 120);
  return base || `arquivo.${EXT[mime] || "bin"}`;
}

export class Arquivos {
  /** dir: /data/anexos. */
  constructor({ dir, log = { info() {}, warn() {} } }) {
    this.dir = dir;
    this.log = log;
    this.arq = path.join(dir, "indice.json");
    this.novos = `${dir}.novos`; // os de um backup, até entrarem no lugar dos de agora
    if (!fs.existsSync(dir)) this.entrar(); // o app parou no meio da troca
  }

  ler() {
    const novo = { versao: 1, itens: {} };
    let texto = "";
    try {
      texto = fs.readFileSync(this.arq, "utf8");
    } catch (err) {
      if (err.code === "ENOENT") return novo; // sem índice ainda
      throw err; // está lá e não deu para ler: a faxina não pode achar que não há anexos
    }
    try {
      const c = JSON.parse(texto);
      if (c && typeof c === "object" && c.itens && typeof c.itens === "object") return c;
    } catch {
      /* cortado no meio da gravação */
    }
    // o índice que não abre sai do lugar, guardado ao lado, e a faxina o refaz pelas pastas (antes, ela apagava todas)
    const ruim = `${this.arq}.ilegivel-${Date.now()}`;
    fs.renameSync(this.arq, ruim);
    this.log.warn(`Anexos: o índice não abre e ficou guardado em ${path.basename(ruim)}. Os arquivos continuam lá.`);
    return novo;
  }

  /** Os arquivos de uma pasta sem índice, pelos nomes e pelos bytes (o nome que cada um tinha se perdeu com o índice). */
  _daPasta(h) {
    const out = [];
    for (const f of fs.readdirSync(path.join(this.dir, h))) {
      const id = f.split(".")[0];
      const cheio = path.join(this.dir, h, f);
      const mime = ID_RE.test(id) ? tipoDoArquivo(fs.readFileSync(cheio)) : null;
      if (!mime) continue;
      const st = fs.statSync(cheio);
      out.push({ id, arquivo: f, nome: nomeLimpo("", mime), mime, tamanho: st.size, em: st.mtime.toISOString() });
    }
    return out;
  }

  gravar(c) {
    fs.mkdirSync(this.dir, { recursive: true });
    const tmp = `${this.arq}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(c), { mode: 0o600 });
    fs.renameSync(tmp, this.arq);
  }

  /** Os arquivos de uma série, do mais novo para o mais antigo (sem o caminho no disco). */
  lista(chave) {
    const it = this.ler().itens[hashDe(chave)];
    return it ? [...it.arquivos].sort((a, b) => b.em.localeCompare(a.em)).map((a) => ({ ...a, hash: hashDe(chave) })) : [];
  }

  /** Quantos arquivos cada série tem ({chave: n}), para a ferramenta e as contagens. */
  contagens() {
    return Object.fromEntries(Object.values(this.ler().itens).map((it) => [it.chave, it.arquivos.length]));
  }

  /**
   * Guarda um arquivo: tipo pelos bytes, até 15 MB, até 6 por série, só nos tipos com anexos. dia: o dia da vez de onde
   * veio (o comprovante do Paguei de 10/12); titulo: o nome do item (para a faxina seguir o evento recriado).
   */
  adicionar(chave, { tipo, rotulo = "", dia = "", nome = "", titulo = "", buf }) {
    if (!CHAVE_RE.test(String(chave || ""))) throw erro("invalid_format", "Item inválido.");
    if (!ROTULOS[tipo]) throw erro("invalid_format", "Esse tipo não tem anexos (só contas, manutenções e remédios).");
    if (rotulo && !ROTULOS[tipo][rotulo]) throw erro("invalid_format", `Rótulo inválido: ${Object.keys(ROTULOS[tipo]).join(", ")}.`);
    if (dia && !DIA_RE.test(dia)) throw erro("invalid_format", "Dia inválido.");
    if (!Buffer.isBuffer(buf) || !buf.length) throw erro("invalid_format", "Arquivo vazio.");
    if (buf.length > MAX_BYTES) throw erro("too_big", "Arquivo grande demais: até 15 MB.");
    const mime = tipoDoArquivo(buf);
    if (!mime) throw erro("invalid_format", "Só PDF, JPG, PNG ou WebP.");
    const c = this.ler();
    const h = hashDe(chave);
    const it = c.itens[h] || { chave, tipo, arquivos: [] };
    if (it.arquivos.length >= MAX_POR_ITEM) throw erro("limit", `Até ${MAX_POR_ITEM} anexos por item: apague um antes.`);
    const id = crypto.randomBytes(6).toString("hex");
    const arquivo = `${id}.${EXT[mime]}`;
    fs.mkdirSync(path.join(this.dir, h), { recursive: true });
    fs.writeFileSync(path.join(this.dir, h, arquivo), buf, { mode: 0o600 });
    const a = { id, arquivo, nome: nomeLimpo(nome, mime), mime, tamanho: buf.length, em: new Date().toISOString(), ...(rotulo ? { rotulo } : {}), ...(dia ? { dia } : {}) };
    it.arquivos.push(a);
    it.tipo = tipo;
    if (titulo) it.titulo = String(titulo).slice(0, 200);
    if (dia && !(it.ultimo_dia > dia)) it.ultimo_dia = dia;
    delete it.sumiu_em;
    c.itens[h] = it;
    this.gravar(c);
    return { ...a, hash: h };
  }

  /** {a, it, buf}: um arquivo pelo hash da série e o id. */
  abrir(hash, id) {
    if (!HASH_RE.test(String(hash)) || !ID_RE.test(String(id))) throw erro("not_found", "Anexo não encontrado.");
    const it = this.ler().itens[hash];
    const a = it && it.arquivos.find((x) => x.id === id);
    if (!a) throw erro("not_found", "Anexo não encontrado.");
    let buf;
    try {
      buf = fs.readFileSync(path.join(this.dir, hash, a.arquivo));
    } catch {
      throw erro("not_found", "O arquivo desse anexo sumiu.");
    }
    return { a, it, buf };
  }

  apagar(hash, id) {
    const { a } = this.abrir(hash, id);
    const c = this.ler();
    const it = c.itens[hash];
    it.arquivos = it.arquivos.filter((x) => x.id !== id);
    fs.rmSync(path.join(this.dir, hash, a.arquivo), { force: true });
    if (!it.arquivos.length) {
      delete c.itens[hash];
      fs.rmSync(path.join(this.dir, hash), { recursive: true, force: true });
    }
    this.gravar(c);
    return a;
  }

  /**
   * Os arquivos de uma série vão para outra (o item trocou de uid, ou de calendário). fica (1.222.0): só um dia dela virou outro
   * evento, e ele leva uma cópia. Vão todos, mesmo que passem do limite, e o que já foi numa vez que parou no meio não atrapalha.
   * Devolve quantos.
   */
  mover(de, para, fica = false) {
    if (!CHAVE_RE.test(String(para || "")) || de === para) return 0;
    const c = this.ler();
    const hd = hashDe(de);
    const it = c.itens[hd];
    if (!it) return 0;
    const n = this._entram(c, it, path.join(this.dir, hd), para, fica);
    if (!fica) delete c.itens[hd];
    this.gravar(c);
    if (!fica) fs.rmSync(path.join(this.dir, hd), { recursive: true, force: true });
    return n;
  }

  /** Os arquivos da linha it do índice, que estão na pasta dita, entram na série para (fica: uma cópia deles). Devolve quantos. */
  _entram(c, it, pasta, para, fica = false) {
    const hp = hashDe(para);
    const alvo = c.itens[hp] || { chave: para, tipo: it.tipo, arquivos: [] };
    const vao = it.arquivos.filter((a) => !alvo.arquivos.some((x) => x.id === a.id));
    fs.mkdirSync(path.join(this.dir, hp), { recursive: true });
    for (const a of vao) {
      const [daqui, la] = [path.join(pasta, a.arquivo), path.join(this.dir, hp, a.arquivo)];
      if (fs.existsSync(daqui)) (fica ? fs.copyFileSync : fs.renameSync)(daqui, la);
    }
    alvo.arquivos.push(...vao);
    for (const k of ["titulo", "ultimo_dia"]) if (it[k] && !alvo[k]) alvo[k] = it[k];
    delete alvo.sumiu_em;
    c.itens[hp] = alvo;
    return vao.length;
  }

  /** 1.231.0 (lib/apagados.js): a série apagada (toda): os arquivos dela esperam na pasta dita. Devolve a linha do índice, ou null. */
  tirarPara(chave, pasta) {
    const c = this.ler();
    const h = hashDe(chave);
    const it = c.itens[h];
    if (!it) return null;
    fs.mkdirSync(path.dirname(pasta), { recursive: true });
    fs.renameSync(path.join(this.dir, h), pasta);
    delete c.itens[h];
    this.gravar(c);
    return it;
  }

  /** E voltam, na série para. */
  porDe(pasta, it, para) {
    if (!CHAVE_RE.test(String(para || ""))) return 0;
    const c = this.ler();
    const n = this._entram(c, it, pasta, para);
    this.gravar(c);
    fs.rmSync(pasta, { recursive: true, force: true });
    return n;
  }

  /** A série apagada (toda): os arquivos dela vão junto. Devolve quantos. */
  apagarItem(chave) {
    const c = this.ler();
    const h = hashDe(chave);
    const it = c.itens[h];
    if (!it) return 0;
    delete c.itens[h];
    fs.rmSync(path.join(this.dir, h), { recursive: true, force: true });
    this.gravar(c);
    return it.arquivos.length;
  }

  /**
   * A faxina (como o sweepPhotos do ResolvIA): a série que sumiu do calendário (apagada fora daqui) por mais de 30 dias
   * leva os arquivos. vistas: {chave: {dia (o último em que ela aparece), tipo, titulo}}, das séries dos calendários
   * lidos; lidos(cal): o calendário foi lido (sem ele, nada se sabe); desde: o dia mais antigo que os calendários trazem
   * (a que só tinha dias antes dele envelheceu, não sumiu: fica). A que sumiu e tem no mesmo calendário uma série nova
   * do mesmo tipo e nome, sem anexos, vai para ela (o Google não muda um evento: o Feito de uma manutenção apaga e cria
   * outro). Devolve quantas séries saíram.
   */
  varrer({ vistas = {}, lidos = () => false, desde = "", now = Date.now() } = {}) {
    const c = this.ler();
    let mudou = false;
    let saiu = 0;
    // as pastas sem índice: a de uma série que está no calendário volta para o índice (ele estragou, ou a gravação caiu no
    // meio); as outras são lixo, menos quando o índice já estragou uma vez: aí ninguém sabe de quem são, e ficam
    const pastas = fs.existsSync(this.dir) ? fs.readdirSync(this.dir) : [];
    const estragou = pastas.some((f) => f.startsWith("indice.json.ilegivel-"));
    const porHash = new Map(Object.keys(vistas).map((k) => [hashDe(k), k]));
    for (const d of pastas) {
      if (!HASH_RE.test(d) || c.itens[d]) continue;
      const chave = porHash.get(d);
      const arquivos = chave ? this._daPasta(d) : [];
      if (arquivos.length) {
        c.itens[d] = { chave, tipo: vistas[chave].tipo, titulo: vistas[chave].titulo, arquivos };
        mudou = true;
      } else if (!estragou) fs.rmSync(path.join(this.dir, d), { recursive: true, force: true });
    }
    const dobra = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const comAnexos = new Set(Object.values(c.itens).map((it) => it.chave));
    for (const [h, it] of Object.entries(c.itens)) {
      const v = vistas[it.chave];
      if (v) {
        if (it.ultimo_dia !== v.dia || it.sumiu_em || (v.titulo && it.titulo !== v.titulo)) mudou = true;
        it.ultimo_dia = v.dia;
        if (v.titulo) it.titulo = v.titulo;
        delete it.sumiu_em;
        continue;
      }
      const cal = it.chave.split("|")[0];
      if (!lidos(cal) || (it.ultimo_dia && desde && it.ultimo_dia < desde)) continue;
      const nova = it.titulo && Object.entries(vistas).find(([k, x]) => k.split("|")[0] === cal && !comAnexos.has(k) && x.tipo === it.tipo && dobra(x.titulo) === dobra(it.titulo));
      if (nova) {
        const hp = hashDe(nova[0]);
        fs.rmSync(path.join(this.dir, hp), { recursive: true, force: true }); // uma pasta sem índice (lixo)
        fs.renameSync(path.join(this.dir, h), path.join(this.dir, hp));
        c.itens[hp] = { ...it, chave: nova[0], ultimo_dia: nova[1].dia };
        delete c.itens[hp].sumiu_em;
        delete c.itens[h];
        comAnexos.add(nova[0]);
        mudou = true;
        this.log.info(`Anexos: «${it.titulo}» seguiu o evento recriado`);
        continue;
      }
      if (!it.sumiu_em) {
        it.sumiu_em = new Date(now).toISOString();
        mudou = true;
      } else if (now - Date.parse(it.sumiu_em) > ORFAO_DIAS * DAY) {
        delete c.itens[h];
        fs.rmSync(path.join(this.dir, h), { recursive: true, force: true });
        mudou = true;
        saiu++;
      }
    }
    if (mudou) this.gravar(c);
    if (saiu) this.log.info(`Anexos: ${saiu} ${saiu === 1 ? "item apagado fora do app saiu" : "itens apagados fora do app saíram"}`);
    return saiu;
  }

  /** Para o .zip do backup: anexos/indice.json e anexos/<hash>/<arquivo>. */
  paraZip() {
    const c = this.ler();
    const files = [];
    for (const [h, it] of Object.entries(c.itens)) {
      for (const a of it.arquivos) {
        try {
          files.push({ name: `anexos/${h}/${a.arquivo}`, data: fs.readFileSync(path.join(this.dir, h, a.arquivo)) });
        } catch {
          /* o arquivo sumiu: fica de fora */
        }
      }
    }
    return Object.keys(c.itens).length ? [{ name: "anexos/indice.json", data: JSON.stringify(c) }, ...files] : [];
  }

  /**
   * 1.222.0: a cópia de antes do Restaurar, do Importar e do Começar do zero (lib/store.js) leva os anexos: são os mesmos arquivos
   * do disco (um link; onde não dá, uma cópia), e saem quando ela sai de Versões anteriores. Nada aqui grava por cima de um arquivo.
   */
  copiarPara(pasta) {
    const c = this.ler();
    if (!Object.keys(c.itens).length) return;
    for (const [h, it] of Object.entries(c.itens)) {
      fs.mkdirSync(path.join(pasta, h), { recursive: true });
      for (const { arquivo } of it.arquivos) {
        const [daqui, la] = [this.dir, pasta].map((d) => path.join(d, h, arquivo));
        if (fs.existsSync(la) || !fs.existsSync(daqui)) continue;
        try {
          fs.linkSync(daqui, la);
        } catch {
          fs.copyFileSync(daqui, la);
        }
      }
    }
    fs.writeFileSync(path.join(pasta, "indice.json"), JSON.stringify(c), { mode: 0o600 });
  }

  /**
   * Os anexos de um backup, ou da cópia de antes, conferidos e gravados ao lado dos de agora, até o entrar. ler(nome): os bytes de
   * «indice.json» e de «<hash>/<arquivo>», ou nada. Sem o índice (um backup de antes da 1.193.0), os de agora ficam. Só entram os
   * arquivos do índice, com o tipo conferido pelos bytes.
   */
  preparar(ler) {
    this.largar();
    let c;
    try {
      c = JSON.parse(ler("indice.json").toString("utf8"));
    } catch {
      return;
    }
    if (!c || !c.itens || typeof c.itens !== "object") return;
    try {
      this._preparar(c, ler);
    } catch (err) {
      this.largar();
      this.log.warn(`Anexos: não consegui gravar os do backup: ${err.message}`);
      throw erro("no_space", "Não consegui guardar os anexos do backup. Confira se há espaço livre e tente de novo.");
    }
  }

  /** Os que o preparar deixou prontos no lugar dos de agora. Devolve quantos. */
  entrar() {
    if (!fs.existsSync(path.join(this.novos, "indice.json"))) return 0;
    fs.rmSync(this.dir, { recursive: true, force: true });
    fs.renameSync(this.novos, this.dir);
    return Object.values(this.contagens()).reduce((a, b) => a + b, 0);
  }

  largar() {
    fs.rmSync(this.novos, { recursive: true, force: true });
  }

  _preparar(c, ler) {
    const novo = { versao: 1, itens: {} };
    fs.mkdirSync(this.novos, { recursive: true });
    for (const [h, it] of Object.entries(c.itens)) {
      if (!HASH_RE.test(h) || !it || !CHAVE_RE.test(String(it.chave || "")) || hashDe(it.chave) !== h || !ROTULOS[it.tipo] || !Array.isArray(it.arquivos)) continue;
      const arquivos = [];
      for (const a of it.arquivos) {
        if (!a || !ID_RE.test(String(a.id)) || a.arquivo !== `${a.id}.${EXT[a.mime]}`) continue;
        const buf = ler(`${h}/${a.arquivo}`);
        if (!buf || buf.length > MAX_BYTES || tipoDoArquivo(buf) !== a.mime) continue;
        fs.mkdirSync(path.join(this.novos, h), { recursive: true });
        fs.writeFileSync(path.join(this.novos, h, a.arquivo), buf, { mode: 0o600 });
        arquivos.push({ id: a.id, arquivo: a.arquivo, nome: nomeLimpo(a.nome, a.mime), mime: a.mime, tamanho: buf.length, em: String(a.em || new Date().toISOString()), ...(a.rotulo && ROTULOS[it.tipo][a.rotulo] ? { rotulo: a.rotulo } : {}), ...(DIA_RE.test(a.dia || "") ? { dia: a.dia } : {}) });
      }
      // (o nome e o último dia: sem eles, a faxina tomaria por apagado o item que só envelheceu)
      if (arquivos.length) novo.itens[h] = { chave: it.chave, tipo: it.tipo, arquivos, ...(it.titulo ? { titulo: String(it.titulo).slice(0, 200) } : {}), ...(DIA_RE.test(it.ultimo_dia || "") ? { ultimo_dia: it.ultimo_dia } : {}) };
    }
    fs.writeFileSync(path.join(this.novos, "indice.json"), JSON.stringify(novo), { mode: 0o600 });
  }
}

// ------------------------------------------------------------------ Mandar ao Gemini Notebook (o CorrerIA manda)

/** O estado.json do CorrerIA (share/correria/notebook): {conectado, ultimo}; sem ele, desconectado. */
export function notebookEstado(shareDir) {
  try {
    const e = JSON.parse(fs.readFileSync(path.join(shareDir, "correria", "notebook", "estado.json"), "utf8"));
    return { conectado: e && e.conectado === true, ultimo: e && e.ultimo && typeof e.ultimo === "object" ? e.ultimo : {} };
  } catch {
    return { conectado: false, ultimo: {} };
  }
}

/** O slug de um anexo na pasta de entrada (o mesmo do estado.json: «cronologia/<slug>»). */
export const slugDe = (hash, id) => `${hash}-${id}`;

/** Deixa o arquivo na pasta de entrada daqui (share/cronologia/notebook/entrada), com o <slug>.json; o CorrerIA manda. */
export function deixarNoNotebook(shareDir, { hash, a, buf, titulo, agora = new Date() }) {
  const dir = path.join(shareDir, "cronologia", "notebook", "entrada");
  fs.mkdirSync(dir, { recursive: true });
  const slug = slugDe(hash, a.id);
  const ext = EXT[a.mime];
  fs.writeFileSync(path.join(dir, `${slug}.${ext}.tmp`), buf);
  fs.renameSync(path.join(dir, `${slug}.${ext}.tmp`), path.join(dir, `${slug}.${ext}`));
  fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify({ titulo: String(titulo || a.nome).slice(0, 200), app: "cronologia", pedido_em: agora.toISOString() }));
  return slug;
}
