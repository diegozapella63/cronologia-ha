# CronologIA 1.69.0: Agora › Ordem dos cartões (1.70.0: Agora ou a seguir and Hoje apart). At the end of Agora, Ordem dos cartões opens a sheet with every card (also
# the ones with nothing now or with the integration off: Tarefas do ResolvIA, Contas do GerencIA, MemorIA), each with
# dragging by the handle (1.139.0; Subir and Descer before). The Agora follows the order, it stays (saved for the person, not the device), Voltar à ordem de sempre
# undoes it, and the Voltar of the phone closes the sheet. People and things invented.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
import asyncio, json, os, subprocess, time, shutil, datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]; REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/cro-data"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)
SPZ = ZoneInfo("America/Sao_Paulo")
today = datetime.datetime.now(SPZ).date()
at = lambda h, m=0: datetime.datetime(today.year, today.month, today.day, h, m, tzinfo=SPZ)
# which card each child of the Agora page is
ORDER = """() => [...document.querySelector('cronologia-app').shadowRoot.querySelector('section.page').children].map((el) =>
  el.matches('.away-card') ? 'away' : el.matches('.home-search, .now-busca') ? 'search' : el.matches('.panel.meds') ? 'meds' : el.matches('.panel.bills') ? 'bills'
  : el.matches('.hero-ev') ? 'now' : el.matches('.panel.agenda') ? 'day' : el.matches('.panel.memo') ? 'memoria' : el.matches('.panel.chores') ? 'home' : el.matches('.panel.todos') ? 'todos' : null).filter(Boolean)
  .filter((x, i, a) => a.indexOf(x) === i)"""
async def open_at(b, when, scheme="dark", w=390, h=844):
    ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, color_scheme=scheme, timezone_id="America/Sao_Paulo")
    ctx.set_default_timeout(8000)
    pg = await ctx.new_page()
    await pg.clock.set_fixed_time(when)
    await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(2000)
    return pg
async def sheet_rows(a):
    return [" ".join(x.split()) for x in await a.locator(".sheet .now-cards li").all_inner_texts()]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await open_at(b, at(10, 0))
        a = pg.locator("cronologia-app")
        before = await pg.evaluate(ORDER)
        check(before[:2] == ["search", "meds"] and "home" in before, f"Agora in the order of always ({before})")
        # 1.215.0 (o dono: "Cards fora do tamanho padrão, revisar todos os apps, os cards devem ter uma altura padrão em TODOS
        # os APPS"): fechados, todos os cartões com título da mesma altura (78 px por dentro, mais a borda)
        await a.locator("button", has_text="Fechar tudo").first.click()
        await pg.wait_for_timeout(400)
        alt = await pg.evaluate("""() => [...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('.panel.dobra.fechada')]
          .filter(e => e.offsetParent).map(e => [e.classList[1], Math.round(e.getBoundingClientRect().height)])""")
        check(len(alt) >= 4 and all(78 <= h <= 80 for _, h in alt), f"closed cards with the same height ({alt})")
        await a.locator("button", has_text="Abrir tudo").first.click()
        await pg.wait_for_timeout(400)
        btn = a.locator("button.now-order")
        check(await btn.count() == 1 and (await btn.inner_text()).strip() == "Ordem dos cartões", "at the end of Agora: Ordem dos cartões")
        await btn.click()
        await pg.wait_for_timeout(400)
        rows = await sheet_rows(a)
        names = [r.split(" ")[0] for r in rows]
        check([r.split(" Sem")[0].split(" Integração")[0].split(" Só")[0].split(" Nada")[0] for r in rows] == ["Ninguém em casa", "Busca", "Remédios de hoje", "Contas do GerencIA", "Avisos do GerencIA", "Agora ou a seguir", "Hoje", "MemorIA", "Rotina da casa", "Tarefas do ResolvIA"],
              f"every card, also the ones not on Agora now ({rows})")
        por = dict(zip(["away", "search", "meds", "bills", "gavisos", "now", "day", "memoria", "home", "todos"], rows))
        fora = [k for k in por if k not in before and k != "bills"]
        check(fora and all(por[k].split(" ", 1)[-1] in ("Só com dias marcados", "Integração desligada", "Sem nada agora", "Nada mais hoje") or por[k].endswith(("Só com dias marcados", "Integração desligada", "Sem nada agora", "Nada mais hoje")) for k in fora),
              f"the ones not on Agora now are there too, saying why ({[por[k] for k in fora]})")
        # 1.139.0 (o dono: "essa opção de subir e descer é muito ruim… arrastar e soltar"): a alça em cada card, sem Subir e Descer
        check(await a.locator('.sheet .now-cards li[data-card="away"] .grip').count() == 1 and await a.locator('.sheet .now-cards button[aria-label^="Subir"]').count() == 0, "the handle, no Subir")
        await pg.screenshot(path=f"{SP}/shots/cro-cards.png")

        async def arrastar(alca, ate):
            """Segura a alça e solta na borda de cima da linha `ate` (o ponteiro do mouse, como o dedo)."""
            g, b = await a.locator(alca).bounding_box(), await a.locator(ate).bounding_box()
            x, y = g["x"] + g["width"] / 2, g["y"] + g["height"] / 2
            await pg.mouse.move(x, y)
            await pg.mouse.down()
            await pg.mouse.move(x, b["y"] + 2, steps=8)
            await pg.mouse.up()
            await pg.wait_for_timeout(300)

        # Rotina da casa up to the top of the cards with something (above the search and the doses)
        await arrastar('.sheet .now-cards li[data-card="home"] .grip', ".sheet .now-cards li:first-child")
        rows = await sheet_rows(a)
        check(rows[0].startswith("Rotina da casa"), f"Rotina da casa first ({rows[:3]})")
        # 1.70.0: Hoje is a card of its own, apart from Agora ou a seguir
        await arrastar('.sheet .now-cards li[data-card="day"] .grip', '.sheet .now-cards li[data-card="now"]')
        rows = [r.split(" Sem")[0].split(" Nada")[0] for r in await sheet_rows(a)]
        check(rows.index("Hoje") == rows.index("Agora ou a seguir") - 1, f"Hoje above Agora ou a seguir ({rows})")
        check(await a.locator(".sheet > .sheet-actions .btn:enabled").count() == 1, "with an order of its own: Voltar à ordem de sempre")
        await pg.go_back()
        await pg.wait_for_timeout(400)
        check(await a.locator(".sheet").count() == 0, "the Voltar of the phone closes the sheet")
        after = await pg.evaluate(ORDER)
        check(after[0] == "home" and after.index("search") < after.index("meds"), f"Agora follows the order ({after})")
        check("now" not in after or "day" not in after or after.index("day") < after.index("now"), f"the Hoje card above the Agora ou a seguir ({after})")
        st = json.load(open(f"{data}/cronologia.json")) if os.path.exists(f"{data}/cronologia.json") else {}
        saved = (st.get("app") or {}).get("now_order") or {}
        check(len(saved) == 1 and list(saved.values())[0][0] == "home", f"saved for the person ({saved})")
        await pg.screenshot(path=f"{SP}/shots/cro-cards-agora.png")
        await pg.context.close()
        # another device of the same person: the same order
        pg = await open_at(b, at(10, 0), scheme="light", w=320, h=700)
        a = pg.locator("cronologia-app")
        check((await pg.evaluate(ORDER))[0] == "home", "on another device too")
        check(await pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "320 px: nothing wider than the screen")
        await a.locator("button.now-order").click()
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{SP}/shots/cro-cards-320.png")
        await a.locator(".sheet > .sheet-actions .btn").click()
        await pg.wait_for_timeout(500)
        rows = await sheet_rows(a)
        # 1.199.3 (o dono: «também deve ter o botão voltar ao original, o mesmo do resolvia»): it stays, disabled
        check(rows[0].startswith("Ninguém em casa") and await a.locator(".sheet > .sheet-actions .btn:disabled").count() == 1, "Voltar à ordem de sempre: the order of always, the button disabled")
        # 1.199.3 (o dono, no ResolvIA: «No resolvia também opção de inativar um card»): the switch Mostrar on each card
        check(await a.locator(".sheet .nc-row input[aria-label^='Mostrar ']").count() == len(rows), "each card with the switch Mostrar")
        await a.locator(".sheet input[aria-label='Mostrar Remédios de hoje']").uncheck()
        await pg.wait_for_timeout(500)
        check(await a.locator('.sheet .nc-row.off[data-card="meds"]').count() == 1, "the hidden card muted in the sheet")
        await pg.screenshot(path=f"{SP}/shots/cro-cards-mostrar-320.png")
        await a.locator('.sheet button[aria-label="Fechar"]').click()
        await pg.wait_for_timeout(300)
        sem = await pg.evaluate(ORDER)
        check("meds" not in sem and sem == [x for x in before if x != "meds"], f"Remédios de hoje off: not in Agora ({sem})")
        st = json.load(open(f"{data}/cronologia.json"))
        hid = (st.get("app") or {}).get("now_hidden") or {}
        check(len(hid) == 1 and list(hid.values())[0] == ["meds"], f"kept for the person ({hid})")
        await a.locator("button.now-order").click()
        await pg.wait_for_timeout(400)
        await a.locator(".sheet input[aria-label='Mostrar Remédios de hoje']").check()
        await pg.wait_for_timeout(500)
        await a.locator('.sheet button[aria-label="Fechar"]').click()
        await pg.wait_for_timeout(300)
        check(await pg.evaluate(ORDER) == before, "and Agora as always")
        # 1.230.0 (como no ResolvIA): todos escondidos, a frase no lugar deles; a janela, com o Voltar no pé, à vista
        await a.evaluate("(el) => el._saveAppPrefs({ now_hidden: { [el._nowKey()]: el._nowOrder() } })"); await pg.wait_for_timeout(700)
        vazio = await a.locator(".page > .panel > .empty").all_inner_texts()
        check([" ".join(x.split()) for x in vazio] == ["Todos os cartões estão escondidos. Mostre algum em Ordem dos cartões."] and await pg.evaluate(ORDER) == [], f"every card hidden: Agora says where to show them ({vazio})")
        await a.locator("button.now-order").click()
        await pg.wait_for_timeout(400)
        pe = await a.locator(".sheet > .sheet-actions .btn").bounding_box()
        check(pe["y"] + pe["height"] <= 700 and await a.locator(".sheet .nc-row.off").count() == len(rows), f"the window: all muted, Voltar à ordem de sempre in sight at the bottom ({pe})")
        await a.locator('.sheet button[aria-label="Fechar"]').click()
        await a.evaluate("(el) => el._saveAppPrefs({ now_hidden: null })"); await pg.wait_for_timeout(500)
        await pg.context.close()
        # 1.230.0 (como no ResolvIA): the list longer than the window: near the title or the buttons of the foot, that stay, it scrolls by itself
        pg = await open_at(b, at(10, 0), scheme="light", w=390, h=600)
        a = pg.locator("cronologia-app"); box = a.locator(".sheet")
        await a.locator("button.now-order").click(); await pg.wait_for_timeout(700)
        ids = lambda: box.locator(".nc-row").evaluate_all("(xs) => xs.map((x) => x.dataset.card)")
        rolou = lambda: box.evaluate("(s) => Math.round(s.scrollTop)")
        async def pega(k):
            g = await box.locator(".nc-row .grip").nth(k).bounding_box()
            await pg.mouse.move(g["x"] + g["width"] / 2, g["y"] + g["height"] / 2); await pg.mouse.down(); await pg.wait_for_timeout(400)
            return g["x"] + g["width"] / 2
        async def leva(x, onde):  # holds the row over it until the window stops, and drops it there
            alvo, antes = await box.locator(onde).bounding_box(), -1
            await pg.mouse.move(x, alvo["y"] + alvo["height"] / 2, steps=10)
            while (agora := await rolou()) != antes:
                antes = agora; await pg.wait_for_timeout(250)
            await pg.screenshot(path=f"{SP}/shots/cro-cards-arrasta-{'pe' if 'actions' in onde else 'alto'}.png")
            await pg.mouse.up(); await pg.wait_for_timeout(700)
            return agora
        sempre, fundo = await ids(), await box.evaluate("(s) => Math.round(s.scrollHeight - s.clientHeight)")
        await box.evaluate("(s) => { s.scrollTop = s.scrollHeight; }"); await pg.wait_for_timeout(300)
        x = await pega(len(sempre) - 1)
        check(fundo > 60 and await rolou() == fundo, f"390 px: taking the last row, against the foot, scrolls nothing ({await rolou()} of {fundo})")
        topo = await leva(x, ".sheet-head")
        check(topo == 0 and await ids() == [sempre[-1], *sempre[:-1]], f"the last row to the top in one go ({topo}, {await ids()})")
        fim = await leva(await pega(1), ".sheet-actions .btn")
        check(fim == fundo and await ids() == [sempre[-1], *sempre[1:-1], sempre[0]], f"dropped over the foot: the last one, and the button is not touched ({fim} of {fundo}, {await ids()})")
        check(await box.evaluate("(s) => [...s.querySelectorAll('.nc-row')].at(-1).getBoundingClientRect().bottom <= s.querySelector('.sheet-actions').getBoundingClientRect().top"), "and in sight, above the button")
        await box.locator(".sheet-actions .btn").click(); await pg.wait_for_timeout(500)
        check(await ids() == sempre, "Voltar à ordem de sempre")
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
