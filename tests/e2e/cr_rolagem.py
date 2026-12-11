# CronologIA 1.178.0 (o dono: "cronologia está sem o voltar pra cima"; "o voltar pra cima nao funciona"): com o servidor de
# verdade, o <main> do «Abrindo a agenda…» vira outro <main> quando a agenda chega; o teclas.js (1.177.0) segue o <main> de
# agora. Depois de rolar, o «Ir para o começo» (o PADROES.md: 44 px, embaixo à direita) aparece no Agora, nas Rotinas e em
# Mais › Pessoas e férias, no celular e no computador; o toque leva ao começo e põe o foco no título da tela.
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
data = f"{SP}/crrl-data"; shutil.rmtree(data, ignore_errors=True); os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share"); os.makedirs(f"{SP}/shots", exist_ok=True)
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ="America/Sao_Paulo", FAKE_MEDIA_DIR=f"{data}/media"), stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)]
time.sleep(0.6)
env = dict(os.environ, TZ="America/Sao_Paulo", CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=env, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT)); time.sleep(1.3)

# o botão e a rolagem do <main>, no Shadow DOM do app
ESTADO = """() => { const r = document.querySelector('cronologia-app').shadowRoot, m = r.querySelector('main'),
  b = m && m.querySelector('.mwg-topo'); if (!b) return null; const s = getComputedStyle(b), q = b.getBoundingClientRect();
  return {visivel: s.visibility === 'visible' && s.opacity === '1', nome: b.getAttribute('aria-label'), w: Math.round(q.width), h: Math.round(q.height),
          x: q.left + q.width / 2, y: q.top + q.height / 2, direita: innerWidth - q.right, topo: m.scrollTop, alto: m.scrollHeight - m.clientHeight,
          botoes: r.querySelectorAll('.mwg-topo').length, foco: r.activeElement ? r.activeElement.tagName : null}; }"""
# a tela fica mais alta que a janela: um vão no fim do <main>, para todas as telas rolarem
ROLAR = """() => { const m = document.querySelector('cronologia-app').shadowRoot.querySelector('main');
  let v = m.querySelector(':scope > .vao-teste'); if (!v) { v = document.createElement('div'); v.className = 'vao-teste'; v.style.height = '1600px'; m.appendChild(v); }
  m.style.scrollBehavior = 'auto'; m.scrollTop = m.scrollHeight; m.style.scrollBehavior = ''; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--lang=pt-BR"])
        for w, h in ((390, 700), (1280, 760)):
            pg = await b.new_page(viewport={"width": w, "height": h}, locale="pt-BR")
            pg.set_default_timeout(8000)
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8099/"); await pg.wait_for_timeout(2200)
            a = pg.locator("cronologia-app")
            for nome, caminho in (("Agora", ""), ("Rotinas", "/mais/rotinas"), ("Pessoas e férias", "/mais/avisos")):
                if caminho:
                    await a.evaluate(f"(el) => el._go('{caminho}')"); await pg.wait_for_timeout(700)
                await pg.evaluate(ROLAR); await pg.wait_for_timeout(700)
                e = await pg.evaluate(ESTADO)
                check(bool(e) and e["botoes"] == 1 and e["visivel"] and e["nome"] == "Ir para o começo" and (e["w"], e["h"]) == (44, 44) and e["topo"] > 0,
                      f"{w} px › {nome}: rolada, o Ir para o começo aparece, 44 px ({e})")
                if not e:
                    continue
                await pg.mouse.click(e["x"], e["y"]); await pg.wait_for_timeout(1400)
                d = await pg.evaluate(ESTADO)
                check(d["topo"] == 0 and not d["visivel"] and d["foco"] == "H1", f"{w} px › {nome}: o toque leva ao começo, o foco no título ({d})")
            await pg.screenshot(path=f"{SP}/shots/crrl-{w}.png")
            check(not errs, f"{w} px: no page errors {errs}")
            await pg.close()
        await b.close()
try: asyncio.run(main())
finally:
    for pr in procs: pr.kill()
print(f"{n_ok} checks passed" + (f", FAILED: {failed}" if failed else ""))
