---
title: "CLI do Discord: leia canais e gerencie um servidor (co discord) | ConnectOnion"
description: "Uma CLI experimental do Discord para um bot que é seu: leia canais, publique mensagens e gerencie cargos e membros. Alterações no servidor mostram uma prévia antes."
heading: "CLI do Discord (`co discord`)"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**Experimental.** Use um bot para administrar servidores. Uma conta pessoal vinculada só muda a identidade da caixa de entrada. Execute `co discord bot` para conferir a identidade de gerenciamento e `co discord check` para conferir a caixa de entrada.

## Leia mensagens que já estão neste computador

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

Estas consultas leem mensagens recebidas localmente, inclusive as já tratadas. Elas não mexem na fila e nunca iniciam um processo de escuta. Use os IDs de mensagem e de canal dos seus próprios resultados. As listas mostram primeiro os horários mais recentes. O armazenamento local pode incluir registros de conexões anteriores neste computador.

`--dm` inclui somente DMs pessoais confirmadas, de uma pessoa para outra. DMs em grupo, canais de servidor, DMs com bots e mensagens antigas de tipo desconhecido ficam de fora. Uma interrupção na escuta deixa uma lacuna. Procure no app do Discord as mensagens mais antigas, inclusive as que você mesmo enviou. Um resultado local vazio não diz nada sobre mensagens fora do log. Use `co discord check` para conferir a conexão atual.

A skill **co-discord**, incluída no pacote, orienta o Codex e o Claude Code. Execute `co skills link --only co-discord` para vincular só ela ou `co skills link` para vincular todas as skills incluídas. Confira as duas origens com `co skills discover --no-save`.

## Veja a prévia de uma importação de histórico

O Discord [proíbe contas pessoais automatizadas](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) e pode encerrá-las. Use o app do Discord para conferir lacunas sem esse risco. Os comandos a seguir são prévias offline.

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

Acrescentar `--yes` acessa o Discord com a conta pessoal vinculada e guarda texto puro neste computador. O padrão examina os 50 registros mais recentes de uma DM individual recente. Escolha até dez conversas com `--chats` ou um ID de canal de DM com `--chat`. Cada varredura cobre até `--limit` registros (1–1000), incluindo os dois lados e os registros sem texto legível. Use os IDs de chat e de before retornados para continuar voltando no tempo. Uma página cheia pode ser a última. Uma recusa ou um limite de taxa interrompe a importação, sem nova tentativa automática.

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

O arquivo guarda o texto das mensagens e marcadores no lugar dos anexos. Ele ignora bots, webhooks e eventos vazios. Não baixa anexos nem atualiza textos antigos depois de edições. Repetir uma importação pula os IDs já presentes, não mexe nas entradas da fila ao vivo e não envia confirmações de leitura. O histórico permanece no disco depois da desvinculação. O processo de escuta continua tratando apenas o tráfego ao vivo.

## Conecte um servidor

1. Crie um bot no [Discord Developer Portal](https://discord.com/developers/applications).
2. Execute `co discord setup` para conferir o destino. Depois execute `co discord setup --yes` e cole o token do bot no campo oculto. Após a verificação, isso substitui `DISCORD_BOT_TOKEN` no arquivo env selecionado (normalmente `~/.co/keys.env`). Um valor definido no shell precisa ser removido antes.
3. Abra o link de instalação do setup ou do `co discord bot`, escolha o servidor e conceda as permissões necessárias nas configurações do servidor. O link não pede nenhuma permissão adicional. Para mudar cargos, coloque o cargo do bot acima dos cargos que ele gerencia. Listar membros requer o Server Members Intent.
4. Execute `co discord server list`. Nos exemplos abaixo, coloque os IDs dos seus resultados. Os comandos de servidor funcionam sem o processo de escuta da caixa de entrada.

| Objetivo | Comece por aqui |
| --- | --- |
| Inspecionar um servidor, o log de auditoria, eventos, threads ativas ou emojis | `co discord server --help` |
| Gerenciar canais e categorias, ler o histórico, fixar ou enviar mensagens | `co discord channel --help` |
| Criar, editar ou excluir cargos | `co discord role --help` |
| Atribuir cargos, definir apelidos e castigos, expulsar, banir ou desbanir | `co discord member --help` |
| Listar, criar ou revogar convites | `co discord invite --help` |

## Veja a prévia, aplique e confira

Toda alteração de gerenciamento feita pelo bot mostra uma prévia offline, a menos que você acrescente `--yes`. Uma prévia verifica apenas os argumentos locais. O Discord verifica o acesso quando você aplica. Confira o ID do alvo antes de confirmar. **Na caixa de entrada, `send` e `reply` enviam na hora.**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

Editar um cargo com `--permissions` substitui o bitfield decimal de permissões por completo. Grant e revoke mudam um vínculo de cada vez. Um castigo de zero minutos remove o castigo atual. Banir um usuário preserva o histórico de mensagens. Trate códigos de convite como privados.

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

Use `--channel` com um ID de mensagem do histórico ao vivo. Sem isso, a CLI procura o canal nos logs locais da caixa de entrada. Só o autor pode editar uma mensagem. Apagar a mensagem de outra pessoa requer Manage Messages. O histórico de canais e as listas de servidores retornam uma única página. Veja o cursor na ajuda do comando.

Todos os comandos de gerenciamento aceitam `--json`, com um único resultado no stdout e as orientações no stderr. O código de saída 0 inclui prévias. O código de saída 1 significa que uma solicitação ou gravação falhou, 2 significa entrada inválida e 3 significa que falta o token do bot. Em caso de timeout, confira o servidor antes de repetir uma escrita. Em caso de HTTP 429, espere o tempo informado. A CLI nunca repete automaticamente uma escrita de gerenciamento.

## Caixa de entrada

Transforme em um diretório de arquivos um bot do Discord que é seu ou (experimental, contra os termos do Discord) a sua própria conta. Cada mensagem que o bot consegue ver vira uma linha em um log e um arquivo em uma fila; qualquer coisa capaz de ler um arquivo pode responder. Os verbos são os mesmos do [`co feishu`](feishu.md), em outra plataforma.

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

O processo de escuta se conecta ao Gateway do Discord a partir do seu lado, então não há endpoint público a abrir nem credencial da OpenOnion envolvida.

### Configure a caixa de entrada do bot

1. Crie uma aplicação em [https://discord.com/developers/applications](https://discord.com/developers/applications) e adicione um bot a ela na página **Bot**.
2. Na mesma página, em **Privileged Gateway Intents**, ative **Message Content Intent**. Sem isso, o Discord fecha a conexão com o código 4014, e `co discord listen` para e avisa.
3. Convide o bot para o seu servidor (OAuth2 → URL Generator, escopo `bot`) com permissão para View Channels, Read Message History e Send Messages.
4. Coloque o token no seu arquivo global de credenciais:

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

O token é lido somente pelo processo local. Ele nunca é enviado à OpenOnion, nunca é gravado na caixa de entrada e nunca aparece em um erro. `co status` e `co keys` mostram se ele foi encontrado e ocultam o valor.

## Com a sua própria conta (experimental)

> **Aviso.** Isto automatiza uma conta de usuário normal (um "self-bot"). Os termos do Discord proíbem ([artigo de suporte 115002192352](https://support.discord.com/hc/articles/115002192352)), e o Discord pode limitar ou encerrar a conta por isso. **Vincule primeiro uma conta descartável** e use-a por uma ou duas semanas antes de vincular a que importa para você.

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` imprime o aviso acima e precisa de `--yes` ou de um `y` no prompt. O QR é o "Log in with QR code" do próprio Discord: o celular mostra em qual conta está prestes a entrar, você confirma ali, e o co recebe um token de uma sessão nova, que só o co usa. Se o Discord pedir um captcha, o co avisa e não vincula nada; use `--token` nesse caso. Você também pode colocar `DISCORD_USER_TOKEN=...` em `~/.co/keys.env`. Use um token que nenhum outro cliente use: uma sessão compartilhada por dois clientes é o que faz contas serem sinalizadas.

O token fica em `~/.co/inbox/discord/user-session.json`, legível só por você (modo 0600). Ele dá acesso total à conta. Apague o arquivo para desvincular. Enquanto ele existir, as operações da caixa de entrada usam a conta vinculada. O gerenciamento de servidores e `channel send`, `edit`, `delete` e `react` sempre usam o bot.

O que ele faz e o que não faz:

- **Recebe** mensagens diretas e DMs em grupo. Mensagens em servidores são ignoradas, a menos que o id do canal esteja em `DISCORD_USER_CHANNELS=<id>,<id>` no `~/.co/keys.env`. As mensagens da própria conta nunca entram na fila.
- **Responde e envia** somente nas DMs e DMs em grupo que a conta já tem (o processo de escuta as aprende) e nos canais da lista de permitidos. Antes de cada mensagem, ele mostra "digitando…" e espera um momento que cresce com o tamanho do texto.
- **Limita** os envios a 3 por minuto por canal e 10 por minuto no total. Um envio acima do limite é recusado, não colocado na fila.
- **Recusa-se** a abrir uma DM nova, enviar um pedido de amizade, entrar em um servidor ou publicar em qualquer outro canal. Essas são as ações que fazem contas serem encerradas.
- **Para de vez** quando o Discord reclama: um 401, uma resposta "account disabled" ou "verify your account", um captcha ou o fechamento 4004 do Gateway. O co para o processo de escuta, grava o motivo em `user-stopped.json` e não faz login de novo sozinho. Resolva a situação da conta no app oficial e depois execute `co discord link --yes` de novo.
- Identifica-se ao Gateway como o cliente web (Chrome, invisível). O build do cliente que ele apresenta é uma constante em `connectonion/inbox/discord_user.py` e fica desatualizado conforme o Discord lança novos builds.

## Como é uma mensagem

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** é o id da mensagem no Discord, único em toda a plataforma.
- **`chat`** é o id do canal. No Discord, uma thread é um canal próprio, então uma mensagem em uma thread tem o id da thread como `chat`, e responder ali responde na thread.
- **`mentioned`** é verdadeiro em uma mensagem direta e, em um servidor, quando a mensagem menciona o bot ou responde a uma mensagem dele. Menções a cargos e `@everyone` não contam.
- **`kind`** é `text`, ou `image` / `audio` / `video` / `document` para um anexo sem texto; o texto é então `[image]` e assim por diante. O arquivo ainda não é baixado.
- Mensagens de bots (inclusive deste) e de webhooks nunca são gravadas.

## Envio

Uma resposta faz referência à mensagem que responde e não notifica ninguém: nem a pessoa respondida, nem um cargo, nem `@everyone`, não importa o que o texto diga. O Discord limita uma mensagem a 2000 caracteres; uma mais longa é recusada antes que qualquer coisa seja enviada. Diante de um limite de taxa (HTTP 429), ele espera e tenta de novo; o segundo é informado como erro.

Uma resposta leva um nonce derivado da mensagem e do texto, então repetir uma resposta depois de um timeout retorna a mensagem que o Discord já publicou, em vez de publicá-la duas vezes. `co discord reply --again` é uma segunda publicação intencional e recebe um nonce novo.

## Quando a conexão cai

O processo de escuta envia heartbeats no intervalo que o Discord pede. Se um heartbeat fica sem confirmação, ele mesmo fecha o socket, em vez de esperar por uma conexão que parou de entregar, e então reconecta e **retoma** a sessão, e o Discord reenvia o que foi perdido. Uma mensagem reenviada que a caixa de entrada já tem é registrada no log como duplicada e não entra na fila duas vezes. O estado da sessão fica na memória, então uma reinicialização completa do processo de escuta se identifica do zero: o que chegou enquanto nada estava em execução não é reenviado.

Alguns fechamentos nenhuma reconexão resolve, e eles encerram o `listen` com código de saída 3 e a indicação do que fazer: 4004 (o token foi recusado), 4014 (o Message Content Intent está desativado) e os erros de sharding e de intents 4010–4013.

## Como as atualizações chegam ao processo de escuta

Um processo de escuta em execução mantém o código com que começou, então, depois de uma atualização, ele se reinicia no mesmo lugar assim que não houver nenhum envio em andamento, e `check` mostra as duas versões enquanto elas forem diferentes. Um processo de escuta iniciado antes do controle de versões não consegue fazer isso; substitua-o com um comando:

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

Os detalhes são os mesmos para todos os provedores; veja [WhatsApp: como as atualizações chegam ao processo de escuta](whatsapp.md#upgrades-reach-the-listener).

Para que o seu próprio agente responda, liste o canal em `~/.co/host.yaml`, em `listen:`, como `discord` e execute `co ai`, exatamente como no Feishu.
