# CronologIA 1.231.0 (CR-R41): a conta e a rotina de todo mês no último dia do mês ou no último dia útil: os botões embaixo do Todo
# mês, a primeira data que vai sozinha para o dia certo, a regra no Home Assistant, o nome da repetição e o abrir para editar; em 390,
# 320 e 1280 px. A casa do HA simulado.
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

hoje = datetime.date.today()
C = "calendar.casa"
UTIL, ULTIMO = "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", "FREQ=MONTHLY;BYMONTHDAY=-1"
def fim(n, util):
    """O último dia (ou o último de segunda a sexta) do mês daqui a n."""
    y, m = divmod(hoje.year * 12 + hoje.month - 1 + n + 1, 12)
    d = datetime.date(y, m + 1, 1) - datetime.timedelta(days=1)
    while util and d.weekday() > 4: d -= datetime.timedelta(days=1)
    return d
def seis(util):
    """Os seis próximos: o deste mês, se ainda vem."""
    return [d.isoformat() for d in (fim(n, util) for n in range(8)) if d >= hoje][:6]
st = Stack("crfim")
ate = (hoje + datetime.timedelta(days=260)).isoformat() + "T00:00:00-03:00"
def evs(nome): return st.events(C, hoje.isoformat() + "T00:00:00-03:00", ate, nome)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app"); sheet = a.locator(".sheet"); botoes = sheet.locator(".no-mes .pick")
        for tipo, nome, qual, regra, util in (("conta", "Aluguel", "Último dia útil", UTIL, True), ("rotina", "Conferir o extintor", "Último dia do mês", ULTIMO, False)):
            await a.evaluate("(el, kind) => el._openKindForm({ kind })", tipo); await A.wait_for_timeout(500)
            await sheet.locator(".ev-title-input").fill(nome)
            if tipo == "conta": await sheet.locator(".money input").fill("900,00")
            else: await sheet.locator(".seg-grid button", has_text="Todo mês").click()
            await A.wait_for_timeout(300)
            nomes = [" ".join(x.split()) for x in await botoes.all_inner_texts()]
            check(len(nomes) == 3 and nomes[0].startswith("No dia ") and nomes[1:] == ["Último dia do mês", "Último dia útil"], f"{tipo}: em que dia do mês ({nomes})")
            await botoes.filter(has_text=qual).click(); await A.wait_for_timeout(300)
            check(await botoes.filter(has_text=qual).get_attribute("aria-checked") == "true", f"{tipo}: {qual}")
            for w in (320, 1280, 390):
                await A.set_viewport_size({"width": w, "height": 844}); await A.wait_for_timeout(300)
                m = await sheet.evaluate("(s) => { const q = s.getBoundingClientRect(), b = [...s.querySelectorAll('.no-mes .pick')].map((x) => x.getBoundingClientRect()); return [b.every((r) => r.right <= q.right && r.left >= q.left), new Set(b.map((r) => Math.round(r.height))).size, [...s.querySelectorAll('.no-mes .pick span')].every((x) => x.scrollWidth <= x.clientWidth + 1)]; }")
                check(m == [True, 1, True], f"{tipo}, {w} px: os três cabem, da mesma altura ({m})")
            await botoes.first.scroll_into_view_if_needed(); await A.screenshot(path=f"{SP}/shots/crfim-{tipo}-390.png")
            await sheet.locator(".sheet-actions .btn.primary", has_text="Adicionar").click()
            await wait_for(lambda: [e["start"][:10] for e in evs(nome)][:6] == seis(util), f"{tipo}: cada mês no dia certo")
            check(all(e["rrule"] == regra for e in evs(nome)), f"{tipo}: a regra no Home Assistant ({regra})")
            # a ficha diz a repetição; o Editar abre no mesmo botão
            async def achou(): return await a.evaluate("(el, n) => (el._ix().catalog || []).some((x) => x.summary === n)", nome)
            await wait_for(achou, f"{tipo}: no app")
            await a.evaluate("(el, n) => el._openIndexItem(el._ix().catalog.find((x) => x.summary === n))", nome); await A.wait_for_timeout(600)
            t = " ".join((await sheet.inner_text()).split())
            check(f"Todo mês, {'no último dia útil' if util else 'no último dia'}" in t, f"{tipo}: o nome da repetição ({t[:160]!r})")
            await sheet.locator(".btn", has_text="Editar").click(); await A.wait_for_timeout(600)
            check(await botoes.filter(has_text=qual).get_attribute("aria-checked") == "true", f"{tipo}: o Editar abre em {qual}")
            await a.evaluate("(el) => el._closeSheet(true)"); await A.wait_for_timeout(300)
        check(not errs, f"sem erros na página {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop()
summary()
