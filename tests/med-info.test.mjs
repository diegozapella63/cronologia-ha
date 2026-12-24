// 1.204.0: Informações médicas nos remédios (pela IA, com perfil/dose/horários) e contador vermelho no Agora.
import "./_lit.mjs";
import { text, render, click } from "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { medKey, cleanMedCtx, quemToma, medInfoInstructions, cleanMedInfo, cleanSaved, MAX_MED_INFO } from "../cronologia/rootfs/app/lib/medinfo.js";
import { Store } from "../cronologia/rootfs/app/lib/store.js";
import { AI } from "../cronologia/rootfs/app/lib/ai.js";
import { Home } from "../cronologia/rootfs/app/lib/home.js";
import { AiUsage } from "../cronologia/rootfs/app/lib/usage.js";
import { agoraAtencao } from "../frontend/src/models.js";
import { medContextSummary, perfilOpts, medInfoKey, MedInfoMixin, PERFIL_PESSOA, PERFIL_PET } from "../frontend/src/medinfo-ui.js";

const silent = { info() {}, warn() {}, error() {} };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "cr-medinfo-"));

describe("lib/medinfo", () => {
  it("gera chave normalizada por nome e quem toma", () => {
    assert.equal(medKey("Dipirona  500 mg", "Ána"), "dipirona 500 mg|ana");
    assert.equal(medKey("Ômega 3"), "omega 3|");
    assert.equal(medInfoKey("Vitamina D", "Beto"), "vitamina d|beto");
  });

  it("valida o contexto e recusa sem nome", () => {
    assert.throws(() => cleanMedCtx({}), { code: "invalid_format" });
    const c = cleanMedCtx({
      nome: "Fenobarbital 50 mg",
      quem: "Rex",
      dose: "1 comprimido",
      horarios: ["20:00", "08:00", "08:00", "invalido"],
      frequencia: "Todo dia",
      perfil: "cachorro",
      observacoes: "Dar com comida",
    });
    assert.deepEqual(c.horarios, ["08:00", "20:00"]);
    assert.equal(c.perfil, "cachorro");
    assert.equal(c.pet, true);
    assert.equal(quemToma(c), "cachorro");

    const p = cleanMedCtx({ nome: "Vitamina D", pet: false });
    assert.equal(quemToma(p), "uma pessoa (sexo e idade não informados)");
    const petSem = cleanMedCtx({ nome: "Antipulgas", pet: true });
    assert.equal(quemToma(petSem), "um animal de estimação (espécie não informada)");
  });

  it("monta instruções com perfil, dose e horários mas sem o nome da pessoa", () => {
    const c = cleanMedCtx({
      nome: "Vitamina D 2000 UI",
      quem: "Ana Clara",
      dose: "1 gota",
      horarios: ["08:00"],
      frequencia: "Todo dia",
      perfil: "mulher",
      observacoes: "Após o café",
    });
    const txt = medInfoInstructions(c);
    assert.match(txt, /\nRepete: Todo dia\.\n/, "1.221.0: o nome do campo da janela, também para a IA");
    assert.match(txt, /Vitamina D 2000 UI/);
    assert.match(txt, /mulher adulta/);
    assert.match(txt, /1 gota/);
    assert.match(txt, /1 vez por dia \(08:00\)/);
    assert.match(txt, /gravidez/);
    assert.doesNotMatch(txt, /Ana Clara/);

    const petTxt = medInfoInstructions(cleanMedCtx({ nome: "Antipulgas", quem: "Rex", perfil: "cachorro", horarios: ["08:00", "20:00"] }));
    assert.match(petTxt, /uso veterinário/);
    assert.match(petTxt, /2 vezes por dia \(08:00, 20:00\)/);
    assert.doesNotMatch(petTxt, /Rex/);
  });

  it("limpa resposta da IA e descarta quando sem resumo ou inválida", () => {
    assert.equal(cleanMedInfo("nada"), null);
    assert.equal(cleanMedInfo('{"resumo":""}'), null);
    const ok = cleanMedInfo(JSON.stringify({
      resumo: "Ajuda a reduzir febre e dor. CPF 123.456.789-01.",
      como_tomar: ["Tomar com água", "Tomar com água"],
      efeitos_colaterais: "Sonolência leve",
      cuidados: ["Procurar médico se houver alergia"],
      interacoes: ["Evitar álcool"],
      confere: false,
      aviso_dose: "Dose acima do habitual para criança.",
    }));
    assert.ok(ok);
    assert.doesNotMatch(ok.resumo, /123\.456\.789-01/);
    assert.deepEqual(ok.como_tomar, ["Tomar com água"]);
    assert.deepEqual(ok.efeitos_colaterais, ["Sonolência leve"]);
    assert.equal(ok.confere, false);
    assert.match(ok.aviso_dose, /criança/);

    const wrapped = cleanMedInfo({ info: { resumo: "Suplemento.", confere: true, aviso_dose: "ignorado" } });
    assert.equal(wrapped.confere, true);
    assert.equal(wrapped.aviso_dose, "");

    assert.equal(cleanSaved(null), null);
    const sv = cleanSaved({ ...wrapped, nome: "Vitamina C", quem: "Beto", perfil: "homem", em: "2026-12-16T10:00:00Z" });
    assert.equal(sv.perfil, "homem");
    assert.equal(sv.nome, "Vitamina C");
  });
});

describe("Store + Home: perfil e med_info", () => {
  it("salva perfil em people e persiste med_info no disco (com limite e resetAll preservando)", () => {
    const dir = tmp();
    const s = new Store(dir, silent);
    s.setApp({ people: { Ana: { perfil: "mulher" }, Rex: { pet: true, perfil: "cachorro" }, Bob: { perfil: "invalido" } } });
    assert.equal(s.data.app.people.Ana.perfil, "mulher");
    assert.equal(s.data.app.people.Rex.perfil, "cachorro");
    assert.equal(s.data.app.people.Bob.perfil, undefined);

    const k = medKey("Dipirona", "Ana");
    const saved = s.setMedInfo(k, { resumo: "Analgésico e antitérmico.", como_tomar: ["Com água"], nome: "Dipirona", quem: "Ana", perfil: "mulher" });
    assert.equal(saved.resumo, "Analgésico e antitérmico.");
    assert.equal(s.getMedInfo(k).resumo, "Analgésico e antitérmico.");
    assert.ok(s.allMedInfo()[k]);

    assert.throws(() => s.setMedInfo("sem-pipe", saved), { code: "invalid_format" });
    assert.throws(() => s.setMedInfo(k, {}), { code: "invalid_format" });

    s.flush({ version: false });
    const s2 = new Store(dir, silent);
    assert.equal(s2.getMedInfo(k).resumo, "Analgésico e antitérmico.");
    assert.equal(s2.data.app.people.Rex.perfil, "cachorro");

    // resetAll mantém med_info e perfil
    s2.resetAll();
    assert.equal(s2.getMedInfo(k).resumo, "Analgésico e antitérmico.");
    assert.equal(s2.deleteMedInfo(k), true);
    assert.equal(s2.deleteMedInfo(k), false);
    assert.equal(s2.getMedInfo(k), null);

    // limite MAX_MED_INFO remove os mais antigos
    for (let i = 0; i < MAX_MED_INFO + 3; i++) {
      s2.setMedInfo(`med${i}|ana`, { resumo: `Info ${i}`, em: new Date(Date.UTC(2026, 0, 1) + i * 60000).toISOString() });
    }
    assert.equal(Object.keys(s2.allMedInfo()).length, MAX_MED_INFO);
    assert.equal(s2.getMedInfo("med0|ana"), null);
    assert.ok(s2.getMedInfo(`med${MAX_MED_INFO + 2}|ana`));

    // Home.perfilOf e peopleInfo expõem perfil
    const h = new Home({ ha: { ready: false, send: async () => [] }, store: s2, log: silent });
    assert.equal(h.perfilOf("rex"), "cachorro");
    assert.equal(h.perfilOf("ninguem"), "");
    const list = h.peopleInfo([]);
    assert.equal(list.find((p) => p.name === "Rex").perfil, "cachorro");
    assert.equal(list.find((p) => p.name === "Ana").perfil, "mulher");
  });
});

describe("AI.medInfo", () => {
  it("chama a IA configurada, devolve dados limpos e registra uso como sugestao", async () => {
    const dir = tmp();
    const usage = new AiUsage({ dir, sensor: "sensor.x", label: "CronologIA", rest: "", token: "", log: silent, enabled: () => false });
    let capturedPrompt = "";
    const ha = {
      ready: true,
      async send(msg) {
        if (msg.type === "get_states") return [{ entity_id: "ai_task.teste", state: "idle", attributes: { friendly_name: "IA Teste", supported_features: 1 } }];
        if (msg.type === "ai_task/preferences/get") return { gen_data_entity_id: "ai_task.teste" };
        if (msg.type === "call_service") {
          capturedPrompt = msg.service_data.instructions;
          return { response: { data: JSON.stringify({ resumo: "Controla convulsões.", como_tomar: ["No mesmo horário"], efeitos_colaterais: ["Sonolência"], cuidados: ["Não parar de repente"], interacoes: ["Álcool"], confere: true, aviso_dose: "" }) } };
        }
        return {};
      },
    };
    const ai = new AI({ ha, log: silent, mediaDir: dir, usage });
    const res = await ai.medInfo({ nome: "Fenobarbital", quem: "Rex", perfil: "cachorro", dose: "1 comprimido", horarios: ["08:00", "20:00"] });
    assert.equal(res.provider, "IA Teste");
    assert.equal(res.info.resumo, "Controla convulsões.");
    assert.match(capturedPrompt, /cachorro/);
    assert.doesNotMatch(capturedPrompt, /Rex/);
    assert.equal(usage.summary().hoje.chamadas, 1);
    assert.equal(usage.summary().semana.tipos.sugestao, 1);
  });

  it("falha com formato quando a IA devolve vazio ou sem conexão", async () => {
    const dir = tmp();
    const offline = new AI({ ha: { ready: false }, log: silent, mediaDir: dir });
    await assert.rejects(() => offline.medInfo({ nome: "Dipirona" }), { code: "no_ai" });

    const ha = {
      ready: true,
      async send(msg) {
        if (msg.type === "get_states") return [{ entity_id: "ai_task.teste", state: "idle", attributes: { friendly_name: "IA Teste", supported_features: 1 } }];
        if (msg.type === "ai_task/preferences/get") return {};
        return { response: { data: '{"resumo":""}' } };
      },
    };
    const ai = new AI({ ha, log: silent, mediaDir: dir });
    await assert.rejects(() => ai.medInfo({ nome: "Desconhecido" }), { code: "formato" });
  });
});

describe("agoraAtencao (contador vermelho no Agora)", () => {
  const now = new Date(2026, 11, 16, 15, 0); // 2026-12-16 15:00 (tarde)

  it("soma remédios atrasados, contas vencidas/hoje/planejadas para hoje, rotinas atrasadas e manutenções vencidas", () => {
    const n = agoraAtencao({
      now,
      meds: [
        { state: "atrasado", taken: null }, // +1
        { state: "agora", taken: null },
        { state: "tomado", taken: { at: "2026-12-16T08:00:00Z" } },
      ],
      bills: [
        { paid: false, overdue: true, due: "2026-12-10" }, // +1
        { paid: false, overdue: false, due: "2026-12-16" }, // +1 (vence hoje)
        { paid: false, overdue: false, due: "2026-12-20", plan: "2026-12-16" }, // +1 (pagar hoje)
        { paid: false, overdue: false, due: "2026-12-20" }, // futura: não conta
        { paid: true, overdue: false, due: "2026-12-16" }, // paga: não conta
      ],
      routines: [
        { done: null, yesterday: true }, // +1
        { done: null, period: "manha" }, // +1 (manhã já passou às 15h)
        { done: null, period: "tarde" }, // ainda na hora: não conta
        { done: { at: "2026-12-16T10:00:00Z" }, yesterday: true }, // feita: não conta
      ],
      maint: [
        { state: "vencida" }, // +1
        { state: "proxima" },
      ],
    });
    assert.equal(n, 7);
  });

  it("nas férias ignora rotinas e manutenções mas mantém remédios e contas", () => {
    const n = agoraAtencao({
      now,
      away: true,
      meds: [{ state: "atrasado" }],
      bills: [{ paid: false, overdue: true, due: "2026-12-15" }],
      routines: [{ done: null, yesterday: true }],
      maint: [{ state: "vencida" }],
    });
    assert.equal(n, 2);
  });

  it("retorna 0 quando nada precisa de atenção", () => {
    assert.equal(agoraAtencao({ now }), 0);
  });
});

describe("frontend/src/medinfo-ui", () => {
  it("monta resumo do contexto e opções de perfil", () => {
    assert.equal(perfilOpts(false), PERFIL_PESSOA);
    assert.equal(perfilOpts(true), PERFIL_PET);
    assert.equal(
      medContextSummary({ perfil: "cachorro", pet: true, dose: "1 comprimido", horarios: ["08:00", "20:00"] }),
      "Para cachorro · 1 comprimido · 2x por dia (08:00, 20:00)",
    );
    assert.equal(medContextSummary({ pet: true, frequencia: "Todo dia" }), "Para pet · Todo dia");
  });

  it("executa busca, salvamento, remoção, erros e renderização completa no MedInfoMixin", async () => {
    const calls = [];
    let failFetch = false;
    let failSave = false;
    let failDelete = false;
    const INFO_WARN = {
      resumo: "Controla convulsões.",
      como_tomar: ["No mesmo horário"],
      efeitos_colaterais: ["Sonolência"],
      cuidados: ["Não suspender de repente"],
      interacoes: ["Álcool"],
      confere: false,
      aviso_dose: "Confira a dose com o veterinário.",
      em: "2026-12-16T10:00:00Z",
    };
    class Base {
      constructor() {
        this._medInfo = {};
        this._medBusy = false;
        this._medErr = "";
        this._now = Date.parse("2026-12-16T12:00:00Z");
        this._sheet = "form";
        this._aiFlag = true;
        this._people = [{ name: "Ana", pet: false, perfil: null }, { name: "Rex", pet: true, perfil: "cachorro" }];
        this._manual = {};
        this._form = { kind: "remedio", mode: "add", title: "Dipirona", who: "Ana", dose: "1 cp", times: ["08:00", "20:00"], freq: "diario", perfil: "mulher", notes: "", medInfo: null };
        this.api = {
          async medInfoFetch(p) {
            calls.push(["fetch", p]);
            if (failFetch) throw new Error("sem rede");
            return { key: medInfoKey(p.nome, p.quem), info: { ...INFO_WARN, perfil: p.perfil || "" } };
          },
          async medInfoSave(p) {
            calls.push(["save", p]);
            if (failSave) throw new Error("erro salvar");
            return { key: medInfoKey(p.nome, p.quem), info: p.info };
          },
          async medInfoDelete(p) {
            calls.push(["delete", p]);
            if (failDelete) throw new Error("erro apagar");
            return { ok: true };
          },
        };
      }
      _ix() { return { people: this._people, catalog: [{ kind: "remedio", summary: "Dipirona", who: "Ana", time: "08:00" }, { kind: "remedio", summary: "Dipirona", who: "Ana", time: "20:00" }] }; }
      _app(k) { return k === "people" ? this._manual : {}; }
      _aiOn() { return this._aiFlag; }
      _setForm(ch) { this._form = { ...this._form, ...ch }; }
      async _saveAppPrefs(ch) {
        calls.push(["prefs", ch]);
        if (ch.people) this._manual = ch.people;
      }
      _showToast(m) { calls.push(["toast", m]); }
      _haptic() {}
      _recusar(c) { calls.push(["recusar", c]); }
      requestUpdate() {}
    }
    const M = MedInfoMixin(Base);
    const app = new M();

    // _personMeta e _savePersonPerfil (sem who, igual, limpar, mudar)
    assert.deepEqual(app._personMeta(""), { pet: false, perfil: "" });
    assert.deepEqual(app._personMeta("Rex"), { pet: true, perfil: "cachorro" });
    await app._savePersonPerfil("", "mulher");
    await app._savePersonPerfil("Ana", "");
    await app._savePersonPerfil("Ana", "mulher");
    await app._savePersonPerfil("Ana", "mulher"); // igual: não grava de novo
    await app._savePersonPerfil("Ana", ""); // limpa perfil

    // formulário: sem nome recusa; sem chips de perfil nem linha repetitiva; busca ok; erro; salvar falha silenciosamente
    app._form.title = "  ";
    assert.doesNotMatch(text(app._renderMedInfoForm(app._form)), /Perfil de quem toma|1x por dia/);
    await app._fetchMedInfoForForm();
    assert.ok(calls.some(([k, v]) => k === "recusar" && v === "title"));

    app._form = { ...app._form, title: "Dipirona", freq: "intervalo", interval: 3, perfil: "mulher" };
    await click(app._renderMedInfoForm(app._form), "Buscar com a IA");
    assert.equal(app._form.medInfo.resumo, "Controla convulsões.");
    assert.equal(calls.filter(([k]) => k === "fetch").at(-1)[1].frequencia, "A cada 3 dias");
    // 1.219.0: na unidade escolhida (o Outro da frequência)
    app._form = { ...app._form, interval: "1", intervalU: "meses" };
    await app._fetchMedInfoForForm();
    assert.equal(calls.filter(([k]) => k === "fetch").at(-1)[1].frequencia, "A cada 1 mês");

    // renderização com resultado (alerta confere=false, Atualizar e Apagar)
    const vFormRes = app._renderMedInfoForm(app._form);
    assert.match(text(vFormRes), /Confira a dose com o veterinário/);
    assert.match(text(vFormRes), /Como tomar/);
    assert.match(text(vFormRes), /Efeitos colaterais/);
    assert.match(text(vFormRes), /Cuidados/);
    assert.match(text(vFormRes), /Não misturar com/);
    await app._saveMedInfoFromForm(app._form);
    assert.ok(calls.some(([k]) => k === "save"));
    assert.equal(app._medInfoOf("Dipirona", "Ana").resumo, "Controla convulsões.");

    // modo edit: busca já salva no _medInfo; apagar no form chama delete
    app._form.mode = "edit";
    await click(app._renderMedInfoForm(app._form), "Atualizar com a IA");
    click(app._renderMedInfoForm(app._form), "Apagar informações médicas");
    assert.equal(app._form.medInfo, null);

    // _saveMedInfoFromForm: não-remedio ignorado; erro no save não quebra
    await app._saveMedInfoFromForm({ kind: "rotina" });
    failSave = true;
    await app._saveMedInfoFromForm({ kind: "remedio", title: "Dipirona", who: "Ana", perfil: "mulher", medInfo: INFO_WARN });
    failSave = false;

    // erro no fetch do form e no delete
    failFetch = true;
    await app._fetchMedInfoForForm();
    assert.equal(app._form.medErr, "sem rede");
    assert.match(text(app._renderMedInfoForm(app._form)), /sem rede/);
    failDelete = true;
    await app._deleteMedInfo("Dipirona", "Ana");
    assert.ok(calls.some(([k, m]) => k === "toast" && /Não consegui apagar/.test(m)));
    failDelete = false;
    failFetch = false;

    // ficha do evento: somente leitura (sem info não mostra nada; com info exibe só o conteúdo sem Buscar/Apagar/Perfil)
    app._medInfo = {};
    app._form = { ev: null };
    const evPet = { summary: "Fenobarbital", kind: { kind: "remedio", who: "Rex", dose: "1 cp", notes: "com comida" }, rrule: "FREQ=DAILY", start: new Date(2026, 11, 16, 8, 0), allDay: false };
    assert.deepEqual(app._medHorariosDe(evPet), ["08:00"]);
    assert.equal(render(app._renderMedInfoSection(evPet)).html, "");
    await app._fetchMedInfoForEvent(evPet);
    assert.equal(app._medInfoOf("Fenobarbital", "Rex").resumo, "Controla convulsões.");
    const vEvFull = app._renderMedInfoSection(evPet);
    assert.match(text(vEvFull), /Como dar/);
    assert.match(text(vEvFull), /veterinário/);
    assert.doesNotMatch(text(vEvFull), /Buscar com a IA|Atualizar com a IA|Perfil de quem toma/);
    await app._deleteMedInfo("Fenobarbital", "Rex");
    assert.equal(app._medInfoOf("Fenobarbital", "Rex"), null);

    // IA desligada sem info salva -> não renderiza
    const evAnon = { summary: "Vitamina", kind: { kind: "remedio", who: "", dose: "" }, start: new Date(2026, 11, 16, 8, 0), allDay: true };
    app._aiFlag = false;
    assert.equal(render(app._renderMedInfoSection(evAnon)).html, "");
    assert.equal(render(app._renderMedInfoForm({ kind: "remedio", title: "X", medInfo: null })).html, "");
  });
});

describe("frontend/src/medinfo-ui: os casos de borda", () => {
  it("sem os dados de sempre: sem kind, sem pessoa, sem horários, sem o mapa, erros sem mensagem e fora da janela", async () => {
    const calls = [];
    let falha = null;
    class Base {
      constructor() {
        this._sheet = "outra";
        this._form = null;
        this.api = {
          async medInfoFetch(p) {
            calls.push(["fetch", p]);
            if (falha) throw falha;
            return { key: medInfoKey(p.nome, p.quem), info: { resumo: "Ajuda no sono.", perfil: p.perfil || "" } };
          },
          async medInfoSave(p) { calls.push(["save", p]); return { key: medInfoKey(p.nome, p.quem), info: p.info }; },
          async medInfoDelete() { return { ok: true }; },
        };
      }
      _ix() { return { catalog: [{ kind: "remedio", summary: "Melatonina", time: "22:00" }, { kind: "remedio", summary: "Melatonina", time: "tarde" }] }; }
      _app() { return null; }
      _setForm(ch) { this._form = { ...this._form, ...ch }; }
      async _saveAppPrefs(ch) { calls.push(["prefs", ch]); throw new Error("sem gravar"); }
      _showToast(m) { calls.push(["toast", m]); }
      _haptic() {}
      _recusar(c) { calls.push(["recusar", c]); }
      requestUpdate() {}
    }
    const app = new (MedInfoMixin(Base))();
    // sem o mapa ainda; com quem toma, cai no salvo sem pessoa
    assert.equal(app._medInfoOf("Melatonina", "Beto"), null);
    app._medInfo = { [medInfoKey("Melatonina", "")]: { resumo: "Geral" } };
    assert.equal(app._medInfoOf("Melatonina", "Beto").resumo, "Geral", "a de todos, quando não há a da pessoa");
    app._medInfo = undefined;
    // sem pessoas no índice nem em Família
    assert.deepEqual(app._personMeta("Beto"), { pet: false, perfil: "" });
    // sem kind e o dia todo: só os horários válidos do catálogo
    assert.deepEqual(app._medHorariosDe({ summary: "Melatonina", allDay: true }), ["22:00"]);
    // o perfil novo de quem não está em Família (a gravação que falha não quebra)
    await assert.rejects(app._savePersonPerfil("Beto", "homem"), /sem gravar/);
    assert.deepEqual(calls.at(-1), ["prefs", { people: { Beto: { perfil: "homem" } } }]);

    // a ficha: sem kind, o perfil escolhido no formulário (um pet), sem dose, repetição nem notas
    app._form = { medPerfil: "gato" };
    await app._fetchMedInfoForEvent({ summary: "Melatonina", allDay: true });
    const pedido = calls.find(([k]) => k === "fetch")[1];
    assert.deepEqual([pedido.quem, pedido.dose, pedido.frequencia, pedido.perfil, pedido.pet, pedido.observacoes], ["", "", "", "gato", true, ""]);
    assert.equal(app._medInfoOf("Melatonina").resumo, "Ajuda no sono.");
    // o perfil novo de quem toma vai para Família (e a falha fica quieta)
    app._form = { medPerfil: "cachorro" };
    await app._fetchMedInfoForEvent({ summary: "Melatonina", kind: { who: "Rex" }, start: new Date(2026, 11, 16, 9, 30), allDay: false });
    await new Promise((r) => setTimeout(r, 0));
    assert.ok(calls.some(([k, v]) => k === "prefs" && v.people && v.people.Rex), "o perfil do Rex");
    // erro sem mensagem: a frase de sempre
    falha = new Error("");
    await app._fetchMedInfoForEvent({ summary: "Melatonina", kind: { who: "" } });
    assert.equal(app._medErr, "Não consegui buscar as informações.");

    // apagar sem o mapa
    app._medInfo = undefined;
    await app._deleteMedInfo("Melatonina");
    assert.deepEqual(app._medInfo, {});

    // o formulário: sem formulário, nada; fora da janela do formulário, a resposta não muda o formulário
    app._form = null;
    await app._fetchMedInfoForForm();
    falha = null;
    app._form = { title: "Melatonina", freq: "intervalo", times: "22:00", mode: "edit" };
    app._medInfo = undefined;
    await app._fetchMedInfoForForm();
    const p2 = calls.filter(([k]) => k === "fetch").at(-1)[1];
    assert.deepEqual([p2.frequencia, p2.quem, p2.dose, p2.horarios, p2.observacoes, p2.salvar], ["A cada 2 dias", "", "", [], "", true]);
    assert.equal(app._form.medInfo, undefined, "outra janela: o formulário fica como estava");
    assert.equal(app._medInfoOf("Melatonina").resumo, "Ajuda no sono.", "na edição, já salva");
    app._form = { title: "Melatonina", freq: "outra" };
    falha = new Error("");
    await app._fetchMedInfoForForm();
    assert.equal(calls.filter(([k]) => k === "fetch").at(-1)[1].frequencia, "");
    assert.equal(calls.at(-1)[1], "Não consegui buscar as informações.");
    falha = null;

    // salvar do formulário: sem formulário; sem nome e sem quem toma; o perfil da própria informação
    await app._saveMedInfoFromForm(null);
    await app._saveMedInfoFromForm({ kind: "remedio", medInfo: { resumo: "x" } });
    app._medInfo = undefined;
    await app._saveMedInfoFromForm({ kind: "remedio", title: "Melatonina", medInfo: { resumo: "x", perfil: "gato" } });
    assert.equal(calls.filter(([k]) => k === "save").at(-1)[1].info.perfil, "gato");
    await app._saveMedInfoFromForm({ kind: "remedio", title: "Melatonina", medInfo: { resumo: "x" } });
    assert.equal(calls.filter(([k]) => k === "save").at(-1)[1].info.perfil, "");
    await app._saveMedInfoFromForm({ kind: "remedio", title: "Melatonina", who: "Rex", perfil: "cachorro" });

    // os perfis: sem quem toma, todos; com, só os de pessoa ou de pet; o toque escolhe e o toque de novo tira
    const picks = [];
    const todos = app._renderPerfilChips("", { onPick: (k) => picks.push(k) });
    assert.match(text(todos), /Mulher.*Cachorro/s);
    assert.doesNotMatch(text(app._renderPerfilChips("gato", { who: "Mia", pet: true, onPick: (k) => picks.push(k) })), /Mulher/);
    click(app._renderPerfilChips("gato", { who: "Mia", pet: true, onPick: (k) => picks.push(k) }), "Gato");
    click(app._renderPerfilChips("gato", { who: "Mia", pet: true, onPick: (k) => picks.push(k) }), "Cachorro");
    assert.deepEqual(picks, ["", "cachorro"]);

    // o corpo: data que não é data, listas vazias, sem o aviso de dose
    const corpo = text(app._renderMedInfoBody({ resumo: "Ajuda no sono.", em: "ontem", como_tomar: [], confere: true, aviso_dose: "x" }, {}));
    assert.match(corpo, /Gerado pela IA\. Não substitui o médico/);
    assert.doesNotMatch(corpo, /Como tomar|Confira/);
    // a ficha: o perfil da própria informação vale mais que o de Família
    app._medInfo = { [medInfoKey("Melatonina", "")]: { resumo: "Ajuda no sono.", perfil: "gato" } };
    assert.match(text(app._renderMedInfoSection({ summary: "Melatonina" })), /veterinário/);
    app._medInfo = { [medInfoKey("Melatonina", "")]: { resumo: "Ajuda no sono." } };
    assert.match(text(app._renderMedInfoSection({ summary: "Melatonina" })), /médico/);
  });
});

describe("Ferramentas do CorrerIA: informacoes_medicas, resumo e cadastros", () => {
  it("expõe informações médicas salvas com filtro por remédio/quem e enriquece resumo e cadastros", async () => {
    const { Ferramentas, FERRAMENTAS } = await import("../cronologia/rootfs/app/lib/ferramentas.js");
    assert.ok(FERRAMENTAS.some((f) => f.nome === "informacoes_medicas" && !f.grava));
    const dir = tmp();
    const store = new Store(path.join(dir, "cronologia.json"), silent);
    try {
      const now = new Date("2026-12-17T10:00:00-03:00");
      const home = {
        index: {
          meds: [
            { key: "calendar.saude|u1|20261217T080000", summary: "Fenobarbital", time: "08:00", dose: "1 cp", who: "Rex", state: "atrasado", late_min: 120 },
            { key: "calendar.saude|u2|20261217T090000", summary: "Vitamina D", time: "09:00", dose: "1 gota", who: "Ana", state: "tomado" },
          ],
          routines: [], bills: [], maint: [],
          catalog: [
            { key: "calendar.saude|u1", kind: "remedio", summary: "Fenobarbital", time: "08:00", dose: "1 cp", who: "Rex", rrule: "FREQ=DAILY", next: "2026-12-17", cal: "calendar.saude" },
          ],
          people: [{ name: "Ana", pet: false }, { name: "Rex", pet: true }],
          checks: {},
          esquecidas: { puladas: [], esquecidas: [] },
        },
        calendars: [{ id: "calendar.saude", name: "Saúde", canCreate: true, canUpdate: true, canDelete: true }],
        rawEvents: async () => [],
        participant: () => null,
        rebuild: () => home.index,
        scoreIndex: () => ({ current: { label: "", start: "2026-12-01", end: "2026-12-31" }, next: {}, rows: [], leader: null, log_count: 0 }),
      };
      const ferr = new Ferramentas({
        store,
        home,
        log: silent,
        calStates: () => new Map([["calendar.saude", { entity_id: "calendar.saude", state: "off", attributes: { friendly_name: "Saúde", supported_features: 7 } }]]),
        ha: { callService: async () => ({}), rest: async () => [] },
      });

      // Sem informações salvas ainda
      const vazio = await ferr.chamar("informacoes_medicas", {}, {}, now);
      assert.match(vazio.texto, /Nenhuma informação médica salva/);

      // Salva informações médicas de 2 remédios
      store.setMedInfo(medKey("Fenobarbital", "Rex"), {
        nome: "Fenobarbital",
        quem: "Rex",
        perfil: "cachorro",
        resumo: "Anticonvulsivante de uso contínuo.",
        como_tomar: ["Dar no mesmo horário"],
        efeitos_colaterais: ["Sonolência"],
        cuidados: ["Acompanhamento veterinário"],
        interacoes: ["Álcool"],
        confere: false,
        aviso_dose: "Dose acima do habitual; confirme com o veterinário.",
        em: "2026-12-17T10:00:00Z",
      });
      store.setMedInfo(medKey("Dipirona", "Ana"), {
        nome: "Dipirona",
        quem: "Ana",
        perfil: "mulher",
        resumo: "Analgésico e antitérmico.",
        efeitos_colaterais: ["Queda de pressão"],
        confere: true,
        em: "2026-12-17T10:00:00Z",
      });

      // Lista todos
      const todos = JSON.parse((await ferr.chamar("informacoes_medicas", {}, {}, now)).texto);
      assert.equal(todos.remedios.length, 2);
      assert.match(todos.nota, /médico ou veterinário/);

      // Filtra por remédio
      const feno = JSON.parse((await ferr.chamar("informacoes_medicas", { remedio: "fenobarb" }, {}, now)).texto);
      assert.equal(feno.remedios.length, 1);
      assert.equal(feno.remedios[0].quem, "Rex");
      assert.equal(feno.remedios[0].perfil, "cachorro");
      assert.equal(feno.remedios[0].confere, false);
      assert.match(feno.remedios[0].aviso_dose, /veterinário/);

      // Filtra por pessoa
      const ana = JSON.parse((await ferr.chamar("informacoes_medicas", { quem: "ana" }, {}, now)).texto);
      assert.equal(ana.remedios.length, 1);
      assert.equal(ana.remedios[0].remedio, "Dipirona");

      // Filtro sem resultado lista os disponíveis
      const nada = await ferr.chamar("informacoes_medicas", { remedio: "Ibuprofeno" }, {}, now);
      assert.match(nada.texto, /Nenhuma informação médica encontrada/);
      assert.match(nada.texto, /Fenobarbital \(Rex\)/);

      // Resumo e cadastros enriquecidos
      const res = JSON.parse((await ferr.chamar("resumo", {}, {}, now)).texto);
      const mFeno = res.remedios_hoje.find((m) => m.nome === "Fenobarbital");
      const mVit = res.remedios_hoje.find((m) => m.nome === "Vitamina D");
      assert.equal(mFeno.tem_info_medica, true);
      assert.match(mFeno.aviso_dose, /veterinário/);
      assert.equal(mVit.tem_info_medica, undefined);

      const cad = JSON.parse((await ferr.chamar("cadastros", {}, {}, now)).texto);
      const cFeno = cad.cadastrados.find((c) => c.nome === "Fenobarbital");
      assert.equal(cFeno.info_medica, "Anticonvulsivante de uso contínuo.");
      assert.match(cFeno.aviso_dose, /veterinário/);
    } finally {
      if (typeof store.flush === "function") store.flush();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
