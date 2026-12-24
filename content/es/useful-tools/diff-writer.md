---
title: "DiffWriter: diffs de archivos y aprobación humana | ConnectOnion"
description: "Usa DiffWriter para mostrar los cambios propuestos en los archivos y pedir aprobación antes de escribirlos. Puedes obtener una copia local con co copy diff_writer."
heading: "DiffWriter"
lead: "Escritura de archivos con supervisión humana: muestra el diff y pide aprobación."
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## Instalación

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

¿Quieres personalizarlo? Ejecuta [`co copy diff_writer`](/cli) para obtener una copia editable.

## API

### write(agent, path, content)

Escribe contenido en un archivo, mostrando el diff y pidiendo la aprobación del usuario. `agent` se inserta automáticamente cuando se usa como herramienta de un agente: el LLM nunca ve ese parámetro.

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

Muestra el diff sin escribir (modo de vista previa).

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

Lee el contenido de un archivo.

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## Opciones de aprobación

Cuando se propone un cambio en un archivo con `mode="normal"`, DiffWriter envía una vista previa del diff y una pregunta de aprobación por `agent.io` (un canal WebSocket); no hay un diálogo integrado en la terminal. El frontend presenta como quiera estas tres opciones:

| Opción | Efecto |
| --- | --- |
| "Yes, apply this change" | Aplica este cambio y vuelve a preguntar en el siguiente |
| "Yes to all (auto-approve)" | Aplica este cambio y pasa al modo `auto` durante el resto de la sesión |
| "No, reject and give feedback" | Rechaza y da comentarios para que el agente lo intente de nuevo |

Si no hay ningún canal `io` conectado (por ejemplo, al ejecutarlo fuera de una sesión alojada o web), la escritura se aprueba automáticamente sin preguntar.

## Modos

### mode

Tres modos de permisos, como el ciclo de Shift+Tab en Claude Code.

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## Uso con Agent

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## Flujo de comentarios

Cuando el usuario rechaza un cambio:

1. Se le pregunta: "What should the agent do instead for hello.py?"
2. El usuario escribe un comentario, por ejemplo, "use snake_case for function names"
3. El agente recibe: `"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. El agente puede volver a intentarlo teniendo en cuenta el comentario

## Casos de uso habituales

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## Personalización

¿Necesitas modificar el comportamiento de DiffWriter? Copia el código fuente en tu proyecto:

```bash
co copy diff_writer
```

Después impórtalo desde tu copia local:

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
