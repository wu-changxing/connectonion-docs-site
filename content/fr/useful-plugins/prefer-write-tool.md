---
title: "prefer_write_tool : pas de fichiers créés par bash | ConnectOnion"
description: "Bloque la création de fichiers par bash et ajoute un simple rappel pour la lecture. Apprenez à utiliser prefer_write_tool dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "prefer_write_tool"
lead: "Bloque la création de fichiers par bash et ajoute un simple rappel pour la lecture"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## Le problème

Les modèles d’IA utilisent souvent des commandes bash pour manipuler des fichiers :

### Création de fichiers

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### Lecture de fichiers

```bash
cat config.json
head -n 10 README.md
```

Créer un fichier avec bash contourne l’interface de l’outil, les diffs et le flux d’approbation, et pose des problèmes d’échappement. Lire un fichier avec bash fonctionne, mais sans les numéros de ligne, la mise en forme et le contrôle qu’offre `read_file`.

## La solution

Ce plugin applique deux stratégies :

### Création de fichiers

**Blocage strict** : lève ValueError, l’agent doit utiliser l’outil Write ou Edit

### Lecture de fichiers

**Simple rappel** : la commande s’exécute, et un rappel système suggère read_file

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## Motifs détectés

### Création de fichiers (blocage strict)

- `cat <<EOF > file.py` - redirection d’un heredoc
- `echo "..." > file.py` - redirection de la sortie
- `printf "..." > file.py` - redirection de printf
- `cmd > ./file` - redirection de la sortie vers un chemin
- `cmd >> ./file` - ajout à la fin d’un fichier
- `tee file.py` - commande tee

### Lecture de fichiers (simple rappel)

- `cat file.txt` - cat seul (sans pipe)
- `head file.txt` - lire les premières lignes
- `tail file.log` - lire les dernières lignes
- `less file.txt` - parcourir le fichier page par page
- `more file.txt` - parcourir le fichier page par page

Remarque : `cat file | grep pattern` (cat avec un pipe) n’est pas détecté, car les pipes sont un usage légitime de bash.

## Ce qui se passe

### Pour la création de fichiers (bloquée)

```
Bash file creation blocked.

<system-reminder>
You tried to create a file using bash. This is blocked.

Use the Write tool instead:
  Write(file_path="/path/to/file.py", content="...")

For editing existing files:
  Edit(file_path="/path/to/file.py", old_string="...", new_string="...")
</system-reminder>
```

### Pour la lecture de fichiers (simple rappel)

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### Résultat

La création de fichiers est arrêtée avant son exécution. La lecture se fait normalement, avec une légère incitation à utiliser `read_file`.

## Fonctionnement

Le plugin exporte deux gestionnaires d’événements :

`block_bash_file_creation` (`before_each_tool`) : détecte les motifs de création de fichiers et lève ValueError. Pour la lecture, il pose un indicateur dans la session.

`remind_read_file` (`after_each_tool`) : si l’indicateur est posé, ajoute un rappel système au message de résultat de l’outil.

## Combiner avec tool_approval

Vous pouvez utiliser les deux plugins ensemble :

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### L’ordre compte

`prefer_write_tool` doit venir en premier, pour bloquer la création de fichiers avant que `tool_approval` ne demande une approbation.

## Voir aussi

### tool_approval

Approbation des outils dangereux depuis le web

### Système de permissions

Vue d’ensemble complète du système de permissions
