# CronologIA 1.232.0 (a ideia CR-R03, aprovada pelo dono em 25/12): quanto resta do remédio. O Tenho em casa nas Opções do cadastro, o
# Tomei que desconta, os Remédios acabando no Agora com o Pôr na lista (um EconomIA de mentira) e o Comprei mais. A casa é a
# inventada (Aurora, Davi e Mimi).
import os as _os
import asyncio, json, os, re, shutil, subprocess, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]
REPO = _os.environ.get("E2E_CRONOLOGIA", "")
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/cre-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share/economia"); os.makedirs(f"{SP}/shots", exist_ok=True)

# ---- o EconomIA de mentira: a lista dele e os pedidos que chegaram
CHAVE = "k" * 40
lista, pedidos = set(), []
class Economia(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _manda(self, st, corpo):
        b = json.dumps(corpo).encode()
        self.send_response(st); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def _tudo(self, corpo):
        nome = corpo["nome"] if corpo else parse_qs(urlsplit(self.path).query)["nome"][0]
        pedidos.append((self.command, self.headers.get("x-app"), self.headers.get("authorization"), corpo or nome))
        texto = None
        if corpo and corpo["acao"] == "lista": lista.add(nome); texto = f"{nome} na lista Semanal."
        if corpo and corpo["acao"] == "tirar_lista": lista.discard(nome); texto = f"{nome} saiu da lista."
        self._manda(200, {"versao": "1.151.0", "nome": nome, "na_lista": nome in lista, **({"texto": texto} if texto else {})})
    def do_GET(self): self._tudo(None)
    def do_POST(self): self._tudo(json.loads(self.rfile.read(int(self.headers["content-length"]))))
eco = ThreadingHTTPServer(("127.0.0.1", 0), Economia)
threading.Thread(target=eco.serve_forever, daemon=True).start()
def integracao(de):
    with open(f"{data}/share/economia/integracao.json", "w", encoding="utf-8") as f:
        json.dump({"app": "economia", "url": f"http://127.0.0.1:{eco.server_port}", "ip_url": "", "chave": CHAVE, "compras": "/api/integracao/compras", "compras_de": de}, f)

def liga():
    ps = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/ha.log", "w"), stderr=subprocess.STDOUT)]
    time.sleep(0.8)
    ps.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
    time.sleep(1.2)
    return ps
LARGO = "() => { const d = document.querySelector('cronologia-app').shadowRoot.querySelector('main'); return document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1; }"
CORTADOS = "el => [...el.querySelectorAll('.bill-tx b, .bill-tx small, .acaba-bts button')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent.trim())"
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
        integracao(["InventarIA"])  # o EconomIA sem a chave Remédios do CronologIA
        procs = liga()
        pg, a = await abrir(390)
        folha = a.locator(".sheet")
        # todos os avisos desde aqui (um aviso não espera o outro sair)
        await a.evaluate("el => { window._avisos = []; new MutationObserver(() => { const t = el.shadowRoot.querySelector('.toast'); const x = t && t.innerText.trim(); if (x && x !== window._avisos.at(-1)) window._avisos.push(x); }).observe(el.shadowRoot, { subtree: true, childList: true, characterData: true }); }")
        async def aviso(parte):
            await pg.wait_for_function("p => window._avisos.some(x => x.includes(p))", arg=parte)
            return True
        numero = lambda: a.evaluate("el => { const t = [...el.shadowRoot.querySelectorAll('nav .tab')].find(x => x.innerText.includes('Agora')); const n = t && t.innerText.match(/\\d+/); return n ? Number(n[0]) : 0; }")
        dose = a.locator("#remedios-hoje .dose", has_text="Ômega 3").first
        await dose.wait_for()
        antes = await numero()
        check(await a.locator(".acaba").count() == 0, "sem o Tenho em casa, nada de acabando")

        # o Editar: só o número muda, e não pergunta «só este dia?»
        async def editar(nome):
            linha = a.locator(".acaba", has_text=nome)  # o de uma dose que não é de hoje abre pelos Remédios acabando
            if await linha.count(): await linha.locator(".bill-main").click()
            else: await a.locator("#remedios-hoje .dose", has_text=nome).first.locator(".dose-main").click()
            await folha.get_by_role("button", name="Editar").click()
            campo = folha.locator('[data-f="opcoes"]')
            await campo.wait_for()
            if not await campo.locator(".opt-rows").is_visible(): await campo.locator(".flabel").click()
            await campo.locator(".opt-rows").scroll_into_view_if_needed()
            return campo
        campo = await editar("Ômega 3")
        tem = campo.get_by_label("Tenho em casa")
        check(await tem.input_value() == "" and await campo.get_by_label("Sai a cada dose").count() == 0, "Opções › Tenho em casa vem vazio, e a dose já diz quanto sai")
        await tem.fill("3x")
        check(await tem.input_value() == "3", "no campo só entra número")
        await pg.wait_for_timeout(350)
        await pg.screenshot(path=f"{SP}/shots/cre-opcoes.png")
        alt = await tem.evaluate("el => [el.getBoundingClientRect().height, getComputedStyle(el).fontSize]")
        check(alt == [50, "16px"], f"o campo tem 50 px e letra de 16: {alt}")
        await folha.locator(".sheet-actions .btn.primary").click()
        await folha.wait_for(state="detached")
        check(await aviso("Remédio salvo"), "Salvar só com o número não pergunta «só este dia?»")
        acaba = a.locator(".acaba", has_text="Ômega 3")
        await acaba.wait_for()
        texto = " ".join((await acaba.locator(".bill-tx").inner_text()).split())
        check(texto == "Ômega 3 Acaba em 2 dias · 3 cápsulas · Davi", f"no Agora: {texto}")
        check(await acaba.locator(".na-lista").count() == 0 and await acaba.locator(".comprei-mais").count() == 1, "sem o EconomIA aceitar pedidos daqui, só o Comprei mais")
        check(await numero() == antes + 1, f"conta no número vermelho do Agora ({antes} → {await numero()})")

        # o Tomei desconta e o Desfazer devolve
        await dose.locator(".dose-btn").click()
        await acaba.locator("small", has_text="1 cápsula").wait_for()
        check("Acaba em 2 dias" in await acaba.inner_text(), "a dose de hoje tomada tira 2: falta para a próxima, daqui a 2 dias")
        await a.locator(".toast button", has_text="Desfazer").first.click()
        await acaba.locator("small", has_text="3 cápsulas").wait_for()
        check(True, "o Desfazer devolve as duas")

        # com o EconomIA aceitando: o Pôr na lista, que também tira
        integracao(["InventarIA", "CronologIA"])
        await dose.locator(".dose-btn").click()
        botao = acaba.locator(".na-lista")
        await botao.wait_for()
        check(await botao.get_attribute("aria-pressed") == "false" and await botao.get_attribute("aria-label") == "Pôr na lista de compras: Ômega 3", "o Pôr na lista aparece com o EconomIA")
        await a.locator("#remedios-hoje").evaluate("el => el.scrollIntoView({ block: 'end' })")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{SP}/shots/cre-agora.png")
        cheio = await numero()
        await botao.click()
        await acaba.locator('.na-lista[aria-pressed="true"]').wait_for()
        check(await aviso("Ômega 3 na lista Semanal."), "o aviso é o do EconomIA, com o nome da lista")
        check(("POST", "CronologIA", f"Bearer {CHAVE}", {"nome": "Ômega 3", "acao": "lista"}) in pedidos, "vai só o nome do remédio")
        check(await numero() == cheio - 1, "na lista de compras, sai do número vermelho")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{SP}/shots/cre-na-lista.png")
        await botao.click()
        await acaba.locator('.na-lista[aria-pressed="false"]').wait_for()
        check("Ômega 3" not in lista and await aviso("Ômega 3 saiu da lista."), "o mesmo botão tira")
        await a.locator(".toast button", has_text="Desfazer").first.click()
        await acaba.locator('.na-lista[aria-pressed="true"]').wait_for()
        check("Ômega 3" in lista, "o Desfazer põe de volta")

        # a ficha e o Comprei mais
        await acaba.locator(".bill-main").click()
        await folha.locator(".ev-facts").wait_for()
        check("Em casa: 1 cápsula, acaba em 2 dias" in await folha.inner_text(), "a ficha diz quanto há em casa")
        await pg.wait_for_timeout(350)
        await pg.screenshot(path=f"{SP}/shots/cre-ficha.png")
        await folha.locator(".comprei-mais").click()
        n = folha.get_by_label("Quantos você comprou")
        await n.wait_for()
        check(await pg.evaluate("() => { const r = document.querySelector('cronologia-app').shadowRoot; return !r.activeElement || r.activeElement.tagName !== 'INPUT'; }"), "o teclado não abre sozinho")
        await folha.locator(".sheet-actions .btn.primary").click()
        check(await aviso("Escreva quantos você comprou") and await n.get_attribute("aria-invalid") == "true", "vazio: diz o que falta e marca o campo")
        await n.fill("60")
        check("fica com 61 cápsulas" in " ".join((await folha.locator(".next-line").inner_text()).split()), "a janela mostra com quantos fica")
        await pg.wait_for_timeout(350)
        await pg.screenshot(path=f"{SP}/shots/cre-comprei.png")
        await folha.locator(".sheet-actions .btn.primary").click()
        check(await aviso("Ômega 3: 61 cápsulas em casa"), "salva e diz com quantos ficou")
        await acaba.wait_for(state="detached")
        check(True, "sai dos Remédios acabando")
        if await folha.count(): await pg.keyboard.press("Escape")

        # a dose que não diz a quantidade pergunta quanto sai
        await a.locator("nav .tab.fab").click()
        await folha.locator(".model", has_text="Remédio").click()
        await folha.locator('textarea[data-obrigatorio="title"]').fill("Zinco")
        await folha.get_by_label("Dose", exact=True).fill("20 mg")
        op = folha.locator('[data-f="opcoes"]')
        if not await op.locator(".opt-rows").is_visible(): await op.locator(".flabel").click()
        await op.get_by_label("Tenho em casa").fill("4")
        sai = op.get_by_label("Sai a cada dose")
        await sai.wait_for()
        check(await sai.input_value() == "1", "dose «20 mg»: aparece o Sai a cada dose, com 1")
        await sai.fill("2")
        await op.locator(".opt-rows").scroll_into_view_if_needed()
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{SP}/shots/cre-sai.png")
        await folha.locator(".sheet-actions .btn.primary").click()
        zinco = a.locator(".acaba", has_text="Zinco")
        await zinco.wait_for()
        t = " ".join((await zinco.locator(".bill-tx").inner_text()).split())
        # a primeira dose é hoje ou amanhã, conforme a hora em que o teste roda
        check(bool(re.fullmatch(r"Zinco Acaba em [23] dias · 4", t)), f"4 em casa, 2 por dose: {t}")
        await campo_volta(a, folha, pg, editar)
        for largura, tema in ((320, "dark"), (390, "light"), (1280, "light"), (1280, "dark")):
            pg2, c = await abrir(largura, tema)
            cartao = c.locator("#remedios-hoje")
            await cartao.locator(".acaba").first.wait_for()
            check(await pg2.evaluate(LARGO), f"{largura} {tema}: nada passa da largura")
            corte = await cartao.evaluate(CORTADOS)
            check(not corte, f"{largura} {tema}: nenhum texto cortado {corte}")
            await cartao.evaluate("el => el.scrollIntoView({ block: 'end' })")
            await pg2.wait_for_timeout(300)
            await pg2.screenshot(path=f"{SP}/shots/cre-agora-{largura}-{tema}.png")
            await cartao.locator(".acaba .bill-main").first.click()
            await c.locator(".sheet .ev-acts").wait_for()
            await pg2.wait_for_timeout(350)
            await pg2.screenshot(path=f"{SP}/shots/cre-ficha-{largura}-{tema}.png")
            await c.locator(".sheet .comprei-mais").click()
            await c.locator(".sheet").get_by_label("Quantos você comprou").wait_for()
            await pg2.wait_for_timeout(350)
            await pg2.screenshot(path=f"{SP}/shots/cre-comprei-{largura}-{tema}.png")
            await pg2.context.close()
        check(not errs, f"sem erros na página {errs[:2]}")
        await b.close()

async def campo_volta(a, folha, pg, editar):
    """Apagar o número para de contar."""
    campo = await editar("Zinco")
    check(await campo.get_by_label("Tenho em casa").input_value() == "4" and await campo.get_by_label("Sai a cada dose").input_value() == "2", "o Editar mostra o que foi gravado")
    await campo.get_by_label("Tenho em casa").fill("0")
    await folha.locator(".sheet-actions .btn.primary").click()
    z = a.locator(".acaba", has_text="Zinco")
    await z.locator("small", has_text="Acabou").wait_for()
    check(True, "zero em casa: «Acabou»")
    campo = await editar("Zinco")
    await campo.get_by_label("Tenho em casa").fill("")
    await folha.locator(".sheet-actions .btn.primary").click()
    await z.wait_for(state="detached")
    check(True, "sem o número, para de contar e sai do Agora")
    # para as fotos: dois acabando
    for nome, q in (("Cálcio", "5"), ("DPrev", "3")):
        campo = await editar(nome)
        await campo.get_by_label("Tenho em casa").fill(q)
        await folha.locator(".sheet-actions .btn.primary").click()
        await a.locator(".acaba", has_text=nome).wait_for()

try:
    asyncio.run(main())
finally:
    for x in procs: x.terminate()
    eco.shutdown()
print(f"{n_ok} ok, {len(failed)} falharam", *failed, sep="\n")
raise SystemExit(1 if failed else 0)
