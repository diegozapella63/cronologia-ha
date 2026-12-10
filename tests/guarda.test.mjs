// Mudanças sem salvar (frontend/src/guarda.js, igual nos três apps em Lit; o PADROES.md, «Mudanças sem salvar»). O dono:
// "se eu altero algo e clico em fechar ou voltar, deve perguntar se quero mesmo descartar sem salvar ou salvar as
// alterações"; "O voltar deve fechar a tela"; e o Voltar volta para a entrada da janela com o history.forward().
import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { novaPagina, textoDe, botoesDe } from "./_pagina.mjs";

novaPagina(); // o Lit procura o document quando carrega
const { GuardaMixin, guardaStyles } = await import("../frontend/src/guarda.js");
const { ICONS } = await import("../frontend/src/icons.js");

/** O app de mentira: as janelas «form» (com Salvar, o _salvar) e «sobre» (sem); o que fechou e o que salvou. */
class Base {
  constructor() {
    this._sheet = null;
    this._form = null;
    this.updates = 0;
    this.fechou = 0;
    this.salvou = 0;
  }
  requestUpdate() {
    this.updates++;
  }
  _closeSheet() {
    this._sheet = null;
    this.fechou++;
  }
  _guardaSalvar(sheet) {
    return { form: "_salvar", conta: "_naoExiste" }[sheet] || "";
  }
  async _salvar() {
    this.salvou++;
    this._closeSheet();
  }
  abrir(sheet, form) {
    this._sheet = sheet;
    this._form = form;
    this._guardaAbriu();
  }
}
const App = GuardaMixin(Base);
const novo = () => {
  const p = novaPagina();
  return { p, app: new App() };
};
const pergunta = (app) => textoDe(app._renderSair());
const toque = (app, nome) => botoesDe(app._renderSair()).find((b) => b.texto === nome).fn();

afterEach(() => mock.timers.reset());

describe("guarda: o X, o Cancelar e o toque fora da janela", () => {
  it("sem mudança, fecha direto; com mudança, a pergunta «Salvar as mudanças?»", () => {
    const { app } = novo();
    app.abrir("form", { title: "Dentista", when: "10:00" });
    assert.equal(app._mudou(), false);
    app._fechar();
    assert.equal(app.fechou, 1);
    app.abrir("form", { title: "Dentista", when: "10:00" });
    app._form = { ...app._form, title: "Dentista às 15h" };
    assert.equal(app._mudou(), true);
    app._fechar();
    assert.equal(app.fechou, 1, "não fechou");
    assert.equal(app._sheet, "form");
    assert.equal(pergunta(app), "Salvar as mudanças? Você mudou e ainda não salvou. Descartar Salvar");
    assert.deepEqual(botoesDe(app._renderSair()).map((b) => b.classe), ["sair-fundo", "sair-descartar", "sair-salvar"], "o fundo e os dois botões");
  });

  it("um ícone que falta não quebra a pergunta", () => {
    const { app } = novo();
    const guardados = { "circle-alert": ICONS["circle-alert"], star: ICONS.star };
    try {
      delete ICONS["circle-alert"];
      delete ICONS.star;
      app.abrir("form", { title: "A" });
      app._form = { title: "B" };
      app._fechar();
      assert.match(pergunta(app), /^Salvar as mudanças\?/);
    } finally {
      for (const [k, v] of Object.entries(guardados)) if (v !== undefined) ICONS[k] = v;
    }
  });

  it("o que é só da tela (a busca, o carregando, o erro, o passo, o aberto) não conta como mudança", () => {
    const { app } = novo();
    app.abrir("form", { title: "A", catQ: "", busy: false, err: "", step: "pick", moreOpen: false, shut: false, loading: false });
    app._form = { ...app._form, catQ: "bal", busy: true, err: "Falhou", step: "read", moreOpen: true, shut: true, loading: true, aberto: true };
    assert.equal(app._mudou(), false);
    app._fechar();
    assert.equal(app.fechou, 1);
  });

  it("uma janela sem Salvar (ou sem formulário) não pergunta; outra janela aberta depois também não", () => {
    const { app } = novo();
    app.abrir("sobre", { a: 1 });
    assert.equal(app._guarda, null);
    app._form = { a: 2 };
    app._fechar();
    assert.equal(app.fechou, 1);
    app.abrir("form", null);
    assert.equal(app._guarda, null);
    app._sheet = null;
    app._guardaAbriu();
    assert.equal(app._guarda, null);
    app.abrir("form", { title: "A" });
    app._sheet = "outra";
    app._form = { title: "B" };
    assert.equal(app._mudou(), false, "o que mudou é de outra janela");
    app._sheet = "form";
    app._form = null;
    assert.equal(app._mudou(), false);
  });

  it("Descartar fecha sem salvar; Salvar salva (o método da janela)", async () => {
    const { app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._fechar();
    toque(app, "Descartar");
    assert.deepEqual([app.fechou, app.salvou, app._sair, app._guarda], [1, 0, false, null]);
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._fechar();
    await toque(app, "Salvar");
    assert.deepEqual([app.fechou, app.salvou, app._sair], [2, 1, false]);
  });

  it("Salvar numa janela cujo método não existe: só fecha a pergunta", async () => {
    const { app } = novo();
    app.abrir("conta", { valor: 10 });
    app._form = { valor: 12 };
    app._fechar();
    await app._sairSalvar();
    assert.deepEqual([app._sair, app.salvou, app._sheet], [false, 0, "conta"]);
  });

  it("o toque fora da pergunta continua editando; dentro dela, nada", () => {
    const { app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._fechar();
    const fundo = botoesDe(app._renderSair())[0];
    const dentro = {};
    fundo.fn({ target: dentro, currentTarget: {} });
    assert.equal(app._sair, true, "um toque na caixa da pergunta");
    const el = {};
    fundo.fn({ target: el, currentTarget: el });
    assert.equal(app._sair, false);
    assert.equal(app._sheet, "form", "a janela continua aberta, com o que foi escrito");
    assert.deepEqual(app._form, { title: "B" });
  });

  it("sem pergunta aberta (ou sem mudança), nada é desenhado", () => {
    const { app } = novo();
    assert.equal(pergunta(app), "");
    app.abrir("form", { title: "A" });
    app._sair = true;
    assert.equal(pergunta(app), "", "a pergunta só com mudança");
  });
});

describe("guarda: o Voltar do celular", () => {
  it("sem mudança, o app fecha a janela (false)", () => {
    const { p, app } = novo();
    app.abrir("form", { title: "A" });
    assert.equal(app._guardaPop(), false);
    assert.equal(p.win.history.avancos, 0);
  });

  it("com mudança: a pergunta, e o app volta para a entrada da janela (forward); o popstate do forward não fecha", () => {
    const { p, app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    assert.equal(app._guardaPop(), true, "a janela fica");
    assert.equal(p.win.history.avancos, 1, "o forward, que não cria entrada nova");
    assert.equal(app._sair, true);
    assert.match(pergunta(app), /Salvar as mudanças\?/);
    assert.equal(app._guardaPop(), true, "o popstate do próprio forward");
    assert.equal(app._sair, true, "a pergunta continua");
    assert.equal(p.win.history.avancos, 1);
  });

  it("o Voltar de novo, com a pergunta aberta, fecha a janela sem salvar (o dono: \"O voltar deve fechar a tela\")", () => {
    const { app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._fechar();
    assert.equal(app._guardaPop(), false, "o app fecha a janela");
    assert.deepEqual([app._sair, app._guarda, app.salvou], [false, null, 0]);
  });

  it("o forward que não volta (o navegador não avisou): depois de 0,8 s, o próximo Voltar conta de novo", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const { app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._guardaPop();
    const antes = app.updates;
    mock.timers.tick(800);
    assert.equal(app._guardaPula, false);
    assert.equal(app.updates, antes + 1);
    assert.equal(app._guardaPop(), false, "a pergunta já estava aberta: o Voltar fecha");
  });

  it("o popstate do forward chega antes dos 0,8 s: o tempo passa sem mexer", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    const { app } = novo();
    app.abrir("form", { title: "A" });
    app._form = { title: "B" };
    app._guardaPop();
    app._guardaPop();
    const antes = app.updates;
    mock.timers.tick(800);
    assert.equal(app.updates, antes);
  });
});

it("guarda: o Descartar em vermelho e o Salvar no verde da ação principal", () => {
  assert.match(guardaStyles, /\.sair-descartar \{[^}]*color: var\(--rv-late\)/);
  assert.match(guardaStyles, /\.sair-salvar \{[^}]*background: var\(--acao, #1a7f37\)[^}]*color: #fff/);
});
