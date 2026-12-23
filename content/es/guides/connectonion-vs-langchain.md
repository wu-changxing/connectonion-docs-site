---
title: "ConnectOnion vs LangChain | ConnectOnion"
description: "ConnectOnion es el kit CLI co que ejecuta un agente. LangChain es un framework de Python para construir el agente, con LangGraph cuando el flujo es un grafo con estado. Cuándo elegir cada uno."
heading: "ConnectOnion vs LangChain"
lead: "ConnectOnion es el kit CLI co que ejecuta un agente. LangChain es un framework de Python para construir el agente, con LangGraph cuando el flujo de trabajo es un grafo con estado. Cuándo elegir cada uno."
source: "efeab896dc0c"
anchors: ["start-with-the-job-not-the-logo","how-a-tool-is-declared","where-the-capability-lives","connectonion39s-own-agent-loop","use-both-when-you-need-both","faq","does-this-page-rank-one-framework-faster-or-cheaper","is-langchain-a-cli-i-install-for-claude-code","which-python-version-does-connectonion-stable-use","can-i-keep-langgraph-and-still-use-connectonion","related"]
---

ConnectOnion y LangChain son capas distintas. ConnectOnion estable 1.9.8 (Apache-2.0, Python 3.11+) te da el comando `co`: Claude Code, Codex, Cursor o un agente de Python que escribas ejecuta comandos de shell normales para Gmail, Outlook, un navegador con sesión iniciada, apps de chat y archivos, y lee `--help` solo del comando que está a punto de ejecutar. La documentación de LangChain describe un framework para construir ese agente en código: `create_agent` combina un modelo, herramientas, un prompt y middleware, y LangGraph es el runtime de más bajo nivel para cuando quieres un grafo de estado explícito, ejecución duradera e intervención humana en el proceso. Usa ConnectOnion cuando un agente que ya tienes necesita esos servicios desde el shell. Usa LangChain cuando el programa que escribes es el agente y quieres las integraciones de modelos de ese framework o un flujo de LangGraph. Aun así, una herramienta de LangChain puede ejecutar `co`.

## 1. Empieza por el trabajo, no por el logotipo

Si el trabajo es "deja que Claude Code lea mi Gmail" o "dale a este agente un navegador que mantenga la sesión", la interfaz en esta documentación es un comando de shell: `pip install connectonion`, `co init` y luego `co gmail` o `co browser`. Si el trabajo es "este servicio de Python es el agente, y quiero controlar su bucle", la [introducción](https://docs.langchain.com/oss/python/langchain/overview) de LangChain empieza por `create_agent`.

## 2. Cómo se declara una herramienta

En el SDK de Python de ConnectOnion, una herramienta es una función normal. Las anotaciones de tipo son los argumentos y el docstring es la descripción; pasas la función en `tools` y no la envuelves. La documentación de LangChain sobre [herramientas](https://docs.langchain.com/oss/python/langchain/tools) usa el decorador `@tool`: el docstring pasa a ser la descripción y las anotaciones de tipo son obligatorias para que el modelo reciba un esquema.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 3. Dónde vive la capacidad

Un comando `co` es un programa en el PATH. En el prompt no hay nada sobre Gmail hasta que el agente ejecuta `co gmail --help` o `co gmail inbox`. Las herramientas de LangChain se ejecutan dentro del proceso de Python que despliegas. LangGraph, documentado como un [runtime de grafos con estado](https://docs.langchain.com/oss/python/langgraph/overview), añade puntos de control, streaming y pausas para que intervenga una persona. ConnectOnion no incluye ese runtime de grafos.

## 4. El bucle de agente propio de ConnectOnion

Puedes prescindir del shell y construir el agente en Python. `Agent` recibe un nombre, herramientas, un prompt de sistema y un modelo (el predeterminado documentado es `co/gemini-3.7-flash`, o tu propia clave de OpenAI, Anthropic o Gemini). `llm_do` es la llamada única, y acepta un modelo de Pydantic como `output`. Los plugins son listas de manejadores de eventos. `host()` publica el agente, y la confianza (`open`, `careful`, `strict`) se configura en el host, no en el agente. Consulta [Agent](/agent), [Herramientas](/tools), [llm_do](/llm_do), [Plugins](/plugin) y [Confianza](/features/trust).

## 5. Usa ambos cuando necesites ambos

No se excluyen. Un agente escrito con LangChain puede llamar a `co gmail inbox` desde una herramienta de shell. ConnectOnion también tiene `co mcp` para los servidores MCP que ya configuraste, y `co skills link` lleva las skills de ConnectOnion a Claude Code y Codex. La comparación principal es [ConnectOnion vs MCP](/guides/cli-vs-mcp). Esta página trata solo de qué capa de biblioteca eliges.

## Preguntas frecuentes

### ¿Dice esta página qué framework es más rápido o más barato?

No. Compara la arquitectura y el trabajo del día a día. La precisión, la latencia y el costo en tokens dependen del modelo, la tarea y el host, y este sitio no publica una medición directa frente a LangChain.

### ¿Es LangChain una CLI que instalo para Claude Code?

El [mapa de productos](https://docs.langchain.com/oss/python/concepts/products) de LangChain llama a LangChain framework (modelos, herramientas, bucle del agente) y a LangGraph runtime (ejecución duradera, streaming, intervención humana). El comando `co` de ConnectOnion es el kit que ejecutan esos agentes de programación.

### ¿Qué versión de Python usa ConnectOnion estable?

La 1.9.8 requiere Python 3.11 o posterior. `pip install connectonion` instala esa versión estable. Las preview necesitan `--pre` o una versión exacta.

### ¿Puedo conservar LangGraph y usar también ConnectOnion?

Sí. LangGraph puede encargarse del grafo y los puntos de control. Cuando un nodo necesite Gmail, un navegador o el buzón del agente, puede ejecutar el comando `co`. No tienes que rehacer esas integraciones como herramientas de LangChain.

## Relacionado

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Clase Agent](/agent)
- [ConnectOnion vs CrewAI](/guides/connectonion-vs-crewai)

Actualizado el 2026-12-18. Las afirmaciones sobre ConnectOnion se comprobaron con la documentación de la 1.9.8 en este sitio. El otro framework se describe a partir de su documentación pública, enlazada en esta página. Esta página no compara precisión, latencia ni costo.
