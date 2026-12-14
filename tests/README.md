# Testes do CronologIA

Quatro camadas, todas rodando a cada push no GitHub (aba Actions):

| Camada | Onde | Como rodar | O que confere |
|---|---|---|---|
| Unitários | `tests/*.test.mjs` | `npm run test:unit` | cada parte do servidor (`cronologia/rootfs/app/lib`) e as partes puras da tela, sem Home Assistant |
| Telas montadas | `tests/ui/*.test.mjs` | `npm run test:ui` | o que uma tela mostra em cada estado, com os mixins da tela montados num app de mentira (`hostOf`): o que cada botão faz, o que é salvo e o que é dito quando algo falha |
| Integração | `tests/integration/*.test.mjs` | `npm run test:integration` | o servidor de verdade contra o Home Assistant simulado (`dev/fake-ha.mjs`), pelo WebSocket e pelo HTTP: eventos (repetições com só este, este e os próximos e toda a série) e os modelos (remédio, conta, rotina, manutenção), Feito, Pular e Desfazer, avisos no celular (quem cuida, Adiar, Tomei), placar, fechamento e Extrato, cômodos e equipamentos, Levar e Trazer do ResolvIA, GerencIA, os trechos do MemorIA (um MemorIA de mentira), Falar, Ler com IA, exportar e importar, o que cada calendário permite (Google, CalDAV, Outlook só leitura), Home Assistant antigo, sem calendários ou com falhas |
| Visuais | `tests/e2e/*.py` | `tests/e2e/run.sh` | as telas no Chromium (Playwright): clica, digita, confere o que aparece e grava capturas de tela |

O Home Assistant simulado tem variações pelas variáveis `FAKE_*` (lista no começo de `dev/fake-ha.mjs`). Os visuais mais novos usam `tests/e2e/stack_lib.py` e as portas de `E2E_HA_PORT` e `E2E_APP_PORT` (8123 e 8099 se não vierem), para rodar ao lado de outra execução.

`tests/run.sh` (ou `npm test`) roda as três primeiras (só Node 22, sem instalar nada; cerca de um minuto); `tests/run.sh unit`, `ui`, `integration` ou `coverage` roda uma parte. Os visuais precisam de `python3` e `pip install playwright && playwright install chromium`, e dos outros apps da família ao lado deste repositório (`../resolvia-ha`, `../inventario-ha`, `../gerencia-ha`) ou nas variáveis `E2E_*`; um teste que precisa de um app que não está lá é pulado. As capturas ficam em `$E2E_TMP/shots`: sem `E2E_TMP`, numa pasta nova (`mktemp -d`) que sai quando tudo passa e fica, com o caminho no fim da saída, quando algo falha. Os testes não deixam nada na pasta temporária do sistema: as pastas deles saem no fim, também com falha (o `tmpDir` do `tests/helpers.mjs`).

Um clique ou uma leitura que não acha o que procura desiste em 8 s (o `set_default_timeout(8000)` de cada página ou contexto; o padrão do Playwright é 30 s); um download espera até 30 s, com o motivo ao lado. No GitHub, os visuais rodam em 4 máquinas ao mesmo tempo: `E2E_PARTE=k E2E_PARTES=n tests/e2e/run.sh` roda um script a cada n, a partir do k-ésimo.

`npm run test:coverage` (ou `tests/run.sh coverage`) mostra quanto do código os testes percorrem (unitários, telas montadas e integração) e falha abaixo de 95% das linhas; cada arquivo fica acima de 95% (a última coluna mostra as linhas que faltam). Janelas feitas à mão no `document` (a do horário e a da data) são testadas com o `tests/_dom.mjs`, um `document` de mentira.

## Peças que ajudam

- `tests/_lit.mjs`: deixa testar no Node os mixins da tela (Lit) sem navegador. Importe antes do módulo da tela; `text(view)` lê o que a pessoa veria, `click(view, "rótulo")` e `fire(view, rótulo, "change", ev)` rodam o que o botão faz, e `hostOf(Mixin)` dá um app de mentira (toasts, janelas, preferências salvas) com `fakeApi({método: resposta})` no lugar de `this.api`.
- `tests/_pagina.mjs` (igual no ResolvIA e na MemorIA): uma página de mentira com seletores CSS, Shadow DOM, foco e eventos que sobem, para os arquivos iguais da tela (`teclas.js`, `dobrartudo.js`, `abanova.js`, `campovalor.js`, `teclado.js`, `guarda.js`, `busca.js`): `novaPagina()` antes do `import` do arquivo (nunca pelo `vm`, que a cobertura não conta, nem um `?n=` no import, que a cobertura conta como outro arquivo), `p.html(…)`, `p.tecla("Tab")`, `p.quadros()`; `desenhar`, `textoDe` e `botoesDe` leem um modelo do Lit sem o navegador. Os testes desses arquivos são iguais nos três apps.
- `tests/e2e/pick_lib.py`: os horários e as datas são a janela do app (`frontend/src/whenpick.js`), não o `<input type=time|date>`: `await pick_time(campo, "10:30")` toca no campo, na hora e nos minutos (de 5 em 5); `await pick_date(campo, "2026-12-09")` vai até o mês e toca no dia; `value(campo)` lê o `data-value`; `field_of(janela, "Começa")` acha o campo pelo nome.
- `tests/e2e/mais_lib.py`: `await open_more(a, "Dados")` abre, de qualquer tela, uma linha do menu Mais (Calendários, Rotinas, Recompensas, Avisos, Férias) ou uma aba de Mais › Configurações (Integrações, Dados, Aparência, Opções), como a pessoa faria.
