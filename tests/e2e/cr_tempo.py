# CronologIA 1.237.0 (CR-N04): Integrações › Tempo (the two switches, the state and the region), the rain and the temperature on the appointments (Agora, Calendário, the sheet), the INMET strips on top of Agora and the alert on the phones.
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, HA, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

hoje = datetime.date.today()
amanha = hoje + datetime.timedelta(days=1)
P = "calendar.pessoal"
st = Stack("crtempo", data={"app": {"people": {"Davi": {"cal": P}}, "default_calendar": P}}, fake_env={"FAKE_TEMPO": "1"},
           app_env={"INMET_URL": f"{HA}/dev/inmet", "CRONOLOGIA_DEV_USER_ID": "u-davi", "CRONOLOGIA_DEV_USER_NAME": "Davi"})
def app(k): return st.stored().get("app", {}).get(k)
def inmet(): return [n for n in st.notifications() if "INMET" in n.get("message", "")]
as_ = lambda d, h: f"{d.isoformat()}T{h:02d}:00:00"
st.create(P, {"summary": "Churrasco da turma", "location": "Parque das Águas", "dtstart": as_(amanha, 14), "dtend": as_(amanha, 18)})
st.create(P, {"summary": "Reunião da escola", "location": "https://meet.google.com/abc", "dtstart": as_(amanha, 17), "dtend": as_(amanha, 18)})

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def pagina(w, h, escuro=False):
            ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2 if w < 1000 else 1, color_scheme="dark" if escuro else "light", has_touch=w < 1000)
            ctx.set_default_timeout(8000)
            A = await ctx.new_page(); A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL); await A.wait_for_timeout(1500)
            return A, A.locator("cronologia-app")
        errs = []
        A, a = await pagina(390, 844)
        async def txt(loc): return " ".join((await loc.inner_text()).split())
        async def vai(rota): await a.evaluate("(e, r) => e._go(r)", rota); await A.wait_for_timeout(500)
        async def foto(P_, nome, loc=None):
            if loc is not None: await loc.scroll_into_view_if_needed()
            await P_.wait_for_timeout(300); await P_.screenshot(path=f"{SP}/shots/crtempo-{nome}.png")
        async def cabe(P_): return await P_.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        cartao = a.locator("#tempo")

        # off: nothing on the screen, nothing asked
        check(await a.locator(".ev-tempo, .tempo-aviso").count() == 0, "off from the start: no weather on the screen")
        await vai("/config/integracoes")
        await cartao.wait_for()
        await foto(A, "cartao-0", cartao)
        check(await cartao.locator("select").count() == 1, "only the state is asked first")
        await cartao.locator("label.switch").nth(0).click()
        await wait_for(lambda: app("tempo_on") is True, "Mostrar o tempo is kept")
        await cartao.locator("label.switch").nth(1).click()
        await wait_for(lambda: app("chuva_vespera") is True, "Avisar na véspera is kept")
        await cartao.get_by_label("Estado").select_option("SC")
        await A.wait_for_timeout(200)
        check(app("inmet") is None, "the state alone turns nothing on")
        await cartao.get_by_label("Região").select_option("Norte Catarinense")
        await wait_for(lambda: app("inmet") == "Norte Catarinense", "the region is kept")
        await foto(A, "cartao", cartao)

        # the phones: each one of the house, once for each warning, without the potential one
        await wait_for(lambda: len(inmet()) == 4, "the two warnings on the two phones")
        n = inmet()
        check({x["service"] for x in n} == {"mobile_app_pixel_8", "mobile_app_galaxy_s23"}, "Davi's phone and Aurora's")
        check({x["title"] for x in n} == {"CronologIA · ⚠️ Tempestade: perigo", "CronologIA · ⚠️ Acumulado de Chuva: grande perigo"}, f"the titles ({ {x['title'] for x in n} })")
        check(all(x["data"]["url"].startswith("https://avisos.inmet.gov.br/10") for x in n), "a tap opens the warning at INMET")

        # Agora: the strips on top
        await vai("/agora")
        faixas = a.locator(".tempo-aviso")
        async def duas(): return await faixas.count() == 2
        await wait_for(duas, "the two strips on Agora")
        check("Acumulado de Chuva: grande perigo" in await txt(faixas.nth(0)), "the worst first")
        await foto(A, "agora")
        await faixas.nth(1).locator("summary").click()
        check(await faixas.nth(1).locator("a").get_attribute("href") == "https://avisos.inmet.gov.br/101", "open: the text and the link")
        await foto(A, "agora-aberta")
        check(await cabe(A), "390: nothing wider than the screen")

        # Calendário: the rain on the line and in the sheet
        async def lista(P_, app_):
            await app_.evaluate("(e) => e._go('/calendario')"); await P_.wait_for_timeout(500)
            await app_.locator(".seg button", has_text="Lista").click(); await P_.wait_for_timeout(600)
        await lista(A, a)
        linha = a.locator(".ev-row", has_text="Churrasco da turma").first
        await linha.wait_for()
        check("Chuva às 16h · 27° · Parque das Águas" in await txt(linha), f"the line ({await txt(linha)!r})")
        reuniao = a.locator(".ev-row", has_text="Reunião da escola").first
        check("°" not in await txt(reuniao), "an online meeting has no weather")
        await foto(A, "lista", linha)
        await linha.click(); await A.wait_for_timeout(500)
        ficha = a.locator(".sheet")
        check("Chuva às 16h · 27° · 75% de chance" in await txt(ficha), "the sheet, with the chance")
        await foto(A, "ficha")

        # 320, dark and the computer
        for nome, w, h, esc in (("320", 320, 700, False), ("escuro", 390, 844, True), ("pc", 1280, 900, False)):
            B, bb = await pagina(w, h, esc)
            await bb.locator(".tempo-aviso").first.wait_for()
            await foto(B, f"agora-{nome}")
            check(await cabe(B), f"{nome}: Agora fits")
            await lista(B, bb)
            await foto(B, f"lista-{nome}", bb.locator(".ev-row", has_text="Churrasco da turma").first)
            await bb.evaluate("(e) => e._go('/config/integracoes')"); await B.wait_for_timeout(700)
            await foto(B, f"cartao-{nome}", bb.locator("#tempo"))
            check(await cabe(B), f"{nome}: the card fits")

        # Desligados: the strips go, and nothing else arrives
        await a.evaluate("(e) => e._closeSheet && e._closeSheet()"); await A.wait_for_timeout(300)
        await vai("/config/integracoes")
        await cartao.get_by_label("Estado").select_option("")
        await wait_for(lambda: app("inmet") is None, "Desligados forgets the region")
        await vai("/agora")
        async def nenhuma(): return await faixas.count() == 0
        await wait_for(nenhuma, "the strips go away")
        check(len(inmet()) == 4, "no more alerts")
        check(errs == [], f"no page errors ({errs})")
        await b.close()

try:
    asyncio.run(main())
finally:
    st.stop()
summary()
