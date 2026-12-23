---
title: "Plugin system_reminder: guiar al agente | ConnectOnion"
description: "Inserta indicaciones según el contexto en los resultados de las herramientas. Aprende a usar system_reminder en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "system_reminder"
lead: "Inserta indicaciones según el contexto en los resultados de las herramientas"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## Qué hace

El plugin `system_reminder` inserta indicaciones según el contexto en los resultados de las herramientas para orientar el comportamiento del agente, sin llamadas adicionales a la API.

### Ejemplo: después de escribir código

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

¿Quieres personalizarlo? Ejecuta [`co copy system_reminder`](/cli) para obtener una copia editable con los recordatorios integrados.

## Cómo funciona

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## Categorías de recordatorios

Siguiendo los patrones de Claude Code, los recordatorios del sistema se dividen en cinco categorías:

| Categoría | Propósito | Ejemplo |
| --- | --- | --- |
| Empujones en el flujo de trabajo | Sugerencias suaves de buenas prácticas | "Consider running tests" |
| Avisos de estado | Informan de cambios de estado | "You exited plan mode" |
| Eventos externos | Reaccionan a cambios externos | "File was modified by linter" |
| Siguientes pasos | Orientan sobre qué hacer después | "Verify your implementation" |
| Inserción de contexto | Aportan información relevante | "This file contains secrets" |

## Formato de los archivos de recordatorio

Cada recordatorio del sistema es un archivo Markdown con frontmatter YAML:

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### Campos del frontmatter

| Campo | Obligatorio | Descripción |
| --- | --- | --- |
| `name` | Sí | Identificador único |
| `triggers` | Sí | Lista de condiciones de activación |
| `triggers[].tool` | No | Nombre de la herramienta que debe coincidir |
| `triggers[].path_pattern` | No | Patrón o patrones glob para rutas de archivo |
| `triggers[].command_pattern` | No | Patrón o patrones glob para comandos |

## Personalización

Copia en tu proyecto el plugin y los recordatorios integrados:

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

Esto crea:

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

Después impórtalo desde tu copia local y añade recordatorios nuevos:

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## Principios de diseño

### Suaves, no impositivos

- ✓ "Consider running tests"
- ✗ "You MUST run tests now"

### Según el contexto, sin saturar

Se activan solo cuando son relevantes, no después de cada llamada a una herramienta

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | Añade el recordatorio que corresponde al resultado de la herramienta |

## Código fuente

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
