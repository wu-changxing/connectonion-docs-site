---
title: "Exécuter des commandes bash depuis un agent Python | ConnectOnion"
description: "Passez bash comme outil d’Agent pour exécuter des commandes Unix ou macOS et récupérer stdout et stderr dans une chaîne."
heading: "bash"
lead: "Exécutez des commandes bash depuis un agent. Renvoie stdout + stderr dans une chaîne. Unix/Mac uniquement."
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

La façon la plus simple de donner à un agent l’accès au shell : `from connectonion import bash`, puis passez-le comme outil.

## Démarrage rapide

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## Référence de l’API

```python
bash(command, description="", cwd=".", timeout=120)
```

| Paramètre | Type | Par défaut | Description |
| --- | --- | --- | --- |
| command | str | obligatoire | Commande bash à exécuter |
| description | str | "" | Ce que fait la commande (affiché à l’utilisateur). Facultatif : un LLM devrait le remplir, mais les appelants directs (scripts, `remote.call`, `co call`) peuvent l’omettre |
| cwd | str | "." | Dossier de travail |
| timeout | int | 120 | Délai maximal en secondes ; les valeurs fournies par l’appelant sont respectées |

## Exemples

```python
from connectonion import bash

# Basic commands
bash("git status", "Check git status")
bash("python --version", "Check Python version")

# Working directory
bash("npm install", "Install packages", cwd="/path/to/project")
bash("pytest -v", "Run tests", cwd="./my-module")

# Longer timeout
bash("co ai 'complete the browser workflow'", "Run sub-agent", timeout=7200)

# Direct call — returns output string
result = bash("git log --oneline -5", "Recent commits")
print(result)
```

## Combiné avec FileTools

Un duo courant : FileTools pour lire et modifier, bash pour exécuter :

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### Remarques

- La sortie est tronquée à 10 000 caractères pour éviter de dépasser la limite de tokens
- stdout et stderr sont réunis dans la chaîne renvoyée
- Les codes de sortie non nuls figurent dans la sortie (`Exit code: 1`)
- Un dépassement de délai lève `subprocess.TimeoutExpired`, que l’exécution de l’agent enregistre comme une erreur
- Unix/Mac uniquement : utilisez [Shell](/useful-tools/shell) pour du multiplateforme
