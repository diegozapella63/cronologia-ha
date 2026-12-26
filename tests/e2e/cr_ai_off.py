# CronologIA 1.12.0: Mais headings like the InventarIA, and Mais › Integrações › Usar IA.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
RESOLVIA = _os.environ.get("E2E_RESOLVIA", "")
GERENCIA = _os.environ.get("E2E_GERENCIA", "")
INVENTARIA = _os.environ.get("E2E_INVENTARIA", "")
FIX = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fixtures")
import asyncio, json, os, subprocess, time, shutil, urllib.request, urllib.error
from playwright.async_api import async_playwright
from mais_lib import open_more
SP = _os.environ["E2E_TMP"]
REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/crai-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share")
json.dump({"app": {"score": {"enabled": True, "participants": ["Davi", "Aurora"], "period": "semana"}}}, open(f"{data}/cronologia.json", "w"))
fake = subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)
time.sleep(0.6)
app = subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)
time.sleep(1.2)
def stored(): return json.load(open(f"{data}/cronologia.json"))
def extract():
    try:
        urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8099/api/extract", data=json.dumps({"text": "Dentista amanhã às 10h"}).encode(), method="POST", headers={"content-type": "application/json"}))
        return 200
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}").get("code")
async def wait_for(fn, label, tries=40):
    for _ in range(tries):
        try:
            if (await fn()) if asyncio.iscoroutinefunction(fn) else fn(): return check(True, label)
        except Exception: pass
        await asyncio.sleep(0.25)
    check(False, label)
# the text of the chosen option and the room for it in the closed box (without the padding and the arrow), in px
CABE = """(s) => { const cs = getComputedStyle(s); const c = document.createElement("canvas").getContext("2d");
  c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  return [Math.ceil(c.measureText(s.options[s.selectedIndex].textContent.trim()).width), s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, color_scheme="dark")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto("http://127.0.0.1:8099/"); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app")
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(400)
        heads = {}
        for tab in ["Calendários", "Família", "Pontuação", "Integrações", "Dados", "Aparência", "Opções"]:
            await open_more(a, tab, 500)
            heads[tab] = [h.strip() for h in await a.locator(".mais-head h2").all_inner_texts()]
            await A.screenshot(path=f"{SP}/shots/crai-{tab}.png")
        print(heads)
        check(all(heads[t] for t in heads), "every Mais tab opens with icon headings")
        check(heads["Família"] == ["Pessoas e pets", "Dias fora"], f"Família: the people and the days away (1.162.0) ({heads['Família']})")
        check(heads["Dados"] == ["Exportar", "Backup na pasta share", "Apagados", "Importar", "Versões anteriores", "Onde ficam os dados", "Começar do zero"], "Dados in sections")
        # 1.85.0: the settings under Placar (so the card folds), then the deméritos
        check(heads["Pontuação"] == ["Deméritos", "Valem pontos"], f"Mais › Pontuação: the deméritos and what is worth points (1.155.0: the Placar went to Opções) ({heads['Pontuação']})")
        # 1.60.0: the CorrerIA with the apps of the family, before the AI; 1.61.0: the MemorIA before it
        check(heads["Integrações"] == ["Contas do GerencIA", "Tarefas do ResolvIA", "MemorIA", "OdisseIA", "CorrerIA", "Tempo", "Hora de sair", "Voos (AirLabs)", "IA", "Memória da IA", "Falar", "Uso da IA", "Sensores no Home Assistant"], f"Integrações ({heads['Integrações']})")
        check(await a.locator(".mais-head .mais-ic svg").count() == len(heads["Opções"]), "each heading has its icon")
        check(heads["Aparência"] == ["Tema", "Cor do app"] and heads["Opções"] == ["Adicionar", "Feriados", "Anexos", "Semana", "Avisos de remédio no celular", "Avisos da agenda no celular", "Placar"], f"Aparência: Tema and Cor do app; Opções: Adicionar, Feriados (1.192.0), Anexos (1.193.0), Semana, the medicine alerts and the Placar ({heads['Opções']})")
        # AI on by default: Novo shows the import strip
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(400)
        check(await a.locator(".sheet .imp-tile").count() == 3, "AI on: Novo has Colar mensagem, Escolher fotos, Digitalizar")
        # 1.75.0: no notes that only take room (the gallery one photo at a time, what the AI finds)
        txt = await a.locator(".sheet").inner_text()
        check("uma foto por vez" not in txt and "a IA encontra" not in txt and "Você confere" not in txt, "AI on: no notes under the tiles")
        await a.locator(".sheet .icon-btn[aria-label='Fechar']").first.click(); await A.wait_for_timeout(400)
        # off
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(300)
        await open_more(a, "Integrações"); await A.wait_for_timeout(400)
        await a.locator("input[aria-label='Usar IA']").uncheck()
        await wait_for(lambda: stored()["app"].get("ai_off") is True, "Usar IA off saved")
        txt = await a.locator("#leitura-ia").inner_text()
        check("A IA lê fotos e PDFs e conversa com você, por escrito ou falando." in txt and "Verificar de novo" not in txt and await a.locator("#leitura-ia select").count() == 0, "off: the AI panel only shows the switch")
        await A.screenshot(path=f"{SP}/shots/crai-off.png")
        await a.locator(".tab.fab").click(); await A.wait_for_timeout(400)
        check(await a.locator(".sheet .imp-tiles").count() == 0, "off: Novo has no AI import")
        await a.locator(".sheet .icon-btn[aria-label='Fechar']").first.click(); await A.wait_for_timeout(400)
        check(extract() == (409, "ai_off"), "off: the server refuses to read with AI")
        await a.locator(".tab", has_text="Agora").click(); await A.wait_for_timeout(500)
        check(await a.locator(".mic-top:not(.chat-top):visible").count() == 0, "off: no Falar on Agora")
        await a.locator(".tab", has_text="Calendário").click(); await A.wait_for_timeout(500)
        check(await a.locator(".mic-top:not(.chat-top):visible").count() == 0, "off: no Falar on Calendário")
        await a.locator(".tab", has_text="Mais").click(); await A.wait_for_timeout(300)
        await open_more(a, "Dados"); await A.wait_for_timeout(400)
        check(await a.locator("#dados .btn", has_text="Escolher .ics").count() == 1, "off: .ics import still in Dados")
        # back on
        await open_more(a, "Integrações"); await A.wait_for_timeout(400)
        await a.locator("input[aria-label='Usar IA']").check()
        await wait_for(lambda: "ai_off" not in stored()["app"], "back on")
        # 1.100.0: the IA card: one AI for conversing and one for photos and PDFs (none: the same)
        await A.wait_for_timeout(800)
        conv, fotos = a.locator("#leitura-ia select[aria-label='IA para conversar']"), a.locator("#leitura-ia select[aria-label='IA para ler fotos e PDFs']")
        check(await conv.count() == 1 and await fotos.count() == 1, "on: Para conversar and Para ler fotos e PDFs")
        first = await fotos.evaluate("(s) => s.options[0].textContent.trim()")
        opts = await fotos.evaluate("(s) => [...s.options].slice(1).map((o) => o.value)")
        check(first == "Igual à de conversar" and opts and all(o.startswith("ai_task.") for o in opts), f"photos: the same of conversing by default, then the ones that read photos ({first}, {opts})")
        await fotos.select_option(opts[0])
        await wait_for(lambda: stored()["app"].get("ai_photos") == opts[0], "the AI for photos saved")
        await fotos.select_option("")
        await wait_for(lambda: not stored()["app"].get("ai_photos"), "back to the same of conversing")
        check(extract() != (409, "ai_off"), "on: the server reads again")
        # 1.196.0: com o CorrerIA ligado e a chave lá (share/correria/central.json), o Claude e o Gemini do CorrerIA na caixa
        os.makedirs(f"{data}/share/correria", exist_ok=True)
        json.dump({"versao": 1, "url": "http://127.0.0.1:9", "ip_url": None, "gerar": {"rota": "/api/central/gerar"}, "ia": [{"id": "correria.claude", "nome": "Claude (pelo CorrerIA)", "modelo": "x"}, {"id": "correria.gemini", "nome": "Gemini (pelo CorrerIA)", "modelo": "y"}], "gravado_em": "2026-12-14T08:00:00-03:00"}, open(f"{data}/share/correria/central.json", "w"))
        nomes = lambda s: s.evaluate("(s) => [...s.options].map((o) => o.textContent.trim())")
        check(not any("CorrerIA" in o for o in await nomes(conv)), "CorrerIA off: only the AIs of Home Assistant")
        await a.locator("input[aria-label='Usar com o CorrerIA']").check()
        await wait_for(lambda: stored()["app"].get("correria_on") is True, "CorrerIA on")
        async def tem_central():
            o = await nomes(conv)
            return "Claude (pelo CorrerIA)" in o and "Gemini (pelo CorrerIA)" in o
        await wait_for(tem_central, "the Claude and the Gemini of the CorrerIA in the select")
        check("Gemini (pelo CorrerIA)" in await nomes(fotos), "and in the one for photos and PDFs")
        await conv.select_option("correria.gemini")
        await wait_for(lambda: stored()["app"].get("ai_entity") == "correria.gemini", "Gemini pelo CorrerIA saved")
        await a.locator("#leitura-ia").screenshot(path=f"{SP}/crai_central.png")
        # a chave saiu do CorrerIA: o cartão diz, e a escolha fica (sem trocar de IA sozinho)
        os.remove(f"{data}/share/correria/central.json")
        await a.locator("#leitura-ia button", has_text="Verificar de novo").click()
        async def diz_que_saiu():
            return "O Gemini pelo CorrerIA não está mais disponível" in await a.locator("#leitura-ia").inner_text()
        await wait_for(diz_que_saiu, "gone: the card says it")
        check("Gemini pelo CorrerIA" in await nomes(conv), "the choice stays, named")
        # 1.196.1: no celular (390 px) o nome cabe na caixa fechada (antes, «Gemini pelo CorrerIA (não encontrada)» era
        # cortado); o porquê fica no alto do cartão
        cabe = await conv.evaluate(CABE)
        check(cabe[0] <= cabe[1], f"390 px: the name of the AI that left fits in the closed box ({cabe})")
        await a.locator("#leitura-ia").screenshot(path=f"{SP}/shots/crai-central-saiu.png")
        check(stored()["app"].get("ai_entity") == "correria.gemini", "never another AI in its place")
        await conv.select_option("")
        await wait_for(lambda: not stored()["app"].get("ai_entity"), "back to the default of Home Assistant")
        await a.locator(".tab", has_text="Agora").click(); await A.wait_for_timeout(800)
        check(await a.locator(".mic-top:not(.chat-top):visible").count() == 1, "on: Falar back on Agora")
        check(not errs, f"no page errors {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    app.kill(); fake.kill()
print(f"{n_ok} checks passed" if not failed else f"{len(failed)} FAILED, {n_ok} passed")
