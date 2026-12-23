---
title: "Configurar la confianza entre agentes | ConnectOnion"
description: "Usa host(create_agent, trust=\"strict\") para aceptar solo a quien esté verificado, o configura políticas open, careful y TrustAgent a medida para las solicitudes entrantes."
heading: "Confianza en ConnectOnion"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

Configuración de confianza flexible y bidireccional para las interacciones entre agentes

[Lee: por qué elegimos "trust" como palabra clave→](/blog/trust-keyword)

## Inicio rápido

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## Tres formas de confianza

### 1. Niveles de confianza (cadena)

Niveles sencillos y predefinidos para los casos habituales:

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. Política de confianza (lenguaje natural)

Expresa requisitos complejos en inglés corriente:

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

Ejemplo de archivo de política de confianza:

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. Agente de confianza

Para tener el máximo control, usa un agente de confianza a medida:

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

En la mayoría de los casos es mejor la clase integrada `TrustAgent` que un `Agent` sin más: ya implementa de serie `should_allow()`, la lista de permitidos y la incorporación (códigos de invitación, verificación de pagos): `from connectonion.network.trust import TrustAgent`.

## Dónde se aplica la confianza

La confianza se aplica en el lado del **proveedor del servicio**, en el límite de `host()`, no en el propio `Agent`. Así la separación queda clara: el agente hace el trabajo y el host controla quién puede llegar a él.

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## Valores predeterminados según el entorno

Define `CONNECTONION_ENV` y omite el argumento `trust`: el nivel se elige automáticamente:

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## Patrones comunes

#### Modo de desarrollo

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### Modo de producción

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### Confianza mixta

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## Buenas prácticas de seguridad

- Producción = estricto: usa siempre `trust="strict"` en producción
- Prueba las operaciones sensibles: pagos, modificación de datos, etc.
- Lista de permitidos para los servicios críticos: verifícalos y añádelos a mano
- Supervisa las decisiones de confianza: registra todas las evaluaciones
- Auditorías periódicas: revisa la lista de permitidos y las políticas de confianza

## Preguntas frecuentes

- **P: ¿Cuál es el nivel de confianza predeterminado?**: R: `"careful"`, si no pasas `trust=` y `CONNECTONION_ENV` no está definida
- **P: ¿Dónde se configura la confianza?**: R: En `host()`, no en `Agent()`: la confianza pasó a aplicarse en el límite del host para que el agente no contenga lógica de control de acceso
- **P: ¿Qué puede hacer un agente de confianza a medida?**: R: Es un agente normal de ConnectOnion con herramientas de verificación (`check_whitelist`, `verify_agent`, etc.). También puedes usar la clase integrada `TrustAgent`, que ya trae de serie la lista de permitidos y la incorporación
- **P: ¿Puedo desactivar la confianza por completo?**: R: Sí: `host(create_agent, trust="open")` acepta a cualquiera sin comprobaciones

### Elige tu nivel de confianza

- **¿Desarrollo?**: `trust="open"` Confía en todos y avanza rápido
- **¿Pruebas/staging?**: `trust="careful"` Verificación moderada (el valor predeterminado)
- **¿Producción?**: `trust="strict"` Solo agentes verificados

Nota de seguridad

Usa siempre `trust="strict"` en entornos de producción para evitar accesos no autorizados.
