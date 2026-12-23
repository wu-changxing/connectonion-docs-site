---
title: "Plugin shell_approval: aprovar comandos de shell | ConnectOnion"
description: "Exija a aprovação do usuário antes de executar comandos de shell. Aprenda a usar o shell_approval no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "shell_approval"
lead: "Exija a aprovação do usuário antes de executar comandos de shell"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## O que ele faz

Antes de executar comandos de shell, este plugin:

### Aprova automaticamente os comandos seguros

Comandos só de leitura, como `ls`, `cat` e `git status`, rodam sem perguntar.

### Pede aprovação para os outros comandos

Comandos que modificam arquivos, instalam pacotes ou têm efeitos colaterais exigem a confirmação do usuário.

## Início rápido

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

Quer personalizar? Execute [`co copy shell_approval`](/cli) para ter uma cópia editável.

## Comandos seguros (aprovados automaticamente)

Estes comandos só de leitura são aprovados automaticamente:

### Operações com arquivos

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git (só leitura)

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### Informações do sistema

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## Opções de aprovação

Quando a aprovação for solicitada, você pode escolher:

- **1.**: **Yes, execute** Executa este comando específico
- **2.**: **Auto approve '{cmd}'** Aprova automaticamente todos os comandos que começam assim (por exemplo, todos os comandos `rm` nesta sessão)
- **3.**: **Skip, let agent figure it out** Recusa leve: esta chamada de ferramenta é pulada, o loop continua e o agente é orientado a perguntar o que você prefere
- **4.**: **Stop, tell agent what I want** Recusa total: pede seu feedback na hora e interrompe o lote atual de ferramentas

## Como funciona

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

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `before_each_tool` | _check_approval | Verificar e perguntar antes de comandos de shell |

## Código-fonte

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
