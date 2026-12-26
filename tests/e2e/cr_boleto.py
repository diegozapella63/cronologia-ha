# CronologIA 1.239.0: o Copiar código do boleto e do Pix nas Contas a pagar e na ficha da conta, com um GerencIA de mentira (como
# o MemorIA do cr_cheia_memo). Em 390, 320 e 1280 px, no claro e no escuro. Contas e códigos inventados.
import os, sys, asyncio, json, threading
from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, summary
from playwright.async_api import async_playwright

COD = "0019" + "1" * 43
def conta(i, nome, valor, dias, **mais):
    return {"id": i, "tipo": "conta", "descricao": nome, "valor": valor, "vencimento": (date.today() + timedelta(days=dias)).isoformat(), "pago": False, "atrasada": dias < 0, "categoria": "Lazer", "conta": "", **mais}
CONTAS = [conta("a", "Curso de violão", 120, 1, codigo=COD, codigo_aviso="Confira antes de pagar: o código é de R$ 123,45."),
          conta("b", "Internet", 99.9, 2, codigo=COD), conta("c", "Condomínio", 400, 3)]

class Fake(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        body = json.dumps({"hoje": date.today().isoformat(), "contas": CONTAS, "categorias": [], "repete": [], "no_mes": []}).encode()
        self.send_response(200)
        self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(body))); self.end_headers()
        self.wfile.write(body)

srv = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
threading.Thread(target=srv.serve_forever, daemon=True).start()
st = Stack("crboleto", data={"app": {"gerencia_on": True}})
os.makedirs(f"{st.dir}/share/gerencia", exist_ok=True)
json.dump({"app": "gerencia", "nome": "GerencIA", "url": f"http://127.0.0.1:{srv.server_port}", "ip_url": None, "chave": "segredo", "versao": "1.204.0", "painel": "/app/a1b2c3d4_gerencia"}, open(f"{st.dir}/share/gerencia/integracao.json", "w"))
LARGA = "() => document.documentElement.scrollWidth > innerWidth + 1"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        for w, h, tema in ((390, 844, "light"), (320, 700, "dark"), (1280, 900, "light")):
            tag = f"{w} px"
            ctx = await b.new_context(viewport={"width": w, "height": h}, color_scheme=tema, timezone_id="America/Sao_Paulo", locale="pt-BR")
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            ctx.set_default_timeout(8000)
            A = await ctx.new_page()
            A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL)
            a = A.locator("cronologia-app")
            await a.locator("#contas .bill-cod").first.wait_for(timeout=15000)
            check(await a.locator("#contas .bill").count() >= 3 and await a.locator("#contas .bill-cod").count() == 2, f"{tag}: o botão só nas contas com código")
            check(await a.locator("#contas .cod-aviso").all_inner_texts() == ["Confira antes de pagar: o código é de R$ 123,45."], f"{tag}: o aviso só na que não bate")
            await a.locator("#contas .bill-cod .btn").first.scroll_into_view_if_needed()
            await a.locator("#contas .bill-cod .btn").first.click()
            await a.get_by_text("Código copiado. Cole no app do banco.").first.wait_for()
            check(await A.evaluate("navigator.clipboard.readText()") == COD, f"{tag}: copiou o código")
            check(not await A.evaluate(LARGA), f"{tag}: nada passa da largura")
            await A.wait_for_timeout(300)
            await a.locator("#contas").screenshot(path=f"{SP}/shots/cr_boleto_lista_{w}.png")
            await A.evaluate("navigator.clipboard.writeText('nada')")
            await a.locator("#contas .bill-main", has_text="Curso de violão").click()
            await a.locator(".ficha-cod .btn").wait_for()
            check("Confira antes de pagar" in await a.locator(".ficha-cod").inner_text(), f"{tag}: o aviso na ficha")
            await A.wait_for_timeout(400)
            await A.screenshot(path=f"{SP}/shots/cr_boleto_ficha_{w}.png")
            cod, hoje = await a.locator(".ficha-cod .btn").bounding_box(), await a.get_by_role("button", name="Pagar hoje").bounding_box()
            check(7 <= hoje["y"] - cod["y"] - cod["height"] <= 19, f"{tag}: o espaço até o Pagar hoje ({hoje['y'] - cod['y'] - cod['height']})")
            await a.locator(".ficha-cod .btn").click()
            await A.wait_for_timeout(300)
            check(await A.evaluate("navigator.clipboard.readText()") == COD, f"{tag}: copiou na ficha")
            await ctx.close()
        check(not errs, f"sem erro na página {errs[:2]}")
        await b.close()

try:
    asyncio.run(main())
finally:
    st.stop()
summary()
