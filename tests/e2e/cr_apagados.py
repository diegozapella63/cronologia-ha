# CronologIA 1.231.0 (CR-R43 e CR-R48), Mais › Configurações › Dados: os Apagados dos últimos 30 dias (o Trazer de volta, e o Desfazer
# de quem acabou de apagar) e a Limpeza do Google, com as cópias antigas de rotinas; em 390, 320 e 1280 px. A casa do HA simulado.
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright
from mais_lib import open_more

today = datetime.date.today()
D = lambda n: (today + datetime.timedelta(days=n)).isoformat()
T = lambda n, h, m=0: f"{D(n)}T{h:02d}:{m:02d}:00-03:00"
br = lambda n: "/".join(reversed(D(n).split("-")))
P, G = "calendar.pessoal", "calendar.familia"  # o segundo é do Google: só cria e apaga
st = Stack("crapag", fake_env={"FAKE_EXTRA_CALENDARS": "1"})
COPIAS = [("Trocar as toalhas", 2, (-1, -4, -7, -10)), ("Trocar as toalhas", -1, (-4, -7, -10)), ("Trocar as toalhas", -4, (-7, -10)), ("Trocar as toalhas", -7, (-10,)),
          ("Limpar a geladeira", 5, (-2, -9, -16)), ("Limpar a geladeira", -2, (-9, -16)), ("Limpar a geladeira", -9, (-16,))]
COPIAS = [{"summary": nome, "start": D(n), "end": D(n + 1), "description": f"#rotina\nQuem faz: Davi\nVolta: 3 dias depois de feita\nFeito em: {', '.join(br(x) for x in feitos)}"} for nome, n, feitos in COPIAS]
st.create(P, {"summary": "Jantar com amigos", "dtstart": T(1, 20), "dtend": T(1, 22), "location": "Restaurante Lume"})
def dias(cal, nome): return sorted(e["start"][:10] for e in st.events(cal, T(-20, 0), T(20, 0), nome))

# nada para fora do cartão nem da janela, e os botões do cartão na mesma altura
CABE = """(sel) => { const c = document.querySelector('cronologia-app').shadowRoot.querySelector(sel), q = c.getBoundingClientRect(), b = [...c.querySelectorAll('.btn')].map((x) => x.getBoundingClientRect());
  const fora = [...c.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > q.right + 1 || r.left < q.left - 1); }).map((e) => e.className || e.tagName);
  return [fora.slice(0, 3), new Set(b.map((r) => Math.round(r.height))).size, document.documentElement.scrollWidth <= innerWidth]; }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme="dark")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app"); sheet = a.locator(".sheet"); linhas = sheet.locator(".data-item")
        async def aviso(texto):
            async def tem(): return texto in await a.locator(".toast").inner_text()
            await wait_for(tem, f"o aviso: {texto}")
        async def dados(): await open_more(a, "Dados"); await A.wait_for_timeout(400)

        # 1. Apagados: vazio; depois o evento apagado no Calendário, e o Trazer de volta
        await dados()
        await a.locator("#apagados .btn", has_text="Ver apagados").click(); await A.wait_for_timeout(500)
        check("Nada apagado nos últimos 30 dias." in await sheet.inner_text(), "Apagados, sem nenhum")
        await sheet.locator(".icon-btn[aria-label=Fechar]").click(); await A.wait_for_timeout(300)
        await a.locator(".tab", has_text="Calendário").click(); await A.wait_for_timeout(400)
        await a.locator(".seg.compact button", has_text="Lista").click(); await A.wait_for_timeout(900)
        await a.locator(".panel.agenda .ev-row", has_text="Jantar com amigos").first.click(); await A.wait_for_timeout(400)
        await sheet.locator(".btn.danger[aria-label='Apagar']").click(); await A.wait_for_timeout(300)
        await sheet.locator(".sheet-actions .btn.danger", has_text="Apagar").click()
        await wait_for(lambda: dias(P, "Jantar") == [], "apagado no Home Assistant")
        await aviso("Evento apagado")
        check(await a.locator(".toast button", has_text="Desfazer").count() == 1, "o aviso com o Desfazer")
        await dados()
        await a.locator("#apagados .btn", has_text="Ver apagados").click()
        async def um(): return await linhas.count() == 1
        await wait_for(um, "Apagados: uma linha")
        t = " ".join((await linhas.first.inner_text()).split())
        check(t == f"Jantar com amigos Evento · {br(1)} às 20:00 · apagado em {br(0)[:5]} Trazer de volta", f"o nome, o que era e quando saiu ({t!r})")
        await A.screenshot(path=f"{SP}/shots/crapag-390.png")
        await linhas.first.locator(".btn", has_text="Trazer de volta").click()
        await aviso("De volta no calendário Pessoal")
        await wait_for(lambda: dias(P, "Jantar") == [D(1)], "de volta no Home Assistant, uma vez")
        check(st.events(P, T(0, 0), T(3, 0), "Jantar")[0].get("location") == "Restaurante Lume", "com o lugar")
        check("Nada apagado nos últimos 30 dias." in await sheet.inner_text(), "e sai da lista")
        await sheet.locator(".icon-btn[aria-label=Fechar]").click(); await A.wait_for_timeout(300)

        # 2. as cópias antigas no Google (criadas pelo app, que assim acompanha o calendário): a frase, a lista e o Tirar
        card = a.locator("#copias")
        check(await card.count() == 0, "sem cópias, nada de Limpeza")
        await a.evaluate("async (el, [cal, evs]) => { for (const e of evs) await el.api.createEvent(cal, e); }", [G, COPIAS])
        await card.locator("text=5 cópias antigas de rotinas no Google.").wait_for(timeout=15000)
        t = " ".join((await card.inner_text()).split())
        check(t == "Limpeza do Google 5 cópias antigas de rotinas no Google. Ver as cópias Tirar do Google", f"o cartão das cópias ({t!r})")
        await card.locator(".btn", has_text="Ver as cópias").click()
        async def cinco(): return await linhas.count() == 5
        await wait_for(cinco, "Ver as cópias: as cinco")
        l = [" ".join(x.split()) for x in await linhas.all_inner_texts()]
        check(l == [f"Limpar a geladeira {br(-9)}", f"Limpar a geladeira {br(-2)}", f"Trocar as toalhas {br(-7)}", f"Trocar as toalhas {br(-4)}", f"Trocar as toalhas {br(-1)}"], f"o nome e o dia de cada uma ({l})")
        await A.screenshot(path=f"{SP}/shots/crapag-copias-390.png")
        await sheet.locator(".icon-btn[aria-label=Fechar]").click(); await A.wait_for_timeout(300)
        for w in (320, 1280, 390):
            await A.set_viewport_size({"width": w, "height": 844}); await A.wait_for_timeout(500)
            for sel in ("#apagados", "#copias"):
                m = await A.evaluate(CABE, sel)
                check(m == [[], 1, True], f"{w} px: {sel} cabe, com os botões da mesma altura ({m})")
            await card.scroll_into_view_if_needed(); await A.screenshot(path=f"{SP}/shots/crapag-dados-{w}.png")
        await card.locator(".btn.danger", has_text="Tirar do Google").click(); await A.wait_for_timeout(400)
        t = await sheet.inner_text()
        check("Tirar 5 cópias do Google?" in t and "As rotinas de verdade e o que já foi feito ficam como estão." in t, f"a confirmação diz quantas ({t!r})")
        await sheet.locator(".btn", has_text="Cancelar").click(); await A.wait_for_timeout(400)
        check(len(dias(G, "Trocar as toalhas")) == 4, "Cancelar: todas lá")
        await card.locator(".btn.danger", has_text="Tirar do Google").click(); await A.wait_for_timeout(400)
        await sheet.locator(".sheet-actions .btn.danger", has_text="Tirar do Google").click()
        await aviso("5 cópias saíram do Google")
        await wait_for(lambda: (dias(G, "Trocar as toalhas"), dias(G, "Limpar a geladeira")) == ([D(2)], [D(5)]), "no Google ficam só as de verdade")
        await card.wait_for(state="detached")
        check(await a.locator("#apagados").count() == 1 and await sheet.count() == 0, "sem cópias, o cartão sai da tela")
        check(not errs, f"sem erros na página {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop()
summary()
