# Instruções para quem for mexer neste repositório (pessoas ou IAs)

> Leia também o `PADROES.md`: os padrões da família, iguais em todos os apps. Este arquivo diz o que é só deste app e como cada padrão é feito aqui. O que mudou em cada versão (o pedido do dono e os nomes das funções) está no `HISTORICO.md`: procure nele (grep) antes de mexer numa parte; a versão nova entra no fim dele.

CronologIA é um app (add-on) do Home Assistant: agenda da família com modelos (remédio, conta, rotina da casa, manutenção), placar de recompensas e leitura por IA. Faz parte de uma família de apps do mesmo dono, que conversam entre si pelo Home Assistant:

| App | Repositório | O que é |
|---|---|---|
| CronologIA | `diegozapella63/cronologia-ha` (este) | calendário, rotinas, remédios, placar |
| ResolvIA | `diegozapella63/resolvia-ha` | listas de tarefas (to-do do HA), pontos, repetição |
| InventarIA | `diegozapella63/inventario-ha` | inventário da casa: cômodos e itens (equipamentos) |
| GerencIA | `diegozapella63/gerencia-ha` | finanças: contas a pagar |
| MemorIA | `diegozapella63/memoria-ha` | cadernos de anotação: os trechos de cada horário no Agora |
| CorrerIA | `diegozapella63/correria-ha` | o contato no WhatsApp e o servidor MCP da casa (Claude e Gemini): usa as ferramentas daqui |

O Home Assistant instala direto do GitHub (`repository.yaml` + `cronologia/config.yaml`), a partir da branch `main`. Por isso o JavaScript gerado da interface fica no repositório: o que está em `main` é o que os usuários recebem.
- **Anexos** (1.193.0) só em conta, manutenção e remédio (`ROTULOS` do `lib/arquivos.js` e do `frontend/src/anexos-ui.js`): `/data/anexos/<hash de 16 do cal|uid>/<id>.<ext>` (nada do nome no caminho) e o `indice.json`; o tipo pelos bytes (PDF, JPG, PNG, WebP), 15 MB, 6 por item (no remédio, somando os outros horários: `chavesDoItem`). **Ler com a IA** só sugere (nada marcado; o **Usar** abre o Editar) e nunca põe o texto do arquivo nas observações; o `PRIVACIDADE` e o `semNumeros` do `lib/ai.js` tiram série, IMEI e números longos. **Mandar ao Gemini Notebook** só com `share/correria/notebook/estado.json` `conectado: true`; receita e bula só com `app.notebook_receitas`. A série apagada pelo app leva os arquivos (`changeEvent`); a sumida fora sai em 30 dias e a recriada pelo Google (mesmo calendário, tipo e nome) leva os dela (`varrer`). A ferramenta `anexos` só lista nomes.
- **Gráficos e Relatório** (1.194.0): só gráfico que diz se vai bem ou mal, com a frase (`frase`, `sinal`: bom, ruim, neutro); nada de contagem solta (saíram Por calendário, Por dia da semana e Por período). Quem faz o quê, Doses de remédio e Feito × esperado vêm do `/data/historico.json` (`lib/historico.js`: `resumoDosDias`, `Historico.fechar` pelo `fecharHistorico` do `server.js`, 30 s depois de começar e a cada hora, nunca num pedido; 400 dias e 36 meses; 600 e trocado de uma vez; só números e o nome de quem fez). Menos de 2 semanas (ou 2 meses inteiros, no mensal): a frase de juntando dados, sem gráfico. A tela (`graficos-relatorio.js`), o PDF (`lib/relatorio.js`) e a ferramenta `indicadores` saem do mesmo `graficosDoHistorico`.

## Estrutura

```
cronologia/config.yaml            versão e opções do app
cronologia/CHANGELOG.md           o que mudou em cada versão (o HA mostra ao atualizar)
cronologia/DOCS.md                manual do usuário (aba Documentação no HA)
cronologia/rootfs/app/server.js   servidor (Node 22, sem dependências: só módulos do Node)
cronologia/rootfs/app/lib/        regras: kinds.js (modelos e a tela Agora), home.js, store.js, mirror.js, todos.js, ferramentas.js e correria.js (CorrerIA), arquivos.js (os Anexos), historico.js (o histórico dos gráficos)...
cronologia/rootfs/app/www/        interface já gerada (não editar à mão)
frontend/src/                     código da interface (Lit, sem framework além disso); painel.js: a Tela cheia da Agora como
                                  o painel da casa (A seguir, Depois, Tarefas do dia, o placar, a folha do MemorIA); whenpick.js: horário e data no visual
                                  do app; offfold.js: a seção dos inativos no fim, recolhida
preview/cronologia-preview.html   prévia gerada pelo build, abre sem servidor
dev/fake-ha.mjs                   Home Assistant simulado para desenvolver e testar
tests/                            testes (ver tests/README.md)
```

No `config.yaml`, `url` aponta para o repositório e `panel_admin: false` fica como está: a agenda é da casa toda (remédios, rotinas, contas, placar), então o painel aparece também para quem não é administrador do Home Assistant; o que é de administrador (adicionar calendários, integrações do HA) a própria tela leva ao HA, que pede a permissão.

## Checklist de toda mudança

1. Implementar. Servidor: só módulos nativos do Node (o WebSocket é o `lib/ws.js` próprio). Interface: Lit, componentes e mixins em `frontend/src`.
2. Subir a versão, escrita num lugar só: `cronologia/config.yaml` (`version:`). O servidor lê de lá (`lib/version.js`; na imagem, `/app/config.yaml`, que o Dockerfile copia), a tela recebe do servidor e a prévia, do build. Correção = patch (1.37.1 → 1.37.2); novidade = minor (1.37.x → 1.38.0).
3. Gerar a interface: `cd frontend && npm install && npm run build`. Faça commit também de `cronologia/rootfs/app/www/cronologia.js` e `preview/cronologia-preview.html` (o `tests/version.test.mjs` confere que a prévia tem a versão do config.yaml).
4. Testar: `tests/run.sh` (o mesmo que `npm test`: unitários, telas montadas e integração, cerca de um minuto) e os visuais ligados à mudança: `tests/e2e/run.sh cr_xxx ...` (ver tests/README.md). Toda mudança ou bug corrigido vem com o teste dele.
5. `cronologia/CHANGELOG.md`: nova seção no topo, em português, do ponto de vista de quem usa (o que mudou na tela, não no código).
6. `cronologia/DOCS.md` quando muda o comportamento ou aparece algo novo.
7. Commit em `main` com mensagem em português ("CronologIA 1.38.0: ..."), `git pull --rebase` e push. O GitHub roda todos os testes a cada push (aba Actions).

## Testes

- `tests/run.sh` (ou `npm test`): unitários (`tests/*.test.mjs`), telas montadas (`tests/ui/`) e integração (`tests/integration/`), com `node:test`, sem instalar nada; `tests/run.sh unit|ui|integration|coverage` roda uma parte. Cada arquivo de integração sobe o HA simulado e o servidor em portas livres.
- `tests/e2e/run.sh`: testes visuais em Python + Playwright (`pip install playwright && playwright install chromium`). Precisam dos outros apps ao lado deste repositório (`../resolvia-ha`, `../inventario-ha`, `../gerencia-ha`) ou nas variáveis `E2E_*`. Usam as portas fixas 8099/8123/8097: não rode duas baterias ao mesmo tempo.
- Cobertura: `tests/run.sh coverage` (`npm run test:coverage`) falha abaixo de 95% das linhas, dos caminhos e das funções (o PADROES.md), e cada arquivo fica acima de 95%; código novo vem com o teste que passa por ele.
- Datas: nunca dependa do relógio real nos unitários (passe `now` ou use `mock.timers`); nos visuais, a ordem das rotinas depende da hora (períodos), então calcule o esperado a partir da hora.

## Arquivos iguais em todos os apps

A lista fica em `tools/iguais.py` e as regras, em **Arquivos iguais** e **Os apps conversam** do `PADROES.md`.

## Arquivos idênticos no ResolvIA

Estes arquivos têm cópia igual no `resolvia-ha`. Ao mudar um, mude o outro (e rode os testes dos dois):

- `frontend/src/equip-picker.js`, `frontend/src/chat.js` (a janela da Conversa), `frontend/src/voice.js`, `frontend/src/look.js`, `frontend/src/swipe.js`, `frontend/src/about.js` (Mais › Sobre), `frontend/src/selectsheet.js` (as caixas de seleção; igual também na MemorIA, GerencIA, InventarIA e EconomIA), `frontend/src/hatema.js` (o fundo e os cartões do tema do Home Assistant; igual em todos os apps)
- `cronologia/rootfs/app/lib/voice.js`, `ws.js`, `zip.js`, `ha.js`, `usage.js`, `phones.js` (os celulares de cada pessoa), `correria.js` (a ligação com o CorrerIA, igual também no MemorIA) (no ResolvIA, em `resolvia/rootfs/app/lib/`)

## Como os apps conversam

Pela pasta `/share` do Home Assistant e por eventos do HA. Mudar um formato aqui exige mudar o outro app junto.

- **CronologIA → CorrerIA** (1.95.0): `share/cronologia/integracao.json` leva `tela`, o endereço deste app no navegador dentro do Home Assistant (`/api/hassio_ingress/<token>`, do cabeçalho `X-Ingress-Path` que o ingress manda; guardado em `/data/tela.txt`). O CorrerIA abre `<tela>/?painel=1` num quadro na tela cheia dele: com `?painel=1` (`EMBED` no `cronologia-app.js`) a Agora já abre na Tela cheia, em qualquer largura, sem o botão de sair (só o relógio), e o Esc e o Voltar não saem; `parentHass`/`haWindow` (api.js) procuram o Home Assistant também no `window.top`. 1.97.0: com `?painel=1&conversa=1` (`EMBED_CHAT`; o CorrerIA 1.4.0 pede quando a `versao` daqui é 1.97.0 ou mais nova), o alto do painel ganha os botões da Conversa e do Sair, que avisam a página em volta por `postMessage` (`{painel: "conversa" | "sair" | "pronto"}`, só para `window.parent`, com a origem daqui); ela conta de volta `{conversa: {aberta, novidade}}` (`_conv`, aceito só de `window.parent` e da mesma origem). Com a Conversa aberta, a folha do MemorIA sai e fica uma coluna vazia (`#lugar-conversa`, `pn-chat-slot`), cujo lugar vai para a página em volta a cada mudança (`_tellChatSlot`: `{painel: "lugar", x, y, w, h}`; sem lugar, `w: 0`), e o CorrerIA desenha a Conversa por cima. Ctrl+Espaço (`_toggleChatKey`) abre e fecha a Conversa daqui ou, dentro do CorrerIA, avisa `conversa`.
- **CronologIA → EconomIA** (1.106.0): `share/cronologia/integracao.json` leva `remedios`, `[{nome, dose, vezes}]` (`medsList` em `lib/kinds.js`: os remédios cadastrados, um por nome, até 200; sem quem toma), para a **Reposição** do EconomIA, que só lê com a chave dela ligada lá.
- **ResolvIA → CronologIA**: `share/resolvia/integracao.json` (`prazos`, `sem_prazo`, `pontos`, `repete`, `comodos {lista, tarefas}`, `equipamentos {lista [{id, nome, comodo}], tarefas}`, `donos {lista: nome da pessoa}`, que vale sobre o De quem é daqui). Em `tarefas`, o valor é um id ou, com vários equipamentos (e por isso vários cômodos), uma lista de ids, lido em `lib/todos.js` (cache de 60 s).
- **CronologIA → ResolvIA**: `share/cronologia/integracao.json` (o placar e `donos_listas`, o De quem é antigo daqui, que o ResolvIA adota uma vez), lido pelo `lib/placar.js` do ResolvIA. O aviso de prazos do ResolvIA vai para os celulares ligados a cada pessoa no Home Assistant: os apps olham para a pessoa, nunca para um aparelho escolhido neles.
- **Eventos**: `resolvia_comodo` (CronologIA define o cômodo/equipamento de uma tarefa: `{entity_id, tarefa, comodo?, equipamento?, origem}`, onde comodo e equipamento são um id ou uma lista de ids), `resolvia_esquecer` (a CronologIA assume tarefas do ResolvIA), `cronologia_pontos` (o ResolvIA soma, desfaz ou troca pontos no placar), `cronologia_feito` e `cronologia_demerito` (automações do HA marcam feito ou tiram pontos). Detalhes em `lib/home.js` e `lib/mirror.js`.
- **InventarIA**: `share/inventario/integracao.json` (`url`, `ip_url`, `chave`) e as rotas `/api/integracao/comodos` e `/api/integracao/itens` com `Authorization: Bearer <chave>`. Quem lê é o ResolvIA; a CronologIA recebe cômodos e equipamentos pelo arquivo do ResolvIA.
- **GerencIA**: `share/gerencia/integracao.json` e a API dele (contas a pagar; o Paguei daqui dá baixa lá), em `lib/gerencia.js`.
- **MemorIA → CronologIA** (Agora › MemorIA, com **Mais › Configurações › Integrações › MemorIA › Trechos no Agora** ligado: `app.memoria_on`, desligado por padrão): `share/memoria/integracao.json` (`url`, `ip_url`, `chave`, `versao`, `agora`, `painel` = `/app/<slug>` do MemorIA no Home Assistant) e `GET /api/integracao/agora?usuario=<id do usuário do HA>&pessoa=<nome>&hora=HH:MM&dia=AAAA-MM-DD` com `Authorization: Bearer <chave>` → `{versao, pessoa, trechos: [{inicio, agora, ontem, amanha, fim?, bloco, bloco_id, cor (id da paleta do MemorIA), folha_id, titulo, texto, tipo (trecho|periodo|horario), periodo?, papel (pautado|quadriculado|pontilhado|liso), letra (mao|normal), outros, texto_formatado?}]}` (até 3: o que vale agora e os dois próximos horários, virando a meia-noite; 1.98.0: na Tela cheia, `&proximos=8`, que o MemorIA 1.33.0 atende, e a folha passa de um horário a outro com ‹ e › ou as setas do teclado, `_memoStep`, voltando à de agora em 3 minutos, `MEMO_BACK_MS`, ou no `app.memo_back` de **Integrações › MemorIA › Voltar para a folha de agora**, 1.99.0; ali a folha não é mais um link). `hora` e `dia` são o relógio do celular de quem olha (o MemorIA 1.15.1 calcula por eles, como no Agora dele; sem eles, o relógio do servidor). Lido em `lib/memoria.js` por tela (comando `cronologia/memoria/agora` com `hora` e `dia` da tela; guardado por pessoa e minuto, no máximo 55 s; na Tela cheia da Agora, `casa: true`, sem `usuario` e `pessoa`: as folhas de todos, como na Tela cheia do MemorIA); o card (`frontend/src/memoria-card.js`) mostra só a folha de agora, desenhada como a do MemorIA (a fonte Caveat em `frontend/fonts`), com o negrito, o maior e as cores do `texto_formatado` (MemorIA 1.32.0: `**negrito**`, `++maior++`, `{cor:texto}`; `memoParts`, a mesma regra do `lib/format.js` de lá; sem ele, o `texto`); na Tela cheia, só a folha, sem o cabeçalho, da altura da tela (o texto rola dentro dela); nada valendo agora, nenhum card (com o botão **Anotações**, a folha abre também fora do horário: a próxima ou a última aberta; 1.150.0).
- **CorrerIA** (o WhatsApp, e o Claude e o Gemini como servidor MCP): com **Mais › Configurações › Integrações › CorrerIA** ligado (`app.correria_on`; desligado por padrão, sem depender do Usar IA), este app grava `share/cronologia/correria.json` (`app: cronologia`, `nome`, `assunto`, `url`, `ip_url`, `novos`, `recursos` (1.192.0: `recompensas`, `remedios`, `manutencao`, `contas`, `feriados`, `resolvia`, `ia`; o `recursosAgora()` do `server.js`), `chave`, `versao`, `ferramentas`, `gravado_em`; 600, atômico; a chave própria em `/data/correria.key`, 600) e responde em `GET /api/integracao/ferramentas` → `{versao, instrucoes, ferramentas: [{nome, titulo, descricao, entrada (JSON Schema), grava, apaga}]}` e `POST` `{nome, argumentos, pessoa, cliente}` → `{texto}` (400 `{erro}` dizendo o que vale; 404 ferramenta desconhecida; 401 desligado ou chave errada, comparada em tempo constante). A rota passa por fora do ingress (o resto continua só pelo ingress). As ferramentas ficam em `lib/ferramentas.js` (o GET dá `ferramentas.listar()`: só as do que está ligado, o `lista(on)` como o `toolList(on)` do ResolvIA; a lista toda ali: resumo, agenda, cadastros, placar, compromissos, rotinas, prêmios, deméritos, opções, `agora`…) e usam as mesmas funções da tela (`createEvent`/`changeEvent` do `server.js`, `home.check`, `skip`, `maintDone`, `extraPoints`, `demerit`); os ids são a chave da ocorrência (`calendar.x|uid|recurrence_id ou início`) e, nas contas do GerencIA, `gerencia|<id>`. `pessoa` vira o quem fez (Extrato com `via` = `cliente`); o último uso vai para a tela pelo índice da Agora (`correria.ultimo`). O contrato é o mesmo para todos os apps da família (ver o CONTRATO.md do CorrerIA).

## Como o dono gosta (interface)

- Tudo em português do Brasil, sem palavras em inglês na tela.
- **Menos é mais**: textos curtos, sem explicar o porquê quando ele já está logo abaixo, sem avisos repetidos. Um nome de calendário vai em fonte menor e itálico; números e pontos em destaque.
- Botões lado a lado com o mesmo tamanho e alinhados; nada torto.
- O que depende da IA respeita o interruptor **Usar IA** (desligado, some ou fica inativo). O que depende de uma integração (cômodos, equipamentos, ResolvIA, GerencIA) só aparece com ela ligada; um botão de algo desligado fica inativo, não some sem explicação.
- Em http (sem https) não há câmera, microfone nem área de transferência: explicar em vez de abrir a galeria ou falhar calado.
- Pets são pessoas sem celular: não aparecem em rotinas, recompensas nem placar, só em remédios, e o aviso vai para a pessoa escolhida para ele (ou quem cuida).
- Os apps olham para a pessoa, nunca para o aparelho: os celulares são os ligados a cada pessoa no Home Assistant. Nada de escolher um celular nem mostrar nome de aparelho na tela.
- Celular primeiro (390 px); com 1000 px ou mais, barra lateral. Tema claro e escuro.
**Padrão da família**: as regras de todos os apps estão no `PADROES.md` (igual nos 8 repositórios; leia antes de mexer). Como cada uma é feita aqui:
- Contrair e expandir: `_applyFolds` (a cada render: todo `.panel` cujo primeiro filho é um cabeçalho, `.mais-head` em Mais ou os da Agora, e cada `.field` de escolhas das janelas) e `_toggleFold`; a chave é o id do cartão, o `data-card` ou o título, em `cronologia-fechadas` e `cronologia-campos` no localStorage. Os ícones: `PAGE_IC` (as telas), `sheetIc` (as janelas) e `_labelIcons` (o ícone de cada opção e campo que não traz o seu, pelas palavras, `LABEL_IC`); o `tests/e2e/cr_familia.py` confere.
  - Aqui: as funções do Mais são Calendários, Rotinas, **Pontos e deméritos** (deméritos e o que vale pontos; 1.159.0) e **Pessoas e férias** (os avisos e os dias fora numa tela só; 1.162.0); **O placar fecha** e o **Avisar no celular** ficam em Configurações › Opções. A paleta é a `PALETTE` de `frontend/src/util.js` (o modelo dos outros apps; `nearestColor` troca uma cor gravada fora dela pela mais próxima) e a Cor do dia é o `colorOfDay` de `look.js`. **Começar do zero** (`cronologia/data/reset`, `store.resetAll`) apaga as marcações, o placar e o que o app pôs nos calendários ligados aqui (só os eventos com a marca do app, `parseKind`; 1.176.16); calendários, pessoas, deméritos, preferências, os eventos de fora do app e o que as férias mudaram nos calendários continuam.
- **A pessoa, não o calendário** (1.99.0): cada pessoa tem o seu calendário (`app.people[nome].cal`, em **Mais › Pessoas e férias › Pessoas e pets**; `false`: nenhum; sem escolha, o calendário com o primeiro nome dela, `personCalendar` em `lib/kinds.js`, usado pela tela e pelas ferramentas). O **Adicionar** pergunta **De quem** (`_renderWhoseField`: as pessoas com o calendário delas, depois os calendários de ninguém); a ferramenta `criar_compromisso` aceita `quem` no compromisso (`daPessoa`).
- **Nenhum, Casa ou Bens** (1.107.0, como no ResolvIA 2.79.0): com a área Bens do InventarIA, a tarefa e a manutenção começam em **Nenhum** (sem Cômodo nem Equipamento) e só mostram os campos depois de Casa ou Bens (`_renderRoomEquipMulti` em `tasks.js`). Um site citado na tela é um link que abre o site (`a.site`).
- **Inativos no fim, recolhidos**: o que está inativo, cancelado, encerrado, arquivado ou ignorado de propósito (por uma opção, como Nunca considerar) fica numa seção no fim da lista, recolhida por padrão, com o nome e a contagem (ex.: **Arquivados (3)**); abre num toque. Vale para todos os apps da família.
- **Caixas de seleção no visual do app**: nenhuma janela nativa do celular. Toda caixa de seleção abre pelo selectsheet.js; sugestões de texto (no lugar do `<datalist>`) e horários (sem AM/PM) também no visual do app; a caixa fechada igual aos outros campos (altura, cantos, seta), no claro e no escuro.
  - Aqui: os horários e as datas são o `timeField`/`dateField` de `frontend/src/whenpick.js` (a janela com as horas e os minutos, ou o mês, com as classes do selectsheet.js), nunca `<input type="time|date">`; a seção recolhida é o `offFold` de `frontend/src/offfold.js` (calendários ocultos, listas do ResolvIA deixadas de fora, rotinas pausadas nas férias). O `tests/frontend-pickers.test.mjs` confere que nenhuma tela volta a usar os do celular.

## Regras deste app

O que o dono pediu e ainda vale só aqui (entre parênteses, a versão de origem; o detalhe no `HISTORICO.md`):

- Na **Tela cheia** fora do CorrerIA, o placar é o completo (com o duelo), no fim da coluna do tempo, e quando não cabe fica o mesmo duelo mais baixo (`data-apertado`); o compacto é só dos blocos do CorrerIA, e as Tarefas do dia ficam sozinhas na coluna do meio (1.183.3, 1.180.0)
- Dentro do CorrerIA (`?painel=1&conversa=1`), os quadros, listas, sensores, tempo de troca, o Pedir algo e a Conversa são do CorrerIA: aqui só se desenha o que chega por `postMessage` (`cleanQuadro`, `cleanBlocos`, `cleanPedido`); não crie fonte de dados nova no painel (1.121.0, 1.124.0, 1.125.0, 1.145.0)
- **Todos** como quem fez (só com duas pessoas ou mais) dá os pontos inteiros a cada pessoa, em rotina, tarefa, manutenção, **Pontos avulsos**, demérito e nas ferramentas `marcar_feito` e `dar_pontos`; a primeira fica na chave do feito e as outras em `chave|+N` (1.144.0, 1.159.0, 1.166.0, 1.167.0)
- Ficha de rotina ou manutenção: **Pular**, **Hoje** (atrasada), **Fazer hoje** (futura) e **Amanhã**; os três de mudar o dia não marcam feito nem dão pontos, e numa série que a agenda repete (`rid`) só mexem naquela vez (1.122.0, 1.180.0, 1.181.0)
- Conta do GerencIA tem **Hoje** e **Amanhã** de «pagar em» (`app.pagar_em`): a conta só aparece no calendário, no **Agora** e na **Tela cheia** no dia escolhido (1.180.0, 1.182.0)
- Tarefa do ResolvIA (**Agora**, **Para pontuar hoje**, painel, calendário) abre o Editar do próprio ResolvIA numa janela por cima (`rvtodo`, `?novo=item&janela=1&editar=`); sem a `tela` dele, sem o uid ou sem o `pronto` em 10 s, abre a janela Tarefa daqui (1.167.0)
- O ResolvIA e o InventarIA abrem o Editar de uma tarefa espelhada por `?editar=<calendário>|<uid>&janela=1` (o `published()` do `lib/mirror.js` leva `cal` e `ev`); sem o item ou sem permissão de editar, avisa `fechou` com `erro: "evento"` (1.183.0)
- O alto do **Agora** é a folhinha (`.folhinha.now-hero`: mês, argolas, dia grande), a assinatura deste app: não volte ao caderno igual ao do ResolvIA; o **Resumo** ao lado só a partir de 1000 px e nunca na Tela cheia (1.183.0, 1.182.0)
- O + do alto cria o que a tela lista: **Mais › Rotinas** a Nova rotina, **Pontos e deméritos** o Novo demérito, **Pessoas e férias** a Nova pessoa ou pet (janela `pessoa`); sem **Nova …** no fim da lista, só com a lista vazia (1.129.0, 1.133.1, 1.178.0, 1.179.0, 1.180.0)
- Calendário com dono (**Mais › Calendários**, ou em **Pessoas e pets**) aparece com o nome da pessoa no lugar do calendário em toda tela (`_calLabel`, `donos.js`), e os avisos dizem «Evento criado para Ana» (1.154.0)
- Lista do ResolvIA marcada inativa (`inativas` no `integracao.json`) não aparece aqui nem entra em **Trazer tarefas**, e as tarefas dela somem do índice (1.180.0)
- **Tela cheia › Procurar** (no alto, depois do relógio) busca em tudo: compromissos (14 dias antes, 90 depois), remédios, rotinas, manutenções, contas, tarefas, anotações do MemorIA e deméritos (estes só com o placar ligado e fora das férias); fica de fora o placar e as listas dos quadros do CorrerIA (1.149.0, 1.180.0)
- **Anotações** na Tela cheia (MemorIA ligado): o botão abre a folha também fora do horário (a próxima ou a última aberta), ela fecha sozinha depois do `memo_back`, o **Fixar** a segura, e com a Conversa fixada e a folha aberta ficam uma embaixo da outra; no CorrerIA, a folha ocupa o lugar da Conversa (1.140.0, 1.150.0, 1.184.0)
- A ferramenta `agora` (resumo de cada app, pedida a cada minuto pelo CorrerIA) não conta como uso (`correria.used`); fica só nas ferramentas de leitura, no máximo 8 linhas (1.126.0)
- Só existem na tela, de propósito, e não viram ferramenta: Usar IA e a IA de cada uso, a opção CorrerIA, Testar no meu celular, a Ordem dos cards, restaurar, importar e Começar do zero; pausar uma rotina sozinha só pelas Férias (1.113.0, 1.123.0)
- **Placar** (histórico e extrato): toda vitória mostra o presente verde (`entregue`), e o empate o aperto de mão em `--rv-warn`, «Empate: ninguém leva» (1.117.1)
- **Para pontuar hoje**: as vencidas primeiro (de ontem, o período que passou, tarefa atrasada, manutenção vencida); as **Rotinas futuras** são cartão próprio logo abaixo, por data e com um bloco por dia; **Concluídas hoje** conta só as do dia, sem as tarefas sem prazo (1.166.0, 1.167.0, 1.179.0)
- Tela cheia: o tamanho das colunas e blocos arrastados fica no aparelho (`PN_TAM_KEY`; dois cliques voltam ao de sempre), e os botões do alto têm nome só acima de 1280 px, abaixo só o ícone (1.135.0, 1.149.0)
- Rotina, manutenção e tarefa aceitam até 40 cômodos e 10 equipamentos (`MAX_ROOMS` no `nameList` do `lib/kinds.js`, no `server.js` e no `lib/todos.js`) (1.108.1)
- **Relatório**: sem chaves de seção e sem Abrir tudo; o relatório e o PDF levam tudo, com os compromissos agrupados por calendário e nome com o percentual de realizados (1.180.0, 1.179.0)
- **Mais puladas** (fim de **Mais › Rotinas** e a ferramenta `rotinas_esquecidas`): só a rotina pulada em 80% ou mais das vezes nos 90 dias (puladas ÷ puladas + feitas, nos dias em que era para ser; o feriado da que pula feriados e as Férias não contam) e 2 vezes ou mais, a de maior taxa primeiro; ela e as **Esquecidas** na largura toda, uma embaixo da outra, e no computador as rotinas em duas colunas (`lib/esquecidas.js`; 1.191.1)

## Conversa com o dono

Respostas curtas, em português. Ao terminar uma mudança: o que mudou, a versão e se está publicado.

Os atrasados na Tela cheia (o dono: "me parece que no modo tela cheia o tarefas do dia não mostra os atrasados dos dias anteriores, deve mostrar"; à pergunta de quantos dias, "Só de ontem"): as Atrasadas das Tarefas do dia (o `painelPlan`) vêm do mesmo índice da Agora; a rotina que se repete aparece só de ontem (o `yesterday` do `buildIndex`, `lib/kinds.js`), e a de Depois de feita, as tarefas do ResolvIA, as manutenções e as contas atrasadas aparecem de qualquer dia. Testes: «today's and yesterday's open ones» no `tests/kinds-index.test.mjs` e o `p.late` no `tests/ui/painel.test.mjs`.
