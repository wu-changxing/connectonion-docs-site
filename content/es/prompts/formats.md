---
title: "Formatos de archivo para prompts | ConnectOnion"
description: "Usa cualquier formato de archivo de texto. ConnectOnion solo lee el contenido. Aprende qué formatos de prompt puedes usar en ConnectOnion, con ejemplos en Python y consejos de configuración."
heading: "Formatos de archivo para prompts"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

Usa cualquier formato de archivo de texto. ConnectOnion solo lee el contenido.

Lo esencial

ConnectOnion no analiza los formatos: solo lee el texto y se lo pasa al LLM. Usa el formato que prefiera tu equipo.

Formatos admitidos

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## Por qué importa

- ✓ **Sin ataduras**: usa el formato que tu equipo ya prefiera
- ✓ **Preparado para el futuro**: los formatos nuevos funcionan automáticamente, sin cambiar el código
- ✓ **Sencillo**: sin análisis complejos, esquemas ni conversores

## Detalles de los formatos

- .md Markdown: el más legible, admite encabezados y listas
- .txt Texto sin formato: sencillo y universal
- .yaml YAML: útil para añadir metadatos estructurados junto al texto del prompt
- .json JSON: legible por máquinas, fácil de generar por programa
- (ninguna) Sin extensión: sirve cualquier archivo de texto
