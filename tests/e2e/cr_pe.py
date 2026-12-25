# CronologIA 1.229.0 (o dono: "Levar aos 7", o Salvar sempre à vista): o pé de cada janela da prévia (tests/pe.py), em 390, 320 e 1280 px.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pe import Pe
REPO = os.environ["E2E_CRONOLOGIA"].replace("\\", "/")
abre = lambda js: f"async () => {{ const el = document.querySelector('cronologia-app'); if (el._sheet) await el._closeSheet(true); {js}; await el.updateComplete; }}"
novo = lambda kind: abre(f"el._openKindForm({{ kind: '{kind}' }})")
# a ficha de uma coisa do índice (a primeira daquele tipo)
ficha = lambda onde: abre(f"el._openIndexItem(el._ix().{onde}.find((x) => x.uid))")
JANELAS = [("Novo compromisso", abre("el._openForm({})")), ("Nova rotina", novo("rotina")), ("Novo remédio", novo("remedio")), ("Nova conta", novo("conta")),
           ("Nova manutenção", novo("manutencao")), ("Nova tarefa", abre("el._openTodoForm()")), ("Ficha da rotina", ficha("routines")), ("Ficha do remédio", ficha("meds")),
           ("Ficha da manutenção", ficha("maint")), ("Dias fora", abre("el._openFora()")), ("Exportar", abre("el._openExport()")), ("Calendário", abre("el._openCalSheet(el._cals()[0])")),
           ("Nova pessoa", abre("el._openPessoa()")), ("Novo voo", abre("el._openVooForm()")), ("Prêmio", abre("el._openPrize('week')")), ("Demérito", abre("el._openDemeritForm()")),
           ("Manutenção da casa", abre("el._openSheet('maint')")), ("Falar", abre("el._openImport('voice')")), ("Adicionar com IA", abre("el._openImport('text')")),
           # 1.230.0: o Voltar à ordem de sempre, no pé da Ordem dos cartões
           ("Ordem do Agora", abre("el._openSheet('nowcards')")), ("Ordem dos Gráficos", abre("el._openSheet('graficos')")), ("Ordem do Relatório", abre("el._openSheet('relatorio')")),
           # 1.231.0: o apagado de um calendário que não existe mais, e o Tirar do Google
           ("Trazer de volta", abre("el._openSheet('apagados', { list: [], escolhe: { id: 'x', tipo: 'manutencao', summary: 'Podar a cerca viva', calendario: 'Chácara' }, cal: el._defaultCal() })")),
           ("Tirar do Google", abre("el._confirmCopias()"))]
regua = Pe(f"file:///{REPO.lstrip('/')}/preview/cronologia-preview.html", JANELAS, pe=":scope > .sheet-actions", pronto="cronologia-app .page-title")
erros = regua.medir()
rolam = sorted({n for (n, w), r in regua.vistos.items() if r.get("alto", 0) > 60})
for e in erros: print("FAIL " + e)
if len(rolam) < 5: erros.append("poucas"); print(f"FAIL poucas janelas compridas para medir ({rolam})")
print(f"{len(erros)} FAILED" if erros else f"{len(JANELAS) * 3} checks passed ({len(rolam)} janelas rolam)")
sys.exit(1 if erros else 0)
