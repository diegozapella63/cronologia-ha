# CronologIA 1.191.0 (o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e outro card no final
# das rotinas menos realizadas, exemplo, eu posso ter uma rotina a cada 30 dias, mas se estou pulando ela faz 4 meses, eu
# não fiz nada nela. Pensa em algo»): os cartões Mais puladas e Esquecidas no fim de Mais › Rotinas, com o Fazer hoje e o
# Mudar a frequência em cada linha, no celular (um embaixo do outro) e no computador (lado a lado, da mesma altura); o
# Abrir tudo também fecha os dois.
# E (o dono, com a foto do painel do CorrerIA numa TV: «Fixei o correria e quando abri a tarefa ficou feio assim»): com a
# Conversa aberta e fixada (?painel=1&conversa=1), a ficha de uma rotina abre no lugar livre à esquerda da Conversa, sem
# encostar nela, com o Quem fez de 50 px (o Todos também), o Pular e o Amanhã iguais, o Duplicar e o Editar iguais e a
# lixeira à esquerda. As rotinas são as da casa do HA simulado (inventadas); as pessoas, Ana e Beto.
import os, sys, asyncio, datetime
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, summary
from mais_lib import open_more
from playwright.async_api import async_playwright

st = Stack("cresq", data={"app": {"who_pick": True, "score": {"enabled": True, "participants": ["Ana", "Beto"], "period": "semana"}}})
HOJE = datetime.datetime.now(ZoneInfo("America/Sao_Paulo")).date()
# a cada 30 dias, desde 89 dias atrás, nunca feita: a próxima é amanhã (o Fazer hoje aparece)
st.create("calendar.casa", {"summary": "Limpar filtro", "dtstart": (HOJE - datetime.timedelta(days=89)).isoformat(), "dtend": (HOJE - datetime.timedelta(days=88)).isoformat(), "rrule": "FREQ=DAILY;INTERVAL=30", "description": "#rotina\nQuem faz: Ana\nPontos: 10"})

# Pular duas vezes da caixa de areia (a cada 3 dias, desde 9 dias atrás): as duas de antes de hoje
PULAR = """async () => { const el = document.querySelector('cronologia-app'); const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const vezes = el._store.query(new Date(hoje.getTime() - 12 * 86400000), hoje).filter((e) => e.summary === 'Limpar a caixa de areia').sort((x, y) => x.start - y.start);
  for (const e of vezes.slice(0, 2)) await el.api.skipCheck(e.key); return vezes.length; }"""
CAIXA = "(el) => { const r = (q) => { const x = el.renderRoot.querySelector(q); if (!x) return null; const b = x.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }; return [r('#cat-puladas'), r('#cat-esquecidas')]; }"


async def rotinas(A, a):
    await open_more(a, "Rotinas", 800)
    await a.locator("#cat-esquecidas").wait_for(timeout=8000)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        for w, h in ((390, 844), (1280, 900)):
            tag = f"{w} px"
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w < 1000 else 1, timezone_id="America/Sao_Paulo", locale="pt-BR")
            ctx.set_default_timeout(8000)
            A = await ctx.new_page()
            A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL); await A.wait_for_timeout(1800)
            a = A.locator("cronologia-app")
            if w < 1000:
                n = await A.evaluate(PULAR)
                check(n >= 3, f"a caixa de areia na agenda ({n} vezes)")
                await A.wait_for_timeout(800)
            await rotinas(A, a)
            pul, esq = a.locator("#cat-puladas"), a.locator("#cat-esquecidas")
            await wait_for_text(pul, "Limpar a caixa de areia")
            tp, te = await pul.inner_text(), await esq.inner_text()
            check("Mais puladas" in tp and "pulada 2 vezes em 90 dias" in tp and "nunca feita" in tp, f"{tag}: Mais puladas, com quantas vezes e quando foi feita ({tp[:120]!r})")
            check("Esquecidas" in te and "Lavar a louça" in te and "Todo dia" in te and "nunca feita" in te, f"{tag}: Esquecidas, com a frequência e o nunca feita ({te[:160]!r})")
            check("Limpar filtro" in te and "A cada 30 dias" in te, f"{tag}: a de 30 dias, nunca feita em 89 dias")
            # a pior primeiro (a louça, 20 dias de todo dia, antes do resto)
            nomes = [t.strip() for t in await esq.locator(".esq-row .label").all_inner_texts()]
            check(nomes and nomes[0] == "Lavar a louça", f"{tag}: a pior primeiro ({nomes})")
            late = await esq.locator(".esq-row .hint .late").first.evaluate("(x) => getComputedStyle(x).color")
            normal = await esq.locator(".esq-row .hint").first.evaluate("(x) => getComputedStyle(x).color")
            check(late != normal, f"{tag}: o atraso em vermelho ({late})")
            check(await esq.locator(".esq-anel .ring2").count() == len(nomes), f"{tag}: o anel quantos de quantos em cada uma")
            # os dois cartões: no fim, depois das seções
            caixas = await a.evaluate(CAIXA)
            fim = await a.evaluate("(el) => { const s = [...el.renderRoot.querySelectorAll('.panel.cat-sec:not(.esq-card)')].pop(); return s.getBoundingClientRect().bottom; }")
            check(caixas[0][1] >= fim - 1, f"{tag}: no fim de Mais › Rotinas")
            if w < 1000:
                check(caixas[1][1] > caixas[0][1] + caixas[0][3] - 1 and abs(caixas[0][2] - caixas[1][2]) < 2, f"{tag}: um embaixo do outro ({caixas})")
                larg = await A.evaluate("() => document.documentElement.scrollWidth")
                check(larg <= w, f"{tag}: nada passa da largura ({larg})")
            else:
                check(abs(caixas[0][1] - caixas[1][1]) < 2 and caixas[1][0] > caixas[0][0] + caixas[0][2] and abs(caixas[0][3] - caixas[1][3]) < 2, f"{tag}: lado a lado, da mesma altura ({caixas})")
            # os botões de cada linha: do mesmo tamanho, na mesma altura
            par = esq.locator(".esq-linha", has_text="Limpar filtro").locator(".esq-acoes.two")
            bs = [await x.bounding_box() for x in await par.locator(".btn").all()]
            check(len(bs) == 2 and abs(bs[0]["width"] - bs[1]["width"]) < 2 and abs(bs[0]["y"] - bs[1]["y"]) < 1 and all(abs(x["height"] - 50) < 1.5 for x in bs), f"{tag}: Fazer hoje e Mudar a frequência do mesmo tamanho, 50 px ({[round(x['width']) for x in bs]})")
            await A.screenshot(path=f"{SP}/shots/cresq-rotinas-{w}.png", full_page=True)
            await pul.screenshot(path=f"{SP}/shots/cresq-puladas-{w}.png")
            await esq.screenshot(path=f"{SP}/shots/cresq-esquecidas-{w}.png")
            # o Abrir tudo e o Fechar tudo também cuidam dos dois
            dt = a.locator(".cat-busca .dobrar-tudo")
            if "Fechar" not in (await dt.inner_text()): await dt.click(); await A.wait_for_timeout(200)
            await dt.click(); await A.wait_for_timeout(300)
            check("fechada" in (await pul.get_attribute("class")).split() and "fechada" in (await esq.get_attribute("class")).split(), f"{tag}: o Fechar tudo fecha os dois")
            await dt.click(); await A.wait_for_timeout(300)
            check("fechada" not in (await esq.get_attribute("class")).split(), f"{tag}: o Abrir tudo abre")
            if w >= 1000:
                # Mudar a frequência: o Editar da rotina
                await esq.locator(".esq-freq").first.click(); await A.wait_for_timeout(600)
                f = await a.evaluate("(el) => el._form && [el._form.mode, el._form.title]")
                check(await a.locator(".sheet").count() == 1 and f == ["edit", "Lavar a louça"], f"{tag}: Mudar a frequência abre o Editar da rotina ({f})")
                await A.keyboard.press("Escape"); await A.wait_for_timeout(400)
                if await a.locator(".sheet").count(): await A.keyboard.press("Escape"); await A.wait_for_timeout(400)
                # Fazer hoje: a de amanhã vem para hoje (e a linha perde o botão)
                linha = esq.locator(".esq-linha", has_text="Limpar filtro")
                await linha.locator(".esq-hoje").click(); await A.wait_for_timeout(1200)
                hoje = [e for e in st.events("calendar.casa", HOJE.isoformat() + "T00:00:00-03:00", (HOJE + datetime.timedelta(days=1)).isoformat() + "T00:00:00-03:00", "Limpar filtro")]
                check(len(hoje) == 1, f"{tag}: Fazer hoje traz a de amanhã para hoje ({len(hoje)})")
                await wait_for(lambda: linha.locator(".esq-hoje").count(), 0)
                check(await linha.locator(".esq-hoje").count() == 0, f"{tag}: e o Fazer hoje some da linha")
            await ctx.close()

        # a ficha ao lado da Conversa fixada do CorrerIA
        ctx = await b.new_context(viewport={"width": 1920, "height": 1080}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page()
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL + "?painel=1&conversa=1"); await A.wait_for_timeout(2000)
        a = A.locator("cronologia-app")
        await A.evaluate("postMessage({conversa: {aberta: true, fixa: true}}, location.origin)"); await A.wait_for_timeout(500)
        slot = await a.locator("#lugar-conversa").bounding_box()
        check(slot is not None and slot["width"] > 200, f"a Conversa aberta e fixada: o lugar dela ({slot})")
        ABRIR = "(nome) => { const el = document.querySelector('cronologia-app'); const r = (el._ix().routines || []).find((x) => x.summary === nome && !x.done); if (r) el._openIndexItem(r); return !!r; }"
        aberta = await A.evaluate(ABRIR, "Tirar o lixo")
        await A.wait_for_timeout(600)
        sh = a.locator(".sheet")
        box = await sh.bounding_box() if await sh.count() else None
        check(aberta and box is not None, "a ficha de uma rotina de hoje abre")
        if box:
            fora = box["x"] + box["width"] <= slot["x"] - 8 or box["x"] >= slot["x"] + slot["width"]
            check(fora and box["x"] >= 0, f"a ficha não fica embaixo da Conversa ({box['x']:.0f}+{box['width']:.0f} até {slot['x']:.0f})")
            meio = box["x"] + box["width"] / 2
            check(abs(meio - (slot["x"] - 16) / 2) < 12, f"no meio do lugar livre ({meio:.0f})")
            who = [await x.bounding_box() for x in await sh.locator(".who-grid.inline .who-btn").all()]
            check(len(who) == 3 and all(abs(x["height"] - 50) < 1.5 for x in who), f"Quem fez: Ana, Beto e Todos com 50 px ({[round(x['height']) for x in who]})")
            check(len(who) == 3 and abs(who[0]["width"] - who[1]["width"]) < 2 and abs(who[0]["y"] - who[1]["y"]) < 1 and who[2]["y"] > who[0]["y"], "as duas pessoas iguais na linha de cima, o Todos embaixo")
            later = [await x.bounding_box() for x in await sh.locator(".kind-later > .btn").all()]
            check(len(later) >= 2 and max(x["width"] for x in later) - min(x["width"] for x in later) < 2 and len({round(x["y"]) for x in later}) == 1, f"Pular e Amanhã iguais, numa linha ({[round(x['width']) for x in later]})")
            pe = [await x.bounding_box() for x in await sh.locator(".sheet-actions > .btn").all()]
            check(len(pe) == 3 and pe[0]["x"] < pe[1]["x"] and abs(pe[0]["width"] - 50) < 1.5 and abs(pe[1]["width"] - pe[2]["width"]) < 2, f"a lixeira quadrada à esquerda, Duplicar e Editar iguais ({[round(x['width']) for x in pe]})")
            await A.screenshot(path=f"{SP}/shots/cresq-ficha-conversa.png")
        await A.keyboard.press("Escape"); await A.wait_for_timeout(400)
        # sem a Conversa: no meio da tela, como sempre
        await A.evaluate("postMessage({conversa: {aberta: false}}, location.origin)"); await A.wait_for_timeout(500)
        await A.evaluate(ABRIR, "Tirar o lixo"); await A.wait_for_timeout(600)
        box2 = await a.locator(".sheet").bounding_box() if await a.locator(".sheet").count() else None
        livre = await a.evaluate("(el) => el.hasAttribute('chat-lado')")
        check(box2 is not None and not livre and box2["x"] + box2["width"] / 2 > 960, f"sem a Conversa, a ficha como sempre ({box2 and round(box2['x'])})")
        await ctx.close()
        check(not errs, f"sem erros na página {errs[:2]}")
        await b.close()
    st.stop()
    summary()


async def wait_for(fn, alvo, tries=24):
    for _ in range(tries):
        if await fn() == alvo: return
        await asyncio.sleep(0.25)


async def wait_for_text(loc, t, tries=32):
    for _ in range(tries):
        try:
            if t in await loc.inner_text(): return
        except Exception: pass
        await asyncio.sleep(0.25)

asyncio.run(main())
