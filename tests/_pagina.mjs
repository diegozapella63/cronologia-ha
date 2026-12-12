// Uma página de mentira, sem navegador (não é um arquivo de teste: o runner só pega *.test.mjs), igual nos três apps em
// Lit, para os arquivos da tela que mexem no DOM de verdade (teclas.js, dobrartudo.js, abanova.js, campovalor.js,
// teclado.js, guarda.js): elementos com atributos, classes, filhos e texto; o Shadow DOM (o host, o activeElement de
// cada raiz); o foco (focus, blur, focusin e focusout); eventos que descem e sobem (a captura e a borbulha, o
// composedPath, o preventDefault e o stopPropagation); os seletores CSS que esses arquivos usam (a tag, #id, .classe,
// [atributo], [atributo="valor"], :not(), :scope e os combinadores « », «>», «+» e «~», com vírgula); um HTML curto que
// vira elementos; o MutationObserver; o requestAnimationFrame; o getComputedStyle.
//
//   const p = novaPagina();             põe window, document, Node, Element, getComputedStyle… no globalThis
//   p.html(`<div class="sheet">…</div>`, onde)   cria os elementos dentro de onde (o body, se não vier) e devolve o 1º
//   p.tecla("Tab", { shiftKey: true })  o keydown no elemento com o foco (devolve o evento: defaultPrevented…)
//   p.quadros()                         roda o que o requestAnimationFrame recebeu
//   p.ativo()                           o elemento com o foco, também dentro do Shadow DOM
//
// Visível (getClientRects): na página, sem hidden nele nem em volta, sem style="display: none". A posição na tela: o
// atributo pos="x y largura altura" (sem ele, 0 0 100 40).
//
// O que roda o arquivo da tela pelo import (e não pelo vm, que a cobertura do Node não conta): ponha a página antes do
// import, porque o arquivo procura o window quando carrega.

const NATIVOS = new Set(["button", "input", "select", "textarea"]);
const VAZIOS = new Set(["input", "br", "img", "hr", "meta", "link", "source", "col", "wbr"]);
let atual = null; // a página de agora: o document, o window, os observadores e os quadros

// ------------------------------------------------------------------ os seletores

const cache = new Map();
function dividir(s) {
  const out = [];
  let nivel = 0, aspas = null, ini = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (aspas) {
      if (c === aspas) aspas = null;
    } else if (c === '"' || c === "'") aspas = c;
    else if (c === "(" || c === "[") nivel++;
    else if (c === ")" || c === "]") nivel--;
    else if (c === "," && !nivel) {
      out.push(s.slice(ini, i));
      ini = i + 1;
    }
  }
  out.push(s.slice(ini));
  return out.map((x) => x.trim()).filter(Boolean);
}
function lerComposto(s, i) {
  const comp = { tag: null, id: null, classes: [], attrs: [], pseudos: [] };
  const nome = () => {
    const m = /^[\w-]+/.exec(s.slice(i));
    if (!m) throw new Error(`seletor que a página de mentira não entende: ${s}`);
    i += m[0].length;
    return m[0];
  };
  while (i < s.length) {
    const c = s[i];
    if (c === "*") i++;
    else if (/[\w-]/.test(c)) comp.tag = nome().toLowerCase();
    else if (c === "#") (i++, (comp.id = nome()));
    else if (c === ".") (i++, comp.classes.push(nome()));
    else if (c === "[") {
      const fim = s.indexOf("]", i);
      const m = /^\s*([\w:-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+)))?\s*$/.exec(s.slice(i + 1, fim));
      if (!m) throw new Error(`atributo que a página de mentira não entende: ${s}`);
      comp.attrs.push({ nome: m[1].toLowerCase(), op: m[2] || null, valor: m[3] ?? m[4] ?? m[5] ?? null });
      i = fim + 1;
    } else if (c === ":") {
      i++;
      const p = nome();
      let arg = null;
      if (s[i] === "(") {
        let nivel = 0, j = i;
        for (; j < s.length; j++) if (s[j] === "(") nivel++; else if (s[j] === ")" && !--nivel) break;
        arg = s.slice(i + 1, j);
        i = j + 1;
      }
      if (!["not", "is", "has", "scope", "checked", "disabled"].includes(p)) throw new Error(`:${p} a página de mentira não entende`);
      // :has(> .filho) e :has(.neto): cada parte, só os filhos ou todos os de dentro
      const lista = arg == null ? null : p === "has" ? dividir(arg).map((x) => ({ filho: x[0] === ">", l: compilar(x.replace(/^>\s*/, "")) })) : compilar(arg);
      comp.pseudos.push({ p, lista });
    } else break;
  }
  return [comp, i];
}
function lerComplexo(s) {
  const passos = [];
  let i = 0, comb = null;
  while (i < s.length) {
    let espaco = false;
    while (i < s.length && /\s/.test(s[i])) (i++, (espaco = true));
    if (i >= s.length) break;
    if (">+~".includes(s[i])) {
      comb = s[i++];
      continue;
    }
    if (espaco && !comb) comb = " ";
    const [comp, fim] = lerComposto(s, i);
    passos.push({ comb: passos.length ? comb || " " : null, comp });
    comb = null;
    i = fim;
  }
  return passos;
}
function compilar(sel) {
  if (!cache.has(sel)) cache.set(sel, dividir(sel).map(lerComplexo));
  return cache.get(sel);
}
function casaAttr(el, { nome, op, valor }) {
  const v = el.getAttribute(nome);
  if (v == null) return false;
  if (!op) return true;
  if (op === "=") return v === valor;
  if (op === "~=") return v.split(/\s+/).includes(valor);
  if (op === "^=") return v.startsWith(valor);
  if (op === "$=") return v.endsWith(valor);
  if (op === "*=") return v.includes(valor);
  return v === valor || v.startsWith(valor + "-"); // |=
}
function casaComposto(el, c, escopo) {
  if (c.tag && el.localName !== c.tag) return false;
  if (c.id && el.id !== c.id) return false;
  for (const k of c.classes) if (!el.classList.contains(k)) return false;
  for (const a of c.attrs) if (!casaAttr(el, a)) return false;
  for (const { p, lista } of c.pseudos) {
    if (p === "not" && casaLista(el, lista, escopo)) return false;
    if (p === "is" && !casaLista(el, lista, escopo)) return false;
    if (p === "scope" && el !== escopo) return false;
    if (p === "has" && !lista.some(({ filho, l }) => (filho ? el.children : el._todos).some((c) => casaLista(c, l, c)))) return false;
    if (p === "checked" && !el.checked) return false;
    if (p === "disabled" && !el.disabled) return false;
  }
  return true;
}
function casaDe(el, passos, k, escopo) {
  if (!casaComposto(el, passos[k].comp, escopo)) return false;
  if (k === 0) return true;
  const comb = passos[k].comb;
  if (comb === ">") return !!el.parentElement && casaDe(el.parentElement, passos, k - 1, escopo);
  if (comb === "+") return !!el.previousElementSibling && casaDe(el.previousElementSibling, passos, k - 1, escopo);
  const prox = comb === "~" ? (n) => n.previousElementSibling : (n) => n.parentElement;
  for (let n = prox(el); n; n = prox(n)) if (casaDe(n, passos, k - 1, escopo)) return true;
  return false;
}
const casaLista = (el, lista, escopo) => lista.some((passos) => casaDe(el, passos, passos.length - 1, escopo));

// ------------------------------------------------------------------ os eventos

class Evento {
  constructor(type, init = {}) {
    Object.assign(this, { bubbles: false, cancelable: true, composed: false, detail: null }, init);
    this.type = type;
    this.defaultPrevented = false;
    this._parou = false;
    this._parouJa = false;
    this._caminho = [];
  }
  preventDefault() {
    if (this.cancelable) this.defaultPrevented = true;
  }
  stopPropagation() {
    this._parou = true;
  }
  stopImmediatePropagation() {
    this._parou = this._parouJa = true;
  }
  composedPath() {
    return this._caminho;
  }
}
class CustomEvento extends Evento {}

class Alvo {
  constructor() {
    this._ouvintes = [];
  }
  addEventListener(tipo, fn, op) {
    const captura = op === true || !!(op && op.capture);
    if (!this._ouvintes.some((o) => o.tipo === tipo && o.fn === fn && o.captura === captura)) this._ouvintes.push({ tipo, fn, captura });
  }
  removeEventListener(tipo, fn, op) {
    const captura = op === true || !!(op && op.capture);
    this._ouvintes = this._ouvintes.filter((o) => !(o.tipo === tipo && o.fn === fn && o.captura === captura));
  }
  /** O caminho até a janela: os pais e, num evento composed, o host de cada Shadow DOM. */
  dispatchEvent(ev) {
    const caminho = [];
    for (let n = this; n; ) {
      caminho.push(n);
      if (n.parentNode) n = n.parentNode;
      else if (n.host) n = ev.composed ? n.host : null;
      else if (n.nodeType === 9 && atual && n === atual.doc) n = atual.win;
      else n = null;
    }
    ev.target = this;
    ev._caminho = caminho;
    const chamar = (no, captura) => {
      ev.currentTarget = no;
      for (const o of [...no._ouvintes]) {
        if (o.tipo !== ev.type || (captura !== null && o.captura !== captura)) continue;
        o.fn.call(no, ev);
        if (ev._parouJa) return;
      }
    };
    for (let i = caminho.length - 1; i > 0 && !ev._parou; i--) chamar(caminho[i], true);
    if (!ev._parou) chamar(caminho[0], null);
    for (let i = 1; i < caminho.length && ev.bubbles && !ev._parou; i++) chamar(caminho[i], false);
    ev.currentTarget = null;
    return !ev.defaultPrevented;
  }
}

// ------------------------------------------------------------------ os nós

class No extends Alvo {
  static ELEMENT_NODE = 1;
  static TEXT_NODE = 3;
  static DOCUMENT_POSITION_DISCONNECTED = 1;
  static DOCUMENT_POSITION_PRECEDING = 2;
  static DOCUMENT_POSITION_FOLLOWING = 4;
  static DOCUMENT_POSITION_CONTAINS = 8;
  static DOCUMENT_POSITION_CONTAINED_BY = 16;
  constructor(nodeType) {
    super();
    this.nodeType = nodeType;
    this.parentNode = null;
    this.childNodes = [];
  }
  get parentElement() {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }
  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }
  get firstChild() {
    return this.childNodes[0] || null;
  }
  get nextSibling() {
    const irmaos = this.parentNode ? this.parentNode.childNodes : [];
    return irmaos[irmaos.indexOf(this) + 1] || null;
  }
  get firstElementChild() {
    return this.children[0] || null;
  }
  get textContent() {
    return this.childNodes.map((n) => n.textContent).join("");
  }
  set textContent(t) {
    for (const n of [...this.childNodes]) this.removeChild(n);
    if (t !== "" && t != null) this.appendChild(new Texto(t));
  }
  getRootNode() {
    let n = this;
    while (n.parentNode) n = n.parentNode;
    return n;
  }
  get isConnected() {
    for (let n = this; n; ) {
      const r = n.getRootNode();
      if (r.nodeType === 9) return true;
      n = r.host || null;
    }
    return false;
  }
  contains(o) {
    for (let n = o; n; n = n.parentNode) if (n === this) return true;
    return false;
  }
  insertBefore(n, ref) {
    if (n.parentNode) n.parentNode.removeChild(n);
    const i = ref ? this.childNodes.indexOf(ref) : -1;
    if (i < 0) this.childNodes.push(n);
    else this.childNodes.splice(i, 0, n);
    n.parentNode = this;
    mudou(this, "childList");
    return n;
  }
  appendChild(n) {
    return this.insertBefore(n, null);
  }
  removeChild(n) {
    const i = this.childNodes.indexOf(n);
    if (i >= 0) {
      this.childNodes.splice(i, 1);
      n.parentNode = null;
      mudou(this, "childList");
    }
    return n;
  }
  append(...ns) {
    for (const n of ns) this.appendChild(typeof n === "string" ? new Texto(n) : n);
  }
  prepend(...ns) {
    const ref = this.childNodes[0] || null;
    for (const n of ns) this.insertBefore(typeof n === "string" ? new Texto(n) : n, ref);
  }
  /** Os elementos de dentro, na ordem da página (sem entrar num Shadow DOM). */
  get _todos() {
    const out = [];
    const ir = (n) => {
      for (const c of n.childNodes)
        if (c.nodeType === 1) {
          out.push(c);
          ir(c);
        }
    };
    ir(this);
    return out;
  }
  querySelectorAll(sel) {
    const l = compilar(sel);
    return this._todos.filter((el) => casaLista(el, l, this));
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }
  compareDocumentPosition(o) {
    if (o === this) return 0;
    const r = this.getRootNode();
    if (o.getRootNode() !== r) return No.DOCUMENT_POSITION_DISCONNECTED;
    if (this.contains(o)) return No.DOCUMENT_POSITION_CONTAINED_BY | No.DOCUMENT_POSITION_FOLLOWING;
    if (o.contains(this)) return No.DOCUMENT_POSITION_CONTAINS | No.DOCUMENT_POSITION_PRECEDING;
    const ordem = r._todos;
    return ordem.indexOf(o) > ordem.indexOf(this) ? No.DOCUMENT_POSITION_FOLLOWING : No.DOCUMENT_POSITION_PRECEDING;
  }
}

class Texto extends No {
  constructor(t) {
    super(3);
    this.data = String(t);
  }
  get textContent() {
    return this.data;
  }
  set textContent(t) {
    this.data = String(t);
  }
}

// background-color vira backgroundColor; uma propriedade própria (--pn-c1) fica como é
const camel = (k) => (k.trim().startsWith("--") ? k.trim() : k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
function lerEstilo(s) {
  const st = {};
  for (const d of String(s || "").split(";")) {
    const i = d.indexOf(":");
    if (i > 0) st[camel(d.slice(0, i))] = d.slice(i + 1).trim();
  }
  st.setProperty = (k, v) => (st[camel(k)] = v);
  st.getPropertyValue = (k) => st[camel(k)] || "";
  st.removeProperty = (k) => delete st[camel(k)];
  return st;
}

class Elemento extends No {
  constructor(tag) {
    super(1);
    this.localName = String(tag).toLowerCase();
    this._attrs = new Map();
    this.shadowRoot = null;
    this._estilo = null;
  }
  get tagName() {
    return this.localName.toUpperCase();
  }
  getAttribute(k) {
    k = k.toLowerCase();
    return this._attrs.has(k) ? this._attrs.get(k) : null;
  }
  setAttribute(k, v) {
    k = k.toLowerCase();
    this._attrs.set(k, String(v));
    if (k === "style") this._estilo = null;
    mudou(this, "attributes", k);
  }
  hasAttribute(k) {
    return this._attrs.has(k.toLowerCase());
  }
  removeAttribute(k) {
    k = k.toLowerCase();
    if (this._attrs.delete(k)) mudou(this, "attributes", k);
  }
  toggleAttribute(k, on = !this.hasAttribute(k)) {
    if (on) this.setAttribute(k, "");
    else this.removeAttribute(k);
    return on;
  }
  get id() {
    return this.getAttribute("id") || "";
  }
  set id(v) {
    this.setAttribute("id", v);
  }
  get className() {
    return this.getAttribute("class") || "";
  }
  set className(v) {
    this.setAttribute("class", v);
  }
  get classList() {
    const ler = () => this.className.split(/\s+/).filter(Boolean);
    const gravar = (l) => this.setAttribute("class", l.join(" "));
    return {
      contains: (c) => ler().includes(c),
      add: (...cs) => gravar([...new Set([...ler(), ...cs])]),
      remove: (...cs) => gravar(ler().filter((x) => !cs.includes(x))),
      toggle: (c, on = !ler().includes(c)) => (gravar(on ? [...new Set([...ler(), c])] : ler().filter((x) => x !== c)), on),
    };
  }
  get style() {
    return (this._estilo ||= lerEstilo(this.getAttribute("style")));
  }
  get hidden() {
    return this.hasAttribute("hidden");
  }
  set hidden(v) {
    this.toggleAttribute("hidden", !!v);
  }
  get disabled() {
    return this.hasAttribute("disabled");
  }
  set disabled(v) {
    this.toggleAttribute("disabled", !!v);
  }
  get readOnly() {
    return this.hasAttribute("readonly");
  }
  get name() {
    return this.getAttribute("name") || "";
  }
  get form() {
    return this.localName === "form" ? null : this.closest("form");
  }
  get title() {
    return this.getAttribute("title") || "";
  }
  set title(v) {
    this.setAttribute("title", v);
  }
  get type() {
    return (this.getAttribute("type") || (this.localName === "button" ? "submit" : this.localName === "input" ? "text" : "")).toLowerCase();
  }
  set type(v) {
    this.setAttribute("type", v);
  }
  get htmlFor() {
    return this.getAttribute("for") || "";
  }
  get value() {
    if (this._valor != null) return this._valor;
    return this.localName === "textarea" ? this.textContent : this.getAttribute("value") || "";
  }
  set value(v) {
    this._valor = String(v);
  }
  get checked() {
    return this._marcado != null ? this._marcado : this.hasAttribute("checked");
  }
  set checked(v) {
    this._marcado = !!v;
  }
  get selectedOptions() {
    const ops = this.querySelectorAll("option");
    const sel = ops.filter((o) => o.hasAttribute("selected"));
    return sel.length ? sel : ops.slice(0, 1);
  }
  get isContentEditable() {
    const c = this.closest("[contenteditable]");
    return !!c && c.getAttribute("contenteditable") !== "false";
  }
  get tabIndex() {
    const t = this.getAttribute("tabindex");
    if (t != null && /^\s*-?\d+\s*$/.test(t)) return parseInt(t, 10);
    return NATIVOS.has(this.localName) || (this.localName === "a" && this.hasAttribute("href")) ? 0 : -1;
  }
  set tabIndex(v) {
    this.setAttribute("tabindex", String(v));
  }
  get innerHTML() {
    return this.textContent;
  }
  set innerHTML(h) {
    for (const n of [...this.childNodes]) this.removeChild(n);
    montar(String(h), this);
  }
  get previousElementSibling() {
    const p = this.parentNode;
    if (!p) return null;
    const irmaos = p.children;
    return irmaos[irmaos.indexOf(this) - 1] || null;
  }
  get nextElementSibling() {
    const p = this.parentNode;
    if (!p) return null;
    const irmaos = p.children;
    return irmaos[irmaos.indexOf(this) + 1] || null;
  }
  after(...ns) {
    const p = this.parentNode;
    const ref = p.childNodes[p.childNodes.indexOf(this) + 1] || null;
    for (const n of ns) p.insertBefore(typeof n === "string" ? new Texto(n) : n, ref);
  }
  before(...ns) {
    for (const n of ns) this.parentNode.insertBefore(typeof n === "string" ? new Texto(n) : n, this);
  }
  remove() {
    if (this.parentNode) this.parentNode.removeChild(this);
  }
  matches(sel) {
    return casaLista(this, compilar(sel), this);
  }
  closest(sel) {
    const l = compilar(sel);
    for (let n = this; n && n.nodeType === 1; n = n.parentNode) if (casaLista(n, l, n)) return n;
    return null;
  }
  attachShadow() {
    this.shadowRoot = new Raiz(this);
    return this.shadowRoot;
  }
  getBoundingClientRect() {
    const [left, top, width, height] = (this.getAttribute("pos") || "0 0 100 40").trim().split(/\s+/).map(Number);
    return { left, top, width, height, x: left, y: top, right: left + width, bottom: top + height };
  }
  getClientRects() {
    if (!this.isConnected) return [];
    for (let n = this; n; n = n.parentNode || n.host) if (n.nodeType === 1 && (n.hidden || n.style.display === "none")) return [];
    return [this.getBoundingClientRect()];
  }
  /** O foco: só no que pode ter (um campo, um botão, um link, um tabindex), como no navegador. */
  focus() {
    if (!atual) return;
    const pode = (NATIVOS.has(this.localName) && !this.disabled) || (this.localName === "a" && this.hasAttribute("href")) || this.hasAttribute("tabindex") || this.isContentEditable;
    if (!pode || atual.doc._foco === this) return;
    const antes = atual.doc._foco;
    atual.doc._foco = this;
    this.focos = (this.focos || 0) + 1;
    if (antes) antes.dispatchEvent(new Evento("focusout", { bubbles: true, composed: true, relatedTarget: this }));
    this.dispatchEvent(new Evento("focusin", { bubbles: true, composed: true, relatedTarget: antes }));
  }
  blur() {
    if (!atual || atual.doc._foco !== this) return;
    atual.doc._foco = null;
    this.dispatchEvent(new Evento("focusout", { bubbles: true, composed: true }));
  }
  click() {
    if (this.disabled) return;
    this.dispatchEvent(new Evento("click", { bubbles: true, composed: true, button: 0 }));
  }
  scrollIntoView(o) {
    this.rolou = o === undefined ? true : o;
  }
  /** A rolagem de dentro (scrollTo e scrollBy, com números ou {left, top}). */
  scrollTo(a, b) {
    const o = a && typeof a === "object" ? a : { left: a, top: b };
    if (o.left != null) this.scrollLeft = o.left;
    if (o.top != null) this.scrollTop = o.top;
  }
  scrollBy(a, b) {
    const o = a && typeof a === "object" ? a : { left: a, top: b };
    this.scrollTo({ left: (this.scrollLeft || 0) + (o.left || 0), top: (this.scrollTop || 0) + (o.top || 0) });
  }
}

/** O elemento com o foco visto de uma raiz: o host do Shadow DOM, na raiz de fora. */
function visto(foco, raiz) {
  for (let n = foco; n; ) {
    const r = n.getRootNode();
    if (r === raiz) return n;
    n = r.host || null;
  }
  return null;
}

class Raiz extends No {
  constructor(host) {
    super(11);
    this.host = host;
  }
  get activeElement() {
    return atual ? visto(atual.doc._foco, this) : null;
  }
}

class Documento extends No {
  constructor() {
    super(9);
    this._foco = null;
    this.documentElement = this.appendChild(new Elemento("html"));
    this.head = this.documentElement.appendChild(new Elemento("head"));
    this.body = this.documentElement.appendChild(new Elemento("body"));
  }
  get activeElement() {
    return visto(this._foco, this) || this.body;
  }
  get scrollingElement() {
    return this.documentElement;
  }
  createElement(tag) {
    return new Elemento(tag);
  }
  createTextNode(t) {
    return new Texto(t);
  }
  getElementById(id) {
    return this._todos.find((e) => e.id === id) || null;
  }
  // o que o Lit procura quando carrega
  createTreeWalker() {
    return {};
  }
  createComment(t = "") {
    return new Texto(t);
  }
  importNode(n) {
    return n;
  }
}

// ------------------------------------------------------------------ o HTML curto

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decodificar = (s) => s.replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
function montar(h, pai) {
  const re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  let aqui = pai;
  let m;
  while ((m = re.exec(h))) {
    if (m[1]) {
      for (let n = aqui; n && n !== pai; n = n.parentNode)
        if (n.localName === m[1].toLowerCase()) {
          aqui = n.parentNode;
          break;
        }
    } else if (m[2]) {
      const el = new Elemento(m[2]);
      for (const a of m[3].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) el._attrs.set(a[1].toLowerCase(), decodificar(a[2] ?? a[3] ?? a[4] ?? ""));
      aqui.appendChild(el);
      if (!m[4] && !VAZIOS.has(el.localName)) aqui = el;
    } else if (m[5]) aqui.appendChild(new Texto(decodificar(m[5])));
  }
}

// ------------------------------------------------------------------ o MutationObserver

class Observador {
  constructor(fn) {
    this.fn = fn;
    this.alvos = [];
    this.fila = [];
  }
  observe(alvo, op = {}) {
    this.alvos.push({ alvo, op });
    if (atual) atual.observadores.add(this);
  }
  disconnect() {
    this.alvos = [];
  }
  takeRecords() {
    return this.fila.splice(0);
  }
}
function mudou(no, tipo, attr) {
  if (!atual) return;
  for (const ob of atual.observadores)
    for (const { alvo, op } of ob.alvos) {
      if (!(alvo === no || (op.subtree && alvo.contains(no)))) continue;
      if (tipo === "childList" && !op.childList) continue;
      if (tipo === "attributes" && (!(op.attributes || op.attributeFilter) || (op.attributeFilter && !op.attributeFilter.includes(attr)))) continue;
      ob.fila.push({ type: tipo, target: no, attributeName: attr || null });
      if (!ob.agendado) {
        ob.agendado = true;
        queueMicrotask(() => {
          ob.agendado = false;
          const r = ob.fila.splice(0);
          if (r.length && ob.alvos.length) ob.fn(r, ob);
        });
      }
      break;
    }
}

// ------------------------------------------------------------------ a janela

class Janela extends Alvo {
  constructor(doc, midias) {
    super();
    this.document = doc;
    this.midias = midias; // as consultas do matchMedia que valem (o computador: "(hover: hover) and (pointer: fine)")
    this.innerWidth = 1280;
    this.innerHeight = 800;
    this.scrollY = 0;
    this.parent = this;
    this.top = this;
    this.location = { origin: "http://localhost:8099", pathname: "/", href: "http://localhost:8099/" };
    this.abertas = [];
    this.HTMLElement = Elemento;
    this.history = { state: null, avancos: 0, voltas: 0, forward: () => this.history.avancos++, back: () => this.history.voltas++, pushState() {}, replaceState() {} };
  }
  matchMedia(q) {
    return { matches: this.midias.includes(q), media: q, addEventListener() {}, removeEventListener() {} };
  }
  open(...args) {
    this.abertas.push(args);
    return null;
  }
  scrollTo(x, y) {
    this.scrollY = y;
  }
  setTimeout(fn, ms) {
    return setTimeout(fn, ms);
  }
}

/** O estilo calculado: o visibility vem de fora para dentro; o fundo e o display, do style do próprio elemento. */
function estiloDe(el) {
  let visibility = "visible";
  for (let n = el; n; n = n.parentNode || n.host)
    if (n.nodeType === 1 && n.style.visibility) {
      visibility = n.style.visibility;
      break;
    }
  return { visibility, display: el.style.display || "block", backgroundColor: el.style.backgroundColor || "rgba(0, 0, 0, 0)", overflowY: el.style.overflowY || "visible", getPropertyValue: (k) => el.style.getPropertyValue(k) };
}

export { Elemento, Evento, No, Raiz };

/**
 * Uma página nova no globalThis (o window, o document e os nomes que os arquivos da tela usam), no lugar da de antes.
 * computador: true põe o mouse ("(hover: hover) and (pointer: fine)"); celular: true, o dedo
 * ("(hover: none) and (pointer: coarse)").
 */
export function novaPagina({ computador = true, celular = false } = {}) {
  const doc = new Documento();
  const midias = [];
  if (computador && !celular) midias.push("(hover: hover) and (pointer: fine)");
  if (celular) midias.push("(hover: none) and (pointer: coarse)");
  const win = new Janela(doc, midias);
  const fila = [];
  atual = { doc, win, observadores: new Set() };
  Object.assign(globalThis, {
    window: win,
    document: doc,
    history: win.history,
    Node: No,
    Element: Elemento,
    HTMLElement: Elemento,
    CustomEvent: CustomEvento,
    MutationObserver: Observador,
    getComputedStyle: estiloDe,
    matchMedia: (q) => win.matchMedia(q),
    requestAnimationFrame: (fn) => fila.push(fn),
  });
  globalThis.customElements ??= { define() {}, get() {} };
  const p = {
    doc,
    win,
    /** Os elementos do HTML dentro de onde (o body, se não vier); devolve o primeiro. */
    html(h, onde = doc.body) {
      const antes = onde.children.length;
      montar(h, onde);
      return onde.children[antes] || null;
    },
    /** O elemento com o foco, também dentro do Shadow DOM. */
    ativo: () => doc._foco || doc.body,
    /** O keydown no elemento com o foco, como o navegador manda (sobe até a janela). */
    tecla(key, mods = {}) {
      const ev = new Evento("keydown", { bubbles: true, composed: true, key, ...mods });
      (doc._foco || doc.body).dispatchEvent(ev);
      return ev;
    },
    /** Um evento de ponteiro (pointerdown, pointerover…) num elemento. */
    ponteiro(tipo, el, mods = {}) {
      const ev = new Evento(tipo, { bubbles: true, composed: true, pointerType: "mouse", button: 0, ...mods });
      el.dispatchEvent(ev);
      return ev;
    },
    /** Um evento qualquer num elemento (o auxclick, o mousedown…). */
    evento(tipo, el, mods = {}) {
      const ev = new Evento(tipo, { bubbles: true, composed: true, ...mods });
      el.dispatchEvent(ev);
      return ev;
    },
    /** Roda o que o requestAnimationFrame recebeu (e o que ele pedir de novo, até 10 vezes). */
    quadros() {
      for (let i = 0; i < 10 && fila.length; i++) fila.splice(0).forEach((fn) => fn(0));
    },
  };
  return p;
}

// ------------------------------------------------------------------ um modelo do Lit (o html``) sem desenhar

/**
 * {html, fns}: o modelo como texto, como o navegador o teria: cada @evento=${fn} vira data-on-evento="n" (fns[n]); o
 * .prop=${v} vira prop="v"; o ?bool=${v}, bool (só quando vale); um atributo sem aspas ganha as aspas; os ícones (o
 * unsafeSVG) e o nothing, nada.
 */
export function desenhar(view) {
  const fns = [];
  const aspas = (v) => String(v ?? "").replace(/"/g, "&quot;");
  const ir = (x) => {
    if (x == null || typeof x === "boolean" || typeof x === "symbol" || typeof x === "function") return "";
    if (Array.isArray(x)) return x.map(ir).join("");
    if (typeof x !== "object") return String(x);
    if (!("strings" in x && "values" in x)) return "";
    let s = "";
    const strings = [...x.strings];
    strings.forEach((str, i) => {
      s += str;
      if (i >= x.values.length) return;
      const v = x.values[i];
      if (s.lastIndexOf("<") <= s.lastIndexOf(">")) return void (s += ir(v)); // entre as marcas: o conteúdo
      const b = /([@.?])([\w-]+)=(["']?)$/.exec(s);
      if (b) {
        s = s.slice(0, b.index);
        if (b[3] && strings[i + 1].startsWith(b[3])) strings[i + 1] = strings[i + 1].slice(1);
        if (b[1] === "@") {
          fns.push(v);
          s += `data-on-${b[2]}="${fns.length - 1}"`;
        } else if (b[1] === ".") s += `${b[2]}="${aspas(v)}"`;
        else if (v) s += b[2];
      } else s += s.endsWith("=") ? `"${aspas(typeof v === "object" ? "" : v)}"` : aspas(typeof v === "object" ? "" : v);
    });
    return s;
  };
  return { html: ir(view), fns };
}

/** O que a pessoa lê num modelo do Lit: sem as marcas, um espaço entre as palavras. */
export const textoDe = (view) => desenhar(view).html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/**
 * Os elementos de um modelo do Lit que respondem a um evento: [{tag, classe, aria, texto, fn, on}] (o texto até o fim do
 * elemento; on: todos os eventos dele).
 */
export function botoesDe(view, evento = "click") {
  const { html, fns } = desenhar(view);
  const out = [];
  for (const m of html.matchAll(/<([\w-]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    const on = {};
    for (const h of m[2].matchAll(/data-on-([\w-]+)="(\d+)"/g)) on[h[1]] = fns[+h[2]];
    if (!on[evento]) continue;
    const fim = html.indexOf(`</${m[1]}>`, m.index + m[0].length);
    const dentro = fim > 0 ? html.slice(m.index + m[0].length, fim) : "";
    const attr = (k) => (new RegExp(`(?:^|\\s)${k}="([^"]*)"`).exec(m[2]) || [])[1] || "";
    out.push({ tag: m[1], classe: attr("class"), aria: attr("aria-label"), texto: dentro.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(), fn: on[evento], on });
  }
  return out;
}
