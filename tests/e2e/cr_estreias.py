# CronologIA 1.228.0 (a ideia OD-R44, aprovada pelo dono em 25/12): Integrações › OdisseIA. O que sai no OdisseIA (o episódio, o
# filme e o jogo) aparece no Agora e no Calendário, só para ler; desligado de início. A casa é inventada (Ana e Beto).
import os as _os
import asyncio, datetime, json, os, shutil, subprocess, time
from playwright.async_api import async_playwright
from mais_lib import open_more
SP = _os.environ["E2E_TMP"]
REPO = _os.environ.get("E2E_CRONOLOGIA", "")
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/cre-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share/odisseia"); os.makedirs(f"{SP}/shots", exist_ok=True)
hoje = datetime.date.today()
dia = lambda n: (hoje + datetime.timedelta(days=n)).isoformat()
json.dump({"app": "odisseia", "nome": "OdisseIA", "versao": "0.86.0", "gravado_em": "2026-11-24T10:00:00-03:00", "painel": "/app/a1b2c3d4_odisseia/", "saem": [
    {"id": "t0000a001", "tipo": "serie", "titulo": "Mar Alto", "episodio": "T1 E6", "dia": dia(0), "quem": ["Ana", "Beto"]},
    {"id": "t0000b001", "tipo": "filme", "titulo": "Rio Lua", "episodio": "", "dia": dia(1), "quem": []},
    {"id": "t0000c001", "tipo": "jogo", "titulo": "Ilha Azul", "episodio": "", "dia": dia(2), "quem": ["Beto"]}]}, open(f"{data}/share/odisseia/integracao.json", "w"))
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)]
time.sleep(0.8)
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
time.sleep(1.2)
LARGO = "() => { const d = document.querySelector('cronologia-app').shadowRoot.querySelector('main'); return document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1; }"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def abrir(largura, tema="dark"):
            ctx = await b.new_context(viewport={"width": largura, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme=tema)
            ctx.set_default_timeout(8000)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/")
            a = pg.locator("cronologia-app")
            await a.locator("main .page").first.wait_for()
            await pg.wait_for_timeout(700)
            return pg, a
        errs = []
        pg, a = await abrir(390)
        check("Mar Alto" not in await a.locator("main").inner_text(), "desligado de início: nada no Agora")
        # o número em vermelho do Agora (o que precisa de alguma ação) não muda com o que sai no OdisseIA
        numero = lambda: a.evaluate("el => [...el.shadowRoot.querySelectorAll('nav .tab')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        antes = await numero()
        await open_more(a, "Integrações")
        cartao = a.locator("#odisseia")
        chave = cartao.locator("input[type=checkbox]")
        check(await chave.count() == 1 and not await chave.is_checked() and await cartao.locator(".sub-box").count() == 0, "Integrações › OdisseIA: só a chave, desligada")
        await chave.check()
        await cartao.locator(".ai-state.ok").wait_for()
        txt = await cartao.inner_text()
        check("Conectado ao OdisseIA 0.86.0" in txt and "3 títulos nos próximos 30 dias." in txt, "ligada: conectado, com quantos saem")
        for _ in range(40):  # o arquivo é gravado logo depois
            gravada = json.load(open(f"{data}/cronologia.json")).get("app", {}).get("odisseia_on") if os.path.exists(f"{data}/cronologia.json") else None
            if gravada: break
            await pg.wait_for_timeout(100)
        check(gravada is True, "a chave fica gravada")
        await pg.screenshot(path=f"{SP}/shots/cre-config.png", full_page=True)
        await a.locator(".tab", has_text="Agora").click()
        await a.locator(".allday").wait_for()
        await pg.wait_for_timeout(500)
        if await a.locator(".ad-chip.more").count(): await a.locator(".ad-chip.more").click()
        chip = a.locator(".allday .ad-chip", has_text="Mar Alto")
        await chip.wait_for()
        check(await numero() == antes, f"o número do Agora não conta o que sai ({antes})")
        check("Rio Lua" not in await a.locator("main").inner_text(), "no Agora, só o de hoje")
        await pg.screenshot(path=f"{SP}/shots/cre-agora.png", full_page=True)
        await chip.click()
        folha = a.locator(".sheet")
        await folha.locator(".ev-facts").wait_for()
        await pg.wait_for_timeout(350)
        txt = await folha.inner_text()
        check(all(x in txt for x in ("Mar Alto", "Episódio T1 E6", "Hoje", "Ana, Beto")), "a ficha: o episódio, o dia e de quem é")
        check(await folha.locator("a.btn[href='/app/a1b2c3d4_odisseia/'][target='_top']").count() == 1, "Abrir o OdisseIA")
        check(await folha.locator("button", has_text="Feito").count() + await folha.locator("button", has_text="Editar").count() + await folha.locator("button", has_text="Apagar").count() == 0, "só para ler: nada de Feito, Editar ou Apagar")
        await pg.screenshot(path=f"{SP}/shots/cre-ficha.png")
        await pg.keyboard.press("Escape")
        for largura in (320, 390, 1280):
            pg2, c = await abrir(largura, "light" if largura == 1280 else "dark")
            await (c.locator(".tab", has_text="Calendário") if largura < 1000 else c.locator(".side-link", has_text="Calendário")).first.click()
            await pg2.wait_for_timeout(500)
            aba = c.locator("[role=tab], .seg button", has_text="Lista").first
            await aba.click()
            linha = c.locator(".ev-row", has_text="Rio Lua").first
            await linha.wait_for()
            check("Estreia do filme" in await linha.inner_text() and "OdisseIA" in await linha.inner_text(), f"{largura}: a linha do filme diz o que é e de onde vem")
            check("Lançamento do jogo" in await c.locator(".ev-row", has_text="Ilha Azul").first.inner_text(), f"{largura}: a do jogo também")
            check(await c.locator(".ev-row", has_text="Mar Alto").first.locator(".ev-done").count() == 0, f"{largura}: sem a marca de feito")
            check(await pg2.evaluate(LARGO), f"{largura}: nada passa da largura")
            await linha.scroll_into_view_if_needed()
            await pg2.screenshot(path=f"{SP}/shots/cre-lista-{largura}.png")
            await pg2.context.close()
        await open_more(a, "Integrações")
        await chave.uncheck()
        await a.locator(".tab", has_text="Agora").click()
        await pg.wait_for_timeout(600)
        check("Mar Alto" not in await a.locator("main").inner_text(), "desligada: some da agenda")
        check(not errs, f"sem erros na página {errs[:2]}")
        await b.close()

try:
    asyncio.run(main())
finally:
    for x in procs: x.terminate()
print(f"{n_ok} ok, {len(failed)} falharam", *failed, sep="\n")
raise SystemExit(1 if failed else 0)
