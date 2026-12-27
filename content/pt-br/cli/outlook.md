---
title: "CLI do Outlook: e-mail, agenda e Teams (co outlook) | ConnectOnion"
description: "Uma CLI do Outlook sem registrar um app no Azure. Leia, busque, rascunhe, agende e envie e-mails e gerencie sua agenda e as reuniões do Teams."
heading: "CLI do Outlook (co outlook)"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

Gerencie e-mails, contatos e a agenda da sua conta do Outlook direto no terminal. É o mesmo acesso ao Microsoft Graph que seus agentes têm com a [ferramenta Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) e a [ferramenta Microsoft Calendar](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md), em forma de comandos.

O Outlook é um produto com três painéis (Mail, Calendar e People), e `co outlook --help` é agrupado do mesmo jeito: **Mail**, **Send**, **Scheduled sends**, **Contacts**, **Calendar**.

## Início rápido

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

Isso é tudo o que ele oferece; o que vem abaixo são detalhes. Todo comando termina indicando o próximo, inclusive quando a saída vai para um pipe, então um agente que opera o `co outlook` nunca precisa adivinhar o nome de um comando.

## Consulte uma caixa de e-mail compartilhada sem gravar nela

Primeiro, peça ao dono da caixa que conceda no Exchange acesso de leitura ao usuário conectado. Use um arquivo env separado se você também usa uma conta com acesso completo para enviar.

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

O perfil somente leitura pede `User.Read Mail.Read Mail.Read.Shared offline_access`. Ele recusa um consentimento mais amplo. O serviço de login da OpenOnion precisa oferecer o perfil `read-only`. Para um cliente público do Microsoft Entra que pertence ao tenant, ative os fluxos de cliente público, conceda as mesmas permissões delegadas e use o comando a seguir. O login e a renovação do token vão diretamente para a Microsoft.

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

Só digite o código exibido em um login que você mesmo iniciou. Não é necessário um segredo de cliente. Use `co auth microsoft` para trocar o acesso de leitura pelo acesso completo. A opção existente `--core` inclui permissões de gravação e envio.

Use `--folder` sozinho para a sua própria conta. A seleção de uma pasta ou caixa com `--since` percorre todas as páginas, a menos que `-n` limite a listagem às mensagens mais recentes. O intervalo inclui o início e exclui o fim. Depois de processar com sucesso o array JSON completo, use o horário final anterior como o próximo início. Sobreponha um pequeno intervalo e elimine duplicatas pela caixa e pelo `id` imutável, para tolerar mensagens que chegam com atraso. A listagem em JSON inclui `folderPath`, `internetMessageId`, `parentFolderId`, `webLink` e `hasAttachments` quando disponíveis. Informe a mesma caixa em toda leitura e todo download. As mensagens anexadas são salvas como arquivos MIME `.eml`. Nem as leituras compartilhadas nem as leituras em JSON permitem `--mark-read`.

Veja na documentação da Microsoft o [guia de e-mail delegado](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders), os [IDs imutáveis](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) e o [login com código de dispositivo](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code).

## Escute e-mails novos

`co outlook listen` trata uma caixa de e-mail como a caixa de entrada de um chat, do mesmo jeito que `co telegram listen`. Ele segue a consulta delta do Microsoft Graph e grava cada e-mail novo em `~/.co/inbox/outlook`, de onde `co outlook receive` o entrega como uma linha JSON. Ele só lê: nunca marca, move ou exclui e-mails, então um login com `--read-only` basta.

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

Cada e-mail chega com o assunto e o corpo em texto simples em `text`, o endereço do remetente em `sender` e a conversa em `chat`. Os IDs são imutáveis, então `co outlook read ID` e `co outlook reply ID` continuam funcionando depois que uma regra move o e-mail. Um e-mail com arquivos indica o comando `co outlook download` para obtê-los.

As configurações são variáveis de ambiente, por exemplo, no `.env` do projeto:

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | sua própria caixa | Uma caixa compartilhada, como `quotes@example.com`. Precisa de `Mail.Read.Shared`, que `co auth microsoft --read-only` pede |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | Caminhos de pastas separados por vírgulas, como `co outlook folders` os imprime |
| `CO_OUTLOOK_FROM` | todos | Somente estes remetentes, separados por vírgulas. Com esta variável definida, o Lixo Eletrônico também é lido |
| `CO_OUTLOOK_EVERY` | `60s` | A frequência da consulta: `90`, `90s`, `5m`. Nunca menos de 15 segundos |
| `CO_OUTLOOK_SINCE` | agora | Até onde a primeira escuta volta no tempo: `7d`, `12h` ou uma data |

O Lixo Eletrônico só é lido com `CO_OUTLOOK_FROM`. O pedido de orçamento de um cliente novo muitas vezes cai ali, mas, sem uma lista de remetentes, o processo de escuta poria na fila todas as mensagens de spam para o seu agente responder.

O processo de escuta não responde por conta própria. Um handler do `host.yaml` que responde a e-mails responde na conversa somente a partir da sua própria caixa; uma resposta em nome de uma caixa compartilhada cabe a você, com `co outlook reply`.

## Mais de uma conta da Microsoft

Conecte uma segunda conta, por exemplo, uma caixa que uma empresa parceira deu a você no próprio tenant do Microsoft 365, sem sair da sua:

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` vem antes do comando e funciona com todos os comandos `co outlook`, inclusive os da agenda e dos contatos. Sem ele, os comandos usam a conta padrão.

A conta padrão é o registro `MICROSOFT_*` em `~/.co/keys.env`, como antes, então nada muda para quem tem uma conta só. Cada conta extra é um arquivo próprio em `~/.co/microsoft-accounts/`, que contém somente o login dessa conta, então renovar uma conta nunca mexe em outra. `co outlook accounts default` troca os registros dos dois arquivos; nenhum dos logins se perde. A conta padrão não pode ser removida enquanto outra não for a padrão.

Para uma conta que pertence a um projeto separado, `co --env-file PATH auth microsoft` e `co --env-file PATH outlook inbox` a mantêm no arquivo env desse projeto.

## Configuração

O `co outlook` precisa de uma conta da Microsoft conectada:

```bash
co auth microsoft
```

Isso abre o fluxo OAuth da Microsoft e salva as credenciais `MICROSOFT_*` (token de acesso, token de atualização, escopos, e-mail, validade) no `~/.co/keys.env` global ou no arquivo indicado por `co --env-file PATH auth microsoft`. Um diretório de projeto nunca seleciona credenciais por conta própria.

O token de acesso salvo é usado enquanto for válido; a renovação só acontece nos cinco minutos antes do vencimento ou depois que o Microsoft Graph responde 401. Antes da 1.8.4, todo comando descartava o token salvo e passava primeiro pelo broker de renovação, então uma queda da oo-api fazia uma caixa perfeitamente acessível parecer expirada (#1312).

As credenciais da Microsoft continuam somente na CLI local. A oo-api faz a troca e a renovação OAuth como um proxy sem estado, e o Outlook salva os tokens renovados no arquivo env selecionado; o backend não guarda o par de tokens.

Os comandos de contatos exigem `Contacts.ReadWrite`, e os da agenda exigem `Calendars`. Se você autenticou antes que esses escopos fossem pedidos, execute `co auth microsoft` mais uma vez para concedê-los: uma renovação não amplia os escopos. Veja em [Integração com a Microsoft](../integrations/microsoft.md) todos os escopos pedidos.

## Comandos

### `co outlook contact`: gerenciar contatos

Os contatos começam pequenos de propósito: um nome de exibição e um endereço de e-mail.

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` e `search` imprimem uma tabela do Rich em um terminal. Quando a saída vai para um pipe, cada contato é `name`, `email` e o ID completo do Microsoft Graph separados por tabulações, para que os scripts não recebam valores truncados.

### `co outlook`: mostrar a caixa de entrada

Sem subcomando, imprime seus e-mails mais recentes. É o mesmo que `co outlook inbox`.

```bash
co outlook
```

### `co outlook inbox`: listar os e-mails recebidos

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

As mensagens não lidas são marcadas com um `●` verde. O `#` mais à esquerda é o número do e-mail. Cada listagem da caixa ou da busca também imprime uma linha `Listing: <listing-id> (expires in 15 minutes ...)`; um número se refere a uma linha *dessa* listagem apenas, então passe os dois: `co outlook read 3 --listing <listing-id>`. O token fica vinculado à conta conectada, expira depois de 15 minutos, e uma listagem posterior (mesmo vazia) nunca muda para onde apontam as linhas de um token anterior. Um número sozinho, sem `--listing`, é recusado em vez de adivinhado. Antes da 1.8.9, uma única numeração salva sobrevivia a `inbox --json` e a buscas vazias, e `reply 1` podia responder a uma pessoa diferente da que estava na tela (#1754). A saída de `--json` traz os IDs completos das mensagens e não congela nenhuma listagem; os IDs completos funcionam em qualquer lugar sem um token.

**Opções**

- `--last, -n`: quantos mostrar (padrão: 10)
- `--unread, -u`: somente as mensagens não lidas

### `co outlook read <#>`: ler uma mensagem

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

Imprime a mensagem completa (remetente, assunto, data, conteúdo). Aceita um `#` com o token de `--listing` da listagem da caixa ou da busca que o mostrou, ou um ID completo de mensagem do Graph. Por padrão, a mensagem continua não lida. Use `--mark-read` quando abri-la deva marcá-la como lida; essa opção precisa do escopo `Mail.ReadWrite`.

### `co outlook reply <#> <message>`: responder

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

Envia uma resposta na mesma conversa a um e-mail dessa listagem (ou a um ID completo de mensagem). Use `-` como mensagem para ler o corpo da resposta do stdin e `--at +2h` (ou um horário ISO em UTC) para agendar a resposta como um envio agendado. Uma resposta agendada é um rascunho de resposta que o Exchange segura até a hora, então ela precisa do escopo `Mail.ReadWrite` e aparece em `co outlook scheduled` como qualquer outro envio agendado.

**Opções**

- `--listing`: ID da listagem impresso com a tabela; obrigatório com um `#`
- `--all`: responde a todos no e-mail (Para e Cc originais), não só ao remetente
- `--cc`: destinatários em cópia (separados por vírgulas); a resposta continua na conversa
- `--bcc`: destinatários em cópia oculta (separados por vírgulas)
- `--attach, -a FILE`: anexa um arquivo local; repita para vários
- `--at`: agenda a entrega: `+30m`, `+2h` ou um horário ISO em UTC

**Copiar uma terceira pessoa.** `--cc` e `--bcc` são definidos na ação de resposta do Graph (ou no rascunho de resposta adiado, quando `--at` é usado), então a mensagem mantém os cabeçalhos `In-Reply-To` / `References` e entra na conversa existente. Antes da 1.8.4b1, a única forma de copiar alguém era um novo `co outlook send` com "RE:" no assunto, que o destinatário via como uma conversa nova, sem histórico (#1247):

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**Responder a uma conversa em grupo.** Uma resposta simples chega só ao remetente. `--all` usa o `replyAll` do Graph (ou cria o rascunho com `createReplyAll`, quando `--at` é usado), então todos em Para e Cc do original recebem a resposta na mesma conversa. Antes da 1.8.9b19, a única forma de alcançar todos era um novo `co outlook send` com "Re:" no assunto, uma conversa nova do lado de cada destinatário (#1834):

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` pode ser combinado com `--cc`, `--bcc`, `--attach` e `--at`. Com `--cc`, as pessoas indicadas são somadas ao Cc original, em vez de substituí-lo, e você fica fora do seu próprio Cc.

**Anexos.** Os mesmos arquivos, o mesmo limite e a mesma flag de `send`, e continua sendo uma resposta de verdade:

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

Os arquivos vão na ação de resposta do Graph, então a mensagem continua na conversa original em vez de sair como um e-mail novo. Anexos e `--at` podem ser combinados: uma resposta agendada mantém seus arquivos (eles são acrescentados ao rascunho de resposta antes do agendamento).

### `co outlook send <to> <subject> <message>`: enviar

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

Os três argumentos são posicionais e obrigatórios. `to`, `--cc` e `--bcc` aceitam endereços separados por vírgulas para vários destinatários.

**Opções**

- `--cc`: destinatários em cópia (separados por vírgulas)
- `--bcc`: destinatários em cópia oculta (separados por vírgulas)
- `--attach, -a FILE`: anexa um arquivo local; repita para vários
- `--at`: agenda a entrega: `+30m`, `+2h` ou um horário ISO em UTC

**Anexos.** Capturas de tela, PDFs, imagens, qualquer coisa:

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> O limite do `sendMail` do Graph é de ~3MB no total dos anexos. Uma pessoa que usa a CLI pode indicar explicitamente um arquivo fora do projeto; as ferramentas `Outlook()` voltadas para agentes continuam limitadas aos arquivos do projeto.

**Agendamento.** A mensagem é criada como um rascunho com um horário de envio adiado, e o Exchange a segura até lá. Criar o rascunho precisa do escopo `Mail.ReadWrite`, que `co auth microsoft` concede por padrão; um token emitido antes que esse escopo fosse acrescentado precisa de mais um `co auth microsoft`:

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` são relativos a agora; qualquer outra coisa é tratada como um horário ISO em UTC. A confirmação indica como voltar atrás, porque um envio agendado é aquele que você mais provavelmente vai querer cancelar (#1314):

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**Salvar como rascunho.** `--draft` põe a mensagem nos Rascunhos do seu Outlook em vez de enviá-la, para você terminar e enviar por conta própria. Ele aceita `--cc`, `--bcc` e `--attach`, precisa do mesmo escopo `Mail.ReadWrite` e imprime um link que abre o rascunho. `reply --draft` mantém a resposta na conversa, com Para e Cc preenchidos. Um rascunho nunca é enviado, então `--draft` com `--at` é recusado (#2729):

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` e `delete-draft` só aceitam números da última listagem de `co outlook drafts` e leem a mensagem antes: tudo o que não for um rascunho (um e-mail recebido ou enviado) é recusado, em vez de enviado ou excluído.

**Mensagens longas.** Passe `-` como mensagem para ler o corpo do stdin:

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`: listar os e-mails enviados

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`: buscar

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Compara o assunto e o corpo por meio da busca do Microsoft Graph.

### `co outlook scheduled` / `co outlook cancel <#>`: gerenciar envios agendados

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

Mostra todos os e-mails que aguardam entrega agendada (rascunhos com envio adiado), numerados para o cancelamento, com destinatário, assunto e horário local de envio:

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

Os e-mails agendados ficam em Rascunhos até a hora da entrega; `cancel` exclui a mensagem pendente, e ela nunca sai. (Alguns tenants corporativos ou de estudante do Exchange rejeitam a exclusão com 403; nesses, use a opção "Cancel Send" do próprio Outlook.)

### `co outlook calendar`: sua agenda

A metade da Microsoft do que o `co gcalendar` faz para o Google, comando por comando (`teams` onde o Google tem `meet`). Os IDs de eventos são IDs estáveis do Graph, nunca números de linha. As leituras são executadas na hora; toda gravação mostra uma prévia por padrão e imprime o comando exato com `--yes` que a executa.

| Comando | Método Python em `MicrosoftCalendar` |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

Horários: um horário ISO com offset é convertido para UTC, e um horário sem fuso significa UTC; o Graph recebe todos os eventos com `timeZone: UTC`. Todo horário impresso indica o fuso: as listagens dizem `UTC`, e um evento criado com um offset é confirmado nesse mesmo offset (`Start: 2026-09-10 09:00 AM +10:00`), para que possa ser comparado com o que foi digitado. Antes da 1.8.9, os horários saíam sem fuso, e uma reunião às 16h em Sydney aparecia como `06:00 AM` (#1755). `update` preserva os campos omitidos; strings vazias não limpam um campo. `free` cobre das 09:00 às 17:00 UTC somente nesta agenda, não nas dos participantes. Precisa do escopo `Calendars`.

O código de saída 0 indica uma leitura, uma prévia ou uma gravação bem-sucedida; 1, uma falha operacional com um comando de recuperação; 2, argumentos inválidos. Um erro do Graph imprime o status HTTP e um próximo comando, nunca o corpo da resposta.

## As mesmas funções no seu agente

A CLI é uma camada fina sobre a [ferramenta Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md), então tudo o que o `co outlook` faz, seu agente também pode fazer:

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

Ou chame diretamente:

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## Solução de problemas

Cada falha indica a camada que realmente quebrou, então a linha `Next:` impressa é a correção (#1313). Três camadas podem falhar, e cada uma tem seu próprio comando:

| Causa impressa | Camada | Próximo comando |
| --- | --- | --- |
| `Microsoft account not connected` | não há registro local | `co auth microsoft` |
| `Microsoft <scope> permission missing` (Mail, `Contacts.ReadWrite`, `Calendars`) | o registro é anterior ao escopo | `co auth microsoft`; uma renovação não amplia os escopos |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | sua chave da OpenOnion não existe ou não vale mais; a concessão da Microsoft está em ordem | `co auth` |
| `Microsoft authorization expired or was revoked.` | a Microsoft rejeitou o token de atualização | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | registro local incompleto | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | o Graph recusou a chamada; o corpo nunca é impresso | o próximo passo do próprio comando (`co outlook inbox`, `co outlook calendar list`) |

Outros casos:

- **`No email #N in your inbox`** → o número está fora do intervalo; execute `co outlook inbox` para atualizar a listagem.
- **`co outlook cancel` rejeitado com 403** → alguns tenants corporativos ou de estudante do Exchange impedem que a API exclua mensagens adiadas; use Cancel Send no Outlook. Em contas pessoais do outlook.com, o cancelamento funciona normalmente.

As reuniões do Teams exigem uma conta corporativa ou de estudante da Microsoft. Antes de criar qualquer coisa, `co outlook calendar teams` lê o `allowedOnlineMeetingProviders` da agenda; quando `teamsForBusiness` não está entre eles (uma conta pessoal do outlook.com informa `unknown`), ele sai com 1 e "This Microsoft account can't create Teams meetings", e nenhum evento é criado nem convite enviado. Sem essa verificação, o Graph ignoraria o pedido do Teams, criaria o evento mesmo assim e mandaria a todos os participantes um convite sem link.

Se a criação em uma conta que permite o Teams ainda devolver um evento sem um link de reunião utilizável, o comando sai com 1 e guarda o ID do evento. Use `co outlook calendar read EVENT_ID` para inspecionar esse evento; não repita a criação. Se faltar o ID do evento, liste a agenda antes de outra gravação.
