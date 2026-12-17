# CronologIA 1.20.0: on the computer (1000 px or more), the sidebar takes the place of the bottom tabs.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, datetime
from playwright.async_api import async_playwright
from mais_lib import open_more
SP = _os.environ["E2E_TMP"]; REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/crdk-data"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share")
json.dump({"app": {"score": {"enabled": True, "participants": ["Davi", "Aurora"], "period": "semana"}}}, open(f"{data}/cronologia.json", "w"))
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", CRONOLOGIA_DEV_USER_ID="u-davi", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)
def stored(): return json.load(open(f"{data}/cronologia.json"))
async def wait_for(fn, label, tries=40):
    for _ in range(tries):
        try:
            if (await fn()) if asyncio.iscoroutinefunction(fn) else fn(): return check(True, label)
        except Exception: pass
        await asyncio.sleep(0.25)
    check(False, label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1200, "height": 800})
        pg.set_default_timeout(8000)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(1500)
        a = pg.locator("cronologia-app"); side = a.locator("aside.side")
        check(await side.is_visible() and not await a.locator("nav .tabs").is_visible(), "1200 px: sidebar, no bottom tabs")
        check([t.strip().split("\n")[0] for t in await side.locator(".side-link").all_inner_texts()] == ["Agora", "Calendário", "Rotinas", "Recompensas", "Gráficos", "Relatório", "Mais"], "the sections (no Buscar; Rotinas beside Recompensas)")
        cur = side.locator(".side-link[aria-current='page']")
        check((await cur.inner_text()).strip().split("\n")[0] == "Agora", "Agora is the current one")
        check(await cur.locator(".side-badge").is_visible(), "Agora shows red attention badge on the right")
        box = await side.bounding_box(); main = await a.locator("main").bounding_box()
        check(box["x"] == 0 and abs(box["width"] - 272) < 2 and main["x"] >= 271, f"sidebar on the left, the page beside it ({box['width']}, {main['x']})")
        check(not await a.locator(".brand-head .eyebrow .brand").is_visible(), "the page header leaves the name to the sidebar")
        # sections
        await side.locator(".side-link", has_text="Recompensas").click(); await pg.wait_for_timeout(600)
        check(await a.locator(".page.rewards").count() == 1 and "Recompensas" in await side.locator(".side-link[aria-current='page']").inner_text(), "Recompensas")
        # the small month: a tap opens the day in the Calendário
        target = (datetime.date.today().replace(day=1) + datetime.timedelta(days=40)).replace(day=12)
        await side.locator(".sm-head .icon-btn[aria-label='Próximo mês']").click(); await pg.wait_for_timeout(300)
        check(target.strftime("%m") and (await side.locator(".sm-head b").inner_text()).lower().startswith(["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][target.month - 1]), "the arrows move the small month")
        await side.locator(".sm-day:not(.out)", has_text="12").first.click(); await pg.wait_for_timeout(800)
        check(await a.locator(".cal-page").count() == 1, "a day opens the Calendário")
        check(await side.locator(".sm-day.sel").inner_text() == "12", "the day is selected in the small month")
        # 1.159.0 (o dono: "essa parte aqui de baixo do cronologia pode tirar fora"; "deixa só o calendário do painel da
        # direita, e nele coloca as cores e regras que temos no painel principal"): nothing under the small month, its days
        # with the dots of the Mês, and on the Calendário the big month hidden
        check(await side.locator(".side-cal, .off-fold, .side-ev, .side-h").count() == 0, "nothing under the small month")
        check(await side.locator(".sm-day .dots i").count() >= 1, "the days with the dots of their events")
        big = a.locator(".cal-page .month")
        check(await big.count() == 0 or not await big.is_visible(), "the big month hidden on the computer")
        # 1.159.0 (o dono: "colocar a aba de rotinas no painel da direita em telas grandes")
        await side.locator(".side-link", has_text="Rotinas").click(); await pg.wait_for_timeout(600)
        check("Rotinas" in await side.locator(".side-link[aria-current='page']").inner_text(), "Rotinas on the sidebar")
        await side.locator(".side-link", has_text="Agora").click(); await pg.wait_for_timeout(600)
        # Novo (at the top right, like the InventarIA): a window in the middle
        check(await side.locator(".side-add").count() == 0, "no Novo on the sidebar: it is at the top right")
        await a.locator(".top-acts .btn.nova", has_text="Adicionar").click(); await pg.wait_for_timeout(600)
        sh = await a.locator(".sheet").bounding_box()
        check(sh and sh["y"] > 10 and sh["y"] + sh["height"] < 795 and abs((sh["x"] + sh["width"] / 2) - (272 + (1200 - 272) / 2)) < 4, f"Novo opens in the middle of the page ({sh})")
        await pg.screenshot(path=f"{SP}/shots/crdk-novo.png")
        await a.locator(".sheet .icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        # Agora: the cards in two columns, in mosaic (1.155.0: "faz os cards se organizarem, igual… no correria")
        await side.locator(".side-link", has_text="Agora").click(); await pg.wait_for_timeout(900)
        check(await a.locator(".now-grade.mosaico > .panel.meds").count() == 1, "Agora: the cards in one grid, in mosaic")
        xs = await a.locator(".now-grade > *").evaluate_all("es => es.filter(e => e.getBoundingClientRect().width < e.parentElement.getBoundingClientRect().width * 0.75).map(e => Math.round(e.getBoundingClientRect().left))")
        check(len(set(xs)) == 2, f"two columns side by side ({sorted(set(xs))})")
        # por trecho (um cartão na largura toda separa os trechos): o último aberto de cada coluna termina com o mais comprido
        fundo = await a.locator(".now-grade").evaluate("""g => {
            const larg = g.getBoundingClientRect().width, es = [...g.children], largos = es.filter(e => e.getBoundingClientRect().width > larg * 0.75).map(e => e.getBoundingClientRect().top), trechos = [];
            // 1.160.3: os trechos pela posição (o dense leva um cartão de depois para o vão de antes do largo)
            es.forEach(e => { const r = e.getBoundingClientRect(); if (r.width > larg * 0.75) return; const t = largos.filter(y => y <= r.top).length; (trechos[t] = trechos[t] || []).push(e); });
            return trechos.filter(t => t.length).map(t => { const b = {}; t.forEach(e => { const r = e.getBoundingClientRect(), x = Math.round(r.left);
              if (!b[x] || r.bottom > b[x].b) b[x] = { b: r.bottom, f: e.classList.contains('fechada'), c: e.className }; }); return Object.values(b); });
        }""")
        ruins = [t for t in fundo if len(t) == 2 and not any(c["f"] for c in t) and abs(t[0]["b"] - t[1]["b"]) > 3]
        check(any(len(t) == 2 for t in fundo) and not ruins, f"the last of each column ends with the longest ({fundo})")
        check(await a.locator(".top-acts .full-top").is_visible() and await a.locator(".full-btn").count() == 0, "Tela cheia at the top, with the actions")
        bg = await a.locator(".panel.meds").evaluate("e => getComputedStyle(e).backgroundColor")
        # the family (PADROES, «Tela grande»; ResolvIA 2.109.0): on the computer the sections are cards, with the card background
        check(bg not in ("rgba(0, 0, 0, 0)", "transparent"), f"cards, with the card background ({bg})")
        acts = [t.strip() for t in await a.locator(".top-acts .btn").all_inner_texts()]
        check(acts[-1] == "Adicionar" and await a.locator(".top-acts .mic-top:not(.chat-top):not(.full-top)").count() == 1, f"top right: Falar and the actions ({acts})")
        await pg.screenshot(path=f"{SP}/shots/crdk-agora.png")
        # 1.185.0 (o dono: "amei a ideia de duas colunas nas config. faz em TODOS os apps na config."; "deixar os cards sempre
        # alinhados igual fizemos no ronda… eles sempre 'encerram' junto seus cards"): os cartões de cada aba das Configurações
        # em linhas de dois, os dois de uma linha terminando juntos
        mede = """() => { const g = document.querySelector('cronologia-app').renderRoot.querySelector('.config-page .cfg-pares'); if (!g) return null;
          const kids = [...g.children].flatMap(c => c.classList.contains('cfg-junto') ? [...c.children] : [c]).filter(c => c.getClientRects().length && !c.classList.contains('sr'));
          const cs = kids.map(c => ({r: c.getBoundingClientRect(), f: c.classList.contains('fechada')})), linhas = {};
          cs.forEach(c => (linhas[Math.round(c.r.top)] ||= []).push(c));
          const ls = Object.values(linhas), xs = new Set(cs.map(c => Math.round(c.r.left))).size;
          // no cartão de meia largura, nenhum botão passa da borda dele (o Criar backup, os Baixar)
          const fora = kids.flatMap(p => { const c = p.getBoundingClientRect();
            return [...p.querySelectorAll('.btn')].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect())
              .filter(r => r.left < c.left - 1 || r.right > c.right + 1).map(() => p.id || p.className); });
          // duas colunas, no máximo dois por linha, os dois abertos de uma linha terminando juntos e alguma linha com dois
          return [xs, ls.every(l => l.length <= 2), ls.every(l => l.length < 2 || l.some(c => c.f) || Math.abs(l[0].r.bottom - l[1].r.bottom) <= 1),
            ls.some(l => l.length === 2), fora]; }"""
        for aba in ("Dados", "Integrações"):
            await open_more(a, aba, 1200)
            r = await pg.evaluate(mede)
            check(r == [2, True, True, True, []], f"Configurações › {aba}: duas colunas, os dois de cada linha terminando juntos e os botões dentro do cartão ({r})")
            await pg.screenshot(path=f"{SP}/shots/crdk-config-{aba[:5].lower()}.png", full_page=True)
        await side.locator(".side-link", has_text="Agora").click(); await pg.wait_for_timeout(700)
        # the phone stays the same
        await pg.set_viewport_size({"width": 390, "height": 844}); await pg.wait_for_timeout(700)
        check(await a.locator(".now-grade").count() == 0, "390 px: Agora in one column")
        order = await a.evaluate("""() => { const r = document.querySelector('cronologia-app').renderRoot; const m = r.querySelector('.panel.meds'), h = r.querySelector('.hero-ev, .panel.agenda'); return m && h ? !!(m.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) : null; }""")
        check(order is True or (order is None and await a.locator(".hero-ev, .panel.agenda").count() == 0), f"390 px: the doses first, as before ({order})")
        check(not await a.locator(".top-acts").first.is_visible(), "390 px: no top actions")
        check(not await side.is_visible() and await a.locator("nav .tabs").is_visible(), "390 px: no sidebar, the bottom tabs")
        m = await a.locator("main").bounding_box()
        check(m["x"] == 0, "390 px: the page uses the whole width")
        await pg.set_viewport_size({"width": 900, "height": 800}); await pg.wait_for_timeout(300)
        check(not await side.is_visible(), "900 px (tablet): still the tabs")
        check(not errs, f"no page errors {errs}")
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
