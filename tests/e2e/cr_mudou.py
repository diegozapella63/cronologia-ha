# CronologIA 1.221.0: two people editing the same event: Salvar asks when another one changed or deleted it meanwhile, the Back of the phone goes back to what was typed, and nothing is asked when nothing changed.
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

today = datetime.date.today()
D = lambda n: (today + datetime.timedelta(days=n)).isoformat()
T = lambda n, h, m=0: f"{D(n)}T{h:02d}:{m:02d}:00-03:00"
P, C = "calendar.pessoal", "calendar.casa"
st = Stack("crmu")
def evs(cal, name, a=-20, z=40): return st.events(cal, T(a, 0), T(z, 0), name)
def outra(cal, ev, **muda):
    """Another person changes the event, straight in Home Assistant."""
    novo = {"summary": ev["summary"], "dtstart": ev["start"], "dtend": ev["end"], "description": ev.get("description", ""), "location": ev.get("location", ""), **muda}
    m = st._ws({"type": "calendar/event/update", "entity_id": cal, "uid": ev["uid"], "event": novo})
    assert m.get("success"), m

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, color_scheme="light", has_touch=True)
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app"); sheet = a.locator(".sheet"); titulo = sheet.locator(".ev-title-input")
        opts = sheet.locator(".imp-opt")
        async def toast(): return (await a.locator(".toast").inner_text()) if await a.locator(".toast").count() else ""
        async def cab(): return " ".join((await sheet.locator(".sheet-head h3").inner_text()).split()) if await sheet.count() else ""
        async def fechou(): return await sheet.count() == 0
        async def pergunta(): return "mudou" in await cab() or "saiu do" in await cab()
        rows = lambda name: a.locator(".panel.agenda .ev-row", has_text=name)
        async def editar(name):
            await rows(name).first.click(); await A.wait_for_timeout(400)
            await sheet.locator(".btn", has_text="Editar").click(); await A.wait_for_timeout(400)
        async def salvar():
            await sheet.locator(".btn.primary", has_text="Salvar").click(); await A.wait_for_timeout(700)
        await a.locator(".tab", has_text="Calendário").click(); await A.wait_for_timeout(400)
        await a.locator(".seg.compact button", has_text="Lista").click(); await A.wait_for_timeout(900)

        # nothing changed meanwhile: nothing is asked (one with an hour, one of all day, one that repeats, and one of each model)
        for nome in ["Cinema", "Aniversário da Ana", "Corrida no parque", "Conta de luz", "Trocar o filtro de água"]:
            if not await rows(nome).count():
                check(False, f"{nome} on the list"); continue
            await editar(nome); await salvar()
            check(not await pergunta(), f"{nome}: saved with nothing changed, no question ({await cab()!r})")
            if await sheet.count():  # one that repeats asks which ones
                await opts.first.click()
            await wait_for(fechou, f"{nome}: the window closed")
            await A.wait_for_timeout(400)

        # another person changed it: the question says what; Back goes to the form with what was typed
        cinema = evs(P, "Cinema")[0]
        await editar("Cinema"); await titulo.fill("Cinema às 21h")
        outra(P, cinema, summary="Cinema (Ana comprou)", location="Shopping Sul")
        await salvar()
        check(await cab() == "Este evento mudou" and "Outra pessoa mudou o nome e o local com a sua janela aberta." in await sheet.inner_text(), f"asks ({await cab()!r})")
        await A.screenshot(path=f"{SP}/shots/crmu-mudou.png")
        check(evs(P, "Cinema")[0]["summary"] == "Cinema (Ana comprou)", "nothing saved yet")
        await A.go_back(); await A.wait_for_timeout(500)
        check(await titulo.input_value() == "Cinema às 21h", "the Back of the phone: the form, with what was typed")
        await salvar(); await sheet.locator(".icon-btn[aria-label='Voltar']").click(); await A.wait_for_timeout(500)
        check(await titulo.input_value() == "Cinema às 21h", "the arrow too")
        await salvar(); await opts.filter(has_text="Salvar o meu").click()
        await wait_for(lambda: [e["summary"] for e in evs(P, "Cinema")] == ["Cinema às 21h"], "Salvar o meu: mine is saved")
        await wait_for(fechou, "and the window closes")
        await A.wait_for_timeout(500)
        check(not await A.evaluate("() => !!(history.state && (history.state.rvSheet || history.state.rvSub))"), "no entry of a window left in the history")

        # Ver o novo: the window of the event as it is now
        await A.wait_for_timeout(600)
        cinema = evs(P, "Cinema")[0]
        await editar("Cinema"); await titulo.fill("Cinema às 22h")
        outra(P, cinema, summary="Cinema na sexta")
        await salvar(); await opts.filter(has_text="Ver o novo").click(); await A.wait_for_timeout(500)
        check(await titulo.input_value() == "Cinema na sexta", "Ver o novo: the new one in the window")
        await A.go_back()
        await wait_for(fechou, "Back closes it, with nothing to lose")
        check(await a.locator(".panel.agenda").count() == 1 and evs(P, "Cinema")[0]["summary"] == "Cinema na sexta", "still on the calendar, the new one kept")

        # one that repeats: first the question, then which ones
        pil = [e for e in evs(P, "Pilates") if e["start"][:10] == D(0)][0]
        await A.wait_for_timeout(500)
        await editar("Pilates"); await titulo.fill("Pilates com o Beto")
        outra(P, pil, dtstart=T(-14, 9), dtend=T(-14, 10), rrule="FREQ=WEEKLY", location="Studio novo")
        await salvar()
        check(await pergunta(), "one that repeats: asks too")
        await opts.filter(has_text="Salvar o meu").click(); await A.wait_for_timeout(500)
        check((await cab()).startswith("Mudar evento"), f"then which ones ({await cab()!r})")
        await opts.first.dblclick()
        await wait_for(lambda: [e["start"][:10] for e in evs(P, "Pilates com o Beto")] == [D(0)], "Só este: only today's, once, even with two taps")
        await wait_for(fechou, "and the window closes")

        # deleted meanwhile: add it again, or see the day
        await A.wait_for_timeout(600)
        cinema = evs(P, "Cinema")[0]
        await editar("Cinema"); await titulo.fill("Cinema de novo")
        st._ws({"type": "calendar/event/delete", "entity_id": P, "uid": cinema["uid"]})
        await salvar()
        check(await cab() == "Este evento saiu do calendário", f"deleted by another person ({await cab()!r})")
        await A.screenshot(path=f"{SP}/shots/crmu-saiu.png")
        await opts.filter(has_text="Adicionar de novo").click()
        await wait_for(lambda: [e["summary"] for e in evs(P, "Cinema")] == ["Cinema de novo"], "Adicionar de novo: created with what was typed")
        await wait_for(fechou, "and the window closes")
        # the app of the other person on the Google calendar deletes and creates: another uid, and it is still the same event
        await A.wait_for_timeout(600)
        def refaz(cal, ev, **muda):
            st._ws({"type": "calendar/event/delete", "entity_id": cal, "uid": ev["uid"]})
            novo = {"summary": ev["summary"], "dtstart": ev["start"], "dtend": ev["end"], "description": ev.get("description", ""), "location": ev.get("location", ""), **muda}
            m = st._ws({"type": "calendar/event/create", "entity_id": cal, "event": novo})
            assert m.get("success"), m
        cinema = evs(P, "Cinema")[0]
        await editar("Cinema"); await titulo.fill("Cinema às 20h")
        refaz(P, cinema, summary="Cinema de novo (Beto leva)")
        await salvar()
        check(await cab() == "Este evento mudou" and "Agora é “Cinema de novo (Beto leva)”" in await sheet.inner_text(), f"deleted and created again: it changed, it is not gone ({await cab()!r})")
        await opts.filter(has_text="Salvar o meu").click()
        await wait_for(lambda: [e["summary"] for e in evs(P, "Cinema")] == ["Cinema às 20h"], "Salvar o meu: only mine is left")
        await wait_for(fechou, "and the window closes")

        # only one day of one that repeats, deleted meanwhile: add it again makes only that day
        await A.wait_for_timeout(600)
        dias = lambda: sorted(e["start"][:10] for e in evs(P, "Corrida no parque", 0))
        antes = dias()
        await rows("Corrida no parque").nth(1).click(); await A.wait_for_timeout(400)  # the first one is on its own since the beginning
        await sheet.locator(".btn", has_text="Editar").click(); await A.wait_for_timeout(400)
        await titulo.fill("Corrida no parque com o Beto")
        dela = await a.evaluate("(el) => [el._form.uid, el._form.rid, el._form.date]")
        check(bool(dela[1]) and dela[2] in antes, f"the window of one day of it ({dela})")
        st._ws({"type": "calendar/event/delete", "entity_id": P, "uid": dela[0], "recurrence_id": dela[1]})
        await salvar()
        check(await cab() == "Este evento saiu do calendário" and "Cria só este dia" in await sheet.inner_text(), f"only that day is gone ({await cab()!r})")
        await opts.filter(has_text="Adicionar de novo").click()
        await wait_for(lambda: [(e["start"][:10], bool(e.get("rrule"))) for e in evs(P, "Corrida no parque com o Beto")] == [(dela[2], False)], "Adicionar de novo: only that day, with no repetition")
        check(dias() == antes and len(set(antes)) == len(antes) >= 4, f"every day once, as before ({len(antes)})")
        await wait_for(fechou, "and the window closes")
        check(not errs, f"no page errors {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop()
summary()
