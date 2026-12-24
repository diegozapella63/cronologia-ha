# CronologIA 1.29.0/1.32.0: people and pets are added only in Mais › Avisos; a pet gets the phone of whoever takes care of it, and stays out of chores and the placar.
# 1.54.0: no device to pick, only people: one without a phone gets theirs on the phone of a person (or Quem cuida).
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]; REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/crp-data"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)
def prefs(): return json.load(open(f"{data}/cronologia.json"))["app"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, color_scheme="dark")
        pg.set_default_timeout(8000)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(2000)
        a = pg.locator("cronologia-app"); sheet = a.locator(".sheet")
        # the form: no Outra pessoa
        await a.evaluate("(el) => el._openKindForm({ kind: 'remedio' })"); await pg.wait_for_timeout(500)
        who = sheet.locator(".field", has_text="Quem toma")
        check(await who.count() == 1, "Remédio: Quem toma")
        check(await who.locator(".pick", has_text="Outra pessoa").count() == 0 and await sheet.locator(".who-input").count() == 0, "no Outra pessoa in the form")
        check("Mais › Avisos" not in await who.inner_text(), "Quem toma: no hint of where to add someone (1.154.0)")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        # Mais › Família: add someone, then who gets their alerts: Aurora
        # o PADROES.md, «De início, o básico»: numa casa nova os avisos começam desligados (server.js, store.nova); quem
        # recebe os avisos de quem não tem celular só aparece com eles ligados (1.162.0: a chave em Configurações › Opções)
        await a.evaluate("(el) => el._go('/config/opcoes')"); await pg.wait_for_timeout(600)
        await a.locator("#avisos input[aria-label='Avisar no celular']").check(); await pg.wait_for_timeout(600)
        await a.evaluate("(el) => el._go('/mais/avisos')"); await pg.wait_for_timeout(600)
        av = a.locator("#pessoas")
        # 1.178.0 (o dono: "se ja tem o adicionar la em cima esse aqui some"; "o adicionar pet ou pessoa deve abrir tela
        # de cadastro e nao direto na tela principal"): com gente na lista, o + do alto abre a janela Nova pessoa ou pet
        check(await av.locator(".btn.nova", has_text="Adicionar pessoa ou pet").count() == 0, "Família: no Adicionar pessoa ou pet at the end")
        addb = a.locator("nav .tab.fab") if await a.locator("nav .tab.fab").is_visible() else a.locator(".top-acts .btn.nova")
        check(await a.locator("nav .tab.fab").get_attribute("aria-label") == "Adicionar: nova pessoa ou pet" and await a.locator("nav .tab.fab").get_attribute("title") == "Nova pessoa ou pet", "the + says Adicionar: nova pessoa ou pet (1.197.4), with the thing in the title")
        await addb.click(); await pg.wait_for_timeout(400)
        box = sheet
        check("Nova pessoa ou pet" in await box.locator(".sheet-head").inner_text(), "the + opens the window Nova pessoa ou pet")
        check(await box.locator("textarea").evaluate("(e) => e !== e.getRootNode().activeElement"), "the keyboard does not open by itself")
        check(await box.locator("select").count() == 0 and await box.locator(".btn", has_text="Cancelar").count() == 0, "no device to pick, no Cancelar")
        await box.locator(".btn.primary", has_text="Adicionar").click(); await pg.wait_for_timeout(300)
        check(await box.locator("textarea[aria-invalid='true']").count() == 1, "no name: the red border")
        await box.locator("textarea").fill("Thor")
        await pg.screenshot(path=f"{SP}/shots/crp-add.png")
        await box.locator(".btn.primary", has_text="Adicionar").click(); await pg.wait_for_timeout(700)
        check(await a.locator(".sheet").count() == 0, "Adicionar closes the window")
        pp = prefs().get("people") or {}
        cor = (pp.get("Thor") or {}).get("cor")  # 1.213.0: a nova vem com a cor menos usada (o campo Cor da janela)
        check(set(pp.get("Thor") or {"x": 1}) == {"cor"} and cor, f"saved ({pp})")
        row = av.locator(".person-row", has_text="Thor")
        # 1.221.0: a linha é o nome, o resumo e o lápis, e abre a janela da pessoa (os campos com título, em botões)
        check(await row.count() == 1 and "Sem celular para avisar" in await row.inner_text(), f"Thor in the list ({await row.inner_text()!r})")
        async def abre(nome):
            await av.locator(".person-row").filter(has=pg.locator(f".label:text-is('{nome}')")).click(); await pg.wait_for_timeout(400)
        async def salva():
            await sheet.locator(".btn.primary", has_text="Salvar").click(); await pg.wait_for_timeout(700)
        avisos_f = sheet.locator(".field:has(> .flabel:text-is('Avisos no celular'))")
        await abre("Thor")
        opts = [o.strip() for o in await avisos_f.locator(".pick > span:last-child").all_inner_texts()]
        check(opts == ["Quem cuida", "Aurora", "Davi"], f"who gets his alerts: Quem cuida or a person ({opts})")
        check(await avisos_f.locator(".aviso-test").count() == 0, "nobody gets them yet: no test")
        await avisos_f.locator(".pick", has_text="Aurora").click(); await pg.wait_for_timeout(200)
        check(await avisos_f.locator(".aviso-test").is_disabled() and "Salve antes de testar" in await avisos_f.inner_text(), "the test waits for the Salvar")
        await salva()
        check((prefs().get("people") or {}).get("Thor") == {"care": "Aurora", "cor": cor}, f"on the phone of Aurora ({prefs().get('people')})")
        check("Avisa no celular de Aurora" in await row.inner_text(), f"the line says so ({await row.inner_text()!r})")
        await abre("Thor")
        check((await avisos_f.locator(".pick.on").inner_text()).split()[-1] == "Aurora", "his alerts: Aurora")
        check(await avisos_f.locator(".aviso-test").is_enabled() and await sheet.locator(".btn.lixeira[aria-label='Apagar']").count() == 1, "Testar and Apagar")
        await pg.screenshot(path=f"{SP}/shots/crp-janela.png")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
        check(await a.locator(".sheet").count() == 0, "nothing changed: the X closes it, no question")
        await abre("Aurora")
        check(await sheet.locator(".btn.lixeira").count() == 0 and await sheet.locator(".pessoa-tipo").count() == 0, "a person of Home Assistant cannot be taken out nor be a pet")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{SP}/shots/crp-list.png")
        # a name already there
        await addb.click(); await pg.wait_for_timeout(300)
        await sheet.locator("textarea").fill("aurora")
        await sheet.locator(".btn.primary").click(); await pg.wait_for_timeout(400)
        check("já está na lista" in await a.locator(".toast").inner_text(), "the same name twice: says it")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        if await a.locator(".sair-caixa").count():
            await a.locator(".sair-caixa .sair-descartar").click(); await pg.wait_for_timeout(300)
        check(await a.locator(".sheet").count() == 0, "the X closes it (Descartar)")
        # back to Quem cuida, it stays
        await abre("Thor")
        await avisos_f.locator(".pick", has_text="Quem cuida").click()
        await salva()
        check((prefs().get("people") or {}).get("Thor") == {"cor": cor}, f"back to Quem cuida, Thor stays ({prefs().get('people')})")
        check(await av.locator(".person-row", has_text="Thor").count() == 1, "still in the list")
        # in the form
        await a.evaluate("(el) => el._openKindForm({ kind: 'remedio' })"); await pg.wait_for_timeout(500)
        check(await sheet.locator(".field", has_text="Quem toma").locator(".pick", has_text="Thor").count() == 1, "Thor in Quem toma")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        # alerts off: the people stay, without the phones
        # (1.162.0: a chave em Configurações › Opções)
        async def avisos(liga):
            await a.evaluate("(el) => el._go('/config/opcoes')"); await pg.wait_for_timeout(600)
            sw = a.locator("#avisos input[aria-label='Avisar no celular']")
            await (sw.check() if liga else sw.uncheck()); await pg.wait_for_timeout(600)
            await a.evaluate("(el) => el._go('/mais/avisos')"); await pg.wait_for_timeout(600)
        await avisos(False)
        check(await row.count() == 1 and "celular" not in await av.inner_text(), "alerts off: the people, no phones")
        await abre("Thor")
        check(await avisos_f.count() == 0 and await sheet.locator(".field").count() > 2, "nor in the window")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
        check(await av.locator(".btn.nova", has_text="Adicionar pessoa ou pet").count() == 0, "and no Adicionar pessoa ou pet (the + of the top adds)")
        await avisos(True)
        # Apagar, com a pergunta
        await abre("Thor")
        await sheet.locator(".btn.lixeira[aria-label='Apagar']").click(); await pg.wait_for_timeout(400)
        check("Apagar “Thor”?" in await sheet.inner_text() and "Thor" in (prefs().get("people") or {}), "Apagar asks first")
        await sheet.locator(".btn.danger", has_text="Apagar").click(); await pg.wait_for_timeout(600)
        # a gravação chega depois da do Avisar no celular, logo antes: espera por ela (até 5 s)
        for _ in range(25):
            if "Thor" not in (prefs().get("people") or {}): break
            await pg.wait_for_timeout(200)
        check("Thor" not in (prefs().get("people") or {}), f"Apagar: gone ({prefs().get('people')})")
        check(await av.locator(".person-row", has_text="Thor").count() == 0, "gone from the list")
        # a pet: Mel
        await addb.click(); await pg.wait_for_timeout(300)
        box = sheet
        await box.locator("textarea").fill("Mel")
        await box.get_by_role("button", name="Pet", exact=True).click(); await pg.wait_for_timeout(150)
        await pg.screenshot(path=f"{SP}/shots/crp-pet-add.png")
        await box.locator(".btn.primary", has_text="Adicionar").click(); await pg.wait_for_timeout(700)
        check(((prefs().get("people") or {}).get("Mel") or {}).get("pet") is True and ((prefs().get("people") or {}).get("Mel") or {}).get("cor"), f"Mel saved as a pet, with a color ({prefs().get('people')})")
        mel = av.locator(".person-row:has(.label:text-is('Mel'))")
        check("Pet" in await mel.inner_text() and await mel.locator(".avatar svg").count() == 1, "the row says Pet, with a paw")
        await abre("Mel")
        check(await sheet.locator(".pessoa-tipo [aria-pressed='true']").inner_text() == "Pet", "Tipo: Pet")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{SP}/shots/crp-pet.png")
        # Quem faz: no pets; Quem toma: the pet too
        await a.evaluate("(el) => el._openKindForm({ kind: 'rotina' })"); await pg.wait_for_timeout(500)
        faz = sheet.locator(".field", has_text="Quem faz")
        check(await faz.locator(".pick", has_text="Mel").count() == 0 and "Outra pessoa" not in await faz.inner_text(), "Rotina › Quem faz: no pet, no Outra pessoa (1.154.0)")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        await a.evaluate("(el) => el._openKindForm({ kind: 'remedio' })"); await pg.wait_for_timeout(500)
        toma = sheet.locator(".field", has_text="Quem toma")
        check(await toma.locator(".pick", has_text="Mel").count() == 1 and await toma.locator(".pick", has_text="Mel").locator(".avatar svg").count() == 1, "Remédio › Quem toma: the pet, with a paw")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(300)
        # someone already in the placar turns out to be a pet: leaves it
        await a.evaluate("(el) => el._saveAppPrefs({ people: { ...(el._app('people', null) || {}), Bob: {} } })"); await pg.wait_for_timeout(500)
        await a.evaluate("(el) => el._scorePrefs({ enabled: true, manual: true, participants: ['Aurora', 'Davi', 'Bob'] })"); await pg.wait_for_timeout(500)
        await abre("Bob")
        await sheet.locator(".pessoa-tipo button", has_text="Pet").click()
        await salva()
        await pg.wait_for_timeout(300)
        app = prefs()
        check(app["people"]["Bob"].get("pet") is True and app["score"]["participants"] == ["Aurora", "Davi"], f"Bob marked as pet: out of the placar ({app['score']['participants']})")
        await a.evaluate("(el) => el._go('/config/opcoes')"); await pg.wait_for_timeout(600)
        sc = await a.locator("#placar").inner_text() if await a.locator("#placar").count() else ""
        check("Bob" not in sc and "Mel" not in sc, "Ajustes do placar: no pets to choose")
        check(not errs, f"no page errors {errs}")
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
