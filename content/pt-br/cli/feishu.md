---
title: "CLI do Feishu e do Lark para bots (co feishu, co lark) | ConnectOnion"
description: "Uma CLI do Feishu e do Lark: crie um bot por QR code, receba mensagens em JSON e responda pelo terminal. Funciona com o Claude Code e o Codex."
heading: "CLI do Feishu e do Lark (`co feishu`, `co lark`)"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Transforme um bot do Feishu em um diretório de arquivos. Cada mensagem que alguém envia ao bot vira uma linha em um log e um arquivo em uma fila; tudo o que consegue ler um arquivo consegue responder. `co lark` é a mesma ferramenta para o Lark (o Feishu fora da China), com credenciais próprias.

O comando chama o Feishu diretamente pela conexão longa do SDK oficial. Como a conexão parte do seu computador, ele roda em um notebook atrás de NAT, sem endereço público, sem credencial da OpenOnion e sem nenhuma cobrança.

## Configuração

```bash
co auth feishu
```

O SDK do Feishu (`lark-oapi`) vem com o connectonion, então não há mais nada a instalar.

`co auth feishu` imprime um QR code e um link. Escaneie-o com o Feishu ou o Lark, aprove, e o app passa a existir, no seu próprio tenant e em seu nome, com as credenciais gravadas em `~/.co/keys.env`.

**Já tem um bot?** `co auth feishu --app-id cli_…` autoriza esse bot em vez de criar um novo, então ele mantém os grupos em que já está e as permissões que já recebeu. Normalmente é isso que você quer, já que um app novo não está em nenhum grupo. Se o `lark-cli` estiver instalado, `co auth feishu` lista os IDs de apps que ele tem configurados, para você copiar um. Ele lê somente os IDs: o segredo ao lado deles é uma referência ao chaveiro, e copiá-lo para um arquivo em texto simples seria um retrocesso (#1497). Não há console de desenvolvedor para visitar nem nada para copiar. O comando começa pelo Feishu e passa sozinho para o Lark se for lá que o seu tenant está, então também não há nada a escolher antes.

Depois, adicione o bot a um grupo e mencione-o com @, ou envie uma mensagem direta a ele.

```bash
co feishu check                  # says what is missing, if anything
```

`check` sai com 3 e diz qual item falta.

<details> <summary>Usar um app que você já tem</summary>

`co auth feishu` sempre cria um app novo, porque o Feishu não tem uma API que liste os que são seus. Para usar um existente, configure-o à mão:

1. Em [https://open.feishu.cn/app](https://open.feishu.cn/app) (Lark: [https://open.larksuite.com/app](https://open.larksuite.com/app)), ative a capacidade **bot**.
2. Em *Permissions*, acrescente `im:message.group_at_msg:readonly` (mensagens de grupo que mencionam o bot com @), `im:message:send_as_bot` (responder) e **`im:message.group_msg`**. Esta última é a que permite ao processo de escuta ler de volta uma lacuna depois de uma desconexão; sem ela, a recuperação não pode ser executada. É um escopo sensível: permite que o app leia todas as mensagens dos grupos em que está. Acrescente `im:message.p2p_msg:readonly` se as pessoas forem escrever diretamente ao bot.
3. Em *Events*, escolha **long connection** e assine `im.message.receive_v1`. Não é necessária uma URL de requisição. Todo tipo de mensagem que esse evento traz vira um registro da caixa de entrada com o próprio `kind`: texto, post, imagem, arquivo, áudio, mídia, figurinha e os demais; arquivos e imagens mantêm suas chaves de recurso em `attachments`. Opcionalmente, assine também os eventos de conversa que o processo de escuta do WhatsApp registra, e eles chegam do mesmo jeito:
   | Evento do Lark | `kind` na caixa de entrada | dirigido ao bot |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction` (em uma mensagem que esta caixa conhece) | não |
   | `im.message.recalled_v1` | `recall` | não |
   | `im.chat.member.bot.added_v1` | `joined` | sim |
   | `im.chat.member.bot.deleted_v1`, `im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`, `im.chat.updated_v1`, `im.chat.disbanded_v1` | `group-info` | não |
   `im.message.reaction.deleted_v1` e `im.message.message_read_v1` são confirmados e descartados. Qualquer outro evento gera no log o `processor not found` do SDK, e o Feishu tenta de novo; cancele a assinatura dele. O Lark não tem um evento de edição de mensagem para bots, então as edições não são entregues.
4. Publique-o no seu tenant e depois grave as credenciais dele em `~/.co/keys.env`. Por padrão, `co env set` recusa esses dois nomes, porque um segredo de app digitado à mão veio de um lugar que ele não consegue verificar; por isso, diga de onde eles vieram:

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` criptografa o valor em vez de deixá-lo no arquivo. Ou grave-os com um editor:

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## O diretório

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

O recebimento, a conclusão e a recuperação de itens parados que vêm com a ferramenta são coordenados pelo mesmo lock curto do kernel. A varredura não consegue separar o registro de horário da retirada e a renomeação. A conclusão é gravada em `done.jsonl` antes da remoção da fila, então uma nova entrega não ressuscita uma mensagem cujo consumidor escolheu de propósito o silêncio. Isso registra a conclusão sem fingir que uma resposta foi enviada. Os arquivos de lock ficam no lugar; o kernel libera a posse quando um processo termina.

Só os arquivos com nome `<arrival>-<id>` são da ferramenta. Qualquer outra coisa que apareça em `new/` (`.DS_Store`, o arquivo de swap de um editor, uma anotação) é deixada em paz: nunca é retirada, varrida ou excluída.

O arquivo em `new/` e a linha em `received.jsonl` são os mesmos bytes:

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` é a quem esse ID pertence, vazio quando a plataforma não tem um nome para a pessoa. A chave continua sendo `sender`: um nome não é único e pode mudar.

`quoted` traz a mensagem à qual uma resposta se refere, `{"id", "sender", "text", "kind", "from_me"}`, e é `null` nos demais casos. `from_me` separa uma resposta ao bot de uma resposta a outra pessoa do mesmo grupo, que são eventos diferentes; `mentioned` lê o mesmo valor.

O comportamento descrito a seguir para tipos de mensagem, anexos e remetentes tipados exige a versão prévia opcional **1.9.3rc15**. Depois da publicação, instale-a com `python -m pip install --upgrade 'connectonion==1.9.3rc15'`.

`kind` diz o que chegou: `text` para tudo o que pode ser lido como palavras e, nos demais casos, a palavra da própria plataforma: `image`, `sticker`, `audio` e os outros chegam com o tipo real. O Feishu pode manter um marcador de texto como `[file]`; use `kind`, não o marcador, para decidir como tratar a mensagem. Um post formatado com arquivos ou imagens tem `kind: post`; um post só com texto é `text`.

As mensagens do Feishu/Lark também incluem os campos opcionais `attachments` e `sender_ids`, quando a plataforma os forneceu. Eles são mantidos pela fila, por `receive` e por `consume`, sem exigir `listen --raw`:

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` contém as referências originais dos recursos, inclusive a lista separada de arquivos e as imagens incorporadas em posts formatados. Cada item tem `type` e `key`, além de `name` quando disponível. Os tipos são `file`, `image`, `audio`, `media` ou `folder`; uma referência a uma pasta não é um arquivo que possa ser baixado. Referências repetidas ao mesmo tipo e à mesma chave aparecem uma vez por mensagem. Somente esses campos de metadados são expostos, não o restante do conteúdo do provedor. O processo de escuta registra um ZIP como um arquivo; ele não baixa, não extrai, não envia e não executa o conteúdo. Essas etapas, e a validação correspondente, cabem ao programa que consome a mensagem.

O consumidor de caixa de entrada que vem com o Host também passa ao agente o registro JSON normalizado, no caso de mensagens que não são de texto ou que têm anexos. As mensagens de texto simples mantêm a entrada de texto habitual. Assim, as chaves originais dos anexos continuam disponíveis na etapa final de entrada do agente, sem expor `raw` nem mudar as permissões do remetente.

`chat` é de onde a mensagem veio; responda ali, e a resposta aparece ao lado da pergunta. `sender` mantém a preferência existente por `union_id` e recorre a `open_id`; uma resposta do histórico pode fornecer só um deles. `sender_ids` identifica quais identificadores foram realmente fornecidos, então um app que usa vínculos no escopo do app pode verificar `sender_ids.open_id` sem mudar suas chaves existentes. Um ID de outro app não deve ser tratado como o vínculo do mesmo app. `mentioned` diz se o bot foi mencionado com @ (sempre verdadeiro em uma mensagem direta). Nada mais do Feishu é guardado, a menos que você inicie `listen --raw`, então títulos de grupos e cartões de contato nunca chegam a um prompt por acidente.

A recuperação do histórico consulta as conversas já registradas por este processo de escuta, inclusive uma conversa memorizada logo antes de uma primeira gravação interrompida no diário. Ela mantém o ID, o horário, o tipo e as referências de anexo originais da mensagem e usa a mesma eliminação de duplicatas da caixa de entrada. Uma caixa de entrada nova não descobre nem importa conversas antigas automaticamente; uma migração precisa estabelecer de forma explícita as conversas conhecidas e o limite de recuperação.

Você não precisa dos comandos abaixo para consumi-la:

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

O diretório padrão segue `$AGENT_CONFIG_PATH`, normalmente `~/.co`. Um segundo conjunto de apps tem sua própria raiz: `CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`. A variável move a raiz inteira, não um único canal, porque mover um e deixar os outros sempre resultou em uma máquina configurada pela metade.

## Os verbos

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` pega uma mensagem que já está na fila sem precisar de um processo de escuta; quando a fila está vazia, ele inicia um `listen` em segundo plano, se nenhum estiver rodando, então não há daemon para lembrar. Se esse processo de escuta sair logo (sem SDK, credenciais que a plataforma recusou), `receive` e `consume` imprimem o motivo que está no log e saem com o código do próprio processo de escuta: 3 quando uma pessoa precisa agir, 1 nos demais casos. Se um processo de escuta morre mais tarde, enquanto `receive` espera, isso é percebido em até um segundo, e não no fim do tempo limite. `listen` em primeiro plano serve para você vê-lo trabalhar e para um gerenciador de serviços; há um processo de escuta por diretório. Um segundo `listen` no mesmo diretório diz `already listening (pid N)` e sai com 1.

Os códigos de saída são os mesmos em todos os verbos:

| saída | significado | o que fazer |
| --- | --- | --- |
| 0 | concluído |  |
| 1 | a plataforma ou o processo de escuta recusou; a frase dele está no stderr | leia-a; `log` tem a mesma linha |
| 2 | uso: flag desconhecida, nada para enviar | `co feishu <verb> --help` |
| 3 | não configurado: falta uma credencial, o SDK ou a capacidade de bot | `check` diz qual é o item |
| 124 | `receive -t N` não viu nada em N segundos | o mesmo que `timeout(1)` |

`listen` nunca imprime um traceback. Quando o Feishu recusa as credenciais, ele escreve uma linha (`Feishu refused the credentials: 10003 invalid param`), aponta para `log`, libera o lock e sai com 1, sem abrir a conexão longa: um par que o Feishu acabou de rejeitar não consegue se conectar, e as novas tentativas do próprio SDK esconderiam a recusa atrás de linhas `connect failed` a cada dois minutos.

`reply ID` só precisa do ID: a conversa e o tópico são lidos de `received.jsonl`. Ele se recusa a responder à mesma mensagem duas vezes, a menos que você passe `--again`, então um loop que é executado de novo não consegue publicar em dobro. Uma mensagem retirada que não recebeu resposta nem foi marcada com `done` volta para `new/` depois de uma hora, na suposição de que o consumidor dela morreu; `done` é como um consumidor diz que escolheu o silêncio. `done` recusa um ID que esta caixa nunca recebeu (código de saída 1, `Next: co feishu ls`): sem isso, o ID seria registrado como concluído, e a mensagem real com esse ID seria descartada no dia em que chegasse. `send` e `reply` imprimem o ID que o Feishu deu à mensagem nova e saem com 1, com o motivo do próprio Feishu, se ela foi recusada.

### Enviar a uma pessoa ou a um grupo pelo nome

`send` aceita a pessoa ou o grupo a quem pediram que você escrevesse, não só um ID de conversa (#3000):

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

A ordem das tentativas: um ID ou um e-mail é usado como está; depois, um contato salvo; depois, algo que parece um número de telefone é procurado; qualquer outra coisa é um nome de grupo. Um nome que não corresponde a nada, ou dois grupos com o mesmo nome, é recusado com os IDs entre os quais escolher, e nada é enviado. `sent.jsonl` registra o ID que o nome resolveu.

Para encontrar pessoas e grupos sem enviar nada:

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` pergunta ao Feishu, então lista grupos em que ninguém escreveu ainda; `chats` lista somente as conversas das quais esta caixa recebeu mensagens. Os contatos são nomes locais em `~/.co/inbox/feishu/contacts.json`; nada muda no Feishu, e o `co lark` mantém os seus próprios.

O que cada ação exige além dos escopos que `co auth` concede:

| para | escopo | sem ele |
| --- | --- | --- |
| enviar a um e-mail ou ID | nenhum |  |
| procurar um número de telefone ou enviar a ele, salvar um telefone como contato | `contact:user.id:readonly` | recusado, com o escopo e um link que o concede |
| `groups`, enviar a um grupo pelo nome | `im:chat:readonly` | o mesmo |

O link é a mesma página de um clique que `check` imprime para a recuperação do histórico: aprove e execute o comando de novo. Uma pessoa que o Feishu diz existir, mas que o bot não consegue ver, está fora do alcance de contatos do app (Developer Console > Permissions); uma pessoa a quem o bot não consegue escrever (erro 230013) está fora da disponibilidade dele (App Release > Version Management), e a recusa diz isso.

### Alterar uma mensagem depois do envio

`edit` substitui o texto de uma mensagem que esta conta enviou; `delete` remove uma para todos. Os dois recebem o ID que `send` ou `reply` imprimiu.

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

O WhatsApp marca uma edição como sua e verifica isso, então **só as suas próprias mensagens podem ser editadas**: ao pedir a edição de uma mensagem recebida, você recebe esse aviso, em vez de um erro de ID inválido. `delete` também cobre a mensagem de outra pessoa quando esta conta é administradora do grupo; o WhatsApp decide isso e dá o próprio motivo quando recusa.

**Só no WhatsApp, por enquanto.** `co feishu edit`, `delete` e `react` (e os mesmos verbos em `co lark`) verificam se o provedor oferece suporte antes de exigir credenciais e saem com `1` e `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send`, para que um recurso ausente nunca pareça um ID inválido ou credenciais ausentes.

### Markdown, não texto simples

`send`, `reply` e `edit` leem o texto como Markdown e o traduzem para as marcas do próprio WhatsApp, porque quem escreve o texto normalmente é um modelo, e um modelo escreve Markdown. Sem tradução, `**ready**` chega ainda com os asteriscos.

| você escreve | chega como |
| --- | --- |
| `**ready**` | *ready* em negrito |
| `*maybe*` | *maybe* em itálico |
| `~~dropped~~` | dropped tachado |
| `# Deploy failed` | *Deploy failed* em negrito |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

Nada dentro de um bloco cercado ou de `` `backticks` `` é convertido. `--plain` envia os caracteres exatamente como foram digitados.

O Feishu e o Lark exibem Markdown por conta própria, então nada é traduzido ali: `send` e `reply` saem como uma mensagem `post` com um único elemento `md`, e negrito, itálico, listas, links e blocos de código chegam formatados. As tabelas não fazem parte do elemento `md` do Feishu; uma tabela `| a | b |` chega como as linhas dela. `--plain` envia uma mensagem `text`, com os caracteres exatamente como foram digitados.

## Seu próprio agente, sem flags

Diga quais canais o agente atende em `~/.co/host.yaml`, ao lado do nome e do nível de confiança que ele já guarda ali:

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

Depois, inicie-o como sempre fez:

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

A linha de comando serve para substituir esse arquivo em uma execução, não para configurá-lo: `co ai --listen lark` atende somente o Lark desta vez, e `co ai --no-listen` não atende nada. Um canal indicado na linha de comando ainda pega suas opções do arquivo. Um canal desconhecido, ou um `host.yaml` que não pode ser interpretado, impede a inicialização e diz qual é o problema; sem isso, um agente que ninguém consegue alcançar pareceria funcionar perfeitamente.

Cada conversa mantém a própria sessão, então uma pergunta complementar se lembra da anterior, e dois tópicos de um grupo não parecem sem sentido um para o outro. Uma conversa nunca vê as mensagens de outra: uma conversa nova começa do prompt de sistema, não da última que falou. Em um Host, o turno é registrado em `.co/session_results.jsonl` ao lado dos interativos, com `via: feishu` e o remetente.

Na 1.8.5, qualquer pessoa que consiga se dirigir ao bot pode comandá-lo. Um app criado por você fica restrito ao seu tenant e aos grupos para os quais o bot foi convidado, ou seja, à sua empresa, não à internet. As listas de remetentes permitidos chegam na 1.9.

Os dois vigiam o processo de escuta de que dependem, como `receive` faz. Um que morre é reiniciado. Um que sai com 3 (falta o SDK, um token que a plataforma recusou) é informado uma vez com o motivo, `feishu: the listener exited 3: …`, e esse canal deixa de ser atendido até que você corrija e reinicie; a interface web, os outros canais e o próprio Host continuam. Um que sai de qualquer outra forma e não reinicia é informado uma vez e tentado de novo a cada minuto, e as mensagens já na fila continuam sendo respondidas nesse meio-tempo.

## Qualquer outro agente, duas linhas

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

Ou deixe a ferramenta cuidar do loop:

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` executa o comando com o JSON da mensagem no stdin e estas variáveis: `CO_PROVIDER`, `CO_CHAT`, `CO_THREAD`, `CO_SENDER`, `CO_MSG_ID` e `CO_CHAT_DIR` (um diretório por conversa em que o comando pode guardar seu próprio estado). Um stdout não vazio é enviado de volta como resposta, e a mensagem está concluída. Um stdout vazio com código de saída 0 é o comando escolhendo o silêncio: também concluída, com anotação em `log`. Uma saída diferente de zero, ou uma resposta que o Feishu recusou, não envia nada, é informada no stderr com o ID da mensagem enquanto o loop continua e deixa a mensagem retirada: ela volta para `new/` em uma hora, como no caso de um consumidor que morreu, então uma falha passageira é tentada de novo e uma pergunta nunca é consumida em silêncio. Um comando que não pode ser executado de jeito nenhum (`./answer.sh` sem o bit de execução) é recusado com código de saída 2 antes que qualquer mensagem seja retirada.

`consume` se chamava `serve` na 1.8.5b1, e o nome antigo deixou de existir, sem alias: este projeto não entrega comandos ocultos, e `serve` ficou público por algumas horas em uma única beta opcional. Ele foi renomeado porque nada aqui serve coisa alguma: ele tira mensagens de uma fila e entrega cada uma a um comando, que é o que este design chama sempre de consumidor, e é também como `lark-cli event consume` o chama. Um verbo que outro agente consegue adivinhar vale mais do que um que precisa ser explicado a ele.

`consume` executa um comando por vez, porque os comandos escritos para ele sempre rodaram sozinhos, e alguns não são seguros para rodar duas vezes ao mesmo tempo. `--workers N` responde a N conversas simultaneamente; as mensagens de uma mesma conversa continuam em ordem, seja qual for o N.

Enquanto um comando está rodando, `consume` continua avisando isso, então a hora é contada a partir do último sinal de vida, não de quando a mensagem foi retirada. Um comando que leva noventa minutos não é interrompido; um cujo processo morreu é oferecido ao próximo consumidor, como antes. Uma mensagem que foi entregue quatro vezes sem nunca terminar é concluída com uma linha `gave up` no log: algo nela quebra quem a retira, e entregá-la de novo só quebraria também o próximo consumidor, a cada hora, para sempre.

## O que a ferramenta faz por você

- Confirma o recebimento ao Feishu dentro da janela de três segundos dele, sem fazer nada no handler além de gravar os dois arquivos; o agente roda em outro lugar.
- Grava a linha do log e o arquivo da fila antes de confirmar, então uma falha depois da confirmação não perde nada.
- Descarta mensagens reentregues pelo ID, comparando com o log, então uma duplicata também é descartada depois de um reinício.
- Devolve a `new/` depois de uma hora uma mensagem retirada e sem resposta, então um consumidor que morreu no meio da tarefa não a faz sumir.
- Reconecta sozinha e grava cada tentativa em `log`.
- Tenta de novo, três vezes e com espera crescente, um envio barrado pelo limite de requisições. O Feishu permite cinco mensagens por segundo por grupo, compartilhadas com todos os bots desse grupo.
- Obtém um novo token de tenant quando o Feishu diz que o do cache não vale mais, então trocar o segredo do app no console não faz `consume` falhar em todas as respostas até acabarem as duas horas do token antigo.
- Mantém um processo de escuta por diretório com um lock que pertence ao kernel: um processo de escuta encerrado com SIGKILL, ou uma reinicialização, não segura nada, então o próximo `receive` inicia um novo em vez de esperar por um pid que não existe mais.
- Trata uma nova entrega como a recuperação que ela é. Se a linha do log foi gravada e o arquivo da fila não (uma falha entre os dois), a mensagem reentregue entra na fila, em vez de ser descartada como duplicata; só é duplicata uma mensagem que está na fila, retirada ou respondida.
- Faz de `reply --again` uma segunda publicação de verdade. O Feishu limita uma chave de resposta a uma publicação por hora; uma nova tentativa com o mesmo texto a reutiliza e é descartada, enquanto `--again` usa uma chave nova e chega.

## A cota de API da edição gratuita

A edição gratuita do Feishu (基础免费版) limita desde novembro de 2024 **todos os apps criados pelo próprio tenant, juntos, a 10.000 chamadas de API contabilizadas por mês** e, quando o limite acaba, recusa as chamadas contabilizadas pelo resto do mês (erro `99991403`). As edições pagas removem esse limite. O Feishu elevou o teto gratuito para 1.000.000 em junho de 2026 como uma mudança por tempo limitado; o console de administração (管理后台 > 费用中心

> 权益数据) mostra o número que vale para você hoje.

O que esta ferramenta gasta, segundo a lista do próprio Feishu sobre o que conta:

| chamada | conta? | quando |
| --- | --- | --- |
| receber uma mensagem pela conexão longa | não (assinatura de eventos) | toda mensagem |
| `tenant_access_token` | não (autenticação) | todo processo, no máximo uma vez |
| `bot/v3/info` | sim | uma vez por início de `listen` e por `check` |
| `messages/{id}/reply`, `messages` (enviar) | sim | uma vez por `reply` ou `send` |
| `contact/v3/users/batch_get_id` | sim | uma vez por `lookup`, por `send` a um telefone e por `contacts add` de um telefone |
| `im/v1/chats` | sim | uma vez a cada 100 grupos, por `groups` e por `send` a um nome de grupo |

Portanto, 10.000 por mês são 10.000 respostas, e escutar não custa nada. Não chame `check` em intervalos regulares: um bot que se verificava a cada minuto foi como outras pessoas gastaram o mês inteiro em uma semana.

## Lark

`co lark` é a mesma ferramenta com três diferenças: o domínio é `open.larksuite.com`, as credenciais são `LARK_APP_ID` e `LARK_APP_SECRET`, e o diretório é `~/.co/inbox/lark/`. Todos os verbos, flags, arquivos e códigos de saída acima são idênticos. Um tenant no Feishu e um tenant no Lark são dois apps com dois diretórios; nada é compartilhado entre eles. As mensagens de erro indicam a plataforma com que você está falando, então um usuário de `co lark` nunca é mandado para o console do Feishu.

## Manter em execução

`receive`, `consume`, `co ai` e um Host reiniciam um processo de escuta que morreu, então um loop de consumo basta para a maioria das configurações. Para manter a conexão mesmo quando nada está consumindo, execute `listen` no gerenciador de serviços que você já tem. No macOS:

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

No Linux, o equivalente é uma unidade `systemd --user` com `Restart=always`. Nos dois casos, o próprio processo lê `~/.co/keys.env`, então a unidade não carrega segredos. O processo de escuta não escreve nada no stdout; a vida dele está em `log`.

## Como as atualizações chegam ao processo de escuta

Um processo de escuta em execução mantém o código com que começou, então, depois de uma atualização, ele se reinicia no lugar assim que não há nenhum envio em andamento, e `check` mostra as duas versões enquanto elas são diferentes. Um processo de escuta iniciado antes do controle de versão não consegue fazer isso; substitua-o com um comando:

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

Os detalhes são os mesmos para todos os provedores; veja [WhatsApp: como as atualizações chegam ao processo de escuta](whatsapp.md#upgrades-reach-the-listener).

## O que ele não faz

Ele não decide quem pode comandar um agente. O escopo `group_at_msg` do Feishu já limita o que chega ao bot às mensagens que o mencionam com @; qualquer controle mais fino, como uma lista de remetentes permitidos, cabe a quem consome o diretório. Ele não transporta imagens, arquivos nem cartões (uma mensagem que não é de texto chega como o tipo dela entre colchetes, `[image]`) e não transmite respostas parciais.

As mensagens são texto simples no disco, em um diretório que só você pode ler. O log cresce; faça a rotação dele com `logrotate`, como qualquer outro.

## Aceitação da integração na 1.8.5

A implementação está sendo integrada sobre a versão estável 1.8.4. Os testes sintéticos cobrem a conclusão durável depois do silêncio, a nova entrega depois de uma gravação parcial, finais de JSONL cortados, colisões inseguras de ID e uma varredura de itens parados que disputa com o registro de horário da retirada. Um arquivo malformado ainda não lido é posto em quarentena tanto por receive quanto por ls; as mensagens válidas continuam disponíveis. As gravações da fila e do log são descarregadas no disco antes que a entrega retorne.

A entrega em um canal real e o comportamento do provedor durante uma queda de rede continuam sendo critérios de aceitação separados. Os testes locais de concorrência não provam que o Feishu retém os eventos durante uma desconexão de duração arbitrária. Nenhum processo de escuta existente nem automação de consulta periódica deve ser parado só para executar um teste sintético.

## Recuperar um processo de escuta desconectado

A versão candidata concilia o histórico na inicialização e depois de uma reconexão do SDK. Ela usa somente as conversas já registradas nesta caixa de entrada; não descobre nem importa todas as conversas a que o bot tem acesso. A primeira execução inicia um novo limite de histórico no horário em que o processo de escuta começou. Preserve `recovery.json` junto com a caixa de entrada ao reiniciar: excluí-lo descarta esse limite de recuperação.

Cada página do histórico passa pela mesma eliminação de duplicatas por ID de mensagem e pelos mesmos registros duráveis de conclusão que os eventos do WebSocket. Uma passagem bem-sucedida avança o ponto de controle; uma página que falha, uma permissão negada ou uma falha de armazenamento o deixa inalterado e é tentada de novo na próxima reconexão ou reinicialização, nunca em intervalos regulares, porque cada página do histórico é uma chamada de API que consome a cota do tenant. Uma execução faz no máximo 40 chamadas, das conversas mais novas para as mais antigas, com no máximo 2 páginas (100 mensagens) por conversa. Uma conversa que o Lark rejeita (230001 invalid container, 230002 bot not in the chat) é registrada uma vez no log e pulada; as outras ainda são recuperadas. Só um ID de tópico real (`omt_…`) é lido como tópico. `co lark check` informa uma falha de recuperação pendente.

**Outro cliente no mesmo app.** O Lark entrega cada evento a uma única conexão longa por app_id. Se um segundo processo (outra máquina, um script antigo) se conectar como o mesmo bot, ele fica em silêncio com parte das mensagens. Quando uma recuperação encontra uma mensagem dirigida ao bot que foi enviada enquanto este processo de escuta estava conectado, ela registra `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id`, e `co lark check` mostra isso. A própria mensagem é entregue pela recuperação; a correção é parar o outro cliente. Esse trabalho roda fora do callback do WebSocket, para que buscar o histórico não atrase as confirmações dos eventos ao vivo.

A recuperação precisa do escopo de bot **`im:message.group_msg`** e de acesso a cada conversa conhecida. Sem ele, toda passagem falha com `230027 … need scope: im:message.group_msg`, o ponto de controle é mantido em vez de avançar, e `co <provider> check` imprime um link que o concede, com um clique e sem Developer Console. Um app criado por `co auth` pede esse escopo desde o início.

A recuperação de grupos admite somente mensagens que mencionam este bot; ela não transforma discussões de grupo alheias em trabalho para o agente. As conversas diretas conhecidas mantêm a semântica de mensagem direta. Os tópicos conhecidos e os descobertos no histórico são paginados separadamente. Não é possível prometer a recuperação de mensagens em conversas que a caixa de entrada nunca viu, de mensagens excluídas nem do histórico que o provedor não expõe mais. Esses limites também valem para `co feishu`.

Medido em um tenant real do Lark em 15 de setembro de 2026: processo de escuta encerrado, uma mensagem publicada durante um intervalo de 90 segundos, processo de escuta reiniciado. O resultado foi `history recovery complete: 1 new message(s)`, a mensagem posta na fila exatamente uma vez e nenhuma linha `received` do WebSocket para ela; portanto, quem a entregou foi a recuperação, não uma nova entrega da plataforma. A perda de 8 de setembro que deu origem a este critério se explica pelo escopo ausente descrito acima, que nenhuma via de configuração concedia na época. Veja [a execução](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md).

O que não se afirma: essa execução reproduziu um processo de escuta encerrado e um congelado, não um transporte abortado com as reconexões rejeitadas. O que ela mostra é que, quando a plataforma não reentrega, a recuperação entrega.
