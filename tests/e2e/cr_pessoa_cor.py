# CronologIA 1.213.0 (o dono: "igual fizemos nas cores dos comodos, também termos cores para as pessoas e pets e os botões
# se entenderem nessas cores em todos os apps"; "o tema é o que prevalece... serve somente para o botão"): a cor de cada
# pessoa e pet em Mais › Família (o avatar e a janela Cor de Davi), no botão de pessoa (o avatar na cor; marcado, o fundo
# tingido e a borda na cor), no `pessoas` do share/cronologia/integracao.json, e o tema que não muda. A régua contra o
# outro botão de escolha da mesma janela, em 390 e 1280 px.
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
data = f"{SP}/crpc-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
# a Aurora tem o calendário dela (lilás); o Davi não; o Rex é um pet (inventados)
json.dump({"app": {"people": {"Rex": {"pet": True}}, "score": {"enabled": True, "participants": ["Aurora", "Davi"], "period": "semana"}},
           "calendars": {"calendar.pessoal": {"name": "Pessoal (Aurora)", "color": "lilas"}}}, open(f"{data}/cronologia.json", "w"))
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
time.sleep(1.3)

REGUA = """((novo, ref) => {
  const acha = (s, r = document) => { const e = r.querySelector(s); if (e) return e;
    for (const h of r.querySelectorAll('*')) if (h.shadowRoot) { const x = acha(s, h.shadowRoot); if (x) return x; }
    return null; };
  const P = ['font-size', 'font-weight', 'line-height', 'font-family', 'text-transform', 'letter-spacing', 'padding-top',
    'padding-bottom', 'border-top-width', 'border-top-left-radius', 'column-gap', 'flex-direction'];
  const med = (e) => { const c = getComputedStyle(e), o = {}; for (const p of P) o[p] = c.getPropertyValue(p);
    o.altura = Math.round(e.getBoundingClientRect().height); const i = e.querySelector('svg');
    o.icone = i ? Math.round(i.getBoundingClientRect().width) : 0; return o; };
  const a = acha(novo), b = acha(ref);
  if (!a || !b) return ['não achei ' + (a ? ref : novo)];
  const A = med(a), B = med(b);
  return Object.keys(A).filter(k => A[k] !== B[k]).map(k => `${k}: ${A[k]} ≠ ${B[k]} (referência)`);
})"""
LARGURA = """(() => {
  const W = document.documentElement.clientWidth, fora = [], cortados = [];
  const rola = (e) => { for (let p = e.parentElement; p; p = p.parentElement || p.getRootNode().host)
    if (/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowX)) return true; return false; };
  const anda = (r) => { for (const e of r.querySelectorAll('*')) {
    if (e.shadowRoot) anda(e.shadowRoot);
    if (!e.getClientRects().length) continue;
    if (e.getBoundingClientRect().right > W + 1 && !rola(e)) fora.push(e.className || e.tagName);
    if (e.matches('button, .btn') && e.scrollWidth > e.clientWidth + 1) cortados.push(e.textContent.trim().slice(0, 30)); } };
  anda(document);
  return { passa: document.documentElement.scrollWidth > W, fora: fora.slice(0, 10), cortados };
})()"""
# o tema: a cor do app, o fundo da tela e o da janela (não mudam com a cor da pessoa)
TEMA = """(el) => { const r = el.renderRoot, c = getComputedStyle(el), s = r.querySelector('.sheet');
  return [c.getPropertyValue('--rv-accent').trim(), getComputedStyle(r.querySelector('.app, main, .page') || el).backgroundColor, s ? getComputedStyle(s).backgroundColor : ''] }"""
INTEGRACAO = f"{data}/share/cronologia/integracao.json"
def pessoas():
    try:
        return {p["nome"]: p for p in json.load(open(INTEGRACAO, encoding="utf-8")).get("pessoas", [])}
    except Exception:
        return {}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, esquema in ((390, "light"), (1280, "dark")):
            pg = await b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=1, color_scheme=esquema)
            pg.set_default_timeout(8000)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(1500)
            a = pg.locator("cronologia-app")
            go = lambda path: a.evaluate("(el, p) => el._go(p)", path)
            # ---- o integracao.json: todos, com a cor da paleta; a Aurora no lilás do calendário dela
            for _ in range(40):
                if "Aurora" in pessoas(): break
                await pg.wait_for_timeout(250)
            ps = pessoas()
            check(set(ps) >= {"Aurora", "Davi", "Rex"} and all(x["cor"] for x in ps.values()), f"{w}px: pessoas no integracao.json, com a cor ({ {k: v['cor'] for k, v in ps.items()} })")
            check(ps.get("Aurora", {}).get("cor") == "lilas" and ps.get("Rex", {}).get("pet") is True, f"{w}px: a Aurora no lilás do calendário; o Rex é pet")
            # ---- Mais › Família: o avatar na cor e a janela Cor de Davi
            await go("/mais/avisos"); await pg.wait_for_timeout(700)
            av = lambda n: a.locator(".person-row", has_text=n).locator(".avatar.pc").first
            bg_aurora = await av("Aurora").evaluate("(e) => getComputedStyle(e).backgroundColor")
            check(bg_aurora.replace(" ", "").startswith("rgba(185,155,255"), f"{w}px: o avatar da Aurora tingido de lilás ({bg_aurora})")
            tema0 = await a.evaluate(TEMA)
            await a.locator(".person-row", has_text="Davi").get_by_label("Cor de Davi").click(); await pg.wait_for_timeout(400)
            check(await a.locator(".sheet .sheet-head h3", has_text="Cor de Davi").count() == 1, f"{w}px: a janela Cor de Davi")
            check(await a.locator(".sheet .tag-swatches .tsw").count() == 12, f"{w}px: as 12 cores")
            check(await a.locator(".sheet .dobrar-tudo:visible").count() == 0, f"{w}px: um campo só, sem o Fechar tudo")
            await a.locator(".sheet .tsw", has_text="Rosa").click(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f"{SP}/shots/crpc-{w}-janela.png")
            await a.locator(".sheet .btn.primary", has_text="Salvar").click(); await pg.wait_for_timeout(900)
            bg_davi = await av("Davi").evaluate("(e) => getComputedStyle(e).backgroundColor")
            check(bg_davi.replace(" ", "").startswith("rgba(255,119,169"), f"{w}px: o avatar do Davi em rosa ({bg_davi})")
            for _ in range(40):
                if pessoas().get("Davi", {}).get("cor") == "rosa": break
                await pg.wait_for_timeout(250)
            check(pessoas().get("Davi", {}).get("cor") == "rosa", f"{w}px: o Davi em rosa no integracao.json")
            await pg.screenshot(path=f"{SP}/shots/crpc-{w}-familia.png", full_page=True)
            # ---- Quem toma, num remédio novo: o botão da pessoa na cor; marcado, o fundo tingido e a borda na cor
            await a.evaluate("(el) => el._openKindForm({ kind: 'remedio' })"); await pg.wait_for_timeout(600)
            davi = a.locator(".sheet .pick.person.list", has_text="Davi").first
            antes = await davi.evaluate("(e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e.querySelector('.avatar')).backgroundColor]")
            check(antes[0] in ("rgba(0, 0, 0, 0)", "transparent") and antes[1].replace(" ", "").startswith("rgba(255,119,169"), f"{w}px: Davi sem marcar: o fundo do app, o avatar em rosa ({antes})")
            rg = await pg.evaluate(REGUA + "(%r, %r)" % (".sheet .pick.person.list:not(.on)", ".sheet .chip-row > .pick:not(.person):not(.on)"))
            # o avatar (22 px, como antes) fica no lugar do ícone: a régua sem o «icone», e o avatar medido à parte
            rg = [x for x in rg if not x.startswith("icone:")]
            check(rg == [], f"{w}px: a régua do botão de pessoa contra o outro botão de escolha da janela {rg}")
            lado = await davi.evaluate("(e) => Math.round(e.querySelector('.avatar').getBoundingClientRect().width)")
            check(lado == 22, f"{w}px: o avatar de 22 px no lugar do ícone ({lado})")
            await davi.click(); await pg.wait_for_timeout(300)
            depois = await davi.evaluate("(e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderTopColor, c.color, e.className] }")
            check(depois[0].replace(" ", "").startswith("rgba(255,119,169") and depois[1].replace(" ", "") == "rgb(255,119,169)" and " on" in depois[3], f"{w}px: Davi marcado: o fundo tingido e a borda em rosa ({depois})")
            tema1 = await a.evaluate(TEMA)
            check(tema0[0] == tema1[0] and tema0[1] == tema1[1], f"{w}px: o tema não muda ({tema0} → {tema1})")
            larg = await pg.evaluate(LARGURA)
            check(not larg["passa"] and not larg["cortados"], f"{w}px: nada passa da largura nem corta {larg}")
            await pg.screenshot(path=f"{SP}/shots/crpc-{w}-quem-toma.png")
            await a.evaluate("(el) => el._closeSheet && el._closeSheet()"); await pg.wait_for_timeout(300)
            check(not errs, f"{w}px: no page errors {errs}")
            await pg.close()
        await b.close()
try:
    asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
