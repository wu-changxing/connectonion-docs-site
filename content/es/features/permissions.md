---
title: "Permisos: sistema unificado para agentes | ConnectOnion"
description: "Controla qué herramientas y comandos puede usar tu agente. Sistema de permisos unificado de ConnectOnion, con listas de permitidos y denegados y flujos de aprobación."
heading: "Permisos"
lead: "Equilibra seguridad y automatización con un sistema de permisos unificado"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## Capas de permisos

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## Estructura unificada de permisos

Todos los permisos usan la misma estructura de 4 campos, guardada en `session['permissions']`

- **allowed**: True/False - ¿Se permite esta herramienta?
- **source**: "safe" | "skill" | "user"
- **reason**: explicación legible para las personas
- **expires**: "never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## Los archivos de configuración usan el patrón Bash()

Los archivos de configuración que edita el usuario (`.co/host.yaml`) usan un patrón `Bash()` fácil de leer, que se convierte automáticamente al formato unificado durante la ejecución:

### Configuración que edita el usuario (.co/host.yaml)

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### Formato en tiempo de ejecución (interno)

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**Conversión automática:** escribes `Bash(git status)` en la configuración y, durante la ejecución, se convierte en `bash` con `when:{command: "git status"}`.

## Permisos por herramienta o detallados

### Diferencia fundamental

Las aprobaciones del usuario se aplican **a la herramienta entera**, no a un comando concreto. En eso se diferencian de los permisos de la configuración y de las skills.

#### Permisos de configuración y de skills: detallados

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### Aprobaciones del usuario: por herramienta

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### ¿Por qué por herramienta?

- Comodidad en los flujos de desarrollo
- No hay que volver a aprobar cada comando de npm/pytest/git
- Intención clara: "Confío en bash para esta sesión"

### Seguridad

- La configuración usa el campo 'when', más detallado
- Las skills usan el campo 'when', más detallado
- Las aprobaciones del usuario son más sencillas

## Instantánea y restauración: conservar las aprobaciones del usuario

Las skills siguen un patrón de **instantánea → concesión → restauración** para que las aprobaciones del usuario nunca se pierdan:

1

### Turno 3: el usuario aprueba

El usuario aprueba `write` para la sesión (aprobación por herramienta)

2

### Turno 5: skill /commit

- 📸 **Instantánea** de los permisos actuales (write queda guardado)
- ➕ **Concesión** de los permisos de la skill (se añade bash con when:{command: "git *"})
- ⚡ **Ejecución** de herramientas con los permisos del usuario y los de la skill
- 🔄 **Restauración** de la instantánea cuando termina el turno

3

### Turno 6: se continúa

`write` sigue funcionando (se conserva la aprobación del usuario)

`bash` requiere aprobación (se borró el permiso de la skill)

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### Ventajas de seguridad

- Las skills nunca sobrescriben las aprobaciones del usuario
- Las skills añaden permisos temporales, no los sustituyen
- Ciclo de vida limpio: la instantánea y la restauración son predecibles
- Sin escalada de permisos entre turnos

## 1. Herramientas seguras: siempre se aprueban automáticamente

No hay una lista explícita de herramientas "seguras": la seguridad es lo predeterminado. Cualquier herramienta que *no* esté en `DANGEROUS_TOOLS` se aprueba automáticamente:

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**No necesitan aprobación**: las herramientas que no están en `DANGEROUS_TOOLS` siempre se pueden ejecutar con seguridad.

### Ejemplo

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. Skills: permisos temporales y acotados

Las skills aprueban automáticamente durante un turno y luego lo limpian todo. Son perfectas para flujos como commits de git, despliegues o revisiones.

### Por turnos

Los permisos van ligados a un número de turno concreto

### Limpieza automática

Se borran cuando termina el turno

### Seguro

Sin escalada de permisos entre turnos

[Más información sobre las skills →](/useful-plugins/skills)

## 4. Memoria de la sesión: recordar las decisiones del usuario

Cuando apruebas una herramienta, puedes elegir que se recuerde durante la sesión:

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## Relacionado

### Plugin de skills

Flujos de trabajo ya preparados con permisos automáticos

### Conceptos de las skills

Documentación completa de las skills
