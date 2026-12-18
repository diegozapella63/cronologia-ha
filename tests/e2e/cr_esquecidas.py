# CronologIA 1.191.0 (o dono, olhando Mais › Rotinas: «Criar cards no final de Rotinas mais puladas, e outro card no final
# das rotinas menos realizadas, exemplo, eu posso ter uma rotina a cada 30 dias, mas se estou pulando ela faz 4 meses, eu
# não fiz nada nela. Pensa em algo»): os cartões Mais puladas e Esquecidas no fim de Mais › Rotinas, com o Fazer hoje e o
# Mudar a frequência em cada linha, no celular (um embaixo do outro) e no computador (lado a lado, da mesma altura); o
# Abrir tudo também fecha os dois.
# 1.191.1 (o dono, com o print do computador: «deixar uma linha para cada card e deixar em 2 colunas»): cada cartão na
# largura toda, um embaixo do outro; no computador, as rotinas dele em duas colunas, com a linha fina em pé entre elas (até
# embaixo, também com um número ímpar); no celular, uma coluna. E (o dono: «se eu pulei menos de 80% então não tem porque
# aparecer»): nas Mais puladas, só a pulada em 80% ou mais das vezes, com a taxa na linha.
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

# a cada 2 dias, desde 12 dias atrás: pulada 2 vezes e feita 1 (67%), fica de fora das Mais puladas
st.create("calendar.casa", {"summary": "Regar a horta", "dtstart": (HOJE - datetime.timedelta(days=12)).isoformat(), "dtend": (HOJE - datetime.timedelta(days=11)).isoformat(), "rrule": "FREQ=DAILY;INTERVAL=2", "description": "#rotina\nQuem faz: Beto\nPontos: 5"})

# Pular as primeiras vezes de uma rotina dos últimos 12 dias e marcar Feito as seguintes: a caixa de areia (a cada 3 dias,
# desde 9 dias atrás), as duas de antes de hoje, puladas (100%)
PULAR = """async ([nome, pular, fazer]) => { const el = document.querySelector('cronologia-app'); const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const vezes = el._store.query(new Date(hoje.getTime() - 12 * 86400000), hoje).filter((e) => e.summary === nome).sort((x, y) => x.start - y.start);
  for (const e of vezes.slice(0, pular)) await el.api.skipCheck(e.key);
  for (const e of vezes.slice(pular, pular + fazer)) await el.api.setCheck(e.key, true, 'rotina', 'Beto');
  return vezes.length; }"""
CAIXA = "(el) => { const r = (q) => { const x = el.renderRoot.querySelector(q); if (!x) return null; const b = x.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }; return [r('#cat-puladas'), r('#cat-esquecidas'), r('#cat-rotina')]; }"
# as linhas de um cartão: [esquerda, alto, largura, altura, a linha em pé (o box-shadow inset)]
LINHAS = "(c) => [...c.querySelectorAll(':scope > .esq-linha')].map((l) => { const b = l.getBoundingClientRect(); return [b.left, b.top, b.width, b.height, getComputedStyle(l).boxShadow.includes('inset')]; })"


def colunas(tag, nome, ls, duas):
    """No computador, duas colunas na ordem (a da esquerda com a linha em pé, até embaixo); no celular, uma."""
    if not ls:
        return check(False, f"{tag}: {nome} sem linhas")
    if not duas:
        return check(all(abs(x[0] - ls[0][0]) < 1 and abs(x[2] - ls[0][2]) < 1 and not x[4] for x in ls) and all(b[1] >= a[1] + a[3] - 1 for a, b in zip(ls, ls[1:])), f"{tag}: {nome}, uma coluna ({len(ls)} linhas)")
    esq, dir_ = ls[0::2], ls[1::2]
    ok = all(abs(x[0] - ls[0][0]) < 1 and x[4] for x in esq) and all(x[0] >= ls[0][0] + ls[0][2] - 1 and not x[4] for x in dir_)
    ok = ok and all(abs(a[1] - b[1]) < 1 and abs(a[2] - b[2]) < 2 for a, b in zip(esq, dir_))  # cada linha, as duas lado a lado
    # a linha em pé sem falha, da primeira à última da esquerda (com um número ímpar, a última fica sozinha)
    ok = ok and all(abs(b[1] - (a[1] + a[3])) < 1 for a, b in zip(esq, esq[1:]))
    return check(ok, f"{tag}: {nome}, duas colunas com a linha em pé até embaixo ({len(ls)} linhas{', a última sozinha' if len(ls) % 2 else ''})")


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
                n = await A.evaluate(PULAR, ["Limpar a caixa de areia", 2, 0])
                check(n >= 3, f"a caixa de areia na agenda ({n} vezes)")
                n = await A.evaluate(PULAR, ["Regar a horta", 2, 1])
                check(n >= 5, f"a horta na agenda ({n} vezes)")
                await A.wait_for_timeout(800)
            await rotinas(A, a)
            pul, esq = a.locator("#cat-puladas"), a.locator("#cat-esquecidas")
            await wait_for_text(pul, "Limpar a caixa de areia")
            tp, te = await pul.inner_text(), await esq.inner_text()
            check("Mais puladas" in tp and "pulada 2 de 2 vezes (100%) em 90 dias · nunca feita" in tp, f"{tag}: Mais puladas, com a taxa e quando foi feita ({tp[:120]!r})")
            check("Regar a horta" not in tp, f"{tag}: a pulada em menos de 80% das vezes fica de fora (2 de 3)")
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
            # 1.191.1: um embaixo do outro, os dois na largura toda (a das seções de cima), também no computador
            check(caixas[1][1] > caixas[0][1] + caixas[0][3] - 1 and all(abs(c[0] - caixas[2][0]) < 1 and abs(c[2] - caixas[2][2]) < 1 for c in caixas[:2]), f"{tag}: um embaixo do outro, na largura toda ({caixas})")
            for nome, card in (("Mais puladas", pul), ("Esquecidas", esq)):
                colunas(tag, nome, await card.evaluate(LINHAS), w >= 1000)
            if w < 1000:
                larg = await A.evaluate("() => document.documentElement.scrollWidth")
                check(larg <= w, f"{tag}: nada passa da largura ({larg})")
            # os botões de cada linha: do mesmo tamanho, na mesma altura
            par = esq.locator(".esq-linha", has_text="Limpar filtro").locator(".esq-acoes.two")
            bs = [await x.bounding_box() for x in await par.locator(".btn").all()]
            check(len(bs) == 2 and abs(bs[0]["width"] - bs[1]["width"]) < 2 and abs(bs[0]["y"] - bs[1]["y"]) < 1 and all(abs(x["height"] - 50) < 1.5 for x in bs), f"{tag}: Fazer hoje e Mudar a frequência do mesmo tamanho, 50 px ({[round(x['width']) for x in bs]})")
            # a de hoje (a louça, todo dia), só o Mudar a frequência: a largura toda da linha
            so = esq.locator(".esq-linha", has_text="Lavar a louça").locator(".esq-acoes")
            um, linha_b = await so.locator(".btn").bounding_box(), await so.bounding_box()
            check(await so.locator(".btn").count() == 1 and abs(um["width"] - linha_b["width"]) < 1, f"{tag}: um botão só, a largura toda ({round(um['width'])} de {round(linha_b['width'])})")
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
            # 1.206.4: a divisão entre Duplicar e Editar alinha com a dos dois botões de cima (Pular e Amanhã)
            check(len(pe) == 3 and len(later) >= 2 and pe[0]["x"] < pe[1]["x"] < pe[2]["x"] and abs(pe[0]["width"] - 50) < 1.5 and abs(pe[2]["x"] - later[1]["x"]) < 2,
                  f"a lixeira quadrada à esquerda, Duplicar e Editar divididos como Pular e Amanhã ({[round(x['x']) for x in pe]}, {[round(x['x']) for x in later]})")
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
