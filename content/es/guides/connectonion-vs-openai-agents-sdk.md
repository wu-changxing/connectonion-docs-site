---
title: "ConnectOnion vs OpenAI Agents SDK | ConnectOnion"
description: "El OpenAI Agents SDK es un runtime de Python con handoffs, guardrails y trazas. ConnectOnion es el kit CLI co y un Agent de Python cuyas herramientas son funciones normales. Cuándo elegir cada uno."
heading: "ConnectOnion vs el OpenAI Agents SDK"
lead: "El OpenAI Agents SDK es un runtime de Python con handoffs, guardrails y trazas. ConnectOnion es el kit CLI co y un Agent de Python cuyas herramientas son funciones normales. Cuándo elegir cada uno."
source: "6974239935d4"
anchors: ["what-the-openai-agents-sdk-documents","what-you-do-first-with-connectonion","the-python-agent-when-you-write-it","handoffs-are-not-connect","they-compose","faq","does-connectonion-replace-the-openai-agents-sdk","does-connectonion-only-talk-to-openai-models","where-do-i-look-when-a-connectonion-tool-misbehaves","why-is-there-no-benchmark-table","related"]
---

El OpenAI Agents SDK y ConnectOnion sirven los dos para escribir un agente en Python, pero no ocupan el mismo lugar. La documentación del Agents SDK gira en torno a `Agent`, los handoffs (traspasos) a otros agentes, los guardrails de entrada y salida, y las trazas de generaciones, llamadas a herramientas, handoffs y guardrails. ConnectOnion estable 1.9.8 gira en torno al comando `co` que un agente existente ejecuta para Gmail, un navegador con sesión iniciada, chat y archivos, más un `Agent` de Python cuyas herramientas son funciones normales y cuyo modelo predeterminado es `co/gemini-3.7-flash` (o tu propia clave). Usa el Agents SDK cuando quieras esos handoffs, guardrails y trazas como runtime de una app que publicas. Usa ConnectOnion cuando la pieza que falta es el acceso a esos servicios desde el shell.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Qué documenta el OpenAI Agents SDK

Los [handoffs](https://openai.github.io/openai-agents-python/handoffs/) del SDK son herramientas que el modelo usa para traspasar el trabajo a otro agente. Los [guardrails](https://openai.github.io/openai-agents-python/guardrails/) comprueban la entrada y la salida final y pueden detener una ejecución. El [tracing](https://openai.github.io/openai-agents-python/tracing/) está activado por defecto y registra generaciones, llamadas a herramientas, handoffs y guardrails para el panel de trazas de OpenAI. El agente se ejecuta con `Runner.run`.

## 2. Qué haces primero con ConnectOnion

Python 3.11+ y luego la CLI. `co init` crea la dirección, el buzón y el crédito para modelos gestionados. A partir de ahí, un agente de programación ejecuta `co` por sí mismo. `co skills link` es el paso que les indica esos comandos a Claude Code y Codex.

```bash
pip install connectonion
co init
co skills link
```

## 3. El agente de Python, cuando lo escribes tú

El [Agent](/agent) de ConnectOnion es `Agent(name, tools=[...])`. En este sitio, la depuración es `@xray`, `auto_debug()`, los logs en `.co/logs/` y `trace()`. No son las trazas del OpenAI Agents SDK. Los modelos están documentados en [Modelos](/models): modelos gestionados `co/`, o tu propia clave de OpenAI, Anthropic o Gemini.

## 4. Un handoff no es connect()

Un handoff del Agents SDK traspasa la ejecución a otro agente dentro de ese SDK. El [connect()](/connect) de ConnectOnion es un proxy hacia un agente remoto de ConnectOnion, y `co call` ejecuta un comando en un agente remoto. La [confianza](/features/trust) en `host()` decide si quien llama es un desconocido, debe estar verificado o debe figurar en una lista de permitidos. No los trates como la misma primitiva.

## 5. Se combinan

Una herramienta de función del Agents SDK puede lanzar `co gmail` o `co browser` en el shell. Así conservas los handoffs y los guardrails en el SDK, y el buzón, Gmail y el navegador con sesión iniciada como comandos de ConnectOnion. No tienes que volver a implementar ninguno de los dos lados.

## Preguntas frecuentes

### ¿Sustituye ConnectOnion al OpenAI Agents SDK?

No. No implementa el `Runner` de ese SDK, ni sus objetos de handoff, ni los tripwires de sus guardrails. Si ese es el flujo de control de tu app, usa el SDK. Si la app también necesita los servicios del [inicio rápido](/quickstart), llama a `co` desde una herramienta.

### ¿ConnectOnion solo habla con modelos de OpenAI?

No. Las páginas Agent y Modelos documentan `co/gemini-3.7-flash` como predeterminado, y tus propias claves de OpenAI, Anthropic y Gemini. Esta página no afirma que el Agents SDK esté limitado a un proveedor; los modelos que admite ese SDK son los que diga su documentación actual.

### ¿Dónde miro cuando una herramienta de ConnectOnion se comporta mal?

En el decorador [xray](/xray), en [auto_debug](/auto-debug) y en los archivos de log de `.co/logs/`. Esa es la vía de depuración en esta documentación. Es independiente del panel de trazas de OpenAI en el que escribe el Agents SDK.

### ¿Por qué no hay una tabla de benchmarks?

Este sitio no ha medido uno frente al otro. La comparación es la forma de trabajar: un kit para el shell y un agente pequeño en Python, frente a los handoffs, los guardrails y las trazas del SDK.

## Relacionado

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Inicio rápido](/quickstart)
- [Modelos](/models)
- [connect()](/connect)

Actualizado el 2026-12-18. Las afirmaciones sobre ConnectOnion se comprobaron con la documentación de la 1.9.8 en este sitio. El otro framework se describe a partir de su documentación pública, enlazada en esta página. Esta página no compara precisión, latencia ni costo.
