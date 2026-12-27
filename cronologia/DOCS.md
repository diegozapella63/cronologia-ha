# CronologIA

Uma agenda para os **calendários nativos** do Home Assistant (`calendar.*`): calendário local, Google Agenda, Outlook, CalDAV, calendários remotos (.ics), feriados… Tudo ao vivo e com um visual bem mais caprichado que a tela padrão.

Nada é copiado: o CronologIA mostra e edita os mesmos calendários que o HA já tem. Se um evento muda no Google ou no Outlook, ele muda aqui assim que o Home Assistant fica sabendo.

## Primeiros passos

1. Depois de instalar, toque em **Iniciar**.
2. Ative **Mostrar na barra lateral** (e, se quiser, **Watchdog**).
3. Abra o **CronologIA** pela barra lateral.

Na casa nova, o **Agora** mostra **Vamos começar**: a primeira rotina, o primeiro evento ou um backup. Sem nenhum calendário no Home Assistant, a tela mostra como adicionar um. O mais simples é o **Calendário local**, que fica no próprio HA e aceita tudo.

Com a lista de **Mais › Rotinas** vazia, três exemplos abrem o **Adicionar** já preenchido, para você conferir e salvar: **Tirar o lixo**, **Trocar o filtro** e **Vitamina D**.

Numa instalação nova em que os calendários já têm rotinas do app, o **Agora** oferece **Restaurar um backup**, que traz de volta as marcações, os pontos e os ajustes. O **Agora não** tira o cartão para a casa toda.

## Telas

- **Agora**: no alto, **Remédios de hoje** e **Contas a pagar** (quando há); depois o evento que está acontecendo (com quanto falta para terminar) ou o próximo **de hoje** (**A seguir**; vários no mesmo horário, de qualquer agenda, aparecem todos, um em cada linha), os eventos do dia todo, a lista de hoje com a linha de "agora", o card do **MemorIA** (com a integração ligada: a folha que vale agora), a **Rotina da casa** (quantas já foram feitas num anel, como o dos remédios; as já feitas ficam recolhidas em **Concluídas (n)**) com a **Manutenção** que está vencendo e, no fim, as **Tarefas**. Na barra lateral do computador e na aba do celular, um número vermelho ao lado de **Agora** mostra quantos itens precisam de atenção agora (remédios atrasados, contas vencidas ou de hoje, rotinas atrasadas e manutenções vencidas). A Agora é só o dia de hoje: os próximos dias ficam no **Calendário**. Com todos os remédios do dia tomados, ou todas as rotinas feitas, o card sai da Agora (fica até você sair da tela, para não sumir debaixo do dedo); o Calendário continua mostrando tudo, feito.
  - **Tela cheia**: numa tela grande (1100 px ou mais, como no MemorIA; no celular e no tablet em pé o botão não aparece), o botão à direita do **Hoje** vira o painel da casa, para um tablet na parede ou a TV. Somem a linha de cima, a busca, o **Evento hoje**, a **Ordem dos cartões**, as tarefas sem prazo, os **Avisos do GerencIA** e a barra de baixo (no computador, a barra do lado); quando o navegador deixa, some também a barra do Home Assistant. O relógio fica grande no alto, e tudo o que precisa ser feito nas próximas horas, de todas as agendas e dos outros apps, fica junto. Na primeira coluna, o que está **Acontecendo agora** (um compromisso em andamento, com uma barrinha de quanto já passou, ou um remédio na hora) vem primeiro, em destaque, com um ícone grande que pulsa. Logo abaixo, o **A seguir**: a próxima coisa com horário (compromisso de qualquer pessoa, remédio, rotina com horário, tarefa do ResolvIA com hora; várias no mesmo horário aparecem juntas). Quando ele passa, o próximo sobe. Em **Depois**, o resto com horário até o fim do dia, seguido do **Amanhã cedo** e dos compromissos do dia todo. Na segunda coluna ficam as **Tarefas do dia**, o que não tem horário, pelo prazo: as **Atrasadas** (remédio atrasado, rotina que ficou de ontem ou de uma parte do dia que passou, tarefa e manutenção vencidas), a parte do dia de agora (com quanto falta), as próximas, **Qualquer hora** (rotinas sem parte do dia, manutenção e tarefas do ResolvIA de hoje) e as **Contas a pagar** (as atrasadas e as dos próximos 3 dias). Cada linha tem o seu botão (**Tomei**, **Paguei**, **Feito** ou as iniciais de quem fez). O **Procurar** no alto do painel, logo depois do relógio, busca pelo nome em tudo o que a tela mostra e no que vem pela frente: os compromissos dos próximos 90 dias, os remédios, as rotinas, as manutenções, as contas (também as do GerencIA), as tarefas do ResolvIA, as folhas do MemorIA e, com o placar ligado e fora das férias, os deméritos. Os achados abrem embaixo do campo, por tipo (até 5 de cada), com quando é cada um; um toque abre a ficha (numa folha do MemorIA, aquela folha na tela cheia, também fora do horário dela; num demérito, o **Quem foi?**, que desconta os pontos), e o X ou o Esc limpam a busca. O alto do painel fica numa linha só: Hoje e a data à esquerda, o relógio à direita. Com as recompensas ligadas, o placar fica embaixo do **Depois**, na primeira coluna, numa lista mais baixa (desliga em **Configurações › Opções › Placar › Na tela cheia da Agora**). Com uma folha do MemorIA valendo agora (a da casa toda, de qualquer pessoa, como na tela cheia do MemorIA), ela fica na terceira coluna, só a folha, da altura da tela (um texto comprido rola dentro dela). As setas **‹** e **›** ao lado do horário da folha (ou **←** e **→** no teclado) passam para as folhas dos próximos horários, amanhã também (até 8 adiante, com o MemorIA 1.33.0 ou mais novo); depois de 3 minutos sem mexer (ou o tempo de **Integrações › MemorIA › Voltar para a folha de agora**), volta sozinha para a de agora. Na tela cheia, tocar na folha não abre o MemorIA. As listas compridas rolam dentro do card, e o A seguir e o placar ficam sempre à vista. Os cards continuam funcionando. Para sair: o mesmo botão (**Sair da tela cheia**), o Voltar do celular ou Esc; a tela que fica estreita (o tablet virado em pé) também sai; ao abrir o app de novo, ele volta ao normal. O mesmo painel aparece na tela cheia do **CorrerIA** (1.2.0 ou mais novo), com a Conversa dele ao lado; com o CorrerIA 1.4.0 ou mais novo, os botões da Conversa e do **Sair da tela cheia** ficam no alto do painel, ao lado do relógio, e a Conversa aberta toma o lugar da folha.
  - **Anotações** (na Tela cheia, com o MemorIA ligado em Integrações): o botão ao lado do **Conversar** abre a folha do MemorIA a qualquer hora. Fora do horário dela, mostra a próxima e some sozinha depois do tempo de **Voltar para a folha de agora** sem uso (3 minutos de início; em **Outro**, de 1 a 120); outro toque no botão também fecha.
  - Dentro do CorrerIA, com a Conversa aberta (fixada ou não), as janelas do app (a ficha de uma rotina, o Editar…) abrem no meio do espaço livre à esquerda dela e da folha das Anotações, nunca embaixo delas; com a Conversa fechada, no meio da tela, como sempre.
  - Dentro do CorrerIA, o **Anotações** aparece sempre que o MemorIA responde e abre a folha no lugar da Conversa (abrir uma fecha a outra; com uma das duas fixada, ficam as duas, a Conversa em cima e a folha embaixo): a de agora; sem ela, a última aberta neste aparelho; sem nenhuma, a próxima. Ela fecha no tempo do **Recolher** da Conversa do CorrerIA, e o **Fixar**, no alto da folha, deixa ela aberta.
  - **Divisórias** (na Tela cheia): arraste a linha entre duas colunas para mudar a largura delas, e a linha em cima do bloco de baixo de uma coluna (o Placar, o Quadro de sensores) para mudar a altura dele. O aparelho guarda o tamanho; dois cliques na linha voltam ao de sempre. No alto, à direita, ficam o relógio, o **Procurar** e os botões (**Anotações**, **Conversar** e **Sair da tela cheia**), com o nome acima de 1280 px (com o **Pedir algo** do CorrerIA, a partir de 1400 px); abaixo disso, só o ícone.
  - **Quadro de sensores** (dentro do CorrerIA 1.47.0 ou mais novo): um cartão embaixo, à esquerda, mostra uma lista de sensores do Home Assistant de cada vez (a energia de agora, por cômodo, ou as listas que você criar). Com o CorrerIA 1.50.0, são dois blocos: o da esquerda e o do meio, onde fica o **Placar**, que vira mais uma lista; as setas **‹ ›** passam de lista e a energia vem com uma barra em cada linha. Com o CorrerIA 1.76.0, são nove blocos (em cada coluna, o de cima, o do meio e o de baixo), e o A seguir, o Depois, as Tarefas do dia, a folha do MemorIA e o Placar vão para o bloco escolhido lá; o Placar pode ser compacto, uma linha por pessoa. Com o CorrerIA 1.84.0, o **Acontecendo agora** também pode ir para um bloco só dele, separado do A seguir (o bloco só aparece com algo acontecendo); sem ele num bloco, fica em cima do A seguir, como sempre. Com o CorrerIA 1.97.0, cada quadro pronto vem com o desenho dele (**Próprio**): os números grandes em quadrinhos, as barras, um ponto por aparelho, a hora com a linha do dia, a lista com a faixa do prazo ou as capas, o mesmo dos Gráficos de lá. Com o CorrerIA 1.135.0, as barras de hoje mostram a marca de ontem, as baterias, os celulares e as plantas vão de 0 a 100%, o que está seguro (trancado, fechado, armado) fica verde e nenhum nome é cortado com «…». Tudo se escolhe no CorrerIA, em **Configurações › Opções › Tela cheia**.
  - **Pedir algo** (dentro do CorrerIA 1.51.0 ou mais novo, com a IA dele ligada): a linha no alto do painel, logo depois do **Procurar**, manda um pedido curto para a Conversa sem abri-la; a resposta aparece embaixo, com **Sim** e **Não** quando é uma mudança.
  - **Ordem dos cartões**, no fim da Agora: a lista de todos os cards (Férias, Busca, Remédios de hoje, Contas do GerencIA, Avisos do GerencIA, Agora ou a seguir, Hoje, A noite, MemorIA, Rotina da casa e Tarefas do ResolvIA), também os que estão fora agora (sem nada, só com férias marcadas ou com a integração desligada). Arraste um cartão pela alça para mudar a ordem (até a borda, a janela rola sozinha) e desligue o **Mostrar** dele para tirá-lo da Agora. A ordem e os cartões escondidos são de cada pessoa da casa, e valem em todos os aparelhos dela. **Voltar à ordem de sempre** fica sempre à vista, no fim da janela (apagado na ordem de sempre), e desfaz a ordem; um cartão escondido continua escondido até você ligar o **Mostrar** dele. No computador, cada coluna segue a ordem.
- **Calendário**: **Mês** (com pontinhos na cor de cada calendário), **Semana**, **3 dias** (hoje e os dois seguintes, com colunas largas) e **Dia** (com as horas do dia; toque num horário vazio para criar um evento ali) e **Lista** (próximos 30 dias, com busca dos últimos 14 dias aos próximos 90). Arraste o mês para os lados para trocar. No **Mês**, a lista do dia escolhido tem o **Procurar** em cima (pelo título, o local, quem faz e a lista do ResolvIA). o número de um dia que já passou fica **verde** quando tudo o que havia nele foi marcado **Feito** (remédios, rotinas, tarefas, contas, manutenção e os compromissos também) e **vermelho** quando algo ficou para trás; hoje só fica verde. Os dias no alto da **Semana**, de **3 dias** e do **Dia** mostram as mesmas cores. Um evento de vários dias (uma hospedagem, uma viagem) aparece em cada dia ("Dia 2/6"), e o **Feito** vale só para o dia marcado.
  - Na **Semana** e no **Dia**, cada bloco ocupa no mínimo meia hora, e os **remédios** aparecem com pílula, borda tracejada e listras, diferentes dos eventos. A faixa **dia todo** é só para eventos. O que não tem horário (rotinas, tarefas, manutenções, contas) vira um contador por dia, **feitas/total**, embaixo da data (no Dia, a barra **Qualquer hora**). Tocar abre a lista do dia para marcar ali mesmo, com o **Procurar** em cima.
  - A rotina que **volta depois de feita** vai para a próxima data quando você marca, mas continua no dia em que foi feita, como concluída (num dia que já passou, só para ver; tocar diz quando e quem fez).
  - Em cada dia, primeiro vêm os **eventos** e os **remédios** (que têm hora para tomar), na ordem do horário, depois os de dia todo; separados embaixo, **Rotinas, tarefas e lembretes**: rotinas, tarefas do ResolvIA, manutenções e contas, que podem ser feitos a qualquer hora.
- **Adicionar**: cria um evento, uma **tarefa do ResolvIA** ou um **modelo** (remédio, conta, rotina, manutenção), ou traz eventos de uma mensagem, foto ou arquivo .ics. Num evento, **De quem** escolhe a pessoa (ele vai para o calendário dela) ou um calendário que não é de ninguém (Casa, Família…).
  - **A data escrita no nome** (1.233.0): no evento, na tarefa e na conta, «Dentista sexta às 15h» já marca o dia e a hora. O trecho fica pintado no campo, e embaixo aparece o que o app entendeu; ao adicionar, o trecho sai do nome. Um toque nessa data desfaz: ela fica no nome, e o dia volta ao de antes. O evento mantém a duração que tinha. Com a janela aberta num dia do calendário, «às 15h» vale nesse dia. Valem hoje, amanhã, depois de amanhã, os dias da semana, «dia 15», «15/01», «15 de janeiro», «daqui a 3 dias», «semana que vem», «fim de semana», «mês que vem», «fim do mês» e a hora («às 10h», «às 3 da tarde», «ao meio-dia»); na conta, só o dia. O que parece parte do nome fica nele, como «pão de segunda» e «toda sexta». Funciona sem IA e sem internet. Com o dia já escolhido nos botões, o app não mexe em nada. Na rotina, no remédio e na manutenção, a data continua nos botões.
  - **Adicionar e abrir outro** (com contorno, ao lado do **Adicionar**): adiciona e deixa a janela aberta, limpa, no mesmo calendário e no mesmo dia (o evento), no mesmo tipo (os modelos), na mesma lista (a tarefa), com o mesmo tipo (a pessoa ou o pet) ou os mesmos pontos (o demérito), para o próximo. Nos eventos que a IA leu, adiciona os marcados e volta para o começo da leitura, no mesmo calendário. Vale também na janela que o CorrerIA abre; no Duplicar, não.
- **Lembrar alguém** (1.234.0): na ficha de uma **rotina** ou **manutenção** que falta, o botão abre as pessoas da casa que têm o celular ligado no Home Assistant. A escolhida recebe «Ana lembrou», com o nome dela e **Concluir** e **Mais tarde (1 h)** no próprio aviso. É um lembrete por rotina a cada hora, e o aviso sai do celular quando ela é feita em qualquer lugar.
- **Recompensas**: o placar da casa. Pontos por tarefa feita, quem está na frente, o prêmio do período e o histórico (veja abaixo).
- **Mais** (os três pontinhos) abre um menu. Cada linha abre a sua tela, com **‹ Mais** no alto para voltar ao menu (o Voltar do celular e arrastar para a direita também voltam):
  - **Calendários**: os calendários agrupados por integração, com nome, cor, **De quem** (a pessoa dona do calendário: o app mostra o nome dela no lugar do calendário) e **mostrar/ocultar**; os ocultos de cada integração ficam no fim do cartão dela, em **Ocultos (2)**, fechados até tocar; o calendário padrão para eventos novos; atalhos para adicionar calendários.
  - **Rotinas**: tudo o que está cadastrado (rotinas, remédios, manutenções e contas), com busca. Com **Usar recompensas** desligado, Rotinas vira uma aba da barra de baixo, no lugar de **Recompensas**, e sai deste menu.
    **Selecionar** (ou segurar o dedo numa linha) marca vários do mesmo tipo (ou **Todos**). **Alterar** muda, de uma vez e deste dia em diante, quem faz (ou quem toma), os pontos e os cômodos (cada um começa em **Manter**); o aviso de depois tem o **Desfazer**. **Apagar** tira da agenda deste dia em diante, depois de confirmar (o que já passou fica no calendário). O **X** ou o Voltar do celular saem da seleção.
    **Agrupar por** (embaixo da busca): **Tipo** (as seções de sempre), **Quem faz**, **Cômodo** (com os cômodos ligados) ou **Repete** (Todo dia, Até uma semana, Até um mês, Mais de um mês, Uma vez). Cada grupo fecha num toque no título; o título **Agrupar por** fecha o bloco e mostra ao lado o escolhido. O aparelho lembra. Logo antes da lista, quantos cadastros e o **Selecionar**; o **Fechar tudo** (ou **Abrir tudo**) dos grupos fica à direita do Procurar. Nesta tela, o **+** da barra de baixo cria uma rotina (o **Tipo** troca para remédio, manutenção ou conta). Cada linha tem o lápis à direita, que abre o **Editar**.
  - **Pontuação** (até a 1.158, Recompensas; até a 1.199, Pontos e deméritos): os **Deméritos** (com o **Procurar**; o **+**, ou o **Adicionar** do alto no computador, abre a janela **Novo demérito**) e **Valem pontos**: as rotinas, manutenções e remédios que dão pontos, do que vale mais para o que vale menos, cada uma com a próxima vez (um toque abre a ficha). Com o placar desligado, a tela diz onde ligar. O **Placar** (Usar recompensas, quem participa, de quanto em quanto tempo fecha, marcar pontos em Recompensas, marcar por outras pessoas, resultado no celular, na tela cheia da Agora, lembrete diário) fica em **Configurações › Opções**; desligado, a aba Recompensas da barra dá lugar a **Rotinas**.
  - **Gráficos** (no computador, na barra lateral): o **Filtros** (o **Período**, com as mesmas opções do Relatório, e o **De quem é**), o **Resumo** e os gráficos que dizem se a casa vai bem ou mal, cada um com uma frase em cima (o ícone verde é notícia boa; o vermelho, ruim) (1.194.0):
    - **Quem faz o quê**: as rotinas e manutenções marcadas como feitas, por pessoa (quantas rotinas e quantas manutenções, e a parte de cada uma), e embaixo o período em colunas (dia a dia até 14 dias, por semana até 3 meses, por mês num ano). Quando uma pessoa faz 70% ou mais, a frase avisa que a casa está pesando para ela.
    - **Doses de remédio**: um quadrado por dia, as semanas em colunas, com os dias da semana ao lado (na ordem de **Semana**, em Configurações › Opções) e as datas em cima: verde com todas no horário, laranja com alguma tomada com atraso (mais de 30 minutos depois da hora, o mesmo atraso que deixa o remédio em vermelho no Agora), vermelho com alguma esquecida (sem o **Tomei**). A dose pulada não conta. Embaixo, os dias com dose esquecida.
    - **Feito × esperado por mês**: os 12 últimos meses, com quanto das rotinas e manutenções foi feito e, ao lado, quanto dos remédios foi tomado. A frase compara o último mês inteiro com o de antes.
    - **Pontos por pessoa** (só com o placar ligado): quem está na frente, a disputa apertada ou quem ficou negativo.
    - **Rotinas atrasadas por cômodo** (só quando alguma rotina ou manutenção tem cômodo; 1.195.0): agora, as rotinas atrasadas (de ontem, de dias ou do período do dia que já passou, como o anel vermelho do Agora) e as manutenções vencidas, por cômodo, em vermelho; a que tem dois cômodos conta nos dois, e a sem cômodo fica no fim. A frase diz por onde começar («Cozinha: 3 de 5 atrasadas. Comece por lá, no Agora.»). Nada atrasado, a frase verde; nas férias, a casa descansa. Segue o calendário do **Filtros**, não o período: é o de agora.
    - Depois, **Remédios** (cada um, tomadas de previstas). Com o período vazio, o **Resumo** diz «Nada registrado nesse período». **Por tipo** e **Por cômodo** saíram na 1.195.0, e **Por calendário**, **Por dia da semana** e **Por período do dia** na 1.194.0: só contavam.
    - Os três primeiros vêm de um histórico que o app guarda desde a 1.194.0 em `/data/historico.json`: cada dia fechado (até ontem; na primeira vez, os 90 dias de antes), por 400 dias, e o total de cada mês, por 36 meses. O que você marca depois, até uns 4 meses atrás, acerta o dia (1.221.0). Só números e o nome de quem fez, nunca o nome dos itens. Com menos de 2 semanas de histórico, o gráfico diz quantos dias já tem.
    - A ordem dos cartões e quais aparecem: no fim dos Gráficos, **Ordem dos cartões**. Arraste um cartão pela alça para mudar a ordem e desligue o **Mostrar** dele para escondê-lo; vale para a casa toda.
  - **Relatório** (no computador, na barra lateral): em cima, o **Filtros**, que fecha pelo título (o mesmo dos Gráficos), com o **Período** em botões (de **Esta semana** a **Último ano**, ou **Outro**, com o **De** e o **Até**, até 1 ano por vez), e embaixo dele, sempre à vista, o **Baixar PDF**, que sai igual à tela, também os ícones. No fim, a **Ordem dos cartões** muda a ordem e esconde os que você não usa, na tela e no PDF; vale para a casa toda (1.230.0). O relatório é da casa toda (1.219.0). Embaixo, o cabeçalho com o período e quando foi feito, o **Resumo**, os mesmos gráficos dos **Gráficos** (com a frase de cada um) e um cartão para cada parte (em duas colunas no computador). Rotinas, remédios e compromissos dizem quantos foram feitos de quantos até agora, e o que ainda vem no período aparece à parte: **mais 8 até o dia 31** (1.221.0). Um compromisso conta como realizado depois que acaba. A manutenção e a rotina que volta depois de feita contam no dia em que venceram. A mesma conta aparece nos **Gráficos** e no PDF. Se um calendário não responder, a tela e o PDF dizem qual ficou de fora. As **Rotinas atrasadas por cômodo** vêm iguais às dos Gráficos, sem o botão.
  - **Família** (até a 1.161, Avisos e Férias, duas telas; até a 1.199, Pessoas e férias): as **Pessoas e pets**, cada um numa linha com um resumo e o lápis (o **+**, ou o **Adicionar** do alto no computador, abre a janela **Nova pessoa ou pet**). Um toque na linha abre a janela da pessoa (1.221.0): o **Tipo**, o **Perfil** (mulher, homem, criança, cachorro, gato ou outro pet), o **Calendário**, os **Avisos no celular** e a **Cor**. O **Apagar** só aparece para quem foi adicionado aqui. No mesmo lugar, os **Dias fora**: de quando até quando as rotinas, as tarefas, os deméritos e a manutenção da casa ficam pausados (os remédios continuam). Na ficha de cada remédio (abaixo de **Detalhes**) e na hora de cadastrar ou editar, a seção retraível **Informações médicas** usa a IA configurada para buscar para que serve, como tomar ou dar, efeitos colaterais, cuidados e o que não misturar, usando o perfil, a dose e os horários. O aviso de remédio no celular fica em **Configurações › Opções**.
  - **Configurações**, em quatro abas no alto, as mesmas de todos os apps da família (ficam presas no topo ao rolar; abre em Integrações):
    - **Integrações**: **contas do GerencIA**, **tarefas do ResolvIA** (cada um com o indicador verde de conectado), **levar manutenções e rotinas para o ResolvIA**, **trechos do MemorIA no Agora**, **o que sai no OdisseIA na agenda**, **a noite no Agora** (Google Health), **CorrerIA**, **IA** (o **Usar IA** e a IA de cada uso), Falar, uso da IA e sensores.
    - **Dados**: exportar, backup na pasta share, importar, versões anteriores, onde ficam os dados e começar do zero.
    - **Aparência**: tema (Sistema, Claro ou Escuro) e cor do app; o fundo e os cartões são os do tema do Home Assistant, os mesmos dos outros apps. Com **Cor do dia** (ligada no começo), a cor muda todo dia sozinha; escolher uma cor desliga e deixa fixa nela.
    - **Opções**: **Local e observações** no Adicionar (desligado por padrão), início da semana (segunda, como vem, ou domingo; vale para o calendário e para o placar) e **Gráficos** (1.199.0): a ordem dos cartões dos Gráficos e quais aparecem; arraste um cartão pela alça para mudar a ordem e desligue o **Mostrar** dele para escondê-lo (vale para a casa toda, no celular e no computador).
  - **Sobre**, por último: quem faz o app (**CorrerIA Code**), as **Novidades da versão** (o que mudou nesta e, em **Versões anteriores**, nas cinco de antes), os outros apps da família, cada um com uma linha e o link para o GitHub, e **Meu GitHub**.

**Menu do lado**: no computador, o botão ao lado do nome do app recolhe o menu, e a tela ganha a largura. Ficam os ícones, com o número vermelho no canto; passe o mouse para ver o nome da tela. O mesmo botão abre de novo, e o aparelho lembra.

**Atalhos no computador**: o **F2** abre o Adicionar; o **F4** toca no botão verde (o **Salvar**, o **Adicionar**) da janela aberta ou, sem janela, no do cartão onde você está. Passando o mouse no botão, ele mostra a tecla. O **F1** põe o cursor no **Procurar** da janela aberta ou da tela; a tecla **/** faz o mesmo na tela e, sem o campo ali, abre o **Calendário › Lista**; o **F3** abre a Conversa; o **Ctrl+>** é o **Abrir tudo**, o **Ctrl+<** é o **Fechar tudo** e o **F6** faz o que o botão diz. No computador, o clique numa aba já põe o cursor no **Procurar** dela. O Tab passa pelos campos e botões, mas não pelo **Abrir tudo**, pelo **Fechar tudo**, pelo X das janelas (o **Esc** fecha), pela alça de arrastar nem pela lixeira de uma linha. Com o **Procurar** na tela, a seta para baixo vai dele ao primeiro da lista e passa por todos; para cima, no primeiro, volta ao campo. As setas para o lado andam entre os botões da linha, e o **Enter** abre. O Tab pula a lista.

**Campo obrigatório**: o nome (de um evento, de um cadastro, de uma tarefa) e o valor de uma conta têm a borda na cor do app. Tocar em **Salvar** com ele vazio deixa a borda vermelha até você escrever; no computador, o cursor vai para ele; no celular, o teclado não abre sozinho.

As caixas de seleção (como **Calendário padrão** ou **Fala para texto**) abrem uma janela de baixo para cima com as opções; a atual vem marcada. O Voltar do celular, o **X** ou tocar fora fecham sem mudar nada. No computador, a janela abre no meio da tela, e dá para escolher com as setas e Enter.

**No celular**: o teclado só abre quando você toca num campo. Gravando, o Voltar do celular só para de gravar; com o menu do clipe aberto na Conversa, ele fecha só o menu. A janela do **Falar** tem só o **Pronto**: o X fecha sem mandar nada.

Os horários também abrem uma janela assim, nunca a do celular. O horário sempre em 24 horas: toque na hora e depois nos minutos (de 5 em 5), que escolhem e fecham; **Pronto** muda só a hora.

As datas são como o Prazo do ResolvIA: os atalhos em botões (**Hoje**, **Amanhã**, **Sábado**, **Próx. semana**; numa data que já passou, como **Feito pela última vez**, **Hoje** e **Ontem**) e **Outra data**, que abre o mês ali embaixo, com hoje marcado: ‹ e › trocam o mês, tocar no nome do mês mostra os meses do ano e tocar num dia escolhe. No botão, a data aparece por extenso ("Quinta, 24 de dez"). Na conferência da leitura por IA, a data de cada evento ainda abre a janela do mês.

O que está oculto ou pausado de propósito fica no fim da lista, fechado, com o nome e quantos são (**Ocultos (2)**, **Pausadas (3)**); tocar abre. Vale para os calendários ocultos, as listas do ResolvIA deixadas de fora e as rotinas pausadas nas férias.

### No computador

Com a tela larga (1000 pixels ou mais, como no InventarIA), as abas de baixo viram uma **barra lateral**: as seções (Agora, Calendário, **Rotinas**, Recompensas, Mais; com o placar desligado, as Rotinas ficam no lugar das Recompensas) e um **mês pequeno** com as cores do **Mês**: os pontinhos dos eventos, o dia verde com tudo feito, o vermelho com algo que ficou para trás e a faixa das férias. Toque num dia para abri-lo no Calendário; as setas trocam o mês, e o **Hoje** (longe de hoje) volta para a semana de hoje. No computador o Calendário não repete o mês grande: fica o da barra lateral, e a lista do dia escolhido embaixo. Quais calendários aparecem fica em **Mais › Calendários**, que tem também o **Procurar**. A tela **Agora** fica em duas colunas: em cima, o **Procurar** na largura toda; embaixo, a folhinha e o **Resumo** lado a lado, e o primeiro cartão do dia logo abaixo da folhinha (1.221.0). Os cartões vão em mosaico: cada um entra na coluna mais curta, e o último de cada uma vai até o fim da mais comprida; os cartões fechados ficam todos da mesma altura; a **Rotina da casa** ocupa a largura toda, com as rotinas em duas colunas. O botão **Tela cheia** fica no alto, com as outras ações. O Calendário usa a largura toda, e as janelas (Adicionar, editar, escolher) abrem no meio da tela. A **Lista** do Calendário fica em duas colunas, da esquerda para a direita (hoje | amanhã, depois os dias seguintes), com a linha fina entre elas; no **Mês**, a lista do dia escolhido também (os compromissos e, depois, as rotinas, tarefas e lembretes). A folha do **MemorIA** na Agora enche o cartão, e o **Ver mais** fica no fim, só quando o texto não cabe. Todas as telas usam a largura toda, ao lado da barra lateral. No celular e no tablet nada muda.

### Falar

O **microfone** no alto de cada tela, à direita: toque, fale o compromisso ("Dentista quinta às 15h na Clínica Sorriso", "Aniversário da Ana sábado, o dia todo") e toque de novo. O Home Assistant transcreve o que você disse com a **fala para texto do Assist** (Configurações › Assistentes de voz; com o Home Assistant Cloud já vem pronta, em português), e a IA do Home Assistant encontra os eventos, como numa mensagem colada. Para usar outro motor de fala (Whisper, Google…) sem mexer no assistente de voz do Home Assistant, escolha em Mais › Configurações › Integrações › **Falar**. Com o **CorrerIA** ligado e a chave do Gemini lá, a **Fala para texto** tem também o **Gemini (pelo CorrerIA)**. O áudio vai para o Google; no nível grátis, o Google usa o áudio para melhorar os produtos dele. Você confere a lista (com o que foi ouvido no alto) e adiciona. Até 2 minutos por vez. O microfone só aparece quando há fala para texto e a IA do Home Assistant; o navegador ou o app do celular pede permissão na primeira vez.

### Conversa com a IA

O botão de balão, ao lado do microfone, abre uma conversa com a IA (no computador, também **Ctrl+Espaço**, que fecha de novo). Pergunte sobre a tela em que está ("o que tenho hoje?", "estou livre amanhã à tarde?", "quem está ganhando?") ou sobre qualquer outro assunto; dá para escrever ou tocar no microfone e falar. Ela conhece a agenda dos próximos dias, as rotinas e os remédios de hoje, as contas, a manutenção, o placar e as tarefas com prazo do ResolvIA.

Pedindo para mexer na agenda ("marca dentista sexta às 15h", "fiz arrumar a cama", "tomei a cálcio"), ela mostra cada ação num cartão e só faz quando você toca em **Fazer** (ou **Fazer todas**). O evento vai para o calendário do **Adicionar**. **Nova conversa** começa outra. Com **Usar IA** desligado, o botão não aparece. Cada mensagem conta em **Uso da IA** como Conversa.

O **clipe**, à esquerda da caixa, manda junto fotos e PDFs, até 6 por mensagem: **Tirar foto** (a câmera do Digitalizar com IA, várias fotos seguidas), **Escolher fotos** (a galeria, várias de uma vez) ou **Escolher arquivo** (fotos e PDFs, vários de uma vez). Embaixo dos arquivos, o **Adicionar mais** abre o mesmo de novo. Com um arquivo e a caixa vazia, o **Falar** fica ao lado do **Enviar**: o que você fala vai junto com os arquivos. No app do Home Assistant no Android, a galeria e os arquivos vêm um de cada vez; use o Adicionar mais para o seguinte. No computador, o **Ctrl+V** com uma foto ou um PDF copiado também anexa, como o clipe; um texto colado vai para a caixa. A IA olha o arquivo para responder e pode propor marcar o compromisso que vê (um convite, um cartão de consulta). Na conversa fica só o nome do arquivo. O botão redondo da direita é o microfone com a caixa vazia e vira o Enviar quando você escreve ou escolhe um arquivo. Ouvindo, ele vira o **Pronto** (manda o que foi dito) e o clipe dá lugar ao **Cancelar** (para o microfone sem mandar nada).

**Perguntas prontas**: na conversa vazia aparecem 6 perguntas para tocar; o botão ✨ ao lado da caixa abre as mesmas a qualquer momento. Em **Editar perguntas**, toque numa pergunta para mudar o texto, o ✕ tira uma pergunta e **Adicionar** põe outra; **Padrão** volta às de exemplo. Embaixo, **Mais perguntas (20)**: um toque põe a pergunta na lista. **Perguntas prontas** e **Mais perguntas** fecham e abrem num toque no título. Fica tudo guardado no aparelho.

A IA sabe quem está usando o app e de quem é cada compromisso (a pessoa do calendário, em **Mais › Família › Pessoas e pets**; sem pessoa, é da casa). Ela vê o próximo mês da agenda, com o local e as observações, as rotinas e os remédios de hoje, tudo o que está cadastrado, as contas, a manutenção, o placar (com o prêmio, o extrato e os deméritos) e as tarefas do ResolvIA.

### Buscar

Na **Agora**, o campo **Procurar** logo abaixo do título: a primeira letra já abre a busca do **Calendário › Lista** (dos últimos 14 dias aos próximos 90) com o que foi digitado. À direita dele, **Fechar tudo** e **Abrir tudo** fecham ou abrem de uma vez os cartões da Agora que fecham pelo título. No computador, também pelo **Buscar** da barra lateral e pela tecla **/** de qualquer tela.

## Criar, editar e apagar

Depende do calendário. O CronologIA só mostra os botões que cada um permite:

| Calendário | Ler | Criar | Editar e apagar |
|---|---|---|---|
| Calendário local | sim | sim | sim |
| Google Agenda | sim | sim | sim: a integração do Google no HA não edita, então o app cria o novo e só depois apaga o de antes, com os anexos e as marcações (num evento que se repete, a série toda recomeça no dia editado). Se o Home Assistant cair no meio, o app termina quando ele voltar |
| Outlook pelo MS365 Calendar (HACS) | sim | sim, com a opção de editar ligada | sim, com a opção de editar ligada |
| CalDAV | sim | sim | não (a integração não permite) |
| Calendário remoto (.ics), feriados | sim | não | não |

Em eventos que se repetem, ao salvar ou apagar você escolhe **só este evento** ou **este e os próximos** (para apagar, também **toda a série**). Ao apagar, o aviso traz o **Desfazer**, também para um evento que se repete e para o que saiu pelo **Selecionar** (1.231.0). Depois disso, **Mais › Configurações › Dados › Apagados** traz de volta o que você apagou nos últimos 30 dias.

Se outra pessoa mudar o evento enquanto a sua janela está aberta, o **Salvar** diz o que mudou e pergunta (1.221.0): **Ver o novo** abre o evento como está agora, e **Salvar o meu** guarda o que está na sua janela. Se a outra pessoa apagou o evento, o **Adicionar de novo** cria com o que você escreveu. Num evento que se repete, cria só o dia que estava aberto. Se houver no calendário um evento parecido, a janela diz qual, e o **Ver o dia** abre o dia desse evento.

Sem conexão com o Home Assistant, o **Salvar** avisa na hora, e o que você escreveu fica na janela.

Mudar o evento de calendário cria uma cópia no novo calendário e apaga a original (o Home Assistant não tem "mover").

**Repete**: Não, Todo dia, Toda semana, Todo mês, Todo ano ou **Outro**, numa linha só no computador e em duas no celular. No **Outro** (1.219.0), escreva a cada quantos dias (até 365), semanas (até 52), meses (até 120) ou anos (até 10). Em **Toda semana**, os dias da semana aparecem embaixo (D S T Q Q S S): começa marcado o dia da data, e dá para marcar mais de um (toda terça e quinta, por exemplo). O evento começa no primeiro dia marcado a partir da data.

No dia 29, 30 ou 31, o que se repete todo mês cai no último dia dos meses curtos, e a janela diz isso (1.221.0). O que foi criado antes da 1.221.0 passa a valer assim depois que você abre e toca em **Salvar**.

Na **Conta** e na **Rotina** que se repetem em meses, os botões embaixo do **Repete** dizem em que dia do mês (1.231.0): **No dia** da data, **Último dia do mês** ou **Último dia útil**. A primeira data vai sozinha para o dia certo do mês escolhido. O último dia útil é o último de segunda a sexta, e um feriado não muda esse dia. O que vem de um .ics ou de outra agenda com essas repetições aparece com o mesmo nome: «Todo mês, no último dia útil».

**Começa** é o dia. Em **Horário** (com o **Dia todo**), **Manhã**, **Tarde** e **Noite** põem a parte do dia inteira (das 8h ao meio-dia, das 13h às 17h e das 18h às 22h), e **15 min**, **30 min** e **1 h** a duração a partir da hora de começar. Embaixo delas ficam a hora de começar e a de terminar, para acertar.

O nome do que se cria (**Título**, **Tarefa**, **Remédio**, **Conta**, **Rotina**, **O que fazer**, **O que foi**) vem primeiro e fica sempre aberto. Os outros campos das janelas fecham num toque no título (a seta no canto): **Tipo**, **Calendário**, **Começa**, **Horário**, **Repete**, **Local**, **Observações**, as datas, a dose, o valor… As chaves da janela, como o **Pular feriados**, ficam em **Opções**, no fim. Fechado, o escolhido ou o escrito aparece ao lado do título (**Tipo · Evento**, **Começa · Hoje**, **Horário · Dia todo**), e o aparelho lembra o que ficou fechado da próxima vez. O **Dia todo**, ao lado de Horário, continua sendo só a chave.

**Local e observações** (em **Mais › Configurações › Opções › Adicionar**) vem desligado: o formulário do evento fica sem **Local** e **Observações**, e o da tarefa sem **Observações**. Ligado, os campos aparecem. Um evento que já tem local ou observações continua mostrando os dois ao editar, para nada ficar escondido.

## Modelos

Em **Adicionar**, escolha o modelo no alto e o formulário muda:

| Modelo | O que pede | Na tela Agora |
|---|---|---|
| **Remédio** | remédio, dose, quem toma, horários (1x, 2x, 3x, de 8 em 8 h ou à mão), quando se repete, por quanto tempo, quantos há em casa | **Remédios de hoje**, com **Tomei** |
| **Conta** | conta, valor, vencimento, se repete todo mês, todo ano ou de tempos em tempos (**Outro**) | **Contas a pagar**, com **Paguei** |
| **Rotina** | rotina, quem faz (uma pessoa ou **Revezar**), horário (qualquer hora, manhã, tarde, noite ou num horário), quando se repete (ou **depois de feita**) | **Rotina da casa**, com o círculo de feito |
| **Manutenção** | o que fazer, a cada quanto tempo (1, 3 ou 6 meses, 1 ano ou **Outro**), quando foi feito pela última vez, quantos dias antes mostrar | **Manutenção da casa**, com o anel do prazo e **Feito** (na tela dela, também **Pular** e **Amanhã**) |

**Repete**, no remédio e na rotina: **todo dia**, **dia sim, dia não**, **dias da semana** (escolha os dias), **a cada N** dias, semanas, meses ou anos, todo mês (rotina) ou **só uma vez**. Por quanto tempo: uso contínuo, **por N dias** (antibiótico) ou até uma data. Cada horário vira um evento que se repete no calendário escolhido (de preferência um calendário local, que aceita editar).

A rotina que não foi feita no dia fica no Agora também no dia seguinte («ficou de ontem»). A de **só uma vez** continua lá, em vermelho («atrasada há 3 dias»), até você marcar, pular ou apagar, por até 62 dias (num calendário CalDAV, só até o dia seguinte).

### Período da rotina

Uma rotina sem horário pode ter um **período**: **Manhã**, **Tarde** ou **Noite** (em **Horário**). As listas de hoje (Rotina da casa, Para pontuar hoje e o Calendário) seguem o dia: primeiro o período em que você está, depois o que era de um período que já passou (em destaque, ainda por fazer), as de qualquer hora e, por fim, os períodos que ainda vão chegar. Uma rotina num horário entra no período desse horário. Manhã vai das 5h ao meio-dia, tarde até as 18h e noite até as 5h.

### Modo férias

Em **Mais › Família**, no cartão **Dias fora**, ligue **De férias** e escolha de quando até quando (começa hoje, por 5 dias). Nesses dias as **rotinas**, as **tarefas do ResolvIA** e a **manutenção da casa** ficam pausadas: saem da tela Agora, do Para pontuar hoje (que diz que está de férias) e dos dias do calendário, em **Rotinas** ficam no fim de cada seção, em **Pausadas (n)**, fechadas até tocar (não atrasadas), e o sensor de manutenções vencidas fica em zero. Os **deméritos** também ficam pausados: em Recompensas aparece "Pausados nas férias." e nem uma automação consegue tirar pontos; **Pontos avulsos** some até as férias acabarem. Os **remédios** continuam, com os avisos no celular. A tela Agora mostra um card das férias: até quando, em que dia estão (Dia 3 de 8, com uma barra), o que fica pausado e **Encerrar férias**; no calendário, os dias de férias ficam marcados. Na volta, nada aparece como atrasado por causa dos dias fora: a rotina de ontem não fica para fazer e a que volta N dias depois conta o atraso a partir da volta (no calendário, ela e a manutenção que venceram nos dias fora aparecem no dia da volta).

Num calendário do Google (ou outro de fora do Home Assistant, que avisa no celular sozinho), as férias mudam os eventos de verdade, para o Google Agenda não avisar nada nesses dias: cada rotina ou manutenção que se repete termina no dia antes das férias e uma igual começa no primeiro dia dela depois da volta; a rotina que volta N dias depois de feita e a manutenção de um evento só que vencem nas férias vão para o dia da volta. **Mais › Férias** diz quando voltam. Ao **Encerrar**, cancelar ou mudar as datas, o app traz de volta os dias que deixaram de ser de férias (a partir de hoje) e o que mudou de dia volta para o seu dia (ou para hoje). Os dias tirados ficam anotados no app até as férias acabarem. Fica de fora a rotina que se repete um número de vezes ("10 vezes"), e o calendário local do Home Assistant não muda. A série nova é outro evento no Google: uma mudança feita à mão num dia só da série antiga não passa para ela.

**Voos nas férias (AirLabs)**: no mesmo cartão **Dias fora**, dá para cadastrar os códigos IATA dos seus voos (por exemplo, `LA3021` ou `G31234`) com a data e uma observação opcional (*Ida*, *Volta*). Com uma chave gratuita da **AirLabs** (1.000 consultas/mês, configurada em **Mais › Configurações › Integrações › Voos (AirLabs)**; a chave fica só no Home Assistant, em `segredos.json`), o app acompanha automaticamente os voos na janela da viagem (da véspera ao dia seguinte), mostra situação, horário, atraso, terminal e portão no cartão de **Férias** do **Agora** e avisa no celular se houver atraso (10 min ou mais), definição/mudança de portão ou cancelamento. Também funciona pelo chat do **CorrerIA** (`voos`, `gerenciar_voo` e `cotas`).

### Rotina que volta depois de feita

Na **Rotina**, o **Depois de feita**, em **Repete**, serve para o que conta a partir da última vez, e não de um dia fixo: "trocar a areia 3 dias depois de trocada", "passar pano 2 dias depois". Escolha em quantos dias volta e a **Primeira vez** (hoje, amanhã ou outra data).

- Na agenda fica **só a próxima vez**: um evento só, e não um por dia para sempre.
- Funciona em qualquer calendário que cria e apaga eventos. Na **Google Agenda**, que não deixa editar pelo Home Assistant, o Feito cria o evento na próxima data e apaga o antigo.
- Na Agora, ela aparece na **Rotina da casa** no dia em que vence. Se não for feita, continua lá nos dias seguintes, no alto e em vermelho ("atrasada há 2 dias").
- **Feito** (o círculo, os botões de quem fez, a ficha do evento, o Alexa ou NFC com `cronologia_feito`, ou o ResolvIA) leva a próxima vez para **hoje + N dias**, guarda o dia em "Feito em" e dá os pontos. Ela fica marcada como feita na lista de hoje ("feito por Beto · volta terça").
- **Desmarcar** (ou **Desfazer**) volta o evento para onde estava e tira os pontos.
- Já feita hoje, por outra pessoa ou em outro aparelho: o aviso diz quem fez, sem repetir os pontos.
- Duas pessoas podem ter a mesma rotina, com o mesmo nome: cada uma tem o seu **Feito**.
- Se o calendário deixar no dia uma rotina já feita (o "Feito em" dela já tem aquele dia; visto no Google), ela aparece feita ali, e não pendente. O app tira essa cópia do calendário, ou, se ela for a única, leva para a próxima data. As cópias mais antigas ficam escondidas, e a **Limpeza do Google** tira todas de lá (veja **Dados**).
- Ao editar, dá para mudar os dias e a próxima vez. Uma rotina que se repete por calendário (todo dia, dias da semana…) não vira "Depois de feita" pela edição: crie uma nova.
- Com **Levar para o ResolvIA** ligado, ela vai para a lista com a próxima data (atrasada também); concluir lá faz o mesmo que o Feito daqui.

No evento fica `Volta: 2 dias depois de feita` e `Feito em: 25/10/2026`.

O modelo fica escrito na descrição do evento, assim:

```
#remédio
Dose: 1 comprimido
Quem toma: Ana
Tomar em jejum
```

Por isso ele aparece no Google, no Outlook ou no cartão de calendário do Home Assistant, e qualquer aparelho com o CronologIA reconhece. Dá para criar um modelo à mão, escrevendo `#remédio`, `#conta`, `#rotina` ou `#manutenção` na primeira linha da descrição. **Quem toma** pode ser uma pessoa do Home Assistant, outro nome ou um pet.

Os modelos não entram na lista de compromissos da tela Agora, porque têm os cards deles. No calendário eles aparecem com o ícone do modelo e, quando feitos, com o mesmo círculo verde com ✓ da tela Agora, embaixo do horário (Manhã, Qualquer hora, 18:00); feitos em parte, o círculo preenchido até onde foi feito. **Editar** abre o formulário do modelo; em itens que se repetem, você escolhe só este ou este e os próximos.

### Revezar

Para a rotina que é cada vez de uma pessoa (lavar a louça, tirar o lixo): em **Quem faz**, toque em **Revezar** e depois nas pessoas, na ordem da vez. O número no botão é o lugar de cada uma. São duas pessoas ou mais, numa rotina que se repete.

- A vez passa quando a rotina fica **feita**, faça quem fizer: os pontos são de quem fez, e a vez vai para a próxima pessoa da ordem.
- O **Pular**, o **Amanhã** e o dia em que ninguém fez não passam a vez. O **Feito em parte** também não: a vez passa quando o resto ficar feito. O **Desfazer** devolve a vez.
- O Agora, a Tela cheia, a ficha, **Mais › Rotinas** e o Relatório dizem de quem é a vez: «vez de Beto». No Calendário, os dias que vêm já dizem de quem vai ser cada um.
- Quem sai da casa sai da ordem, e a vez vai para quem vinha depois.

A ordem fica no evento (`Reveza: Ana; Beto`). De quem é a vez fica nos dados do app, também no backup.

### Pular uma rotina

Quando uma rotina não vai ser feita dessa vez, toque nela e escolha **Pular** (ao lado do Feito). Ela sai da lista sem pontos e sem contar como feita: a que repete pelo calendário (como a que "ficou de ontem") fica marcada como **pulada**; a que volta N dias depois de feita vai para a próxima data, contando de quando vencia (nunca antes de hoje). Dá para desfazer pelo aviso ou pela tela dela.

A **manutenção** também tem **Pular**, na tela dela, ao lado do Feito: ela vai para a próxima vez (o intervalo contado do dia em que vencia, ou de hoje, se essa data também já passou), sem pontos e sem entrar no "Feito em". A que repete pelo calendário vai para a próxima. Dá para desfazer pelo aviso.

### Pular feriados

A chave **Feriados** de **Mais › Configurações › Opções** (1.192.0, vem ligada) liga tudo o que vem abaixo; desligada, o app não pede nada à BrasilAPI, nenhum feriado aparece no Agora e no Calendário, a ferramenta de feriados do CorrerIA sai e a chave **Pular feriados** some da rotina (a rotina conta o feriado como um dia qualquer; o que estava marcado volta quando você ligar de novo).

Na janela da rotina, em **Opções**, a chave **Pular feriados** faz o feriado nacional não contar: nesse dia a rotina não aparece para fazer nem fica atrasada no dia seguinte (a que volta depois de feita conta o atraso a partir do primeiro dia que não é feriado). Feita mesmo assim, aparece como feita e ganha os pontos. Os feriados aparecem no **Agora** (na folhinha, o de hoje ou o próximo nos 7 dias seguintes) e no **Calendário** (no Mês, em vermelho e com o nome; na Semana, em 3 dias e no Dia, numa linha embaixo dos dias; na Lista, ao lado do dia), sem ir para os calendários do Home Assistant. A lista vem da BrasilAPI uma vez por ano (em dezembro, também a do ano seguinte), guardada em `/data/feriados.json`; sem internet, o app calcula as datas fixas e, pela Páscoa, o Carnaval, a Sexta-feira Santa e o Corpus Christi.

### Etiqueta de encostar

Uma etiqueta NFC no pote do remédio ou na porta da área de serviço marca **Feito** com um toque do celular (1.236.0):

1. Grave a etiqueta no app Home Assistant, em **Configurações › Tags**. É preciso uma vez só por etiqueta.
2. Na janela da rotina ou do remédio, abra **Opções** e toque em **Ler agora**.
3. Encoste o celular na etiqueta. No **Editar**, ela já fica valendo; no **Adicionar**, vale ao salvar.

- **Quem encosta é quem fez**: a rotina, a dose e os pontos vão para a pessoa do celular (a do aparelho no Home Assistant), e ela recebe um aviso curto com o que foi marcado.
- **Remédio**: marca a dose mais perto daquela hora, a partir de 1 hora antes. Encostar de novo não marca outra dose.
- **Rotina**: marca a de hoje ou a atrasada. Se não é dia dela, o aviso diz quando é a próxima.
- Cada item tem uma etiqueta, e cada etiqueta é de um item: lida em outro, ela passa para ele. O **Tirar** desliga.
- Na primeira vez, o celular pergunta se pode abrir a etiqueta. Só do iPhone XS em diante a leitura funciona sem abrir nada.

### Mais puladas e Esquecidas

No fim de **Mais › Rotinas**, dois cartões ajudam a achar o que ficou para trás. **Mais puladas**: as rotinas puladas em 80% ou mais das vezes nos últimos 90 dias, e pelo menos 2 vezes (só o **Pular** conta; o **Amanhã** não). A conta é puladas ÷ (puladas + feitas), só nos dias em que era para ser; a de maior taxa primeiro, com «pulada 18 de 20 vezes (90%) em 90 dias» e quando foi feita pela última vez. **Esquecidas**: as paradas há pelo menos o dobro da frequência (uma de 30 dias sem ser feita há 60 dias ou mais), a pior primeiro, com a frequência, há quanto tempo foi feita (em vermelho) e o anel de quantas vezes foi feita das que deveria nos 90 dias; a que nunca foi feita conta desde que foi criada. Os feriados da rotina que pula feriados e os dias de **Férias** não contam, nem como pulada nem como feita. Em cada linha, **Fazer hoje** traz a próxima para hoje e **Mudar a repetição** abre o Editar; tocar no nome abre a ficha. Os cartões só aparecem quando têm alguma rotina, cada um na largura toda, um embaixo do outro; o **Procurar** vale para eles como para as seções de cima (o nome, quem faz, o lugar…), e somem na busca sem resultado e no **Selecionar**. No computador, as rotinas de cada cartão ficam em duas colunas, com a linha fina entre elas.

### Deixar para amanhã

**Feito em parte**: acima das rotinas da **Rotina da casa** (e do **Para pontuar hoje**, da lista do dia no **Calendário**, embaixo de **Rotinas, tarefas e lembretes**, e da janela **Qualquer hora**) fica a faixa **25% · 50% · 75% · Tudo**, sempre em **Tudo** de início (marcar continua como sempre). Para uma rotina feita só em parte, escolha a porcentagem e toque na letra de quem fez (ou no círculo); a faixa volta para **Tudo** em seguida. Antes de marcar, o app pergunta o que fazer com o resto: **Concluir com 50%** deixa a rotina feita hoje, só com aquela parte dos pontos (50% de +20 = +10), sem nada para o dia seguinte ("feito 50% por Davi"); **O resto amanhã** dá a quem fez só aquela parte dos pontos e o resto vai sozinho para o dia seguinte: hoje a rotina sai da lista, com o círculo preenchido até onde foi feito ("50% feito por Davi · o resto amanhã"); amanhã ela aparece com "falta 50%" e os pontos que faltam, para quem terminar (pode ser outra pessoa); no **Calendário**, o dia para onde ela foi também mostra o círculo pela metade, "falta 50%" e os pontos que faltam. As partes somam (25% hoje, 50% amanhã…); escolher mais do que falta termina a rotina. A que volta N dias depois de feita só recomeça a contar quando termina, e só esse dia entra no "Feito em"; a de dia fixo fica como "ficou de ontem" por até uma semana. **Pular** encerra assim mesmo, com os pontos da parte feita. Na janela da rotina aparece quanto foi feito, com o círculo preenchido ("50% feito hoje às 20:00 · Ana · o resto amanhã"), e, no dia do resto, as letras de quem termina com os pontos que faltam. Dá para desfazer cada parte (pelo aviso, tocando no círculo ou no **Desfazer** da janela). Um calendário que não deixa mudar eventos não aceita a parte da rotina que volta N dias depois de feita. Uma parte que ninguém terminou em 30 dias é esquecida.

Ao lado do **Pular**, **Amanhã** deixa só esta vez para amanhã, no mesmo horário: a rotina ou a manutenção de hoje (ou atrasada) sai da lista de hoje e volta amanhã, sem pontos e sem entrar no "Feito em". A que volta N dias depois de feita conta de novo do dia em que for feita. Dá para desfazer pelo aviso. A que repete pelo calendário (todo dia, toda semana) não tem o **Amanhã**: a próxima já está na agenda, então é **Pular**. Numa atrasada aparece também o **Hoje**, que traz essa vez para hoje, para ser feita hoje (também sem pontos, e dá para desfazer).

### Remédios de hoje

Fica no topo da tela Agora, separado por pessoa: horário, remédio, dose e o botão **Tomei** (para quem toma; para outra pessoa ou um pet, **Tomado**, e na tela do remédio **Ana tomou**). A dose da hora fica destacada; a que passou do tempo fica **vermelha, com o aviso no alto do card e na linha de status**. Tomada, a dose sai da lista (para o card não ficar o dia inteiro com ela). **Tomados (n)** abre, logo embaixo dele, as doses tomadas de cada pessoa, com ✓, o horário e quem marcou; tocar no ✓ desfaz. Uma dose que não vai ser tomada pode ser pulada: **Pular**, na tela do remédio. A dose pulada não fica atrasada, não avisa e sai da conta do dia; em **Tomados (n)** ela tem a marca amarela, e tocar nela desfaz. A marcação vale para todos os aparelhos na hora. Quando **todos** os remédios do dia foram tomados ("Tudo tomado"), o card desce para o fim da tela Agora; se você acabou de marcar o último ali, ele espera você sair da Agora para descer, sem pular debaixo do dedo. Desmarcar uma dose traz o card de volta para o topo.

### Quanto resta do remédio

No remédio, em **Opções**, escreva em **Tenho em casa** quantos comprimidos, cápsulas, gotas ou ml há na caixa. Cada dose tomada desconta o que a **Dose** diz («2 cápsulas», «meio comprimido»). Se a dose só diz a força («50 mg»), preencha também **Sai a cada dose**.

- Com 5 dias ou menos, o remédio aparece em **Remédios acabando**, embaixo de **Remédios de hoje**: «Acaba em 5 dias», «Acaba amanhã», «Acabou».
- **Comprei mais** soma o que você comprou.
- Desfazer o **Tomei** devolve a dose. O **Pular** não desconta.
- Os horários do mesmo remédio, da mesma pessoa, descontam da mesma caixa.
- Para parar de contar, apague o número.
- **Pôr na lista** põe o remédio na lista de compras do EconomIA (1.151.0 ou mais novo), e o mesmo botão tira. O **Desfazer** do Tirar devolve o item com a quantidade que ele tinha (1.153.6 ou mais novo). Ligue no EconomIA **Mais › Configurações › Opções › Reposição › Remédios do CronologIA**. Só o nome do remédio vai: quem toma, a dose e quanto resta ficam aqui.

### Levar para o médico

Em **Rotinas › Remédios**, no fim da lista, o **Levar para o médico** (1.236.0) monta uma folha em PDF de uma pessoa ou de um pet:

- **Em uso**: cada remédio com a dose, os horários, a repetição, as observações e, quando o app viu começar, desde quando.
- **Doses tomadas**: quantas das previstas foram marcadas no app no período. A dose que ninguém marcou conta como não tomada.
- **Parou no período**: o que a pessoa tomava e não toma mais. Se a dose mudou, a de antes aparece aqui.
- **Período**: 30 dias, 2, 3 ou 4 meses, ou **Outro**, até 4 meses.
- **Receitas**: as dos **Anexos** dos remédios da pessoa, cada uma no seu arquivo.

A folha só sai quando alguém da casa baixa: ela não vai para a IA nem para o CorrerIA. Se um calendário não responder, a janela e a folha dizem qual faltou.

### Anexos

No **Adicionar** e no **Editar** de uma **conta**, de uma **manutenção** ou de um **remédio**, a seção **Anexos** guarda arquivos: na conta, o **Boleto**, a **Fatura** e o **Comprovante**; na manutenção, a **Nota**, o **Laudo**, a **Garantia** e o **Manual**; no remédio, a **Receita** e a **Bula**. Escolha o que é, depois **Escolher arquivo** ou **Tirar foto**. Vale PDF, JPG, PNG ou WebP (o app confere pelo conteúdo, não pelo nome), até 15 MB cada e até 6 por item. Rotina, tarefa, placar, feriados e compromisso comum não têm anexos.

- No **Adicionar**, os arquivos escolhidos vão junto quando você salva. No **Editar**, entram na hora. Mudar o item de calendário leva os anexos.
- Cada arquivo mostra o rótulo, o formato, o tamanho e a data, com **Baixar** e **Apagar** (pergunta antes). Apagar o item (a série toda) apaga os anexos dele. Se o item for apagado fora do app, os anexos saem depois de 30 dias. Se o app recriar o evento (no Google, ao mudar ou marcar **Feito**), eles passam para o novo.
- Num remédio com vários horários, a receita aparece em todos.
- **Ler com a IA** (só com o **Usar IA** ligado) lê o arquivo e **sugere**: o valor, o vencimento e a repetição da conta; o intervalo e a última vez da manutenção (no **Editar**, a próxima vez); a dose e por quanto tempo do remédio. Nada vem marcado: você marca o que usar, e o **Usar** abre o **Editar** com isso, para conferir e salvar. A garantia e a validade da receita viram um **lembrete** no dia, se você marcar. A IA nunca traz número de série, IMEI, telefone, CPF, cartão ou conta bancária, nem a linha inteira do boleto. O servidor também tira essas sequências da resposta, e o texto do arquivo nunca vai para as observações.
- Depois do **Paguei** de uma conta do calendário, o app pergunta: **Quer anexar o comprovante?** **Agora não** pula.
- **Mandar ao Gemini Notebook** aparece quando o CorrerIA está conectado ao Gemini Notebook. O arquivo vai para `share/cronologia/notebook/entrada`, o CorrerIA manda, e o anexo mostra **Na fila**, **Enviado em 13/12** ou o erro. Receita e bula são dados de saúde: só vão com **Mais › Configurações › Opções › Anexos › Permitir mandar receitas ao Gemini Notebook** (vem desligada).
- Os arquivos ficam em `/data/anexos/` (uma pasta por item, com um nome que não vem do arquivo). O ZIP do **Exportar** e do **Backup na pasta share** leva a pasta `anexos/`; o **Importar** e o **Restaurar** desse ZIP trazem os anexos de volta (um backup de antes, sem a pasta, deixa os de agora).

### Manutenção da casa

Para o que se faz de tempos em tempos e conta **a partir da última vez** (trocar o filtro de água a cada 6 meses, limpar o ar-condicionado a cada 3). No calendário fica só a próxima data. **Feito** leva a próxima data para hoje + o intervalo e guarda o dia no histórico do próprio evento (**Desfazer** volta). O item aparece na tela Agora alguns dias antes de vencer (você escolhe quantos) e fica vermelho quando vence; **Todas as manutenções** mostra a lista inteira com o anel de cada prazo. Com tudo em dia e as rotinas de hoje feitas, a Agora não mostra nada da manutenção: ela fica em **Mais › Rotinas** e na agenda. A que volta só daqui a anos e a que venceu há muito tempo continuam na lista, no backup e com os anexos (1.221.0).

A **Rotina** também pode ter um **Cômodo** ("Arrumar a cama" no Quarto), que aparece como etiqueta em Mais › Rotinas e vai para a tarefa no ResolvIA. Sem equipamento, a rotina, a manutenção e o **Adicionar › Tarefa** deixam marcar vários cômodos; **Todos**, logo depois de **Nenhum**, marca a casa inteira ("Passar pano" em todos os cômodos) e, tocado de novo, desmarca. Com todos marcados, a etiqueta é uma só: **Todos os cômodos**; com mais de um (mas não todos), **Vários cômodos**, e com mais de um equipamento, **Vários equipamentos**. Quais são, abrindo o item.

Cada cômodo aparece na cor que ele tem no InventarIA (a cor vem pelo ResolvIA, 2.169.0 ou mais novo). No **Cômodo**, a bolinha na cor; marcado, o fundo clarinho e a borda na cor. A etiqueta de um cômodo só, embaixo da tarefa e da rotina, fica na cor dele; **Vários cômodos**, **Todos os cômodos** e os equipamentos continuam neutros. Em Mais › Rotinas, o **Agrupar por › Cômodo** pinta o ícone de cada grupo na cor do cômodo, e o **Quem faz**, na cor da pessoa; nas **Rotinas atrasadas por cômodo**, o ícone de cada cômodo vai na cor dele e a barra segue vermelha. Cômodo sem cor fica como antes.

Com os cômodos e equipamentos do InventarIA ligados no ResolvIA, a manutenção pode ter **vários equipamentos** (**Outro equipamento**): o cômodo vem deles e fica bloqueado. A lista dos equipamentos mostra os 10 primeiros, e o **Ver mais** traz o resto (1.169.0). No evento ficam `Equipamentos: Ar-condicionado; Geladeira` e `Cômodos: Quarto; Cozinha`, e a tarefa no ResolvIA leva todos.

**Nenhum, Casa ou Bens** (com o ResolvIA 2.62.0 e a área **Bens** do InventarIA: casa, terreno, carro): antes dos cômodos, a tarefa, a manutenção e a rotina perguntam onde. **Nenhum** (onde começa) não mostra cômodo nem equipamento; **Casa** mostra os cômodos da casa e os equipamentos dela; **Bens** mostra os bens (**Bem**), sem cômodo para escolher. O Bens não aparece como um cômodo da lista, nem no **Todos**.

## Recompensas

Um placar para quem faz mais em casa (por exemplo, você × a Aurora), na aba **Recompensas**.

- **Pontos nas tarefas**: os modelos **Rotina** e **Manutenção** têm o campo **Pontos para quem fizer** (5, 10, 20, 30, 50 ou outro valor). A repetição é a de sempre: todo dia, dia sim, dia não, a cada 3 dias, dias da semana… No evento fica `Pontos: 10`.
- **Cores**: cada pessoa aparece na cor dela, a mesma em todas as telas, nos **Gráficos**, no **Relatório** e no PDF. Mude em **Mais › Família**, na janela da pessoa.
- **Quem fez ganha**: ao marcar **Feito**, os pontos vão para quem está usando o app (o usuário do Home Assistant de cada um vira a pessoa dele). Se você marcar uma tarefa que outra pessoa fez, o aviso de baixo oferece **"Foi Ana"** para passar os pontos. Num aparelho sem usuário conhecido, o app pergunta **Quem fez?**. Quando todos fizeram juntos, toque em **Todos** (ao lado das letras, na ficha e no **Quem fez?**): cada pessoa do placar ganha os pontos inteiros, e o **Desfazer** tira de todos. Para marcar por outra pessoa sem abrir nada, ligue **Marcar por outras pessoas** (nas opções do placar, desligado por padrão): cada rotina e manutenção da tela inicial e do **Para pontuar hoje** (e, no calendário, as rotinas de hoje, as manutenções e as tarefas com pontos) ganha as iniciais de quem participa (**D**, **A**) à direita, e um toque marca como feito por aquela pessoa, com os pontos. Depois de feita, a linha mostra a inicial de quem ganhou os pontos, na cor da pessoa, ao lado dos pontos (e acompanha um "Foi Beto"). Na tela do evento aparece um botão por pessoa no lugar do Feito. A tarefa que ficou de ontem ainda pode ser marcada.
- **Placar**: os pontos de cada um no período, quem está na frente (com a coroa) e quantos dias faltam para fechar.
- **Extrato** (logo abaixo do placar e do prêmio, antes do Histórico): tudo que mexeu nos pontos **no período atual** (a semana, a quinzena, o mês ou o que você escreveu em **Outro**, como em **Configurações › Opções › Placar**), do mais novo para o mais antigo, separado por dia (cada dia fecha e abre no título, com quantas linhas; **Fechar tudo** e **Abrir tudo** ficam no título do cartão, e o **Procurar** da aba também olha o Extrato): quem ganhou (e quem marcou, se foi outra pessoa), quem tirou pontos de quem (deméritos e o ×), o que foi desmarcado, pontos que passaram de uma pessoa para outra, o Desfazer e o que veio do ResolvIA ou de uma automação. Mostra o período inteiro de uma vez. Quando o período fecha, o Extrato recomeça vazio. O Extrato de um período do **Histórico** tem o **Procurar** e o **Abrir tudo** também.
- **Pontuação errada**: no Extrato, o **×** à direita (**Tirar do placar**) tira aqueles pontos do placar; num demérito, os pontos voltam. O aviso tem o **Desfazer**. A retirada vira uma linha nova no Extrato ("Beto tirou 10 pontos de Ana"); a linha de antes continua lá. O × aparece só nos pontos do período atual que ainda estão no placar. A tarefa continua marcada como feita; só os pontos saem. Para dar os pontos a outra pessoa, desmarque e marque de novo por ela.
- **Prêmio do período**: toque em **Definir** e escolha **O mesmo para todos** (quem somar mais pontos leva) ou **Um para cada pessoa** ("Se Beto vencer: jantar fora", "Se Ana vencer: massagem"). No fechamento, quem venceu ganha o seu; empate fica registrado como empate. Dá para deixar já o do próximo período.
- **Fechamento**: o período fecha **toda semana** (no dia em que a semana começa, em **Mais › Configurações › Opções**), **a cada 15 dias**, **todo mês** ou de quanto em quanto tempo você quiser (**Outro**: até 365 dias, 52 semanas, 24 meses ou 2 anos, contados do começo do período de agora, que fica com os pontos dele). Ao fechar, o resultado vai para o **Histórico** (quem venceu, o placar e o prêmio) e para o celular de quem participa. Depois é só tocar em **Entregue** quando o prêmio for pago.
- **Na tela cheia da Agora** (em **Configurações › Opções › Placar**; começa ligado): na tela cheia da Agora, o placar no fim da coluna do **Depois**, com os pontos e quem está na frente. O placar grande fica com o espaço que sobra das linhas do **Depois**.
- **Mesada pelos pontos** (1.240.0; em **Configurações › Opções › Placar**; começa desligada; precisa do GerencIA 1.209.0 com a integração ligada): para cada pessoa, um valor fixo cada vez que o placar fecha (**Por semana**, **Por mês**…) e quanto vale **Por ponto**. Preencha só quem ganha mesada, e só um dos dois, se quiser. Quando o placar fecha, o valor vai para o **cofrinho** da pessoa no GerencIA (**Caixa › Fluxo › Cofrinhos**), uma vez só; com o GerencIA fechado na hora, vai assim que ele abrir. Os deméritos descontam, mas a mesada nunca fica abaixo de zero. No GerencIA você marca o que a pessoa gastou e o que ela quer comprar. Aqui, o cartão **Mesada** de Recompensas mostra quanto já deu neste período, o que há no cofrinho e quanto falta; na tela cheia, quanto falta aparece embaixo do placar. O app só faz a conta: o dinheiro continua com você. Se você trocar de quanto em quanto tempo o placar fecha, os dias já pagos não entram de novo.
- **Lembrete diário** (em **Configurações › Opções › Placar**): uma vez por dia, na hora escolhida (**Manhã**, **Tarde**, **Noite** ou um horário exato), o celular de quem participa (em **Quem recebe**, um botão para cada pessoa do placar; todas, no começo) recebe os pontos e quem está ganhando ("Beto na frente por 10 pontos: Beto 135 × Ana 125. Fecha em 5 dias."). Tocar no aviso abre o app na aba **Recompensas**, como o aviso do fechamento. **Testar no meu celular**, embaixo, manda agora para o seu celular. Não vai nas férias.
- **Histórico**: os últimos 10 períodos, com quem venceu, o placar e o prêmio. À direita, em cada vitória, o presente (um toque marca o prêmio como entregue e vira o círculo verde; de novo, desfaz); no empate, o círculo amarelo com o aperto de mãos (ninguém leva). Toque num deles para ver o extrato daquele período (só para consultar; um período fechado não muda mais). O extrato existe desde a 1.19.0; períodos de antes aparecem só com o resultado.
- **Pontos avulsos**: para o que não está na agenda ("lavou o carro, +20"). Em **Quem fez**, **Todos** dá os pontos inteiros a cada pessoa do placar. Saem do placar pelo ×.
- **Deméritos**: a lista do que tira pontos, como "Toalha molhada na cama −5" ou "Louça suja na pia −5". A lista se monta em **Mais › Pontuação** (o **+** abre o **Novo demérito**; com a lista vazia, também uma das sugestões ou o **Novo demérito** do fim; toque num deles para mudar os pontos ou apagar). Na aba Recompensas, quando acontecer, toque na inicial de quem foi (ou em **Todos**, quando foram todos do placar: cada um perde os pontos): desconta na hora, com **Desfazer**. Cada demérito mostra quantas vezes foi marcado no período e por quem (no computador, em duas colunas); o placar pode ficar negativo e conta os deméritos de cada um. O que já foi descontado sai pelo × no Extrato.
- **Tarefas do ResolvIA**: no ResolvIA (2.8.0 ou mais novo), ligue **Mais › Configurações › Integrações › Recompensas › Pontos nas tarefas** e, em cada tarefa, escolha **Pontos para quem concluir**. Quem concluir a tarefa no ResolvIA ganha os pontos neste placar (o ResolvIA sabe quem é pelo usuário do Home Assistant; se não souber, pergunta). Concluir aqui, no card **Tarefas com prazo**, dá os mesmos pontos, e as de hoje aparecem em **Para pontuar hoje**. A mesma tarefa no mesmo dia conta uma vez só; reabrir tira os pontos. No placar elas aparecem com "· ResolvIA". Com **Levar para o ResolvIA** ligado (veja em Tarefas do ResolvIA), as manutenções e rotinas também viram tarefas lá, e concluir no ResolvIA dá os pontos delas.
- **Para pontuar hoje** (ligue em **Configurações › Opções › Placar › Marcar pontos em Recompensas**): as tarefas e manutenções com pontos de hoje que **ainda faltam**, para marcar direto da aba (em cima, as vencidas em outro dia, como a rotina que ficou de ontem, em vermelho; depois as do período que já passou), e, no fim, **Concluídas hoje (n)**, fechada até tocar, com as de hoje já feitas, iguais às da tela inicial (quem ganhou os pontos; tocar no círculo desfaz), mais **Pontos avulsos** (uma rotina com pontos nova sai do **+** do alto). Desligado, as tarefas são marcadas na Agora e no ResolvIA.
- **Rotinas futuras**: o cartão logo abaixo do **Para pontuar hoje**, com as próximas rotinas que valem pontos, um dia embaixo do outro (com o horário e quem faz). Feita antes do dia, marque ali mesmo: conta como feita hoje.

Em **Configurações › Opções**, no cartão **Placar** (até a 1.154, em Mais › Recompensas) (que fecha e abre num toque no título, como os outros): **Usar recompensas** (ligar e desligar o placar; ligado de novo, volta com as mesmas pessoas), quem participa, de quanto em quanto tempo fecha, marcar pontos em Recompensas, se o resultado vai para o celular, o lembrete diário e a lista de deméritos. Desligado, somem os deméritos (também o evento `cronologia_demerito` e o sensor do placar em Integrações). Trocar o período recomeça a contagem no período de agora, sem apagar os pontos.

## Avisos de remédio no celular

Em **Configurações › Opções**, no cartão **Avisos de remédio no celular**, ligue **Avisar no celular** (numa instalação nova, começa desligado):

- **Na hora** de cada dose, o celular de quem toma recebe um aviso com **Tomei** e **Adiar 15 min**. Tomei no aviso marca a dose no app; Adiar avisa de novo em 15 minutos.
- **Se não tomar** (15 min, 30 min, 1 hora ou, em **Outro**, até 12 horas depois), avisa de novo, também para **quem cuida**.
- Quem não tem celular (uma criança, o gato) avisa já na hora a pessoa escolhida para ele ou, sem escolha, **quem cuida**.
- Quando a dose é marcada, o aviso some dos celulares.
- **Tocar no silencioso** (1.235.0), em **Opções**, na janela do remédio, começa desligado. O aviso da hora continua como os outros. Se ninguém marcar **Tomei**, o seguinte toca alto, como um despertador, também no celular de quem cuida: é o do atraso, o do **Adiar** ou, com o atraso em **Não**, um 30 minutos depois da dose. No iPhone, ele toca também no Não Perturbe; o app Home Assistant pede a permissão de **Avisos críticos**. No Android, toca pelo volume do despertador; para passar pelo Não Perturbe, libere o canal **alarm_stream** nas notificações do app Home Assistant.
- Na janela de cada pessoa, em **Mais › Família**, fica o **Calendário** dela: um compromisso dela vai para ele, no **De quem** do Adicionar e pelo CorrerIA ("jantar às 21h10 para a Ana"). Sem escolha, vale o calendário com o nome da pessoa, como "Pessoal (Ana)".
- Cada pessoa e cada pet tem a sua **cor** (1.213.0): mude em **Cor**, na janela da pessoa, em **Mais › Família**. A **Nova pessoa ou pet** já vem com a cor menos usada. Sem escolha, vale a cor do calendário da pessoa; sem calendário, a próxima cor livre. A cor aparece no avatar e nos botões de pessoa (Quem toma, Quem faz, Quem cuida, De quem, o placar): marcado, o fundo clarinho e a borda na cor dela. A tela continua na cor do app. O ResolvIA e o MemorIA leem essas cores e pintam os botões das mesmas pessoas.

O app olha para a pessoa, nunca para um aparelho: o aviso vai para os celulares ligados a cada pessoa no Home Assistant (os aparelhos com o app Home Assistant em **Configurações › Pessoas**, pelo nome do aparelho no app, mesmo que o rastreador tenha outro nome; um rastreador do roteador não é celular), e a tela mostra só as pessoas. Quem não tem celular (um pet, uma criança, alguém adicionado aqui) tem, na janela dele em **Mais › Família**, os **Avisos no celular**: escolha **Quem cuida** ou uma pessoa da casa. **Quem cuida** também é escolhido entre as pessoas com celular. O **Testar no celular de Ana**, na mesma janela, manda um aviso de teste: ele chega igual ao aviso de verdade, com **Tomei** e **Adiar**, e tocar num deles confirma no celular e na tela do app que o botão chegou ao CronologIA. **Testar no meu celular**, no fim, manda o mesmo teste para o seu celular. Os celulares escolhidos antes da 1.54.0 viram, sozinhos, as pessoas donas deles. Os avisos usam o app Home Assistant do celular (`notify.mobile_app_…`), no canal "Remédios" no Android, com prioridade alta. Cada remédio pode ficar sem aviso (no formulário). Com **Avisar no celular** desligado, nenhum remédio avisa: a opção some do formulário e o remédio diz **Avisos no celular desligados**.

## Avisos da agenda no celular

- **Avisar antes** (1.235.0): na janela de um compromisso, escolha **10 minutos**, **1 hora**, **1 dia** ou, em **Outro**, até 600 minutos, 72 horas ou 30 dias. O aviso traz o nome, a hora e o local. O compromisso de dia todo avisa às 9h: **No dia**, **1 dia** antes ou os dias que você escrever em **Outro**. A ficha mostra **Avisa 1 hora antes**.
- **Quem recebe**: a pessoa do calendário (em **Mais › Família**). Num calendário sem pessoa, todos da casa que têm celular ligado no Home Assistant. Quem não tem celular avisa no de quem cuida, como nos remédios.
- Num compromisso que se repete, o aviso vale para todos os dias. Ao editar **Só este**, muda só o daquele dia. Mover ou trocar de calendário leva o aviso junto. O aviso fica nos dados do app: nada é escrito no compromisso.
- Um aviso escolhido depois da hora dele não toca ao salvar.
- **Avisar quando outra pessoa mudar**: em **Configurações › Opções › Avisos da agenda no celular**, começa desligado. Quando alguém adiciona, muda ou apaga pelo app (ou pelo CorrerIA) um compromisso no calendário de outra pessoa, ela recebe «Ana mudou Dentista», com o horário de antes e o novo. Várias mudanças seguidas chegam num aviso só.
- **Bate com**: no Adicionar e no Editar, embaixo do horário, aparece o outro compromisso do mesmo calendário na mesma hora.
- Os calendários do Google e do Outlook já avisam sozinhos: neles, o **Avisar antes** não aparece, e o app não manda nada.

## Contas do GerencIA

Com o [GerencIA](https://github.com/diegozapella63/gerencia-ha) (o app de finanças da mesma família, 1.5.0 ou mais novo) no mesmo Home Assistant, as **contas a pagar, os fixos e as faturas do cartão** aparecem no card **Contas a pagar** e no calendário, no dia do vencimento. **Paguei** dá baixa no GerencIA (o fixo do mês fica pago, a fatura fica toda paga) e **Desfazer** volta. Os **avisos** do Início do GerencIA (as faturas que chegaram por e-mail para conferir, o investimento que vence logo ou venceu, os valores para atualizar, os índices parados e os benefícios para usar) aparecem no card **Avisos do GerencIA** (GerencIA 1.61.0 ou mais novo); um toque abre o GerencIA no lugar certo. O modelo **Conta a pagar** cria a conta lá (única, todo mês ou todo ano, com categoria), ou só no calendário, se você preferir.

A integração vem **desligada**: ligue em **Mais › Configurações › Integrações › Contas do GerencIA › Usar a integração**. Desligada, o CronologIA não consulta o GerencIA, e as contas de lá saem da Agora, do calendário e do Adicionar › Conta. Ligada, não há mais nada a configurar: o GerencIA deixa o endereço e uma chave em `share/gerencia/integracao.json`, e o CronologIA lê a pasta `share` (só leitura). Para cortar a ligação pelo outro lado, desligue **Mais › Outros apps** no GerencIA. No mesmo painel aparece se está conectado e dá para tirar as contas do calendário.

Com a integração ligada, o **Adicionar › Conta** cria a conta no GerencIA (sem a escolha de onde guardar), com a **Categoria** em botões, na cor de cada uma. **Último dia do mês** e **Último dia útil** (1.231.0) aparecem com o GerencIA 1.202.0 ou mais novo; lá, o último dia útil também foge do feriado.

Se a conta tem o **código do boleto ou do Pix** guardado no GerencIA (1.204.0 ou mais novo), o **Copiar código** aparece embaixo dela nas **Contas a pagar** e na ficha: um toque, e é só colar no app do banco. **Confira antes de pagar** diz quando o valor ou o vencimento do código não é o da conta. O código se guarda e se troca no GerencIA, e a IA não vê.

Na ficha de uma conta do GerencIA ainda não paga, **Pagar hoje**, **Pagar amanhã** e **Outro dia** (até um ano na frente) guardam o dia em que você vai pagar (aqui, no CronologIA; o vencimento no GerencIA fica). O cartão **Contas a pagar** diz o dia, e na **Tela cheia** a conta aparece nas **Tarefas do dia** nesse dia. Um toque no marcado tira o dia; o dia que passou sai sozinho.

Se a conta já foi paga, abra o **Outro dia** e toque no dia do pagamento, até 60 dias atrás: a conta fica paga no GerencIA naquele dia, e o **Desfazer** volta. Precisa do GerencIA 1.199.0 ou mais novo; com um de antes, só dá para escolher de hoje em diante.

## O que sai no OdisseIA

Com o [OdisseIA](https://github.com/diegozapella63/OdisseIA) (os filmes, as séries, os jogos e os livros da casa, 0.86.0 ou mais novo) no mesmo Home Assistant, os **episódios**, as **estreias** dos filmes e os **lançamentos** dos jogos da lista aparecem na agenda, no dia em que saem, até 30 dias à frente: os de hoje no **Agora**, com os de dia todo, e todos no **Calendário**. É só para ler: não tem **Feito** e não conta no número do Agora. O toque abre a ficha, com o episódio, o dia, de quem é e o **Abrir o OdisseIA**.

A integração vem **desligada**: ligue em **Mais › Configurações › Integrações › OdisseIA › O que sai na agenda**. O OdisseIA deixa a lista em `share/odisseia/integracao.json`, e o CronologIA lê de minuto em minuto.

## O tempo na agenda

Em **Mais › Configurações › Integrações › Tempo** (1.237.0). Tudo começa desligado.

- **Mostrar o tempo nos compromissos**: a linha do compromisso mostra a hora em que a chuva começa e a temperatura, como **Chuva às 16h · 27°**. Usa a primeira integração de previsão do tempo (`weather.*`) do Home Assistant, lida a cada 30 minutos. Sem a previsão da hora, vale a do dia: **Chuva no dia · 18° a 27°**. A ficha mostra também a chance de chuva. O compromisso de dia todo só tem o tempo na ficha.
- Ficam sem o tempo as reuniões pela internet (um link no **Local**), os remédios, as rotinas, as contas e os dias marcados em **Dias fora**.
- **Avisar na véspera se vai chover**: às 18h, cada pessoa recebe no celular os compromissos de amanhã com chuva, num aviso só. No calendário da casa, todos recebem. Conta como chuva a chance de 50% ou mais.
- **Avisos de tempestade**: escolha o estado e a região. O app lê os avisos do INMET a cada 30 minutos e manda **Perigo** e **Grande Perigo** para o celular de todos da casa, uma vez cada um. O que começa em mais de 3 horas espera das 7h às 22h para tocar. No alto do **Agora**, o aviso fica até acabar, com o texto e o link do INMET. O **Perigo Potencial** não aparece.

A região é a do IBGE (mesorregião), a mesma dos avisos do INMET. O app só baixa a lista pública de avisos: a sua região não sai da casa. Fonte: [INMET](https://avisos.inmet.gov.br).

## O dia da diarista

Na véspera e no dia em que a diarista vem, um cartão no **Agora** traz a mensagem pronta (1.242.0). Começa desligado.

1. Ligue **Mais › Configurações › Opções › Dia da diarista › Preparar a mensagem**.
2. Ponha a visita na agenda, com «Diarista» no título. Se na sua agenda ela tem outro nome, escreva em **Nome na agenda**.
3. Escreva o **WhatsApp da diarista**, com o DDD. Sem ele, o WhatsApp pergunta para quem mandar.

O cartão diz por onde começar (até 6 cômodos com rotina atrasada ou manutenção vencida) e o que falta comprar.

- **Mandar no WhatsApp** abre a conversa com o texto escrito. O app não manda nada sozinho.
- **Avisar na véspera** manda um aviso às 18h, com o mesmo botão, para o celular de quem tem o compromisso na agenda.
- **Pôr o pagamento no GerencIA** cria a conta com o **Valor do dia**, no dia da visita. Precisa da integração com o GerencIA.
- **O que falta comprar** vem do EconomIA 1.160.0. Lá, ligue **Mais › Configurações › Opções › Reposição › Remédios do CronologIA**.

**Guia do eSocial**: quem trabalha mais de 2 dias por semana na mesma casa é empregado doméstico, e a guia do mês vence no dia 20 do mês seguinte. Se o dia 20 não é dia útil, vence antes. O app conta os dias na agenda. Quando dão 3 ou mais por semana, em pelo menos 2 semanas do mês, o cartão mostra a guia 7 dias antes de vencer. **Já paguei** tira o aviso.

## A hora de sair

O celular avisa a hora de sair de casa para um compromisso com **Local**, com o trânsito daquele momento (1.238.0). Começa desligado.

1. No **EconomIA** (1.155.0 ou mais novo), ligue **Mais › Configurações › Integrações › Mais fontes de preço › Google Places › Hora de sair do CronologIA**. É a mesma chave do Google que ele usa no mapa das lojas.
2. Aqui, ligue **Mais › Configurações › Integrações › Hora de sair**.
3. No compromisso, preencha o **Local** e escolha em **Avisar a hora de sair, para chegar**: **Na hora**, **10 min antes**, **2 h antes** ou, em **Outro**, até 12 horas antes.

- Embaixo da escolha aparece o lugar que o Google achou. Se for outro, escreva no **Local** a rua, o número e a cidade.
- Meia hora antes de sair, a contagem aparece na tela bloqueada, no iPhone com iOS 17.2 e no Android 16 ou mais novos. Nos outros, chega um aviso comum. Se o trânsito muda, ela muda calada; se piora 5 minutos ou mais, toca de novo.
- Na hora de sair, o aviso toca, com o botão **Abrir o mapa**.
- Com um voo acompanhado no mesmo dia, que sai até 8 horas depois do começo do compromisso, o aviso traz o horário, o terminal e o portão.
- Recebe a pessoa do calendário; no calendário da casa, todos. Vale também nos calendários do Google e do Outlook.
- A conta sai de casa, de carro: nos dias marcados em **Dias fora**, não avisa. O compromisso de dia todo e a reunião pela internet também não têm o aviso.
- Se o trânsito não vier até uma hora antes de chegar, o celular avisa que não conseguiu.

**O que vai para o Google**: só o texto do **Local** e o endereço da casa, pelo EconomIA. O nome do compromisso e de quem ele é não saem daqui. Cada compromisso usa até 10 consultas, e o EconomIA para antes do limite grátis do mês.

## A noite

Com a integração **Google Health** do Home Assistant, o **Agora** mostra quanto cada pessoa dormiu e de que horas a que horas. O toque abre a ficha com o que o aparelho mediu: o sono profundo, leve e REM, o tempo acordado, os batimentos em repouso, a oxigenação e a respiração. Só a noite que acabou hoje aparece.

1. No Home Assistant, configure a integração **Google Health** com a conta do Google de cada pessoa.
2. Aqui, ligue **Mais › Configurações › Integrações › Google Health › A noite no Agora** (vem desligado; o cartão só aparece com a integração no Home Assistant).
3. Embaixo da chave, confira o aparelho de cada pessoa. **Não mostrar** tira a pessoa do cartão.

O sono de cada pessoa só aparece no CronologIA: não vai para a IA, para o CorrerIA nem para os outros apps.

## Tarefas do ResolvIA

O [ResolvIA](https://github.com/diegozapella63/resolvia-ha) guarda as tarefas nas listas do próprio Home Assistant (`todo.*`), e o CronologIA lê essas mesmas listas.

A integração vem **desligada**: ligue em **Mais › Configurações › Integrações › Tarefas do ResolvIA › Usar a integração**. Desligada, nenhuma tarefa aparece no CronologIA (Agora, calendário, Para pontuar hoje e Adicionar › Tarefa), o **Levar para o ResolvIA** para e tira as tarefas que tinha posto na lista (a escolha fica guardada para quando ligar de novo), e os pontos que o ResolvIA manda não contam. O ResolvIA 2.15.0 ou mais novo mostra em Recompensas que a integração está desligada aqui.

Se o ResolvIA estiver com **Controlar prazos** desligado (2.15.0 ou mais novo), o **Adicionar › Tarefa** daqui também não oferece prazo: a tarefa entra sem data. As datas das tarefas de lá viram só informação: nenhuma aparece como atrasada nem no calendário, **Mostrar no calendário** some de Integrações e a outra opção vira **Tarefas na Agora**. Se o ResolvIA usar os **Cômodos do InventarIA** (2.28.0 ou mais novo), as tarefas mostram o cômodo (na Agora e na tela da tarefa) e o **Adicionar › Tarefa** pede o cômodo também; o ResolvIA guarda a escolha. Com os **equipamentos** ligados lá (2.29.0 ou mais novo), o mesmo vale para os equipamentos (um ou vários, ResolvIA 2.31.0 ou mais novo): com equipamento, o cômodo vem dele e fica bloqueado. Quando várias listas começam com o mesmo nome (as da Alexa, "Notas e Rotinas do Alexa Shopping list" e "… To-do list"), o Adicionar › Tarefa mostra só o que muda (Shopping list, To-do list) e, embaixo, o nome completo da lista escolhida.

Nas listas cuja integração não aceita data (as da Alexa, a Shopping list), o ResolvIA 2.58.0 ou mais novo guarda o prazo com ele, e essas tarefas também aparecem aqui com o prazo. Com o ResolvIA 2.59.0 ou mais novo, o **Adicionar › Tarefa** daqui também pede o prazo nessas listas ("Guardado no ResolvIA: a lista não aceita data."): ele vai para o ResolvIA, e não para a lista.

Com a integração ligada, as tarefas **com prazo** aparecem:

- no card **Tarefas com prazo** da tela Agora: as atrasadas em vermelho, até serem feitas, as de hoje e as de amanhã, com o quadradinho de **Concluir** (e **Desfazer**). As de hoje que você concluir ficam com ✓;
- no calendário, no dia do prazo (ou no horário, se tiver), com o nome da lista;
- tocando numa delas: a janela de editar do próprio ResolvIA (com o ResolvIA 2.140.0 ou mais novo, já aberto uma vez); sem ele, a ficha daqui, com prazo, lista, observações e **Concluir** / **Reabrir**.

Nas tarefas que valem pontos (com o placar ligado), o card mostra um botão com a inicial de cada pessoa: tocar em **D** conclui a tarefa e dá os pontos para o Beto, sem perguntar; o **Todos** dá os pontos a cada pessoa do placar. O quadradinho conclui do jeito de sempre (para quem está usando o app, ou pergunta **Quem fez?**).

**De quem é cada lista**: com o ResolvIA 2.42.0 ou mais novo, se escolhe lá, em **⋯ › Personalizar › De quem é**; aqui, em **Mais › Configurações › Integrações › Tarefas do ResolvIA**, cada lista só mostra de quem é. O que estava escolhido aqui vai sozinho para o ResolvIA na primeira vez. Com um ResolvIA mais antigo, cada lista tem **De quem é** aqui mesmo: **Todos** (o padrão) ou uma pessoa da casa. A lista de uma pessoa (por exemplo, "Tarefas da Ana") só aparece no CronologIA dela, na Agora, no calendário, em Para pontuar hoje e no Adicionar › Tarefa. Quem é quem vem do usuário do Home Assistant ligado a cada pessoa. Num aparelho cujo usuário não é uma pessoa da casa (um tablet da cozinha, por exemplo), aparecem todas. Para pedir algo a outra pessoa, ligue **Criar tarefas nas listas dos outros** (no mesmo painel, desligado por padrão): o **Adicionar › Tarefa** passa a oferecer também as listas dela, marcadas com o ícone de pessoa e o aviso de quem é. A tarefa criada aparece só para ela.

Com **Mais › Configurações › Integrações › Tarefas sem prazo na Agora** ligado, o card mostra também as tarefas pendentes sem data (e as das listas que não aceitam prazo), num grupo **Sem prazo** depois das que têm prazo.

A ordem segue a **repetição** de cada tarefa no ResolvIA (2.9.1 ou mais novo): primeiro as que voltam **todo dia**, depois a cada 2 dias, a cada 3, toda semana… e por último as que não se repetem. Nas que têm prazo, a data vem antes; no mesmo dia, vale a mesma ordem. Cada tarefa mostra a repetição embaixo do nome ("+5 · todo dia · Casa") e na ficha ("Volta todo dia depois de concluída").

Para criar, use **Adicionar › Tarefa**: nome, lista do ResolvIA, prazo (dia, ou dia e horário, ou sem prazo) e observações. A tarefa entra direto na lista do Home Assistant e aparece no ResolvIA na hora; o app lembra a última lista usada. Listas que não aceitam prazo (as do Alexa, por exemplo) recebem a tarefa sem data.

Concluir aqui marca a tarefa como feita no Home Assistant, então ela aparece concluída no ResolvIA na hora, e a **repetição** do ResolvIA ("volta 3 dias depois de feito") continua funcionando. O prazo, as observações e a repetição se mudam no ResolvIA. Prazo é só o que alguém definiu: listas que não deixam definir prazo recebem a data da própria integração (a Problem List da Análise dos Dispositivos põe ali desde quando o aparelho está fora do ar), e essas datas não viram tarefa com prazo. Se no ResolvIA você desligar os **Prazos** de uma lista, aqui ela também fica de fora.

Em **Mais › Configurações › Integrações › Tarefas do ResolvIA** aparece **Conectado ao ResolvIA** com a versão (o ResolvIA 2.5.1 ou mais novo avisa que está instalado pela pasta `share`; sem ele, o app lê as listas do Home Assistant do mesmo jeito), quantas listas e tarefas com prazo há, e você escolhe quais listas entram (deixe de fora, por exemplo, uma lista de problemas de dispositivos; as deixadas de fora ficam no fim, em **Ocultas (n)**) e se elas aparecem no calendário.

### Trazer uma lista para o CronologIA

O caminho contrário: em **Mais › Configurações › Integrações › Tarefas do ResolvIA › Trazer uma lista para o CronologIA**, escolha uma lista do ResolvIA. Aparece cada tarefa como ela vai virar uma **Rotina da casa**:

- a que se repete no ResolvIA ("volta 2 dias depois de concluir") vira **Depois de feita** com os mesmos dias; a que não se repete vira **Só uma vez**;
- os **pontos** da tarefa no ResolvIA vão junto, e as observações também (com o ResolvIA 2.185.6 ou mais novo, também as de uma lista da Alexa, que ficam guardadas nele);
- os **anexos** não vão junto: a tarefa que tem um vem desmarcada e diz isso;
- a data: o prazo da tarefa (com o horário, se tiver), também o que o ResolvIA guarda numa lista que não aceita data; sem prazo, hoje. Uma tarefa que se repete e está atrasada continua atrasada (fica em vermelho na Agora); uma que já foi concluída e vai voltar começa na data em que voltaria (com o ResolvIA 2.185.5 ou mais novo; com um de antes, hoje mais os dias da repetição).

Desmarque o que não quiser trazer (o que já tem uma rotina com o mesmo nome e o que tem anexo vêm desmarcados), escolha o calendário e toque em **Trazer**. As tarefas trazidas **saem da lista do ResolvIA**, junto com a repetição e os pontos delas lá (no ResolvIA 2.11.0 ou mais novo), para não ficarem duplicadas. Se a lista não deixar apagar, elas ficam lá também. As tarefas que o próprio CronologIA leva para o ResolvIA (Levar para o ResolvIA) não aparecem.

### Levar para o ResolvIA

As **manutenções** e as **rotinas da casa** podem aparecer também como tarefas numa lista do ResolvIA. Em **Mais › Configurações › Integrações › Tarefas do ResolvIA › Levar para o ResolvIA**, escolha a lista das **Manutenções** e a da **Rotina da casa** (podem ser a mesma, como a **Casa**, ou uma para cada; **Nenhuma** não leva). Cada uma vira **uma** tarefa na lista dela:

- com a **próxima data**: na manutenção, o próximo vencimento; na rotina, a próxima vez de hoje em diante (com o horário, se a rotina tiver); a de só uma vez que ficou por fazer continua na lista, atrasada;
- com os **pontos** que ela vale (o troféu aparece no ResolvIA 2.9.0 ou mais novo);
- nas notas, "Manutenção do CronologIA" ou "Rotina da casa do CronologIA" (o ResolvIA esconde a marcação técnica `[cr:…]` que vai junto).

**Concluir no ResolvIA vale como Feito aqui**: a manutenção ganha a próxima data, a rotina de hoje fica marcada, e quem concluiu ganha os pontos no placar (o ResolvIA sabe quem é pelo usuário do Home Assistant, ou pergunta **Quem fez?**). Logo depois, a tarefa volta para a lista, pendente, com a data seguinte. **Foi Ana** passa os pontos; **Desfazer** (ou reabrir a tarefa) desfaz aqui também. Concluída por um caminho sem nome (a tela do Home Assistant ou o Alexa), a tarefa conta como feita, sem pontos.

**Com um dos dois apps fechado** (uma atualização, por exemplo), os pontos, o prazo, o cômodo e a repetição que um manda ao outro esperam ele abrir, por até 7 dias, com o ResolvIA 2.185.5 ou mais novo. O que espera não vai no backup, e o **Começar do zero** tira.

O nome, a data, as observações e os pontos continuam sendo do CronologIA: mude aqui, no evento, que a tarefa acompanha. Tocar na tarefa no ResolvIA (ou na ficha de um item do InventarIA) abre o Editar daqui, numa janela por cima de lá. **Apagar** a tarefa no ResolvIA tira da lista até a próxima data (numa lista sem notas, se houver outra aberta com o mesmo nome, ela passa a ser a tarefa); cópias abertas da mesma tarefa saem sozinhas, fica uma; escolher **Nenhuma** tira todas, e trocar de lista leva para a nova; se a lista mudar de id no Home Assistant, o Levar segue com ela. Essas tarefas não se repetem no card **Tarefas com prazo** daqui, porque já estão nos cards de manutenção e de rotina. A lista precisa aceitar criar e editar tarefas (uma **Lista de tarefas local** do Home Assistant serve; as do Alexa, não).

## Remédios no EconomIA

O EconomIA pode escolher um remédio cadastrado aqui para a **Reposição** dele (o que comprar de novo de tempos em tempos), com **Remédios do CronologIA** ligado nas Opções de lá. Vão só o nome, a dose e quantas vezes ele aparece; quem toma, não.

## MemorIA no Agora

Com o [MemorIA](https://github.com/diegozapella63/memoria-ha) (o app de anotações da mesma família, 1.13.0 ou mais novo) no mesmo Home Assistant, a **Agora** ganha um card com a folha do MemorIA que vale agora, desenhada como no MemorIA (a espiral, o papel do bloco, a letra de mão quando ela está ligada lá): o bloco, desde quando ("desde 18:00", ou "desde ontem às 22:00" quando começou antes da meia-noite) e o texto da folha. Um texto comprido aparece recolhido, com **Ver mais**; as caixas marcadas (☑) aparecem riscadas. Só a folha de agora: as próximas ficam no MemorIA. Tocar abre o MemorIA.

Valem os horários do MemorIA: os de cada folha (os trechos), os de cada bloco e os períodos (manhã, tarde, noite). Cada pessoa vê os blocos dela e os de todos, como na Agora do MemorIA; o CronologIA pergunta ao MemorIA pela pessoa que está olhando. Vale o relógio do celular de quem olha, o mesmo do Agora do MemorIA (mesmo viajando, em outro fuso). O card se atualiza sozinho a cada minuto e quando chega o próximo horário. Com o **Fica no Agora** do MemorIA (1.14.0), o card diz até quando a folha vale; passado esse tempo, o card some até a próxima. As caixas marcadas no Agora do MemorIA aparecem riscadas. Sem nada valendo agora, o card não aparece.

Vem **desligado**: ligue em **Mais › Configurações › Integrações › MemorIA › Trechos no Agora**. Ali aparece se está conectado ou o que deu errado. Não há mais nada a configurar: o MemorIA deixa o endereço e uma chave em `share/memoria/integracao.json`, e o CronologIA só lê. Desligado, o CronologIA não consulta o MemorIA.

## CorrerIA

O [CorrerIA](https://github.com/diegozapella63/correria-ha) junta os apps da casa no **WhatsApp** e em **qualquer IA com MCP** (o Claude, o Gemini, o ChatGPT…): dá para perguntar o que tem hoje, criar um compromisso, marcar o remédio como tomado ou a rotina como feita, sem abrir o app.

1. Aqui, ligue **Mais › Configurações › Integrações › CorrerIA › Usar com o CorrerIA** (vem desligado; não depende do **Usar IA**, porque quem pensa é a IA do CorrerIA ou a IA conectada a ele).
2. No app **CorrerIA**, conecte o WhatsApp ou uma IA com MCP (o passo a passo está na documentação dele). Ele acha o CronologIA sozinho.

Pelo CorrerIA dá para:

- ver o resumo de agora: os compromissos de hoje e de amanhã, os remédios de hoje, as rotinas da casa, as contas perto do vencimento (as do GerencIA também, com a integração ligada), a manutenção, o placar e as férias;
- buscar na agenda de um período, ver os calendários, o que está cadastrado (remédios, rotinas, contas e manutenções) e o placar com o extrato;
- criar um compromisso ou lembrete, ou um remédio, uma rotina da casa (também a de **Revezar**), uma conta a pagar ou uma manutenção, com as mesmas regras do **Adicionar** daqui (o calendário padrão, ou um com o nome do modelo); o que se repete todo mês, também no último dia do mês ou no último dia útil;
- dizer quanto resta de um remédio, somar uma compra e pôr na lista de compras do EconomIA;
- mudar e apagar um evento (num que se repete: só este dia, este e os próximos ou a série toda), também a **repetição** de uma rotina, de um remédio ou de uma conta, deste dia em diante (ou parar de repetir);
- ver os **Apagados** dos últimos 30 dias e trazer de volta o que saiu por engano; quando há cópias antigas de rotinas no Google, ver quais são e tirar;
- marcar ou cancelar as **Férias** (as rotinas, as tarefas e a manutenção pausam; os remédios continuam);
- marcar um remédio como tomado, uma rotina ou manutenção como feita ou uma conta como paga (a do GerencIA, também num dia que já passou), dizer em que dia você vai pagar uma conta do GerencIA, desfazer, pular uma rotina ou um remédio e dar pontos avulsos ou um demérito.
- ver e mudar as **opções** (a semana começa no domingo ou na segunda, o Local e observações, as listas do ResolvIA de fora, o calendário padrão, os sensores e as integrações), os ajustes das **Recompensas** (ligar o placar, quem participa, o período e o lembrete), os **avisos dos remédios** (o atraso e quem cuida) e as **pessoas e pets**;
- escolher as listas do **Levar para o ResolvIA**, **trazer tarefas do ResolvIA** como rotinas, devolver ao placar os pontos que acabaram de sair, **criar um backup** e ligar ou desligar o **Criar backup sozinho**;
- pôr ou tirar o **prêmio** do placar (deste período ou do próximo; o mesmo para quem vencer ou um para cada pessoa) e marcar um prêmio como **entregue**;
- tirar uma linha do **Extrato** do placar ou passar os pontos para outra pessoa, e criar, mudar e apagar os **deméritos**;
- mudar de uma vez quem faz, os pontos ou os cômodos de várias rotinas, manutenções ou remédios, como o **Selecionar** de Mais › Rotinas;
- ver os próximos **feriados** nacionais (ou os de um período) e ligar ou desligar o **Pular feriados** de uma rotina;
- ver as rotinas **mais puladas** e as **esquecidas**, como os dois cartões do fim de Mais › Rotinas (o resumo e o «o que tem agora» falam da mais esquecida).

As mudanças aparecem na tela na hora, e quem ganha os pontos é quem fez (ou a pessoa que conectou). No **Extrato** do placar, o que veio pelo CorrerIA diz por onde ("pelo WhatsApp", "pelo Claude"). O cartão mostra quando foi usado pela última vez.

Ligado, o CronologIA grava `share/cronologia/correria.json` com o endereço dele e uma chave própria (guardada em `/data/correria.key`); o CorrerIA usa essa chave. Desligar apaga o arquivo e a chave deixa de valer na hora. Restaurar, importar e começar do zero ficam só na tela.

O CorrerIA só recebe as ferramentas do que está ligado aqui (1.192.0): sem o placar, nenhuma de pontos, prêmios, extrato ou deméritos (a de Recompensas fica só para ligar o placar); sem o ResolvIA, nada de levar ou trazer tarefas; sem os Feriados, nada de feriados nem do Pular feriados; sem o **Usar IA**, nada de ler foto ou PDF. O arquivo diz o que está ligado em `recursos`:

| `recursos` | A chave daqui |
|---|---|
| `recompensas` | **Opções › Placar › Usar recompensas** (ligado e com quem participa) |
| `remedios` | sempre ligado (não tem chave) |
| `manutencao` | sempre ligado (não tem chave) |
| `contas` | sempre ligado (as contas daqui; as do GerencIA seguem a integração com o GerencIA) |
| `feriados` | **Opções › Feriados** |
| `resolvia` | **Integrações › ResolvIA** |
| `ia` | **Integrações › Usar IA** |
| `anexos` | sempre ligado (os Anexos das contas, manutenções e remédios) |

**O ano da casa** (1.241.0): com `ano: 2026`, a ferramenta `indicadores` devolve só o resumo daquele ano, `{app, ano, desde, ate, feito: {n, um, muitos}, pessoas, meses, mais}`, para a página **O ano da casa** do CorrerIA; o histórico guarda os dias desde que a casa o tem.

**Indicadores pelo CorrerIA** (1.194.0): a ferramenta `cronologia_indicadores` é a fonte do CorrerIA para «análise», «como estamos» e «o que piorou». Ela dá os números de agora com o sinal (bom, ruim ou neutro): `feito_esperado` (rotinas e manutenções feitas de quantas esperadas nos 30 dias até ontem, em %), `rotinas_atrasadas`, `manutencoes_vencidas`, `doses_esquecidas` e `doses_atrasadas` (30 dias), `contas_atrasadas` e `contas_14_dias`; e, desde a 1.195.0, `manutencoes_14_dias` (as que vencem de hoje até daqui a 14 dias, sem as vencidas) e `compromissos_7_dias` (os eventos sem modelo dos calendários à vista, de hoje até daqui a 7 dias, sem os que já acabaram), com sinal neutro (é aviso, não notícia ruim) e o detalhe com as 3 primeiras pelo nome e quando («Dentista hoje às 15:00; Natação amanhã e mais 2»; um calendário que não respondeu também aparece ali). Os ids em `_7_dias` e `_14_dias` entram no «O que acaba / vence logo» do CorrerIA; o `mensal` (até 12 meses: `feito_esperado`, `doses_esquecidas`, `doses_atrasadas`, `doses_no_horario`); e as `pessoas` (`feitas_30_dias` e, com o placar, `pontos_30_dias`). Com `graficos: true`, também a série curta de cada gráfico (`quem_faz`, `doses`, `feito_esperado` e, com o placar, `pontos`), com a frase. Só números, nomes de pessoas e, no detalhe dos que vêm logo, o nome das próximas.

**Anexos pelo CorrerIA** (1.193.0): a ferramenta `cronologia_anexos` só lista: o item, o nome, o rótulo (Boleto, Nota, Receita…), o formato, o tamanho e a data de cada arquivo, nunca o que está escrito neles.

**Adicionar pelo CorrerIA** (1.151.0): no CorrerIA, o **Adicionar** ao lado do **Tela cheia** lista os apps da casa; aqui, ele cria um **Compromisso**, uma **Tarefa** (só com uma lista do ResolvIA que aceita tarefas novas), um **Remédio**, uma **Conta**, uma **Rotina**, uma **Manutenção**, os **Dias fora** (1.209.0: uma janela com De e Até, as mesmas datas de **Mais › Família**), uma pessoa ou pet da **Família** ou um **Demérito** (só com o placar ligado). Abre a mesma janela do **+** daqui, com o que ela traz de início, por cima do CorrerIA. Salvo, a janela fecha e o CorrerIA diz «Salvo no CronologIA»; o Voltar, o Esc e o toque fora fecham (com algo mudado, vem antes a pergunta **Salvar as mudanças?**). O CorrerIA sabe o endereço da tela depois que o CronologIA é aberto uma vez; antes disso, ele abre o CronologIA com a janela do tipo já aberta.

Na **Tela cheia** do CorrerIA, o **Conversar** mostra em vermelho quantas mensagens você não leu (1.221.0). As **Anotações** fecham sozinhas no tempo de **Recolher a Conversa sozinha**, até 120 minutos.

**Ler foto ou PDF** (1.110.0, com o CorrerIA 1.24.0): mande no CorrerIA a foto de um convite, de um bilhete, de uma receita ou um PDF e peça para pôr na agenda. A IA do CronologIA lê (precisa do Usar IA ligado) e o CorrerIA mostra os compromissos que achou para você escolher o que criar.

## Atalho no celular

Para abrir o CronologIA direto da tela inicial do celular (Android), sem passar pelo menu do Home Assistant: em **Mais › Configurações › Opções › Atalho no celular**, toque em **Copiar** embaixo do **Caminho** (algo como `/app/a1b2c3d4_cronologia`). No app do Home Assistant, abra **Configurações › Aplicativo complementar › Gerenciar atalhos** e, em **Atalho fixado**, escolha o tipo **Painel**, cole o caminho e dê um nome. O ícone vai para a tela inicial e abre o app direto. Fora do Home Assistant o cartão não aparece.

## Sensores e automações

Com **Criar sensores** ligado (em **Mais › Configurações › Integrações › Sensores no Home Assistant**; vem desligado, e desligar tira os sensores), o app cria no Home Assistant:

- `sensor.cronologia_remedios_hoje`: quantas doses faltam hoje, com `tomados`, `pulados`, `total`, `atrasados`, `proximo` e `pendentes`;
- `binary_sensor.cronologia_remedio_atrasado`: ligado quando alguma dose passou do tempo (classe "problema");
- `sensor.cronologia_proximo_remedio` (1.198.0): a hora da próxima dose de hoje (classe "timestamp"), com `remedio`, `dose`, `quem` e `minutos` (quanto falta); sem outra dose hoje, fica desconhecido;
- `sensor.cronologia_rotinas_pendentes`: quantas rotinas da casa faltam hoje, com `feitas`, `total`, quantas faltam de `manha`, `tarde` e `noite`, e `pendentes`;
- `sensor.cronologia_rotinas_atrasadas` (1.198.0): quantas rotinas estão atrasadas agora, o mesmo número dos **Gráficos**, com `itens` (a `rotina`, `quem` faz e o `periodo`);
- `sensor.cronologia_manutencoes_vencidas`: quantas manutenções venceram, com `vencidas` e `proximas`;
- `sensor.cronologia_proxima_manutencao` (1.198.0): o dia da próxima manutenção que ainda não venceu (classe "date"), com `titulo` e `dias` (quantos faltam);
- `sensor.cronologia_proximo`: quando começa o próximo compromisso com horário dos calendários que aparecem (nos próximos 2 dias; os de dia inteiro, os remédios, que têm o sensor deles, e os já marcados como feitos ficam de fora), com `titulo`, `fim`, `local`, `calendario`, `minutos` (quanto falta) e `agora` (o que está acontecendo); sem nada pela frente, fica desconhecido;
- `binary_sensor.cronologia_ferias`: ligado no modo férias, com `de` e `ate` (as férias marcadas, mesmo antes de começar);
- `sensor.cronologia_placar` (com o placar ligado): quem está na frente, com `pontos` de cada um, `premio`, `periodo` e `termina`;
- `sensor.cronologia_ia_hoje`: os pedidos à IA de hoje, com erros, limite e tokens estimados (veja **Uso da IA**).

Os nomes aparecem como **CronologIA: remédios a tomar hoje**, **CronologIA: próximo remédio** e assim por diante. Os que contam doses, rotinas e manutenções têm `state_class: measurement`: o Home Assistant guarda o histórico longo e desenha o gráfico de estatística (1.198.0). Quando o Home Assistant reinicia, ele esquece os sensores; o app confere a cada 5 minutos e, se sumiram, manda todos de novo (1.198.0).

Exemplos de automação:

```yaml
# na hora do remédio, a Alexa do quarto lembra (com offset: "-00:10:00", 10 minutos antes)
triggers:
  - trigger: time
    at:
      entity_id: sensor.cronologia_proximo_remedio
actions:
  - action: notify.alexa_media_quarto
    data:
      message: "{{ state_attr('sensor.cronologia_proximo_remedio', 'quem') or 'Pessoal' }}, hora de tomar {{ state_attr('sensor.cronologia_proximo_remedio', 'remedio') }}."
```

```yaml
# de férias: a casa em modo ausente
triggers:
  - trigger: state
    entity_id: binary_sensor.cronologia_ferias
    to: "on"
actions:
  - action: alarm_control_panel.alarm_arm_away
    target:
      entity_id: alarm_control_panel.casa
```

```yaml
# às 20h, se ainda falta rotina, a Alexa lembra
triggers:
  - trigger: time
    at: "20:00:00"
conditions:
  - condition: numeric_state
    entity_id: sensor.cronologia_rotinas_pendentes
    above: 0
actions:
  - action: notify.alexa_media_sala
    data:
      message: "Ainda faltam {{ states('sensor.cronologia_rotinas_pendentes') }} rotinas hoje."
```

Os eventos abaixo funcionam com os sensores ligados ou não.

Para marcar algo como feito de fora do app (uma automação; para uma etiqueta NFC, use a **Etiqueta de encostar**), dispare o evento `cronologia_feito`:

```yaml
action: event.fire
data:
  event_type: cronologia_feito
  event_data:
    nome: Trocar o filtro de água
```

Uma manutenção com esse nome fica feita (e vai para a próxima data); uma rotina ou um remédio de hoje com esse nome fica marcado. Com `quem: Ana`, os pontos vão para ela (e, se houver dois itens com o mesmo nome, vale o dela). Uma etiqueta NFC para cada pessoa resolve.

Para marcar um **demérito** de fora do app (uma rotina da Alexa, uma etiqueta NFC no quarto), dispare `cronologia_demerito` com o nome do demérito e de quem foi:

```yaml
action: event.fire
data:
  event_type: cronologia_demerito
  event_data:
    nome: Toalha molhada na cama
    quem: Beto
```

## Outlook, Google e Alexa

- **Outlook**: pelo **MS365 Calendar** (HACS), que cria calendários normais no Home Assistant e, com a opção de editar, deixa criar e mudar eventos por aqui. Precisa de um registro de app no Microsoft Entra (Azure), gratuito; desde 2024 isso pede uma conta de trabalho/escola ou um diretório do Entra. A outra forma é publicar o calendário no Outlook na web (Configurações › Calendário › Calendários compartilhados) e adicionar o link ICS como **Calendário remoto**: só leitura, atualizado uma vez por dia.
- **Google Agenda**: integração oficial do Home Assistant, atualizada a cada 15 minutos.
- **Alexa**: a Alexa grava eventos na agenda vinculada no app dela (Google, Outlook ou Apple). Se essa mesma agenda estiver no Home Assistant, o que você pedir por voz aparece aqui depois da próxima atualização do HA.

## Eventos de mensagens e fotos

No botão **Adicionar**:

- **Colar mensagem**: cole o convite, a mensagem do WhatsApp ou o e-mail ("consulta com a Dra. Paula quinta às 15h"). A IA encontra datas, horários e locais. Aberto do Novo › Evento, o Voltar, o X e a seta voltam para o evento (o Escolher fotos ou PDF e o Digitalizar abrem a galeria e a câmera direto dali); aberto pelo Trazer eventos, voltam para as opções.
- **Escolher fotos ou PDF**: prints, convites, cartazes, ou um PDF (um convite, uma escala). No app Android do Home Assistant é uma foto por vez (limitação da versão atual do app); use **Mais fotos** na revisão para juntar outras.
- **Digitalizar com IA**: abre a câmera dentro do app para fotografar um cartão de consulta ou um convite, com lanterna e várias fotos seguidas.
- **Arquivo .ics**: convite de e-mail ou exportação de outra agenda (também em **Mais › Configurações › Dados**).

Você revisa título, data e horário de cada evento e escolhe o calendário antes de adicionar. Se o calendário recusar algum, ele fica na janela, com o motivo.

No Novo de uma **Tarefa**, um **Remédio**, uma **Conta**, uma **Rotina** ou uma **Manutenção**, o mesmo **Trazer de
mensagem ou foto** lê um item daquele tipo e preenche a janela: o prazo da tarefa; a dose, os horários e por quantos
dias do remédio (da receita ou da caixa); o valor, o vencimento e se repete da conta (do boleto); o horário ou a parte do
dia e os dias da rotina; o A cada e a última vez da manutenção. O que a mensagem não diz fica como estava. Confira e
toque em **Adicionar**. Sem nada daquele tipo na mensagem, o aviso diz e o texto fica para você mudar.

### IA

**Usar IA** (em **Mais › Configurações › Integrações › IA**) liga ou desliga tudo o que usa IA. Ligada, dá para escolher uma IA do Home Assistant **Para conversar** (a Conversa, o Falar e as mensagens coladas) e outra **Para ler fotos e PDFs** (Escolher fotos ou PDF, Digitalizar com IA e a Conversa com uma foto ou um PDF; começa **Igual à de conversar**). Assim uma IA mais barata, como o Claude Haiku, responde as perguntas, e uma mais caprichada, como o Claude Sonnet, lê as fotos. No Home Assistant, cada uma é uma tarefa de IA da integração (por exemplo, Anthropic › Adicionar tarefa de IA), com o seu modelo. Desligada, somem do **Adicionar** o **Colar mensagem**, o **Escolher fotos ou PDF** e o **Digitalizar com IA**, e o app não chama a IA. O **arquivo .ics** continua em **Mais › Configurações › Dados**. Começa ligada.

**Claude e Gemini pelo CorrerIA** (1.196.0): com o **CorrerIA** ligado aqui (**Mais › Configurações › Integrações › CorrerIA**) e, no app CorrerIA, a chave do Claude ou do Gemini com **Os apps podem usar estas chaves** ligado, as caixas **Para conversar** e **Para ler fotos e PDFs** mostram também **Claude (pelo CorrerIA)** e **Gemini (pelo CorrerIA)**, ao lado das IAs do Home Assistant. A chave fica só no CorrerIA: o CronologIA pede por ele, com a chave da ligação dele com o CorrerIA, e as fotos e os PDFs vão junto (até 5 de cada vez, 20 MB ao todo). O limite de pedidos de cada app (o padrão é 200 por dia) fica no CorrerIA, em **Configurações › Integrações › Chaves para os apps**. Se o CorrerIA for desligado aqui ou a chave sair de lá, o cartão diz que a IA escolhida não está mais disponível e o app fica sem IA até você escolher outra: nunca troca de IA sozinho. Na caixa, ela continua escolhida, só pelo nome, que cabe inteiro no celular (1.196.1); o porquê fica no alto do cartão. Os avisos: «Limite do dia no CorrerIA, tente em …», «O CorrerIA não deixou: confira Chaves para os apps no CorrerIA» e «A IA pelo CorrerIA não respondeu». No **Uso da IA**, essas chamadas aparecem como **Claude pelo CorrerIA** e **Gemini pelo CorrerIA**, com os tokens e o custo estimado (em dólar) que o CorrerIA informa; o consumo de todos os apps fica no **Uso da IA** do CorrerIA.

**Uso da IA** (logo abaixo, em Mais › Configurações › Integrações): cada mensagem ou foto lida é um pedido à IA do Home Assistant. Como o Home Assistant não informa tokens nem custo, o CronologIA conta os pedidos e estima os tokens pelo tamanho do texto (uns 4 caracteres por token). Mostra hoje, os últimos 7 dias e o mês, um gráfico por dia (toque numa barra para ver o dia), a dobra **Onde ver o consumo e o saldo** (fechada de início) com o link para o consumo exato de cada IA em uso (a de conversar e a de ler fotos): o Gemini no Google AI Studio, o Claude no Claude Console (o saldo dos créditos, em Billing) e a OpenAI no painel dela; e, no fim, os **Últimos pedidos**, cada um com o nome do tipo (Ler mensagem colada, Ler fotos e PDF, Ler anexo de conta, remédio ou manutenção, Ler arquivo pelo CorrerIA, Informações médicas e Conversa por chat). Os mesmos nomes vão para o Uso da IA do CorrerIA, como «CronologIA: Ler fotos e PDF». O sensor `sensor.cronologia_ia_hoje` traz os pedidos de hoje, com erros, limite e tokens estimados, para um painel ou uma automação. Os números ficam em `/data/uso_ia.json` (120 dias). No computador, o cartão ocupa a largura toda: o histórico à esquerda e os **Últimos pedidos** à direita, já abertos (1.217.0).

O CronologIA não tem IA própria e não guarda chave de API. Ele usa a ação `ai_task.generate_data` do Home Assistant, então funciona com a integração de IA que você configurar lá, e dá para trocar quando quiser:

| Integração | Observação |
|---|---|
| Anthropic (Claude) | Precisa de chave da API da Anthropic. Lê fotos. |
| OpenAI | Precisa de chave da API da OpenAI. Lê fotos. |
| Google Gemini | Costuma ter uma cota gratuita. Lê fotos. |
| Ollama | Roda um modelo local na sua rede, sem custo e sem mandar nada para fora. Para fotos, use um modelo que entenda imagens (por exemplo `qwen2.5vl` ou `gemma3`). |

Para configurar:

1. Em **Configurações > Dispositivos e serviços > Adicionar integração**, escolha a integração e siga os passos.
2. Na página da integração, adicione uma **tarefa de IA** (AI Task). Para ler fotos, escolha um modelo que entenda imagens.
3. No CronologIA, abra **Mais › Configurações › Integrações › IA do Home Assistant** e escolha essa IA. "Padrão do Home Assistant" usa a IA preferida definida em **Configurações > Sistema > Geral**. Toque em **Verificar de novo** para conferir se ela está pronta.

Na hora da leitura, o app copia a foto por alguns segundos para `media/cronologia/ia-temp`, chama a IA pelo Home Assistant e apaga a cópia em seguida. A IA recebe a data e o fuso de hoje para entender "amanhã" ou "quinta".

Sem IA configurada, todo o resto funciona normalmente, inclusive importar arquivos .ics.

## Memória da IA

Em **Mais › Configurações › Integrações › Memória da IA** (com o Usar IA ligado) você escreve o que a IA deve lembrar em toda conversa: "o café é sempre o da marca azul", "a feira é no sábado". É **uma memória só, da casa, compartilhada por todos os apps** da família: o que você escreve aqui vale na Conversa e na leitura por IA dos outros apps, e o que foi escrito neles aparece aqui, com o nome do app. Cada frase tem o **Apagar**. São até 60 frases de 240 letras.

A memória fica na pasta share do Home Assistant (`share/familia/memoria_ia.json`), fora dos apps: funciona com um app só instalado, e não precisa do CorrerIA. Ela não entra no Exportar nem no Começar do zero de um app (é de todos); apague as frases pelo cartão.

## Dados

Em **Mais › Configurações › Dados**, como nos outros apps:

- **Exportar**: **Tudo (ZIP)**, com os dados do app (`cronologia.json`), os eventos de cada calendário em .ics (do último ano aos próximos 13 meses), `eventos.csv` e `pontos.csv` para o Excel; **Eventos (CSV)**; **Dados completos (JSON)**; e **Agenda (.ics)**, escolhendo os calendários e o período (em **Outro**, o **De** e o **Até**, até 2 anos por vez). O ZIP e o JSON levam também os remédios, as rotinas, as contas e as manutenções dos calendários, para voltarem num **Restaurar** ou num **Importar** (1.221.0). No .ics, o que se repete vai uma vez só, com a repetição, os dias apagados e os dias mudados.
- **Backup na pasta share**: o **Criar backup** grava o mesmo ZIP em `share/cronologia`, que você acessa pela rede do Home Assistant; o **Ver backups** abre a lista, com o **Restaurar** de cada um. Se um calendário não responder na hora, o backup é criado sem ele, e o aviso diz qual. Se o calendário não mostrar as manutenções para daqui a mais de um ano, o aviso também diz. O **Criar backup sozinho** vem ligado (1.230.0): sem nenhum backup nos últimos 7 dias, o app cria um. Ficam os 10 últimos. Se um calendário não responder, o app espera por ele até um dia antes de criar sem ele. Com menos de 2 GB livres no Home Assistant, nenhum é criado, e a tela **Dados** avisa; o botão **Criar backup** continua valendo.
- **Apagados** (1.231.0): o que você apagou pelo app nos últimos 30 dias, na tela, no **Selecionar** ou pelo CorrerIA, com o nome, o que era e o dia em que saiu. O **Trazer de volta** cria de novo no mesmo calendário, com a repetição, a hora, quem faz, os pontos, as observações, os dias que tinham saído, os anexos e o que já estava marcado. Uma série volta com o último ano e com o que vem pela frente. O dia que você apagou de uma série volta como um evento só daquele dia. Se o calendário não existe mais, escolha outro. O que foi apagado fora do app (no Google, no próprio Home Assistant) não aparece. A lista não vai no Exportar nem no Criar backup.
- **Limpeza do Google** (1.231.0): só aparece quando há cópias antigas de rotinas. São as que ficaram no Google quando uma rotina **Depois de feita** mudou de dia, e que o app já esconde. **Ver as cópias** mostra o nome e o dia de cada uma, e **Tirar do Google** apaga todas, depois de confirmar. Antes de apagar, o app lê o calendário de novo, e só sai o que continua sendo cópia. As rotinas de verdade, as marcações e os pontos ficam. As cópias não vão para os **Apagados**.
- **Importar**: **Escolher arquivo** traz os dados do app de um .zip ou .json do CronologIA (nome e cor das agendas, preferências, pessoas e avisos, placar e marcações) e cria de novo, nos calendários, os remédios, as rotinas, as contas e as manutenções que faltarem. O que já está no calendário não se repete, e os outros eventos não mudam. O que mudou de dia ou de horário depois do backup fica como está: a tela mostra os dois horários, e o **Adicionar** põe também o do backup. Num calendário do Google, o que mudou de nome há mais de 30 dias pode voltar também com o nome de antes. Se algum não voltar, a tela diz qual e por quê. São até 2.000 de cada vez em cada calendário: fazer de novo traz o resto. Um arquivo quebrado ou de outro app é recusado antes de mexer nos dados. Um backup de antes da 1.221.0 traz os dados do app, sem esses eventos. O **Escolher .ics** traz os eventos de um .ics (um convite, outra agenda); o que já está no calendário vem desmarcado.
- **Versões anteriores**: o app guarda sozinho uma cópia dos dados a cada 10 minutos de uso e antes de cada importação, restauração ou começo do zero. Ficam as 3 automáticas e, à parte, as 3 de antes mais recentes: as cópias automáticas nunca tiram a de antes de uma mudança. **Importar**, **Versões anteriores**, **Ver backups** e **Começar do zero** aparecem só para quem administra o Home Assistant. A cópia de antes guarda também os anexos. Sem espaço no disco para ela, o app avisa e não muda nada.
- **Se o arquivo dos dados estragar** (a luz que caiu no meio de uma gravação, o cartão com defeito): o app guarda uma cópia dele ao lado (`cronologia.json.ilegivel-20261222-221000`, que ele nunca apaga), volta sozinho à versão anterior mais nova que abre e avisa no alto do **Agora**: **Os dados não abriram**, com o **Ver versões** e o **Entendi**, que tira o aviso para a casa toda. Sem nenhuma versão que abra, nada é gravado por cima até você restaurar um backup, importar um arquivo ou começar do zero; até lá, o Exportar e o Criar backup ficam desligados.
- **Com o disco cheio**, uma faixa no alto de toda tela avisa que o que você mudar não fica guardado. O app tenta guardar de novo sozinho, a cada 30 segundos.
- **Onde ficam os dados**: os eventos nos calendários; os ajustes do app em `/data/cronologia.json` (veja abaixo).
- **Começar do zero** (só com o Home Assistant no ar): **Apagar tudo** (depois de confirmar) apaga tudo, menos as configurações: o que o app pôs nos calendários ligados aqui (as rotinas, os remédios, as contas e as manutenções, a série toda), as marcações de **Tomei, Paguei e Feito**, o placar (pontos, prêmios, histórico e extrato) e a lista dos **Apagados**. Os compromissos que você criou fora do app (no Google, no Outlook, no próprio Home Assistant) ficam, mesmo nesses calendários. Ficam também os calendários escondidos e os que não deixam o app apagar, as pessoas, os deméritos e as preferências. Antes, uma cópia vai para **Versões anteriores**, com tudo o que vai ser apagado: restaurar essa versão cria esses eventos de novo (os que já estão lá não se repetem). Se um calendário não deixar apagar algum, a tela diz qual ficou.

Os eventos ficam nos próprios calendários (no Home Assistant, no Google, no Outlook…). O app guarda o nome, a cor e a visibilidade de cada calendário, as preferências (com as pessoas e pets e quem recebe os avisos de cada um), as marcações de **Tomei, Paguei e Feito** dos últimos 120 dias, os avisos já enviados, quanto resta de cada remédio, de quem é a vez nas rotinas de revezar e o placar (pontos do último ano, prêmios e histórico), em `/data/cronologia.json`, que entra no backup do Home Assistant. Os **Apagados** ficam em `/data/apagados.json`, com os anexos deles em `/data/apagados`. O histórico das manutenções fica no próprio evento. O tema (Sistema, Claro ou Escuro) e o modo do calendário (mês, semana…) são escolhidos por aparelho.

## Segurança

Da tela para o Home Assistant, o app só repassa comandos de calendário (`calendar.*`): ler eventos, criar, editar e apagar. Por conta própria, o servidor do app faz só isto: lê as pessoas (`person.*`), os celulares (`notify.mobile_app_*`) e as listas de tarefas (`todo.*`), marca uma tarefa como feita ou não quando você toca em Concluir, cria, atualiza e tira as tarefas das manutenções e rotinas na lista escolhida em **Levar para o ResolvIA** (só quando ligado, e só nessa lista), apaga da lista as tarefas que você trouxer em **Trazer uma lista** (avisando o ResolvIA pelo evento `resolvia_esquecer`), envia os avisos de remédio, publica os sensores acima (só com **Criar sensores** ligado) e escuta os eventos `mobile_app_notification_action` (botões dos avisos), `cronologia_feito`, `cronologia_demerito` e `cronologia_pontos` (do ResolvIA). Com o **Tempo** ligado, lê a previsão (`weather.*`) do Home Assistant e a lista pública de avisos do INMET. Com a **Hora de sair** ligada, manda ao EconomIA o **Local** dos compromissos em que você escolheu o aviso. Ele não lê nem controla nenhuma outra entidade da casa. Com o **CorrerIA** ligado, o app responde também na rede interna dos apps (`/api/integracao/ferramentas`), só com a chave de `share/cronologia/correria.json`, e faz por ali só o que a tela faz.

O Home Assistant só deixa o CronologIA abrir as pastas dele (`/data`, `share/cronologia` e `media/cronologia`), a Memória da IA (`share/familia`) e os avisos que os outros apps deixam em `share`. Nenhum outro programa roda dentro do app.

## Busca rápida e mudanças sem salvar

**Abrir tudo e Fechar tudo**: na linha do campo de busca das Configurações, à direita, um toque fecha todos os cartões abertos, de todas as abas (**Fechar tudo**), ou abre todos (**Abrir tudo**); o aparelho lembra, como no toque em cada um. Nas janelas com dois campos que fecham ou mais, o mesmo fica logo abaixo do título, à direita.

Nas **Configurações** e na **Memória da IA**, um campo no alto da lista filtra enquanto você escreve, sem diferenciar acento e maiúscula. Nas Configurações, ele procura nos cartões de todas as abas. O X limpa o campo. Em **Mais › Rotinas**, o campo do alto procura nas rotinas, nos remédios e nos outros cadastros.

Numa janela com **Salvar**, se você mudou algo e toca no X, no Cancelar, fora da janela ou no Voltar, o app pergunta **Salvar as mudanças?**. **Descartar** fecha sem salvar e **Salvar** salva. Tocar fora da pergunta continua editando; o Voltar de novo fecha sem salvar.

**Aba nova pela barra lateral**: no computador, o botão do meio do mouse (ou Ctrl + clique) numa linha da barra lateral abre aquela tela numa aba nova do navegador, dentro do Home Assistant.
