// Conversa in the CronologIA: the button beside the microphone, the chat sheet, what goes to the AI
// (the screen, the agenda, routines, medicines, bills, maintenance, the scoreboard and the tasks of
// the ResolvIA) and what its cards do (create an event, mark a routine done, a dose taken), after a tap.
// Mixed into <cronologia-app>.
import { html, nothing, unsafeSVG } from "../vendor/lit-all.min.js";
import { ICONS } from "./icons.js";
import { renderChat, chatFiles, chatColados, chatFresh, CHAT_MAX_FILES } from "./chat.js";
import { Recorder, micError, VOICE_RATE, VOICE_MAX_S } from "./voice.js";
import { ymd, hm, startOfDay, addDays, clip, rruleLabel } from "./util.js";
import { periodInfo, everyLabel } from "../../cronologia/rootfs/app/lib/kinds.js";
import { dizQuem } from "../../cronologia/rootfs/app/lib/reveza.js";
import { moreName } from "./routes.js";
import { restaTexto } from "./estoque-ui.js";

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;
const SAVE_KEY = "cronologia-conversa";
const ddmm = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const plus1h = (t) => {
  const [h, m] = t.split(":").map(Number);
  const x = Math.min(23 * 60 + 59, h * 60 + m + 60);
  return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};

export const ChatMixin = (Base) =>
  class extends Base {
    /** {messages, draft, busy, error, rec}: kept while the app is open (and in this tab, across reloads). */
    _chatState() {
      if (!this._chat) {
        let messages = [];
        try {
          messages = JSON.parse(sessionStorage.getItem(SAVE_KEY) || "[]");
        } catch (e) {
          /* private mode */
        }
        this._chat = { messages: Array.isArray(messages) ? messages : [], draft: "", busy: false, error: "", rec: null, files: [] };
      }
      return this._chat;
    }

    _setChat(changes) {
      this._chat = { ...this._chatState(), ...changes };
      if ("messages" in changes) {
        try {
          sessionStorage.setItem(SAVE_KEY, JSON.stringify(this._chat.messages.slice(-30)));
        } catch (e) {
          /* private mode */
        }
      }
      this.requestUpdate();
    }

    /** Beside the microphone (with Usar IA on and an AI in Home Assistant). */
    _renderChatBtn() {
      if (!this._aiOn() || !(this._ai && this._ai.ready)) return nothing;
      return html`<button class="mic-top chat-top" aria-label="Conversar com a IA" title="Conversar com a IA" @click=${() => this._openChat()}>${icon("message-circle")}<span class="top-lbl">Conversar</span></button>`;
    }

    _openChat() {
      chatFresh();
      // o Ctrl+V com uma foto ou um PDF na área de transferência anexa como o clipe (o chatColados, do chat.js)
      if (!this._colar) {
        this._colar = (ev) => {
          const c = this._chatState();
          if (this._sheet !== "chat" || c.busy || c.rec) return;
          const l = chatColados(ev);
          if (l) this._chatAddFiles(l);
        };
        document.addEventListener?.("paste", this._colar);
      }
      // o F3 de novo fecha a Conversa (o dono: "quando aperto f3 de novo ele não fecha a conversa, ajustar, para todos os
      // apps"): o teclas.js (igual em todos os apps) abre pelo Conversar e, com uma janela aberta, deixa a tecla passar;
      // aqui, com a Conversa aberta, o mesmo caminho do X dela
      if (!this._f3) {
        this._f3 = (ev) => {
          if (ev.key !== "F3" || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey || ev.repeat || ev.defaultPrevented || this._sheet !== "chat") return;
          ev.preventDefault();
          ev.stopPropagation();
          this._closeSheet();
        };
        document.addEventListener?.("keydown", this._f3);
      }
      this._openSheet("chat", {});
      this._chatScroll = true;
      this.updateComplete.then(() => {
        const ta = this.renderRoot.querySelector(".chat-input textarea");
        if (ta && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) ta.focus();
      });
    }

    _renderChatSheet() {
      const c = this._chatState();
      const v = this._voice || {};
      return renderChat({
        lit: { html, nothing },
        icon,
        app: "cronologia", // as perguntas prontas, guardadas no aparelho
        onRedraw: () => this.requestUpdate(),
        messages: c.messages,
        draft: c.draft,
        busy: c.busy,
        error: c.error,
        voice: { ready: !!v.ready && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), on: c.rec === "on", starting: c.rec === "starting" },
        examples: this._chatExamples(),
        models: this._chatModels(),
        onDraft: (t) => this._setChat({ draft: t }),
        onSend: (t) => this._chatSend(t),
        onMic: () => this._chatMic(),
        onMicCancel: () => this._chatMicCancel(),
        onAction: (k, j) => this._chatDo(k, j),
        onAll: (k) => this._chatDoAll(k),
        onClear: () => this._setChat({ messages: [], error: "" }),
        onClose: () => this._closeSheet(),
        // 1.84.0: the clip (Tirar foto, Escolher fotos, Escolher arquivo)
        files: c.files || [],
        onAttach: (kind) => this._chatAttach(kind),
        onFileRemove: (i) => this._setChat({ files: (c.files || []).filter((_, j) => j !== i) }),
      });
    }

    /** The clip of the Conversa: the camera of the app (Digitalizar com IA), the gallery or a file (photo or PDF). */
    _chatAttach(kind) {
      if (kind === "camera") return this._openCamera({ chat: true });
      const input = document.createElement("input");
      input.type = "file";
      input.accept = kind === "fotos" ? "image/*" : "image/*,application/pdf";
      // the Home Assistant app on Android drops selections made with multiple: one at a time there
      // 1.100.0 do CorrerIA (o dono: "pode enviar vários arquivos de uma vez e não só um por um"): as fotos e os arquivos
      input.multiple = !this._isHaAndroid();
      input.style.display = "none";
      input.addEventListener("change", () => {
        const list = Array.from(input.files || []);
        input.remove();
        if (list.length) this._chatAddFiles(list);
      });
      document.body.appendChild(input);
      input.click();
    }

    async _chatAddFiles(list) {
      const { files, error } = await chatFiles(list, this._chatState().files || []);
      this._setChat({ files, error });
      this._chatScroll = true;
    }

    /** The photos of the camera (Pronto): already JPG, ready for the AI. */
    _chatAddShots(shots) {
      const cur = this._chatState().files || [];
      const todas = [...cur, ...shots.map((s, i) => ({ nome: `Foto ${cur.length + i + 1}.jpg`, pdf: false, mime: s.mime || "image/jpeg", data: s.data, url: s.url }))];
      this._setChat({ files: todas.slice(0, CHAT_MAX_FILES), error: todas.length > CHAT_MAX_FILES ? `Até ${CHAT_MAX_FILES} arquivos por mensagem.` : "" });
      if (this._sheet !== "chat") this._openChat();
    }

    /**
     * 1.102.0: the 6 ready questions (the first ones of the screen, then the app's) and, in Editar perguntas, 20 more
     * models; the ones of the scoreboard only with it on, the ones of the tasks with the ResolvIA.
     */
    _chatPool() {
      const score = !!(this._scoreOn && this._scoreOn());
      const tasks = !!(this._resolviaOn && this._resolviaOn());
      const q = (t, ok = true) => (ok ? [t] : []);
      // 1.115.2 (o dono: "tem algumas muito específicas"): só perguntas que valem em qualquer casa, sem compromissos inventados
      return [
        ...q("O que tenho hoje?"),
        ...q("O que tenho amanhã?"),
        ...q("Quais remédios faltam hoje?"),
        ...q("Quais rotinas estão atrasadas?"),
        ...q("Tem conta para pagar esta semana?"),
        ...q("Estou livre amanhã à tarde?"),
        ...q("O que tenho esta semana?"),
        ...q("Resume o meu dia"),
        ...q("Quando é o meu próximo compromisso?"),
        ...q("Quais compromissos tenho no fim de semana?"),
        ...q("O que tenho na próxima semana?"),
        ...q("Quem está ganhando o placar?", score),
        ...q("Quantos pontos eu tenho?", score),
        ...q("O que ainda dá pontos hoje?", score),
        ...q("Qual é o prêmio deste período?", score),
        ...q("Qual é a próxima manutenção da casa?"),
        ...q("Tem manutenção vencida?"),
        ...q("Quais remédios eu tomo de manhã?"),
        ...q("Já tomei todos os remédios de hoje?"),
        ...q("Quais contas vencem este mês?"),
        ...q("Tem alguma conta atrasada?"),
        ...q("Quais rotinas são minhas hoje?"),
        ...q("Quem faz o quê hoje em casa?"),
        ...q("Quais tarefas do ResolvIA vencem hoje?", tasks),
        ...q("O que ficou para amanhã?"),
        ...q("Quais compromissos se repetem toda semana?"),
        ...q("Qual é o próximo remédio?"),
        ...q("Qual dia da semana está mais cheio?"),
        ...q("Quais compromissos tenho este mês?"),
        ...q("Quais rotinas da manhã ainda faltam?"),
        ...q("Quais compromissos são da casa toda?"),
      ];
    }

    _chatExamples() {
      const v = this._shownView ? this._shownView() : this._view();
      const first = v.name === "calendar" ? ["O que tenho esta semana?", "Estou livre amanhã à tarde?"]
        : v.name === "rewards" && this._scoreOn && this._scoreOn() ? ["Quem está ganhando o placar?", "O que ainda dá pontos hoje?"] : [];
      return [...new Set([...first, ...this._chatPool()])].slice(0, 6);
    }

    /** The 20 models of Editar perguntas: the others of the app, beyond the 6 at hand. */
    _chatModels() {
      const at = this._chatExamples();
      return this._chatPool().filter((t) => !at.includes(t)).slice(0, 20);
    }

    /** Where the person is, in words for the AI. */
    _chatScreen() {
      const v = this._shownView ? this._shownView() : this._view();
      if (v.name === "calendar") {
        const d = this._cursor ? ymd(this._cursor) : "";
        return `Calendário${d ? `, no dia ${ddmm(d)}` : ""}`;
      }
      if (v.name === "rewards") return "Recompensas (placar, prêmios e extrato)";
      if (v.name === "routines") return "Rotinas (rotinas, remédios, manutenções e contas cadastrados)";
      if (v.name === "more") return moreName(v);
      return "Agora (o dia de hoje: agenda, remédios, rotinas e contas)";
    }

    /** What the app shows, for the AI: the next days of the agenda and today's routines, doses, bills... */
    _chatContext() {
      const now = new Date(this._now || Date.now());
      const today = startOfDay(now);
      const from = this._view().name === "calendar" && this._cursor && this._cursor > today ? startOfDay(this._cursor) : today;
      const ix = this._ix();
      const cal = (id) => (this._cal(id) || {}).name || "";
      // 1.102.0: de quem é cada calendário (a pessoa de Mais › Avisos › Pessoas e pets): o compromisso é dela
      const owner = new Map(((this._peopleCals && this._peopleCals()) || []).map((p) => [p.cal, p.name]));
      // 1.102.0: um mês da agenda (antes, 8 dias), com o local e as notas
      const agendaAll = (this._events(from, addDays(from, 31)) || []).filter((e) => !e.kind && !e.todo && !e.gerencia && !e.odisseia);
      const agenda = agendaAll
        .sort((a, b) => a.start - b.start)
        .slice(0, 150)
        .map((e) => ({ titulo: e.summary || "", data: ymd(e.start), inicio: e.allDay ? null : hm(e.start), fim: e.allDay ? null : hm(e.end), calendario: cal(e.cal),
          de: owner.get(e.cal) || "", local: clip(e.location || "", 120), notas: clip(String(e.description || "").replace(/\s+/g, " ").trim(), 200) }));
      // 1.232.0: quanto há em casa de cada remédio que a pessoa conta
      const resta = (nome, quem) => {
        const x = this._estoqueDe ? this._estoqueDe(nome, quem) : null;
        return x ? { resta: `${restaTexto(x)}${x.na_lista ? ", na lista de compras" : ""}` } : {};
      };
      const score = this._score ? this._score() : null;
      const todos = this._todos ? this._todos() : { items: [] };
      const away = this._away && this._away();
      return {
        // Modo férias: the AI knows the routines rest
        tela: `${this._chatScreen()}${away && this._awayNow() ? `; a família está de férias até ${away.to} (rotinas, tarefas e manutenção pausadas)` : ""}`,
        criar: !!this._defaultCal(),
        agenda,
        rotinas: (ix.routines || []).map((r) => ({ id: r.key, nome: r.summary, feito: !!r.done, pulada: !!(r.done && r.done.skipped), periodo: (periodInfo(r.period) || {}).label || "", hora: r.time || null, quem: dizQuem(r), pontos: r.points || 0, atrasada: !r.done && (r.late > 0 || !!r.yesterday) })),
        remedios: (ix.meds || []).map((m) => ({ id: m.key, nome: m.summary, hora: m.time || null, quem: m.who || "", dose: m.dose || "", estado: m.state || "", ...resta(m.summary, m.who) })),
        contas: (this._billsList ? this._billsList() : []).filter((b) => !b.paid).map((b) => ({ nome: b.title, valor: b.value == null ? null : Number(b.value), vence: b.due, atrasada: !!b.overdue })),
        manutencao: (ix.maint || []).map((m) => ({ nome: m.summary, vence: m.due, estado: m.state })),
        placar: score && this._scoreOn && this._scoreOn() ? (score.rows || []).map((r) => ({ pessoa: r.name, pontos: r.points })) : [],
        // 1.102.0: o período, o prêmio, as últimas linhas do extrato e os deméritos (antes, só os pontos)
        recompensas: score && this._scoreOn && this._scoreOn() ? {
          periodo: (score.current && score.current.label) || "",
          premio: (score.current && (score.current.reward || Object.entries(score.current.prizes || {}).map(([n, t]) => `${n}: ${t}`).join(" · "))) || "",
          extrato: (score.log || []).slice(0, 15).map((l) => ({ quando: String(l.at || "").slice(0, 16).replace("T", " "), pessoa: l.who || "", pontos: Number(l.points) || 0, o_que: l.title || "" })),
          demeritos: ((this._demerits && this._demerits()) || []).map((d) => ({ nome: d.title, pontos: d.points })),
        } : null,
        // 1.102.0: o que está cadastrado (as rotinas, os remédios, as contas e a manutenção de todos os dias, não só os de hoje)
        cadastros: (ix.catalog || []).slice(0, 200).map((c) => ({
          tipo: c.kind || "", nome: c.summary || "", quem: c.reveza ? `${dizQuem(c)} (revezam: ${c.reveza.join(", ")})` : c.who || "", quando: c.time || (periodInfo(c.period) || {}).label || "",
          repete: c.kind === "manutencao" ? `a cada ${everyLabel(c.every)}` : c.after ? `volta ${everyLabel(c.after)} depois de feita` : c.rrule ? rruleLabel(c.rrule) : "uma vez",
          proxima: c.next || null, dose: c.dose || "", ...(c.kind === "remedio" ? resta(c.summary, c.who) : {}), valor: c.value == null ? null : Number(c.value), atrasada: !!c.late,
        })),
        cadastros_total: (ix.catalog || []).length,
        // 1.102.0: as pessoas e os pets da casa, cada pessoa com o calendário dela
        pessoas: (ix.people || []).map((p) => ({ nome: p.name, pet: !!p.pet, calendario: cal([...owner].find(([, n]) => n === p.name)?.[0]) })),
        // 1.102.0: quem está usando o app agora ("você")
        eu: (this._user && (this._user.person || this._user.name)) || "",
        tarefas: ((todos && todos.items) || []).filter((t) => !t.done).slice(0, 60).map((t) => ({ nome: t.summary, lista: t.listName || "", prazo: t.undated || !t.due ? null : String(t.due).slice(0, 10), atrasada: !!t.overdue })),
        // 1.101.0: how many there are, when the lists above are cut (the AI says it saw only part)
        agenda_total: agendaAll.length,
        tarefas_total: ((todos && todos.items) || []).filter((t) => !t.done).length,
      };
    }

    async _chatSend(text) {
      const c = this._chatState();
      if (c.busy) return;
      const files = c.files || [];
      const mine = files.length ? { role: "user", text, anexos: files.map((f) => f.nome) } : { role: "user", text };
      const messages = [...c.messages, mine];
      this._setChat({ messages, draft: "", busy: true, error: "", files: [] });
      this._chatScroll = true;
      try {
        const payload = {
          messages: messages.map((m) => ({ role: m.role, text: m.text || (m.actions || []).map((a) => a.label).join("; "), ...(m.anexos ? { anexos: m.anexos } : {}) })),
          context: this._chatContext(),
        };
        // with files, by POST (a photo is too big for the WebSocket); the names stay in the conversation
        const out = files.length
          ? await this.api.chat({ ...payload, files: files.map((f) => ({ data: f.data, mime: f.mime, nome: f.nome })) })
          : await this.api.call("cronologia/ai/chat", payload);
        for (const f of files) if (f.url) URL.revokeObjectURL(f.url);
        const actions = (out.actions || []).map((a) => ({ ...a, label: this._chatLabel(a), icon: a.tipo === "evento" ? "calendar-plus" : a.tipo === "tomei" ? "pill" : "check", state: "todo" }));
        this._setChat({ messages: [...this._chatState().messages, { role: "ia", text: out.reply || "", actions }], busy: false });
      } catch (err) {
        // the files come back, to send again
        this._setChat({ busy: false, error: err.message || "A IA não respondeu. Tente de novo.", ...(files.length ? { files, messages: this._chatState().messages.filter((m) => m !== mine) } : {}) });
      }
      this._chatScroll = true;
    }

    _chatLabel(a) {
      if (a.tipo === "evento") return `Marcar "${clip(a.titulo, 60)}" · ${ddmm(a.data)}${a.inicio ? ` às ${a.inicio}` : ""}`;
      if (a.tipo === "tomei") return `Tomei "${clip(a.nome, 60)}"${a.hora ? ` (${a.hora})` : ""}`;
      return `"${clip(a.nome, 60)}" feita`;
    }

    _setAction(k, j, changes) {
      const messages = this._chatState().messages.map((m, n) => (n === k ? { ...m, actions: m.actions.map((a, i) => (i === j ? { ...a, ...changes } : a)) } : m));
      this._setChat({ messages });
    }

    /** One card's button: creates the event (in the calendar of Novo), marks the routine or the dose. */
    async _chatDo(k, j) {
      const a = ((this._chatState().messages[k] || {}).actions || [])[j];
      if (!a || a.state === "done" || a.state === "doing") return;
      this._setAction(k, j, { state: "doing", note: "" });
      let note = "";
      try {
        if (a.tipo === "evento") {
          const target = this._defaultCal();
          if (!target) throw new Error("Nenhum calendário para criar eventos.");
          const ev = this._eventFromForm({ title: a.titulo, date: a.data, endDate: "", allDay: !a.inicio, start: a.inicio || "", end: a.inicio ? a.fim || plus1h(a.inicio) : "", repeat: "", rrule: "", location: "", notes: "" });
          await this.api.createEvent(target, ev);
          note = clip((this._cal(target) || {}).name || "", 30);
        } else {
          const r = await this.api.setCheck(a.id, true, a.tipo === "tomei" ? "remedio" : "rotina");
          if (r && r.ja) note = "já estava feita hoje";
        }
        this._haptic && this._haptic("success");
        this._setAction(k, j, { state: "done", note });
      } catch (err) {
        this._setAction(k, j, { state: "failed", note: err.message || "Não deu certo." });
      }
    }

    async _chatDoAll(k) {
      const acts = (this._chatState().messages[k] || {}).actions || [];
      for (let j = 0; j < acts.length; j++) if (acts[j].state !== "done") await this._chatDo(k, j);
    }

    /** The microphone of the chat: talk, then what was understood is sent. */
    async _chatMic() {
      const c = this._chatState();
      if (c.rec === "on") {
        const rec = this._chatRec;
        this._chatRec = null;
        clearTimeout(this._chatRecTimer);
        if (!rec) return this._setChat({ rec: null });
        const pcm = rec.stop();
        this._setChat({ rec: null });
        if (pcm.length < VOICE_RATE * 0.4) return this._setChat({ error: "Não ouvi nada. Toque no microfone e fale." });
        this._setChat({ busy: true, error: "" });
        try {
          const r = await this.api.voiceText(pcm);
          this._setChat({ busy: false });
          if (r && r.text) this._chatSend(r.text);
        } catch (err) {
          this._setChat({ busy: false, error: err.message || "Não consegui transcrever." });
        }
        return;
      }
      if (c.rec) return;
      const rec = new Recorder(() => {});
      this._chatRec = rec;
      this._setChat({ rec: "starting", error: "" });
      try {
        await rec.start();
      } catch (err) {
        rec.cancel();
        this._chatRec = null;
        return this._setChat({ rec: null, error: micError(err) });
      }
      if (this._chatRec !== rec) return rec.cancel();
      this._setChat({ rec: "on" });
      this._chatRecTimer = setTimeout(() => this._chatState().rec === "on" && this._chatMic(), VOICE_MAX_S * 1000);
    }

    /** Cancelar while listening: the microphone stops and nothing is transcribed or sent. */
    _chatMicCancel() {
      clearTimeout(this._chatRecTimer);
      if (this._chatRec) this._chatRec.cancel();
      this._chatRec = null;
      this._setChat({ rec: null, error: "" });
    }

    /** Leaving the chat stops the microphone. */
    _chatStop() {
      clearTimeout(this._chatRecTimer);
      if (this._chatRec) this._chatRec.cancel();
      this._chatRec = null;
      if (this._chat && this._chat.rec) this._chat = { ...this._chat, rec: null };
    }

    /** After each render: the chat scrolls to the newest message. */
    _chatAfterRender() {
      if (!this._chatScroll || this._sheet !== "chat") return;
      this._chatScroll = false;
      const log = this.renderRoot.querySelector(".chat-log");
      if (log) log.scrollTop = log.scrollHeight;
    }
  };
