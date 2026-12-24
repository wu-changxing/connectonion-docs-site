---
title: "Skills para agentes de IA — ConnectOnion"
description: "Skills de ConnectOnion: flujos reutilizables con /comandos que acotan automáticamente los permisos de las herramientas. Compatibles con Claude Code. Copia skills con co copy ship-feature. Invócalas con /skill-name."
heading: "Skills"
lead: "Flujos de trabajo ya preparados, con gestión de permisos por instantánea y restauración"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## Qué hacen las skills

### Invocación instantánea

El /comando se detecta en @after_user_input, sin pasar por el LLM

### Instantánea y restauración

Conserva las aprobaciones del usuario mientras concede permisos temporales

### Seguridad

Los permisos se borran automáticamente cuando termina el turno

## Estructura unificada de permisos

Las skills usan la misma estructura de permisos de 4 campos que las demás fuentes de permisos:

- **allowed**: True - La herramienta está permitida
- **source**: "skill" - Viene de la invocación de una skill
- **reason**: "commit skill (turn 5)"
- **expires**: {"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## Flujo de instantánea y restauración

Las skills conservan las aprobaciones del usuario con un patrón de **instantánea → concesión → restauración**:

1

### 📸 Instantánea

Antes de conceder los permisos de la skill, guarda el estado actual:

snapshot = deepcopy(session['permissions'])

2

### ➕ Concesión

Añade los permisos de la skill a los existentes:

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ Ejecución

El agente funciona con los permisos del usuario y los de la skill activos

4

### 🔄 Restauración

Cuando termina el turno, restaura la instantánea:

session['permissions'] = snapshot

### Resultado: las aprobaciones del usuario nunca se pierden

- Las aprobaciones de la sesión se conservan entre invocaciones de skills
- Los permisos de la skill se añaden y se quitan limpiamente
- Los permisos no se mezclan entre turnos
- Ciclo de vida de los permisos predecible y fácil de probar

## Ejemplo de skill

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

El usuario escribe: `/commit` → los comandos de git se aprueban automáticamente → se crea el commit → se restauran los permisos

## Patrones de permisos

Las skills admiten patrones flexibles para los permisos de las herramientas:

### Coincidencia exacta

`Bash(git status)`

Solo coincide con "git status"

### Argumentos con comodín

`Bash(git diff *)`

Cualquier comando git diff

### Prefijo de comando

`Bash(git *)`

Todos los comandos de git

### Nombre de herramienta

`read_file`

Cualquier llamada a read_file

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## Modelo de seguridad: solo un turno

### Caducidad por turnos

Turno 3: el usuario aprueba write para la sesión (por herramienta)

permissions['write'] = {source: 'user', expires: 'session_end'}

- Turno 5: se invoca la skill /commit
- → Se toma la instantánea (write queda guardado)
- → Concesión: permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- Durante el turno 5:
- → git status ✓ (permiso de la skill con when:{command: 'git *'})
- → write("foo.txt") ✓ (permiso del usuario, por herramienta)

- Termina el turno 5 (@on_complete):
- → Se restaura la instantánea
- → Se borran los permisos de bash ✓
- → write se conserva ✓

- Turno 6: funcionamiento normal
- → los comandos de bash requieren aprobación ✗
- → write sigue funcionando ✓

## Crear skills

### A nivel de proyecto (.co/skills/)

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### A nivel de usuario (~/.co/skills/)

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## Relacionado

### Permisos

Resumen completo del sistema de permisos

### Conceptos de las skills

Documentación detallada de las skills
