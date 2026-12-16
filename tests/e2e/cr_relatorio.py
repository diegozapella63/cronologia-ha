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
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_HISTORICO_MS="300", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)
# 1.194.0: o histórico dos gráficos fecha os 90 dias de antes logo depois de começar (o env: só nos testes)
for _ in range(60):
    if os.path.exists(f"{data}/historico.json"): break
    time.sleep(0.25)

# 1.194.0 (o dono: «Gostei de todas as sugestões, faça todas»): os gráficos que dizem se vai bem ou mal, cada um com a frase,
# iguais nos Gráficos (cg-) e no Relatório (cr-); sem Por calendário, Por dia da semana e Por período
GRAF = """(pre) => { const r = document.querySelector('cronologia-app').shadowRoot;
  const ids = [...r.querySelectorAll('.panel[id^="' + pre + '-"]')].map((p) => p.id);
  const frases = Object.fromEntries(['quem', 'doses', 'mensal'].map((k) => [k, ((r.querySelector('#' + pre + '-' + k + ' .g-frase') || {}).className || '') + ' ' + ((r.querySelector('#' + pre + '-' + k + ' .g-frase') || {}).textContent || '').trim()]));
  const cal = r.querySelector('#' + pre + '-doses .g-dosecal'), painel = r.querySelector('#' + pre + '-doses');
  const sobra = cal && painel ? Math.round(cal.getBoundingClientRect().right - painel.getBoundingClientRect().right) : 0;
  return {ids, frases, quadrados: cal ? cal.querySelectorAll('i:not(.fora)').length : 0, sobra,
          contas: /Por calendário|Por dia da semana|Por período|Por tipo|Por cômodo/.test(r.querySelector('.page').textContent)}; }"""

# 1.195.0 (o dono: «pode fazer o 1, 2, 3, 4, 5, 6»; o 5, gráficos que importam): Rotinas atrasadas por cômodo, no lugar do
# Por tipo e do Por cômodo (só contavam): a frase ruim que diz por onde começar, as barras e, nos Gráficos, o Ver no Agora
ATRASADAS = """(pre) => { const r = document.querySelector('cronologia-app').shadowRoot, c = r.querySelector('#' + pre + '-atrasadas');
  if (!c) return null;
  const f = c.querySelector('.g-frase'), b = c.querySelector('.g-acao'), row = c.querySelector('.g-row');
  return {frase: f ? f.className + ' ' + f.textContent.trim() : '', linhas: [...c.querySelectorAll('.g-row .g-name b')].map((e) => e.textContent),
          botao: b ? b.textContent.trim() : '', alt: b ? Math.round(b.getBoundingClientRect().height) : 0,
          larg: b && row ? Math.round(Math.abs(b.getBoundingClientRect().width - row.getBoundingClientRect().width)) : -1}; }"""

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
            if w == 390:
                # 1.195.0: uma manutenção vencida com cômodo (as do HA simulado não têm cômodo), para as Rotinas atrasadas por cômodo
                await a.evaluate("""(el) => { const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
                  return el.api.createEvent('calendar.casa', { summary: "Lavar a caixa d'água", start: d(-3), end: d(-2), description: '#manutenção\\nA cada: 6 meses\\nCômodo: Lavanderia' }); }""")
                await pg.wait_for_function("() => (document.querySelector('cronologia-app')._ix().maint || []).some((m) => m.summary === \"Lavar a caixa d'água\")", timeout=15000)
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
            # 1.180.0 (o dono: "pode tirar fora essas opções"): sem as chaves Compromissos, Rotinas, Remédios e Pontos
            check(m["sw"] == 0 and not m["opcoes"] and m["dobrar"] == 0, f"{w} px: sem as chaves, sem o cartão de opções e sem o Abrir tudo ({m['sw']}, {m['opcoes']}, {m['dobrar']})")
            alt = {t["h"] for t in m["tools"]}
            check(max(alt) - min(alt) <= 2, f"{w} px: as caixas e o Baixar PDF da mesma altura ({alt})")
            if w >= 1000:
                # o dono: "veja o relatório do correria os campos se expandem na largura… faz igual do correria": num
                # cartão, na largura toda dele, as caixas e o Baixar PDF numa linha
                tops = sorted({round(t["y"]) for t in m["tools"]})
                linhas = [[t for t in m["tools"] if abs(t["y"] - y) <= 2] for y in tops]
                cheias = all(abs(sum(t["w"] for t in ln) + 10 * (len(ln) - 1) - m["cartao"]["w"] + 30) <= 3 for ln in linhas)
                check(len(linhas) == 1 and cheias, f"{w} px: uma linha, na largura toda do cartão ({[[t['w'] for t in ln] for ln in linhas]}, {m['cartao']})")
                check(m["colunas"] == 2 and m["mosaico"], f"{w} px: os cartões em duas colunas, em mosaico ({m['colunas']}, {m['mosaico']})")
            else:
                check(m["colunas"] <= 1, f"{w} px: uma coluna no celular ({m['colunas']})")
            check(all("/" in c and c.endswith("%)") for c in m["comp"]), f"{w} px: os compromissos com realizados/total (pct%) ({m['comp'][:3]})")
            check(m["marca"], f"{w} px: a marca da CorrerIA Code no fim")
            check(m["largura"] <= 0, f"{w} px: nada passa da largura ({m['largura']})")
            # o PDF leva tudo: só o período, o calendário e a cor
            href = await a.evaluate("(el) => el.shadowRoot.querySelector('.rep-pdf').getAttribute('href')")
            check("periodo=" in href and not any(f"{k}=" in href for k in ("eventos", "rotinas", "remedios", "pontos")), f"{w} px: o Baixar PDF sem as chaves ({href})")
            await pg.screenshot(path=f"{SP}/shots/crrel-{w}-{tema}.png")
            # os gráficos no Relatório, nos últimos 30 dias (o Este mês, no dia 1, ainda não tem dia fechado): 29 dias fechados
            await a.locator(".rep-tools select[aria-label='Período']").select_option("30d")
            await pg.wait_for_function("() => document.querySelector('cronologia-app').shadowRoot.querySelectorAll('#cr-doses .g-dosecal i:not(.fora)').length === 29", timeout=15000)
            gr = await pg.evaluate(GRAF, "cr")
            check(gr["ids"][:5] == ["cr-resumo", "cr-quem", "cr-doses", "cr-mensal", "cr-atrasadas"] and not gr["contas"], f"{w} px › Relatório: quem faz o quê, as doses, o mês e as atrasadas por cômodo, sem os que só contavam ({gr['ids']})")
            ra = await pg.evaluate(ATRASADAS, "cr")
            check(ra and ra["frase"].startswith("g-frase ruim Lavanderia: 1 de ") and ra["linhas"][0] == "Lavanderia" and not ra["botao"], f"{w} px › Relatório: as Rotinas atrasadas por cômodo, sem o botão ({ra})")
            check(all(v.startswith("g-frase ") and len(v) > 20 for v in gr["frases"].values()), f"{w} px › Relatório: cada gráfico com a frase ({gr['frases']})")
            check(gr["quadrados"] == 29 and gr["sobra"] <= 0, f"{w} px › Relatório: o calendário das doses, um quadrado por dia fechado, cabe no cartão ({gr['quadrados']}, {gr['sobra']})")
            await pg.locator("cronologia-app").locator("#cr-doses").screenshot(path=f"{SP}/shots/crrel-{w}-{tema}-doses.png")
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
            gg = await pg.evaluate(GRAF, "cg")
            check(gg["ids"][:5] == ["cg-filtros", "cg-resumo", "cg-quem", "cg-doses", "cg-mensal"] and not gg["contas"], f"{w} px › Gráficos: os mesmos do Relatório, logo depois do Resumo ({gg['ids']})")
            check("esquecida" in gg["frases"]["doses"] and "ruim" in gg["frases"]["doses"], f"{w} px › Gráficos: as doses sem marcação são notícia ruim ({gg['frases']['doses'][:90]})")
            for k in ("quem", "doses", "mensal", "atrasadas"):
                await pg.locator("cronologia-app").locator(f"#cg-{k}").screenshot(path=f"{SP}/shots/crgraf-{w}-{tema}-{k}.png")
            ga = await pg.evaluate(ATRASADAS, "cg")
            check(ga and ga["frase"].startswith("g-frase ruim Lavanderia: 1 de ") and ga["frase"].endswith("Comece por lá, no Agora.") and ga["linhas"][0] == "Lavanderia" and ga["linhas"][-1] == "Sem cômodo",
                  f"{w} px › Gráficos: as Rotinas atrasadas por cômodo dizem por onde começar ({ga})")
            check(ga["botao"] == "Ver no Agora" and ga["alt"] == 50 and ga["larg"] <= 2, f"{w} px › Gráficos: o Ver no Agora, de 50 px, na largura do cartão ({ga})")
            # o Ver no Agora leva ao cartão Rotina da casa, com a manutenção vencida
            await a.evaluate("(el) => el.shadowRoot.querySelector('#cg-atrasadas .g-acao').click()")
            await pg.wait_for_function("() => { const el = document.querySelector('cronologia-app'); return el._view().name === 'now' && !!el.shadowRoot.querySelector('#casa'); }", timeout=8000)
            await pg.wait_for_timeout(1200)
            casa = await pg.evaluate("""() => { const c = document.querySelector('cronologia-app').shadowRoot.querySelector('#casa'), b = c.getBoundingClientRect();
              return {topo: Math.round(b.top), fundo: Math.round(b.bottom), texto: c.textContent.includes("Lavar a caixa d'água")}; }""")
            check(casa["texto"] and casa["topo"] < h * 0.6 and casa["fundo"] > 0, f"{w} px › Ver no Agora: o cartão Rotina da casa à vista, com a manutenção vencida ({casa})")
            if w == 390:
                # ---- 1.199.2 (o dono: «falei para você fazer a ordem dos cards igual do resolvia que fica direto na aba lá
                # embaixo num botão ordem dos cards»; «Tem que ficar na aba no botão lá debaixo»): o botão Ordem dos cartões no
                # fim dos Gráficos abre a janela da Agora, cada cartão com a alça e a chave Mostrar; arrastar as Rotinas
                # atrasadas por cômodo para o alto e desligar o Quem faz o quê; recarregada a página, os Gráficos seguem
                await a.evaluate("(el) => el._go('/config/opcoes')"); await pg.wait_for_timeout(900)
                check(await a.locator("#graficos-ordem").count() == 0 and "Ordem dos cartões" not in await a.locator(".page").first.inner_text(), "390 px › Configurações › Opções: sem o cartão Gráficos")
                await a.evaluate("(el) => el._go('/')"); await pg.wait_for_timeout(1200)
                agora = await a.evaluate("(el) => { const b = el.shadowRoot.querySelector('.page button.now-order'); if (!b) return ''; const s = getComputedStyle(b); return [s.minHeight, s.fontWeight, s.fontSize, s.color, b.className].join('|'); }")
                await a.evaluate("(el) => el._go('/graficos')")
                await pg.wait_for_function("() => !!document.querySelector('cronologia-app').shadowRoot.querySelector('#cg-resumo .g-kpis')", timeout=15000)
                await pg.wait_for_timeout(600)
                fim = await a.evaluate("(el) => { const p = el.shadowRoot.querySelector('.page'); const b = p.querySelector('button.now-order'); if (!b) return ['', '']; const s = getComputedStyle(b); return [p.lastElementChild.className, [s.minHeight, s.fontWeight, s.fontSize, s.color, b.className].join('|')]; }")
                check("now-order" in fim[0] and fim[1] == agora and agora, f"390 px › Gráficos: o Ordem dos cartões no fim da aba, igual ao da Agora ({fim}, {agora})")
                await a.locator(".page button.now-order").scroll_into_view_if_needed(); await pg.screenshot(path=f"{SP}/shots/crgraf-ordem-botao-390.png")
                await a.locator(".page button.now-order").click(); await pg.wait_for_timeout(700)
                box = a.locator(".sheet")
                check((await box.locator("h3").first.inner_text()).strip() == "Ordem dos cartões" and "A ordem dos Gráficos e quais cartões aparecem, para todos da casa." in await box.inner_text(), "390 px › a janela da Agora: Ordem dos cartões e a frase")
                nomes = [" ".join(t.split()) for t in await box.locator(".nc-row .label").all_inner_texts()]
                check(nomes == ["Resumo", "Quem faz o quê", "Doses de remédio", "Feito × esperado por mês", "Pontos por pessoa", "Rotinas atrasadas por cômodo", "Remédios"]
                      and await box.locator(".nc-row .grip").count() == 7 and await box.locator("input[aria-label='Mostrar Quem faz o quê']").count() == 1,
                      f"390 px › Ordem dos cartões: cada cartão com a alça e a chave ({nomes})")
                await box.locator(".nc-row").first.evaluate("(r) => r.scrollIntoView({ block: 'center' })"); await pg.wait_for_timeout(300)
                alca = await box.locator(".nc-row[data-card=atrasadas] .grip").bounding_box()
                topo = await box.locator(".nc-row").first.bounding_box()
                await pg.mouse.move(alca["x"] + alca["width"] / 2, alca["y"] + alca["height"] / 2); await pg.mouse.down()
                await pg.mouse.move(alca["x"] + alca["width"] / 2, topo["y"] + 4, steps=14); await pg.mouse.up(); await pg.wait_for_timeout(900)
                nomes = [" ".join(t.split()) for t in await box.locator(".nc-row .label").all_inner_texts()]
                check(nomes[:2] == ["Rotinas atrasadas por cômodo", "Resumo"], f"390 px › arrastado pela alça: as Rotinas atrasadas no alto ({nomes[:3]})")
                await box.locator("input[aria-label='Mostrar Quem faz o quê']").uncheck(); await pg.wait_for_timeout(900)
                check(await box.locator(".nc-row.off[data-card=quem]").count() == 1, "390 px › o escondido fica apagado")
                check(await box.locator(".now-reset:enabled").count() == 1, "390 px › com uma ordem própria: Voltar à ordem de sempre, que se pode tocar")
                await pg.screenshot(path=f"{SP}/shots/crgraf-ordem-390.png")
                await pg.reload(); await pg.wait_for_timeout(2200)
                await a.evaluate("(el) => el._go('/graficos')")
                await pg.wait_for_function("() => !!document.querySelector('cronologia-app').shadowRoot.querySelector('#cg-resumo .g-kpis')", timeout=15000)
                await pg.wait_for_timeout(600)
                gg = await pg.evaluate(GRAF, "cg")
                check(gg["ids"][:3] == ["cg-filtros", "cg-atrasadas", "cg-resumo"] and "cg-quem" not in gg["ids"], f"390 px › recarregada: os Gráficos na ordem nova, sem o Quem faz o quê ({gg['ids']})")
                await a.evaluate("(el) => el._saveAppPrefs({ charts_order: null, charts_hidden: null })"); await pg.wait_for_timeout(700)
                gg = await pg.evaluate(GRAF, "cg")
                check(gg["ids"][:5] == ["cg-filtros", "cg-resumo", "cg-quem", "cg-doses", "cg-mensal"], f"390 px › de volta à ordem de sempre ({gg['ids'][:5]})")
            check(not errs, f"{w} px: no page errors {errs}")
            await pg.close()
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
