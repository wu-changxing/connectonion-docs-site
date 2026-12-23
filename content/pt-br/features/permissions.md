---
title: "Permissões para agentes de IA: sistema unificado | ConnectOnion"
description: "Controle quais ferramentas e comandos seu agente pode usar. O sistema unificado de permissões do ConnectOnion tem listas de permissão e bloqueio e fluxos de aprovação."
heading: "Permissões"
lead: "Equilibre segurança e automação com um sistema unificado de permissões"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## Camadas de permissão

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

## Início rápido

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

## Estrutura unificada de permissões

Todas as permissões usam a mesma estrutura de 4 campos, guardada em `session['permissions']`

- **allowed**: True/False - Esta ferramenta é permitida?
- **source**: "safe" | "skill" | "user"
- **reason**: explicação legível para pessoas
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

## Os arquivos de configuração usam o padrão Bash()

Os arquivos de configuração que você edita (`.co/host.yaml`) usam um padrão `Bash()` fácil de ler, convertido automaticamente para o formato unificado em tempo de execução:

### Configuração que você edita (.co/host.yaml)

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### Formato em tempo de execução (interno)

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**Conversão automática:** você escreve `Bash(git status)` na configuração e isso vira `bash` com `when:{command: "git status"}` em tempo de execução.

## Permissões por ferramenta e permissões granulares

### Diferença essencial

As aprovações do usuário valem **para a ferramenta inteira**, não para um comando específico. É diferente das permissões de configuração e de skills.

#### Permissões de configuração e de skills: granulares

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### Aprovações do usuário: por ferramenta

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### Por que por ferramenta?

- Praticidade no fluxo de desenvolvimento
- Não é preciso aprovar de novo cada comando npm/pytest/git
- Intenção clara: "confio no bash nesta sessão"

### Segurança

- A configuração usa o campo granular 'when'
- As skills usam o campo granular 'when'
- As aprovações do usuário são mais simples

## Snapshot e restauração: como preservar as aprovações do usuário

As skills usam o padrão **snapshot → concessão → restauração** para que as aprovações do usuário nunca se percam:

1

### Turno 3: o usuário aprova

O usuário aprova `write` para a sessão (aprovação por ferramenta)

2

### Turno 5: skill /commit

- 📸 **Snapshot** das permissões atuais (write salvo)
- ➕ **Concessão** das permissões da skill (bash com when:{command: "git *"} adicionado)
- ⚡ **Execução** das ferramentas com as permissões do usuário e da skill
- 🔄 **Restauração** do snapshot quando o turno termina

3

### Turno 6: continuar

`write` ainda funciona (a aprovação do usuário foi preservada)

`bash` precisa de aprovação (a permissão da skill foi removida)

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

### Vantagens para a segurança

- As skills nunca sobrescrevem as aprovações do usuário
- As skills acrescentam permissões temporárias, não substituem as existentes
- Ciclo de vida limpo: snapshot e restauração são previsíveis
- Nenhuma escalada de permissões entre turnos

## 1. Ferramentas seguras: sempre aprovadas automaticamente

Não existe uma lista explícita de ferramentas "seguras": segurança é o padrão. Qualquer ferramenta que *não* esteja em `DANGEROUS_TOOLS` é aprovada automaticamente:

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

**Não precisa de aprovação**: é sempre seguro executar as ferramentas fora de `DANGEROUS_TOOLS`.

### Exemplo

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. Skills: permissões temporárias com escopo

As skills dão aprovação automática por um turno e fazem a limpeza sozinhas. Perfeitas para fluxos como commits no git, deploys ou revisões.

### Por turno

Permissões ligadas ao número de um turno específico

### Limpeza automática

Removidas quando o turno termina

### Seguras

Nenhuma escalada de permissões entre turnos

[Saiba mais sobre skills →](/useful-plugins/skills)

## 4. Memória da sessão: lembrar as decisões do usuário

Ao aprovar uma ferramenta, você pode escolher que a decisão valha para a sessão inteira:

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## Relacionados

### Plugin de skills

Fluxos de trabalho prontos com permissões automáticas

### Conceitos de skills

Documentação completa sobre skills
