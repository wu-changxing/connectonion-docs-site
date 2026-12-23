---
title: "Integrar Gmail con agentes de IA en Python | ConnectOnion"
description: "Lee, busca, organiza y analiza mensajes de Gmail con una herramienta para agentes, o copia la implementación en tu proyecto para personalizarla."
heading: "Gmail"
lead: "Dales a tus agentes acceso completo a Gmail. Lee, busca, organiza y analiza correos."
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

Opción 2: copiar y personalizar

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## Inicio rápido

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## Configuración

Autentícate con Google:

```bash
co auth google
```

Tu agente ya puede leer y gestionar Gmail.

**¿Quieres cambiar de cuenta?** Vuelve a ejecutar `co auth google` para conectar otra cuenta de Google.

## Desde la terminal

La misma cuenta está a un comando de distancia: [co gmail](/cli/gmail) se apoya en esta herramienta, así que puedes leer, responder, enviar y buscar sin escribir un agente:

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

Los listados van numerados y los números se refieren a tu último listado. La salida redirigida por una tubería incluye los ID de mensaje completos.

## Métodos del agente

### Leer correos

#### read_inbox(last=10, unread=False)

Lee correos de la bandeja de entrada

- `last` - Número de correos (predeterminado: 10)
- `unread` - Solo los correos sin leer (predeterminado: False)

#### list_inbox(last=10, unread=False)

Obtiene lo mismo que `read_inbox`, pero devuelve una lista de **diccionarios** (id, sender, subject, date, unread) en lugar de texto con formato. Es la estructura con la que `co gmail` genera su tabla y la que te conviene cuando procesas los datos en vez de mostrarlos.

- `last` - Número de correos (predeterminado: 10)
- `unread` - Solo los correos sin leer (predeterminado: False)

#### get_sent_emails(max_results=10)

Obtiene los correos que enviaste

#### get_all_emails(max_results=50)

Obtiene correos de todas las carpetas (bandeja de entrada, enviados, archivados)

#### get_email_body(email_id)

Obtiene el contenido completo del correo

#### get_email_attachments(email_id)

Lista los adjuntos (nombre de archivo, tamaño)

### Búsqueda

#### list_search(query, max_results=10)

Usa la misma sintaxis de consulta de Gmail que `search_emails`, pero devuelve una lista de **diccionarios** (id, sender, subject, date, unread): resultados estructurados que puedes filtrar, ordenar o pasar directamente a `get_email_body()`.

#### search_emails(query, max_results=10)

Busca con la sintaxis de consulta de Gmail

Consultas de ejemplo:

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### Acciones

#### mark_read(email_id)

Marca un correo como leído

#### mark_unread(email_id)

Marca un correo como no leído

#### archive_email(email_id)

Archiva un correo (lo quita de la bandeja de entrada)

#### star_email(email_id)

Destaca un correo con una estrella

### Etiquetas

#### get_labels()

Lista todas las etiquetas de Gmail

#### add_label(email_id, label)

Añade una etiqueta a un correo

#### get_emails_with_label(label, max_results=10)

Obtiene los correos que tienen una etiqueta concreta

### Estadísticas

#### count_unread()

Cuenta los correos sin leer

### Funciones de CRM

#### get_all_contacts(max_emails=500)

Extrae todos los contactos únicos de los correos

- Extracción rápida basada en expresiones regulares
- Devuelve una lista de contactos con correo y nombre

#### analyze_contact(email, max_emails=50)

Analiza un contacto concreto con un LLM

- Aporta el contexto de la relación, temas, patrones y etiquetas
- Ejemplo: `gmail.analyze_contact("alice@example.com")`

## Ejemplo completo

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## Personalización

¿Necesitas modificar el comportamiento de Gmail? Copia el código fuente en tu proyecto:

```bash
co copy gmail
```

Después impórtalo desde tu copia local:

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## Solución de problemas

#### Falta el scope gmail.readonly

Ejecuta `co auth google`

#### No se encuentran las credenciales

Ejecuta `co auth google`
