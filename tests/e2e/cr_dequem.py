# CronologIA 1.99.0: a new appointment is of someone (De quem), not of a calendar: each person has their calendar
# (Mais › Avisos › Pessoas e pets, or the one with their name); the calendars of no one (Casa, Família…) by their names.
import os, sys, asyncio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, summary
from playwright.async_api import async_playwright
from mais_lib import open_more

st = Stack("crdequem", data={"app": {"people": {"Davi": {"cal": "calendar.pessoal"}}}}, fake_env={"FAKE_EXTRA_CALENDARS": "1"})

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, color_scheme="dark")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1800)
        a = A.locator("cronologia-app"); sheet = a.locator(".sheet")
        await a.evaluate("(el) => el._openForm()"); await A.wait_for_timeout(600)
        field = sheet.locator(".whose-field")
        label = (await field.locator(".flabel").inner_text()).strip()
        chips = [t.strip() for t in await field.locator(".pick").all_inner_texts()]
        check(label.startswith("De quem") and chips[0] == "Davi" and "Pessoal" not in chips and "Casa" in chips, f"Adicionar: De quem, Davi first (his calendar), then the calendars of no one ({label}: {chips})")
        # 1.209.1 (o dono: "percebi que o cronologia de acordo com o 'de quem' fica mudando as cores de toda a tela... só deve
        # mudar o botão, as telas devem mandar a cor do tema"): escolher De quem não muda a cor da tela nem da janela; a cor
        # do calendário fica no botão da pessoa
        COR = """(el) => { const r = el.shadowRoot, sh = r.querySelector('.sheet'), b = sh.querySelector('.btn.primary'),
          v = (x, k) => getComputedStyle(x).getPropertyValue(k).trim();
          return [v(r.querySelector('.root'), '--rv-accent'), v(sh, '--rv-accent'), getComputedStyle(b).backgroundColor, sh.getAttribute('style') || '',
                  document.querySelector('meta[name=theme-color]') ? document.querySelector('meta[name=theme-color]').content : ''] }"""
        antes = await a.evaluate(COR)
        await field.locator(".pick", has_text="Davi").click(); await A.wait_for_timeout(200)
        com_davi = await a.evaluate(COR)
        await field.locator(".pick", has_text="Casa").click(); await A.wait_for_timeout(200)
        com_casa = await a.evaluate(COR)
        cores_chip = await field.evaluate("(f) => [...f.querySelectorAll('.pick')].map((b) => getComputedStyle(b).getPropertyValue('--c').trim())")
        check(antes == com_davi == com_casa and "--rv-accent" not in antes[3], f"De quem não muda a cor da tela, da janela nem do Adicionar ({antes} {com_davi} {com_casa})")
        check(len(set(c for c in cores_chip if c)) >= 2, f"cada botão do De quem com a cor do seu calendário ({cores_chip})")
        await field.locator(".pick", has_text="Davi").click(); await A.wait_for_timeout(200)
        on = await field.locator(".pick.on").inner_text()
        fl = await field.locator(".flabel .fl-val").text_content()
        check(on.strip() == "Davi" and "Davi" in fl and "Pessoal" not in fl, f"Davi chosen, beside De quem the person, not the calendar (1.154.0) ({on!r}, {fl!r})")
        await sheet.locator("textarea.ev-title-input").fill("Consulta do Davi 1.99")
        await sheet.locator(".btn.primary", has_text="Adicionar").click(); await A.wait_for_timeout(900)
        made = [e for e in st.events("calendar.pessoal", "2000-01-01T00:00:00-03:00", "2100-01-01T00:00:00-03:00", "Consulta do Davi 1.99")] if hasattr(st, "events") else []
        check(len(made) == 1, f"saved in the calendar of Davi ({len(made)})")
        await A.screenshot(path=f"{SP}/shots/crdequem-form.png")
        # Mais › Família › Pessoas e pets: the calendar of each person
        await open_more(a, "Família"); await A.wait_for_timeout(600)
        linha = lambda n: a.locator("#pessoas .person-row", has_text=n)
        check("Calendário Pessoal" in await linha("Davi").inner_text() and "Calendário" not in await linha("Aurora").inner_text(), f"Davi: Pessoal; Aurora: none yet ({await linha('Davi').inner_text()!r} {await linha('Aurora').inner_text()!r})")
        await linha("Aurora").click(); await A.wait_for_timeout(400)
        cal = sheet.locator(".field:has(> .flabel:text-is('Calendário'))")
        check((await cal.locator(".pick.on").inner_text()).strip() == "Nenhum" and await cal.locator(".pick .dot").count() >= 2, "in the window, the calendars in buttons, Nenhum on (1.221.0)")
        await cal.locator(".pick", has_text="Família").click()
        await sheet.locator(".btn.primary", has_text="Salvar").click(); await A.wait_for_timeout(700)
        check(st.stored()["app"]["people"].get("Aurora", {}).get("cal") == "calendar.familia", f"saved ({st.stored()['app']['people']})")
        await a.locator("#pessoas").screenshot(path=f"{SP}/shots/crdequem-avisos.png")
        await a.evaluate("(el) => el._openForm()"); await A.wait_for_timeout(600)
        chips = [t.strip() for t in await sheet.locator(".whose-field .pick").all_inner_texts()]
        check(chips[:2] == ["Aurora", "Davi"] and "Família" not in chips and "Casa" in chips, f"Aurora too, with Família ({chips})")
        check(not errs, f"no page errors {errs}")
        await b.close()

try:
    asyncio.run(main())
finally:
    st.stop()
summary()
