// Ferramentas do CronologIA para o CorrerIA (o WhatsApp, e o Claude e o Gemini como servidor MCP da casa):
// ler a agenda e gravar nela. O CorrerIA lista as ferramentas (GET /api/integracao/ferramentas) e chama uma
// (POST {nome, argumentos, pessoa, cliente}); aqui ficam a lista e as regras. As gravações usam as mesmas
// funções da tela e do servidor (criar, mudar e apagar eventos pelo Home Assistant; Feito, Pular, Desfazer,
// manutenção feita e pontos pelo Home), e a tela se atualiza como quando outra pessoa muda algo.
// Each tool: {nome, titulo, descricao, entrada (JSON Schema), grava, apaga}. chamar() -> {texto, grava}.
import { parseKind, buildDescription, occurrenceKey, KINDS, foldText, namesOf, everyLabel, parseEvery, parseMoney, formatMoney, addEvery, isoWithOffset, ymdOf, periodInfo, cleanAway, PERIODS, personCalendar, cadaVale, cadaDaRegra, rruleDe, vezSeguinte, CADA_MAX, MAX_REVEZA } from "./kinds.js";
import { dizQuem } from "./reveza.js";
import { noDiaCerto, diaDoFim, fimDoMes, comFimDoMes, noFimDoMes, fimDoMesTexto } from "./repeticao.js";
import { scoreSettings, scoreEvery } from "./score.js";
import { asActor } from "./actor.js";
import { antesPedido, antesTexto, avisaSozinho } from "./avisar.js";
import { chegarPedido, chegarTexto, podeSair } from "./sair.js";
import { NAO_SAIR } from "./hora-de-sair.js";
import { foneBonito, foneLimpo, limpaDiarista, PALAVRA } from "./diarista-regras.js";
import { REGIOES } from "./inmet.js";
import { tempoTexto } from "./tempo-evento.js";
import { MIMES, correriaFiles, noArquivo } from "./anexos.js";
import { COLORS, LATE_MAX } from "./store.js";
import { entre as feriadosEntre, proximos as proximosFeriados } from "./feriados.js";
import { feitaTexto, JANELA, MIN_PULOS, MIN_TAXA, RAZAO } from "./esquecidas.js";
import { ROTULOS } from "./arquivos.js";
import { medKey, PERFIS } from "./medinfo.js";
import { acabaTexto, quantoTexto, numeroDe, TEM_MAX, SAI_MAX } from "./estoque.js";
import { pagarCom } from "./gerencia.js";
import { argumentoDesconhecido } from "./correria.js";

const DAY = 86400000;
const MAX_DIAS = 400; // a busca da agenda: até 400 dias
const MAX_LISTA = 500;
const WEEKDAY = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const TIPOS = ["compromisso", "remedio", "rotina", "conta", "manutencao"];
const REPETE = { nao: "", diario: "FREQ=DAILY", semanal: "FREQ=WEEKLY", mensal: "FREQ=MONTHLY", anual: "FREQ=YEARLY" };
// 1.231.0 (CR-R41): onde a repetição de todo mês cai (o fimDoMes do lib/repeticao.js; dia: o dia da data, como sempre foi)
const NO_MES = { dia: "dia", ultimo_dia: "ultimo", ultimo_dia_util: "util" };
const noMesPedido = (v) => {
  if (v == null || v === "") return "";
  if (!Object.hasOwn(NO_MES, v)) throw erro(`no_mes: ${Object.keys(NO_MES).join(", ")}.`);
  return NO_MES[v];
};
const SO_MENSAL = "no_mes vale só na repetição de todo mês (repete mensal, ou a_cada em meses).";
// 1.219.0 (o Outro das frequências da tela): o a_cada, no lugar do repete
const A_CADA = "de quanto em quanto tempo se repete, no lugar de repete (ex.: 10 dias, 2 semanas, 3 meses, 2 anos)";
const MAXIMOS = `até ${CADA_MAX.dias} dias, ${CADA_MAX.semanas} semanas, ${CADA_MAX.meses} meses ou ${CADA_MAX.anos} anos`;
const F = { CREATE: 1, DELETE: 2, UPDATE: 4 };

export const INSTRUCOES =
  "CronologIA: a agenda da família no Home Assistant (compromissos dos calendários, rotinas da casa, remédios, contas, manutenção e o placar de pontos). " +
  "Datas AAAA-MM-DD (aceita hoje e amanhã) e horários HH:MM. Comece por cronologia_resumo: os ids que ele mostra servem nas outras ferramentas. " +
  "Cada compromisso diz de quem é (de: a pessoa do calendário, ou casa); o de outra pessoa não é de quem pergunta: diga de quem é. " +
  "Antes de gravar, diga à pessoa o que vai ser feito.";

/** A wrong argument: the AI reads the message (it says what is valid) and tries again (400). */
export class ErroFerramenta extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}
const erro = (m) => new ErroFerramenta(m);
const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
// errors of home.js, gerencia.js and the calendar commands of Home Assistant that mean "not like this"
const ERROS_DA_REGRA = new Set(["invalid_format", "not_found", "not_supported", "away", "gerencia_off", "no_gerencia", "gerencia_error"]);

// ------------------------------------------------------------------ the list

const obj = (props, required = []) => ({ type: "object", properties: props, required, additionalProperties: false });
const DATA = { type: "string", description: "AAAA-MM-DD (ou hoje, amanhã)." };
const HORA = { type: "string", description: "HH:MM" };
const ID = { type: "string", description: "O id (de cronologia_resumo ou cronologia_agenda)." };
const ESCOPO = (todos) => ({ type: "string", enum: todos ? ["este", "este_e_proximos", "todos"] : ["este", "este_e_proximos"], description: `Num evento que se repete: só este dia (padrão), este e os próximos${todos ? " ou a série toda" : ""}.` });

export const FERRAMENTAS = [
  {
    nome: "resumo",
    titulo: "Hoje na agenda",
    grava: false,
    descricao:
      "Visão geral de agora: os compromissos de hoje e de amanhã, os remédios de hoje (tomados ou não), as rotinas da casa de hoje (feitas, puladas, atrasadas), as contas perto do vencimento, a manutenção da casa, o placar, as férias e a rotina mais esquecida (as outras em cronologia_rotinas_esquecidas). Comece por aqui: os ids servem nas outras ferramentas.",
    entrada: obj({}),
  },
  {
    nome: "agenda",
    titulo: "Agenda",
    grava: false,
    descricao:
      "Os eventos dos calendários num período (cada repetição no seu dia), com o calendário, o local, as observações e o modelo (remédio, rotina, conta, manutenção). Sem período, de hoje a 7 dias. O id serve para editar ou apagar.",
    entrada: obj({
      de: DATA,
      ate: DATA,
      busca: { type: "string", description: "Parte do título, do local ou das observações." },
      calendario: { type: "string", description: "Id ou nome do calendário (de cronologia_cadastros)." },
      limite: { type: "integer", minimum: 1, maximum: MAX_LISTA, description: "Padrão: 200." },
    }),
  },
  {
    nome: "cadastros",
    titulo: "Calendários e cadastros",
    grava: false,
    descricao:
      "Os calendários (o que cada um deixa fazer e qual é o padrão para criar), o que está cadastrado (remédios, rotinas, contas e manutenções, com a repetição, a próxima vez e, nas rotinas e manutenções, os cômodos e os equipamentos), as pessoas da casa e os deméritos do placar.",
    entrada: obj({
      // 1.108.0: for the Ronda da casa of the CorrerIA (the routines of one room)
      comodo: { type: "string", description: "Só as rotinas e as manutenções deste cômodo (o nome, como no InventarIA)." },
    }),
  },
  {
    nome: "placar",
    titulo: "Placar",
    grava: false,
    descricao:
      "O placar de pontos do período (quem lidera, os prêmios), o extrato do que deu ou tirou pontos e os períodos anteriores. antes: um período que já fechou (1 o anterior, 2 o de antes…), com os pontos, quem venceu, o prêmio e o extrato dele. anteriores: quantos períodos fechados listar (padrão 5).",
    entrada: obj({
      limite: { type: "integer", minimum: 1, maximum: 100, description: "Linhas do extrato. Padrão: 30." },
      antes: { type: "integer", minimum: 0, maximum: 104, description: "0 (padrão): o período de agora. 1: o anterior; 2: o de antes; e assim por diante." },
      anteriores: { type: "integer", minimum: 1, maximum: 104, description: "Quantos períodos fechados listar. Padrão: 5." },
    }),
  },
  {
    nome: "criar_compromisso",
    titulo: "Criar compromisso",
    grava: true,
    descricao:
      "Cria um evento num calendário: um compromisso ou lembrete (padrão) ou um modelo: remedio (precisa do horário; um horário por chamada), rotina da casa, conta a pagar (dia todo, com valor) ou manutencao (a cada X; a próxima vem da última vez). Sem inicio, fica no dia todo. O compromisso de uma pessoa: quem (vai para o calendário dela). Sem quem nem calendario, o padrão (ou um com o nome do modelo, como Remédios ou Casa).",
    entrada: obj(
      {
        titulo: { type: "string" },
        tipo: { type: "string", enum: TIPOS, description: "Padrão: compromisso." },
        data: { type: "string", description: "AAAA-MM-DD (ou hoje, amanhã); sem data, hoje. manutencao: a próxima vez; sem data, a ultima_vez mais o a_cada." },
        inicio: HORA,
        fim: { type: "string", description: "HH:MM; sem fim, 1 hora depois (remédio 15 min, rotina 30 min)." },
        data_fim: { type: "string", description: "Último dia de um evento de dia todo com vários dias (AAAA-MM-DD)." },
        repete: { type: "string", enum: Object.keys(REPETE), description: "Padrão: nao; remédio e rotina: diario; conta: mensal." },
        no_mes: { type: "string", enum: Object.keys(NO_MES), description: "Na repetição de todo mês, onde cai: no dia da data (padrão), no último dia do mês ou no último dia útil (de segunda a sexta). A data vai para esse dia, no mês dela." },
        repete_ate: { type: "string", description: "Último dia da repetição (AAAA-MM-DD); sem, para sempre." },
        calendario: { type: "string", description: "Id ou nome do calendário." },
        local: { type: "string" },
        notas: { type: "string" },
        quem: { type: "string", description: "compromisso: de quem é (vai para o calendário da pessoa); remedio: quem toma; rotina e manutencao: quem faz." },
        revezam: { type: "array", items: { type: "string" }, maxItems: MAX_REVEZA, description: "rotina: quem se reveza, na ordem da vez (2 pessoas ou mais), no lugar do quem. A vez passa quando a rotina fica feita." },
        dose: { type: "string", description: "remedio: a dose (ex.: 1 comprimido)." },
        pontos: { type: "integer", minimum: 0, maximum: 1000, description: "rotina e manutencao: pontos no placar." },
        periodo: { type: "string", enum: PERIODS.map((p) => p.id), description: "rotina sem horário: a parte do dia." },
        volta_dias: { type: "integer", minimum: 1, maximum: 365, description: "rotina que volta N dias depois de feita (em vez de repete)." },
        pular_feriados: { type: "boolean", description: "rotina: no feriado nacional não fica pendente nem atrasada (o Pular feriados da tela)." },
        tocar_no_silencioso: { type: "boolean", description: "remedio: se ninguém marcar Tomei, o segundo aviso toca como um despertador, também com o celular no silencioso (o Tocar no silencioso da tela)." },
        avisar_antes: { type: "string", description: "compromisso: quanto antes o celular da pessoa do calendário avisa (o Avisar antes da tela): 10 minutos, 1 hora, 2 dias; no dia (às 9h, só no de dia todo); nao tira. Não vale num calendário do Google nem do Outlook, que já avisam." },
        chegar: { type: "string", description: "compromisso com hora e local: o celular avisa a hora de sair de casa, com o trânsito, para chegar na hora, 10 minutos antes, 2 horas antes (o Avisar a hora de sair da tela); nao tira." },
        valor: { type: "number", exclusiveMinimum: 0, description: "conta: o valor em reais." },
        a_cada: { type: "string", description: `manutencao: de quanto em quanto tempo (ex.: 15 dias, 6 meses, 1 ano). Padrão: 6 meses. Nos outros: ${A_CADA}.` },
        ultima_vez: { type: "string", description: "manutencao: quando foi feita pela última vez (AAAA-MM-DD); padrão: hoje." },
      },
      ["titulo"],
    ),
  },
  {
    nome: "editar_compromisso",
    titulo: "Editar compromisso",
    grava: true,
    descricao: "Muda um evento (só o que vier). Num modelo, muda também quem, dose, tocar_no_silencioso (remédio), pontos, comodos, pular_feriados (rotina) ou valor. Mudar a data ou o início mantém a duração. repete muda a repetição deste dia em diante (uma rotina, um remédio, uma conta que se repete; nao: este é o último).",
    entrada: obj(
      {
        id: ID,
        titulo: { type: "string" },
        data: DATA,
        inicio: HORA,
        fim: HORA,
        dia_todo: { type: "boolean" },
        local: { type: "string", description: "Vazio tira o local." },
        notas: { type: "string", description: "As observações. Vazio tira." },
        quem: { type: "string" },
        revezam: { type: "array", items: { type: "string" }, maxItems: MAX_REVEZA, description: "rotina: quem se reveza, na ordem da vez (2 pessoas ou mais); vazio: ninguém mais se reveza." },
        dose: { type: "string" },
        pontos: { type: "integer", minimum: 0, maximum: 1000 },
        comodos: { type: "array", items: { type: "string" }, description: "Os cômodos de uma rotina ou manutenção, pelo nome (os de cronologia_cadastros); vazio tira." },
        pular_feriados: { type: "boolean", description: "rotina: no feriado nacional não fica pendente nem atrasada (o Pular feriados da tela)." },
        tocar_no_silencioso: { type: "boolean", description: "remedio: se ninguém marcar Tomei, o segundo aviso toca como um despertador, também com o celular no silencioso (o Tocar no silencioso da tela)." },
        avisar_antes: { type: "string", description: "compromisso: quanto antes o celular da pessoa do calendário avisa (o Avisar antes da tela): 10 minutos, 1 hora, 2 dias; no dia (às 9h, só no de dia todo); nao tira. Não vale num calendário do Google nem do Outlook, que já avisam." },
        chegar: { type: "string", description: "compromisso com hora e local: o celular avisa a hora de sair de casa, com o trânsito, para chegar na hora, 10 minutos antes, 2 horas antes (o Avisar a hora de sair da tela); nao tira." },
        valor: { type: "number", exclusiveMinimum: 0 },
        repete: { type: "string", enum: Object.keys(REPETE), description: "A repetição nova, deste dia em diante (nao: para de repetir depois deste)." },
        no_mes: { type: "string", enum: Object.keys(NO_MES), description: "Na repetição de todo mês, deste dia em diante: no dia da data, no último dia do mês ou no último dia útil (de segunda a sexta)." },
        a_cada: { type: "string", description: `manutencao: de quanto em quanto tempo (ex.: 15 dias, 6 meses, 1 ano). Nos outros, a repetição nova, deste dia em diante: ${A_CADA}.` },
        repete_ate: { type: "string", description: "Último dia da repetição (AAAA-MM-DD); vazio: para sempre." },
        escopo: ESCOPO(false),
      },
      ["id"],
    ),
  },
  {
    nome: "apagar_compromisso",
    titulo: "Apagar compromisso",
    grava: true,
    apaga: true,
    descricao:
      "Apaga um evento do calendário (num que se repete: só este dia, este e os próximos ou a série toda). A pessoa parou um remédio, uma rotina ou outro que se repete (não toma mais, não faz mais, acabou): escopo este_e_proximos, que tira de hoje em diante e guarda o que passou; nunca só este dia.",
    entrada: obj({ id: ID, escopo: ESCOPO(true) }, ["id"]),
  },
  // 1.231.0 (Mais › Configurações › Dados › Apagados)
  {
    nome: "apagados",
    titulo: "Apagados",
    grava: false,
    descricao:
      "O que saiu pelo app nos últimos 30 dias (na tela ou por aqui): compromissos, rotinas, remédios, contas e manutenções, o mais novo primeiro, com o id para cronologia_trazer_de_volta. saiu: a série toda, só um dia dela ou deste em diante.",
    entrada: obj({}),
  },
  {
    nome: "trazer_de_volta",
    titulo: "Trazer de volta",
    grava: true,
    descricao:
      "Põe de volta no calendário o que foi apagado nos últimos 30 dias (o id de cronologia_apagados, ou o da resposta de cronologia_apagar_compromisso, para desfazer): com a repetição, a hora, quem faz, os pontos, as observações, os anexos e o que já estava marcado.",
    entrada: obj(
      {
        id: { type: "string", description: "O id de cronologia_apagados." },
        calendario: { type: "string", description: "Só quando o calendário de antes não existe mais: o nome ou o id de outro." },
      },
      ["id"],
    ),
  },
  {
    nome: "copias_antigas",
    titulo: "Cópias antigas de rotinas",
    grava: true,
    apaga: true,
    descricao:
      "As cópias de rotinas que ficaram no calendário (o do Google) quando a rotina mudou de dia, com o nome e o dia: o app já não as mostra. Com tirar true, elas saem do calendário, sem volta: diga antes à pessoa quantas são. A rotina de verdade e o que já foi feito não mudam.",
    entrada: obj({ tirar: { type: "boolean", description: "true: tira todas do calendário. Padrão: false, só a lista." } }),
  },
  {
    nome: "marcar_feito",
    titulo: "Marcar como feito",
    grava: true,
    descricao:
      "Marca um remédio como tomado, uma rotina ou manutenção como feita ou uma conta como paga (o id de cronologia_resumo; contas do GerencIA também). Com feito false, desfaz. quem: quem fez (ganha os pontos do placar); todos: cada pessoa do placar ganha os pontos inteiros; sem quem, a pessoa que está usando. parte (só rotina): feita em parte, 25, 50 ou 75% (ganha essa parte dos pontos; o resto vai para o dia seguinte); o que falta ou menos: o resto, feita. data (só conta do GerencIA): o dia em que foi paga.",
    entrada: obj({ id: ID, feito: { type: "boolean", description: "Padrão: true." }, quem: { type: "string", description: "Quem fez (uma pessoa do placar) ou todos." }, parte: { type: "integer", enum: [25, 50, 75], description: "Feita em parte (só rotina): a porcentagem." }, data: { type: "string", description: "AAAA-MM-DD, de 60 dias atrás até hoje. Padrão: hoje." } }, ["id"]),
  },
  {
    // 1.234.0: Lembrar alguém, o da ficha
    nome: "lembrar_alguem",
    titulo: "Lembrar alguém",
    grava: true,
    descricao: "Manda uma rotina ou manutenção que falta ao celular de uma pessoa da casa, com um botão para concluir. No máximo um lembrete por tarefa a cada hora.",
    entrada: obj({ id: ID, pessoa: { type: "string", description: "O nome de quem recebe, como no Home Assistant." } }, ["id", "pessoa"]),
  },
  {
    nome: "pular",
    titulo: "Pular esta vez",
    grava: true,
    descricao:
      "Pula esta vez de uma rotina (não feita, sem pontos; a que volta N dias depois de feita vai para a próxima data), de uma manutenção (vai para a próxima vez, um intervalo depois da data dela, sem pontos nem histórico) ou de um remédio (não tomado de propósito: sem aviso, fora das atrasadas). Desfaz com cronologia_marcar_feito e feito false.",
    entrada: obj({ id: ID }, ["id"]),
  },
  {
    // 1.122.0: o Hoje e o Amanhã da ficha de uma rotina ou manutenção; 1.230.0: e o Pagar hoje, Pagar amanhã e Outro dia da conta
    nome: "mudar_dia",
    titulo: "Deixar para hoje ou para amanhã",
    grava: true,
    descricao:
      "Muda o dia desta vez de uma rotina ou de uma manutenção, sem marcar como feita e sem pontos: para amanha (a de hoje ou a atrasada fica para amanhã; não vale para a que se repete na agenda, que já tem a próxima lá: use cronologia_pular) ou para hoje (a atrasada ou a de outro dia vem para hoje, para ser feita hoje; na que se repete na agenda, só esta vez). Numa conta do GerencIA, o dia em que a pessoa vai pagar (o vencimento não muda): hoje, amanha, AAAA-MM-DD ou nenhum (tira).",
    entrada: obj({ id: ID, para: { type: "string", description: "hoje ou amanha; numa conta do GerencIA, também AAAA-MM-DD ou nenhum." } }, ["id", "para"]),
  },
  {
    nome: "dar_pontos",
    titulo: "Dar ou tirar pontos",
    grava: true,
    descricao: "No placar: pontos avulsos para alguém (algo fora da agenda, como lavar o carro; negativos tiram) ou um demérito da lista (desconta os pontos dele). Um dos dois. Pausado nas férias.",
    entrada: obj(
      {
        quem: { type: "string", description: "Quem; «todos»: cada pessoa do placar ganha os pontos (ou perde, num demérito)." },
        pontos: { type: "integer", minimum: -1000, maximum: 1000 },
        motivo: { type: "string", description: "O que foi feito (com pontos)." },
        demerito: { type: "string", description: "O nome do demérito (de cronologia_cadastros)." },
      },
      ["quem"],
    ),
  },
  {
    // 1.110.0 (o dono: "todos os apps que tenham as funções de PDF ou imagem ou foto funcionem no correria/rondas"): a
    // Leitura por IA da tela (foto, print, PDF), pelo CorrerIA. `anexo` diz ao CorrerIA que esta ferramenta recebe o
    // arquivo (ele manda em `anexo`, fora dos argumentos). Nada é criado: a IA de lá propõe com criar_compromisso.
    nome: "ler_arquivo",
    titulo: "Ler foto ou PDF",
    grava: false,
    anexo: Object.keys(MIMES),
    descricao:
      "Lê com a IA do CronologIA a foto, a imagem ou o PDF que a pessoa acabou de mandar na conversa (um convite, um bilhete da escola, uma receita médica, um boleto, um print com datas) e devolve os compromissos que há nele (título, data, horário, local, repetição). Não cria nada: depois, crie com cronologia_criar_compromisso os que a pessoa quiser. Só serve logo depois de a pessoa mandar o arquivo.",
    entrada: obj({ dica: { type: "string", description: "O que a pessoa disse sobre o arquivo, se disse (ajuda a IA a ler)." } }),
  },
  {
    // 1.113.0 (o dono, à lista do que a IA não fazia: "todas"): o Modo férias de Mais › Férias
    nome: "ferias",
    titulo: "Férias",
    grava: true,
    descricao: "Liga o Modo férias de um dia a outro (as rotinas, as tarefas e a manutenção pausam; os remédios continuam), como em Mais › Família, ou cancela as férias marcadas.",
    entrada: obj({ de: DATA, ate: DATA, cancelar: { type: "boolean" } }),
  },
  {
    // 1.118.0 (o dono, às ferramentas que faltavam para o CorrerIA: "pode colocar todas"): o Prêmio de Recompensas
    nome: "definir_premio",
    titulo: "Prêmio do placar",
    grava: true,
    descricao:
      "O prêmio de um período do placar, como em Mais › Recompensas: o mesmo para quem vencer (premio) ou um para cada pessoa (por_pessoa: quem vencer ganha o seu). periodo: este (o de agora, padrão) ou proximo. tirar: true tira o prêmio. Empate: ninguém leva.",
    entrada: obj({
      periodo: { type: "string", enum: ["este", "proximo"] },
      premio: { type: "string", description: "O prêmio de quem vencer (ex.: escolher o filme de sábado)." },
      por_pessoa: { type: "array", maxItems: 10, items: obj({ pessoa: { type: "string" }, premio: { type: "string" } }, ["pessoa", "premio"]) },
      tirar: { type: "boolean" },
    }),
  },
  {
    nome: "premio_entregue",
    titulo: "Prêmio entregue",
    grava: true,
    descricao:
      "Marca o prêmio de um período que já fechou como entregue (o Entregue do Histórico de Recompensas), ou desmarca com entregue false. Sem periodo, o mais recente com vencedor e prêmio ainda não entregue. periodo: o começo do período (o de de cronologia_placar, em anteriores).",
    entrada: obj({ periodo: DATA, entregue: { type: "boolean" } }),
  },
  {
    // o Alterar do Selecionar de Mais › Rotinas (1.114.0), pelo CorrerIA
    nome: "alterar_rotinas",
    titulo: "Alterar vários cadastros",
    grava: true,
    descricao:
      "Muda de uma vez quem faz, os pontos ou os cômodos de várias rotinas, manutenções ou remédios (os ids de cronologia_cadastros), deste em diante, como o Alterar do Selecionar de Mais › Rotinas. Só o que vier muda.",
    entrada: obj(
      {
        ids: { type: "array", minItems: 1, maxItems: 200, items: { type: "string" } },
        quem: { type: "string", description: "Quem faz (vazio: ninguém em especial)." },
        revezam: { type: "array", items: { type: "string" }, maxItems: MAX_REVEZA, description: "Só rotinas: quem se reveza, na ordem da vez (2 pessoas ou mais); vazio: ninguém mais se reveza." },
        pontos: { type: "integer", minimum: 0, maximum: 1000 },
        comodos: { type: "array", items: { type: "string" }, description: "Os cômodos, pelo nome; vazio tira." },
      },
      ["ids"],
    ),
  },
  {
    // 1.119.0 (o dono, às ferramentas que faltavam para o CorrerIA: "pode seguir neles"): o Extrato e os Deméritos de Recompensas
    nome: "mudar_extrato",
    titulo: "Mudar o Extrato",
    grava: true,
    apaga: true,
    descricao:
      "Numa linha do Extrato do placar (o id dela, de cronologia_placar): tira os pontos (acao tirar: saem do placar), devolve os que acabaram de ser tirados (acao devolver, até 10 minutos depois) ou passa para outra pessoa (acao trocar, com quem), como na tela de Recompensas.",
    entrada: obj({ id: { type: "string", description: "O id da linha do extrato (de cronologia_placar)." }, acao: { type: "string", enum: ["tirar", "devolver", "trocar"] }, quem: { type: "string", description: "Com trocar: quem fica com os pontos." } }, ["id", "acao"]),
  },
  {
    nome: "demeritos",
    titulo: "Deméritos",
    grava: true,
    apaga: true,
    descricao:
      "A lista dos deméritos de Recompensas (o que tira pontos, como Toalha molhada na cama): novo (nome e pontos), mudar (o nome com novo_nome e/ou os pontos) ou apagar. Para descontar um demérito de alguém, use cronologia_dar_pontos.",
    entrada: obj(
      { acao: { type: "string", enum: ["novo", "mudar", "apagar"] }, nome: { type: "string" }, pontos: { type: "integer", minimum: 1, maximum: 1000 }, novo_nome: { type: "string" } },
      ["acao", "nome"],
    ),
  },
  // 1.120.0 (o dono: "pode adicionar esses também"): os calendários de Mais › Calendários e o de cada pessoa
  {
    nome: "calendarios",
    titulo: "Calendários",
    grava: false,
    descricao: "Os calendários do Home Assistant como o app os vê: o nome, a cor, se está oculto, se aceita eventos novos e de quem é (o calendário de cada pessoa).",
    entrada: obj({}),
  },
  {
    nome: "mudar_calendario",
    titulo: "Mudar calendário",
    grava: true,
    descricao:
      "Muda como um calendário aparece no app (Mais › Calendários): oculto (some do Agora e do Calendário) ou à vista, o nome e a cor. Com de_quem, passa a ser o calendário dessa pessoa (onde entram os compromissos dela); de_quem «ninguém» tira de quem o tinha.",
    entrada: obj(
      {
        calendario: { type: "string", description: "O id (calendar.…) ou o nome." },
        oculto: { type: "boolean" },
        nome: { type: "string", description: "O nome novo no app (vazio: o do Home Assistant)." },
        cor: { type: "string", enum: COLORS },
        de_quem: { type: "string", description: "O nome da pessoa, ou «ninguém»." },
      },
      ["calendario"],
    ),
  },
  // 1.123.0 (a auditoria da tela contra as ferramentas; o dono: "Ok segue assim"): o que só a tela fazia
  {
    nome: "opcoes",
    titulo: "Opções do app",
    grava: false,
    descricao:
      "As opções de agora do CronologIA: as de Configurações › Opções, o placar (Recompensas), os avisos dos remédios, as pessoas e os pets, o Levar para o ResolvIA e as integrações. Mude com cronologia_mudar_opcoes, cronologia_recompensas, cronologia_avisos, cronologia_pessoas e cronologia_levar_para_resolvia.",
    entrada: obj({}),
  },
  {
    nome: "mudar_opcoes",
    titulo: "Mudar opções",
    grava: true,
    descricao:
      "Muda opções de Mais › Configurações (só o que for mandado): a semana começa no domingo ou na segunda, o Local e observações nos compromissos, esconder o que já passou, as tarefas sem prazo no Agora, as tarefas do ResolvIA fora do Calendário, as listas do ResolvIA deixadas de fora, as contas do GerencIA escondidas, o Marcar por outras pessoas, o placar na Tela cheia, o calendário padrão, os Sensores no Home Assistant, os Feriados, o Criar backup sozinho, o Dia da diarista e as integrações com o ResolvIA, o GerencIA e o MemorIA.",
    entrada: obj({
      semana_comeca: { type: "string", enum: ["domingo", "segunda"] },
      local_e_notas: { type: "boolean" },
      esconder_o_que_passou: { type: "boolean" },
      tarefas_sem_prazo: { type: "boolean" },
      tarefas_fora_do_calendario: { type: "boolean" },
      listas_de_fora: { type: "array", items: { type: "string" }, description: "As listas do ResolvIA que não entram na agenda (o nome ou o id; a lista inteira de agora; vazia: todas entram)." },
      esconder_contas: { type: "boolean" },
      marcar_por_outros: { type: "boolean" },
      placar_na_tela_cheia: { type: "boolean" },
      calendario_padrao: { type: "string", description: "O nome ou o id; nenhum tira." },
      sensores: { type: "boolean" },
      feriados: { type: "boolean", description: "Os feriados nacionais na tela e o Pular feriados das rotinas (Opções › Feriados)." },
      backup_sozinho: { type: "boolean", description: "Um backup por semana na pasta share, sem ninguém tocar. Ligado de início." },
      resolvia: { type: "boolean" },
      gerencia: { type: "boolean" },
      memoria: { type: "boolean" },
      odisseia: { type: "boolean", description: "O que sai no OdisseIA (episódios, filmes e jogos), na agenda." },
      google_health: { type: "boolean", description: "Quanto cada pessoa dormiu, no Agora, pela integração Google Health do Home Assistant." },
      tempo: { type: "boolean", description: "A chuva e a temperatura na hora de cada compromisso, pela previsão do Home Assistant." },
      hora_de_sair: { type: "boolean", description: "O celular pode avisar a hora de sair para os compromissos com local, com o trânsito que o EconomIA pergunta ao Google." },
      // 1.242.0 (FA-S02): Opções › Dia da diarista
      dia_da_diarista: { type: "boolean", description: "Na véspera do compromisso da diarista, a mensagem para o WhatsApp já sai pronta: por onde começar e o que falta comprar." },
      diarista_nome: { type: "string", description: `O nome que o compromisso dela tem na agenda. De início, ${PALAVRA}.` },
      diarista_whatsapp: { type: "string", description: "O telefone com o DDD; vazio tira." },
      diarista_avisar: { type: "boolean", description: "Avisa no celular às 18h da véspera." },
      diarista_valor: { type: "number", description: "O valor do dia, em reais: no dia, entra em Contas a pagar no GerencIA. 0 desliga." },
      diarista_guia_paga: { type: "boolean", description: "A guia do eSocial que aparece no Agora foi paga." },
    }),
  },
  {
    nome: "recompensas",
    titulo: "Ajustes do placar",
    grava: true,
    descricao:
      "Os ajustes de Mais › Recompensas (só o que for mandado): ligar o placar, quem participa (a lista inteira), o período (semana, quinzena, mes ou outro, a cada N dias, semanas, meses ou anos), avisar o resultado no celular, pontuar à mão, o lembrete do placar (o horário HH:MM, ou nao; e quem recebe) e a mesada pelos pontos (um valor fixo e quanto vale cada ponto, por pessoa). Mudar quem participa ou o período recomeça a contagem do período de agora.",
    entrada: obj({
      ligado: { type: "boolean" },
      participantes: { type: "array", items: { type: "string" }, maxItems: 10 },
      periodo: { type: "string", enum: ["semana", "quinzena", "mes", "outro"], description: "outro: a cada N dias, semanas, meses ou anos (mande cada e unidade)." },
      cada: { type: "integer", minimum: 1, maximum: 365, description: "periodo outro: de quantos em quantos dias (ou a unidade) o placar fecha." },
      unidade: { type: "string", enum: ["dias", "semanas", "meses", "anos"], description: "A unidade de cada. Padrão: dias." },
      avisar_resultado: { type: "boolean" },
      pontuar_a_mao: { type: "boolean" },
      lembrete: { type: "string", description: "HH:MM, ou nao." },
      lembrete_para: { type: "array", items: { type: "string" }, description: "Quem recebe o lembrete; vazia: todos os que participam." },
      mesada: { type: "boolean", description: "Mesada pelos pontos: quando o placar fecha, o valor de cada pessoa vai para o cofrinho dela no GerencIA." },
      valores: { type: "array", maxItems: 10, description: "Os valores da mesada, só de quem mudar.", items: obj({ pessoa: { type: "string" }, por_periodo: { type: "number", minimum: 0, description: "O valor fixo, em reais, cada vez que o placar fecha." }, por_ponto: { type: "number", minimum: 0, description: "Quanto vale cada ponto, em reais." } }, ["pessoa"]) },
    }),
  },
  {
    nome: "avisos",
    titulo: "Avisos dos remédios",
    grava: true,
    descricao: "Configurações › Opções › Avisos de remédio e Avisos da agenda no celular (só o que for mandado): avisar os remédios no celular, depois de quantos minutos de atraso avisar quem cuida (de 0 a 720; 0 não avisa) e quem cuida (a lista inteira das pessoas).",
    entrada: obj({ remedios: { type: "boolean" }, atraso_minutos: { type: "integer", minimum: 0, maximum: LATE_MAX }, quem_cuida: { type: "array", items: { type: "string" }, maxItems: 10 }, agenda: { type: "boolean", description: "O Avisar quando outra pessoa mudar: cada pessoa recebe no celular o que os outros adicionam, mudam ou apagam no calendário dela." }, chuva: { type: "boolean", description: "Às 18h, a chuva prevista para os compromissos de amanhã." }, tempestade: { type: "string", description: "Os avisos de Perigo e Grande Perigo do INMET: a região (Grande Florianópolis, Norte Catarinense…), ou nao." } }),
  },
  {
    nome: "pessoas",
    titulo: "Pessoas e pets",
    grava: true,
    apaga: true,
    descricao:
      "Mais › Família › Pessoas e pets: nova (uma pessoa sem login ou um pet, com pet true), mudar (pet, e quem recebe os avisos dela em cuida; vazio tira) ou apagar (só quem foi adicionado aqui; as pessoas do Home Assistant ficam). Um pet só aparece nos remédios. O calendário de cada pessoa é pelo cronologia_mudar_calendario.",
    entrada: obj({ acao: { type: "string", enum: ["nova", "mudar", "apagar"] }, nome: { type: "string" }, pet: { type: "boolean" }, cuida: { type: "string", description: "Quem recebe os avisos (uma pessoa)." } }, ["acao", "nome"]),
  },
  {
    nome: "levar_para_resolvia",
    titulo: "Levar para o ResolvIA",
    grava: true,
    descricao: "Em qual lista do ResolvIA as manutenções e as rotinas viram tarefas (o Levar para o ResolvIA): o nome ou o id da lista de cada uma, ou nenhuma para parar de levar. Só com a integração com o ResolvIA ligada.",
    entrada: obj({ manutencoes: { type: "string", description: "A lista, ou nenhuma." }, rotinas: { type: "string", description: "A lista, ou nenhuma." } }),
  },
  {
    nome: "trazer_tarefas",
    titulo: "Trazer tarefas do ResolvIA",
    grava: true,
    descricao:
      "Transforma tarefas de uma lista do ResolvIA em Rotinas da casa (o Trazer do ResolvIA): a que se repete lá vira Depois de feita, de tantos em tantos dias; as outras, Só uma vez. De início tira as tarefas da lista. Os anexos não vão junto: com todas, a que tem anexo fica na lista. Sem tarefas, o erro diz as que dá para trazer.",
    entrada: obj(
      {
        lista: { type: "string", description: "O nome ou o id da lista do ResolvIA." },
        tarefas: { type: "array", items: { type: "string" }, description: "Os nomes das tarefas, ou [\"todas\"]." },
        calendario: { type: "string", description: "Onde criar as rotinas; sem ele, o calendário padrão." },
        tirar_da_lista: { type: "boolean" },
      },
      ["lista"],
    ),
  },
  {
    nome: "fazer_backup",
    titulo: "Fazer backup",
    grava: true,
    descricao: "Salva um backup do CronologIA na pasta share do Home Assistant (o Backup de Mais › Configurações › Dados). Restaurar, importar e começar do zero, só pela tela.",
    entrada: obj({}),
  },
  // 1.193.0 (os Anexos, o dono: «Pode fazer conforme todas suas sugestões»): só os nomes e quantos, nunca o conteúdo
  {
    nome: "anexos",
    titulo: "Anexos",
    grava: false,
    descricao:
      "Os arquivos anexados no CronologIA às contas (boleto, fatura, comprovante), às manutenções (nota, laudo, garantia, manual) e aos remédios (receita, bula): só o nome, o rótulo, o formato, o tamanho e a data, nunca o que está escrito neles. Sem item, os itens que têm anexos e quantos cada um.",
    entrada: obj({ item: { type: "string", description: "O id (de cronologia_cadastros) ou parte do nome do item." } }),
  },
  // 1.194.0 (o dono, sobre os gráficos: «Gostei de todas as sugestões, faça todas»; «no CorrerIA a conversa precisa ter o
  // contexto dos gráficos para me gerar análises quando eu pedir uma análise»): os números com o sinal e, com graficos, as
  // séries de Mais › Gráficos
  {
    nome: "indicadores",
    titulo: "Indicadores e gráficos",
    grava: false,
    descricao:
      'A fonte para análise, "como estamos" e "o que piorou" na agenda da casa: os números de agora com o sinal (bom, ruim, neutro): rotinas e manutenções feitas de quantas esperadas nos últimos 30 dias, rotinas atrasadas, manutenções vencidas e as dos próximos 14 dias, doses de remédio esquecidas e tomadas com atraso, contas atrasadas e as dos próximos 14 dias, os compromissos dos próximos 7 dias (com os próximos pelo nome); o de cada mês (até 12) e o de cada pessoa (com o placar, os pontos). ' +
      "Com graficos: true, também a série curta de cada gráfico de Mais › Gráficos (quem faz o quê, as doses de cada dia, feito × esperado por mês e, com o placar, os pontos por pessoa), com a frase que diz se vai bem ou mal.",
    entrada: obj({
      graficos: { type: "boolean", description: "true: inclui as séries de cada gráfico (para uma análise)." },
      ano: { type: "integer", description: "Só o resumo daquele ano: as rotinas feitas, por pessoa e por mês, e as doses no horário." },
    }),
  },
  // 1.190.0 (o dono: «os feriados aparecem no calendário, e a rotina pode pular o feriado»)
  {
    nome: "feriados",
    titulo: "Feriados nacionais",
    grava: false,
    descricao:
      "Os próximos feriados nacionais (a lista da BrasilAPI; sem internet, pela conta: as datas fixas e, pela Páscoa, o Carnaval, a Sexta-feira Santa e o Corpus Christi), ou os de um período. Aparecem no Agora e no Calendário, sem ir para os calendários do Home Assistant. Uma rotina com pular_feriados não fica pendente no feriado.",
    entrada: obj({ de: DATA, ate: DATA, quantos: { type: "integer", minimum: 1, maximum: 50, description: "Sem período: quantos dos próximos (padrão 5)." } }),
  },
  {
    nome: "agora",
    titulo: "O que vale agora",
    grava: false,
    descricao:
      "Em poucas linhas, o que precisa de atenção agora: os remédios atrasados e os da hora, as rotinas de hoje que faltam, as contas atrasadas ou que vencem hoje, a manutenção vencida e os compromissos que ainda vêm hoje, as atrasadas primeiro; no fim, a rotina mais esquecida; e o placar. Para os detalhes e os ids, use cronologia_resumo.",
    entrada: obj({}),
  },
  // 1.191.0 (o dono: «eu posso ter uma rotina a cada 30 dias, mas se estou pulando ela faz 4 meses, eu não fiz nada nela»)
  {
    nome: "rotinas_esquecidas",
    titulo: "Rotinas esquecidas",
    grava: false,
    descricao:
      `As rotinas da casa que estão ficando para trás, como no fim de Mais › Rotinas: as mais puladas (nos últimos ${JANELA} dias, puladas em ${MIN_TAXA}% ou mais das vezes em que eram para ser feitas e pelo menos ${MIN_PULOS} vezes; a taxa é puladas ÷ (puladas + feitas); a de maior taxa primeiro) e as esquecidas (o tempo desde a última vez feita é ${RAZAO} vezes a frequência ou mais, a pior primeiro; a que nunca foi feita conta da criação), com quando foi feita pela última vez e quantas vezes foi feita das que eram para ser nos últimos ${JANELA} dias. O feriado (na rotina que pula feriados) e os dias de férias não contam. Para fazer hoje, cronologia_mudar_dia; para mudar a frequência, cronologia_editar_compromisso, com o id.`,
    entrada: obj({}),
  },
  // 1.242.0 (FA-S02)
  {
    nome: "diarista",
    titulo: "Dia da diarista",
    grava: false,
    descricao:
      "O dia da diarista, na véspera e no dia do compromisso dela: quando ela vem, os cômodos por onde começar (os que têm limpeza atrasada), os produtos que faltam comprar, a mensagem pronta e o link que abre o WhatsApp com ela. Nada é mandado: quem manda é a pessoa. Também a guia do eSocial perto de vencer, para quem vem 3 dias ou mais por semana.",
    entrada: obj({}),
  },
  {
    nome: "voos",
    titulo: "Voos das férias",
    grava: false,
    descricao:
      "Os voos acompanhados no modo férias (pela AirLabs: situação, rota, horário previsto e estimado, atraso em minutos, terminal e portão de embarque). Com codigo, consulta um voo específico na hora (ex.: LA3021); com atualizar: true, atualiza os voos acompanhados agora.",
    entrada: obj({
      codigo: { type: "string", description: "Código IATA do voo (ex.: LA3021, G31234) para consultar na hora." },
      atualizar: { type: "boolean", description: "true: atualiza agora o status dos voos acompanhados na AirLabs." },
    }),
  },
  {
    nome: "gerenciar_voo",
    titulo: "Acompanhar ou tirar voo",
    grava: true,
    apaga: true,
    descricao:
      "Adiciona (acao adicionar: codigo IATA, data AAAA-MM-DD e nota opcional como Ida ou Volta) ou tira (acao remover: codigo ou id) um voo acompanhado nas Férias. Quando a chave da AirLabs está configurada, o app avisa no celular atraso, portão e cancelamento.",
    entrada: obj(
      {
        acao: { type: "string", enum: ["adicionar", "remover"] },
        codigo: { type: "string", description: "Código IATA do voo (ex.: LA3021)." },
        data: DATA,
        nota: { type: "string", description: "Nota curta opcional (ex.: Ida, Volta)." },
        id: { type: "string", description: "Id do voo (para remover)." },
      },
      ["acao"],
    ),
  },
  {
    nome: "cotas",
    titulo: "Cotas das integrações",
    grava: false,
    descricao: "Quanto da cota gratuita das APIs configuradas no CronologIA já foi usado (AirLabs).",
    entrada: obj({}),
  },
  {
    nome: "informacoes_medicas",
    titulo: "Informações médicas dos remédios",
    grava: false,
    descricao:
      "As informações médicas salvas nos remédios cadastrados no CronologIA (para que serve, como tomar, efeitos colaterais, cuidados, interações e aviso quando a dose foge do comum). Sem filtro, lista todos os remédios com informações salvas. Use remedio e/ou quem para filtrar.",
    entrada: obj({
      remedio: { type: "string", description: "Nome (ou parte do nome) do remédio." },
      quem: { type: "string", description: "Quem toma (nome da pessoa ou do pet)." },
    }),
  },
  // 1.232.0 (CR-R03): quanto resta do remédio
  {
    nome: "remedio_em_casa",
    titulo: "Quanto resta do remédio",
    grava: true,
    descricao:
      "Quanto há em casa de um remédio cadastrado e em quantos dias acaba. tem: grava quantos há agora (daí em diante cada dose tomada desconta). comprei: soma uma compra. parar: true deixa de contar. na_lista: true põe na lista de compras do EconomIA e false tira. Sem nenhum deles, só diz quanto resta. O que resta também vem em cronologia_resumo e cronologia_cadastros (em_casa).",
    entrada: obj(
      {
        remedio: { type: "string", description: "Nome (ou parte do nome) do remédio." },
        quem: { type: "string", description: "Quem toma, quando mais de uma pessoa toma o mesmo remédio." },
        tem: { type: "number", description: "Quantos há em casa agora: comprimidos, cápsulas, gotas, ml… (0 a 99999)." },
        sai: { type: "number", description: "Quantos saem a cada dose. Só quando a dose não diz a quantidade (50 mg, por exemplo)." },
        comprei: { type: "number", description: "Quantos foram comprados agora: soma ao que há." },
        parar: { type: "boolean", description: "true: deixa de contar este remédio." },
        na_lista: { type: "boolean", description: "true: põe na lista de compras do EconomIA; false: tira." },
      },
      ["remedio"],
    ),
  },
];
// 1.126.0: the lines of the tool agora (the Agora of the CorrerIA shows them). 1.232.4: com 8, os remédios e as rotinas deixavam a
// manutenção vencida de fora, e o quadro de lá dizia que não havia nenhuma. São 40 de cada tipo
const AGORA_MAX = 40;
const POR_NOME = new Map(FERRAMENTAS.map((f) => [f.nome, f]));

/**
 * 1.192.0 (a revisão das configurações, o dono: «Sim, todos»): a lista segue o que está ligado no app, como o toolList(on)
 * do ResolvIA (a recusa na hora continua). on: {placar, resolvia, feriados, ia}; sem on, todas. Placar desligado: sem as
 * ferramentas dele e sem os pontos nas outras; o recompensas fica só com o que liga (ligado e participantes). ResolvIA
 * desligado: sem o levar e o trazer, nem as opções das listas. Feriados desligado: sem a ferramenta e sem o
 * pular_feriados. Usar IA desligado: sem o ler_arquivo (quem lê é a IA daqui).
 */
const SO_COM = { placar: ["placar", "dar_pontos", "definir_premio", "premio_entregue", "mudar_extrato", "demeritos"], resolvia: ["levar_para_resolvia", "trazer_tarefas"], feriados: ["feriados"], ia: ["ler_arquivo"], diarista: ["diarista"], copias: ["copias_antigas"] };
const CAMPOS_COM = { placar: ["pontos", "placar_na_tela_cheia", "marcar_por_outros"], resolvia: ["listas_de_fora", "tarefas_sem_prazo", "tarefas_fora_do_calendario"], feriados: ["pular_feriados"], diarista: ["diarista_guia_paga"] };
export function lista(on = {}) {
  const off = Object.keys(SO_COM).filter((k) => on[k] === false);
  const fora = new Set(off.flatMap((k) => SO_COM[k]));
  const semCampo = new Set(off.flatMap((k) => CAMPOS_COM[k] || []));
  return FERRAMENTAS.filter((f) => !fora.has(f.nome)).map((f) => {
    const t = { ...f, apaga: !!f.apaga };
    if (f.nome === "recompensas" && on.placar === false) {
      t.descricao = "O placar está desligado no CronologIA: ligue com ligado true e quem participa (participantes). Os outros ajustes, depois de ligado.";
      t.entrada = obj({ ligado: f.entrada.properties.ligado, participantes: f.entrada.properties.participantes });
    } else if (Object.keys(f.entrada.properties).some((k) => semCampo.has(k))) {
      t.entrada = { ...f.entrada, properties: Object.fromEntries(Object.entries(f.entrada.properties).filter(([k]) => !semCampo.has(k))) };
    }
    return t;
  });
}

// ------------------------------------------------------------------ helpers

const pad = (n) => String(n).padStart(2, "0");
const ymd = ymdOf;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fromYmd = (s) => {
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const msOf = (s) => (isDay(s) ? fromYmd(s).getTime() : Date.parse(s));
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dm = (s) => (isDay(String(s).slice(0, 10)) ? `${String(s).slice(8, 10)}/${String(s).slice(5, 7)}/${String(s).slice(0, 4)}` : String(s || ""));
const json = (v) => JSON.stringify(v);
// 1.191.0: o atraso de uma esquecida, «4,2 vezes a frequência»
const vezesTexto = (x) => `${String(x.razao).replace(".", ",")} vezes a frequência`;
const esqDe = (ix) => ix.esquecidas || { puladas: [], esquecidas: [] };
const linha = (v, n = 200) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
const texto = (v, n = 2000) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
const money = (v) => (v == null ? "" : `R$ ${Number(v).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const utcStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** The year of a DD/MM (1.232.3): the day nearest to today (in December «05/01» is next month; in January «30/12» was last week), the
 *  first one from `desde` on (the end of a period, a new event) or the last one up to `limite` (when something was done). */
function anoDoDia(m, d, hoje, { desde, limite } = {}) {
  const dias = [0, 1, -1, 2].map((k) => new Date(hoje.getFullYear() + k, m - 1, d)).filter((t) => t.getMonth() === m - 1);
  const valem = dias.filter((t) => (!desde || t >= desde) && (!limite || t <= limite)).sort((a, b) => Math.abs(a - (desde || hoje)) - Math.abs(b - (desde || hoje)));
  return (valem[0] || hoje).getFullYear();
}

/** A day the AI wrote: AAAA-MM-DD, DD/MM/AAAA, DD/MM, hoje, amanhã, ontem (a real day of the calendar). */
export function parseDia(v, hoje, campo = "data", semAno = {}) {
  const s = foldText(v);
  if (!s || s === "hoje") return startOfDay(hoje);
  if (s === "amanha") return addDays(hoje, 1);
  if (s === "depois de amanha") return addDays(hoje, 2);
  if (s === "ontem") return addDays(hoje, -1);
  let y;
  let m;
  let d;
  let r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (r) [y, m, d] = [r[1], r[2], r[3]].map(Number);
  else if ((r = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(s))) [d, m, y] = [Number(r[1]), Number(r[2]), r[3] ? Number(r[3]) : anoDoDia(Number(r[2]), Number(r[1]), hoje, semAno)];
  const t = r ? new Date(y, m - 1, d) : null;
  if (!t || t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) throw erro(`${campo}: data inválida (${v}). Use AAAA-MM-DD.`);
  return t;
}

/** A time: HH:MM, H:MM, 9h, 9h30, 14:00:00 -> "HH:MM". */
export function parseHora(v, campo = "inicio") {
  const r = /^(\d{1,2})(?:[:h](\d{2})?)?(?::\d{2})?$/.exec(linha(v).toLowerCase().replace(/\s/g, ""));
  const h = r ? Number(r[1]) : NaN;
  const m = r && r[2] ? Number(r[2]) : 0;
  if (!(h >= 0 && h <= 23 && m >= 0 && m <= 59)) throw erro(`${campo}: horário inválido (${v}). Use HH:MM.`);
  return `${pad(h)}:${pad(m)}`;
}

const at = (day, t) => {
  const [h, m] = t.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
};

/** O tempo de um pedido ("2 semanas", "a cada 10 dias") em {n, unit}; o que não é um número inteiro de dias, semanas, meses ou
 *  anos ("1,5 dias", "0 dias"): null, e não outro tempo parecido (o parseEvery lê o texto livre da agenda). */
const tempoPedido = (v) => (/^(?:a cada\s+)?[1-9]\d{0,2}\s*[a-z]+$/.test(foldText(v)) ? parseEvery(v) : null);

/** "FREQ=WEEKLY;BYDAY=MO,WE" -> "toda semana (seg, qua)"; no fim do mês, "todo mês (no último dia útil)". */
export function repeteTexto(rrule) {
  if (!rrule) return "";
  const p = Object.fromEntries(String(rrule).replace(/^RRULE:/, "").split(";").map((x) => x.split("=")));
  const n = Number(p.INTERVAL || 1);
  const u = { DAILY: ["todo dia", "dias"], WEEKLY: ["toda semana", "semanas"], MONTHLY: ["todo mês", "meses"], YEARLY: ["todo ano", "anos"] }[p.FREQ];
  if (!u) return "repete";
  let s = n > 1 ? `a cada ${n} ${u[1]}` : u[0];
  if (p.BYDAY && p.FREQ === "WEEKLY") {
    const map = { SU: "dom", MO: "seg", TU: "ter", WE: "qua", TH: "qui", FR: "sex", SA: "sáb" };
    s += ` (${p.BYDAY.split(",").map((d) => map[d] || d).join(", ")})`;
  }
  // 1.221.0: do dia 29 em diante, o último dia nos meses sem ele: a vez de 28/02 também é da conta do dia 31
  const dia = diaDoFim(rrule);
  if (dia) s += p.FREQ === "YEARLY" ? " (29/02; nos anos sem ele, 28/02)" : ` (dia ${dia}; nos meses curtos, o último)`;
  else if (fimDoMesTexto(rrule)) s += ` (${fimDoMesTexto(rrule)})`;
  if (p.COUNT) s += `, ${plural(Number(p.COUNT), "vez", "vezes")}`;
  else if (p.UNTIL && Number.isFinite(quandoMs(p.UNTIL))) s += ` até ${dm(ymd(new Date(quandoMs(p.UNTIL))))}`; // 23:59 here is already tomorrow in UTC
  return s;
}

/** The parts of an occurrence id ("calendar.casa|uid|2026-11-08" or "...|20261108T190000"): {cal, uid, quando}. */
export function partesId(id) {
  const s = String(id || "").trim();
  const i = s.indexOf("|");
  const j = s.lastIndexOf("|");
  if (i < 1 || j <= i + 1 || j === s.length - 1) return null;
  return { cal: s.slice(0, i), uid: s.slice(i + 1, j), quando: s.slice(j + 1) };
}

/** When an id points to: a start (ISO or AAAA-MM-DD) or a recurrence id (20261108, 20261108T190000, ...Z). 1.174.1: the
 *  Google calendar gives the recurrence id of a repeating event as <event id>_<the date> (abc123_20261108T110000Z). */
export function quandoMs(q) {
  const r = /^(?:[^|]*_)?(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/.exec(String(q || ""));
  if (r) {
    const [y, m, d, h = 0, mi = 0, s = 0] = r.slice(1, 7).map((x) => Number(x || 0));
    return r[7] ? Date.UTC(y, m - 1, d, h, mi, s) : new Date(y, m - 1, d, h, mi, s).getTime();
  }
  return msOf(q);
}

const modelo = (k) => (k ? KINDS[k.kind].label : null);
const situacaoManut = (m) => (m.state === "vencida" ? `vencida há ${plural(-m.days, "dia", "dias")}` : m.days === 0 ? "vence hoje" : m.state === "perto" ? `vence em ${plural(m.days, "dia", "dias")}` : "em dia");

// ------------------------------------------------------------------ the tools

export class Ferramentas {
  /**
   * store, home, gerencia (contas do GerencIA) and gerenciaOn(); calStates() (id -> state of Home Assistant);
   * fetchEvents(cal, startIso, endIso) -> events; createEvent(cal, ev), updateEvent(cal, uid, ev, {recurrence_id,
   * recurrence_range}), deleteEvent(cal, uid, opts): the same as the screen's commands.
   */
  constructor({ lembrar = null, indicadores = null, arquivos = null, voos = null, store, home, gerencia, gerenciaOn = () => false, calStates, fetchEvents, createEvent, updateEvent, deleteEvent, apagados = () => [], trazerDeVolta = null, copias = () => [], tirarCopias = null, log, ler = null, awaySync = () => {}, prefsChanged = () => {}, setApp = null, backup = null }) {
    Object.assign(this, { lembrar, indicadores, arquivos, voos, store, home, gerencia, gerenciaOn, calStates, fetchEvents, createEvent, updateEvent, deleteEvent, apagados, trazerDeVolta, copias, tirarCopias, log, ler, awaySync, prefsChanged, backup });
    // 1.123.0: as opções pela IA gravam pelo mesmo caminho da tela (o applyApp do server.js); sem ele (testes), só o store
    // a revisão: as férias e os deméritos também passam por aqui (o applyApp do server.js: a tela aberta vê na hora);
    // sem ele (nos testes), o store e, nas férias, o awaySync
    this.setApp =
      setApp ||
      ((p) => {
        const r = this.store.setApp(p);
        if (p && "away" in p) this.awaySync();
        return r;
      });
  }

  // ---------------------------------------------------------------- 1.123.0: as opções, pela IA

  /** As pessoas da casa: as do Home Assistant e as adicionadas aqui (sem os pets, salvo com `pets`). */
  _pessoas(pets = false) {
    const people = this.store.data.app.people || {};
    const ha = [...(this.home.persons ? this.home.persons.values() : [])].map((p) => p.name).filter(Boolean);
    return [...new Set([...ha, ...Object.keys(people).filter((n) => pets || !people[n].pet)])];
  }

  _pessoa(v, campo) {
    const n = foldText(linha(v, 40));
    const all = this._pessoas();
    const p = all.find((x) => foldText(x) === n) || all.find((x) => n && foldText(x).split(" ")[0] === n);
    if (!p) throw erro(`${campo}: ${linha(v, 40) || "(vazio)"} não é uma pessoa da casa. As pessoas: ${all.join(", ") || "nenhuma"}.`);
    return p;
  }

  /** 1.232.0 (CR-R02): quem se reveza numa rotina, na ordem da vez, pessoas da casa; vazio: ninguém. */
  _revezam(v) {
    if (!Array.isArray(v)) throw erro("revezam: a lista das pessoas, na ordem da vez.");
    const nomes = [...new Set(v.map((n) => this._pessoa(n, "revezam")))].slice(0, MAX_REVEZA);
    if (nomes.length === 1) throw erro("revezam: duas pessoas ou mais.");
    return nomes;
  }

  /** Quem faz a rotina, nas respostas: quem, ou de quem é a vez e quem se reveza. */
  _quemFaz(who, reveza) {
    return reveza ? { ...(who ? { vez_de: who } : {}), revezam: reveza } : who ? { quem: who } : {};
  }

  /** As listas de tarefas do Home Assistant (as do ResolvIA): [{id, nome}]. */
  _listas() {
    const st = this.home.todos && this.home.todos.states ? [...this.home.todos.states] : [];
    return st.filter(([, s]) => s).map(([id, s]) => ({ id, nome: (s.attributes && s.attributes.friendly_name) || id }));
  }

  _lista(v, campo = "lista") {
    const all = this._listas();
    const t = linha(v, 120);
    const n = foldText(t);
    const l = all.find((x) => x.id === t) || all.find((x) => foldText(x.nome) === n) || all.find((x) => n && foldText(x.nome).includes(n));
    if (!l) throw erro(`${campo}: lista não encontrada: ${t || "(vazio)"}. As listas do ResolvIA: ${all.map((x) => `${x.nome} (${x.id})`).join(", ") || "nenhuma"}.`);
    return l;
  }

  /** 1.192.0: o que está ligado agora (a lista de ferramentas e o recursos do correria.json). */
  ligados() {
    const app = this.store.data.app || {};
    return { placar: !!this.placarOn(), resolvia: app.resolvia_on === true, feriados: app.feriados !== false, ia: !app.ai_off, diarista: !!(app.diarista && app.diarista.on), copias: this.copias().length > 0 };
  }

  /** 1.192.0: a lista do GET de /api/integracao/ferramentas, só com o que está ligado. */
  listar() {
    return lista(this.ligados());
  }

  _resolviaLigado() {
    if (this.store.data.app.resolvia_on !== true) throw erro("A integração com o ResolvIA está desligada no CronologIA (ligue com cronologia_mudar_opcoes, resolvia true).");
  }

  async _opcoes() {
    const di = this.store.data.app.diarista || {};
    const app = this.store.data.app || {};
    const sc = scoreSettings(app);
    const al = app.alerts || {};
    const people = app.people || {};
    const nomeLista = (id) => (id ? (this._listas().find((l) => l.id === id) || { nome: id }).nome : null);
    const m = app.mirror || {};
    const cal = app.default_calendar ? this.calendarios().find((c) => c.id === app.default_calendar) : null;
    return json({
      opcoes: {
        semana_comeca: app.week_start === 0 ? "domingo" : "segunda",
        local_e_notas: !!app.event_details,
        esconder_o_que_passou: !!app.hide_past,
        tarefas_sem_prazo: !!app.todo_undated,
        tarefas_fora_do_calendario: !!app.todo_off_calendar,
        listas_de_fora: (app.todo_hidden || []).map(nomeLista),
        esconder_contas: !!app.gerencia_hidden,
        marcar_por_outros: !!app.who_pick,
        placar_na_tela_cheia: app.placar_cheia !== false,
        calendario_padrao: cal ? cal.nome : null,
        sensores: app.sensors_on === true,
        feriados: app.feriados !== false,
        backup_sozinho: app.backup_auto !== false,
        dia_da_diarista: di.on === true,
        ...(di.on ? { diarista: { nome: di.palavra, whatsapp: foneBonito(di.fone) || "nao", avisar: di.avisar, valor: di.conta ? di.valor : 0 } } : {}),
      },
      integracoes: { resolvia: app.resolvia_on === true, gerencia: app.gerencia_on === true, memoria: app.memoria_on === true, odisseia: app.odisseia_on === true, google_health: app.sono_on === true, tempo: app.tempo_on === true, hora_de_sair: app.sair_on === true, usar_ia: !app.ai_off },
      recompensas: { ligado: sc.enabled, participantes: sc.participants, periodo: sc.period, ...(sc.every ? { cada: everyLabel(sc.every) } : {}), avisar_resultado: sc.notify !== false, pontuar_a_mao: !!sc.manual, lembrete: sc.remind || "nao", lembrete_para: sc.remind_to || "todos", mesada: !!(sc.mesada && sc.mesada.on), ...(sc.mesada && sc.mesada.on ? { valores: Object.entries(sc.mesada.pessoas).map(([pessoa, v]) => ({ pessoa, por_periodo: v.fixo, por_ponto: v.ponto })) } : {}) },
      avisos: { remedios: al.meds !== false, atraso_minutos: Number.isFinite(al.late) ? al.late : 30, quem_cuida: al.caregivers || [], agenda: app.agenda_mudou === true, chuva: app.chuva_vespera === true, tempestade: app.inmet || "nao" },
      pessoas: this._pessoas(true).map((n) => ({ nome: n, ...(people[n] && people[n].pet ? { pet: true } : {}), ...(people[n] && people[n].care ? { cuida: people[n].care } : {}), ...(people[n] ? { adicionada_aqui: true } : {}) })),
      levar_para_resolvia: { manutencoes: nomeLista(m.maint_list), rotinas: nomeLista(m.routine_list) },
      ferias: app.away ? { de: app.away.from, ate: app.away.to } : null,
    });
  }

  async _mudar_opcoes(a) {
    const p = {};
    const mudou = [];
    const chave = (campo, key, sim, nao, valor = (v) => (v ? true : null)) => {
      if (a[campo] === undefined) return;
      if (typeof a[campo] !== "boolean") throw erro(`${campo}: true ou false.`);
      p[key] = valor(a[campo]);
      mudou.push(a[campo] ? sim : nao);
    };
    if (a.semana_comeca !== undefined) {
      if (!["domingo", "segunda"].includes(a.semana_comeca)) throw erro("semana_comeca: domingo ou segunda.");
      p.week_start = a.semana_comeca === "segunda" ? 1 : 0;
      mudou.push(`a semana começa ${a.semana_comeca === "segunda" ? "na segunda" : "no domingo"}`);
    }
    chave("local_e_notas", "event_details", "Local e observações nos compromissos", "sem Local e observações nos compromissos");
    chave("esconder_o_que_passou", "hide_past", "o que já passou fica escondido", "o que já passou aparece");
    chave("tarefas_sem_prazo", "todo_undated", "as tarefas sem prazo aparecem no Agora", "as tarefas sem prazo saem do Agora");
    chave("tarefas_fora_do_calendario", "todo_off_calendar", "as tarefas ficam fora do Calendário", "as tarefas aparecem no Calendário");
    chave("esconder_contas", "gerencia_hidden", "as contas do GerencIA ficam escondidas", "as contas do GerencIA aparecem");
    chave("marcar_por_outros", "who_pick", "o Feito pergunta quem fez", "o Feito não pergunta quem fez");
    chave("placar_na_tela_cheia", "placar_cheia", "o placar aparece na Tela cheia", "o placar sai da Tela cheia", (v) => (v ? null : false));
    chave("sensores", "sensors_on", "Sensores no Home Assistant ligados", "Sensores no Home Assistant desligados");
    chave("feriados", "feriados", "os feriados aparecem (e as rotinas podem pular)", "sem os feriados (nem o Pular feriados das rotinas)", (v) => (v ? null : false));
    chave("backup_sozinho", "backup_auto", "backup sozinho ligado (um por semana)", "backup sozinho desligado", (v) => (v ? null : false));
    chave("resolvia", "resolvia_on", "integração com o ResolvIA ligada", "integração com o ResolvIA desligada");
    chave("gerencia", "gerencia_on", "integração com o GerencIA ligada", "integração com o GerencIA desligada");
    chave("memoria", "memoria_on", "trechos do MemorIA no Agora", "sem os trechos do MemorIA no Agora");
    chave("odisseia", "odisseia_on", "o que sai no OdisseIA aparece na agenda", "a agenda fica sem o que sai no OdisseIA");
    chave("google_health", "sono_on", "a noite de cada pessoa aparece no Agora", "sem a noite de cada pessoa no Agora");
    chave("tempo", "tempo_on", "o tempo aparece nos compromissos", "sem o tempo nos compromissos");
    chave("hora_de_sair", "sair_on", "a hora de sair ligada", "a hora de sair desligada");
    this._mudaDiarista(a, p, mudou);
    if (a.listas_de_fora !== undefined) {
      if (!Array.isArray(a.listas_de_fora)) throw erro("listas_de_fora: a lista dos nomes (vazia: todas entram).");
      const ids = [...new Set(a.listas_de_fora.map((v) => this._lista(v, "listas_de_fora").id))];
      p.todo_hidden = ids;
      mudou.push(ids.length ? `de fora da agenda: ${ids.map((id) => this._listas().find((l) => l.id === id).nome).join(", ")}` : "todas as listas do ResolvIA entram na agenda");
    }
    if (a.calendario_padrao !== undefined) {
      if (foldText(a.calendario_padrao) === "nenhum" || !linha(a.calendario_padrao)) {
        p.default_calendar = null;
        mudou.push("sem calendário padrão");
      } else {
        const c = this.calendario(a.calendario_padrao, true);
        p.default_calendar = c.id;
        mudou.push(`calendário padrão: ${c.nome}`);
      }
    }
    if (!mudou.length) throw erro("Nada a mudar: mande ao menos uma opção. As de agora estão em cronologia_opcoes.");
    this.setApp(p);
    return `Opções mudadas: ${mudou.join("; ")}.`;
  }

  async _recompensas(a) {
    const app = this.store.data.app || {};
    const sc = { ...scoreSettings(app), ...(app.score || {}) };
    const novo = { enabled: !!sc.enabled, participants: [...(sc.participants || [])], period: sc.period || "semana", ...(sc.every ? { every: sc.every } : {}), anchor: sc.anchor || null, notify: sc.notify !== false, manual: !!sc.manual, remind: sc.remind || null, remind_to: sc.remind_to || null, mesada: sc.mesada || null };
    const mudou = [];
    const chave = (campo, key, sim, nao) => {
      if (a[campo] === undefined) return;
      if (typeof a[campo] !== "boolean") throw erro(`${campo}: true ou false.`);
      novo[key] = a[campo];
      mudou.push(a[campo] ? sim : nao);
    };
    if (a.participantes !== undefined) {
      if (!Array.isArray(a.participantes)) throw erro("participantes: a lista das pessoas.");
      const people = app.people || {};
      const nomes = [...new Set(a.participantes.map((v) => this._pessoa(v, "participantes")))];
      const pet = nomes.find((n) => people[n] && people[n].pet);
      if (pet) throw erro(`${pet} é um pet: não entra no placar.`);
      if (nomes.length > 10) throw erro("participantes: até 10 pessoas.");
      novo.participants = nomes;
      mudou.push(nomes.length ? `participam ${nomes.join(", ")}` : "ninguém participa");
    }
    chave("ligado", "enabled", "placar ligado", "placar desligado");
    if (a.periodo !== undefined || a.cada !== undefined || a.unidade !== undefined) {
      // 1.219.0: cada (e unidade) sem o periodo é o Outro
      const tipo = a.periodo === undefined ? "outro" : a.periodo;
      if (!["semana", "quinzena", "mes", "outro"].includes(tipo)) throw erro("periodo: semana, quinzena, mes ou outro.");
      if (tipo !== "outro" && (a.cada !== undefined || a.unidade !== undefined)) throw erro("cada e unidade são do periodo outro.");
      novo.period = tipo;
      delete novo.every;
      if (tipo === "outro") {
        const every = scoreEvery({ n: a.cada === undefined ? (sc.every || {}).n : a.cada, unit: a.unidade || (a.cada === undefined && sc.every ? sc.every.unit : "dias") });
        if (!every) throw erro("periodo outro: mande cada (1 a 365 dias, 1 a 52 semanas, 1 a 24 meses ou 1 a 2 anos) e a unidade (dias, semanas, meses ou anos).");
        novo.every = every;
        // conta do começo do período de agora: os pontos dele ficam
        novo.anchor = ((this.store.data.score || {}).current || {}).start || novo.anchor;
        mudou.push(`período: a cada ${everyLabel(every)}`);
      } else mudou.push(`período: ${{ semana: "a semana", quinzena: "a quinzena", mes: "o mês" }[tipo]}`);
    }
    chave("avisar_resultado", "notify", "o resultado vai para os celulares", "o resultado não vai para os celulares");
    chave("pontuar_a_mao", "manual", "dá para pontuar à mão em Recompensas", "sem pontuar à mão");
    if (a.lembrete !== undefined) {
      const h = linha(a.lembrete, 8);
      if (["nao", ""].includes(foldText(h))) {
        novo.remind = null;
        mudou.push("sem lembrete do placar");
      } else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(h)) {
        novo.remind = h;
        mudou.push(`lembrete do placar às ${h}`);
      } else throw erro("lembrete: HH:MM, ou nao.");
    }
    if (a.lembrete_para !== undefined) {
      if (!Array.isArray(a.lembrete_para)) throw erro("lembrete_para: a lista de quem recebe (vazia: todos).");
      const nomes = [...new Set(a.lembrete_para.map((v) => this._pessoa(v, "lembrete_para")))];
      const fora = nomes.find((n) => !novo.participants.includes(n));
      if (fora) throw erro(`${fora} não participa do placar. Participam: ${novo.participants.join(", ") || "ninguém"}.`);
      novo.remind_to = nomes.length ? nomes : null;
      mudou.push(nomes.length ? `o lembrete vai para ${nomes.join(", ")}` : "o lembrete vai para todos");
    }
    if (a.mesada !== undefined || a.valores !== undefined) {
      // 1.240.0, a mesada pelos pontos (lib/mesada.js): só com o GerencIA que tem os cofrinhos; os valores ligam
      if (a.mesada !== undefined && typeof a.mesada !== "boolean") throw erro("mesada: true ou false.");
      const on = a.mesada === undefined ? true : a.mesada;
      if (on && !this.gerenciaOn()) throw erro("A mesada precisa do GerencIA: ligue a integração em Mais › Configurações › Integrações.");
      if (on && !this.home.mesada.cofrinhos()) throw erro("A mesada precisa do GerencIA 1.209.0 ou mais novo, aberto.");
      const pessoas = { ...((novo.mesada || {}).pessoas || {}) };
      for (const v of Array.isArray(a.valores) ? a.valores : []) {
        const nome = this._pessoa(v && v.pessoa, "valores");
        if (!novo.participants.includes(nome)) throw erro(`${nome} não participa do placar. Participam: ${novo.participants.join(", ") || "ninguém"}.`);
        const de = pessoas[nome] || { fixo: 0, ponto: 0 };
        for (const [k, campo] of [["por_periodo", "fixo"], ["por_ponto", "ponto"]]) {
          if (v[k] === undefined) continue;
          if (!Number.isFinite(v[k]) || v[k] < 0) throw erro(`${k}: um valor em reais, de zero para cima.`);
          de[campo] = v[k];
        }
        pessoas[nome] = de;
        mudou.push(`a mesada de ${nome}: ${formatMoney(de.fixo)} por período e ${formatMoney(de.ponto)} por ponto`);
      }
      if (a.mesada !== undefined) mudou.push(on ? "mesada pelos pontos ligada" : "mesada pelos pontos desligada");
      novo.mesada = { on, pessoas };
    }
    if (!mudou.length) throw erro("Nada a mudar: mande ligado, participantes, periodo, cada, avisar_resultado, pontuar_a_mao, lembrete, lembrete_para, mesada ou valores.");
    if (novo.enabled && !novo.participants.length) throw erro("Para ligar o placar, diga quem participa (participantes).");
    if (novo.remind_to) novo.remind_to = novo.remind_to.filter((n) => novo.participants.includes(n));
    this.setApp({ score: novo });
    return `Recompensas: ${mudou.join("; ")}.`;
  }

  async _avisos(a) {
    const al = { meds: true, late: 30, caregivers: [], ...(this.store.data.app.alerts || {}) };
    const mudou = [];
    if (a.remedios !== undefined) {
      if (typeof a.remedios !== "boolean") throw erro("remedios: true ou false.");
      al.meds = a.remedios;
      mudou.push(a.remedios ? "os remédios avisam no celular" : "os remédios não avisam no celular");
    }
    if (a.atraso_minutos !== undefined) {
      const n = Number(a.atraso_minutos);
      if (!Number.isInteger(n) || n < 0 || n > LATE_MAX) throw erro(`atraso_minutos: de 0 (não avisa) a ${LATE_MAX} (12 horas).`);
      al.late = n;
      mudou.push(n ? `quem cuida é avisado com ${n} minutos de atraso` : "quem cuida não é avisado do atraso");
    }
    if (a.quem_cuida !== undefined) {
      if (!Array.isArray(a.quem_cuida)) throw erro("quem_cuida: a lista das pessoas.");
      al.caregivers = [...new Set(a.quem_cuida.map((v) => this._pessoa(v, "quem_cuida")))].slice(0, 10);
      mudou.push(al.caregivers.length ? `quem cuida: ${al.caregivers.join(", ")}` : "ninguém cuida");
    }
    const sobre = {};
    if (a.agenda !== undefined) {
      if (typeof a.agenda !== "boolean") throw erro("agenda: true ou false.");
      sobre.agenda_mudou = a.agenda;
      mudou.push(a.agenda ? "cada pessoa sabe quando outra muda a agenda dela" : "ninguém é avisado quando outra pessoa muda a agenda");
    }
    if (a.chuva !== undefined) {
      if (typeof a.chuva !== "boolean") throw erro("chuva: true ou false.");
      sobre.chuva_vespera = a.chuva;
      mudou.push(a.chuva ? "a chuva dos compromissos de amanhã avisa às 18h" : "a chuva não avisa na véspera");
    }
    if (a.tempestade !== undefined) {
      const quer = foldText(a.tempestade);
      const regiao = Object.values(REGIOES).flatMap((l) => l.slice(1)).find((r) => foldText(r) === quer) || "";
      if (!regiao && quer && quer !== "nao") throw erro("tempestade: a região do INMET com o nome inteiro, como em Mais › Configurações › Integrações › Tempo, ou nao.");
      sobre.inmet = regiao || null;
      mudou.push(regiao ? `os avisos do INMET são os de ${regiao}` : "os avisos do INMET não chegam");
    }
    if (!mudou.length) throw erro("Nada a mudar: mande remedios, atraso_minutos, quem_cuida, agenda, chuva ou tempestade.");
    if (mudou.length > Object.keys(sobre).length) this.setApp({ alerts: al });
    if (Object.keys(sobre).length) this.setApp(sobre);
    return `Avisos: ${mudou.join("; ")}.`;
  }

  async _pessoas_ferramenta(a) {
    const people = JSON.parse(JSON.stringify(this.store.data.app.people || {}));
    const nome = linha(a.nome, 40);
    if (!nome) throw erro("Falta o nome.");
    const n = foldText(nome);
    const todas = this._pessoas(true);
    const existe = todas.find((x) => foldText(x) === n);
    // 1.232.4: a cor ou quem cuida de uma pessoa do Home Assistant também ficam em people: por ele não se sabe de onde ela é
    const doHA = !!existe && [...(this.home.persons ? this.home.persons.values() : [])].some((p) => p.name === existe);
    if (a.pet !== undefined && typeof a.pet !== "boolean") throw erro("pet: true ou false.");
    const cuida = a.cuida === undefined ? undefined : linha(a.cuida, 40) ? this._pessoa(a.cuida, "cuida") : "";
    if (cuida && people[cuida] && people[cuida].pet) throw erro(`${cuida} é um pet: quem cuida é uma pessoa.`);
    if (a.acao === "nova") {
      if (existe) throw erro(`Já existe ${existe}. Para mudar, acao mudar.`);
      if (Object.keys(people).length >= 40) throw erro("Já são 40 pessoas e pets adicionados.");
      people[nome] = { ...(a.pet ? { pet: true } : {}), ...(cuida ? { care: cuida } : {}) };
      this.setApp({ people });
      return `${a.pet ? "Pet adicionado" : "Pessoa adicionada"}: ${nome}${cuida ? ` (os avisos vão para ${cuida})` : ""}.`;
    }
    if (!existe) throw erro(`${nome} não está na lista. Pessoas e pets: ${todas.join(", ") || "ninguém"}.`);
    if (a.acao === "apagar") {
      if (doHA || !people[existe]) throw erro(`${existe} é uma pessoa do Home Assistant: só sai por lá.`);
      delete people[existe];
      for (const v of Object.values(people)) if (v.care === existe) delete v.care;
      this.setApp({ people });
      return `Tirado de Pessoas e pets: ${existe}. O que já foi marcado continua.`;
    }
    if (a.acao !== "mudar") throw erro("acao: nova, mudar ou apagar.");
    if (a.pet === undefined && cuida === undefined) throw erro("Diga o que muda: pet ou cuida.");
    const v = { ...(people[existe] || {}) };
    const mudou = [];
    if (a.pet !== undefined) {
      if (a.pet && (doHA || !people[existe])) throw erro(`${existe} é uma pessoa do Home Assistant: não vira pet.`);
      if (a.pet) v.pet = true;
      else delete v.pet;
      mudou.push(a.pet ? "é um pet" : "não é um pet");
    }
    if (cuida !== undefined) {
      if (cuida === existe) throw erro("Quem cuida é outra pessoa.");
      if (cuida) v.care = cuida;
      else delete v.care;
      mudou.push(cuida ? `os avisos vão para ${cuida}` : "sem alguém escolhido para os avisos");
    }
    people[existe] = v;
    this.setApp({ people });
    return `${existe}: ${mudou.join("; ")}.`;
  }

  async _levar_para_resolvia(a) {
    this._resolviaLigado();
    const m = { maint_list: null, routine_list: null, ...(this.store.data.app.mirror || {}) };
    const mudou = [];
    for (const [campo, key, rot] of [["manutencoes", "maint_list", "as manutenções"], ["rotinas", "routine_list", "as rotinas"]]) {
      if (a[campo] === undefined) continue;
      if (["nenhuma", "nenhum", ""].includes(foldText(linha(a[campo])))) {
        m[key] = null;
        mudou.push(`${rot} não vão mais para o ResolvIA`);
      } else {
        const l = this._lista(a[campo], campo);
        m[key] = l.id;
        mudou.push(`${rot} vão para ${l.nome}`);
      }
    }
    if (!mudou.length) throw erro("Mande manutencoes e/ou rotinas: o nome da lista, ou nenhuma.");
    this.setApp({ mirror: { maint_list: m.maint_list || null, routine_list: m.routine_list || null } });
    return `Levar para o ResolvIA: ${mudou.join("; ")}.`;
  }

  async _trazer_tarefas(a) {
    this._resolviaLigado();
    const l = this._lista(a.lista);
    const prev = this.home.bringPreview(l.id);
    const dizer = () => prev.items.map((i) => `${i.summary}${i.every ? ` (a cada ${plural(i.every, "dia", "dias")})` : ""}`).join("; ");
    if (!prev.items.length) throw erro(`A lista ${l.nome} não tem tarefa para trazer.`);
    const quer = Array.isArray(a.tarefas) ? a.tarefas.map((t) => foldText(linha(t, 200))).filter(Boolean) : [];
    if (!quer.length) throw erro(`Diga as tarefas (ou ["todas"]). Em ${l.nome}: ${dizer()}.`);
    // 1.232.5: a rotina não tem anexos: com todas, a que tem um fica na lista; pelo nome, vem, e a resposta diz que ele não veio
    const comAnexo = prev.items.filter((i) => i.anexos).map((i) => i.summary);
    let ficaram = comAnexo;
    let itens = prev.items.filter((i) => !i.anexos);
    if (!itens.length && quer.length === 1 && quer[0] === "todas") throw erro(`Nenhuma trazida: o anexo não vai junto, e todas têm um. Para trazer mesmo assim, diga os nomes: ${comAnexo.join("; ")}.`);
    if (!(quer.length === 1 && quer[0] === "todas")) {
      ficaram = [];
      itens = [];
      for (const q of quer) {
        const i = prev.items.find((x) => foldText(x.summary) === q) || prev.items.find((x) => foldText(x.summary).includes(q));
        if (!i) throw erro(`Tarefa não encontrada em ${l.nome}: ${q}. As que dá para trazer: ${dizer()}.`);
        if (!itens.includes(i)) itens.push(i);
      }
    }
    const padrao = this.store.data.app.default_calendar;
    if (!linha(a.calendario) && !padrao) throw erro(`Diga o calendario onde criar as rotinas. Os que aceitam eventos novos: ${this.calendarios().filter((c) => c.cria && !c.fora).map((c) => c.nome).join(", ") || "nenhum"}.`);
    const cal = this.calendario(linha(a.calendario) || padrao, true);
    const tirar = a.tirar_da_lista !== false && prev.canDelete;
    const r = await this.home.bring({ entity_id: l.id, calendar: cal.id, uids: itens.map((i) => i.uid), remove: tirar });
    return `${plural(r.created, "rotina criada", "rotinas criadas")} em ${cal.nome}, de ${l.nome}${r.removed ? " (tiradas da lista)" : " (as tarefas continuam na lista)"}: ${itens.map((i) => i.summary).join("; ")}.${ficaram.length ? ` Ficaram na lista, porque o anexo não vai junto: ${ficaram.join("; ")}. Para trazer mesmo assim, diga o nome.` : ""}${itens.some((i) => i.anexos) ? ` Sem o anexo: ${itens.filter((i) => i.anexos).map((i) => i.summary).join("; ")}.` : ""}`;
  }

  /**
   * 1.126.0 (the owner, on the CorrerIA: "colocar algumas coisas do tipo agora com os dados da tela cheia, para que o correria
   * vire uma centralzinha de infos"): what needs attention now, in short lines for the Agora of the CorrerIA:
   * {linhas: [{texto, detalhe?, tom?: atrasado|hoje, tipo}], total, placar?}. The late first, then what is due now, then the
   * rest of today in time order. The bills of the GerencIA stay out (the GerencIA tells its own). 1.127.0 (the owner: "faltou
   * ícones… o ícone da lista de compras, ícone do remédio"): tipo is what the line is (remedio, rotina, conta, manutencao,
   * evento), for the icon there.
   */
  async _agora(a, ctx, now) {
    const ix = this.index(now);
    const hoje = startOfDay(now);
    const hojeYmd = ymd(hoje);
    const itens = [];
    const de = (w) => (w ? ` · ${w}` : "");
    const atraso = (min) => (min >= 60 ? `${Math.floor(min / 60)} h` : `${Math.max(1, min)} min`);
    let tipo = "";
    const por = (o, texto, detalhe, tom, k = "") => itens.push({ o, k, l: { texto: linha(texto, 90) || "(sem título)", ...(detalhe ? { detalhe } : {}), ...(tom ? { tom } : {}), tipo } });
    tipo = "remedio";
    for (const m of ix.meds || []) {
      if (m.state === "tomado" || m.state === "pulado") continue;
      if (m.state === "atrasado") por(0, m.summary, `atrasado ${atraso(m.late_min)}${de(m.who)}`, "atrasado");
      else if (m.state === "agora") por(1, m.summary, `agora${de(m.who)}`, "hoje");
      else por(3, m.summary, `${m.time ? `às ${m.time}` : "hoje"}${de(m.who)}`, "", m.time || "99");
    }
    // 1.232.0: o remédio que acaba em 5 dias ou menos; na lista de compras, não falta fazer nada
    for (const e of ix.estoque || []) if (e.acaba && !e.na_lista) por(e.dias === 0 ? 0 : 1, e.nome, `${minuscula(acabaTexto(e))}${de(e.quem)}`, e.dias === 0 ? "atrasado" : "hoje");
    tipo = "rotina";
    for (const x of ix.routines || []) {
      if (x.done) continue;
      const quando = x.time || (periodInfo(x.period) ? periodInfo(x.period).when : "");
      if (x.yesterday) por(0, x.summary, `de ontem${de(dizQuem(x))}`, "atrasado");
      else if (x.late > 0) por(0, x.summary, `atrasada ${plural(x.late, "dia", "dias")}${de(dizQuem(x))}`, "atrasado");
      else por(3, x.summary, `${quando ? `rotina · ${quando}` : "rotina"}${de(dizQuem(x))}`, "", x.time || "99");
    }
    // 1.191.0: a rotina mais esquecida, no fim (a que já está aí como atrasada, não de novo); nas férias, nada
    const pior = ix.away ? null : esqDe(ix).esquecidas[0];
    if (pior && !itens.some((i) => i.l.tipo === "rotina" && i.l.texto === linha(pior.nome, 90))) por(4, pior.nome, `esquecida · ${pior.freq.charAt(0).toLowerCase()}${pior.freq.slice(1)} · ${feitaTexto(pior)}`, "atrasado");
    tipo = "conta";
    for (const b of ix.bills || []) {
      if (b.paid) continue;
      const valor = b.value != null ? ` · ${money(b.value)}` : "";
      if (b.overdue) por(0, b.summary, `atrasada${valor}`, "atrasado");
      else if (b.due === hojeYmd) por(1, b.summary, `vence hoje${valor}`, "hoje");
    }
    tipo = "manutencao";
    if (!ix.away)
      for (const m of ix.maint || []) {
        if (m.state === "vencida") por(0, m.summary, situacaoManut(m), "atrasado");
        else if (m.days === 0) por(1, m.summary, "vence hoje", "hoje");
      }
    const { lista: evs } = await this.eventos(hoje, addDays(hoje, 1));
    tipo = "evento";
    for (const x of evs) {
      if (parseKind(x.e.description) || x.s >= addDays(hoje, 1).getTime() || Math.max(x.f, x.s + 1) <= now.getTime()) continue;
      const dia = isDay(x.e.start);
      por(2, x.e.summary, dia ? "o dia todo" : x.s <= now.getTime() ? `agora, até ${hm(new Date(x.f))}` : `às ${hm(new Date(x.s))}`, "", dia ? "" : hm(new Date(x.s)));
    }
    itens.sort((p, q) => p.o - q.o || String(p.k).localeCompare(String(q.k)));
    const vez = {};
    const out = { linhas: itens.map((i) => i.l).filter((l) => (vez[l.tipo] = (vez[l.tipo] || 0) + 1) <= AGORA_MAX), total: itens.length };
    if (this.placarOn()) {
      const s = this.home.scoreIndex(now.getTime());
      out.placar = { periodo: { nome: s.current.label }, pontos: Object.fromEntries(s.rows.map((r) => [r.name, r.points])), lider: s.leader || (s.rows.some((r) => r.points) ? "empate" : "ninguém pontuou") };
      const premio = s.current.reward || Object.entries(s.current.prizes || {}).map(([n, t]) => `${n}: ${t}`).join(" · ");
      if (premio) out.placar.premio = premio;
    }
    return json(out);
  }

  /** 1.242.0 (FA-S02): as opções do Dia da diarista, no mudar_opcoes. */
  _mudaDiarista(a, p, mudou) {
    const di = { on: false, palavra: PALAVRA, fone: "", avisar: false, conta: false, valor: 0, ...(this.store.data.app.diarista || {}) };
    const era = mudou.length;
    const sim = (campo) => {
      if (typeof a[campo] !== "boolean") throw erro(`${campo}: true ou false.`);
      return a[campo];
    };
    if (a.dia_da_diarista !== undefined) mudou.push((di.on = sim("dia_da_diarista")) ? "o dia da diarista ligado" : "o dia da diarista desligado");
    if (a.diarista_nome !== undefined) mudou.push(`na agenda, a diarista é «${(di.palavra = linha(a.diarista_nome, 40) || PALAVRA)}»`);
    if (a.diarista_whatsapp !== undefined) {
      di.fone = foneLimpo(a.diarista_whatsapp);
      if (!di.fone && linha(a.diarista_whatsapp)) throw erro("diarista_whatsapp: o telefone com o DDD.");
      mudou.push(di.fone ? `WhatsApp da diarista: ${foneBonito(di.fone)}` : "sem o WhatsApp da diarista");
    }
    if (a.diarista_avisar !== undefined) mudou.push((di.avisar = sim("diarista_avisar")) ? "aviso na véspera da diarista" : "sem o aviso na véspera da diarista");
    if (a.diarista_valor !== undefined) {
      if (!(Number.isFinite(a.diarista_valor) && a.diarista_valor >= 0 && a.diarista_valor <= 10000)) throw erro("diarista_valor: de 0 a 10000.");
      if (a.diarista_valor && this.store.data.app.gerencia_on !== true && p.gerencia_on !== true) throw erro("O pagamento precisa da integração com o GerencIA ligada (gerencia true).");
      Object.assign(di, { valor: a.diarista_valor, conta: a.diarista_valor > 0 });
      mudou.push(di.conta ? `o pagamento da diarista entra em Contas a pagar: ${formatMoney(di.valor)}` : "o pagamento da diarista não vai para o GerencIA");
    }
    if (mudou.length > era) p.diarista = limpaDiarista(di);
    if (a.diarista_guia_paga !== undefined) {
      const paga = sim("diarista_guia_paga");
      const { mes } = paga ? ((this.home.index || {}).diarista || {}).guia || {} : { mes: this.store.data.faxina.guia };
      if (!mes) throw erro(paga ? "Nenhuma guia do eSocial perto de vencer." : "Nenhuma guia do eSocial marcada como paga.");
      this.home.diarista.pagouGuia(mes, paga);
      mudou.push(`guia do eSocial de ${mes.slice(5)}/${mes.slice(0, 4)} ${paga ? "paga" : "em aberto"}`);
    }
  }

  /** 1.242.0 (FA-S02): o cartão do Agora, com a mensagem e o link. */
  async _diarista() {
    const di = this.store.data.app.diarista;
    if (!di || !di.on) throw erro("O Dia da diarista está desligado no CronologIA (ligue com cronologia_mudar_opcoes, dia_da_diarista true).");
    const { visita: v, guia } = (this.home.index || {}).diarista || {};
    if (!v && !guia) return `Nenhum compromisso «${di.palavra}» hoje nem amanhã.`;
    return json({
      ...(v ? { compromisso: v.titulo, quando: v.quando, comecar_por: v.comodos.map((c) => ({ comodo: c.nome, atrasado: c.itens })), falta_comprar: v.falta, mensagem: v.texto, abrir_no_whatsapp: v.link } : {}),
      ...(guia ? { guia_do_esocial: { mes: guia.mes, vence: guia.vence } } : {}),
    });
  }

  /** 1.191.0: as Mais puladas e as Esquecidas do fim de Mais › Rotinas (o mesmo cálculo, o lib/esquecidas.js). */
  async _rotinas_esquecidas(a, ctx, now) {
    const ix = this.index(now);
    const { puladas, esquecidas } = esqDe(ix);
    if (!puladas.length && !esquecidas.length) return `Nenhuma rotina esquecida, nem pulada em ${MIN_TAXA}% ou mais das vezes nos últimos ${JANELA} dias.`;
    return json({
      janela_dias: JANELA,
      // 1.191.1: com a taxa, como na tela («pulada 18 de 20 vezes (90%)»)
      mais_puladas: puladas.map((x) => ({ ...this.esquecidaItem(ix, x), puladas: x.puladas, vezes: x.vezes, taxa: `${x.taxa}%` })),
      esquecidas: esquecidas.map((x) => ({ ...this.esquecidaItem(ix, x), atraso: vezesTexto(x), [`feitas_nos_ultimos_${JANELA}_dias`]: `${x.feitas} de ${x.esperadas}` })),
    });
  }

  async _fazer_backup() {
    if (!this.backup) throw erro("O backup não está disponível agora.");
    const out = await this.backup();
    const fora = out.fora || []; // 1.221.0: o calendário que não respondeu fica de fora do backup, e a resposta diz qual
    return `Backup salvo em ${out.folder}/${out.name}.${fora.length ? ` Sem os eventos de ${fora.join(", ")}, que ${fora.length === 1 ? "não respondeu" : "não responderam"}: tente de novo mais tarde.` : ""}`;
  }

  /** 1.110.0: what the AI of this app reads in the file the person sent (the same reading of the screen). */
  async _ler_arquivo(a, ctx) {
    // 1.171.0: all the photos and PDFs of the message (anexos), read together
    const { files, total } = correriaFiles(ctx.anexo, ctx.anexos);
    if (!total) throw erro("Falta o arquivo: peça para a pessoa mandar a foto ou o PDF na conversa e tente de novo.");
    if (!files.length) throw erro("O CronologIA lê foto (JPG, PNG ou WebP) ou PDF. Diga isso à pessoa.");
    if (!this.ler) throw erro("A leitura por IA não está disponível no CronologIA.");
    let out;
    try {
      out = await this.ler({ text: typeof a.dica === "string" ? a.dica.slice(0, 500) : "", images: files });
    } catch (err) {
      throw erro(`O CronologIA não conseguiu ler o arquivo: ${err.message} Diga isso à pessoa, sem inventar o que há nele.`);
    }
    const evs = (out && out.events) || [];
    if (!evs.length) return "A IA do CronologIA leu o arquivo e não achou nenhum compromisso com data nele. Diga isso à pessoa e pergunte o que ela quer fazer.";
    const REP = { daily: "todo dia", weekly: "toda semana", monthly: "todo mês", yearly: "todo ano" };
    const lines = evs.map((e) => {
      const quando = `${e.date}${e.start ? ` ${e.start}` : ""}${e.end ? `–${e.end}` : ""}${e.end_date ? ` até ${e.end_date}` : ""}`;
      return `- ${e.title} · ${quando}${e.location ? ` · ${e.location}` : ""}${e.repeat ? ` · repete ${REP[e.repeat] || e.repeat}` : ""}${e.notes ? ` · observações: ${e.notes.replace(/\s+/g, " ").slice(0, 200)}` : ""}`;
    });
    return `${noArquivo(files.length)} (lido pela IA do CronologIA${out.provider ? `, ${out.provider}` : ""}) ${evs.length === 1 ? "há 1 compromisso" : `há ${evs.length} compromissos`}:\n${lines.join("\n")}\nNada foi criado. Mostre à pessoa e crie com cronologia_criar_compromisso os que ela quiser.`;
  }

  /** Runs a tool: {texto, grava}. A wrong argument throws ErroFerramenta (400); an unknown name, status 404. */
  /**
   * 1.114.0: o Selecionar de Mais › Rotinas: muda (quem, pontos, comodos) ou apaga vários cadastros de uma vez, deste em
   * diante, com as mesmas regras do editar_compromisso e do apagar_compromisso. itens: [{id, campos}] para alterar (cada um
   * com os seus campos: o Desfazer manda os de antes) ou [id] para apagar. -> {feitos, falhas: [{nome, erro}], desfazer: [{id, campos}],
   * apagados: [os ids nos Apagados]}
   */
  async lote(acao, itens, { nome = "", cliente = "CronologIA" } = {}, now = new Date()) {
    if (!["alterar", "apagar"].includes(acao)) throw erro("acao: alterar ou apagar.");
    if (!Array.isArray(itens) || !itens.length) throw erro("Nada selecionado.");
    const ctx = { cliente: linha(cliente, 20) || "CronologIA", nome: linha(nome, 40), apagados: [] };
    const cat = new Map((this.index(now).catalog || []).map((c) => [c.key, c]));
    const out = { feitos: 0, falhas: [], desfazer: [], apagados: ctx.apagados };
    for (const it of itens.slice(0, 200)) {
      const id = acao === "apagar" ? it : it && it.id;
      if (typeof id !== "string" || !id) {
        out.falhas.push({ nome: "?", erro: "Item inválido." });
        continue;
      }
      const row = cat.get(id);
      try {
        if (acao === "apagar") await this._apagar_compromisso({ id, escopo: "este_e_proximos" }, ctx, now);
        else {
          const c = it.campos && typeof it.campos === "object" ? it.campos : {};
          const campos = {};
          for (const k of ["quem", "revezam", "pontos", "comodos"]) if (k in c) campos[k] = c[k];
          if (!Object.keys(campos).length) throw erro("Nada para mudar.");
          const t = await this._editar_compromisso({ id, ...campos, escopo: "este_e_proximos" }, ctx, now);
          const novo = / id: (\S+)$/.exec(t);
          if (row) {
            const antes = {};
            if ("quem" in campos || "revezam" in campos) Object.assign(antes, row.reveza ? { revezam: row.reveza } : { quem: row.who || "" });
            if ("pontos" in campos) antes.pontos = row.points || 0;
            if ("comodos" in campos) antes.comodos = namesOf(row.rooms, row.room);
            out.desfazer.push({ id: novo ? novo[1] : id, campos: antes });
          }
        }
        out.feitos += 1;
      } catch (err) {
        out.falhas.push({ nome: row ? row.summary : id, erro: err.message });
      }
    }
    return out;
  }

  async chamar(nome, argumentos, { pessoa, cliente, anexo = null, anexos = null } = {}, now = new Date()) {
    const f = POR_NOME.get(String(nome || ""));
    if (!f) throw Object.assign(new Error(`Ferramenta desconhecida: ${nome}.`), { status: 404 });
    const a = argumentos && typeof argumentos === "object" && !Array.isArray(argumentos) ? argumentos : {};
    const campos = (x) => Object.keys((x || f).entrada.properties);
    const sobra = argumentoDesconhecido(a, campos(f), campos(this.listar().find((x) => x.nome === f.nome)));
    if (sobra) throw erro(sobra);
    const p = pessoa && typeof pessoa === "object" ? pessoa : {};
    // who connected (approved in the panel): the person of Home Assistant by the id, else the name sent
    const known = typeof p.id === "string" && this.home.persons ? this.home.persons.get(p.id) : null;
    const ctx = { nome: linha(known ? known.name : p.nome, 40), cliente: linha(cliente, 20) || "CorrerIA", anexo, anexos };
    // the Extrato of the placar says who did it and where from ("pelo Claude")
    return asActor({ by: this.home.participant(ctx.nome) || ctx.nome, via: ctx.cliente }, async () => {
      try {
        const texto = await this[f.nome === "pessoas" ? "_pessoas_ferramenta" : `_${f.nome}`](a, ctx, now);
        return { texto, grava: f.grava };
      } catch (err) {
        // what the rules of the app (or the calendar) refuse is said to the AI as a wrong argument
        if (!err.status && ERROS_DA_REGRA.has(err.code)) throw erro(err.message);
        throw err;
      }
    });
  }

  // ---------------------------------------------------------------- calendars

  /** Every calendar of Home Assistant: name (as renamed here), what it allows, hidden or out. */
  calendarios() {
    const prefs = this.store.data.calendars || {};
    return [...this.calStates()]
      .filter(([, st]) => st)
      .map(([id, st]) => {
        const p = prefs[id] || {};
        const f = Number((st.attributes && st.attributes.supported_features) || 0);
        return { id, nome: p.name || (st.attributes && st.attributes.friendly_name) || id, cria: !!(f & F.CREATE), apaga: !!(f & F.DELETE), edita: !!(f & F.UPDATE), oculto: !!p.hidden, fora: st.state === "unavailable" };
      })
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }

  /** The calendar of Novo: the one chosen in Opções, else one that lets edit and delete later (the same rule as the screen). */
  padrao() {
    const w = this.calendarios().filter((c) => c.cria && !c.fora);
    const pref = this.store.data.app.default_calendar;
    const vis = w.filter((c) => !c.oculto);
    return w.find((c) => c.id === pref) || vis.find((c) => c.edita && c.apaga) || vis.find((c) => c.apaga) || vis[0] || w[0] || null;
  }

  /** 1.99.0: the calendar of a person (chosen in Mais › Avisos › Pessoas e pets, or the one with the name). */
  daPessoa(nome) {
    const w = this.calendarios().filter((c) => c.cria && !c.fora);
    const pc = personCalendar(nome, this.store.data.app.people || {}, w.map((c) => ({ id: c.id, name: c.nome })));
    if (!pc) throw erro(`${nome} não tem calendário (escolha em Mais › Família › Pessoas e pets) ou mande calendario. Os que aceitam eventos novos: ${w.map((c) => `${c.nome} (${c.id})`).join(", ") || "nenhum"}.`);
    return w.find((c) => c.id === pc.id);
  }

  /** A calendar for a model: one named like it (Remédios, Casa…), else the default one. */
  doModelo(kind) {
    const w = this.calendarios().filter((c) => c.cria && !c.fora);
    const re = { remedio: /rem[eé]dio|medica|sa[uú]de/i, conta: /conta|finan|pagar|boleto/i, rotina: /casa|lar|rotina|tarefa/i, manutencao: /manuten|casa|lar/i }[kind];
    return w.find((c) => re.test(c.nome) && c.edita) || this.padrao();
  }

  /** A calendar by id or name; `cria`: it must take new events. */
  calendario(v, cria = false) {
    const all = this.calendarios().filter((c) => !c.fora);
    const n = foldText(v);
    const c = all.find((x) => x.id === String(v).trim()) || all.find((x) => foldText(x.nome) === n) || all.find((x) => n && foldText(x.nome).includes(n));
    const ok = all.filter((x) => x.cria);
    const nomes = (cria ? ok : all).map((x) => `${x.nome} (${x.id})`).join(", ") || "nenhum";
    if (!c) throw erro(`Calendário não encontrado: ${v}. ${cria ? "Os que aceitam eventos novos" : "Os calendários"}: ${nomes}.`);
    if (cria && !c.cria) throw erro(`O calendário ${c.nome} não aceita eventos novos. Os que aceitam: ${ok.map((x) => `${x.nome} (${x.id})`).join(", ") || "nenhum"}.`);
    return c;
  }

  /** The events of the calendars (the visible ones, or one) overlapping [de, ate], sorted. */
  async eventos(de, ate, cal = null) {
    const vistos = cal ? [cal] : this.calendarios().filter((c) => !c.oculto);
    const cals = cal ? vistos : vistos.filter((c) => !c.fora);
    const t0 = startOfDay(de).getTime();
    const t1 = addDays(ate, 1).getTime();
    const start = isoWithOffset(new Date(t0));
    const end = isoWithOffset(new Date(t1));
    // 1.232.2: o calendário fora do ar no Home Assistant também é dito: sem os eventos dele, a resposta parecia completa
    const falhas = vistos.filter((c) => !cals.includes(c)).map((c) => c.nome);
    const out = [];
    await Promise.all(
      cals.map(async (c) => {
        try {
          for (const e of await this.fetchEvents(c.id, start, end)) {
            const s = msOf(e.start);
            const f = msOf(e.end) || s;
            if (Number.isFinite(s) && s < t1 && Math.max(f, s + 1) > t0) out.push({ cal: c, e, s, f });
          }
        } catch (err) {
          falhas.push(c.nome);
        }
      }),
    );
    out.sort((a, b) => a.s - b.s || String(a.e.summary).localeCompare(String(b.e.summary), "pt-BR"));
    return { lista: out, falhas: falhas.sort() };
  }

  /** One event as the AI reads it. */
  /** 1.102.0: de quem é cada calendário (a pessoa dele, como no De quem do Adicionar): {calendar.x → nome}. */
  donos(now = new Date()) {
    const prefs = this.store.data.app.people || {};
    const w = this.calendarios().filter((c) => c.cria && !c.fora).map((c) => ({ id: c.id, name: c.nome }));
    const m = new Map();
    for (const p of this.index(now).people || []) {
      if (p.pet) continue;
      const pc = personCalendar(p.name, prefs, w);
      if (pc && !m.has(pc.id)) m.set(pc.id, p.name);
    }
    return m;
  }

  evento({ cal, e, s, f }, comCalendario = true, donos = null) {
    const k = parseKind(e.description);
    const out = { id: occurrenceKey(cal.id, e), titulo: e.summary || "(sem título)", data: ymd(new Date(s)) };
    // 1.102.0: de quem é (a pessoa do calendário); sem pessoa, da casa
    if (donos) out.de = donos.get(cal.id) || "casa";
    if (isDay(e.start)) {
      out.dia_todo = true;
      const last = ymd(addDays(new Date(f), -1));
      if (last > out.data) out.ate = last;
    } else {
      out.inicio = hm(new Date(s));
      out.fim = hm(new Date(f));
      if (ymd(new Date(f - 1)) > out.data) out.termina = ymd(new Date(f - 1));
    }
    if (comCalendario) out.calendario = cal.nome;
    if (e.location) out.local = linha(e.location, 200);
    if (k) {
      out.modelo = modelo(k);
      Object.assign(out, this._quemFaz(k.reveza ? this.home.quemFaz(cal.id, e, k) : k.who, k.reveza));
      if (k.dose) out.dose = k.dose;
      if (k.alto) out.tocar_no_silencioso = true;
      if (k.value != null) out.valor = k.value;
      if (k.points) out.pontos = k.points;
      if (k.kind === "manutencao") out.a_cada = everyLabel(k.every);
      if (k.after) out.volta = `${everyLabel(k.after)} depois de feita`;
      if (k.notes) out.notas = linha(k.notes, 300);
    } else {
      if (e.description) out.notas = linha(e.description, 300);
      const a = this.home.agenda && e.uid ? this.home.agenda.doEvento(cal.id, e) : null;
      if (a) out.avisa = antesTexto(a.min); // 1.235.0 (CR-N07)
      const sai = this.home.sair && e.uid && this.home.sair.ligada() ? this.home.sair.doEvento(cal.id, e) : null; // 1.238.0 (CR-N02)
      if (sai) out.avisa_hora_de_sair = `para chegar ${chegarTexto(sai.min)}`;
      const tempo = this.home.tempo ? tempoTexto(this.home.tempo.doEvento(e)) : "";
      if (tempo) out.tempo = tempo; // 1.237.0 (CR-N04)
    }
    if (e.rrule) out.repete = repeteTexto(e.rrule);
    return out;
  }

  /** "Dentista · 13/11/2026 (sexta) 15:00–16:00 · Pessoal · toda semana". */
  linhaEvento(cal, ev) {
    const s = new Date(msOf(ev.start));
    const f = new Date(msOf(ev.end));
    const quando = isDay(ev.start)
      ? `${dm(ev.start)} (${WEEKDAY[s.getDay()]})${f - s > DAY ? ` a ${dm(ymd(addDays(f, -1)))}` : ""}, dia todo`
      : `${dm(ymd(s))} (${WEEKDAY[s.getDay()]}) ${hm(s)}–${hm(f)}`;
    const k = parseKind(ev.description);
    const extra = k ? [k.dose, k.value != null ? money(k.value) : "", k.reveza ? `${k.reveza.join(", ")} se revezam` : k.who, k.kind === "manutencao" ? `a cada ${everyLabel(k.every)}` : "", k.points ? plural(k.points, "ponto", "pontos") : ""].filter(Boolean).join(", ") : "";
    const tipo = k ? `${KINDS[k.kind].label.toLowerCase()}${extra ? ` (${extra})` : ""}` : "";
    return [ev.summary, quando, cal.nome, tipo, repeteTexto(ev.rrule)].filter(Boolean).join(" · ");
  }

  /**
   * The event of an id, read again from Home Assistant: {cal, raw}. 1.232.4: o id é o de quando ele foi criado, e o dia, a hora
   * ou o calendário podem ter mudado depois (o Tirar de um e-mail do CorrerIA dizia que o compromisso já não estava lá).
   */
  async acharEvento(id) {
    const p = partesId(this.home.trocas.chave(String(id || "").trim()));
    if (!p) throw erro(`Id inválido: ${id || "(vazio)"}. Use o id de cronologia_agenda ou de cronologia_resumo.`);
    if (p.cal === "gerencia") throw erro("Essa é uma conta do GerencIA: mude pelo GerencIA.");
    const cal = this.calendarios().find((c) => c.id === p.cal);
    if (!cal) throw erro(`Calendário não encontrado: ${p.cal}. Busque o evento de novo com cronologia_agenda.`);
    const t = quandoMs(p.quando);
    if (!Number.isFinite(t)) throw erro(`Id inválido: ${id}. Use o id de cronologia_agenda.`);
    const d0 = startOfDay(new Date(t));
    const evs = await this.fetchEvents(cal.id, isoWithOffset(addDays(d0, -1)), isoWithOffset(addDays(d0, 2)));
    const same = (e) => (e.uid || e.summary) === p.uid;
    let raw = evs.find((e) => same(e) && (e.recurrence_id || e.start) === p.quando) || evs.find((e) => same(e) && msOf(e.start) === t);
    if (!raw) {
      // o mesmo uid noutro dia, quando é um só e não se repete: de uma série não dá para saber qual das vezes é
      const dele = (await this.fetchEvents(cal.id, isoWithOffset(addDays(d0, -60)), isoWithOffset(addDays(d0, 400)))).filter((e) => e.uid && e.uid === p.uid);
      if (dele.length === 1 && !dele[0].recurrence_id && !dele[0].rrule) raw = dele[0];
    }
    if (!raw) throw erro(`Evento não encontrado: ${id}. Busque de novo com cronologia_agenda.`);
    return { cal, raw };
  }

  /** Os ids dos eventos com o mesmo título (ou o uid) e o mesmo começo; null quando o calendário não responde. */
  async iguais(cal, ev, uid = "") {
    try {
      const s = msOf(ev.start);
      const d0 = startOfDay(new Date(s));
      const evs = await this.fetchEvents(cal.id, isoWithOffset(d0), isoWithOffset(addDays(d0, 2)));
      return evs.filter((x) => (uid ? x.uid === uid : x.summary === ev.summary) && msOf(x.start) === s).map((x) => occurrenceKey(cal.id, x));
    } catch (err) {
      return null;
    }
  }

  /**
   * The id of an event just created (Home Assistant doesn't say it): read that day again. uid: the one it has, when known.
   * antes (1.232.4): os iguais de antes de criar (o que outra pessoa já tinha com o mesmo título e hora); o novo é o que não
   * estava. null quando não deu para ler antes: só vale se há um só.
   */
  async idCriado(cal, ev, uid = "", antes = []) {
    const agora = (await this.iguais(cal, ev, uid)) || [];
    if (!antes) return agora.length === 1 ? agora[0] : null;
    return agora.find((k) => !antes.includes(k)) || null;
  }

  /** A model occurrence followed by the app (dose, routine, bill, maintenance) by its id. */
  ocorrencia(id) {
    const o = this.home.findOccurrence(id);
    if (o) return o;
    const p = partesId(id);
    if (!p) return null;
    const t = quandoMs(p.quando);
    for (const x of this.home.occurrences()) if (x.cal === p.cal && (x.raw.uid || x.raw.summary) === p.uid && (x.raw.recurrence_id === p.quando || x.start === t)) return x;
    return null;
  }

  index(now) {
    this.home.rebuild();
    return this.home.index || { meds: [], routines: [], bills: [], maint: [], catalog: [], people: [], checks: {}, esquecidas: { puladas: [], esquecidas: [] } };
  }

  /**
   * 1.191.0: uma rotina das Mais puladas ou das Esquecidas (lib/esquecidas.js), com o id da próxima vez dela (o de Mais ›
   * Rotinas, para mudar_dia e editar_compromisso) e quando foi feita pela última vez.
   */
  esquecidaItem(ix, x) {
    const c = ix.catalog.find((r) => r.kind === "rotina" && r.cal === x.cal && foldText(r.summary) === foldText(x.nome));
    const r = { ...(c ? { id: c.key } : {}), nome: x.nome };
    if (x.quem) r.quem = x.quem;
    r.frequencia = x.freq;
    r.ultima_vez = feitaTexto(x);
    if (x.feita) r.feita_em = x.feita;
    return r;
  }

  placarOn() {
    const st = scoreSettings(this.store.data.app);
    return st.enabled && st.participants.length > 0 ? st : null;
  }

  // ---------------------------------------------------------------- reading

  async _resumo(a, ctx, now) {
    const ix = this.index(now);
    const hoje = startOfDay(now);
    const st = this.placarOn();
    const out = { agora: `${ymd(now)} ${hm(now)} (${WEEKDAY[now.getDay()]})` };
    const away = cleanAway(this.store.data.app.away);
    if (away && away.to >= ymd(hoje)) out.ferias = { de: away.from, ate: away.to, agora: ymd(hoje) >= away.from, regra: "rotinas, tarefas e manutenção pausadas; remédios continuam" };
    const { lista: evs, falhas } = await this.eventos(hoje, addDays(hoje, 1));
    const comp = evs.filter((x) => !parseKind(x.e.description));
    const donos = this.donos(now);
    const noDia = (d) => comp.filter((x) => x.s < addDays(d, 1).getTime() && Math.max(x.f, x.s + 1) > d.getTime()).map((x) => this.evento(x, true, donos));
    out.compromissos = { hoje: noDia(hoje), amanha: noDia(addDays(hoje, 1)) };
    if (falhas.length) out.calendarios_sem_resposta = falhas;
    out.remedios_hoje = ix.meds.map((m) => {
      const r = { id: m.key, nome: m.summary, hora: m.time || "dia todo" };
      if (m.dose) r.dose = m.dose;
      if (m.who) r.quem = m.who;
      r.situacao = m.state === "tomado" ? "tomado" : m.state === "pulado" ? "pulado" : m.state === "atrasado" ? `atrasado (${m.late_min} min)` : m.state === "agora" ? "na hora" : "mais tarde";
      if (m.taken && m.taken.by) r.marcado_por = m.taken.by;
      const mi = this._medInfoDe(m.summary, m.who);
      if (mi) {
        r.tem_info_medica = true;
        if (mi.confere === false && mi.aviso_dose) r.aviso_dose = mi.aviso_dose;
      }
      const casa = this.emCasa(ix, m.summary, m.who);
      if (casa) r.em_casa = casa;
      return r;
    });
    out.rotinas_hoje = ix.routines.map((x) => {
      const r = { id: x.key, nome: x.summary, quando: x.time || (periodInfo(x.period) ? periodInfo(x.period).when : "dia todo") };
      Object.assign(r, this._quemFaz(x.who, x.reveza));
      if (st && x.points) r.pontos = x.points;
      if (x.after) r.volta = `${everyLabel(x.after)} depois de feita`;
      r.situacao = x.done ? (x.done.skipped ? "pulada" : x.done.part ? `feita em parte hoje (${Math.round(((x.part && x.part.done) || x.done.part.frac) * 100)}%), o resto amanhã` : "feita") : x.yesterday ? "de ontem, não feita" : x.late > 0 ? `atrasada ${plural(x.late, "dia", "dias")}` : "a fazer";
      // Feito em parte: what is left to do (and its points)
      if (!x.done && x.part) r.falta = `${Math.round((1 - x.part.done) * 100)}%${st && x.points ? ` (+${Math.max(0, x.points - x.part.points)})` : ""}`;
      if (x.done && x.done.by && !x.done.skipped) r.feita_por = x.done.by;
      return r;
    });
    const contas = ix.bills.map((b) => ({ id: b.key, nome: b.summary, valor: b.value, vence: b.due, situacao: b.paid ? "paga" : b.overdue ? "atrasada" : "a pagar", origem: "calendário" }));
    const g = this.gerenciaOn() && this.gerencia && this.gerencia.state && this.gerencia.state.ligado ? this.gerencia.state : null;
    if (g) {
      const lim = ymd(addDays(hoje, 9));
      for (const c of g.contas || []) {
        if (c.pago || !(String(c.vencimento) <= lim)) continue;
        const pagar = (this.store.data.app.pagar_em || {})[c.id]; // o dia em que a pessoa disse que vai pagar
        contas.push({ id: `gerencia|${c.id}`, nome: c.descricao, valor: c.valor, vence: c.vencimento, situacao: String(c.vencimento) < ymd(hoje) ? "atrasada" : "a pagar", origem: "GerencIA", ...(pagar >= ymd(hoje) ? { vai_pagar_em: pagar } : {}) });
      }
      contas.sort((x, y) => String(x.vence).localeCompare(String(y.vence)));
    }
    out.contas = contas;
    // 1.191.0: a rotina mais esquecida (as outras em rotinas_esquecidas)
    const { esquecidas } = esqDe(ix);
    if (esquecidas.length) out.rotina_mais_esquecida = { ...this.esquecidaItem(ix, esquecidas[0]), atraso: vezesTexto(esquecidas[0]), outras_esquecidas: esquecidas.length - 1 };
    out.manutencao = ix.maint.map((m) => {
      const r = { id: m.key, nome: m.summary, proxima: m.due, situacao: ix.away ? "pausada nas férias" : situacaoManut(m), a_cada: everyLabel(m.every) };
      if (m.who) r.quem = m.who;
      if (m.history && m.history[0]) r.ultima_vez = m.history[0];
      if (st && m.points) r.pontos = m.points;
      return r;
    });
    if (st) {
      const s = this.home.scoreIndex(now.getTime());
      out.placar = { periodo: s.current.label, ate: ymd(addDays(fromYmd(s.current.end), -1)), pontos: Object.fromEntries(s.rows.map((r) => [r.name, r.points])), lider: s.leader || (s.rows.some((r) => r.points) ? "empate" : "ninguém pontuou") };
      const premio = s.current.reward || Object.entries(s.current.prizes || {}).map(([n, t]) => `${n}: ${t}`).join(" · ");
      if (premio) out.placar.premio = premio;
    }
    const p = this.padrao();
    out.calendario_padrao = p ? `${p.nome} (${p.id})` : null;
    return json(out);
  }

  async _agenda(a, ctx, now) {
    const hoje = startOfDay(now);
    const de = a.de ? parseDia(a.de, hoje, "de") : hoje;
    const ate = a.ate ? parseDia(a.ate, hoje, "ate", { desde: de }) : addDays(de, 7);
    if (ate < de) throw erro("O fim do período (ate) vem antes do começo (de).");
    if ((ate - de) / DAY > MAX_DIAS) throw erro(`Período grande demais (até ${MAX_DIAS} dias).`);
    const cal = a.calendario ? this.calendario(a.calendario) : null;
    const limite = Math.max(1, Math.min(MAX_LISTA, Math.round(Number(a.limite) || 200)));
    const busca = foldText(a.busca);
    const { lista, falhas } = await this.eventos(de, ate, cal);
    // 1.220.1: como no Calendário, sem a cópia antiga de uma rotina que já está na próxima data
    const copias = new Set((this.home.index || {}).copias || []);
    const evs = lista.filter((x) => !copias.has(occurrenceKey(x.cal.id, x.e)));
    const achados = busca ? evs.filter((x) => [x.e.summary, x.e.location, x.e.description].some((t) => foldText(t).includes(busca))) : evs;
    const donos = this.donos(now);
    const out = { periodo: { de: ymd(de), ate: ymd(ate) }, encontrados: achados.length, mostrando: Math.min(limite, achados.length), eventos: achados.slice(0, limite).map((x) => this.evento(x, true, donos)) };
    if (falhas.length) out.calendarios_sem_resposta = falhas;
    return json(out);
  }

  /** 1.190.0: os feriados nacionais, os próximos ou os de um período (até 400 dias). */
  /** 1.194.0: os indicadores e, com graficos, as séries dos gráficos (montados pelo servidor, do histórico e do índice). */
  async _indicadores(a, ctx, now) {
    if (!this.indicadores) throw erro("Os indicadores não estão disponíveis agora.");
    // 1.241.0: O ano da casa do CorrerIA
    if (a.ano !== undefined && a.ano !== null) {
      const ano = Number(a.ano);
      if (!(Number.isInteger(ano) && ano >= 2000 && ano <= 2100)) throw erro("ano: use 4 números, como 2026.");
      return json(await this.indicadores({ ano }));
    }
    // 1.195.0: os compromissos de hoje até daqui a 7 dias (os eventos sem modelo dos calendários à vista, o que ainda não
    // acabou), lidos na hora como na agenda
    const hoje = startOfDay(now);
    const { lista, falhas } = await this.eventos(hoje, addDays(hoje, 7));
    const compromissos = lista
      .filter((x) => !parseKind(x.e.description) && Math.max(x.f, x.s + 1) > now.getTime())
      .map((x) => ({ titulo: linha(x.e.summary, 40), dia: ymd(new Date(x.s)), hora: isDay(x.e.start) ? "" : hm(new Date(x.s)) }));
    return json(await this.indicadores({ graficos: a.graficos === true || a.graficos === "true", compromissos, semResposta: falhas }));
  }

  /** 1.193.0: os anexos (os nomes e quantos; o conteúdo nunca sai por aqui). */
  async _anexos(a, ctx, now) {
    const itens = Object.values(this.arquivos ? this.arquivos.ler().itens : {});
    if (!itens.length) return "Nenhum anexo no CronologIA.";
    const ix = this.index(now);
    const cad = new Map((ix.catalog || []).map((c) => [`${c.cal}|${c.uid || c.summary}`, c]));
    const nomeDe = (it) => (cad.get(it.chave) ? cad.get(it.chave).summary : it.titulo || "(fora da agenda)");
    const base = (it) => ({ item: nomeDe(it), tipo: KINDS[it.tipo].label, ...(cad.get(it.chave) ? { id: cad.get(it.chave).key } : {}) });
    const q = linha(a.item, 300);
    if (!q) return json(itens.map((it) => ({ ...base(it), anexos: it.arquivos.length })));
    const n = foldText(q);
    const achados = itens.filter((it) => q === it.chave || q.startsWith(`${it.chave}|`) || (n && foldText(nomeDe(it)).includes(n)));
    if (!achados.length) return `Nenhum item com anexos parecido com «${q}».`;
    const formato = (m) => (m === "application/pdf" ? "PDF" : m.split("/")[1].replace("jpeg", "jpg").toUpperCase());
    return json(
      achados.map((it) => ({
        ...base(it),
        anexos: it.arquivos.map((f) => ({ nome: f.nome, ...(f.rotulo ? { rotulo: ROTULOS[it.tipo][f.rotulo] } : {}), formato: formato(f.mime), tamanho_kb: Math.max(1, Math.round(f.tamanho / 1024)), em: f.em.slice(0, 10) })),
      })),
    );
  }

  async _feriados(a, ctx, now) {
    if (this.store.data.app.feriados === false) throw erro("Os feriados estão desligados no CronologIA (ligue com cronologia_mudar_opcoes, feriados true).");
    const hoje = startOfDay(now);
    let lista;
    if (a.de || a.ate) {
      const de = a.de ? parseDia(a.de, hoje, "de") : hoje;
      const ate = a.ate ? parseDia(a.ate, hoje, "ate", { desde: de }) : addDays(de, 365);
      if (ate < de) throw erro("ate antes de de.");
      if ((ate - de) / DAY > MAX_DIAS) throw erro(`Período grande demais: até ${MAX_DIAS} dias.`);
      lista = feriadosEntre(ymd(de), ymd(ate));
    } else lista = proximosFeriados(hoje, Math.max(1, Math.min(50, Math.round(Number(a.quantos) || 5))));
    if (!lista.length) return "Nenhum feriado nacional nesse período.";
    return lista.map((f) => `${f.data} (${WEEKDAY[fromYmd(f.data).getDay()]}): ${f.nome}`).join("\n");
  }

  async _cadastros(a, ctx, now) {
    const ix = this.index(now);
    const p = this.padrao();
    const st = this.placarOn();
    const nomeCal = new Map(this.calendarios().map((c) => [c.id, c.nome]));
    const calendarios = this.calendarios().map((c) => {
      const r = { id: c.id, nome: c.nome, pode: c.cria ? ["criar", ...(c.edita || c.apaga ? ["editar"] : []), ...(c.apaga ? ["apagar"] : [])].join(", ") : "só ler" };
      if (p && p.id === c.id) r.padrao = true;
      if (c.oculto) r.oculto = true;
      if (c.fora) r.fora_do_ar = true;
      return r;
    });
    // 1.108.0: only what is of one room (the routines and the maintenances have rooms; the rest has none)
    const comodo = foldText(String(a.comodo || "")).trim();
    const doComodo = (c) => !comodo || (c.rooms || []).some((r) => foldText(r).trim() === comodo);
    const cadastrados = (ix.catalog || []).filter(doComodo).slice(0, 300).map((c) => {
      const r = { id: c.key, tipo: KINDS[c.kind].label, nome: c.summary, quando: c.time || (periodInfo(c.period) ? periodInfo(c.period).when : "dia todo") };
      r.repete = c.kind === "manutencao" ? `a cada ${everyLabel(c.every)}` : c.after ? `volta ${everyLabel(c.after)} depois de feita` : c.rrule ? repeteTexto(c.rrule) : "uma vez";
      r.proxima = c.next;
      if (c.late) r.atrasada = true;
      Object.assign(r, this._quemFaz(c.who, c.reveza));
      if (c.dose) r.dose = c.dose;
      if (c.alto) r.tocar_no_silencioso = true;
      if (c.kind === "remedio") {
        const mi = this._medInfoDe(c.summary, c.who);
        if (mi) {
          r.info_medica = mi.resumo;
          if (mi.confere === false && mi.aviso_dose) r.aviso_dose = mi.aviso_dose;
        }
        const casa = this.emCasa(ix, c.summary, c.who);
        if (casa) r.em_casa = casa;
      }
      if (c.value != null) r.valor = c.value;
      if (st && c.points) r.pontos = c.points;
      if (c.rooms && c.rooms.length) r.comodos = c.rooms;
      if (c.equips && c.equips.length) r.equipamentos = c.equips;
      r.calendario = nomeCal.get(c.cal) || c.cal;
      return r;
    });
    // 1.99.0: each person with their calendar (where an appointment of theirs goes)
    const w = this.calendarios().filter((c) => c.cria && !c.fora);
    const calDe = (n) => {
      const pc = personCalendar(n, this.store.data.app.people || {}, w.map((c) => ({ id: c.id, name: c.nome })));
      const c = pc && w.find((x) => x.id === pc.id);
      return c ? ` (calendário ${c.nome})` : "";
    };
    const out = { calendarios, cadastrados, pessoas: (ix.people || []).map((x) => (x.pet ? `${x.name} (pet)` : `${x.name}${calDe(x.name)}`)) };
    out.placar = st ? { participantes: st.participants, demeritos: (this.store.data.app.demerits || []).map((d) => ({ nome: d.title, pontos: d.points })) } : "desligado";
    return json(out);
  }

  async _placar(a, ctx, now) {
    const st = this.placarOn();
    if (!st) return "O placar está desligado no CronologIA (Mais › Configurações › Placar).";
    const s = this.home.scoreIndex(now.getTime());
    const limite = Math.max(1, Math.min(100, Math.round(Number(a.limite) || 30)));
    const last = (end) => ymd(addDays(fromYmd(end), -1));
    const quando = (iso) => {
      const d = new Date(iso);
      return `${dm(ymd(d))} ${hm(d)}`;
    };
    const inteiro = (v, nome, min, max, padrao) => {
      if (v == null || v === "") return padrao;
      const n = Number(v);
      if (!Number.isInteger(n) || n < min || n > max) throw erro(`${nome}: um número inteiro de ${min} a ${max}.`);
      return n;
    };
    const antes = inteiro(a.antes, "antes", 0, 104, 0);
    const nAnteriores = inteiro(a.anteriores, "anteriores", 1, 104, 5);
    const hist = this.store.data.score.history || [];
    const linhaDo = (l) => {
      const r = { quando: quando(l.at), tipo: l.type, pessoa: l.who, pontos: l.points, o_que: l.title || "" };
      if (l.from) r.de = l.from;
      if (l.by) r.por = l.by;
      if (l.via) r.via = l.via;
      // 1.119.0: o id da linha que ainda vale no placar (para cronologia_mudar_extrato)
      if (l.key && this.store.pointsByKey(l.key)) r.id = l.key;
      return r;
    };
    const premio = (p) => p.reward || Object.entries(p.prizes || {}).map(([n, t]) => `${n}: ${t}`).join(" · ") || null;
    // 1.134.0 (o dono: "a ferramenta do placar para a IA com os períodos anteriores"): um período que já fechou, com o extrato dele
    if (antes > 0) {
      const h = hist[antes - 1];
      if (!h) throw erro(hist.length ? `Há ${plural(hist.length, "período anterior", "períodos anteriores")}: antes vai de 1 a ${hist.length}.` : "Ainda não há período anterior: o placar começou neste.");
      const ms = (d) => new Date(`${d}T00:00:00`).getTime();
      const pontos = h.totals || {};
      const r = { periodo: { de: h.start, ate: last(h.end), antes }, pontos, vencedor: h.winner || (Object.values(pontos).some((p) => p) ? "empate" : "ninguém pontuou") };
      if (h.reward) r.premio = h.reward;
      if (h.winner) r.entregue = !!h.delivered;
      r.extrato = this.home.scoreLog(0, limite, h.start, h.end).map(linhaDo);
      r.extrato_total = this.store.logCount(ms(h.start), ms(h.end));
      return json(r);
    }
    const extrato = this.home.scoreLog(0, limite, s.current.start, s.current.end).map(linhaDo);
    const out = {
      periodo: { nome: s.current.label, de: s.current.start, ate: last(s.current.end) },
      pontos: Object.fromEntries(s.rows.map((r) => [r.name, r.points])),
      lider: s.leader || (s.rows.some((r) => r.points) ? "empate" : "ninguém pontuou"),
    };
    if (premio(s.current)) out.premio = premio(s.current);
    if (premio(s.next)) out.premio_do_proximo = premio(s.next);
    out.extrato = extrato;
    out.extrato_total = s.log_count;
    if (s.mesada_agora && s.mesada_agora.length) out.mesada = s.mesada_agora.map((m) => ({ pessoa: m.nome, ate_agora: m.valor, ...(m.saldo === undefined ? {} : { no_cofrinho: m.saldo }), ...(m.quer ? { quer_comprar: m.quer, custa: m.custa, falta: m.falta } : {}) })); // 1.240.0
    out.anteriores = hist.slice(0, nAnteriores).map((h, i) => ({ antes: i + 1, de: h.start, ate: last(h.end), vencedor: h.winner || "empate", pontos: h.totals, ...(h.mesada ? { mesada: h.mesada } : {}), ...(h.reward ? { premio: h.reward } : {}), ...(h.winner ? { entregue: !!h.delivered } : {}) }));
    if (hist.length > nAnteriores) out.anteriores_total = hist.length;
    out.demeritos = (this.store.data.app.demerits || []).map((d) => ({ nome: d.title, pontos: d.points }));
    return json(out);
  }

  // ---------------------------------------------------------------- writing

  async _criar_compromisso(a, ctx, now) {
    const tipo = a.tipo == null || a.tipo === "" ? "compromisso" : String(a.tipo);
    if (!TIPOS.includes(tipo)) throw erro(`tipo inválido: ${a.tipo}. Use: ${TIPOS.join(", ")}.`);
    const titulo = linha(a.titulo, 200);
    if (!titulo) throw erro("Falta o titulo.");
    // fields of other models: a wrong call says so instead of losing them
    const so = { dose: ["remedio"], quem: ["compromisso", "remedio", "rotina", "manutencao"], pontos: ["rotina", "manutencao"], periodo: ["rotina"], volta_dias: ["rotina"], pular_feriados: ["rotina"], tocar_no_silencioso: ["remedio"], avisar_antes: ["compromisso"], chegar: ["compromisso"], valor: ["conta"], ultima_vez: ["manutencao"] };
    for (const [campo, tipos] of Object.entries(so)) if (a[campo] != null && a[campo] !== "" && !tipos.includes(tipo)) throw erro(`${campo} só vale para tipo ${tipos.join(" ou ")}.`);
    const hoje = startOfDay(now);
    const noMes = noMesPedido(a.no_mes);
    const dia = fromYmd(noFimDoMes(ymd(parseDia(a.data, hoje, "data", { desde: addDays(hoje, -60) })), noMes, ymd(hoje)));
    const inicio = a.inicio ? parseHora(a.inicio, "inicio") : null;
    const fim = a.fim ? parseHora(a.fim, "fim") : null;
    if (fim && !inicio) throw erro("fim sem inicio: mande o inicio também (ou nenhum dos dois, para o dia todo).");
    if (a.data_fim && inicio) throw erro("data_fim é só para o dia todo; com horário, use fim (passando da meia-noite, termina no dia seguinte).");
    // 1.99.0: the appointment of a person goes to the calendar of the person
    const cal = a.calendario ? this.calendario(a.calendario, true) : tipo === "compromisso" ? (linha(a.quem) ? this.daPessoa(linha(a.quem, 40)) : this.padrao()) : this.doModelo(tipo);
    if (!cal) throw erro("Nenhum calendário do Home Assistant aceita eventos novos.");
    let k = null;
    if (a.revezam != null && tipo !== "rotina") throw erro("revezam só vale para rotina.");
    if (tipo !== "compromisso") {
      k = { kind: tipo, notes: texto(a.notas) };
      const who = linha(a.quem, 40);
      const pontos = Math.max(0, Math.min(1000, Math.round(Number(a.pontos) || 0)));
      if (tipo === "remedio") {
        if (!inicio) throw erro("Remédio precisa do horário (inicio). Em mais de um horário, chame uma vez para cada um.");
        Object.assign(k, { dose: linha(a.dose, 80), who, alert: true, ...(a.tocar_no_silencioso === true ? { alto: true } : {}) });
      } else if (tipo === "rotina") {
        Object.assign(k, { who, points: pontos, period: "", rooms: [], equips: [] });
        if (a.periodo) {
          if (inicio) throw erro("periodo é para a rotina sem horário (sem inicio).");
          if (!periodInfo(a.periodo)) throw erro(`periodo inválido: ${a.periodo}. Use: ${PERIODS.map((p) => p.id).join(", ")}.`);
          k.period = a.periodo;
        }
        if (a.volta_dias != null && a.volta_dias !== "") {
          const n = Math.round(Number(a.volta_dias));
          if (!(n >= 1 && n <= 365)) throw erro("volta_dias: de 1 a 365.");
          Object.assign(k, { after: { n, unit: "dias" }, history: [] });
        }
        if (a.pular_feriados === true) k.skipHolidays = true;
        const ordem = a.revezam == null ? [] : this._revezam(a.revezam);
        if (ordem.length) {
          if (who) throw erro("Mande quem ou revezam, um dos dois.");
          if (a.repete === "nao" && !k.after) throw erro("Só reveza a rotina que se repete.");
          k.reveza = ordem;
        }
      } else if (tipo === "conta") {
        if (inicio) throw erro("Conta fica no dia todo do vencimento (sem inicio).");
        k.value = typeof a.valor === "number" ? Math.round(a.valor * 100) / 100 : parseMoney(a.valor);
        if (!(k.value > 0)) throw erro("Conta precisa do valor (em reais).");
      } else {
        if (inicio || a.data_fim) throw erro("Manutenção fica no dia todo (sem inicio nem data_fim).");
        const every = a.a_cada ? this.cadaManutencao(a.a_cada) : { n: 6, unit: "meses" };
        const ultima = a.ultima_vez ? parseDia(a.ultima_vez, hoje, "ultima_vez", { limite: hoje }) : hoje;
        if (ultima > hoje) throw erro("ultima_vez não pode ser depois de hoje.");
        Object.assign(k, { who, every, warn: 7, history: a.data && !a.ultima_vez ? [] : [ymd(ultima)], points: pontos, rooms: [], equips: [] });
      }
    }
    // the repetition: the defaults of the screen's forms
    const moves = tipo === "manutencao" || !!(k && k.after);
    const padrao = moves ? "nao" : tipo === "remedio" || tipo === "rotina" ? "diario" : tipo === "conta" ? "mensal" : "nao";
    const repete = a.repete == null || a.repete === "" ? (noMes ? "mensal" : padrao) : String(a.repete);
    if (!(repete in REPETE)) throw erro(`repete inválido: ${a.repete}. Use: ${Object.keys(REPETE).join(", ")}.`);
    if (moves && repete !== "nao") throw erro(tipo === "manutencao" ? "Manutenção se repete pelo a_cada (sem repete)." : "Rotina com volta_dias não usa repete.");
    if (moves && tipo === "rotina" && a.a_cada) throw erro("Rotina com volta_dias não usa a_cada.");
    if (tipo === "conta" && !["nao", "mensal", "anual"].includes(repete)) throw erro("Conta: repete nao, mensal ou anual (ou a_cada).");
    // 1.219.0: a regra da agenda: a do a_cada ou a do repete (o repete de início não conta contra o a_cada)
    const cada = moves ? null : this.cadaPedido(a) || cadaDaRegra(REPETE[repete]);
    if (a.repete_ate && !cada) throw erro("repete_ate sem repete.");
    if (noMes && !(cada && cada.unit === "meses")) throw erro(SO_MENSAL);

    const ev = { summary: titulo };
    const description = k ? buildDescription(k) : texto(a.notas, 8000);
    if (description) ev.description = description;
    if (linha(a.local)) ev.location = linha(a.local, 500);
    let allDay = !inicio;
    let first = dia;
    if (tipo === "manutencao") {
      // the next one: the date asked (1.232.5) or the last time plus the interval (as Nova manutenção does)
      first = a.data ? dia : addEvery(fromYmd(k.history[0]), k.every);
      ev.start = ymd(first);
      ev.end = ymd(addDays(first, 1));
      allDay = true;
    } else if (allDay) {
      const last = a.data_fim ? parseDia(a.data_fim, hoje, "data_fim", { desde: dia }) : dia;
      if (last < dia) throw erro("data_fim vem antes da data.");
      ev.start = ymd(dia);
      ev.end = ymd(addDays(last, 1));
    } else {
      let s = at(dia, inicio);
      // a dose or chore starting today at a time already gone starts at the next one (no late dose this morning)
      if ((tipo === "remedio" || tipo === "rotina") && cada && s < now && ymd(dia) === ymd(hoje)) {
        s = at(fromYmd(noFimDoMes(ymd(vezSeguinte(s, cada)), noMes)), inicio);
        first = startOfDay(s);
      }
      let e = fim ? at(startOfDay(s), fim) : new Date(s.getTime() + (tipo === "remedio" ? 15 : tipo === "rotina" ? 30 : 60) * 60000);
      if (e <= s) e = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1, e.getHours(), e.getMinutes()); // ends after midnight
      ev.start = isoWithOffset(s);
      ev.end = isoWithOffset(e);
    }
    if (cada) {
      let r = comFimDoMes(rruleDe(cada), noMes);
      if (a.repete_ate) {
        const end = parseDia(a.repete_ate, hoje, "repete_ate", { desde: startOfDay(first) });
        if (end < first) throw erro("repete_ate vem antes do começo.");
        r += allDay ? `;UNTIL=${ymd(end).replace(/-/g, "")}` : `;UNTIL=${utcStamp(new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59))}`;
      }
      ev.rrule = noDiaCerto(r, ymd(dia)); // a data pedida: a dose do dia 31 pode começar no último do mês seguinte
    }
    const avisar = this._avisarAntes(a, cal, allDay);
    const sair = this._chegar(a, ev.location, allDay);
    const antes = await this.iguais(cal, ev);
    await this.createEvent(cal.id, ev, { ...(avisar == null ? {} : { avisar }), ...(sair == null ? {} : { sair }) });
    const id = await this.idCriado(cal, ev, "", antes);
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} criou ${titulo} em ${cal.id}`);
    return `Criado: ${this.linhaEvento(cal, ev)}. ${id ? `id: ${id}` : "O id aparece em cronologia_agenda."}`;
  }

  /** 1.235.0 (CR-N07): o avisar_antes pedido, em minutos; null tira; undefined: não veio. */
  _avisarAntes(a, cal, allDay) {
    if (a.avisar_antes == null || a.avisar_antes === "") return undefined;
    const min = antesPedido(a.avisar_antes);
    if (min === undefined) throw erro(`avisar_antes inválido: ${a.avisar_antes}. Exemplos: 10 minutos, 1 hora, 2 dias, no dia, nao.`);
    if (min == null) return null;
    if (avisaSozinho((((this.home.calReg && this.home.calReg()) || {})[cal.id] || {}).platform)) throw erro(`O calendário ${cal.nome} já avisa no celular sozinho: mande sem avisar_antes.`);
    if (allDay ? min % 1440 : !min) throw erro(allDay ? "Num compromisso de dia todo, avisar_antes é em dias, ou no dia." : "avisar_antes no dia só vale num compromisso de dia todo.");
    return min;
  }

  /** 1.238.0 (CR-N02): o chegar pedido, em minutos antes do começo; null tira; undefined: não veio. */
  _chegar(a, location, allDay) {
    if (a.chegar == null || a.chegar === "") return undefined;
    const min = chegarPedido(a.chegar);
    if (min === undefined) throw erro(`chegar inválido: ${a.chegar}. Exemplos: na hora, 10 minutos antes, 2 horas antes, nao.`);
    if (min == null) return null;
    if (!podeSair({ location, allDay })) throw erro("chegar só vale num compromisso com horário e com o local de verdade (não pela internet).");
    if (!this.home.sair.tem()) throw erro(NAO_SAIR);
    if (this.store.data.app.sair_on !== true) throw erro("A Hora de sair está desligada: ligue com cronologia_mudar_opcoes, hora_de_sair.");
    return min;
  }

  /** O a_cada de uma manutenção ("6 meses") em {n, unit}. */
  cadaManutencao(v) {
    const every = tempoPedido(v);
    if (!every) throw erro(`a_cada inválido: ${v}. Exemplos: 15 dias, 2 semanas, 6 meses, 1 ano.`);
    return every;
  }

  /** 1.219.0: o a_cada pedido ("2 semanas") em {n, unit}; sem ele, null. Com o repete junto, os dois têm de dizer o mesmo
   *  (semanal com 2 semanas). */
  cadaPedido(a) {
    if (a.a_cada == null || a.a_cada === "") return null;
    const e = cadaVale(tempoPedido(a.a_cada));
    if (!e) throw erro(`a_cada inválido: ${a.a_cada}. Exemplos: 10 dias, 2 semanas, 3 meses, 1 ano (${MAXIMOS}).`);
    const r = a.repete ? cadaDaRegra(REPETE[a.repete]) : null;
    if (a.repete && (!r || r.unit !== e.unit)) throw erro("Mande a_cada ou repete, não os dois.");
    return e;
  }

  async _editar_compromisso(a, ctx, now) {
    const campos = ["titulo", "data", "inicio", "fim", "dia_todo", "local", "notas", "quem", "revezam", "dose", "pontos", "comodos", "pular_feriados", "tocar_no_silencioso", "avisar_antes", "chegar", "valor", "repete", "no_mes", "a_cada", "repete_ate"];
    if (!campos.some((c) => c in a)) throw erro(`Diga o que muda: ${campos.join(", ")}.`);
    const escopo = a.escopo || "este";
    if (!["este", "este_e_proximos"].includes(escopo)) throw erro("escopo: este ou este_e_proximos.");
    const { cal, raw } = await this.acharEvento(a.id);
    if (!raw.uid) throw erro("Esse evento não muda por aqui: o calendário não dá um identificador para ele.");
    if (!(cal.edita || (cal.cria && cal.apaga))) throw erro(`O calendário ${cal.nome} não deixa mudar eventos.`);
    const k = parseKind(raw.description);
    const kind = k ? k.kind : "compromisso";
    const so = { quem: ["remedio", "rotina", "manutencao"], dose: ["remedio"], pontos: ["rotina", "manutencao"], comodos: ["rotina", "manutencao"], valor: ["conta"], revezam: ["rotina"] };
    for (const [campo, tipos] of Object.entries(so)) if (campo in a && !tipos.includes(kind)) throw erro(`${campo} só vale num evento de ${tipos.map((t) => KINDS[t].label.toLowerCase()).join(" ou ")}${k ? `; este é ${KINDS[kind].label.toLowerCase()}` : ""}.`);
    // 1.219.0: estas duas não têm regra na agenda: a manutenção se repete pelo a_cada (o A cada da janela), e a rotina que volta
    // depois de feita, pelo volta_dias (com uma regra junto, ela aparecia duas vezes)
    const manut = kind === "manutencao";
    if (manut && ("repete" in a || "repete_ate" in a || "no_mes" in a)) throw erro("Manutenção se repete pelo a_cada (sem repete).");
    if (k && k.after) for (const campo of ["repete", "no_mes", "a_cada", "repete_ate"]) if (campo in a) throw erro(`Rotina com volta_dias não usa ${campo}.`);
    const hoje = startOfDay(now);
    const wasAllDay = isDay(raw.start);
    const s0 = new Date(msOf(raw.start));
    const e0 = new Date(msOf(raw.end));
    // 1.231.0: numa série no fim do mês (a de agora ou a pedida), a data nova vai para o dia certo do mês dela; num dia só, não
    const noMes = noMesPedido(a.no_mes);
    const daSerie = "repete_ate" in a || escopo === "este_e_proximos" || !raw.recurrence_id;
    const noFim = noMes || (a.repete === undefined && !a.a_cada && daSerie ? fimDoMes(raw.rrule) : "");
    const day = fromYmd(noFimDoMes(ymd("data" in a ? parseDia(a.data, hoje, "data", { desde: addDays(hoje, -60) }) : s0), noFim));
    if (a.dia_todo === true && (a.inicio || a.fim)) throw erro("dia_todo com inicio ou fim: escolha um.");
    const allDay = a.dia_todo === true || (!a.inicio && wasAllDay);
    if (allDay && a.dia_todo === false) throw erro("Para tirar do dia todo, mande o inicio.");
    if (allDay && a.fim) throw erro("Para pôr horário num evento de dia todo, mande o inicio.");
    const ev = { summary: "titulo" in a ? linha(a.titulo, 200) || raw.summary : raw.summary };
    if (allDay) {
      const len = wasAllDay ? Math.max(1, Math.round((startOfDay(e0) - startOfDay(s0)) / DAY)) : 1;
      ev.start = ymd(day);
      ev.end = ymd(addDays(day, len));
    } else {
      const s = at(day, a.inicio ? parseHora(a.inicio, "inicio") : hm(s0));
      let e;
      if (a.fim) e = at(day, parseHora(a.fim, "fim"));
      else if (!wasAllDay) e = new Date(s.getTime() + (e0 - s0)); // the same length
      else e = new Date(s.getTime() + (kind === "remedio" ? 15 : kind === "rotina" ? 30 : 60) * 60000);
      if (e <= s) e = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1, e.getHours(), e.getMinutes());
      ev.start = isoWithOffset(s);
      ev.end = isoWithOffset(e);
    }
    let description;
    if (k) {
      const nk = { ...k };
      if ("notas" in a) nk.notes = texto(a.notas);
      if ("quem" in a) [nk.who, nk.reveza] = [linha(a.quem, 40), null];
      if ("revezam" in a) {
        const ordem = this._revezam(a.revezam);
        if (ordem.length && linha(a.quem)) throw erro("Mande quem ou revezam, um dos dois.");
        if (ordem.length && !raw.rrule && !nk.after) throw erro("Só reveza a rotina que se repete.");
        nk.reveza = ordem;
        if (ordem.length) nk.who = "";
      }
      if ("dose" in a) nk.dose = linha(a.dose, 80);
      if ("pontos" in a) nk.points = Math.max(0, Math.min(1000, Math.round(Number(a.pontos) || 0)));
      if ("pular_feriados" in a) {
        if (nk.kind !== "rotina") throw erro("pular_feriados só vale para rotina.");
        nk.skipHolidays = a.pular_feriados === true;
      }
      if ("tocar_no_silencioso" in a) {
        if (nk.kind !== "remedio") throw erro("tocar_no_silencioso só vale para remédio.");
        nk.alto = a.tocar_no_silencioso === true;
      }
      // 1.114.0: os cômodos (o Selecionar de Mais › Rotinas e a IA), pelo nome; uma lista ou "A; B"
      if ("comodos" in a) {
        const lista = (Array.isArray(a.comodos) ? a.comodos : String(a.comodos || "").split(";")).map((s) => linha(String(s || "").replace(/;/g, ","), 60)).filter(Boolean);
        const uns = lista.filter((s, i) => lista.findIndex((x) => foldText(x) === foldText(s)) === i).slice(0, 40);
        nk.rooms = uns;
        nk.room = uns[0] || "";
      }
      if ("valor" in a) {
        nk.value = typeof a.valor === "number" ? Math.round(a.valor * 100) / 100 : parseMoney(a.valor);
        if (!(nk.value > 0)) throw erro(`valor inválido: ${a.valor}.`);
      }
      if (manut && a.a_cada) nk.every = this.cadaManutencao(a.a_cada);
      description = buildDescription(nk);
    } else description = "notas" in a ? texto(a.notas, 8000) : raw.description || "";
    if (description) ev.description = description;
    const loc = "local" in a ? linha(a.local, 500) : raw.location || "";
    if (loc) ev.location = loc;
    const antes = this.linhaEvento(cal, raw);
    for (const campo of ["avisar_antes", "chegar"]) if (k && campo in a) throw erro(`${campo} só vale num compromisso; este é ${KINDS[kind].label.toLowerCase()}.`);
    const avisar = this._avisarAntes(a, cal, allDay);
    const sair = this._chegar(a, ev.location, allDay);
    const avisos = { ...(avisar === undefined ? {} : { avisar }), ...(sair === undefined ? {} : { sair }) };
    // 1.113.0: a repetição nova, deste dia em diante (nao: a série acaba neste dia)
    let regra = null;
    // 1.221.0: a conta do dia 31, aberta em 28 de fevereiro, continua do dia 31; em outra data, é do dia dela
    const mudouDia = ymd(day) !== ymd(s0);
    const certa = (r) => noDiaCerto(r, ymd(day), mudouDia ? 0 : diaDoFim(raw.rrule));
    const cada = manut ? null : this.cadaPedido(a);
    if ("repete" in a || "repete_ate" in a || cada || noMes) {
      // 1.219.0: só com o repete_ate, a regra de agora inteira (os dias da semana e o «a cada 2»), sem o fim dela
      const agora = String(raw.rrule || "").replace(/^RRULE:/, "").split(";").filter((x) => x && !/^(UNTIL|COUNT)=/.test(x)).join(";");
      const freq = agora.split(";").find((x) => x.startsWith("FREQ=")) || "";
      const r = a.repete !== undefined ? a.repete : cada ? Object.keys(REPETE).find((k) => REPETE[k] && cadaDaRegra(REPETE[k]).unit === cada.unit) : noMes && noMes !== "dia" && freq !== REPETE.mensal ? "mensal" : freq ? "igual" : null;
      if (r === null) throw erro("Diga a repetição: repete.");
      if (r !== "igual" && !(r in REPETE)) throw erro(`repete: ${Object.keys(REPETE).join(", ")}.`);
      const fim = r === "nao" ? (raw.rrule ? day : null) : a.repete_ate ? parseDia(a.repete_ate, hoje, "repete_ate", { desde: startOfDay(day) }) : null;
      if (r === "nao" && !raw.rrule) throw erro("Esse evento não se repete.");
      if (fim && fim < day) throw erro("repete_ate vem antes deste dia.");
      let base = r === "nao" ? freq : cada ? rruleDe(cada) : r === "igual" ? agora : REPETE[r];
      if (!base) throw erro("Diga a repetição: repete.");
      if (noMes && (r === "nao" || (cadaDaRegra(base) || {}).unit !== "meses")) throw erro(SO_MENSAL);
      if (noMes) base = comFimDoMes(base, noMes);
      regra = certa(base + (!fim ? "" : allDay ? `;UNTIL=${ymd(fim).replace(/-/g, "")}` : `;UNTIL=${utcStamp(new Date(fim.getFullYear(), fim.getMonth(), fim.getDate(), 23, 59, 59))}`));
    }
    // one day of a series (as the screen asks Só este / Este e os próximos)
    const repeats = !!raw.recurrence_id;
    let nota = "";
    let novoId = null;
    if (cal.edita) {
      const opts = { ...avisos };
      if (repeats) {
        opts.recurrence_id = raw.recurrence_id;
        if (escopo === "este_e_proximos") {
          opts.recurrence_range = "THISANDFUTURE";
          ev.rrule = certa(raw.rrule);
          nota = " (este e os próximos)";
        } else nota = " (só este dia)";
      } else if (raw.rrule) ev.rrule = mudouDia ? certa(raw.rrule) : raw.rrule; // a série toda: no mesmo dia, as vezes que já foram ficam
      if (regra !== null) {
        ev.rrule = regra;
        if (repeats) {
          opts.recurrence_id = raw.recurrence_id;
          opts.recurrence_range = "THISANDFUTURE";
          nota = " (este e os próximos)";
        }
      }
      await this.updateEvent(cal.id, raw.uid, ev, opts);
      // 1.114.0: read again (a calendar may give "este e os próximos" another uid): the Desfazer of the Selecionar uses it
      novoId = (await this.idCriado(cal, ev, raw.uid)) || (await this.idCriado(cal, ev)) || (repeats ? occurrenceKey(cal.id, raw) : occurrenceKey(cal.id, { uid: raw.uid, start: ev.start }));
    } else {
      // a calendar that can't change events (the Google one in Home Assistant): a new one and the old one out, like
      // the screen does (lib/trocar.js); a repeating one is the whole series, starting on the day that was edited
      if (raw.rrule || regra !== null) {
        ev.rrule = regra !== null ? regra : certa(raw.rrule);
        nota = " (a série recomeça neste dia)";
      }
      const novo = await this.updateEvent(cal.id, raw.uid, ev, { antes: raw, ...avisos });
      novoId = await this.idCriado(cal, ev, novo && novo.uid);
    }
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} mudou ${raw.summary} em ${cal.id}`);
    return `Alterado${nota}: ${this.linhaEvento(cal, ev)}. Antes: ${antes}.${novoId ? ` id: ${novoId}` : ""}`;
  }

  async _ferias(a, ctx, now) {
    const atual = cleanAway(this.store.data.app.away);
    if (a.cancelar === true) {
      if (!atual) throw erro("Não há férias marcadas.");
      this.setApp({ away: null });
      return `Férias canceladas (eram de ${dm(atual.from)} a ${dm(atual.to)}): as rotinas, as tarefas e a manutenção voltam.`;
    }
    if (!a.de || !a.ate) throw erro("Diga de e ate (as datas das férias), ou cancelar.");
    const hoje = startOfDay(now);
    const de = parseDia(a.de, hoje, "de");
    const v = cleanAway({ from: ymd(de), to: ymd(parseDia(a.ate, hoje, "ate", { desde: de })) });
    if (!v) throw erro("As datas das férias não valem: ate vem depois de de, em até um ano.");
    if (v.to < ymd(hoje)) throw erro("Essas férias já passaram.");
    this.setApp({ away: v });
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} marcou as férias de ${v.from} a ${v.to}`);
    return `Férias de ${dm(v.from)} a ${dm(v.to)}: as rotinas, as tarefas e a manutenção pausam; os remédios continuam.${atual ? ` Antes: de ${dm(atual.from)} a ${dm(atual.to)}.` : ""}`;
  }

  async _apagar_compromisso(a, ctx) {
    const escopo = a.escopo || "este";
    if (!["este", "este_e_proximos", "todos"].includes(escopo)) throw erro("escopo: este, este_e_proximos ou todos.");
    const { cal, raw } = await this.acharEvento(a.id);
    if (!raw.uid) throw erro("Esse evento não sai por aqui: o calendário não dá um identificador para ele.");
    if (!cal.apaga) throw erro(`O calendário ${cal.nome} não deixa apagar eventos.`);
    const repeats = !!raw.recurrence_id;
    const opts = {};
    if (repeats && escopo !== "todos") {
      opts.recurrence_id = raw.recurrence_id;
      if (escopo === "este_e_proximos") opts.recurrence_range = "THISANDFUTURE";
    }
    const { apagado = "" } = (await this.deleteEvent(cal.id, raw.uid, { ...opts, antes: raw })) || {};
    if (ctx.apagados && apagado) ctx.apagados.push(apagado); // 1.231.0: o Desfazer do Selecionar
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} apagou ${raw.summary} de ${cal.id}`);
    const nota = !repeats ? "" : escopo === "todos" ? " (a série toda)" : escopo === "este_e_proximos" ? " (este e os próximos)" : " (só este dia)";
    return `Apagado${nota}: ${this.linhaEvento(cal, raw)}.${apagado ? ` Para desfazer: cronologia_trazer_de_volta, id ${apagado}.` : ""}`;
  }

  /** 1.231.0: Dados › Apagados. */
  async _apagados() {
    const SAIU = { vez: "só este dia", proximos: "este e os próximos" };
    const lista = this.apagados();
    if (!lista.length) return "Nada apagado nos últimos 30 dias.";
    return json({
      apagados: lista.map((x) => ({
        id: x.id,
        evento: this.linhaEvento({ nome: x.calendario }, x),
        tipo: x.tipo === "evento" ? "compromisso" : x.tipo,
        ...(x.rrule || x.escopo ? { saiu: SAIU[x.escopo] || "a série toda" } : {}),
        apagado_em: `${ymd(new Date(x.em))} ${hm(new Date(x.em))}`,
        ...(x.sem ? { sem_calendario: "O calendário não existe mais: diga outro em calendario." } : {}),
      })),
    });
  }

  async _trazer_de_volta(a, ctx) {
    const x = this.apagados().find((i) => i.id === linha(a.id, 40));
    if (!x) throw erro("Não está nos Apagados: já voltou, ou passou dos 30 dias. Veja cronologia_apagados.");
    if (x.sem && !linha(a.calendario)) throw erro(`O calendário ${x.calendario} não existe mais. Diga outro em calendario: ${this.calendarios().filter((c) => c.cria && !c.fora).map((c) => c.nome).join(", ")}.`);
    const cal = linha(a.calendario) ? this.calendario(a.calendario, true) : null;
    const r = await this.trazerDeVolta([x.id], cal ? cal.id : "");
    if (r.falhas.length) throw erro(r.falhas[0].erro);
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} trouxe ${x.summary} de volta em ${cal ? cal.id : x.cal}`);
    const dias = (motivo) => r.faltou.filter((f) => f.motivo === motivo).flatMap((f) => f.quais).join(", ");
    const [igual, aMais] = [dias("dia_igual"), dias("dia_a_mais")];
    return `${r.haviam ? "Já estava lá" : "De volta"}: ${this.linhaEvento({ nome: r.calendario }, x)}.${igual ? ` Ficou como nos outros dias: ${igual}.` : ""}${aMais ? ` Ficou a mais, e pode ser apagado: ${aMais}.` : ""}`;
  }

  /** 1.231.0: as cópias que ficaram no Google (lib/copias.js). */
  async _copias_antigas(a, ctx) {
    const lista = this.copias();
    if (!lista.length) return "Nenhuma cópia antiga de rotina no calendário.";
    if (a.tirar !== true) return json({ copias: lista.map((x) => ({ rotina: x.summary, dia: x.dia, calendario: this.calendario(x.cal).nome })) });
    const r = await this.tirarCopias(lista.map((x) => x.key));
    if (!r.sairam && r.erro) throw erro(r.erro);
    this.log.info(`CorrerIA: ${ctx.cliente}${ctx.nome ? ` (${ctx.nome})` : ""} tirou ${r.sairam} cópias antigas`);
    return `${plural(r.sairam, "cópia saiu", "cópias saíram")} do calendário${r.faltam ? ` e ${plural(r.faltam, "falta", "faltam")}. ${r.erro}` : "."}`;
  }

  /** "+10 pontos para Ana" when the action gave points (a key of the placar). */
  pontosDe(key) {
    const e = key && this.store.pointsByKey(key);
    if (!e) return "";
    // 1.144.0: feito por Todos, cada um com os pontos (as outras entradas: key|+N)
    const outros = this.store.data.score.entries.filter((x) => x.key.startsWith(`${key}|+`)).map((x) => x.who);
    return `; ${e.points > 0 ? "+" : ""}${plural(e.points, "ponto", "pontos")} para ${outros.length ? `cada um: ${[e.who, ...outros].join(", ")}` : e.who}`;
  }

  /** A conta do GerencIA com este id (gerencia|…). */
  contaDoGerencia(id) {
    if (!this.gerenciaOn()) throw erro("As contas do GerencIA estão desligadas no CronologIA (Mais › Configurações › Integrações).");
    const cid = id.slice(9);
    const c = ((this.gerencia.state && this.gerencia.state.contas) || []).find((x) => x.id === cid);
    if (!c) throw erro(`Conta do GerencIA não encontrada: ${cid}. Veja as contas em cronologia_resumo.`);
    return c;
  }

  /** 1.234.0: Lembrar alguém: quem recebe, pelo nome (o inteiro ou o primeiro); quem pediu vai no aviso. */
  async _lembrar_alguem(a, ctx) {
    const o = this.ocorrencia(linha(a.id, 600));
    if (!o || !["rotina", "manutencao"].includes(o.k.kind)) throw erro(`Não achei essa rotina ou manutenção: ${linha(a.id, 600)}. Os ids estão em cronologia_resumo.`);
    const nome = foldText(linha(a.pessoa, 40));
    const todos = [...this.home.persons.values()];
    const para = todos.find((p) => foldText(p.name) === nome) || todos.find((p) => nome && foldText(p.name).split(" ")[0] === nome);
    if (!para) throw erro(`Não achei essa pessoa no Home Assistant: ${linha(a.pessoa, 40) || "(sem nome)"}. Há: ${todos.map((p) => p.name).join(", ")}.`);
    try {
      const r = await this.lembrar(o.key, para.id, ctx.nome);
      return `Lembrete enviado para o celular de ${r.para}: ${r.nome}.`;
    } catch (e) {
      throw e.code ? erro(e.message) : e;
    }
  }

  async _marcar_feito(a, ctx, now) {
    const id = linha(a.id, 600);
    if (!id) throw erro("Falta o id.");
    const feito = a.feito !== false;
    const by = ctx.nome || ctx.cliente;
    const quem = linha(a.quem, 40) || ctx.nome;
    const comData = a.data != null && a.data !== "";
    if (comData && !id.startsWith("gerencia|")) throw erro("data: só numa conta do GerencIA.");
    if (id.startsWith("gerencia|")) {
      const c = this.contaDoGerencia(id);
      if (comData && !feito) throw erro("Para desfazer, use feito false sem data.");
      const dia = comData ? ymd(parseDia(a.data, startOfDay(now))) : "";
      await this.gerencia.act(feito ? "pagar" : "desfazer", feito ? pagarCom(this.gerencia.state, { id: c.id, data: dia }, now) : { id: c.id });
      return `${feito ? "Paga no GerencIA" : "Voltou para a pagar no GerencIA"}: ${c.descricao} · ${money(c.valor)} · vence ${dm(c.vencimento)}${dia ? ` · paga em ${dm(dia)}` : ""}.`;
    }
    const o = this.ocorrencia(id);
    const c = o ? this.home.marcaDe(o) : this.store.data.checks[id];
    if (!o) {
      const p = partesId(id);
      if (!feito && p && this.home.undo.has(`${p.cal}|${p.uid}`)) {
        await this.home.maintUndo(p.cal, p.uid);
        return "Desfeito: a manutenção voltou para a data de antes.";
      }
      // a routine that already moved to its next date (done today): Desfazer brings it back
      if (c && c.moved) {
        if (feito) return `Já estava ${c.skipped ? "pulada" : "feita"}: ${c.moved.summary || ""}.`;
        await this.home.check(id, false, by, c.kind);
        return `Desfeito: ${c.moved.summary || "a rotina"} volta para ${dm(String(c.moved.start).slice(0, 10))}.`;
      }
      throw erro(`Não achei: ${id}. Os ids de remédios, rotinas, contas e manutenção estão em cronologia_resumo.`);
    }
    const kind = o.k.kind;
    const nome = o.raw.summary || "";
    const feitoTxt = { remedio: "tomado", conta: "paga", rotina: "feita", manutencao: "feita" }[kind];
    // who did it gets the points: someone out of the placar is a mistake worth saying
    const st = this.placarOn();
    if (feito && linha(a.quem) && st && (kind === "rotina" || kind === "manutencao") && o.k.points > 0 && !this.home.quemGanha(quem).length) throw erro(`${a.quem} não está no placar. No placar: ${st.participants.join(", ")} (ou todos).`);
    if (kind === "manutencao" && !o.raw.rrule) {
      if (feito) {
        const r = await this.home.maintDone(o.cal, o.raw.uid, by, quem);
        return `Feita: ${nome} (manutenção); a próxima ficou para ${dm(r.next)}${this.pontosDe(r.key)}.`;
      }
      if (this.home.undo.has(`${o.cal}|${o.raw.uid}`)) {
        await this.home.maintUndo(o.cal, o.raw.uid);
        return `Desfeito: ${nome} voltou para a data de antes.`;
      }
      throw erro(`${nome} não foi feita agora há pouco: só dá para desfazer até 30 minutos depois. Para mudar a data, use cronologia_editar_compromisso.`);
    }
    // Feito em parte (1.91.0): 25, 50 or 75% of a routine; the rest goes to the next day
    if (a.parte != null) {
      if (![25, 50, 75].includes(a.parte)) throw erro("parte: 25, 50 ou 75.");
      if (kind !== "rotina") throw erro(`Só rotina se faz em parte; este é ${KINDS[kind].label.toLowerCase()}.`);
      if (!feito) throw erro("Para desfazer, use feito false sem parte.");
      if (c && !c.skipped && !c.part) return `Já estava feita: ${nome}.`;
      const r = await this.home.part(o.key, a.parte / 100, by, quem);
      if (r && r.ja) return `Já estava feita hoje: ${nome}.`;
      // what was left or less: the rest, done
      if (!r || r.moved !== undefined) return `Feita por ${(this.store.data.checks[o.key] || {}).by || quem || by}: ${nome} (era o que faltava)${r && r.next ? `; volta em ${dm(r.next)}` : ""}${this.pontosDe(o.key)}.`;
      return `Feita em parte (${a.parte}%) por ${quem || by}: ${nome}${r.points > 0 ? ` · +${r.points}` : ""}; o resto (${Math.round((1 - r.done) * 100)}%) fica para amanhã.`;
    }
    if (feito && c && !c.skipped && !c.part) return `Já estava ${feitoTxt}: ${nome}.`;
    if (!feito && !c) return `${nome} já estava ${kind === "remedio" ? "por tomar" : kind === "conta" ? "a pagar" : "a fazer"}.`;
    const r = await this.home.check(o.key, feito, by, kind, quem);
    if (r && r.ja) return `Já estava feita hoje: ${nome}.`;
    if (!feito) return `Desfeito: ${nome} voltou para ${kind === "remedio" ? "por tomar" : kind === "conta" ? "a pagar" : "a fazer"}.`;
    // a dose: whose it is; a chore: who did it
    const quemTxt = kind === "remedio" ? "" : kind === "conta" ? "" : ` por ${(this.store.data.checks[o.key] || {}).by || quem || by}`;
    const de = kind === "remedio" && o.k.who ? ` (${o.k.who})` : "";
    return `${feitoTxt[0].toUpperCase()}${feitoTxt.slice(1)}${quemTxt}: ${nome}${de}${r && r.next ? `; volta em ${dm(r.next)}` : ""}${this.pontosDe(o.key)}.`;
  }

  async _pular(a, ctx) {
    const id = linha(a.id, 600);
    if (!id) throw erro("Falta o id.");
    const o = this.ocorrencia(id);
    if (!o) throw erro(`Não achei: ${id}. Os ids das rotinas e dos remédios de hoje estão em cronologia_resumo.`);
    if (!["remedio", "rotina", "manutencao"].includes(o.k.kind)) throw erro(`Só rotina, manutenção ou remédio se pula; este é ${KINDS[o.k.kind].label.toLowerCase()}.`);
    const c = this.home.marcaDe(o);
    if (c) throw erro(`Já está ${c.skipped ? (o.k.kind === "remedio" ? "pulado" : "pulada") : o.k.kind === "remedio" ? "tomado" : "feita"}: ${o.raw.summary}. Para desfazer, use cronologia_marcar_feito com feito false.`);
    const r = await this.home.skip(o.key, ctx.nome || ctx.cliente);
    return `Pulado: ${o.raw.summary}${r && r.next ? `; volta em ${dm(r.next)}` : ""}.`;
  }

  /** 1.122.0: o Hoje (num atrasado; 1.180.0, o Fazer hoje, numa futura) e o Amanhã da ficha, pelo home.toTomorrow da tela. */
  async _mudar_dia(a, ctx, now) {
    const id = linha(a.id, 600);
    if (!id) throw erro("Falta o id.");
    if (id.startsWith("gerencia|")) return this.pagarEm(this.contaDoGerencia(id), a.para, now);
    if (!["hoje", "amanha"].includes(a.para)) throw erro("para: hoje ou amanha.");
    const o = this.ocorrencia(id);
    if (!o) throw erro(`Não achei: ${id}. Os ids das rotinas de hoje e das atrasadas estão em cronologia_resumo.`);
    if (!["rotina", "manutencao"].includes(o.k.kind)) throw erro(`Só uma rotina ou uma manutenção muda de dia assim; este é ${KINDS[o.k.kind].label.toLowerCase()}.`);
    if (this.home.marcaDe(o)) throw erro(`Já está feita ou pulada: ${o.raw.summary}.`);
    let r;
    try {
      r = await this.home.toTomorrow(o.cal, o.raw.uid, a.para === "hoje", (a.para === "hoje" || !o.raw.rrule) && o.raw.recurrence_id ? o.raw.recurrence_id : null);
    } catch (e) {
      if (e && ["not_supported", "invalid_format", "not_found"].includes(e.code)) throw erro(`${e.message}.`);
      throw e;
    }
    return `${o.raw.summary}: fica para ${a.para === "hoje" ? "hoje" : "amanhã"} (${dm(r.next)}).`;
  }

  /** 1.230.0: o Pagar hoje, o Pagar amanhã e o Outro dia da conta do GerencIA (o pagar_em da tela); os que já passaram saem junto. */
  pagarEm(c, para, now) {
    if (c.pago) throw erro(`Já está paga: ${c.descricao}.`);
    const hoje = ymd(now);
    const tira = foldText(para) === "nenhum";
    const dia = tira ? "" : ymd(parseDia(para || "?", startOfDay(now), "para"));
    if (dia && dia < hoje) throw erro("para: de hoje em diante. Uma conta que já foi paga: cronologia_marcar_feito, com data.");
    if (dia > ymd(addDays(now, 364))) throw erro("para: até um ano na frente.");
    const mapa = Object.fromEntries(Object.entries(this.store.data.app.pagar_em || {}).filter(([k, d]) => d >= hoje && k !== c.id));
    if (dia) mapa[c.id] = dia;
    this.setApp({ pagar_em: Object.keys(mapa).length ? mapa : null });
    return `${c.descricao}: ${dia ? `a pagar em ${dm(dia)}` : "sem dia para pagar"} (vence ${dm(c.vencimento)}).`;
  }

  /** 1.118.0: o Prêmio de Recompensas (o mesmo para todos, ou um para cada pessoa), pelo store.setPrizes da tela. */
  async _definir_premio(a, ctx, now) {
    const st = this.placarOn();
    if (!st) throw erro("O placar está desligado no CronologIA (Mais › Configurações › Placar).");
    const qual = a.periodo == null || a.periodo === "" ? "este" : String(a.periodo);
    if (!["este", "proximo"].includes(qual)) throw erro("periodo: este ou proximo.");
    const s = this.home.scoreIndex(now.getTime());
    const p = qual === "proximo" ? s.next : s.current;
    const shared = linha(a.premio, 200);
    const lista = Array.isArray(a.por_pessoa) ? a.por_pessoa : a.por_pessoa == null ? [] : null;
    if (!lista) throw erro("por_pessoa: uma lista de {pessoa, premio}.");
    const per = {};
    for (const x of lista) {
      const quem = this.home.participant(linha(x && x.pessoa, 40));
      if (!quem) throw erro(`${(x && x.pessoa) || "(vazio)"} não está no placar. No placar: ${st.participants.join(", ")}.`);
      const t = linha(x.premio, 200);
      if (t) per[quem] = t;
    }
    if (a.tirar === true) {
      if (shared || Object.keys(per).length) throw erro("Com tirar, sem premio nem por_pessoa.");
      this.store.setPrizes(p.key, "", {});
    } else {
      if (!shared && !Object.keys(per).length) throw erro("Mande o premio (o mesmo para quem vencer) ou por_pessoa (um para cada), ou tirar: true.");
      if (shared && Object.keys(per).length) throw erro("Um dos dois: premio (o mesmo para todos) ou por_pessoa (um para cada).");
      this.store.setPrizes(p.key, shared, per);
    }
    this.home.changed();
    const nome = qual === "proximo" ? "do próximo período" : "deste período";
    if (a.tirar === true) return `Prêmio ${nome} (${p.label}) tirado.`;
    return shared ? `Prêmio ${nome} (${p.label}): ${shared}. Quem vencer ganha; empate, ninguém leva.` : `Prêmios ${nome} (${p.label}): ${Object.entries(per).map(([n, t]) => `${n}: ${t}`).join("; ")}. Quem vencer ganha o seu; empate, ninguém leva.`;
  }

  async _premio_entregue(a, ctx, now) {
    if (!this.placarOn()) throw erro("O placar está desligado no CronologIA (Mais › Configurações › Placar).");
    const hist = this.store.data.score.history || [];
    let h;
    if (a.periodo) {
      const dia = ymd(parseDia(a.periodo, startOfDay(now), "periodo"));
      h = hist.find((x) => x.key === dia || x.start === dia) || hist.find((x) => x.start <= dia && dia < x.end);
      if (!h) throw erro(`Nenhum período fechado em ${dm(dia)}. Os de cronologia_placar, em anteriores (de).`);
    } else {
      h = hist.find((x) => x.winner && x.reward && !x.delivered);
      if (!h) throw erro("Nenhum prêmio esperando a entrega.");
    }
    if (!h.winner) throw erro(`O período de ${dm(h.start)} acabou empatado: ninguém leva o prêmio.`);
    const entregue = a.entregue !== false;
    this.store.setDelivered(h.key, entregue);
    this.home.changed();
    return `${entregue ? "Entregue" : "Ainda não entregue"}: o prêmio de ${h.winner}${h.reward ? ` (${h.reward})` : ""}, do período de ${dm(h.start)} a ${dm(ymd(addDays(fromYmd(h.end), -1)))}.`;
  }

  /** 1.119.0: o Tirar e o trocar de pessoa de uma linha do Extrato (home.removePoints e home.reassign, os da tela). */
  async _mudar_extrato(a, ctx, now) {
    const st = this.placarOn();
    if (!st) throw erro("O placar está desligado no CronologIA (Mais › Configurações › Placar).");
    if (a.acao === "devolver") {
      this.home.restorePoints(String(a.id || "")); // o Desfazer da tela: só o que saiu há pouco
      const v = this.store.pointsByKey(String(a.id || ""));
      return v ? `De volta no placar: ${v.title} (${v.who}, ${v.points > 0 ? "+" : ""}${v.points}).` : "De volta no placar.";
    }
    const e = this.store.pointsByKey(String(a.id || ""));
    if (!e) throw erro("Essa linha não está mais no placar. Veja os ids em cronologia_placar (extrato).");
    const pts = `${e.points > 0 ? "+" : ""}${e.points}`;
    if (a.acao === "tirar") {
      this.home.removePoints(e.key);
      return `Tirado do placar: ${e.title} (${e.who}, ${pts}).`;
    }
    if (a.acao !== "trocar") throw erro("acao: tirar, devolver ou trocar.");
    const quem = this.home.participant(linha(a.quem, 40));
    if (!quem) throw erro(`${a.quem || "(vazio)"} não está no placar. No placar: ${st.participants.join(", ")}.`);
    if (quem === e.who) return `${e.title} já é de ${quem}.`;
    this.home.reassign(e.key, quem);
    return `${e.title} (${pts}) passou de ${e.who} para ${quem}.`;
  }

  /** 1.119.0: a lista dos deméritos (Mais › Recompensas › Deméritos), pelo store.setApp da tela. */
  /** 1.120.0: os calendários, com o de cada pessoa. */
  _donos() {
    const cals = this.calendarios();
    const w = cals.filter((c) => c.cria && !c.fora).map((c) => ({ id: c.id, name: c.nome }));
    const people = this.store.data.app.people || {};
    const nomes = [...new Set([...Object.keys(people).filter((n) => !people[n].pet), ...[...(this.home.persons ? this.home.persons.values() : [])].map((p) => p.name).filter(Boolean)])];
    const dono = new Map();
    for (const n of nomes) {
      const pc = personCalendar(n, people, w);
      if (pc && !dono.has(pc.id)) dono.set(pc.id, n);
    }
    return { cals, dono, nomes };
  }

  async _calendarios() {
    const { cals, dono } = this._donos();
    const prefs = this.store.data.calendars || {};
    if (!cals.length) return "Nenhum calendário no Home Assistant.";
    return JSON.stringify({
      calendarios: cals.map((c) => ({
        id: c.id, nome: c.nome, ...((prefs[c.id] || {}).color ? { cor: prefs[c.id].color } : {}), ...(c.oculto ? { oculto: true } : {}),
        ...(c.fora ? { fora_do_ar: true } : {}), aceita_novos: c.cria, ...(dono.has(c.id) ? { de_quem: dono.get(c.id) } : {}),
      })),
      padrao: (this.padrao() || {}).id || null,
    });
  }

  async _mudar_calendario(a) {
    const { cals, nomes } = this._donos();
    const v = linha(a.calendario, 120);
    const n = foldText(v);
    const achados = cals.filter((c) => c.id === v);
    const pelo = achados.length ? achados : cals.filter((c) => foldText(c.nome) === n);
    const cal = pelo.length ? pelo : cals.filter((c) => n && foldText(c.nome).includes(n));
    if (!cal.length) throw erro(`Calendário não encontrado: ${v || "(vazio)"}. Os calendários: ${cals.map((c) => `${c.nome} (${c.id})`).join(", ") || "nenhum"}.`);
    if (cal.length > 1) throw erro(`Mais de um calendário com esse nome: ${cal.map((c) => `${c.nome} (${c.id})`).join(", ")}. Mande o id.`);
    const c = cal[0];
    const mudou = [];
    const prefs = {};
    if (typeof a.oculto === "boolean") {
      prefs.hidden = a.oculto;
      mudou.push(a.oculto ? "oculto" : "à vista");
    }
    if (a.nome != null) {
      prefs.name = linha(a.nome, 80) || null;
      mudou.push(prefs.name ? `nome ${prefs.name}` : "o nome do Home Assistant");
    }
    if (a.cor != null) {
      if (!COLORS.includes(a.cor)) throw erro(`cor: ${COLORS.join(", ")}.`);
      prefs.color = a.cor;
      mudou.push(`cor ${a.cor}`);
    }
    let people = null;
    if (a.de_quem != null) {
      const q = foldText(linha(a.de_quem, 40));
      people = JSON.parse(JSON.stringify(this.store.data.app.people || {}));
      if (["ninguem", "nenhum", "nenhuma", ""].includes(q)) {
        const w = cals.filter((x) => x.cria && !x.fora).map((x) => ({ id: x.id, name: x.nome }));
        const eram = nomes.filter((p) => (personCalendar(p, people, w) || {}).id === c.id);
        if (!eram.length) throw erro(`${c.nome} já não é o calendário de ninguém.`);
        for (const p of eram) people[Object.keys(people).find((k) => foldText(k) === foldText(p)) || p] = { ...(people[p] || {}), cal: false };
        mudou.push(`não é mais o calendário de ${eram.join(" e ")}`);
      } else {
        const pessoa = nomes.find((p) => foldText(p) === q) || nomes.find((p) => foldText(p).split(" ")[0] === q);
        if (!pessoa) throw erro(`Pessoa não encontrada: ${a.de_quem}. As pessoas: ${nomes.join(", ") || "nenhuma"}.`);
        if (!c.cria) throw erro(`${c.nome} não aceita eventos novos: não serve de calendário de uma pessoa.`);
        const k = Object.keys(people).find((x) => foldText(x) === foldText(pessoa)) || pessoa;
        people[k] = { ...(people[k] || {}), cal: c.id };
        mudou.push(`é o calendário de ${pessoa}`);
      }
    }
    if (!mudou.length) throw erro("Diga o que muda: oculto, nome, cor ou de_quem.");
    if (Object.keys(prefs).length) this.store.setCalendar(c.id, prefs);
    if (people) this.store.setApp({ people });
    this.prefsChanged();
    this.home.changed();
    return `${prefs.name || c.nome}: ${mudou.join(", ")}.`;
  }

  async _demeritos(a, ctx, now) {
    if (!this.placarOn()) throw erro("O placar está desligado no CronologIA (Mais › Configurações › Placar).");
    const list = (this.store.data.app.demerits || []).map((d) => ({ ...d }));
    const nome = linha(a.nome, 80);
    if (!nome) throw erro("Falta o nome.");
    const n = foldText(nome);
    const d = list.find((x) => x.id === a.nome || foldText(x.title) === n);
    const pontos = a.pontos == null || a.pontos === "" ? null : Math.round(Number(a.pontos));
    if (pontos !== null && !(pontos >= 1 && pontos <= 1000)) throw erro("pontos: de 1 a 1000 (quantos o demérito tira).");
    const grava = (l) => {
      this.setApp({ demerits: l });
      this.home.changed();
    };
    if (a.acao === "novo") {
      if (d) throw erro(`Já existe o demérito ${d.title} (${plural(d.points, "ponto", "pontos")}). Para mudar, acao mudar.`);
      if (pontos === null) throw erro("Faltam os pontos que o demérito tira.");
      if (list.length >= 40) throw erro("Já são 40 deméritos: apague um antes.");
      grava([...list, { title: nome, points: pontos }]);
      return `Demérito criado: ${nome} (${plural(pontos, "ponto", "pontos")}).`;
    }
    if (!d) throw erro(list.length ? `Demérito não encontrado: ${nome}. Os deméritos: ${list.map((x) => x.title).join(", ")}.` : "Nenhum demérito cadastrado.");
    if (a.acao === "apagar") {
      grava(list.filter((x) => x.id !== d.id));
      return `Demérito apagado: ${d.title}. O que já foi descontado continua no placar.`;
    }
    if (a.acao !== "mudar") throw erro("acao: novo, mudar ou apagar.");
    const novo = linha(a.novo_nome, 80);
    if (!novo && pontos === null) throw erro("Diga o que muda: novo_nome ou pontos.");
    if (novo && list.some((x) => x.id !== d.id && foldText(x.title) === foldText(novo))) throw erro(`Já existe o demérito ${novo}.`);
    grava(list.map((x) => (x.id === d.id ? { ...x, title: novo || x.title, points: pontos === null ? x.points : pontos } : x)));
    return `Demérito mudado: ${novo || d.title} (${plural(pontos === null ? d.points : pontos, "ponto", "pontos")}).`;
  }

  async _alterar_rotinas(a, ctx, now) {
    const ids = Array.isArray(a.ids) ? a.ids.filter((x) => typeof x === "string" && x) : [];
    if (!ids.length) throw erro("ids: a lista dos ids (de cronologia_cadastros).");
    const campos = {};
    for (const k of ["quem", "revezam", "pontos", "comodos"]) if (a[k] !== undefined) campos[k] = a[k];
    if (!Object.keys(campos).length) throw erro("Mande o que mudar: quem, revezam, pontos ou comodos.");
    const r = await this.lote("alterar", ids.map((id) => ({ id, campos })), { nome: ctx.nome, cliente: ctx.cliente }, now);
    const out = [`${plural(r.feitos, "cadastro mudado", "cadastros mudados")}.`];
    if (r.falhas.length) out.push(`Não deu em ${r.falhas.length}: ${r.falhas.map((f) => `${f.nome}: ${f.erro}`).join("; ")}`);
    return out.join(" ");
  }

  async _dar_pontos(a, ctx, now) {
    const st = this.placarOn();
    if (!st) throw erro("O placar está desligado no CronologIA (Mais › Configurações › Placar).");
    // 1.159.0: o demérito também para todos («todos»: cada pessoa do placar perde os pontos)
    // 1.166.0: e os pontos avulsos (cada pessoa do placar ganha os pontos inteiros)
    const todos = foldText(linha(a.quem, 40)) === "todos";
    const quem = todos ? "todos" : this.home.participant(linha(a.quem, 40));
    if (!quem) throw erro(`${a.quem || "(vazio)"} não está no placar. No placar: ${st.participants.join(", ")}.`);
    const temPontos = a.pontos != null && a.pontos !== "";
    if (temPontos === !!linha(a.demerito)) throw erro("Mande pontos (com o motivo) ou um demerito, um dos dois.");
    if (a.demerito) {
      const list = this.store.data.app.demerits || [];
      const n = foldText(a.demerito);
      const d = list.find((x) => x.id === a.demerito || foldText(x.title) === n) || list.find((x) => n && foldText(x.title).includes(n));
      if (!d) throw erro(list.length ? `Demérito não encontrado: ${a.demerito}. Os deméritos: ${list.map((x) => `${x.title} (${plural(x.points, "ponto", "pontos")})`).join(", ")}.` : "Nenhum demérito cadastrado (Recompensas › Deméritos).");
      this.home.demerit(d.id, quem);
      if (todos) return `Demérito para todos (${st.participants.join(", ")}): ${d.title} (−${plural(d.points, "ponto", "pontos")} cada).`;
      return `Demérito para ${quem}: ${d.title} (−${plural(d.points, "ponto", "pontos")}).`;
    }
    const n = Math.round(Number(a.pontos));
    if (!n || Math.abs(n) > 1000) throw erro("pontos: um número inteiro de -1000 a 1000, sem ser zero.");
    const motivo = linha(a.motivo, 120);
    if (!motivo) throw erro("Diga o motivo (o que foi feito).");
    this.home.extraPoints(quem, n, motivo);
    if (todos) return `${n > 0 ? "+" : "−"}${plural(Math.abs(n), "ponto", "pontos")} para cada um (${st.participants.join(", ")}): ${motivo}.`;
    return `${n > 0 ? "+" : "−"}${plural(Math.abs(n), "ponto", "pontos")} para ${quem}: ${motivo}.`;
  }

  async _voos(a, _ctx, now) {
    if (!this.voos) return json({ tem_chave: false, voos: [] });
    if (a.codigo) {
      try {
        const st = await this.voos.consultarCodigo(a.codigo, { agora: now });
        return json({ codigo: String(a.codigo).toUpperCase().replace(/[\s-]+/g, ""), encontrado: Boolean(st), status: st });
      } catch (e) {
        throw erro(e.message);
      }
    }
    if (a.atualizar === true) await this.voos.atualizarTodos({ forcar: true, agora: now });
    return json(this.voos.estado(now));
  }

  async _gerenciar_voo(a, _ctx, now) {
    if (!this.voos) throw erro("O acompanhamento de voos não está disponível neste servidor.");
    if (a.acao === "adicionar") {
      try {
        const v = this.voos.adicionar({ codigo: a.codigo, data: a.data, nota: a.nota });
        if (this.voos.chave() && this.voos._ativoNaJanela(v, now)) await this.voos.atualizarVoo(v.id, { forcar: true, agora: now }).catch(() => {});
        return `Voo ${v.codigo} em ${v.data}${v.nota ? ` (${v.nota})` : ""} adicionado aos voos das férias.`;
      } catch (e) {
        throw erro(e.message);
      }
    }
    if (a.acao === "remover") {
      const ok = this.voos.remover(a.id || a.codigo);
      if (!ok) throw erro("Voo não encontrado na lista das férias.");
      return `Voo ${a.codigo || a.id} apagado das férias.`;
    }
    throw erro("acao: adicionar ou remover.");
  }

  _medInfoDe(nome, quem = "") {
    if (!this.store || typeof this.store.allMedInfo !== "function" || !nome) return null;
    const map = this.store.allMedInfo();
    return map[medKey(nome, quem)] || (quem ? map[medKey(nome, "")] : null) || null;
  }

  async _informacoes_medicas(a) {
    const map = this.store && typeof this.store.allMedInfo === "function" ? this.store.allMedInfo() : {};
    const entradas = Object.entries(map).map(([chave, v]) => {
      const [cn, cq] = chave.split("|");
      const item = {
        remedio: v.nome || cn,
        ...(v.quem || cq ? { quem: v.quem || cq } : {}),
        ...(v.perfil && PERFIS[v.perfil] ? { perfil: PERFIS[v.perfil] } : {}),
        resumo: v.resumo,
        ...(v.como_tomar && v.como_tomar.length ? { como_tomar: v.como_tomar } : {}),
        ...(v.efeitos_colaterais && v.efeitos_colaterais.length ? { efeitos_colaterais: v.efeitos_colaterais } : {}),
        ...(v.cuidados && v.cuidados.length ? { cuidados: v.cuidados } : {}),
        ...(v.interacoes && v.interacoes.length ? { interacoes: v.interacoes } : {}),
        confere: v.confere !== false,
        ...(v.confere === false && v.aviso_dose ? { aviso_dose: v.aviso_dose } : {}),
        ...(v.em ? { atualizado_em: String(v.em).slice(0, 10) } : {}),
      };
      return { chave, cn, cq, item };
    });
    if (!entradas.length) {
      return "Nenhuma informação médica salva nos remédios ainda (busque ao cadastrar ou editar o remédio no CronologIA).";
    }
    const qRem = foldText(linha(a.remedio, 120));
    const qQuem = foldText(linha(a.quem, 40));
    const achados = entradas.filter((e) => {
      if (qRem && !foldText(e.item.remedio).includes(qRem) && !e.cn.includes(qRem)) return false;
      if (qQuem && !foldText(e.item.quem || "").includes(qQuem) && !e.cq.includes(qQuem)) return false;
      return true;
    });
    if (!achados.length) {
      const disp = entradas.map((e) => `${e.item.remedio}${e.item.quem ? ` (${e.item.quem})` : ""}`).join(", ");
      const filtro = [a.remedio ? `remédio «${linha(a.remedio, 80)}»` : "", a.quem ? `quem «${linha(a.quem, 40)}»` : ""].filter(Boolean).join(" e ");
      return `Nenhuma informação médica encontrada para ${filtro}. Com informações salvas: ${disp}.`;
    }
    return json({
      remedios: achados.map((e) => e.item),
      nota: "Informações de apoio; não substituem médico ou veterinário.",
    });
  }

  /** 1.232.0 (CR-R03): «12 comprimidos, acaba em 12 dias»; "" quando a pessoa não conta este remédio. */
  emCasa(ix, nome, quem = "") {
    const chave = medKey(nome, quem);
    const e = (ix.estoque || []).find((x) => x.chave === chave);
    return e ? [quantoTexto(e.tem, e), minuscula(acabaTexto(e)) || "dá para todas as doses", e.na_lista ? "na lista de compras" : ""].filter(Boolean).join(", ") : "";
  }

  async _remedio_em_casa(a, ctx, now) {
    const [qRem, qQuem] = [foldText(linha(a.remedio, 120)), foldText(linha(a.quem, 40))];
    if (!qRem) throw erro("Falta o nome do remédio.");
    const todos = new Map();
    for (const c of this.index(now).catalog || []) if (c.kind === "remedio") todos.set(medKey(c.summary, c.who), { nome: c.summary, quem: c.who || "" });
    const dele = [...todos].filter(([, r]) => foldText(r.nome).includes(qRem) && (!qQuem || foldText(r.quem).includes(qQuem)));
    const exatos = dele.filter(([, r]) => foldText(r.nome) === qRem);
    const achados = exatos.length ? exatos : dele;
    const dito = (r) => `${r.nome}${r.quem ? ` (${r.quem})` : ""}`;
    if (!achados.length) throw erro(`Não achei o remédio ${linha(a.remedio, 80)}. Os remédios estão em cronologia_cadastros.`);
    if (achados.length > 1) throw erro(`Mais de um remédio com esse nome: ${achados.map(([, r]) => dito(r)).join(", ")}. Diga o nome inteiro e quem toma.`);
    const [chave, r] = achados[0];
    const feito = [];
    if (a.parar === true) {
      this.store.setEstoque(chave, null);
      this.home.changed();
      return `${dito(r)}: o CronologIA não conta mais quanto resta.`;
    }
    const antes = this.store.allEstoque()[chave];
    if (a.tem != null || (a.sai != null && antes)) {
      if (a.tem != null && numeroDe(a.tem) == null) throw erro("tem: de 0 a 99999.");
      if (a.sai != null && !numeroDe(a.sai, SAI_MAX, 0.01)) throw erro("sai: mais que 0, até 999.");
      this.store.setEstoque(chave, { ...r, tem: a.tem != null ? a.tem : antes.tem, sai: a.sai != null ? a.sai : antes && antes.sai });
      feito.push("Gravado");
    }
    if (a.comprei != null) {
      const n = numeroDe(a.comprei, TEM_MAX, 0.01);
      if (n == null) throw erro("comprei: mais que 0, até 99999.");
      if (!this.store.somaEstoque(chave, n)) throw erro(`O CronologIA não conta quanto há em casa de ${dito(r)}. Mande tem com quantos há agora, já com a compra.`);
      feito.push("Somado");
    }
    if (a.na_lista != null) {
      const compras = this.home.compras;
      try {
        if (!compras) throw erro("A lista de compras do EconomIA não está disponível.");
        const out = await compras.muda(r.nome, a.na_lista === true);
        feito.push(out.texto || (out.na_lista ? "Na lista de compras do EconomIA." : "Tirado da lista de compras."));
      } catch (err) {
        // 1.232.4: o que já foi gravado é dito: com o erro sozinho, a IA pede tudo de novo e a compra é somada duas vezes
        if (!feito.length) throw err;
        feito.push(`A lista de compras não mudou: ${err.message}`);
      }
    }
    const casa = this.emCasa(this.index(now), r.nome, r.quem);
    return `${feito.length ? `${feito.join(". ").replace(/\.$/, "")}. ` : ""}${dito(r)}: ${casa || "o CronologIA não conta quanto há em casa. Mande tem com o número"}.`;
  }

  async _cotas(_a, _ctx, now) {
    const apis = [];
    if (this.voos && this.voos.chave()) {
      const c = this.voos.cota(now);
      if (c) apis.push({ nome: "AirLabs", periodo: "mes", usadas: c.usadas, limite: c.limite, restam: c.restam, real: false });
    }
    return json({ app: "CronologIA", apis });
  }
}
