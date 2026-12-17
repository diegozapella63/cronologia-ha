// 1.205.0: Tela cheia — quadro Próximo voo (cartão de embarque do CorrerIA 1.144.0).
import "./_lit.mjs";
import { text, render } from "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanQuadro, PainelMixin, VIS_TIPOS, CARTAO_IC } from "../frontend/src/painel.js";

describe("Tela cheia: quadro Próximo voo (vis: voo)", () => {
  it("aceita vis voo, ic voo e limpa os campos do cartão de embarque", () => {
    assert.ok(VIS_TIPOS.includes("voo"));
    assert.equal(CARTAO_IC.voo, "plane");
    const q = cleanQuadro({
      titulo: "Próximo voo",
      estilo: "proprio",
      vis: "voo",
      ic: "voo",
      n: 1,
      de: 1,
      linhas: [
        {
          nome: "LA3021 · Ida",
          valor: "Em 3h 20min · JOI → GRU",
          tom: "hoje",
          voo: {
            codigo: "LA3021",
            nota: "Ida",
            origem: "JOI",
            origem_nome: "Joinville",
            destino: "GRU",
            destino_nome: "São Paulo",
            falta: "Em 3h 20min",
            data: "20/12",
            hora: "14:30",
            chegada: "15:45",
            terminal: "1",
            portao: "A4",
            situacao: "Programado",
            atraso: 0,
          },
        },
        {
          nome: "LA3022 · Volta",
          valor: "Faltam 6 dias",
          voo: { codigo: "LA3022", nota: "Volta", falta: "Faltam 6 dias", data: "26/12", situacao: "Programado" },
        },
      ],
    });
    assert.equal(q.vis, "voo");
    assert.equal(q.linhas[0].voo.codigo, "LA3021");
    assert.equal(q.linhas[0].voo.destino_nome, "São Paulo");
    assert.equal(q.linhas[0].voo.portao, "A4");

    const P = PainelMixin(class {});
    const p = new P();
    const t = text(p._pnProprio(q));
    assert.match(t, /LA3021/);
    assert.match(t, /Em 3h 20min/);
    assert.match(t, /JOI/);
    assert.match(t, /GRU/);
    assert.match(t, /São Paulo/);
    assert.match(t, /Portão A4/);
    assert.match(t, /LA3022 · Volta/);

    // voo sem rota ainda (aguardando AirLabs) + vazio + atrasado
    const qAguarda = cleanQuadro({
      titulo: "Próximo voo",
      estilo: "proprio",
      vis: "voo",
      linhas: [{ nome: "LA3022", valor: "Faltam 6 dias", tom: "atrasado", voo: { codigo: "LA3022", falta: "Atrasado 20 min", data: "26/12", situacao: "Atrasado 20 min", atraso: 20 } }],
    });
    assert.match(text(p._pnProprio(qAguarda)), /dados ao vivo 24h antes pela AirLabs/);

    const qVazio = cleanQuadro({
      titulo: "Próximo voo",
      estilo: "proprio",
      vis: "voo",
      linhas: [{ nome: "", valor: "Nenhum voo acompanhado", destaque: true }],
    });
    assert.match(render(p._pnProprio(qVazio)).html, /Nenhum voo acompanhado/);
  });
});
