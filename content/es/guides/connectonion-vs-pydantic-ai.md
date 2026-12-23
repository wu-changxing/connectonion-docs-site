---
title: "ConnectOnion vs PydanticAI | ConnectOnion"
description: "PydanticAI es un bucle de agente tipado en Python con salida estructurada e inyección de dependencias. ConnectOnion es el kit CLI co, y su SDK convierte funciones normales en herramientas. Cuándo elegir cada uno."
heading: "ConnectOnion vs PydanticAI"
lead: "PydanticAI es un bucle de agente tipado en Python con salida estructurada e inyección de dependencias. ConnectOnion es el kit CLI co, y su SDK convierte funciones normales en herramientas. Cuándo elegir cada uno."
source: "fb58923695a5"
anchors: ["what-pydanticai-centers","what-connectonion-centers","tools-on-the-connectonion-side","structured-output","when-to-pick-which","faq","does-connectonion-replace-pydantic","do-both-turn-functions-into-tools-without-a-wrapper-class","which-has-dependency-injection","is-there-a-scoreboard","related"]
---

Tanto PydanticAI como ConnectOnion permiten que una función de Python sea una herramienta, y aun así son productos distintos. La documentación de PydanticAI describe un bucle de agente tipado: instrucciones, herramientas de función, un tipo de salida estructurada e inyección de dependencias, con el modelo elegido mediante una cadena. ConnectOnion estable 1.9.8 es, primero, el kit CLI `co` para Gmail, un navegador con sesión iniciada, apps de chat y archivos, y segundo, un SDK de Python en el que `Agent(..., tools=[fn])` recibe funciones normales y `llm_do(..., output=Model)` devuelve un modelo de Pydantic. Usa PydanticAI cuando el programa que escribes es ese agente tipado y el tipo del resultado es el centro del diseño. Usa ConnectOnion cuando un agente existente deba ejecutar `co`, o cuando quieras ese SDK más los comandos de los servicios.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. En qué se centra PydanticAI

La [introducción a PydanticAI](https://pydantic.dev/docs/ai/overview/) lo llama un bucle de agente tipado en Python: salidas estructuradas, herramientas tipadas e inyección de dependencias, con un modelo que se cambia por su nombre. Un [agente](https://pydantic.dev/docs/ai/core-concepts/agent/) contiene instrucciones, herramientas, un tipo de salida, un tipo de dependencia y un modelo. Las herramientas pueden ser funciones normales que se pasan a `Agent`, o registrarse con `@agent.tool` y `@agent.tool_plain`.

## 2. En qué se centra ConnectOnion

El inicio rápido de este sitio son tres comandos de shell: la instalación, `co init` y el comando de un servicio. La CLI es la forma en que Claude Code, Codex y Cursor llegan a Gmail (`co gmail`), a un perfil de Chrome real (`co browser`) y a las apps de chat. El SDK de Python está para cuando eres tú quien construye el agente.

```bash
pip install connectonion
co init
co browser go_to https://example.com
```

## 3. Las herramientas del lado de ConnectOnion

Una herramienta es una función con anotaciones de tipo y un docstring. [Herramientas](/tools) documenta que la firma se convierte en el esquema y el docstring en la descripción que ve el modelo. Pasas la función misma. En ese camino básico no hay ningún decorador.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Salida estructurada

El [llm_do](/llm_do) de ConnectOnion acepta un modelo de Pydantic como `output` y devuelve una instancia. Es una llamada única, no el bucle del agente. El agente de PydanticAI es genérico respecto al tipo de dependencia y al tipo de salida, lo que ofrece un tipado más sólido si todo el bucle debe devolver un solo modelo. ConnectOnion no documenta ese tipo de agente genérico.

## 5. Cuándo elegir cada uno

Elige PydanticAI cuando construyas un servicio de Python cuyo contrato sea un resultado tipado, dependencias inyectadas y herramientas validadas antes de que se ejecute tu función. Elige ConnectOnion cuando el trabajo esté fuera del proceso: un buzón, Gmail, Outlook, WhatsApp o un navegador que mantiene la sesión entre comandos. Los dos pueden convivir. Una herramienta de PydanticAI puede ejecutar `co`.

## Preguntas frecuentes

### ¿Sustituye ConnectOnion a Pydantic?

No. `llm_do` usa modelos de Pydantic para obtener salida estructurada en una sola llamada. PydanticAI es un framework de agentes aparte, del proyecto Pydantic. Instalar ConnectOnion no instala ese framework, y esta página no afirma que haya compatibilidad de API con él.

### ¿Convierten ambos las funciones en herramientas sin una clase envoltorio?

El camino documentado de ConnectOnion es `tools=[function]`. La documentación de PydanticAI también permite funciones normales mediante el argumento `tools`, y además documenta `@agent.tool` para cuando la función necesita el contexto de la ejecución. La diferencia que debe guiar el diseño es el resto del producto: un kit CLI frente a un bucle de agente tipado.

### ¿Cuál tiene inyección de dependencias?

PydanticAI documenta un tipo de dependencia en el agente, disponible para las herramientas y las instrucciones. La página Agent de ConnectOnion no documenta ese patrón. Pasa lo que necesite la función como argumentos normales de Python, o captúralo en un closure.

### ¿Hay un marcador?

No. Esta página no informa de precisión, latencia ni costo frente a PydanticAI.

## Relacionado

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [llm_do](/llm_do)
- [Herramientas](/tools)
- [ConnectOnion vs OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)

Actualizado el 2026-12-18. Las afirmaciones sobre ConnectOnion se comprobaron con la documentación de la 1.9.8 en este sitio. El otro framework se describe a partir de su documentación pública, enlazada en esta página. Esta página no compara precisión, latencia ni costo.
