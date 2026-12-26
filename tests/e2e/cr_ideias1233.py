# As ideias novas de 26/12/2026 no CronologIA (o dono: "começa por todas do resolvia"; a RE-N03 e a RE-N04 valem aqui também),
# no celular (390 e 320 px) e no computador: a data escrita no nome, no Evento, na Tarefa e na Conta (1.233.0).
import json, os, shutil, subprocess, time, urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
REPO = os.environ.get("E2E_CRONOLOGIA", "")
SP = os.environ["E2E_TMP"]
TZ = "America/Sao_Paulo"
n_ok, failed = 0, []
def check(c, label):
    global n_ok
    label = label.replace("\n", " ")
    print(("PASS " if c else "FAIL ") + label, flush=True)
    if c: n_ok += 1
    else: failed.append(label)
data = f"{SP}/crid33-data"; shutil.rmtree(data, ignore_errors=True)
os.makedirs(f"{data}/media"); os.makedirs(f"{data}/share/resolvia"); os.makedirs(f"{SP}/shots", exist_ok=True)
json.dump({"app": "ResolvIA", "versao": "2.186.0", "gravado_em": datetime.now(ZoneInfo("UTC")).isoformat(), "prazos": True, "sem_prazo": [], "pontos": {}, "repete": {}}, open(f"{data}/share/resolvia/integracao.json", "w"))
procs = [subprocess.Popen(["node", f"{REPO}/dev/fake-ha.mjs"], env=dict(os.environ, TZ=TZ, FAKE_MEDIA_DIR=f"{data}/media"), stdout=open(f"{data}/fake.log", "w"), stderr=subprocess.STDOUT)]
time.sleep(0.6)
aenv = dict(os.environ, TZ=TZ, CRONOLOGIA_DEV="1", CRONOLOGIA_DEV_INTEGRATIONS="1", HA_WS_URL="ws://127.0.0.1:8123/api/websocket", HA_REST_URL="http://127.0.0.1:8123/api", HA_TOKEN="dev", DATA_DIR=data, MEDIA_DIR=f"{data}/media", SHARE_DIR=f"{data}/share")
procs.append(subprocess.Popen(["node", f"{REPO}/cronologia/rootfs/app/server.js"], env=aenv, stdout=open(f"{data}/app.log", "w"), stderr=subprocess.STDOUT))
time.sleep(1.2)
day = lambda n: (datetime.now(ZoneInfo(TZ)) + timedelta(days=n)).strftime("%Y-%m-%d")
todos = lambda e="todo.casa": json.loads(urllib.request.urlopen(f"http://127.0.0.1:8123/dev/todo?entity_id={e}").read())
# o fundo do campo e o campo: a mesma letra, a mesma largura e as mesmas linhas, senão a marca sai do lugar
MARCA = """(el) => { const t = el.shadowRoot.querySelector('.com-marca textarea'), f = el.shadowRoot.querySelector('.marca-fundo'), a = getComputedStyle(t), b = getComputedStyle(f), r = t.getBoundingClientRect(), q = f.getBoundingClientRect();
  const dif = [...a].filter((k) => /^(font|letter|word|line|text-(rendering|transform|indent|align)|padding|border-.*-width|tab|overflow-wrap|hyphens|white-space)/.test(k) && a.getPropertyValue(k) !== b.getPropertyValue(k)).map((k) => `${k}: ${a.getPropertyValue(k)} | ${b.getPropertyValue(k)}`);
  return {dif, caixa: [r.left - q.left, r.top - q.top, r.width - q.width, r.height - q.height].map(Math.round), dentro: t.clientWidth - f.clientWidth, linhas: t.scrollHeight - f.scrollHeight, rolou: t.scrollTop - f.scrollTop}; }"""
CERTA = {"dif": [], "caixa": [0, 0, 0, 0], "dentro": 0, "linhas": 0, "rolou": 0}


def tela(b, w, h, tema):
    fone = w < 700
    tag = f"{w} px"
    ctx = b.new_context(viewport={"width": w, "height": h}, color_scheme=tema, has_touch=fone, is_mobile=fone, device_scale_factor=2 if fone else 1, timezone_id=TZ, locale="pt-BR")
    ctx.set_default_timeout(8000)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    a = pg.locator("cronologia-app")
    sheet = a.locator(".sheet")
    foto = lambda nome: pg.screenshot(path=f"{SP}/shots/crid33-{nome}-{w}.png")
    form = lambda k: a.evaluate("(el, k) => el._form && el._form[k]", k)
    fecha = lambda: (a.evaluate("(el) => el._closeSheet()"), pg.wait_for_timeout(400))
    pg.goto("http://127.0.0.1:8099/")
    pg.wait_for_timeout(1500)

    # ---- Evento
    a.evaluate("(el) => el._openForm()"); pg.wait_for_timeout(500)
    campo = sheet.locator("textarea.ev-title-input")
    acao = sheet.locator(".marca-acao")
    campo.click()
    pg.keyboard.type(f"Dentista {w}")
    check(acao.count() == 0, f"{tag}: sem data no nome, nada muda")
    pg.keyboard.type(" amanhã às 15h"); pg.wait_for_timeout(250)
    diz = " ".join(acao.inner_text().split())
    check(diz == "Começa: amanhã, 15:00", f"{tag}: embaixo do nome, quando começa ({diz})")
    check(sheet.locator(".marca-fundo mark").inner_text() == "amanhã às 15h", f"{tag}: o trecho pintado no próprio campo")
    x = a.evaluate(MARCA)
    check(x == CERTA, f"{tag}: a marca no lugar do texto ({x})")
    r = acao.evaluate("(b) => { const r = b.getBoundingClientRect(), t = b.previousElementSibling.getBoundingClientRect(); return [Math.round(r.height), Math.round(r.left - t.left), Math.round(r.right - t.right), Math.round(r.top - t.bottom)]; }")
    check(r == [50, 0, 0, 8], f"{tag}: o botão na largura do campo, 8 px abaixo ({r})")
    check([form("date"), form("start"), form("end")] == [day(1), "15:00", "16:00"], f"{tag}: o dia e a hora na janela")
    foto("evento")
    campo.fill(f"Dentista {w} da Ana e do Beto para perguntar do aparelho, da limpeza, do raio x e do horário de janeiro " * 5 + "amanhã às 15h"); pg.wait_for_timeout(250)
    campo.evaluate("(t) => { t.scrollTop = t.scrollHeight; }"); pg.wait_for_timeout(200)
    x = a.evaluate(MARCA)
    check(x["dif"] == [] and x["caixa"] == [0, 0, 0, 0] and x["dentro"] == 0 and abs(x["linhas"]) <= 1 and abs(x["rolou"]) <= 1, f"{tag}: comprido, a marca acompanha ({x})")
    campo.fill(f"Dentista {w} amanhã às 15h"); pg.wait_for_timeout(150)
    sheet.locator(".sheet-actions .btn.outline.outro").click(); pg.wait_for_timeout(900)
    check(sheet.count() == 1 and campo.input_value() == "" and form("date") == day(0), f"{tag}: Adicionar e abrir outro volta ao dia de antes ({form('date')})")
    fecha()
    log = open(f"{data}/fake.log").read()
    check(f"Dentista {w}" in log and f"Dentista {w} amanhã" not in log, f"{tag}: o evento salvo sem a data no nome")

    # ---- Tarefa
    a.evaluate("(el) => el._openTodoForm()"); pg.wait_for_timeout(500)
    a.evaluate("(el) => el._setForm({ list: 'todo.casa' })")
    campo.fill(f"Levar o carro {w} depois de amanhã às 10h"); pg.wait_for_timeout(200)
    check(acao.count() == 1 and " ".join(acao.inner_text().split()).endswith(", 10:00"), f"{tag}: na tarefa, o prazo com a hora")
    x = a.evaluate(MARCA)
    check(x == CERTA, f"{tag}: na tarefa, a marca no lugar do texto ({x})")
    foto("tarefa")
    sheet.locator(".sheet-actions .btn.primary").click(); pg.wait_for_timeout(900)
    i = next((t for t in todos() if t["summary"] == f"Levar o carro {w}"), None)
    check(i and str(i.get("due"))[:10] == day(2), f"{tag}: a tarefa salva com o prazo e sem a data no nome ({i})")

    # ---- Conta: desfazer, e a troca do Tipo leva o nome
    a.evaluate("(el) => el._openKindForm({ kind: 'conta' })"); pg.wait_for_timeout(500)
    campo.fill(f"Internet {w} amanhã"); pg.wait_for_timeout(200)
    check(" ".join(acao.inner_text().split()) == "Vence: amanhã" and form("date") == day(1), f"{tag}: na conta, o vencimento")
    foto("conta")
    sheet.locator(".model", has_text="Evento").click(); pg.wait_for_timeout(500)
    check(" ".join(acao.inner_text().split()) == "Começa: amanhã" and form("date") == day(1), f"{tag}: trocado o Tipo, a data do nome continua")
    acao.click(); pg.wait_for_timeout(200)
    check(acao.count() == 0 and form("date") == day(0) and campo.input_value().endswith("amanhã"), f"{tag}: um toque desfaz")
    fecha()
    check(not errs, f"{tag}: nenhum erro na página ({errs})")
    ctx.close()


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for t in ((390, 844, "light"), (320, 640, "dark"), (1280, 860, "light")):
            tela(b, *t)
        b.close()
finally:
    for x in procs:
        x.terminate()
print(f"{n_ok} ok, {len(failed)} com falha")
raise SystemExit(1 if failed else 0)
