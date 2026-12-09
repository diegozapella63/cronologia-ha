// Where each screen lives (frontend/src/routes.js): Mais is a menu (Calendários, Rotinas, Recompensas, Avisos,
// Férias, Configurações with its four tabs and, last, Sobre), and the old addresses still land on the right screen.
import { hostOf } from "./_lit.mjs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MENU, CONFIG_TABS, viewOf, pathOf, canonPath, underMore, moreTitle, moreName, openTab } from "../frontend/src/routes.js";
import { ChatMixin } from "../frontend/src/chat-panel.js";

describe("routes: the menu of Mais", () => {
  it("Calendários, Rotinas, Pontos e deméritos (1.159.0; was Recompensas), Pessoas e férias (1.162.0; was Avisos and Férias), Configurações and, last, Sobre; each with an icon and a short line", () => {
    assert.deepEqual(
      MENU.map(([, , title]) => title),
      ["Calendários", "Rotinas", "Pontos e deméritos", "Pessoas e férias", "Gráficos", "Relatório", "Configurações", "Sobre"],
    );
    assert.deepEqual(
      MENU.map(([, path]) => path),
      ["/mais/calendarios", "/mais/rotinas", "/mais/recompensas", "/mais/avisos", "/graficos", "/relatorio", "/config", "/mais/sobre"],
    );
    for (const [, , title, ic, lead] of MENU) {
      assert.ok(ic, `${title}: icon`);
      assert.ok(lead.length <= 60 && lead.endsWith("."), `${title}: one short line (${lead})`);
    }
  });

  it("Configurações has the four tabs of every app of the family: Integrações, Dados, Aparência, Opções (1.64.0)", () => {
    assert.deepEqual(
      CONFIG_TABS.map(([, label]) => label),
      ["Integrações", "Dados", "Aparência", "Opções"],
    );
    assert.equal(viewOf("/config").tab, "integracoes", "it opens on Integrações");
  });

  it("each row opens its own screen, under Mais", () => {
    for (const [k, path, title] of MENU) {
      const v = viewOf(path);
      if (k === "graficos" || k === "relatorio") {
        assert.deepEqual(v, { name: k }, path);
        assert.equal(pathOf(v), path, path);
        continue;
      }
      assert.equal(v.name, "more", path);
      assert.equal(underMore(v), true, path);
      assert.equal(moreTitle(v), title, path);
      assert.equal(pathOf(v), path, path);
      if (k === "config") assert.deepEqual(v, { name: "more", tab: "integracoes", config: true });
      else assert.deepEqual(v, { name: "more", tab: k });
    }
  });
});

describe("routes: viewOf / pathOf", () => {
  it("the tabs of the bottom bar", () => {
    assert.deepEqual(viewOf(""), { name: "now" });
    assert.deepEqual(viewOf("/calendario"), { name: "calendar" });
    assert.deepEqual(viewOf("/calendario/"), { name: "calendar" });
    assert.deepEqual(viewOf("/recompensas"), { name: "rewards" });
    assert.deepEqual(viewOf("/rotinas"), { name: "routines" }, "Rotinas in the bar, with Recompensas off (1.56.0)");
    assert.equal(pathOf({ name: "routines" }), "/rotinas");
    assert.deepEqual(viewOf("/mais"), { name: "more", tab: "menu" });
    assert.equal(underMore(viewOf("/mais")), false, "the menu itself has no ‹ Mais");
    assert.equal(underMore(viewOf("/calendario")), false);
    assert.deepEqual(viewOf("/qualquer"), { name: "now" });
    assert.deepEqual(viewOf(null), { name: "now" });
  });

  it("the tabs of Configurações: /config is the first (Integrações), /config/<tab> the others", () => {
    assert.deepEqual(viewOf("/config"), { name: "more", tab: "integracoes", config: true });
    for (const [k] of CONFIG_TABS) {
      const v = viewOf(`/config/${k}`);
      assert.deepEqual(v, { name: "more", tab: k, config: true });
      assert.equal(moreTitle(v), "Configurações");
      assert.equal(pathOf(v), k === "integracoes" ? "/config" : `/config/${k}`);
    }
    assert.deepEqual(viewOf("/config/xyz"), { name: "more", tab: "integracoes", config: true }, "an unknown tab: the first one");
  });

  it("pathOf of the other screens", () => {
    assert.equal(pathOf({ name: "now" }), "");
    assert.equal(pathOf({ name: "calendar" }), "/calendario");
    assert.equal(pathOf({ name: "rewards" }), "/recompensas");
    assert.equal(pathOf({ name: "more", tab: "menu" }), "/mais");
  });
});

describe("routes: old addresses land on the new place", () => {
  it("/mais/<tab> of the settings goes to Configurações", () => {
    assert.equal(canonPath("/mais/integracoes"), "/config");
    assert.equal(canonPath("/mais/dados"), "/config/dados");
    assert.equal(canonPath("/mais/aparencia"), "/config/aparencia");
    assert.equal(canonPath("/mais/opcoes"), "/config/opcoes");
    assert.equal(canonPath("/mais/placar"), "/mais/recompensas", "Placar (a row up to 1.44, then a tab of Configurações) is Mais › Recompensas");
    assert.equal(canonPath("/config/placar"), "/mais/recompensas", "the tab Recompensas of Configurações (1.45 to 1.63) is a row of Mais (1.64.0)");
    assert.equal(canonPath("/config/integracoes"), "/config");
  });

  it("/mais/<tab> of the functions stays, /agendas goes to Calendários, an unknown one to the menu", () => {
    for (const k of ["calendarios", "rotinas", "recompensas", "avisos", "sobre"]) assert.equal(canonPath(`/mais/${k}`), `/mais/${k}`);
    assert.equal(canonPath("/mais/ferias"), "/mais/avisos", "1.162.0: Férias is in Pessoas e férias");
    assert.equal(canonPath("/agendas"), "/mais/calendarios");
    assert.equal(canonPath("/mais/xyz"), "/mais");
    assert.equal(canonPath("/mais/"), "/mais");
    assert.equal(canonPath("/recompensas/"), "/recompensas");
    assert.equal(canonPath("/nada"), "");
  });
});

describe("routes: the screen in words (Conversa)", () => {
  it("moreName says the path, with Configurações in it", () => {
    assert.equal(moreName(viewOf("/mais")), "Mais (o menu)");
    assert.equal(moreName(viewOf("/mais/calendarios")), "Mais › Calendários");
    assert.equal(moreName(viewOf("/mais/ferias")), "Mais › Pessoas e férias", "1.162.0: one screen");
    assert.equal(moreName(viewOf("/mais/sobre")), "Mais › Sobre");
    assert.equal(moreName(viewOf("/config/placar")), "Mais › Pontos e deméritos", "the settings of the placar: Mais › Pontos e deméritos (1.64.0; the name since 1.159.0)");
    assert.equal(moreName(viewOf("/config")), "Mais › Configurações › Integrações");
    assert.equal(moreName(viewOf("/mais/dados")), "Mais › Configurações › Dados");
  });

  it("the Conversa tells the AI where the person is", () => {
    class Chat extends hostOf(ChatMixin) {
      _view() {
        return viewOf(this.path);
      }
    }
    const c = new Chat();
    c.path = "/config/opcoes";
    assert.equal(c._chatScreen(), "Mais › Configurações › Opções");
    c.path = "/mais/rotinas";
    assert.equal(c._chatScreen(), "Mais › Rotinas");
    c.path = "/recompensas";
    assert.match(c._chatScreen(), /^Recompensas/);
  });
});

describe("1.109.1: the rest of the address the Home Assistant panel passes by message", async () => {
  const { watchHaPath, haLink } = await import("../frontend/src/routes.js");
  const fakeWin = () => {
    const parent = { posted: [], postMessage(m) { parent.posted.push(m); } };
    const w = { parent, on: null, addEventListener(_t, f) { w.on = f; }, removeEventListener() { w.on = null; } };
    return w;
  };
  it("each new rest once, only from the page around; stops when asked", () => {
    const w = fakeWin(), got = [];
    w.location = { origin: "http://ha.local" };
    const stop = watchHaPath((p) => got.push(p), w);
    assert.deepEqual(w.parent.posted, [{ type: "home-assistant/subscribe-properties" }]);
    const msg = (path, source = w.parent, origin = "http://ha.local") => w.on({ source, origin, data: { type: "home-assistant/properties", route: { path } } });
    msg("");
    msg("/mais/rotinas");
    msg("/mais/rotinas/");
    msg("/outra", {});
    msg("/ignorado", w.parent, "https://evil.example");
    w.on({ source: w.parent, data: { type: "other" } });
    assert.deepEqual(got, ["/mais/rotinas"]);
    stop();
    assert.equal(w.on, null);
    const alone = { addEventListener() { throw new Error("no"); } };
    alone.parent = alone;
    watchHaPath(() => {}, alone)();
  });
  it("haLink: Rotinas (also of one room), Calendário and Recompensas", () => {
    assert.deepEqual(haLink("/mais/rotinas"), { path: "/mais/rotinas", room: "" });
    assert.deepEqual(haLink("/mais/rotinas/comodo/Banheiro%20de%20visitas"), { path: "/mais/rotinas", room: "Banheiro de visitas" });
    assert.deepEqual(haLink("/mais/rotinas/comodo/100%"), { path: "/mais/rotinas", room: "100%" });
    assert.deepEqual(haLink("/calendario"), { path: "/calendario", room: "" });
    assert.equal(haLink("/config"), null);
  });
  it("?aba=rotinas&comodo=: the room, once, and the address cleaned", async () => {
    const { openTab, openRoom } = await import("../frontend/src/routes.js");
    const w = { location: { href: "https://casa.local/app/x_cronologia?aba=rotinas&comodo=Sala%20de%20estar" }, history: { state: null, replaceState(_s, _t, h) { w.location.href = h; } } };
    w.parent = w;
    assert.equal(openTab(w), "/mais/rotinas");
    assert.equal(w.location.href, "https://casa.local/app/x_cronologia");
    assert.equal(openRoom(), "Sala de estar");
    assert.equal(openRoom(), "");
  });
});

describe("openTab: a notification opens the app on Recompensas (?aba=recompensas)", () => {
  const win = (href, parent = null) => {
    const w = { location: { href }, history: { state: { x: 1 }, replaceState(st, _t, url) { w.location.href = url; w.replaced = [st, url]; } } };
    w.parent = parent || w;
    return w;
  };
  it("on the page of the Home Assistant around the app, and the address is cleaned", () => {
    const ha = win("https://casa.local:8123/app/abc_cronologia?aba=recompensas");
    const app = win("https://casa.local:8123/api/hassio_ingress/tok/", ha);
    assert.equal(openTab(app), "/recompensas");
    assert.equal(ha.location.href, "https://casa.local:8123/app/abc_cronologia");
    assert.deepEqual(ha.replaced[0], { x: 1 }, "the state of the HA page is kept");
    assert.equal(openTab(app), null, "once");
  });
  it("1.109.0: ?aba=rotinas opens Mais › Rotinas (the link of a round of the CorrerIA)", () => {
    const ha = win("https://casa.local:8123/app/abc_cronologia?aba=rotinas");
    assert.equal(openTab(win("https://casa.local:8123/api/hassio_ingress/tok/", ha)), "/mais/rotinas");
    assert.deepEqual(viewOf("/mais/rotinas"), { name: "more", tab: "rotinas" });
  });
  it("on the app's own address too; unknown tabs and other origins: nothing", () => {
    const own = win("http://127.0.0.1:8099/?aba=calendario&y=2");
    assert.equal(openTab(own), "/calendario");
    assert.equal(own.location.href, "http://127.0.0.1:8099/?y=2");
    assert.equal(openTab(win("http://127.0.0.1:8099/?aba=nada")), null);
    const blocked = { get location() { throw new Error("cross-origin"); } };
    assert.equal(openTab(win("http://127.0.0.1:8099/", blocked)), null);
    assert.equal(openTab(null), null);
  });
});
