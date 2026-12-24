---
title: "Receber e-mails do agente com Python | ConnectOnion"
description: "Chame get_emails(unread=True) para buscar mensagens não lidas e processar remetente, assunto e conteúdo no seu agente."
heading: "Receber e-mails"
lead: "Veja sua caixa de entrada com uma linha. Processe e-mails com segurança. Sem complicação."
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

Opção 2: copiar e personalizar

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## Início rápido

10 segundos

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

É só isso. Seus e-mails estão aí.

## Conceito principal

Três funções. Nada mais:

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

Importante: os e-mails NÃO são marcados como lidos automaticamente. Você decide quando marcá-los.

## Configuração

Não é preciso configurar nada. O e-mail do seu agente é criado automaticamente:

```bash
co init
co auth
```

Seu agente recebe e-mails em `0x{your_key}@mail.openonion.ai`, endereço guardado em `~/.co/keys.env` como `AGENT_EMAIL`.

## Padrões comuns

### Verificar se há e-mails novos

```python
from connectonion import get_emails, mark_read

# Get unread emails
new_emails = get_emails(unread=True)

for email in new_emails:
    print(f"New from {email['from']}: {email['subject']}")

    # Process the email
    if process_email(email):
        mark_read(email['id'])  # Only mark if processed successfully
```

### Obter o e-mail mais recente

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### Responder a e-mails

```python
from connectonion import get_emails, send_email, mark_read

# Check and reply pattern
for email in get_emails(unread=True):
    if "urgent" in email["subject"].lower():
        # Send reply
        send_email(
            email["from"],
            f"Re: {email['subject']}",
            "I'm on it!"
        )
        # Mark as handled
        mark_read(email['id'])
```

## Referência da API

### get_emails(last=10, unread=False)

Busca e-mails na sua caixa de entrada.

`last` - Quantidade de e-mails a buscar (padrão: 10)

`unread` - Buscar só os e-mails não lidos (padrão: False)

Retorna uma lista de dicionários, um por e-mail:

```python
[
    {
        'id': 'msg_123',
        'from': 'alice@example.com',
        'subject': 'Project Update',
        'message': 'The new feature is ready...',
        'timestamp': '2024-01-15T10:30:00Z',
        'read': False
    }
]
```

### mark_read(email_id)

Marca um e-mail como lido.

`email_id` - O ID do e-mail retornado por get_emails()

### mark_unread(email_id)

Marca um e-mail como não lido.

`email_id` - O ID do e-mail retornado por get_emails()

## Exemplo de agente de e-mail

```python
from connectonion import Agent, get_emails, send_email, mark_read

def check_inbox() -> str:
    """Check inbox for new emails."""
    emails = get_emails(unread=True)
    if not emails:
        return "No new emails"
    return f"Found {len(emails)} unread emails:\n" + "\n".join(
        f"- {e['from']}: {e['subject']}" for e in emails
    )

def reply_to_email(email_id: str, message: str) -> str:
    """Reply to an email by ID."""
    emails = get_emails(last=50)
    email = next((e for e in emails if e['id'] == email_id), None)
    if not email:
        return "Email not found"

    send_email(email['from'], f"Re: {email['subject']}", message)
    mark_read(email_id)
    return f"Replied to {email['from']}"

agent = Agent(
    name="email-assistant",
    tools=[check_inbox, reply_to_email],
    system_prompt="You help manage emails. Check inbox and reply as needed."
)

agent.input("Check my inbox and summarize what's there")
```

## Por que não marcar automaticamente?

### O problema de marcar automaticamente

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### Nossa abordagem segura

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

Precisa de todos os recursos do Gmail (marcadores, busca, CRM)? Veja a página do [Gmail](/gmail).

## Filosofia

Três funções para tudo o que envolve e-mail:

- `get_emails()` - Ler e-mails
- `send_email()` - Enviar e-mails
- `mark_read()` - Marcar como processado

Sem complexidade. Sem confusão. Só e-mail.

Mantenha simples o que é simples.
