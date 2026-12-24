---
title: "Plugins integrados — ConnectOnion"
description: "Plugins integrados de ConnectOnion: skills (comandos con barra), tool_approval (interfaz web), re_act (razonamiento ReAct), eval, subagents, auto_compact y más. Añádelos a cualquier agente con plugins=[...]."
heading: "Plugins útiles"
lead: "Plugins listos para usar de connectonion.useful_plugins"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## ¿Qué es un plugin?

Un plugin es una lista reutilizable de manejadores de eventos. Usa `plugins=[...]` para añadir funciones ya preparadas a cualquier agente.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

Aprende a crear plugins propios en la [documentación del sistema de plugins](/plugin).

### Patrón ReAct

`re_act`

Confirma la petición del usuario antes de actuar y, después de cada tanda de llamadas a herramientas, reflexiona sobre lo aprendido

Cuando tu agente necesita razonar paso a paso antes de actuar. Mejora la precisión en tareas de varios pasos.

- sin configuración
- after_user_input (confirmar)
- after_tools (reflexionar)

### Evaluación de tareas

`eval`

Genera un resultado esperado antes de que se ejecute la tarea y luego un LLM juzga si el agente lo consiguió de verdad

Cuando quieres saber de forma automática si tu agente completó bien la tarea o no.

- sin configuración
- after_user_input (generate_expected)
- on_complete (evaluate_completion)

### Formateador de resultados con imágenes

`image_result_formatter`

Da formato automáticamente a las imágenes en base64 de los resultados de las herramientas para los modelos con visión (GPT-4o, etc.)

Cuando una herramienta devuelve una captura o una imagen y quieres que el modelo con visión la vea de verdad.

sin configuración after_tools

### Plugin de Gmail

`gmail_plugin`

Manejadores de eventos preconfigurados para flujos de trabajo con Gmail

Cuando creas un asistente de correo. Resuelve de serie los flujos de leer, responder y etiquetar.

- necesita autorización de Gmail
- before_each_tool (aprobación)
- after_each_tool (sincronización con el CRM)

### Plugin de calendario

`calendar_plugin`

Manejadores de eventos preconfigurados para flujos de gestión del calendario

Cuando creas un asistente para agendar citas. Se ocupa de crear eventos y comprobar la disponibilidad.

necesita autorización de Google before_each_tool

### Aprobación de shell

`shell_approval`

Por seguridad, pide confirmación al usuario antes de ejecutar comandos de shell

Esencial cuando tu agente ejecuta comandos de shell en producción. Evita operaciones destructivas por accidente.

sin configuración before_each_tool

### Vigilancia de eventos

`watch_events`

Añade a un Agent en ejecución los eventos externos reclamados, en los límites entre iteraciones

Cuando un Agent activo debe ver los datos de un evento nuevo antes de la siguiente decisión del modelo.

- necesita una fuente de eventos
- before_iteration
- after_iteration

### Recordatorio del sistema

`system_reminder`

Inserta indicaciones según el contexto en los resultados de las herramientas para orientar el comportamiento del agente

Cuando el agente repite el mismo error. Inserta un recordatorio de corrección después de cada llamada a una herramienta.

sin configuración after_each_tool

## Combinar plugins

Los plugins se pueden combinar para lograr comportamientos más potentes:

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## Personalizar plugins

¿Necesitas modificar un plugin integrado? Cópialo en tu proyecto:

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

Después impórtalo desde tu copia local y personalízalo:

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

Consulta [co copy](/cli) para ver todos los detalles.

## Crea tu propio plugin

Aprende a crear plugins a medida con el sistema de eventos

[Documentación del sistema de plugins](/plugin)
