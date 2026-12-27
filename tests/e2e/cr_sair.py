# CronologIA 1.238.0 (CR-N02): Hora de sair: the card in Integrações (without and with the EconomIA), the choice under the Local (the place Google found, Outro, the error), the countdown and the alert reaching the phone, the fact on the sheet, narrow and wide. Everything invented.
import os, sys, asyncio, datetime, json, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

P = "calendar.pessoal"
CHAVE = "k" * 40
minutos, pedidos = [35], []
class Economia(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["content-length"])))
        pedidos.append((self.path, self.headers.get("x-app"), self.headers.get("authorization") == f"Bearer {CHAVE}", d))
        st, r = (400, {"erro": "O Google não achou este lugar. Escreva o Local com a rua, o número e a cidade."}) if d["local"] == "perto" else (200, {"lugar": "Clínica Boa Vista", "endereco": "Rua das Flores, 120, Centro", "lat": -26.0, "lon": -48.0, **({} if d.get("so_lugar") else {"minutos": minutos[0], "sem_transito": 25, "km": 14.2})})
        b = json.dumps(r).encode()
        self.send_response(st); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
eco = ThreadingHTTPServer(("127.0.0.1", 0), Economia)
threading.Thread(target=eco.serve_forever, daemon=True).start()
st = Stack("crsair", data={"app": {"people": {"Davi": {"cal": P}}, "default_calendar": P}}, app_env={"CRONOLOGIA_DEV_USER_ID": "u-davi", "CRONOLOGIA_DEV_USER_NAME": "Davi"})
def economia():
    os.makedirs(f"{st.dir}/share/economia", exist_ok=True)
    json.dump({"app": "economia", "url": f"http://127.0.0.1:{eco.server_port}", "ip_url": "", "chave": CHAVE, "compras_de": [], "sair": "/api/integracao/sair"}, open(f"{st.dir}/share/economia/integracao.json", "w"))
def notes(t): return [n for n in st.notifications() if t in (n.get("title") or "")]
agora = datetime.datetime.now()
def em(m): return (datetime.datetime.now() + datetime.timedelta(minutes=m)).replace(microsecond=0)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        async def pagina(w, h, tema="light"):
            ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2 if w < 1000 else 1, color_scheme=tema, has_touch=w < 1000)
            ctx.set_default_timeout(8000)
            A = await ctx.new_page(); A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL); await A.wait_for_timeout(1500)
            return A, A.locator("cronologia-app")
        A, a = await pagina(390, 844)
        sheet = a.locator(".sheet"); campo = sheet.locator(".field[data-f=sair]"); cartao = a.locator("#sair"); local = sheet.locator("textarea[aria-label=Local]")
        async def txt(loc): return " ".join((await loc.inner_text()).split())
        async def vai(rota): await a.evaluate("(e, r) => e._go(r)", rota); await A.wait_for_timeout(500)
        async def foto(nome, loc=None, pg=None):
            if loc is not None: await loc.scroll_into_view_if_needed()
            await (pg or A).wait_for_timeout(300); await (pg or A).screenshot(path=f"{SP}/shots/crsair-{nome}.png")
        async def fechou(): return await sheet.count() == 0
        async def novo(nome, quando):
            await a.locator(".tab.fab").click(); await A.wait_for_timeout(500)
            await sheet.locator(".ev-title-input").fill(nome)
            fim = quando + datetime.timedelta(minutes=30)
            await a.evaluate("(e, f) => e._setForm(f)", {"date": f"{quando:%Y-%m-%d}", "endDate": f"{fim:%Y-%m-%d}" if fim.date() > quando.date() else "", "start": f"{quando:%H:%M}", "end": f"{fim:%H:%M}"}); await A.wait_for_timeout(300)

        # without the EconomIA sharing: the way there, no switch, no choice
        await vai("/config/integracoes"); await cartao.wait_for()
        check("O trânsito vem do EconomIA. Lá, ligue Mais › Configurações › Integrações › Mais fontes de preço › Google Places › Hora de sair do CronologIA." in await txt(cartao) and await cartao.locator("input").count() == 0, "without the EconomIA: the way there")
        await foto("sem-economia", cartao)
        economia(); await A.reload(); await A.wait_for_timeout(1500)
        st.create(P, {"summary": "Mercado", "dtstart": f"{em(300):%Y-%m-%dT%H:%M:%S}", "dtend": f"{em(330):%Y-%m-%dT%H:%M:%S}"})  # the index is made again
        await vai("/config/integracoes")
        await wait_for(lambda: cartao.locator("input").count(), "with it, the switch", tries=160)
        check(not await cartao.locator("input").is_checked(), "off from the start")
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(500)
        check(await local.count() == 0 and await campo.count() == 0, "off: nothing new in the window")
        await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await wait_for(fechou, "closed")
        await vai("/config/integracoes")
        await cartao.locator(".switch").click()
        await wait_for(lambda: st.stored()["app"].get("sair_on") is True, "turned on")
        await foto("cartao", cartao)

        # the window: Local, the choices, the place
        await vai("/calendario")
        dent = em(56)
        await novo("Dentista", dent)
        check(await local.count() == 1 and await campo.count() == 0, "on: the Local shows; the choice waits for a place")
        await local.fill("perto"); await campo.wait_for()
        check(await txt(campo.locator(".pick.on")) == "Não", "starts at Não")
        await campo.locator(".pick", has_text="Na hora").click()
        await wait_for(lambda: campo.locator("[data-lugar]", has_text="O Google não achou este lugar.").count(), "a place not found: says what to write")
        await foto("nao-achou", campo)
        await local.fill("Clínica Boa Vista"); await local.blur()
        await wait_for(lambda: campo.locator("[data-lugar]", has_text="Clínica Boa Vista · Rua das Flores, 120, Centro").count(), "the place Google found, to check")
        check("Chega no celular de Davi." in await txt(campo), f"and who gets it ({await txt(campo)!r})")
        check(pedidos[-1] == ("/api/integracao/sair", "CronologIA", True, {"local": "Clínica Boa Vista", "so_lugar": True}), f"only the Local goes ({pedidos[-1]})")
        await foto("campo", campo)
        for w, linhas in ((320, 2), (390, 2)):
            await A.set_viewport_size({"width": w, "height": 844}); await A.wait_for_timeout(300)
            tem = await campo.locator(".pick").evaluate_all("(l) => new Set(l.map((x) => Math.round(x.getBoundingClientRect().top))).size")
            cortados = await campo.locator(".pick span").evaluate_all("(l) => l.filter((x) => x.scrollWidth > x.clientWidth + 1).length")
            check(tem == linhas and cortados == 0 and await a.evaluate("(e) => { const s = e.renderRoot.querySelector('.sheet'); return s.scrollWidth <= s.clientWidth + 1; }"), f"{w}px: {tem} lines, {cortados} cut")
            if w == 320: await foto("320", campo)
        await sheet.locator(".btn.primary", has_text="Adicionar").click(); await wait_for(fechou, "added")
        uid = lambda n: st.events(P, f"{agora:%Y-%m-%dT00:00:00-03:00}", f"{agora + datetime.timedelta(days=3):%Y-%m-%dT00:00:00-03:00}", n)[0]["uid"]
        await wait_for(lambda: st.stored().get("sair", {}).get(f"{P}|{uid('Dentista')}", {}).get("min") == 0, "kept with the event")

        # leaving in about 20 minutes: the countdown on the locked screen
        await wait_for(lambda: notes("Saia às"), "the countdown arrives", tries=160)
        n = notes("Saia às")[0]; sai = dent.replace(second=0) - datetime.timedelta(minutes=35)
        check(n["title"].endswith(f"🚗 Saia às {sai:%H:%M}: Dentista") and n["message"] == "35 minutos até Clínica Boa Vista" and n["service"] == "mobile_app_pixel_8", f"the hour, the time and the phone ({n})")
        check(n["data"]["live_update"] is True and n["data"]["when"] == int(sai.timestamp()), "counts down to the hour of leaving")
        await vai("/calendario"); await a.locator(".seg button", has_text="Lista").first.click(); await A.wait_for_timeout(900)
        await a.locator(".panel.agenda .ev-row", has_text="Dentista").first.click(); await A.wait_for_timeout(500)
        check(f"Saia às {sai:%H:%M} · 35 minutos de carro" in await txt(sheet), f"on the sheet ({await txt(sheet)!r})")
        await foto("ficha")
        await sheet.locator(".btn", has_text="Editar").click(); await A.wait_for_timeout(500)
        check(await txt(campo.locator(".pick.on")) == "Na hora" and "Rua das Flores, 120" in await txt(campo), "Editar opens with it, and the place")
        # the traffic got worse: with 10 min antes, it is already the hour
        await campo.locator(".pick", has_text="Outro").click(); await campo.locator("input").fill("19"); await A.wait_for_timeout(300)
        await foto("outro", campo)
        await sheet.locator(".btn.primary", has_text="Salvar").click(); await wait_for(fechou, "saved")
        await wait_for(lambda: notes("Hora de sair"), "the alert of the hour of leaving", tries=700)
        n = notes("Hora de sair")[0]
        chega = dent.replace(second=0) - datetime.timedelta(minutes=19)
        check(n["message"] == f"35 minutos até Clínica Boa Vista, para chegar às {chega:%H:%M}." and n["data"]["actions"][0]["uri"].startswith("https://www.google.com/maps/dir/"), f"with the way on the map ({n})")
        await wait_for(lambda: [x for x in st.notifications() if x["message"] == "clear_notification" and x["data"]["tag"].startswith("cronologia-saindo-")], "and the countdown leaves the screen")

        # the computer, dark
        B, a2 = await pagina(1280, 900, "dark")
        await a2.evaluate("(e) => e._go('/config/integracoes')"); await B.wait_for_timeout(600)
        await foto("pc-cartao", a2.locator("#sair"), B)
        await a2.evaluate("(e) => { e._openForm({}); e._setForm({title: 'Consulta', location: 'Clínica Boa Vista', sair: 120}); e._sairMudouLocal(); }"); await B.wait_for_timeout(900)
        c2 = a2.locator(".sheet .field[data-f=sair]")
        check(await c2.locator(".pick").evaluate_all("(l) => new Set(l.map((x) => Math.round(x.getBoundingClientRect().top))).size") == 1, "1280px: one line")
        await foto("pc-campo", c2, B)
        check(not errs, f"no page errors {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop(); eco.shutdown()
summary()
