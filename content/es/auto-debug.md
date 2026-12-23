---
title: "Depuración interactiva de agentes de IA | ConnectOnion"
description: "Depura tus agentes de IA como si fueran código. Haz pausas en puntos de interrupción, inspecciona el estado, modifica variables y explora escenarios hipotéticos."
heading: "Depuración interactiva"
lead: "Depura tus agentes de IA como si fueran código. Haz pausas en puntos de interrupción, inspecciona el estado, modifica variables y explora escenarios hipotéticos."
source: "0d1fbbde1478"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-ai-for-help","view-execution-trace","toggle-step-mode","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","3-use-step-mode-for-complex-workflows","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","whats-the-difference-between-xray-and-step-mode","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Estado de las funciones — v0.3.2+

**Disponible:** Continuar, Editar variables (REPL de Python), Salir, Mostrar el código fuente

**En desarrollo:** Preguntar a la IA, Ver la traza, Modo paso a paso, Comandos universales

**Lo más importante:** usa las flechas para moverte por los menús o pulsa `c` para continuar. ¡Con eso ya puedes empezar!

## Inicio rápido en 60 segundos

Añade `@xray` a las herramientas que quieras inspeccionar y luego llama a `agent.auto_debug()`:

```python
from connectonion import Agent, xray

@xray  # Tools with @xray become breakpoints
def search_emails(query: str):
    return api.search(query)

def send_email(to: str, body: str):
    return api.send(to, body)

agent = Agent(
    name="email_assistant",
    tools=[search_emails, send_email]
)

# Launch interactive debug session
agent.auto_debug()
```

```text
🔍 Interactive Debug Session Started
Agent: email_assistant | Tools: 2

💡 Quick Tips:
  - Tools with @xray will pause for inspection
  - Use arrow keys to navigate menus
  - Press '?' anytime for help

Type your message to the agent:
> Send email to John

────────────────────────────────────────────────────

Iteration 1/10
→ LLM Request (o4-mini)
← LLM Response (234ms): 2 tool calls

→ Tool: search_emails({"query": "John"})
← Result (123ms): Found 1 email from john@company.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_emails

Local Variables:
  query = "John"
  result = "Found 1 email from john@company.com"

Context:
  User: "Send email to John"
  Iteration: 1/10
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

## El menú interactivo

En cada punto de interrupción de `@xray` verás este menú:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

### Método 1: flechas (para principiantes)

- ↑ ↓ Mueve la selección hacia arriba y hacia abajo
- Enter Selecciona la opción resaltada

### Método 2: atajos (para usuarios avanzados)

- `c` Continuar la ejecución
- `e` Editar variables
- `q` Salir de la depuración

**Los dos métodos hacen exactamente lo mismo**: ¡usa el que te resulte más natural!

## Funciones disponibles

### Continuar la ejecución

Disponible

La acción más habitual: solo tienes que pulsar `c` o `Enter` para continuar:

```python
What do you want to do?
  → Continue execution       [Enter or c]
    ...

> c
```

```text
→ Execution resumes...
→ Tool: send_email(...)
✓ Complete
```

### Editar variables (REPL de Python)

Disponible

Modifica variables para probar escenarios hipotéticos. Es un REPL de Python completo con acceso a todas las variables:

```python
> e

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Python Editor - Modify variables to test scenarios
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Available variables: query, result, tool_args

>>> result
'Found 1 email from john@company.com'

>>> # Test: What if we found 3 emails?
>>> result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

>>> result
['email1@ex.com', 'email2@ex.com', 'email3@ex.com']
```

```text
>>> # Test: What if we found no emails?
>>> result = []

>>> result
[]

>>> # Continue with modified value
>>> /continue

→ Resuming with modified variables...
✓ Complete
```

**Prueba cualquier escenario:** resultados vacíos, conjuntos de datos grandes, errores, casos límite… ¡Solo tienes que modificar las variables y ver cómo responde tu agente!

### Pedir ayuda a la IA

🚧 Disponible el 2 de noviembre

Recibe ayuda de la IA según el contexto de lo que está pasando. La IA conoce tu código, el estado de la ejecución y el historial:

```
> a

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Help Mode - Ask questions about execution
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ai> why did it only find 1 email?

🤖 AI: The search used query="John" which is broad.
The API might be limiting results, or there's actually
only 1 email from someone named John.

You can test with modified results to see how the
agent handles multiple emails.

ai> how can I test with more emails?

🤖 AI: Switch to Python mode and modify:
result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

ai> /menu    [Back to menu]
ai> /continue [Resume execution]
```

### Ver la traza de ejecución

🚧 Disponible el 2 de noviembre

Consulta el historial de ejecución completo con cronología, mensajes y estado del agente:

```
Timeline:
  [0] user_input: "Send email to John"
  [1] llm_call: 234ms → 2 tool calls requested
  [2] tool: search_emails ✓ 123ms ← YOU ARE HERE
  [3] (pending) tool: send_email

Total: 323ms • 2 steps • 1 iteration
```

### Activar o desactivar el modo paso a paso

🚧 Disponible el 2 de noviembre

Haz una pausa en **CADA herramienta**, no solo en las que tienen `@xray`:

Pulsa `s` en el menú para activarlo:

```
✓ Step mode enabled - will pause at EVERY tool

→ Tool: validate_input(...)    [No @xray, but pauses!]
← Result: Valid
[BREAKPOINT]

→ Tool: fetch_data(...)
← Result: 50 records
[BREAKPOINT]
```

## Recorrido completo

Veamos una sesión de depuración completa:

```python
@xray
def search_products(query: str):
    return api.search(query)

def filter_results(products: list, criteria: dict):
    return [p for p in products if matches(p, criteria)]

def rank_by_popularity(products: list):
    return sorted(products, key=lambda p: p['sales'], reverse=True)

agent = Agent(
    name="shop_assistant",
    tools=[search_products, filter_results, rank_by_popularity]
)

agent.auto_debug()
```

```text
Type your message to the agent:
> Find popular purple shoes under $100

────────────────────────────────────────────────────

→ Tool: search_products({"query": "purple shoes"})
← Result: Found 15 products

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_products

Local Variables:
  query = "purple shoes"
  result = [15 product objects]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

> e    [Test empty result scenario]

>>> result = []    [What if no products found?]

>>> /continue

→ Tool: filter_results({"products": [], "criteria": ...})
← Result: []

→ Tool: rank_by_popularity({"products": []})
← Result: []

Agent: "Sorry, no purple shoes under $100 are available."

✓ Task complete - Agent handled empty results correctly!
```

## Buenas prácticas

### 1. Coloca @xray de forma estratégica

Añade `@xray` a:

- Llamadas a API y operaciones de base de datos
- Lógica de negocio compleja
- Herramientas que fallan a menudo o tienen efectos secundarios importantes

Omite las utilidades sencillas y las funciones puras. ¡O usa el modo paso a paso para verlo todo!

### 2. Prueba casos límite en el modo Python

>>> # Resultados vacíos >>> result = [] >>> # Conjunto de datos grande >>> result = [item for item in range(10000)] >>> # Respuestas de error >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/caracteres especiales >>> result = {"name": "用户名", "emoji": "🎉"}

**Depuración con viajes en el tiempo:** cambia una variable y observa cómo cambia el comportamiento de todo el agente.

### 3. Usa el modo paso a paso en flujos complejos

Cuando no sabes qué herramienta está causando problemas:

# Normal: solo los puntos de interrupción de @xray agent.auto_debug() # A fondo: ver todas las herramientas agent.auto_debug(step=True) # O cambiarlo durante la sesión > s [Activar el modo paso a paso] > s [Desactivar el modo paso a paso]

## Cuándo usarlo

### Perfecto para

- ✓ Desarrollo: crear y probar agentes
- ✓ Depuración: encontrar comportamientos inesperados
- ✓ Aprendizaje: entender las decisiones del agente
- ✓ Probar casos límite: escenarios hipotéticos
- ✓ Ingeniería de prompts: descubrir qué funciona

### No sirve para

- ✗ Producción: requiere interacción humana
- ✗ Pruebas automatizadas: usa aserciones en su lugar
- ✗ Pipelines de CI/CD: no funciona de forma no interactiva
- ✗ Scripts sencillos: es excesivo para tareas básicas

## Preguntas frecuentes

### ¿Cómo continúo la ejecución?

Pulsa 'c' o Enter en el menú, o escribe '/continue' desde cualquier modo.

### ¿Qué diferencia hay entre @xray y el modo paso a paso?

Los puntos de interrupción de @xray solo hacen una pausa en las herramientas marcadas (selectivo). El modo paso a paso hace una pausa en CADA herramienta (exhaustivo).

### ¿Puedo seguir usando agent.input() directamente?

Sí: .auto_debug() es opcional. Úsalo solo cuando necesites depuración interactiva.

### ¿Es lento?

No: la velocidad de ejecución es la misma. Las pausas solo se producen en los puntos de interrupción.

### ¿Funciona en notebooks de Jupyter?

¡Sí! Funciona en cualquier entorno de Python con soporte de terminal.

## ¿Listo para depurar como un profesional?

¡Solo tienes que llamar a `agent.auto_debug()` y explorar!

Los consejos te irán guiando: no hace falta memorizar nada. 🔍
