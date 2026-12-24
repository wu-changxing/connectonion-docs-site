---
title: "Herramientas integradas — ConnectOnion"
description: "Herramientas integradas de ConnectOnion: Gmail, Shell, FileTools, BrowserAutomation, Memory, WebFetch, DiffWriter y más. Copia cualquiera con co copy <name> para personalizarla en tu proyecto."
heading: "Herramientas útiles"
lead: "Herramientas listas para usar de connectonion.useful_tools"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## Uso rápido

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### Correo electrónico

Envía y recibe correo con distintos proveedores

### Gmail

Integración completa con Gmail mediante OAuth

### Outlook

Integración con el correo de Microsoft 365

### Correo del agente

Correo genérico por SMTP/IMAP

### Calendario

Agenda reuniones y gestiona calendarios

### Google Calendar

Integración con Google Calendar

### Calendario de Microsoft

Integración con el calendario de Outlook

### Memoria y almacenamiento

Memoria persistente y almacenamiento de conocimiento

### Memory

Memoria persistente basada en RAG

### Web

Obtén contenido web e interactúa con él

### WebFetch

Obtén y analiza páginas web

### Sistema

Operaciones del sistema y de la terminal

### Shell

Ejecuta comandos de shell

### Terminal

Sesiones de terminal interactivas

### Productividad

Gestión de tareas y herramientas de productividad

### Lista de tareas

Gestión de tareas para agentes

### Desarrollo

Herramientas de desarrollo y código

### FileTools

Lee y edita archivos con seguimiento de seguridad

### read_file

Lee cualquier archivo: texto, imágenes, PDF, PPTX, DOCX, audio, video

### Diff Writer

Escribe diffs de código

### Comandos con barra

Comandos de CLI personalizados

### Codex

Controla OpenAI Codex a través de su app-server nativo, con reanudación y aprobación por acción

## Personalizar las herramientas integradas

¿Necesitas modificar una herramienta integrada? Cópiala en tu proyecto:

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

Después impórtala desde tu copia local y personalízala:

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

Consulta [co copy](/cli) para ver todos los detalles.

## Crear herramientas propias

Cualquier función de Python puede ser una herramienta. Solo tienes que pasársela al Agent:

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

Más información en la [documentación de herramientas](/tools).
