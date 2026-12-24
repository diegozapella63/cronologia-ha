# CronologIA 1.201.0 (o dono, com o print das escolhas da Duração estimada de outro app, sem ícone: "nao temos algum padrão
# que todos os botões tem que ter icones?"; "revisar todos os apps"): nas janelas de adicionar (Evento, Rotina, Remédio,
# Manutenção, Conta), na janela da conta, no Editar dela com os Anexos e nos Gráficos, todo botão com texto tem o ícone antes do nome, e
# nenhum nome corta: no celular (360 px) o semcorte.js pode tirar o ícone de uma fileira, só quando o nome não cabe; no
# computador (1280 px), as escolhas ficam com o ícone.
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
data = f"{SP}/cri-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)]
time.sleep(0.6)
aenv = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=aenv, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
time.sleep(1.2)

# os botões com texto, à vista, dentro de onde: sem o ícone, cortados e quantos o semcorte.js deixou sem o ícone. Ficam de
# fora as letras dos dias, as células do mês, o campo de hora e de data e os botões com avatar, bolinha de cor ou pizza.
BOTOES = """(el, sel) => {
  const out = { total: 0, sem: [], cortado: [], tirados: [] };
  for (const onde of el.renderRoot.querySelectorAll(sel)) for (const b of onde.querySelectorAll('button')) {
    if (!b.getClientRects().length) continue;
    const t = (b.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!t || b.matches('.wdp, .pickf, .wp-cell, .cal-day, .cal-month, .cal-title, .bring-row') || b.querySelector('.dot, .cat-dot, .avatar, .pie, .chk')) continue;
    out.total++;
    if (!b.querySelector(':scope > svg')) out.sem.push(t);
    else if (b.classList.contains('sc-sem-ic')) out.tirados.push(t);
    const partes = [b, ...b.querySelectorAll('span')];
    if (partes.some((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)) out.cortado.push(t);
  }
  return out;
}"""

# os campos de cada janela que ganharam o ícone, nas capturas
CAMPOS = {"Rotina": ["Repete", "Até quando"], "Remédio": ["Horários", "Repete", "Por quanto tempo"], "Manutenção": ["A cada", "Mostrar na tela inicial"], "Conta": ["Repete"]}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for largura in (360, 1280):
            ctx = await b.new_context(viewport={"width": largura, "height": 820}, timezone_id="America/Sao_Paulo", locale="pt-BR", device_scale_factor=2, color_scheme="light")
            ctx.set_default_timeout(8000)
            A = await ctx.new_page(); errs = []
            A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto("http://127.0.0.1:8099/"); await A.wait_for_timeout(1800)
            a = A.locator("cronologia-app")

            async def confere(nome, sel=".sheet"):
                await A.wait_for_timeout(500)  # o semcorte.js confere depois de desenhar
                r = await a.evaluate(BOTOES, sel)
                check(r["total"] > 0 and not r["sem"], f"{largura} px › {nome}: {r['total']} botões com texto, todos com o ícone {r['sem']}")
                check(not r["cortado"], f"{largura} px › {nome}: nenhum nome cortado {r['cortado']}")
                if largura >= 1000: check(not r["tirados"], f"{largura} px › {nome}: o semcorte.js não tirou nenhum ícone {r['tirados']}")
                elif r["tirados"]: print(f"     {nome}: o semcorte.js tirou o ícone de {r['tirados']}")
                return r

            async def adicionar(tipo=None):
                nova = a.locator(".top-acts .btn.nova", has_text="Adicionar")
                await (nova if await nova.count() and await nova.is_visible() else a.locator(".tab.fab")).click(); await A.wait_for_timeout(400)
                if tipo: await a.locator(".sheet .model", has_text=tipo).click(); await A.wait_for_timeout(400)

            async def fechar():
                await a.locator(".sheet .icon-btn[aria-label='Fechar']").first.click(); await A.wait_for_timeout(400)
                if await a.locator(".sair-fundo .sair-descartar").count():  # «Salvar as mudanças?»
                    await a.locator(".sair-fundo .sair-descartar").click(); await A.wait_for_timeout(400)

            await adicionar()
            rep = a.locator(".sheet .seg.rep-seg button")
            check([t.strip() for t in await rep.all_inner_texts()] == ["Não", "Todo dia", "Toda semana", "Todo mês", "Todo ano", "Outro"], f"{largura} px › Evento: o Repete com os nomes da rotina, e o Outro")
            check(await a.locator(".sheet .seg.rep-seg button > svg").count() == 6, f"{largura} px › Evento: o Repete com os seis ícones")
            await confere("Evento")
            await a.locator(".sheet .field", has=A.locator(".seg.rep-seg")).first.screenshot(path=f"{SP}/shots/cri-{largura}-evento.png")
            await fechar()
            for tipo, mais in (("Rotina", "Até uma data"), ("Remédio", "Por alguns dias"), ("Manutenção", None), ("Conta", None)):
                await adicionar(tipo)
                if mais: await a.locator(".sheet .pick", has_text=mais).click(); await A.wait_for_timeout(300)
                await confere(tipo)
                for k, campo in enumerate(CAMPOS[tipo]):
                    f = a.locator(".sheet .field", has=A.locator(".flabel", has_text=campo)).first
                    if await f.count(): await f.screenshot(path=f"{SP}/shots/cri-{largura}-{tipo.lower()}-{k}.png")
                await fechar()
            # a conta da Agora: a janela e, no Editar, os Anexos (o que é o arquivo; 1.202.0: os Anexos só no Editar)
            conta = a.locator(".bill", has_text="Conta de luz").locator(".bill-main")
            if await conta.count():
                await conta.first.click(); await A.wait_for_timeout(600)
                await confere("Conta de luz")
                await a.locator(".sheet .sheet-actions button", has_text="Editar").first.click(); await A.wait_for_timeout(600)
                # 1.206.5: sem o seletor do que é; o Escolher arquivo e o Tirar foto com o ícone
                check(await a.locator(".sheet .anx-rotulos").count() == 0 and await a.locator(".sheet .anx-add .anx-pick > svg").count() == 2, f"{largura} px › Anexos: Escolher arquivo e Tirar foto com o ícone")
                await confere("Conta de luz (Anexos)")
                await fechar()
            # os Gráficos: o período (1.219.0: os mesmos do Relatório, e o Outro)
            await a.evaluate("(el) => el._go('/graficos')"); await A.wait_for_timeout(1500)
            if await a.locator("#cg-filtros .agrupar.fechado").count(): await a.locator("#cg-filtros-l").click(); await A.wait_for_timeout(400)
            seg = a.locator("#cg-filtros .per-field .pick")
            check(await a.locator("#cg-filtros .per-field .pick > svg").count() == await seg.count() == 8, f"{largura} px › Gráficos: os oito períodos com o ícone")
            if await seg.count():
                await confere("Gráficos (Filtros)", ".g-filtros")
                await a.locator(".g-filtros").first.screenshot(path=f"{SP}/shots/cri-{largura}-graficos.png")
            check(not errs, f"{largura} px: nenhum erro na página {errs}")
            await ctx.close()
        await b.close()
try:
    asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" if not failed else f"{len(failed)} FAILED, {n_ok} passed")
