---
title: "Integrar o Outlook a agentes de IA em Python | ConnectOnion"
description: "Use as ferramentas do Outlook baseadas no Microsoft Graph para ler, buscar, enviar e gerenciar mensagens com um agente em Python."
heading: "Outlook"
lead: "Dê aos seus agentes acesso completo ao Outlook pela API Microsoft Graph. Leia, busque, envie e gerencie e-mails."
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

Opção 2: copiar e personalizar

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## Início rápido

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## Configuração

Autentique-se com a Microsoft:

```bash
co auth microsoft
```

Agora seu agente pode ler e gerenciar e-mails do Outlook.

**Trocar de conta?** Execute `co auth microsoft` de novo para conectar outra conta Microsoft.

## CLI: co outlook

Você não precisa de um agente para usar sua caixa de e-mail: a mesma conexão com o Outlook alimenta uma CLI. Depois de `co auth microsoft`, trabalhe com seu e-mail direto do terminal:

```bash
co outlook
```

```bash
co outlook inbox --unread
co outlook inbox --last 25
```

```bash
co outlook read 3
```

```bash
co outlook send alice@example.com "Quarterly report" "Draft attached, feedback welcome."
```

```bash
co outlook reply 3 "Sounds good, see you then."
```

```bash
co outlook sent
co outlook search "invoice"
```

### Opções de envio

#### --cc, --bcc

Destinatários em CC / CCO (separe vários com vírgulas)

#### --attach, -a

Anexa um arquivo local: imagens, capturas de tela, PDFs. Repita a opção para vários arquivos. O Microsoft Graph limita o total a cerca de 3 MB.

#### --at

Agenda a entrega: `+30m`, `+2h` ou um horário ISO em UTC, como `2026-07-06T15:30:00Z`. Usa a entrega adiada do Exchange, então o e-mail espera no servidor mesmo que sua máquina fique offline.

#### message = '-'

Lê o corpo do e-mail da stdin: passe a saída de um comando ou um arquivo por pipe.

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### Gerenciar envios agendados

Os e-mails agendados ficam em Rascunhos até a hora da entrega. Veja o que está na fila e cancele antes que o Exchange envie:

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` exclui a mensagem pendente, então ela nunca é enviada. Alguns ambientes do Exchange de trabalho ou escola recusam a exclusão com 403; nesses casos, use o "Cancel Send" do próprio Outlook. Em contas pessoais outlook.com, o cancelamento funciona normalmente.

## Métodos do agente

### Ler e-mails

#### read_inbox(last=10, unread=False)

Lê e-mails da caixa de entrada

- `last` - Quantidade de e-mails (padrão: 10)
- `unread` - Só e-mails não lidos (padrão: False)

#### get_sent_emails(max_results=10)

Obtém os e-mails que você enviou

#### get_email_body(email_id)

Obtém o conteúdo completo do e-mail, com cabeçalhos

### Busca

#### search_emails(query, max_results=10)

Busca e-mails com a pesquisa do Microsoft Graph

Exemplos de consultas:

- "quarterly report"
- "meeting notes"
- "invoice"

### Enviar e-mails

#### send(to, subject, body, cc=None, bcc=None)

Envia um e-mail pela API Microsoft Graph

- `to` - E-mail do destinatário (separe vários com vírgulas)
- `subject` - Assunto do e-mail
- `body` - Corpo do e-mail (texto simples)
- `cc` - Destinatários em CC (opcional)
- `bcc` - Destinatários em CCO (opcional)

#### reply(email_id, body)

Responde a um e-mail existente

### Ações

#### mark_read(email_id)

Marca o e-mail como lido

#### mark_unread(email_id)

Marca o e-mail como não lido

#### archive_email(email_id)

Move o e-mail para a pasta de arquivo morto

### Estatísticas

#### count_unread()

Conta os e-mails não lidos na caixa de entrada

#### get_my_email()

Obtém o endereço de e-mail da conta Microsoft conectada

## Exemplo completo

```python
from connectonion import Agent, Outlook, Memory

outlook = Outlook()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[outlook, memory],
    system_prompt="You help manage Outlook emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and summarize them")
agent.input("Send an email to alice@example.com about the project update")
agent.input("Find all emails about the quarterly report")
agent.input("How many unread emails do I have?")
```

## Personalização

Precisa mudar o comportamento do Outlook? Copie o código-fonte para o seu projeto:

```bash
co copy outlook
```

Depois importe da sua cópia local:

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## Solução de problemas

#### Faltam os escopos Microsoft Mail

Execute `co auth microsoft`

#### Credenciais não encontradas

Execute `co auth microsoft`

#### Token expirado

Os tokens são renovados automaticamente. Se o problema continuar, execute `co auth microsoft` de novo.

## Relacionados

#### Integração com a Microsoft

Configuração completa do OAuth e integração com a agenda

#### Gmail

Integração com o Gmail para quem usa o Google
