// A Memória da IA: o que a casa pediu para a IA lembrar em toda conversa. Uma lista só, da casa, compartilhada por todos os
// apps da família: fica na pasta share do Home Assistant (share/familia/memoria_ia.json), e não dentro de um app. Cada app
// tem o cartão Memória da IA (Configurações › Integrações), que lê e escreve aqui, e põe as frases na frente das instruções
// da IA dele. Funciona com um app só instalado.
//
// Arquivo igual nos apps em Node (tools/iguais.py); nos apps em Python, memoria_ia.py faz o mesmo. Só módulos do Node.
//
// O arquivo: {versao: 1, gravado_em, lista: [{id, texto, em, app, quem?}]} (até 60 frases de 240 letras; só do dono).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const ARQUIVO = process.env.MEMORIA_IA_ARQ || "/share/familia/memoria_ia.json";
export const MAX_FRASES = 60;
export const MAX_LETRAS = 240;
export const TITULO = "O que a casa pediu para lembrar (preferências da casa; use quando tiver a ver com o que você está fazendo):";
const VALE_MS = 30 * 1000; // a lista lida fica guardada este tempo (outro app pode ter escrito)
const guardado = new Map(); // arquivo -> {em, lista}

/** O que dizer à pessoa. */
export class ErroMemoria extends Error {
  constructor(message) {
    super(message);
    this.code = "invalid_format";
  }
}

const pad = (n) => String(n).padStart(2, "0");
/** 2026-11-02T09:30:00-0300, como o memoria_ia.py. */
export function agoraIso(d = new Date()) {
  const o = -d.getTimezoneOffset();
  const s = o < 0 ? "-" : "+";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${s}${pad(Math.floor(Math.abs(o) / 60))}${pad(Math.abs(o) % 60)}`;
}

const um = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const novoId = () => crypto.randomBytes(4).toString("hex");

function limpa(lista) {
  const out = [];
  const vistos = new Set();
  for (const x of Array.isArray(lista) ? lista : []) {
    if (!x || typeof x !== "object" || Array.isArray(x)) continue;
    const texto = um(x.texto).slice(0, MAX_LETRAS);
    if (texto.length < 3 || vistos.has(texto.toLowerCase())) continue;
    vistos.add(texto.toLowerCase());
    const f = { id: String(x.id || novoId()).slice(0, 16), texto, em: String(x.em || "").slice(0, 40), app: String(x.app || "").slice(0, 30) };
    if (x.quem) f.quem = String(x.quem).slice(0, 60);
    out.push(f);
  }
  return out.slice(0, MAX_FRASES);
}

/** O arquivo: {lista} ou, quando ele existe e não abre (cortado, sem permissão, outro formato), {lista: [], erro}. */
function lerArquivo(arquivo) {
  let v;
  try {
    v = JSON.parse(fs.readFileSync(arquivo, "utf8"));
  } catch (e) {
    // sem o arquivo (ENOENT; ENOTDIR: uma pasta do caminho é um arquivo): lista vazia, e gravar pode
    return e.code === "ENOENT" || e.code === "ENOTDIR" ? { lista: [] } : { lista: [], erro: e.code || "arquivo estragado" };
  }
  if (!v || typeof v !== "object" || !Array.isArray(v.lista)) return { lista: [], erro: "arquivo estragado" };
  return { lista: limpa(v.lista) };
}

/** A lista de agora: [{id, texto, em, app, quem?}]. Sem o arquivo, ou com ele estragado, []. */
export function ler(arquivo = ARQUIVO, agora = Date.now(), fresco = false) {
  const g = guardado.get(arquivo);
  if (g && !fresco && agora - g.em >= 0 && agora - g.em < VALE_MS) return g.lista.map((x) => ({ ...x }));
  const { lista } = lerArquivo(arquivo);
  guardado.set(arquivo, { em: agora, lista });
  return lista.map((x) => ({ ...x }));
}

/** A lista para mudar e gravar: lida de novo (outro app pode ter escrito). O arquivo existe e não abre: recusa, e as
 *  frases que estão nele ficam (gravar a lista vazia mais a frase nova apagaria todas). */
function lerParaGravar(arquivo) {
  const { lista, erro } = lerArquivo(arquivo);
  if (erro) {
    console.error(`[memória da IA] não abri ${arquivo}: ${erro}`); // o motivo é do Registro, e não da tela
    throw new ErroMemoria("Não consegui ler a memória na pasta share. Nada mudou. Veja o motivo no Registro do app.");
  }
  guardado.set(arquivo, { em: Date.now(), lista });
  return lista.map((x) => ({ ...x }));
}

const ESPERA_MS = 3000; // quanto esperar pela mesma trava (o outro app parado no meio da gravação)
const VELHA_MS = 10000; // uma trava mais velha que isto ficou de um app que caiu
const LIMITE_MS = 30000; // e a espera toda, com vários apps gravando em fila
// A trava ocupada: existe (EEXIST) ou, no Windows, a que outro app acabou de tirar ainda está saindo (EPERM, EACCES, EBUSY)
const OCUPADA = new Set(["EEXIST", "EPERM", "EACCES", "EBUSY"]);
const dorme = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** A vez de gravar entre os apps: uma pasta ao lado do arquivo (criar a pasta é um passo só, também entre os apps que
 *  dividem a pasta share). Sem ela, dois apps gravando no mesmo instante liam a mesma lista e um apagava a frase do outro.
 *  Se a vez não vem (a pasta share não deixa criar, ou outro app demora), grava assim mesmo: melhor que não guardar.
 *  A espera de ESPERA_MS conta para a mesma trava: com vários apps gravando em fila, cada um põe e tira a sua, e quem espera
 *  recomeça a conta a cada trava nova (antes, passava dos 3 s na fila, gravava sem a vez e uma frase se perdia). */
function naVez(arquivo, fn) {
  const trava = `${arquivo}.trava`;
  const limite = Date.now() + LIMITE_MS;
  let fim = Date.now() + ESPERA_MS;
  let vista = "";
  let tenho = false;
  for (;;) {
    try {
      fs.mkdirSync(path.dirname(arquivo), { recursive: true });
      fs.mkdirSync(trava);
      tenho = true;
      break;
    } catch (e) {
      if (!e || !OCUPADA.has(e.code)) break;
      try {
        const st = fs.statSync(trava);
        if (Date.now() - st.mtimeMs > VELHA_MS) {
          fs.rmdirSync(trava);
          continue;
        }
        const esta = `${st.ino}:${st.mtimeMs}`; // outra trava: o app de antes gravou e soltou, e outro pegou a vez
        if (esta !== vista) {
          vista = esta;
          fim = Math.min(Date.now() + ESPERA_MS, limite);
        }
      } catch {
        /* sumiu agora, ou o caminho não é uma pasta: tenta de novo, até o prazo */
      }
    }
    if (Date.now() >= fim) break;
    dorme(10 + Math.floor(Math.random() * 20));
  }
  try {
    return fn();
  } finally {
    if (tenho) {
      try {
        fs.rmdirSync(trava);
      } catch {
        /* já saiu */
      }
    }
  }
}

function gravar(arquivo, lista) {
  const tmp = `${arquivo}.${process.pid}.${novoId()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify({ versao: 1, gravado_em: agoraIso(), lista }), { mode: 0o600 });
    fs.chmodSync(tmp, 0o600);
    fs.renameSync(tmp, arquivo);
  } catch (e) {
    console.error(`[memória da IA] não gravei ${arquivo}: ${e.code || e.message}`);
    throw new ErroMemoria("Não consegui gravar a memória na pasta share. Veja o motivo no Registro do app.");
  }
  guardado.set(arquivo, { em: Date.now(), lista });
}

/** Guarda uma frase (a mesma não entra duas vezes). Devolve a lista. ErroMemoria diz o que vale. */
export function lembrar(texto, app, quem = "", arquivo = ARQUIVO) {
  const t = um(texto).slice(0, MAX_LETRAS);
  if (t.length < 3) throw new ErroMemoria("Escreva o que é para lembrar.");
  return naVez(arquivo, () => {
    const lista = lerParaGravar(arquivo);
    if (lista.some((x) => x.texto.toLowerCase() === t.toLowerCase())) return lista;
    if (lista.length >= MAX_FRASES) throw new ErroMemoria(`A memória já tem ${MAX_FRASES} frases. Apague alguma.`);
    const f = { id: novoId(), texto: t, em: agoraIso(), app: String(app || "") };
    if (quem) f.quem = String(quem).slice(0, 60);
    lista.push(f);
    gravar(arquivo, lista);
    return lista;
  });
}

/** Tira uma frase pelo id. Devolve a lista. */
export function esquecer(id, arquivo = ARQUIVO) {
  return naVez(arquivo, () => {
    const lista = lerParaGravar(arquivo);
    const fica = lista.filter((x) => x.id !== String(id || ""));
    if (fica.length !== lista.length) gravar(arquivo, fica);
    return fica;
  });
}

/** O bloco que vai na frente das instruções da IA ("" sem nada na memória). */
export function memoriaTexto(arquivo = ARQUIVO, agora = Date.now()) {
  const lista = ler(arquivo, agora);
  return lista.length ? `${TITULO}\n${lista.map((x) => `- ${x.texto}`).join("\n")}` : "";
}

/** O que a tela mostra: {lista, max}. */
export const estado = (arquivo = ARQUIVO) => ({ lista: ler(arquivo, Date.now(), true), max: MAX_FRASES });

/** Os comandos da tela (get, add {texto}, del {frase: o id dela}) -> {lista, max}. O id da mensagem é do WebSocket. */
export function comando(acao, msg, app, quem = "", arquivo = ARQUIVO) {
  if (acao === "add") lembrar(msg && msg.texto, app, quem, arquivo);
  else if (acao === "del") esquecer(msg && msg.frase, arquivo);
  return estado(arquivo);
}
