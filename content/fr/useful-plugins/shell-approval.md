---
title: "shell_approval : approuver les commandes shell | ConnectOnion"
description: "Exigez l’approbation de l’utilisateur avant d’exécuter des commandes shell. Apprenez à utiliser shell_approval dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "shell_approval"
lead: "Exige l’approbation de l’utilisateur avant d’exécuter des commandes shell"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## Ce que fait ce plugin

Avant d’exécuter des commandes shell, ce plugin :

### Approuve automatiquement les commandes sûres

Les commandes en lecture seule comme `ls`, `cat` et `git status` s’exécutent sans rien demander.

### Demande une approbation pour les autres

Les commandes qui modifient des fichiers, installent des paquets ou ont des effets de bord nécessitent la confirmation de l’utilisateur.

## Démarrage rapide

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

Vous voulez le personnaliser ? Lancez [`co copy shell_approval`](/cli) pour obtenir une copie modifiable.

## Commandes sûres (approuvées automatiquement)

Ces commandes en lecture seule sont approuvées automatiquement :

### Opérations sur les fichiers

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git (lecture seule)

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### Informations système

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## Options d’approbation

Quand une approbation vous est demandée, vous pouvez choisir :

- **1.** : **Yes, execute** Exécuter cette commande précise
- **2.** : **Auto approve '{cmd}'** Approuver automatiquement toutes les commandes qui commencent ainsi (par ex. toutes les commandes `rm` pour cette session)
- **3.** : **Skip, let agent figure it out** Refus souple : cet appel d’outil est ignoré, la boucle continue, et l’agent est incité à vous demander ce que vous préférez
- **4.** : **Stop, tell agent what I want** Refus strict : vous demande immédiatement un retour et arrête le lot d’outils en cours

## Fonctionnement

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

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `before_each_tool` | _check_approval | Vérifier et demander avant les commandes shell |

## Code source

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
