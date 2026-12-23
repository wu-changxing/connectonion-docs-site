---
title: "Modelos de IA: OpenAI, Claude y Gemini — ConnectOnion"
description: "ConnectOnion admite OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini) y claves gestionadas co/. Usa co/gemini-3.7-flash sin configurar claves de API. Compara precios y cambia de modelo en una línea."
heading: "Modelos"
lead: "Usa los últimos modelos de IA de OpenAI, Google, Anthropic y Mistral con una sola interfaz."
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## Inicio rápido (60 segundos)

### La forma más fácil: claves gestionadas

¡Sin configurar claves de API! Autentícate una vez y recibe 100K tokens gratis para empezar.

```bash
co auth
```

```python
from connectonion import Agent

# Add co/ prefix - that's it!
agent = Agent("assistant", model="co/gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

⭐ **Extra:** ¡[dale una estrella a nuestro repositorio](https://github.com/openonion/connectonion) y recibe otros 100K tokens!

### Alternativa: usa tus propias claves

Para producción o un uso intensivo, usa tus propias claves de API y paga directamente al proveedor.

```bash
export OPENAI_API_KEY="sk-..."
```

```python
from connectonion import Agent

# Use model names directly
agent = Agent("assistant", model="gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

## Comparación de modelos

| Modelo | Proveedor | Contexto | Puntos fuertes |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | El mejor para programación y tareas de agentes |
| `gemini-3.8-flash` | Google | 1M | Modelo predeterminado, el Gemini rápido más reciente |
| `gemini-3-pro-preview` | Google | 1M | Razonamiento de última generación |
| `gemini-2.5-pro` | Google | 2M | Multimodal, contexto enorme |
| `claude-opus-4-5` | Anthropic | 200K | El Claude más capaz |
| `mistral/mistral-large-latest` | Mistral | 128K | Modelo europeo de alto rendimiento |

## Modelos predeterminados

Si no especificas un modelo, ConnectOnion usa co/gemini-3.8-flash. ¿Te quedaste sin créditos? co status te indica los gratuitos co/gemma y co/llama, o un modelo local como ollama/<model>:

### Predeterminado de Agent

Para la clase `Agent()`

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

El mejor para tareas de agentes con llamadas a herramientas y razonamiento complejo

### Predeterminado de llm_do

Para la función `llm_do()`

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

Rápido y económico para llamadas sencillas a un LLM

**Nota:** los modelos predeterminados requieren autenticarse con `co auth`. Para usar tus propias claves de API sin el prefijo `co/`, define la variable de entorno `GEMINI_API_KEY`.

## Modelos disponibles

### Serie GPT-5

- `gpt-5` El mejor para programación y tareas de agentes en todos los ámbitos
- `gpt-5-mini` Versión más rápida y económica para tareas bien definidas
- `gpt-5-nano` La versión más rápida y económica

### Modelos de razonamiento

`o4-mini` El modelo de razonamiento más reciente de OpenAI

## Guía para elegir modelo

### El mejor para programar

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### Respuestas rápidas

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Menor costo

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Multimodal

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## Dos formas de usar los modelos

### Opción 1: claves gestionadas

Recomendada para empezar

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 100K tokens gratis para empezar
- ✓ Acceso a todos los proveedores
- ✓ Sin gestionar claves de API
- [Ver precios →](/models/pricing)

### Opción 2: tus propias claves

Para producción o un uso intensivo

```bash
export OPENAI_API_KEY="sk-..."
export GEMINI_API_KEY="AIza..."
export ANTHROPIC_API_KEY="sk-ant-..."
export MISTRAL_API_KEY="..."
```

```python
# Use models without co/ prefix
agent = Agent("assistant", model="gpt-5")
agent = Agent("assistant", model="gemini-3.7-flash")
agent = Agent("assistant", model="claude-opus-4-5")
```

- ✓ Despliegues en producción
- ✓ Facturación directa
- ✓ Infraestructura existente

## Selección inteligente de modelo

Elige automáticamente el mejor modelo según lo que necesites:

```python
def select_model(task_type: str, speed_priority: bool = False) -> str:
    """Select optimal model based on requirements."""

    if speed_priority:
        return {
            "code": "gpt-5-mini",
            "chat": "gpt-5-nano",
            "analysis": "gemini-3.7-flash"
        }.get(task_type, "gpt-5-nano")
    else:
        return {
            "code": "gpt-5",
            "reasoning": "o4-mini",
            "analysis": "claude-opus-4-5"
        }.get(task_type, "gpt-5")

# Use appropriate model
model = select_model("code", speed_priority=False)
agent = Agent("coder", model=model)
```

```text
Selected model: gpt-5
```

## Cadena de respaldo

Prueba varios modelos si uno falla:

```python
def create_agent_with_fallback(name: str):
    """Try multiple models if one fails."""

    model_chain = [
        "gpt-5",           # Best overall
        "claude-opus-4-5", # Strong alternative
        "gemini-3.7-flash", # Fast Gemini option
        "gpt-5-mini"       # Faster fallback
    ]

    for model in model_chain:
        try:
            return Agent(name, model=model)
        except Exception as e:
            print(f"Failed with {model}: {e}")
            continue

    raise Exception("No models available")

# Will use best available model
agent = create_agent_with_fallback("assistant")
```

```text
Using model: gpt-5
```

### Ventajas principales

- **Empieza en 60 segundos** con claves gestionadas (co auth)
- **100K tokens gratis** + créditos extra por darle una estrella a nuestro repositorio
- **Los mismos precios que las API oficiales**: consulta la [tabla de precios completa](/models/pricing) o [añade créditos](https://o.openonion.ai/purchase)
- **El mismo código funciona en todas partes**: solo cambia el nombre del modelo o añade/quita el prefijo co/
- **Las herramientas funcionan igual** con todos los modelos y proveedores
- **Transición fácil** de las claves gestionadas a las tuyas cuando vayas a producción
