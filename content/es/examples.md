---
title: "Ejemplos de agentes de IA en Python | ConnectOnion"
description: "Clona agentes de automatización del navegador que ya funcionan o crea una calculadora con validación de entradas, ejecución de herramientas y gestión de errores."
heading: "Ejemplos"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

Agentes reales creados con ConnectOnion, de código abierto y listos para clonar.

## Agente de navegador

`openonion/browser-agent`

[Ver en GitHub](https://github.com/openonion/browser-agent)

Un agente de automatización del navegador totalmente autónomo. Controla Chromium con lenguaje natural: navega, hace clic, extrae datos, toma capturas y rellena formularios.

- Playwright
- Web scraping
- Capturas de pantalla
- Automatización

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## Agente de correo

`openonion/email-agent`

[Ver en GitHub](https://github.com/openonion/email-agent)

Un agente inteligente para gestionar el correo. Lee, responde, clasifica y redacta borradores mediante Gmail o IMAP, y se ocupa de la bandeja de entrada de forma totalmente autónoma.

- Gmail
- IMAP
- Bandeja de entrada
- Borradores

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[Ver en GitHub](https://github.com/openonion/co_ai)

El asistente de programación con IA que viene incluido en la CLI de ConnectOnion. Genera código con un solo prompt, depura de forma interactiva y crea la base de un servidor web desde la terminal.

- CLI
- Generación de código
- Depuración
- Interactivo

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### Crea tu propio agente

Empieza por la guía de inicio rápido o consulta la referencia completa de la API.

[Inicio rápido](/quickstart) [Referencia de la API de Agent](/agent)
