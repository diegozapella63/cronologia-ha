# CronologIA 1.14.0 / ResolvIA 2.12.0: Mais › Integrações › Uso da IA (like the EconomIA).
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, urllib.request, base64
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
IMG = base64.b64encode(open(f"{FIX}/lista.jpg", "rb").read()).decode()
def extract(body):
    req = urllib.request.Request("http://127.0.0.1:8099/api/extract", data=json.dumps(body).encode(), method="POST", headers={"content-type": "application/json"})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())
def sensor(entity, token):
    req = urllib.request.Request(f"http://127.0.0.1:8123/api/states/{entity}", headers={"authorization": f"Bearer {token}"})
    return json.loads(urllib.request.urlopen(req).read())

async def config_tab(root, name):
    """Mais › Configurações › <name>, once Mais is open: Mais is a menu (CronologIA 1.43.0, ResolvIA 2.37.0)
    with Configurações as its last row; before, the tabs were right in Mais."""
    cfg = root.locator(".menu-row, .more-row", has_text="Configurações")
    if not await root.locator(".more-tabs").count() and await cfg.count():
        await cfg.click(); await root.locator(".more-tabs").wait_for(timeout=5000)
    await root.locator(".more-tabs button", has_text=name).click()
async def run(app):
    repo = _os.environ["E2E_" + app.upper()]
    data = f"{SP}/use-{app}"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share")
    # the sensor only with Mais › Integrações › Sensores no Home Assistant on (off by default since CronologIA 1.25 / ResolvIA 2.20)
    json.dump({"app": {"sensors_on": True}} if app == "cronologia" else {"prefs": {"app": {"sensors_on": True}}}, open(f"{data}/{app}.json", "w"))
    token = "dev" if app == "cronologia" else "test"
    fenv = dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media", FAKE_HA_TOKEN=token, FAKE_HA_PORT="8123")
    fake = subprocess.Popen(["node", f"{repo}/dev/fake-ha.mjs"], env=fenv, stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)
    time.sleep(0.6)
    aenv = dict(os.environ, TZ="America/Sao_Paulo", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN=token, DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share", PORT="8099")
    aenv["CRONOLOGIA_DEV" if app == "cronologia" else "RESOLVIA_DEV"] = "1"
    srv = subprocess.Popen(["node", f"{repo}/{app}/rootfs/app/server.js"], env=aenv, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)
    time.sleep(1.2)
    name = "CronologIA" if app == "cronologia" else "ResolvIA"
    try:
        extract({"text": "Dentista amanhã às 10h e reunião sexta às 14h" if app == "cronologia" else "leite, ovos e café"})
        extract({"text": "Aniversário da Ana dia 30" if app == "cronologia" else "arroz e feijão"})
        extract({"images": [{"mime": "image/jpeg", "data": IMG}]})
        u = json.load(open(f"{data}/uso_ia.json"))
        today = max(u["dias"])
        d = u["dias"][today]
        check(d["chamadas"] == 3 and d["tipos"] == {"mensagem": 2, "fotos": 1} and d["imagens"] == 1 and d["tokens"] > 50, f"{name}: 3 calls counted (2 mensagem, 1 fotos, ≈{d['tokens']} tokens)")
        check(len(u["ultimas"]) == 3 and u["ultimas"][0]["tipo"] == "fotos" and u["ultimas"][0]["resultado"] == "ok", f"{name}: last calls, newest first")
        time.sleep(0.6)
        s = sensor(f"sensor.{app}_ia_hoje", token)
        check(s["state"] in ("3", 3) and s["attributes"]["por_tipo"] == {"mensagem": 2, "fotos": 1} and s["attributes"]["friendly_name"] == f"{name}: chamadas de IA hoje", f"{name}: sensor.{app}_ia_hoje published")
        async with async_playwright() as p:
            b = await p.chromium.launch()
            pg = await b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, color_scheme="dark")
            pg.set_default_timeout(8000)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(1500)
            root = pg.locator("cronologia-app") if app == "cronologia" else pg
            await root.locator(".tab", has_text="Mais").click(); await pg.wait_for_timeout(400)
            await config_tab(root, "Integrações"); await pg.wait_for_timeout(900)
            panel = root.locator("#uso-ia")
            await panel.wait_for(timeout=8000)
            tiles = [t.replace("\n", " ") for t in await panel.locator(".uso-tile").all_inner_texts()]
            check(len(tiles) == 3 and tiles[0].upper().startswith("HOJE 3") and "tokens" in tiles[0], f"{name}: tiles ({tiles})")
            check(await panel.locator(".uso-bar").count() == 7 and await panel.locator(".uso-days span").last.inner_text() == "hoje", f"{name}: 7 bars, the last one today")
            check(await panel.locator(".uso-cap").count() == 0, f"{name}: no caption for today, already in its tile")
            await panel.locator(".uso-bar").first.click(); await pg.wait_for_timeout(200)
            check("0 pedidos" in await panel.locator(".uso-cap").inner_text(), f"{name}: tapping a bar shows that day")
            # o dono: "tirar fora esse em 7 dias de todos os apps"
            check(await panel.locator(".uso-kinds").count() == 0 and "Em 7 dias" not in await panel.inner_text(), f"{name}: no Em 7 dias")
            # o dono: "coloca isso dentro de uma sessão de informação retrátil": a dobra fechada de início; aberta, o link
            onde = panel.locator(".uso-onde")
            check(await onde.count() == 1 and not await onde.evaluate("(d) => d.open") and "Google AI Studio" not in await panel.inner_text(), f"{name}: Onde ver o consumo e o saldo, closed at first")
            await onde.locator("summary").click(); await pg.wait_for_timeout(200)
            onde_txt = await onde.inner_text()
            check(onde_txt.startswith("Onde ver o consumo e o saldo") and await onde.locator("a[href='https://aistudio.google.com/']").is_visible(), f"{name}: opened, the link of the provider ({onde_txt.strip()[:80]})")
            ult_d = panel.locator(".uso-ult:not(.uso-onde)")
            # o dono: "separando histórico e consultas em 2 colunas": no computador, os Últimos pedidos já abertos, à direita
            lay = await panel.evaluate("""(p) => { const g = p.parentElement.closest('.cfg-pares') || p.parentElement, h = p.querySelector('.uso-hist').getBoundingClientRect(), u = p.querySelector('.uso-cons').getBoundingClientRect();
  return [innerWidth >= 1000, Math.round(g.getBoundingClientRect().width - p.getBoundingClientRect().width), Math.round(u.left - h.right), Math.round(h.top - u.top), u.top > h.bottom - 1]; }""")
            check((lay[1:4] == [0, 18, 0]) if lay[0] else lay[4], f"{name}: no computador, o Uso da IA na largura toda e o histórico e os Últimos pedidos lado a lado; no celular, um embaixo do outro ({lay})")
            if not await ult_d.evaluate("(d) => d.open"):
                await ult_d.locator("summary").click(); await pg.wait_for_timeout(200)
            check(await ult_d.locator("li").count() == 3 and "Google AI Task" in await ult_d.locator("li").first.inner_text(), f"{name}: last calls listed")
            kinds = (await ult_d.inner_text()).replace("\n", " ")
            # o dono: "tudo que chama a IA precisa ter um nome claro do que é": o nome de cada tipo é o do app (uso-nomes.js)
            check("Ler mensagem colada" in kinds and "Ler fotos e PDF" in kinds and "Mensagens" not in kinds, f"{name}: kinds of call with the names of the app")
            # like the CorrerIA: the last thing in the card, after the notes; the arrow (turned, open) and the clock before the name
            ult = await panel.evaluate("(p) => { const d = p.querySelector('.uso-cons').lastElementChild, ic = [...d.querySelectorAll('summary > svg')], n = p.querySelector('.uso-note'); return [d.tagName, d.className, ic.length, !!n && !!(n.compareDocumentPosition(d) & 4), ic.length ? getComputedStyle(ic[0]).transform : ''] }")
            check(ult[:4] == ["DETAILS", "uso-ult", 2, True] and ", 1, -1," in ult[4], f"{name}: Últimos pedidos at the end of the card, the arrow turned when open ({ult})")
            note = await panel.inner_text()
            check("Google AI Studio" in note and "Cloud Console" not in note and f"sensor.{app}_ia_hoje" not in note, f"{name}: provider link (Gemini); the sensor is in Sensores, not here")
            # o dono: "organizar isso aqui, olha a zona" e "gostei, pode seguir assim no uso da ia para todos os apps": como no CorrerIA
            pos = await panel.evaluate("""(p) => { const y = (s) => { const e = p.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : -1; };
                return { ordem: ['.uso-cap', '.uso-onde', '.uso-note', '.uso-ult:not(.uso-onde)'].map(y), sub: p.querySelectorAll('.uso-sub').length }; }""")
            check(pos["ordem"][0] >= 0 and all(a < b for a, b in zip(pos["ordem"], pos["ordem"][1:])) and pos["sub"] == 0,
                  f"{name}: o dia, a dobra Onde ver o consumo e o saldo com as notas e os Últimos pedidos no fim ({pos})")
            await panel.screenshot(path=f"{SP}/shots/uso-organizado-{app}-390.png")
            sens = await pg.locator("#sensores").inner_text() if await pg.locator("#sensores").count() else ""
            check(f"sensor.{app}_ia_hoje" in sens and "pedidos à IA hoje" in sens and "com erros, limite e tokens" not in sens, f"{name}: Sensores explains the AI sensor")
            await panel.scroll_into_view_if_needed()
            await pg.screenshot(path=f"{SP}/shots/use-{app}.png")
            # AI off: the panel goes away
            await root.locator("input[aria-label='Usar IA']").uncheck(); await pg.wait_for_timeout(800)
            check(await root.locator("#uso-ia").count() == 0, f"{name}: with Usar IA off the panel is hidden")
            if app == "resolvia":
                await root.locator(".tab", has_text="Buscar").click(); await pg.wait_for_timeout(400)
                st = await root.locator(".page").first.inner_text()
                check("acentos" not in st and "Em " in st, "ResolvIA: Buscar without the accents note")
            check(not errs, f"{name}: no page errors {errs}")
            await b.close()
    finally:
        srv.kill(); fake.kill(); time.sleep(0.4)

for app in [a for a in ("cronologia", "resolvia") if a in _os.environ.get("E2E_APPS", "cronologia resolvia").split() and _os.environ.get("E2E_" + a.upper())]:
    asyncio.run(run(app))
print(f"{n_ok} checks passed" if not failed else f"{len(failed)} FAILED, {n_ok} passed")
