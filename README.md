# CronologIA para Home Assistant

![CronologIA](cronologia/logo.png)

Um App do Home Assistant que mostra os **calendários nativos** (`calendar.*`) numa agenda: o que está acontecendo agora, o mês, a semana e o dia, com cores por calendário. Cria, edita e apaga eventos nos calendários que permitem (local, Google, Outlook…), tem **modelos de remédio (com aviso no celular), conta a pagar, rotina e manutenção da casa**, um **placar de recompensas** para as tarefas e **traz eventos de mensagens, fotos e arquivos .ics** com a IA do Home Assistant.

<p align="center">
  <img src="docs/agora.png" width="24%" alt="Hoje: os remédios de cada pessoa e do pet, com uma dose atrasada">
  <img src="docs/recompensas.png" width="24%" alt="Recompensas: quem venceu a semana passada, o placar e o prêmio">
  <img src="docs/remedio.png" width="24%" alt="Adicionar › Remédio: dose, quem toma e horários">
  <img src="docs/contas.png" width="24%" alt="Contas a pagar do GerencIA com o Paguei">
</p>
<p align="center">
  <img src="docs/casa.png" width="24%" alt="Rotina da casa com pontos e a manutenção que está vencendo">
  <img src="docs/mes.png" width="24%" alt="Mês com os pontinhos de cada calendário">
  <img src="docs/3dias.png" width="24%" alt="3 dias com as horas, os remédios e as rotinas">
  <img src="docs/importar.png" width="24%" alt="Eventos lidos de uma mensagem do WhatsApp pela IA">
</p>

[![Adicionar o repositório ao Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fdiegozapella63%2Fcronologia-ha)

## Instalação

Precisa do Home Assistant 2025.8 ou mais novo.

1. Toque no botão acima. Se preferir, no Home Assistant abra **Configurações → Aplicativos → Loja de aplicativos**, toque no menu **⋮ → Repositórios** e cole:
   ```
   https://github.com/diegozapella63/cronologia-ha
   ```
2. Procure **CronologIA** na loja, toque em **Instalar** e depois em **Iniciar**.
3. Ative **Mostrar na barra lateral**.

O Home Assistant baixa o app já montado.

## O que tem

- **Agora**, só o dia de hoje: os **remédios de hoje** de cada pessoa e pet (dose, quem toma; o atrasado em vermelho), as **contas a pagar**, o evento que está acontecendo (e quanto falta) ou o próximo, os de dia todo, a **rotina e a manutenção da casa** e as **tarefas** com prazo. Num monitor ou tablet, a **Tela cheia** vira o painel da casa: o relógio com a temperatura, o que vem a seguir, as tarefas do dia (com a busca), o placar e a folha do MemorIA. A largura das colunas muda arrastando a divisória.
- **Calendário** por **mês, semana, 3 dias, dia ou lista**, com busca dos últimos 14 dias aos próximos 90. Toque num horário vazio para criar um evento ali. O dia que passou fica verde com tudo feito e vermelho com algo para trás.
- **Modelos** em Adicionar: **Remédio** (dose, quem toma, vários horários, todo dia, dia sim e dia não, dias da semana, por N dias), **Conta a pagar**, **Rotina da casa** (com período do dia, cômodos, **Revezar** entre as pessoas, **Pular** e a que volta N dias depois de feita) e **Manutenção** contada a partir da última vez, com um ou vários equipamentos. A rotina que não deu para fazer tem **Pular**, **Amanhã** e **Feito em parte** (25%, 50% ou 75%, o resto amanhã). **De quem** é o compromisso: cada pessoa tem o seu calendário. Cada campo fecha num toque no título e, fechado, mostra o que foi escolhido.
- **Tarefas do ResolvIA**: as tarefas com prazo das listas do Home Assistant aparecem na Agora e no calendário, o **Concluir** daqui conclui lá, e **Adicionar › Tarefa** cria a tarefa numa lista, com cômodos. As **manutenções e rotinas** podem ir para uma lista do ResolvIA: concluir lá vale como feito aqui, com os pontos. Uma lista do ResolvIA também vira rotinas daqui (**Trazer uma lista**).
- **Cômodos e equipamentos** do [InventarIA](https://github.com/diegozapella63/inventario-ha), pelo ResolvIA: etiquetas curtas nas rotinas, manutenções e tarefas.
- **Recompensas**: placar da casa com pontos por tarefa feita, **deméritos** que tiram pontos, pontos avulsos, quem está na frente, o prêmio da semana (ou do mês), o extrato de cada ponto, o histórico de quem venceu e um **lembrete diário** no celular com quem está ganhando (o toque abre as Recompensas). Com o GerencIA, os pontos podem virar **mesada** no cofrinho de cada criança.
- **Férias**: de quando até quando rotinas, tarefas, deméritos e manutenção ficam pausados (os remédios continuam), com um card na Agora para ninguém achar que sumiu tudo.
- **Aviso de remédio no celular** (liga em **Mais › Configurações › Opções**) pelo app Home Assistant, com **Tomei** e **Adiar 15 min** no aviso, e de novo se atrasar, também para quem cuida (o remédio do pet vai para o celular de alguém).
- **A agenda avisa no celular**: em cada compromisso, **Avisar antes** (10 minutos, 1 hora, 1 dia ou o tempo que você quiser), para a pessoa do calendário; e, se você ligar, quando outra pessoa muda a sua agenda. No Adicionar, a janela diz com o que o horário bate
- **Dia da diarista**: na véspera, a mensagem para o WhatsApp já sai pronta, com os cômodos atrasados e o que falta comprar. No dia, o pagamento entra no GerencIA.
- **Hora de sair**: no compromisso com Local, o celular avisa quando sair de casa, com o trânsito daquele momento, a contagem na tela bloqueada e o portão do voo.
- **O tempo na agenda**: o compromisso mostra a chuva e a temperatura daquela hora, o celular avisa na véspera, e os avisos de tempestade do INMET para a sua região chegam a todos da casa.
- **Etiqueta de encostar**: uma etiqueta NFC no pote do remédio ou na porta da área de serviço, e encostar o celular marca a dose ou a rotina em nome de quem encostou.
- **Levar para o médico**: uma folha em PDF com os remédios em uso, a dose, os horários e quantas doses foram tomadas, com as receitas à parte.
- **Lembrar alguém**: um toque manda a rotina para o celular de uma pessoa da casa, que conclui no próprio aviso.
- **Contas do GerencIA**: com o [GerencIA](https://github.com/diegozapella63/gerencia-ha) instalado, as contas e faturas aparecem aqui e o **Paguei** dá baixa lá.
- **Quanto resta do remédio**: diga quantos há em casa. Cada dose tomada desconta, o Agora avisa 5 dias antes de acabar, e o remédio vai para a lista de compras do EconomIA num toque.
- **Remédios no EconomIA**: o [EconomIA](https://github.com/diegozapella63/economia-ha) pode pôr um remédio daqui na **Reposição** dele (só o nome e a dose).
- **MemorIA no Agora**: com o [MemorIA](https://github.com/diegozapella63/memoria-ha) instalado, a anotação que vale agora e as duas próximas aparecem na Agora.
- **O que sai no OdisseIA**: com o [OdisseIA](https://github.com/diegozapella63/OdisseIA) instalado, os episódios, os filmes e os jogos da lista aparecem na agenda, no dia em que saem.
- **A noite**: com a integração Google Health do Home Assistant, o Agora mostra quanto cada pessoa da casa dormiu.
- **CorrerIA**: com o [CorrerIA](https://github.com/diegozapella63/correria-ha), a agenda responde pelo WhatsApp e por qualquer IA com MCP: o que tem hoje, criar e mudar compromissos, ler a foto de um convite, marcar como feito, dar pontos, definir o prêmio e ligar as férias. As rotinas e manutenções de cada cômodo entram nas **Rondas** de lá; os remédios, as rotinas e o placar aparecem nos **Gráficos** do CorrerIA. Na Tela cheia do CorrerIA, o painel daqui ganha os quadros de sensores e a linha **Pedir algo**.
- **Falar**: toque no microfone e diga o compromisso; a IA monta o evento para você conferir.
- **Conversa com a IA**: pergunte "o que tenho hoje?" ou "quem está ganhando?", ou peça "marca dentista sexta às 15h"; cada ação aparece num cartão e só acontece quando você toca em **Fazer**. Pelo clipe, mande junto uma foto ou um PDF. A **Memória da IA** é uma só, da casa, compartilhada por todos os apps da família.
- **Eventos de mensagem ou foto**: cole o convite do WhatsApp, escolha um print ou fotografe um cartão de consulta; a IA configurada no Home Assistant (Claude, OpenAI, Gemini ou Ollama), ou o Claude e o Gemini pelo CorrerIA, encontra data, horário e local, e você revisa. **Usar IA** desligado tira tudo o que usa IA.
- **Criar, editar e apagar** nos calendários que permitem, com **repetição** (só este ou este e os próximos; todo mês também no último dia do mês ou no último dia útil), **Desfazer** e os **Apagados** dos últimos 30 dias, para trazer de volta.
- **Anexos** nas contas (boleto, fatura, comprovante), nas manutenções (nota, laudo, garantia, manual) e nos remédios (receita, bula): PDF ou foto, com **Baixar**, **Ler com a IA** (só sugestões, que você confere) e **Mandar ao Gemini Notebook** pelo CorrerIA.
- **Gráficos e Relatório** (com PDF) que dizem se a casa vai bem ou mal: quem faz o quê, as doses de remédio no horário, atrasadas e esquecidas, o feito × esperado de cada mês, as rotinas atrasadas de cada cômodo e, com o placar, os pontos por pessoa.
- **Arquivos .ics**: importar convites e exportar os calendários, com as repetições.
- **Sensores** de remédios, rotinas, manutenção, férias e do próximo compromisso (para avisar antes), e o evento `cronologia_feito` para automações e etiquetas NFC.
- **Dados**: exportar em ZIP, CSV ou JSON, backup em `share/cronologia`, também sozinho toda semana (com os remédios, as rotinas, as contas e as manutenções dos calendários), importar, os apagados dos últimos 30 dias, a limpeza das cópias antigas no Google, versões anteriores automáticas e começar do zero (apaga também os eventos dos calendários ligados aqui, com uma cópia para voltar).
- **Mais, um menu**: Calendários (nome, cor e mostrar/ocultar de cada um, sincronizados entre aparelhos), Rotinas (com o **Agrupar por** tipo, quem faz, cômodo ou repetição, o **Selecionar** para mudar ou apagar várias de uma vez e, no fim, as **Mais puladas** e as **Esquecidas**), Pontuação, Família (as pessoas, os pets e os dias fora), Configurações (Integrações, Dados, Aparência e Opções) e **Sobre**.
- **Outlook, Google e Alexa**: o Outlook entra pelo MS365 Calendar (HACS) ou por um link .ics; o Google, pela integração oficial; e o que você pede para a Alexa aparece quando ela usa uma dessas agendas.
- **Celular e computador**: feito para o celular; com a tela larga, barra lateral com um mês pequeno e os calendários.
- **Tema claro e escuro** seguindo o Home Assistant, e a **Cor do dia**: a cor do app muda todo dia, a mesma em todos os apps da família (ou fica fixa na que você escolher).
- **No visual do app, nunca o do celular**: caixas de seleção, horários (sempre em 24 horas) e datas abrem uma janela de baixo para cima; o que está oculto ou pausado fica no fim da lista, recolhido.

Mais detalhes em [cronologia/DOCS.md](cronologia/DOCS.md).

## Estrutura

```
repository.yaml          repositório de apps
cronologia/              o app (config, Dockerfile, servidor Node.js)
frontend/                código-fonte da interface (Lit)
preview/                 prévia da interface com calendários de exemplo
docs/                    telas de exemplo do README (python3 tools/prints_readme.py)
tools/prints_readme.py   refaz as telas do README a partir da prévia, com nomes inventados
dev/fake-ha.mjs          Home Assistant falso para desenvolver sem o HA
tests/                   testes: tests/run.sh (sem navegador) e tests/e2e/run.sh (visuais); ver tests/README.md
```

## Desenvolvimento

Como trabalhar no projeto (checklist de cada mudança, versão, testes, arquivos em comum com os outros apps e como eles conversam): [AGENTS.md](AGENTS.md). Os testes: [tests/README.md](tests/README.md).

```bash
cd frontend && npm install && npm run build      # gera cronologia/rootfs/app/www/cronologia.js
TZ=America/Sao_Paulo node dev/fake-ha.mjs        # HA falso em :8123 (token "dev")
CRONOLOGIA_DEV=1 HA_WS_URL=ws://127.0.0.1:8123/api/websocket HA_REST_URL=http://127.0.0.1:8123/api \
  HA_TOKEN=dev DATA_DIR=./.data MEDIA_DIR=./.data/media SHARE_DIR=./.data/share node cronologia/rootfs/app/server.js
                                                 # abre em http://127.0.0.1:8099
```

O HA falso tem calendários de exemplo (local, "Outlook", feriados e um remoto só de leitura), repetição simples, pessoas com celular, listas de tarefas e duas IAs (`ai_task.google_ai_task`, que lê fotos, e `ai_task.ollama_ai_task`, só texto). Use `FAKE_MEDIA_DIR` igual a `MEDIA_DIR` para testar a leitura de fotos, `FAKE_HA_NO_AI=1` para testar sem IA e `FAKE_HA_OLD=1` para simular um Home Assistant sem `calendar/event/subscribe`; as outras variações (`FAKE_*`) estão no começo de `dev/fake-ha.mjs`. A prévia (`preview/cronologia-preview.html`) abre direto no navegador, sem servidor.

## Créditos

[Lit](https://lit.dev) (BSD-3-Clause), ícones [Lucide](https://lucide.dev) (ISC), fontes [Barlow](https://fonts.google.com/specimen/Barlow) e [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) (SIL Open Font License).
