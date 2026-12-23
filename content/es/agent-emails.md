---
title: "Enviar y recibir correo con agentes en Python | ConnectOnion"
description: "Usa send_email() y get_emails() para enviar mensajes y leer el buzón de un agente directamente desde Python."
heading: "Correo del agente"
lead: "Envía y recibe correos con funciones sencillas. Sin configuración ni complicaciones."
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## Inicio rápido

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## Dos capacidades

### Enviar correo

Envía correos sin configurar nada. Tu agente recibe automáticamente una dirección de correo única.

`send_email(to, subject, message)`

### Recibir correo

Lee correos de cualquier bandeja de entrada IMAP. Funciona con Gmail, Outlook o cualquier otro proveedor.

`get_emails(last=10, unread=False)`

## Todas las funciones

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## Correo del agente o Gmail

### Correo del agente (esta página)

- Funciones sencillas: send_email, get_emails
- Funciona con cualquier proveedor de correo (IMAP)
- Envío sin configuración (OpenOnion)
- Ideal para automatizaciones sencillas

### Gmail (OAuth)

- Clase Gmail completa con más de 15 métodos
- Etiquetas, archivar, destacar, papelera
- Búsqueda avanzada y funciones de CRM
- Ideal para quienes usan Gmail a fondo

¿Necesitas más funciones? Consulta [Gmail](/gmail) para gestionar la bandeja de entrada por completo.
