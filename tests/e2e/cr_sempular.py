# CronologIA 1.209.1 (o dono: "se eu clico em expandir, o scroll sobe e some o uso da ia, tendo que ir no scroll de novo, pq?
# parece um bug geral nos apps"): no computador, fechar ou abrir um cartão do Agora refazia o mosaico, a tela encolhia por um
# instante e a rolagem do main ia para o alto. Agora o título tocado fica no mesmo lugar (o _semPular) e o mosaico devolve a
# rolagem.
import os, sys, asyncio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, check, summary
from playwright.async_api import async_playwright

st = Stack("crsempular")

TOPO = "(el) => Math.round(el.getBoundingClientRect().top)"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1800)
        a = A.locator("cronologia-app")
        heads = a.locator(".now-grade .panel.dobra > .fold-head")
        n = await heads.count()
        check(n >= 3, f"o Agora com cartões que fecham ({n})")
        for i in (n - 1, n - 2):
            h = heads.nth(i)
            nome = (await h.inner_text()).strip().split("\n")[0]
            # perto do fim, com 60 px de folga: fechado, o título fica mais alto, e o clique do Playwright rolaria o que passa da tela
            await h.evaluate("(el) => { el.scrollIntoView({block: 'end'}); el.closest('main').scrollTop += 60; }"); await A.wait_for_timeout(250)
            rol0 = await a.evaluate("(el) => el.shadowRoot.querySelector('main').scrollTop")
            y0 = await h.evaluate(TOPO)
            # 1,1 s: o título fica preso por 1 s, e o desenho seguinte (o botão de voltar ao topo) refaz o mosaico
            await h.click(); await A.wait_for_timeout(1100)
            y1 = await h.evaluate(TOPO)
            await h.click(); await A.wait_for_timeout(1100)
            y2 = await h.evaluate(TOPO)
            check(rol0 > 0 and abs(y1 - y0) < 2 and abs(y2 - y0) < 2, f"{nome}: fechar e abrir sem pular ({rol0}: {y0}, {y1}, {y2})")
        check(not errs, f"no page errors {errs}")
        await b.close()

try:
    asyncio.run(main())
finally:
    st.stop()
summary()
