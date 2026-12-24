---
title: "CLI do WhatsApp: receba, responda e envie (co whatsapp) | ConnectOnion"
description: "Uma CLI do WhatsApp que se vincula por QR code. Receba mensagens em JSON, responda, envie arquivos e gerencie grupos pelo terminal."
heading: "CLI do WhatsApp (`co whatsapp`)"
source: "30f9aed75d81"
anchors: ["whatsapp-cli-quick-start","read-this-before-you-link-a-number","why-not-the-official-api","setup","the-directory","which-message-a-reply-answers","photos-documents-and-voice-notes","voice-notes-as-text","joining-a-group-its-earlier-messages","sending-to-a-group-by-its-name","mentioning-someone-in-a-group","groups-when-the-bot-answers","sending-needs-the-listener-running","upgrades-reach-the-listener","a-new-person-check-the-number-save-a-name-then-send","reading-a-chat-back-your-own-side-included","sending-photos-and-files","the-protocol-snapshot","environment","use-from-an-ai-agent"]
---

Transforme um número do WhatsApp em um diretório de arquivos. Cada mensagem que o número recebe, inclusive em grupos que uma pessoa criou e em que o adicionou, vira uma linha em um log e um arquivo em uma fila; qualquer coisa capaz de ler um arquivo pode responder. São os mesmos nove verbos do `co feishu`, em outra plataforma.

## Início rápido da WhatsApp CLI

Use um número exclusivo. Execute `co whatsapp listen` e escaneie o QR code em Dispositivos conectados. Deixe o processo ativo e execute `co whatsapp receive` em outro terminal.

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic                  # a system library pip cannot supply; see Setup
co whatsapp listen                     # scan the QR once; every message → ~/.co/inbox/whatsapp/
co whatsapp receive                    # next message as one JSON line
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p       # one command per message, stdout is the reply
```

Em um projeto com `.co/host.yaml`, `consume` responde somente aos remetentes que o `trust:` dele admite e informa ao comando quem é o remetente (`CO_CALLER_ADDRESS`, `CO_CALLER_TRUST`). Adicione pessoas com `co trust add whatsapp:+<phone>`; veja [Quem pode fazer o quê](https://github.com/openonion/connectonion/blob/main/docs/network/who-may-do-what.md).

## Leia isto antes de vincular um número

Isto vincula um **dispositivo conectado**, o mesmo mecanismo do WhatsApp Web: o celular continua sendo a conta, e este computador vira um dos quatro dispositivos que ele permite ao lado dele. Isso tem duas consequências que vale conhecer antes de escanear qualquer coisa.

**Use um número reservado para isto.** Nunca um número pessoal, nunca o número principal de um funcionário. Um dispositivo conectado vê todas as conversas em que o número está, então apontá-lo para um número pessoal faz as conversas privadas dessa pessoa passarem pela sua fila e, se você ligar um agente a ela, por um modelo. Compre um chip ou use um aparelho de reserva.

**Os termos do WhatsApp não cobrem isto.** O uso automatizado do cliente de consumidor contraria a Política de Mensagens Comerciais, e a Meta bane números por isso. Ninguém pode prometer que um número vai sobreviver. Esse é o preço da única coisa que a API oficial não consegue fazer, e é por isso que este é um extra que você escolhe instalar, e não algo instalado por padrão.

## Por que não a API oficial

A WhatsApp Cloud API é o caminho com suporte e é realmente melhor, até você precisar de grupos. Ela não consegue entrar em um grupo criado por uma pessoa; não existe nenhum endpoint para entrar. Ela só pode criar grupos próprios, limitados a 8 participantes, e criá-los exige uma Official Business Account, concedida por mérito e solicitada por meio de um provedor de soluções. Se o seu uso é "um bot fica no grupo de clientes que já criamos e responde quando o mencionamos com @", a Cloud API não tem caminho para isso. Este comando tem.

Use a Cloud API sempre que puder: mensagens individuais com clientes, notificações, qualquer coisa que você entregaria aos seus próprios usuários.

## Configuração

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

O extra instala o neonize, que importa `python-magic`, uma *ligação* com a biblioteca de sistema `libmagic`. O pip instala a ligação; a biblioteca a que ela se liga vem do sistema operacional. Por isso, `pip install 'connectonion[whatsapp]'` dá certo e o primeiro `co whatsapp listen` ainda assim para, citando a libmagic e o comando para a sua plataforma. Instale-a uma vez e isso não volta a acontecer.

Um QR code aparece no terminal. No celular, vá em **Configurações → Dispositivos conectados → Conectar dispositivo** e escaneie-o. O pareamento fica guardado em `~/.co/inbox/whatsapp/session.db` (ou onde `WHATSAPP_SESSION` indicar), e esse arquivo *é* o dispositivo conectado: copie-o e você copiou o dispositivo; apague-o e o dispositivo é desvinculado. Ele é criado com modo 0700, como o resto da caixa de entrada.

**Não está diante dessa tela?** O QR muda a cada 20 segundos, mais ou menos, e precisa ser visto. Em vez dele, peça um código, com o número do celular que fará a vinculação:

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

O código pode ser enviado como texto simples a quem estiver com o celular. Se o WhatsApp se recusar a emitir um, por exemplo porque o número não tem conta, `listen` para com código de saída 3 e o motivo do WhatsApp. `--phone` não pode ser combinado com `--restart`, porque o código é mostrado em primeiro plano.

```bash
co whatsapp check                # says what is missing, if anything
```

`check` sai com código 3 e aponta o que falta: o extra, um dispositivo não vinculado ou uma implementação de protocolo incluída tão antiga que pode começar a falhar.

## O diretório

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

Idêntico ao de todos os outros provedores: a [DD-063](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/063-one-directory-three-verbs.md) descreve a interface, e [feishu.md](feishu.md) documenta os verbos por completo, porque aqui eles se comportam do mesmo jeito.

`chat` é o JID do grupo (`1203630000000@g.us`) em uma mensagem de grupo e o JID da outra pessoa (`447700900123@s.whatsapp.net`) em uma direta, então, nos dois casos, `reply` chega aonde a pergunta foi feita.

### A que mensagem uma resposta se refere

Uma resposta recebida traz `quoted` (id, remetente, texto, tipo, `from_me`) e, logo depois do `text`, um `reply_to` de uma linha:

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

Uma reação diz `↩ reacting to …`, com o texto da mensagem em que ela está, tirado do seu próprio log. `co whatsapp log` acrescenta a linha às respostas guardadas antes de ela existir. Leia `text` e `reply_to` juntos antes de agir com base em uma resposta curta.

## Fotos, documentos e mensagens de voz

Uma mensagem de mídia chega com `kind` definido pelo que ela é (`image`, `video`, `audio`, `document`, `sticker`), e os bytes são baixados assim que ela chega, em `media/`. O registro cita o arquivo:

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

Assim, um consumidor que recebe isto pode abrir o arquivo, e um que não sabe ler imagens pode ao menos dizer qual arquivo está deixando de ler.

Um documento mantém a própria extensão (`3EB0….pdf`, não `.bin`), e o registro traz em `media.name` o nome com que ele foi enviado (#2853).

**Na chegada e também depois.** O arquivo é baixado assim que a mensagem chega, porque o WhatsApp retira a mídia dos próprios servidores depois de um tempo. O registro também guarda o que um download posterior precisa (`attachments`: o caminho do arquivo nos servidores do WhatsApp, a chave e os hashes), então um arquivo que o processo de escuta perdeu pode ser baixado depois:

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

Isso não precisa de um processo de escuta: é uma solicitação HTTPS ao servidor de mídia do WhatsApp e uma descriptografia local, com todos os hashes conferidos. O comando sai com código 4 quando o WhatsApp não tem mais o arquivo e com 1, e outra frase, para uma mensagem sem mídia ou recebida antes de o co guardar as chaves (#2853). A chave está em `received.jsonl`, que tem modo 0700, como o resto da caixa de entrada; quem puder lê-lo pode abrir esse arquivo.

**Quando falha, ele diz.** Um arquivo expirado ou inacessível deixa `{"media":{"error":"…"}}` no registro e uma linha em `log`, e não grava nenhum arquivo: um documento de zero bytes é pior que um erro, porque um consumidor o lê como um documento vazio.

**Arquivos grandes.** Na chegada, o processo de escuta não baixa nada acima de 64 MB, para que uma caixa de entrada não encha o disco em que está. Um registro assim diz `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}` e mantém as chaves. `co whatsapp download` transmite direto para o disco em vez de manter o arquivo na memória, então é possível baixar um documento de até 2 GB, o teto do WhatsApp (é assim que as pessoas enviam um vídeo sem compressão); `--max-size 500M` define um limite menor. Arquivos acima de 100 MB imprimem o progresso a cada 100 MB, e nenhum arquivo parcial fica para trás se alguma verificação falhar (#3079).

**O que `kind` significa.** Ele indica o que uma pessoa enviou: `text`, `image`, `audio` e assim por diante. O WhatsApp também anexa metadados de entrega às mensagens (`messageContextInfo` em quase toda mensagem de grupo e um `senderKeyDistributionMessage` na primeira vez que alguém escreve em um grupo). Esses metadados nunca definem o tipo. Até a #1858, definiam, e 46% das mensagens de grupo de um usuário chegaram como `kind: "messagecontextinfo"`, então um consumidor que respondia só a `text` as pulava. Um quadro que não traz nada além desses metadados não é uma mensagem e não é registrado. Antes da #1837, ele era registrado, e, como a primeira mensagem de verdade do remetente tem o mesmo id, ela era então descartada como duplicata.

### Mensagens de voz em texto

Uma mensagem de voz chega como `kind: "audio"`, sem palavras, então um agente não tem a que responder. Inicie o processo de escuta com `--transcribe` e cada mensagem de voz é convertida em texto quando chega: a transcrição vai em `text`, com `transcribed: true`, antes de a mensagem entrar na fila, então um consumidor a lê como lê um texto digitado. Fica desativado a menos que você ative, porque cada mensagem de voz chama um modelo e gasta créditos. Quando a transcrição falha, o registro fica como estava, com `media.transcript_error`, e o arquivo `.ogg` continua lá. A flag é mantida em `listen --restart` e nas atualizações automáticas.

```bash
co whatsapp listen --transcribe
```

## Ao entrar em um grupo: as mensagens anteriores

Quando alguém adiciona este número a um grupo com a opção do WhatsApp de compartilhar mensagens recentes ativada, o celular da pessoa envia, cerca de um segundo depois, um pacote criptografado com essas mensagens. O processo de escuta o baixa, abre e grava cada mensagem em `received.jsonl` com o próprio remetente, horário e tipo e `"history": true`. Nenhuma entra na fila, então nada responde a uma pergunta feita antes de a conta estar lá; `co whatsapp log --chat <id>` as mostra. As fotos e os documentos nelas mantêm o que `download` precisa. O pacote em si também é registrado (`kind: "history"`), com quantas mensagens continha ou por que não puderam ser lidas. Só são aceitas entradas desse grupo (#2853).

O neonize (e o whatsmeow) não consegue abrir esses pacotes, então o próprio co faz isso. A derivação da chave ("Group History") e a carga comprimida com zlib vêm de um cliente de código aberto que implementa o lado do envio; elas ainda não foram conferidas com um pacote de um celular real. Se a chave estiver errada, a verificação do MAC falha, e o registro do pacote informa isso: nada é adivinhado.

## Envie para um grupo pelo nome

`co whatsapp group ls` pergunta ao WhatsApp, pelo processo de escuta, em quais grupos esta conta está e imprime o id do chat, a quantidade de membros e o nome de cada um. Um grupo que não aparece é um em que a conta não está, e ela não pode enviar para lá: a conta envia como o dispositivo conectado, então precisa ser membro.

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` tenta primeiro um contato salvo, um id de chat e um número de telefone e depois o nome de um grupo. Um nome exato, sem diferenciar maiúsculas de minúsculas, tem prioridade; caso contrário, vale o único grupo cujo nome contém o texto. Quando mais de um grupo corresponde, nada é enviado e os candidatos são listados, porque uma mensagem enviada ao grupo errado não pode ser desfeita. Nesse caso, use o id do chat.

## Mencione alguém em um grupo

`--mention` faz o WhatsApp notificar uma pessoa, como tocar no nome dela depois de `@` no celular. Informe um número de telefone com código do país, um id de chat ou o nome de um contato salvo, uma vez por pessoa:

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

O WhatsApp notifica somente as pessoas listadas nas menções da mensagem. Um número de telefone digitado como `@61411111111` no texto é listado para você, mas um nome salvo ou um LID digitado ali não é; `--mention` lista os três. `@<number>` é acrescentado no início do texto para quem ainda não aparece nele, então as outras pessoas do grupo veem para quem é a mensagem. Uma menção acompanha texto, ainda não uma imagem ou um arquivo, e um número e um LID não podem ser mencionados na mesma mensagem. As outras caixas de entrada recusam `--mention` e não enviam nada. O processo de escuta precisa rodar a 1.9.9a1 ou posterior; um mais antigo é recusado antes que qualquer coisa seja enviada.

## Grupos: quando o bot responde

Em um grupo, `mentioned` é verdadeiro quando a mensagem menciona o número vinculado com @, responde a algo que ele disse ou escreve o número dele no texto. Em uma mensagem direta, é sempre verdadeiro. Defina `mention_only` no canal e o agente responde só a essas; deixe desativado e ele responde a tudo no grupo.

Até a conexão estar ativa, o número ainda não é conhecido, então nada em um grupo conta como dirigido a ele. Um canal com `mention_only` fica em silêncio nesse momento, em vez de responder a todo mundo.

## O envio precisa do processo de escuta em execução

O WhatsApp permite uma conexão por dispositivo conectado. Não há endpoint REST para onde enviar: cada byte vai pelo socket que o `co whatsapp listen` mantém aberto, e um segundo processo que abrisse a mesma sessão apresentaria a mesma identidade de dispositivo e tiraria a conexão do processo de escuta.

Por isso, `co whatsapp send` e `co whatsapp reply` não se conectam. Eles gravam o texto em `outbox/`, o processo de escuta o pega e envia, e a resposta volta pelo mesmo caminho. Sem um processo de escuta em execução, eles iniciam um em segundo plano antes, como faz o `receive` (#1860). Antes disso, 5 dos 7 envios com falha de um usuário foram uma espera de 30 segundos por um processo de escuta que ninguém tinha iniciado. Se o processo de escuta não conseguir iniciar, ou iniciar e nunca responder, `send` avisa:

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

"Nothing was sent" é uma promessa, e ela é cumprida. Antes que a falha seja impressa, a solicitação é retirada de `outbox/` em um único passo atômico; o processo de escuta assume uma solicitação com o mesmo tipo de passo, então exatamente um dos dois fica com ela. Se o processo de escuta chegou primeiro, `send` espera a resposta dele em vez de informar uma falha. Uma solicitação cujo remetente não existe mais (encerrado, ou já avisado há muito tempo de que falhou) é descartada pelo próximo processo de escuta, com uma linha em `log`, e nunca é enviada com atraso.

Assim, `send` e `reply` funcionam sem o extra instalado enquanto houver um processo de escuta em execução. Sem processo de escuta e sem o extra, nada poderia ser enviado, então eles saem na hora com código 3 e imprimem o comando do pip, como faz o `check`.

## Como as atualizações chegam ao processo de escuta

Um processo de escuta fica em execução por muito tempo, e atualizar o `co` não muda o código que um processo em execução já carregou. O de um usuário rodou desde 21 de setembro ao longo de seis versões. O download de mídia acrescentado no dia 22 nunca rodou para ele, então toda foto que alguém enviou chegou sem arquivo, enquanto `check` dizia que estava tudo bem (#1859). Isto vale para o `listen` de todos os provedores, não só o do WhatsApp.

- O processo de escuta registra em `listener.json` a versão com que começou.
- Uma vez por minuto, ele a compara com a versão instalada. Depois de uma atualização, ele se reinicia no mesmo lugar (mesmo pid, mesmo arquivo de sessão, sem parear de novo), esperando até não haver nenhum envio em andamento. O log diz `installed 1.8.9b15, running 1.8.9b13: restarting`. O WhatsApp guarda as mensagens de um dispositivo offline e as entrega na reconexão, então nada se perde no intervalo.
- `check` mostra as duas versões enquanto elas forem diferentes.
- Um processo de escuta reiniciado ou iniciado automaticamente mantém as flags com que o anterior foi iniciado (`--raw`), registradas em `listener.json` (#1882). Antes, um substituto voltava sem elas, e o arquivo bruto e os nomes reais paravam em silêncio.
- Todo encerramento do processo de escuta deixa uma linha em `log`: `stopped by SIGTERM`, `stopped by listen --restart (pid N)` ou a exceção. `--restart` para um processo de escuta que roda em primeiro plano (em um painel do tmux, por exemplo) e inicia o novo em segundo plano; ele avisa que fez isso.
- O processo de escuta em segundo plano inicia no diretório da caixa de entrada, então um checkout do connectonion no diretório em que você executou o comando nunca é o que ele carrega (#1878). Uma reinicialização é tentada uma vez por versão instalada: se as versões continuarem diferentes depois dela, o log informa isso e não há nova tentativa.
- Um processo de escuta iniciado antes de isto existir não consegue se reiniciar sozinho. `check` diz `listener started before version tracking`, e um comando o substitui:

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

O novo processo de escuta roda no Python do `co` que você digitou, não importa de qual instalação o antigo rodava (um venv separado fica como está e simplesmente deixa de ser usado). Por isso, esse `co` precisa do extra do whatsapp. Sem ele, `--restart` sai com código 3 e o comando de instalação e deixa o processo antigo em execução, em vez de pará-lo e não iniciar nada (#3001).

## Uma pessoa nova: confira o número, salve um nome e depois envie

Com o celular de um cliente novo, um agente pode descobrir se o número tem WhatsApp e de quem é e salvá-lo com um nome antes que qualquer coisa chegue à pessoa (#2964).

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** imprime uma linha JSON por número. Ele consulta os servidores do WhatsApp, com as mesmas consultas que a sincronização de contatos de um celular faz, e não envia nada à pessoa, então é seguro executá-lo sem supervisão. Como o `send`, ele passa pelo processo de escuta e inicia um se não houver nenhum em execução.

- `on_whatsapp: false` é uma resposta, não um erro: a linha informa isso, e o comando sai com código **4** quando algum número não tem conta. O código 2 indica um número que não é um número; 1, um processo de escuta que não respondeu.
- `name` vem dos contatos sincronizados deste dispositivo: fica vazio para quem nunca escreveu para este número. `business` é um nome comercial verificado, `about` é o texto Recado do perfil, `has_photo` é se há uma foto de perfil visível para esta conta (uma foto oculta pelas configurações de privacidade aparece como false).
- Os números levam o código do país (`+61412345678`, `0061…`). Um número que começa com 0 é recusado, a menos que `--country AU` diga como lê-lo, porque `0412345678` enviado como está indica outra conta ou nenhuma, e isso pareceria exatamente "não está no WhatsApp". `--country` segue as regras de discagem do próprio país (a Itália mantém o 0). Essa é a única parte que precisa do extra `whatsapp`; sem ele, `--country` explica como instalá-lo, e os números escritos com o código do país funcionam como estão.

**`contacts add WHO --name NAME [--note TEXT]`** salva um nome, localmente, em `~/.co/inbox/whatsapp/contacts.json`. WHO é o `jid` que `lookup` imprimiu ou um número de telefone. `contacts ls` lista os contatos (jid, nome, nota), e `contacts rm NAME|JID|NUMBER` esquece um deles. Um nome significa uma pessoa, então um nome já em uso é recusado.

O nome salvo é o que `chats`, `ls` e `log` mostram para essa pessoa e o que o processo de escuta grava como `sender_name` nas mensagens novas. Ele também vale quando a pessoa escreve de um grupo que a identifica por LID, que não tem nenhum dígito em comum com o número dela: o mapa de LIDs da sessão liga os dois. `log --sender "Alex Example"` a encontra por ele.

**`send` aceita um nome salvo ou um número de telefone**, além de um id de chat. Um número de telefone, ou um contato salvo pelo número em vez do jid, é verificado antes: o processo de escuta pede a conta ao WhatsApp e envia para o jid que ele fornece, ou recusa com `+61498765432 is not on WhatsApp, so nothing was sent` e sai com código 1. `sent.jsonl` registra o jid.

## Releia uma conversa, com o seu lado incluído

`co whatsapp log --chat <id> --since 2d` imprime as mensagens dessa conversa nos últimos dois dias, da mais antiga à mais nova, e entre elas o que esta conta disse: as respostas que o `co` enviou (de `sent.jsonl`) e o que o dono digitou no celular (de `own.jsonl`), cada uma marcada com `"from_me": true` e listada uma vez. Um envio que falhou não é listado. `--sender` restringe às mensagens de outra pessoa, então deixa as nossas de fora (#3001).

## Envie fotos e arquivos

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

Um cartão de avaliação, a captura de um mapa ou um roteiro renderizado antes viravam um muro de texto, e texto cheio de dados é exatamente o que as pessoas pulam em um chat de grupo (#1856).

- `--image PATH` envia uma foto: JPEG, PNG ou WebP, de até 16 MB, exibida direto na conversa. Qualquer outro tipo, ou uma imagem maior, vai como `--file`.
- `--file PATH` envia qualquer arquivo de até 100 MB como documento, com o nome e o tipo dele, então o celular oferece abri-lo.
- O texto é a legenda. Ela é opcional e é lida como Markdown, como em qualquer envio, a menos que haja `--plain`. Com `--image` ou `--file`, omitir a legenda significa não ter legenda: o stdin não é lido, então um script não pode travar esperando por ela.
- `reply MESSAGE_ID --image PATH` / `--file PATH` responde a uma mensagem recebida com um anexo, na conversa dela e citando-a, do jeito que um agente responde com texto.
- `--reply-to` cita uma mensagem, como no texto. `react` e `delete` funcionam com o id que ele imprime. `edit` só muda texto, então não se aplica.
- O envio passa pelo mesmo `outbox/` do texto e, como o texto, inicia um processo de escuta quando não há nenhum em execução. A solicitação leva o caminho absoluto do arquivo, e o processo de escuta lê o arquivo dali; o arquivo só precisa continuar no lugar até o id ser impresso.
- O processo de escuta que faz o envio pode ser de uma instalação mais antiga que a do `co` que você digitou (com o próprio venv, iniciado semanas atrás). Um de antes de as imagens existirem lia a solicitação como texto e respondia só `'text'` (#3001). Agora, `send` verifica antes a versão do processo de escuta em execução e, se for antiga demais, sai com código 1 e cita essa versão e `co whatsapp listen --restart`. Nada entra na fila.
- Verificado antes que qualquer coisa entre na fila: um arquivo ausente ou vazio, as duas opções ao mesmo tempo, uma imagem que o WhatsApp não exibe direto na conversa ou um arquivo acima do limite sai com código 1 e uma frase que indica a correção. Nada é enviado.
- `sent.jsonl` registra a legenda como `text` e o anexo como `media: {kind, path, size}`, então `log` mostra o que saiu.

`co feishu send`, `co lark send`, `co discord send` e `co slack send` aceitam as mesmas duas opções e as recusam, sem enviar nada; até agora, só o WhatsApp as implementa.

## O instantâneo do protocolo

O extra fixa a versão exata do `neonize`, em vez de usar `>=`. O wheel leva um instantâneo compilado da implementação do protocolo do WhatsApp feita pelo whatsmeow, então mudar de versão é mudar de protocolo e merece ser uma mudança deliberada.

O outro lado é que o instantâneo envelhece, e o WhatsApp mudar alguma coisa sob um instantâneo antigo causa falhas que não dizem o próprio nome. `check` lê a data do instantâneo na biblioteca compartilhada e avisa quando ele tem mais de seis meses.

Ele também pode ficar obsoleto mais rápido que isso. Em novembro de 2026, o WhatsApp passou a recusar o neonize 0.4.3 na conexão, com `Client outdated (405)`, então a versão fixada agora é a 0.10.0. Um processo de escuta recusado assim para com `WhatsApp rejected this client as outdated (405)` e o comando de atualização, código de saída 3, em vez de repetir uma conexão que não tem como dar certo. `check` aponta um neonize instalado mais antigo que a versão fixada, que é o que um processo de escuta no próprio venv mantém depois que o co é atualizado. O arquivo de sessão continua valendo: um processo de escuta na 0.10.0 abre uma sessão vinculada na 0.4.3 sem escanear um novo QR.

## Ambiente

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | Onde o dispositivo conectado fica guardado |
| `CO_INBOX_HOME` | `~/.co/inbox` | Move a raiz inteira da caixa de entrada, com todos os provedores |

## Como usar com um agente de IA

Peça um rascunho de resposta. Confira a conversa e o texto antes de autorizar o envio.

- [AI × WhatsApp](/guides/ai-agent-whatsapp)
- [Codex × WhatsApp](/guides/codex-whatsapp)
- [Hermes Agent × WhatsApp](/guides/hermes-agent-whatsapp)
- [OpenCode × WhatsApp](/guides/opencode-whatsapp)
