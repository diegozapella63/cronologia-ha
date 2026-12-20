# CronologIA 1.193.0 (os Anexos, o dono: «Pode fazer conforme todas suas sugestões»): na janela da conta, guardar um PDF,
# Ler com a IA (as sugestões, sem o número de série nem o IMEI), Mandar ao Gemini Notebook só com o estado.json do
# CorrerIA conectado (o arquivo na pasta de entrada), Apagar com a confirmação; o comprovante do Paguei; a manutenção no
# computador. Em 390 e em 1280 px, nada passa da largura. Arquivos inventados, feitos aqui.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
import asyncio, json, os, subprocess, time, shutil
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]
REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/cranx-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
PDF = f"{data}/boleto teste.pdf"
open(PDF, "wb").write(b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n")
JPG = f"{data}/comprovante.jpg"
open(JPG, "wb").write(bytes([0xFF, 0xD8, 0xFF, 0xE0]) + bytes(64))
fake = subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)
time.sleep(0.6)
app = subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)
time.sleep(1.2)
def indice():
    try: return json.load(open(f"{data}/anexos/indice.json"))["itens"]
    except Exception: return {}
async def wait_for(fn, label, tries=40):
    # fn pode devolver o valor ou a corrotina (o count() do Playwright): espera a corrotina antes de olhar
    for _ in range(tries):
        try:
            r = fn()
            if asyncio.iscoroutine(r): r = await r
            if r: return check(True, label)
        except Exception: pass
        await asyncio.sleep(0.25)
    check(False, label)
async def sem_sobra(A, label):
    w = await A.evaluate("""() => { const app = document.querySelector('cronologia-app'); const s = app.shadowRoot.querySelector('.sheet');
      return s ? [s.scrollWidth, s.clientWidth] : [0, 0]; }""")
    check(w[0] <= w[1] + 1, f"{label}: nada passa da largura ({w})")
async def editar(A, a):
    # 1.202.0 (o dono: "os anexos devem aparecer somente no editar e não aqui"): a janela do item sem os Anexos; eles ficam no Editar
    check(await a.locator(".sheet .anexos").count() == 0, "a janela do item sem os Anexos")
    await a.locator(".sheet .sheet-actions button", has_text="Editar").first.click(); await A.wait_for_timeout(600)
async def fechar(A, a):
    # fecha o que estiver aberto: o Voltar, e o Descartar se perguntar «Salvar as mudanças?»
    for _ in range(6):
        if await a.locator(".sheet").count() == 0: return
        descartar = a.locator(".sair-fundo button", has_text="Descartar")
        if await descartar.count(): await descartar.first.click()
        else: await a.locator(".scrim").first.click(position={"x": 5, "y": 5})
        await A.wait_for_timeout(350)
# 1.197.4 (o dono: «em telas grandes, deixa os botoes ali na mesma linha do nome do arquivo alinhados na direita»; e
# «em telas grandes aqui deixar os botões em 2 linhas»): a linha do anexo pela largura da lista. De 720 px, numa linha só,
# os botões na direita; de 480 a 719, os botões embaixo do nome, dois por linha e da mesma largura; abaixo de 480, embaixo
# do nome, como era. As capturas vão também para o E2E_PRINTS (o _revisao/prints), quando ele vem.
PRINTS = os.environ.get("E2E_PRINTS", "")
GEO = """() => { const app = document.querySelector('cronologia-app'); const ul = app.shadowRoot.querySelector('.sheet .anx-lista');
  const li = ul && ul.querySelector(':scope > li.anx'); if (!li) return null;
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return {x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height}; };
  const acts = li.querySelector(':scope > .anx-acts'); const cs = getComputedStyle(li);
  return { lista: ul.getBoundingClientRect().width, txt: r(li.querySelector(':scope > .anx-txt')), acts: r(acts),
    bts: [...acts.children].map((e) => ({ ...r(e), ic: e.classList.contains('icon-btn') })),
    dentro: li.getBoundingClientRect().right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth),
    quebra: [...acts.querySelectorAll('span')].some((s) => s.getClientRects().length > 1) }; }"""
async def linha_anexo(A, a, larg, faixa, nome_print, confirma=False):
    g = await A.evaluate(GEO)
    if not g: return check(False, f"{larg}: a linha do anexo")
    bts, L = g["bts"], g["lista"]
    tops = sorted({round(b["y"] + b["h"] / 2) for b in bts})  # o meio de cada botão: o Apagar redondo é mais alto que os outros
    tag = f"{larg}{', a pergunta do Apagar' if confirma else ''}: a lista com {L:.0f} px"
    check({"uma": L >= 720, "duas": 480 <= L < 720, "estreita": L < 480}[faixa], f"{tag}: na faixa {faixa}")
    if L >= 720:
        check(len(tops) == 1 and g["acts"]["y"] < g["txt"]["b"] and g["acts"]["b"] > g["txt"]["y"] and abs(g["acts"]["r"] - g["dentro"]) <= 2,
              f"{tag}: os botões na linha do nome, alinhados na direita ({tops}, {g['acts']['r']:.0f}/{g['dentro']:.0f})")
    elif L >= 480:
        lab = [b for b in bts if not b["ic"]] if len(bts) % 2 == 0 else [b for b in bts[:-1] if not b["ic"]]
        col2 = [b["x"] for i, b in enumerate(bts) if i % 2 == 1]
        check(len(tops) == (len(bts) + 1) // 2 and g["acts"]["y"] >= g["txt"]["b"] - 1 and max(b["w"] for b in lab) - min(b["w"] for b in lab) <= 2
              and max(col2) - min(col2) <= 2 and abs(bts[0]["w"] - (g["acts"]["w"] - 6) / 2) <= 2 and not g["quebra"],
              f"{tag}: embaixo do nome, dois por linha, da mesma largura ({tops}, {[round(b['w']) for b in bts]})")
    else:
        # 1.215.0 (o dono: "padronizar os botões dentro do card de anexos"): também no celular, dois por linha, da mesma largura
        par = bts if len(bts) % 2 == 0 else bts[:-1]
        check(g["acts"]["y"] >= g["txt"]["b"] - 1 and len(tops) == (len(bts) + 1) // 2 and max(b["w"] for b in par) - min(b["w"] for b in par) <= 2
              and all(b["h"] >= 38 for b in bts), f"{tag}: os botões embaixo do nome, dois por linha, da mesma largura ({tops}, {[round(b['w']) for b in bts]})")
    if confirma:
        check(g["txt"]["h"] <= (28 if L >= 480 else 50), f"{tag}: «Apagar …? Não volta.» numa linha de texto, não uma palavra embaixo da outra ({g['txt']['h']:.0f})")
    await a.locator(".sheet .anexos").screenshot(path=f"{SP}/shots/{nome_print}")
    if PRINTS: await a.locator(".sheet .anexos").screenshot(path=f"{PRINTS}/{nome_print}")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, accept_downloads=True)
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto("http://127.0.0.1:8099/"); await A.wait_for_timeout(1500)
        a = A.locator("cronologia-app")
        await a.locator(".panel.bills").wait_for(timeout=8000)
        await a.locator(".bill", has_text="Conta de luz").locator(".bill-main").click(); await A.wait_for_timeout(500)
        await editar(A, a)
        sec = a.locator(".sheet .anexos")
        check(await sec.count() == 1 and "Escolher arquivo" in await sec.inner_text(), "o Editar da conta tem os Anexos")
        rot = [t.strip() for t in await sec.locator(".anx-rotulos button").all_inner_texts()]
        check(rot == [], f"1.206.5: sem o seletor do que é ({rot})")
        await sec.locator("input[type=file][multiple]").set_input_files(PDF)
        await wait_for(lambda: a.locator(".sheet .anx", has_text="boleto teste.pdf").count(), "guardado: na lista")
        meta = " ".join((await a.locator(".sheet .anx .anx-meta").first.inner_text()).split())
        check(meta.startswith("PDF · 1 KB · "), f"o formato, o tamanho e a data ({meta})")
        check(any(i["tipo"] == "conta" and i["arquivos"][0]["nome"] == "boleto teste.pdf" for i in indice().values()), "no /data/anexos/indice.json")
        await sem_sobra(A, "390 px, a conta")
        await A.screenshot(path=f"{SP}/shots/cranx-390-conta.png", full_page=True)
        # Baixar: o arquivo como foi guardado
        async with A.expect_download() as dl:
            await a.locator(".sheet .anx a", has_text="Baixar").first.click()
        d = await dl.value
        caminho = f"{data}/baixado.pdf"; await d.save_as(caminho)
        check(open(caminho, "rb").read() == open(PDF, "rb").read() and d.suggested_filename == "boleto teste.pdf", f"Baixar: o mesmo arquivo ({d.suggested_filename})")
        # Ler com a IA: só sugestões, nada marcado
        await a.locator(".sheet .anx button", has_text="Ler com a IA").first.click()
        await a.locator(".sheet .anx-sug").wait_for(timeout=8000)
        sug = " ".join((await a.locator(".sheet .anx-sug").inner_text()).split())
        check("Valor R$ 187,40" in sug and "Vencimento" in sug and await a.locator(".sheet .anx-sug input:checked").count() == 0, f"Ler com a IA: as sugestões, nenhuma marcada ({sug[:120]})")
        await A.screenshot(path=f"{SP}/shots/cranx-390-sugestoes.png", full_page=True)
        await a.locator(".sheet .anx-sug-l", has_text="Valor").locator("input").check()
        await a.locator(".sheet .anx-sug button", has_text="Usar").click(); await A.wait_for_timeout(500)
        valor = await a.locator(".sheet input[inputmode='decimal']").first.input_value() if await a.locator(".sheet input[inputmode='decimal']").count() else ""
        check(await a.locator(".sheet .sheet-head", has_text="Editar conta").count() == 1 and "187,40" in valor, f"Usar: o Editar com o valor, para conferir e salvar ({valor})")
        check(any(i["tipo"] == "conta" for i in indice().values()), "nada salvo sozinho: o item continua como estava")
        await fechar(A, a)
        # o Gemini Notebook: sem o CorrerIA conectado, sem o botão; conectado, o arquivo na pasta de entrada
        await a.locator(".bill", has_text="Conta de luz").locator(".bill-main").click(); await A.wait_for_timeout(500)
        await editar(A, a)
        check(await a.locator(".sheet .anx button", has_text="Mandar ao Gemini Notebook").count() == 0, "sem o estado.json do CorrerIA: sem o Mandar")
        await fechar(A, a)
        os.makedirs(f"{data}/share/correria/notebook", exist_ok=True)
        json.dump({"conectado": True, "ultimo": {}}, open(f"{data}/share/correria/notebook/estado.json", "w"))
        await a.locator(".bill", has_text="Conta de luz").locator(".bill-main").click(); await A.wait_for_timeout(600)
        await editar(A, a)
        await a.locator(".sheet .anx button", has_text="Mandar ao Gemini Notebook").click()
        await wait_for(lambda: a.locator(".sheet .anx-nb", has_text="Na fila do Gemini Notebook").count(), "Mandar: na fila")
        entrada = f"{data}/share/cronologia/notebook/entrada"
        fs = sorted(os.listdir(entrada)) if os.path.isdir(entrada) else []
        meta = json.load(open(f"{entrada}/{[f for f in fs if f.endswith('.json')][0]}")) if fs else {}
        check(len(fs) == 2 and meta.get("app") == "cronologia" and meta.get("titulo") == "Conta de luz · boleto teste.pdf", f"a pasta de entrada: o PDF e o .json ({fs}, {meta})")
        await linha_anexo(A, a, "390 px", "estreita", "cronologia-anexos-390.png")
        # Apagar: pergunta antes
        await a.locator(".sheet .anx-apagar").first.click()
        check("Não volta" in await a.locator(".sheet .anx.confirma").inner_text(), "Apagar pergunta antes")
        await linha_anexo(A, a, "390 px", "estreita", "cronologia-anexos-390-apagar.png", confirma=True)
        await a.locator(".sheet .anx.confirma button", has_text="Apagar").click()
        async def apagado():
            return await a.locator(".sheet .anx").count() == 0 and not any(i["tipo"] == "conta" for i in indice().values())
        await wait_for(apagado, "apagado: some da lista e do disco")
        await fechar(A, a)
        # o Paguei: anexar o comprovante? (dá para pular)
        await a.locator(".bill", has_text="Conta de luz").locator(".dose-btn").click(); await A.wait_for_timeout(600)
        check(await a.locator(".sheet .sheet-head", has_text="Comprovante").count() == 1, "o Paguei pergunta do comprovante")
        await A.screenshot(path=f"{SP}/shots/cranx-390-comprovante.png")
        await a.locator(".sheet input[type=file][multiple]").set_input_files(JPG)
        await wait_for(lambda: any(f.get("rotulo") == "comprovante" for i in indice().values() for f in i["arquivos"]), "o comprovante guardado na conta")
        check(await a.locator(".sheet .sheet-head", has_text="Comprovante").count() == 0, "e a janela fecha")
        # no computador: a manutenção, com os botões numa linha
        await A.set_viewport_size({"width": 1280, "height": 900}); await A.wait_for_timeout(600)
        await a.locator(".maint", has_text="Trocar o filtro de água").first.locator(".maint-main").click(); await A.wait_for_timeout(600)
        await editar(A, a)
        rot = [t.strip() for t in await a.locator(".sheet .anexos .anx-rotulos button").all_inner_texts()]
        check(rot == [], f"a manutenção: 1.206.5, sem o seletor do que é ({rot})")
        await a.locator(".sheet .anexos input[type=file][multiple]").set_input_files(PDF)
        await wait_for(lambda: a.locator(".sheet .anx", has_text="boleto teste.pdf").count(), "1280 px: guardado na manutenção")
        await a.locator(".sheet .anx button", has_text="Ler com a IA").first.click()
        await a.locator(".sheet .anx-sug").wait_for(timeout=8000)
        sug = " ".join((await a.locator(".sheet .anx-sug").inner_text()).split())
        check("Garantia até" in sug and "SN4821377" not in sug and "356938035643809" not in sug and "série" not in sug.lower(), f"a manutenção: a garantia, sem o número de série nem o IMEI ({sug[:160]})")
        await sem_sobra(A, "1280 px, a manutenção")
        await A.screenshot(path=f"{SP}/shots/cranx-1280-manutencao.png")
        # 1.202.0: os Anexos só no Editar (a janela larga): a lista com 720 px ou mais, numa linha só, os botões na direita
        await a.locator(".sheet .anx-sug button", has_text="Agora não").click(); await A.wait_for_timeout(300)
        await a.locator(".sheet .anx button", has_text="Ler com a IA").first.click()
        await a.locator(".sheet .anx-sug").wait_for(timeout=8000)
        await a.locator(".sheet .anx-sug-l", has_text="A cada").locator("input").check()
        await a.locator(".sheet .anx-sug button", has_text="Usar").click(); await A.wait_for_timeout(800)
        await linha_anexo(A, a, "1280 px, o Editar", "uma", "cronologia-anexos-1280.png")
        await a.locator(".sheet .anx-apagar").first.click(); await A.wait_for_timeout(300)
        await linha_anexo(A, a, "1280 px, o Editar", "uma", "cronologia-anexos-1280-apagar.png", confirma=True)
        await a.locator(".sheet .anx.confirma button", has_text="Cancelar").click(); await A.wait_for_timeout(300)
        # numa linha de uns 560 px (a janela em 600 px): os botões em duas linhas de dois
        await A.set_viewport_size({"width": 600, "height": 900}); await A.wait_for_timeout(700)
        await linha_anexo(A, a, "600 px", "duas", "cronologia-anexos-560.png")
        await a.locator(".sheet .anx-apagar").first.click(); await A.wait_for_timeout(300)
        await linha_anexo(A, a, "600 px", "duas", "cronologia-anexos-560-apagar.png", confirma=True)
        await a.locator(".sheet .anx.confirma button", has_text="Cancelar").click(); await A.wait_for_timeout(300)
        await sem_sobra(A, "600 px, a manutenção")
        check(not errs, f"no page errors {errs}")
        await b.close()
try:
    asyncio.run(main())
finally:
    app.kill(); fake.kill()
print(f"{n_ok} checks passed" if not failed else f"{len(failed)} FAILED, {n_ok} passed")
