---
title: "Plugin shell_approval: aprobar comandos de shell | ConnectOnion"
description: "Exige la aprobación del usuario antes de ejecutar comandos de shell. Aprende a usar shell_approval en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "shell_approval"
lead: "Exige la aprobación del usuario antes de ejecutar comandos de shell"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## Qué hace

Antes de ejecutar comandos de shell, este plugin:

### Aprueba automáticamente los comandos seguros

Los comandos de solo lectura como `ls`, `cat` y `git status` se ejecutan sin preguntar.

### Pide aprobación para los demás comandos

Los comandos que modifican archivos, instalan paquetes o tienen efectos secundarios requieren la confirmación del usuario.

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import shell_approval

def run_command(command: str) -> str:
    """Execute a shell command."""
    import subprocess
    return subprocess.check_output(command, shell=True).decode()

agent = Agent("devops", tools=[run_command], plugins=[shell_approval])

agent.input("List files then delete test.txt")
```

```text
[Tool: run_command("ls")]  # Auto-approved (safe)
file1.txt  test.txt  readme.md

┌─ Shell Command ────────────────────┐
│ rm test.txt                        │
└────────────────────────────────────┘
Execute this command?
> Yes, execute
> Auto approve 'rm' in this session
> Skip, let agent figure it out
> Stop, tell agent what I want
```

¿Quieres personalizarlo? Ejecuta [`co copy shell_approval`](/cli) para obtener una copia editable.

## Comandos seguros (aprobación automática)

Estos comandos de solo lectura se aprueban automáticamente:

### Operaciones con archivos

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git (solo lectura)

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### Información del sistema

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## Opciones de aprobación

Cuando se te pida aprobación, puedes elegir:

- **1.**: **Yes, execute** Ejecuta este comando concreto
- **2.**: **Auto approve '{cmd}'** Aprueba automáticamente todos los comandos que empiecen así (por ejemplo, todos los comandos `rm` de esta sesión)
- **3.**: **Skip, let agent figure it out** Rechazo suave: esta llamada a la herramienta se omite, el bucle continúa y se anima al agente a preguntarte qué prefieres
- **4.**: **Stop, tell agent what I want** Rechazo estricto: te pide comentarios de inmediato y detiene la tanda de herramientas actual

## Cómo funciona

```python
@before_each_tool
def _check_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    # Only check bash/shell tools
    if pending['name'] not in ('bash', 'shell', 'run', 'run_in_dir'):
        return

    command = pending['arguments'].get('command', '')
    base_cmd = command.strip().split()[0] if command.strip() else ''

    # Skip if this command type was auto-approved
    approved_cmds = agent.current_session.get('shell_approved_cmds', set())
    if base_cmd in approved_cmds:
        return

    # Skip if safe read-only command
    if _is_safe(command):
        return

    # Show command and ask for approval
    choice = pick("Execute this command?", [
        "Yes, execute",
        f"Auto approve '{base_cmd}' in this session",
        "Skip, let agent figure it out",
        "Stop, tell agent what I want",
    ])

    if choice == "Yes, execute":
        return
    elif choice.startswith("Auto approve"):
        agent.current_session.setdefault('shell_approved_cmds', set()).add(base_cmd)
        return
    elif choice.startswith("Skip"):
        raise ValueError(f"User rejected command '{base_cmd}'.")  # soft reject, loop continues
    else:
        feedback = input("What do you want the agent to do instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `before_each_tool` | _check_approval | Comprueba y pregunta antes de los comandos de shell |

## Código fuente

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
