---
title: "Integración con Microsoft para agentes de IA | ConnectOnion"
description: "Envía correos con Outlook y lee eventos del calendario desde tus agentes de IA. Configuración en 30 segundos, con ejemplos en Python y consejos de configuración en ConnectOnion."
heading: "Integración con Microsoft"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

Envía correos con Outlook y lee eventos del calendario desde tus agentes de IA. Configuración en 30 segundos.

## Inicio rápido

```bash
co auth microsoft
```

### Qué ocurre:

1. Se inicia un callback temporal en `127.0.0.1` con una clave de cifrado efímera
2. Se abre el navegador en la pantalla de consentimiento OAuth de Microsoft
3. Autorizas los permisos de correo y calendario
4. El resultado cifrado vuelve directamente a la CLI; solo si todo sale bien se guardan las credenciales en el `.env` local y en el global `~/.co/keys.env`
5. Ya puedes usar las herramientas de Outlook y del calendario

Eso es todo. Tus agentes ya pueden enviar correos con Outlook y leer tu calendario de Microsoft.

## Requisitos previos

Antes de ejecutar `co auth microsoft`, tienes que autenticarte con OpenOnion:

```bash
co auth
```

Esto crea tu `OPENONION_API_KEY`, necesaria para que funcione el OAuth de Microsoft.

## Qué se guarda

Después de autenticarte correctamente, tu archivo `.env` contiene:

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### Notas de seguridad

- Las credenciales se guardan tanto en el `.env` local como en `~/.co/keys.env`
- En sistemas Unix, los permisos del archivo se fijan en `0600` (lectura y escritura solo para el propietario)
- oo-api no almacena ningún token de Microsoft ni credenciales cifradas
- La renovación usa un proxy de backend sin estado; la CLI guarda los tokens rotados en los archivos env locales
- Puedes revocar el acceso cuando quieras en los ajustes de tu cuenta de Microsoft

## Permisos solicitados

Cuando ejecutas `co auth microsoft`, solicitamos estos scopes de la API de Microsoft Graph:

| Scope | Propósito | Qué pueden hacer los agentes |
| --- | --- | --- |
| Mail.Read | Leer los correos del usuario | Leer la bandeja de entrada, buscar correos |
| Mail.Send | Enviar correos en tu nombre | Enviar correos con Outlook |
| Calendars.Read | Leer eventos del calendario | Leer tu calendario para comprobar la disponibilidad |
| Calendars.ReadWrite | Crear/modificar eventos | Crear y actualizar eventos del calendario |
| User.Read | Obtener tu perfil | Identificar qué cuenta de Microsoft está conectada |

### La privacidad, primero

Solo solicitamos los permisos necesarios. No podemos:

- ✕ Eliminar tus correos
- ✕ Acceder a tu OneDrive ni a otros servicios
- ✕ Acceder a tus contactos más allá del perfil básico

## Usar el OAuth de Microsoft en los agentes

Una vez autenticados, tus agentes pueden usar las herramientas basadas en Microsoft:

### Enviar correo con Outlook

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### Leer eventos del calendario

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Métodos de la herramienta Outlook

La herramienta `Outlook` ofrece estas funciones:

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Métodos de la herramienta Microsoft Calendar

La herramienta `MicrosoftCalendar` ofrece:

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## Solución de problemas

### "Not authenticated with OpenOnion"

Primero tienes que ejecutar `co auth` para obtener tu `OPENONION_API_KEY`:

```bash
co auth
co auth microsoft
```

### Se agota el tiempo de autorización

Si la autorización no se completa en la ventana del navegador en 5 minutos:

```bash
co auth microsoft
```

El comando espera en su callback temporal de localhost. El backend no almacena el resultado para consultarlo después.

### Las credenciales no funcionan

Comprueba si las credenciales se guardaron correctamente:

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

Si las credenciales existen pero no funcionan, vuelve a autenticarte:

```bash
co auth microsoft
```

### Revocar el acceso

Para desconectar tu cuenta de Microsoft:

- 1.Ve a [Permisos de la cuenta de Microsoft](https://account.live.com/consent/Manage)
- 2.Busca "OpenOnion" y haz clic en "Quitar"

## Google y Microsoft

Las dos integraciones siguen el mismo patrón en la CLI:

| Característica | Google | Microsoft |
| --- | --- | --- |
| Comando | co auth google | co auth microsoft |
| Correo | Gmail | Outlook |
| Calendario | Google Calendar | Microsoft Calendar |
| API | API de Google | API de Microsoft Graph |
