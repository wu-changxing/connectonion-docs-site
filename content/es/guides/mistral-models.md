---
title: "Usar modelos de Mistral en ConnectOnion | ConnectOnion"
description: "Mistral es un proveedor de modelos, no una CLI de apps. Configura MISTRAL_API_KEY y pasa model=\"mistral/mistral-large-latest\" a Agent. Las claves gestionadas co/ no están disponibles para Mistral."
heading: "Cómo usar modelos de Mistral con ConnectOnion"
lead: "Mistral es un proveedor de modelos, no una CLI de apps. Configura MISTRAL_API_KEY y pasa model=\"mistral/mistral-large-latest\" a Agent. Las claves gestionadas co/ no están disponibles para Mistral."
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

Mistral es un proveedor de modelos. ConnectOnion no incluye un comando de app `co mistral`. La documentación de modelos indica que configures tu propia `MISTRAL_API_KEY` y pases un nombre de modelo con el prefijo `mistral/`, por ejemplo `Agent("assistant", model="mistral/mistral-large-latest")`. La misma documentación dice que las claves gestionadas con el prefijo `co/` no están disponibles para Mistral. Esta página trata de qué modelo llama un agente. No es una integración con WeChat, Drive ni Gmail.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala el paquete

El modelo se elige en Python, en `Agent` o en otra llamada que acepte `model=`.

```bash
pip install connectonion
```

## 2. Configura tu clave de Mistral

La documentación de modelos indica `MISTRAL_API_KEY`. Usa una clave de tu cuenta de Mistral. No la incluyas en un commit.

```bash
export MISTRAL_API_KEY="..."
```

## 3. Indica el modelo con el prefijo mistral/

Los nombres documentados son `mistral/mistral-large-latest`, `mistral/mistral-small-latest` y `mistral/mistral-medium-latest`. La documentación trata a Mistral como un proveedor compatible con OpenAI.

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. Mantén aparte el acceso a las apps

Leer Gmail o Drive sigue siendo un comando `co`, como `co gmail` o `co gdrive`. Cambiar de modelo no conecta esas apps. Consulta la [referencia de modelos](/models).

## Preguntas frecuentes

### ¿Existe un comando co mistral?

No. Mistral se selecciona con `model="mistral/..."` y `MISTRAL_API_KEY`.

### ¿Puedo usar un modelo gestionado co/ de Mistral?

La documentación de modelos dice que las claves gestionadas todavía no están disponibles para Mistral. Usa tu propia clave.

### ¿Conecta esto Mistral con WeChat o Gmail?

No. Esos son comandos de apps. El modelo solo decide qué proveedor le contesta al agente.

### ¿Dónde está la lista completa de modelos?

En la [página de modelos](/models) y en la documentación de modelos del framework.

## Relacionado

- [Modelos](/models)
- [Usar modelos de OpenRouter](/guides/openrouter-models)
- [Inicio rápido](/quickstart)
- [Versión en chino: usar modelos de Mistral](/zh/guides/mistral-models)

Actualizado el 2026-12-23. Los nombres de los modelos y el requisito de MISTRAL_API_KEY se comprobaron con public/concepts/models.md en este sitio y docs/concepts/models.md en openonion/connectonion. No llamamos a la API de Mistral para esta página.
