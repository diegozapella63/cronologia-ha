import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, urllib.request, re, datetime
from playwright.async_api import async_playwright
from mais_lib import open_more
SP = _os.environ["E2E_TMP"]
REPO = CRONOLOGIA
URL = "http://127.0.0.1:8099/"
n_ok = 0
procs = []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if not c: raise SystemExit(1)
    n_ok += 1
def start():
    for p in procs: p.kill()
    procs.clear(); time.sleep(0.4)
    data = f"{SP}/crd-data"; shutil.rmtree(data, ignore_errors=True)
    os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share")
    env = dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media")
    procs.append(subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=env, stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(0.6)
    # 1.230.0: o backup que se cria sozinho fica para o teste de integração (aqui a lista tem só o do botão)
    aenv = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_BACKUP_MS="3600000", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
    procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=aenv, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(1.0)
    return data
def fake_log(data): return open(f"{data}/fake.log").read()
def stored(data): return json.load(open(f"{data}/cronologia.json"))
def state(entity):
    req = urllib.request.Request(f"http://127.0.0.1:8123/api/states/{entity}", headers={"authorization": "Bearer dev"})
    return json.loads(urllib.request.urlopen(req).read())
def fire(event_type, d):
    req = urllib.request.Request("http://127.0.0.1:8123/dev/fire", data=json.dumps({"event_type": event_type, "data": d}).encode(), method="POST")
    urllib.request.urlopen(req).read()
async def wait_for(fn, label, tries=60):
    for _ in range(tries):
        try:
            if await fn() if asyncio.iscoroutinefunction(fn) else fn(): return check(True, label)
        except Exception: pass
        await asyncio.sleep(0.25)
    check(False, label)


import zipfile, io
async def main():
    data = start()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--lang=pt-BR"])
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", accept_downloads=True)
        ctx.set_default_timeout(8000)
        errs = []
        A = await ctx.new_page()
        A.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
        A.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await A.goto(URL)
        a = A.locator("cronologia-app")
        await a.locator(".panel.meds").wait_for(timeout=10000)
        # some app data: a calendar name/color and the scoreboard
        # Recompensas is turned on in Configurações › Opções (1.155.0; before, Mais › Recompensas)
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(300)
        await open_more(a, "Opções"); await A.wait_for_timeout(400)
        await a.locator("#placar .switch input[aria-label='Usar recompensas']").check()
        await wait_for(lambda: stored(data)["app"].get("score", {}).get("enabled") is True, "scoreboard on")
        await A.wait_for_timeout(400)
        await a.locator("#placar .switch input[aria-label='Marcar pontos em Recompensas']").check(); await A.wait_for_timeout(500)
        await a.locator(".tab", has_text="Recompensas").click(); await A.wait_for_timeout(400)
        await a.locator(".btn", has_text="Pontos avulsos").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet #ex-title").fill("Lavou o carro")
        await a.locator(".sheet .pick.person", has_text="Davi").click()
        await a.locator(".sheet .btn.primary").click()
        await wait_for(lambda: len(stored(data)["score"]["entries"]) == 1, "points saved")
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(300)
        await open_more(a, "Calendários")
        await a.locator(".cal-row", has_text="Pessoal").locator(".tile").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet input[type=text]").fill("Minha agenda")
        await a.locator(".sheet .btn.primary", has_text="Salvar").click(); await A.wait_for_timeout(700)
        await open_more(a, "Dados"); await A.wait_for_timeout(400)
        panel = await a.locator("#dados").inner_text()
        check("Tudo (ZIP)" in panel and "Eventos (CSV)" in panel and "Dados completos (JSON)" in panel and "Agenda (.ics)" in panel and "Criar backup" in panel and "Ver versões" in panel, "Dados panel like the other apps")
        rows = a.locator("#dados .opts > li")
        check(await rows.count() == 4 and all(len(t) > 20 for t in await rows.locator(".ot span").all_inner_texts()), "Exportar: one line per file, each with its explanation")
        bw = [await rows.nth(i).evaluate("e => getComputedStyle(e).borderBottomStyle") for i in range(4)]
        check(bw == ["none"] * 4, f"no lines between the choices, as in the other apps ({bw})")
        # 1.66: the buttons like the GerencIA's (the model of the family): the width of the card on the phone, the same height
        boxes = [await x.bounding_box() for x in await a.locator("#dados .opts .btn, #dados .sec-actions:not(.two) .btn").all()]
        ws, hs = [round(x["width"]) for x in boxes], [round(x["height"]) for x in boxes]
        check(len(boxes) >= 6 and min(ws) >= 300 and max(ws) - min(ws) <= 1 and min(hs) >= 48 and max(hs) - min(hs) <= 1, f"Dados: the buttons the width of the card, the same height ({ws}, {hs})")
        # 1.128.0 (PADROES.md): Criar backup (the only one in the app's color) and Ver backups side by side, the same size;
        # Apagar tudo red
        two = [await x.bounding_box() for x in await a.locator("#dados .sec-actions.two .btn").all()]
        check(len(two) == 2 and round(two[0]["y"]) == round(two[1]["y"]) and abs(two[0]["width"] - two[1]["width"]) <= 1 and two[0]["height"] >= 48, f"Criar backup and Ver backups side by side ({two})")
        check(await a.locator("#dados .btn.primary").count() == 1, "only Criar backup in the app's color")
        red = await a.locator("#zerar .btn", has_text="Apagar tudo").evaluate("b => [getComputedStyle(b).color, getComputedStyle(b).borderTopColor].map(c => { const v = c.match(/[\\d.]+/g).slice(0, 3).map(Number); return c.startsWith('color(') ? v.map(x => x * 255) : v; })")
        check(all(c[0] > c[1] + 60 and c[0] > c[2] + 60 for c in red), f"Apagar tudo red, the text and the border ({red})")
        # exports
        async with A.expect_download(timeout=30000) as dl:  # um download: o arquivo é feito no servidor e pode passar dos 8 s
            await a.locator("#dados a.btn", has_text="Baixar JSON").click()
        d = await dl.value; pth = os.path.join(SP, "crd.json"); await d.save_as(pth)
        j = json.load(open(pth, encoding="utf-8"))
        check(d.suggested_filename.startswith("cronologia-") and j["app_name"] == "CronologIA" and j["calendars"]["calendar.pessoal"]["name"] == "Minha agenda" and len(j["score"]["entries"]) == 1 and "sent" not in j, f"JSON export ({d.suggested_filename})")
        async with A.expect_download(timeout=30000) as dl:  # um download: o arquivo é feito no servidor e pode passar dos 8 s
            await a.locator("#dados a.btn", has_text="Baixar CSV").click()
        d = await dl.value; pth = os.path.join(SP, "crd.csv"); await d.save_as(pth)
        csvt = open(pth, encoding="utf-8").read()
        check(csvt.startswith("﻿Calendário;Título;Início") and "Minha agenda;Dentista" in csvt and ";Remédio;" in csvt, "CSV export of the events (with the model)")
        async with A.expect_download(timeout=30000) as dl:  # um download: o arquivo é feito no servidor e pode passar dos 8 s
            await a.locator("#dados a.btn", has_text="Baixar ZIP").click()
        d = await dl.value; pth = os.path.join(SP, "crd.zip"); await d.save_as(pth)
        z = zipfile.ZipFile(pth); names = z.namelist()
        check("cronologia.json" in names and "eventos.csv" in names and "pontos.csv" in names and "calendarios/Minha agenda.ics" in names and "LEIA-ME.txt" in names, f"ZIP export ({len(names)} files)")
        check("BEGIN:VCALENDAR" in z.read("calendarios/Minha agenda.ics").decode() and "Lavou o carro" in z.read("pontos.csv").decode("utf-8-sig"), "ZIP has the .ics of each calendar and the points")
        # backup in share/cronologia
        await a.locator("#dados .btn", has_text="Criar backup").click()
        await wait_for(lambda: any(f.endswith(".zip") for f in os.listdir(f"{data}/share/cronologia")), "backup written to share/cronologia")
        await a.locator("#dados .btn", has_text="Ver backups").click()
        async def listed(): return await a.locator(".sheet .data-item").count() == 1
        await wait_for(listed, "backup listed in the window Backups")
        await A.go_back(); await A.wait_for_timeout(300)
        check(await a.locator(".sheet").count() == 0, "the Back of the phone closes the window")
        # 1.230.0 (CR-R42): Criar backup sozinho, ligado de início
        chave = a.locator("#dados input[aria-label='Criar backup sozinho']")
        check(await chave.is_checked() and "backup_auto" not in stored(data)["app"], "Criar backup sozinho: on from the start")
        await chave.uncheck()
        await wait_for(lambda: stored(data)["app"].get("backup_auto") is False, "Criar backup sozinho off: kept")
        await chave.check()
        await wait_for(lambda: "backup_auto" not in stored(data)["app"], "and on again")
        # com menos de 2 GB livres na pasta share, o aviso embaixo dos botões, e o Criar backup continua valendo
        parado = a.locator("#dados .data-note", has_text="O backup sozinho está parado: há menos de 2 GB livres no Home Assistant. Libere espaço.")
        check(await parado.count() == 0, "room on the disk: nothing to say")
        await a.evaluate("(el) => { el._backups = { ...el._backups, sem_espaco: true }; el.requestUpdate(); }")
        await parado.wait_for()
        check(await a.locator("#dados .btn", has_text="Criar backup").is_enabled(), "little room: it says so, and the button still works")
        await a.evaluate("(el) => { const { sem_espaco, ...b } = el._backups; el._backups = b; el.requestUpdate(); }")
        await parado.wait_for(state="detached")
        # change something, then restore the backup
        await open_more(a, "Calendários"); await A.wait_for_timeout(300)
        await a.locator(".cal-row", has_text="Minha agenda").locator(".tile").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet input[type=text]").fill("Outro nome")
        await a.locator(".sheet .btn.primary", has_text="Salvar").click(); await A.wait_for_timeout(700)
        await open_more(a, "Dados"); await A.wait_for_timeout(400)
        await a.locator("#dados .btn", has_text="Ver backups").click(); await A.wait_for_timeout(500)
        await a.locator(".sheet .data-item .btn", has_text="Restaurar").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Restaurar").click()
        await wait_for(lambda: stored(data)["calendars"]["calendar.pessoal"]["name"] == "Minha agenda", "backup restored (name back)")
        check(len(stored(data)["score"]["entries"]) == 1 and stored(data)["app"]["score"]["enabled"] is True, "points and settings kept")
        await open_more(a, "Calendários"); await A.wait_for_timeout(500)
        check(await a.locator(".cal-row", has_text="Minha agenda").count() == 1, "screen shows the restored name live")
        await open_more(a, "Dados"); await A.wait_for_timeout(400)
        # versions
        await a.locator("#dados .btn", has_text="Ver versões").click(); await A.wait_for_timeout(600)
        items = await a.locator(".sheet .data-item").all_inner_texts()
        check(len(items) >= 1 and any("antes de restaurar" in i for i in items), f"versions listed ({len(items)})")
        await a.locator(".sheet .data-item", has_text="antes de restaurar").first.locator(".btn").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Restaurar").click()
        await wait_for(lambda: stored(data)["calendars"]["calendar.pessoal"]["name"] == "Outro nome", "version restored")
        # import a JSON (edited)
        j["calendars"]["calendar.pessoal"]["name"] = "Importada"
        j["app"]["accent"] = "rosa"
        j["calendars"]["light.sala"] = {"name": "não é calendário"}
        pth = os.path.join(SP, "crd-import.json"); json.dump(j, open(pth, "w", encoding="utf-8"), ensure_ascii=False)
        await a.locator("#cr-data-import").set_input_files(pth); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Importar").click()
        await wait_for(lambda: stored(data)["calendars"]["calendar.pessoal"]["name"] == "Importada" and stored(data)["app"]["accent"] == "rosa", "JSON import")
        check("light.sala" not in stored(data)["calendars"], "import keeps only calendars")
        pth2 = os.path.join(SP, "crd-bad.json"); open(pth2, "w").write('{"foo": 1}')
        await a.locator("#cr-data-import").set_input_files(pth2); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Importar").click()
        async def bad(): return "Este arquivo não é um backup do CronologIA. Escolha o arquivo de um Exportar ou de um backup." in await a.locator(".toast").inner_text()
        await wait_for(bad, "a foreign JSON is refused")
        # zip import
        await a.locator("#cr-data-import").set_input_files(os.path.join(SP, "crd.zip")); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Importar").click()
        await wait_for(lambda: stored(data)["calendars"]["calendar.pessoal"]["name"] == "Minha agenda", "ZIP import")
        # 1.221.0: the question closed while it restores, and another window open: the end of it does not touch that window
        async def fechou(): return await a.locator(".sheet").count() == 0
        async def aviso(): return (await a.locator(".toast").inner_text()) if await a.locator(".toast").count() else ""
        await wait_for(fechou, "the question closes when it ends")
        await a.evaluate("(el) => { const vai = el.api.restoreBackup.bind(el.api); el.api.restoreBackup = async (n) => { await new Promise((r) => setTimeout(r, 2500)); return vai(n); }; }")
        await a.locator("#dados .btn", has_text="Ver backups").click(); await A.wait_for_timeout(500)
        await a.locator(".sheet .data-item .btn", has_text="Restaurar").first.click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Restaurar").click(); await A.wait_for_timeout(300)
        check("Restaurando…" in await a.locator(".sheet").inner_text(), "Restaurando…")
        await A.go_back(); await wait_for(fechou, "the Back of the phone closes the question")
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(500)
        await a.locator(".sheet .ev-title-input").fill("Aniversário do Beto")
        async def restaurou(): return (await aviso()).startswith("Backup restaurado")
        await wait_for(restaurou, "the notice says it was restored")
        await A.wait_for_timeout(600)
        check(await a.locator(".sheet .ev-title-input").input_value() == "Aniversário do Beto", "and what was typed in the other window stays")
        await a.evaluate("(el) => el._sairDescartar()"); await wait_for(fechou, "the window closed")
        # 1.221.0: a medicine that went to another hour after the export, with another uid (the Google calendar): said, with the two hours
        await A.wait_for_timeout(400)
        nome = await a.evaluate("""async (el) => { const id = "calendar.remedios", d = new Date(); d.setHours(0, 0, 0, 0); const f = new Date(d); f.setDate(f.getDate() + 1);
          const x = (await el.api.listEvents(id, d.toISOString(), f.toISOString())).events.find((e) => e.rrule === "FREQ=DAILY");
          const mais = (s) => new Date(Date.parse(s) + 75 * 60000).toISOString();
          await el.api.deleteEvent(id, x.uid); await el.api.createEvent(id, { summary: x.summary, description: x.description, start: mais(x.start), end: mais(x.end), rrule: x.rrule }); return x.summary; }""")
        await A.wait_for_timeout(700)
        await a.locator("#cr-data-import").set_input_files(os.path.join(SP, "crd.zip")); await A.wait_for_timeout(300)
        await a.locator(".sheet .btn.primary", has_text="Importar").click()
        linha = a.locator(".sheet .data-item", has_text=nome)
        async def dito(): return await linha.count() == 1
        await wait_for(dito, f"{nome}: not put in again by itself")
        texto = " ".join((await a.locator(".sheet").inner_text()).split())
        check("já está no calendário em outro dia ou horário" in texto and re.search(r"No arquivo: todo dia às \d\d:\d\d\. No calendário: todo dia às \d\d:\d\d\.", texto), f"the two hours ({texto[:240]})")
        doses = lambda: a.evaluate("""async (el, nome) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 2); const f = new Date(d); f.setDate(f.getDate() + 1);
          return (await el.api.listEvents("calendar.remedios", d.toISOString(), f.toISOString())).events.filter((e) => e.summary === nome).length; }""", nome)
        check(await doses() == 1, "once a day in the calendar")
        await linha.locator(".btn", has_text="Adicionar").click()
        async def posto(): return "Adicionado" in await linha.inner_text()
        await wait_for(posto, "Adicionar puts it in too")
        check(await doses() == 2, "now the two hours")
        await a.locator(".sheet .btn.primary", has_text="Entendi").click(); await wait_for(fechou, "Entendi closes")
        print("errors:", [e for e in errs if "status of 4" not in e] or "none")
        print(f"{n_ok} checks passed")
        await b.close()
try:
    asyncio.run(main())
finally:
    for p in procs: p.kill()
