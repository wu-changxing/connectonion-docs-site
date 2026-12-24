---
title: "FileTools : lire et modifier des fichiers par IA | ConnectOnion"
description: "Lisez et modifiez les fichiers d’un projet avec lecture obligatoire avant modification, instantanés et contrôle des permissions ; utilisez FileTools(permission=\"read\") pour un accès en lecture seule."
heading: "FileTools"
lead: "Des opérations sur les fichiers à la manière de Claude Code, avec lecture obligatoire avant modification et contrôle des permissions."
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## Fonctionnalités clés

### 1. Lecture obligatoire avant modification

FileTools note quels fichiers ont été lus et empêche de modifier un fichier qui ne l’a pas été :

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. Détection des lectures périmées (instantanés MD5)

Détecte les changements externes survenus entre la lecture et la modification :

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() uniquement pour les NOUVEAUX fichiers

write() empêche d’écraser des fichiers existants :

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. Modes de permission

```python
# Write mode (default) - full access
ft = FileTools(permission="write")
ft.read_file("app.py")    # ✓
ft.edit("app.py", ...)    # ✓
ft.write("new.py", ...)   # ✓

# Read-only mode
ft = FileTools(permission="read")
ft.read_file("app.py")    # ✓
ft.glob("**/*.py")        # ✓
ft.grep("pattern")        # ✓
ft.edit("app.py", ...)    # ✗ Permission denied
ft.write("new.py", ...)   # ✗ Permission denied
```

## Référence de l’API

### read_file(path, offset=None, limit=None)

Lit un fichier avec les numéros de ligne. Enregistre automatiquement un instantané MD5.

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

Remplace une chaîne dans un fichier. Vérifie que le fichier a été lu et détecte les lectures périmées.

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

Applique plusieurs modifications de façon atomique. Toutes réussissent, ou aucune n’est appliquée.

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

Crée uniquement de NOUVEAUX fichiers. Renvoie une erreur si le fichier existe.

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

Recherche des fichiers par motif glob. Renvoie 100 résultats au maximum.

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

Recherche dans le contenu des fichiers avec une regex. Plusieurs modes de sortie sont disponibles.

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## Exemples d’utilisation

### Agent d’édition de fichiers sécurisé

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

agent = Agent(
    "code-reviewer",
    model="co/gemini-3.7-flash",
    tools=[FileTools()],
    instructions="Review and fix code. Always read files before editing."
)

agent.input("Fix typos in README.md")
```

### Agent de documentation en lecture seule

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### Agent de génération de code

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## Rétrocompatibilité

Les fonctions individuelles restent disponibles sans passer par FileTools :

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## Détails d’implémentation

### Suivi par instantanés (MD5)

- Hash calculé lors de `read_file()`
- Vérifié avant `edit()` et `multi_edit()`
- Mis à jour après chaque modification réussie
- Plus fiable que les horodatages

### Pourquoi write() n’accepte que les nouveaux fichiers

**Ancien comportement (supprimé) :** utilisait DiffWriter, affichait le diff, demandait une approbation

**Problème :** trop compliqué, nécessitait agent.io, n’avait pas de sens pour de nouveaux fichiers

**Nouveau comportement :** une simple fonction de création

- Nouveaux fichiers → pas de diff à montrer, on crée
- Fichiers existants → erreur, oblige l’agent à utiliser `edit()` avec vérification

## Voir aussi

- [DiffWriter](/useful-tools/diff-writer) — une autre façon de modifier des fichiers, avec diffs visuels (ancien outil)
- Shell — exécuter des commandes shell
