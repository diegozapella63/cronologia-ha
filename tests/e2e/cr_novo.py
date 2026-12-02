# CronologIA 1.151.0 («Adicionar pelo CorrerIA»): the app inside a frame of a page of the same origin (the CorrerIA), with
# ?novo=<tipo>&janela=1: only the window of the type, the whole page; «pronto», then saved for real («salvo» with the
# name, the event in the fake Home Assistant); the order «fechar» without a change («fechou») and with one (the question,
# then «fechou» without saving); a type it doesn't have; and no entry in the history of the page around.
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

today = datetime.date.today()
T = lambda n: f"{(today + datetime.timedelta(days=n)).isoformat()}T00:00:00-03:00"
CALS = ["calendar.pessoal", "calendar.casa", "calendar.trabalho", "calendar.remedios"]

# the page around (the CorrerIA): the frame of the app and the messages it gets
CORRERIA = """<!doctype html><html><body style="margin:0;background:#333">
<script>window.avisos = []; addEventListener("message", (e) => { if (e.data && "novo" in e.data) avisos.push({ ...e.data, mesma: e.origin === location.origin }); });
// a new frame each time (its first page takes no entry in the history, like the window of the CorrerIA)
window.abrir = (q) => { avisos = []; const v = document.getElementById("quadro"); if (v) v.remove();
  const f = document.createElement("iframe"); f.id = "quadro"; f.style.cssText = "position:fixed;left:40px;top:30px;width:700px;height:760px;border:0";
  f.src = "/" + q; document.body.appendChild(f); };
window.ordem = (m) => document.getElementById("quadro").contentWindow.postMessage(m, location.origin);</script></body></html>"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 780, "height": 820}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        await ctx.route(URL + "correria", lambda r: r.fulfill(body=CORRERIA, content_type="text/html"))
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL + "correria")
        h0 = await A.evaluate("history.length")
        avisos = lambda: A.evaluate("avisos")
        def js(expr):
            async def f(): return await A.evaluate(expr)
            return f
        quadro = A.frame_locator("#quadro")
        app = quadro.locator("cronologia-app")
        sheet = app.locator(".sheet")

        # the Compromisso: only the window, the whole frame
        await A.evaluate("abrir('?novo=evento&janela=1')")
        await wait_for(js("avisos.some((a) => a.novo === 'pronto')"), "«pronto» when the window is drawn")
        check((await avisos())[0] == {"novo": "pronto", "tipo": "evento", "mesma": True}, f"{{novo: pronto, tipo: evento}}, from the same origin ({await avisos()})")
        check(await app.locator("nav").count() == 0 and await app.locator(".side").count() == 0 and await app.locator(".scrim").count() == 0 and await app.locator("main").count() == 0, "no bar, no sidebar, no dark background, no screen behind")
        box = await sheet.bounding_box()
        check(box and box["x"] <= 41 and box["y"] <= 31 and box["width"] >= 699 and box["height"] >= 759, f"the window is the whole frame ({box})")
        check(await sheet.evaluate("(el) => getComputedStyle(el).boxShadow") == "none" and await sheet.evaluate("(el) => getComputedStyle(el).borderRadius") == "0px", "no shadow, no round corners (the CorrerIA puts the frame)")
        await A.screenshot(path=f"{SP}/shots/novo_janela.png")
        await sheet.locator(".ev-title-input").fill("Dentista da Ana")
        await sheet.locator(".btn.primary", has_text="Criar evento").click()
        await wait_for(js("avisos.some((a) => a.novo === 'salvo')"), "«salvo» after saving")
        check((await avisos())[-1] == {"novo": "salvo", "tipo": "evento", "nome": "Dentista da Ana", "mesma": True}, f"{{novo: salvo, tipo: evento, nome}} ({(await avisos())[-1]})")
        await wait_for(lambda: any(st.events(c, T(-1), T(3), "Dentista da Ana") for c in CALS), "the event in the calendar of the Home Assistant")
        check(await sheet.count() == 0, "the window closed (the page stays empty)")
        check(await A.evaluate("history.length") == h0, f"no entry in the history ({h0})")

        # the order «fechar» without a change: closes at once
        await A.evaluate("abrir('?novo=remedio&janela=1')")
        await wait_for(js("avisos.some((a) => a.novo === 'pronto')"), "the Remédio: «pronto»")
        check("Remédio" in await sheet.inner_text(), "the window of the Remédio")
        await A.evaluate("ordem({ novo: 'fechar' })")
        await wait_for(js("avisos.some((a) => a.novo === 'fechou')"), "«fechar» without a change: «fechou»")
        check(await sheet.count() == 0, "closed")

        # with a change: the question; «fechar» again closes without saving
        await A.evaluate("abrir('?novo=rotina&janela=1')")
        await wait_for(js("avisos.some((a) => a.novo === 'pronto')"), "the Rotina: «pronto»")
        await sheet.locator(".ev-title-input").fill("Molhar a horta do Beto")
        await A.evaluate("ordem({ novo: 'fechar' })")
        async def pergunta(): return await app.locator(".sair-caixa").count()
        await wait_for(pergunta, "with a change: «Salvar as mudanças?»")
        check(not any(a["novo"] == "fechou" for a in await avisos()), "nothing told while asking")
        await A.evaluate("ordem({ novo: 'fechar' })")
        await wait_for(js("avisos.some((a) => a.novo === 'fechou')"), "«fechar» again: «fechou», without saving")
        await A.wait_for_timeout(500)
        check(not any(st.events(c, T(-1), T(10), "Molhar a horta do Beto") for c in CALS), "nothing saved")

        # a type this app doesn't have
        await A.evaluate("abrir('?novo=consumivel&janela=1')")
        await wait_for(js("avisos.some((a) => a.erro === 'tipo')"), "a type it doesn't have: «fechou» with erro «tipo»")
        check(await A.evaluate("history.length") == h0, "still no entry in the history")
        check(not errs, f"no errors on the page {errs}")
        await b.close()

st = Stack("novo")
try:
    asyncio.run(main())
finally:
    st.stop()
    summary()
