# A régua da família (tests/regua.py) no CronologIA: cada tela da prévia com nomes de 60 letras, em 320, 390 e 1280 px, nos dois temas.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from regua import Regua
REPO = os.environ["E2E_CRONOLOGIA"].replace("\\", "/")
vai = lambda p: f"() => {{ const el = document.querySelector('cronologia-app'); if (el._sheet) el._closeSheet(true); el._go('{p}'); }}"
abre = lambda js: f"() => {{ const el = document.querySelector('cronologia-app'); if (el._sheet) el._closeSheet(true); {js} }}"
modo = lambda m: lambda pg: (pg.evaluate(vai("/calendario")), pg.wait_for_timeout(200), pg.evaluate(f"() => document.querySelector('cronologia-app')._setMode('{m}')"))
TELAS = [("Agora", vai("")), ("Calendário, mês", modo("mes")), ("Calendário, semana", modo("semana")), ("Calendário, dia", modo("dia")), ("Calendário, lista", modo("lista")), ("Rotinas", vai("/rotinas")), ("Recompensas", vai("/recompensas")),
         ("Mais", vai("/mais")), ("Calendários", vai("/mais/calendarios")), ("Avisos", vai("/mais/avisos")), ("Gráficos", vai("/graficos")), ("Relatório", vai("/relatorio")),
         ("Integrações", vai("/config")), ("Opções", vai("/config/opcoes")), ("Aparência", vai("/config/aparencia")), ("Dados", vai("/config/dados")), ("Sobre", vai("/mais/sobre")),
         ("Adicionar", abre("el._openForm({});")), ("Conversa", abre("el._openChat();"))]
erros = Regua(f"file:///{REPO.lstrip('/')}/preview/cronologia-preview.html", TELAS, pronto="cronologia-app .page-title", fora=["Ana", "Beto", "Casa", "Aurora", "Davi"], aceitos=[
    (r"^toque: .*uso-bar", "as 7 barras do Uso da IA dividem a largura do celular de 320 px"),
    (r"^toque: .*(\.cell|ws-day)", "os 7 dias da semana dividem a largura do celular"),
    (r"^toque: .*(tg-ev|tg-ad|tg-any)", "na grade da semana, a caixa tem o tamanho da hora; o mesmo compromisso está na Lista"),
    (r"^(cortado|encostado): .*(tg-ev|tg-ad)", "na grade da semana, o toque na caixa abre o compromisso com o nome inteiro"),
], erro=False).medir()
for e in erros: print("FAIL " + e)
print(f"{len(erros)} FAILED" if erros else "1 checks passed")
sys.exit(1 if erros else 0)
