---
title: "Usar OpenAI Codex CLI desde agentes en Python | ConnectOnion"
description: "Controla Codex con su protocolo app-server nativo: reanudación de sesiones, pasos en streaming en vivo y aprobación de cada acción."
heading: "codex"
lead: "Controla la CLI Codex de OpenAI con su protocolo app-server nativo: reanudación de sesiones, pasos en streaming en vivo y aprobación de cada acción."
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## Instalación

Requiere la CLI `codex` y estar autenticado en Codex:

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

Define `$CODEX_CMD` si necesitas cambiar la ruta del binario o el comando.

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## Por qué app-server

ConnectOnion controla el `app-server` integrado en Codex (el protocolo JSON-RPC 2.0 nativo de OpenAI) directamente desde Python: nuestro propio cliente hace de adaptador, así que la única dependencia es el binario `codex`, sin ningún adaptador externo de Node.

Con esto tienes sesiones con reanudación (`thread/start`, `thread/resume`), los pasos internos de Codex en streaming en vivo y **aprobación de cada acción**: el servidor pregunta antes de cada paso sensible, lo que se traduce en `agent.io.request_approval`.

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

Si no hay un frontend al que preguntar, la aprobación `manual` **deniega** cada solicitud en lugar de escalarla.

Con un prompt vacío, el adaptador se inicializa y crea o reanuda el hilo nativo, devuelve su ID de sesión con `opened: true` y no llama a `account/read` ni a `turn/start`. Como Codex solo guarda un rollout después del primer turno, un app-server nuevo que únicamente se ha abierto se mantiene vivo en un registro limitado y con caducidad, para que el primer mensaje de Work Room use exactamente ese ID de sesión.

## Ruta nativa y Work Room

En `co ai`, una petición explícita de ejecutar, usar, iniciar o abrir Codex, o de preguntarle algo, siempre se dirige a este adaptador. Los comandos ejecutables de Codex ocultos en cadenas de shell, sustituciones de comandos, ejecutores de paquetes o envoltorios en segundo plano se rechazan antes de la aprobación y de crear el proceso. Las búsquedas y los textos que solo mencionan Codex no se bloquean.

O Chat muestra de inmediato la invocación principal. Open Work Room muestra la conversación del proveedor, la actividad relacionada y los archivos; las aprobaciones, Stop, los fallos, la finalización, la reconexión y la vuelta a la conversación principal usan la misma sesión OIP autenticada. El campo de escritura dirigido a Codex permanece visible durante todo ese ciclo; cuando el estado actual no admite entrada, se desactiva con un motivo explícito en lugar de convertir Work Room en una página de estado de solo lectura.

## Valor de retorno

Una cadena JSON con esta estructura:

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## Reanudar una sesión

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## Modos de aprobación

| Modo | Comportamiento |
| --- | --- |
| manual | Predeterminado. Pregunta a la persona mediante `agent.io`, que lo muestra como una tarjeta de aprobación. Si no hay un frontend conectado, las solicitudes se deniegan en lugar de escalarse. |
| auto | Aprueba automáticamente todas las solicitudes, sin intervención humana. |

## Niveles de sandbox

| Valor | Significado |
| --- | --- |
| read-only | Codex puede inspeccionar el código, pero no escribir en él |
| workspace-write | Predeterminado. Codex puede editar archivos dentro del directorio de trabajo |
| danger-full-access | Sin restricciones de sandbox: úsalo con cuidado |

## Contrato con el frontend

Los pasos internos de Codex se envían en streaming como los **mismos eventos OIP** que la capa de conexión incluida en `@connectonion/react` convierte en elementos del chat: un `provider_invocation` principal más la actividad `tool_call` y `tool_result` relacionada. Los clientes antiguos siguen mostrando la tarjeta de herramienta genérica como alternativa.
