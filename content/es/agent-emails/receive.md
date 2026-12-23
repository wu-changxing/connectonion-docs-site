---
title: "Recibir correo del agente con Python | ConnectOnion"
description: "Llama a get_emails(unread=True) para obtener los mensajes sin leer y procesar en tu agente el remitente, el asunto y el contenido."
heading: "Recibir correo"
lead: "Revisa tu bandeja de entrada con una línea. Procesa los correos con seguridad. Sin complicaciones."
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

Opción 2: copiar y personalizar

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## Inicio rápido

10 segundos

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

Eso es todo. Ya tienes tus correos.

## Concepto básico

Tres funciones. Nada más:

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

Importante: los correos NO se marcan automáticamente como leídos. Tú decides cuándo marcarlos.

## Configuración

No hace falta configurar nada. El correo de tu agente se crea automáticamente:

```bash
co init
co auth
```

Tu agente recibe correos en `0x{your_key}@mail.openonion.ai`, dirección que se guarda en `~/.co/keys.env` como `AGENT_EMAIL`.

## Patrones comunes

### Comprobar si hay correos nuevos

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

### Obtener el último correo

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### Responder correos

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

## Referencia de la API

### get_emails(last=10, unread=False)

Obtiene correos de tu bandeja de entrada.

`last` - Número de correos que se obtienen (predeterminado: 10)

`unread` - Obtiene solo los correos sin leer (predeterminado: False)

Devuelve una lista de diccionarios de correos:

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

Marca un correo como leído.

`email_id` - El ID del correo que devuelve get_emails()

### mark_unread(email_id)

Marca un correo como no leído.

`email_id` - El ID del correo que devuelve get_emails()

## Ejemplo de agente de correo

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

## ¿Por qué no se marcan solos?

### El problema de marcarlos automáticamente

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### Nuestro enfoque seguro

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

¿Necesitas todas las funciones de Gmail (etiquetas, búsqueda, CRM)? Consulta [Gmail](/gmail).

## Filosofía

Tres funciones para todo lo relacionado con el correo:

- `get_emails()` - Leer correos
- `send_email()` - Enviar correos
- `mark_read()` - Marcar como procesado

Sin complejidad. Sin confusión. Solo correo.

Que lo sencillo siga siendo sencillo.
