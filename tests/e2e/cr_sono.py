# CronologIA 1.232.0 (a ideia CR-R49, aprovada pelo dono em 25/12): Integrações › Google Health. O cartão só existe quando o Home
# Assistant tem a integração, e vem desligado; ligado, a noite de cada pessoa aparece no Agora, e cada uma escolhe o aparelho ou
# Não mostrar. A casa é a inventada (Davi e Aurora), com as noites inventadas do dev/fake-ha.mjs (FAKE_SONO=1).
import os as _os
import asyncio, json, os, shutil, subprocess, time, urllib.request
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
data = f"{SP}/crs-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
def liga(sono):
    ps = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media", **({"FAKE_SONO": "1"} if sono else {})), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)]
    time.sleep(0.8)
    ps.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(1.2)
    return ps
def desliga(ps):
    for x in ps: x.terminate()
    for x in ps: x.wait()
def sensor(entity_id, state):
    urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8123/dev/sono", json.dumps({"entity_id": entity_id, "state": state}).encode(), {"content-type": "application/json"})).read()
LARGO = "() => { const d = document.querySelector('cronologia-app').shadowRoot.querySelector('main'); return document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1; }"
procs = []

async def main():
    global procs
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        async def abrir(largura, tema="dark"):
            ctx = await b.new_context(viewport={"width": largura, "height": 844 if largura < 1000 else 900}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme=tema)
            ctx.set_default_timeout(8000)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/")
            a = pg.locator("cronologia-app")
            await a.locator("main .page").first.wait_for()
            await pg.wait_for_timeout(700)
            return pg, a
        # sem a integração no Home Assistant: nada na tela
        procs = liga(False)
        pg, a = await abrir(390)
        await a.locator(".now-order").click()
        await a.locator(".sheet .oc-row, .sheet [data-card]").first.wait_for()
        check("A noite" not in await a.locator(".sheet").inner_text(), "sem o Google Health, a Ordem dos cartões não tem A noite")
        await pg.keyboard.press("Escape")
        await open_more(a, "Integrações")
        check(await a.locator("#odisseia").count() == 1 and await a.locator("#google-health").count() == 0, "nem as Integrações têm o cartão")
        await pg.context.close()
        desliga(procs)

        procs = liga(True)
        pg, a = await abrir(390)
        numero = lambda: a.evaluate("el => [...el.shadowRoot.querySelectorAll('nav .tab')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        antes = await numero()
        check(await a.locator("#noite").count() == 0, "com a integração, desligado de início: nada no Agora")
        await open_more(a, "Integrações")
        cartao = a.locator("#google-health")
        chave = cartao.locator("input[type=checkbox]")
        check(await chave.count() == 1 and not await chave.is_checked() and await cartao.locator(".sub-box").count() == 0, "Integrações › Google Health: só a chave, desligada")
        await chave.check()
        await cartao.locator(".ai-state.ok").wait_for()
        await cartao.locator(".ai-state", has_text="2 noites de hoje no Agora.").wait_for()
        marcados = lambda: cartao.evaluate("el => [...el.querySelectorAll('.sono-de .field')].map(f => [f.querySelector('.flabel').innerText.trim(), [...f.querySelectorAll('.pick.on')].map(x => x.innerText.trim())])")
        quem = dict(await marcados())
        check(quem.get("Davi") == ["Pulseira Davi"] and quem.get("Aurora") == ["Relógio da Aurora"], f"o aparelho com o nome da pessoa já vem marcado: {quem}")
        await pg.evaluate("() => document.querySelector('cronologia-app').shadowRoot.querySelector('#google-health').scrollIntoView()")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{SP}/shots/crs-config.png")
        await a.locator(".tab", has_text="Agora").click()
        noite = a.locator("#noite")
        await noite.wait_for()
        linhas = [x.split("\n") for x in await noite.locator(".bill").all_inner_texts()]
        linhas = [[t.strip() for t in x if t.strip()] for x in linhas]
        check(len(linhas) == 2 and ["D", "Davi dormiu 7 h 20 min"] == linhas[1][:2] and linhas[1][2].startswith("Das ") and " às " in linhas[1][2], f"uma linha por pessoa: {linhas}")
        check(linhas[0][:2] == ["A", "Aurora dormiu 8 h"], "sem o total do aparelho: o tempo entre as duas horas, sem o tempo acordado")
        check(await numero() == antes, f"o número do Agora não conta as noites ({antes})")
        await noite.scroll_into_view_if_needed()
        await pg.screenshot(path=f"{SP}/shots/crs-agora.png")
        await noite.locator(".bill", has_text="Davi").click()
        folha = a.locator(".sheet")
        await folha.locator(".ev-facts").wait_for()
        await pg.wait_for_timeout(350)
        txt = " ".join((await folha.inner_text()).split())
        check(all(x in txt for x in ("A noite de Davi", "Dormiu: 7 h 20 min", "Sono profundo: 1 h 10 min", "Sono leve: 4 h 20 min", "Sono REM: 1 h 50 min", "Sem dormir: 15 min", "Batimentos em repouso: 58 por minuto", "Variação dos batimentos: 42,5 ms", "Oxigênio no sangue: 96%")), f"a ficha: o que o aparelho mediu: {txt}")
        check("Respiração" not in txt, "o que está fora do ar não aparece")
        await pg.screenshot(path=f"{SP}/shots/crs-ficha.png")
        # um sensor que muda aparece na hora, também com a ficha aberta
        sensor("sensor.dev_sono_davi_respiratory_rate", "14.2")
        await folha.locator(".fact", has_text="Respiração: 14,2 por minuto").wait_for()
        check(True, "a leitura que chega depois entra na ficha aberta")
        sensor("sensor.dev_sono_davi_sleep_end_time", "unknown")
        await folha.locator(".sheet-note", has_text="Nada da noite de hoje.").wait_for()
        await pg.keyboard.press("Escape")
        await folha.wait_for(state="detached")
        check(await noite.locator(".bill").count() == 1, "sem a hora de acordar, a linha sai")
        # cada pessoa esconde a sua
        await open_more(a, "Integrações")
        de = lambda nome: cartao.get_by_role("group", name=f"Google Health de {nome}")
        await de("Aurora").locator(".pick", has_text="Não mostrar").click()
        await cartao.locator(".ai-state", has_text="Nada da noite de hoje.").wait_for()
        check(dict(await marcados()).get("Aurora") == ["Não mostrar"], "Não mostrar fica marcado")
        await a.locator(".tab", has_text="Agora").click()
        await pg.wait_for_timeout(500)
        check(await noite.count() == 0, "e, sem nenhuma noite, o cartão sai do Agora")
        for _ in range(40):  # o arquivo é gravado logo depois
            app = json.load(open(f"{data}/cronologia.json")).get("app", {}) if os.path.exists(f"{data}/cronologia.json") else {}
            if app.get("sono_de"): break
            await pg.wait_for_timeout(100)
        check(app.get("sono_on") is True and app.get("sono_de") == {"Aurora": False}, f"as escolhas ficam gravadas: {app.get('sono_de')}")
        await open_more(a, "Integrações")
        await de("Aurora").locator(".pick", has_text="Relógio da Aurora").click()
        await cartao.locator(".ai-state", has_text="1 noite de hoje no Agora.").wait_for()
        await a.locator(".tab", has_text="Agora").click()
        await a.locator(".now-order").click()
        ordem = a.locator(".sheet")
        await ordem.locator("text=A noite").first.wait_for()
        check(True, "a Ordem dos cartões tem A noite")
        await pg.keyboard.press("Escape")
        for largura, tema in ((320, "dark"), (390, "light"), (1280, "light"), (1280, "dark")):
            pg2, c = await abrir(largura, tema)
            await c.locator("#noite").wait_for()
            check(await pg2.evaluate(LARGO), f"{largura} {tema}: nada passa da largura")
            corte = await c.locator("#noite").evaluate("el => [...el.querySelectorAll('.bill-tx b, .bill-tx small')].filter(x => x.scrollWidth > x.clientWidth + 1).length")
            check(corte == 0, f"{largura} {tema}: nenhum texto cortado")
            await c.locator("#noite").scroll_into_view_if_needed()
            await pg2.screenshot(path=f"{SP}/shots/crs-agora-{largura}-{tema}.png")
            if largura != 390:
                await open_more(c, "Integrações")
                await c.locator("#google-health .sono-de").wait_for()
                await c.locator("#google-health").scroll_into_view_if_needed()
                await pg2.wait_for_timeout(400)
                check(await pg2.evaluate(LARGO), f"{largura} {tema}: Integrações não passa da largura")
                await pg2.screenshot(path=f"{SP}/shots/crs-config-{largura}-{tema}.png")
            await pg2.context.close()
        await open_more(a, "Integrações")
        await chave.uncheck()
        await a.locator(".tab", has_text="Agora").click()
        await pg.wait_for_timeout(600)
        check(await noite.count() == 0, "desligada: some do Agora")
        check(not errs, f"sem erros na página {errs[:2]}")
        await b.close()

try:
    asyncio.run(main())
finally:
    for x in procs: x.terminate()
print(f"{n_ok} ok, {len(failed)} falharam", *failed, sep="\n")
raise SystemExit(1 if failed else 0)
