---
title: "Exécuter des commandes shell avec un agent Python | ConnectOnion"
description: "Utilisez Shell pour lancer des commandes avec un dossier de travail et un délai choisi par l’appelant ; en cas de dépassement, subprocess.TimeoutExpired est levée."
heading: "Shell"
lead: "Outil d’exécution de commandes shell."
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

Option 2 : copier et personnaliser

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## Installation

```python
from connectonion import Shell

shell = Shell()
```

Vous voulez le personnaliser ? Lancez [`co copy shell`](/cli) pour obtenir une copie modifiable.

## API

### run(command)

Exécute une commande shell et renvoie sa sortie.

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

Passez `timeout=<seconds>` pour les travaux longs. La valeur est respectée, sans plafond caché de dix minutes ; un dépassement lève `subprocess.TimeoutExpired`.

### run_in_dir(command, directory)

Exécute une commande dans un dossier donné.

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## Utilisation avec Agent

```python
from connectonion import Agent, Shell

shell = Shell()
agent = Agent("coder", tools=[shell])

agent.input("list all python files in current directory")
# Agent runs: shell.run("ls *.py")

agent.input("run the tests")
# Agent runs: shell.run("pytest")

agent.input("install requests package")
# Agent runs: shell.run("pip install requests")
```

## Cas d’usage courants

```python
# Git operations
shell.run("git status")
shell.run("git add .")
shell.run("git commit -m 'update'")

# Package management
shell.run("pip install requests")
shell.run("npm install express")

# Build and test
shell.run("pytest")
shell.run("npm run build")

# System info
shell.run("pwd")
shell.run("whoami")
shell.run("df -h")
```

## Personnaliser

Besoin de modifier le comportement de Shell ? Copiez le code source dans votre projet :

```bash
co copy shell
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
