---
title: "Plugin auto_compact: compactar el contexto | ConnectOnion"
description: "Comprime el contexto automáticamente cuando la conversación se alarga demasiado y evita superar el límite de tokens sin interrumpir al agente."
heading: "auto_compact"
lead: "Comprime el contexto automáticamente cuando la conversación se alarga demasiado y evita superar el límite de tokens sin interrumpir al agente."
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

Cuando el contexto llega al 90 %, los mensajes antiguos se resumen y se sustituyen: el agente sigue trabajando sin alcanzar los límites de tokens.

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## Cómo funciona

- **Vigila después de cada llamada al LLM**: tras cada respuesta comprueba `context_percent`. Necesita al menos 8 mensajes para activarse.
- **Resume los mensajes antiguos**: llama a `co/gemini-3.7-flash` para generar un resumen compacto de los turnos anteriores (800 palabras como máximo).
- **Los sustituye por el resumen**: conserva el prompt de sistema + el mensaje de resumen + los últimos 5 mensajes. Descarta el resto. La sesión continúa con normalidad.

| Umbral | Mínimo de mensajes | Mensajes que se conservan | Modelo para el resumen |
| --- | --- | --- | --- |
| 90 % | 8 | sistema + resumen + últimos 5 | co/gemini-3.7-flash |

## Cuándo usarlo

- **Análisis de archivos largos**: los agentes que leen muchos archivos grandes llenan el contexto enseguida
- **Operaciones por lotes**: procesar decenas de elementos en un bucle
- **Sesiones de co ai**: ya viene incluido de forma predeterminada en `co ai`
- **Agentes de investigación**: sesiones largas de navegar y resumir contenido

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `after_llm` | check_and_compact | Comprueba el uso y compacta si es >= 90 % |
