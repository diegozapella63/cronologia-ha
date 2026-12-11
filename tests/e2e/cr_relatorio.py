# CronologIA 1.179.0 (o dono: "relatório fora do padrão igual os outros apps, faltou a parte do 'cabeçalho' bonitinho. No
# relatório as opções também devem ficar no padrão igual os outros apps"; "em telas grandes poderia quebrar em 2 colunas";
# "compromisso deve ser igual o modelo de cima de percentual de realizados/concluídos"; "do relatório do cronologia tirar o
# abrir tudo e fechar tudo"): o Relatório com o servidor de verdade, no celular e no computador, no claro e no escuro.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
import asyncio, os, subprocess, time, shutil
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]; REPO = CRONOLOGIA
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/crrel-data"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)

MEDIR = """() => { const r = document.querySelector('cronologia-app').shadowRoot, q = (s) => r.querySelector(s);
  const box = (e) => { const b = e.getBoundingClientRect(); return {x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height)}; };
  const tools = [...r.querySelectorAll('.rep-tools > *')].map(box);
  const cards = [...r.querySelectorAll('.rep-grade > .panel')].map(box);
  return {cab: !!q('.rep-cab'), titulo: (q('.rep-tit') || {}).textContent, app: (q('.rep-app') || {}).textContent,
          faixa: q('.rep-cab') ? getComputedStyle(q('.rep-cab')).borderLeftWidth : null,
          resumo: !!q('#cr-resumo .g-kpis'), sw: r.querySelectorAll('.rep-tools .rep-sw').length, tools, cards, cartao: box(q('.rep-tools')),
          colunas: new Set(cards.map((c) => c.x)).size, mosaico: !!q('.rep-grade.mosaico'),
          dobrar: r.querySelectorAll('.dobrar-tudo').length, opcoes: !!q('#cr-opcoes'), marca: !!q('.rep-marca'),
          largura: document.documentElement.scrollWidth - innerWidth,
          comp: [...r.querySelectorAll('#cr-eventos .rep-right')].map((e) => e.textContent.trim())}; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--lang=pt-BR"])
        for w, h, tema in ((390, 900, "light"), (1280, 900, "dark")):
            pg = await b.new_page(viewport={"width": w, "height": h}, locale="pt-BR", color_scheme=tema)
            pg.set_default_timeout(8000)
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(2200)
            a = pg.locator("cronologia-app")
            await a.evaluate("(el) => el._go('/relatorio')")
            await pg.wait_for_function("() => !!document.querySelector('cronologia-app').shadowRoot.querySelector('.rep-cab')", timeout=15000)
            await pg.wait_for_timeout(600)
            m = await pg.evaluate(MEDIR)
            check(m["cab"] and m["titulo"] == "Relatório da agenda" and (m["app"] or "").startswith("CronologIA · agenda da família") and m["faixa"] == "6px",
                  f"{w} px: o cabeçalho dos apps ({m['titulo']}, {m['app']}, {m['faixa']})")
            check(m["resumo"], f"{w} px: os números no cartão Resumo")
            # o dono, com o print do Resumo: "espaçamento do card fora dos padrões": do último número à borda de baixo, o
            # respiro dos lados (18 px)
            vao = await pg.evaluate("""() => { const r = document.querySelector('cronologia-app').shadowRoot, c = r.querySelector('#cr-resumo'),
              k = c.querySelector('.g-kpis'), cb = c.getBoundingClientRect(), kb = k.getBoundingClientRect();
              return {baixo: Math.round(cb.bottom - kb.bottom), lado: Math.round(kb.left - cb.left)}; }""")
            check(abs(vao["baixo"] - vao["lado"]) <= 2, f"{w} px: o Resumo com o mesmo respiro embaixo e dos lados ({vao})")
            # fecha e abre num toque no título
            await a.evaluate("(el) => el.shadowRoot.querySelector('#cr-resumo > .mais-head, #cr-resumo .fold-head').click()")
            await pg.wait_for_timeout(400)
            fechado = await a.evaluate("(el) => el.shadowRoot.querySelector('#cr-resumo').classList.contains('fechada')")
            await a.evaluate("(el) => el.shadowRoot.querySelector('#cr-resumo > .mais-head, #cr-resumo .fold-head').click()")
            await pg.wait_for_timeout(400)
            check(fechado, f"{w} px: o Resumo fecha pelo título")
            check(m["sw"] >= 3 and not m["opcoes"] and m["dobrar"] == 0, f"{w} px: as chaves em botões, sem o cartão de opções e sem o Abrir tudo ({m['sw']}, {m['opcoes']}, {m['dobrar']})")
            alt = {t["h"] for t in m["tools"]}
            check(max(alt) - min(alt) <= 2, f"{w} px: as caixas, as chaves e o Baixar PDF da mesma altura ({alt})")
            if w >= 1000:
                # o dono: "veja o relatório do correria os campos se expandem na largura… faz igual do correria": num
                # cartão, na largura toda dele, as caixas e o Baixar PDF numa linha e as chaves na de baixo
                tops = sorted({round(t["y"]) for t in m["tools"]})
                linhas = [[t for t in m["tools"] if abs(t["y"] - y) <= 2] for y in tops]
                cheias = all(abs(sum(t["w"] for t in ln) + 10 * (len(ln) - 1) - m["cartao"]["w"] + 30) <= 3 for ln in linhas)
                check(len(linhas) == 2 and cheias, f"{w} px: duas linhas, cada uma na largura toda do cartão ({[[t['w'] for t in ln] for ln in linhas]}, {m['cartao']})")
                check(m["colunas"] == 2 and m["mosaico"], f"{w} px: os cartões em duas colunas, em mosaico ({m['colunas']}, {m['mosaico']})")
            else:
                check(m["colunas"] <= 1, f"{w} px: uma coluna no celular ({m['colunas']})")
            check(all("/" in c and c.endswith("%)") for c in m["comp"]), f"{w} px: os compromissos com realizados/total (pct%) ({m['comp'][:3]})")
            check(m["marca"], f"{w} px: a marca da CorrerIA Code no fim")
            check(m["largura"] <= 0, f"{w} px: nada passa da largura ({m['largura']})")
            # a chave guarda no aparelho e o PDF segue
            await a.evaluate("(el) => el.shadowRoot.querySelector('.rep-tools .rep-sw input').click()")
            await pg.wait_for_timeout(800)
            guardado = await pg.evaluate("localStorage.getItem('cronologia-relatorio')")
            href = await a.evaluate("(el) => el.shadowRoot.querySelector('.rep-pdf').getAttribute('href')")
            check('"eventos":false' in (guardado or "") and "eventos=0" in href, f"{w} px: Compromissos desligado, guardado e no PDF ({guardado}, {href})")
            await a.evaluate("(el) => el.shadowRoot.querySelector('.rep-tools .rep-sw input').click()")
            await pg.wait_for_timeout(800)
            # o nome de cada chave numa linha só (em duas colunas no celular, «Compromissos» quebrava no meio)
            linhas = await pg.evaluate("""() => [...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('.rep-sw-l > span')]
              .map((s) => [s.textContent, Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight || 20))])""")
            check(all(n <= 1 for _, n in linhas), f"{w} px: o nome de cada chave numa linha só ({linhas})")
            await pg.screenshot(path=f"{SP}/shots/crrel-{w}-{tema}.png")
            # os Gráficos (o dono: "espaçamentos nos gráficos do cronologia também fora dos padrões nos cards e campos")
            await a.evaluate("(el) => el._go('/graficos')")
            await pg.wait_for_function("() => !!document.querySelector('cronologia-app').shadowRoot.querySelector('#cg-resumo .g-kpis')", timeout=15000)
            await pg.wait_for_timeout(600)
            # o Filtros no padrão do alto das listas (o dono: "deixar os filtros no mesmo padrão de cards dos filtros dos outros
            # lugares dos apps"): a linha de 40 px, o fim do que abre a 12 px da borda (8 + 4), o título do campo a 7 px da caixa
            f = await pg.evaluate("""() => { const r = document.querySelector('cronologia-app').shadowRoot, c = r.querySelector('#cg-filtros'),
              cb = c.getBoundingClientRect(), l = c.querySelector('.agrupar-l'), last = c.querySelector('.agrupar').lastElementChild.getBoundingClientRect(),
              fl = c.querySelector('.field .flabel'), sel = c.querySelector('.field .select');
              return {alto: c.classList.contains('alto-lista'), linha: Math.round(l.getBoundingClientRect().height), baixo: Math.round(cb.bottom - last.bottom),
                titulo: fl && sel ? Math.round(sel.getBoundingClientRect().top - fl.getBoundingClientRect().bottom) : 7}; }""")
            check(f["alto"] and f["linha"] == 40 and abs(f["baixo"] - 12) <= 2 and abs(f["titulo"] - 7) <= 1, f"{w} px › Gráficos: o Filtros no cartão do alto das listas ({f})")
            await a.evaluate("(el) => el.shadowRoot.querySelector('#cg-filtros-l').click()")
            await pg.wait_for_timeout(300)
            fech = await pg.evaluate("""() => { const c = document.querySelector('cronologia-app').shadowRoot.querySelector('#cg-filtros');
              return {val: (c.querySelector('.agrupar-val') || {}).textContent || '', seg: !!c.querySelector('.agrupar-seg'), alt: Math.round(c.getBoundingClientRect().height)}; }""")
            check(fech["val"].startswith("· 30 dias") and not fech["seg"] and fech["alt"] <= 50, f"{w} px › Gráficos: o Filtros fechado diz o escolhido ({fech})")
            await pg.screenshot(path=f"{SP}/shots/crgraf-{w}-{tema}-fechado.png")
            await a.evaluate("(el) => el.shadowRoot.querySelector('#cg-filtros-l').click()")
            await pg.wait_for_timeout(200)
            await pg.screenshot(path=f"{SP}/shots/crgraf-{w}-{tema}.png")
            check(not errs, f"{w} px: no page errors {errs}")
            await pg.close()
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
