---
title: "DiffWriter : diffs et approbation humaine | ConnectOnion"
description: "Utilisez DiffWriter pour montrer les changements proposés dans un fichier et demander une approbation avant de les écrire, avec une copie locale disponible via co copy diff_writer."
heading: "DiffWriter"
lead: "Écriture de fichiers sous contrôle humain, avec affichage du diff et approbation."
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## Installation

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

Vous voulez le personnaliser ? Lancez [`co copy diff_writer`](/cli) pour obtenir une copie modifiable.

## API

### write(agent, path, content)

Écrit du contenu dans un fichier, avec affichage du diff et approbation de l’utilisateur. `agent` est injecté automatiquement quand la méthode sert d’outil d’agent : le LLM ne voit jamais ce paramètre.

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

Affiche le diff sans écrire (mode aperçu).

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

Lit le contenu d’un fichier.

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## Options d’approbation

Quand un changement est proposé avec `mode="normal"`, DiffWriter envoie un aperçu du diff et une question d’approbation via `agent.io` (un canal WebSocket) : il n’y a pas d’invite intégrée dans le terminal. Le frontend affiche l’interface de son choix autour de ces trois options :

| Option | Effet |
| --- | --- |
| "Yes, apply this change" | Applique ce changement, redemande pour le suivant |
| "Yes to all (auto-approve)" | Applique ce changement et passe en mode `auto` pour le reste de la session |
| "No, reject and give feedback" | Refuse et donne un retour pour que l’agent réessaie |

Si aucun canal `io` n’est connecté (par ex. hors d’une session hébergée ou web), l’écriture est approuvée automatiquement, sans rien demander.

## Modes

### mode

Trois modes de permission, comme le cycle Shift+Tab de Claude Code.

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## Utilisation avec Agent

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## Déroulement d’un retour

Quand l’utilisateur refuse un changement :

1. Une question lui est posée : "What should the agent do instead for hello.py?"
2. L’utilisateur tape son retour, par exemple "use snake_case for function names"
3. L’agent reçoit : `"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. L’agent peut réessayer en tenant compte du retour

## Cas d’usage courants

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## Personnaliser

Besoin de modifier le comportement de DiffWriter ? Copiez le code source dans votre projet :

```bash
co copy diff_writer
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
