---
title: "Integrar Outlook con agentes de IA en Python | ConnectOnion"
description: "Usa las herramientas de Outlook basadas en Microsoft Graph para leer, buscar, enviar y gestionar mensajes desde un agente en Python."
heading: "Outlook"
lead: "Dales a tus agentes acceso completo a Outlook con la API de Microsoft Graph. Lee, busca, envía y gestiona correos."
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

Opción 2: copiar y personalizar

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## Inicio rápido

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## Configuración

Autentícate con Microsoft:

```bash
co auth microsoft
```

Tu agente ya puede leer y gestionar los correos de Outlook.

**¿Quieres cambiar de cuenta?** Vuelve a ejecutar `co auth microsoft` para conectar otra cuenta de Microsoft.

## CLI: co outlook

No necesitas un agente para usar tu buzón: la misma conexión con Outlook sirve para una CLI. Después de `co auth microsoft`, trabaja con tu correo directamente desde la terminal:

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

### Opciones de envío

#### --cc, --bcc

Destinatarios en CC / CCO (separados por comas si son varios)

#### --attach, -a

Adjunta un archivo local: imágenes, capturas de pantalla, PDF. Repite la opción para adjuntar varios archivos. Microsoft Graph limita el total a unos 3 MB.

#### --at

Programa la entrega: `+30m`, `+2h` o una hora UTC en formato ISO como `2026-07-06T15:30:00Z`. Usa la entrega diferida de Exchange, así que el correo espera en el servidor aunque tu máquina se desconecte.

#### message = '-'

Lee el cuerpo del correo desde stdin: pásale por una tubería la salida de un comando o un archivo.

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### Gestionar los envíos programados

Los correos programados se quedan en Borradores hasta la hora de entrega. Mira qué hay en cola y cancélalo antes de que Exchange lo envíe:

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` elimina el mensaje pendiente para que nunca salga. Algunos tenants de Exchange de trabajo o escuela rechazan la eliminación con un 403; en ese caso, usa la opción "Cancelar envío" del propio Outlook. En las cuentas personales de outlook.com, cancel funciona con normalidad.

## Métodos del agente

### Leer correos

#### read_inbox(last=10, unread=False)

Lee correos de la bandeja de entrada

- `last` - Número de correos (predeterminado: 10)
- `unread` - Solo los correos sin leer (predeterminado: False)

#### get_sent_emails(max_results=10)

Obtiene los correos que enviaste

#### get_email_body(email_id)

Obtiene el contenido completo del correo con las cabeceras

### Búsqueda

#### search_emails(query, max_results=10)

Busca correos con la búsqueda de Microsoft Graph

Consultas de ejemplo:

- "quarterly report"
- "meeting notes"
- "invoice"

### Enviar correos

#### send(to, subject, body, cc=None, bcc=None)

Envía un correo con la API de Microsoft Graph

- `to` - Correo del destinatario (separados por comas si son varios)
- `subject` - Asunto del correo
- `body` - Cuerpo del correo (texto sin formato)
- `cc` - Destinatarios en CC, opcional
- `bcc` - Destinatarios en CCO, opcional

#### reply(email_id, body)

Responde a un correo existente

### Acciones

#### mark_read(email_id)

Marca un correo como leído

#### mark_unread(email_id)

Marca un correo como no leído

#### archive_email(email_id)

Mueve un correo a la carpeta de archivo

### Estadísticas

#### count_unread()

Cuenta los correos sin leer de la bandeja de entrada

#### get_my_email()

Obtiene la dirección de correo de Microsoft conectada

## Ejemplo completo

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

## Personalización

¿Necesitas modificar el comportamiento de Outlook? Copia el código fuente en tu proyecto:

```bash
co copy outlook
```

Después impórtalo desde tu copia local:

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## Solución de problemas

#### Faltan los scopes de Microsoft Mail

Ejecuta `co auth microsoft`

#### No se encuentran las credenciales

Ejecuta `co auth microsoft`

#### El token caducó

Los tokens se renuevan automáticamente. Si el problema continúa, vuelve a ejecutar `co auth microsoft`.

## Relacionado

#### Integración con Microsoft

Configuración completa de OAuth e integración del calendario

#### Gmail

Integración con Gmail para usuarios de Google
