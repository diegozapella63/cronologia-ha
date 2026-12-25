# CronologIA 1.214.0 (o dono: "no cadastro de comodos também temos que ter o recurso de informar uma cor, igual as categorias,
# e essa cor deve refletir nos botões dos comodos em todos os apps"; "colocar tipo em lugares assim a cor do comodo, igual a
# lista ao lado"): o ResolvIA passa os cômodos com a cor do InventarIA (a Cozinha laranja, o Quarto azul, o Escritório sem
# cor; inventados). A etiqueta da tarefa no Agora e da rotina em Mais › Rotinas na cor; o Cômodo da Nova rotina com o
# pontinho e, marcado, o fundo tingido e a borda; o ícone do grupo de Agrupar por › Cômodo; o Cômodos do Alterar várias.
# O tema igual. 390 px escuro e 1280 px claro.
import os as _os
CRONOLOGIA = _os.environ.get("E2E_CRONOLOGIA", "")
import asyncio, json, os, subprocess, time, tempfile, datetime
from playwright.async_api import async_playwright
SP = _os.environ["E2E_TMP"]; REPO = CRONOLOGIA
os.makedirs(f"{SP}/shots", exist_ok=True)
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = tempfile.mkdtemp(prefix="crcc-", dir=SP)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share/resolvia")
json.dump({"app": "ResolvIA", "versao": "2.169.0", "gravado_em": datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z"), "sem_prazo": [], "pontos": {},
           "comodos": {"lista": [{"id": "cozinha", "nome": "Cozinha", "cor": "laranja"}, {"id": "quarto", "nome": "Quarto", "cor": "azul"}, {"id": "escritorio", "nome": "Escritório"}],
                       "tarefas": {"todo.casa": {"levar o carro na revisao": "quarto"}}}},
          open(f"{data}/share/resolvia/integracao.json", "w"))
fake = subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)
time.sleep(0.6)
app = subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share"), stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)
time.sleep(1.3)

CSS = "(e, p) => getComputedStyle(e).getPropertyValue(p)"
VAR = "(e, v) => { const t = document.createElement('span'); t.style.color = `var(${v})`; e.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; }"
# a régua da skill padroes-tela (medidas.md): as medidas de um botão, para comparar com o do mesmo papel
MED = """(e) => { const c = getComputedStyle(e), o = {}; for (const p of ['font-size', 'font-weight', 'line-height', 'font-family',
  'text-transform', 'letter-spacing', 'padding-top', 'padding-bottom', 'border-top-width', 'border-top-left-radius', 'column-gap',
  'flex-direction']) o[p] = c.getPropertyValue(p); o.altura = Math.round(e.getBoundingClientRect().height); return o; }"""
TEMA = """(el) => { const r = el.renderRoot, c = getComputedStyle(el), s = r.querySelector('.sheet');
  return [c.getPropertyValue('--rv-accent').trim(), s ? getComputedStyle(s).backgroundColor : ''] }"""
LARANJA, AZUL = ((255, 162, 62), (163, 74, 7)), ((98, 181, 255), (11, 103, 168))  # fill, ink
rgb = lambda c: f"rgb({c[0]}, {c[1]}, {c[2]})"
tinto = lambda c, dark: f"rgba({c[0][0]}, {c[0][1]}, {c[0][2]}, {0.18 if dark else 0.15})"
tinta = lambda c, dark: rgb(c[0] if dark else c[1])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, scheme, titulo, sala, cor in ((390, "dark", "Limpar a coifa", "Cozinha", LARANJA), (1280, "light", "Trocar o lençol", "Quarto", AZUL)):
            tag = f"{w}px {scheme}"; dark = scheme == "dark"
            ctx = await b.new_context(viewport={"width": w, "height": 900}, device_scale_factor=2, color_scheme=scheme)
            # 1.219.0: na primeira vez, no celular, o Agrupar por começa fechado
            await ctx.add_init_script("try{const k='cronologia-rotinas-agrupar-fechado';if(localStorage.getItem(k)===null)localStorage.setItem(k,'false')}catch(e){}")
            pg = await ctx.new_page(); pg.set_default_timeout(8000)
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(2200)
            a = pg.locator("cronologia-app"); sheet = a.locator(".sheet")
            tema = await a.evaluate(TEMA)
            # ---------- Agora: a etiqueta do Quarto, na cor
            mais = a.locator(".panel.todos .add-line", has_text="Mais")
            if await mais.count(): await mais.click(); await pg.wait_for_timeout(300)
            row = a.locator(".panel.todos .chore", has_text="Levar o carro na revisão")
            t = row.locator(".place-tags .tag.room.cor")
            ok = await t.count() == 1
            check(ok and (await t.inner_text()).strip() == "Quarto" and await t.evaluate(CSS, "background-color") == tinto(AZUL, dark) and await t.evaluate(CSS, "color") == tinta(AZUL, dark),
                  f"{tag}: Agora, a etiqueta do Quarto em azul (o fundo tingido, o texto na cor)")
            if ok: await a.locator(".panel.todos").first.screenshot(path=f"{SP}/shots/crcc-{w}-agora.png")
            # ---------- Nova rotina › Cômodo
            await a.evaluate("(el) => el._openKindForm({ kind: 'rotina' })"); await pg.wait_for_timeout(500)
            await sheet.locator(".ev-title-input").fill(titulo); await pg.wait_for_timeout(100)
            rf = sheet.locator(".field:has(.flabel:text-matches('^Cômodos?$'))")
            pc = rf.locator(".pick", has_text=sala); esc = rf.locator(".pick", has_text="Escritório")
            check("list" in ((await pc.get_attribute("class")) or "").split() and await pc.locator(".dot").evaluate(CSS, "background-color") == rgb(cor[0]),
                  f"{tag}: Cômodo, o {sala} com o pontinho na cor")
            check(round(await pc.locator(".dot").evaluate("(e) => e.getBoundingClientRect().width")) == 10, f"{tag}: o pontinho de 10 px, como o das listas")
            check(await esc.locator(".dot").count() == 0 and await esc.locator("svg").count() == 1, f"{tag}: o Escritório sem cor, com a porta")
            check(await pc.evaluate(CSS, "background-color") == await esc.evaluate(CSS, "background-color"), f"{tag}: desmarcado, o fundo de qualquer botão")
            A, B = await pc.evaluate(MED), await esc.evaluate(MED)
            dif = [f"{k}: {A[k]} ≠ {B[k]}" for k in A if A[k] != B[k]]
            check(dif == [], f"{tag}: régua, o cômodo com cor contra o sem cor: {dif}")
            btn = sheet.locator(".btn.primary", has_text="Adicionar")
            antes = await btn.evaluate(CSS, "background-color")
            await pc.click(); await pg.wait_for_timeout(200)
            check(await pc.evaluate(CSS, "background-color") == tinto(cor, dark) and await pc.evaluate(CSS, "border-top-color") == rgb(cor[0]), f"{tag}: marcado, o fundo tingido e a borda na cor")
            check(await pc.evaluate(CSS, "color") == await sheet.evaluate(VAR, "--rv-text"), f"{tag}: o texto na cor do texto do tema")
            check(await btn.evaluate(CSS, "background-color") == antes and (await a.evaluate(TEMA)) [0] == tema[0], f"{tag}: o botão principal e o tema na cor do app ({antes})")
            await sheet.screenshot(path=f"{SP}/shots/crcc-{w}-comodo.png")
            await btn.click(); await pg.wait_for_timeout(1500)
            for _ in range(20):  # o índice volta do servidor um pouco depois
                r = await a.evaluate(f"(el) => (el._ix().catalog || []).find((x) => x.summary === {json.dumps(titulo)})")
                if r and r.get("rooms"): break
                await pg.wait_for_timeout(250)
            check(r and r.get("rooms") == [sala], f"{tag}: salva com o cômodo ({r and r.get('rooms')})")
            # ---------- Mais › Rotinas: a etiqueta, Agrupar por › Cômodo
            await a.evaluate("(el) => el._go('/mais/rotinas')"); await pg.wait_for_timeout(700)
            t = a.locator(".cat-row", has_text=titulo).locator(".place-tags .tag.room.cor")
            check(await t.count() == 1 and await t.evaluate(CSS, "background-color") == tinto(cor, dark), f"{tag}: Mais › Rotinas, a etiqueta do {sala} na cor")
            await a.locator(".agrupar-seg button", has_text="Cômodo").click(); await pg.wait_for_timeout(400)
            g = a.locator(f"[data-card='agrupar-comodo-{sala}'] .sec-ic")
            check(await g.count() == 1 and await g.evaluate(CSS, "background-color") == tinto(cor, dark) and await g.evaluate(CSS, "color") == tinta(cor, dark), f"{tag}: o grupo do {sala} com o ícone na cor")
            s = a.locator("[data-card='agrupar-comodo-sem'] .sec-ic")
            check(await s.count() == 0 or "accent" in ((await s.get_attribute("class")) or ""), f"{tag}: Sem cômodo na cor do app")
            await a.locator(f"[data-card='agrupar-comodo-{sala}']").screenshot(path=f"{SP}/shots/crcc-{w}-agrupar.png")
            await a.locator(".agrupar-seg button", has_text="Tipo").click(); await pg.wait_for_timeout(300)
            # ---------- Alterar várias › Cômodos
            await a.evaluate("(el) => el._cselStart()"); await pg.wait_for_timeout(400)
            await a.evaluate("(el) => el._cselAll([...el._cselRows].filter(([, r]) => r.kind === 'rotina').map(([s]) => s).slice(0, 2))"); await pg.wait_for_timeout(300)
            await a.evaluate("(el) => el._cselAlter()"); await pg.wait_for_timeout(500)
            bc = sheet.locator("[data-f='comodos'] .pick", has_text=sala)
            check(await bc.count() == 1 and await bc.locator(".dot").evaluate(CSS, "background-color") == rgb(cor[0]), f"{tag}: Alterar várias › Cômodos, o {sala} com o pontinho")
            await bc.click(); await pg.wait_for_timeout(200)
            check(await bc.evaluate(CSS, "background-color") == tinto(cor, dark), f"{tag}: e marcado, tingido")
            await sheet.screenshot(path=f"{SP}/shots/crcc-{w}-alterar.png")
            check((await a.evaluate(TEMA))[0] == tema[0], f"{tag}: o tema igual ({tema[0]})")
            check(not errs, f"{tag}: sem erros na página {errs[:2]}")
            await ctx.close()
        await b.close()
try: asyncio.run(main())
finally:
    app.kill(); fake.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
