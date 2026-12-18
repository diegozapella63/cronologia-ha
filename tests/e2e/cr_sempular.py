# CronologIA 1.209.1 (o dono: "se eu clico em expandir, o scroll sobe e some o uso da ia, tendo que ir no scroll de novo, pq?
# parece um bug geral nos apps"): no computador, fechar ou abrir um cartão do Agora refazia o mosaico, a tela encolhia por um
# instante e a rolagem do main ia para o alto. Agora o título tocado fica no mesmo lugar (o _semPular) e o mosaico devolve a
# rolagem. 1.209.4: também no fim da página (a folga embaixo), medido com a tela parada e o clique do mouse no título.
import os, sys, asyncio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, check, summary
from playwright.async_api import async_playwright

st = Stack("crsempular")

TOPO = "(el) => Math.round(el.getBoundingClientRect().top)"
# 1.209.4: a tela parada (o CI é mais lento: os dados chegam e o mosaico se refaz depois do primeiro desenho)
CALMO = """(el) => new Promise((ok) => { const m = el.shadowRoot.querySelector('main'); let ant = '', iguais = 0, n = 0;
  const olha = () => { const h = [...el.shadowRoot.querySelectorAll('.now-grade .panel.dobra > .fold-head')];
    const agora = m.scrollHeight + ':' + m.scrollTop + ':' + h.map((x) => Math.round(x.getBoundingClientRect().top)).join(',');
    iguais = agora === ant ? iguais + 1 : 0; ant = agora; if (iguais >= 4 || ++n > 80) ok(iguais >= 4); else setTimeout(olha, 150); };
  olha(); })"""
MAIN = "(el) => { const m = el.shadowRoot.querySelector('main'); return [m.scrollTop, m.scrollHeight - m.clientHeight, m.style.paddingBottom]; }"
# 1.209.5 (o CI vermelho só no GitHub): o rastro do que o app fez em cada toque (o _semPular, a folga, o mosaico e a
# rolagem do main), impresso no fim de cada caso; diz no próximo CI onde a folga se perde
RASTRO = """(el) => { if (el.__rastro) return; el.__rastro = []; const m = el.shadowRoot.querySelector('main'), t0 = performance.now();
  const log = (k, x) => el.__rastro.push([Math.round(performance.now() - t0), k, Math.round(m.scrollTop), Math.round(m.scrollHeight - m.clientHeight), m.style.paddingBottom, x === undefined ? '' : x]);
  for (const f of ['_semPular', '_folga', '_aparaFolga', '_mosaico', '_toggleFold']) { const o = el[f].bind(el);
    el[f] = function (...a) { const s = el._segura; log(f + '>', f === '_semPular' && s ? [Math.round(s.el.getBoundingClientRect().top - s.y0), Math.round(s.ate - performance.now()), s.el.isConnected] : f === '_folga' ? a[1] : ''); const r = o(...a); log(f + '<'); return r; }; }
  m.addEventListener('scroll', () => log('scroll'), { passive: true });
  log('pronto', [innerWidth, innerHeight, el._desk, getComputedStyle(m).paddingBottom, getComputedStyle(m).overflowY, navigator.userAgent.match(/Chrome\\/[0-9.]+/)?.[0]]); }"""


async def tocar(A, a, h):
    """O clique do mouse no próprio título, sem a rolagem que o Playwright faz antes de clicar."""
    x, y = await h.evaluate("(el) => { const r = el.getBoundingClientRect(); return [r.left + 24, r.top + r.height / 2]; }")
    alvo = await a.evaluate("(el, [x, y]) => { const t = el.shadowRoot.elementFromPoint(x, y); return !!t && !!t.closest('.fold-head'); }", [x, y])
    check(alvo, "o título está à vista, nada por cima dele")
    await A.mouse.click(x, y)
    await A.wait_for_timeout(1100)  # o título fica preso por 1 s, e o desenho seguinte refaz o mosaico
    await a.evaluate(CALMO)  # 1.209.5: e a tela parada (no fim do 1 s, a folga que sobrou sai)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        ctx.set_default_timeout(8000)
        A = await ctx.new_page(); errs = []
        A.on("pageerror", lambda e: errs.append(str(e)))
        await A.goto(URL); await A.wait_for_timeout(1800)
        a = A.locator("cronologia-app")
        check(await a.evaluate(CALMO), "a tela para de se mexer depois de carregar")
        await a.evaluate(RASTRO)
        heads = a.locator(".now-grade .panel.dobra > .fold-head")
        n = await heads.count()
        check(n >= 3, f"o Agora com cartões que fecham ({n})")
        # no meio da tela: fechar e abrir não mexe o título
        for i in (n - 1, n - 2):
            h = heads.nth(i)
            nome = (await h.inner_text()).strip().split("\n")[0]
            await h.evaluate("(el) => el.scrollIntoView({block: 'center'})"); await a.evaluate(CALMO)
            rol0 = (await a.evaluate(MAIN))[0]
            y0 = await h.evaluate(TOPO)
            await tocar(A, a, h); y1 = await h.evaluate(TOPO)
            await tocar(A, a, h); y2 = await h.evaluate(TOPO)
            if not (abs(y1 - y0) < 2 and abs(y2 - y0) < 2):
                print("RASTRO", await a.evaluate("(el) => JSON.stringify(el.__rastro.slice(-60))"), flush=True)
            await a.evaluate("(el) => (el.__rastro.length = 0)")
            check(rol0 > 0 and abs(y1 - y0) < 2 and abs(y2 - y0) < 2, f"{nome}: fechar e abrir sem pular ({rol0}: {y0}, {y1}, {y2})")
        # 1.209.4: no fim da página (a rolagem no máximo), fechar encurta a página; a folga embaixo segura o título, e sai
        # quando o cartão abre de novo
        await a.evaluate("(el) => { const m = el.shadowRoot.querySelector('main'); m.scrollTop = m.scrollHeight; }"); await a.evaluate(CALMO)
        vis = await a.evaluate("""(el) => [...el.shadowRoot.querySelectorAll('.now-grade .panel.dobra > .fold-head')]
          .map((h, i) => [i, Math.round(h.getBoundingClientRect().top), h.parentElement.classList.contains('fechada')])
          .filter(([, t, f]) => !f && t > 140 && t < 760).map(([i]) => i)""")
        check(bool(vis), f"no fim da página, um cartão aberto com o título à vista ({vis})")
        if vis:
            h = heads.nth(vis[-1])
            nome = (await h.inner_text()).strip().split("\n")[0]
            m0 = await a.evaluate(MAIN)
            y0 = await h.evaluate(TOPO)
            await tocar(A, a, h); y1 = await h.evaluate(TOPO); m1 = await a.evaluate(MAIN)
            await tocar(A, a, h); y2 = await h.evaluate(TOPO); m2 = await a.evaluate(MAIN)
            if not (abs(y1 - y0) < 2 and abs(y2 - y0) < 2) or m2[2] != "":
                print("RASTRO", await a.evaluate("(el) => JSON.stringify(el.__rastro.slice(-60))"), flush=True)
            check(m0[0] >= m0[1] - 1 and abs(y1 - y0) < 2 and abs(y2 - y0) < 2,
                  f"{nome}, no fim da página: fechar e abrir sem pular ({y0}, {y1}, {y2}; main {m0}, {m1}, {m2})")
            check(m2[2] == "", f"aberto de novo, a folga embaixo sai ({m2})")
        check(not errs, f"no page errors {errs}")
        await b.close()

try:
    asyncio.run(main())
finally:
    st.stop()
summary()
