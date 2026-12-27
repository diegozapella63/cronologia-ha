import { historicoNaMemoria } from "./historico-memoria.js";
import { LitElement, html, svg, nothing, unsafeSVG, unsafeCSS, repeat, live } from "../vendor/lit-all.min.js";
import "./teclas.js"; // 1.133.0: o Tab e as setas no computador (o mesmo arquivo em todos os apps)
import "./abanova.js"; // a tela numa aba nova pelo botão do meio (o mesmo arquivo em todos os apps)
import "./dobrartudo.js"; // Abrir tudo e Fechar tudo (o mesmo arquivo em todos os apps)
import "./semcorte.js"; // 1.174.0: o texto dos botões nunca é cortado (o mesmo arquivo em todos os apps)
import { usagePanel, usageStyles, aiLabel } from "./usage-panel.js";
import { USO_NOMES } from "./uso-nomes.js"; // o nome de cada tipo no Uso da IA
import { equipPickerStyles } from "./equip-picker.js";
import { themePicker, colorPicker, lookStyles, colorOfDay } from "./look.js";
import { datePickField } from "./datepick.js";
import { calendarStyles } from "./calendar.js";
import { estilosMarca } from "./data-no-nome.js";
import { diaSemFrase, TituloDataMixin } from "./titulo-data.js"; // 1.233.0: a data escrita no nome
import { LembrarMixin } from "./lembrar.js"; // 1.234.0
import { ICONS } from "./icons.js";
import { MemoriaIaMixin, memoriaIaStyles } from "./memoria-ia.js";
import { BuscaMixin, buscaStyles, naoVeio, temTudo } from "./busca.js";
import { GuardaMixin, guardaStyles } from "./guarda.js";
import { DadosAvisoMixin, dadosAvisoStyles } from "./dados-aviso.js"; // os dados que não abriram ou não estão sendo guardados
import { comeco, comecoStyles } from "./comeco.js"; // o «Vamos começar» da casa nova
import { ensureFonts } from "./fonts.js";
import { appIcon } from "./appicon.js";
import { swipeStart, swipeEnd, slideIn } from "./swipe.js";
import { styles, extraStyles } from "./styles.js";
import { calStyles } from "./cal-styles.js";
import { parentHass, detectDark } from "./api.js";
import { EventStore, eventsOfDay, layoutDay, linhasDoBloco, onDay, atSameStart } from "./events.js";
import { parseICS } from "./ics.js";
import { Recorder, micError, VOICE_RATE, VOICE_MAX_S } from "./voice.js";
import { KIND_UI, ModelsMixin, byPeriod, partLeft, saiNome } from "./models.js";
import { ChatMixin } from "./chat-panel.js";
import { chatStyles, chatFiles, chatAberto, chatFresh } from "./chat.js";
import { everyLabel, periodInfo, periodOfHour, NOW_CARDS, nowOrder, PERIODS, personCalendar, NOVOS, foldText, CADA_MAX, cadaVale, cadaDaRegra, rruleDe, ondeDe } from "../../cronologia/rootfs/app/lib/kinds.js";
import { plataforma, ordemCalendarios } from "../../cronologia/rootfs/app/lib/cores.js";
import { seriesDe, comparar } from "../../cronologia/rootfs/app/lib/series.js"; // 1.221.0: o que do .ics já está no calendário
import { noDiaCerto, fimDoMes, noFimDoMes } from "../../cronologia/rootfs/app/lib/repeticao.js"; // 1.221.0: do dia 29 em diante, o último dos meses curtos
import { RewardsMixin } from "./rewards.js";
import { definir as definirFeriados, feriado as feriadoNacional } from "../../cronologia/rootfs/app/lib/feriados.js"; // 1.190.0
// 1.192.0 (a revisão das configurações, o dono: «Sim, todos»): Opções › Feriados desligado, nenhum feriado na tela nem
// rotina pulada por ele (o feriadosOn vem das opções a cada pintura)
let feriadosOn = true;
const feriado = (d) => (feriadosOn ? feriadoNacional(d) : null);
import { TasksMixin, TODO_COLOR } from "./tasks.js";
import { MemoriaMixin, memoriaStyles, recolherMs } from "./memoria-card.js";
import { AgoraResumoMixin, agoraResumoStyles, filaDoAgora } from "./agora-resumo.js"; // 1.182.0: a folhinha e o Resumo do Agora
import { AnexosMixin, anexosStyles } from "./anexos-ui.js"; // 1.193.0: os Anexos das contas, manutenções e remédios
import { MedInfoMixin, medInfoStyles } from "./medinfo-ui.js"; // 1.204.0: Informações médicas nos remédios
import { AvisarMixin } from "./avisar-ui.js"; // 1.235.0: o Avisar antes
import { TempoMixin } from "./tempo-ui.js"; // 1.237.0: a chuva nos compromissos e os avisos do INMET
import { SairMixin } from "./sair-ui.js"; // 1.238.0: a hora de sair para o compromisso
import { DiaristaMixin } from "./diarista-ui.js"; // 1.242.0: o dia da diarista
import { EtiquetaMixin } from "./etiqueta-ui.js"; // 1.236.0: a Etiqueta de encostar
import { FolhaMixin } from "./folha-ui.js"; // 1.236.0: Levar para o médico
import { MudouMixin } from "./mudou.js"; // 1.221.0: outra pessoa mudou o compromisso com a janela aberta
import { SonoMixin } from "./sono-ui.js"; // 1.232.0: A noite (o Google Health do Home Assistant)
import { EstoqueMixin } from "./estoque-ui.js"; // 1.232.0: quanto resta do remédio
import { cleanBlocos, cleanPedido, cleanQuadro, PainelMixin, painelStyles, TEMPO_IC } from "./painel.js";
import { DataMixin } from "./datapanel.js";
import { ApagadosMixin } from "./apagados.js"; // 1.231.0: Dados › Apagados
import { CopiasMixin } from "./copias.js"; // 1.231.0: Dados, as cópias antigas no Google
import { aboutPage, aboutStyles } from "./about.js";
import { timeField, dateField, dateText } from "./whenpick.js";
import { paintFieldVals } from "./campovalor.js";
import { offFold } from "./offfold.js";
import { campoRecusado } from "./teclado.js"; // 1.146.0: o campo obrigatório recusado (o foco só no computador)
import { MENU, CONFIG_TABS, viewOf, pathOf, canonPath, underMore, moreTitle, openTab, openRoom, watchHaPath, haLink, janelaDe, novoDoCaminho } from "./routes.js";
import { renderCronologiaGraficos, renderCronologiaRelatorio, renderGraficosOrdem, renderRelatorioOrdem, graficosRelatorioStyles, relFiltroInicial } from "./graficos-relatorio.js";
import { ordemJanela, semCartoes } from "./ordem-cartoes.js";
import { outroBotao, outroLinha, outroSai, quanto, faixa, datasLinha, datasTexto } from "./outro.js"; // 1.219.0: o Outro das frequências e dos períodos
import { calLabel, emCal, noCal, calOpcoes, corCal, corPessoa } from "./donos.js";
import { BUSCA_LISTA, janelaBusca } from "./lateral.js";
import { TIPOS_LIDOS, camposLidos } from "./lidos.js";
import {
  PALETTE,
  colorById,
  nearestColor,
  autoColor,
  colorVars,
  hexToRgba,
  fold,
  foldKeepLength,
  plural,
  clip,
  cap,
  splitLinks,
  WEEKDAYS,
  WEEKDAYS_SHORT,
  weekDaysOf,
  withWeekDays,
  comCada,
  firstWeekDay,
  MONTHS,
  ymd,
  hm,
  fromYmd,
  startOfDay,
  addDays,
  addMonths,
  sameDay,
  dayDiff,
  startOfWeek,
  isoLocal,
  dayLabel,
  dateLong,
  dateShort,
  untilLabel,
  durationLabel,
  REPEATS,
  repeteNome,
  rruleLabel,
  freqOf,
  abriuNaVez,
  diaDaSerie,
  naoDeu,
  semResposta,
  daquiA,
  tempoDoAviso,
  prepareImage,
} from "./util.js";

const THEME_KEY = "cronologia.theme";
const MODE_KEY = "cronologia.mode";
const F = { CREATE: 1, DELETE: 2, UPDATE: 4 };
const has = (features, bit) => (Number(features) & bit) === bit;
const HOUR_H = 48;
// 1.92.2: the Tela cheia only from this width on (the same as the MemorIA, and where the sheet goes beside the cards)
const FULL_MIN = 1100;
// 1.95.0: ?painel=1, the panel of the Tela cheia inside another app (the CorrerIA, beside its Conversa): always in the
// Tela cheia, at any width, without the button to leave it (the app around it has its own)
const EMBED = (() => {
  try {
    return typeof location !== "undefined" && new URLSearchParams(location.search).has("painel");
  } catch {
    return false;
  }
})();
// 1.97.0: ?conversa=1 (the CorrerIA 1.4.0): the buttons of its Conversa and of its Sair da tela cheia in the top of the
// panel, in place of its strip at the side; they tell the page around (postMessage {painel: "conversa" | "sair"}), and it
// tells back whether its Conversa is open and how many of its answers are new ({conversa: {aberta, novidade, novas}})
const EMBED_CHAT = (() => {
  try {
    return EMBED && new URLSearchParams(location.search).has("conversa");
  } catch {
    return false;
  }
})();
// 1.151.0 («Adicionar pelo CorrerIA»; o dono: "não queria escrever as telas do zero no correria para inserir, ele deveria
// abrir a tela do próprio app"): ?novo=<tipo>&janela=1 ({tipo}), a página só com a janela de cadastro do tipo, dentro de um
// quadro do CorrerIA: sem a barra de baixo, a lateral e o alto, sem entradas no histórico (o Voltar é do CorrerIA) e com os
// avisos {novo: "pronto" | "salvo" | "fechou", tipo} para a página em volta
const JANELA = typeof location !== "undefined" ? janelaDe(location.search) : null;
// 1.151.2: o histórico da janela na memória (a caixa de seleção e a de horário também não tocam no do navegador)
if (JANELA && typeof window !== "undefined") historicoNaMemoria(window);
// the types of the + of this app (the novos of the correria.json)
const NOVOS_TIPOS = new Set(NOVOS.map((n) => n.tipo));
/* 1.180.0 (o dono: "em telas maiores essas telas de adicionar de todos os apps poderiam ter largura pelo menos o dobro
   maior, até para ter mais espaço para os botões, isso vale para TODOS os APPS"): as janelas de adicionar e de editar
   (.sheet.larga, até 1280 px a partir de 1000 px); a ficha, as confirmações, as listas curtas e a Conversa ficam como estão */
export const JANELAS_LARGAS = new Set(["form", "todo", "pessoa", "demerit", "calendar", "catbulk", "extra", "prize", "import", "rvtodo"]);

// the name of the group comes from lib/cores.js (1.213.0: the server sorts the calendars the same way, for the colors of
// the people); here, the icon of each
const PLATFORM_IC = { google: "calendar-days", caldav: "server", ms365_calendar: "briefcase", o365: "briefcase", remote_calendar: "link", ics_calendar: "link", holiday: "party-popper", workday: "briefcase", todo: "list-checks" };
const platformOf = (pl) => ({ label: plataforma(pl), icon: PLATFORM_IC[pl] || "calendar" });

const icon = (name, cls = "") =>
  html`<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name] || ICONS.calendar)}</svg>`;

// 1.82.0 (padrão da família): an icon on every title (of each screen, each window, each option and each field), every
// section folds with a tap on its heading and each field of choices of a window with a tap on its title (the device
// keeps the closed ones)
const PAGE_IC = { Hoje: "clock-3", Agora: "clock-3", Recompensas: "trophy", "Pontuação": "award", Rotinas: "repeat", "Gráficos": "chart-column", "Relatório": "clipboard-list", Mais: "ellipsis", "Calendários": "layers", "Calendário": "calendar-days", Avisos: "bell-ring", "Férias": "plane", "Família": "users", "Configurações": "settings-2", Sobre: "info" };
/** The icon of a window, by its title. */
export const sheetIc = (t = "") =>
  /^Apagar/.test(t) ? "trash" : /^Comprei/.test(t) ? "package" : /^Mudar|^Editar/.test(t) ? "pencil" : /^Adicionar|^Novo|^Nova/.test(t) ? "plus" : /^Prêmio/.test(t) ? "gift" : /^Extrato|^Pontos/.test(t) ? "trophy" :
  /^Versões/.test(t) ? "archive-restore" : /^Backups/.test(t) ? "archive" : /^Trazer|^Revisar/.test(t) ? "list-checks" : /^Quem fez/.test(t) ? "users" : /^Feito em parte/.test(t) ? "circle-pause" : /^Qualquer hora/.test(t) ? "clock" : /^Personalizar/.test(t) ? "sliders-horizontal" :
  /Outlook|^Exportar/.test(t) ? "external-link" : /^Ordem/.test(t) ? "grip-vertical" : /calendário/i.test(t) ? "calendar-days" : /^Manutenção/.test(t) ? "wrench" : /^Lendo/.test(t) ? "scan-text" :
  /^Levar para o médico/.test(t) ? "stethoscope" : /^Falar|disse/.test(t) ? "mic" : /^Colar/.test(t) ? "clipboard-paste" : /^Tarefa/.test(t) ? "list-checks" : /^Conversa/.test(t) ? "message-circle" : "calendar";
/** The icon of the title of an option or of a field, by its words (when its template brings none). */
const LABEL_IC = [
  [/^WhatsApp|^Preparar a mensagem/, "message-circle"], [/^Pôr o pagamento/, "receipt"], [/hora de sair/, "car"], [/^Mostrar o tempo/, "cloud-sun"], [/se vai chover$/, "cloud-rain"], [/^Avisos de tempestade/, "cloud-lightning"], [/^Região$/, "map-pin"],
  [/^Tipo/, "layout-grid"], [/^Tocar no silencioso/, "bell-ring"], [/^Etiqueta de encostar/, "nfc"], [/^Receitas/, "paperclip"], [/^Tenho em casa|^Quantos você comprou/, "package"], [/^Sai a cada dose/, "pill"], [/^Cor do dia/, "calendar"], [/^Cor/, "palette"], [/^Usar IA|^IA usada|Trazer de mensagem/, "sparkles"], [/CorrerIA/, "zap"], [/sensores/i, "activity"],
  [/Trechos no Agora/, "notebook-pen"], [/^A noite no Agora/, "moon"], [/^O que sai na agenda/, "tv"], [/^Fala/, "mic"], [/^Usar a integração/, "blocks"], [/^Mostrar n[oa] (calendário|agenda)/, "calendar-check"],
  [/^Mostrar na tela inicial/, "smartphone"], [/Tarefas|^Lista|^Tarefa/, "list-checks"], [/^Local|^Onde$/, "map-pin"], [/^De férias/, "plane"],
  [/^Mesada/, "wallet"], [/recompensas|^Marcar|pontos|^Pontos|placar|ganha|^Quantos pontos/i, "trophy"], [/^Se .* vencer/, "crown"], [/^Resultado|^Lembrete|^Avisar|^Aviso/, "bell"],
  [/^Pessoas|^Quem|^De quem|participa/, "users"], [/^Para conversar/, "message-circle"], [/^Para ler fotos/, "scan-text"], [/^Para pesquisar/, "search"], [/^Chave/, "key"], [/^O que adicionar/, "layout-grid"], [/^Código do voo/, "plane"], [/^Data do voo/, "calendar-days"], [/^Voltar para a folha/, "hourglass"], [/^Calendário|^Adicionar em|^Onde guardar/, "calendar-days"], [/^Observações|^O que foi feito/, "notebook-pen"],
  [/^Título|^Nome|^O que f/, "pencil"], [/^Quando|^Começa|^Primeir|^Próxima vez|^Data$|^Vence|^Feito pela/, "calendar-clock"], [/^Horário/, "clock"], [/^De$|^Até|^Período/, "calendar-range"], [/^Repet|^A cada/, "repeat"],
  [/^Dose/, "pill"], [/^Informações médicas/, "stethoscope"], [/^Perfil/, "user-round"], [/^Valor/, "wallet"], [/^Categoria/, "layers"], [/^Caminho/, "smartphone"], [/^Mensagem/, "message-square-text"],
  [/^Cômodo/, "door-open"], [/^Conta$/, "receipt"], [/^Anexos/, "paperclip"], [/^Detalhes/, "info"], [/feriados/i, "party-popper"], [/^Ninguém em casa/, "plane"], [/Notebook/, "notebook-pen"], [/tela cheia/i, "maximize"], [/^Manutenções/, "wrench"], [/^Rotina/, "spray-can"], [/lista|tarefas/i, "list-checks"], [/^Equipamento|^Bem/, "package"], [/^Calendários/, "layers"], [/^Opções$/, "toggle-right"],
];
const labelIc = (t) => (LABEL_IC.find(([re]) => re.test(t)) || [0, "circle-check"])[1];
const svgNode = (name, cls) => {
  const t = document.createElement("template");
  t.innerHTML = `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.calendar}</svg>`;
  return t.content.firstChild;
};
const FOLD_KEY = "cronologia-fechadas";
const LADO_CURTO = "cronologia-lado-curto"; // 1.223.0: a barra lateral recolhida, em cada aparelho
const MOSAICO_LINHA = 2; // 1.155.0: a linha da grade do mosaico do Agora, em px
const MOSAICO_VAO = 18; // o vão entre os cartões (a margem de baixo de cada um)
const SETA_BORDA = 19; // 1.155.0: a seta de um cartão que fecha, da borda direita dele (a borda e o respiro de 18 px)
const FIELD_KEY = "cronologia-campos";
// 1.221.0: o campo que mudou de nome (a chave dele, pela fieldKeyOf) continua fechado em quem o fechou
const CAMPO_ERA = { Repetir: "Repete", "Frequência": "Repete", Nota: "Observaçõe", "Observação": "Observaçõe", Quando: "Começa", Data: "Começa" };
/** The heading of a card (Mais and the cards of the Agora): its first child, one of these. */
const HEAD = ".mais-head, .meds-head, .bills-head, .chores-head, .prize-head, .sec-head";
export const foldKeyOf = (card) => {
  if (!card) return "";
  const head = card.firstElementChild && card.firstElementChild.matches(HEAD) ? card.firstElementChild : null;
  const t = head && (head.querySelector("h2, .overline") || head);
  return card.id || (card.dataset && card.dataset.card) || (t ? t.textContent.trim() : "");
};
export const fieldKeyOf = (field) => {
  const l = field && field.querySelector(":scope > .flabel, :scope > .flabel-row > .flabel");
  return l ? l.textContent.trim().replace(/\s*[(·].*$/, "").replace(/s$/, "") : "";
};
const keptSet = (key) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch (e) {
    return new Set();
  }
};
const keep = (key, set) => {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch (e) {
    /* private window: only for now */
  }
};

const local = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* private mode etc. */
    }
  },
};

const svgLine = (x1, y1, x2, y2, cls) => svg`<line class=${cls} x1=${x1} y1=${y1} x2=${x2} y2=${y2}></line>`;
const svgPath = (d, cls) => svg`<path class=${cls} d=${d}></path>`;

const timeRange = (e) => (e.allDay ? "Dia todo" : `${hm(e.start)} – ${hm(e.end)}`);
const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

class CronologiaApp extends DiaristaMixin(SairMixin(TempoMixin(FolhaMixin(EtiquetaMixin(AvisarMixin(LembrarMixin(TituloDataMixin(EstoqueMixin(SonoMixin(MudouMixin(MedInfoMixin(AnexosMixin(AgoraResumoMixin(DadosAvisoMixin(GuardaMixin(BuscaMixin(MemoriaIaMixin(PainelMixin(ChatMixin(CopiasMixin(ApagadosMixin(DataMixin(MemoriaMixin(TasksMixin(RewardsMixin(ModelsMixin(LitElement))))))))))))))))))))))))))) {
  static properties = {
    _ladoCurto: { state: true }, // 1.223.0: a barra lateral recolhida
    _busca: { state: true }, // 1.131.0: a busca rápida ({chave: texto})
    _sair: { state: true }, // 1.131.0: «Salvar as mudanças?»
    _csel: { state: true },
    _desk: { state: true },
    _wide: { state: true },
    _full: { state: true },
    _conv: { state: true },
    _quadro: { state: true },
    _blocos: { state: true },
    _pedido: { state: true },
    _pnBusca: { state: true },
    _pnBuscaAberta: { state: true },
    api: { attribute: false },
    env: { attribute: false },
    _ready: { state: true },
    _bootError: { state: true },
    _online: { state: true },
    _haFora: { state: true },
    _path: { state: true },
    _sheet: { state: true },
    _form: { state: true },
    _falta: { state: true }, // 1.146.0: o campo obrigatório que o Salvar recusou vazio (a borda vermelha)
    _toast: { state: true },
    _theme: { state: true },
    _dark: { state: true },
    _now: { state: true },
    _cursor: { state: true },
    _mode: { state: true },
    _query: { state: true },
    _cam: { state: true },
    _ver: { state: true },
    _home: { state: true },
  };

  static styles = [styles, extraStyles, calStyles, aboutStyles, graficosRelatorioStyles, unsafeCSS(usageStyles), unsafeCSS(lookStyles), unsafeCSS(calendarStyles), unsafeCSS(estilosMarca({ cor: "var(--rv-accent-soft)", fundo: "var(--rv-bg)", canto: "var(--rv-r-ctl)", letra: "18px", peso: 600 })), unsafeCSS(equipPickerStyles), unsafeCSS(chatStyles), memoriaStyles, painelStyles, unsafeCSS(memoriaIaStyles), unsafeCSS(buscaStyles), unsafeCSS(guardaStyles), unsafeCSS(dadosAvisoStyles), unsafeCSS(comecoStyles), agoraResumoStyles, anexosStyles, unsafeCSS(medInfoStyles)];

  constructor() {
    super();
    this._busca = {};
    this.api = null;
    this.env = null;
    this._ready = false;
    this._bootError = null;
    this._online = true;
    this._haFora = false; // o app sem o Home Assistant
    // an old address (kept in the history by an earlier version) becomes the new one
    this._path = canonPath((history.state && history.state.rvPath) || "");
    if (history.state && history.state.rvPath != null && history.state.rvPath !== this._path) history.replaceState({ ...history.state, rvPath: this._path }, "");
    // 1.151.0: the window of a type inside the CorrerIA ({tipo}); null: the app of always
    this._janela = JANELA;
    // a notification of the placar: the app opens on Recompensas (not in the window of the CorrerIA: its address is not read)
    const open = this._janela ? null : openTab();
    if (open) {
      this._path = open;
      history.replaceState({ ...(history.state || {}), rvDepth: 0, rvPath: open }, "");
      // 1.109.1 (the owner: "não abre filtrando na aba de rotinas somente daquele cômodo"): the room of the link in the search
      const r = openRoom();
      if (r) this._catQ = r;
    }
    this._sheet = null;
    this._form = null;
    this._toast = null;
    this._theme = local.get(THEME_KEY, "auto");
    this._dark = false;
    this._now = Date.now();
    this._cursor = startOfDay(new Date());
    this._mode = local.get(MODE_KEY, "mes");
    this._query = "";
    this._cam = null;
    this._ver = 0;
    this._home = null;
    this._states = {};
    this._entities = {};
    this._devices = {};
    this._prefs = { calendars: {}, app: {} };
    this._medInfo = {};
    this._medBusy = false;
    this._medErr = "";
    this._ai = { ready: false, images: false, entities: [] };
    this._aiAt = 0;
    this._user = { name: "" };
    this._version = "";
    this._showAllDay = false;
    this._scrollWeek = true;
    this._onPopState = this._onPopState.bind(this);
    this._onVisible = this._onVisible.bind(this);
    this._mql = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    this._onScheme = () => this._syncDark();
    // computador (1000 px or more, the same as the CSS): Agora in two columns
    this._deskMq = window.matchMedia ? window.matchMedia("(min-width: 1000px)") : null;
    this._desk = !!(this._deskMq && this._deskMq.matches);
    this._onDesk = () => (this._desk = !!this._deskMq.matches);
    // 1.87.0: Tela cheia of Agora; leaving the fullscreen of the browser (its own Esc, the Voltar of the phone) leaves it too.
    // 1.92.2: only on a big screen (1100 px or more, like the MemorIA): the button, and a screen that gets narrow leaves it
    this._embed = EMBED;
    this._conv = null; // {aberta, novidade, novas}: the Conversa of the CorrerIA around, for its button (1.97.0)
    this._embedChat = EMBED_CHAT;
    this._quadro = null; // 1.121.0: {titulo, linhas: [{nome, valor, destaque}], n, de}: what the CorrerIA shows in the panel now
    // 1.124.0: the two blocks of the CorrerIA 1.50.0 ({esquerda, meio}); undefined: nothing came (the panel of always)
    this._blocos = undefined;
    this._placarDito = undefined; // what the CorrerIA was told about the Placar (can it be one of its lists)
    this._pedido = null; // 1.125.0: the quick request of the panel ({texto, enviando, resposta, confirmar, erro})
    this._pedidoFim = 0;
    this._onSlotResize = () => {
      if (this._tellChatSlot) this._tellChatSlot();
      this._mosaicoDepois(); // 1.155.0: o mosaico do Agora, de novo na largura nova
    };
    this._onParentMsg = (ev) => {
      if (this._janela) return this._janelaOrdem(ev);
      if (!EMBED_CHAT || ev.origin !== location.origin || ev.source !== window.parent) return;
      // 1.121.0: the Quadro de sensores of the CorrerIA 1.47.0 ({quadro: {titulo, linhas, n, de}}; null takes the card away)
      if (ev.data && typeof ev.data === "object" && "quadro" in ev.data) this._quadro = cleanQuadro(ev.data.quadro);
      // (not its own {painel: "pronto", blocos: 2}, which comes back when there is no page around)
      if (ev.data && typeof ev.data === "object" && "blocos" in ev.data && !("painel" in ev.data)) this._blocos = cleanBlocos(ev.data.blocos);
      if (ev.data && typeof ev.data === "object" && "pedido" in ev.data && !("painel" in ev.data)) this._setPedido(cleanPedido(ev.data.pedido));
      const c = ev.data && ev.data.conversa;
      if (!c || typeof c !== "object") return;
      // 1.150.0: recolher_ms, the Recolher of its Conversa (the CorrerIA 1.85.0), also the time of the Anotações opened here
      // 1.152.0: adicionar, o Adicionar daqui do alto (o CorrerIA 1.87.0 diz quando há um app da família para criar algo)
      // 1.184.0: fixa, a Conversa fixada lá (o alfinete; o CorrerIA 1.114.0): o Anotações não a fecha, e as duas ficam uma embaixo da outra
      // 1.193.0: o YouTube do CorrerIA 1.120.0 (youtube: ligado lá; youtube_aberto: no lugar da Conversa)
      // 1.221.0: novas, quantas mensagens a pessoa não leu (o CorrerIA 1.158.0; um de antes só manda a novidade)
      const now = { aberta: !!c.aberta, novidade: !!c.novidade, novas: Math.max(0, Math.trunc(Number(c.novas)) || 0), pedir: !!c.pedir, recolher_ms: recolherMs(c.recolher_ms), adicionar: !!c.adicionar, fixa: !!c.fixa, youtube: !!c.youtube, youtube_aberto: !!c.youtube_aberto };
      const antes = this._conv;
      if (!antes || ["aberta", "novidade", "novas", "pedir", "recolher_ms", "adicionar", "fixa", "youtube", "youtube_aberto"].some((k) => antes[k] !== now[k])) this._conv = now;
      this._memoConversa(antes, now);
    };
    this._full = EMBED;
    this._wideMq = window.matchMedia ? window.matchMedia(`(min-width: ${FULL_MIN}px)`) : null;
    this._wide = !!(this._wideMq && this._wideMq.matches);
    this._onWide = () => {
      this._wide = !!this._wideMq.matches;
      if (!this._wide && this._full && !this._embed) this._setFull(false);
    };
    this._onFsChange = () => {
      const d = this._fsDoc;
      if (d && d.fullscreenElement) this._fsOn = true;
      else if (this._fsOn) {
        this._fsOn = false;
        if (this._full) this._setFull(false);
      }
    };
  }

  // ------------------------------------------------------------ lifecycle

  connectedCallback() {
    super.connectedCallback();
    this._ladoCurto = local.get(LADO_CURTO, false) === true;
    this.toggleAttribute("lado-curto", this._ladoCurto);
    ensureFonts();
    window.addEventListener("popstate", this._onPopState);
    window.addEventListener("keydown", this._onKey);
    if (EMBED_CHAT) window.addEventListener("keydown", this._onBipNfce, true);
    window.addEventListener("message", this._onParentMsg);
    window.addEventListener("resize", this._onSlotResize);
    // the CorrerIA tells back whether its Conversa is open; 1.124.0: this panel has the two blocks, and whether the Placar shows
    // 1.145.0: the nine blocks (the CorrerIA 1.76.0), and which of the fixed ones have something to show (tem)
    if (EMBED_CHAT) this._tellParent("pronto", { blocos: 9, placar: this._placarAqui(), tem: this._fixosTem(), youtube: true });
    // 1.109.1: /app/<slug>/mais/rotinas (the link of a round of the CorrerIA): the panel of the Home Assistant passes the rest
    // of the address by message, also to a screen that was already open
    if (!EMBED && !this._janela) {
      this._stopHaPath = watchHaPath((p) => {
        // 1.137.0: também as telas da barra lateral (a aba nova do botão do meio do mouse)
        if (p === "/buscar") return this._toSearch();
        // 1.151.0: /app/<slug>/novo/<tipo> (o CorrerIA sem o tela): a janela do tipo, assim que o app tiver os dados
        const tipo = novoDoCaminho(p);
        if (tipo) return this._novoPede(tipo);
        const to = haLink(p) || { path: canonPath(p), room: "" };
        if (to.room) this._catQ = to.room;
        if (to.path !== this._path) this._go(to.path);
        else this.requestUpdate();
      });
    }
    document.addEventListener("visibilitychange", this._onVisible);
    if (this._mql && this._mql.addEventListener) this._mql.addEventListener("change", this._onScheme);
    if (this._deskMq && this._deskMq.addEventListener) this._deskMq.addEventListener("change", this._onDesk);
    if (this._wideMq && this._wideMq.addEventListener) this._wideMq.addEventListener("change", this._onWide);
    this._tick = setInterval(() => (this._now = Date.now()), 30000);
    this._themeTimer = setInterval(() => this._syncDark(), 3000);
    this._syncDark();
    if (this.api && !this._started) this._start();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._stopHaPath) this._stopHaPath();
    if (this._stopTeclas) this._stopTeclas();
    window.removeEventListener("popstate", this._onPopState);
    window.removeEventListener("keydown", this._onKey);
    if (EMBED_CHAT) window.removeEventListener("keydown", this._onBipNfce, true);
    clearTimeout(this._bipTimer);
    window.removeEventListener("message", this._onParentMsg);
    window.removeEventListener("resize", this._onSlotResize);
    document.removeEventListener("visibilitychange", this._onVisible);
    if (this._mql && this._mql.removeEventListener) this._mql.removeEventListener("change", this._onScheme);
    if (this._deskMq && this._deskMq.removeEventListener) this._deskMq.removeEventListener("change", this._onDesk);
    if (this._wideMq && this._wideMq.removeEventListener) this._wideMq.removeEventListener("change", this._onWide);
    if (this._fsDoc) this._fsDoc.removeEventListener("fullscreenchange", this._onFsChange);
    clearInterval(this._tick);
    clearInterval(this._themeTimer);
    this._toastTimer?.();
    clearTimeout(this._memoBack);
    this._stopStream();
    if (this._store) this._store.dispose();
  }

  willUpdate(changed) {
    if (changed.has("api") && this.api && !this._started && this.isConnected) this._start();
  }

  /** 1.97.0: to the CorrerIA around (?painel=1&conversa=1): "conversa" (open or close its Conversa) or "sair". */
  _tellParent(acao, extra = {}) {
    try {
      window.parent.postMessage({ painel: acao, ...extra }, location.origin);
    } catch {
      /* nothing around */
    }
  }

  /** 1.97.0: Ctrl+Espaço opens the Conversa, and closes it when open (inside the CorrerIA, its Conversa). */
  _toggleChatKey() {
    if (EMBED_CHAT) return this._tellParent("conversa"), true;
    if (this._sheet === "chat") return this._closeSheet(), true;
    if (this._sheet || !this._aiOn() || !(this._ai && this._ai.ready)) return false;
    this._openChat();
    return true;
  }

  /** 1.208.0: na Tela cheia do CorrerIA (?painel=1), captura bip de leitor QR/código de barras NF-e/NFC-e mesmo sem campo focado. */
  _bipLimpar() {
    this._bipBuf = "";
    this._bipUlt = 0;
    clearTimeout(this._bipTimer);
    this._bipTimer = 0;
  }

  _ehCupomNfce(texto) {
    const t = String(texto || "").trim();
    if (!t || /\n/.test(t)) return false;
    const chOk = (ch) => {
      if (!/^\d{44}$/.test(ch)) return false;
      const uf = Number(ch.slice(0, 2)), mes = Number(ch.slice(4, 6)), mod = ch.slice(20, 22);
      if (uf < 11 || uf > 53 || mes < 1 || mes > 12 || (mod !== "55" && mod !== "65")) return false;
      let soma = 0, peso = 2;
      for (let i = 42; i >= 0; i--) { soma += Number(ch[i]) * peso; peso = peso === 9 ? 2 : peso + 1; }
      const r = soma % 11;
      return (r < 2 ? 0 : 11 - r) === Number(ch[43]);
    };
    if (/^https?:\/\/\S+$/i.test(t)) {
      const m = t.match(/\d{44}/);
      if (m && chOk(m[0])) return true;
      return /(?:sefaz|sef\.|fazenda|nfe|nfce|sat\.)/i.test(t) && /[?&](?:p|chNFe|chave)=/i.test(t);
    }
    return /^[\d\s.\-/]+$/.test(t) && chOk(t.replace(/\D/g, ""));
  }

  _onBipNfce = (e) => {
    if (!EMBED_CHAT || this._sheet || this._cam) { if (this._bipBuf) this._bipLimpar(); return; }
    const el = (e.composedPath && e.composedPath()[0]) || e.target;
    if (el && el.closest && el.closest("input, textarea, select, [contenteditable]")) { if (this._bipBuf) this._bipLimpar(); return; }
    if (e.key === "Shift" || e.key === "AltGraph" || e.key === "CapsLock" || e.key === "Dead") return;
    if (e.ctrlKey || e.altKey || e.metaKey) { if (this._bipBuf) this._bipLimpar(); return; }
    const agora = Date.now();
    if (this._bipBuf && agora - (this._bipUlt || 0) > 180) this._bipLimpar();
    const enviar = () => {
      const v = String(this._bipBuf || "").trim();
      this._bipLimpar();
      if (this._ehCupomNfce(v)) this._tellParent("nfce", { texto: v });
    };
    if (e.key === "Enter" || e.key === "Tab") {
      if ((this._bipBuf || "").length >= 10 && this._ehCupomNfce(this._bipBuf)) {
        e.preventDefault();
        e.stopPropagation();
        enviar();
        return;
      }
      this._bipLimpar();
      return;
    }
    if (e.key.length === 1) {
      this._bipBuf = (this._bipBuf || "") + e.key;
      this._bipUlt = agora;
      if (this._bipBuf.length > 500) { this._bipLimpar(); return; }
      if (this._bipBuf.length >= 8 && (/^https?:/i.test(this._bipBuf) || /^\d{8,}$/.test(this._bipBuf))) {
        if (e.key === " " || e.key === "/") e.preventDefault();
      }
      clearTimeout(this._bipTimer);
      if (this._bipBuf.length >= 44) this._bipTimer = setTimeout(enviar, 260);
    } else {
      this._bipLimpar();
    }
  };

  /** "/" opens the search (Calendário › Lista) with the cursor in it, unless something is being typed. */
  _onKey = (e) => {
    if (e.ctrlKey && !e.altKey && !e.metaKey && (e.code === "Space" || e.key === " ")) {
      if (this._toggleChatKey()) e.preventDefault();
      return;
    }
    // Tela cheia: Esc leaves it (a window open over it closes first, by its own Esc)
    if (e.key === "Escape" && this._full && !this._embed && !this._sheet && !this._cam) {
      const t = (e.composedPath && e.composedPath()[0]) || e.target;
      if (!(t && t.closest && t.closest(".sheet"))) this._setFull(false);
      return;
    }
    // 1.98.0: Tela cheia, → and ← step through the next sheets of the MemorIA (unless something is being typed)
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && this._fullOn() && !this._sheet && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      const t = (e.composedPath && e.composedPath()[0]) || e.target;
      if (t && t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
      if (this._memoStep(e.key === "ArrowRight" ? 1 : -1)) e.preventDefault();
      return;
    }
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || this._sheet || this._fullOn()) return;
    const t = (e.composedPath && e.composedPath()[0]) || e.target;
    if (t && t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    // 1.224.0 (a tecla / nos 8 apps): o Procurar da tela em que a pessoa está (o do Agora abre a busca na primeira letra); sem ele, a busca de sempre
    const raiz = this.renderRoot;
    const aqui = raiz && raiz.querySelectorAll ? [...raiz.querySelectorAll(".page .search-box input, .page .busca-rapida input")].find((i) => i.offsetWidth) : null;
    if (aqui) aqui.focus();
    else this._toSearch();
  };

  /** Buscar: the search of Calendário › Lista (from the box of Agora, the sidebar or "/"), the cursor in it. */
  _toSearch(q = null) {
    if (q != null) this._query = q;
    this._focusSearch = true;
    this._mode = "lista"; // not saved: the calendar opens next time as you left it
    if (this._view().name !== "calendar") this._go("/calendario");
    else this.requestUpdate();
  }

  /** When the tabs don't fit, the end where there are more fades, with an arrow. */
  _markTabs() {
    const t = this.renderRoot && this.renderRoot.querySelector(".tabs-wrap > .more-tabs");
    if (!t) return;
    t.parentElement.classList.toggle("tem-esq", t.scrollLeft > 2);
    t.parentElement.classList.toggle("tem-dir", t.scrollLeft + t.clientWidth < t.scrollWidth - 2);
    if (window.ResizeObserver && (!this._tabsRo || this._tabsRo.t !== t)) {
      if (this._tabsRo) this._tabsRo.ro.disconnect();
      const ro = new ResizeObserver(() => this._markTabs());
      ro.observe(t);
      t.querySelectorAll("button").forEach((b) => ro.observe(b));
      this._tabsRo = { t, ro };
    }
  }

  /** The icon before the title of each option and each field that has none of its own (by its words). */
  _labelIcons() {
    const root = this.renderRoot;
    if (!root || !root.querySelectorAll) return;
    for (const l of root.querySelectorAll(".flabel, .row .grow > .label")) {
      if (l.querySelector(":scope > svg") || l.closest(".row:has(> .tile, > .avatar), .now-cards")) continue;
      const t = l.textContent.trim();
      if (t) l.prepend(svgNode(labelIc(t), "lbl-ic"));
    }
  }

  /**
   * Each card with a heading folds; each field of choices of a window too, and Local and Observações (closed: the title
   * and, after it, what is chosen or written, the .fl-val).
   */
  _applyFolds() {
    const root = this.renderRoot;
    if (!root || !root.querySelectorAll) return;
    this._fechadas = this._fechadas || keptSet(FOLD_KEY);
    this._camposFechados = this._camposFechados || new Set([...keptSet(FIELD_KEY)].map((k) => CAMPO_ERA[k] || k));
    for (const card of root.querySelectorAll(".panel")) {
      // 1.200.0 (o dono, com o print do Relatório do CorrerIA: "Tirar opção de retrair, relatório não deve ter essa
      // opção"): os cartões do Relatório ficam sempre abertos, sem a seta
      if (card.closest(".relatorio-tela")) continue;
      const head = card.firstElementChild;
      if (!head || !head.matches(HEAD) || head.matches(".chores-head.sub")) continue;
      head.classList.add("fold-head");
      const key = foldKeyOf(card);
      if (!key) continue;
      const off = this._fechadas.has(key);
      card.classList.add("dobra");
      card.classList.toggle("fechada", off);
      head.setAttribute("role", "button");
      head.setAttribute("tabindex", "-1"); // 1.133.0: os títulos que fecham ficam fora do Tab
      head.setAttribute("aria-expanded", off ? "false" : "true");
    }
    // 1.115.0: every field of a window with a title folds (Título, Quando, Horário, the dates, Dose, Valor too), not only
    // the ones of choices; a field inside another (the Até of Quando) goes with it
    for (const field of root.querySelectorAll(".sheet .field")) {
      const row = field.querySelector(":scope > .flabel-row");
      const lab = row || field.querySelector(":scope > .flabel");
      if (!lab || (row && !row.querySelector(":scope > .flabel")) || (field.parentElement && field.parentElement.closest(".field"))) continue;
      // 1.117.2 (o dono: "títulos principais não retraem"): o nome do que se cria (Título, Tarefa, Conta, O que fazer) e campos marcados com data-sem-dobrar (ex.: Código do voo)
      if (field.querySelector(":scope > .ev-title-input") || field.hasAttribute("data-sem-dobrar")) continue;
      const key = fieldKeyOf(field);
      if (!key) continue;
      const off = this._camposFechados.has(key);
      field.classList.add("dobravel");
      field.classList.toggle("shut", off);
      lab.setAttribute("role", "button");
      lab.setAttribute("tabindex", "-1");
      lab.setAttribute("aria-expanded", off ? "false" : "true");
    }
    this._fieldVals();
  }

  /** The closed fields show what is chosen after the title (data-val on the .flabel, drawn by the CSS; campovalor.js). */
  _fieldVals() {
    paintFieldVals(this.renderRoot);
  }

  _toggleFold(el, field) {
    const key = field ? fieldKeyOf(el.parentElement) : foldKeyOf(el.parentElement);
    if (!key) return;
    const set = field ? this._camposFechados : this._fechadas;
    if (set.has(key)) set.delete(key);
    else set.add(key);
    keep(field ? FIELD_KEY : FOLD_KEY, set);
    // 1.209.1 (o dono: "se eu clico em expandir, o scroll sobe e some o uso da ia, tendo que ir no scroll de novo, pq?
    // parece um bug geral nos apps"): o título tocado fica no mesmo lugar da tela depois do mosaico (o semPular do
    // CorrerIA 1.152.2). No Abrir tudo e no Fechar tudo, que tocam em todos de uma vez, vale o primeiro: o botão fica no lugar.
    // O título fica preso por 1 s: a rolagem mostra o botão de voltar ao topo, e o desenho seguinte refaz o mosaico
    if (!this._seguraLote) {
      this._segura = { el, y0: el.getBoundingClientRect().top, ate: performance.now() + 1000 };
      this._seguraLote = true;
      queueMicrotask(() => (this._seguraLote = false));
      // 1.209.5: no fim do 1 s, solta o título e tira a folga que sobrou (o _aparaFolga espera o título ser solto)
      clearTimeout(this._soltaT);
      this._soltaT = setTimeout(() => this._semPular(), 1050);
    }
    this._applyFolds();
    this._mosaicoDepois(); // 1.155.0: um cartão fechado ou aberto muda o mosaico
  }

  /** 1.209.1: rola a caixa que rola (o main, ou o corpo da janela) para o título tocado voltar a y0. */
  _semPular() {
    const s = this._segura;
    if (!s) return;
    if (!s.el.isConnected || performance.now() > s.ate) {
      this._segura = null;
      this._aparaFolga();
      return;
    }
    const d = Math.round(s.el.getBoundingClientRect().top - s.y0);
    if (Math.abs(d) < 2) return;
    for (let p = s.el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) {
        // 1.209.4: no fim da página, fechar um cartão encurta a página e a rolagem não passa do fim; a folga embaixo dá o
        // espaço que falta para o título ficar no lugar
        const falta = p.scrollTop + d - (p.scrollHeight - p.clientHeight);
        if (falta > 0) this._folga(p, (p._folgaPx || 0) + falta);
        p.scrollTop += d;
        return;
      }
    }
    window.scrollBy(0, d);
  }

  /** 1.209.4: a folga embaixo da caixa que rola (o padding de baixo), px a mais; 0 tira. */
  _folga(p, px) {
    if (p._folgaBase == null) p._folgaBase = parseFloat(getComputedStyle(p).paddingBottom) || 0;
    p._folgaPx = Math.max(0, Math.round(px));
    if (p._folgaPx) {
      p.style.paddingBottom = `${p._folgaBase + p._folgaPx}px`;
      this._folgaEm = p;
    } else {
      p.style.removeProperty("padding-bottom");
      p._folgaBase = null;
      this._folgaEm = null;
    }
  }

  /** 1.209.4: tira a parte da folga que ficou abaixo da tela (a pessoa rolou para cima, ou o cartão abriu de novo): o que
   * está à vista não se mexe, e o fim da página não fica com um vazio. */
  _aparaFolga() {
    const p = this._folgaEm;
    if (!p || !p._folgaPx) return;
    // 1.209.5 (o cr_sempular vermelho só no GitHub, com a folga vazia logo depois de fechar): com o título preso, a folga fica;
    // um desenho no meio (o mosaico, os dados que chegam) não a tira antes da hora. Ela sai quando o título é solto
    const s = this._segura;
    if (s && s.el.isConnected && performance.now() <= s.ate) return;
    const abaixo = Math.floor(p.scrollHeight - p.clientHeight - p.scrollTop);
    if (abaixo > 0) this._folga(p, p._folgaPx - abaixo);
  }

  /**
   * 1.155.0 (o PADROES.md, «Tela grande»; o modelo é o mosaico() dos Gráficos do CorrerIA 1.79.0): no computador, a
   * .now-grade do Agora é um mosaico. As linhas da grade têm 2 px (MOSAICO_LINHA) e cada cartão ocupa as linhas da altura
   * dele com o vão (MOSAICO_VAO, a margem de baixo), então o seguinte entra na coluna mais curta. No fim de cada trecho (até
   * um cartão na largura toda, a Rotina da casa), o último de cada coluna estica até o mais comprido; o fechado não estica.
   * 1.221.0: a folhinha e o Resumo são os dois primeiros da grade do Agora; e nela o que ficou sozinho num trecho (.larga)
   * também ocupa a largura toda, sem a coluna vazia ao lado (1.153.0).
   */
  _mosaico() {
    // 1.179.0 (o dono, no Relatório: "em telas grandes poderia quebrar em 2 colunas, igual fizemos nos outros apps"): o
    // mesmo mosaico também na .rep-grade dos cartões do Relatório
    if (!this.renderRoot) return;
    // 1.209.1: refazer o mosaico tira as alturas por um instante, e a tela encolhida levava a rolagem do main para o alto;
    // ela volta para onde estava
    const main = this.renderRoot.querySelector("main");
    const rolagem = main ? main.scrollTop : 0;
    const agora = this.renderRoot.querySelector(".now-grade");
    if (agora) this._mosaicoDe(agora, true);
    const rel = this.renderRoot.querySelector(".rep-grade");
    if (rel) this._mosaicoDe(rel, false);
    if (main && main.scrollTop !== rolagem) main.scrollTop = rolagem;
  }

  _mosaicoDe(g, agora) {
    const cards = [...g.children];
    cards.forEach((c) => {
      c.style.removeProperty("--mos");
      c.classList.remove("larga");
    });
    g.style.removeProperty("--fechada-h");
    g.classList.remove("mosaico");
    if (agora) this._memoEncher(false); // 1.159.0: a folha do MemorIA medida com as 6 linhas de sempre
    if (!this._desk || getComputedStyle(g).gridTemplateColumns.split(" ").length < 2) return;
    /** As alturas sem esticar. */
    const medir = (quais) => {
      g.classList.add("mosaico", "medindo");
      const hs = quais.map((c) => c.getBoundingClientRect().height);
      g.classList.remove("medindo");
      return hs;
    };
    const alt = medir(cards);
    // 1.160.0 (o dono, com o MemorIA e os Remédios de hoje fechados lado a lado: "deixar do mesmo tamanho, veja que o card
    // tem tamanhos diferentes"): todo fechado com a altura do mais alto dos fechados (o --fechada-h, o min-height deles)
    const fech = cards.map((c, i) => (c.classList.contains("fechada") ? i : -1)).filter((i) => i >= 0);
    if (fech.length > 1) {
      const h = Math.max(...fech.map((i) => alt[i]));
      g.style.setProperty("--fechada-h", `${Math.ceil(h)}px`);
      fech.forEach((i) => (alt[i] = h));
    }
    const linhas = (a) => Math.max(1, Math.ceil((a + MOSAICO_VAO) / MOSAICO_LINHA));
    const span = alt.map(linhas);
    cards.forEach((c, i) => c.style.setProperty("--mos", span[i]));
    const larg = g.getBoundingClientRect().width;
    const fim = (ts) => {
      const ult = new Map();
      ts.forEach((i) => {
        const r = cards[i].getBoundingClientRect();
        const x = Math.round(r.left);
        if (!ult.has(x) || r.bottom > ult.get(x).b) ult.set(x, { i, b: r.bottom });
      });
      const max = Math.max(...[...ult.values()].map((u) => u.b));
      ult.forEach(({ i, b }) => {
        const n = Math.round((max - b) / MOSAICO_LINHA);
        if (n > 0 && !cards[i].classList.contains("fechada")) cards[i].style.setProperty("--mos", span[i] + n);
      });
    };
    // 1.160.3: os trechos pela posição na tela (o dense leva um cartão de depois para o vão de antes do largo)
    const trechos = () => {
      const caixas = cards.map((c) => c.getBoundingClientRect());
      const largos = caixas.filter((r) => r.width > larg * 0.75).map((r) => r.top);
      const ts = new Map();
      caixas.forEach((r, i) => {
        if (r.width > larg * 0.75) return;
        const t = largos.filter((y) => y <= r.top).length;
        ts.set(t, [...(ts.get(t) || []), i]);
      });
      return ts;
    };
    const sos = agora ? [...trechos().values()].filter((ts) => ts.length === 1).flat() : [];
    sos.forEach((i) => {
      cards[i].classList.add("larga");
      span[i] = linhas(medir([cards[i]])[0]);
      cards[i].style.setProperty("--mos", span[i]);
    });
    trechos().forEach(fim);
    if (agora) this._memoEncher(true);
  }

  /** O mosaico depois do desenho (uma vez por quadro). */
  _mosaicoDepois() {
    if (this._mosPede) return;
    this._mosPede = true;
    requestAnimationFrame(() => {
      this._mosPede = false;
      this._mosaico();
      this._semPular();
      this._aparaFolga();
      this._setas();
      this._placarCabe(); // 1.183.3: o placar completo da Tela cheia, grande ou mais baixo
      this._achadosCabem(); // 1.221.0: os achados do Procurar da Tela cheia, dentro da tela
    });
  }

  /**
   * 1.155.0 (o dono, com o print de dois cartões fechados: "está torto o '>'"): a seta de cada cartão que fecha
   * (.panel.dobra > .fold-head::after) fica a SETA_BORDA px da borda direita do cartão, em todos. Ela é desenhada no fim
   * do título, e os títulos vão até lugares diferentes (o cartão com o respiro de 18 px, o .chores sem, o .sec-head com 2
   * px de margem): o --seta-x de cada título acerta a diferença.
   */
  _setas() {
    const raiz = this.renderRoot;
    if (!raiz || !raiz.querySelectorAll) return;
    for (const h of raiz.querySelectorAll(".panel.dobra > .fold-head")) {
      const pr = h.parentElement.getBoundingClientRect();
      const hr = h.getBoundingClientRect();
      if (!hr.width) continue;
      const x = `${Math.round(SETA_BORDA - (pr.right - hr.right))}px`;
      if (h.style.getPropertyValue("--seta-x") !== x) h.style.setProperty("--seta-x", x);
    }
  }

  firstUpdated() {
    if (this._stopTeclas) this._stopTeclas();
    this._stopTeclas = window.tecladoComputador({ raiz: () => this.renderRoot, realce: false, janelas: ".sheet, .sair-caixa", adicionar: ".tab.fab" }); // 1.133.0: o Tab e as setas no computador
    // o Abrir tudo e o Fechar tudo; 1.138.0, nas janelas também, numa linha logo depois do título (o dono: "faltou o abrir
    // tudo e fechar tudo dentro das telas de cadastro")
    // 1.187.1: a ficha do evento tem o .ev-head no lugar do .sheet-head (sem ele, o botão ia para uma linha acima da alça)
    window.dobrarTudo.observar(this.renderRoot, { janelas: [{ janela: ".sheet", cabeca: ".sheet-head, .ev-head", cabecas: ".field.dobravel > [aria-expanded]" }] });
    // 1.138.0 (o dono: "nas telas de configurações o abrir tudo e fechar vale para todas as abas"): por um instante, as
    // Configurações desenham os cartões de todas as abas, e o Abrir tudo e o Fechar tudo tocam em todos
    this.renderRoot.addEventListener("dobrartudo-todas", (e) => {
      this._cfgTodas = !!e.detail.liga;
      this.requestUpdate();
      e.detail.espera = this.updateComplete;
    });
    // 1.174.0 (o dono: "os textos nunca devem cortar nos botões, em todos os apps"): sem o ícone, a linha de baixo, a letra menor
    if (window.semCorte) window.semCorte.observar(this.renderRoot, { botoes: ".seg > button, .btn, .pick, .chip, .model" });
    window.abaNova.ligar(this.renderRoot); // 1.137.0: a tela numa aba nova pelo botão do meio do mouse
    const target = (e) => {
      if (!e.target.closest) return null;
      // a control inside the title (the Dia todo of Horário) is the control's; the field around the title (a <label
      // class="field">, the Título) is not a control
      const ctl = e.target.closest("button, a, input, select, textarea, label:not(.flabel):not(.field)");
      const head = e.target.closest(".panel.dobra > .fold-head");
      if (head) return ctl ? null : [head, false];
      const lab = e.target.closest(".sheet .field.dobravel > .flabel, .sheet .field.dobravel > .flabel-row");
      return lab && !(ctl && lab.contains(ctl)) ? [lab, true] : null;
    };
    this.renderRoot.addEventListener("click", (e) => {
      const t = target(e);
      if (!t) return;
      // the title of a <label class="field">: no focus on the box (no keyboard) when folding
      if (t[1]) e.preventDefault();
      this._toggleFold(t[0], t[1]);
    });
    this.renderRoot.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = target(e);
      if (!t) return;
      e.preventDefault();
      this._toggleFold(t[0], t[1]);
    });
    // 1.209.1: quem rola a tela solta o título preso pelo _toggleFold
    const solta = () => {
      if (!this._segura) return;
      this._segura = null;
      this._aparaFolga();
    };
    this.renderRoot.addEventListener("wheel", solta, { passive: true });
    this.renderRoot.addEventListener("touchmove", solta, { passive: true });
    // 1.209.5: tocar em outro lugar (a barra de rolagem, outro botão) também solta; o toque no título prende de novo no click
    this.renderRoot.addEventListener("pointerdown", solta, { passive: true });
    // 1.209.4: rolar para cima tira a folga que ficou abaixo da tela (o scroll não sobe até aqui: a captura). 1.209.5: com o
    // título preso, a rolagem que o navegador corta quando a página encurta depois do desenho (o fim da página) também volta
    this.renderRoot.addEventListener(
      "scroll",
      () => {
        this._semPular();
        this._aparaFolga();
      },
      { capture: true, passive: true },
    );
  }

  updated(changed) {
    this.toggleAttribute("dark", this._dark);
    this._mosaicoDepois(); // 1.155.0: o mosaico do Agora (só no computador) e a seta de cada cartão (_setas)
    this._buscaConfig();
    this._cfgPares(); // 1.185.0: as Configurações em linhas de dois no computador (busca.js)
    this._buscaRecompensas(); // 1.159.0
    this._realcarDepois(this._query); // o termo marcado depois de a tela parar de mudar (busca.js)
    this._overSync();
    this.toggleAttribute("full", this._fullOn());
    this.toggleAttribute("janela", !!this._janela);
    this._novoPasso(); // 1.151.0: the window of /novo/<tipo> or of ?novo=<tipo>&janela=1, once the data came
    this._faltouAbre(); // 1.221.0: o que o Restaurar não trouxe, com outra janela aberta no fim dele
    // 1.97.0: inside the CorrerIA, where its Conversa goes (after the layout of this render)
    if (this._embedChat) requestAnimationFrame(() => this._tellChatSlot());
    // 1.124.0: the Placar can be a list of a block of the CorrerIA only when it has something to show (the scoreboard on,
    // and Na tela cheia da Agora): it is told when that changes
    if (this._embedChat && this._started) {
      const tem = this._placarAqui();
      if (tem !== this._placarDito) {
        this._placarDito = tem;
        this._tellParent("placar", { tem });
      }
      // 1.145.0: the sheet of the MemorIA only goes into a block when there is one now
      const fixos = JSON.stringify(this._fixosTem());
      if (fixos !== this._fixosDito) {
        this._fixosDito = fixos;
        this._tellParent("fixos", { tem: this._fixosTem() });
      }
    }
    // left Agora (a link in a card): the Tela cheia ends there
    if (this._full && !this._embed && this._ready && this._shownView().name !== "now") this._setFull(false, true);
    this._markTabs();
    this._labelIcons();
    this._applyFolds();
    // the date buttons are their own element and draw after this one: what a closed field shows is read again then
    requestAnimationFrame(() => this._fieldVals());
    this._chatAfterRender();
    // Agora › MemorIA: the trecho of now, once a minute and when the next one starts
    this._memoriaTick();
    if (this._focusSearch) {
      const inp = this.renderRoot.querySelector("input[data-q='buscar']");
      if (inp) {
        this._focusSearch = false;
        inp.focus({ preventScroll: true });
        try {
          inp.setSelectionRange(inp.value.length, inp.value.length);
        } catch (err) {
          /* type=search may refuse */
        }
      }
    }
    if (this._scrollWeek) {
      const grid = this.renderRoot.querySelector(".tgrid-scroll");
      if (grid) {
        this._scrollWeek = false;
        const now = new Date();
        const hour = this._view().name === "calendar" && sameDay(this._cursor, now) ? Math.max(0, now.getHours() - 1) : 7;
        grid.scrollTop = hour * HOUR_H;
      }
    }
    if (changed.has("_path") && this._view().name === "more") {
      // the tab bar scrolls sideways on narrow screens: keep the open tab in sight
      const bar = this.renderRoot.querySelector(".more-tabs");
      const on = bar && bar.querySelector("button.on");
      if (on) {
        const l = on.offsetLeft;
        const r = l + on.offsetWidth;
        if (l < bar.scrollLeft) bar.scrollLeft = l - 8;
        else if (r > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = r - bar.clientWidth + 8;
      }
      const tab = this._view().tab;
      if (tab === "integracoes") {
        this._refreshAi(false);
        this._loadUsage();
        this._loadVoos();
        if (this._memoriaOn()) this._loadMemoria(true);
        // 1.232.0: o servidor lê o registro de novo: o Google Health que acabou de entrar no Home Assistant aparece aqui
        if (this.api.registry) this.api.registry().catch(() => {});
      }
      if (tab === "avisos") this._loadVoos();
      if (tab === "dados") this._loadBackups();
      if (tab === "sobre") this._loadNovidades();
    }
    if (changed.has("_ready") && this._ready && !this._voos) this._loadVoos();
  }

  _onVisible() {
    if (document.visibilityState === "visible") {
      this._now = Date.now();
      this._syncDark();
    }
  }

  _syncDark() {
    const dark = this._theme === "dark" ? true : this._theme === "light" ? false : detectDark();
    if (dark !== this._dark) this._dark = dark;
  }

  _setTheme(theme) {
    this._theme = theme;
    local.set(THEME_KEY, theme);
    this._syncDark();
  }

  // ------------------------------------------------------------ data

  async _start() {
    this._started = true;
    this._store = new EventStore(this.api, () => this._ver++);
    this.api.onStatus((up) => (this._online = up));
    if (this.api.onHa) this.api.onHa((up) => this._onHa(up));
    if (this.api.onDados) this.api.onDados((d) => this._dadosMudou(d));
    this.api.onReconnect(() => this._boot(true));
    await this._boot(false);
    this.api.subscribeCalendars((ev) => this._onCalendar(ev)).catch(() => {});
    this.api.subscribePrefs((prefs) => this._setPrefs(prefs)).catch(() => {});
    if (this.api.subscribeHome)
      this.api
        .subscribeHome((ix) => {
          // A button tapped on the test alert (Mais › Avisos): say so here too.
          const t = ix && ix.test;
          if (t && this._home && t.at !== this._testSeen && Date.now() - t.at < 120000) {
            this._haptic("success");
            this._showToast(`${t.person ? `${t.person}: o` : "O"} botão ${t.action === "tomei" ? "Tomei" : "Adiar"} chegou ao app`);
          }
          this._testSeen = t && t.at;
          definirFeriados(ix && ix.feriados); // 1.190.0: os da BrasilAPI (o ano que falta, a conta)
          this._home = ix;
        })
        .catch(() => {});
  }

  /** O app perdeu o Home Assistant (a faixa do alto diz) ou voltou a ter: o que foi lido sem ele, de novo. */
  _onHa(up) {
    this._haFora = !up;
    if (!up || !this._ready) return;
    this._voltou();
    this._refreshAi();
    this._loadVoice(true);
    this._store.reloadAll();
  }

  /** 1.220.0: a conexão voltou: os Gráficos e o Relatório que não tinham carregado, sozinhos. */
  _voltou() {
    if (this._grafErr) this._loadGrafRel("graf", true);
    if (this._relErr) this._loadGrafRel("rel", true);
  }

  /** Com quem a tela está sem conexão ("": com ninguém). */
  _semConexao() {
    return !this._online ? "o CronologIA" : this._haFora ? "o Home Assistant" : "";
  }

  async _boot(again) {
    try {
      const res = await this.api.bootstrap();
      this._version = res.version || "";
      this._atalho = res.atalho || null;
      this._user = res.user || { name: "" };
      this._ai = res.ai || this._ai;
      this._aiAt = Date.now();
      this._loadVoice();
      this._states = res.states || {};
      this._entities = res.entities || {};
      this._devices = res.devices || {};
      this._prefs = res.prefs || { calendars: {}, app: {} };
      this._medInfo = res.med_info || {};
      this._ready = true;
      this._bootError = null;
      this._syncStore();
      if (again) {
        this._store.reloadAll();
        this._voltou();
      }
    } catch (err) {
      if (!this._ready) this._bootError = err.message || String(err);
      if (!again) setTimeout(() => this._boot(false), 3000);
    }
  }

  _onCalendar(ev) {
    const states = { ...this._states };
    const known = ev.entity_id in states;
    if (ev.new_state) states[ev.entity_id] = ev.new_state;
    else delete states[ev.entity_id];
    this._states = states;
    if (!known || !ev.new_state) {
      this.api
        .registry()
        .then((r) => {
          this._entities = r.entities || {};
          this._devices = r.devices || {};
          this.requestUpdate();
        })
        .catch(() => {});
    }
    this._syncStore();
    this.requestUpdate();
  }

  _setPrefs(prefs) {
    if (!prefs) return;
    this._prefs = { calendars: prefs.calendars || {}, app: prefs.app || {} };
    this._syncStore();
    this.requestUpdate();
  }

  _syncStore() {
    if (this._store) this._store.setCalendars(this._cals().filter((c) => !c.hidden).map((c) => c.id));
  }

  _app(key, fallback) {
    const v = this._prefs.app ? this._prefs.app[key] : undefined;
    return v === undefined ? fallback : v;
  }

  /** Mais › Configurações › Aparência › Cor do dia: on unless turned off. */
  _accentDaily() {
    return this._app("accent_daily", true) !== false;
  }

  _accent() {
    if (this._accentDaily()) return colorOfDay(PALETTE, new Date(this._now || Date.now()));
    return nearestColor(this._app("accent", "turquesa")) || colorById("turquesa");
  }

  /** Every calendar entity with its look and what it allows. */
  _cals() {
    if (this._calsCache && this._calsCache.states === this._states && this._calsCache.prefs === this._prefs && this._calsCache.entities === this._entities) return this._calsCache.list;
    const rows = Object.keys(this._states).map((id) => {
      const st = this._states[id];
      const reg = this._entities[id] || {};
      const dev = reg.device_id ? this._devices[reg.device_id] : null;
      const plat = platformOf(reg.platform);
      const orig = (st.attributes && st.attributes.friendly_name) || id;
      return { id, st, reg, dev, plat, orig };
    });
    const list = ordemCalendarios(rows.map((r) => ({ ...r, grupo: r.plat.label }))).map(({ id, st, reg, dev, plat, orig }, i) => {
      const p = (this._prefs.calendars || {})[id] || {};
      const features = Number(st.attributes && st.attributes.supported_features) || 0;
      return {
        id,
        name: p.name || orig,
        origName: orig,
        group: plat.label,
        icon: plat.icon,
        device: dev ? dev.name_by_user || dev.name : null,
        color: nearestColor(p.color) || autoColor(i),
        colorId: p.color || null,
        hidden: !!p.hidden,
        features,
        canCreate: has(features, F.CREATE),
        canUpdate: has(features, F.UPDATE),
        canDelete: has(features, F.DELETE),
        unavailable: st.state === "unavailable",
      };
    });
    this._calsCache = { states: this._states, prefs: this._prefs, entities: this._entities, list };
    return list;
  }

  _cal(id) {
    return this._cals().find((c) => c.id === id);
  }

  _visible() {
    return this._cals().filter((c) => !c.hidden);
  }

  _writable() {
    return this._cals().filter((c) => c.canCreate && !c.unavailable);
  }

  /**
   * 1.99.0: the people with a calendar (chosen in Mais › Avisos › Pessoas e pets, or the one with the name), among
   * cals (the writable ones): [{name, cal, auto}], one per calendar. A new appointment is of someone: De quem.
   */
  _peopleCals(cals = this._writable()) {
    const prefs = this._app("people", null) || {};
    const list = cals.map((c) => ({ id: c.id, name: c.name }));
    const out = [];
    for (const p of (this._ix && this._ix().people) || []) {
      if (p.pet) continue;
      const pc = personCalendar(p.name, prefs, list);
      if (pc && !out.some((x) => x.cal === pc.id)) out.push({ name: p.name, cal: pc.id, auto: pc.auto });
    }
    return out;
  }

  /**
   * 1.154.0 (o dono: "na parte de calendários, poder vincular um calendário com a pessoa, e daí nas partes gerais do
   * cronologia ao invés de mostrar o calendário, mostrar o nome da pessoa, igual nos outros apps"): o dono de cada
   * calendário (o mesmo do De quem), Map id → nome, guardado por render (`_donosMemo`, zerado no começo do render).
   */
  _donosCal() {
    if (!this._donosMemo) this._donosMemo = new Map(this._peopleCals().map((x) => [x.cal, x.name]));
    return this._donosMemo;
  }

  /** 1.154.0: o nome da pessoa do calendário ou, sem dono, o nome dele (donos.js). */
  _calLabel(c) {
    return calLabel(this, c);
  }

  _emCal(cal, n = 24, prep = "em") {
    return emCal(this, cal, n, prep);
  }

  _calOpcoes(cals) {
    return calOpcoes(this, cals);
  }

  _defaultCal() {
    const w = this._writable();
    const pref = this._app("default_calendar", null);
    // sem Calendário padrão escolhido: primeiro um que deixa editar e apagar depois (local, Outlook com edição), depois
    // um que deixa apagar (Google), e só então um que só cria (CalDAV), mesmo que venha antes em ordem alfabética
    const vis = w.filter((c) => !c.hidden);
    const best = vis.find((c) => c.canUpdate && c.canDelete) || vis.find((c) => c.canDelete) || vis[0];
    return (w.find((c) => c.id === pref) || best || w[0] || {}).id || null;
  }

  /** Events of the visible calendars overlapping [start, end) (loads them if needed). */
  _events(start, end) {
    this._store.ensure(start, end);
    let list = this._store.query(start, end);
    // Modo férias: the routines and the maintenance of the days away are not there (the medicines are)
    const away = this._away();
    if (away) list = [...list.filter((e) => !(e.kind && (e.kind.kind === "rotina" || e.kind.kind === "manutencao") && this._awayDay(e.start))), ...this._awayBack(away, start, end)];
    // 1.160.2: a routine done here whose event the calendar still shows where it was, unchanged: the copy below shows it done
    // 1.220.1: nor a copy the calendar left behind (the routine is already ahead, in another event), as on Agora
    const copias = new Set(this._ix().copias || []);
    list = list.filter((e) => !this._movedStale(e) && !(copias.has(e.key) && !this._afterDoneOn(e)));
    // a routine done that day whose event stayed there (the calendar did not move it): the event shows it, no copy
    const stuck = list.filter((e) => this._afterDoneOn(e) === ymd(e.start));
    const moved = this._movedDoneEvents(start, end).filter((e) => !stuck.some((s) => s.cal === e.cal && s.summary === e.summary && ymd(s.start) === ymd(e.start) && (!e.kind.who || !!e.kind.reveza || e.kind.who === (s.kind.who || "")) && (e.movedDone.onde === undefined || e.movedDone.onde === ondeDe(s.kind))));
    // 1.96.0: and on the day it is due again (Agora's "venceu ontem"), to do
    // 1.101.0: from the window this range already has (it holds BACK_DAYS before it), never a window of its own
    const due = this._afterDueEvents(start, end, (a, b) => this._store.query(a, b).filter((e) => !copias.has(e.key))).filter((e) => !moved.some((m) => m.key === e.key && ymd(m.start) === ymd(e.start)));
    const bills = [...this._gerenciaEvents(start, end), ...this._odisseiaEvents(start, end), ...this._todoEvents(start, end), ...moved, ...due];
    return bills.length ? [...list, ...bills].sort((a, b) => a.start - b.start || Number(b.allDay) - Number(a.allDay) || a.summary.localeCompare(b.summary, "pt-BR")) : list;
  }

  /**
   * Modo férias: a routine that comes back N days after done and a maintenance item are one event that waits
   * for its Feito, so one due in the days away would leave the calendar; it shows on the day back instead (as on
   * Agora, where it counts from that day), with its time.
   */
  _awayBack(away, start, end) {
    const back = addDays(fromYmd(away.to), 1);
    if (!(back < end && addDays(back, 1) > start)) return [];
    const from = fromYmd(away.from);
    this._store.ensure(from, back);
    const waits = (e) => e.kind && !e.rrule && ((e.kind.kind === "rotina" && e.kind.after) || e.kind.kind === "manutencao");
    return this._store.query(from, back).filter((e) => waits(e) && this._awayDay(e.start)).map((e) => {
      const s = e.allDay ? back : new Date(back.getFullYear(), back.getMonth(), back.getDate(), e.start.getHours(), e.start.getMinutes());
      return { ...e, start: s, end: e.allDay ? addDays(back, 1) : new Date(s.getTime() + Math.max(0, e.end - e.start)), awayBack: true };
    });
  }

  /** Modo férias (Mais › Configurações › Opções): {from, to} as YYYY-MM-DD, or null. */
  _away() {
    const a = this._app("away", null);
    return a && a.from && a.to ? a : null;
  }

  /** A day inside the vacation. */
  _awayDay(d) {
    const a = this._away();
    const s = ymd(d);
    return !!(a && s >= a.from && s <= a.to);
  }

  /** On vacation today. */
  _awayNow() {
    return this._awayDay(new Date(this._now));
  }

  /** Agora: on vacation (or about to be), with Encerrar. */
  _renderAwayBanner() {
    const a = this._away();
    const now = new Date(this._now);
    if (!a || a.to < ymd(now)) return nothing;
    const on = this._awayNow();
    const from = fromYmd(a.from);
    const to = fromYmd(a.to);
    const total = dayDiff(to, from) + 1;
    const day = dayDiff(startOfDay(now), from) + 1;
    const label = (d) => dayLabel(d, now, { long: false, cap: false });
    // on: which day of how many, with a bar; ahead: from when, for how long
    const sub = on ? (day >= total ? "Último dia" : `Dia ${day} de ${total}`) : `${plural(total, "dia", "dias")}, até ${label(to)}`;
    return html`<div class="away-card ${on ? "on" : "ahead"}" role="status">
      <div class="aw-top">
        <span class="aw-ic" aria-hidden="true">${icon("plane")}</span>
        <span class="aw-tx">
          <span class="aw-over">${a.ferias ? (on ? "De férias" : "Férias marcadas") : on ? "Ninguém em casa" : "Ninguém em casa a partir de"}</span>
          <b class="aw-title">${on ? `até ${label(to)}` : `a partir de ${label(from)}`}</b>
          <small>${sub}</small>
        </span>
      </div>
      ${on ? html`<div class="aw-bar" role="progressbar" aria-valuemin="1" aria-valuemax=${total} aria-valuenow=${Math.min(day, total)} aria-label="Dia ${Math.min(day, total)} de ${total}"><span style="width:${Math.round((Math.min(day, total) / total) * 100)}%"></span></div>` : nothing}
      <div class="aw-chips">
        <span class="aw-chip">${icon("circle-pause")}Rotinas, tarefas e manutenção pausadas</span>
      </div>
      ${this._renderVoosBanner()}
      <button class="text-btn aw-end" @click=${() => this._saveAppPrefs({ away: null })}>${icon("x")}${a.ferias ? (on ? "Encerrar férias" : "Cancelar férias") : on ? "Encerrar" : "Cancelar"}</button>
    </div>`;
  }

  _vooHora(s) {
    const m = String(s || "").match(/\b(\d{2}:\d{2})\b/);
    return m ? m[1] : "";
  }

  _renderVoosBanner() {
    const st = this._voos;
    const lista = st && Array.isArray(st.voos) ? st.voos : [];
    if (!lista.length) return nothing;
    const now = new Date(this._now);
    return html`<div class="aw-voos">
      ${lista.map((v) => {
        const s = v.status;
        const temRota = !!(s && s.origem && s.destino);
        const hPart = s ? this._vooHora(s.partida_est || s.partida_prev) : "";
        const hCheg = s ? this._vooHora(s.chegada_est || s.chegada_prev) : "";
        const atraso = !!(s && s.atraso_min >= 10);
        const cancelado = !!(s && (s.situacao === "cancelled" || s.situacao === "diverted"));
        const emVoo = !!(s && s.situacao === "active");
        const stCls = atraso || cancelado ? "bad" : emVoo ? "live" : "ok";
        return html`<div class="aw-voo ${atraso || cancelado ? "alerta" : ""}">
          <div class="aw-voo-top">
            <span class="aw-voo-cod">${icon("plane")}<b>${v.codigo}</b></span>
            ${v.nota ? html`<span class="aw-voo-nota">${v.nota}</span>` : nothing}
            ${s
              ? html`<span class="aw-voo-st ${stCls}">${atraso ? `Atrasado ${s.atraso_min} min` : s.situacao_txt}</span>`
              : nothing}
            <span class="aw-voo-data">${dateShort(fromYmd(v.data), now)}</span>
          </div>
          ${temRota
            ? html`<div class="aw-voo-trilha">
                <div class="aw-voo-pt"><b>${s.origem}</b>${hPart ? html`<small>${hPart}</small>` : nothing}</div>
                <div class="aw-voo-linha" aria-hidden="true"><i></i>${icon("plane")}<i></i></div>
                <div class="aw-voo-pt dir"><b>${s.destino}</b>${hCheg ? html`<small>${hCheg}</small>` : nothing}</div>
              </div>`
            : nothing}
          <div class="aw-voo-sub">
            ${s
              ? html`${!temRota && hPart ? html`<span class="aw-voo-chip">${icon("clock")}${hPart}</span>` : nothing}
                  ${s.terminal_partida ? html`<span class="aw-voo-chip">Terminal ${s.terminal_partida}</span>` : nothing}
                  ${s.portao_partida ? html`<span class="aw-voo-chip destaque">Portão ${s.portao_partida}</span>` : nothing}
                  ${!temRota && !hPart && !s.terminal_partida && !s.portao_partida ? html`<span>${s.situacao_txt}</span>` : nothing}`
              : html`<span>${st.tem_chave ? "Atualiza sozinho na véspera e no dia do voo" : "Configure a AirLabs em Integrações para acompanhar"}</span>`}
          </div>
        </div>`;
      })}
    </div>`;
  }

  async _saveCalPrefs(id, changes) {
    try {
      this._setPrefs(await this.api.setCalendarPrefs(id, changes));
      return true;
    } catch (err) {
      this._showToast(naoDeu("Não consegui salvar", err));
      return false;
    }
  }

  /** Grava as preferências do app; não deu: o aviso e false (quem grava não diz «salvo» por cima, e a janela dele fica). */
  async _saveAppPrefs(changes) {
    try {
      this._setPrefs(await this.api.setAppPrefs(changes));
      // 1.196.0: the Claude and the Gemini of the CorrerIA come and go in the AI selects with the CorrerIA option
      if ("correria_on" in changes && this._aiOn()) {
        this._refreshAi();
        this._loadVoice(); // 1.226.0: and the Gemini in the Falar
      }
      return true;
    } catch (err) {
      this._showToast(naoDeu("Não consegui salvar", err));
      return false; // 1.221.0: a janela que grava aqui fica aberta, com o que foi escrito
    }
  }

  // ------------------------------------------------------------ navigation (same as the other apps)

  /** The screen of the path (routes.js): Agora, Calendário, Recompensas, or Mais (the menu, its screens and Configurações). */
  _view() {
    return viewOf(this._path);
  }

  async _go(path, replace = false) {
    path = canonPath(path);
    // Feito em parte: back to Tudo on another screen
    this._part = 1;
    if (this._sheet) this._closeSheet();
    // 1.151.0: the window of the CorrerIA has no screens (nor entries in the history)
    if (this._janela) return void (this._path = path);
    this._buscaSaiu(); // 1.131.0: a busca é da tela de onde se saiu
    outroSai(this); // 1.219.0: o número do Outro que acabou de ser escrito grava
    if (this._popping) await this._popping;
    // only waits when the selection has its entry (a promise always waited would make _go never synchronous)
    if (history.state && history.state.rvSel) await this._leaveSel();
    else this._csel = null;
    const st = history.state || {};
    const depth = (st.rvDepth || 0) + (replace ? 0 : 1);
    const state = { rvDepth: depth, rvPath: path };
    // a screen of Mais opened from the menu: "‹ Mais" (and a swipe to the right) go Back to it;
    // switching the tabs of Configurações keeps that
    const cur = this._view();
    if (underMore(viewOf(path)) && (replace ? st.rvUp : cur.name === "more" && cur.tab === "menu")) state.rvUp = true;
    if (replace) history.replaceState(state, "");
    else history.pushState(state, "");
    this._path = path;
    if (path === "/calendario") this._scrollWeek = true;
    if (path === "/graficos") {
      this._loadGrafRel("graf");
      this._loadVoos();
    }
    if (path === "/relatorio") this._loadGrafRel("rel");
    const main = this.renderRoot && this.renderRoot.querySelector("main");
    if (main) main.scrollTo({ top: 0, behavior: "instant" });
  }

  /** "‹ Mais" on a screen of Mais: Back to the menu when it came from there, or else the menu in its place. */
  async _goMenu() {
    if (this._sheet) await this._closeSheet();
    if (history.state && history.state.rvSel) await this._leaveSel();
    else this._csel = null;
    if (history.state && history.state.rvUp) await this._popEntry("rvUp");
    else await this._go("/mais", true);
    const main = this.renderRoot && this.renderRoot.querySelector("main");
    if (main) main.scrollTo({ top: 0, behavior: "instant" });
  }

  // Arrastar para o lado: Agora ⇄ Calendário ⇄ Recompensas ⇄ Mais (a grade do mês segue trocando o mês);
  // numa tela de Mais (Calendários… Configurações), para a direita volta ao menu
  _onSwipeStart(e) {
    // Tela cheia: no going to the other tabs by swiping (the bar is hidden)
    this._sw = this._sheet || this._cam || this._fullOn() ? null : swipeStart(e, ".month");
  }

  _onSwipeEnd(e) {
    const d = swipeEnd(e, this._sw);
    this._sw = null;
    if (!d || this._sheet) return;
    if (underMore(this._view())) {
      if (d > 0) return;
      this._haptic("light");
      this._goMenu().then(() => slideIn(this, "more", d));
      return;
    }
    const order = [["now", ""], ["calendar", "/calendario"], this._fourthTab(), ["more", "/mais"]];
    const i = order.findIndex(([n]) => n === this._shownView().name);
    const j = i + d;
    if (i < 0 || j < 0 || j >= order.length) return;
    this._haptic("light");
    this._goTab(order[j][1]);
    slideIn(this, order[j][0], d);
  }

  async _goTab(path) {
    const v = this._view();
    if (path === "/mais" && (v.name === "more" || underMore(v))) {
      if (underMore(v)) return this._goMenu();
      const main = this.renderRoot.querySelector("main");
      if (main) main.scrollTo({ top: 0 });
      return;
    }
    // leaving a screen opened from the menu of Mais: first Back to the menu, so Back from the new tab goes where Mais did
    if (path !== "" && this._sheet) await this._closeSheet();
    if (path !== "" && history.state && history.state.rvSel) await this._leaveSel();
    else if (path !== "") this._csel = null;
    if (path !== "" && history.state && history.state.rvUp) await this._popEntry("rvUp");
    const view = this._view().name;
    if (path === "") {
      if (view === "now") {
        const main = this.renderRoot.querySelector("main");
        if (main) main.scrollTo({ top: 0 });
        return;
      }
      const depth = (history.state && history.state.rvDepth) || 0;
      if (depth > 0) history.go(-depth);
      else this._go("", true);
      return;
    }
    if (path === "/calendario" && view === "calendar") {
      this._cursor = startOfDay(new Date());
      this._scrollWeek = true;
      return;
    }
    this._go(path, view !== "now");
  }

  _openDay(d, mode) {
    this._cursor = startOfDay(d);
    if (mode) this._setMode(mode);
    if (this._view().name !== "calendar") this._go("/calendario");
  }

  _setMode(mode) {
    this._mode = mode;
    local.set(MODE_KEY, mode);
    this._scrollWeek = true;
  }

  /** 1.114.0: leaving a screen while selecting (Mais › Rotinas): the entry of the selection goes first. */
  _leaveSel() {
    this._csel = null;
    return this._popEntry("rvSel");
  }

  _popEntry(flag, n = 1) {
    if (!(history.state && history.state[flag])) return Promise.resolve();
    const p = new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        this._popWaiters = (this._popWaiters || []).filter((f) => f !== done);
        if (this._popping === p) this._popping = null;
        resolve();
      };
      const timer = setTimeout(done, 600);
      this._popWaiters = [...(this._popWaiters || []), done];
    });
    this._popping = p;
    history.go(-n);
    return p;
  }

  /**
   * The owner: "na primeira vez que eu clico em voltar até funciona, na segunda ele sai". What opens over a window (the
   * microphone, the menu of the clip, the ready questions of the Conversa) takes an entry of the history when it opens, in
   * the tap: an entry put after a Back (with no tap) is skipped by Chrome, and the next Back would leave the app.
   */
  _overWant() {
    return !!(this._sheet && (this._rec || this._chatRec || (this._sheet === "chat" && chatAberto())));
  }

  _overSync() {
    if (this._janela || !this._sheet || this._cam) return;
    const has = !!(history.state && history.state.rvOver);
    const want = this._overWant();
    if (want && !has) {
      try {
        history.pushState({ ...(history.state || {}), rvOver: true }, "");
      } catch (e) {
        /* ignore */
      }
    } else if (!want && has && !this._overPop) {
      this._overPop = true;
      history.back();
    }
  }

  _onPopState() {
    // 1.151.0: the window of the CorrerIA puts no entries: a Back is the CorrerIA's (it sends {novo: "fechar"})
    if (this._janela) return;
    this._sobra = false; // 1.137.4: a entrada que sobrou da câmera saiu (o Voltar na escolha da foto)
    // o PADROES.md (o dono: "se eu clico em voltar enquanto está gravando não deve sair do app, só deve parar de gravar"):
    // a gravação e o menu do clipe (ou as perguntas prontas) da Conversa têm a entrada deles (_overSync); o Voltar que a tira
    // só para a gravação ou fecha o menu, e a janela continua aberta
    if (this._overPop) {
      this._overPop = false;
      for (const done of [...(this._popWaiters || [])]) done();
      return;
    }
    // 1.137.2: saiu a entrada do passo do Trazer eventos (o Colar mensagem, as fotos): volta para as opções
    if (this._passo && !(history.state && history.state.rvStep)) {
      this._passo = false;
      if (this._sheet === "import" && history.state && history.state.rvSheet && !this._cam) {
        this._stopVoice();
        this._importToken = 0;
        this._setForm({ step: "pick", error: null, note: null });
        for (const done of [...(this._popWaiters || [])]) done();
        return;
      }
    }
    // 1.137.2: a janela aberta de dentro de outra (_openSubSheet) volta para ela
    if (this._parentSheet && !(history.state && history.state.rvSub) && !this._cam) {
      const pai = this._parentSheet;
      this._parentSheet = null;
      if (this._sheet && history.state && history.state.rvSheet) {
        this._releaseImages();
        this._stopVoice();
        this._sheet = pai.sheet;
        this._form = pai.form;
        this._guarda = pai.guarda;
        this._sair = false;
        for (const done of [...(this._popWaiters || [])]) done();
        return;
      }
    }
    if (this._sheet && history.state && history.state.rvSheet && !history.state.rvOver && !this._cam && this._overWant()) {
      const voz = !!this._rec;
      if (voz) this._stopVoice();
      if (this._chatRec) this._chatMicCancel();
      chatFresh();
      if (voz && this._form && this._form.step === "voice") this._setForm({ rec: "off" });
      this.requestUpdate();
      for (const done of [...(this._popWaiters || [])]) done();
      return;
    }
    // 1.131.0 (o dono: "se eu altero algo e clico em fechar ou voltar, deve perguntar"): o Voltar numa janela com mudança
    if (this._sheet && (this._guardaPula || !(history.state && history.state.rvSheet)) && !this._cam && this._guardaPop()) {
      for (const done of [...(this._popWaiters || [])]) done();
      return;
    }
    if (this._cam && !(history.state && history.state.rvCam)) this._closeCamera(true);
    // the Voltar of the phone leaves the Tela cheia (a window open over it closes first)
    if (this._full && !this._embed && !this._sheet && !(history.state && history.state.rvFull)) this._setFull(false, true);
    // 1.114.0: Mais › Rotinas › Selecionar: the Voltar of the phone ends it (a window open over it closes first)
    if (this._csel && !this._sheet && !(history.state && history.state.rvSel)) this._csel = null;
    if (this._sheet && !(history.state && history.state.rvSheet)) {
      this._releaseImages();
      this._stopVoice();
      this._chatStop();
      this._sheet = null;
      this._form = null;
    }
    const raw = (history.state && history.state.rvPath) || "";
    const path = canonPath(raw);
    if (path !== raw) history.replaceState({ ...history.state, rvPath: path }, "");
    if (path !== this._path) this._path = path;
    for (const done of [...(this._popWaiters || [])]) done();
  }

  async _openSheet(sheet, form = null) {
    const wasOpen = !!this._sheet;
    if (!wasOpen && this._popping) await this._popping;
    this._sheet = sheet;
    this._form = form;
    this._falta = "";
    this._guardaAbriu(); // 1.131.0: o que era, para perguntar antes de fechar sem salvar
    // 1.133.0: no computador, o foco vai para a janela (o Tab seguinte é o primeiro campo dela), não fica na tela de trás
    if (!wasOpen && matchMedia("(hover: hover) and (pointer: fine)").matches)
      this.updateComplete.then(() => {
        const sh = this.renderRoot && this.renderRoot.querySelector(".sheet");
        if (sh && !sh.contains(this.renderRoot.activeElement)) sh.focus({ preventScroll: true });
      });
    if (!wasOpen && !this._janela) {
      try {
        history.pushState({ ...(history.state || {}), rvSheet: true }, "");
      } catch (e) {
        /* ignore */
      }
    }
  }

  _closeSheet() {
    if (!this._sheet) return Promise.resolve();
    this._anxSt = null; // 1.193.0: os anexos são lidos de novo na próxima vez que a janela abrir
    this._etiquetaPara(); // 1.236.0: o Ler agora aberto
    this._releaseImages();
    this._stopVoice();
    this._chatStop();
    if (this._janela) return this._janelaFecha();
    const st = history.state || {};
    const sub = !!(this._parentSheet && st.rvSub);
    const n = 1 + (sub ? 1 : 0) + (st.rvStep || (this._sobra && !sub) ? 1 : 0) + (st.rvOver ? 1 : 0);
    this._sobra = false;
    this._parentSheet = null;
    this._passo = false;
    this._sheet = null;
    this._form = null;
    return this._popEntry("rvSheet", n); // the entry of the microphone or the clip too
  }

  /** 1.137.2 (o dono: "quando clico em voltar deve voltar mas ele fecha a tela"; o PADROES.md: "Uma janela aberta de dentro
   *  de outra volta para ela"): o Colar mensagem, as fotos e o Digitalizar do Novo › Evento abrem por cima dele. */
  _openSubSheet(sheet, form, troca = false) {
    if (!this._sheet) return this._openSheet(sheet, form);
    this._parentSheet = { sheet: this._sheet, form: this._form, guarda: this._guarda };
    this._sheet = sheet;
    this._form = form;
    this._falta = "";
    this._guardaAbriu();
    // troca: a entrada da câmera (que já saiu da tela) vira a desta janela, sem entrada nova
    const st = { ...(history.state || {}), rvSheet: true, rvSub: true, rvOver: false, rvCam: false };
    try {
      // 1.151.0: the window of the CorrerIA puts no entries (the X and the Cancelar go back to the one under it)
      if (this._janela) this.requestUpdate();
      else if (troca || this._sobra) history.replaceState(st, "");
      else history.pushState(st, "");
    } catch (e) {
      /* ignore */
    }
    this._sobra = false;
    return Promise.resolve();
  }

  /** 1.137.3 (o dono, no ResolvIA: "o PDF e o tirar foto não"): as fotos e a câmera do Novo › Evento abrem dali; o Trazer
   *  eventos só abre por cima dele com a foto escolhida (desistiu: fica o evento, sem a tela do meio). */
  _importDaqui(troca = false) {
    const f = this._form;
    if (this._sheet === "form" && f && f.mode === "add") return this._openImport("pick", { tipo: this._importTipo() }, true, troca);
    return this._openImport("pick");
  }

  /** 1.168.0: o tipo do Novo aberto (tarefa, remédio, conta, rotina, manutenção), ou null no evento: a IA lê um item dele. */
  _importTipo() {
    const f = this._form;
    return this._sheet === "form" && f && f.mode === "add" && TIPOS_LIDOS[f.kind] ? f.kind : null;
  }

  /** 1.168.0: o item que a IA leu preenche o Novo de baixo (só o que veio; o resto fica como estava). fica (1.222.0): a entrada
   *  desta janela fica para a que abrir em seguida; não abrindo nenhuma, sai (_sobraSai). */
  _voltarAoPai(ch = {}, fica = false) {
    const pai = this._parentSheet;
    if (!pai) return;
    const over = !this._janela && !!(history.state && history.state.rvOver);
    this._importToken = 0;
    this._releaseImages();
    this._stopVoice();
    this._parentSheet = null;
    this._sheet = pai.sheet;
    this._form = { ...pai.form, ...ch };
    this._guarda = pai.guarda;
    this._falta = null;
    if (this._janela) return this.requestUpdate();
    if (fica) {
      this._sobra = true;
      return history.replaceState({ ...(history.state || {}), rvSub: false }, "");
    }
    if (over) this._overPop = true;
    history.go(over ? -2 : -1);
  }

  /** 1.167.0: o Voltar com a janela do ResolvIA pronta devolve a entrada dela e pede o fechar a ela (que pode perguntar). */
  _guardaPop() {
    const q = this._rvq;
    if (this._sheet === "rvtodo" && q && q.pronto && !q.fim && !this._guardaPula) {
      this._guardaPula = true;
      history.forward();
      this._rvFechar();
      setTimeout(() => {
        if (this._guardaPula) {
          this._guardaPula = false;
          this.requestUpdate();
        }
      }, 800);
      return true;
    }
    return super._guardaPop();
  }

  /** O X, o Cancelar, o toque fora e o Esc: numa janela aberta de dentro de outra, volta para ela; senão, o de sempre. */
  _fechar() {
    if (this._sheet === "rvtodo") return this._rvFechar(); // 1.167.0: a janela do ResolvIA fecha por ela
    if (this._parentSheet && (this._janela || (history.state && history.state.rvSub)) && !this._mudou()) {
      const pai = this._parentSheet;
      const over = !this._janela && !!history.state.rvOver;
      this._releaseImages();
      this._stopVoice();
      this._chatStop();
      this._parentSheet = null;
      this._sheet = pai.sheet;
      this._form = pai.form;
      this._guarda = pai.guarda;
      if (this._janela) return this.requestUpdate(); // 1.151.0: no entries to go back by
      if (over) this._overPop = true;
      history.go(over ? -2 : -1);
      return;
    }
    return super._fechar();
  }

  /** 1.137.2: no Trazer eventos, o Colar mensagem e as fotos ganham uma entrada no histórico (rvStep); o Voltar e a seta
   *  voltam para as opções. Aberto do Novo › Evento, não: ali o Voltar volta para ele. */
  _passoEntra(troca = false) {
    if (this._janela || this._sheet !== "import" || this._parentSheet || (history.state && history.state.rvStep)) return;
    // 1.137.4: depois da câmera, a entrada dela vira a do passo (troca), sem voltar e pôr outra: uma entrada posta logo depois
    // de um Voltar, sem um toque novo, o Chrome pula, e o Voltar fechava a janela
    const st = { ...(history.state || {}), rvStep: true, rvOver: false, rvCam: false };
    try {
      if (troca || this._sobra) history.replaceState(st, "");
      else history.pushState(st, "");
      this._passo = true;
    } catch (e) {
      /* ignore */
    }
    this._sobra = false;
  }

  /** 1.137.4: desistiu da escolha da foto depois da câmera (o Escolher foto dela): a entrada que sobrou da câmera sai. */
  _sobraSai() {
    if (!this._sobra) return;
    this._sobra = false;
    if (history.state && history.state.rvSheet && !history.state.rvStep && !history.state.rvSub) history.back();
  }

  _setForm(changes) {
    if (this._falta && this._falta in changes) this._falta = ""; // escreveu: sai o vermelho
    this._form = { ...this._form, ...changes };
  }

  /** 1.146.0 (o PADROES.md, «Campo obrigatório»; o dono: "o foco deve ir para o campo obrigatório quando rodado em
   *  desktop, no celular nunca ir para o campo automático, pois isso iria disparar o teclado do celular"): o Salvar recusou
   *  o campo vazio (o data-obrigatorio dele: title ou value); a borda vermelha (aria-invalid, até a pessoa escrever) e, no
   *  computador, o foco nele; no celular, nunca o foco: só a rolagem até ele, quando está fora da tela. */
  async _recusar(campo) {
    if (!campo) return;
    this._falta = campo;
    await this.updateComplete;
    campoRecusado(this.renderRoot && this.renderRoot.querySelector(`.sheet [data-obrigatorio="${campo}"]`));
  }

  _openInHA(path) {
    this._closeSheet();
    if (this.env && this.env.openInHA) this.env.openInHA(path);
  }

  // ------------------------------------------------------------ feedback

  _haptic(type) {
    if (this.env && this.env.haptic) this.env.haptic(type);
  }

  _showToast(text, action = null) {
    this._toastTimer?.();
    this._toast = { text, action, id: Date.now() };
    this._toastTimer = daquiA(tempoDoAviso(text, !!action), () => (this._toast = null));
  }

  /** 1.139.0 (o dono: "colocar ao lado da hora a temperatura atual"; "colocar um relógio na hora de ícone para ficar
   *  bonitinho"): the clock of the Tela cheia with its icon and, beside it, the temperature of now (the first weather.* that
   *  answers in the Home Assistant around, like the Tempo of the CorrerIA), with the icon of the condition. */
  _fullClock() {
    const p = parentHass();
    const w = p && p.states
      ? Object.values(p.states)
          .filter((s) => s && String(s.entity_id).startsWith("weather.") && !["unavailable", "unknown"].includes(s.state))
          .sort((a, b) => a.entity_id.localeCompare(b.entity_id))[0]
      : null;
    const t = w && w.attributes ? Number(w.attributes.temperature) : NaN;
    const temp = Number.isFinite(t)
      ? html`<span class="full-temp" title=${w.attributes.friendly_name || "Tempo"}>${icon(TEMPO_IC[w.state] || "cloud")}${Math.round(t)}°</span>`
      : nothing;
    return html`<span class="full-clock">${icon("clock-3", "fc-ic")}${hm(new Date(this._now))}${temp}</span>`;
  }

  _userName() {
    const p = parentHass();
    const name = (this._user && this._user.name) || (p && p.user && p.user.name) || "";
    return name.trim().split(/\s+/)[0];
  }

  /** Quem administra importa, restaura e apaga tudo (dados-aviso.js e a aba Dados); o servidor confere. */
  _administra() {
    return this._isAdmin();
  }

  _isAdmin() {
    const p = parentHass();
    return p && p.user ? !!p.user.is_admin : true;
  }

  // ------------------------------------------------------------ events: open, create, edit, delete

  _openEvent(e) {
    // a routine done that day (its event already on the next date): today's opens the routine; older ones say when
    if (e.movedDone) {
      if (e.movedDone.item) return this._openIndexItem(e.movedDone.item);
      return this._showToast(`${clip(e.summary, 30)}: feita ${dayLabel(fromYmd(e.movedDone.day), new Date(this._now), { long: false, cap: false })}${e.movedDone.by ? ` por ${e.movedDone.by}` : ""}`);
    }
    if (e.gerencia) {
      this._openSheet("bill", { b: { id: e.gerencia.id, c: e.gerencia } });
      return;
    }
    if (e.todo) {
      this._abrirTarefa(e.todo.key);
      return;
    }
    if (e.odisseia) {
      this._openSheet("estreia", { x: e.odisseia });
      return;
    }
    this._medErr = "";
    this._openSheet("event", { ev: e });
  }

  _money(v) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  /** Form for a new event (optionally on a day/hour or copied from another event). */
  _openForm({ ev = null, date = null, hour = null, cal = null, copy = false } = {}) {
    if (ev && ev.kind) return this._openKindForm({ ev, copy });
    const writable = this._writable();
    if (!writable.length && !(ev && !copy)) {
      this._openSheet("nocal", {});
      return;
    }
    let f;
    if (ev) {
      const sameEnd = ev.allDay ? addDays(ev.end, -1) : ev.end;
      f = {
        mode: copy ? "add" : "edit",
        dup: copy, // 1.188.0: o Duplicar cria, mas sem o Adicionar e abrir outro (o PADROES.md)
        cal: copy ? (this._cal(ev.cal) && this._cal(ev.cal).canCreate ? ev.cal : this._defaultCal()) : ev.cal,
        origCal: ev.cal,
        uid: ev.uid,
        rid: copy ? null : ev.rid,
        raw: ev.raw, // 1.221.0: como estava ao abrir, para o Salvar saber se outra pessoa mudou (mudou.js)
        title: ev.summary,
        allDay: ev.allDay,
        date: ymd(ev.start),
        endDate: ev.allDay ? (dayDiff(sameEnd, ev.start) > 0 ? ymd(sameEnd) : "") : !sameDay(ev.start, ev.end) ? ymd(ev.end) : "",
        start: ev.allDay ? "09:00" : hm(ev.start),
        end: ev.allDay ? "10:00" : hm(ev.end),
        repeat: freqOf(ev.rrule),
        rrule: ev.rrule || "",
        cada: ((c) => (c && c.n > 1 ? c : null))(cadaDaRegra(ev.rrule)), // 1.219.0: de N em N, o Outro do Repete
        location: ev.location,
        notes: ev.description,
        ...abriuNaVez(ev.rrule, ymd(ev.start)),
      };
    } else {
      const d = date ? startOfDay(date) : startOfDay(new Date());
      const now = new Date();
      let h = hour != null ? hour : sameDay(d, now) ? Math.min(23, now.getHours() + 1) : 9;
      const pad = (n) => String(n).padStart(2, "0");
      f = {
        mode: "add",
        cal: cal && this._cal(cal) && this._cal(cal).canCreate ? cal : this._defaultCal(),
        title: "",
        allDay: false,
        date: ymd(d),
        endDate: "",
        start: `${pad(h)}:00`,
        end: `${pad(Math.min(23, h + 1))}:${h + 1 > 23 ? "59" : "00"}`,
        repeat: "",
        rrule: "",
        cada: null,
        location: "",
        notes: "",
      };
      f = this._comInicio(f);
    }
    // an event that already has a place or notes shows those fields even with Local e observações off
    f.details = !!(String(f.location || "").trim() || String(f.notes || "").trim());
    // 1.235.0 (CR-N07): o aviso dele (o do Duplicar vai junto)
    f.avisar = f.avisarEra = ev ? this._avisarDe(ev) : null;
    f.avisarOutro = null;
    // 1.238.0 (CR-N02): a hora de sair
    f.sair = f.sairEra = ev ? this._sairDe(ev) : null;
    f.sairOutro = null;
    if (f.sair != null && this._sairOn()) this._sairProcura(f.location);
    if (f.mode === "edit") this._oQueHavia(ev);
    this._openSheet("form", f);
    if (f.mode === "add" && !f.title) {
      this.updateComplete.then(() => {
        const ta = this.renderRoot.querySelector(".sheet .ev-title-input");
        if (ta) ta.focus();
      });
    }
  }

  /** 1.103.0: Repete › Toda semana: os dias da semana (toda terça e quinta); começa com o dia da data, e fica pelo menos um. */
  _renderWeekDays(f) {
    const rule = f.rrule && freqOf(f.rrule) === "WEEKLY" ? f.rrule : "FREQ=WEEKLY";
    const on = weekDaysOf(rule, f.date);
    const toggle = (i) => {
      const next = on.includes(i) ? on.filter((x) => x !== i) : [...on, i];
      if (next.length) this._setForm({ rrule: withWeekDays(rule, next) });
    };
    // os mesmos botões dos dias das rotinas (D S T Q Q S S)
    return html`<div class="wdp-row" role="group" aria-label="Dias da semana">${[0, 1, 2, 3, 4, 5, 6].map(
      (i) => html`<button type="button" class="wdp ${on.includes(i) ? "on" : ""}" aria-pressed=${on.includes(i) ? "true" : "false"} aria-label=${WEEKDAYS_SHORT[i]} @click=${() => toggle(i)}><span class="wdp-l">${"DSTQQSS"[i]}</span><span class="wdp-n">${cap(WEEKDAYS[i])}</span></button>`,
    )}</div>
      ${/* o número do Outro fora da faixa: a regra é a de antes, e a frase dela diria outra coisa */ ""}
      ${f.cada && !cadaVale(f.cada) ? nothing : html`<div class="field-hint">${icon("repeat")}<span>${rruleLabel(rule.includes("BYDAY") ? rule : withWeekDays(rule, on))}</span></div>`}`;
  }

  /** 1.219.0: uma das prontas do Repete: o «a cada N» sai da regra; os dias da semana e o fim dela ficam. */
  _repetePronta(f, repeat) {
    const antes = f.rrule && freqOf(f.rrule) === repeat ? cadaDaRegra(f.rrule) : null;
    return { repeat, cada: null, ...(antes && antes.n > 1 ? { rrule: comCada(f.rrule, { n: 1, unit: antes.unit }) } : {}) };
  }

  /** 1.219.0: o Outro do Repete, {n, unit}: a regra acompanha o número; com um que não vale, fica a de antes (o Salvar recusa). */
  _repeteCada(f, cada) {
    const c = cadaVale(cada);
    return { cada, repeat: freqOf(rruleDe({ n: 1, unit: cada.unit })), rrule: c ? comCada(f.rrule, c) : f.rrule };
  }

  /** The form as a Home Assistant event, or throws a message for the person. */
  _eventFromForm(f, { keepRrule = true } = {}) {
    if (f.kind) return this._kindEvents(f, { keepRrule })[0];
    const title = (f.title || "").trim();
    if (!title) throw Object.assign(new Error("Dê um nome ao evento"), { campo: "title" });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date || "")) throw new Error("Escolha a data");
    if (keepRrule && f.cada && !cadaVale(f.cada)) throw new Error(`Repete a cada: ${faixa(f.cada, CADA_MAX).toLowerCase()}`);
    const ev = { summary: title };
    // 1.103.0: Semanal com os dias da semana: o evento começa no primeiro dia escolhido (a partir da data), para a
    // primeira vez ser um dos dias (o calendário conta o começo como uma das vezes)
    const weekly = keepRrule && f.repeat === "WEEKLY" && /BYDAY=/.test(f.rrule || "") ? weekDaysOf(f.rrule, f.date) : null;
    if (weekly && !f.rid) {
      const first = firstWeekDay(f.date, weekly);
      if (first !== f.date) {
        const shift = Math.round((fromYmd(first) - fromYmd(f.date)) / 86400000);
        f = { ...f, date: first, endDate: f.endDate && f.endDate > f.date ? ymd(addDays(fromYmd(f.endDate), shift)) : f.endDate };
      }
    }
    if (f.allDay) {
      const last = f.endDate && f.endDate > f.date ? f.endDate : f.date;
      ev.start = f.date;
      ev.end = ymd(addDays(fromYmd(last), 1));
    } else {
      const [sh, sm] = (f.start || "09:00").split(":").map(Number);
      const [eh, em] = (f.end || f.start || "10:00").split(":").map(Number);
      const day = fromYmd(f.date);
      const s = new Date(day.getFullYear(), day.getMonth(), day.getDate(), sh, sm);
      const endDay = f.endDate && f.endDate > f.date ? fromYmd(f.endDate) : day;
      let e = new Date(endDay.getFullYear(), endDay.getMonth(), endDay.getDate(), eh, em);
      if (e <= s) e = addDays(e, 1); // ends after midnight
      if (e - s < 60000) e = new Date(s.getTime() + 30 * 60000);
      ev.start = isoLocal(s);
      ev.end = isoLocal(e);
    }
    if ((f.location || "").trim()) ev.location = f.location.trim();
    if ((f.notes || "").trim()) ev.description = f.notes.trim();
    if (keepRrule) {
      const keep = f.rrule && freqOf(f.rrule) === f.repeat ? f.rrule : f.repeat ? `FREQ=${f.repeat}` : "";
      if (keep) ev.rrule = noDiaCerto(keep, f.date, diaDaSerie(f));
    }
    return ev;
  }

  /** outro (1.187.0): o Adicionar e abrir outro, que adiciona e deixa a janela aberta, limpa (o _abrirOutro). */
  async _saveForm(outro = false) {
    // a revisão: o Enter de novo (ou a tecla repetida) enquanto grava não salva duas vezes
    if (this._form.saving) return;
    if (this._form.kind) return this._saveKindForm(outro);
    let f = this._tiraFrase(); // 1.233.0: o nome sem a data que ele disse
    let ev, avisar;
    try {
      ev = this._eventFromForm(f);
      avisar = { ...this._avisarDoForm(f), ...this._sairDoForm(f) };
    } catch (err) {
      this._showToast(err.message);
      this._recusar(err.campo);
      return;
    }
    const cal = this._cal(f.cal);
    if (!cal) return this._showToast("Escolha o calendário");
    if (await this._outroMudou(f)) return;
    f = this._form;
    if (f.mode === "edit" && f.rid && cal.canUpdate) {
      // A repeating event: ask what to change. 1.222.0: por cima da janela: o X da pergunta volta para o que foi escrito
      this._openSubSheet("scope", { action: "edit", ...f, event: ev, avisarNovo: avisar });
      return;
    }
    this._setForm({ saving: true });
    try {
      if (f.mode === "add") {
        await this.api.createEvent(f.cal, ev, { ...this._numeroDoSalvar(f), ...avisar });
        if (outro) this._abrirOutro(() => this._openForm({ date: fromYmd(diaSemFrase(f)), cal: f.cal }), f.cal);
        else this._done(`Evento criado ${this._emCal(cal)}`, f.cal, ev.start);
      } else {
        await this._mudarEvento(f, ev, avisar);
        this._done(f.cal !== f.origCal ? `Evento movido ${this._emCal(cal, 24, "para")}` : f.rid && !cal.canUpdate ? "Evento salvo · a série recomeça neste dia" : "Evento salvo", f.cal, ev.start);
      }
    } catch (err) {
      if (this._sheet === "form") this._setForm({ saving: false });
      this._showToast(naoDeu("Não consegui salvar", err));
    }
  }

  /**
   * 1.222.0: salva um que já existe, numa ordem só. Quem muda no lugar, troca (o Google, onde a série recomeça neste dia) ou leva
   * para outro calendário é o servidor: nada fica pela metade se a tela fecha ou a conexão cai.
   */
  async _mudarEvento(f, ev, mais = {}) {
    this._setForm({ pedi: ev });
    await this.api.updateEvent(f.origCal, f.uid, ev, { ...(f.cal !== f.origCal ? { para: f.cal } : {}), antes: f.raw, ...mais });
    if (f.cal !== f.origCal) this._store.refresh(f.origCal);
  }

  /** O número desta janela: se a resposta se perde, o Salvar de novo é o mesmo pedido, e o servidor não cria outro. */
  _numeroDoSalvar(f) {
    const pedido = f.pedido || `${Date.now()}-${Math.random()}`;
    this._setForm({ pedido });
    return { pedido, deNovo: !!f.pedido };
  }

  /** Editar: calendars that change events, and those that create and delete them (Google). */
  _canEdit(calId) {
    const c = this._cal(calId);
    return !!c && (c.canUpdate || (c.canCreate && c.canDelete));
  }

  /** 1.187.0 (o dono, com o Adicionar e abrir outro do GerencIA: "Esse adicionar e abrir outro é muito legal, faz para todos os
   *  apps"): depois de adicionar, a mesma janela aberta de novo, limpa (abrir: o _openForm, o _openKindForm ou o
   *  _openTodoForm, com o que se repete de um para o outro). A janela não fecha: o _openSheet com ela aberta não põe outra
   *  entrada no histórico, e o Voltar continua certo. Na janela aberta por outro app (o Adicionar do CorrerIA), desde a 1.188.0
   *  também: ela fica aberta e avisa o adicionado. No Duplicar, não (o dup do formulário). */
  _abrirOutro(abrir, calId) {
    // 1.188.0 (o dono: "Cadê os adicionar e abrir outra? Tem um monte de lugar faltando"): também na janela do CorrerIA,
    // que fica aberta e recebe o adicionado com o nome do que foi criado
    const f = this._form || {};
    this._janelaAdicionou(f.title || f.summary || f.name || "");
    this._haptic("success");
    if (calId) this._store.refresh(calId);
    abrir();
    this.updateComplete.then(() => {
      const sh = this.renderRoot && this.renderRoot.querySelector(".sheet");
      if (sh) sh.scrollTop = 0;
    });
    this._showToast("Adicionado. Pode adicionar o próximo.");
  }

  _done(text, calId, start, acao = null) {
    this._haptic("success");
    if (this._janela) this._janelaSalvo = true; // 1.151.0: the window of the CorrerIA tells {novo: "salvo"}
    this._closeSheet();
    this._store.refresh(calId);
    const day = start ? startOfDay(new Date(/^\d{4}-\d{2}-\d{2}$/.test(start) ? fromYmd(start) : start)) : null;
    this._showToast(text, acao || (day && this._view().name !== "calendar" ? { label: "Ver", run: () => this._openDay(day) } : null));
  }

  async _applyScope(choice) {
    const f = this._form;
    if (f.saving) return; // 1.221.0: o segundo toque, enquanto grava, não muda de novo
    const opts = { recurrenceId: f.rid, range: choice === "future" ? "THISANDFUTURE" : undefined };
    this._setForm({ saving: true });
    try {
      if (f.action === "edit") {
        let ev = f.event;
        if (choice === "one") ev = this._eventFromForm(f, { keepRrule: false });
        await this.api.updateEvent(f.cal, f.uid, ev, { ...opts, ...f.avisarNovo });
        const falha = await this._saveEstoqueFromForm(f, choice === "one" ? this._estoqueDaSerie(f) : {}); // 1.232.0
        this._done(falha || (choice === "one" ? "Só este evento foi alterado" : "Este e os próximos foram alterados"), f.cal, ev.start);
      } else {
        const r = await this.api.deleteEvent(f.cal, f.uid, { ...(choice === "all" ? {} : opts), antes: f.raw });
        this._done(choice === "all" ? "A série toda foi apagada" : choice === "one" ? "Evento apagado" : "Este e os próximos foram apagados", f.cal, null, this._desfazApagar([r && r.apagado]));
      }
    } catch (err) {
      if (this._sheet === "scope") this._setForm({ saving: false });
      this._showToast(naoDeu("Não consegui", err));
    }
  }

  _askDelete(e) {
    if (e.rid) {
      this._openSheet("scope", { action: "delete", cal: e.cal, uid: e.uid, rid: e.rid, raw: e.raw, title: e.summary });
      return;
    }
    this._openSheet("confirm", {
      title: `Apagar “${clip(e.summary, 28)}”?`,
      text: `${cap(dayLabel(e.start, new Date(this._now)))} · ${timeRange(e)}. O evento sai do calendário ${clip((this._cal(e.cal) || {}).name || "", 30)}.${this._anxSt && this._anxSt.chave === `${e.cal}|${e.uid}` && (this._anxSt.lista || []).length ? ` ${this._anxSt.lista.length === 1 ? "O anexo sai junto" : `Os ${this._anxSt.lista.length} anexos saem junto`}.` : ""}`,
      label: "Apagar",
      danger: true,
      run: async () => {
        try {
          const r = await this.api.deleteEvent(e.cal, e.uid, { antes: e.raw });
          this._haptic("medium");
          this._closeSheet();
          this._store.refresh(e.cal);
          this._showToast("Evento apagado", this._desfazApagar([r && r.apagado]));
        } catch (err) {
          this._showToast(naoDeu("Não consegui apagar", err));
        }
      },
    });
  }

  // ------------------------------------------------------------ import: message, photos, camera, .ics

  /** sub: aberta de dentro do Novo › Evento (o Voltar, o X e a seta voltam para ele; 1.137.2). */
  _openImport(start = "pick", extra = {}, sub = false, troca = false) {
    const target = this._defaultCal();
    if (!target && !extra.tipo) {
      this._openSheet("nocal", {});
      return Promise.resolve();
    }
    this._releaseImages();
    this._importToken = 0;
    const opening = this[sub ? "_openSubSheet" : "_openSheet"]("import", { target, step: start === "text" ? "text" : start === "voice" ? "voice" : "pick", rec: start === "voice" ? "starting" : "off", text: "", images: [], items: [], provider: null, error: null, note: null, ...extra }, troca);
    if (start === "photos") this._pickFiles("photos");
    if (start === "scan") this._openCamera();
    if (start === "text") this._focusSheetText();
    if (start === "ics") this._pickFiles("ics");
    if (start === "voice") opening.then(() => this._startVoice());
    return opening;
  }

  // ------------------------------------------------------------ Falar

  /** Whether Falar works here (the speech-to-text of Home Assistant). */
  async _loadVoice(fresh = false) {
    if (!this.api.voiceStatus) return;
    try {
      this._voice = await this.api.voiceStatus(fresh);
    } catch (err) {
      this._voice = { ready: false, fora: true, reason: semResposta(err) ? SEM_CONEXAO : err.message };
    }
    this.requestUpdate();
  }

  /** Mais › Configurações › Integrações › Falar: the speech-to-text the app uses ("" = the voice assistant's). */
  async _chooseVoice(id) {
    if ((await this._saveAppPrefs({ voice_engine: id || null })) === false) return;
    await this._loadVoice(true);
    this._showToast("Fala para texto atualizada");
  }

  _renderVoicePanel() {
    const v = this._voice;
    const sel = this._app("voice_engine", "") || "";
    const opts = (v && v.options) || [];
    const checking = !v || this._voiceChecking;
    const tone = checking ? "off" : v.ready && !v.missing ? "ok" : v.ready ? "warn" : "bad";
    const title = checking ? "Verificando…" : v.ready ? "Pronto para ouvir" : "Sem fala para texto";
    const detail = checking
      ? ""
      : v.ready
        ? `Transcreve com ${v.name}.${v.missing ? " O escolhido não foi encontrado: usando o automático." : ""}`
        : v.reason || "";
    const again = async () => {
      this._voiceChecking = true;
      this.requestUpdate();
      await this._loadVoice(true);
      this._voiceChecking = false;
      this.requestUpdate();
    };
    return html`<div class="panel" id="falar">
      ${this._secHead("mic", "Falar", "Quem transforma a sua fala em texto, na Conversa.")}
      <div class="ai-state ${tone}"><span class="dot"></span><div><b>${title}</b>${detail ? html`<span>${detail}</span>` : nothing}</div></div>
      ${opts.length || sel
        ? html`<label class="field">
            <span class="flabel">Fala para texto</span>
            <select class="select" aria-label="Fala para texto" @change=${(e) => this._chooseVoice(e.target.value)}>
              <option value="" ?selected=${!sel}>Automático${v && v.auto ? `: ${v.auto.name}` : ""}</option>
              ${opts.map((o) => html`<option value=${o.id} ?selected=${o.id === sel}>${o.name}</option>`)}
              ${sel && !opts.some((o) => o.id === sel) ? html`<option value=${sel} selected>${sel === "correria.gemini" ? "Gemini (pelo CorrerIA)" : sel} (não encontrado)</option>` : nothing}
            </select>
            ${sel === "correria.gemini" && v && !v.missing
              ? html`<span class="field-hint">${icon("info")}<span>O áudio vai para o Google. No nível grátis, o Google usa o áudio para melhorar os produtos dele.</span></span>`
              : nothing}
          </label>`
        : nothing}
      <div class="ai-actions"><button class="btn outline" ?disabled=${checking} @click=${again}>${icon("rotate-ccw")}Verificar de novo</button></div>
      ${v && !v.ready && !v.fora
        ? html`<div class="steps-box">
            <b>Como configurar</b>
            <ol class="steps">
              <li>Com o <a class="site" href="https://www.nabucasa.com/" target="_blank" rel="noopener noreferrer">Home Assistant Cloud</a>, a fala para texto já vem pronta.</li>
              <li>Sem ele, instale o app Whisper e aceite a integração que o Home Assistant oferecer. Ele é de graça e roda em casa.</li>
              <li>Volte aqui, toque em Verificar de novo e escolha o motor na lista.</li>
            </ol>
          </div>`
        : nothing}
    </div>`;
  }

  /** Falar: the microphone opens; Pronto sends what was said to Home Assistant and the text to the AI. */
  async _startVoice() {
    if (this._rec) return;
    if (!this._form) return;
    this._setForm({ step: "voice", rec: "starting", secs: 0, level: 0, error: null, heard: "" });
    const rec = new Recorder((lvl) => (this._voiceLevel = lvl));
    this._rec = rec;
    try {
      await rec.start();
    } catch (err) {
      rec.cancel();
      if (this._rec === rec) this._rec = null;
      if (this._form && this._form.step === "voice") this._setForm({ rec: "off", error: micError(err) });
      return;
    }
    if (this._rec !== rec || !this._form || this._form.step !== "voice") return rec.cancel();
    this._setForm({ rec: "on" });
    clearInterval(this._recTimer);
    this._recTimer = setInterval(() => {
      if (this._rec !== rec) return clearInterval(this._recTimer);
      const secs = rec.seconds();
      this._setForm({ secs, level: this._voiceLevel || 0 });
      if (secs >= VOICE_MAX_S) this._finishVoice();
    }, 120);
  }

  _stopVoice() {
    clearInterval(this._recTimer);
    if (this._rec) this._rec.cancel();
    this._rec = null;
  }

  async _finishVoice() {
    const rec = this._rec;
    if (!rec) return;
    clearInterval(this._recTimer);
    this._rec = null;
    const pcm = rec.stop();
    if (pcm.length < VOICE_RATE * 0.4) {
      this._setForm({ rec: "off", error: "Não ouvi nada. Toque no microfone e fale." });
      return;
    }
    const token = (this._importToken = (this._importToken || 0) + 1);
    this._setForm({ step: "loading", error: null, prevStep: "voice", loadingText: "Transcrevendo o que você disse…" });
    try {
      const r = await this.api.voiceText(pcm);
      if (this._importToken !== token || !this._form) return;
      this._setForm({ text: r.text, heard: r.text });
      this._readText();
    } catch (err) {
      if (this._importToken !== token || !this._form) return;
      this._setForm({ step: "voice", rec: "off", error: err.message || "Não consegui transcrever." });
    }
  }

  /** Falar, at the top right of every screen: speak, the AI finds the events, you check and add. */
  _renderMicBtn() {
    const v = this._voice;
    if (!v || !v.ready || !this._aiOn() || !(this._ai && this._ai.ready)) return nothing;
    return html`<button class="mic-top" aria-label="Falar: adicionar compromisso falando" title="Falar" @click=${() => this._openImport("voice")}>${icon("mic")}<span class="top-lbl">Falar</span></button>`;
  }

  _renderVoiceStep(toPick) {
    const f = this._form;
    const v = this._voice || {};
    const on = f.rec === "on";
    const mm = Math.floor((f.secs || 0) / 60);
    const ss = String(Math.floor((f.secs || 0) % 60)).padStart(2, "0");
    return html`
      ${this._sheetHead("Falar")}
      <div class="voice ${on ? "on" : ""}">
        <button class="voice-mic" style="--lvl:${on ? (f.level || 0).toFixed(2) : 0}" aria-label=${on ? "Pronto: enviar o que falei" : "Começar a falar"} @click=${() => (on ? this._finishVoice() : this._startVoice())}>
          <span class="voice-ring"></span>${icon(on ? "check" : "mic")}
        </button>
        <div class="voice-state">${on ? html`<b>Ouvindo…</b> <span class="voice-time">${mm}:${ss}</span>` : f.rec === "starting" ? "Abrindo o microfone…" : "Toque no microfone e fale"}</div>
        <p class="voice-hint">${on ? "Toque de novo quando terminar." : html`Por exemplo: <i>“Dentista quinta às 15h na Clínica Sorriso”</i> ou <i>“Aniversário da Ana sábado, o dia todo”</i>.`}</p>
      </div>
      ${f.error ? html`<div class="imp-error">${icon("circle-alert")}<span>${f.error}</span></div>` : nothing}
      ${v.ready ? nothing : html`<p class="sheet-note">${v.reason || ""}</p>`}
      <div class="sheet-actions">
        <button class="btn primary" ?disabled=${!on} @click=${() => this._finishVoice()}>${icon("sparkles")}Pronto</button>
      </div>
    `;
  }

  _focusSheetText() {
    this.updateComplete.then(() => {
      const ta = this.renderRoot.querySelector(".sheet textarea");
      if (ta) ta.focus();
    });
  }

  _pickFiles(kind) {
    const input = this.renderRoot.querySelector(kind === "scan" ? "#cr-scan" : kind === "ics" ? "#cr-ics" : "#cr-photos");
    if (!input) return;
    input.value = "";
    input.click();
  }

  _releaseImages() {
    const f = this._form;
    if (f && f.images) for (const img of f.images) if (img.url) URL.revokeObjectURL(img.url);
  }

  /** The Home Assistant Android app drops `multiple` picks and ignores `capture`. */
  _isHaAndroid() {
    return /Home Assistant\//.test(navigator.userAgent) && /Android/.test(navigator.userAgent);
  }

  async _onFiles(ev) {
    // 1.84.0: a PDF too (Escolher fotos ou PDF), as it is; one PDF goes alone
    const isPdf = (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");
    let files = [...(ev.target.files || [])].filter((f) => !f.type || f.type.startsWith("image/") || isPdf(f)).slice(0, 6);
    ev.target.value = "";
    if (files.some(isPdf)) files = [files.find(isPdf)];
    if (!files.length) return this._sobraSai();
    if (this._sheet !== "import") await this._importDaqui();
    const appending = this._form.step === "review";
    this._setForm({ step: "loading", error: null, loadingText: "Preparando as fotos…", prevStep: appending ? "review" : "pick" });
    const images = [];
    for (const file of files) {
      if (isPdf(file)) {
        const { files: got } = await chatFiles([file]);
        if (got[0]) images.push({ mime: "application/pdf", data: got[0].data, url: "", pdf: true, nome: got[0].nome });
      } else images.push(await prepareImage(file));
    }
    this._readImages(images, appending);
  }

  async _onIcsFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    let items;
    try {
      items = parseICS(await file.text());
    } catch (err) {
      items = [];
    }
    if (!items.length) {
      this._showToast("Não encontrei eventos nesse arquivo .ics");
      return;
    }
    if (this._sheet !== "import") await this._openImport("pick");
    this._setForm({ step: "review", items: items.map((it) => ({ ...it, on: true })), provider: "ics", fileName: file.name, note: null, error: null });
    await this._icsConfere();
  }

  /**
   * 1.221.0: o que do .ics já está no calendário escolhido fica desmarcado (trazer o mesmo arquivo de novo dobrava tudo), menos
   * o que a pessoa marcou. Lê de um ano atrás a 400 dias à frente, e mais longe quando o arquivo vai mais longe.
   */
  async _icsConfere() {
    const alvo = this._form.target;
    if (!alvo) return;
    const vez = (this._icsVez = {}); // outro calendário ou outro arquivo no meio: vale só a última leitura
    const evs = this._form.items.map((it) => {
      try {
        return { uid: it.uid, ...this._itemEvent(it) };
      } catch (e) {
        return null; // sem título ou sem data: não dá para comparar
      }
    });
    this._setForm({ conferindo: true, note: null });
    let atuais = null;
    try {
      const hoje = startOfDay(new Date());
      const dias = evs.filter(Boolean).map((e) => +startOfDay(/T/.test(e.start) ? new Date(e.start) : fromYmd(e.start)));
      const ate = Math.max(+addDays(hoje, 400), ...dias.map((d) => +addDays(new Date(d), 1)));
      const de = Math.min(+addDays(hoje, -365), ...dias);
      const lidos = [];
      // do fim para trás, em pedaços do tamanho que o servidor aceita: o que se repete há muitos anos aparece logo no primeiro
      for (let fim = ate, n = 0; fim > de && n < 12 && this._icsVez === vez; n++) {
        const inicio = Math.max(de, +addDays(new Date(fim), -800));
        lidos.push(...(await this.api.listEvents(alvo, isoLocal(new Date(inicio)), isoLocal(new Date(fim)))).events);
        fim = inicio;
      }
      atuais = seriesDe(lidos);
    } catch (e) {
      /* o calendário não respondeu: a tela diz */
    }
    const f = this._form;
    if (this._icsVez !== vez || this._sheet !== "import" || f.step !== "review") return;
    if (f.items.length !== evs.length) return this._icsConfere(); // tirou um no meio
    const la = new Set(atuais ? comparar(evs.filter(Boolean), atuais).filter((x) => x.la).map((x) => x.serie) : []);
    this._setForm({
      conferindo: false,
      note: atuais ? null : `Não consegui ver o que já está ${noCal(this, this._cal(alvo))}. Confira antes de adicionar.`,
      items: f.items.map((it, i) => ({ ...it, la: la.has(evs[i]), on: it.mexido ? it.on : !la.has(evs[i]) })),
    });
  }

  _readImages(images, appending) {
    if (this._sheet !== "import" || !images.length) return;
    if (!appending) this._passoEntra(); // 1.137.2: o Voltar volta para as opções
    const all = appending ? [...(this._form.images || []), ...images] : (this._releaseImages(), images);
    this._setForm({
      step: "loading",
      images: all,
      prevStep: appending ? "review" : "pick",
      loadingText: images.some((i) => i.pdf) ? "Lendo o PDF com IA…" : images.length > 1 ? `Lendo ${images.length} fotos com IA…` : "Lendo a foto com IA…",
    });
    this._runExtract({ images, appending });
  }

  async _runExtract({ text, images, appending = false }) {
    const token = (this._importToken = Date.now());
    const live = () => token === this._importToken && this._sheet === "import";
    const keep = appending ? this._form.items || [] : [];
    try {
      const tipo = this._form.tipo || null;
      const res = await this.api.extract({ text, images: images ? images.map(({ data, mime }) => ({ data, mime })) : undefined, ...(tipo ? { tipo } : {}) });
      if (!live()) return;
      if (tipo) return this._preencheLido(tipo, res.item, !!text);
      const found = res.events || [];
      if (!found.length) {
        const msg = text ? "Não encontrei eventos com data nessa mensagem." : "Não encontrei eventos com data nessa foto. Tente mais de perto e com boa luz.";
        if (appending) this._setForm({ step: "review", note: msg });
        else this._setForm({ step: text ? "text" : "pick", error: msg });
        return;
      }
      this._haptic("success");
      this._setForm({ step: "review", items: [...keep, ...found.map((e) => ({ ...e, on: true }))], provider: res.provider || null, note: null, error: null });
    } catch (err) {
      if (!live()) return;
      if (this._form.tipo && !text) return this._voltarAoPai(), this._showToast(err.message || "Algo deu errado");
      if (appending) this._setForm({ step: "review", note: err.message || "Algo deu errado" });
      else this._setForm({ step: text ? "text" : "pick", error: err.message || "Algo deu errado" });
    }
  }

  _readText() {
    const text = (this._form.text || "").trim();
    if (!text) return this._focusSheetText();
    if (!this._ai.ready) {
      this._setForm({ error: "Para ler mensagens, configure uma IA no Home Assistant (veja em Mais › Configurações › Integrações)." });
      return;
    }
    this._setForm({ step: "loading", error: null, note: null, prevStep: "text", loadingText: this._form.tipo ? "Lendo a mensagem com IA…" : "Procurando eventos com IA…" });
    this._runExtract({ text });
  }

  /**
   * Whether the Colar button can read what was copied: not over http:// (the browser has no clipboard
   * there), and not after this device refused it once. Without it, there is no Colar button (the field
   * takes a paste as always).
   */
  _clipOk() {
    return !!(navigator.clipboard && navigator.clipboard.readText) && !this._clipFailed;
  }

  async _pasteClipboard() {
    let t = "";
    try {
      t = await navigator.clipboard.readText();
    } catch (e) {
      // refused (permission, or the app of Home Assistant): no Colar button from now on
      this._clipFailed = true;
      this._focusSheetText();
      this._showToast("Este aparelho não deixa o app ler o que foi copiado. Toque e segure no campo e escolha Colar.");
      this.requestUpdate();
      return;
    }
    if (!t) {
      this._focusSheetText();
      this._showToast("Não há nada copiado.");
      return;
    }
    this._setForm({ text: t, error: null });
  }

  _setItem(i, changes) {
    const items = this._form.items.slice();
    // 1.221.0: mudar um que já estava no calendário faz dele outro evento, para adicionar
    items[i] = { ...items[i], ...(items[i].la && !("on" in changes) ? { la: false, on: true, mexido: true } : {}), ...changes, ...(changes.date && items[i].rrule ? { rrule: noDiaCerto(items[i].rrule, changes.date), date: noFimDoMes(changes.date, fimDoMes(items[i].rrule)) } : {}) };
    this._setForm({ items });
  }

  _itemEvent(it) {
    const plus1 = (t) => {
      const [h, m] = t.split(":").map(Number);
      const x = Math.min(23 * 60 + 59, h * 60 + m + 60);
      return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
    };
    const repeat = { daily: "DAILY", weekly: "WEEKLY", monthly: "MONTHLY", yearly: "YEARLY" }[it.repeat] || "";
    // 1.221.0: de um .ics, os dias tirados da série e os mudados vão junto
    const excecoes = { ...(it.fora ? { fora: it.fora } : {}), ...(it.mudadas ? { mudadas: it.mudadas.map((m) => ({ de: m.de, ...this._itemEvent(m) })) } : {}) };
    const ev = this._eventFromForm({
      title: it.title,
      date: it.date,
      endDate: it.end_date || "",
      allDay: !it.start,
      start: it.start,
      end: it.end || (it.start ? plus1(it.start) : ""),
      repeat: it.rrule ? freqOf(it.rrule) : repeat,
      rrule: it.rrule || "",
      location: it.location,
      notes: it.notes,
    });
    return { ...ev, ...(it.rrule ? { rrule: it.rrule } : {}), ...excecoes }; // a regra do arquivo, como está nele
  }

  async _importAdd(outro = false) {
    const f = this._form;
    const items = f.items.filter((i) => i.on && (i.title || "").trim());
    const cal = this._cal(f.target);
    if (!items.length || !cal || f.conferindo) return;
    this._setForm({ adding: true });
    let ok = 0;
    let first = null;
    let caiu = "";
    const ficam = []; // 1.222.0: os que não entraram ficam na janela, com o porquê
    const vao = items.map((x) => ({ ...x, deNovo: !!x.pedido, pedido: x.pedido || `${Date.now()}-${Math.random()}` })); // (_numeroDoSalvar)
    for (const [i, it] of vao.entries()) {
      try {
        const ev = this._itemEvent(it);
        await this.api.createEvent(f.target, ev, { pedido: it.pedido, deNovo: it.deNovo });
        ok++;
        if (!first || ev.start < first) first = ev.start;
      } catch (err) {
        if (!semResposta(err)) {
          ficam.push({ ...it, erro: err.message });
          continue;
        }
        caiu = naoDeu("Não consegui adicionar", err);
        ficam.push(...vao.slice(i).map((x) => ({ ...x, erro: "" }))); // os outros também não teriam resposta
        break;
      }
    }
    if (ficam.length) {
      const aberta = this._sheet === "import" && this._form.adding;
      if (aberta) this._setForm({ adding: false, items: ficam, note: null, error: caiu || null });
      if (ok && this._janela) this._janelaSalvo = true;
      if (ok) this._store.refresh(f.target);
      const nomes = aberta ? "" : `. Não ${ficam.length === 1 ? "entrou" : "entraram"}: ${clip(ficam.map((x) => x.title).join(", "), 60)}`;
      return this._showToast(ok ? `${ok} de ${items.length} eventos adicionados ${this._emCal(cal, 20)}${nomes}` : caiu || `Não consegui adicionar: ${ficam[0].erro}`);
    }
    if (this._sheet === "import") this._setForm({ adding: false });
    // 1.188.3 (o dono: "Já falei 200x que vale pra tudo"): o Adicionar e abrir outro também nos eventos lidos: grava e volta
    // para as opções, limpo, no mesmo calendário (pelo Voltar da entrada do passo, como a seta); a janela não fecha
    if (ok && outro && this._sheet === "import" && !this._parentSheet) {
      return this._abrirOutro(() => {
        this._releaseImages();
        this._importToken = 0;
        const limpo = { step: "pick", rec: "off", text: "", images: [], items: [], provider: null, error: null, note: null, adding: false, conferindo: false };
        this._setForm(limpo);
        if (this._passo && history.state && history.state.rvStep) history.go(history.state.rvOver ? -2 : -1);
      }, f.target);
    }
    if (ok) this._done(`${plural(ok, "evento adicionado", "eventos adicionados")} ${this._emCal(cal, 20)}`, f.target, first);
  }

  // ------------------------------------------------------------ camera ("Digitalizar com IA")

  /**
   * The entry of the camera in the history. 1.147.1: from the clip of the Conversa, the entry of the menu of the clip
   * (rvOver, put on the tap that opened it) becomes the camera's: before, the camera went on top of it, and on Pronto
   * the Voltar of the camera and then the one of the menu took the Conversa along (the photo was lost with it).
   */
  _camEntry(chat) {
    if (this._janela) return; // 1.151.0: the window of the CorrerIA puts no entries (the X of the camera closes it)
    try {
      const st = history.state || {};
      if (chat && st.rvOver) {
        const { rvOver, ...rest } = st;
        history.replaceState({ ...rest, rvCam: true }, "");
      } else history.pushState({ ...st, rvCam: true }, "");
    } catch (e) {
      /* ignore */
    }
  }

  async _openCamera(opts = {}) {
    const md = navigator.mediaDevices;
    // 1.84.0: from the clip of the Conversa (Tirar foto), the photos go to the chat
    const chat = !!opts.chat;
    const appending = !chat && !!(this._form && this._form.step === "review");
    if (!md || !md.getUserMedia) {
      // http:// (not the https address): the browser does not let a page use the camera. Say so
      // instead of opening the gallery as if it were the camera.
      this._cam = {
        status: "error",
        shots: [],
        chat,
        appending,
        flash: 0,
        error: window.isSecureContext === false
          ? "A câmera não abre aqui. Escolha uma foto."
          : "Este navegador não deixa o app usar a câmera. Escolha uma foto: dá para tirar na hora pela câmera do celular e depois escolher.",
      };
      this._camEntry(chat);
      return;
    }
    this._cam = { status: "starting", shots: [], torch: false, torchOk: false, appending, chat, flash: 0 };
    this._camEntry(chat);
    try {
      const stream = await md.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
      if (!this._cam) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this._stream = stream;
      const track = stream.getVideoTracks()[0];
      const caps = track && track.getCapabilities ? track.getCapabilities() : {};
      this._cam = { ...this._cam, status: "live", torchOk: !!caps.torch };
      await this.updateComplete;
      const video = this.renderRoot.querySelector(".cam video");
      if (video) {
        video.srcObject = stream;
        video.play().catch(() => {});
      }
    } catch (err) {
      if (!this._cam) return;
      const denied = err && (err.name === "NotAllowedError" || err.name === "SecurityError");
      this._cam = {
        ...this._cam,
        status: "error",
        error: denied
          ? "Sem permissão para usar a câmera. Libere a câmera para o app do Home Assistant nas configurações do celular, ou escolha uma foto."
          : "Não consegui abrir a câmera. Você pode escolher uma foto da galeria.",
      };
    }
  }

  _stopStream() {
    if (this._stream) this._stream.getTracks().forEach((t) => t.stop());
    this._stream = null;
  }

  _closeCamera(fromHistory = false) {
    if (!this._cam) return;
    this._stopStream();
    if (!this._cam.used) for (const s of this._cam.shots || []) URL.revokeObjectURL(s.url);
    this._cam = null;
    if (!fromHistory) this._popEntry("rvCam");
  }

  async _toggleTorch() {
    const track = this._stream && this._stream.getVideoTracks()[0];
    if (!track) return;
    const on = !this._cam.torch;
    try {
      await track.applyConstraints({ advanced: [{ torch: on }] });
      this._cam = { ...this._cam, torch: on };
    } catch (e) {
      this._cam = { ...this._cam, torchOk: false };
    }
  }

  async _shoot() {
    const video = this.renderRoot.querySelector(".cam video");
    if (!video || !video.videoWidth || !this._cam || this._cam.shots.length >= 6) return;
    const max = 1800;
    const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob || !this._cam) return;
    const shot = await prepareImage(blob, max);
    this._haptic("light");
    this._cam = { ...this._cam, shots: [...this._cam.shots, shot], flash: Date.now() };
  }

  async _useShots() {
    if (!this._cam || !this._cam.shots.length) return;
    const shots = this._cam.shots;
    const appending = this._cam.appending;
    const chat = this._cam.chat;
    this._cam = { ...this._cam, used: true };
    // 1.137.3: do Novo › Evento, a entrada da câmera vira a do Trazer eventos (sem voltar e pôr outra)
    if (!chat && this._sheet === "form" && this._form && this._form.mode === "add" && (this._janela || (history.state && history.state.rvCam))) {
      this._closeCamera(true);
      await this._importDaqui(true);
      return this._readImages(shots, false);
    }
    // 1.137.4: no Trazer eventos, a entrada da câmera vira a do passo, e o Voltar volta para as opções
    if (!chat && !appending && this._sheet === "import" && !this._parentSheet && history.state && history.state.rvCam && !history.state.rvStep) {
      this._closeCamera(true);
      this._passoEntra(true);
      return this._readImages(shots, false);
    }
    this._closeCamera();
    if (this._popping) await this._popping;
    if (chat) return this._chatAddShots(shots);
    if (this._sheet !== "import") await this._openImport("pick");
    this._readImages(shots, appending && this._form.step === "review");
  }

  _cameraFallback() {
    const appending = this._cam && this._cam.appending;
    if (this._cam && this._cam.chat) {
      this._closeCamera();
      return this._chatAttach("fotos");
    }
    // 1.137.4: no Novo › Evento e no Trazer eventos, a entrada da câmera fica para a escolha da foto (a janela ou o passo a
    // troca); desistindo, sai (_sobraSai)
    const daqui = (this._sheet === "form" && this._form && this._form.mode === "add") || (this._sheet === "import" && !this._parentSheet);
    if (!appending && daqui && history.state && history.state.rvCam && !history.state.rvStep) {
      this._closeCamera(true);
      try {
        history.replaceState({ ...history.state, rvCam: false }, "");
        this._sobra = true;
      } catch (e) {
        /* ignore */
      }
      return this._pickFiles("scan");
    }
    this._closeCamera();
    if (appending && this._form) this._setForm({ step: "review" });
    this._pickFiles("scan");
  }

  // ------------------------------------------------------------ AI settings and export

  async _refreshAi(force = true) {
    if (!force && Date.now() - this._aiAt < 60000) return;
    this._aiChecking = true;
    this.requestUpdate();
    try {
      this._ai = await this.api.aiStatus();
    } catch (err) {
      this._ai = { ...this._ai, ready: false, images: false, reason: err.message };
    }
    this._aiAt = Date.now();
    this._aiChecking = false;
    this.requestUpdate();
  }

  /** 1.100.0: key ai_entity (for conversing and reading text), ai_photos (for photos and PDFs) or ai_search (for web searches). */
  async _chooseAi(id, key = "ai_entity") {
    if ((await this._saveAppPrefs({ [key]: id || null })) === false) return;
    await this._refreshAi();
    this._showToast(key === "ai_search" ? "IA para pesquisar na internet atualizada" : "IA do app atualizada");
  }

  _goAiSettings() {
    this._closeSheet();
    this._go("/config", this._view().name !== "now").then(() =>
      this.updateComplete.then(() => {
        const el = this.renderRoot.querySelector("#leitura-ia");
        if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
      }),
    );
  }

  _openExport() {
    this._openSheet("export", { cals: this._visible().map((c) => c.id), range: "12m" });
  }

  _exportRange(range, { de, ate } = {}) {
    if (range === "outro") return [fromYmd(de), addDays(fromYmd(ate), 1)];
    const t = startOfDay(new Date());
    if (range === "3m") return [t, addMonths(t, 3)];
    if (range === "year") return [addMonths(t, -12), addMonths(t, 12)];
    return [t, addMonths(t, 12)];
  }

  // ------------------------------------------------------------ render

  render() {
    this._donosMemo = null;
    feriadosOn = this._app("feriados", true) !== false;
    if (!this._ready) {
      return html`<div class="root"><div class="app"><main><div class="boot-msg">${this._haFora ? html`${icon("wifi-off")}<span>Sem conexão com o Home Assistant. Reconectando…</span>` : this._bootError ? html`${icon("circle-alert")}<span>Não consegui abrir o CronologIA: ${this._bootError}. Tentando de novo…</span>` : html`<span class="spin">${icon("loader-circle")}</span><span>Abrindo a agenda…</span>`}</div></main></div></div>`;
    }
    const view = this._shownView();
    const accent = this._accent();
    const dark = this._dark;
    const style = `--rv-accent:${accent.fill};--rv-accent-ink:${dark ? accent.claro || accent.fill : accent.ink};--rv-accent-soft:${hexToRgba(accent.fill, dark ? 0.18 : 0.14)};--rv-accent-faint:${hexToRgba(accent.fill, dark ? 0.08 : 0.07)};--rv-accent-ink-light:${accent.ink};`;
    // 1.151.0: inside the CorrerIA (?novo=<tipo>&janela=1), the page is the window: nothing of the app around it
    if (this._janela) return html`<div class="root" style=${style}><div class="app"></div>${this._renderSheet()} ${this._renderToast()} ${this._renderCamera()} ${this._renderFileInputs()}</div>`;
    let page;
    if (view.name === "calendar") page = this._renderCalendar();
    // 1.222.0: sem os dados guardados, os números não são verdade: os Gráficos e o Relatório dizem o porquê (e não pedem nada)
    else if ((view.name === "graficos" || view.name === "relatorio") && this._dadosNaoAbriu()) {
      page = html`<section class="page">${this._renderHead(view.name === "graficos" ? "Gráficos" : "Relatório", null, this._dadosCard(), !this._desk)}</section>`;
    } else if (view.name === "graficos") {
      if (!this._grafData && !this._grafBusy && !this._grafErr) this._loadGrafRel("graf");
      page = renderCronologiaGraficos(this, icon);
    } else if (view.name === "relatorio") {
      if (!this._relData && !this._relBusy && !this._relErr) this._loadGrafRel("rel");
      page = renderCronologiaRelatorio(this, icon);
    } else if (view.name === "more") page = this._renderMore();
    else if (view.name === "rewards") page = this._renderRewards();
    else if (view.name === "routines") page = this._renderRoutinesTab();
    else page = this._dadosNaoAbriu() ? html`<section class="page">${this._renderHead("Agora", null)}</section>` : this._renderNow();
    if (view.name !== "now") this._medsHold = this._choresHold = false;
    return html`
      <div class="root" style=${style}>
        <div class="app">
          ${!this.env || this.env.topbar ? html`<header class="topbar"><div class="title">Cronolog<b>IA</b></div></header>` : nothing}
          ${this._semConexao() ? html`<div class="offline" role="status">${icon("wifi-off")}<span>Sem conexão com ${this._semConexao()}. Reconectando…</span></div>` : this._dadosFaixa()}
          ${this._renderSide(view)}
          <main @touchstart=${(e) => this._onSwipeStart(e)} @touchend=${(e) => this._onSwipeEnd(e)}>${page}</main>
          ${this._renderNav(view)}
        </div>
        ${this._renderSheet()} ${this._renderToast()} ${this._renderCamera()} ${this._renderFileInputs()}
      </div>
    `;
  }

  /** The pickers of the photos, of the camera of the phone and of the .ics (opened by the Trazer eventos). */
  _renderFileInputs() {
    return html`<input id="cr-photos" class="sr" type="file" accept="image/*,application/pdf" ?multiple=${!this._isHaAndroid()} tabindex="-1" aria-hidden="true" @change=${(e) => this._onFiles(e)} @cancel=${() => this._sobraSai()} />
      <input id="cr-scan" class="sr" type="file" accept="image/*" capture="environment" tabindex="-1" aria-hidden="true" @change=${(e) => this._onFiles(e)} @cancel=${() => this._sobraSai()} />
      <input id="cr-ics" class="sr" type="file" accept=".ics,text/calendar" tabindex="-1" aria-hidden="true" @change=${(e) => this._onIcsFile(e)} />`;
  }

  // ------------------------------------------------------------ «Adicionar pelo CorrerIA» (1.151.0)

  /** The window of a type of the novos (lib/kinds.js), the same as the + of the app, with what Agora would start with.
   *  false: a type this app doesn't have (or the Tarefa without a list that takes new tasks). */
  _novoAbre(tipo) {
    if (tipo === "evento") this._openForm({});
    else if (tipo === "tarefa") {
      if (!this._todoLists().length) return false;
      this._openTodoForm();
    } else if (tipo === "fora") this._openFora(); // 1.209.0
    else if (tipo === "pessoa") this._openPessoa();
    else if (tipo === "demerito") {
      if (!this._scoreOn()) return false;
      this._openDemeritForm();
    } else if (NOVOS_TIPOS.has(tipo)) this._openKindForm({ kind: tipo });
    else return false;
    return true;
  }

  /** 1.183.0: ?editar=<calendário>|<uid>&janela=1 (do ResolvIA e do InventarIA, numa tarefa que veio daqui): a janela
   *  Editar do cadastro (o mesmo lápis de Mais › Rotinas). false: não está mais no índice, ou o calendário não deixa. */
  _editarAbre({ cal, uid }) {
    const c = cal && uid ? (this._ix().catalog || []).find((x) => x.cal === cal && x.uid === uid) : null;
    if (!c || !this._canEdit(c.cal)) return false;
    this._openForm({ ev: this._eventOfItem(c) });
    return true;
  }

  /** /app/<slug>/novo/<tipo> (the CorrerIA without the tela): the app of always, with the window of the type open (and
   *  its entry in the history) as soon as the data came. */
  _novoPede(tipo) {
    this._novoQuer = tipo;
    this.requestUpdate();
  }

  /** The data the windows need: the calendars and the people (the start) and the index of Agora (the lists of tasks). */
  _novoDados() {
    return this._ready && !!(this._home || !(this.api && this.api.subscribeHome));
  }

  /** At each render: opens the window asked by the path (/novo/<tipo>) or, inside the CorrerIA, the one of the address. */
  _novoPasso() {
    if (this._novoQuer && this._novoDados()) {
      const tipo = this._novoQuer;
      this._novoQuer = "";
      this._novoAbre(tipo);
    }
    const j = this._janela;
    if (!j || this._janelaFase) return;
    if (j.tipo === "editar") {
      if (!this._novoDados()) return;
      this._janelaFase = "aberta";
      if (!this._editarAbre(j)) return this._janelaFim("fechou", { erro: "evento" });
      return void this.updateComplete.then(() => this._janelaFase === "aberta" && this._tellJanela("pronto"));
    }
    if (!NOVOS_TIPOS.has(j.tipo)) return this._janelaFim("fechou", { erro: "tipo" });
    if (!this._novoDados()) return;
    this._janelaFase = "aberta";
    if (!this._novoAbre(j.tipo)) return this._janelaFim("fechou", { erro: "tipo" });
    this.updateComplete.then(() => this._janelaFase === "aberta" && this._tellJanela("pronto"));
  }

  /** To the CorrerIA around (only window.parent, with the origin of this app): {novo: acao, tipo, ...extra}. */
  _tellJanela(acao, extra = {}) {
    if (window.parent === window) return;
    try {
      window.parent.postMessage({ novo: acao, tipo: this._janela.tipo, ...extra }, location.origin);
    } catch (e) {
      /* nothing around */
    }
  }

  /** 1.188.0: o Adicionar e abrir outro na janela do CorrerIA: {novo: "adicionado", nome}, sem fechar. */
  _janelaAdicionou(nome) {
    if (!this._janela) return;
    const n = String(nome || "").trim().slice(0, 80);
    this._tellJanela("adicionado", n ? { nome: n } : {});
  }

  /** The window is over: «salvo» (with the name of what was made) or «fechou», told once. */
  _janelaFim(acao, extra = {}) {
    if (this._janelaFase === "fim") return;
    this._janelaFase = "fim";
    this._tellJanela(acao, extra);
  }

  /** _closeSheet inside the CorrerIA: no entries to take out; saved (the _done, or a form closed while saving: the task
   *  and the bill of the GerencIA close so after saving) or not. The page stays empty: the CorrerIA closes its frame. */
  _janelaFecha() {
    const f = this._form || {};
    const salvo = !!(this._janelaSalvo || f.saving === true);
    const nome = String(f.title || "").trim().slice(0, 80);
    this._janelaSalvo = false;
    this._parentSheet = null;
    this._passo = false;
    this._sobra = false;
    this._sair = false;
    this._sheet = null;
    this._form = null;
    this._janelaFim(salvo ? "salvo" : "fechou", salvo && nome ? { nome } : {});
    return Promise.resolve();
  }

  /** The order of the CorrerIA ({novo: "fechar"}: its Voltar, its Esc, a tap outside), only from window.parent and the
   *  same origin: the same as the X (with the question when something changed; with the question open, closes without
   *  saving, like the Voltar); the camera open, it closes first. Before the window opened, it closes at once. */
  _janelaOrdem(ev) {
    if (window.parent === window || ev.source !== window.parent || ev.origin !== location.origin) return;
    if (!ev.data || typeof ev.data !== "object" || ev.data.novo !== "fechar") return;
    if (this._janelaFase !== "aberta" || !this._sheet) return this._janelaFim("fechou");
    if (this._cam) return this._closeCamera();
    if (this._sair) return this._sairDescartar();
    this._fechar();
  }

  /** 1.129.0 (o PADROES.md: "o Adicionar do meio sabe onde está"): em Mais › Rotinas, o + cria uma rotina; em Mais ›
   *  Pessoas e férias (1.178.0), uma pessoa ou um pet; em Mais › Pontos e deméritos (1.179.0), um demérito; no resto, o
   *  Adicionar. */
  _addHere(view) {
    if (this._naRotinas(view)) return this._openKindForm({ kind: "rotina" });
    if (this._naPessoas(view)) return this._openPessoa({ fromAvisos: true });
    if (this._naDemeritos(view)) return this._openDemeritForm();
    return this._openForm({ date: view.name === "calendar" ? this._cursor : null });
  }

  /** O que o _addHere cria na tela (o title do Adicionar do alto e do + da barra). */
  _addNome(view) {
    return this._naRotinas(view) ? "Nova rotina" : this._naPessoas(view) ? "Nova pessoa ou pet" : this._naDemeritos(view) ? "Novo demérito" : "Adicionar";
  }

  /** 1.197.4 (o dono: «na verdade em todos os apps o botão de adicionar lá do topo não pode ficar sendo renomeado, deve
   *  sempre se chamar Adicionar»): o nome do botão (o aria-label) começa sempre por Adicionar, como o botaoAdicionar do
   *  CorrerIA: «Adicionar: nova rotina» quando cria uma coisa só; o formulário com os tipos, só «Adicionar». */
  _addRotulo(view) {
    const n = this._addNome(view);
    return n === "Adicionar" ? n : `Adicionar: ${n.toLowerCase()}`;
  }

  /** 1.179.0 (o dono, com o print do Novo demérito no fim da lista: "tirar o novo demérito daqui, ele deve ir lá para o
   *  botão do topo de adicionar que já existe. Igual fizmeos nos outros apps"): Mais › Pontos e deméritos. */
  _naDemeritos(view) {
    return view.name === "more" && view.tab === "recompensas";
  }

  /** 1.178.0: Mais › Pessoas e férias (o /mais/ferias também abre ali). */
  _naPessoas(view) {
    return view.name === "more" && view.tab === "avisos";
  }

  /** Mais › Rotinas, ou a 4ª aba Rotinas (sem as recompensas). */
  _naRotinas(view) {
    return view.name === "routines" || (view.name === "more" && view.tab === "rotinas");
  }

  _renderNav(view) {
    const on = (name) => view.name === name;
    const badge = this._agoraAtencao();
    const tab = (name, path, label, ic, n = 0) => html`<button class="tab ${on(name) ? "on" : ""}" @click=${() => this._goTab(path)} aria-label=${n ? `${label}: ${n} ${n === 1 ? "item precisa" : "itens precisam"} de atenção` : label}>${icon(ic)}<span>${label}</span>${n ? html`<span class="badge">${n > 99 ? "99+" : n}</span>` : nothing}</button>`;
    return html`<nav>
      <div class="tabs">
        ${tab("now", "", "Agora", "clock-3", badge)} ${tab("calendar", "/calendario", "Calendário", "calendar-days")}
        <button class="tab fab" @click=${() => this._addHere(view)} aria-label=${this._addRotulo(view)} title=${this._addNome(view)}>
          <span class="pill">${icon("plus")}</span>
        </button>
        ${tab(...this._fourthTab())} ${tab("more", "/mais", "Mais", "ellipsis")}
      </div>
    </nav>`;
  }

  /**
   * The fourth tab (bottom bar and sidebar): Recompensas, or, with Usar recompensas off (Mais › Configurações ›
   * Recompensas), Rotinas, which then leaves the menu of Mais: [name, path, label, icon].
   */
  _fourthTab() {
    return this._scoreOn() ? ["rewards", "/recompensas", "Recompensas", "trophy"] : ["routines", "/rotinas", "Rotinas", "repeat"];
  }

  /** The screen to show: Recompensas off (an old address, a notification) shows Rotinas, which takes its place. */
  _shownView() {
    const v = this._view();
    return v.name === "rewards" && !this._scoreOn() ? { name: "routines" } : v;
  }

  /** Rotinas as a tab of the bottom bar (Recompensas off): the same screen as Mais › Rotinas. */
  _renderRoutinesTab() {
    const n = this._catalogCount();
    return html`<section class="page more-page routines-tab">
      ${this._renderHead("Rotinas", { text: n ? plural(n, "cadastro", "cadastros") : "Nada cadastrado" })}
      ${this._renderCatalog()}
    </section>`;
  }

  /**
   * Computador (1000 px ou mais): a barra lateral no lugar das abas de baixo, como no
   * InventarIA. O Adicionar, as seções, um mês pequeno para pular para um dia e os calendários
   * (tocar mostra ou esconde, como em Mais › Calendários).
   */
  /**
   * 1.154.0 (o dono: "quando eu clicar no ícone (vale para todos apps) ir para a janela inicial"): o ícone e o nome do
   * app, no alto e na barra lateral, levam ao Agora.
   */
  _marca(cls, so = false) {
    return html`<button type="button" class="${cls} marca" tabindex="-1" aria-label="Ir para o Agora" title="Agora" @click=${() => this._goTab("")}>${appIcon()}${so ? nothing : html`Cronolog<span>IA</span>`}</button>`;
  }

  /**
   * 1.223.0 (o dono: "os menus dos 8 apps com opção de retrair o menu da direita quando aberto em tela grande"): o
   * botão ao lado do nome recolhe a barra para só os ícones das telas, e a tela ganha a largura; o aparelho lembra. O
   * lado-curto do elemento só vale com a barra à vista (styles.js).
   */
  _dobraLado() {
    const nome = this._ladoCurto ? "Abrir o menu" : "Recolher o menu";
    return html`<button type="button" class="side-dobra" tabindex="-1" aria-label=${nome} title=${nome} @click=${() => this._dobrarLado()}>${icon(this._ladoCurto ? "panel-left-open" : "panel-left-close")}</button>`;
  }

  _dobrarLado() {
    this._ladoCurto = !this._ladoCurto;
    local.set(LADO_CURTO, this._ladoCurto);
    this.toggleAttribute("lado-curto", this._ladoCurto); // antes do desenho: as colunas já contam a largura nova
    this.updateComplete.then(() => window.dispatchEvent(new Event("resize")));
  }

  _renderSide(view) {
    const on = (name) => view.name === name;
    const badge = this._agoraAtencao();
    // 1.137.0 (o dono: "Só pressionar Scroll do meio no menu lateral deveria abrir uma nova página"): o data-caminho do abanova.js
    // 1.204.0 (o dono: "mostrar no agora ao lado dele direito igual dom resolvia a quantidade em vermelho indicando quantos itens precisam de atenação"): .side-badge no Agora
    const item = (name, path, label, ic, n = 0) => html`<button class="side-link" data-caminho=${path || "/"} aria-current=${on(name) ? "page" : "false"} @click=${() => this._goTab(path)} title=${this._ladoCurto ? label : nothing}>${icon(ic)}<span>${label}</span>${n ? html`<span class="side-badge" aria-label="${n} ${n === 1 ? "item precisa" : "itens precisam"} de atenção">${n > 99 ? "99+" : n}</span>` : nothing}</button>`;
    // 1.159.0 (o dono: "essa parte aqui de baixo do cronologia pode tirar fora"): embaixo do mês, nada (até a 1.158.0, os
    // Remédios; antes, os Calendários)
    return html`<aside class="side" aria-label="Navegação">
      <div class="side-alto">${this._marca("side-brand", this._ladoCurto)}${this._dobraLado()}</div>
      <div class="side-nav">
        ${item("now", "", "Agora", "clock-3", badge)}
        ${item("calendar", "/calendario", "Calendário", "calendar-days")}
        ${this._scoreOn() ? item("routines", "/rotinas", "Rotinas", "repeat") : nothing}
        ${item(...this._fourthTab())}
        ${item("graficos", "/graficos", "Gráficos", "chart-column")}
        ${item("relatorio", "/relatorio", "Relatório", "clipboard-list")}
        ${item("more", "/mais", "Mais", "ellipsis")}
      </div>
      ${this._renderSideMonth(view)}
      <div class="side-foot">CronologIA${this._version ? ` ${this._version}` : ""}</div>
    </aside>`;
  }

  /** The small month of the sidebar: a tap opens that day in the Calendário. */
  _renderSideMonth(view) {
    const now = new Date(this._now);
    const base = this._sideMonth || this._cursor;
    const first = new Date(base.getFullYear(), base.getMonth(), 1);
    const ws = this._app("week_start", 1);
    const start = startOfWeek(first, ws);
    const weeks = addDays(start, 35).getMonth() === first.getMonth() ? 6 : 5;
    const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
    const sel = view.name === "calendar" ? this._cursor : null;
    // 1.159.0 (o dono: "em telas grandes, deixa só o calendário do painel da direita, e nele coloca as cores e regras que
    // temos no painel principal (verde quando tudo feito, etc...), e dai o calendário do principal pode sumir"): o dia
    // verde com tudo feito, vermelho com algo para trás, as férias e as cores do que há no dia, como no Mês
    const events = this._events(start, addDays(start, weeks * 7));
    const move = (n) => {
      this._sideMonth = addMonths(first, n);
      this.requestUpdate();
    };
    // 1.160.0 (o dono, com o mês da barra em outro mês: "ter opção de voltar a semana atual"): o Hoje, só longe de hoje
    // (outro mês à vista ou outro dia escolhido); volta o mês e o Calendário para hoje, como o Hoje do Calendário
    const longe = first.getMonth() !== now.getMonth() || first.getFullYear() !== now.getFullYear() || !sameDay(this._cursor, now);
    const hoje = () => {
      this._sideMonth = null;
      this._cursor = startOfDay(now);
      this._scrollWeek = true;
      this.requestUpdate();
    };
    // a auditoria UX de 9/12 (WCAG 2.1.1 e o PADROES.md, «Teclado no computador»): o mês é uma parada só do Tab, no dia que
    // tinha o foco, senão no escolhido, em hoje ou no dia 1; as setas andam entre os dias (o teclas.js, pelo role=group)
    const noMes = (x) => x && days.some((y) => sameDay(y, x));
    const roda = [this._smFoco, sel, now].find(noMes) || first;
    return html`<div class="side-month">
      <div class="sm-head">
        <b>${cap(MONTHS[first.getMonth()])}${first.getFullYear() !== now.getFullYear() ? ` ${first.getFullYear()}` : ""}</b>
        ${longe ? html`<button class="sm-hoje" aria-label="Voltar para hoje" @click=${hoje}>${icon("sun")}<span>Hoje</span></button>` : nothing}
        <button class="icon-btn mini" aria-label="Mês anterior" @click=${() => move(-1)}>${icon("chevron-left")}</button>
        <button class="icon-btn mini" aria-label="Próximo mês" @click=${() => move(1)}>${icon("chevron-right")}</button>
      </div>
      <div class="sm-grid" role="group" aria-label="Dias de ${MONTHS[first.getMonth()]}" @focusin=${(e) => this._smFocou(e)}>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => html`<span class="sm-wd">${WEEKDAYS_SHORT[(i + ws) % 7].slice(0, 1).toUpperCase()}</span>`)}
        ${days.map(
          (d) => {
            const list = eventsOfDay(events, d);
            const st = this._dayState(list, d, now);
            const away = this._awayDay(d);
            const colors = [...new Set(list.map((e) => this._colorOfEvent(e).fill))].slice(0, 3);
            return html`<button tabindex=${sameDay(d, roda) ? "0" : "-1"} data-dia=${ymd(d)} class="sm-day ${d.getMonth() !== first.getMonth() ? "out" : ""} ${sameDay(d, now) ? "today" : ""} ${sel && sameDay(d, sel) ? "sel" : ""} ${away ? "away" : ""} ${st}" aria-label="${dayLabel(d, now)}${away ? " (férias)" : ""}: ${plural(list.length, "evento", "eventos")}${st === "all-done" ? ", tudo feito" : st === "left" ? ", algo ficou para trás" : ""}" @click=${() => {
              this._sideMonth = null;
              this._openDay(d);
            }}><span class="num">${d.getDate()}</span><span class="dots">${colors.map((c) => html`<i style="background:${c}"></i>`)}</span></button>`;
          },
        )}
      </div>
    </div>`;
  }

  /** O dia do mês da barra que recebeu o foco fica com a parada do Tab (o tabindex 0), a mesma depois de desenhar de novo. */
  _smFocou(e) {
    const b = e.target && e.target.closest ? e.target.closest(".sm-day") : null;
    if (!b || !b.dataset.dia) return;
    const d = fromYmd(b.dataset.dia);
    if (this._smFoco && sameDay(this._smFoco, d)) return;
    this._smFoco = d;
    this.requestUpdate();
  }

  /** The top of every screen; up: the "‹ Mais" link of the screens of Mais, back to the menu. */
  /** ola: sem o «Olá, Davi» onde a folhinha do Agora já diz «Bom dia, Davi». */
  _renderHead(title, status, extra = nothing, up = false, ola = true) {
    const name = ola ? this._userName() : "";
    // 1.133.0 (o dono: "pode eliminar para sempre essa linha… ocupa espaço desnecessário, em todos os apps"): nada embaixo
    // do título; sem conexão, quem diz é a faixa do alto (a .offline)
    return html`<header class="brand-head">
      <div class="head-row"><p class="eyebrow">${this._marca("brand")}${name ? html`<span class="sep"> · </span>Olá, ${name}` : ""}</p>${this._renderChatBtn()}${this._renderMicBtn()}${this._renderTopActs()}</div>
      ${up ? html`<button class="uplink" @click=${() => this._goMenu()}>${icon("chevron-left")}<span>Mais</span></button>` : nothing}
      ${this._withFullBtn(html`<h1 class="page-title">${PAGE_IC[title] ? html`<span class="mais-ic page-ic" aria-hidden="true">${icon(PAGE_IC[title])}</span>` : nothing}${title}</h1>`)}
      ${extra}
    </header>${title === "Agora" ? this._dadosCard() : nothing}`;
  }

  /** Computador: the actions at the top right (Conversar, Falar, Adicionar). 1.153.0 (o dono: "se o ler com IA já aparece no
   *  adicionar, pode tirar daqui"): sem o Ler com IA, que fica nos quadrinhos do Novo › Evento. */
  _renderTopActs() {
    const onCal = this._view().name === "calendar";
    return html`<div class="top-acts">
      ${this._renderChatBtn()}${this._renderMicBtn()}
      ${'' /* 1.139.0 (o dono: "se eu clico em adicionar dentro da lista de compras ele deve já sugerir por padrão… vale para
         todos os apps"): o do alto sabe onde está, como o + da barra (_addHere): o dia do Calendário, a rotina nas Rotinas */}
      ${this._fullTopBtn()}
      <button class="btn nova sm" aria-label=${this._addRotulo(this._view())} title=${this._addNome(this._view())} @click=${() => (onCal ? this._openForm({ date: this._cursor }) : this._addHere(this._view()))}>${icon("plus")}Adicionar</button>
    </div>`;
  }

  /**
   * 1.155.0 (o dono: "nao entendi o botão tela cheia do nada ficou embaixo, ajustar"): o Tela cheia do Agora vai com as ações
   * do alto, antes do Adicionar, com o nome ao lado do ícone, como o Conversar e o Falar; antes ficava sozinho na linha do
   * título. Na Tela cheia, o Sair continua no alto dela (o _withFullBtn).
   */
  _fullTopBtn() {
    if (this._view().name !== "now" || !this._cals().length || !this._wide || this._embed || this._fullOn()) return nothing;
    return html`<button class="mic-top full-top" @click=${() => this._setFull(true)} aria-label="Tela cheia" title="Tela cheia">${icon("maximize")}<span class="top-lbl">Tela cheia</span></button>`;
  }

  // ---------- Tela cheia (1.87.0), like the MemorIA: Agora only, for the tablet on the wall or the TV of the house

  /** Tela cheia is on, on a big screen, and Agora is on screen. */
  _fullOn() {
    return !!this._full && (!!this._wide || !!this._embed) && this._shownView().name === "now";
  }

  /**
   * 1.152.0 (o dono, no CorrerIA, com o print do Tela cheia e do Adicionar: "o adicionar ficou lindo, deixa esse botão na tela
   * cheia também"): dentro do CorrerIA, o Adicionar laranja depois do Sair da tela cheia; o toque manda ao CorrerIA o lugar do
   * botão ({painel: "adicionar", x, y, w, h}), e o menu dos apps dele abre embaixo, por cima do painel.
   */
  _renderAddPainel(tell) {
    const abre = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      tell("adicionar", { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) });
    };
    return html`<button class="full-btn add" @click=${abre} aria-haspopup="true" aria-label="Adicionar" title="Adicionar">${icon("plus")}<span class="top-lbl">Adicionar</span></button>`;
  }

  /** Agora, on a big screen (1.92.2, like the MemorIA): the title with the button of the Tela cheia at its right (on, the same place leaves it). */
  _withFullBtn(h1) {
    if (this._view().name !== "now" || !this._cals().length || (!this._wide && !this._embed)) return h1;
    const on = this._fullOn();
    // inside the CorrerIA: the clock only (the CorrerIA has its own Sair da tela cheia)
    if (this._embed) {
      // 1.97.0: inside the CorrerIA, its Conversa and its Sair da tela cheia here at the top (no strip at its side)
      const tell = (acao, extra) => this._tellParent(acao, extra);
      const c = this._conv || {};
      // 1.221.0 (o dono, no CorrerIA: "deve mostrar do lado em vermelho a quantidade de mensagens não lidas na conversa"): o
      // número, com o desenho do número do Agora; com um CorrerIA de antes, só o ponto
      const conversar = c.novas ? `Conversar: ${c.novas} ${c.novas === 1 ? "mensagem não lida" : "mensagens não lidas"}` : "Conversar";
      const chat = EMBED_CHAT
        ? html`<button class="full-btn conv ${c.aberta ? "on" : ""} ${c.novidade && !c.novas ? "novo" : ""}" aria-pressed=${c.aberta ? "true" : "false"} @click=${() => tell("conversa")} aria-label=${conversar} title=${conversar}>${icon("message-circle")}<span class="top-lbl">Conversar</span>${c.novas ? html`<span class="side-badge" aria-hidden="true">${c.novas > 99 ? "99+" : c.novas}</span>` : nothing}</button>
            <button class="full-btn" @click=${() => tell("sair")} aria-label="Sair da tela cheia" title="Sair da tela cheia">${icon("minimize")}<span class="top-lbl">Sair da tela cheia</span></button>${c.adicionar ? this._renderAddPainel(tell) : nothing}`
        : nothing;
      // 1.125.0: the quick request (the CorrerIA 1.51.0 says it takes it: pedir). 1.139.0 (o dono: "o pedir algo deve ficar
      // lá na direita, depois da hora e antes do conversar"): depois do relógio
      const pedir = EMBED_CHAT && on && c.pedir ? this._renderPedir() : nothing;
      // 1.140.0: the Anotações of the MemorIA, before the Conversar (with it open, the button closes it and shows the sheet);
      // 1.150.0: always with the MemorIA answering, and the sheet opens in the place of the Conversa (_renderPainel9)
      // 1.193.0: com o YouTube aberto (e não fixado), abrir as Anotações fecha o YouTube como fecha a Conversa
      const memo = on ? this._renderMemoBtn(!!(EMBED_CHAT && (c.aberta || c.youtube_aberto)), () => tell(c.youtube_aberto ? "youtube" : "conversa")) : nothing;
      // 1.193.0 (o CorrerIA 1.120.0): o YouTube entre as Anotações e o Conversar; o toque manda {painel: "youtube"}
      const yt = EMBED_CHAT && on && c.youtube
        ? html`<button class="full-btn yt-btn ${c.youtube_aberto ? "on" : ""}" aria-pressed=${c.youtube_aberto ? "true" : "false"} @click=${() => tell("youtube")} aria-label="YouTube" title="YouTube">${icon("youtube")}<span class="top-lbl">YouTube</span></button>`
        : nothing;
      // 1.149.0 (o dono: "colocar ao lado do pedir algo o buscar"; "pode seguir"): o Procurar sempre logo depois do relógio
      // (com o Pedir algo, entre os dois)
      return html`<div class="title-row">${h1}${on ? this._fullClock() : nothing}${on ? this._pnBuscaCampo() : nothing}${pedir}${memo}${yt}${chat}</div>`;
    }
    if (!on) return h1; // 1.155.0: fora da Tela cheia, o botão vai com as ações do alto (_fullTopBtn)
    const label = "Sair da tela cheia";
    // 1.94.0: in the Tela cheia, the clock, big (for the TV); 1.140.0: the Anotações of the MemorIA before the Sair
    // 1.149.0: o Procurar da tela inteira logo depois do relógio, como dentro do CorrerIA
    return html`<div class="title-row">${h1}${on ? this._fullClock() : nothing}${on ? this._pnBuscaCampo() : nothing}${on ? this._renderMemoBtn() : nothing}<button class="full-btn" @click=${() => this._setFull(!on)} aria-label=${label} title=${label}>${icon(on ? "minimize" : "maximize")}${on ? html`<span class="top-lbl">${label}</span>` : nothing}</button></div>`;
  }

  /**
   * 1.125.0 (the owner: "no modo Full screen, algum lugar para eu falar com o chat, tipo uma linha no topo, para que ações
   * rápidas possam ser feitas sem ter que abrir o chat, exemplo: ligar as luzes da sala"): a line at the top of the panel;
   * what is written goes to the Conversa of the CorrerIA without opening it, and the answer shows under the line, with Sim
   * and Não when the AI waits for the yes, Abrir na Conversa and the X.
   */
  _renderPedir() {
    const p = this._pedido;
    const ocupado = !!(p && p.enviando);
    const send = (texto) => {
      texto = String(texto || "").trim().slice(0, 300);
      if (!texto || ocupado) return;
      this._tellParent("pedir", { texto });
      this._setPedido({ enviando: true, texto });
    };
    const resp = p && (p.enviando || p.resposta || p.erro)
      ? html`<div class="pn-resp ${p.erro ? "erro" : ""}" role="status" aria-live="polite">
          <p class="pn-resp-t">${p.enviando ? "Pensando…" : p.erro || p.resposta}</p>
          ${p.enviando
            ? nothing
            : html`<div class="pn-resp-bts">
                ${p.confirmar
                  ? html`<button type="button" class="btn outline sm" @click=${() => send("Não")}>${icon("x")}Não</button><button type="button" class="btn primary sm" @click=${() => send("Sim")}>${icon("check")}Sim</button>`
                  : nothing}
                <button type="button" class="btn outline sm" @click=${() => { this._setPedido(null); this._tellParent("conversa"); }}>${icon("message-circle")}Abrir na Conversa</button>
                <button type="button" class="icon-btn" aria-label="Fechar a resposta" title="Fechar" @click=${() => this._setPedido(null)}>${icon("x")}</button>
              </div>`}
        </div>`
      : nothing;
    return html`<form class="pn-pedir ${ocupado ? "ocupado" : ""}" role="search" @submit=${(e) => {
      e.preventDefault();
      const i = e.currentTarget.querySelector("input");
      send(i.value);
      i.value = "";
    }}>
      ${icon("sparkles")}<input type="text" enterkeyhint="send" maxlength="300" autocomplete="off" placeholder="Pedir algo…" aria-label="Pedir algo à IA, sem abrir a Conversa" ?disabled=${ocupado} />
      <button type="submit" class="pn-pedir-bt" aria-label="Enviar" title="Enviar" ?disabled=${ocupado}>${icon(ocupado ? "loader-circle" : "send")}</button>
      ${resp}
    </form>`;
  }

  /** The answer stays until it is closed, waits for the yes, or (an answer only) for 40 seconds. */
  _setPedido(p) {
    this._pedido = p;
    clearTimeout(this._pedidoFim);
    if (p && !p.enviando && !p.confirmar) this._pedidoFim = setTimeout(() => (this._pedido = null), 40000);
  }

  /**
   * Tela cheia: only the cards of Agora (the top row, the search, Ordem dos cartões and the bar at the bottom go away;
   * Sair da tela cheia at the top right, Esc and the Voltar of the phone leave it) and, when the browser lets, the
   * whole screen (without the bar of the Home Assistant). popped: the Voltar of the phone already took its entry.
   */
  _setFull(on, popped = false) {
    if (!!this._full === on) return;
    this._haptic("light");
    this._full = on;
    if (on) {
      try {
        history.pushState({ ...(history.state || {}), rvFull: true }, "");
      } catch (e) {
        /* ignore */
      }
    } else if (!popped && history.state && history.state.rvFull) history.back();
    let el = document.documentElement;
    try {
      // inside the Home Assistant, the frame of the app (the same origin): the whole screen is the app
      if (window.frameElement) el = window.frameElement;
    } catch {
      // another origin around: only this page
    }
    const doc = el.ownerDocument;
    if (this._fsDoc !== doc) {
      if (this._fsDoc) this._fsDoc.removeEventListener("fullscreenchange", this._onFsChange);
      this._fsDoc = doc;
      doc.addEventListener("fullscreenchange", this._onFsChange);
    }
    try {
      if (on && !doc.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
      if (!on && doc.fullscreenElement && doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
    } catch {
      // the browser doesn't let: only the app without its top and its bar
    }
  }

  _colorOfEvent(e) {
    if (e.gerencia) return colorById("ouro");
    if (e.odisseia) return colorById("coral");
    if (e.todo) return colorById(TODO_COLOR);
    const c = this._cal(e.cal);
    return (c && c.color) || this._accent();
  }

  /** An event of a calendar (not a routine, task, maintenance, dose or bill). */
  _realEvent(e) {
    return !e.kind && !e.todo && !e.gerencia;
  }

  /**
   * Mês: the number of a day in green when everything on it was marked Feito (doses, routines, tasks, bills,
   * maintenance and the appointments too, 1.56.1: each day of a stay of several days on its own), in red when
   * something was left behind (a day before today). Today only goes green; the days ahead, and an empty day, stay.
   */
  _dayState(list, d, now) {
    const today = startOfDay(now);
    list = list.filter((e) => !e.odisseia); // 1.228.0: o que sai no OdisseIA não é algo a fazer
    // 1.190.0: num feriado, a rotina que pula os feriados não conta
    if (feriado(d)) list = list.filter((e) => !(e.kind && e.kind.kind === "rotina" && e.kind.skipHolidays && !this._checkOf(e)));
    if (startOfDay(d) > today || !list.length) return "";
    if (list.every((e) => this._rowDone(e))) return "all-done";
    return startOfDay(d) < today ? "left" : "";
  }

  /** Done (or paid) as the lists show it: maintenance has no done state (it moves to its next date). */
  _rowDone(e) {
    if (e.todo) return !!e.todo.done;
    if (e.gerencia) return !!this._checkOf(e);
    if (!e.kind) return !!this._checkOf(e); // any event can be marked Feito
    return !!(e.kind && e.kind.kind !== "manutencao" && this._checkOf(e));
  }

  /** Semana / Dia › Qualquer hora: the day's routines, tasks, maintenance and bills, to mark. */
  _openAnyDay(d) {
    this._buscaLimpar("qhora");
    this._openSheet("anyday", { day: ymd(d) });
  }

  _renderAnyDaySheet() {
    const now = new Date(this._now);
    const d = fromYmd(this._form.day);
    const list = eventsOfDay(this._events(d, addDays(d, 1)), d).filter((e) => e.allDay && !this._realEvent(e));
    const todas = [...this._byPeriod(list.filter((e) => !this._rowDone(e)), d), ...list.filter((e) => this._rowDone(e))];
    const done = list.length - list.filter((e) => !this._rowDone(e)).length;
    // 1.159.0 (o dono, com o print do Qualquer hora: "opção de procurar aqui"): o Procurar em cima da lista (o título, quem
    // faz, a lista do ResolvIA e o calendário)
    const rows = todas.filter((e) => this._casa("qhora", e.summary, this._quemDe(e), (e.todo && e.todo.listName) || "", this._calLabel(this._cal(e.cal) || {}) || ""));
    return html`${this._sheetHead("Qualquer hora")}
      <p class="sheet-note top">${cap(dayLabel(d, now))} · ${done} de ${plural(list.length, "feita", "feitas")}</p>
      ${todas.length ? this._buscaCampo("qhora", "Procurar no Qualquer hora", !rows.length) : nothing}
      <div class="any-list" data-resultados>
        ${this._partPickFor(rows, d)}
        ${rows.length ? rows.map((e) => this._renderAnyRow(e, d)) : todas.length ? nothing : html`<p class="empty-line">Nada sem horário neste dia.</p>`}
      </div>`;
  }

  /**
   * How a line can be marked here: `mark(by)` and `unmark()` (null when it can't), and `quick` when
   * Marcar por outras pessoas shows the initials. Routines and doses only on today or before;
   * maintenance moves to its next date; tasks of the ResolvIA any day.
   */
  _markerOf(e, day) {
    const k = e.kind;
    const kind = k ? k.kind : e.todo ? "tarefa" : "conta";
    const done = this._rowDone(e);
    const pts = this._scorePoints(e);
    const past = startOfDay(day) <= startOfDay(new Date(this._now));
    // Feito em parte (1.91.1): what was done so far (from Agora's list), for the rest and its points
    const it = { key: e.key, summary: e.summary, points: (k && k.points) || 0, part: this._partOfEvent(e) };
    let mark = null;
    let unmark = null;
    if (e.movedDone && !e.movedDone.item) {
      // done on an earlier day (the routine is already on its next date): just shown
    } else if (kind === "rotina" && past) {
      mark = (by) => this._markDone(it, "rotina", by);
      unmark = () => this._undoCheck(it, "rotina");
    } else if (kind === "remedio" && past) {
      mark = () => this._check(it, "remedio");
      unmark = () => this._undoCheck(it, "remedio");
    } else if (e.todo) {
      mark = (by) => this._todoDone(e.todo, true, by);
      unmark = () => this._todoDone(e.todo, false);
    } else if (kind === "manutencao") {
      const m = (this._ix().maint || []).find((x) => x.cal === e.cal && x.uid === e.uid && x.canMove);
      if (m) mark = (by) => this._maintDone(m, by, true);
    }
    const quick = !done && !!mark && this._pickWho() && (kind === "rotina" || kind === "manutencao" || (!!e.todo && pts > 0));
    return { kind, done, pts: it.part && pts ? (done ? it.part.points : partLeft(it)) : pts, mark, unmark, quick };
  }

  /** One line of Qualquer hora: the check (and the initials) where it can be marked here; tap the text to open it. */
  _renderAnyRow(e, day) {
    const k = e.kind;
    const { kind, done, pts, mark, unmark, quick } = this._markerOf(e, day);
    // Pular: the yellow skip mark in place of the check
    const ck = done && !e.todo && !e.gerencia && k ? this._checkOf(e) : null;
    const skipped = !!(ck && ck.skipped);
    // Feito em parte: the circle filled as much as was done (done in part, or the rest to do), as on Agora
    const part = kind === "rotina" ? this._partOfEvent(e) : null;
    const pf = ck && ck.part ? (part && part.done) || ck.part.frac : !done && part ? part.done : null;
    const full = done && pf == null;
    const pie = pf != null ? `--f:${Math.round(pf * 100)}%` : "";
    const cal = this._cal(e.cal);
    const sub = [this._quemDe(e), !done && part ? `falta ${Math.round((1 - part.done) * 100)}%` : "", e.todo ? e.todo.listName : cal ? this._calLabel(cal) : e.gerencia ? "GerencIA" : ""].filter(Boolean).join(" · ");
    return html`<div class="chore ${done ? "done" : ""} ${skipped ? "skipped" : ""}" data-resultado style=${colorVars(this._colorOfEvent(e), this._dark)}>
      ${mark || (done && unmark)
        ? html`<button class="chk ${full ? "on" : ""} ${pie ? "part" : ""}" style=${pie} aria-label="${done ? "Desmarcar" : "Marcar"} ${e.summary}" @click=${() => (done ? unmark && unmark() : mark(null))}>${full ? icon(skipped ? "skip-forward" : "check") : nothing}</button>`
        : done || pie
          ? html`<span class="chk ${full ? "on" : ""} ${pie ? "part" : ""}" style=${pie} aria-label=${skipped ? "Pulada" : pie ? "Feita em parte" : "Feito"}>${full ? icon(skipped ? "skip-forward" : "check") : nothing}</span>`
          : html`<span class="chk ro" aria-hidden="true">${icon({ manutencao: "wrench", conta: "receipt", remedio: "pill", rotina: "spray-can", tarefa: "list-checks" }[kind] || "calendar")}</span>`}
      <button class="chore-tx" data-abre @click=${() => this._openEvent(e)}><b>${e.summary}</b><small>${quick && pts ? html`<span class="pts-inline">+${pts}</span> · ` : nothing}${sub || { rotina: "Rotina", manutencao: "Manutenção", remedio: "Remédio", conta: "Conta", tarefa: "Tarefa" }[kind]}</small></button>
      ${quick ? this._renderQuickWho(e.summary, pts, (p) => mark(p)) : pts ? html`<span class="pts ${done ? "got" : ""}">+${pts}</span>` : nothing}
    </div>`;
  }

  /**
   * The lines of a day in the order of the day: today, the part of the day we are in first (as in
   * Agora); another day, from its morning.
   */
  _byPeriod(list, day) {
    const now = new Date(this._now);
    const at = sameDay(day, now) ? now : new Date(day.getFullYear(), day.getMonth(), day.getDate(), 6);
    return byPeriod(list, at, (e) => (e.kind && e.kind.period) || (e.allDay ? "" : periodOfHour(e.start.getHours())));
  }

  /** A routine, maintenance, dose or task without a time: done at any time of the day, not an all-day event. */
  _anyTime(e) {
    return !!e.allDay && (!!e.todo || (!!e.kind && e.kind.kind !== "conta"));
  }

  /** The header of a day in a list: a little calendar leaf (weekday and day), the date and how many. */
  /** 1.190.0 (o dono: «os feriados aparecem no calendário»): o feriado nacional do dia, com o nome; sem feriado, nada. */
  _feriadoLinha(d) {
    const fer = feriado(d);
    return fer ? html`<div class="fer-linha">${icon("party-popper")}<span>Feriado · ${fer}</span></div>` : nothing;
  }

  /** Os feriados de uma semana (ou dos 3 dias), numa linha: «Feriado · ter 21 Tiradentes». */
  _feriadosLinha(days) {
    const l = days.map((d) => [d, feriado(d)]).filter(([, f]) => f);
    return l.length ? html`<div class="fer-linha">${icon("party-popper")}<span>Feriado · ${l.map(([d, f]) => `${WEEKDAYS_SHORT[d.getDay()].slice(0, 3)} ${d.getDate()} ${f}`).join(" · ")}</span></div>` : nothing;
  }

  /** O título de um dia da Lista: o toque abre o dia. Fora do Tab, como todo título que leva a outra tela (o PADROES.md). */
  _dayHead(d, count, open) {
    const now = new Date(this._now);
    return html`<button tabindex="-1" class="day-head ${sameDay(d, now) ? "today" : ""}" @click=${open}>
      <span class="dh-cal" aria-hidden="true"><small>${WEEKDAYS_SHORT[d.getDay()].slice(0, 3)}</small><b>${d.getDate()}</b></span>
      <span class="dh-label">${dayLabel(d, now)}${feriado(d) ? html`<small class="dh-fer">${icon("party-popper")}${feriado(d)}</small>` : nothing}</span>
      <span class="dh-count">${count}</span>
    </button>`;
  }

  /**
   * The lines of one day: the real events and the medicine doses first (those with a time,
   * then the all-day ones), then, under their own label, what can be done at any time:
   * routines, tasks, maintenance and bills, the pending ones first (done or skipped at the end).
   */
  /** grupos (1.160.0, o Mês): os compromissos e o resto, cada parte num .dia-grupo, que vai em duas colunas no computador. */
  _renderDayRows(list, day, { grupos = false } = {}) {
    const isEvent = (e) => (!e.kind || e.kind.kind === "remedio") && !e.todo && !e.gerencia;
    const order = (a, b) => Number(a.allDay) - Number(b.allDay) || a.start - b.start;
    const events = list.filter(isEvent).sort(order);
    const rest = list.filter((e) => !isEvent(e)).sort(order);
    const todo = rest.filter((e) => !this._rowDone(e));
    rest.splice(0, rest.length, ...this._byPeriod(todo, day), ...rest.filter((e) => this._rowDone(e)));
    const away = this._awayDay(day) ? html`<div class="away-day">${icon("plane")}<span>${(this._away() || {}).ferias ? "Férias" : "Ninguém em casa"}: rotinas, tarefas e manutenção pausadas</span></div>` : nothing;
    const parte = (l) => {
      const rows = l.map((e) => this._renderRow(e, day));
      return grupos ? html`<div class="dia-grupo">${rows}</div>` : rows;
    };
    return html`${away}${events.length ? parte(events) : nothing}${rest.length
      ? html`<div class="day-sep ${events.length ? "" : "first"}">Rotinas, tarefas e lembretes</div>${this._partPickFor(rest, day)}${parte(rest)}`
      : nothing}`;
  }

  /** Feito em parte (1.91.1): the strip 25% · 50% · 75% · Tudo when a routine of this list can be marked here. */
  _partPickFor(list, day) {
    const can = list.some((e) => e.kind && e.kind.kind === "rotina" && !this._rowDone(e) && this._markerOf(e, day).mark);
    return can ? this._renderPartPick() : nothing;
  }

  /** One line of an agenda (time, color bar, title, place · calendar). */
  _renderRow(e, day, { showCal = true } = {}) {
    const now = this._now;
    const past = e.end.getTime() <= now;
    const cal = this._cal(e.cal);
    let time;
    if (e.allDay) {
      const days = dayDiff(e.end, e.start);
      const per = days <= 1 && this._anyTime(e) && e.kind && periodInfo(e.kind.period);
      time = per ? html`<b class="any">${per.label}</b><small class="per">${icon(per.icon)}</small>` : days <= 1 && this._anyTime(e) ? html`<b class="any">Qualquer</b><small>hora</small>` : html`<b>Dia</b><small>${days > 1 ? `${dayDiff(day, e.start) + 1}/${days}` : "todo"}</small>`;
    } else {
      const startsToday = sameDay(e.start, day);
      const endsToday = sameDay(e.end, day) || (e.end.getHours() === 0 && e.end.getMinutes() === 0 && dayDiff(e.end, day) === 1);
      time = html`<b>${startsToday ? hm(e.start) : "…"}</b><small>${endsToday ? hm(e.end) : "segue"}</small>`;
    }
    const k = e.kind;
    const done = e.todo ? e.todo.done : k ? k.kind !== "manutencao" && this._checkOf(e) : this._checkOf(e);
    // happening now (the background of the color): not when already marked Feito (1.75.0)
    const live = !done && e.start.getTime() <= now && e.end.getTime() > now && !e.allDay;
    // a dose of a day that is over, not taken: an X where the check would be
    const missed = !done && k && k.kind === "remedio" && startOfDay(e.start) < startOfDay(new Date(now));
    const extra = e.odisseia ? [saiNome(e.odisseia), e.odisseia.quem.join(", ")] : k ? (k.kind === "remedio" ? [k.dose, k.who] : k.kind === "conta" && k.value != null ? [this._money(k.value)] : [this._quemDe(e)]) : [];
    const sub = [...extra, e.location].filter(Boolean).join(" · ");
    const tempo = this._renderTempo(e);
    // the calendar: smaller and in italics, apart from the rest of the line
    const calName = showCal ? (cal ? this._calLabel(cal) : e.gerencia ? "GerencIA" : e.odisseia ? "OdisseIA" : e.todo ? `${e.todo.listName} · ResolvIA` : "") : "";
    // Marcar por outras pessoas: the initials on the right, one tap marks it done by that person
    const mk = (k || e.todo) && this._pickWho() ? this._markerOf(e, day) : null;
    // Feito em parte (1.92.0): the rest of a routine (on the day it went to): what was done and the points left
    const part = k && k.kind === "rotina" ? this._partOfEvent(e) : null;
    // what it gives on the scoreboard (routines, maintenance, tasks with points)
    const full = this._scoreOn() && !done ? (k && (k.kind === "rotina" || k.kind === "manutencao") && k.points > 0 ? k.points : e.todo && e.todo.points > 0 ? e.todo.points : 0) : 0;
    const pts = full && part ? partLeft({ points: full, part }) : full;
    const left = !done && part ? `falta ${Math.round((1 - part.done) * 100)}%` : "";
    // it repeats: by the calendar (rrule), or a routine that comes back N days after done / maintenance every N
    // (one event that moves forward when done: no rrule, but it repeats all the same)
    const rep = e.rrule ? rruleLabel(e.rrule) : k && k.kind === "rotina" && k.after ? `Volta ${everyLabel(k.after)} depois de feita` : k && k.kind === "manutencao" && k.every ? `A cada ${everyLabel(k.every)}` : "";
    const iniciais = !!(mk && mk.quick);
    const row = html`<button ?data-resultado=${!iniciais} class="ev-row ${past ? "past" : ""} ${live ? "live" : ""} ${done ? "done" : ""}" style=${colorVars(this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}>
      <span class="ev-time">${time}${this._evMark(e, done, part, missed)}</span>
      <span class="ev-bar"></span>
      <span class="ev-main"><span class="ev-title">${e.todo ? html`<span class="kind-ic">${icon("list-checks")}</span>` : this._kindIcon(e)}${e.summary}</span>${sub || pts || calName || left || tempo ? html`<span class="ev-sub">${[tempo, pts ? html`<span class="pts-inline">+${pts}</span>` : "", left, sub, calName ? html`<span class="ev-cal">${calName}</span>` : ""].filter((x) => x !== "").map((x, i) => (i ? html` · ${x}` : x))}</span>` : nothing}</span>
      ${rep && !iniciais ? html`<span class="ev-rep" title=${rep}>${icon("repeat")}</span>` : nothing}
    </button>`;
    return iniciais ? html`<div class="ev-line" data-resultado>${row}${this._renderQuickWho(e.summary, mk.pts, (p) => mk.mark(p))}</div>` : row;
  }

  /**
   * The mark of a line of the calendar, under its time (Manhã, Qualquer hora, 18:00; 1.92.1), the same circle as
   * Agora's (1.92.0): done, green with the ✓
   * (a task of the ResolvIA, the square); skipped, the yellow skip; a routine done in part, or the rest of it still to
   * do, the circle filled as much as was done; a dose of a day that is over, not taken, the X.
   */
  _evMark(e, done, part, missed) {
    const sq = e.todo ? "sq" : "";
    const pf = done && done.part ? (part && part.done) || done.part.frac : !done && part ? part.done : null;
    if (pf != null) {
      const pct = Math.round(pf * 100);
      const label = done ? `Feita em parte (${pct}%)` : `Feita em parte: falta ${100 - pct}%`;
      return html`<span class="ev-done part" style="--f:${pct}%" title=${label} aria-label=${label}></span>`;
    }
    if (done) {
      const skip = done.skipped ? (e.kind && e.kind.kind === "remedio" ? "Pulado" : "Pulada") : "";
      return html`<span class="ev-done ${sq} ${done.skipped ? "skipped" : ""}" title=${skip || "Feito"} aria-label=${skip || "Feito"}>${icon(done.skipped ? "skip-forward" : "check")}</span>`;
    }
    return missed ? html`<span class="ev-done missed" title="Não tomado" aria-label="Não tomado">${icon("x")}</span>` : nothing;
  }

  // ---------- Agora

  _renderNow() {
    const now = new Date(this._now);
    const today = startOfDay(now);
    // Doses, chores, bills and maintenance have their own panels: the agenda shows appointments.
    // Agora is today: the days ahead are in the Calendário
    const events = this._events(addDays(today, -1), addDays(today, 2)).filter((e) => !e.kind && !e.todo);
    const loading = this._store.loading(addDays(today, -1), addDays(today, 2));
    const lateMeds = this._ix().meds.filter((m) => m.state === "atrasado");
    const todays = eventsOfDay(events, today);
    // Very long timed events (a 15-hour giveaway…) read like all-day ones: chips, not "Agora".
    const long = (e) => e.end - e.start >= 12 * 3600000;
    // the all-day ones marked Feito leave Agora (the Calendário has them, done)
    const allDay = todays.filter((e) => (e.allDay || long(e)) && !this._checkOf(e));
    const timed = todays.filter((e) => !e.allDay && !long(e));
    // one already marked Feito is not "Agora" or "A seguir" any more
    const current = timed.filter((e) => e.start <= now && e.end > now && !this._checkOf(e)).sort((a, b) => b.start - a.start);
    // A seguir: only what is still ahead today (tomorrow's are in the Calendário)
    const tomorrow = addDays(today, 1);
    const upcoming = events.filter((e) => !e.allDay && e.start > now && e.start < tomorrow && !long(e) && !this._checkOf(e)).sort((a, b) => a.start - b.start);
    const next = upcoming[0];
    // 1.93.0: every appointment that starts at the same time as the next one, from all the calendars
    const nexts = atSameStart(upcoming);
    const cals = this._visible();
    if (!this._cals().length) return this._renderNoCalendars();
    // 1.224.0 (o começo igual nos 8 apps): a casa nova, só com o «Vamos começar»
    if (this._casaNova(today)) {
      return html`<section class="page">${this._renderHead("Agora", { text: cap(dateLong(now)) }, nothing, false, false)}${comeco("Cadastre a primeira rotina da casa ou o primeiro evento.", [
        ["plus", "Nova rotina", () => this._openKindForm({ kind: "rotina" }), "nova"],
        ["calendar-plus", "Novo evento", () => this._openForm({ date: today })],
        ...(this._administra() ? [["upload", "Importar backup", () => this._go("/config/dados")]] : []),
      ])}</section>`;
    }
    // the ones marked Feito don't count: "1 evento hoje" is what is still to do
    // 1.228.0: nem o que sai no OdisseIA (aparece no dia todo, para ver)
    const openToday = todays.filter((e) => !this._checkOf(e) && !e.odisseia);
    const openTimed = timed.filter((e) => !this._checkOf(e));
    const left = openTimed.filter((e) => e.end > now).length;
    const dayText = this._awayNow() ? "de férias" : !todays.some((e) => !e.odisseia) ? "nada hoje" : !openToday.length ? "tudo feito hoje" : `${plural(openToday.length, "evento", "eventos")} hoje${left && left < openTimed.length ? ` · ${left} pela frente` : ""}`;
    const status = lateMeds.length
      ? { text: `${cap(dateLong(now))} · ${lateMeds.length === 1 ? `${lateMeds[0].summary} atrasado` : `${lateMeds.length} remédios atrasados`}`, tone: "late" }
      : { text: `${cap(dateLong(now))} · ${dayText}` };
    let hero;
    let heroEv = null;
    if (current.length) {
      heroEv = current[0];
      const e = current[0];
      const cal = this._cal(e.cal);
      hero = this._ticket(e, {
        label: "Agora",
        pill: `termina ${untilLabel(e.end - now)}`,
        when: html`<b>${hm(e.start)}</b> – <b>${hm(e.end)}</b> · ${durationLabel(e.end - e.start)}${this._renderTempo(e, " · ")}`,
        stub: next ? html`<span class="tk-next">Depois <b>${hm(next.start)}</b> ${nexts.map((x) => x.summary).join(", ")}</span>` : html`<span class="dot"></span><span>${[cal && this._calLabel(cal), e.location].filter(Boolean).join(" · ")}</span>`,
        now,
        live: true,
      });
    } else if (nexts.length > 1) {
      heroEv = next;
      hero = this._ticketMany(nexts, { label: "A seguir", pill: untilLabel(next.start - now), now });
    } else if (next) {
      heroEv = next;
      const cal = this._cal(next.cal);
      hero = this._ticket(next, {
        label: "A seguir",
        pill: untilLabel(next.start - now),
        when: html`<b>${hm(next.start)}</b> – ${hm(next.end)} · hoje${this._renderTempo(next, " · ")}`,
        stub: html`<span class="dot"></span><span>${[cal && this._calLabel(cal), next.location].filter(Boolean).join(" · ")}</span>`,
        now,
      });
    }
    // the only appointment of today is already the "Agora"/"A seguir" card: no second copy below it;
    // and nothing more today (all past or done): no Hoje card (the Calendário has the day)
    const sameAsHero = (heroEv && timed.length === 1 && timed[0] === heroEv) || !timed.some((e) => e.end > now && !this._checkOf(e));
    const shownAllDay = this._showAllDay || allDay.length <= 3 ? allDay : allDay.slice(0, 2);
    const nowLine = html`<div class="now-line"><span>${hm(now)}</span></div>`;
    let lineDone = false;
    // All of today's doses taken: the card leaves Agora (the calendar has them, done). It stays put
    // right after the last Tomei here, until you leave Agora, so it doesn't vanish from under the finger.
    const meds = this._ix().meds || [];
    const medsDone = meds.length > 0 && meds.every((m) => m.taken) && !this._medsHold && !this._acabando().length;
    const hidden = !cals.length ? html`<div class="hint-card">${icon("eye-off")}<span>Todos os calendários estão ocultos.</span><button class="text-btn" @click=${() => this._go("/mais/calendarios")}>${icon("eye")}Mostrar</button></div>` : nothing;
    const medsPart = html`${medsDone ? nothing : this._renderMedsPanel()} ${this._renderBillsPanel()}`;
    // the all-day ones (a hotel stay, a birthday) live in the Hoje card, under its title, with when they end
    const untilOf = (e) => {
      const last = addDays(new Date(e.end), e.allDay ? -1 : 0);
      return e.end - e.start > 86400000 && dayDiff(last, today) >= 1 ? ` · até ${dateShort(last, now)}` : "";
    };
    const allDayPart = allDay.length
      ? html`<div class="allday" aria-label="O dia todo">
          ${shownAllDay.map((e) => html`<button class="ad-chip" style=${colorVars(this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}><span class="dot"></span><span>${e.summary}<small>${untilOf(e)}</small></span></button>`)}
          ${allDay.length > shownAllDay.length ? html`<button class="ad-chip more" @click=${() => ((this._showAllDay = true), this.requestUpdate())}>${icon("chevron-down")}<span>+${allDay.length - shownAllDay.length} o dia todo</span></button>` : nothing}
        </div>`
      : nothing;
    // the Hoje card: not when the only appointment is the one of Agora or A seguir, nor with nothing more today
    const dayShown = !(sameAsHero && !allDay.length);
    // for Ordem dos cartões: which of the two have something now
    this._nowShown = { now: !!hero, day: dayShown };
    const dayPart = html`${!dayShown
        ? nothing
        : html`<div class="panel agenda">
        ${this._panelHead("calendar-days", "accent", `Hoje · ${dateShort(now, now)}`)}
        ${allDayPart}
        ${sameAsHero
          ? hero
            ? nothing
            : html`<p class="empty-line">${loading ? "Carregando…" : timed.length ? "Nada mais com horário hoje." : "Nenhum horário marcado hoje."}</p>`
          : html`${timed.length
              ? timed.map((e) => {
                  const line = !lineDone && e.start > now ? ((lineDone = true), nowLine) : nothing;
                  return html`${line}${this._renderRow(e, today)}`;
                })
              : html`<p class="empty-line">${loading ? "Carregando…" : "Nenhum horário marcado hoje."}</p>`}
            ${timed.length && !lineDone && timed[timed.length - 1].end <= now ? nowLine : nothing}`}
        <button class="add-line" @click=${() => this._openForm({ date: today })}>${icon("plus")}Evento hoje</button>
      </div>`}`;
    // the cards in the order of the person (Ordem dos cartões, at the end of Agora)
    const parts = {
      away: this._renderAwayBanner(),
      // 1.147.0 (o InventarIA: "opção para abrir e retrair tudo aqui"; o PADROES.md, nos cartões do Agora já com um): o Abrir
      // tudo e o Fechar tudo dos cartões que fecham, na linha da busca, à direita do Procurar
      search: html`<div class="busca-linha now-busca">${this._renderNowSearch()}<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div> ${hidden}`,
      meds: medsDone ? nothing : this._renderMedsPanel(),
      bills: this._renderBillsPanel(),
      // Tela cheia: without the Avisos do GerencIA (1.88.0)
      gavisos: this._fullOn() ? nothing : this._renderGerenciaAvisos(),
      now: hero || nothing,
      day: dayShown ? dayPart : nothing,
      diarista: this._renderDiarista(),
      noite: this._renderNoite(),
      memoria: this._renderMemoriaPanel(),
      home: this._renderHomePanel(),
      todos: this._renderTodosPanel(),
    };
    // 1.199.3: sem os cartões que a pessoa escondeu na Ordem dos cartões (a chave Mostrar)
    const escondidos = this._nowHidden();
    const order = this._nowOrder().filter((id) => !escondidos.has(id));
    const pick = (ids) => order.filter((id) => ids.includes(id)).map((id) => parts[id]);
    const tem = (x) => x != null && x !== nothing && x !== "";
    // 1.230.0 (como no ResolvIA): escondeu todos os que apareceriam agora (a Busca não conta): a frase no lugar deles
    const cheio = (id) => id !== "search" && tem(parts[id]);
    const vazio = !order.some(cheio) && [...escondidos].some(cheio) ? semCartoes() : nothing;
    const orderBtn = html`<button class="add-line now-order" @click=${() => this._openSheet("nowcards")}>${icon("sliders-horizontal")}Ordem dos cartões</button>`;
    // Tela cheia (1.88.0) with a sheet of the MemorIA now: the sheet, whole and big, on one side (on the phone, first),
    // and the other cards on the other, in the order of the person
    const memoFull = this._fullOn() ? this._renderMemoriaPanel(true) : nothing;
    // 1.145.0: for the CorrerIA (_fixosTem). 1.146.1: _folhaTem, never _memoTem, the method of memoria-card.js (written
    // over, the next render broke in _renderMemoBtn and the app stayed in «Abrindo a agenda…")
    this._folhaTem = memoFull !== nothing;
    // Tela cheia (1.90.0): the placar, at the top of the side of the cards (Mais › Recompensas › Na tela cheia da Agora)
    // (1.180.0: fora do CorrerIA, embaixo do Depois; 1.183.3: o completo, com o duelo, como na Agora;
    // os nove blocos do CorrerIA ficam com o compacto deles, no painel.js)
    const placar = this._renderPlacarNow();
    // 1.94.0: the Tela cheia is the panel of the house (painel.js): A seguir and Depois, Tarefas do dia and the placar,
    // the sheet of the MemorIA
    if (this._fullOn()) return this._renderPainel({ head: this._renderHead("Hoje", status), events, memo: memoFull, top: html`${this._renderTempoAvisos()}${parts.away}`, placar });
    // Computador, like the InventarIA: the day on the left (next appointment, Hoje, tasks), doses, bills
    // and the house on the right, each column in the order of the person. Phone: one column, in that order.
    if (this._desk) {
      // 1.153.0 (o dono, com o print das férias, só com os Remédios de hoje na coluna da direita: "se a unica coisa
      // disponivel é os remédios de hoje, coloca em 2 colunas dai, igual fizemos em outros apps"): uma coluna vazia sai, e
      // a outra fica na largura toda (.now-grade.solo), com as doses em duas colunas
      // 1.155.0 (o dono: "rotinas deixa em duas colunas, faz os cards se organizarem, igual fizemos na parte das rondas, no
      // correria"; "veja como os cards estão feios e mal distribuidos"): os cartões numa grade só, na ordem da pessoa, em
      // mosaico (_mosaico): cada um entra na coluna mais curta; a Rotina da casa na largura toda, com as rotinas em duas
      // colunas. Um cartão só: na largura toda (.solo), com a lista em duas colunas.
      // 1.182.0 (o dono: "no agora do cronologia faltou a parte de resumos e um card bonitinho algo para ficar
      // aparecendo, igual o resolvia, inventaria"): a folhinha e o Resumo; 1.221.0: no alto da grade dos cartões
      // (filaDoAgora), com o Procurar numa linha só dele em cima
      const { fila, solo } = filaDoAgora(order.filter((id) => id !== "away" && id !== "search" && tem(parts[id])));
      return html`<section class="page now-page">
        ${this._renderHead("Agora", status, nothing, false, false)}
        ${this._renderDeAntes()}
        ${this._renderTempoAvisos()}
        ${pick(["away", "search"])}
        <div class="now-grade ${solo ? "solo" : ""}">${this._renderNowHero(now)}${this._renderNowResumo(now, { current: current[0] || null, next: next || null })}${fila.map((id) => parts[id])}</div>
        ${vazio}
        ${orderBtn}
      </section>`;
    }
    return html`<section class="page">
      ${this._renderHead("Agora", status, nothing, false, false)}
      ${this._renderDeAntes()}
      ${this._renderTempoAvisos()}
      ${this._renderNowHero(now)}
      ${placar}
      ${order.map((id) => parts[id])}
      ${vazio}
      ${orderBtn}
    </section>`;
  }

  // ------------------------------------------------------------ Agora › Ordem dos cartões (1.69.0)
  // Each person their own order (app.now_order, by the person of the user; a device without one: ""). Every card is in
  // the list, also the ones with nothing now or with the integration off: the order holds when they come back.
  _nowKey() {
    return (this._user && (this._user.person || this._user.name)) || "";
  }
  _nowOrder() {
    return nowOrder((this._app("now_order", null) || {})[this._nowKey()]);
  }
  // 1.199.3 (o dono, no ResolvIA: «No resolvia também opção de inativar um card»; a família igual): os cartões que a pessoa
  // escondeu (app.now_hidden, como o now_order: {pessoa ou "": [ids]}). Saem da Agora e ficam na Ordem dos cartões com a
  // chave Mostrar desligada.
  _nowHidden() {
    const ids = (this._app("now_hidden", null) || {})[this._nowKey()];
    return new Set(Array.isArray(ids) ? ids.filter((id) => NOW_CARDS.includes(id)) : []);
  }
  _showNowCard(id, on) {
    const h = [...this._nowHidden()].filter((x) => x !== id);
    if (!on) h.push(id);
    const all = { ...(this._app("now_hidden", null) || {}) };
    if (h.length) all[this._nowKey()] = h;
    else delete all[this._nowKey()];
    this._saveAppPrefs({ now_hidden: Object.keys(all).length ? all : null });
  }
  _saveNowOrder(ids) {
    const all = { ...(this._app("now_order", null) || {}) };
    if (ids && ids.join() !== NOW_CARDS.join()) all[this._nowKey()] = ids;
    else delete all[this._nowKey()];
    this._saveAppPrefs({ now_order: Object.keys(all).length ? all : null });
  }
  _moveNowCard(id, by) {
    const ids = this._nowOrder();
    const i = ids.indexOf(id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    this._saveNowOrder(ids);
  }
  /** 1.139.0: a card dropped where another one was (dragging): it goes to that place. */
  _dropNowCard(id, to) {
    const ids = this._nowOrder();
    const i = ids.indexOf(id);
    const j = ids.indexOf(to);
    if (i < 0 || j < 0 || i === j) return;
    ids.splice(i, 1);
    ids.splice(j, 0, id);
    this._saveNowOrder(ids);
  }
  /** 1.139.0 (o dono: "essa opção de subir e descer é muito ruim, nossos apps tem o padrão de arrastar e soltar para que eu
   *  possa rapidamente trocar as ordens, substituir em todos os apps"): Ordem dos cartões pela alça, como os itens de uma lista
   *  do ResolvIA (o _dragStart); o ponteiro vale no dedo e no mouse. 1.230.0 (como no ResolvIA 2.185.0): perto do título ou do
   *  pé, que ficam presos, a janela rola sozinha, para a última linha chegar ao alto num gesto só. */
  _cardDragStart(ev, soltar = (id, to) => this._dropNowCard(id, to)) {
    if (ev.button > 0) return;
    ev.preventDefault();
    const handle = ev.currentTarget;
    const row = handle.closest(".nc-row");
    const rows = [...row.parentElement.querySelectorAll(":scope > .nc-row")];
    const index = rows.indexOf(row);
    if (index < 0 || rows.length < 2) return;
    const sheet = row.closest(".sheet");
    const [head, foot] = [".sheet-head", ".sheet-actions"].map((q) => sheet.querySelector(`:scope > ${q}`));
    const from = sheet.scrollTop;
    const max = sheet.scrollHeight - sheet.clientHeight; // medido antes: a linha que passa do pé faria a janela crescer
    const rects = rows.map((r) => r.getBoundingClientRect());
    const mids = rects.map((r) => r.top + r.height / 2);
    const st = { y: ev.clientY, lastY: ev.clientY, target: index, raf: 0 };
    try {
      handle.setPointerCapture(ev.pointerId);
    } catch (e) {
      /* sem captura */
    }
    row.classList.add("dragging");
    rows.forEach((r, i) => i !== index && r.classList.add("shifting"));
    const layout = () => {
      const d = st.lastY - st.y + (sheet.scrollTop - from);
      row.style.transform = `translateY(${d}px)`;
      let t = 0;
      for (let i = 0; i < rows.length; i++) if (i !== index && mids[i] < mids[index] + d) t++;
      st.target = t;
      rows.forEach((r, i) => {
        if (i === index) return;
        const vai = index < t && i > index && i <= t ? -1 : t < index && i >= t && i < index ? 1 : 0;
        // o espaço é o da linha levada (era o do vizinho: um nome de duas linhas encostava no de baixo)
        r.style.transform = vai ? `translateY(${vai * rects[index].height}px)` : "";
      });
    };
    const autoScroll = () => {
      const box = sheet.getBoundingClientRect();
      const edge = 48; // meia linha das mais altas: rola quando ela encosta no título ou no pé
      const top = Math.max(box.top, head.getBoundingClientRect().bottom) + edge;
      const bottom = Math.min(box.bottom, foot.getBoundingClientRect().top) - edge;
      // só para o lado em que a linha foi: pegar a que já está na borda não rola nada
      const over = st.lastY < Math.min(st.y, top) ? st.lastY - top : st.lastY > Math.max(st.y, bottom) ? st.lastY - bottom : 0;
      const to = Math.max(0, Math.min(max, sheet.scrollTop + Math.sign(over) * Math.min(10, Math.ceil(Math.abs(over) / 6))));
      if (over && to !== sheet.scrollTop) {
        sheet.scrollTop = to;
        layout();
      }
      st.raf = requestAnimationFrame(autoScroll);
    };
    st.raf = requestAnimationFrame(autoScroll);
    const move = (e) => {
      st.lastY = e.clientY;
      layout();
    };
    const end = () => {
      cancelAnimationFrame(st.raf);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      rows.forEach((r) => {
        r.style.transform = "";
        r.classList.remove("dragging", "shifting");
      });
      if (st.target !== index) soltar(row.dataset.card, rows[st.target].dataset.card);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }
  _renderNowCardsSheet() {
    const ids = this._nowOrder();
    const off = (flag) => this._app(flag, false) !== true;
    const shown = this._nowShown || {};
    const meta = {
      away: ["plane", "Ninguém em casa", () => (this._renderAwayBanner() === nothing ? "Só com dias marcados" : "")],
      search: ["search", "Busca", () => ""],
      meds: ["pill", "Remédios de hoje", () => (this._renderMedsPanel() === nothing ? "Sem nada agora" : "")],
      bills: ["receipt", "Contas do GerencIA", () => (off("gerencia_on") ? "Integração desligada" : this._renderBillsPanel() === nothing ? "Sem nada agora" : "")],
      gavisos: ["triangle-alert", "Avisos do GerencIA", () => (off("gerencia_on") ? "Integração desligada" : this._renderGerenciaAvisos() === nothing ? "Sem nada agora" : "")],
      now: ["clock", "Agora ou a seguir", () => (shown.now === false ? "Sem nada agora" : "")],
      day: ["calendar-days", "Hoje", () => (shown.day === false ? "Nada mais hoje" : "")],
      diarista: ["spray-can", "Dia da diarista", () => (this._renderDiarista() === nothing ? "Só na véspera e no dia" : "")],
      noite: ["moon", "A noite", () => (off("sono_on") ? "Integração desligada" : this._renderNoite() === nothing ? "Sem nada agora" : "")],
      memoria: ["notebook-pen", "MemorIA", () => (off("memoria_on") ? "Integração desligada" : this._renderMemoriaPanel() === nothing ? "Sem nada agora" : "")],
      home: ["spray-can", "Rotina da casa", () => (this._renderHomePanel() === nothing ? "Sem nada agora" : "")],
      todos: ["list-checks", "Tarefas do ResolvIA", () => (off("resolvia_on") ? "Integração desligada" : this._renderTodosPanel() === nothing ? "Sem nada agora" : "")],
    };
    // 1.199.2: a mesma janela dos Gráficos (ordem-cartoes.js). 1.199.3: a chave Mostrar; o escondido fica apagado, sem a
    // frase de baixo (que é só dos ligados); o Voltar à ordem de sempre volta só a ordem
    const hidden = this._nowHidden();
    // 1.232.0: sem o Google Health no Home Assistant, A noite não entra na janela (e guarda o lugar dela na ordem)
    // 1.242.0: o da diarista também, só com a opção ligada
    const mostra = (id) => (id === "diarista" ? this._diaristaOpcoes().on : id !== "noite" || this._sonoOn() || !!this._sono().tem);
    return ordemJanela(this, icon, {
      note: "A ordem do Agora e quais cartões aparecem, só para você.",
      rows: ids.filter(mostra).map((id) => ({ id, ic: meta[id][0], name: meta[id][1], sub: hidden.has(id) ? "" : meta[id][2](), off: hidden.has(id) })),
      drop: (id, to) => this._dropNowCard(id, to),
      reset: ids.join() !== NOW_CARDS.join() ? () => this._saveNowOrder(null) : null,
      show: (id, on) => this._showNowCard(id, on),
    });
  }

  /** The box of Agora (like the InventarIA and the ResolvIA): the first letter opens the search with it. */
  _renderNowSearch() {
    return html`<form class="search-box home-search" role="search" @submit=${(e) => {
      e.preventDefault();
      this._toSearch(e.target.q.value.trim());
    }}>
      ${icon("search")}
      <input type="search" name="q" placeholder="Procurar" aria-label="Procurar nos eventos" autocomplete="off" enterkeyhint="search" @input=${(e) => {
        if (!e.target.value.trim()) return;
        const v = e.target.value;
        e.target.value = "";
        this._toSearch(v);
      }} />
      <kbd>/</kbd>
    </form>`;
  }

  /** Appointment card: a clock with the event on the dial, and a ticket stub. */
  _ticket(e, { label, pill, when, stub, now, live = false }) {
    return html`<button class="hero-ev ticket ${live ? "live" : ""}" style=${colorVars(this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(e, now, live)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${label}</span><span class="tk-pill">${icon("clock", "sm")}${pill}</span></span>
          <span class="hero-title">${e.summary}</span>
          <span class="tk-when">${when}</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-stub">${stub}</span>
    </button>`;
  }

  /**
   * 1.93.0: A seguir with more than one appointment at the same time (all the calendars): the time once, then each one
   * on its line (its color, until when, its calendar), each opening its own. The clock: the first one.
   */
  _ticketMany(list, { label, pill, now }) {
    const first = list[0];
    return html`<div class="hero-ev ticket many" role="group" aria-label="${label}: ${plural(list.length, "compromisso", "compromissos")} às ${hm(first.start)}" style=${colorVars(this._colorOfEvent(first), this._dark)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(first, now)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${label}</span><span class="tk-pill">${icon("clock", "sm")}${pill}</span></span>
          <span class="hero-title">${plural(list.length, "compromisso", "compromissos")}</span>
          <span class="tk-when"><b>${hm(first.start)}</b> · hoje</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-list">
        ${list.map((e) => {
          const cal = this._cal(e.cal);
          return html`<button class="tk-row" style=${colorVars(this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}>
            ${this._kindIcon(e)}<span class="tk-row-tx"><b>${e.summary}</b><small>${[`até ${hm(e.end)}`, this._tempoTexto(e), cal && this._calLabel(cal), e.location].filter(Boolean).join(" · ")}</small></span>${icon("chevron-right")}
          </button>`;
        })}
      </span>
    </div>`;
  }

  /**
   * A small analog clock: the event's span as an arc on the dial and the
   * hands at its start time (or at "now" while it is happening).
   */
  _clock(e, now, live = false) {
    const C = 40;
    const R = 34;
    const angle = (d) => (((d.getHours() % 12) * 60 + d.getMinutes()) / 720) * 2 * Math.PI;
    const pt = (a, r) => [C + r * Math.sin(a), C - r * Math.cos(a)];
    const arc = (a0, a1, r) => {
      let sweep = a1 - a0;
      while (sweep <= 0) sweep += 2 * Math.PI;
      sweep = Math.max(sweep, 0.42); // a 15-minute event still shows on the dial
      if (sweep >= 2 * Math.PI - 0.01) return `M ${C} ${C - r} A ${r} ${r} 0 1 1 ${C - 0.01} ${C - r}`;
      const [x0, y0] = pt(a0, r);
      const [x1, y1] = pt(a0 + sweep, r);
      return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * 2 * Math.PI;
      const [x0, y0] = pt(a, i % 3 ? 27 : 24);
      const [x1, y1] = pt(a, 29);
      return svgLine(x0, y0, x1, y1, i % 3 ? "tick" : "tick major");
    });
    let span = "";
    let done = "";
    let at = now;
    if (e) {
      const long = e.end - e.start >= 12 * 3600000;
      span = long ? arc(0, 2 * Math.PI, R) : arc(angle(e.start), angle(e.end), R);
      if (live && !long) done = arc(angle(e.start), angle(now), R);
      at = live ? now : e.start;
    }
    const hourA = angle(at);
    const minA = (at.getMinutes() / 60) * 2 * Math.PI;
    const [hx, hy] = pt(hourA, 15);
    const [mx, my] = pt(minA, 23);
    return html`<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle class="dial" cx="40" cy="40" r="30"></circle>
      ${ticks}
      ${span ? svgPath(span, live ? "span faint" : "span") : nothing}
      ${done ? svgPath(done, "span") : nothing}
      ${svgLine(C, C, hx, hy, "hand hour")}
      ${svgLine(C, C, mx, my, "hand min")}
      <circle class="pin" cx="40" cy="40" r="3"></circle>
    </svg>`;
  }

  /** Nada cadastrado e nenhum evento, do mês passado aos próximos dois: quem já usa o app num dia vazio não vê o começo. */
  _casaNova(hoje) {
    if (this._dadosNaoAbriu() || (this._ix().catalog || []).length) return false;
    const [de, ate] = [addDays(hoje, -30), addDays(hoje, 60)];
    return !this._events(de, ate).length && !this._store.loading(de, ate);
  }

  /**
   * 1.230.0 (CR-R46): app recém-instalado e os calendários já com rotinas dele (de_antes, do servidor: lib/home.js): o backup traz
   * de volta o resto. Some no Restaurar, no Agora não (para a casa toda) e quando alguém marca o primeiro Feito.
   */
  _renderDeAntes() {
    if (this._app("de_antes", null) !== "tinha" || !this._administra()) return nothing;
    return comeco("Os calendários já têm rotinas do app. Um backup traz de volta as marcações, os pontos e os ajustes.", [
      ["archive-restore", "Restaurar um backup", () => this._openBackups(), "primary"],
      ["x", "Agora não", () => this._saveAppPrefs({ de_antes: null })],
    ]);
  }

  _renderNoCalendars() {
    return html`<section class="page">
      ${this._renderHead("Agora", { text: "Nenhum calendário no Home Assistant", tone: "off" })}
      ${comeco("O CronologIA mostra os calendários do Home Assistant. Adicione o primeiro.")}
      ${this._renderAddCalendars()}
    </section>`;
  }

  // ---------- Calendário

  _renderCalendar() {
    const now = new Date(this._now);
    const cur = this._cursor;
    const mode = this._mode;
    const ws = this._app("week_start", 1);
    let title;
    let prev;
    let nextFn;
    if (mode === "mes" || mode === "lista") {
      title = `${cap(MONTHS[cur.getMonth()])}${cur.getFullYear() !== now.getFullYear() ? ` ${cur.getFullYear()}` : ""}`;
      prev = () => (this._cursor = mode === "lista" ? addDays(cur, -30) : addMonths(cur, -1));
      nextFn = () => (this._cursor = mode === "lista" ? addDays(cur, 30) : addMonths(cur, 1));
    } else if (mode === "semana" || mode === "3dias") {
      // 3 dias: the day on the cursor and the next two; the arrows walk 3 days
      const span = mode === "3dias" ? 3 : 7;
      const a = mode === "3dias" ? cur : startOfWeek(cur, ws);
      const b = addDays(a, span - 1);
      title = a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()].slice(0, 3)}` : `${a.getDate()} ${MONTHS[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MONTHS[b.getMonth()].slice(0, 3)}`;
      prev = () => (this._cursor = addDays(cur, -span));
      nextFn = () => (this._cursor = addDays(cur, span));
    } else {
      title = dayLabel(cur, now);
      prev = () => (this._cursor = addDays(cur, -1));
      nextFn = () => (this._cursor = addDays(cur, 1));
    }
    const modes = [
      ["mes", "Mês", "layout-grid"],
      ["semana", "Semana", "calendar-range"],
      ["3dias", "3 dias", "columns-3"],
      ["dia", "Dia", "calendar"],
      ["lista", "Lista", "list"],
    ];
    let body;
    if (mode === "semana") body = this._renderTimeGrid(startOfWeek(cur, ws), 7);
    else if (mode === "3dias") body = this._renderTimeGrid(cur, 3);
    else if (mode === "dia") body = this._renderTimeGrid(cur, 1);
    else if (mode === "lista") body = this._renderList();
    else body = this._renderMonth();
    const isToday = mode === "mes" ? cur.getMonth() === now.getMonth() && cur.getFullYear() === now.getFullYear() && sameDay(cur, now) : sameDay(cur, now);
    // 1.161.0 (o dono: "não tá mostrando titulo aqui de calendários"): o alto de toda tela (_renderHead) com o título
    // Calendário e o ícone; o mês (ou a semana, o dia) fica embaixo, menor, com as setas
    return html`<section class="page cal-page">
      ${this._renderHead("Calendário", null)}
      <div class="cal-top">
        <div class="cal-mes-box">
          <h2 class="cal-mes">${title}</h2>
        </div>
        <div class="cal-nav">
          ${/* 1.215.0 (o dono, com o print do Calendário: "o hoje pode ficar na linha de cima do mês ao lado dos botões de <>") */ ""}
          <button class="pick hoje-btn ${isToday ? "on" : ""}" @click=${() => {
            this._cursor = startOfDay(new Date());
            this._scrollWeek = true;
          }}>${icon("sun")}<span>Hoje</span></button>
          <button class="icon-btn" aria-label="Anterior" @click=${() => {
            prev();
            this._scrollWeek = true;
          }}>${icon("chevron-left")}</button>
          <button class="icon-btn" aria-label="Próximo" @click=${() => {
            nextFn();
            this._scrollWeek = true;
          }}>${icon("chevron-right")}</button>
        </div>
      </div>
      <div class="cal-tools">
        <div class="seg compact cal-modo" role="tablist" aria-label="Modo">
          ${modes.map(([k, label, ic]) => html`<button class=${mode === k ? "on" : ""} role="tab" aria-selected=${mode === k ? "true" : "false"} @click=${() => this._setMode(k)}>${icon(ic)}<span>${label}</span></button>`)}
        </div>
      </div>
      ${body}
    </section>`;
  }

  _renderMonth() {
    const now = new Date(this._now);
    const cur = this._cursor;
    const ws = this._app("week_start", 1);
    const first = new Date(cur.getFullYear(), cur.getMonth(), 1);
    const gridStart = startOfWeek(first, ws);
    const gridEnd = addDays(gridStart, 42);
    const events = this._events(gridStart, gridEnd);
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = addDays(gridStart, i);
      const list = eventsOfDay(events, d);
      cells.push({ d, list });
    }
    const weeks = cells[35].d.getMonth() !== cur.getMonth() ? 5 : 6;
    // 1.159.0 (o dono: "a opção procurar também deve aparecer quando eu pesquiso por mês, não só por dia"): o Procurar
    // em cima da lista do dia escolhido (o título, o local, quem faz e a lista do ResolvIA)
    const dayAll = eventsOfDay(events, cur);
    const dayEvents = dayAll.filter((e) => this._casa("mesdia", e.summary, e.location || "", this._quemDe(e), (e.todo && e.todo.listName) || ""));
    const touch = { x: 0, y: 0 };
    return html`
      <div class="month" @touchstart=${(e) => ((touch.x = e.touches[0].clientX), (touch.y = e.touches[0].clientY))} @touchend=${(e) => {
        const dx = e.changedTouches[0].clientX - touch.x;
        const dy = e.changedTouches[0].clientY - touch.y;
        if (Math.abs(dx) > 60 && Math.abs(dy) < 50) this._cursor = addMonths(cur, dx < 0 ? 1 : -1);
      }}>
        <div class="wd">${[0, 1, 2, 3, 4, 5, 6].map((i) => html`<span>${WEEKDAYS_SHORT[(i + ws) % 7].slice(0, 1).toUpperCase()}</span>`)}</div>
        <div class="cells">
          ${cells.slice(0, weeks * 7).map(({ d, list }) => {
            const out = d.getMonth() !== cur.getMonth();
            const colors = [...new Set(list.map((e) => this._colorOfEvent(e).fill))].slice(0, 4);
            const st = this._dayState(list, d, now);
            const fer = feriado(d);
            return html`<button class="cell ${out ? "out" : ""} ${sameDay(d, now) ? "today" : ""} ${sameDay(d, cur) ? "sel" : ""} ${this._awayDay(d) ? "away" : ""} ${fer ? "fer" : ""} ${st}" title=${fer || nothing} @click=${() => (this._cursor = d)} aria-label="${dayLabel(d, now)}${fer ? `, feriado: ${fer}` : ""}${this._awayDay(d) ? " (férias)" : ""}: ${plural(list.length, "evento", "eventos")}${st === "all-done" ? ", tudo feito" : st === "left" ? ", algo ficou para trás" : ""}">
              <span class="num">${d.getDate()}</span>
              <span class="dots">${colors.map((c) => html`<i style="background:${c}"></i>`)}${list.length > 4 ? html`<b>+</b>` : nothing}</span>
            </button>`;
          })}
        </div>
      </div>
      ${'' /* 1.161.0 (o dono: "procurar deve estar acima do hoje, igual o modo lista"): fora do cartão do dia, em cima dele */}
      ${dayAll.length ? html`<div class="day-busca">${this._buscaCampo("mesdia", "Procurar neste dia", !dayEvents.length)}</div>` : nothing}
      <div class="panel agenda day-panel">
        <div class="day-title ${sameDay(cur, now) ? "today" : ""}">
          <span class="dh-cal" aria-hidden="true"><small>${WEEKDAYS_SHORT[cur.getDay()].slice(0, 3)}</small><b>${cur.getDate()}</b></span>
          <span class="dt-label">${dayLabel(cur, now)}</span>
          <button class="text-btn" @click=${() => this._openForm({ date: cur })}>${icon("plus")}Evento</button>
        </div>
        ${this._feriadoLinha(cur)}
        ${dayEvents.length ? html`<div class="mes-linhas" data-resultados>${this._renderDayRows(dayEvents, cur, { grupos: true })}</div>` : dayAll.length ? nothing : html`<p class="empty-line">${this._store.loading(gridStart, gridEnd) ? "Carregando…" : "Nada marcado."}</p>`}
      </div>
    `;
  }

  /** Week (7 columns) or day (1 column) with the hours of the day. */
  _renderTimeGrid(start, n) {
    const now = new Date(this._now);
    const days = Array.from({ length: n }, (_, i) => addDays(start, i));
    const events = this._events(days[0], addDays(days[n - 1], 1));
    const hours = Array.from({ length: 24 }, (_, h) => h);
    const ws = this._app("week_start", 1);
    // Very long timed events (a 15-hour giveaway…) would cover the whole column: they go up with the all-day ones.
    // "Dia todo" is only for real events: routines, tasks, maintenance and bills without a time
    // become a counter per day ("Qualquer hora", 3/46), and the list opens from it.
    const anyTime = (e) => e.allDay && !this._realEvent(e);
    const banner = (e) => !anyTime(e) && (e.allDay || e.end - e.start >= 12 * 3600000);
    const allDayRows = days.map((d) => eventsOfDay(events, d).filter(banner));
    const maxAllDay = Math.max(0, ...allDayRows.map((r) => r.length));
    const anyRows = days.map((d) => eventsOfDay(events, d).filter(anyTime));
    // done (a dose taken, a routine or task marked): green, like the ✓ of the lists
    const okColor = { fill: this._dark ? "#4fd18f" : "#1f9d63", ink: "#167547" }; // (o --rv-ok e o --rv-ok-ink do cal-styles)
    const counter = (d, list) => {
      const done = list.filter((e) => this._rowDone(e)).length;
      return { done, total: list.length, all: done === list.length };
    };
    // the days on top in green or red, as in the Mês (Dia: the whole week of the strip)
    const stripDays = n > 1 ? days : Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(this._cursor, ws), i));
    const stripEvents = n > 1 ? events : this._events(stripDays[0], addDays(stripDays[6], 1));
    const wsDay = (d) => {
      const st = this._dayState(eventsOfDay(stripEvents, d), d, now);
      const fer = feriado(d);
      return html`<button class="ws-day ${sameDay(d, now) ? "today" : ""} ${sameDay(d, this._cursor) ? "sel" : ""} ${fer ? "fer" : ""} ${st}" title=${fer || nothing} @click=${() => (this._cursor = d)} aria-label="${dayLabel(d, now)}${fer ? `, feriado: ${fer}` : ""}${st === "all-done" ? ", tudo feito" : st === "left" ? ", algo ficou para trás" : ""}">
        <span>${WEEKDAYS_SHORT[d.getDay()]}</span><b>${d.getDate()}</b>
      </button>`;
    };
    return html`
      ${n > 1 ? html`<div class="week-strip" style="--n:${n}">${stripDays.map(wsDay)}</div>` : html`<div class="week-strip day-strip">${stripDays.map(wsDay)}</div>`}
      ${n > 1 ? this._feriadosLinha(days) : this._feriadoLinha(days[0])}
      ${anyRows.some((l) => l.length)
        ? n === 1
          ? (() => {
              const c = counter(days[0], anyRows[0]);
              return html`<button class="any-bar ${c.all ? "all" : ""}" @click=${() => this._openAnyDay(days[0])}>
                ${icon(c.all ? "circle-check" : "list-checks")}<span>Qualquer hora</span><b>${c.done}/${c.total}</b>${icon("chevron-right")}
              </button>`;
            })()
          : html`<div class="tgrid-any" style="--n:${n}">
              <span class="tg-label any-ic" title="Qualquer hora">${icon("list-checks")}</span>
              ${anyRows.map((list, i) => {
                if (!list.length) return html`<span></span>`;
                const c = counter(days[i], list);
                return html`<button class="tg-any ${c.all ? "all" : ""}" aria-label="Qualquer hora, ${dayLabel(days[i], now)}: ${c.done} de ${c.total} feitas" @click=${() => this._openAnyDay(days[i])}>${c.done}/${c.total}</button>`;
              })}
            </div>`
        : nothing}
      ${maxAllDay
        ? html`<div class="tgrid-allday" style="--n:${n}">
            <span class="tg-label">dia todo</span>
            ${allDayRows.map(
              (list) => html`<div class="tg-adcol">${list.slice(0, 3).map((e) => html`<button class="tg-ad ${this._checkOf(e) ? "done" : ""}" style=${colorVars(this._checkOf(e) ? okColor : this._colorOfEvent(e), this._dark)} @click=${() => this._openEvent(e)}>${e.summary}</button>`)}${list.length > 3 ? html`<span class="tg-admore">+${list.length - 3}</span>` : nothing}</div>`,
            )}
          </div>`
        : nothing}
      <div class="tgrid-scroll">
        <div class="tgrid ${n === 1 ? "one" : n === 3 ? "three" : "week"}" style="--n:${n};--hh:${HOUR_H}px">
          <div class="tg-hours">${hours.map((h) => html`<span style="top:${h * HOUR_H}px">${h ? `${String(h).padStart(2, "0")}h` : ""}</span>`)}</div>
          ${days.map((d) => {
            const items = layoutDay(eventsOfDay(events, d).filter((e) => !banner(e)), d);
            const isToday = sameDay(d, now);
            const nowTop = (now.getHours() + now.getMinutes() / 60) * HOUR_H;
            return html`<div class="tg-col ${isToday ? "today" : ""}" @click=${(ev) => {
              if (ev.target !== ev.currentTarget) return;
              const y = ev.offsetY;
              this._openForm({ date: d, hour: Math.max(0, Math.min(23, Math.floor(y / HOUR_H))) });
            }}>
              ${items.map(({ event: e, top, height, lane, lanes }) => {
                // at least half an hour tall (layoutDay already counts a short event as 30 minutes)
                const h = Math.max(height * HOUR_H - 2, HOUR_H / 2 - 2);
                // a medicine dose looks different from an event: pill icon, dashed border, stripes
                const med = !!(e.kind && e.kind.kind === "remedio");
                const done = !!this._checkOf(e);
                const cabe = linhasDoBloco(h);
                return html`<button class="tg-ev ${cabe.nome === 1 ? "uma" : ""} ${med ? "med" : ""} ${done ? "done" : ""}" title=${e.summary} style="${colorVars(done ? okColor : this._colorOfEvent(e), this._dark)}--ln:${cabe.nome};--ls:${cabe.so};top:${top * HOUR_H}px;height:${h}px;left:calc(${(lane / lanes) * 100}% + 1px);width:calc(${100 / lanes}% - 2px)" @click=${() => this._openEvent(e)}>
                  <b>${med ? icon(done ? "check" : "pill") : done ? "✓ " : ""}${e.summary}</b>${cabe.hora ? html`<small>${hm(e.start)}${n === 1 && e.location ? ` · ${e.location}` : ""}${n === 1 && med && e.kind.dose ? ` · ${e.kind.dose}` : ""}</small>` : nothing}
                </button>`;
              })}
              ${isToday ? html`<i class="tg-now" style="top:${nowTop}px"></i>` : nothing}
            </div>`;
          })}
        </div>
      </div>
    `;
  }

  _renderList() {
    const now = new Date(this._now);
    const q = this._query.trim();
    const needle = fold(q);
    let start;
    let end;
    if (needle) {
      // 1.159.0 (o dono: "ultimos 14 dias e próximos 90 dias")
      ({ start, end } = janelaBusca(now));
    } else {
      start = this._cursor;
      end = addDays(this._cursor, 30);
    }
    let events = this._events(start, end);
    if (needle) events = events.filter((e) => temTudo(`${e.summary} ${e.location} ${e.description}`, needle));
    const groups = new Map();
    const add = (d, e) => {
      const k = ymd(d);
      if (!groups.has(k)) groups.set(k, { d, list: [] });
      groups.get(k).list.push(e);
    };
    for (const e of events) {
      const first = startOfDay(e.start < start ? start : e.start);
      add(first, onDay(e, first));
      // several days (a hotel stay): on each day it covers, "Dia 2/6"…, each with its own Feito; in a search, once
      if (needle) continue;
      const lastDay = e.allDay ? addDays(startOfDay(new Date(e.end)), -1) : startOfDay(new Date(e.end - 1));
      for (let d = addDays(first, 1); d <= lastDay && d < end; d = addDays(d, 1)) add(d, onDay(e, d));
    }
    const byDay = [...groups.values()].sort((a, b) => a.d - b.d);
    const loading = this._store.loading(start, end);
    return html`
      <label class="search-box">
        ${icon("search")}
        <input type="search" data-q="buscar" placeholder="Procurar" .value=${this._query} @input=${(e) => (this._query = e.target.value)} enterkeyhint="search" aria-label="Procurar em todos os eventos" /><kbd aria-hidden="true">/</kbd>
        ${this._query ? html`<button class="icon-btn" @click=${() => (this._query = "")} aria-label="Limpar a busca">${icon("x")}</button>` : nothing}
      </label>
      ${needle ? html`<p class="page-sub" style="margin-top:0">${loading ? "Buscando…" : plural(events.length, "evento encontrado", "eventos encontrados")} · ${BUSCA_LISTA}</p>` : nothing}
      ${byDay.length
        ? html`<div class="panel agenda lista" data-resultados>
            ${byDay.map(({ d, list }) => html`<div class="ag-dia">${this._dayHead(d, list.length, () => this._openDay(d, "dia"))}${this._renderDayRows(list, d)}</div>`)}
          </div>`
        : needle
          ? loading
            ? nothing
            : this._buscaNada("", "", () => (this._query = ""))
          : html`<div class="panel"><div class="empty"><div class="em-icon">${icon("calendar-check")}</div><h3>${loading ? "Carregando…" : "Nada marcado"}</h3><p>Nenhum evento nos próximos 30 dias.</p></div></div>`}
    `;
  }

  // ---------- Agendas

  /** Mais › Calendários: every calendar (name, color, show/hide), where new events go, adding calendars. */
  _renderCalendarsTab(lado = nothing) {
    const todos = this._cals();
    // 1.155.0: o Procurar (o BuscaMixin), pelo nome, o nome de antes, o dono, a integração e o id
    const cals = todos.filter((c) => this._casa("cals", c.name, c.origName || "", this._donosCal().get(c.id) || "", c.group || "", c.id));
    // each group of calendars (an integration, like Google Agenda) in its card; its hidden ones last in it, folded under
    // Ocultos (1.85.0: inside the card of their group, no longer a card of their own)
    const groups = [];
    for (const c of cals) {
      let g = groups.find((x) => x.label === c.group);
      if (!g) groups.push((g = { label: c.group, list: [], off: [] }));
      (c.hidden ? g.off : g.list).push(c);
    }
    const errors = this._store ? this._store.errors() : new Map();
    const writable = this._writable();
    const def = this._defaultCal();
    const row = (c) => html`<div class="row cal-row ${c.hidden ? "off" : ""}" data-resultado style=${colorVars(c.color, this._dark)}>
      <button class="tile" @click=${() => this._openCalSheet(c)} aria-label="Personalizar ${c.name}">${icon(c.icon)}</button>
      <button class="grow" data-abre style="text-align:left" @click=${() => this._openCalSheet(c)}>
        <div class="label">${c.name}</div>
        <div class="hint">${[this._donosCal().get(c.id) ? `de ${this._donosCal().get(c.id)}` : "", c.device, errors.get(c.id) ? "não carregou" : c.unavailable ? "indisponível" : c.canCreate ? (c.canUpdate ? "cria e edita" : "cria eventos") : "só leitura"].filter(Boolean).join(" · ")}</div>
      </button>
      <span class="abre-sep" aria-hidden="true"></span><label class="switch"><input type="checkbox" switch role="switch" .checked=${live(!c.hidden)} @change=${(e) => this._saveCalPrefs(c.id, { hidden: e.target.checked ? null : true })} aria-label="Mostrar ${c.name}" /><span class="track"></span></label>
    </div>`;
    return html`
      ${todos.length ? this._buscaCampo("cals", "Procurar nos calendários", !cals.length, lado) : nothing}
      ${groups.map(
        (g) => html`<div class="panel" data-resultados>
          ${this._secHead("calendar-days", g.label)}
          ${repeat(g.list, (c) => c.id, row)}
          ${g.off.length ? html`<div class="cal-ocultos">${offFold(this, `cals:${g.label}`, "Ocultos", g.off.length, () => repeat(g.off, (c) => c.id, row))}</div>` : nothing}
        </div>`,
      )}
      <div class="panel" id="novos-eventos">
        ${this._secHead("calendar-plus", "Novos eventos")}
        ${writable.length
          ? html`<label class="field">
              <span class="flabel">Calendário padrão</span>
              <select class="select" @change=${(e) => this._saveAppPrefs({ default_calendar: e.target.value })}>
                ${writable.map((c) => html`<option value=${c.id} ?selected=${c.id === def}>${this._calLabel(c)}</option>`)}
              </select>
            </label>`
          : html`<div class="row"><div class="hint" style="white-space:normal">Nenhum calendário aceita eventos novos.</div></div>`}
      </div>
      ${this._renderAddCalendars()}
    `;
  }

  _renderAddCalendars() {
    const admin = this._isAdmin();
    const row = (ic, label, hint, run) => html`<button class="row" @click=${run}>
      <span class="tile" style=${colorVars(this._accent(), this._dark)}>${icon(ic)}</span>
      <span class="grow"><div class="label">${label}</div><div class="hint" style="white-space:normal">${hint}</div></span>
      ${icon("chevron-right")}
    </button>`;
    const add = (domain) => () => (admin ? this._openInHA(`/config/integrations/dashboard/add?domain=${domain}`) : this._showToast("Peça para um administrador do Home Assistant adicionar."));
    return html`<div class="panel">
      ${this._secHead("plus", "Adicionar calendários")}
      ${row("calendar-plus", "Calendário local", "Fica no próprio Home Assistant e aceita tudo: criar, editar, repetir.", add("local_calendar"))}
      ${row("calendar-days", "Google Agenda", "Integração oficial do Home Assistant. Atualiza a cada 15 minutos.", add("google"))}
      ${row("briefcase", "Outlook / Microsoft 365", "Pelo MS365 Calendar (HACS) ou por um link .ics. Toque para ver como.", () => this._openSheet("outlook", {}))}
      ${row("link", "Link .ics (calendário remoto)", "Qualquer agenda publicada por link. Só leitura, atualiza uma vez por dia.", add("remote_calendar"))}
      ${row("party-popper", "Feriados", "Feriados nacionais e do seu estado.", add("holiday"))}
    </div>`;
  }

  _openCalSheet(c) {
    this._openSheet("calendar", { id: c.id, name: c.colorId || c.name !== c.origName ? c.name : "", color: c.colorId, hidden: c.hidden, dono: this._donosCal().get(c.id) || "" });
  }

  async _saveCalSheet() {
    const f = this._form;
    const c = this._cal(f.id);
    if (!c) return;
    const name = (f.name || "").trim();
    if ((await this._saveCalPrefs(f.id, { name: name && name !== c.origName ? name : null, color: f.color || null, hidden: f.hidden ? true : null })) === false) return;
    // 1.154.0: De quem é o calendário: o `cal` da pessoa (o mesmo de Mais › Avisos › Pessoas e pets); quem era o dono
    // fica sem calendário (`cal: false`), senão continuaria dono pelo nome
    const antes = this._donosCal().get(f.id) || "";
    if (c.canCreate && foldText(f.dono || "") !== foldText(antes)) {
      const people = { ...(this._app("people", null) || {}) };
      const chave = (n) => Object.keys(people).find((k) => foldText(k) === foldText(n)) || n;
      if (antes) people[chave(antes)] = { ...(people[chave(antes)] || {}), cal: false };
      if (f.dono) people[chave(f.dono)] = { ...(people[chave(f.dono)] || {}), cal: f.id };
      if ((await this._saveAppPrefs({ people })) === false) return;
    }
    this._closeSheet();
    this._showToast("Calendário salvo");
  }

  // ---------- Mais

  /** Mais: a menu, like the InventarIA. Each row opens its own screen; Configurações is the last one. */
  _renderMenu() {
    return html`<section class="page more-menu">
      ${this._renderHead("Mais", null)}
      <ul class="panel menu-list" aria-label="Mais">
        ${MENU.filter(([k]) => (k !== "rotinas" || (this._scoreOn() && !this._desk)) && !((k === "graficos" || k === "relatorio") && this._desk)).map(
          ([k, path, title, ic, lead]) => html`<li>
            <button class="menu-row" data-k=${k} @click=${() => this._go(path)}>
              <span class="mais-ic" aria-hidden="true">${icon(ic)}</span><span class="mb"><b>${title}</b><span>${lead}</span></span>${icon("chevron-right")}
            </button>
          </li>`,
        )}
      </ul>
      ${this._renderFoot()}
    </section>`;
  }

  _relQuery() {
    const f = this._relFiltro || relFiltroInicial();
    const q = new URLSearchParams();
    q.set("periodo", f.periodo || "mes");
    if (f.periodo === "outro") {
      if (f.inicio) q.set("inicio", f.inicio);
      if (f.fim) q.set("fim", f.fim);
    }
    const acc = this._accent ? this._accent() : null;
    if (acc && acc.fill) q.set("cor", acc.fill);
    return q.toString();
  }

  async _loadGrafRel(kind, force = false) {
    if (!this.api || !this.api.reportData) return;
    const isGraf = kind === "graf";
    const q = new URLSearchParams();
    if (isGraf) {
      q.set("periodo", this._grafPeriodo || "30d");
      if (this._grafPeriodo === "outro") {
        q.set("inicio", this._grafInicio);
        q.set("fim", this._grafFim);
      }
      if (this._grafCal) q.set("cal", this._grafCal);
    }
    const qs = isGraf ? q.toString() : this._relQuery();
    const keyProp = isGraf ? "_grafKey" : "_relKey";
    const busyProp = isGraf ? "_grafBusy" : "_relBusy";
    const dataProp = isGraf ? "_grafData" : "_relData";
    const errProp = isGraf ? "_grafErr" : "_relErr";
    if (!force && this[keyProp] === qs && (this[busyProp] || (this[dataProp] && !this[errProp]))) return;
    this[keyProp] = qs;
    this[busyProp] = true;
    this[errProp] = "";
    this.requestUpdate();
    try {
      const res = await this.api.reportData(qs);
      if (this[keyProp] !== qs) return;
      this[dataProp] = res;
    } catch (e) {
      if (this[keyProp] !== qs) return;
      this[errProp] = naoVeio(e, "CronologIA"); // 1.220.0: com o Tentar de novo (antes, «Failed to fetch», e mais nada)
    } finally {
      if (this[keyProp] === qs) {
        this[busyProp] = false;
        this.requestUpdate();
      }
    }
  }

  _renderFoot() {
    // 1.134.0 (o dono: "Coloca a versão e objetivo e não coisas técnicas"): o nome, a versão e o que o app é (a linha do Sobre), só embaixo do Mais
    return html`<p class="foot"><b>Cronolog<span class="ia">IA</span></b><br />v${this._version} · Agenda da família, remédios, rotinas e placar.</p>`;
  }

  /**
   * A screen of Mais (/mais/calendarios, /mais/rotinas, /mais/recompensas, /mais/avisos, /mais/ferias, /mais/sobre) or
   * Configurações (/config, /config/dados, /config/aparencia, /config/opcoes), with "‹ Mais" at the top. The tabs of
   * Configurações replace the history entry, so Back goes to the menu.
   */
  _renderMore() {
    const v = this._view();
    if (v.tab === "menu") return this._renderMenu();
    const tab = v.tab;
    let body;
    let status = null;
    // 1.131.0 (o dono: "busca rápida de uma config, vale para todos os apps"; "direto num campo em cima"): com algo escrito
    // no campo, os cartões de todas as abas, um embaixo do outro, sem as abas (o _buscaConfig esconde os que não casam)
    const busca = v.config && this._buscando("config");
    const integracoes = () => html`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderOdisseiaPanel()} ${this._renderSonoPanel()} ${this._renderCorreriaPanel()} ${this._renderTempoPanel()} ${this._renderSairPanel()} ${this._renderAirLabsPanel()} ${this._renderAiPanel()} ${this._aiOn() && this.api.memoriaIa ? this._renderMemoriaIa() : nothing} ${this._aiOn() && this.api.voiceStatus ? this._renderVoicePanel() : nothing} ${this._aiOn() ? this._renderUsage() : nothing} ${this._renderSensorsPanel()}`;
    if (busca || (v.config && this._cfgTodas)) body = html`${integracoes()} ${this._renderDataPanel()} ${this._renderAppearance()} ${this._renderOptions()}`;
    else if (v.config) {
      if (tab === "integracoes") body = html`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderOdisseiaPanel()} ${this._renderSonoPanel()} ${this._renderCorreriaPanel()} ${this._renderTempoPanel()} ${this._renderSairPanel()} ${this._renderAirLabsPanel()} ${this._renderAiPanel()} ${this._aiOn() && this.api.memoriaIa ? this._renderMemoriaIa() : nothing} ${this._aiOn() && this.api.voiceStatus ? this._renderVoicePanel() : nothing} ${this._aiOn() ? this._renderUsage() : nothing} ${this._renderSensorsPanel()}`;
      else if (tab === "dados") body = this._renderDataPanel();
      else if (tab === "aparencia") body = this._renderAppearance();
      else body = this._renderOptions();
    } else if (tab === "rotinas") {
      body = this._renderCatalog();
      const n = this._catalogCount();
      status = { text: n ? `${plural(n, "cadastro", "cadastros")}` : "Nada cadastrado" };
    } else if (tab === "recompensas") body = this._renderRewardsMais(html`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`);
    else if (tab === "avisos") body = html`${this._renderAlertsPanel("pessoas")} ${this._renderAwayOptions("tela")}`;
    else if (tab === "sobre") body = aboutPage({ app: "CronologIA", version: this._version, novidades: this._novidades });
    else {
      // 1.155.0 (o dono: "e na aba calendários, criar campo de procurar"): o Procurar no alto, com o Abrir tudo ao lado
      body = this._renderCalendarsTab(html`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`);
      const cals = this._cals();
      const editable = cals.filter((c) => c.canCreate).length;
      status = { text: cals.length ? `${plural(cals.length, "calendário", "calendários")} · ${editable ? plural(editable, "com edição", "com edição") : "só leitura"}` : "Nenhum calendário" };
    }
    // 1.154.0 (o dono: "tela de férias, tela de avisos, tela de recompensas, opção de abrir e fechar tudo no padrão geral";
    // "aba calendários, opção de abrir e fechar tudo"): sem busca, no fim de uma linha fina; nas Rotinas, na linha da contagem
    const dobrar = tab === "sobre" || tab === "rotinas" || tab === "calendarios" || tab === "recompensas" ? nothing : html`<div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div>`;
    if (!v.config) return html`<section class="page more-page">${this._renderHead(moreTitle(v), status, nothing, true)} ${dobrar} ${body}</section>`;
    const go = (k) => {
      if (k === tab) return;
      this._haptic("light");
      this._go(pathOf({ name: "more", tab: k, config: true }), true);
    };
    return html`<section class="page more-page config-page">
      ${this._renderHead("Configurações", status, nothing, true)}
      ${this._buscaCampo("config", "Procurar", false, html`<button type="button" class="dobrar-tudo" data-cabecas=".panel > .fold-head" data-escopo=".page" data-todas hidden></button>`)}${this._buscaNada("config", "config-nada")}
      ${busca
        ? html`<div class="config-tudo cfg-pares">${body}</div>`
        : html`<div class="tabs-wrap"><div class="seg compact more-tabs" role="tablist" aria-label="Seções de Configurações" @scroll=${() => this._markTabs()}>
        ${CONFIG_TABS.map(([k, label, ic]) => html`<button class=${tab === k ? "on" : ""} role="tab" aria-selected=${tab === k ? "true" : "false"} @click=${() => go(k)}>${icon(ic)}<span>${label}</span></button>`)}
      </div><span class="tabs-fim esq" aria-hidden="true">${icon("chevron-left")}</span><span class="tabs-fim dir" aria-hidden="true">${icon("chevron-right")}</span></div>
      <div class="cfg-pares" role="tabpanel" aria-label=${CONFIG_TABS.find((t) => t[0] === tab)[1]}>${body}</div>`}
    </section>`;
  }

  /** 1.131.0: a busca nas Configurações esconde os cartões que não casam (e diz quando nenhum casou). */
  _buscaConfig() {
    const raiz = this.renderRoot && this.renderRoot.querySelector(".config-page .config-tudo");
    const nada = this.renderRoot && this.renderRoot.querySelector("#config-nada");
    // sem nada escrito não há a caixa dos resultados: a frase do que não achou sai junto
    const algum = !raiz || this._buscaCartoes(raiz, "config");
    // 1.222.0 (CR-T40): o cartão que tem a palavra no nome vem primeiro (no celular, a caixa vira coluna para a ordem valer)
    if (raiz && raiz.style) {
      const coluna = this._buscando("config") && !this._desk;
      raiz.style.display = coluna ? "flex" : "";
      raiz.style.flexDirection = coluna ? "column" : "";
    }
    for (const c of raiz && raiz.querySelectorAll ? raiz.querySelectorAll(".panel") : []) {
      const nome = c.querySelector("h2");
      c.style.order = this._buscando("config") && nome && temTudo(nome.textContent, this._busca.config) ? "-1" : "";
    }
    if (nada) nada.hidden = algum || !this._buscando("config");
  }

  _renderAppearance() {
    const daily = this._accentDaily();
    const accent = this._accent().id;
    return html`
      <div class="panel">
        ${this._secHead("contrast", "Tema", "Cada aparelho guarda a sua escolha.")}
        ${themePicker({ theme: this._theme, onTheme: (k) => this._setTheme(k), icon })}
      </div>
      <div class="panel">
        ${this._secHead("palette", "Cor do app", "Vale para todos os aparelhos.")}
        <div class="row switch-row daily-row">
          <div class="grow"><div class="label">Cor do dia</div><div class="hint">Muda a cor do app todo dia.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${daily} @change=${(e) => this._saveAppPrefs({ accent_daily: e.target.checked ? null : false })} aria-label="Cor do dia" /><span class="track"></span></label>
        </div>
        ${colorPicker({ palette: PALETTE, value: accent, onPick: (id) => this._saveAppPrefs({ accent: id, accent_daily: false }) })}
      </div>
    `;
  }

  /** Mais › Configurações › Opções: how the agenda works, for the whole house. */
  _renderOptions() {
    const ws = this._app("week_start", 1);
    const details = this._app("event_details", false) === true;
    return html`
      <div class="panel">
        ${this._secHead("calendar-plus", "Adicionar")}
        <div class="row switch-row">
          <div class="grow"><div class="label">Local e observações</div><div class="hint" style="white-space:normal">Mostra os campos Local e Observações ao adicionar um evento.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${details} @change=${(e) => this._saveAppPrefs({ event_details: e.target.checked ? true : null })} aria-label="Local e observações" /><span class="track"></span></label>
        </div>
      </div>
      ${'' /* 1.192.0 (a revisão das configurações, o dono: «Sim, todos»): ligado de início; desligado, nenhum pedido à
         BrasilAPI e nenhum feriado no Agora, no Calendário e no Pular feriados das rotinas */}
      <div class="panel">
        ${this._secHead("party-popper", "Feriados")}
        <div class="row switch-row">
          <div class="grow"><div class="label">Feriados</div><div class="hint" style="white-space:normal">Os feriados nacionais no Agora e no Calendário, e o Pular feriados das rotinas.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("feriados", true) !== false} @change=${(e) => this._saveAppPrefs({ feriados: e.target.checked ? null : false })} aria-label="Feriados" /><span class="track"></span></label>
        </div>
      </div>
      ${'' /* 1.193.0 (os Anexos): a receita e a bula são dados de saúde; só com isto vão ao Gemini Notebook */}
      <div class="panel">
        ${this._secHead("paperclip", "Anexos")}
        <div class="row switch-row">
          <div class="grow"><div class="label">Permitir mandar receitas ao Gemini Notebook</div><div class="hint" style="white-space:normal">Envia a receita e a bula dos remédios ao Gemini Notebook, pelo CorrerIA.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("notebook_receitas", false) === true} @change=${(e) => this._saveAppPrefs({ notebook_receitas: e.target.checked ? true : null })} aria-label="Permitir mandar receitas ao Gemini Notebook" /><span class="track"></span></label>
        </div>
      </div>
      <div class="panel">
        ${this._secHead("calendar-days", "Semana", "Vale para o calendário e o placar.")}
        <div class="seg week-seg" role="radiogroup" aria-label="Início da semana">
          ${[
            [0, "Domingo"],
            [1, "Segunda"],
          ].map(([k, label]) => html`<button class=${ws === k ? "on" : ""} role="radio" aria-checked=${ws === k ? "true" : "false"} @click=${() => this._saveAppPrefs({ week_start: k })}>${icon("calendar-days")}<span>${label}</span></button>`)}
        </div>
      </div>
      ${'' /* 1.155.0 (o dono, com o print do Placar: "essa parte do recompensas deve ir para as configurações"): o Placar
         (Usar recompensas e os ajustes) nas Opções; o Mais › Recompensas fica com os deméritos e o que vale pontos */}
      ${'' /* 1.162.0 (o dono: "a opção de avisar no celular deve ficar dentro de opções"): o aviso de remédio no celular */}
      ${this._renderAlertsPanel("aviso")}
      ${this._renderAgendaAvisos()}
      ${this._renderDiaristaOpcoes()}
      ${this._renderScoreSettings()}
      ${this._renderShortcut()}
    `;
  }

  /**
   * Opções › Atalho no celular: the path of the panel, for a pinned shortcut of the Home Assistant app (Android) that
   * opens the CronologIA straight from the home screen. Only inside Home Assistant (the path comes from the server).
   */
  _renderShortcut() {
    if (!this._atalho) return nothing;
    return html`<div class="panel shortcut">
      ${this._secHead("smartphone", "Atalho no celular", "Um ícone na tela inicial do celular que abre o CronologIA direto.")}
      <ol class="steps">
        <li>No app do Home Assistant: <b>Configurações › Aplicativo complementar › Gerenciar atalhos</b>.</li>
        <li>Em <b>Atalho fixado</b>, escolha o tipo <b>Painel</b> e cole o <b>Caminho</b> abaixo.</li>
      </ol>
      <label class="field">
        <span class="flabel">Caminho</span>
        <span class="copy-row"
          ><input type="text" id="cr-atalho" readonly .value=${this._atalho} @focus=${(e) => e.target.select()} /><button
            type="button"
            class="btn outline"
            @click=${() => this._copyShortcut()}
          >
            ${icon("copy")}Copiar
          </button></span
        >
      </label>
    </div>`;
  }

  /** Copiar of Atalho no celular: over http there is no clipboard, so the text stays selected for a long press. */
  async _copyShortcut() {
    const input = this.renderRoot.querySelector("#cr-atalho");
    try {
      await navigator.clipboard.writeText(input.value);
      this._showToast("Caminho copiado");
    } catch {
      input.focus();
      input.select();
      this._showToast("Toque e segure no texto para copiar");
    }
  }

  /**
   * Mais › Férias: from when to when the routines and the maintenance rest (the medicines go on). On its own
   * screen (head false) the title is already Férias: only the line about it.
   */
  _renderAwayOptions(head = true) {
    const a = this._away();
    const today = ymd(new Date(this._now));
    const set = (from, to) => this._saveAppPrefs({ away: { from, to: to < from ? from : to } });
    return html`<div class="panel" id="ferias">
      ${/* 1.215.0 (o dono: "Trocar de férias por ninguem em casa nas opções e dai sim dentro do ninguém em casa a opção de
         férias"): a chave é o Ninguém em casa; dentro dela, com as datas, a de férias */ ""}
      ${head === "tela" ? this._secHead("plane", "Dias fora") : head ? this._secHead("plane", "Ninguém em casa") : nothing}
      <div class="row switch-row">
        <div class="grow"><div class="label">Ninguém em casa</div><div class="hint">Pausa as rotinas, as tarefas e as manutenções nesses dias.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!a} @change=${(e) => this._saveAppPrefs({ away: e.target.checked ? { from: today, to: ymd(addDays(fromYmd(today), 4)) } : null })} aria-label="Ninguém em casa" /><span class="track"></span></label>
      </div>
      ${a
        ? html`<div class="sub-op"><div class="sub-box"><div class="away-dates">
            ${datePickField("De", a.from, (v) => v && set(v, a.to), { weekStart: this._app("week_start", 1), bid: "away-from" })}
            ${datePickField("Até", a.to, (v) => v && set(a.from, v), { min: a.from, weekStart: this._app("week_start", 1), bid: "away-to" })}
          </div>
          <span class="field-hint away-cal">${icon("calendar-x")}<span>As rotinas e as manutenções voltam em ${dateShort(addDays(fromYmd(a.to), 1), new Date(this._now))}. O Google Agenda também não avisa nesses dias.</span></span>
          <div class="row switch-row away-ferias">
            <div class="grow"><div class="label">De férias</div><div class="hint">No Agora, aparece «De férias» no lugar de «Ninguém em casa».</div></div>
            <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!a.ferias} @change=${(e) => this._saveAppPrefs({ away: { ...a, ferias: e.target.checked || undefined } })} aria-label="De férias" /><span class="track"></span></label>
          </div>
          ${this._renderVoosBox(a.from)}
        </div></div>`
        : this._voos && this._voos.voos && this._voos.voos.length
          ? html`<div class="sub-op"><div class="sub-box">${this._renderVoosBox(today)}</div></div>`
          : nothing}
    </div>`;
  }

  /** 1.209.0 (o dono: "no correria o adicionar do cronologia deve ter a opção de Dias fora"): a janela Dias fora, com as
   *  mesmas datas de Mais › Pessoas e férias (o away das preferências). Já com dias fora, abre com eles e o Tirar. */
  _openFora() {
    const a = this._away();
    const today = ymd(new Date(this._now));
    this._openSheet("fora", { from: a ? a.from : today, to: a ? a.to : ymd(addDays(fromYmd(today), 4)), tinha: !!a });
  }

  _renderForaSheet() {
    const f = this._form || {};
    const ws = this._app("week_start", 1);
    return html`${this._sheetHead("Dias fora", null, "plane")}
      <div class="away-dates">
        ${datePickField("De", f.from, (v) => this._foraDe(v), { weekStart: ws, bid: "fora-from" })}
        ${datePickField("Até", f.to, (v) => this._foraAte(v), { min: f.from, weekStart: ws, bid: "fora-to" })}
      </div>
      <span class="field-hint away-cal">${icon("calendar-x")}<span>As rotinas, as tarefas e as manutenções voltam em ${dateShort(addDays(fromYmd(f.to), 1), new Date(this._now))}.</span></span>
      <div class="sheet-actions">
        ${f.tinha ? html`<button class="btn outline" data-fora="tirar" @click=${() => this._saveFora(null)}>${icon("x")}Tirar os dias fora</button>` : nothing}
        <button class="btn primary" data-fora="salvar" @click=${() => this._saveFora({ from: f.from, to: f.to })}>${icon("check")}Salvar</button>
      </div>`;
  }

  /** O De: o Até nunca fica antes dele. */
  _foraDe(v) {
    const f = this._form || {};
    if (v) this._setForm({ from: v, to: f.to < v ? v : f.to });
  }

  /** O Até: nunca antes do De. */
  _foraAte(v) {
    const f = this._form || {};
    if (v) this._setForm({ to: v < f.from ? f.from : v });
  }

  async _saveFora(away) {
    if ((await this._saveAppPrefs({ away })) === false) return;
    if (this._janela) this._janelaSalvo = true;
    await this._closeSheet();
    this._showToast(away ? "Dias fora salvos" : "Dias fora tirados");
  }

  async _loadVoos() {
    if (!this.api || !this.api.voosEstado) return;
    try {
      this._voos = await this.api.voosEstado();
      this._voosErro = "";
    } catch (err) {
      this._voosErro = naoVeio(err, "CronologIA"); // o que já tinha chegado continua na tela
    }
    this.requestUpdate();
  }

  async _salvarChaveAirLabs() {
    const key = String(this._airlabsKey || "").trim();
    if (!key) return this._showToast("Cole a chave da AirLabs antes de salvar.");
    this._airlabsBusy = true;
    this.requestUpdate();
    try {
      this._voos = await this.api.voosChave(key);
      this._airlabsKey = "";
      const r = await this.api.voosTestar();
      this._airlabsMsg = r.msg || "";
      if (r.cota && this._voos) this._voos = { ...this._voos, cota: r.cota };
      this._showToast(r.ok ? "Chave da AirLabs salva e testada." : r.msg || "Chave salva, mas o teste falhou.");
    } catch (e) {
      this._showToast(naoDeu("Não consegui salvar", e));
    } finally {
      this._airlabsBusy = false;
      this.requestUpdate();
    }
  }

  async _testarAirLabs() {
    this._airlabsBusy = true;
    this.requestUpdate();
    try {
      const r = await this.api.voosTestar();
      this._airlabsMsg = r.msg || "";
      if (r.cota && this._voos) this._voos = { ...this._voos, cota: r.cota };
      this._showToast(r.msg || (r.ok ? "AirLabs pronta." : "Falhou."));
    } catch (e) {
      this._airlabsMsg = e.message;
      this._showToast(e.message);
    } finally {
      this._airlabsBusy = false;
      this.requestUpdate();
    }
  }

  async _apagarAirLabs() {
    this._airlabsBusy = true;
    this.requestUpdate();
    try {
      this._voos = await this.api.voosChave(null);
      this._airlabsKey = "";
      this._airlabsMsg = "";
      this._showToast("Chave da AirLabs apagada.");
    } catch (e) {
      this._showToast(naoDeu("Não consegui apagar", e));
    } finally {
      this._airlabsBusy = false;
      this.requestUpdate();
    }
  }

  _openVooForm({ date = null } = {}) {
    this._openPessoa({ fromAvisos: true, aba: "voo", date: date ? ymd(date) : "" });
  }

  async _saveVooForm(outro = false) {
    const f = this._form || {};
    const codigo = String(f.codigo || "").trim();
    if (!codigo) {
      this._showToast("Escreva o código do voo (ex.: LA3021).");
      this._recusar("codigo");
      return;
    }
    const data = f.date || ymd(new Date(this._now));
    const nota = String(f.nota || "").trim();
    this._setForm({ saving: true });
    this._voosBusy = true;
    try {
      this._voos = await this.api.voosAdicionar({ codigo, data, nota });
      if (outro) {
        this._showToast("Voo adicionado.");
        return this._abrirOutro(() => this._openPessoa({ fromAvisos: true, aba: "voo", date: data }));
      }
      this._closeSheet();
      this._showToast("Voo adicionado.");
    } catch (e) {
      this._setForm({ saving: false });
      this._showToast(e.message);
    } finally {
      this._voosBusy = false;
      this.requestUpdate();
    }
  }

  async _adicionarVoo() {
    const a = this._away();
    const codigo = String(this._vooCod || "").trim();
    const data = this._vooData || (a && a.from) || ymd(new Date(this._now));
    const nota = String(this._vooNota || "").trim();
    if (!codigo) return this._showToast("Escreva o código do voo (ex.: LA3021).");
    this._voosBusy = true;
    this.requestUpdate();
    try {
      this._voos = await this.api.voosAdicionar({ codigo, data, nota });
      this._vooCod = "";
      this._vooNota = "";
      this._showToast("Voo adicionado.");
    } catch (e) {
      this._showToast(e.message);
    } finally {
      this._voosBusy = false;
      this.requestUpdate();
    }
  }

  async _removerVoo(id) {
    this._voosBusy = true;
    this.requestUpdate();
    try {
      this._voos = await this.api.voosRemover(id);
      this._showToast("Voo apagado.");
    } catch (e) {
      this._showToast(e.message);
    } finally {
      this._voosBusy = false;
      this.requestUpdate();
    }
  }

  async _atualizarVoos(id = "") {
    this._voosBusy = true;
    this.requestUpdate();
    try {
      this._voos = await this.api.voosAtualizar(id);
      this._showToast("Voos atualizados.");
    } catch (e) {
      this._showToast(e.message);
    } finally {
      this._voosBusy = false;
      this.requestUpdate();
    }
  }

  _renderVoosBox() {
    const st = this._voos || { tem_chave: false, voos: [] };
    const lista = st.voos || [];
    const now = new Date(this._now);
    return html`<div class="voos-box">
      <div class="voos-head">
        <span class="label">${icon("plane")}Voos acompanhados</span>
        ${st.tem_chave && lista.length ? html`<button type="button" class="text-btn" ?disabled=${!!this._voosBusy} @click=${() => this._atualizarVoos()}>${icon("rotate-ccw")}Atualizar</button>` : nothing}
      </div>
      ${lista.length
        ? html`<div class="voos-list">
            ${lista.map((v) => {
              const s = v.status;
              const rota = s && s.origem && s.destino ? `${s.origem} → ${s.destino}` : "";
              const h = s ? this._vooHora(s.partida_est || s.partida_prev) : "";
              const local = s ? [s.terminal_partida ? `Terminal ${s.terminal_partida}` : "", s.portao_partida ? `Portão ${s.portao_partida}` : ""].filter(Boolean).join(" · ") : "";
              return html`<div class="voo-row">
                <span class="voo-ic" aria-hidden="true">${icon("plane")}</span>
                <div class="voo-info">
                  <div class="voo-title"><b>${v.codigo}</b>${rota ? html`<span>${rota}</span>` : nothing}</div>
                  <div class="voo-meta">${[v.nota, dateShort(fromYmd(v.data), now)].filter(Boolean).join(" · ")} · ${s ? html`${s.situacao_txt}${h ? ` · ${h}` : ""}${local ? ` · ${local}` : ""}${s.atraso_min >= 10 ? html` <span class="aw-voo-atraso">Atrasado ${s.atraso_min} min</span>` : nothing}` : "Aguardando dados do voo"}</div>
                </div>
                <div class="voo-acts">
                  ${st.tem_chave ? html`<button type="button" class="icon-btn" title="Atualizar voo" aria-label="Atualizar voo ${v.codigo}" ?disabled=${!!this._voosBusy} @click=${() => this._atualizarVoos(v.id)}>${icon("rotate-ccw")}</button>` : nothing}
                  <button type="button" class="icon-btn danger" title="Apagar voo" aria-label="Apagar voo ${v.codigo}" ?disabled=${!!this._voosBusy} @click=${() => this._removerVoo(v.id)}>${icon("trash")}</button>
                </div>
              </div>`;
            })}
          </div>`
        : html`<div class="hint">Nenhum voo acompanhado. Toque em Adicionar e escolha Voo.</div>`}
      ${st.tem_chave ? nothing : html`<span class="field-hint">${icon("info")}<span>Para receber avisos de atraso e portão, ligue Voos (AirLabs) em Mais › Configurações › Integrações.</span></span>`}
    </div>`;
  }

  _renderAirLabsPanel() {
    if (this._voosErro && !this._voos) return this._naoChegou("airlabs", this._secHead("plane", "Voos (AirLabs)"), this._voosErro, () => this._loadVoos());
    const st = this._voos || { tem_chave: false, cota: null, voos: [] };
    const c = st.cota;
    const u = c ? Math.max(0, Number(c.usadas) || 0) : 0;
    const lim = c ? Math.max(1, Number(c.limite) || 1000) : 1000;
    const rest = c ? Math.max(0, Number(c.restam != null ? c.restam : lim - u) || 0) : 1000;
    const pct = Math.min(100, Math.round((u * 100) / lim));
    const cotaCls = pct >= 90 || rest === 0 ? " erro" : pct >= 70 ? " aviso" : "";
    return html`<div class="panel" id="airlabs">
      ${this._secHead("plane", "Voos (AirLabs)", "Avisa no celular atraso, horário e portão dos voos das férias.")}
      <p class="airlabs-help">Até 1.000 consultas grátis por mês em <a class="site" href="https://airlabs.co/" target="_blank" rel="noopener noreferrer">airlabs.co</a>.</p>
      ${this._airlabsMsg ? html`<p class="airlabs-st${st.tem_chave ? " ok" : ""}">${this._airlabsMsg}</p>` : nothing}
      ${st.tem_chave && c ? html`<div class="airlabs-cota${cotaCls}">
        <div class="airlabs-cota-top"><span class="airlabs-cota-k">Usado neste mês</span><b class="airlabs-cota-v">${u.toLocaleString("pt-BR")} de ${lim.toLocaleString("pt-BR")} consultas</b><span class="airlabs-cota-r">restam ${rest.toLocaleString("pt-BR")}</span></div>
        <div class="airlabs-cota-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
      </div>` : nothing}
      <div class="field">
        <label class="flabel" for="airlabs-key">Chave${st.tem_chave ? html`<span class="airlabs-badge">Guardada</span>` : nothing}</label>
        <input id="airlabs-key" type="password" autocomplete="off" placeholder=${st.tem_chave ? "••••••••••••••••" : "Cole a chave aqui"} .value=${this._airlabsKey || ""} @input=${(e) => { this._airlabsKey = e.target.value; }} />
      </div>
      <div class="ai-actions"><button type="button" class="btn primary" ?disabled=${!!this._airlabsBusy} @click=${() => this._salvarChaveAirLabs()}>${icon("check")}Salvar e testar</button></div>
      ${st.tem_chave
        ? html`<div class="ai-actions two">
            <button type="button" class="btn outline" ?disabled=${!!this._airlabsBusy} @click=${() => this._testarAirLabs()}>${icon("rotate-ccw")}Testar</button>
            <button type="button" class="btn danger" ?disabled=${!!this._airlabsBusy} @click=${() => this._apagarAirLabs()}>${icon("trash")}Apagar</button>
          </div>`
        : nothing}
    </div>`;
  }

  /** Whether this page may use the camera (not over http://: the browser and the HA app refuse it). */
  _camOk() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  /** 1.168.0: o que a IA leu (cleanItem no lib/ai.js) vira os campos do Novo daquele tipo; sem nada, o aviso diz o que faltou. */
  _preencheLido(tipo, item, deTexto) {
    if (!item) {
      const msg = `Não encontrei ${TIPOS_LIDOS[tipo]} ${deTexto ? "nessa mensagem" : "nessa foto. Tente mais de perto e com boa luz"}.`;
      if (deTexto) return this._setForm({ step: "text", error: msg });
      this._voltarAoPai();
      return this._showToast(msg);
    }
    this._haptic("success");
    this._voltarAoPai(camposLidos(tipo, item, this._parentSheet.form));
    this._showToast("Preenchido pela IA: confira e toque em Adicionar");
  }

  /** Novo › Evento: Colar mensagem / Escolher fotos / Digitalizar com IA, dashed tiles like the InventarIA and the ResolvIA. */
  _renderImportTiles() {
    const ai = this._ai || {};
    const camOk = this._camOk();
    const tile = (start, ic, text, off = false, note = "") => html`<button type="button" class="imp-tile ${note ? "no-cam" : ""}" ?disabled=${off} @click=${() => (start === "photos" ? this._pickFiles("photos") : start === "scan" ? this._openCamera() : this._openImport(start, { tipo: this._importTipo() }, true))}>${icon(ic)}<span>${text}</span>${note ? html`<small>${note}</small>` : nothing}</button>`;
    return html`<div class="field imp-field">
        <span class="flabel">Trazer de mensagem ou foto</span>
        <div class="imp-tiles">
          ${tile("text", "clipboard-paste", "Colar mensagem")}
          ${tile("photos", "images", "Escolher fotos ou PDF", !ai.images)}
          ${tile("scan", "scan-text", "Digitalizar com\u00a0IA", !ai.images, camOk ? "" : "Precisa de endereço seguro")}
        </div>
      </div>
      ${ai.ready ? nothing : html`<div class="ai-box">${icon("scan-text")}<span>Para ler mensagens e fotos, configure a IA do Home Assistant em Mais › Configurações › Integrações.</span></div>`}`;
  }

  /** Section heading of Mais, like the InventarIA: the icon in a soft square, a big title and, optionally, a line about it. */
  /** Memória da IA: the command of the server (get, add, del) -> {lista, max}. */
  _memoriaIaCall(acao, payload = {}) {
    return this.api.memoriaIa(acao, payload);
  }

  _secHead(ic, title, lead = null) {
    return html`<div class="mais-head"><span class="mais-ic" aria-hidden="true">${icon(ic)}</span><h2>${title}</h2></div>${lead ? html`<p class="panel-lead">${lead}</p>` : nothing}`;
  }

  /** Mais › Configurações › Integrações › Uso da IA: the calls counted by the server (uso_ia.json). */
  /** 1.222.0: o cartão que não recebeu o que mostra diz por quê, com o Tentar de novo (nunca mudo, nem «nada»). */
  _naoChegou(id, head, texto, deNovoJa) {
    return html`<div class="panel nao-veio" id=${id}>${head}<p>${texto}</p><button type="button" class="btn outline" @click=${() => { this.requestUpdate(); deNovoJa(); }}>${icon("rotate-ccw")}Tentar de novo</button></div>`;
  }

  /** 1.229.0: Sobre › Novidades da versão, pedidas uma vez; sem elas, o cartão não aparece. */
  async _loadNovidades() {
    if (this._novidades || !this.api.novidades) return;
    this._novidades = ((await this.api.novidades().catch(() => null)) || {}).versoes;
    this.requestUpdate();
  }

  async _loadUsage() {
    if (!this.api.aiUsage) return;
    try {
      this._usage = await this.api.aiUsage();
      this._usageErro = "";
    } catch (err) {
      this._usageErro = naoVeio(err, "CronologIA");
    }
    this.requestUpdate();
  }

  _renderUsage() {
    const ai = this._ai || {};
    if (this._usageErro && !this._usage) return this._naoChegou("uso-ia", this._secHead("chart-column", "Uso da IA"), this._usageErro, () => this._loadUsage());
    return usagePanel({
      u: this._usage,
      day: this._usageDay,
      onDay: (d) => ((this._usageDay = d), this.requestUpdate()),
      head: this._secHead("chart-column", "Uso da IA", "Quantas vezes o app usou a IA, dia a dia."),
      app: "CronologIA",
      using: [ai.using && ai.using.id, ai.photos && ai.photos.id], // a de conversar e a de ler fotos: o consumo de cada uma
      names: Object.fromEntries((ai.entities || []).map((e) => [e.id, e.name])),
      kinds: USO_NOMES,
    });
  }

  /** Mais › Configurações › Integrações › Usar IA: off hides everything that reads messages and photos with AI. */
  _aiOn() {
    return !this._app("ai_off", false);
  }

  /** Mais › Configurações › Integrações › Sensores no Home Assistant: off unless turned on; off removes them. */
  _renderSensorsPanel() {
    const on = this._app("sensors_on", false) === true;
    // without Usar recompensas: no sensor of the placar, no demérito, no points
    const sc = this._score && this._score();
    const score = !!(sc && sc.enabled && sc.participants.length);
    const list = [
      ["sensor.cronologia_remedios_hoje", "doses a tomar hoje"],
      ["binary_sensor.cronologia_remedio_atrasado", "ligado quando um remédio atrasa"],
      ["sensor.cronologia_proximo_remedio", "a hora da próxima dose de hoje"],
      ["sensor.cronologia_rotinas_pendentes", "rotinas da casa que faltam hoje"],
      ["sensor.cronologia_rotinas_atrasadas", "rotinas atrasadas agora"],
      ["sensor.cronologia_manutencoes_vencidas", "manutenções vencidas"],
      ["sensor.cronologia_proxima_manutencao", "o dia da próxima manutenção"],
      ["sensor.cronologia_proximo", "quando começa o próximo compromisso"],
      ["binary_sensor.cronologia_ferias", "ligado no modo férias"],
      ...(score ? [["sensor.cronologia_placar", "quem lidera o placar"]] : []),
      ...(this._aiOn() ? [["sensor.cronologia_ia_hoje", "pedidos à IA hoje"]] : []),
    ];
    return html`<div class="panel" id="sensores">
      ${this._secHead("activity", "Sensores no Home Assistant")}
      <div class="row switch-row">
        <div class="grow"><div class="label">Criar sensores</div><div class="hint" style="white-space:normal">O que o CronologIA acompanha aparece no Home Assistant, para usar em painéis e automações.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ sensors_on: e.target.checked ? true : null })} aria-label="Criar sensores" /><span class="track"></span></label>
      </div>
      ${on ? html`<div class="sub-op"><div class="sub-box sensor-list">${list.map(([id, t]) => html`<div class="sensor-row"><code>${id}</code><span>${t}</span></div>`)}</div></div>` : nothing}
      <div class="ha-events">
        <b>Eventos para automações</b>
        <span class="ha-ev-lead">Marque sem abrir o app, por uma automação, uma rotina da Alexa ou uma etiqueta NFC. Os eventos valem mesmo com os sensores desligados.</span>
        <div class="sensor-list">
          <div class="sensor-row"><code>cronologia_feito</code><span>com <code>nome: Filtro de água</code>: marca como feito o remédio, a rotina ou a manutenção de hoje com esse nome.${score ? html` Se valer pontos, mande também <code>quem: Davi</code>.` : nothing}</span></div>
          ${score ? html`<div class="sensor-row"><code>cronologia_demerito</code><span>com <code>nome</code> e <code>quem</code>: desconta esse demérito de quem foi.</span></div>` : nothing}
        </div>
      </div>
    </div>`;
  }

  _renderAiPanel() {
    const on = this._aiOn();
    const sw = html`<div class="row switch-row">
        <div class="grow"><div class="label">Usar IA</div><div class="hint" style="white-space:normal">A IA lê fotos e PDFs e conversa com você, por escrito ou falando.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${on} @change=${(e) => this._saveAppPrefs({ ai_off: e.target.checked ? null : true })} aria-label="Usar IA" /><span class="track"></span></label>
      </div>`;
    if (!on) {
      return html`<div class="panel" id="leitura-ia">
        ${this._secHead("sparkles", "IA", "Usa a IA do Home Assistant ou o Claude e o Gemini pelo CorrerIA.")}
        ${sw}
      </div>`;
    }
    const ai = this._ai || {};
    const ents = ai.entities || [];
    const agents = ai.agents || [];
    const sel = this._app("ai_entity", "");
    const selPhotos = this._app("ai_photos", "");
    const selSearch = this._app("ai_search", "");
    const paraPesquisar = ents.filter((e) => !e.central || e.pesquisar);
    const correriaPesquisa = ents.some((e) => e.central && e.pesquisar);
    const notaBusca = correriaPesquisa
      ? "Pesquisa a bula dos remédios. No Home Assistant, a busca na web precisa estar ligada na IA."
      : sel && /^correria\.(claude|gemini)$/.test(sel) && !selSearch
        ? `Para o ${aiLabel(sel)} pesquisar na internet, atualize o CorrerIA. Ou escolha aqui uma IA do Home Assistant com busca na web.`
        : "Pesquisa a bula dos remédios. No Home Assistant, a busca na web precisa estar ligada na IA.";
    const tone = this._aiChecking ? "off" : ai.ready && ai.images ? "ok" : ai.ready ? "warn" : "bad";
    const title = this._aiChecking ? "Verificando…" : ai.ready && ai.images ? "Pronta para ler fotos" : ai.ready ? "Só lê mensagens" : "Não configurada";
    let detail = "";
    if (ai.ready && ai.using) {
      detail = `Usando ${ai.using.name}${sel ? "" : ", a IA padrão do Home Assistant"}.`;
      if (ai.photos) detail += ` Para fotos, ${ai.photos.name}.`;
      if (ai.search) detail += ` Para pesquisar, ${ai.search.name}.`;
    }
    if (ai.sem_ia) detail = `Nenhuma IA no Home Assistant. ${ents.length ? "Escolha uma na lista abaixo." : "Siga os passos abaixo."}`;
    else if (ai.reason) detail = `${detail} ${ai.reason}`.trim();
    return html`<div class="panel" id="leitura-ia">
      ${this._secHead("sparkles", "IA", "Usa a IA do Home Assistant ou o Claude e o Gemini pelo CorrerIA.")}
      ${sw}
      <div class="sub-op"><div class="sub-box">
      <div class="ai-state ${tone}"><span class="dot"></span><div><b>${title}</b>${detail ? html`<span>${detail}</span>` : nothing}</div></div>
      ${ents.length || agents.length || sel || selPhotos || selSearch
        ? html`<label class="field">
              <span class="flabel">Para conversar</span>
              <select class="select" aria-label="IA para conversar" @change=${(e) => this._chooseAi(e.target.value)}>
                <option value="" ?selected=${!sel}>Padrão do Home Assistant</option>
                ${ents.map((e) => html`<option value=${e.id} ?selected=${e.id === sel}>${e.name}${e.available ? "" : " (indisponível)"}</option>`)}
                ${/* a escolhida que saiu (do Home Assistant ou do CorrerIA): só o nome, que cabe na caixa no celular; o porquê vai no alto do cartão */ ""}
                ${sel && !ents.some((e) => e.id === sel) ? html`<option value=${sel} selected>${aiLabel(sel)}</option>` : nothing}
              </select>
            </label>
            <label class="field">
              <span class="flabel">Para ler fotos e PDFs</span>
              <select class="select" aria-label="IA para ler fotos e PDFs" @change=${(e) => this._chooseAi(e.target.value, "ai_photos")}>
                <option value="" ?selected=${!selPhotos}>Igual à de conversar</option>
                ${ents.filter((e) => e.images || e.id === selPhotos).map((e) => html`<option value=${e.id} ?selected=${e.id === selPhotos}>${e.name}${e.available ? "" : " (indisponível)"}</option>`)}
                ${selPhotos && !ents.some((e) => e.id === selPhotos) ? html`<option value=${selPhotos} selected>${aiLabel(selPhotos)}</option>` : nothing}
              </select>
            </label>
            <label class="field">
              <span class="flabel">Para pesquisar na internet</span>
              <select class="select" aria-label="IA para pesquisar na internet" @change=${(e) => this._chooseAi(e.target.value, "ai_search")}>
                <option value="" ?selected=${!selSearch}>Igual à de conversar</option>
                ${paraPesquisar.length
                  ? html`<optgroup label="Tarefas de IA">${paraPesquisar.map((e) => html`<option value=${e.id} ?selected=${e.id === selSearch}>${e.name}${e.available ? "" : " (indisponível)"}</option>`)}</optgroup>`
                  : nothing}
                ${agents.length
                  ? html`<optgroup label="Assistentes de conversa">${agents.map((a) => html`<option value=${a.id} ?selected=${a.id === selSearch}>${a.name}${a.available ? "" : " (indisponível)"}</option>`)}</optgroup>`
                  : nothing}
                ${selSearch && !paraPesquisar.some((e) => e.id === selSearch) && !agents.some((a) => a.id === selSearch) ? html`<option value=${selSearch} selected>${aiLabel(selSearch)}</option>` : nothing}
              </select>
              <span class="field-hint">${notaBusca}</span>
            </label>`
        : nothing}
      ${ai.ready && ai.images
        ? nothing
        : html`<div class="steps-box">
            <b>Como configurar</b>
            <ol class="steps">
              <li>No Home Assistant, abra Configurações › Dispositivos e serviços › Adicionar integração.</li>
              <li>Escolha a IA: Anthropic para o Claude, OpenAI, Google Gemini ou Ollama, que roda em casa e é de graça. Cole a chave quando o Home Assistant pedir.</li>
              <li>Na integração, adicione uma tarefa de IA. Para ler fotos, escolha um modelo que entenda imagens.</li>
              <li>Volte aqui e escolha essa IA na lista.</li>
            </ol>
          </div>`}
      </div></div>
      ${/* o dono: "Botões devem ter a mesma largura": o Verificar de novo fora do quadro recuado, no fim do cartão, com a mesma largura e o mesmo lado dos outros botões */ ""}
      <div class="ai-actions"><button class="btn outline" ?disabled=${this._aiChecking} @click=${() => this._refreshAi()}>${icon("rotate-ccw")}Verificar de novo</button></div>
    </div>`;
  }

  // ---------- sheets

  /** O Falar (e o Transcrevendo… depois dele): a janela pequena, até 440 px no computador, também quando é um passo da
   * janela larga de adicionar (o dono: "a tela do falar pode ficar bem menor, para todos os apps"); nos outros passos, a
   * largura de sempre. */
  _passoFalar() {
    const f = this._form || {};
    return this._sheet === "import" && (f.step === "voice" || (f.step === "loading" && f.prevStep === "voice"));
  }

  _renderSheet() {
    if (!this._sheet) return nothing;
    let body = nothing;
    // 1.209.1 (o dono: "as cores devem mudar somente do botão... o tema é o que prevalece, as cores das categorias, listas,
    // etc.. serve somente para o botão e em lugares onde essa lista é visualizada como informação"): a janela fica com a cor
    // do app; a cor do calendário, da tarefa ou da conta só no que mostra aquilo (os botões .pick.list, o .ev-head do
    // evento, o .preview-tile do Personalizar, as amostras e os .tile de cada um, cada um com o seu style)
    if (this._sheet === "event") body = this._renderEventSheet();
    else if (this._sheet === "form") body = this._renderFormSheet();
    else if (this._sheet === "scope") body = this._renderScope();
    else if (this._sheet === "mudou") body = this._renderMudou();
    else if (this._sheet === "confirm") body = this._renderConfirm();
    else if (this._sheet === "comprovante") body = this._renderComprovanteSheet();
    else if (this._sheet === "catbulk") body = this._renderCatBulkSheet();
    else if (this._sheet === "import") body = this._renderImportSheet();
    else if (this._sheet === "calendar") body = this._renderCalSheet();
    else if (this._sheet === "export") body = this._renderExportSheet();
    else if (this._sheet === "outlook") body = this._renderOutlookSheet();
    else if (this._sheet === "nocal") body = this._renderNoCalSheet();
    else if (this._sheet === "maint") body = this._renderMaintSheet();
    else if (this._sheet === "anyday") body = this._renderAnyDaySheet();
    else if (this._sheet === "versions") body = this._renderVersions();
    else if (this._sheet === "backups") body = this._renderBackups();
    else if (this._sheet === "apagados") body = this._renderApagados();
    else if (this._sheet === "copias") body = this._renderCopias();
    else if (this._sheet === "faltou") body = this._renderFaltou();
    else if (this._sheet === "who") body = this._renderWhoSheet();
    else if (this._sheet === "lembrar") body = this._renderLembrar(); // 1.234.0
    else if (this._sheet === "medico") body = this._renderFolhaSheet(); // 1.236.0
    else if (this._sheet === "parte") body = this._renderPartSheet();
    else if (this._sheet === "periodlog") body = this._renderPeriodLogSheet();
    else if (this._sheet === "todo") body = this._renderTodoSheet();
    else if (this._sheet === "rvtodo") body = this._renderRvTarefa();
    else if (this._sheet === "bring") body = this._renderBringSheet();
    else if (this._sheet === "nowcards") body = this._renderNowCardsSheet();
    else if (this._sheet === "graficos") body = renderGraficosOrdem(this, icon); // 1.199.2: Gráficos › Ordem dos cartões
    else if (this._sheet === "relatorio") body = renderRelatorioOrdem(this, icon); // 1.230.0: e a do Relatório
    else if (this._sheet === "chat") body = this._renderChatSheet();
    else if (this._sheet === "extra") body = this._renderExtraSheet();
    else if (this._sheet === "demerit") body = this._renderDemeritSheet();
    else if (this._sheet === "fora") body = this._renderForaSheet();
    else if (this._sheet === "pessoa") body = this._renderPessoaSheet();
    else if (this._sheet === "prize") body = this._renderPrizeSheet();
    else if (this._sheet === "bill") body = this._renderBillSheet();
    else if (this._sheet === "estreia") body = this._renderEstreiaSheet();
    else if (this._sheet === "noite") body = this._renderNoiteSheet();
    else if (this._sheet === "comprei") body = this._renderCompreiSheet();
    let style = "";
    // 1.183.0 (o dono, com a janela de uma tarefa: "pq esse espaço gigante aqui?"): a janela do ResolvIA com a altura de
    // dentro dela (o _rvMedir)
    if (this._sheet === "rvtodo" && this._rvq && this._rvq.alt) style += `height:${this._rvq.alt}px;`;
    const falar = this._passoFalar();
    return html`
      ${this._janela ? nothing : html`<div class="scrim ${this._sheet === "chat" ? "chat-scrim" : ""}" @click=${() => this._fechar()}></div>`}
      <div class="sheet ${JANELAS_LARGAS.has(this._sheet) && !falar ? "larga" : ""} ${falar ? "falar" : ""} ${this._sheet === "chat" ? "sheet-chat" : ""} ${this._sheet === "rvtodo" ? `sheet-rv ${this._rvq && this._rvq.pronto ? "pronto" : ""}` : ""}" tabindex="-1" role="dialog" aria-modal="true" style=${style} @keydown=${(e) => e.key === "Escape" && this._fechar()}>
        ${body}
      </div>
      ${this._renderSair()}
    `;
  }

  /** 1.131.0: as janelas com Salvar e o que salva cada uma (o GuardaMixin pergunta antes de fechar sem salvar). */
  _guardaSalvar(sheet) {
    const f = this._form || {};
    if (sheet === "form") return f.kind === "tarefa" ? "_saveTodoForm" : f.kind ? "_saveKindForm" : "_saveForm";
    if (sheet === "pessoa" && f.aba === "voo") return "_saveVooForm";
    return { calendar: "_saveCalSheet", prize: "_savePrize", catbulk: "_cselSave", demerit: "_saveDemeritForm", extra: "_saveExtra", pessoa: "_savePessoa", comprei: "_saveComprei" }[sheet] || null;
  }

  _sheetHead(title, back, ic = "") {
    return html`<div class="sheet-head">
      ${back ? html`<button class="icon-btn back" @click=${back} aria-label="Voltar">${icon("chevron-left")}</button>` : nothing}
      <h3 class="display">${icon(ic || sheetIc(title), "sh-ic")}${title}</h3>
      <button class="icon-btn" tabindex="-1" @click=${() => this._fechar()} aria-label="Fechar">${icon("x")}</button>
    </div>`;
  }

  /** O alto da ficha de uma coisa (o compromisso, a conta, a tarefa), igual ao das outras janelas: o ícone dela, o nome e,
      embaixo, de onde ela é. */
  _fichaHead(ic, nome, sub, cor = "") {
    return html`<div class="sheet-head ev-head" style=${cor || nothing}>
      ${icon(ic, "sh-ic")}
      <div class="ev-head-text">
        <h3 class="display">${nome}</h3>
        <p class="ev-cal">${sub}</p>
      </div>
      <button class="icon-btn" tabindex="-1" @click=${() => this._closeSheet()} aria-label="Fechar">${icon("x")}</button>
    </div>`;
  }

  _manutAtrasada(e) {
    if (!e.kind || e.kind.kind !== "manutencao") return false;
    const m = (this._ix().maint || []).find((x) => x.cal === e.cal && x.uid === e.uid);
    return !!m && m.days < 0;
  }

  _renderEventSheet() {
    const e = this._form.ev;
    const now = new Date(this._now);
    const cal = this._cal(e.cal);
    let when;
    if (e.allDay) {
      const last = addDays(e.end, -1);
      when = sameDay(last, e.start) ? `${dayLabel(e.start, now)} · ${this._anyTime(e) ? "qualquer hora" : "dia todo"}` : `${cap(dateShort(e.start, now))} – ${dateShort(last, now)} · ${plural(dayDiff(e.end, e.start), "dia", "dias")}`;
    } else if (sameDay(e.start, e.end) || (e.end.getHours() === 0 && e.end.getMinutes() === 0 && dayDiff(e.end, e.start) === 1)) {
      when = `${dayLabel(e.start, now)} · ${hm(e.start)} – ${hm(e.end)} (${durationLabel(e.end - e.start)})`;
    } else {
      when = `${cap(dateShort(e.start, now))}, ${hm(e.start)} – ${dateShort(e.end, now)}, ${hm(e.end)}`;
    }
    const soon = e.start > now ? untilLabel(e.start - now) : e.end > now ? "acontecendo agora" : "";
    // 1.209.1: a cor do calendário só no cabeçalho (o pontinho antes do nome dele e o «em 2 h»), não na janela toda
    return html`
      ${this._fichaHead((KIND_UI[e.kind ? e.kind.kind : ""] || KIND_UI[""]).icon, e.summary, html`<span class="ev-swatch"></span>${cal ? this._calLabel(cal) : e.cal}${soon ? html` · <b>${soon}</b>` : nothing}${this._manutAtrasada(e) ? html` · <b class="atrasada">atrasada</b>` : nothing}`, colorVars(this._colorOfEvent(e), this._dark))}
      ${/* 1.202.0 (o dono, com a janela de uma rotina e a de um remédio: "essas informações deixa dentro de uma sessão
           retraivel tbm"; "mesma coisa aqui"): a hora, o Repete, o local e o resto numa seção Detalhes, que fecha como as
           outras; os botões (Feito, Quem fez?, Pular) embaixo dela. E (o dono: "os anexos devem aparecer somente no editar
           e não aqui") os Anexos só no Editar */ ""}
      <div class="field ev-info">
        ${/* 1.202.1 (o print: «Detalhes · Nenhum»): a .fl-val vazia deixa o título fechado sem o «Nenhum» do paintFieldVals */ ""}
        <span class="flabel">Detalhes<span class="fl-val" hidden></span></span>
        <div class="ev-facts">
          <div class="fact">${icon("clock")}<span>${when}</span></div>
          ${e.rrule ? html`<div class="fact">${icon("repeat")}<span>${rruleLabel(e.rrule)}</span></div>` : nothing}
          ${this._renderTempoFato(e)}
          ${this._renderAvisarFato(e)}
          ${this._renderSairFato(e)}
          ${e.location ? html`<a class="fact link" href=${mapsUrl(e.location)} target="_blank" rel="noopener noreferrer">${icon("map-pin")}<span>${e.location}</span>${icon("external-link", "sm")}</a>` : nothing}
          ${e.kind ? this._renderKindFacts(e, "info") : nothing}
          ${e.description && !e.kind
            ? html`<div class="fact notes">${icon("file-text")}<span>${splitLinks(e.description).map((p) => (p.url ? html`<a href=${p.url} target="_blank" rel="noopener noreferrer">${p.url}</a>` : p.text))}</span></div>`
            : nothing}
        </div>
      </div>
      ${e.kind && e.kind.kind === "remedio" ? this._renderMedInfoSection(e) : nothing}
      <div class="ev-acts">${e.kind ? this._renderKindFacts(e, "acoes") : !e.todo && !e.gerencia ? this._renderEventDone(e) : nothing}</div>
      ${cal && !cal.canUpdate && !cal.canDelete ? html`<p class="sheet-note">${icon("lock")} Só leitura: este calendário não deixa editar pelo Home Assistant.</p>` : nothing}
      <div class="sheet-actions">
        ${cal && cal.canDelete && e.uid ? html`<button class="btn danger lixeira" @click=${() => this._askDelete(e)} aria-label="Apagar">${icon("trash")}</button>` : nothing}
        ${this._writable().length ? html`<button class="btn outline" @click=${() => this._openForm({ ev: e, copy: true })}>${icon("copy")}Duplicar</button>` : nothing}
        ${/* 1.202.1 (o dono, com o print do remédio: "editar deixa em cor normal, não em verde"): o verde é só da ação principal
           (o Tomou, o Feito); o Editar fica com o contorno, como o Duplicar */ ""}
        ${cal && this._canEdit(e.cal) && e.uid ? html`<button class="btn outline" @click=${() => this._openForm({ ev: e })}>${icon("pencil")}Editar</button>` : nothing}
      </div>
    `;
  }

  /** Feito on any event: it turns green in the calendar, like a dose taken. Desfazer undoes it. */
  _renderEventDone(e) {
    const now = new Date(this._now);
    const chk = this._checkOf(e);
    const it = { key: e.key, summary: e.summary };
    if (chk)
      return html`<div class="kind-state">${icon("circle-check")}<span>Feito${chk.at ? ` ${dayDiff(new Date(chk.at), now) === 0 ? "hoje" : dateShort(new Date(chk.at), now)} às ${hm(new Date(chk.at))}` : ""}${chk.by ? ` · ${chk.by}` : ""}</span><button class="text-btn" @click=${() => this._undoCheck(it, "evento")}>${icon("undo-2")}Desfazer</button></div>`;
    // the ones of today, tomorrow and before: far ahead it is too early to say it was done (a day of several: that day)
    if ((e.day ? fromYmd(e.day) : e.start) >= addDays(startOfDay(now), 2)) return nothing;
    return html`<button class="btn outline kind-act ev-done-btn" @click=${() => this._check(it, "evento").then(() => this._closeSheet())}>${icon("check")}Feito</button>`;
  }

  /**
   * 1.99.0: De quem: the people (their calendar: Mais › Avisos › Pessoas e pets), then the calendars of no one (Casa,
   * Família…) by their names; nobody with a calendar: Calendário, as before. The calendar chosen shows at the side.
   */
  _renderWhoseField(f, targets) {
    const people = this._peopleCals(targets);
    const owned = new Set(people.map((x) => x.cal));
    const chip = (id, label) => {
      const c = this._cal(id);
      // 1.213.0: o calendário de uma pessoa leva a cor dela (Mais › Família); o de ninguém, a cor dele
      return html`<button class="pick list ${f.cal === id ? "on" : ""}" style=${corCal(this, c)} @click=${() => this._setForm({ cal: id })}><span class="dot"></span><span>${label}</span></button>`;
    };
    const label = people.length ? "De quem" : "Calendário"; // 1.154.0 (o dono: "tira esse comentário mover")
    return html`<div class="field whose-field">
      <span class="flabel">${label}${this._cal(f.cal) ? html`<span class="fl-val">· ${this._calLabel(f.cal)}</span>` : nothing}</span>
      <div class="chip-row">${people.map((x) => chip(x.cal, x.name))}${targets.filter((c) => !owned.has(c.id)).map((c) => chip(c.id, c.name))}</div>
    </div>`;
  }

  _renderFormSheet() {
    const f = this._form;
    if (f.kind) return this._renderKindForm();
    const writable = this._writable();
    const targets = f.mode === "edit" ? (f.rid ? writable.filter((c) => c.id === f.cal) : writable.filter((c) => c.id === f.origCal || (this._cal(f.origCal) && this._cal(f.origCal).canDelete))) : writable;
    const now = new Date();
    const weekStart = this._app("week_start", 1);
    const setDate = (v) => this._setForm({ date: v, endDate: f.endDate && f.endDate < v ? "" : f.endDate });
    const setStart = (v) => {
      if (!v) return;
      const toMin = (t) => {
        const [h, m] = t.split(":").map(Number);
        return h * 60 + m;
      };
      const dur = Math.max(15, ((toMin(f.end) - toMin(f.start) + 1440) % 1440) || 60);
      const e = (toMin(v) + dur) % 1440;
      this._setForm({ start: v, end: `${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` });
    };
    const setDuration = (min) => {
      const [h, m] = f.start.split(":").map(Number);
      const e = Math.min(24 * 60 - 1, h * 60 + m + min);
      this._setForm({ end: `${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}`, endDate: "" });
    };
    const toMin = (t) => {
      const [h, m] = (t || "0:0").split(":").map(Number);
      return h * 60 + m;
    };
    const dur = (toMin(f.end) - toMin(f.start) + 1440) % 1440;
    // Manhã, Tarde, Noite: the whole part of the day (1.86.1), with the lengths: one choice of the same kind
    const part = f.endDate ? null : PERIODS.find((p) => f.start === p.span[0] && f.end === p.span[1]) || null;
    const overnight = !f.allDay && !f.endDate && toMin(f.end) <= toMin(f.start);
    return html`
      ${this._sheetHead(f.mode === "add" ? "Adicionar" : "Editar evento")}
      ${f.mode === "add" ? this._renderModelChips("") : nothing}
      ${/* 1.219.0 (o dono, com o Novo item do InventarIA: "deixar o nome por primeiro"): o nome antes do Trazer de mensagem ou foto */ ""}
      ${this._campoTitulo("Título", "Ex.: Dentista, Reunião, Aniversário", () => this._saveForm())}
      ${f.mode === "add" && this._aiOn() ? this._renderImportTiles() : nothing}
      ${targets.length > 1 ? this._renderWhoseField(f, targets) : nothing}
      <div class="field">
        <span class="flabel">Começa</span>
        <date-pick .value=${f.date} kind="futuro" .weekStart=${weekStart} .bid=${"cr-date"} .label=${"Começa"} @pick=${(e) => e.detail.value && setDate(e.detail.value)}></date-pick>
      </div>
      <div class="field ev-hours">
        <!-- 1.86.2: Começa is the day; Horário, the hours: the parts of the day and the lengths first, then from and until -->
        <div class="flabel-row"><span class="flabel">Horário<span class="fl-val">· ${f.allDay ? "Dia todo" : f.endDate ? `${f.start} até ${f.end}, ${dateText(f.endDate)}` : part ? part.label : `${f.start} até ${f.end}`}</span></span>
          <label class="mini-switch"><span>Dia todo</span><span class="switch"><input type="checkbox" switch role="switch" .checked=${f.allDay} @change=${(e) => this._setForm({ allDay: e.target.checked, ...this._avisarDiaTodo(f, e.target.checked) })} aria-label="Dia todo" /><span class="track"></span></span></label>
        </div>
        ${f.allDay
          ? nothing
          : html`<div class="chip-row dur c3" role="group" aria-label="Duração">
                ${PERIODS.map((p) => html`<button class="pick part ${part === p ? "on" : ""}" aria-pressed=${part === p ? "true" : "false"} @click=${() => this._setForm({ start: p.span[0], end: p.span[1], endDate: "" })}>${icon(p.icon)}<span>${p.label}</span></button>`)}
                ${[
                  [15, "15 min"],
                  [30, "30 min"],
                  [60, "1 h"],
                ].map(([m, label]) => html`<button class="pick ${!part && dur === m && !f.endDate ? "on" : ""}" @click=${() => setDuration(m)}>${icon("hourglass")}<span>${label}</span></button>`)}
              </div>
              <div class="time-row">
                ${timeField(f.start, setStart, { label: "Começa" })}
                <span class="tl">até</span>
                ${timeField(f.end, (v) => this._setForm({ end: v }), { label: "Termina" })}
              </div>
              ${overnight ? html`<div class="field-hint">${icon("info")}<span>Termina no dia seguinte.</span></div>` : nothing}
              ${this._renderBateCom(f)}`}
      </div>
      ${/* 1.215.0 (o dono, com o print do Novo evento: "Até deve ficar abaixo do horário"): Começa › Horário › Até › Repete */ ""}
      ${f.allDay
        ? html`<div class="field dp-field dp-ate">
              <span class="flabel">Até${f.endDate ? html` <span class="tl">· ${plural(dayDiff(fromYmd(f.endDate), fromYmd(f.date)) + 1, "dia", "dias")}</span>` : nothing}</span>
              <date-pick .value=${f.endDate || ""} kind="nenhum" .none=${"Um dia"} .min=${f.date} .weekStart=${weekStart} .bid=${"cr-ate"} .label=${"Até"} @pick=${(e) => this._setForm({ endDate: e.detail.value > f.date ? e.detail.value : "" })}></date-pick>
            </div>`
          : nothing}
      <div class="field">
        ${/* 1.221.0 (um nome para cada coisa, como na rotina, no remédio e na conta): Repete, Todo dia, Toda semana… */ ""}
        <span class="flabel">Repete<span class="fl-val">· ${f.cada ? `A cada ${quanto(f.cada)}` : repeteNome(f.repeat)}</span></span>
        <div class="seg seg-grid rep-seg" role="radiogroup" aria-label="Repete">${REPEATS.map((r) => {
          const on = !f.cada && f.repeat === r.id;
          return html`<button type="button" class=${on ? "on" : ""} role="radio" aria-checked=${on ? "true" : "false"} @click=${() => this._setForm(this._repetePronta(f, r.id))}>${icon(r.id ? "repeat" : "x")}<span>${repeteNome(r.id)}</span></button>`;
        })}${/* 1.219.0: o Outro abre com a unidade da que estava marcada (o Toda semana, a cada 2 semanas) */ ""}${outroBotao({ seg: true, on: !!f.cada, abre: () => !f.cada && this._setForm(this._repeteCada(f, { n: 2, unit: cadaDaRegra(`FREQ=${f.repeat || "WEEKLY"}`).unit })) })}</div>
        ${f.cada ? outroLinha({ e: f.cada, max: CADA_MAX, antes: "A cada", rotulo: "De quanto em quanto tempo se repete", muda: (e) => this._setForm(this._repeteCada(f, e)) }) : nothing}
        ${f.repeat === "WEEKLY" ? this._renderWeekDays(f) : nothing}
        ${f.rrule && freqOf(f.rrule) === f.repeat && f.repeat !== "WEEKLY" && (!f.cada || cadaVale(f.cada)) && rruleLabel(f.rrule) !== (f.cada ? `A cada ${quanto(f.cada)}` : (REPEATS.find((r) => r.id === f.repeat) || {}).label) ? html`<div class="field-hint">${icon("repeat")}<span>${rruleLabel(f.rrule)}</span></div>` : nothing}
        ${this._curtos(f.repeat)}
      </div>
      ${this._renderAvisarAntes(f)}
      ${/* 1.238.0: com a Hora de sair ligada, o Local aparece também sem o Local e observações */ ""}
      ${this._app("event_details", false) === true || f.details || this._sairOn()
        ? html`<div class="field fold-txt">
              <span class="flabel">Local${(f.location || "").trim() ? html`<span class="fl-val">· ${f.location.trim()}</span>` : nothing}</span>
              <textarea class="grow" rows="1" aria-label="Local" .value=${f.location} placeholder="Endereço, sala ou link" @keydown=${(e) => e.key === "Enter" && !e.shiftKey && e.preventDefault()} @input=${(e) => this._setForm({ location: e.target.value })} @change=${() => this._sairMudouLocal()}></textarea>
            </div>
            ${this._renderHoraSair(f)}`
        : nothing}
      ${this._app("event_details", false) === true || f.details
        ? html`<div class="field fold-txt">
              <span class="flabel">Observações${(f.notes || "").trim() ? html`<span class="fl-val">· ${f.notes.trim().split("\n")[0]}</span>` : nothing}</span>
              <textarea rows="3" aria-label="Observações" .value=${f.notes} placeholder="Detalhes, o que levar…" @input=${(e) => this._setForm({ notes: e.target.value })}></textarea>
            </div>`
        : nothing}
      <div class="sheet-actions">
        ${f.mode === "add" && !f.dup ? html`<button class="btn outline outro" ?disabled=${f.saving} @click=${() => this._saveForm(true)}>${icon("plus")}Adicionar e abrir outro</button>` : nothing}
        <button class="btn primary" ?disabled=${f.saving} @click=${() => this._saveForm()}>${icon(f.mode === "add" ? "plus" : "check")}${f.saving ? "Salvando…" : f.mode === "add" ? "Adicionar" : "Salvar"}</button>
      </div>
    `;
  }

  _renderScope() {
    const f = this._form;
    const edit = f.action === "edit";
    const opt = (k, title, sub, danger = false) => html`<button class="imp-opt ${danger ? "danger" : ""}" ?disabled=${!!f.saving} @click=${() => this._applyScope(k)}>
      <span class="imp-ic">${icon(k === "one" ? "calendar-check" : k === "future" ? "calendar-range" : "calendar-x")}</span>
      <span class="imp-tx"><b>${title}</b><small>${sub}</small></span>${icon("chevron-right")}
    </button>`;
    return html`
      ${this._sheetHead(edit ? "Mudar evento que se repete" : "Apagar evento que se repete")}
      <p class="sheet-note top">“${clip(f.title, 40)}” se repete. O que você quer ${edit ? "mudar" : "apagar"}?</p>
      <div class="imp-options">
        ${opt("one", "Só este evento", edit ? "Os outros continuam como estão" : "Os outros continuam na agenda")}
        ${opt("future", "Este e os próximos", edit ? "Os anteriores ficam como estavam" : "Os anteriores continuam na agenda")}
        ${edit ? nothing : opt("all", "Toda a série", "Apaga todas as repetições", true)}
      </div>
    `;
  }

  _renderConfirm() {
    const f = this._form;
    const ic = f.icon || (/^Apagar/.test(f.label) ? "trash" : /^Restaurar/.test(f.label) ? "archive-restore" : /^Importar/.test(f.label) ? "upload" : /^Pular/.test(f.label) ? "skip-forward" : "circle-alert");
    // 1.221.0: andando, o botão diz o que está fazendo («Restaurando…»)
    return html`
      <div class="sheet-head"><h3 class="display">${icon(ic, "sh-ic")}${f.title}</h3></div>
      <p class="confirm-text">${f.text}</p>
      <div class="sheet-actions">
        <button class="btn outline" ?disabled=${!!f.andando} @click=${() => this._fechar()}>${icon("x")}Cancelar</button>
        <button class="btn ${f.danger || /^Apagar/.test(f.label) ? "danger" : "primary"}" ?disabled=${!!f.andando} @click=${() => f.run()}>${icon(ic)}${f.andando || f.label}</button>
      </div>
    `;
  }

  _renderImportSheet() {
    const f = this._form;
    const aiOn = this._aiOn();
    const ai = aiOn ? this._ai || {} : {};
    const writable = this._writable();
    const target = this._cal(f.target);
    const toPick = () => {
      this._importToken = 0;
      if (this._parentSheet) return this._fechar(); // 1.137.2: aberta do Novo › Evento, volta para ele
      if (this._passo && history.state && history.state.rvStep) return history.go(history.state.rvOver ? -2 : -1);
      this._setForm({ step: "pick", error: null, note: null });
    };
    const error = f.error ? html`<div class="imp-error">${icon("circle-alert")}<span>${f.error}</span></div>` : nothing;
    const thumbs = f.images && f.images.length ? html`<div class="thumbs">${f.images.map((img) => (img.pdf ? html`<span class="thumb-pdf" title=${img.nome || "PDF"}>${icon("file-text")}</span>` : html`<img src=${img.url} alt="" width="72" height="72" decoding="async" />`))}</div>` : nothing;
    const aiHint = html`<div class="imp-error soft">${icon("sparkles")}<span>${ai.reason || "Para ler mensagens e fotos, o Home Assistant precisa de uma integração de IA com tarefa de IA."}
      <button class="text-btn inline" @click=${() => this._goAiSettings()}>${icon("sparkles")}Ver IA</button></span></div>`;

    if (f.step === "voice") return this._renderVoiceStep(toPick);
    if (f.step === "text") {
      return html`
        ${this._sheetHead(f.heard ? "O que você disse" : "Colar mensagem", toPick)}
        <label class="field" data-sem-dobrar>
          <span class="flabel">Mensagem</span>
          <textarea rows="7" .value=${f.text} placeholder="Cole aqui o convite, a mensagem do WhatsApp ou o e-mail…" @input=${(e) => this._setForm({ text: e.target.value, error: null })}></textarea>
        </label>
        ${error} ${!ai.ready ? aiHint : nothing}
        <div class="sheet-actions">
          ${this._clipOk() ? html`<button class="btn outline" @click=${() => this._pasteClipboard()}>${icon("clipboard-paste")}Colar</button>` : nothing}
          <button class="btn primary" ?disabled=${!(f.text || "").trim() || !ai.ready} @click=${() => this._readText()}>${icon("sparkles")}${f.tipo ? "Ler a mensagem" : "Encontrar eventos"}</button>
        </div>
        
      `;
    }
    if (f.step === "loading") {
      return html`
        ${this._sheetHead("Lendo…")}
        ${thumbs}
        <div class="imp-loading"><span class="spin">${icon("loader-circle")}</span><span>${f.loadingText || "Lendo…"}</span></div>
        <div class="sheet-actions"><button class="btn outline" @click=${() => ((this._importToken = 0), this._setForm({ step: f.prevStep || "pick" }))}>${icon("x")}Cancelar</button></div>
      `;
    }
    if (f.step === "review") {
      const chosen = f.items.filter((i) => i.on && (i.title || "").trim()).length;
      const from = f.provider === "ics" ? `do arquivo ${clip(f.fileName || ".ics", 28)}` : f.provider ? `lidos por ${f.provider}` : "";
      const la = f.items.filter((i) => i.la).length;
      const sobraram = f.items.length > 0 && f.items.every((i) => i.pedido); // (o _importAdd: os que não entraram)
      const now = new Date();
      return html`
        ${this._sheetHead("Revisar eventos", toPick)}
        ${thumbs}
        ${f.heard ? html`<p class="heard">${icon("mic")}<span>“${f.heard}”</span></p>` : nothing}
        <p class="sheet-note top">${sobraram ? plural(f.items.length, "evento não entrou", "eventos não entraram") : `${plural(f.items.length, "evento encontrado", "eventos encontrados")}${f.provider === "ics" && from ? ` · ${from}` : ""}`}.${la ? ` ${la === f.items.length ? (la === 1 ? "Já está" : "Todos já estão") : la === 1 ? "1 já está" : `${la} já estão`} ${noCal(this, target)}.` : ""}</p>
        ${error}
        ${f.note ? html`<div class="imp-error soft">${icon(f.provider === "ics" ? "circle-alert" : "sparkles")}<span>${f.note}</span></div>` : nothing}
        <div class="rv-list">
          ${f.items.map(
            (it, i) => html`<div class="rv-card ${it.on ? "" : "off"}">
              <div class="rv-top">
                <button class="check ${it.on ? "on" : ""}" role="checkbox" aria-checked=${it.on ? "true" : "false"} aria-label="Incluir" @click=${() => this._setItem(i, { on: !it.on, mexido: true })}>${icon("check")}</button>
                <textarea class="rv-title" rows="1" data-size="off" .value=${it.title} aria-label="Título" @keydown=${(e) => e.key === "Enter" && !e.shiftKey && e.preventDefault()} @input=${(e) => this._setItem(i, { title: e.target.value })}></textarea>
                <button class="icon-btn mini" aria-label="Tirar item" @click=${() => this._setForm({ items: f.items.filter((_, j) => j !== i) })}>${icon("x")}</button>
              </div>
              <div class="rv-when">
                ${dateField(it.date, (v) => this._setItem(i, { date: v }), { label: "Data", cls: "sm", weekStart: this._app("week_start", 1) })}
                ${it.start
                  ? html`<span class="rv-times">${timeField(it.start, (v) => this._setItem(i, { start: v }), { label: "Começa", cls: "sm" })}<span>–</span>${timeField(it.end, (v) => this._setItem(i, { end: v }), { label: "Termina", cls: "sm" })}</span>`
                  : html`<button class="pick ghost" @click=${() => this._setItem(i, { start: "09:00", end: "10:00" })}>${icon("clock")}<span>Dia todo</span></button>`}
              </div>
              <p class="rv-meta">${cap(dayLabel(fromYmd(it.date), now))}${it.end_date ? ` até ${dateShort(fromYmd(it.end_date), now)}` : ""}${it.location ? ` · ${it.location}` : ""}${it.repeat || it.rrule ? ` · ${it.rrule ? rruleLabel(it.rrule) : REPEATS.find((r) => r.id === it.repeat.toUpperCase()).label}` : ""}${it.la ? " · já está no calendário" : ""}</p>
              ${it.erro ? html`<div class="imp-error">${icon("circle-alert")}<span>${it.erro}</span></div>` : nothing}
            </div>`,
          )}
        </div>
        ${ai.images && f.provider !== "ics"
          ? html`<div class="more-row">
              <button class="pick" @click=${() => this._pickFiles("photos")}>${icon("images")}<span>Mais fotos</span></button>
              <button class="pick" @click=${() => this._openCamera()}>${icon("scan-text")}<span>Digitalizar mais</span></button>
            </div>`
          : nothing}
        ${writable.length > 1
          ? html`<div class="field">
              <span class="flabel">Adicionar em</span>
              <div class="chip-row">${writable.map((c) => html`<button class="pick list ${f.target === c.id ? "on" : ""}" style=${corCal(this, c)} @click=${() => (this._setForm({ target: c.id, items: f.items.map((x) => ({ ...x, erro: "" })) }), f.provider === "ics" && this._icsConfere())}><span class="dot"></span><span>${this._calLabel(c)}</span></button>`)}</div>
            </div>`
          : nothing}
        <div class="sheet-actions">
          ${this._parentSheet
            ? nothing
            : html`<button class="btn outline outro" ?disabled=${!chosen || f.adding || f.conferindo} @click=${() => this._importAdd(true)}>${icon("plus")}Adicionar e abrir outro</button>`}
          <button class="btn primary" ?disabled=${!chosen || f.adding || f.conferindo} @click=${() => this._importAdd()}>
            ${icon("plus")}${f.adding ? "Adicionando…" : f.conferindo ? "Conferindo o calendário…" : chosen ? `Adicionar ${plural(chosen, "evento", "eventos")}` : "Nada marcado"}
          </button>
        </div>
      `;
    }
    return html`
      ${this._sheetHead("Trazer eventos")}
      <div class="imp-options">
        ${aiOn ? html`<button class="imp-opt" ?disabled=${!ai.ready} @click=${() => (this._passoEntra(), this._setForm({ step: "text", error: null }), this._focusSheetText())}>
          <span class="imp-ic">${icon("message-square-text")}</span><span class="imp-tx"><b>Colar mensagem</b><small>WhatsApp, e-mail, convite</small></span>${icon("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!ai.images} @click=${() => this._pickFiles("photos")}>
          <span class="imp-ic">${icon("images")}</span><span class="imp-tx"><b>Escolher fotos ou PDF</b><small>Prints, fotos da galeria ou um PDF</small></span>${icon("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!ai.images} @click=${() => this._openCamera()}>
          <span class="imp-ic">${icon("scan-text")}</span><span class="imp-tx"><b>Digitalizar com IA</b><small>${this._camOk() ? "Fotografe um convite ou cartão de consulta" : "Precisa de endereço seguro"}</small></span>${icon("chevron-right")}
        </button>` : nothing}
        <button class="imp-opt" @click=${() => this._pickFiles("ics")}>
          <span class="imp-ic">${icon("file-text")}</span><span class="imp-tx"><b>Arquivo .ics</b><small>Convite de e-mail ou exportação de outra agenda</small></span>${icon("chevron-right")}
        </button>
      </div>
      ${aiOn && !ai.images ? aiHint : nothing}
      ${error}
    `;
  }

  _renderCalSheet() {
    const f = this._form;
    const c = this._cal(f.id);
    if (!c) return this._sheetHead("Calendário");
    const color = colorById(f.color) || c.color;
    return html`
      ${this._sheetHead("Personalizar")}
      <div class="preview-tile" style=${colorVars(color, this._dark)}>
        <span class="tile">${icon(c.icon)}</span>
        <span class="lc-main"><span class="lc-title">${(f.name || "").trim() || c.origName}</span><span class="lc-meta">${c.group}${c.device ? ` · ${c.device}` : ""}</span></span>
      </div>
      <label class="field" data-sem-dobrar>
        <span class="flabel">Nome no app</span>
        <input type="text" maxlength="60" .value=${f.name} placeholder=${c.origName} @input=${(e) => this._setForm({ name: e.target.value })} />
      </label>
      ${this._renderCalDono(c)}
      <div class="field">
        <span class="flabel">Cor</span>
        ${colorPicker({ palette: PALETTE, value: color.id, rotulo: "Cor", onPick: (id) => this._setForm({ color: id }) })}
      </div>
      ${'' /* 1.155.0 (o dono: "mostrar na agenda e abrir tela padrao devem estar dentro de uma sessão de opções, igual outros
         apps"): o campo Opções, com os dois no quadro recuado (o .opt-rows do Personalizar do ResolvIA; o PADROES.md, «Itens
         dentro de um campo») */}
      <div class="field" data-f="opcoes">
        <span class="flabel">Opções</span>
        <div class="opt-rows">
          <div class="row">
            <div class="grow"><div class="label">Mostrar na agenda</div><div class="hint">${c.canCreate ? (c.canUpdate ? "Cria e edita eventos" : "Cria eventos") : "Só leitura"} · <code>${c.id}</code></div></div>
            <label class="switch"><input type="checkbox" switch role="switch" .checked=${!f.hidden} @change=${(e) => this._setForm({ hidden: !e.target.checked })} aria-label="Mostrar na agenda" /><span class="track"></span></label>
          </div>
          ${this._isAdmin() ? html`<button class="ha-row" @click=${() => this._openInHA(`/calendar?entity_id=${c.id}`)}>${icon("external-link")}Abrir na tela padrão do HA</button>` : nothing}
        </div>
      </div>
      <div class="sheet-actions">
        <button class="btn outline" @click=${() => this._setForm({ name: "", color: null, hidden: false })}>${icon("rotate-ccw")}Padrão</button>
        <button class="btn primary" @click=${() => this._saveCalSheet()}>${icon("check")}Salvar</button>
      </div>
    `;
  }

  /** 1.154.0: De quem é o calendário (só nos que aceitam eventos novos): as pessoas, sem os pets, e Ninguém. */
  _renderCalDono(c) {
    const pessoas = ((this._ix && this._ix().people) || []).filter((p) => !p.pet);
    if (!c.canCreate || !pessoas.length) return nothing;
    const f = this._form;
    const bt = (nome, label, av) => html`<button class="pick person ${nome ? "list" : ""} ${foldText(f.dono || "") === foldText(nome) ? "on" : ""}" style=${corPessoa(this, nome)} @click=${() => this._setForm({ dono: nome })}><span class="avatar sm">${av}</span><span>${label}</span></button>`;
    return html`<div class="field cal-dono">
      <span class="flabel">De quem</span>
      <div class="chip-row">${pessoas.map((p) => bt(p.name, p.name, p.name.trim().charAt(0).toUpperCase()))}${bt("", "Ninguém", icon("users"))}</div>
    </div>`;
  }

  _renderExportSheet() {
    const f = this._form;
    const cals = this._cals();
    const outro = f.range === "outro";
    const [a, b] = this._exportRange(f.range, f);
    const url = f.cals.length ? this.api.exportUrl({ calendars: f.cals, start: isoLocal(a), end: isoLocal(b) }) : null;
    const toggle = (id) => this._setForm({ cals: f.cals.includes(id) ? f.cals.filter((x) => x !== id) : [...f.cals, id] });
    return html`
      ${this._sheetHead("Exportar agenda")}
      <div class="field">
        <span class="flabel">Calendários</span>
        <div class="chip-row">${cals.map((c) => html`<button class="pick list ${f.cals.includes(c.id) ? "on" : ""}" style=${corCal(this, c)} @click=${() => toggle(c.id)}><span class="dot"></span><span>${this._calLabel(c)}</span></button>`)}</div>
      </div>
      <div class="field">
        <span class="flabel">Período</span>
        <div class="chip-row">
          ${[
            ["3m", "Próximos 3 meses"],
            ["12m", "Próximos 12 meses"],
            ["year", "Do ano passado ao ano que vem"],
          ].map(([k, label]) => html`<button class="pick ${f.range === k ? "on" : ""}" @click=${() => this._setForm({ range: k })}>${icon("calendar-range")}<span>${label}</span></button>`)}
          ${/* 1.219.0: o Outro abre com as datas do que estava marcado */ ""}
          ${outroBotao({ on: outro, dito: outro ? datasTexto(f.de, f.ate) : "", abre: () => !outro && this._setForm({ range: "outro", de: ymd(a), ate: ymd(addDays(b, -1)) }) })}
        </div>
        ${outro ? datasLinha({ de: f.de, ate: f.ate, max: 730, limite: "Até 2 anos por vez.", semana: this._app("week_start", 1), bid: "exp", muda: (d) => this._setForm(d) }) : nothing}
      </div>
      <p class="sheet-note">O que se repete vai uma vez só, com a repetição. Abre no Google Agenda, no Outlook e no iPhone.</p>
      <div class="sheet-actions">
        ${url && this.api.exportUrl({ calendars: ["calendar.x"], start: "a", end: "b" })
          ? html`<a class="btn primary" href=${url} download @click=${() => setTimeout(() => this._closeSheet(), 300)}>${icon("download")}Baixar .ics</a>`
          : html`<button class="btn primary" ?disabled=${!url} @click=${() => this._showToast("Na prévia os arquivos não são baixados.")}>${icon("download")}Baixar .ics</button>`}
      </div>
    `;
  }

  _renderOutlookSheet() {
    const admin = this._isAdmin();
    return html`
      ${this._sheetHead("Outlook no Home Assistant")}
      <p class="sheet-note top">O CronologIA mostra o Outlook quando ele está no Home Assistant. Há dois caminhos:</p>
      <div class="help-card">
        <b>${icon("briefcase")}MS365 Calendar (HACS)</b>
        <p>Cria calendários normais no Home Assistant e, com a opção de editar ligada, deixa <b>criar, mudar e apagar</b> eventos do Outlook por aqui. Precisa de um registro de app no Microsoft Entra (Azure), que é gratuito; desde 2024 isso pede uma conta de trabalho/escola ou um diretório do Entra.</p>
        <a class="text-btn" href="https://rogerselwyn.github.io/MS365-Calendar/" target="_blank" rel="noopener noreferrer">Ver o passo a passo ${icon("external-link", "sm")}</a>
      </div>
      <div class="help-card">
        <b>${icon("link")}Link .ics publicado</b>
        <p>No Outlook na web: Configurações › Calendário › Calendários compartilhados › Publicar um calendário, e copie o link ICS. No Home Assistant, adicione um <b>Calendário remoto</b> com esse link. É só leitura e atualiza uma vez por dia.</p>
        ${admin ? html`<button class="text-btn" @click=${() => this._openInHA("/config/integrations/dashboard/add?domain=remote_calendar")}>Adicionar calendário remoto ${icon("chevron-right", "sm")}</button>` : nothing}
      </div>
      <p class="sheet-note">Dica: vinculando a mesma agenda (Google ou Outlook) no app da Alexa, o que você pedir por voz também aparece aqui.</p>
    `;
  }

  _renderNoCalSheet() {
    return html`
      ${this._sheetHead("Nenhum calendário aceita eventos")}
      <p class="sheet-note top">Os calendários daqui são só de leitura. Adicione um que aceite edição:</p>
      ${this._renderAddCalendars()}
    `;
  }

  _renderCamera() {
    const c = this._cam;
    if (!c) return nothing;
    const n = c.shots.length;
    return html`
      <div class="cam" role="dialog" aria-label="Digitalizar com IA">
        <video playsinline muted autoplay></video>
        ${c.flash ? html`<div class="cam-flash" .key=${c.flash}></div>` : nothing}
        <div class="cam-top">
          <button class="cam-btn" aria-label="Fechar" @click=${() => this._closeCamera()}>${icon("x")}</button>
          <span class="cam-title">${c.chat ? "Tirar foto" : "Digitalizar com IA"}</span>
          ${c.torchOk ? html`<button class="cam-btn ${c.torch ? "on" : ""}" aria-label="Lanterna" @click=${() => this._toggleTorch()}>${icon("zap")}</button>` : html`<span class="cam-btn ghost"></span>`}
        </div>
        ${c.status === "error"
          ? html`<div class="cam-msg">${icon("camera")}<p>${c.error}</p><button class="btn primary" @click=${() => this._cameraFallback()}>${icon("images")}Escolher foto</button></div>`
          : html`<div class="cam-frame"><i></i><i></i><i></i><i></i></div>
              <p class="cam-hint">${c.status === "starting" ? "Abrindo a câmera…" : n ? `${plural(n, "foto", "fotos")}. Fotografe outra ou toque em Pronto.` : "Enquadre o convite ou o cartão e toque no botão"}</p>`}
        <div class="cam-bottom">
          <div class="cam-shots">${c.shots.slice(-3).map((s) => html`<img src=${s.url} alt="" width="44" height="44" decoding="async" />`)}${n > 3 ? html`<span>+${n - 3}</span>` : nothing}</div>
          <button class="cam-shutter" aria-label="Fotografar" ?disabled=${c.status !== "live" || n >= 6} @click=${() => this._shoot()}><span></span></button>
          <button class="cam-done" ?disabled=${!n} @click=${() => this._useShots()}>${icon("check")}Pronto${n ? ` (${n})` : ""}</button>
        </div>
      </div>
    `;
  }

  _renderToast() {
    if (!this._toast) return nothing;
    const t = this._toast;
    return html`<div class="toast ${this._sheet ? "has-sheet" : ""}" role="status">
      <span>${t.text}</span>
      ${t.action
        ? html`<button @click=${() => {
            this._toast = null;
            t.action.run();
          }}>${icon(t.action.icon || (t.action.label === "Desfazer" ? "undo-2" : "arrow-right"))}${t.action.label}</button>`
        : nothing}
    </div>`;
  }
}

if (!customElements.get("cronologia-app")) customElements.define("cronologia-app", CronologiaApp);

export { CronologiaApp };
