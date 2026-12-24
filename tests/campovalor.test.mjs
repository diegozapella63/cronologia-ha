// campovalor.js (igual no ResolvIA, na CronologIA e no MemorIA): o campo fechado mostra, ao lado do título, o que está
// escolhido ou escrito («Onde · Casa»), e sem nada, «Nenhum» (o dono: "quando retraído sem selecionar nada deve estar como
// nenhum… em todos os apps"). Os campos numa página de mentira (tests/_pagina.mjs), como a janela os desenha.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { novaPagina } from "./_pagina.mjs";
import { fieldValOf, paintFieldVals, vazioDe } from "../frontend/src/campovalor.js";

describe("campovalor: vazioDe", () => {
  it("Sem categoria, Ninguém, Nenhuma de uma palavra feminina, senão Nenhum", () => {
    assert.equal(vazioDe("Categoria"), "Sem categoria");
    assert.equal(vazioDe(" Quem faz "), "Ninguém");
    for (const t of ["Notas", "Observações", "Lista do ResolvIA", "Cor", "Fotos", "Dose"]) assert.equal(vazioDe(t), "Nenhuma", t);
    for (const t of ["Valor", "Detalhes", "Equipamento", "Cômodo", ""]) assert.equal(vazioDe(t), "Nenhum", t);
    assert.equal(vazioDe(null), "Nenhum");
  });
});

/** Uma janela com os campos; devolve o campo pelo id. */
function janela(campos) {
  const p = novaPagina();
  const sheet = p.html(`<div class="sheet">${campos}</div>`);
  return { p, sheet, campo: (id) => sheet.querySelector(`#${id}`) };
}
const campo = (id, titulo, dentro, extra = "") => `<div class="field dobravel" id="${id}"${extra}><span class="flabel">${titulo}</span>${dentro}</div>`;

describe("campovalor: fieldValOf, o que o campo tem", () => {
  it("o equipamento: um, o nome; mais de um, o data-varios do campo (ou «Vários equipamentos»)", () => {
    const eq = (...ns) => `<div class="eq-sel">${ns.map((n) => `<span class="eq-tx"><b>${n}</b><small>Cozinha</small></span>`).join("")}</div>`;
    const { campo: c } = janela(
      campo("um", "Equipamento", eq("Geladeira")) + campo("bens", "Bem", eq("Geladeira", "Fogão"), ' data-varios="Vários bens"') + campo("dois", "Equipamento", eq("Geladeira", "Fogão")),
    );
    assert.equal(fieldValOf(c("um")), "Geladeira");
    assert.equal(fieldValOf(c("bens")), "Vários bens");
    assert.equal(fieldValOf(c("dois")), "Vários equipamentos");
  });

  it("os botões marcados (sem o que vem embaixo do nome), sem repetir; o title ou o aria-label de um botão sem texto", () => {
    const { campo: c } = janela(
      campo("onde", "Onde", '<div class="chip-row"><button>Nenhum</button><button class="on">Casa <small>3 cômodos</small></button></div>') +
        campo("quem", "Quem faz", '<div class="chip-row"><button aria-pressed="true">Ana</button><button aria-checked="true" role="radio">Beto</button><button class="on">Ana</button><span class="on">Não é botão</span></div>') +
        campo("cor", "Cor", '<span class="swatch sel" title="Verde"></span><span class="sw" aria-selected="true" aria-label="Azul"></span>') +
        campo("ic", "Ícone", '<button class="on"><svg></svg></button>'),
    );
    assert.equal(fieldValOf(c("onde")), "Casa");
    assert.equal(fieldValOf(c("quem")), "Ana, Beto");
    assert.equal(fieldValOf(c("cor")), "Verde, Azul");
    assert.equal(fieldValOf(c("ic")), "", "nem texto nem nome: nada");
  });

  it("as horas dos horários e as chaves ligadas (o nome de cada uma)", () => {
    const { campo: c } = janela(
      campo("horas", "Horários", '<span class="time-chip">08:00</span><span class="time-chip">20:00</span>') +
        campo("opcoes", "Opções", '<div class="row"><span>Avisar</span><input type="checkbox" checked aria-label="Avisar no celular"></div><label class="row">Repetir <input type="checkbox" checked></label><div class="row">Desligada <input type="checkbox"></div><input type="checkbox" checked>'),
    );
    assert.equal(fieldValOf(c("horas")), "08:00, 20:00");
    assert.equal(fieldValOf(c("opcoes")), "Avisar no celular, Repetir");
  });

  it("o que foi escrito: a caixa (o espaço arrumado), a primeira linha de um texto longo, o escolhido de uma caixa de seleção", () => {
    const { campo: c } = janela(
      campo("titulo", "Título", '<input value="  Dentista   às 15h ">') +
        campo("notas", "Notas", "<textarea>Primeira linha\nsegunda linha</textarea>") +
        campo("lista", "Lista", "<select><option>Casa</option><option selected>Mercado</option></select>") +
        campo("primeira", "Lista", "<select><option>Casa</option><option>Mercado</option></select>") +
        campo("escondido", "Valor", '<input type="hidden" value="x"><input type="range" value="3"><input type="file">') +
        campo("vazio", "Valor", "<input><select></select>"),
    );
    assert.equal(fieldValOf(c("titulo")), "Dentista às 15h");
    assert.equal(fieldValOf(c("notas")), "Primeira linha");
    assert.equal(fieldValOf(c("lista")), "Mercado");
    assert.equal(fieldValOf(c("primeira")), "Casa", "sem escolha, a primeira opção");
    assert.equal(fieldValOf(c("escondido")), "", "o que não é escrito pela pessoa não conta");
    assert.equal(fieldValOf(c("vazio")), "", "a caixa vazia e a caixa de seleção sem opções");
    c("titulo").querySelector("input").value = "Médico";
    assert.equal(fieldValOf(c("titulo")), "Médico", "o que está escrito agora");
  });

  it("os botões de horário (até), sem os vazios; sem nada, o data-vazio do campo", () => {
    const pick = (v) => `<button class="pickf"><span class="pf-v">${v}</span></button>`;
    const { campo: c } = janela(campo("quando", "Horário", pick("10:00") + pick("11:30")) + campo("prazo", "Prazo", pick("--:--"), ' data-vazio="Sem prazo"') + campo("nada", "Detalhes", ""));
    assert.equal(fieldValOf(c("quando")), "10:00 até 11:30");
    assert.equal(fieldValOf(c("prazo")), "Sem prazo");
    assert.equal(fieldValOf(c("nada")), "");
  });

  it("só o que é do campo: nem o título, nem um campo dentro dele", () => {
    const { campo: c } = janela(
      `<div class="field dobravel" id="quando"><div class="flabel-row"><span class="flabel">Horário</span><label>Dia todo <input type="checkbox" checked></label></div>` +
        campo("ate", "Até", '<input value="amanhã">') +
        "</div>",
    );
    assert.equal(fieldValOf(c("quando")), "", "o Dia todo é do título; o Até é outro campo");
    assert.equal(fieldValOf(c("ate")), "amanhã");
  });

  // o Outro das escolhas de tempo (o PADROES.md, «O Outro em toda escolha de tempo»): fechado, o campo diz o escolhido
  it("um botão marcado com data-valor diz esse texto, e não o dele; o que o Outro abre (data-do-outro) não conta", () => {
    const linha = '<div data-do-outro><input value="10"><div class="seg"><button class="on">dias</button></div></div>';
    const { campo: c } = janela(
      campo("placar", "O placar fecha", `<div class="seg"><button>Semanal</button><button class="on" data-valor="A cada 10 dias">Outro</button></div>${linha}`) +
        campo("semvalor", "Período", `<div class="chip-row"><button class="on">Outro</button></div>${linha}`) +
        campo("so", "A cada", linha),
    );
    assert.equal(fieldValOf(c("placar")), "A cada 10 dias");
    assert.equal(fieldValOf(c("semvalor")), "Outro", "sem o data-valor, o texto do botão");
    assert.equal(fieldValOf(c("so")), "", "só a linha do Outro: nada escolhido");
  });
});

describe("campovalor: paintFieldVals, o data-val do título", () => {
  it("põe o valor no título de cada campo que fecha; sem nada, «Nenhum» do título; o comprido termina em «…»", () => {
    const { p, campo: c } = janela(
      campo("onde", "Onde", '<div class="chip-row"><button class="on">Casa</button></div>') +
        campo("quem", "Quem faz", "<div></div>") +
        campo("longo", "Título", `<input value="${"palavra ".repeat(30)}">`) +
        `<div class="field dobravel" id="linha"><div class="flabel-row"><span class="flabel">Horário</span></div><input value="10:00"></div>` +
        '<div class="field dobravel" id="sem"><input value="x"></div>' +
        '<div class="field" id="fixo"><span class="flabel">Título</span><input value="Não fecha"></div>',
    );
    p.html(campo("fora", "Fora", '<input value="Fora da janela">')); // um campo fora de uma janela
    paintFieldVals(document);
    const val = (id) => c(id).querySelector(".flabel").getAttribute("data-val");
    assert.equal(val("onde"), "Casa");
    assert.equal(val("quem"), "Ninguém");
    assert.equal(val("longo").length, 160, "o corte do lugar é do CSS; aqui, só o limite de um texto enorme");
    assert.ok(val("longo").endsWith("…"));
    assert.equal(val("linha"), "10:00", "o título dentro da linha (o Horário com o Dia todo)");
    assert.equal(val("fixo"), null, "um campo que não fecha fica sem");
    assert.equal(document.querySelector("#fora .flabel").getAttribute("data-val"), null, "fora de uma janela, nada");
  });

  it("um título com a própria .fl-val fica sem o data-val (e perde o de antes); sem raiz, nada", () => {
    const { campo: c } = janela(campo("cada", '<span class="fl-val">A cada 2 dias</span>A cada', '<input value="2">'));
    const lab = c("cada").querySelector(".flabel");
    lab.setAttribute("data-val", "velho");
    paintFieldVals(document);
    assert.equal(lab.hasAttribute("data-val"), false);
    paintFieldVals(document);
    paintFieldVals(null);
    paintFieldVals({});
  });

  it("o mesmo valor não escreve de novo (a tela não mexe à toa)", async () => {
    const { campo: c } = janela(campo("onde", "Onde", '<div class="chip-row"><button class="on">Casa</button></div>'));
    paintFieldVals(document);
    const lab = c("onde").querySelector(".flabel");
    let escritas = 0;
    const set = lab.setAttribute.bind(lab);
    lab.setAttribute = (k, v) => (escritas++, set(k, v));
    paintFieldVals(document);
    assert.equal(escritas, 0);
    c("onde").querySelector("button").classList.remove("on");
    paintFieldVals(document);
    assert.equal(lab.getAttribute("data-val"), "Nenhum");
    assert.equal(escritas, 1);
  });
});
