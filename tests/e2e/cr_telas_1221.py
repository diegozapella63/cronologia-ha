# CronologIA 1.221.0: the screens, measured in the browser (320, 390, 1000 and 1280 px): the title and the count of a card never one over the other (CR-T04), the name with room beside the buttons of who did it (CR-T05), the buttons of the Voos inside the card (CR-T06), the finds of the Procurar of the Tela cheia inside the screen (CR-T07), the flight in a short line (CR-T09), one line for each person in Familia (CR-T10, CR-T11), the names in the hours of the Calendario in whole lines (CR-T18), the top of Agora on the computer with no holes: the Procurar across, the folhinha and the Resumo side by side and the first card under the folhinha (CR-T21, FA-V07), the letters of the calendar, the done lines and the score with 4.5 of contrast (CR-T22), the small buttons (the circle of done, who did it, the Abrir tudo of a window) with 44 px for the finger and none taking the tap of another (CR-T23), the lines of the left column of the Tela cheia whole, also with two at the same time (CR-T17) and inside the CorrerIA (CO-T22).
import os, sys, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stack_lib import Stack, URL, SP, check, wait_for, summary
from playwright.async_api import async_playwright

today = datetime.date.today()
D = lambda n: (today + datetime.timedelta(days=n)).isoformat()
agora = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
ANA = "Aurora"
st = Stack("crt21", data={
    "app": {"score": {"enabled": True, "participants": ["Davi", ANA], "period": "semana", "notify": False}, "who_pick": True,
            "people": {"Mimi": {"pet": True, "care": ANA}, "Thor": {}, "Valentina Exemplo": {"perfil": "crianca"}},
            "demerits": [{"id": "toalha01", "title": "Toalha molhada em cima da cama", "points": 5}, {"id": "luz00001", "title": "Luz do corredor acesa a noite toda", "points": 10}]},
    "score": {"entries": [{"key": f"extra|t{i}", "at": agora, "who": w, "points": p, "title": t, "kind": "extra"} for i, (w, p, t) in enumerate([("Davi", 20, "Lavou o carro"), (ANA, 30, "Faxina da sala"), ("Davi", 5, "Levou o lixo")])]}})
st.create("calendar.casa", {"summary": "Guardar os brinquedos da sala e do quarto", "dtstart": D(-3), "dtend": D(-2), "rrule": "FREQ=DAILY", "description": "#rotina\nPontos: 10"})
st.create("calendar.casa", {"summary": "Trocar o filtro do ar-condicionado da sala", "dtstart": D(-2), "dtend": D(-1), "description": f"#manutenção\nA cada: 6 meses\nAvisar: 7 dias antes\nFeito em: {(today - datetime.timedelta(days=190)).strftime('%d/%m/%Y')}"})

for nome, de, ate in (("Reuniao do condominio", "09:00", "10:00"), ("Chamada com o contador", "09:00", "10:00"), ("Aula de natacao", "09:00", "10:30"), ("Consulta com o cardiologista do Beto", "13:00", "14:00"), ("Almoco com a equipe do projeto novo", "14:30", "16:00"), ("Ligar para o banco", "17:00", "17:45")):
    st.create("calendar.casa", {"summary": nome, "dtstart": f"{D(1)}T{de}:00-03:00", "dtend": f"{D(1)}T{ate}:00-03:00"})

# in the hours of the Calendario: the names in whole lines, the time under them, all inside the block; how many blocks, how many with the time
BLOCOS = """(e) => { const ruins = [], bs = [...e.renderRoot.querySelectorAll('.tg-ev')]; let horas = 0; for (const b of bs) { const r = b.getBoundingClientRect(), n = b.querySelector('b'), s = b.querySelector('small'), nr = n.getBoundingClientRect(), sr = s && s.getClientRects().length ? s.getBoundingClientRect() : null;
  if (sr) horas++; if (getComputedStyle(n).fontSize === '0px') continue; const l = nr.height / 14.4;
  if (Math.abs(l - Math.round(l)) > 0.06 || nr.bottom > r.bottom + 1 || (sr && (sr.top < nr.bottom - 1 || sr.bottom > r.bottom + 1))) ruins.push([n.textContent.trim(), Math.round(r.width), Math.round(r.height)]); }
  return { blocos: bs.length, horas, ruins }; }"""

# the texts of a title (the letters, not the box) and what comes after it in the head of a card: one over the other?
BATE = """(e) => { const r = e.renderRoot, out = [];
  const cruza = (a, b) => a.right > b.left + 1 && b.right > a.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1;
  const letras = (x) => { const g = document.createRange(); g.selectNodeContents(x); return g.getBoundingClientRect(); };
  for (const h of r.querySelectorAll('.sec-head')) { if (!h.getClientRects().length) continue; const t = h.querySelector('.overline'); if (!t || !t.textContent.trim()) continue;
    const outros = [...h.querySelectorAll('small, .head-anel, .dobrar-tudo:not([hidden])')].filter((x) => x.getClientRects().length);
    const caixas = [t, ...outros].map((x) => [x.textContent.trim().slice(0, 20), letras(x)]);
    for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) if (cruza(caixas[i][1], caixas[j][1])) out.push(caixas[i][0] + ' x ' + caixas[j][0]); }
  return out; }"""
QUANTOS = "(e) => [...e.renderRoot.querySelectorAll('.sec-head')].filter((h) => h.getClientRects().length && h.querySelector('small')).length"
# the width of each name beside the buttons of who did it, and the buttons inside the line
NOMES = """(e) => [...e.renderRoot.querySelectorAll('.qwho')].filter((q) => q.getClientRects().length).map((q) => { const p = q.parentElement, n = p.querySelector('.chore-tx, .ev-main, .dm-tx, .maint-tx');
  const a = n.getBoundingClientRect(), b = q.getBoundingClientRect(), c = p.getBoundingClientRect(); return [n.textContent.trim().slice(0, 24), Math.round(a.width), b.right <= c.right + 1 && b.left >= c.left - 1, b.top >= a.bottom - 2 || b.left >= a.right - 1]; })"""
PASSA = "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
# the left column of the Tela cheia: of each list, how many lines it has, how many are whole and how many are cut
COLUNA = """(e) => { const r = e.renderRoot, col = r.querySelector('.pn-col.pn-time').getBoundingClientRect();
  const linhas = (sel, dentro) => { const c = r.querySelector(sel); if (!c) return null; const b = c.getBoundingClientRect(), l = c.querySelector(dentro).getBoundingClientRect(); const ls = [...c.querySelectorAll('.pn-line')].map((x) => x.getBoundingClientRect());
    return { tem: ls.length, inteiras: ls.filter((x) => x.top >= b.top - 1 && x.bottom <= l.bottom + 2).length, cortadas: ls.filter((x) => x.top < l.bottom - 2 && x.bottom > l.bottom + 2).length }; };
  const ultimo = [...r.querySelector('.pn-col.pn-time').children].filter((x) => x.getClientRects().length).at(-1), pl = r.querySelector('.pn-time > #placar-agora');
  return { agora: linhas('.pn-now', '.pn-now-body'), seguir: linhas('.hero-ev.many', '.tk-list'), depois: linhas('#depois', '.pn-tl'), sobra: Math.round(col.bottom - ultimo.getBoundingClientRect().bottom), baixo: !!pl && pl.hasAttribute('data-apertado'),
    nomes: [...r.querySelectorAll('.pn-now .pn-tx b')].map((x) => x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1), conta: [...r.querySelectorAll('.pn-time .pn-nav small')].filter((x) => x.getClientRects().length).length }; }"""
# the top of Agora on the computer: the Procurar as wide as the cards; the folhinha and the Resumo first, on the same line; in each column, only the 18 px between a card and the next (a hole is more), and the icons of the Resumo under the one of its title
ALTO = """(e) => { const r = e.renderRoot, cx = (x) => { const b = x.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; };
  const g = r.querySelector('.now-grade'), G = cx(g), B = cx(r.querySelector('.now-busca')), cs = [...g.children].map((c) => ({ id: c.id || c.className, ...cx(c) })), s = cs[1], buracos = [];
  const largo = (c) => c.r - c.l > (G.r - G.l) * 0.75;
  for (const x of [G.l, s.l]) { const col = cs.filter((c) => largo(c) || c.l === x).sort((a, b) => a.t - b.t); col.forEach((c, i) => { const v = i ? c.t - col[i - 1].b : c.t - G.t + 18; if (v < 17 || v > 21) buracos.push([i ? col[i - 1].id : 'alto', c.id, v]); }); }
  const ic = (q) => Math.round(r.querySelector(q).getBoundingClientRect().left);
  return { busca: [B.l - G.l, G.r - B.r, G.t - B.b], dois: [cs[0].id, s.id, cs[0].t - s.t], embaixo: cs.filter((c) => c.l === G.l).sort((a, b) => a.t - b.t)[1].id, buracos, icones: ic('.home-resumo .fact-row .sec-ic') - ic('.home-resumo > .sec-head .sec-ic'), cartoes: cs.length }; }"""
# the letters with less than 4.5 of contrast (the color, the opacity of all around and what is behind), of the ones that the review found; a day all done and a done line, put in by hand
CLAROS = """(e) => { const r = e.renderRoot, cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), ruins = new Map(); let n = 0;
  r.querySelectorAll('.sm-day.left, .cell.left').forEach((x, i) => { if (i % 2) { x.classList.remove('left'); x.classList.add('all-done'); } }); r.querySelectorAll('.ev-row').forEach((x, i) => { if (i % 3 === 0) x.classList.add('done'); });
  const cor = (s) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const mistura = (a, b, k) => [0, 1, 2].map((i) => a[i] * k + b[i] * (1 - k)), luz = (c) => { const f = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  for (const x of r.querySelectorAll('.sm-wd, .sm-day .num, .cell .num, .cell .dots b, .ev-row b, .ev-row small, .ev-title, .ev-sub, .ev-cal, .pts-inline, .duel-x, .pts, .due-tag, .dose-time, .pn-line b, .pn-line small, .pn-t')) {
    if (!x.getClientRects().length || !x.textContent.trim()) continue; const pais = []; for (let p = x; p; p = p.parentElement || p.getRootNode().host) pais.unshift(p);
    let fundo = [255, 255, 255]; const veus = []; for (const p of pais) { const c = getComputedStyle(p); if (+c.opacity < 1) veus.unshift([fundo, +c.opacity]); const b = cor(c.backgroundColor); if (b[3]) fundo = mistura(b, fundo, b[3]); }
    const t = cor(getComputedStyle(x).color); let letra = mistura(t, fundo, t[3]); for (const [f, k] of veus) { letra = mistura(letra, f, k); fundo = mistura(fundo, f, k); }
    const a = luz(letra), b = luz(fundo), q = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); n++; if (q < 4.45) ruins.set((x.className || x.tagName) + ' < ' + x.parentElement.className, Math.round(q * 100) / 100); }
  return { n, ruins: [...ruins] }; }"""
# the small buttons: 21 px from the middle of each one, on the four sides, is still it (the Abrir tudo of a window: 14 px on the left and 8 on the right of the icon, its box ends 44 px after); and the edges of the others in the line are still theirs
TOQUE = """async (e, onde) => { const r = e.renderRoot, em = (x, y) => r.elementFromPoint(x, y), ruins = [], roubados = []; let n = 0;
  const visivel = (x) => x.getClientRects().length && !x.disabled && getComputedStyle(x).visibility === 'visible';
  for (const x of [...r.querySelectorAll(onde)].filter(visivel)) { x.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); n++; const b = x.getBoundingClientRect(), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    const f = (x.matches('.dt-cab') ? [[b.right - 43, cy], [b.right - 1, cy], [cx, cy - 21], [cx, cy + 21]] : [[cx - 21, cy], [cx + 21, cy], [cx, cy - 21], [cx, cy + 21]]).map(([a, c]) => { const d = em(a, c); return !!d && (d === x || x.contains(d)); });
    if (f.includes(false)) ruins.push([x.className, (x.getAttribute('aria-label') || '').slice(0, 30), f.map(Number).join('')]);
    const linha = x.closest('.chore, .ev-line, .dm-top, .maint, .pn-line, .dose, .bill, .ext-row, .hist-row, .sheet-head, .ev-head'); if (!linha) continue;
    for (const o of linha.querySelectorAll('button')) { if (o === x || !visivel(o)) continue; const c = o.getBoundingClientRect(), mx = (c.left + c.right) / 2, my = (c.top + c.bottom) / 2; if ([[c.left + 2, my], [c.right - 2, my], [mx, c.top + 2], [mx, c.bottom - 2]].some(([a, d]) => { const q = em(a, d); return q && (q === x || x.contains(q)); })) roubados.push([x.className, o.className]); } }
  return { n, ruins: ruins.slice(0, 6), roubados: roubados.slice(0, 6) }; }"""
PEQUENOS = "button.chk, .qw-btn, .dose-done, .hist-gift, .ext-row .icon-btn.mini"
VOOS = """(e, [hoje, depois]) => { e._loadVoos = async () => {}; e._voos = { tem_chave: true, cota: { usadas: 134, limite: 1000, restam: 866 }, voos: [
  { id: 'v1', codigo: 'XX3045', data: hoje, nota: 'Ida da Ana', status: { origem: 'AAA', destino: 'BBB', partida_prev: hoje + ' 14:30', partida_est: hoje + ' 15:05', terminal_partida: '2', portao_partida: '14', situacao_txt: 'Programado', atraso_min: 35 } },
  { id: 'v2', codigo: 'XX4100', data: depois, nota: '', status: null }] }; e.requestUpdate(); return e.updateComplete.then(() => true); }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for w in (320, 390, 1000, 1280):
            ctx = await b.new_context(viewport={"width": w, "height": 900}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme="light" if w in (390, 1280) else "dark", has_touch=w < 700)
            ctx.set_default_timeout(8000)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(1500)
            a = pg.locator("cronologia-app"); sheet = a.locator(".sheet")
            async def vai(rota, espera=700):
                await a.evaluate("(e, r) => { e._go(r); }", rota); await pg.wait_for_timeout(espera)
            async def cabe(tela):
                check(await pg.evaluate(PASSA) <= 0, f"{w}px {tela}: nothing passes the width of the screen")
            # CR-T04, CR-T05
            for rota, tela in (("/recompensas", "Recompensas"), ("", "Agora")):
                await vai(rota)
                bate = await a.evaluate(BATE); n = await a.evaluate(QUANTOS)
                check(n > 0 and not bate, f"{w}px {tela}: the title and the count of the {n} cards, none over the other ({bate})")
                nomes = await a.evaluate(NOMES); ruins = [x for x in nomes if x[1] < 140 or not x[2] or not x[3]]
                check(len(nomes) > 0 and not ruins, f"{w}px {tela}: the {len(nomes)} names beside the buttons of who did it have 140 px ({ruins})")
                await cabe(tela)
                await pg.screenshot(path=f"{SP}/shots/crt21-{w}-{tela}.png", full_page=True)
                claros = await a.evaluate(CLAROS)
                check(claros["n"] > 5 and not claros["ruins"], f"{w}px {tela}: the letters with 4.5 of contrast ({claros})")
                dedo = await a.evaluate(TOQUE, PEQUENOS)  # CR-T23
                check(dedo["n"] > 5 and not dedo["ruins"] and not dedo["roubados"], f"{w}px {tela}: the {dedo['n']} small buttons with 44 px for the finger, none over another ({dedo})")
            # CR-T21, FA-V07 (we are in Agora)
            for ordem in (None, ["away", "search", "home", "todos", "day", "gavisos", "meds", "memoria", "bills", "now"]) if w >= 1000 else ():
                if ordem:
                    await a.evaluate("(e, o) => { e._nowOrder = () => o; e.requestUpdate(); }", ordem); await pg.wait_for_timeout(500)
                alto = await a.evaluate(ALTO)
                check(alto["busca"] == [0, 0, 18] and alto["dois"] == ["folhinha now-hero", "agora-resumo", 0] and alto["cartoes"] >= 5 and not alto["buracos"] and alto["icones"] == 0 and alto["embaixo"] == ("panel agenda dobra" if ordem else "remedios-hoje"),
                      f"{w}px Agora{', the Rotina first' if ordem else ''}: the Procurar across, the folhinha and the Resumo on one line, the first card under the folhinha and no holes ({alto})")
            # CR-T18
            await vai("/calendario")
            for modo in ("semana", "3dias", "dia"):
                await a.evaluate("(e, [m, d]) => { e._setMode(m); e._cursor = new Date(d + 'T00:00:00'); }", [modo, D(1)]); await pg.wait_for_timeout(500)
                bl = await a.evaluate(BLOCOS)
                check(bl["blocos"] >= 6 and not bl["ruins"] and (bl["horas"] >= 4 if modo == "dia" else bl["horas"] == 0 if modo == "semana" and w < 700 else True), f"{w}px Calendário, {modo}: the names in whole lines, the time under them, only the name where it is narrow ({bl})")
                await cabe(f"Calendário, {modo}")
            for modo in ("mes", "lista"):  # CR-T22
                await a.evaluate("(e, m) => { e._setMode(m); e._cursor = new Date(); }", modo); await pg.wait_for_timeout(600)
                claros = await a.evaluate(CLAROS)
                check(claros["n"] > 40 and not claros["ruins"], f"{w}px Calendário, {modo}: the letters with 4.5 of contrast, also in a day all done and in a done line ({claros})")
                await pg.screenshot(path=f"{SP}/shots/crt21-{w}-{modo}.png")
            await a.evaluate("(e) => { e._setMode('mes'); e._cursor = new Date(); }")
            # CR-T23: the Abrir tudo of a window, only the icon on a phone
            if w < 700:
                await a.evaluate("(e) => { e._openForm({}); }"); await pg.wait_for_timeout(700)
                dedo = await a.evaluate(TOQUE, ".sheet-head > .dt-cab")
                check(dedo["n"] == 1 and not dedo["ruins"] and not dedo["roubados"], f"{w}px Adicionar: the Abrir tudo with 44 px for the finger, and the X still the X ({dedo})")
                await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
            # CR-T06
            await vai("/config/integracoes"); await a.evaluate(VOOS, [D(0), D(4)]); await pg.wait_for_timeout(300)
            bot = await a.evaluate("""(e) => { const c = e.renderRoot.querySelector('#airlabs').getBoundingClientRect(); return [...e.renderRoot.querySelectorAll('#airlabs .btn')].map((x) => { const r = x.getBoundingClientRect(); return [x.textContent.trim(), Math.round(r.left - c.left), Math.round(c.right - r.right), Math.round(r.height), Math.round(r.width)]; }); }""")
            check([x[0] for x in bot] == ["Salvar e testar", "Testar", "Apagar"] and all(x[1] >= 16 and x[2] >= 16 and x[3] == 50 for x in bot) and bot[1][4] == bot[2][4], f"{w}px: the three buttons of the Voos inside the card, 50 px, the two of the end of one size ({bot})")
            # CR-T09
            await a.evaluate("(e, d) => e._saveAppPrefs({ away: { from: d[0], to: d[1], ferias: true } })", [D(0), D(4)]); await vai("/mais/avisos"); await a.evaluate(VOOS, [D(0), D(4)]); await pg.wait_for_timeout(400)
            voo = await a.evaluate("""(e) => [...e.renderRoot.querySelectorAll('.voo-row')].map((x) => { const r = x.getBoundingClientRect(), t = x.querySelector('.voo-title').getBoundingClientRect(), m = x.querySelector('.voo-meta').getBoundingClientRect(), b = x.querySelector('.voo-acts').getBoundingClientRect(), at = x.querySelector('.aw-voo-atraso'); return { alto: Math.round(r.height), titulo: Math.round(t.height), texto: Math.round(m.width / r.width * 100), dentro: b.right <= r.right + 1, atraso: at ? Math.round(at.getBoundingClientRect().height) : 0 }; })""")
            check(len(voo) == 2 and all(v["titulo"] <= (50 if w < 390 else 30) and v["alto"] <= (140 if w < 390 else 115) and v["dentro"] for v in voo) and voo[0]["atraso"] <= 24 and (w >= 700 or voo[0]["texto"] >= 80), f"{w}px: the flight in a short line, the code in one line and the text under it ({voo})")
            # CR-T10, CR-T11
            linhas = await a.evaluate("""(e) => [...e.renderRoot.querySelectorAll('#pessoas .person-row')].map((x) => { const r = x.getBoundingClientRect(), h = x.querySelector('.hint'); return [x.tagName, x.querySelector('.label').textContent, Math.round(r.height), x.querySelectorAll('select, input, button').length, h.scrollWidth <= h.clientWidth + 1]; })""")
            check(len(linhas) == 5 and all(l[0] == "BUTTON" and 60 <= l[2] <= 112 and l[3] == 0 and l[4] for l in linhas), f"{w}px: Família: one line for each person, no boxes in it ({linhas})")
            await cabe("Família")
            await a.locator("#pessoas .person-row", has_text="Mimi").click(); await pg.wait_for_timeout(500)
            campos = await a.evaluate("(e) => [...e.renderRoot.querySelectorAll('.sheet .flabel')].map((x) => x.textContent.trim())")
            check(campos == ["Tipo", "Perfil", "Avisos no celular", "Cor"], f"{w}px: the window of Mimi, each choice with its title ({campos})")
            altos = await a.evaluate("(e) => [...e.renderRoot.querySelectorAll('.sheet .pick, .sheet .seg button')].map((x) => Math.round(x.getBoundingClientRect().height))")
            check(len(altos) >= 6 and min(altos) >= 50, f"{w}px: and the choices are buttons of 50 px ({altos})")
            await cabe("Editar Mimi")
            await pg.screenshot(path=f"{SP}/shots/crt21-{w}-mimi.png")
            await sheet.locator(".icon-btn[aria-label='Fechar']").first.click(); await pg.wait_for_timeout(400)
            await a.evaluate("(e) => e._saveAppPrefs({ away: null })"); await pg.wait_for_timeout(300)
            await ctx.close()

        # the Tela cheia, with its three columns (from 1100 px on)
        for w, h in ((1180, 820), (1280, 900), (1920, 1080)):
            ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme="dark" if w == 1920 else "light")
            ctx.set_default_timeout(8000)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(1500)
            a = pg.locator("cronologia-app")
            await a.evaluate("(e) => { e._setFull(true); }"); await pg.wait_for_timeout(1200)
            # CR-T07
            await a.locator("#pn-busca-q").fill("li"); await pg.wait_for_timeout(700)
            caixa = await a.evaluate("(e) => { const l = e.renderRoot.querySelector('#pn-achados'); if (!l) return null; const r = l.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), innerWidth]; }")
            check(caixa and caixa[0] >= 0 and caixa[1] <= caixa[2], f"{w}px: the finds of the Tela cheia inside the screen ({caixa})")
            await pg.screenshot(path=f"{SP}/shots/crt21-{w}-achados.png")
            await ctx.close()

        # CR-T17, CO-T22: at 10:30 (the clock of the page; no doses, whose times follow the clock of the computer), two at the same time, one at 11:00 and four after it
        for uid in {e["uid"] for e in st.events("calendar.remedios", f"{D(-1)}T00:00:00-03:00", f"{D(8)}T00:00:00-03:00")}:
            st._ws({"type": "calendar/event/delete", "entity_id": "calendar.remedios", "uid": uid})
        for nome, de, ate in (("Reuniao da escola da Ana com a professora", "09:30", "11:30"), ("Entrega do sofa novo", "09:00", "12:00"), ("Pilates da Ana", "11:00", "12:00"), ("Dentista do Beto", "14:00", "15:00"), ("Aula de violao", "15:00", "16:00"), ("Mercado", "16:00", "17:00"), ("Jantar na casa da avo", "19:00", "21:00")):
            st.create("calendar.casa", {"summary": nome, "dtstart": f"{D(0)}T{de}:00-03:00", "dtend": f"{D(0)}T{ate}:00-03:00"})
        TEMPO = "{titulo: 'Tempo', n: 1, de: 3, linhas: [{nome: 'Agora', valor: 'Chuva · 20 °C', destaque: true}], tempo: {un: '°C', agora: {cond: 'rainy', texto: 'Chuva', temp: 20}, dias: [{curto: 'Hoje', cond: 'rainy', texto: 'Chuva', max: 20, min: 18, chuva: 65}, {curto: 'Dom', cond: 'sunny', texto: 'Sol', max: 24, min: 21, chuva: 15}]}}"
        for w, h, tres in ((390, 844, 0), (1180, 820, 2), (1280, 900, 3), (1920, 1080, 3)):
            for dentro in (True,) if w < 1100 else (False, True):  # on a phone, only inside the CorrerIA, one card under the other
                ctx = await b.new_context(viewport={"width": w, "height": h}, timezone_id="America/Sao_Paulo", locale="pt-BR", color_scheme="dark" if w == 1920 else "light")
                ctx.set_default_timeout(8000)
                pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.clock.install(time=datetime.datetime.fromisoformat(f"{D(0)}T10:30:00-03:00"))
                await pg.goto(URL + ("?painel=1&conversa=1" if dentro else "")); await pg.wait_for_timeout(1500)
                a = pg.locator("cronologia-app")
                if dentro:
                    await pg.evaluate("postMessage({blocos: {esq_cima: {fixo: 'aseguir', titulo: 'A seguir'}, esq_meio: {fixo: 'depois', titulo: 'Depois'}, esq_baixo: " + TEMPO + ", meio_cima: {fixo: 'tarefasdia', titulo: 'Tarefas do dia'}, dir_cima: {fixo: 'folha', titulo: 'Anotações'}}, conversa: {aberta: true, novidade: true, novas: 3}}, location.origin)")
                else:
                    await a.evaluate("(e) => { e._setFull(true); }")
                await pg.wait_for_timeout(1200)
                c = await a.evaluate(COLUNA); onde = f"{w}px{', inside the CorrerIA' if dentro else ''}"
                so = 1 if dentro and w == 1180 else 2  # with the Tempo of the CorrerIA, a low screen has room for one (the other scrolls, and the title says there are two)
                conta2 = await a.locator(".pn-now-head small").inner_text()
                check(c["agora"] and c["agora"]["tem"] == 2 and c["agora"]["inteiras"] >= so and c["agora"]["cortadas"] == 0 and conta2 == "2" and all(c["nomes"]), f"{onde}: {'the two' if so == 2 else 'the first of the two'} at the same time whole, with the name, and how many they are ({c})")
                check(c["depois"]["cortadas"] == 0 and (not c["seguir"] or c["seguir"]["cortadas"] == 0) and c["sobra"] >= 0, f"{onde}: no line cut in Depois nor in A seguir, and the last card inside the column ({c['depois']}, {c['sobra']})")
                if dentro:
                    num = await a.evaluate("(e) => { const b = e.renderRoot.querySelector('.full-btn.conv .side-badge'), r = b.getBoundingClientRect(); return [b.textContent, Math.round(r.height), r.width >= 22, r.top >= 0 && r.right <= innerWidth]; }")
                    check(num == ["3", 20, True, True] and c["conta"] == (1 if w == 1920 else 0), f"{onde}: the 3 messages not read on the Conversar, and the «1 de 3» only where it fits ({num}, {c['conta']})")
                    if w < 1100:
                        altos = await a.evaluate("(e) => [...e.renderRoot.querySelectorAll('.pn-tl .pn-line')].filter((x) => x.querySelector('.qwho')).map((x) => [Math.round(x.getBoundingClientRect().height), new Set([...x.querySelectorAll('.pn-act .pts, .pn-act .qw-btn')].map((b) => { const r = b.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); })).size])")
                        check(len(altos) > 0 and all(x[0] <= 100 and x[1] == 1 for x in altos) and await pg.evaluate(PASSA) <= 0, f"{onde}: the points and who did it in one line under the name, inside the screen ({altos})")
                else:
                    check(c["depois"]["inteiras"] >= tres, f"{onde}: at least {tres} of the Depois in sight ({c['depois']}, the low placar: {c['baixo']})")
                await pg.screenshot(path=f"{SP}/shots/crt21-{w}-coluna{'-correria' if dentro else ''}.png")
                await ctx.close()
        check(not errs, f"no errors in the page ({errs[:3]})")
        summary()
        await b.close()
try:
    asyncio.run(main())
finally:
    st.stop()
