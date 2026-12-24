// Conversa: the chat with the AI beside the microphone (ResolvIA, CronologIA and MemorIA keep the same copy
// of this file). Each app gives the messages, what the AI proposes to do (cards with a button: nothing
// is done without a tap) and what happens on each button.
//
// messages: [{role: "user"|"ia", text, actions?: [{label, icon, state: "todo"|"doing"|"done"|"failed", note?}]}]
//
// Perguntas prontas: the questions of the app (examples) until the person edits them (Editar perguntas, kept on the
// device in <app>-perguntas; there, a tap on a question changes it, and Perguntas prontas and Mais perguntas close by the title, in
// <app>-perguntas-fechadas); with an empty chat they are there, and the sparkles button by the box shows them at any
// moment. The state of the panel is here (one chat per page); onRedraw draws the chat again.
//
// The clip (with onAttach): Tirar foto, Escolher fotos and Escolher arquivo; the files chosen (files: [{nome, pdf,
// url}], from chatFiles) go with the next message (onSend) and their names stay in it (anexos). The round button on
// the right is the microphone with the box empty and Enviar with text or a file, as in WhatsApp. Listening, it is the
// check (send what was said) and the clip gives way to Cancelar (onMicCancel: the microphone stops, nothing is sent).
// With a file and the box empty, the microphone stays beside Enviar: what was said goes with the files. Under the files,
// Adicionar mais opens again the way the last ones came (the camera, the photos or a file), up to CHAT_MAX_FILES.

const UI = { quick: false, editing: null, menu: false, fonte: "" };
// a Conversa abre sempre no chat: as perguntas prontas, o Editar perguntas e o menu do clipe que ficaram abertos fecham
export const chatFresh = () => Object.assign(UI, { quick: false, editing: null, menu: false });
/** Algo aberto por cima da Conversa (o menu do clipe, as perguntas prontas, o Editar perguntas): o Voltar do celular fecha
 *  isso primeiro (o dono: "se cliquei no botão anexos e clico em voltar, ele deve fechar a parte de anexos e não sair da tela"). */
export const chatAberto = () => !!(UI.quick || UI.editing || UI.menu);
/** O celular, com o teclado da tela (sem mouse nem teclado de verdade): ali o Enter da Conversa é uma linha nova. */
export const noCelular = () => typeof matchMedia === "function" && matchMedia("(hover: none) and (pointer: coarse)").matches;

// o dono: "Não tem como no chat mandar várias fotos de uma vez?"; "pode enviar vários arquivos de uma vez e não só um por um"
export const CHAT_MAX_FILES = 6;

/**
 * o dono: "nas conversas não tem como o CTRL V anexar a foto que está no clipboard?": as fotos e os PDFs colados (Ctrl+V)
 * vão como os do clipe (sem fonte antes, o Adicionar mais abre os arquivos). Devolve os arquivos, e o evento não segue
 * para a caixa; sem arquivo, null, e o texto colado vai para a caixa, como sempre.
 */
export function chatColados(ev) {
  const l = Array.from((ev && ev.clipboardData && ev.clipboardData.files) || []).filter((f) => /^image\//.test(f.type) || f.type === "application/pdf");
  if (!l.length) return null;
  ev.preventDefault();
  if (!UI.fonte) UI.fonte = "arquivo";
  return l;
}

/**
 * The files chosen (File objects) ready for the AI: [{nome, pdf, mime, data (base64), url}]. The photos become JPG
 * of up to 1600 px; a PDF goes as it is (up to 15 MB). With `current`, up to CHAT_MAX_FILES in all.
 */
export async function chatFiles(list, current = []) {
  let out = current.slice();
  const b64 = (blob) =>
    new Promise((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(",")[1] || "");
      r.onerror = () => fail(r.error);
      r.readAsDataURL(blob);
    });
  const errors = [];
  for (const f of Array.from(list || [])) {
    const pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");
    if (!pdf && f.type && !/^image\//.test(f.type)) {
      errors.push("Escolha uma foto ou um PDF.");
      continue;
    }
    if (out.length >= CHAT_MAX_FILES) {
      errors.push(`Até ${CHAT_MAX_FILES} arquivos por mensagem.`);
      break;
    }
    if (pdf) {
      if (f.size > 15 * 1024 * 1024) {
        errors.push("Arquivo grande demais (até 15 MB).");
        continue;
      }
      out.push({ nome: f.name || "arquivo.pdf", pdf: true, mime: "application/pdf", data: await b64(f), url: "" });
      continue;
    }
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(bmp.width * k));
      c.height = Math.max(1, Math.round(bmp.height * k));
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(bmp, 0, 0, c.width, c.height);
      if (bmp.close) bmp.close();
      const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.86));
      out.push({ nome: f.name || `Foto ${out.length + 1}.jpg`, pdf: false, mime: "image/jpeg", data: await b64(blob), url: URL.createObjectURL(blob) });
    } catch (e) {
      errors.push("Não consegui abrir essa foto. Use JPG ou PNG.");
    }
  }
  return { files: out, error: errors[0] || "" };
}

/** The questions of the chat: the ones the person saved on this device, or the app's. */
export function chatQuestions(app, examples = []) {
  try {
    const v = JSON.parse(localStorage.getItem(`${app}-perguntas`) || "null");
    if (Array.isArray(v)) return v.filter((x) => typeof x === "string" && x.trim());
  } catch (e) {
    /* sem o armazenamento do aparelho: as do app */
  }
  return examples;
}

function saveQuestions(app, list) {
  try {
    if (list == null) localStorage.removeItem(`${app}-perguntas`);
    else localStorage.setItem(`${app}-perguntas`, JSON.stringify(list));
  } catch (e) {
    /* modo privado: fica até fechar */
  }
}

/** Editar perguntas: Perguntas prontas ("prontas") and Mais perguntas ("mais") close by the title; the device keeps the
 * closed ones in <app>-perguntas-fechadas (at first, both open). */
function edShut(app) {
  try {
    const v = JSON.parse(localStorage.getItem(`${app}-perguntas-fechadas`) || "[]");
    return new Set(Array.isArray(v) ? v : []);
  } catch (e) {
    return new Set();
  }
}

function edToggle(app, k) {
  const shut = edShut(app);
  if (shut.has(k)) shut.delete(k);
  else shut.add(k);
  try {
    localStorage.setItem(`${app}-perguntas-fechadas`, JSON.stringify([...shut]));
  } catch (e) {
    /* modo privado: fica até fechar */
  }
}

/** The chat. lit: {html, nothing}; icon(name). */
export function renderChat({ lit, icon, app = "", messages = [], draft = "", busy = false, error = "", voice = null, examples = [], models = [], files = [], onDraft, onSend, onMic, onMicCancel, onAction, onAll, onClear, onClose, onAttach = null, onFileRemove = () => {}, onRedraw = () => {} }) {
  const { html, nothing } = lit;
  const send = () => {
    const t = (draft || "").trim();
    if ((t || files.length) && !busy) onSend(t);
  };
  const qs = app ? chatQuestions(app, examples) : examples;
  const redraw = (changes) => (Object.assign(UI, changes), onRedraw());
  const ask = (q) => {
    redraw({ quick: false });
    onSend(q);
  };
  // the questions: a tap asks; Editar perguntas (only with an app to keep them) turns them into a list to change
  const quickBlock = () => {
    const ed = UI.editing;
    if (ed) {
      const add = (el) => {
        const t = (ed.draft || "").trim();
        const box = el && el.closest(".chat-ed-new") && el.closest(".chat-ed-new").querySelector("input");
        if (box) box.value = ""; // (o valor do campo não volta sozinho: ele muda sem desenhar de novo)
        if (t) redraw({ editing: { list: [...ed.list, t], draft: "" } });
      };
      // Perguntas prontas e Mais perguntas fecham num toque no título, com a seta no canto (o aparelho lembra)
      const shut = edShut(app);
      const head = (k, ic, title, cls = "") =>
        html`<button type="button" class="chat-ed-h chat-ed-dobra ${cls}" data-dobra=${k} aria-expanded=${shut.has(k) ? "false" : "true"} @click=${() => (edToggle(app, k), redraw({}))}>${icon(ic)}<span>${title}</span><span class="chat-ed-seta">${icon("chevron-down")}</span></button>`;
      return html`<div class="chat-ed">
        ${head("prontas", "pencil", `Perguntas prontas (${ed.list.length})`)}
        ${shut.has("prontas") ? nothing : html`${ed.list.map((q, i) => html`<div class="chat-ed-row">
            <textarea class="chat-ed-txt" rows=${Math.min(4, Math.max(1, Math.ceil(q.length / 32)))} maxlength="120" data-size="off" enterkeyhint="done" aria-label=${`Mudar “${q}”`} .value=${q}
              @input=${(e) => (ed.list[i] = e.target.value)} @keydown=${(e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); e.target.blur(); } }}></textarea>
            <button type="button" class="icon-btn" aria-label=${`Tirar “${q}”`} @click=${() => redraw({ editing: { ...ed, list: ed.list.filter((_, j) => j !== i) } })}>${icon("x")}</button></div>`)}
        <div class="chat-ed-new">
          <input type="text" maxlength="120" .value=${ed.draft || ""} placeholder="Nova pergunta" aria-label="Nova pergunta" enterkeyhint="done"
            @input=${(e) => (ed.draft = e.target.value)} @keydown=${(e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); add(e.target); } }} />
          <button type="button" class="btn nova sm" @click=${(e) => add(e.currentTarget)}>${icon("plus")}Adicionar</button>
        </div>`}
        ${((more) => (more.length ? html`${head("mais", "sparkles", `Mais perguntas (${more.length})`, "chat-ed-mais")}
          ${shut.has("mais") ? nothing : more.map((q) => html`<button type="button" class="chat-ed-row chat-ed-modelo" aria-label=${`Pôr “${q}”`} @click=${() => redraw({ editing: { ...ed, list: [...ed.list, q] } })}><span>${q}</span><span class="chat-ed-mais-ic">${icon("plus")}</span></button>`)}` : nothing))(
          // os modelos do app que ainda não estão na lista: um toque põe
          models.filter((q, i) => models.indexOf(q) === i && !ed.list.includes(q)),
        )}
        <div class="chat-ed-acts">
          <button type="button" class="btn outline sm" @click=${() => (saveQuestions(app, null), redraw({ editing: { list: examples.slice(), draft: "" } }))}>${icon("rotate-ccw")}Padrão</button>
          <button type="button" class="btn primary sm" @click=${() => {
            // uma pergunta mudada vale como ficou; uma apagada até ficar vazia sai
            const list = ed.list.map((q) => String(q || "").trim()).filter(Boolean).concat((ed.draft || "").trim() ? [(ed.draft || "").trim()] : []);
            saveQuestions(app, list.join("\n") === examples.join("\n") ? null : list); // as do app: seguem a tela
            redraw({ editing: null });
          }}>${icon("check")}Pronto</button>
        </div>
      </div>`;
    }
    return html`<div class="chat-ex">${qs.map((e) => html`<button type="button" class="pick" @click=${() => ask(e)}>${icon("sparkles")}<span>${e}</span></button>`)}</div>
      ${app ? html`<button type="button" class="text-btn chat-ed-open" @click=${() => redraw({ editing: { list: qs.slice(), draft: "" } })}>${icon("pencil")}Editar perguntas</button>` : nothing}`;
  };
  const actionRow = (m, k, a, j) => html`<div class="chat-act ${a.state || "todo"}">
    <span class="chat-act-ic">${icon(a.state === "done" ? "check" : a.state === "failed" ? "circle-alert" : a.icon || "sparkles")}</span>
    <span class="chat-act-tx">${a.label}${a.note ? html`<small>${a.note}</small>` : nothing}</span>
    ${a.state === "done" ? html`<span class="chat-act-ok">Feito</span>` : a.state === "doing" ? html`<span class="chat-act-ok">…</span>` : html`<button type="button" class="btn primary sm" @click=${() => onAction(k, j)}>${icon(a.state === "failed" ? "rotate-ccw" : "check")}${a.state === "failed" ? "Tentar de novo" : "Fazer"}</button>`}
  </div>`;
  const bubble = (m, k) => {
    const todo = (m.actions || []).filter((a) => a.state !== "done" && a.state !== "doing").length;
    const arqs = m.role === "user" && Array.isArray(m.anexos) ? m.anexos : [];
    return html`<div class="chat-msg ${m.role === "user" ? "me" : "ia"}">
      ${m.text || arqs.length ? html`<div class="chat-bubble">${arqs.map((n) => html`<span class="chat-arq">${icon("paperclip")}${n}</span>`)}${m.text || ""}</div>` : nothing}
      ${(m.actions || []).length
        ? html`<div class="chat-acts">
            ${m.actions.map((a, j) => actionRow(m, k, a, j))}
            ${todo > 1 ? html`<button type="button" class="btn outline sm chat-all" @click=${() => onAll(k)}>${icon("check")}Fazer todas (${todo})</button>` : nothing}
          </div>`
        : nothing}
    </div>`;
  };
  const rec = voice && voice.on;
  const clip = !!onAttach && !rec;
  const menu = clip && UI.menu;
  const attach = (kind) => (redraw({ menu: false, fonte: kind }), onAttach(kind));
  // the round button on the right: the microphone with the box empty (listening: the check), Enviar with text or a file;
  // listening, the clip on the left gives way to Cancelar (the microphone stops and nothing is sent)
  const micMode = !!(voice && voice.ready) && (rec || (!(draft || "").trim() && !files.length));
  // with a file and the box empty: the microphone beside Enviar (what was said goes with the files)
  const micToo = !!(voice && voice.ready) && !rec && files.length > 0 && !(draft || "").trim();
  return html`<div class="chat">
    <div class="chat-head">
      <h3 class="chat-title">${icon("message-circle")}Conversa</h3>
      ${messages.length ? html`<button type="button" class="text-btn chat-nova" aria-label="Nova conversa" @click=${() => onClear()}>${icon("plus")}<span>Nova conversa</span></button>` : nothing}
      <button type="button" class="icon-btn" tabindex="-1" aria-label="Fechar" @click=${() => onClose()}>${icon("x")}</button>
    </div>
    <div class="chat-log">
      ${messages.length
        ? messages.map(bubble)
        : qs.length || app
          ? html`<div class="chat-empty">${quickBlock()}</div>`
          : nothing}
      ${busy ? html`<div class="chat-msg ia"><div class="chat-bubble typing"><i></i><i></i><i></i></div></div>` : nothing}
      ${error ? html`<div class="chat-error">${icon("circle-alert")}<span>${error}</span></div>` : nothing}
    </div>
    ${messages.length && (UI.quick || UI.editing) ? html`<div class="chat-quick">${quickBlock()}</div>` : nothing}
    ${menu
      ? html`<div class="chat-menu" role="menu">
          <button type="button" class="chat-op" role="menuitem" @click=${() => attach("camera")}>${icon("camera")}Tirar foto</button>
          <button type="button" class="chat-op" role="menuitem" @click=${() => attach("fotos")}>${icon("images")}Escolher fotos</button>
          <button type="button" class="chat-op" role="menuitem" @click=${() => attach("arquivo")}>${icon("file-text")}Escolher arquivo</button>
        </div>`
      : nothing}
    ${files.length
      ? html`<div class="chat-files">${files.map(
          (f, i) => html`<div class="chat-file">${f.pdf ? html`<span class="chat-pdf">${icon("file-text")}</span>` : html`<img src=${f.url} alt="" width="36" height="36" decoding="async" />`}<span class="chat-file-n">${f.nome}</span><button type="button" class="icon-btn" aria-label=${`Tirar ${f.nome}`} @click=${() => onFileRemove(i)}>${icon("x")}</button></div>`,
        )}${clip && files.length < CHAT_MAX_FILES ? html`<button type="button" class="chat-mais" @click=${() => onAttach(UI.fonte || "fotos")}>${icon("plus")}<span>Adicionar mais</span></button>` : nothing}</div>`
      : nothing}
    <form class="chat-input" @submit=${(e) => (e.preventDefault(), send())}>
      ${clip ? html`<button type="button" class="icon-btn chat-clip ${menu ? "on" : ""}" aria-label="Anexar" title="Anexar" aria-expanded=${menu ? "true" : "false"} ?disabled=${busy} @click=${() => redraw({ menu: !UI.menu, quick: false, editing: null })}>${icon("paperclip")}<span class="cb-n">Anexar</span></button>` : nothing}
      ${rec && onMicCancel ? html`<button type="button" class="icon-btn chat-cancel" aria-label="Cancelar: não enviar o que falei" title="Cancelar" @click=${() => onMicCancel()}>${icon("x")}<span class="cb-n">Cancelar</span></button>` : nothing}
      <textarea rows="1" data-size="off" .value=${draft} placeholder=${rec ? "Ouvindo…" : "Pergunte o que quiser"} aria-label="Mensagem para a IA" ?disabled=${rec}
        enterkeyhint=${noCelular() ? "enter" : "send"}
        @input=${(e) => onDraft(e.target.value)}
        @keydown=${(e) => {
          // no celular (o teclado da tela), o Enter vai para a próxima linha e quem envia é o botão; com teclado de verdade, envia
          // quem ainda compõe a palavra no teclado (isComposing, 229) não envia
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !noCelular()) {
            e.preventDefault();
            send();
          }
        }}></textarea>
      ${messages.length && (qs.length || app) && !rec && !files.length
        ? html`<button type="button" class="icon-btn chat-qbtn ${UI.quick || UI.editing ? "on" : ""}" aria-label="Perguntas prontas" aria-expanded=${UI.quick || UI.editing ? "true" : "false"} title="Perguntas prontas" @click=${() => redraw({ quick: !(UI.quick || UI.editing), editing: null, menu: false })}>${icon("sparkles")}<span class="cb-n">Perguntas prontas</span></button>`
        : nothing}
      ${micToo
        ? html`<button type="button" class="icon-btn chat-mic chat-falar2" aria-label="Falar: junto com os arquivos" title="Falar" ?disabled=${busy || voice.starting} @click=${() => onMic()}>${icon("mic")}<span class="cb-n">Falar</span></button>`
        : nothing}
      ${micMode
        ? html`<button type="button" class="icon-btn chat-mic ${rec ? "on" : ""}" aria-label=${rec ? "Pronto: enviar o que falei" : "Falar"} ?disabled=${busy || voice.starting} @click=${() => onMic()}>${icon(rec ? "check" : "mic")}<span class="cb-n">${rec ? "Pronto" : "Falar"}</span></button>`
        : html`<button type="submit" class="icon-btn chat-send" aria-label="Enviar" ?disabled=${busy || rec || !((draft || "").trim() || files.length)}>${icon("send")}<span class="cb-n">Enviar</span></button>`}
    </form>
  </div>`;
}

export const chatStyles = `
  .chat { display: flex; flex-direction: column; height: min(78vh, 680px); margin: -4px -4px 0; --chat-lado: 16px; }
  /* o PADROES.md (o dono: "o botão de conversar deve abrir na lateral e não em tela nova"): no computador, a Conversa é um
     painel na lateral direita, da altura da tela; a tela continua à vista. O app põe as classes sheet-chat e chat-scrim. */
  @keyframes chat-lado { from { transform: translateX(48px); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (min-width: 1000px) {
    .sheet.sheet-chat { left: auto !important; right: 0 !important; top: 0 !important; bottom: 0 !important; width: 440px !important; max-width: 440px !important; height: auto !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; padding: 6px 20px 20px !important; border-left: 1px solid var(--rv-line); display: flex; flex-direction: column; animation-name: chat-lado !important; }
    .sheet.sheet-chat .chat { flex: 1; min-height: 0; height: auto; margin: 0; --chat-lado: 20px; }
    .scrim.chat-scrim { background: rgba(0, 0, 0, 0.12) !important; backdrop-filter: none !important; }
  }
  /* o alto igual ao das outras janelas: a letra delas e a linha embaixo, de borda a borda */
  .chat-head { display: flex; align-items: center; gap: 10px; margin: 0 calc(-1 * var(--chat-lado)); padding: 8px var(--chat-lado) 12px; border-bottom: 1px solid var(--rv-line); }
  .chat-title { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; margin: 0; font: 600 22px/1.15 var(--rv-display); }
  .chat-title .i { width: 32px; height: 32px; padding: 7px; border-radius: 9px; background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-head .text-btn { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  @media (max-width: 340px) { .chat-nova span { display: none; } }
  .chat-head .text-btn .i { width: 16px; height: 16px; }
  .chat-log { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 12px 2px; overscroll-behavior: contain; }
  /* as perguntas prontas no meio da largura, uma por linha, como no CorrerIA (igual em todos os apps) */
  .chat-empty { margin: auto 0 0; color: var(--rv-muted); font-size: 15px; line-height: 1.45; text-align: center; }
  .chat-empty p { margin: 0 0 12px; }
  .chat-ex { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .chat-ex .pick { font-size: 14px; padding: 8px 12px; min-height: 0; max-width: 100%; display: inline-flex; align-items: center; gap: 6px; text-align: left; }
  .chat-ex .pick .i { width: 16px; height: 16px; flex: none; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-msg { display: flex; flex-direction: column; gap: 6px; max-width: 88%; }
  .chat-msg.me { align-self: flex-end; align-items: flex-end; }
  .chat-msg.ia { align-self: flex-start; }
  .chat-bubble { padding: 10px 14px; border-radius: 18px; font-size: 16px; line-height: 1.42; white-space: pre-wrap; overflow-wrap: anywhere; }
  .chat-msg.me .chat-bubble { background: var(--rv-accent); color: var(--rv-on-accent, #fff); border-bottom-right-radius: 6px; }
  .chat-msg.ia .chat-bubble { background: color-mix(in srgb, var(--rv-muted) 14%, transparent); color: var(--rv-text); border-bottom-left-radius: 6px; }
  .chat-bubble.typing { display: inline-flex; gap: 5px; padding: 14px 16px; }
  .chat-bubble.typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--rv-muted); animation: chat-dot 1.2s infinite ease-in-out; }
  .chat-bubble.typing i:nth-child(2) { animation-delay: 0.15s; }
  .chat-bubble.typing i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes chat-dot { 0%, 80%, 100% { opacity: 0.25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
  .chat-acts { display: grid; gap: 8px; width: 100%; min-width: min(300px, 80vw); }
  .chat-act { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 10px; border-radius: 14px; border: 1.5px solid var(--rv-line); }
  .chat-act.done { opacity: 0.7; }
  .chat-act.failed { border-color: var(--rv-late, #e5484d); }
  .chat-act-ic { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; flex: none; background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-act-ic .i { width: 16px; height: 16px; }
  .chat-act-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 15px; font-weight: 600; }
  .chat-act-tx small { font-weight: 400; font-size: 13px; color: var(--rv-muted); }
  .chat-act-ok { font-size: 13px; font-weight: 600; color: var(--rv-muted); padding: 0 8px; }
  .chat-act .btn.sm { min-height: 36px; padding: 0 14px; gap: 6px; }
  .chat-act .btn.sm .i, .chat-all .i { width: 16px; height: 16px; }
  .chat-all { justify-self: start; }
  .chat-error { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; color: var(--rv-late, #e5484d); }
  .chat-error .i { width: 18px; height: 18px; flex: none; }
  .chat-input { display: flex; align-items: flex-end; gap: 8px; padding-top: 10px; border-top: 1px solid var(--rv-line); }
  .chat-input textarea { flex: 1; min-width: 0; resize: none; max-height: 120px; min-height: 46px; padding: 12px 14px; border-radius: var(--rv-r-ctl, 12px); border: 1.5px solid var(--rv-line-strong, var(--rv-line)); background: var(--rv-input-bg, transparent); color: var(--rv-text); font: inherit; font-size: 16px; line-height: 1.35; field-sizing: content; }
  .chat-input textarea:focus { outline: none; border-color: var(--rv-accent); }
  .chat-input .icon-btn { width: 46px; height: 46px; flex: none; border-radius: var(--rv-r-ctl, 12px); }
  /* PADROES.md (o dono, com o print da barra da Conversa larga: "em modo tela cheia pode colocar os labels nos botões, isso vale para
     todos os apps"): com a barra larga (600 px ou mais), cada botão com o nome ao lado do ícone; estreita (o celular, a
     Conversa na lateral do computador), só o ícone */
  .chat-input { container-type: inline-size; }
  .chat-input .cb-n { display: none; }
  @container (min-width: 600px) {
    .chat-input .icon-btn:has(> .cb-n) { width: auto; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 16px 0 12px; font-size: 14px; font-weight: 600; line-height: 1; white-space: nowrap; }
    .chat-input .cb-n { display: inline; }
  }
  .chat-send { background: var(--rv-accent); color: var(--rv-on-accent, #fff); }
  .chat-send:disabled { opacity: 0.4; }
  .chat-mic.on { background: var(--rv-late, #e5484d); color: var(--rv-on-late, #fff); }
  .chat-qbtn.on, .chat-clip.on { background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-input textarea::placeholder { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chat-menu { display: grid; gap: 2px; margin-top: 8px; padding: 6px; border-radius: 16px; border: 1.5px solid var(--rv-line); }
  .chat-op { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 0 12px; border-radius: 12px; font: inherit; font-size: 16px; color: var(--rv-text); text-align: left; background: none; border: 0; cursor: pointer; }
  .chat-op:active { background: var(--rv-accent-soft); }
  .chat-op .i { width: 20px; height: 20px; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-files { display: grid; gap: 6px; margin-top: 8px; }
  .chat-file { display: flex; align-items: center; gap: 10px; padding: 4px 4px 4px 6px; border-radius: 12px; border: 1.5px solid var(--rv-line); font-size: 14px; }
  .chat-file img, .chat-file .chat-pdf { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; flex: none; display: grid; place-items: center; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-file-n { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chat-file .icon-btn { width: 36px; height: 36px; flex: none; }
  .chat-mais { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 46px; border-radius: 12px; border: 1.5px dashed var(--rv-line-strong, var(--rv-line)); background: transparent; color: var(--rv-accent-ink, var(--rv-accent)); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  .chat-mais svg { width: 18px; height: 18px; }
  .chat-arq { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; }
  .chat-arq .i { width: 15px; height: 15px; flex: none; }
  .chat-quick { max-height: 42vh; overflow-y: auto; padding: 10px 2px; border-top: 1px solid var(--rv-line); text-align: center; }
  .chat-ed-open { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; }
  .chat-ed-open .i { width: 16px; height: 16px; }
  .chat-ed { display: grid; gap: 8px; color: var(--rv-text); text-align: left; }
  .chat-ed-h { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; }
  .chat-ed-h .i { width: 18px; height: 18px; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-ed-dobra { display: flex; width: 100%; min-height: 40px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 700; font-size: 15px; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .chat-ed-dobra > span:not(.chat-ed-seta) { flex: 1; min-width: 0; }
  .chat-ed-seta { flex: none; display: grid; place-items: center; transition: transform 0.2s; }
  .chat-ed-dobra .chat-ed-seta .i { width: 20px; height: 20px; color: var(--rv-muted); }
  .chat-ed-dobra[aria-expanded="false"] .chat-ed-seta { transform: rotate(-90deg); }
  .chat-ed-dobra:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 4px; border-radius: 12px; }
  .chat-ed-row { display: flex; align-items: center; gap: 8px; padding: 4px 0 4px 12px; border-radius: 12px; border: 1.5px solid var(--rv-line); font-size: 15px; }
  .chat-ed-row span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .chat-ed-txt { flex: 1; min-width: 0; min-height: 24px; padding: 6px 0; border: 0; background: none; color: inherit; font: inherit; font-size: 16px; line-height: 1.35; resize: none; field-sizing: content; overflow-wrap: anywhere; }
  .chat-ed-txt:focus { outline: none; }
  .chat-ed-row:has(.chat-ed-txt:focus) { border-color: var(--rv-accent); }
  .chat-ed-row .icon-btn { width: 40px; height: 40px; flex: none; }
  .chat-ed-new { display: flex; gap: 8px; }
  .chat-ed-mais { margin-top: 6px; }
  .chat-ed-modelo { width: 100%; background: none; color: inherit; font: inherit; font-size: 16px; text-align: left; cursor: pointer; border-style: dashed; padding-right: 0; }
  .chat-ed-mais-ic { width: 40px; height: 40px; flex: none !important; display: grid; place-items: center; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-ed-mais-ic .i { width: 20px; height: 20px; }
  .chat-ed-new input { flex: 1; min-width: 0; min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--rv-line-strong, var(--rv-line)); background: var(--rv-input-bg, transparent); color: var(--rv-text); font: inherit; font-size: 15px; }
  .chat-ed-new input:focus { outline: none; border-color: var(--rv-accent); }
  .chat-ed-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .chat-ed .btn.sm { min-height: 44px; justify-content: center; gap: 6px; }
  .chat-ed .btn.sm .i { width: 16px; height: 16px; }
`;
