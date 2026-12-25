"""CronologIA 1.223.0: no computador, o botão ao lado do nome recolhe a barra do lado para só os ícones das telas (o dono: "os menus dos 8 apps com opção de
retrair o menu da direita quando aberto em tela grande"), a tela ganha a largura e o aparelho lembra. No celular, nada muda.
Na prévia, com a casa inventada dela."""
import os
import asyncio

from playwright.async_api import async_playwright

SHOTS = os.environ.get("E2E_TMP", "/tmp")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PREVIEW = "file://" + os.path.join(ROOT, "preview", "cronologia-preview.html")
TELA = ".page"
MEDE = """(lado) => { const c = lado.getBoundingClientRect(), b = lado.querySelector('.side-dobra'), t = b.getBoundingClientRect();
  const ve = (e) => !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().width > 2;
  const links = [...lado.querySelectorAll('.side-link')].map((a) => { const m = a.getBoundingClientRect(), i = a.querySelector('svg').getBoundingClientRect(), s = a.querySelector('.side-badge'), q = s && s.getBoundingClientRect(), n = a.querySelector('span:not(.side-badge)');
    return { nome: n.textContent.trim(), ve: ve(n), dica: a.getAttribute('title') || '', reto: Math.abs(i.left + i.width / 2 - m.left - m.width / 2) <= 1, selo: !q || !q.width || (q.width >= 18 && q.right <= c.right) }; });
  return { larg: Math.round(c.width), nome: b.getAttribute('aria-label'), dica: b.title, tab: b.tabIndex, dentro: t.left >= c.left && t.right <= c.right, links,
    resto: [...lado.children].filter((e) => !e.matches('.side-alto, .side-nav') && ve(e)).length, rola: lado.scrollWidth > lado.clientWidth }; }"""
passou, falhou = 0, []


def check(cond, label):
    global passou
    print(("PASS " if cond else "FAIL ") + label, flush=True)
    if cond:
        passou += 1
    else:
        falhou.append(label)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for tag in ("light", "dark"):
            ctx = await b.new_context(viewport={"width": 1280, "height": 860}, color_scheme=tag)
            pg = await ctx.new_page()
            pg.set_default_timeout(8000)
            erros = []
            pg.on("pageerror", lambda e: erros.append(str(e)))
            await pg.goto(PREVIEW)
            lado = pg.locator("cronologia-app .side")
            await lado.locator(".side-link").first.wait_for(); await pg.wait_for_timeout(500)
            a = await lado.evaluate(MEDE)
            antes = await pg.locator(TELA).first.evaluate("e => e.getBoundingClientRect().width")
            check((a["larg"], a["nome"], a["dica"], a["tab"], a["dentro"]) == (272, "Recolher o menu", "Recolher o menu", -1, True), f"{tag}: aberta, com o botão ao lado do nome, fora do Tab ({a['larg']}, {a['nome']}, {a['tab']})")
            check(all(x["ve"] and not x["dica"] for x in a["links"]) and a["resto"] > 0, f"{tag}: os nomes à vista e, embaixo, a lista ({a['resto']})")
            await lado.locator(".side-dobra").click(); await pg.wait_for_timeout(300)
            f = await lado.evaluate(MEDE)
            check((f["larg"], f["nome"], f["tab"], f["dentro"], f["resto"], f["rola"]) == (72, "Abrir o menu", -1, True, 0, False), f"{tag}: recolhida, só os ícones ({f['larg']}, {f['nome']}, resto {f['resto']}, rola {f['rola']})")
            check([x["nome"] for x in f["links"]] == [x["nome"] for x in a["links"]] and len(f["links"]) >= 5, f"{tag}: as mesmas telas ({[x['nome'] for x in f['links']]})")
            check(all((x["ve"], x["dica"], x["reto"], x["selo"]) == (False, x["nome"], True, True) for x in f["links"]), f"{tag}: cada ícone no meio, com o nome na dica ({[x for x in f['links'] if not x['reto'] or not x['selo'] or x['ve'] or x['dica'] != x['nome']]})")
            depois = await pg.locator(TELA).first.evaluate("e => e.getBoundingClientRect().width")
            check(depois - antes == 200, f"{tag}: a tela ganha a largura ({antes} → {depois})")
            await pg.screenshot(path=f"{SHOTS}/lado-curto-{tag}.png")
            await pg.reload(); await lado.locator(".side-link").first.wait_for(); await pg.wait_for_timeout(400)
            f = await lado.evaluate(MEDE)
            check(f["larg"] == 72, f"{tag}: o aparelho lembra ({f['larg']})")
            await lado.locator('.side-link[title="Mais"]').click(); await pg.wait_for_timeout(300)
            check(await lado.locator('[aria-current="page"]').get_attribute("title") == "Mais", f"{tag}: o ícone leva à tela")
            await lado.locator(".side-dobra").click(); await pg.wait_for_timeout(300)
            a = await lado.evaluate(MEDE)
            check(a["larg"] == 272 and a["resto"] > 0, f"{tag}: aberta de novo ({a['larg']})")
            await pg.set_viewport_size({"width": 390, "height": 844}); await pg.wait_for_timeout(200)
            check(not await lado.is_visible() and not erros, f"{tag}: no celular, sem a barra do lado ({erros})")
            await ctx.close()
        await b.close()


asyncio.run(main())
print(f"{passou} checks passed" if not falhou else f"{len(falhou)} FALHAS: {falhou}")
raise SystemExit(1 if falhou else 0)
