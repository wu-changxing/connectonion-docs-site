---
title: "co auth | ConnectOnion"
description: "Se configura una sola vez para usar los modelos gestionados, sin claves de proveedores. Autentica tu agente con OpenOnion y activa el prefijo de modelos co/ para todos los proveedores."
heading: "co auth"
lead: "Se configura una sola vez para usar los modelos gestionados, sin claves de proveedores. Autentica tu agente con OpenOnion y activa el prefijo de modelos co/ para todos los proveedores."
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**Inicio rápido:** ejecuta `co auth` una vez y empieza a usar `co/gpt-5`, `co/claude-sonnet-4-5` o `co/gemini-3.7-flash`, sin claves de API que gestionar.

## Inicio rápido

Dos comandos cubren toda la configuración:

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co auth` es obligatorio antes de usar cualquier modelo `co/`. `co auth google` es opcional: solo hace falta para las herramientas de Gmail y Calendar.

## Qué hace `co auth`

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### Entre bastidores

- 1.Autentica tu agente y guarda un token seguro
- 2.El token se guarda en `~/.co/keys.env` como `OPENONION_API_KEY`
- 3.Si tu proyecto tiene un `.env`, también se actualiza
- 4.`~/.co/keys.env` recibe `AGENT_EMAIL` e `IS_EMAIL_ACTIVE=true`

Después de ejecutarlo, tu `~/.co/keys.env` queda así:

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## Qué hace `co auth google`

Conecta una cuenta de Google para que tus agentes puedan enviar correo con Gmail y leer Calendar:

```bash
co auth google
```

- La versión candidata 1.8.3 solicita **Gmail, Drive, Calendar y YouTube**; usa --scopes para limitar el consentimiento
- Abre tu navegador para la autorización OAuth
- Guarda las credenciales solo en tu equipo, en `~/.co/keys.env` y en el .env del proyecto si ya existe
- Si lo ejecutas de nuevo, cambia a otra cuenta de Google
- Consulta [Integración con Google](/google-integration) para más detalles

## Usa modelos gestionados (prefijo `co/`)

Una vez autenticado, usa cualquier modelo `co/` sin claves de API de proveedores:

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

Funciona con varios proveedores:

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash (predeterminado)
- co/gemini-3-pro-preview

## Solución de problemas

### ¿Falta el token?

Ejecuta `co auth` de nuevo: renovará tu `OPENONION_API_KEY` en `~/.co/keys.env`.

### ¿Problema de red?

Inténtalo otra vez o revisa tu conexión. `co auth` necesita llegar a `oo.openonion.ai`.

### Global o de proyecto

`co auth` prefiere un directorio `.co` local si contiene claves; si no, recurre a `~/.co`.
