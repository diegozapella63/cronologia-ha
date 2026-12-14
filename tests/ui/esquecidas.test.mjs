// 1.191.0 (o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e outro card no final das rotinas
// menos realizadas, exemplo, eu posso ter uma rotina a cada 30 dias, mas se estou pulando ela faz 4 meses, eu não fiz nada
// nela. Pensa em algo»): os cartões Mais puladas e Esquecidas no fim de Mais › Rotinas, com Fazer hoje e Mudar a
// frequência em cada linha. Rotinas e pessoas inventadas.
import "../_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { text, render, controls, fakeApi } from "../_lit.mjs";
import { App, CASA, LEITURA, tick } from "./_h_models.mjs";

const ler = (f) => readFileSync(new URL(`../../frontend/src/${f}`, import.meta.url), "utf8").replace(/\s+/g, " ");
// NOW do _h_models: 18/11/2026, 10:00
const rot = (summary, over = {}) => ({ key: `calendar.casa|u-${summary}|2026-11-22`, cal: "calendar.casa", uid: `u-${summary}`, rid: null, kind: "rotina", summary, who: "Ana", dose: "", location: "", rooms: [], equips: [], room: "", equip: "", next: "2026-11-22", late: false, rrule: null, after: { n: 30, unit: "dias" }, every: null, time: "", start: "2026-11-22", end: "2026-11-23", description: "#rotina\nQuem faz: Ana", period: "", points: 0, ...over });
const esq = (nome, over = {}) => ({ cal: "calendar.casa", uid: `u-${nome}`, nome, quem: "Ana", freq: "A cada 30 dias", a_cada: 30, feita: "2026-07-18", nunca: false, sem_registro: false, desde: "2026-07-18", dias: 123, razao: 4.1, feitas: 0, esperadas: 3, puladas: 3, ...over });
const CATALOG = [
  rot("Regar plantas", { rrule: "FREQ=WEEKLY", rid: "20261122", after: null }),
  rot("Limpar filtro", { next: "2026-10-01", late: true, start: "2026-10-01", end: "2026-10-02" }),
  rot("Varrer", { next: "2026-11-18", start: "2026-11-18", end: "2026-11-19" }),
  rot("Podar", { cal: "calendar.feriados" }),
];
const LISTAS = {
  // 1.191.1: com a taxa (puladas ÷ puladas + feitas), a maior primeiro
  puladas: [esq("Regar plantas", { freq: "Toda semana", feita: "2026-11-08", dias: 10, razao: 1.4, puladas: 9, vezes: 10, taxa: 90 }), esq("Varrer", { feita: "2026-11-15", dias: 3, razao: 0.1, puladas: 4, vezes: 5, taxa: 80 })],
  esquecidas: [esq("Limpar filtro", { feitas: 1 }), esq("Podar", { cal: "calendar.feriados", feita: null, nunca: true, dias: 70, razao: 2.3 }), esq("Sumida")],
};
const app = (over = {}) => new App({ cals: [CASA, LEITURA], home: { catalog: CATALOG, esquecidas: LISTAS }, ...over });
const botoes = (view, nome) => controls(view).filter((c) => c.text === nome);

describe("1.191.0: Mais puladas e Esquecidas, no fim de Mais › Rotinas", () => {
  it("os dois cartões depois das seções, cada linha com o que diz e as ações", () => {
    const t = text(app()._renderCatalog());
    assert.ok(t.indexOf("Mais puladas") > t.indexOf("Contas a pagar"), "no fim");
    assert.match(t, /Mais puladas 2 Regar plantas pulada 9 de 10 vezes \(90%\) em 90 dias · feita há 10 dias Fazer hoje Mudar a frequência Varrer pulada 4 de 5 vezes \(80%\) em 90 dias · feita há 3 dias Mudar a frequência Esquecidas 2/);
    assert.match(t, /Esquecidas 2 Limpar filtro A cada 30 dias · feita há 4 meses 1\/3 Fazer hoje Mudar a frequência Podar A cada 30 dias · nunca feita 0\/3$/, "a do calendário que só lê, sem ações");
    assert.doesNotMatch(t, /Sumida/, "a que não está em Mais › Rotinas fica de fora");
    const h = render(app()._renderEsquecidas()).html;
    assert.match(h, /<span class="late">feita há 4 meses<\/span>/, "o atraso em vermelho");
    assert.match(h, /aria-label="Feita 1 de 3 vezes em 90 dias"/);
    assert.match(h, /class="panel cat-sec esq-card" id="cat-puladas"/, "o Abrir tudo (.panel.cat-sec > .fold-head) e o fechar de cada uma");
    assert.match(h, /id="cat-esquecidas"/);
    assert.match(h, /class="esq-grade"/, "1.191.1: as duas, uma embaixo da outra (no computador também)");
    assert.match(h, /class="esq-acoes two"/);
    assert.match(h, /class="esq-acoes "/, "a de hoje, só o Mudar a frequência");
  });

  it("Fazer hoje (só esta vez, na que a agenda repete), Mudar a frequência (o Editar) e o toque na linha (a ficha)", async () => {
    const api = fakeApi({ toTomorrow: { moved: true, next: "2026-11-18" } });
    const a = app({ api });
    const v = a._renderEsquecidas();
    botoes(v, "Fazer hoje")[0].on.click();
    await tick();
    assert.deepEqual(api.calls.at(-1), ["toTomorrow", "calendar.casa", "u-Regar plantas", true, "20261122"]);
    botoes(v, "Fazer hoje")[1].on.click();
    await tick();
    assert.deepEqual(api.calls.at(-1), ["toTomorrow", "calendar.casa", "u-Limpar filtro", true]);
    assert.match(a.toasts.at(-1), /Limpar filtro: fica para hoje/);
    botoes(v, "Mudar a frequência")[2].on.click();
    const [tipo, o] = a.opened.at(-1);
    assert.equal(tipo, "evento");
    assert.equal(o.ev.uid, "u-Limpar filtro");
    controls(v).find((c) => /^Varrer /.test(c.text)).on.click();
    assert.equal(a.opened.at(-1).uid, "u-Varrer");
  });

  it("só com alguma; o Procurar vale aqui; no Selecionar, não; nas férias, sem o Fazer hoje; a série com outra vez hoje, também sem", () => {
    assert.doesNotMatch(text(new App({ home: { catalog: CATALOG } })._renderCatalog()), /Mais puladas|Esquecidas/);
    assert.doesNotMatch(text(app({ home: { catalog: CATALOG, esquecidas: { puladas: [], esquecidas: [esq("Sumida")] } } })._renderCatalog()), /Esquecidas/);
    const a = app();
    a._catQ = "filtro";
    const t = text(a._renderCatalog());
    assert.doesNotMatch(t, /Mais puladas/);
    assert.match(t, /Esquecidas 1 Limpar filtro/);
    assert.match(render(a._renderCatalog()).html, /class="esq-grade">\s*<div class="panel cat-sec esq-card" id="cat-esquecidas"/, "uma só: a largura toda, como as duas");
    // 1.191.1: o Procurar acha como nas seções de cima, também por quem faz (antes, só pelo nome)
    const ana = app();
    ana._catQ = "ANA";
    assert.match(text(ana._renderCatalog()), /Mais puladas 2 Regar plantas .* Esquecidas 2 Limpar filtro/);
    ana._catQ = "Beto";
    assert.doesNotMatch(text(ana._renderCatalog()), /Mais puladas|Esquecidas/);
    const s = app();
    s._cselStart();
    assert.doesNotMatch(text(s._renderCatalog()), /Mais puladas|Esquecidas/);
    assert.equal(botoes(app({ away: { from: "2026-11-10", to: "2026-11-30" } })._renderEsquecidas(), "Fazer hoje").length, 0);
    const dupla = app();
    dupla._store = { query: () => [{ cal: "calendar.casa", uid: "u-Regar plantas", rid: "20261118", start: new Date(2026, 10, 18) }] };
    assert.equal(botoes(dupla._renderEsquecidas(), "Fazer hoje").length, 1, "só a do Limpar filtro");
    const semRid = app({ home: { catalog: [rot("Regar plantas", { rrule: "FREQ=WEEKLY", after: null })], esquecidas: { puladas: [LISTAS.puladas[0]], esquecidas: [] } } });
    assert.equal(botoes(semRid._renderEsquecidas(), "Fazer hoje").length, 0);
  });

  it("1.191.1 (o dono: «deixar uma linha para cada card e deixar em 2 colunas»): no computador, cada uma na largura toda e as rotinas em duas colunas, com a linha em pé; a linha e os botões do mesmo tamanho", () => {
    const c = ler("cal-styles.js");
    const media = c.slice(c.indexOf("1.191.1 (o dono, com o print do computador"));
    assert.match(media, /^1\.191\.1[^*]*\*\/ \.panel\.cat-sec\.esq-card > \.esq-linha \{ grid-column: auto; min-width: 0; \} \.panel\.cat-sec\.esq-card > \.esq-linha:nth-child\(odd of \.esq-linha\) \{ padding-right: 12px; box-shadow: inset -1px 0 0 var\(--rv-line\); \} \.panel\.cat-sec\.esq-card > \.esq-linha:nth-child\(even of \.esq-linha\) \{ padding-left: 12px; \} \.panel\.cat-sec\.esq-card > \.esq-linha:nth-child\(2 of \.esq-linha\) \{ border-top: 0; \}/);
    assert.match(c, /@media \(min-width: 1000px\) \{ \/\* 1\.191\.1 \(o dono, com o print do computador/, "só no computador; no celular, uma coluna");
    assert.doesNotMatch(c, /\.esq-grade \{|\.esq-grade\.solo/, "sem os dois lado a lado");
    assert.match(c, /\.esq-acoes\.two \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
    assert.match(c, /\.cat-sec \.chores-head \+ \.esq-linha \{ border-top: 0; \}/);
  });
});
