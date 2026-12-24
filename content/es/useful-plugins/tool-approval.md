---
title: "Plugin tool_approval: aprobar herramientas en la web | ConnectOnion"
description: "Aprobación en la web de herramientas peligrosas mediante WebSocket. Aprende a usar tool_approval en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "tool_approval"
lead: "Aprobación en la web de herramientas peligrosas mediante WebSocket"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## Inicio rápido

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## Ciclo de vida

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## Modos de rechazo

Cuando el cliente rechaza una herramienta, el campo `mode` determina qué ocurre después:

### reject_soft (omitir)

Se omite esta herramienta y el bucle del agente continúa. El LLM recibe una indicación para que pregunte al usuario qué prefiere.

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- Se omite la herramienta actual (lanza ValueError)
- La siguiente herramienta de la tanda continúa con normalidad
- El LLM recibe: "User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard (detener)

Se omiten esta herramienta Y todas las que quedan en la tanda. El bucle del agente se detiene y espera una nueva entrada del usuario.

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- Se omite la herramienta actual (lanza ValueError)
- Se activa la marca `stop_signal` en la sesión
- Se rechazan automáticamente todas las herramientas que quedan en la tanda
- El bucle del agente se detiene: el LLM NO tiene otro turno
- El usuario debe enviar un mensaje nuevo para continuar

Modo predeterminado cuando no se indica `mode`: `reject_hard`

## Clasificación de las herramientas

### Herramientas seguras (sin aprobación)

Operaciones de solo lectura que nunca modifican el estado:

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### Herramientas peligrosas (requieren aprobación)

Operaciones que pueden modificar archivos o tener efectos secundarios:

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### Herramientas desconocidas

Las herramientas que no están en ninguna de las dos listas se consideran seguras (no necesitan aprobación).

## Aprobación automática por configuración

Aprueba automáticamente y de forma permanente los comandos seguros con la configuración de `host.yaml`. Los permisos de la configuración nunca caducan y se aplican a todas las sesiones.

### Ejemplo de configuración

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### Tipos de patrones

#### Nombre de herramienta sin más

Coincide con cualquier llamada a la herramienta

`"read_file"`

#### Comando de bash exacto

Solo coincide con el comando exacto

`"Bash(git status)"`

#### Comando de bash con comodín

Coincide con el prefijo del comando

`"Bash(git diff *)"`

#### Coincidencia de parámetros

Usa el campo 'when' para un control detallado

`when: {file_path: "*.md"}`

### Orden de prioridad

1. 1.
   **Herramientas seguras** - Siempre se aprueban (cualquier herramienta que no esté en DANGEROUS_TOOLS)
2. 2.
   **Permisos de la configuración** - Se cargan de host.yaml (`source: config`)
3. 3.
   **Permisos de las skills** - Temporales, limitados al turno (`source: skill`)
4. 4.
   **Aprobaciones de la sesión** - Aprobadas por el usuario para la sesión (`source: user`)
5. 5.
   **Aprobación durante la ejecución** - Se pregunta al usuario (si no coincide nada de lo anterior)

## Permisos en cadenas de comandos de bash

Usa **bashlex** para analizar y validar las cadenas de comandos: TODOS los comandos deben estar permitidos.

### Todos permitidos

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### Permiso parcial

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### Sintaxis admitida

| Sintaxis | Ejemplo | Comandos extraídos |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### Seguridad

**La lista de permitidos manda:** un solo comando peligroso = se rechaza toda la cadena.

# ❌ RECHAZADO aunque pwd sea seguro pwd && rm -rf /

## Protocolo del cliente

### El servidor envía

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### El cliente responde

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### Alcance de la aprobación

| Alcance | Comportamiento |
| --- | --- |
| `once` | Aprueba solo esta llamada |
| `session` | Aprueba durante el resto de la sesión (se guarda en memoria) |

## Consulta también

### Sistema de permisos

Resumen completo del sistema de permisos

### Plugin de skills

Flujos de trabajo ya preparados con permisos acotados

### shell_approval

Aprobación de comandos de shell desde la terminal
