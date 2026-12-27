# CronologIA 1.242.0 (FA-S02): o dia da diarista: a opção em Opções, o cartão do Agora (por onde começar, o que falta comprar, o
# WhatsApp e o copiar), o pagamento em Contas a pagar e a guia do eSocial. Com um EconomIA e um GerencIA de mentira. Tudo inventado.
import os, sys, asyncio, datetime, json, threading, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

P = "calendar.pessoal"
CHAVE = "k" * 40
pedidos, contas = [], []
hoje = datetime.date.today()
class Fake(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def manda(self, d):
        b = json.dumps(d).encode()
        self.send_response(200); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        pedidos.append((self.path, self.headers.get("x-app")))
        self.manda({"produtos": ["Água sanitária", "Esponja de aço"]} if "limpeza" in self.path else {"hoje": hoje.isoformat(), "contas": contas, "categorias": [], "repete": [], "no_mes": []})
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["content-length"])))
        pedidos.append((self.path, d)); contas.append({"id": "n1", "tipo": "conta", "pago": False, "atrasada": False, "categoria": "", "conta": "", **{k: d.get(k) for k in ("descricao", "valor", "vencimento")}})
        self.manda({"ok": True, "id": "n1", "rev": 2})
srv = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
threading.Thread(target=srv.serve_forever, daemon=True).start()
st = Stack("crdiarista", data={"app": {"gerencia_on": True, "people": {"Davi": {"cal": P}}, "default_calendar": P}}, app_env={"CRONOLOGIA_DEV_USER_ID": "u-davi", "CRONOLOGIA_DEV_USER_NAME": "Davi"})
def partilha(app, **mais):
    os.makedirs(f"{st.dir}/share/{app}", exist_ok=True)
    json.dump({"app": app, "nome": app, "url": f"http://127.0.0.1:{srv.server_port}", "ip_url": None, "chave": CHAVE, "versao": "9.0.0", **mais}, open(f"{st.dir}/share/{app}/integracao.json", "w"))
partilha("gerencia", painel="/app/a1b2c3d4_gerencia")
dia = lambda n: (hoje + datetime.timedelta(days=n)).isoformat()
LARGA = "() => document.documentElement.scrollWidth > innerWidth + 1"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        async def pagina(w, h, tema="light"):
            ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2 if w < 1000 else 1, color_scheme=tema, has_touch=w < 1000)
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            ctx.set_default_timeout(8000)
            A = await ctx.new_page(); A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL); await A.wait_for_timeout(1500)
            return A, A.locator("cronologia-app")
        A, a = await pagina(390, 844)
        cartao, opcoes = a.locator("#diarista"), a.locator("#dia-diarista")
        async def txt(loc): return " ".join((await loc.inner_text()).split())
        async def vai(rota, pg=None): await (pg or a).evaluate("(e, r) => e._go(r)", rota); await A.wait_for_timeout(600)
        async def foto(nome, loc, pg=None):
            await loc.scroll_into_view_if_needed(); await (pg or A).wait_for_timeout(300); await (pg or A).screenshot(path=f"{SP}/shots/crdiarista-{nome}.png")
        guardado = lambda: st.stored()["app"].get("diarista") or {}

        # a casa: uma rotina atrasada em cada cômodo e a diarista amanhã
        for nome, comodo in (("Limpar o box", "Banheiro"), ("Lavar o piso", "Banheiro"), ("Limpar o forno", "Cozinha")):
            st.create(P, {"summary": nome, "dtstart": dia(-3), "dtend": dia(-2), "rrule": "FREQ=DAILY", "description": f"#rotina\nCômodo: {comodo}"})
        st.create(P, {"summary": "Diarista", "dtstart": f"{dia(1)}T08:00:00", "dtend": f"{dia(1)}T16:00:00"})
        await A.wait_for_timeout(1500)
        check(await cartao.count() == 0, "desligado: nada no Agora")
        await vai("/config/opcoes"); await opcoes.wait_for()
        check(await opcoes.locator(".field").count() == 0, "desligado: só a chave")
        await foto("desligado", opcoes)
        await opcoes.locator(".switch").first.click()
        await wait_for(lambda: guardado().get("on") is True, "ligado")
        await wait_for(lambda: opcoes.locator("[data-sem-economia]").count(), "sem o EconomIA: o que ligar lá")
        await opcoes.locator("#di-fone").fill("51 99999-1234"); await opcoes.locator("#di-fone").blur()
        await wait_for(lambda: guardado().get("fone") == "5551999991234", "o telefone, com o país")
        check(await opcoes.locator("#di-fone").input_value() == "(51) 99999-1234", "e escrito como se lê")
        await opcoes.locator(".switch-row", has_text="Pôr o pagamento no GerencIA").locator(".switch").click()
        await opcoes.locator("#di-valor").fill("180,50"); await opcoes.locator("#di-valor").blur()
        await wait_for(lambda: guardado().get("valor") == 180.5, "o valor do dia")
        await foto("opcoes", opcoes)
        await A.set_viewport_size({"width": 320, "height": 844}); await A.wait_for_timeout(300)
        check(not await A.evaluate(LARGA), "320 px: nada passa da largura nas opções")
        await foto("opcoes-320", opcoes); await A.set_viewport_size({"width": 390, "height": 844})

        # o EconomIA passa a dizer os produtos
        partilha("economia", compras="/api/integracao/compras", compras_de=["CronologIA"], limpeza="/api/integracao/limpeza")
        await vai("/agora"); await cartao.wait_for()
        await wait_for(lambda: ("/api/integracao/limpeza", "CronologIA") in pedidos, "pergunta ao EconomIA", tries=300)
        await wait_for(lambda: cartao.locator("text=Esponja de aço").count(), "e o cartão diz o que falta")
        t = await txt(cartao)
        check("Diarista" in t and "amanhã às 08:00" in t and "Banheiro" in t and "Limpar o forno" in t, f"o cartão ({t!r})")
        link = await cartao.locator("a.btn", has_text="Mandar no WhatsApp").get_attribute("href")
        check(link.startswith("https://wa.me/5551999991234?text=") and "- Banheiro: " in urllib.parse.unquote(link) and "- Esponja de aço" in urllib.parse.unquote(link), f"o WhatsApp abre com a mensagem pronta ({urllib.parse.unquote(link)!r})")
        await cartao.locator("button.btn", has_text="Copiar mensagem").click(); await A.wait_for_timeout(300)
        check((await A.evaluate("() => navigator.clipboard.readText()")).replace("\r", "") == urllib.parse.unquote(link.split("text=")[1]), "copia a mesma mensagem")
        check(not [x for x in pedidos if x[0].endswith("/nova")], "na véspera, nenhuma conta")
        for w in (390, 320):
            await A.set_viewport_size({"width": w, "height": 844}); await A.wait_for_timeout(300)
            cortados = await cartao.locator(".btn").evaluate_all("(l) => l.filter((x) => x.scrollWidth > x.clientWidth + 1).length")
            check(cortados == 0 and not await A.evaluate(LARGA), f"{w} px: nenhum botão cortado e nada passa da largura")
            await foto(f"cartao-{w}", cartao)

        # a guia do eSocial (a data depende do dia: a do servidor está em tests/diarista.test.mjs)
        await A.set_viewport_size({"width": 390, "height": 844})
        await a.evaluate("(e, v) => { e._home = { ...e._home, diarista: { ...e._home.diarista, guia: { mes: '2026-11', vence: v, dias: 1 } } }; }", dia(1)); await A.wait_for_timeout(300)
        check("Guia do eSocial" in await txt(cartao) and "vence amanhã" in await txt(cartao), "a guia no mesmo cartão")
        await foto("guia", cartao)
        await cartao.locator("button.btn", has_text="Já paguei").click()
        await wait_for(lambda: st.stored().get("faxina", {}).get("guia") == "2026-11", "Já paguei: guardado")
        await a.locator(".toast button", has_text="Desfazer").click()
        await wait_for(lambda: st.stored().get("faxina", {}).get("guia") == "", "e o Desfazer")

        # hoje também tem: a conta do dia vai para o GerencIA, uma vez
        st.create(P, {"summary": "Diarista", "dtstart": dia(0), "dtend": dia(1)})
        await wait_for(lambda: [x for x in pedidos if x[0].endswith("/nova")], "a conta do dia", tries=300)
        await A.wait_for_timeout(1500)
        novas = [x[1] for x in pedidos if x[0].endswith("/nova")]
        check(len(novas) == 1 and novas[0]["descricao"] == "Diarista" and novas[0]["valor"] == 180.5 and novas[0]["vencimento"] == dia(0), f"uma só ({novas})")
        check("hoje" in await txt(cartao), "e o cartão é o de hoje")

        # o computador, no escuro
        B, a2 = await pagina(1280, 900, "dark")
        await a2.locator("#diarista").wait_for(); await foto("pc", a2.locator("#diarista"), B)
        check(not await B.evaluate(LARGA), "1280 px: nada passa da largura")
        await a2.evaluate("(e) => e._go('/config/opcoes')"); await B.wait_for_timeout(600); await foto("pc-opcoes", a2.locator("#dia-diarista"), B)
        check(not errs, f"nenhum erro na página {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop(); srv.shutdown()
summary()
