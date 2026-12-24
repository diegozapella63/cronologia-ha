# CronologIA: avisos de remédio — the pet's dose to quem cuida, the late one to the person and quem cuida, Adiar and Tomei from the phone, the sininho (testar) with its Adiar, and the Mais › Avisos settings (who gets the alerts of one without a phone, avisar de novo, quem cuida, off).
# 1.54.0: the app looks at the person, never at a device: the phones are the ones tied to each person in Home Assistant,
# Quem cuida and the one who gets the alerts of a pet are people; the phones picked before (the data below) became people.
import os, sys, asyncio, datetime, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright
from mais_lib import open_more

st = Stack("crav", data={"app": {"alerts": {"late": 30, "caregivers": ["mobile_app_pixel_8"]}, "people": {"Mimi": {"notify": None, "pet": True}}}})
hour = datetime.datetime.now().hour
DOSES = 2 <= hour < 23  # near midnight the fake doses are kept inside today and move
def notes(pred): return [n for n in st.notifications() if pred(n)]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, color_scheme="dark")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app")
        async def toast(): return (await a.locator(".toast").inner_text()) if await a.locator(".toast").count() else ""
        dose = lambda name: a.locator(".panel.meds .dose", has_text=name)
        await dose("Magnésio").wait_for(timeout=10000)

        if DOSES:
            # the pet has no phone: its dose goes to quem cuida; the late one to the person and quem cuida
            await wait_for(lambda: notes(lambda n: "Magnésio" in n.get("title", "")), "the pet's dose: an alert", tries=80)
            g = notes(lambda n: "Magnésio" in n.get("title", ""))
            check({n["service"] for n in g} == {"mobile_app_pixel_8"}, f"to quem cuida ({[n['service'] for n in g]})")
            check([x["title"] for x in g[0]["data"]["actions"]] == ["Tomei", "Adiar 15 min"] and g[0]["data"]["channel"] == "Remédios", "with Tomei and Adiar 15 min, on the Remédios channel")
            await wait_for(lambda: len(notes(lambda n: n.get("title") == "CronologIA · ⚠️ Colágeno 10 g atrasado")) == 2, "a dose past 30 minutes: the late alert")
            late = notes(lambda n: n.get("title") == "CronologIA · ⚠️ Colágeno 10 g atrasado")
            check(sorted(n["service"] for n in late) == ["mobile_app_galaxy_s23", "mobile_app_pixel_8"] and re.match(r"Aurora ainda não tomou o das \d\d:\d\d \((\d+ min|\d+ h( \d+ min)?)\)\. Dose: 1 caneta\.", late[0]["message"]), f"to Aurora's phone and to quem cuida ({late[0]['message']})")
            # Adiar on the phone: not taken, comes back in 15 minutes
            tomei, adiar = [x["action"] for x in g[0]["data"]["actions"]]
            st.fire("mobile_app_notification_action", {"action": adiar})
            await wait_for(lambda: "Adiado 15 min: Magnésio" in st.app_log(), "Adiar reaches the app")
            await wait_for(lambda: any(v.get("snooze_until") for v in st.stored().get("sent", {}).values()), "the next alert is set for 15 minutes later")
            check("tomou" not in await dose("Magnésio").inner_text(), "Adiar does not mark the dose")
            # Tomei on the phone: the dose is marked on the screen, the alert leaves the phone
            await a.evaluate("(e) => { e._medsDoneOpen = true; e.requestUpdate(); }")  # 1.59.0: the taken doses are folded
            st.fire("mobile_app_notification_action", {"action": tomei})
            async def taken(): return "tomou às" in await dose("Magnésio").inner_text()
            await wait_for(taken, "Tomei on the phone: marked on the screen")
            check("Mimi (celular)" in await dose("Magnésio").inner_text(), f"by the phone ({await dose('Magnésio').inner_text()!r})")
            tag = g[0]["data"]["tag"]
            await wait_for(lambda: [n["service"] for n in notes(lambda n: n.get("message") == "clear_notification" and n["data"]["tag"] == tag)] == ["mobile_app_pixel_8"], "and the alert leaves the phone that got it")
            await dose("Magnésio").screenshot(path=f"{SP}/shots/crav-dose.png")
        else:
            print("-- doses skipped near midnight")

        # Mais › Família (1.162.0: the people; the alert itself is in Configurações › Opções)
        await wait_for(lambda: st.stored()["app"]["alerts"]["caregivers"] == ["Davi"], "Quem cuida of before (the phone of Davi) became Davi")
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(400)
        await open_more(a, "Família"); await A.wait_for_timeout(500)
        av = a.locator("#pessoas")
        row = lambda name: a.locator("#pessoas .person-row").filter(has=A.locator(f".grow .label:text-is('{name}')"))
        txt = await av.inner_text()
        check("Avisa no próprio celular" in await row("Aurora").inner_text() and "Pet · Avisa no celular de quem cuida" in await row("Mimi").inner_text(), f"people and the pet, and where the alerts go ({txt!r})")
        check(not re.search(r"Pixel|Galaxy|mobile_app|Automático", txt), "no device anywhere: only people")
        # 1.221.0: as escolhas e o teste ficam na janela da pessoa
        sheet = a.locator(".sheet")
        campo = sheet.locator(".field:has(> .flabel:text-is('Avisos no celular'))")
        async def abre(name):
            await row(name).click(); await A.wait_for_timeout(400)
        async def fecha():
            await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await A.wait_for_timeout(400)
        await abre("Mimi")
        opts = [o.strip() for o in await campo.locator(".pick > span:last-child").all_inner_texts()]
        check(opts == ["Quem cuida", "Aurora", "Davi"] and (await campo.locator(".pick.on").inner_text()).strip() == "Quem cuida", f"the pet: Quem cuida or a person with a phone ({opts})")
        check(await campo.locator(".aviso-test").count() == 0 and "está vazio" not in await campo.inner_text(), "with Quem cuida (Davi), no test and nothing missing")
        await fecha()
        await abre("Aurora")
        check(await campo.locator(".pick").count() == 0 and "Testar no celular de Aurora" in await campo.inner_text(), "a person with a phone in Home Assistant: nothing to pick, only the test")
        await A.screenshot(path=f"{SP}/shots/crav-avisos.png", full_page=True)
        # the test like the real one, on the phones of the person; its Adiar comes back to the app
        await campo.locator(".aviso-test").click()
        await wait_for(lambda: notes(lambda n: n.get("title") == "CronologIA · 💊 Teste do aviso" and n["service"] == "mobile_app_galaxy_s23"), "Testar: the test alert on Aurora's phone")
        # the toast comes right after the phone gets it: wait for it instead of reading at once
        for _ in range(40):
            if "Aviso de teste enviado para o celular de Aurora" in await toast(): break
            await A.wait_for_timeout(100)
        t = await toast()
        check("Aviso de teste enviado para o celular de Aurora" in t, f"the app says it was sent, by the person ({t!r})")
        test = notes(lambda n: n.get("title") == "CronologIA · 💊 Teste do aviso")[-1]
        st.fire("mobile_app_notification_action", {"action": test["data"]["actions"][1]["action"]})
        async def adiar_back(): return "Aurora: o botão Adiar chegou ao app" in await toast()
        await wait_for(adiar_back, "tapping Adiar on the test: the app says it arrived")
        await wait_for(lambda: notes(lambda n: n.get("title") == "CronologIA · ✅ Funcionou" and "Adiar chegou" in n.get("message", "")), "and the phone gets the confirmation")
        # the pet's alerts on the phone of Aurora: the test of Mimi goes there
        await fecha()
        await abre("Mimi")
        await campo.locator(".pick", has_text="Aurora").click()
        await sheet.locator(".btn.primary", has_text="Salvar").click()
        await wait_for(lambda: st.stored()["app"]["people"].get("Mimi") == {"pet": True, "care": "Aurora"}, "Aurora gets the alerts of Mimi")
        n0 = len(notes(lambda n: n.get("title") == "CronologIA · 💊 Teste do aviso"))
        await A.wait_for_timeout(500)
        async def diz_aurora(): return "Avisa no celular de Aurora" in await row("Mimi").inner_text()
        await wait_for(diz_aurora, "and the line of Mimi says so")
        await abre("Mimi")
        await campo.locator(".aviso-test").click()
        await wait_for(lambda: len(notes(lambda n: n.get("title") == "CronologIA · 💊 Teste do aviso")) == n0 + 1 and notes(lambda n: n.get("title") == "CronologIA · 💊 Teste do aviso")[-1]["service"] == "mobile_app_galaxy_s23", "the test of Mimi goes to the phone of Aurora")
        await campo.locator(".pick", has_text="Quem cuida").click()
        await sheet.locator(".btn.primary", has_text="Salvar").click()
        await wait_for(lambda: st.stored()["app"]["people"].get("Mimi") == {"pet": True}, "back to Quem cuida")
        # Configurações › Opções › Avisos de remédio no celular: Avisar de novo (15 min, 1 hora, Não) and Quem cuida
        people = av
        await open_more(a, "Opções"); await A.wait_for_timeout(500)
        av = a.locator("#avisos")
        again = av.locator(".field", has_text="Avisar de novo se não tomar")
        check(await again.locator(".pick.on").inner_text() == "30 min", "Avisar de novo: 30 min")
        care = av.locator(".field:has(> .flabel:text-is('Quem cuida'))")
        for label, n in [("15 min depois", 15), ("1 hora", 60), ("Não", 0), ("30 min", 30)]:
            await again.locator(".pick", has_text=label).click()
            await wait_for(lambda n=n: st.stored()["app"]["alerts"]["late"] == n, f"{label}: saved ({n})")
            # 1.178.0 (o dono: "Recebe os atrasos de todos. comentário inutil"): embaixo do Quem cuida, nada
            await A.wait_for_timeout(300)
            check(await care.locator(".field-hint").count() == 0, f"{label}: nothing under Quem cuida")
        # Quem cuida: people (those with a phone), more than one or another one
        check([x.strip() for x in await care.locator(".pick").all_inner_texts()] == ["Aurora", "Davi"] and await care.locator(".pick[aria-pressed='true']").inner_text() == "Davi", "Quem cuida: the people with a phone, Davi on")
        await care.locator(".pick", has_text="Aurora").click()
        await wait_for(lambda: st.stored()["app"]["alerts"]["caregivers"] == ["Davi", "Aurora"], "both")
        await care.locator(".pick", has_text="Davi").click()
        await wait_for(lambda: st.stored()["app"]["alerts"]["caregivers"] == ["Aurora"], "only Aurora")
        check(await care.locator(".pick[aria-pressed='true']").count() == 1, "one on")
        # off: no phone alerts, the choices leave the screen
        await av.locator("input[aria-label='Avisar no celular']").uncheck()
        await wait_for(lambda: st.stored()["app"]["alerts"]["meds"] is False, "Avisar no celular off: saved")
        check(await av.locator(".aviso-test").count() == 0 and await av.locator(".field", has_text="Quem cuida").count() == 0 and await av.locator(".field", has_text="Avisar de novo").count() == 0, "no Testar, no Avisar de novo, no Quem cuida")
        await open_more(a, "Família"); await A.wait_for_timeout(500)
        check("celular" not in await people.inner_text(), "Família: no phones in the lines")
        await abre("Mimi")
        check(await campo.count() == 0 and await sheet.locator(".field").count() > 2, "nor in the window (1.99.0: the other choices stay)")
        await fecha()
        await open_more(a, "Opções"); await A.wait_for_timeout(500)
        await av.locator("input[aria-label='Avisar no celular']").check()
        await wait_for(lambda: st.stored()["app"]["alerts"] == {"meds": True, "late": 30, "caregivers": ["Aurora"]}, "on again, the choices kept")
        check(not errs, f"no page errors {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop()
summary()
