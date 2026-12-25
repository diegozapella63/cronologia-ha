import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, urllib.error, urllib.request, re, datetime
from playwright.async_api import async_playwright
from mais_lib import open_more
# 1.210.0: a régua da skill padroes-tela (medidas.md): o elemento contra a referência do mesmo papel; [] quando iguais
REGUA = """((novo, ref) => {
  const acha = (s, r = document) => { const e = r.querySelector(s); if (e) return e;
    for (const h of r.querySelectorAll('*')) if (h.shadowRoot) { const x = acha(s, h.shadowRoot); if (x) return x; }
    return null; };
  const P = ['font-size', 'font-weight', 'line-height', 'font-family', 'text-transform', 'letter-spacing', 'padding-top',
    'padding-bottom', 'border-top-width', 'border-top-left-radius', 'column-gap', 'flex-direction'];
  const med = (e) => { const c = getComputedStyle(e), o = {}; for (const p of P) o[p] = c.getPropertyValue(p);
    o.altura = Math.round(e.getBoundingClientRect().height); const i = e.querySelector('svg');
    o.icone = i ? Math.round(i.getBoundingClientRect().width) : 0; return o; };
  const a = acha(novo), b = acha(ref);
  if (!a || !b) return ['não achei ' + (a ? ref : novo)];
  const A = med(a), B = med(b);
  return Object.keys(A).filter(k => A[k] !== B[k]).map(k => `${k}: ${A[k]} ≠ ${B[k]} (referência)`);
})"""
from pick_lib import pick_time, pick_date
SP = _os.environ["E2E_TMP"]
REPO = CRONOLOGIA
GREPO = GERENCIA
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
    data = f"{SP}/crm-data"; shutil.rmtree(data, ignore_errors=True)
    os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{data}/gdata")
    subprocess.run(["python3", f"{FIX}/gerencia_dados.py", f"{data}/gdata/gerencia.json"], check=True)
    genv = dict(os.environ, TZ="America/Sao_Paulo", GERENCIA_DEV="1", GERENCIA_PORTA="8191", GERENCIA_DATA=f"{data}/gdata", GERENCIA_SHARE=f"{data}/share/gerencia", GERENCIA_URL_INTERNA="http://127.0.0.1:8191", GERENCIA_HA_API="http://127.0.0.1:1/api")
    procs.append(subprocess.Popen(["python3", f"{GREPO}/gerencia/app/server.py"], env=genv, stdout=open(f"{data}/g.log", "w"), stderr=subprocess.STDOUT))
    # o GerencIA demora mais para abrir do que o CronologIA numa máquina lenta: sem ele, as contas não chegam a tempo
    for _ in range(120):
        try:
            urllib.request.urlopen("http://127.0.0.1:8191/", timeout=2).read(); break
        except urllib.error.HTTPError: break
        except Exception: time.sleep(0.25)
    env = dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media")
    procs.append(subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=env, stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(0.7)
    aenv = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
    procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=aenv, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(1.0)
    return data
def fake_log(data): return open(f"{data}/fake.log").read()
def get(url): return json.loads(urllib.request.urlopen(url).read())
def fire(event_type, d):
    req = urllib.request.Request("http://127.0.0.1:8123/dev/fire", data=json.dumps({"event_type": event_type, "data": d}).encode(), method="POST")
    urllib.request.urlopen(req).read()
def state(entity):
    req = urllib.request.Request(f"http://127.0.0.1:8123/api/states/{entity}", headers={"authorization": "Bearer dev"})
    return json.loads(urllib.request.urlopen(req).read())
def gdata(data): return json.load(open(f"{data}/gdata/gerencia.json"))
async def wait_for(fn, label, tries=60):
    for _ in range(tries):
        try:
            if await fn() if asyncio.iscoroutinefunction(fn) else fn(): return check(True, label)
        except Exception: pass
        await asyncio.sleep(0.25)
    check(False, label)

async def main():
    data = start()
    today = datetime.date.today()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--lang=pt-BR"])
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        errs = []
        A = await ctx.new_page(); B = await ctx.new_page()
        for pg in (A, B):
            pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await A.goto(URL); await B.goto(URL)
        # 1.25.0: sensors only with Mais › Integrações › Sensores no Home Assistant on
        await A.wait_for_timeout(1200)
        # o PADROES.md, «De início, o básico»: numa casa nova os avisos de remédio começam desligados (server.js, store.nova);
        # aqui eles ficam ligados, como numa casa que já usa
        await A.evaluate("() => { const e = document.querySelector('cronologia-app'); e._saveAppPrefs({ sensors_on: true, alerts: { late: 30, caregivers: [], ...(e._app('alerts', null) || {}), meds: true } }); }")
        a = A.locator("cronologia-app"); bb = B.locator("cronologia-app")
        await a.locator(".panel.meds .dose").first.wait_for(timeout=10000)
        await B.wait_for_timeout(300); await B.evaluate("() => { const e = document.querySelector('cronologia-app'); e._choresDoneOpen = true; e.requestUpdate(); }")  # Rotina da casa: the done ones unfolded
        doses = await a.locator(".panel.meds .dose-tx b").all_inner_texts()
        check(len(doses) == 5 and "Colágeno 10 g" in doses, f"Remédios de hoje lists today's doses ({doses})")
        # the sample Colágeno dose is an hour before now: right after midnight it falls on yesterday
        if datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).hour >= 1:
            check(await a.locator(".panel.meds.alert .meds-alert", has_text="Colágeno").count() == 1, "late dose turns the card red with a warning")
            # 1.133.0: the late dose is in the red card above; the line under the title only shows offline
            check(await a.locator(".brand-head .status").count() == 0, "1.133.0: no line under the title while online (only when the connection drops)")
        check(await a.locator(".meds-who", has_text="Aurora").count() == 1 and await a.locator(".meds-who", has_text="Mimi").count() == 1, "doses grouped by who takes them (people and pets)")
        check("Sem celular para Mimi" in await a.locator(".panel.meds .panel-foot").inner_text(), "warns when a person has no phone for the alerts")
        # phone alert for the late dose, then "Tomei" pressed on the phone (right after midnight the sample dose
        # an hour before now is yesterday's: no late alert to see)
        for el in (a, bb): await el.evaluate("(e) => { e._medsDoneOpen = true; e.requestUpdate(); }")  # 1.59.0: the taken doses are folded
        late = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).hour >= 1
        if late:
            await wait_for(lambda: any("Colágeno" in n.get("title", "") for n in get("http://127.0.0.1:8123/dev/notifications")), "late alert sent to Aurora's phone (auto-detected)", tries=120)
            n = next(n for n in get("http://127.0.0.1:8123/dev/notifications") if "Colágeno" in n.get("title", ""))
            check(n["service"] == "mobile_app_galaxy_s23" and [x["title"] for x in n["data"]["actions"]] == ["Tomei", "Adiar 15 min"], f"alert has Tomei / Adiar buttons ({n['service']})")
            fire("mobile_app_notification_action", {"action": n["data"]["actions"][0]["action"]})
            async def taken_mj():
                return "tomou" in await bb.locator(".dose", has_text="Colágeno").inner_text()
            await wait_for(taken_mj, "Tomei on the phone marks the dose on every screen")
            await wait_for(lambda: any(x.get("message") == "clear_notification" for x in get("http://127.0.0.1:8123/dev/notifications")), "alert removed from the phone after taking")
            check(await a.locator(".meds-alert", has_text="Colágeno").count() == 0, "no more warning for Colágeno")
        # Tomei in the app + Desfazer (the cat's: "Tomado", not "Tomei")
        gb = a.locator(".dose", has_text="Magnésio").locator(".dose-btn")
        check((await gb.inner_text()).strip() == "Tomado" and await gb.get_attribute("aria-label") == "Mimi tomou: Magnésio", f"someone else's dose: Tomado ({(await gb.inner_text()).strip()})")
        gs = (await a.locator(".dose", has_text="Magnésio").locator(".dose-tx small").inner_text()).strip()
        check(gs.startswith("Dose: 1/4 de comprimido"), f"the dose says Dose: ({gs})")
        await a.locator(".dose", has_text="Magnésio").locator(".dose-btn").click()
        async def g_taken(): return await a.locator(".dose.tomado", has_text="Magnésio").count() == 1
        await wait_for(g_taken, "Tomei in the app")
        await wait_for(lambda: len(json.load(open(f"{data}/cronologia.json"))["checks"]) == (2 if late else 1), "checks saved on the server")
        await a.locator(".toast button", has_text="Desfazer").click()
        async def g_open(): return await a.locator(".dose.tomado", has_text="Magnésio").count() == 0
        await wait_for(g_open, "Desfazer unmarks the dose")
        # sensors in Home Assistant
        await wait_for(lambda: state("sensor.cronologia_remedios_hoje")["attributes"]["tomados"] == (1 if late else 0), "sensor.cronologia_remedios_hoje published")
        check(state("binary_sensor.cronologia_remedio_atrasado")["state"] in ("on", "off") and state("sensor.cronologia_manutencoes_vencidas")["state"] == "1", "remedio_atrasado and manutencoes_vencidas sensors")
        # event sheet of a dose
        await a.locator(".dose", has_text="Cálcio").locator(".dose-main").click(); await A.wait_for_timeout(300)
        sheet = await a.locator(".sheet").inner_text()
        check("Dose: 50 mg" in sheet and "Quem toma: Aurora" in sheet and "Aviso no celular de Aurora" in sheet and "Galaxy" not in sheet and "#remédio" not in sheet, "dose sheet shows dose, who and whose phone (no device, no raw tags)")
        # edit the series through the template form
        await a.locator(".sheet .btn", has_text="Editar").click(); await A.wait_for_timeout(300)
        check(await a.locator(".sheet .flabel", has_text="Dose").count() == 1, "Editar opens the remédio form")
        await a.locator(".sheet input[placeholder^='Ex.: 1 comprimido']").fill("100 mg · 1 comprimido")
        await a.locator(".sheet .btn.primary", has_text="Salvar").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .imp-opt", has_text="Este e os próximos").click()
        await wait_for(lambda: re.search(r"event updated calendar.remedios fake-\d+ \d{8}T\d{6} THISANDFUTURE", fake_log(data)), "series changed from this one on")
        async def newdose(): return "100 mg" in await a.locator(".dose", has_text="Cálcio").inner_text()
        await wait_for(newdose, "new dose shows on the card")
        # new remédio from the template: 2x a day, every other day, for 10 days
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .model", has_text="Remédio").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .ev-title-input").fill("Amoxicilina 500 mg")
        await a.locator(".sheet input[placeholder^='Ex.: 1 comprimido']").fill("1 cápsula")
        await a.locator(".sheet .pick.person", has_text="Davi").click()
        await a.locator(".sheet .pick", has_text="2x").click()
        await pick_time(a.locator(".sheet .time-pill .pickf").nth(1), "23:30")
        await a.locator(".sheet .seg-grid button", has_text="Dia sim, dia não").click()
        # 1.202.2 (o dono: "A data e o por cabem na mesma linha ali"): a data e o Por N dias no lugar vazio ao lado do Até uma data
        ate = a.locator(".sheet .chip-row.dur-op .pick", has_text="Até uma data")
        await ate.click(); await A.wait_for_timeout(200)
        r_ate, r_dp = await ate.bounding_box(), await a.locator(".sheet .dp-until").bounding_box()
        check(abs(r_ate["y"] - r_dp["y"]) < 2 and r_dp["x"] >= r_ate["x"] + r_ate["width"], f"390 px: a data ao lado do Até uma data ({r_ate} {r_dp})")
        await a.locator(".sheet .pick", has_text="Por alguns dias").click(); await A.wait_for_timeout(200)
        r_tr = await a.locator(".sheet .chip-row.dur-op + .time-row").bounding_box()
        check(abs(r_ate["y"] - r_tr["y"]) < 2 and r_tr["x"] >= r_ate["x"] + r_ate["width"] and abs(r_tr["height"] - r_ate["height"]) < 2,
              f"390 px: o Por N dias ao lado do Até uma data, da mesma altura ({r_ate} {r_tr})")
        # 1.210.0 (a skill padroes-tela, «Proibido» 5): o número é texto com inputmode="numeric", sem as setas do navegador; o que
        # não é número sai ao digitar; a medida do campo de texto (só mais estreito)
        num = a.locator(".sheet [data-do-outro] .num-input")  # 1.232.0: o Tenho em casa também é um .num-input
        check([await num.get_attribute("type"), await num.get_attribute("inputmode")] == ["text", "numeric"], "Por N dias: texto com inputmode numeric")
        await num.fill(""); await num.press_sequentially("1a0"); await A.wait_for_timeout(200)
        check(await num.input_value() == "10", f"só os números ficam ({await num.input_value()})")
        r = await A.evaluate(REGUA + "(%r, %r)" % (".sheet [data-do-outro] .num-input", ".sheet .field input[type='text']"))
        check([x for x in r if not x.startswith("altura")] == [], f"Por N dias: a medida do campo de texto ({r})")
        await a.locator(".sheet .btn.primary", has_text="Adicionar").click()
        await wait_for(lambda: fake_log(data).count("Amoxicilina") >= 2, "two events created, one per time")
        made = [l for l in fake_log(data).splitlines() if "Amoxicilina" in l and "event created" in l]
        until = (today + datetime.timedelta(days=9)).strftime("%Y%m%d")
        check(all("FREQ=DAILY;INTERVAL=2;UNTIL=" in l for l in made) and all("#remédio\\nDose: 1 cápsula\\nQuem toma: Davi" in l for l in made), "rrule every other day with an end, and the model in the description")
        check(all(re.search(r"UNTIL=\d{8}T\d{6}Z", l) for l in made), f"UNTIL in UTC ({re.search(r'UNTIL=[^\"]*', made[0]).group(0)})")
        # 08:00 and 23:30: in the morning (before 08:00) both doses are still ahead today
        early = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime("%H:%M") < "08:00"
        hm_now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime("%H:%M")
        ahead = 2 if early else 1 if hm_now < "23:30" else 0  # after 23:30 both of today have passed
        async def amox(): return await a.locator(".dose", has_text="Amoxicilina").count() == ahead
        await wait_for(amox, "only the doses still ahead today show on the card")
        if early:
            check(f"{today.isoformat()}T08:00" in fake_log(data), "a time still ahead starts today")
        else:
            check(f"{(today + datetime.timedelta(days=2)).isoformat()}T08:00" in fake_log(data), "a time already past starts on the next day of the rule (every other day: in 2 days)")
        # rotina: weekly on 2 days (today included), any time
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .model", has_text="Rotina").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .ev-title-input").fill("Varrer a varanda")
        await a.locator(".sheet .pick.person", has_text="Aurora").click()
        await a.locator(".sheet .seg-grid button", has_text="Dias da semana").click()
        wd = (today.weekday() + 1) % 7  # JS: 0 = Sunday
        other = (wd + 3) % 7
        for d in [other]:
            await a.locator(".sheet .wdp").nth(d).click()
        await a.locator(".sheet .btn.primary", has_text="Adicionar").click()
        await wait_for(lambda: "Varrer a varanda" in fake_log(data) and "FREQ=WEEKLY;BYDAY=" in fake_log(data), "rotina created weekly on the chosen days")
        async def chore(): return await a.locator(".chore", has_text="Varrer a varanda").count() == 1
        await wait_for(chore, "rotina shows in Rotina da casa today")
        await a.locator(".chore", has_text="Varrer a varanda").locator(".chk").click()
        async def chore_done(): return await bb.locator(".chore.done", has_text="Varrer a varanda").count() == 1
        await wait_for(chore_done, "Feito marks it on every screen")
        # manutenção: every 3 months, last done 85 days ago -> shows up (due in a few days)
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .model", has_text="Manutenção").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .ev-title-input").fill("Limpar a calha")
        await a.locator(".sheet .pick", has_text="3 meses").click()
        last = (today - datetime.timedelta(days=86)).isoformat()
        await pick_date(a.locator(".sheet #kf-last"), last)
        await A.wait_for_timeout(200)
        nl = await a.locator(".sheet .next-line").inner_text()
        check("Próxima" in nl, f"form shows the next date ({nl.strip()})")
        await a.locator(".sheet .pick.list", has_text="Casa").click()
        await a.locator(".sheet .btn.primary", has_text="Adicionar").click()
        await wait_for(lambda: "Limpar a calha" in fake_log(data) and "A cada: 3 meses" in fake_log(data), "manutenção created with its interval")
        async def calha(): return await a.locator(".maint", has_text="Limpar a calha").count() == 1
        await wait_for(calha, "manutenção near its date shows in the Agora")
        await a.locator(".maint", has_text="Limpar a calha").locator(".dose-btn").click()
        await wait_for(lambda: re.search(r"event updated calendar.casa fake-\d+", fake_log(data)), "Feito moves the manutenção (event updated)")
        async def calha_gone(): return await a.locator(".maint", has_text="Limpar a calha").count() == 0
        await wait_for(calha_gone, "done manutenção leaves the Agora until next time")
        await a.locator(".toast button", has_text="Desfazer").click()
        await wait_for(calha, "Desfazer puts it back")
        # NFC / automation: cronologia_feito
        fire("cronologia_feito", {"nome": "Trocar o filtro de água"})
        async def filtro_gone(): return await a.locator(".maint", has_text="Trocar o filtro de água").count() == 0
        await wait_for(filtro_gone, "cronologia_feito (NFC tag) marks a manutenção done")
        await a.locator(".add-line", has_text="Todas as manutenções").click(); await A.wait_for_timeout(300)
        txt = await a.locator(".sheet .maint", has_text="Trocar o filtro de água").inner_text()
        check("a cada 6 meses" in txt, f"all-maintenance sheet lists it with the next date ({txt.splitlines()[1] if len(txt.splitlines()) > 1 else txt})")
        await a.locator(".sheet .icon-btn[aria-label=Fechar]").click(); await A.wait_for_timeout(300)
        # GerencIA bills
        await a.locator(".panel.bills").wait_for(timeout=8000)
        # o PADROES.md, «A lista inteira de uma vez: nada de Mostrar mais»: todas as contas, as atrasadas primeiro
        nb = [" ".join(t.split()) for t in await a.locator(".panel.bills .bill").all_inner_texts()]
        late = ["venceu" in x for x in nb]
        nb = [x[:28] for x in nb]
        check(len(nb) >= 5 and late == sorted(late, reverse=True) and await a.locator(".panel.bills .add-line", has_text="Mais").count() == 0,
              f"card shows every bill, late ones first, no Mostrar mais ({nb})")
        bills = await a.locator(".panel.bills").inner_text()
        check("IPTU" in bills and "Fatura Banco Coral · Davi" in bills and "Internet" in bills, "Contas a pagar mixes GerencIA bills and #conta events")
        await a.locator(".bill", has_text="IPTU").locator(".dose-btn").click()
        await wait_for(lambda: any(l["descricao"] == "IPTU" and l["pago"] for l in gdata(data)["lancamentos"]), "Paguei gives the GerencIA bill a payment")
        async def iptu_paid(): return await bb.locator(".bill.paid", has_text="IPTU").count() + (0 if "IPTU" in await bb.locator(".panel.bills").inner_text() else 1) >= 1
        await wait_for(iptu_paid, "paid bill shows as paid on the other screen")
        await a.locator(".toast button", has_text="Desfazer").click()
        await wait_for(lambda: any(l["descricao"] == "IPTU" and not l["pago"] for l in gdata(data)["lancamentos"]), "Desfazer goes back to unpaid in the GerencIA")
        # fatura through its sheet
        await a.locator(".bill", has_text="Fatura").first.locator(".bill-main").click(); await A.wait_for_timeout(300)
        ft = " ".join((await a.locator(".sheet").inner_text()).split())
        check(re.search(r"\d+ compras? na fatura", ft), f"fatura sheet ({ft[:160]})")
        await a.locator(".sheet .btn.primary", has_text="Paguei").click()
        await wait_for(lambda: any(l.get("recorrencia") == "r-netflix" and l["pago"] for l in gdata(data)["lancamentos"]), "Paguei on a fatura pays its purchases")
        # 1.230.0 (CR-R47): Outro dia na conta do GerencIA: um que vem marca o dia de pagar; um que já passou dá baixa nele
        luz = lambda: [l for l in gdata(data)["lancamentos"] if l.get("recorrencia") == "r-luz" and l["pago"]]
        vai = lambda: list((json.load(open(f"{data}/cronologia.json"))["app"].get("pagar_em") or {}).values())
        async def no_mes(d):
            cal = a.locator(".sheet .pagar-mes .cal")
            await cal.wait_for(timeout=5000)
            for _ in range(24):
                cur = await cal.locator(".cal-head").get_attribute("data-month")
                if cur == d.isoformat()[:7]: break
                await cal.locator(".cal-nav").nth(0 if d.isoformat()[:7] < cur else 1).click(); await A.wait_for_timeout(80)
            return cal.locator(f".cal-day[data-d='{d.isoformat()}']")
        await a.locator(".toast").wait_for(state="hidden", timeout=15000)
        await a.locator(".bill", has_text="Conta de luz").first.locator(".bill-main").click(); await A.wait_for_timeout(400)
        await a.locator(".sheet .pagar-quando", has_text="Outro dia").click()
        longe, antes = today + datetime.timedelta(days=40), today - datetime.timedelta(days=2)
        await (await no_mes(longe)).click()
        await wait_for(lambda: vai() == [longe.isoformat()], "Outro dia ahead: the day to pay is kept")
        marcado = a.locator(".sheet .pagar-quando.on")
        check(await marcado.count() == 1 and f"{longe.day} de " in await marcado.inner_text() and (await marcado.bounding_box())["height"] <= 51 and not luz(), f"and its button says the day, in one line ({await marcado.inner_text()})")
        await A.screenshot(path=f"{SP}/shots/crm-outro-dia.png")
        await marcado.click()
        dia = await no_mes(antes)
        if json.load(open(f"{data}/share/gerencia/integracao.json")).get("paga_com_data"):
            await dia.click()
            await wait_for(lambda: len(luz()) == 1, "a day gone by: the GerencIA bill is paid")
            l = luz()[0]
            check(l.get("pago_em") == (antes.isoformat() if antes.isoformat() < l["data"] else None), f"on that day ({l['data']}, {l.get('pago_em')})")
            # a janela fecha com a resposta do servidor, que grava o arquivo antes de responder
            await a.locator(".sheet").first.wait_for(state="detached", timeout=8000)
            check(await a.locator(".sheet").count() == 0, "and the window closes")
            await a.locator(".toast button", has_text="Desfazer").click()
            await wait_for(lambda: not luz(), "Desfazer: unpaid again")
        else:  # um GerencIA de antes da 1.199.0
            check(await dia.is_disabled(), "a day gone by: not with this GerencIA")
            await a.locator(".sheet .icon-btn[aria-label=Fechar]").click()
        await a.evaluate("(e) => e._saveAppPrefs({ pagar_em: null })"); await A.wait_for_timeout(400)
        # calendar bill (#conta event)
        await a.locator(".bill", has_text="Internet").locator(".dose-btn").click()
        async def internet_paid(): return await a.locator(".bill.paid", has_text="Internet").count() == 1
        await wait_for(internet_paid, "#conta event paid with a check")
        # 1.193.0 (os Anexos): o Paguei de uma conta do calendário pergunta do comprovante; Agora não pula
        await A.wait_for_timeout(300)
        check(await a.locator(".sheet .sheet-head", has_text="Comprovante").count() == 1, "1.193.0: o Paguei pergunta do comprovante")
        await a.locator(".sheet button", has_text="Agora não").click(); await A.wait_for_timeout(300)
        # new bill into the GerencIA
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .model", has_text="Conta").click(); await A.wait_for_timeout(300)
        # 1.117.2: com o GerencIA, a conta vai para lá (sem o Onde guardar) e a categoria é um botão na cor dela
        check(await a.locator(".sheet .flabel", has_text="Onde guardar").count() == 0 and await a.locator(".sheet .btn.primary", has_text="Adicionar no GerencIA").count() == 1, "Conta goes to the GerencIA, no Onde guardar")
        await a.locator(".sheet .ev-title-input").fill("Condomínio")
        await a.locator(".sheet .money input").fill("650,00")
        check(await a.locator(".sheet select").count() == 0, "the category in buttons, no select")
        await a.locator(".sheet .cat-pick .pick", has_text="Casa").click(); await A.wait_for_timeout(200)
        check(await a.locator(".sheet .cat-pick .pick.on", has_text="Casa").count() == 1, "Casa chosen")
        await A.screenshot(path=f"{SP}/shots/crm-conta-categoria.png")
        await a.locator(".sheet .btn.primary", has_text="Adicionar no GerencIA").click()
        await wait_for(lambda: any(r["descricao"] == "Condomínio" and r["valor"] == 650 and r["categoria"] == "c-casa" for r in gdata(data)["recorrencias"]), "Conta created as a monthly fixo in the GerencIA")
        async def condo(): return await a.locator(".bill", has_text="Condomínio").count() == 1
        await wait_for(condo, "new GerencIA bill shows on the card")
        # calendar views show the bills and the models
        await a.locator(".tab", has_text="Calendário").click(); await A.wait_for_timeout(400)
        await a.locator(".seg.compact button", has_text="Lista").click(); await A.wait_for_timeout(800)
        rows = await a.locator(".ev-row").all_inner_texts()
        check(any("Condomínio" in r and "GerencIA" in r for r in rows), "GerencIA bills on the calendar list")
        check(await a.locator(".ev-row.done", has_text="Varrer a varanda").count() >= 1, "done chores marked on the calendar")
        # Mais: people and alerts
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(400)
        await open_more(a, "Família"); await A.wait_for_timeout(400)
        av = await a.locator("#pessoas").inner_text()
        check("Mimi" in av and not re.search(r"Pixel|Galaxy|mobile_app|Automático", av), "the people, no devices (their phones are the ones tied to them in Home Assistant)")
        await open_more(a, "Opções"); await A.wait_for_timeout(400)  # 1.162.0: the alert is in Configurações › Opções
        await a.locator("#avisos .pick", has_text="Davi").click(); await A.wait_for_timeout(600)
        await a.locator("#avisos .pick", has_text="1 hora").click()
        # espera a gravação chegar ao arquivo (com 600 ms fixos, no GitHub às vezes ainda não tinha chegado)
        def app_prefs(): return json.load(open(f"{data}/cronologia.json"))["app"]
        await wait_for(lambda: app_prefs().get("alerts") == {"meds": True, "late": 60, "caregivers": ["Davi"]}, "alerts saved, Quem cuida by person")
        await open_more(a, "Família"); await A.wait_for_timeout(400)
        await a.locator("#pessoas .person-row", has_text="Mimi").click(); await A.wait_for_timeout(400)  # 1.221.0: a janela da pessoa
        await a.locator(".sheet .field:has(> .flabel:text-is('Avisos no celular')) .pick", has_text="Davi").click()
        await a.locator(".sheet .btn.primary", has_text="Salvar").click()
        await wait_for(lambda: app_prefs().get("people") == {"Mimi": {"care": "Davi"}}, "the person who gets Mimi's alerts saved")
        async def diz_davi(): return "Avisa no celular de Davi" in await a.locator("#pessoas .person-row", has_text="Mimi").inner_text()
        await wait_for(diz_davi, "the line of Mimi says Davi")
        await a.locator("#pessoas .person-row", has_text="Mimi").click(); await A.wait_for_timeout(400)
        await a.locator(".sheet .aviso-test").click()
        await wait_for(lambda: any(x.get("data", {}).get("tag") == "cronologia-teste" and x["service"] == "mobile_app_pixel_8" for x in get("http://127.0.0.1:8123/dev/notifications")), "Testar sends a test alert")
        tn = [x for x in get("http://127.0.0.1:8123/dev/notifications") if x.get("data", {}).get("tag") == "cronologia-teste"][-1]
        acts = tn["data"].get("actions") or []
        check([x["title"] for x in acts] == ["Tomei", "Adiar 15 min"] and acts[0]["action"] == "CRONOLOGIA_TESTE_TOMEI_mobile_app_pixel_8", f"test alert has the Tomei and Adiar buttons ({acts})")
        fire("mobile_app_notification_action", {"action": "CRONOLOGIA_TESTE_TOMEI_mobile_app_pixel_8"})
        await wait_for(lambda: any(x["service"] == "mobile_app_pixel_8" and "Tomei chegou" in x.get("message", "") for x in get("http://127.0.0.1:8123/dev/notifications")), "tapping Tomei on the test confirms on the phone")
        async def tested(): return "o botão Tomei chegou ao app" in await a.locator(".toast").inner_text()
        await wait_for(tested, "and on the app screen")
        await a.locator(".sheet .icon-btn[aria-label='Fechar']").first.click(); await A.wait_for_timeout(400)
        await open_more(a, "Integrações"); await A.wait_for_timeout(400)
        g = await a.locator("#gerencia").inner_text()
        check(re.search(r"Conectado ao GerencIA \d+\.\d+\.\d+", g), f"GerencIA connection shown in Mais ({g[:60]!r})")
        await a.locator(".tab", has_text="Agora").click(); await A.wait_for_timeout(400)
        # 1.74.0: the line at the bottom only when something needs doing
        check(await a.locator(".panel.meds .panel-foot").count() == 0, "no more missing-phone warning, and no line saying who gets the alerts")
        # Mimi is a pet: no phone of hers; her alert goes to Davi's: nothing to do, no line
        await A.evaluate("() => document.querySelector('cronologia-app')._saveAppPrefs({ people: { Mimi: { care: 'Davi', pet: true } } })"); await A.wait_for_timeout(1200)
        check(await a.locator(".panel.meds .panel-foot").count() == 0, "a pet with the person chosen for it: no line")
        # GerencIA turned off: card falls back to calendar bills only
        req = urllib.request.Request("http://127.0.0.1:8191/api/state")
        st = json.loads(urllib.request.urlopen(req).read())
        st["ajustes"]["integracao"] = False
        urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8191/api/state", data=json.dumps({k: st[k] for k in ["rev", "bancos", "investimentos", "ajustes", "exemplo", "lancamentos", "recorrencias", "categorias"]}).encode(), method="PUT", headers={"content-type": "application/json"})).read()
        check(not os.path.exists(f"{data}/share/gerencia/integracao.json"), "GerencIA switch removes the connection file")
        print("errors:", [e for e in errs if "status of 4" not in e] or "none")
        print(f"{n_ok} checks passed")
        await b.close()
try:
    asyncio.run(main())
finally:
    for p in procs: p.kill()
