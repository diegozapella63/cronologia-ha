# CronologIA 1.219.0: o Outro em toda escolha de tempo (o dono: "todos esses casos deve ter uma opção 'Outros' para que a
# pessoa tenha a liberdade total de indicar a cada quantos dias ela quer fazer/ quantas horas"; "filtros por data também
# precisam de um Outro"), no celular e no computador: o placar, o Avisar de novo, o Repetir do evento, a conta, a manutenção, a
# rotina e o Exportar. E, nas mesmas janelas, o nome sempre aberto ("os nomes principais de algo nunca podem ser retraidos") e
# as chaves no Opções do fim ("colocar em um retraivel Opções no final da tela"). A casa do HA simulado, inventada.
import os, sys, asyncio, datetime, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright
from mais_lib import open_more
from pick_lib import pick_date

today = datetime.date.today()
D = lambda n: (today + datetime.timedelta(days=n)).isoformat()

# a linha do Outro: em quantas linhas ela fica, a altura do que se toca, o que passa da borda e o nome cortado
LINHA = """(el, sel) => { const o = el.shadowRoot.querySelector(sel + ' .outro-row');
  if (!o) return null;
  const c = [...o.children].map((e) => e.getBoundingClientRect()), d = o.getBoundingClientRect(), t = [...o.querySelectorAll('input, button')];
  const meios = c.map((b) => (b.top + b.bottom) / 2);
  return { linhas: meios.filter((m, i) => !meios.slice(0, i).some((x) => Math.abs(x - m) < 6)).length,
    alturas: [...new Set(t.map((e) => Math.round(e.getBoundingClientRect().height)))], fora: c.filter((b) => b.right > d.right + 1 || b.left < d.left - 1).length,
    cortados: t.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim()), tela: document.documentElement.scrollWidth - innerWidth }; }"""
# o nome da coisa: sem a seta e sem fechar; os campos da janela, na ordem
CAMPOS = """(el) => { const s = el.shadowRoot.querySelector('.sheet'), n = s.querySelector('.field:has(> .ev-title-input)');
  n.querySelector('.flabel').click();
  return { seta: !!n.querySelector(':scope > .flabel[aria-expanded]'), aberto: !n.classList.contains('shut') && n.querySelector('.ev-title-input').getClientRects().length > 0,
    campos: [...s.querySelectorAll('.field')].filter((f) => f.getClientRects().length && f.querySelector(':scope > .flabel')).map((f) => (f.querySelector(':scope > .flabel').firstElementChild ? f.querySelector(':scope > .flabel').textContent : f.querySelector(':scope > .flabel').textContent).trim()) }; }"""


async def main():
    st = Stack("croutro", data={"app": {"score": {"enabled": True, "participants": ["Davi", "Aurora"], "period": "semana"}, "alerts": {"meds": True, "late": 30}}})
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            for w, h, tema in ((390, 844, "light"), (1280, 900, "dark")):
                largo = w >= 1000
                ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme=tema)
                ctx.set_default_timeout(8000)
                pg = await ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(URL); await pg.wait_for_timeout(1500)
                a = pg.locator("cronologia-app")
                sheet = a.locator(".sheet")
                app = lambda: st.stored()["app"]

                def criado(nome):
                    """O último compromisso criado com esse nome, como foi para o Home Assistant."""
                    ls = [x for x in st.fake_log().splitlines() if x.startswith("event created ") and json.dumps(nome, ensure_ascii=False) in x]
                    return json.loads(ls[-1].split(" ", 3)[3]) if ls else None

                async def linha(sel, dito, linhas):
                    m = await a.evaluate(LINHA, sel)
                    check(m and m["linhas"] <= linhas and m["alturas"] == [50] and not m["fora"] and not m["cortados"] and m["tela"] <= 0, f"{w} px › {dito}: a linha do Outro cabe, com 50 px de altura, sem nome cortado ({m})")

                async def adicionar(tipo, nome):
                    nova = a.locator(".top-acts .btn.nova", has_text="Adicionar")
                    await (nova if await nova.count() and await nova.is_visible() else a.locator(".tab.fab")).click(); await pg.wait_for_timeout(500)
                    if tipo: await sheet.locator(".model", has_text=tipo).click(); await pg.wait_for_timeout(500)
                    await sheet.locator(".ev-title-input").fill(nome)
                    c = await a.evaluate(CAMPOS)
                    check(not c["seta"] and c["aberto"], f"{w} px › {tipo or 'Evento'}: o nome fica sempre aberto, sem a seta")
                    return c["campos"]

                async def guardar(nome, tem, dito):
                    await sheet.locator(".btn.primary", has_text="Adicionar").click()
                    await wait_for(lambda: criado(nome) is not None and tem(criado(nome)), f"{w} px › {dito} ({nome})")
                    await pg.wait_for_timeout(500)

                # ---- Configurações › Opções › Placar: O placar fecha
                await open_more(a, "Opções"); await pg.wait_for_timeout(500)
                placar = a.locator("#placar")
                await placar.locator(".seg button", has_text="Outro").click(); await pg.wait_for_timeout(400)
                num = placar.locator(".outro-row .num-input")
                check(await num.input_value() == "7", f"{w} px › O placar fecha: o Outro abre com o que valia (a semana, 7 dias)")
                await num.fill("10")
                await wait_for(lambda: app()["score"]["period"] == "outro" and app()["score"]["every"] == {"n": 10, "unit": "dias"}, f"{w} px › O placar fecha a cada 10 dias, guardado")
                await linha("#placar", "O placar fecha", 2)  # no computador, o cartão tem meia largura
                await placar.locator(".outro-row .seg button", has_text="semanas").click()
                await wait_for(lambda: app()["score"]["every"] == {"n": 10, "unit": "semanas"}, f"{w} px › a cada 10 semanas")
                await num.fill("99"); await pg.wait_for_timeout(1100)
                check("De 1 a 52 semanas." in await placar.inner_text() and await num.get_attribute("aria-invalid") == "true" and app()["score"]["every"] == {"n": 10, "unit": "semanas"}, f"{w} px › 99 semanas: a faixa embaixo, e nada se grava")
                await placar.scroll_into_view_if_needed(); await pg.screenshot(path=f"{SP}/shots/croutro-{w}-placar.png")
                await placar.locator(".seg button", has_text="Semanal").click()
                await wait_for(lambda: app()["score"]["period"] == "semana", f"{w} px › de volta ao Semanal")
                check(await placar.locator(".outro-row").count() == 0, f"{w} px › e a linha do Outro fecha")

                # ---- Avisos de remédio no celular: Avisar de novo se não tomar
                av = a.locator("#avisos")
                await av.locator(".pick", has_text="Outro").click(); await pg.wait_for_timeout(400)
                num = av.locator(".outro-row .num-input")
                check(await num.input_value() == "30", f"{w} px › Avisar de novo: o Outro abre com os 30 min que valiam")
                await av.locator(".outro-row .seg button", has_text="horas").click()
                await num.fill("2")
                await wait_for(lambda: app()["alerts"]["late"] == 120, f"{w} px › Avisar de novo depois de 2 horas, guardado (120 min)")
                await linha("#avisos", "Avisar de novo", 2)
                await pg.reload(); await pg.wait_for_timeout(1500)
                await open_more(a, "Opções"); await pg.wait_for_timeout(500)
                check((await av.locator(".pick.on").first.inner_text()).strip() == "Outro" and await num.input_value() == "2" and await av.locator(".outro-row .seg button.on").inner_text() == "horas",
                      f"{w} px › recarregada, o Outro marcado, com as 2 horas")
                await av.locator(".pick", has_text="30 min").click()
                await wait_for(lambda: app()["alerts"]["late"] == 30, f"{w} px › de volta aos 30 min")

                # ---- Evento: Repetir
                nome = f"Encontro {w}"
                await adicionar(None, nome)
                await sheet.locator(".rep-seg button", has_text="Outro").click(); await pg.wait_for_timeout(400)
                num = sheet.locator(".outro-row .num-input")
                await linha(".sheet", "Evento", 3 if not largo else 1)
                await sheet.locator(".outro-row .seg button", has_text="dias").click()
                await num.fill("999"); await pg.wait_for_timeout(300)
                check("De 1 a 365 dias." in await sheet.inner_text() and await num.get_attribute("aria-invalid") == "true", f"{w} px › Evento: 999 dias, a faixa embaixo")
                await sheet.locator(".btn.primary", has_text="Adicionar").click(); await pg.wait_for_timeout(700)
                check(criado(nome) is None and await sheet.locator(".ev-title-input").count() == 1, f"{w} px › Evento: fora da faixa não salva, e a janela fica")
                await num.fill("10")
                await sheet.locator(".rep-seg").scroll_into_view_if_needed(); await pg.screenshot(path=f"{SP}/shots/croutro-{w}-evento.png")
                await guardar(nome, lambda e: e.get("rrule") == "FREQ=DAILY;INTERVAL=10", "Evento a cada 10 dias")
                # ao editar, o Outro volta marcado, com o número
                await a.evaluate("(el) => el._go('/')"); await pg.wait_for_timeout(700)
                await a.locator(".ev-row", has_text=nome).first.click(); await pg.wait_for_timeout(500)
                await sheet.locator(".btn", has_text="Editar").click(); await pg.wait_for_timeout(500)
                check(await sheet.locator(".rep-seg button.on").inner_text() == "Outro" and await sheet.locator(".outro-row .num-input").input_value() == "10", f"{w} px › Evento: ao editar, o Outro com os 10 dias")
                await sheet.locator('.sheet-head [aria-label="Fechar"]').click(); await pg.wait_for_timeout(500)

                # ---- Conta
                nome = f"Seguro {w}"
                await adicionar("Conta", nome)
                await sheet.locator(".money input").fill("650,00")
                await sheet.locator(".chip-row .pick", has_text="Outro").first.click(); await pg.wait_for_timeout(400)
                await sheet.locator(".outro-row .seg button", has_text="meses").click()
                await sheet.locator(".outro-row .num-input").fill("6")
                await linha(".sheet", "Conta", 3 if not largo else 1)
                await guardar(nome, lambda e: e.get("rrule", "").startswith("FREQ=MONTHLY;INTERVAL=6"), "Conta a cada 6 meses")

                # ---- Manutenção: A cada e Mostrar na tela inicial, antes da data
                nome = f"Revisar o telhado {w}"
                await adicionar("Manutenção", nome)
                await sheet.locator(".chip-row.cinco .pick", has_text="Outro").click(); await pg.wait_for_timeout(300)
                await sheet.locator(".outro-row .seg button", has_text="dias").click()
                await sheet.locator(".outro-row .num-input").first.fill("45")
                await linha(".sheet", "Manutenção", 3 if not largo else 1)
                await sheet.locator(".seg.seis button", has_text="Outro").click(); await pg.wait_for_timeout(300)
                await sheet.locator(".outro-row .num-input").last.fill("20")
                check("dias antes" in await sheet.locator(".outro-row").last.inner_text(), f"{w} px › Manutenção: 20 dias antes")
                await guardar(nome, lambda e: "A cada: 45 dias" in e.get("description", "") and "Avisar: 20 dias antes" in e.get("description", ""), "Manutenção a cada 45 dias, na tela 20 dias antes")

                # ---- Rotina: o A cada de sempre, com a unidade em botões; o Pular feriados no Opções, o último campo
                nome = f"Regar as plantas {w}"
                campos = await adicionar("Rotina", nome)
                check(campos and campos[-1] == "Opções", f"{w} px › Rotina: o Opções é o último campo ({campos})")
                op = sheet.locator(".field[data-f=opcoes]")
                check(await op.locator("input[aria-label='Pular feriados']").count() == 1 and await sheet.locator("input[aria-label='Pular feriados']").count() == 1, f"{w} px › Rotina: o Pular feriados dentro do Opções")
                await op.locator(":scope > .flabel").click(); await pg.wait_for_timeout(300)
                check(not await op.locator("input[aria-label='Pular feriados']").is_visible(), f"{w} px › Rotina: o Opções fecha pelo título")
                await sheet.locator(".seg-grid button", has_text="A cada").click(); await pg.wait_for_timeout(300)
                await sheet.locator(".outro-row .seg button", has_text="semanas").click()
                await sheet.locator(".outro-row .num-input").fill("3")
                await linha(".sheet", "Rotina", 3 if not largo else 1)
                await sheet.locator(".outro-row").scroll_into_view_if_needed(); await pg.screenshot(path=f"{SP}/shots/croutro-{w}-rotina.png")
                await guardar(nome, lambda e: e.get("rrule", "").startswith("FREQ=WEEKLY;INTERVAL=3"), "Rotina a cada 3 semanas")

                # ---- Exportar agenda: o Outro do período
                await a.evaluate("(el) => el._openExport()"); await pg.wait_for_timeout(600)
                await sheet.locator(".pick", has_text="Outro").click(); await pg.wait_for_timeout(400)
                check(await sheet.locator(".per-datas date-pick").count() == 2, f"{w} px › Exportar: o Outro abre o De e o Até")
                await pick_date(sheet.locator("#exp-de"), D(3))
                await pick_date(sheet.locator("#exp-ate"), D(12))
                href = await sheet.locator("a.btn.primary").get_attribute("href")
                check(f"start={D(3)}" in href and f"end={D(13)}" in href, f"{w} px › Exportar: do dia {D(3)} até o fim do dia {D(12)} ({href[:200]})")
                await pg.screenshot(path=f"{SP}/shots/croutro-{w}-exportar.png")
                await sheet.locator('.sheet-head [aria-label="Fechar"]').click(); await pg.wait_for_timeout(300)
                check(not errs, f"{w} px: nenhum erro na página {errs}")
                await ctx.close()
            await b.close()
    finally:
        st.stop()

asyncio.run(main())
summary()
