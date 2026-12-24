# CronologIA 1.88.0: Tela cheia da Agora com uma folha do MemorIA agora: a folha de um lado, inteira e grande (sem o
# Ver mais, da altura da tela, parada enquanto o outro lado desce) e os outros cards do outro, na ordem da pessoa (sem a
# busca e sem a folha repetida); só em tela grande (1.92.2: no celular e no tablet em pé, sem o botão); sem folha agora, a tela cheia de sempre; saindo, a Agora
# volta como era (a folha dobrada, com o Ver mais). Na tela cheia também saem as tarefas sem prazo e os Avisos do
# GerencIA. Um MemorIA de mentira, como no cr_memoria.
# 1.93.0: na tela cheia, só a folha (sem o cabeçalho MemorIA), da altura da tela, com o texto rolando dentro dela (a
# página não rola; o lado dos cards rola sozinho), com o negrito, o maior e as cores do MemorIA 1.32.0; o A seguir e os
# remédios acima do placar.
# 1.94.0: a tela cheia é o painel da casa: A seguir e Depois (o que tem horário), Tarefas do dia (o que não tem, pelo
# prazo) com o placar embaixo e a folha do MemorIA à direita; sem folha agora, as duas primeiras colunas.
import os, re, sys, asyncio, json, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, summary
from playwright.async_api import async_playwright

FMT = "++{verde:Noite}++\n**Opção 1**\n" + "\n".join(f"* Item {i} da lista" for i in range(1, 31))
LONG = "Noite\n☐ Ler 20 páginas do livro\n☐ Preparar a lancheira de amanhã\n☑ Conferir a agenda da semana\n☐ Tirar o lixo reciclável\nLembrar: a reunião da escola é quinta às 19h. Levar o caderno de recados e a autorização assinada.\nComprar pão integral e frutas."
def T(inicio, **kw):
    t = {"inicio": inicio, "agora": False, "ontem": False, "amanha": False, "bloco": "Diário", "bloco_id": "b1", "cor": "lilas", "folha_id": f"f{inicio}", "titulo": "Noite", "texto": LONG, "tipo": "trecho", "outros": 0}
    t.update(kw)
    return t
STATE = {"agora": True}
ASKED = []

class Fake(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        ASKED.append(self.path)
        trechos = [T("18:00", agora=True, texto_formatado=LONG.replace("Noite", "++{verde:Noite}++", 1) + "\n" + FMT), T("07:00", amanha=True, texto="Manhã")] if STATE["agora"] else [T("07:00", amanha=True, texto="Manhã")]
        body = json.dumps({"versao": "1.15.1", "pessoa": "Ana", "trechos": trechos}).encode()
        self.send_response(200)
        self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(body))); self.end_headers()
        self.wfile.write(body)

srv = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
threading.Thread(target=srv.serve_forever, daemon=True).start()
st = Stack("crcheiamemo", data={"app": {"memoria_on": True, "todo_undated": True, "score": {"enabled": True, "participants": ["Davi", "Aurora"], "period": "semana"}}})
os.makedirs(f"{st.dir}/share/memoria", exist_ok=True)
json.dump({"app": "memoria", "nome": "MemorIA", "url": f"http://127.0.0.1:{srv.server_port}", "ip_url": None, "chave": "segredo", "versao": "1.15.1", "agora": "/api/integracao/agora", "painel": "/app/a1b2c3d4_memoria"}, open(f"{st.dir}/share/memoria/integracao.json", "w"))

FULL = "() => document.querySelector('cronologia-app').hasAttribute('full')"
# Avisos do GerencIA (inventados), como o GerencIA manda
# 1.194.1 (o CI, à meia-noite: quatro remédios na mesma hora deixavam o A seguir com 593 px e o placar fora da tela): seis
# remédios daqui a 3 minutos, todos no A seguir (os remédios das 8 da casa toda), sem depender da hora em que o teste roda
MUITOS = """() => { const el = document.querySelector('cronologia-app'); const h = el._home; const m0 = h.meds.find((m) => !m.allDay) || h.meds[0];
  const at = new Date(Date.now() + 3 * 60000); at.setSeconds(0, 0); const pad = (n) => String(n).padStart(2, '0');
  const novos = ['Cálcio', 'Ferro', 'Vitamina C', 'Ômega 3', 'Magnésio', 'Zinco'].map((n, i) => ({ ...m0, key: m0.key + '|muitos' + i, uid: 'muitos-' + i, summary: n,
    start: at.toISOString(), time: pad(at.getHours()) + ':' + pad(at.getMinutes()), allDay: false, taken: null, state: 'depois', notes: 'Depois do café da manhã, com um copo de água' }));
  el._home = { ...h, meds: [...h.meds, ...novos] }; el.requestUpdate(); }"""
AVISOS = """() => { const el = document.querySelector('cronologia-app'); const g = (el._home && el._home.gerencia) || {};
  el._home = {...el._home, gerencia: {...g, ligado: true, erro: null, avisos: [{id: 'email:a1', tipo: 'email', titulo: 'Fatura Banco Azul', texto: 'Por e-mail', valor: 312.4}]}}; el.requestUpdate(); }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        for w, h, scheme in ((1280, 800, "light"), (1280, 800, "dark"), (1100, 800, "light"), (820, 1180, "light"), (390, 844, "light")):
            tag = f"{w} px {scheme}"
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w < 1000 else 1, color_scheme=scheme, timezone_id="America/Sao_Paulo", locale="pt-BR")
            ctx.set_default_timeout(8000)
            A = await ctx.new_page()
            A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL); await A.wait_for_timeout(2000)
            a = A.locator("cronologia-app")
            check(await a.locator(".panel.memo .memo-more").count() == 1, f"{tag}: antes, a folha dobrada com o Ver mais")
            await A.evaluate(AVISOS); await A.wait_for_timeout(300)
            try: await a.locator("#gerencia-avisos").wait_for(timeout=3000)
            except Exception: pass
            check(await a.locator("#gerencia-avisos").count() == 1 and (await a.locator("#tarefas").inner_text()).split("\n")[0].lower() == "tarefas", f"{tag}: antes, os Avisos do GerencIA e as tarefas sem prazo (o título é Tarefas)")
            if w < 1100:
                # 1.92.2: no celular e no tablet em pé, sem a tela cheia (como no MemorIA)
                check(await a.locator(".full-top").count() == 0, f"{tag}: sem o botão Tela cheia")
                await ctx.close(); continue
            await a.locator(".full-top").click(); await A.wait_for_timeout(700)  # 1.155.0: no alto, com as ações
            memo, tcol, rest = a.locator(".pn-cols.three > .full-memo"), a.locator(".pn-cols > .pn-time"), a.locator(".pn-cols > .pn-day")
            check(await memo.count() == 1 and await tcol.count() == 1 and await rest.count() == 1 and await a.locator(".panel.memo").count() == 1, f"{tag}: as três colunas do painel (a folha uma vez só)")
            first = await tcol.evaluate("(el) => { const c = [...el.children].find((x) => x.matches('.hero-ev, .panel, .pn-now')); return c ? c.className : ''; }")
            agora = await tcol.locator(".pn-now").count()
            check(("pn-now" if agora else "hero-ev") in first, f"{tag}: {'o Acontecendo agora' if agora else 'o A seguir'} é a primeira coisa ({first})")
            check(await a.locator(".memo-more").count() == 0 and "Comprar pão integral e frutas." in await memo.inner_text(), f"{tag}: a folha inteira, sem o Ver mais")
            check(await memo.locator(".sec-head").count() == 0 and "MemorIA" not in await memo.inner_text(), f"{tag}: só a folha, sem o cabeçalho MemorIA")
            green = await a.evaluate("(el) => { const f = el.renderRoot.querySelector('.full-memo .memo-ink .fmt.c-verde.big'); return f ? [f.textContent, getComputedStyle(f).color] : null; }")
            check(green is not None and green[0] == "Noite" and green[1] != await a.evaluate("(el) => getComputedStyle(el.renderRoot.querySelector('.full-memo .memo-ink')).color"), f"{tag}: o maior e o verde do MemorIA ({green})")
            check(await memo.locator(".memo-ink .fmt.b", has_text="Opção 1").count() == 1 and "++" not in await memo.inner_text() and "{verde:" not in await memo.inner_text(), f"{tag}: o negrito, sem as marcas")
            # 1.89.0: as folhas da casa toda, como a Tela cheia do MemorIA (sem o usuário e sem a pessoa)
            check("usuario=" not in ASKED[-1] and "pessoa=" not in ASKED[-1] and "hora=" in ASKED[-1], f"{tag}: pede as folhas da casa ({ASKED[-1]})")
            check(await a.locator(".home-search").count() == 0 and await a.locator("#remedios-hoje, #casa, #contas, #tarefas").count() == 0, f"{tag}: sem a busca e sem os cards de sempre (tudo junto no painel)")
            # 1.90.0: o placar, com quem está na frente; 1.180.0: embaixo do Depois, na coluna da esquerda (as Tarefas do dia
            # ficam com a coluna do meio toda)
            pl = tcol.locator(":scope > #placar-agora")
            kids = await tcol.evaluate("(el) => [...el.children].map((c) => c.id || c.className)")
            check(await pl.count() == 1 and kids[-1] == "placar-agora" and await rest.locator(":scope > #placar-agora").count() == 0, f"{tag}: o placar embaixo do Depois ({kids})")
            pt = await pl.inner_text()
            # 1.183.3: o completo, com o duelo (o compacto fica só no CorrerIA)
            check("Davi" in pt and "Aurora" in pt and await pl.locator(".duel .duel-side").count() == 2 and await a.locator("#placar-agora.compacto").count() == 0, f"{tag}: o placar completo, com o duelo")
            tarefas = await a.locator("#tarefas-do-dia").inner_text()
            check(await a.locator("#gerencia-avisos").count() == 0 and tarefas.lower().startswith("tarefas do dia") and "Sem prazo" not in tarefas and "Café" not in tarefas and "Das listas do ResolvIA" not in tarefas,
                  f"{tag}: sem os Avisos do GerencIA e sem as tarefas sem prazo")
            check("Dispositivo sem resposta 10" in tarefas and "ATRASADAS" in tarefas.upper(), f"{tag}: as tarefas atrasadas todas (sem o Mais)")
            mb, rb, tb = await memo.bounding_box(), await rest.bounding_box(), await tcol.bounding_box()
            fs = await a.evaluate("(el) => parseFloat(getComputedStyle(el.renderRoot.querySelector('.full-memo .memo-ink')).fontSize)")
            check(fs >= 28, f"{tag}: a letra grande ({fs})")
            if True:
                check(rb["x"] >= tb["x"] + tb["width"] and mb["x"] >= rb["x"] + rb["width"] and abs(rb["y"] - mb["y"]) < 4 and abs(tb["y"] - mb["y"]) < 4, f"{tag}: lado a lado, a folha à direita ({tb}, {rb}, {mb})")
                pb = await pl.bounding_box()
                altos = await tcol.evaluate("(el) => [...el.children].map((c) => (c.id || c.className.split(' ')[0]) + ' ' + Math.round(c.getBoundingClientRect().height))")
                check(pb["y"] + pb["height"] <= h, f"{tag}: o placar à vista, mesmo com muitas tarefas ({pb['y']:.0f} + {pb['height']:.0f} de {h}; {altos})")
                leaf = await a.locator(".full-memo .memo-leaf").bounding_box()
                check(leaf["height"] >= h - 240 and leaf["y"] + leaf["height"] <= h, f"{tag}: a folha da altura da tela, inteira nela ({leaf['y']:.0f} + {leaf['height']:.0f} de {h})")
                ink = await a.evaluate("(el) => { const i = el.renderRoot.querySelector('.full-memo .memo-ink'); const m = el.renderRoot.querySelector('main'); return [i.scrollHeight - i.clientHeight, getComputedStyle(i).overflowY, m.scrollHeight - m.clientHeight]; }")
                check(ink[0] > 0 and ink[1] == "auto" and ink[2] <= 1, f"{tag}: o texto comprido rola dentro da folha, a página não rola ({ink})")
                over = await A.evaluate("() => { const m = document.querySelector('cronologia-app').shadowRoot.querySelector('main'); return m.scrollWidth - m.clientWidth; }")
                check(over <= 0, f"{tag}: nada passa da largura ({over})")
                await A.screenshot(path=f"{SP}/shots/crcheiamemo-{w}-{scheme}.png")
                if w == 1280 and scheme == "dark":
                    # 1.98.0: › e ‹ (e as setas do teclado) passam pelos próximos horários, sem sair da tela cheia
                    check(any("proximos=8" in q for q in ASKED), f"{tag}: pede os próximos horários ao MemorIA")
                    check(await memo.locator("a.memo-pad").count() == 0, f"{tag}: a folha não leva para fora da tela cheia")
                    nxt, prv = memo.locator("button[aria-label='Próximo horário']"), memo.locator("button[aria-label='Horário anterior']")
                    check(await nxt.is_visible() and not await prv.is_visible(), f"{tag}: agora: só o ›")
                    await A.evaluate("() => { const i = document.querySelector('cronologia-app').shadowRoot.querySelector('.full-memo .memo-ink'); i.scrollTop = 200; }")
                    await nxt.click(); await A.wait_for_timeout(300)
                    pin = (await memo.locator(".memo-pin").inner_text()).strip()
                    top = await a.evaluate("(el) => el.renderRoot.querySelector('.full-memo .memo-ink').scrollTop")
                    check(pin == "amanhã 07:00" and "Manhã" in await memo.inner_text() and top == 0, f"{tag}: o próximo horário, do começo ({pin}, {top})")
                    check(await A.evaluate(FULL) and await prv.is_visible() and not await nxt.is_visible(), f"{tag}: continua na tela cheia, com o ‹ (e sem o ›: era o último)")
                    await A.screenshot(path=f"{SP}/shots/crcheiamemo-proximo.png")
                    await A.keyboard.press("ArrowLeft"); await A.wait_for_timeout(300)
                    check((await memo.locator(".memo-pin").inner_text()).strip() == "18:00", f"{tag}: ← volta para agora")
                    await A.keyboard.press("ArrowRight"); await A.wait_for_timeout(300)
                    check((await memo.locator(".memo-pin").inner_text()).strip() == "amanhã 07:00", f"{tag}: → vai para o próximo")
                    await A.keyboard.press("ArrowLeft"); await A.wait_for_timeout(300)
                if w == 1280 and scheme == "light":
                    # as Tarefas do dia descem dentro do card; a folha, o A seguir e o placar ficam onde estão
                    tops0 = [(await x.bounding_box())["y"] for x in (memo, pl, a.locator(".pn-time > .hero-ev"))]
                    scrolled = await A.evaluate("() => { const r = document.querySelector('cronologia-app').shadowRoot.querySelector('#tarefas-do-dia'); r.scrollTop = 400; return r.scrollTop; }")
                    await A.wait_for_timeout(300)
                    tops1 = [(await x.bounding_box())["y"] for x in (memo, pl, a.locator(".pn-time > .hero-ev"))]
                    check(scrolled > 100 and all(abs(x - y) < 1 for x, y in zip(tops0, tops1)), f"{tag}: descendo as tarefas, o resto fica parado ({tops0} → {tops1}, rolou {scrolled})")
            # 1.194.1: muitos na mesma hora: o A seguir cede o lugar (o alto dele fica, a lista rola dentro) e o placar continua à vista
            await A.evaluate(MUITOS); await A.wait_for_timeout(500)
            hero = a.locator(".pn-time > .hero-ev.many")
            if await hero.count():
                hb, pb2 = await hero.bounding_box(), await pl.bounding_box()
                lst = await hero.evaluate("(el) => { const l = el.querySelector('.tk-list'); const r = l.firstElementChild; return [l.children.length, l.scrollHeight - l.clientHeight, getComputedStyle(l).overflowY, r ? r.scrollHeight - r.clientHeight : -1]; }")
                check(lst[0] >= 6 and pb2["y"] + pb2["height"] <= h and hb["height"] >= 190, f"{tag}: muitos remédios na mesma hora: o A seguir encolhe e o placar fica à vista ({hb['height']:.0f}, {pb2['y']:.0f} + {pb2['height']:.0f} de {h}, {lst})")
                check(lst[3] == 0, f"{tag}: cada linha do A seguir inteira (quem encolhe é a lista) ({lst})")
                check(lst[1] > 0 and lst[2] == "auto", f"{tag}: e a lista do A seguir rola dentro dele ({lst})")
                await A.screenshot(path=f"{SP}/shots/crcheiamemo-{w}-{scheme}-muitos.png")
            else:
                check(False, f"{tag}: muitos remédios na mesma hora viram o A seguir com a lista")
            # saindo, a Agora volta como era
            await A.keyboard.press("Escape"); await A.wait_for_timeout(500)
            check(not await A.evaluate(FULL) and await a.locator(".full-cols").count() == 0 and await a.locator(".panel.memo .memo-more").count() == 1, f"{tag}: saindo, a folha volta dobrada no lugar dela")
            # the person's again (the server may answer from its cache, without asking the MemorIA)
            check(await A.evaluate("() => document.querySelector('cronologia-app')._memoCasa") is False, f"{tag}: saindo, volta para as folhas da pessoa")
            check(await a.locator("#gerencia-avisos").count() == 1 and (await a.locator("#tarefas").inner_text()).split("\n")[0].lower() == "tarefas", f"{tag}: saindo, voltam os avisos e as tarefas sem prazo")
            check(await a.locator("#placar-agora").count() == 0, f"{tag}: fora da tela cheia, sem o placar na Agora")
            await ctx.close()
        # Configurações › Opções › Placar › Na tela cheia do Agora desligado (1.155.0): sem o placar
        ctx = await b.new_context(viewport={"width": 1280, "height": 800}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page()
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1800)
        a = A.locator("cronologia-app")
        await A.evaluate("() => document.querySelector('cronologia-app')._go('/config/opcoes')"); await A.wait_for_timeout(700)
        sw = a.locator("input[aria-label='Placar na tela cheia do Agora']")
        check(await sw.count() == 1 and await sw.is_checked(), "Configurações › Opções: Na tela cheia do Agora, ligado de início")
        await sw.uncheck(); await A.wait_for_timeout(600)
        await A.evaluate("() => document.querySelector('cronologia-app')._go('/')"); await A.wait_for_timeout(900)
        await a.locator(".full-top").click(); await A.wait_for_timeout(600)
        check(await A.evaluate(FULL) and await a.locator("#placar-agora").count() == 0, "desligado: a tela cheia sem o placar")
        await A.keyboard.press("Escape"); await A.wait_for_timeout(300)
        await A.evaluate("() => document.querySelector('cronologia-app')._go('/config/opcoes')"); await A.wait_for_timeout(700)
        await a.locator("input[aria-label='Placar na tela cheia do Agora']").check(); await A.wait_for_timeout(500)
        await ctx.close()
        # sem folha agora: a tela cheia de sempre
        STATE["agora"] = False
        ctx = await b.new_context(viewport={"width": 1280, "height": 800}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page()
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(2000)
        a = A.locator("cronologia-app")
        await A.evaluate("() => document.querySelector('cronologia-app')._loadMemoria(true)"); await A.wait_for_timeout(600)  # past the cache of the server
        await a.locator(".full-top").click(); await A.wait_for_timeout(600)
        await A.evaluate("() => document.querySelector('cronologia-app')._loadMemoria(true)"); await A.wait_for_timeout(600)  # the Tela cheia asks apart (proximos)
        check(await A.evaluate(FULL) and await a.locator(".pn-cols.two").count() == 1 and await a.locator(".full-memo").count() == 0, "sem folha agora: as duas colunas do painel")
        check(await a.locator(".pn-time > #placar-agora").count() == 1, "sem folha agora: o placar embaixo do Depois")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-sem-folha.png")
        await ctx.close()
        # 1.95.0: ?painel=1, o painel dentro do CorrerIA: já abre na tela cheia, em qualquer largura, sem o botão de sair
        for w in (1500, 900):
            ctx = await b.new_context(viewport={"width": w, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR")
            ctx.set_default_timeout(8000)
            A = await ctx.new_page()
            A.on("pageerror", lambda e: errs.append(str(e)))
            await A.goto(URL + "?painel=1"); await A.wait_for_timeout(2000)
            a = A.locator("cronologia-app")
            check(await A.evaluate(FULL) and await a.locator(".pn-cols").count() == 1 and await a.locator("#tarefas-do-dia").count() == 1, f"?painel=1 em {w} px: já na tela cheia, com o painel")
            # 1.140.0: o Anotações (.memo-btn) fica também no painel; o Sair da tela cheia, não
            check(await a.locator(".full-btn:not(.memo-btn)").count() == 0 and await a.locator(".full-clock").count() == 1 and await a.locator("nav").is_hidden(), f"?painel=1 em {w} px: o relógio, sem o botão de sair e sem a barra")
            await A.keyboard.press("Escape"); await A.wait_for_timeout(300)
            check(await A.evaluate(FULL), f"?painel=1 em {w} px: o Esc não sai")
            await A.screenshot(path=f"{SP}/shots/crcheiamemo-painel-{w}.png")
            await ctx.close()
        # 1.97.0: ?painel=1&conversa=1 (o CorrerIA 1.4.0): os botões da Conversa e do Sair no alto do painel, que avisam a
        # página em volta; ela conta de volta se a Conversa está aberta ou tem resposta nova
        ctx = await b.new_context(viewport={"width": 1500, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page()
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.add_init_script("window.__msgs = []; window.__dados = []; addEventListener('message', (e) => { if (e.data && e.data.painel) { window.__msgs.push(e.data.painel); window.__dados.push(e.data); } });")
        await A.goto(URL + "?painel=1&conversa=1"); await A.wait_for_timeout(2000)
        a = A.locator("cronologia-app")
        conv, sair = a.locator(".brand-head .full-btn.conv"), a.locator(".brand-head .full-btn[aria-label='Sair da tela cheia']")
        check(await conv.count() == 1 and await sair.count() == 1, "?painel=1&conversa=1: a Conversa e o Sair no alto do painel")
        hb, cb = await a.locator(".brand-head").bounding_box(), await conv.bounding_box()
        check(cb["y"] >= hb["y"] and cb["y"] + cb["height"] <= hb["y"] + hb["height"] + 1 and hb["height"] < 70, f"na linha do alto, que continua baixa ({hb['height']:.0f})")
        # 1.135.0 (o dono: "os botões no modo Full screen devem ter label e devem estar alinhados lá na direita")
        nomes = [t.strip() for t in await a.locator(".brand-head .full-btn").all_inner_texts()]
        sb = await sair.bounding_box()
        # 1.140.0: com o MemorIA ligado, o Anotações antes do Conversar
        check(nomes == ["Anotações", "Conversar", "Sair da tela cheia"] and abs((sb["x"] + sb["width"]) - (hb["x"] + hb["width"])) <= 4, f"1.135.0: os botões com o nome, na direita ({nomes})")
        await conv.click(); await sair.click(); await A.wait_for_timeout(200)
        await A.keyboard.press("Control+Space"); await A.wait_for_timeout(200)
        # 1.145.0: os blocos fixos também avisam a página em volta (o «fixos», como o «lugar» e o «placar»)
        acoes = await A.evaluate("window.__msgs.filter((m) => m !== 'lugar' && m !== 'placar' && m !== 'fixos')")
        pronto = await A.evaluate("window.__dados.find((d) => d.painel === 'pronto')")
        # 1.145.0: o painel tem nove blocos, e o pronto diz o que cada um tem para mostrar (o tem)
        check(pronto.get("blocos") == 9 and isinstance(pronto.get("tem"), dict) and "placar" in pronto["tem"], f"1.145.0: o pronto diz que o painel tem os nove blocos ({pronto})")
        check(await A.evaluate("window.__dados.some((d) => d.painel === 'placar' && typeof d.tem === 'boolean')"), "e se o Placar tem o que mostrar")
        check(acoes == ["pronto", "conversa", "sair", "conversa"], f"pronto ao abrir; avisam a página em volta, e o Ctrl+Espaço também ({acoes})")
        await A.evaluate("window.__lugar = null; addEventListener('message', (e) => { if (e.data && e.data.painel === 'lugar') window.__lugar = e.data; })")
        memo_box = await a.locator(".full-memo").bounding_box() if await a.locator(".full-memo").count() else None
        await A.evaluate("postMessage({conversa: {aberta: true, novidade: true}}, location.origin)"); await A.wait_for_timeout(400)
        cls = await conv.get_attribute("class")
        check("on" in cls.split() and "novo" in cls.split() and await conv.get_attribute("aria-pressed") == "true", f"aberta e com resposta nova: o botão marcado, com o ponto ({cls})")
        lug, slot = await A.evaluate("window.__lugar"), await a.locator("#lugar-conversa").bounding_box()
        check(await a.locator(".full-memo").count() == 0 and slot is not None, "a Conversa aberta: a folha sai e fica o lugar dela")
        check(lug and abs(lug["x"] - slot["x"]) <= 1 and abs(lug["w"] - slot["width"]) <= 1 and lug["h"] > 300, f"o lugar vai para a página em volta ({lug})")
        if memo_box:
            check(abs(slot["x"] - memo_box["x"]) <= 2 and abs(slot["width"] - memo_box["width"]) <= 2, f"no mesmo lugar da folha ({slot['x']:.0f}/{memo_box['x']:.0f}, {slot['width']:.0f}/{memo_box['width']:.0f})")
        await A.evaluate("postMessage({conversa: {aberta: false}}, location.origin)"); await A.wait_for_timeout(400)
        check(await a.locator(".full-memo").count() == (1 if memo_box else 0) and await a.locator("#lugar-conversa").count() == 0 and (await A.evaluate("window.__lugar"))["w"] == 0, "recolhida: a folha volta")
        # 1.193.0: o YouTube do CorrerIA 1.120.0: o pronto diz que o painel desenha o botão; ele fica entre as Anotações e o
        # Conversar, o toque manda youtube e, aberto lá, ocupa o lugar da Conversa
        check(pronto.get("youtube") is True, f"1.193.0: o pronto diz youtube ({pronto})")
        await A.evaluate("postMessage({conversa: {aberta: false, youtube: true}}, location.origin)"); await A.wait_for_timeout(400)
        nomes_yt = [t.strip() for t in await a.locator(".brand-head .full-btn").all_inner_texts()]
        check(nomes_yt == ["Anotações", "YouTube", "Conversar", "Sair da tela cheia"], f"1.193.0: o YouTube entre as Anotações e o Conversar ({nomes_yt})")
        await A.screenshot(path=f"{SP}/shots/crmemo-youtube.png")
        # 1.197.3 (o dono: «na tela cheia quando clico em youtube ele não altera a cor do botão igual faz com anotações e
        # conversar»): fechado, o YouTube com o fundo claro do Conversar fechado; aberto (abaixo), cheio na cor do app
        CORES_YT = """(el) => { const b = el.renderRoot.querySelector('.brand-head .yt-btn'), c = el.renderRoot.querySelector('.brand-head .full-btn.conv');
          const d = document.createElement('i'); d.style.background = 'var(--rv-accent)'; b.parentElement.appendChild(d); const cheio = getComputedStyle(d).backgroundColor; d.remove();
          return {yt: getComputedStyle(b).backgroundColor, conv: c ? getComputedStyle(c).backgroundColor : '', cheio}; }"""
        cy = await a.evaluate(CORES_YT)
        check(cy["yt"] == cy["conv"] and cy["yt"] != cy["cheio"], f"1.197.3: fechado, o YouTube igual ao Conversar fechado ({cy})")
        await a.locator(".brand-head .full-btn", has_text="YouTube").click(); await A.wait_for_timeout(200)
        check(await A.evaluate("window.__msgs.at(-1)") == "youtube" or "youtube" in await A.evaluate("window.__msgs"), "o toque manda youtube")
        await A.evaluate("postMessage({conversa: {aberta: false, youtube: true, youtube_aberto: true}}, location.origin)"); await A.wait_for_timeout(400)
        ytb = a.locator(".brand-head .full-btn", has_text="YouTube")
        check(await ytb.get_attribute("aria-pressed") == "true" and await a.locator("#lugar-conversa").count() == 1 and (await A.evaluate("window.__lugar"))["w"] > 0, "aberto lá: o botão marcado e o lugar da Conversa para ele")
        cy = await a.evaluate(CORES_YT)
        check(cy["yt"] == cy["cheio"], f"1.197.3: aberto, o YouTube cheio na cor do app, como as Anotações e o Conversar abertos ({cy})")
        # 1.197.3 (o dono: «quando nenhum esta pinado, o youtube deve seguir o mesmo padrao de clicar em anotacoes ou conversar,
        # ele mostra somente o youtube no lado direito»; depois, com o print: «quando a anotação tava aberta e cliquei em
        # youtube, deveria ter aberto o youtube na beirada inteira da direita, igual acontece quando clico em conversa»): a
        # folha aberta pelo botão Anotações (sem fixar), e o YouTube abrindo lá: a folha fecha, sem o .pn-junto, e o lugar do
        # YouTube é a beirada inteira da direita, o mesmo da Conversa aberta (o lug de cima)
        await A.evaluate("postMessage({conversa: {aberta: false, youtube: true, youtube_aberto: false}}, location.origin)"); await A.wait_for_timeout(400)
        await a.locator(".brand-head .full-btn", has_text="Anotações").click(); await A.wait_for_timeout(500)
        memo_on = "on" in (await a.locator(".brand-head .full-btn.memo-btn").get_attribute("class")).split()
        antes_yt = await a.locator(".full-memo").count()
        check(antes_yt == 1 and memo_on and not await A.evaluate("localStorage.getItem('cronologia-memo-fixa')"), f"1.197.3: a folha aberta pelo botão Anotações, sem fixar ({antes_yt}, {memo_on})")
        await A.evaluate("postMessage({conversa: {aberta: false, youtube: true, youtube_aberto: true}}, location.origin)"); await A.wait_for_timeout(500)
        lug_yt, slot_yt = await A.evaluate("window.__lugar"), await a.locator("#lugar-conversa").bounding_box()
        check(await a.locator(".full-memo").count() == 0 and await a.locator(".pn-junto").count() == 0 and slot_yt is not None,
              f"1.197.3: nada fixado, o YouTube abrindo tira a folha: sem a folha e sem o .pn-junto ({antes_yt})")
        check(lug_yt and all(abs(lug_yt[k] - lug[k]) <= 2 for k in ("x", "y", "w", "h")), f"1.197.3: o YouTube na beirada inteira da direita, como a Conversa ({lug_yt} × {lug})")
        await A.screenshot(path=f"{SP}/shots/crmemo-youtube-sem-folha.png")
        await A.evaluate("postMessage({conversa: {aberta: false, youtube: false}}, location.origin)"); await A.wait_for_timeout(400)
        check(await a.locator(".brand-head .full-btn", has_text="YouTube").count() == 0 and await a.locator("#lugar-conversa").count() == 0, "o YouTube desligado lá: sem o botão")
        # 1.121.0: o Quadro de sensores do CorrerIA 1.47.0: um cartão embaixo, na coluna da esquerda, com a lista que ele manda
        check(await a.locator("#quadro").count() == 0, "sem nada mandado, o painel não tem o Quadro")
        await A.evaluate("postMessage({quadro: {titulo: 'Rede', n: 2, de: 3, linhas: [{nome: 'Agora', valor: '1,35 kW', destaque: true}, {nome: 'Roteador Uso do CPU com um nome bem comprido para cortar', valor: '20%'}, {nome: 'Total de clientes', valor: '12'}]}}, location.origin)"); await A.wait_for_timeout(400)
        qd = a.locator("#quadro")
        check(await qd.count() == 1 and "Rede" in await qd.inner_text() and "2 de 3" in await qd.inner_text(), "o Quadro aparece com o nome da lista e qual é")
        qb, col = await qd.bounding_box(), await a.locator(".pn-col.pn-time").bounding_box()
        # o que a coluna tem antes (o Acontecendo agora, o A seguir) muda com a hora; com ela cheia, o Depois cede o lugar até o
        # mínimo dele e o Quadro fica depois dele, o último da coluna
        cheia = await a.locator(".pn-col.pn-time").evaluate("""(c) => {
            const d = c.querySelector(':scope > .pn-later');
            return c.scrollHeight > c.clientHeight + 2 && (!d || d.getBoundingClientRect().height <= parseFloat(getComputedStyle(d).minHeight) + 2);
        }""")
        no_fim = abs((qb["y"] + qb["height"]) - (col["y"] + col["height"])) <= 2
        ultimo = await qd.evaluate("(q) => !q.nextElementSibling")
        check(abs(qb["x"] - col["x"]) <= 2 and ultimo and (no_fim or cheia), f"embaixo, na coluna da esquerda ({qb['y'] + qb['height']:.0f}/{col['y'] + col['height']:.0f}{', a coluna cheia' if cheia else ''})")
        linhas = await A.evaluate("[...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('#quadro .pn-qd > div')].map((d) => [d.querySelector('dt').scrollWidth <= d.clientWidth, d.querySelector('dd').textContent, d.getBoundingClientRect().right])")
        check([l[1] for l in linhas] == ["1,35 kW", "20%", "12"] and all(l[2] <= qb["x"] + qb["width"] + 1 for l in linhas), f"uma linha por sensor, com o valor à direita, nada para fora ({linhas})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-painel-quadro.png")
        await A.evaluate("postMessage({quadro: null}, location.origin)"); await A.wait_for_timeout(300)
        check(await a.locator("#quadro").count() == 0, "sem lista, o cartão sai")
        # 1.124.0: os dois blocos do CorrerIA 1.50.0: a Energia agora no bloco do meio (no lugar do Placar), com as barras e as setas
        await A.evaluate("""postMessage({blocos: {esquerda: null, meio: {titulo: 'Energia agora', n: 1, de: 2, linhas: [{nome: 'Agora', valor: '1,29 kW', destaque: true},
            {nome: 'Chuveiro', valor: '1,20 kW', n: 1200}, {nome: 'Geladeira', valor: '92 W', n: 92}]}}}, location.origin)"""); await A.wait_for_timeout(400)
        meio = a.locator("#quadro-meio")
        dia = await a.locator(".pn-col.pn-day").bounding_box()
        mb = await meio.bounding_box() if await meio.count() else None
        check(mb is not None and abs(mb["x"] - dia["x"]) <= 2, "a Energia agora no bloco do meio")
        check(await a.locator("#placar-agora").count() == 0 and await a.locator("#quadro").count() == 0, "o Placar não aparece: não é a vez dele; a esquerda sem nada")
        barras = await A.evaluate("[...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('#quadro-meio .pn-qd-t > span')].map((s) => Math.round(s.getBoundingClientRect().width / s.parentElement.getBoundingClientRect().width * 100))")
        check(barras == [100, 8], f"as barras: o maior inteiro, o outro na proporção ({barras})")
        await A.evaluate("window.__dados = []")
        await meio.locator("[aria-label='Próxima lista']").click(); await A.wait_for_timeout(200)
        check(await A.evaluate("window.__dados.some((d) => d.painel === 'quadro' && d.bloco === 'meio' && d.passo === 1)"), "a seta pede a próxima lista do bloco")
        check(await meio.get_attribute("class") == "panel pn-quadro dobra", "a seta não fecha o cartão")
        # 1.135.0 (o dono: "splitters entre os cards, para poder aumentar ou diminuir o tamanho deles (deve salvar o tamanho
        # definido)"): a divisória entre as colunas muda a largura; a de cima do bloco, a altura; o aparelho guarda
        larg = lambda: A.evaluate("[...document.querySelector('cronologia-app').shadowRoot.querySelector('.pn-cols').children].filter((e) => !e.classList.contains('pn-split')).map((e) => Math.round(e.getBoundingClientRect().width))")
        antes = await larg()
        sv = await a.locator(".pn-split-v").first.bounding_box()
        await A.mouse.move(sv["x"] + sv["width"] / 2, sv["y"] + 60); await A.mouse.down(); await A.mouse.move(sv["x"] + sv["width"] / 2 + 100, sv["y"] + 60, steps=5); await A.mouse.up(); await A.wait_for_timeout(300)
        depois = await larg()
        check(abs((depois[0] - antes[0]) - 100) <= 3 and abs((antes[1] - depois[1]) - 100) <= 3 and (len(antes) < 3 or abs(depois[2] - antes[2]) <= 2), f"a divisória: a coluna da esquerda cresce, a do lado diminui ({antes} → {depois})")
        sh = a.locator(".pn-col.pn-day .pn-split-h")
        hm0 = (await meio.bounding_box())["height"]
        hb2 = await sh.bounding_box()
        # 60 px para cima a partir de onde pegou (o meio da divisória, que ficou mais alta: medir do topo dava 60 + a metade dela)
        await A.mouse.move(hb2["x"] + hb2["width"] / 2, hb2["y"] + hb2["height"] / 2); await A.mouse.down(); await A.mouse.move(hb2["x"] + hb2["width"] / 2, hb2["y"] + hb2["height"] / 2 - 60, steps=5); await A.mouse.up(); await A.wait_for_timeout(300)
        hm1 = (await meio.bounding_box())["height"]
        check(abs((hm1 - hm0) - 60) <= 3, f"a de cima do bloco: ele fica mais alto ({hm0:.0f} → {hm1:.0f})")
        guardado = await A.evaluate("JSON.parse(localStorage.getItem('cronologia-painel-tamanhos'))")
        check(set(guardado) >= {"meio"} and any(k in guardado for k in ("three", "two")), f"o aparelho guarda ({guardado})")
        await A.reload(); await A.wait_for_timeout(2000)
        await A.evaluate("""postMessage({blocos: {esquerda: null, meio: {titulo: 'Energia agora', n: 1, de: 2, linhas: [{nome: 'Agora', valor: '1,29 kW', destaque: true},
            {nome: 'Chuveiro', valor: '1,20 kW', n: 1200}, {nome: 'Geladeira', valor: '92 W', n: 92}]}}}, location.origin)"""); await A.wait_for_timeout(400)
        check(abs((await larg())[0] - depois[0]) <= 3 and abs((await meio.bounding_box())["height"] - hm1) <= 3, "recarregada, os tamanhos ficam")
        await a.locator(".pn-split-v").first.dblclick(); await sh.dblclick(); await A.wait_for_timeout(300)
        check(abs((await larg())[0] - antes[0]) <= 3 and await A.evaluate("localStorage.getItem('cronologia-painel-tamanhos')") == "{}", "dois cliques: o tamanho de sempre")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-painel-blocos.png")
        await meio.screenshot(path=f"{SP}/shots/crcheiamemo-bloco-meio.png")
        alturas = await A.evaluate("[...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('#quadro-meio .pn-qd > .pn-qd-bar')].map((d) => d.getBoundingClientRect().height >= d.querySelector('dd').getBoundingClientRect().height)")
        check(alturas == [True, True], f"cada linha com a altura do texto ({alturas})")
        # 1.127.0: o Tempo do CorrerIA 1.53.0 com cara de previsão
        await A.evaluate("""postMessage({blocos: {meio: null, esquerda: {titulo: 'Tempo', n: 1, de: 1, linhas: [{nome: 'Agora', valor: 'Nublado · 20 °C', destaque: true}],
            tempo: {un: '°C', agora: {cond: 'cloudy', texto: 'Nublado', temp: 20}, dias: [{curto: 'Hoje', cond: 'rainy', texto: 'Chuva', max: 20, min: 18, chuva: 65},
              {curto: 'Dom', cond: 'cloudy', texto: 'Nublado', max: 22, min: 19, chuva: 65}, {curto: 'Seg', cond: 'sunny', texto: 'Sol', max: 24, min: 21, chuva: 15}]}}}}, location.origin)"""); await A.wait_for_timeout(300)
        tp = a.locator("#quadro.pn-tempo")
        check(await tp.count() == 1 and await a.locator("#quadro .pn-tp-dias li").count() == 3, "o Tempo como previsão, os dias lado a lado")
        await tp.screenshot(path=f"{SP}/shots/crcheiamemo-tempo.png")
        # 1.197.0 (o dono: "uns tão bonitos, outros tão podres"): os desenhos próprios do CorrerIA 1.135.0: a marca de ontem dentro
        # da barra (o medidor sozinho não enche a barra toda), a bateria de 0 a 100 em vermelho, o nome comprido quebrando a linha
        # (sem «…»), o Tocando agora sem alerta e um só na largura toda; o resumo sozinho que diz que está tudo bem, em verde
        await A.evaluate("""postMessage({blocos: {esquerda: {titulo: 'Energia de hoje', estilo: 'proprio', vis: 'barras', n: 1, de: 1, linhas: [
            {nome: 'Energia', valor: '12 kWh · ontem 16 kWh', n: 12, ref: 16},
            {nome: 'Sensor da porta da cozinha com um nome bem comprido para quebrar a linha', valor: '15%', n: 15, de: 100, tom: 'atrasado'}]},
          meio: {titulo: 'Tocando agora', estilo: 'proprio', vis: 'estado', ic: 'tocando', n: 1, de: 1, linhas: [{nome: 'TV da sala', valor: 'Jornal da noite · TV aberta', tom: 'tocando'}]}}}, location.origin)"""); await A.wait_for_timeout(400)
        vb = await A.evaluate("""[...document.querySelector('cronologia-app').shadowRoot.querySelectorAll('#quadro .pn-vbar > li')].map((li) => {
            const t = li.querySelector('.pn-vb-t').getBoundingClientRect(), i = li.querySelector('.pn-vb-t i'), u = li.querySelector('.pn-vb-t u');
            const ur = u && u.getBoundingClientRect(), nome = li.querySelector('.pn-vb-l > span'), cs = getComputedStyle(nome);
            return {barra: Math.round(i.getBoundingClientRect().width / t.width * 100), ontem: ur ? Math.round((ur.left + ur.width / 2 - t.left) / t.width * 100) : null,
              cor: getComputedStyle(i).backgroundColor, corta: cs.textOverflow === 'ellipsis' || nome.scrollWidth > nome.clientWidth + 1};
        })""")
        late = await A.evaluate("""(() => { const d = document.createElement('i'); d.style.color = 'var(--rv-late)'; const r = document.querySelector('cronologia-app').shadowRoot.querySelector('#quadro .pn-vbar'); r.appendChild(d);
            const c = getComputedStyle(d).color; d.remove(); return c; })()""")
        check(len(vb) == 2 and abs(vb[0]["barra"] - 75) <= 1 and abs(vb[0]["ontem"] - 100) <= 1, f"a marca de ontem dentro da barra: 12 de 16, ontem no fim ({vb})")
        check(abs(vb[1]["barra"] - 15) <= 1 and vb[1]["ontem"] is None and vb[1]["cor"] == late, f"a bateria de 0 a 100, em vermelho ({vb[1]}, {late})")
        check(not vb[1]["corta"], f"o nome comprido não é cortado com «…» ({vb[1]})")
        est = await A.evaluate("""(() => { const ul = document.querySelector('cronologia-app').shadowRoot.querySelector('#quadro-meio .pn-vest'), li = ul.querySelector('li');
            return {cls: li.className, li: Math.round(li.getBoundingClientRect().width), ul: Math.round(ul.getBoundingClientRect().width)}; })()""")
        check(est["cls"] == "" and abs(est["li"] - est["ul"]) <= 1, f"o Tocando agora sem alerta («TV aberta» é o programa), um só na largura toda ({est})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-desenhos.png")
        await A.evaluate("""postMessage({blocos: {esquerda: null, meio: {titulo: 'Segurança', estilo: 'proprio', vis: 'estado', ic: 'trava', n: 1, de: 1,
            linhas: [{nome: 'Tudo certo', valor: 'tudo fechado', destaque: true}]}}}, location.origin)"""); await A.wait_for_timeout(400)
        so = await A.evaluate("""(() => { const p = document.querySelector('cronologia-app').shadowRoot.querySelector('#quadro-meio .pn-vh.so'), b = p.querySelector('b');
            const d = document.createElement('i'); d.style.color = 'var(--rv-ok-ink)'; p.appendChild(d); const ok = getComputedStyle(d).color; d.remove();
            return {b: getComputedStyle(b).color, ok, fundo: getComputedStyle(p).backgroundColor}; })()""")
        check(so["b"] == so["ok"] and so["fundo"] not in ("rgba(0, 0, 0, 0)", "transparent"), f"o resumo sozinho que está tudo bem, em verde ({so})")
        await A.evaluate("postMessage({blocos: null}, location.origin)"); await A.wait_for_timeout(300)
        check(await a.locator("#quadro-meio").count() == 0, "o Quadro desligado no CorrerIA: o painel de sempre")
        # 1.148.0 (o dono: "separar o agora e o depois em itens separados para ser adicionado em diferentes quadros"): o
        # Acontecendo agora num bloco só dele (o CorrerIA 1.84.0); o A seguir fica só com o A seguir
        tem_agora = (await A.evaluate("window.__dados.filter((d) => d.painel === 'pronto' || d.painel === 'fixos').map((d) => d.tem).pop()")).get("agora")
        check(isinstance(tem_agora, bool), f"1.148.0: o painel diz se há algo acontecendo agora ({tem_agora})")
        nove = "esq_cima: {fixo: 'aseguir', titulo: 'A seguir'}, esq_meio: {fixo: 'depois', titulo: 'Depois'}, meio_cima: {fixo: 'tarefasdia', titulo: 'Tarefas do dia'}"
        await A.evaluate("postMessage({blocos: {" + nove + ", meio_meio: {fixo: 'agora', titulo: 'Acontecendo agora'}}}, location.origin)"); await A.wait_for_timeout(400)
        esq, meio9 = a.locator(".pn-col.nove[data-col='esquerda']"), a.locator(".pn-col.nove[data-col='meio']")
        check(await esq.locator(".pn-hero, .hero-ev").count() >= 1 and await esq.locator(".pn-now").count() == 0, "o A seguir sem o Acontecendo agora, que está em outro bloco")
        check(await meio9.locator("#acontecendo-agora").count() == (1 if tem_agora else 0) and await a.locator(".pn-now").count() == (1 if tem_agora else 0), f"o Acontecendo agora no bloco dele, só com algo agora ({tem_agora})")
        await A.evaluate("postMessage({blocos: {" + nove + "}}, location.origin)"); await A.wait_for_timeout(400)
        check(await meio9.locator(".pn-now").count() == 0 and await esq.locator(".pn-now").count() == (1 if tem_agora else 0), "sem ele num bloco (um CorrerIA de antes): o A seguir com ele em cima, como sempre")
        await A.evaluate("postMessage({blocos: null}, location.origin)"); await A.wait_for_timeout(300)
        # 1.125.0: a linha de pedido rápido (o CorrerIA 1.51.0 diz pedir: true), entre o título e o relógio
        check(await a.locator(".pn-pedir").count() == 0, "sem o pedir do CorrerIA, sem a linha")
        await A.evaluate("postMessage({conversa: {aberta: false, pedir: true}}, location.origin)"); await A.wait_for_timeout(300)
        linha = a.locator(".pn-pedir")
        check(await linha.count() == 1, "a linha no alto do painel")
        lb, rb, tb = await linha.bounding_box(), await a.locator(".full-clock").bounding_box(), await a.locator(".page-title").bounding_box()
        # 1.139.1 (o dono: "o pedir algo deve ficar lá na direita, depois da hora e antes do conversar")
        check(tb["x"] + tb["width"] <= rb["x"] and rb["x"] + rb["width"] <= lb["x"] and abs((lb["y"] + lb["height"] / 2) - (rb["y"] + rb["height"] / 2)) < 12, f"depois do relógio, na mesma linha (título {tb}, linha {lb}, relógio {rb})")
        # 1.149.0 (o dono: "colocar ao lado do pedir algo o buscar"; "pode seguir"): o Procurar entre o relógio e o Pedir algo,
        # na mesma linha; em 1500 px, com o nome nos botões, os dois campos com 240 px ou mais
        bb = await a.locator(".brand-head .pn-busca").bounding_box()
        check(rb["x"] + rb["width"] <= bb["x"] and bb["x"] + bb["width"] <= lb["x"] and abs((bb["y"] + bb["height"] / 2) - (lb["y"] + lb["height"] / 2)) < 4, f"o Procurar entre o relógio e o Pedir algo ({bb}, {lb})")
        nomes = [t.strip() for t in await a.locator(".brand-head .full-btn").all_inner_texts()]
        check(min(bb["width"], lb["width"]) >= 240 and nomes == ["Anotações", "Conversar", "Sair da tela cheia"], f"1.149.0: os dois campos com 240 px ou mais e os botões com o nome ({bb['width']:.0f}, {lb['width']:.0f}, {nomes})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-alto-1500.png")
        # 1.152.1 (o dono: "quando eu clico em procurar ele aumenta de tamanho o campo, não faz sentido, pode deixar padrão")
        await a.locator(".brand-head .pn-busca input").click(); await A.wait_for_timeout(150)
        bf = await a.locator(".brand-head .pn-busca").bounding_box()
        check(abs(bf["width"] - bb["width"]) < 1, f"1.152.1: com o foco, o Procurar fica do mesmo tamanho ({bb['width']:.0f} → {bf['width']:.0f})")
        await a.locator(".brand-head .pn-busca input").blur()
        await A.evaluate("window.__dados = []")
        await linha.locator("input").fill("liga a luz da sala"); await linha.locator("input").press("Enter"); await A.wait_for_timeout(200)
        pedidos = await A.evaluate("window.__dados.filter((d) => d.painel === 'pedir').map((d) => d.texto)")
        check(pedidos == ["liga a luz da sala"], f"o Enter manda o pedido ao CorrerIA ({pedidos})")
        check(await linha.locator("input").is_disabled() and "Pensando" in await a.locator(".pn-resp").inner_text(), "enquanto a IA pensa, a linha espera")
        await A.evaluate("postMessage({pedido: {enviando: false, texto: 'liga a luz da sala', resposta: 'Vou fazer isto:\\n- **Ligar** a luz da sala\\nResponda *sim*.', confirmar: true}}, location.origin)"); await A.wait_for_timeout(300)
        resp = a.locator(".pn-resp")
        check("Ligar a luz da sala" in await resp.inner_text() and "**" not in await resp.inner_text(), "a resposta embaixo da linha, sem as marcas")
        bts = [t.strip() for t in await resp.locator("button").all_inner_texts()]
        check(bts[:3] == ["Não", "Sim", "Abrir na Conversa"], f"o Sim, o Não e o Abrir na Conversa ({bts})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-pedir.png")
        await A.evaluate("window.__dados = []")
        await resp.locator("button", has_text="Sim").click(); await A.wait_for_timeout(200)
        check(await A.evaluate("window.__dados.filter((d) => d.painel === 'pedir').map((d) => d.texto)") == ["Sim"], "o Sim vai como resposta")
        await A.evaluate("postMessage({pedido: {enviando: false, texto: 'Sim', resposta: 'Feito! A luz da sala está ligada.'}}, location.origin)"); await A.wait_for_timeout(300)
        await A.evaluate("window.__dados = []")
        await a.locator(".pn-resp button", has_text="Abrir na Conversa").click(); await A.wait_for_timeout(200)
        check(await A.evaluate("window.__dados.some((d) => d.painel === 'conversa')") and await a.locator(".pn-resp").count() == 0, "Abrir na Conversa abre e fecha a resposta")
        await A.evaluate("postMessage({conversa: {aberta: false, pedir: false}}, location.origin)"); await A.wait_for_timeout(300)
        check(await a.locator(".pn-pedir").count() == 0, "a IA desligada no CorrerIA: a linha sai")
        # 1.149.0 (o dono: "ele deve buscar na tela inteira o que digitado, daí sai o buscar dali onde está"): o Procurar no
        # alto do painel, logo depois do relógio (também sem o Pedir algo); os achados numa lista embaixo dele, por tipo, com
        # o quando de cada um; acha também o que é de outro dia, e o toque abre a ficha
        alvo = await a.evaluate("(el) => { const c = (el._ix().catalog || []).filter((x) => x.kind !== 'remedio').sort((x, y) => y.next.localeCompare(x.next))[0]; return c ? [c.summary, c.next] : null; }")
        check(alvo is not None, f"há o que buscar ({alvo})")
        campo = a.locator(".brand-head #pn-busca-q")
        check(await a.locator("#tarefas-do-dia .pn-busca").count() == 0 and await campo.count() == 1, "o Procurar saiu das Tarefas do dia e está no alto")
        rb, bb = await a.locator(".full-clock").bounding_box(), await a.locator(".brand-head .pn-busca").bounding_box()
        check(rb["x"] + rb["width"] <= bb["x"] < rb["x"] + rb["width"] + 30, f"sem o Pedir algo, logo depois do relógio ({rb}, {bb})")
        check(await a.locator(".pn-busca-x").count() == 0 and await a.locator(".pn-achados").count() == 0, "sem nada escrito, sem o X e sem a lista")
        await campo.fill("h"); await A.wait_for_timeout(200)
        check("Escreva mais uma letra" in await a.locator(".pn-achados").inner_text(), "com uma letra, a dica")
        check(await a.locator(".pn-busca-x").count() == 1, "com algo escrito, um X só")
        await campo.fill(alvo[0]); await A.wait_for_timeout(300)
        achados = [t.split("\n")[0] for t in await a.locator(".pn-achados .pn-ach .pn-ach-tx").all_inner_texts()]
        check(alvo[0] in achados, f"achou «{alvo[0]}», de outro dia ({achados})")
        lista = await a.locator(".pn-achados").bounding_box()
        check(lista["y"] >= bb["y"] + bb["height"] and lista["x"] + lista["width"] <= 1500 and lista["width"] >= 500, f"a lista embaixo do campo, por cima do painel ({lista})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-busca.png")
        # os compromissos da agenda, também dos próximos dias (até 90)
        ACHA_EV = """(el) => { const t = new Date(); t.setHours(0, 0, 0, 0);
          const e = el._events(t, new Date(+t + 90 * 864e5)).filter((e) => !e.kind && !e.todo && !e.gerencia && !e.movedDone && !e.afterDue && e.end > new Date() && e.summary.length >= 5).pop();
          return e ? e.summary : null; }"""
        await a.evaluate(ACHA_EV); await A.wait_for_timeout(1500)
        ev = await a.evaluate(ACHA_EV)
        check(ev is not None, f"há compromisso por vir ({ev})")
        await campo.fill(ev or "zzqq"); await A.wait_for_timeout(400)
        grupos = [t.strip().upper() for t in await a.locator(".pn-achados .pn-ach-grp span").all_inner_texts()]
        achados = [t.split("\n")[0] for t in await a.locator(".pn-achados .pn-ach .pn-ach-tx").all_inner_texts()]
        check("COMPROMISSOS" in grupos and ev in achados, f"o compromisso «{ev}» no grupo Compromissos ({grupos}, {achados})")
        # 1.149.0 (o dono: "pode considerar do memoria"): as folhas do MemorIA, no grupo Anotações; o toque abre aquela folha
        # na tela cheia, também fora do horário dela
        await campo.fill("manhã"); await A.wait_for_timeout(300)
        nota = a.locator(".pn-achados .pn-ach").filter(has_text=re.compile(r"^\s*Noite"))
        txt = await a.locator(".pn-achados").inner_text()
        check("ANOTAÇÕES" in txt.upper() and await nota.count() == 1 and "amanhã às 07:00" in await nota.inner_text(), f"a folha das 07:00 em Anotações ({txt[:200]})")
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-busca-anotacoes.png")
        await nota.click(); await A.wait_for_timeout(500)
        check(await a.locator(".memo-full").count() == 1 and "07:00" in await a.locator(".memo-full").inner_text() and await a.locator(".pn-achados").count() == 0, "o toque abre a folha das 07:00 e fecha a lista")
        await campo.fill("zzqq nada"); await A.wait_for_timeout(200)
        check("Nada com esse nome. Tente outra palavra." in await a.locator(".pn-achados").inner_text(), "sem nada, diz")
        await a.locator(".pn-achados .busca-nada .btn", has_text="Limpar").click(); await A.wait_for_timeout(300)
        check(await campo.input_value() == "" and await a.locator(".pn-achados").count() == 0 and await a.evaluate("(e) => e.renderRoot.activeElement?.id") == "pn-busca-q", "o Limpar tira o que foi escrito, e o cursor fica no campo")
        await campo.fill(alvo[0]); await A.wait_for_timeout(300)
        await a.locator(".pn-achados .pn-ach", has_text=alvo[0]).first.click(); await A.wait_for_timeout(400)
        check(await a.locator(".sheet").count() >= 1 and alvo[0] in await a.locator(".sheet").first.inner_text(), "o toque abre a ficha")
        await A.keyboard.press("Escape"); await A.wait_for_timeout(300)
        await campo.press("Escape"); await A.wait_for_timeout(200)
        check(await campo.input_value() == "" and await A.evaluate(FULL), "o Esc limpa a busca, não sai da tela cheia")
        await A.evaluate("postMessage({conversa: {aberta: true}}, location.origin)"); await A.wait_for_timeout(300)
        await A.screenshot(path=f"{SP}/shots/crcheiamemo-painel-conversa.png")
        await ctx.close()
        ctx = await b.new_context(viewport={"width": 1500, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page()
        await A.goto(URL + "?painel=1"); await A.wait_for_timeout(1800)
        check(await A.locator("cronologia-app").locator(".full-btn:not(.memo-btn)").count() == 0, "?painel=1 sem conversa=1: nenhum botão além do Anotações (1.140.0; o CorrerIA de antes tem a faixa dele)")
        await ctx.close()
        check(not errs, f"sem erros na página {errs[:2]}")
        await b.close()
    st.stop()
    summary()

asyncio.run(main())
