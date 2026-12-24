---
title: "Usar modelos de OpenRouter en ConnectOnion | ConnectOnion"
description: "OpenRouter es un proveedor de modelos, no una CLI de apps. Configura OPENROUTER_API_KEY y pasa model=\"openrouter/openai/gpt-4o-mini\". Las cabeceras opcionales de referer y título están documentadas."
heading: "Cómo usar modelos de OpenRouter con ConnectOnion"
lead: "OpenRouter es un proveedor de modelos, no una CLI de apps. Configura OPENROUTER_API_KEY y pasa model=\"openrouter/openai/gpt-4o-mini\". Las cabeceras opcionales de referer y título están documentadas."
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

OpenRouter es un proveedor de modelos. ConnectOnion no incluye un comando de app `co openrouter`. La documentación de modelos indica que configures `OPENROUTER_API_KEY` y pongas delante del modelo el prefijo `openrouter/`, por ejemplo `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`. Las cabeceras opcionales `OPENROUTER_HTTP_REFERER` y `OPENROUTER_X_TITLE` se recomiendan para la atribución. Esta página trata de qué modelo llama un agente. No es una integración con apps.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala el paquete

Elige el modelo en Python. No hay un inicio de sesión aparte de OpenRouter dentro de `co gmail` ni de los demás comandos de apps.

```bash
pip install connectonion
```

## 2. Configura la clave de OpenRouter

La documentación también indica dos variables opcionales para la atribución.

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. Pon el prefijo openrouter/ delante del modelo

El ejemplo documentado es `openrouter/openai/gpt-4o-mini`. La documentación trata a OpenRouter como un proveedor compatible con OpenAI. Usa un ID de modelo que la propia OpenRouter tenga en su lista; esta página no se inventa otros.

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. Mantén aparte el acceso a las apps

El prefijo de un modelo no inicia sesión en Gmail, Drive ni WeChat. Para eso siguen estando los comandos `co`. Consulta la [referencia de modelos](/models).

## Preguntas frecuentes

### ¿Existe un comando co openrouter?

No. OpenRouter se selecciona con `model="openrouter/..."` y `OPENROUTER_API_KEY`.

### ¿Cómo es el prefijo openrouter/?

La documentación de modelos usa `openrouter/openai/gpt-4o-mini`: el prefijo y, después, el proveedor y el ID de modelo que espera OpenRouter.

### ¿Son obligatorios el referer y el título?

La documentación los describe como opcionales y los recomienda para la atribución.

### ¿Conecta esto OpenRouter con una app?

No. Solo elige el proveedor de modelos para el agente.

## Relacionado

- [Modelos](/models)
- [Usar modelos de Mistral](/guides/mistral-models)
- [Inicio rápido](/quickstart)
- [Versión en chino: usar modelos de OpenRouter](/zh/guides/openrouter-models)

Actualizado el 2026-12-23. El prefijo openrouter/, OPENROUTER_API_KEY y las variables opcionales de atribución se comprobaron con public/concepts/models.md en este sitio y docs/concepts/models.md en openonion/connectonion. No llamamos a OpenRouter para esta página.
