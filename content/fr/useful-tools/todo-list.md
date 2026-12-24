---
title: "TodoList : suivi des tâches pour agents IA | ConnectOnion"
description: "Ajoutez TodoList comme outil d’agent pour suivre et mettre à jour les étapes d’une tâche complexe, ou personnalisez une copie locale avec co copy todo_list."
heading: "TodoList"
lead: "Un outil de suivi des tâches qui aide les agents à gérer des tâches complexes en plusieurs étapes."
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## Installation

```python
from connectonion import TodoList

todo = TodoList()
```

Vous voulez le personnaliser ? Lancez [`co copy todo_list`](/cli) pour obtenir une copie modifiable.

## Pourquoi utiliser TodoList ?

- **Suivre la progression** de tâches complexes en plusieurs étapes
- **Montrer aux utilisateurs** ce sur quoi l’agent travaille
- **Organiser** des workflows en plusieurs étapes
- **Éviter** d’oublier des étapes dans des tâches complexes

## Quand l’utiliser

### Utilisez-le quand :

- La tâche demande **au moins 3 étapes distinctes**
- L’utilisateur donne **plusieurs tâches**
- La tâche demande **une planification soignée**
- Vous voulez montrer la **progression**

### Ne l’utilisez pas quand :

- La tâche est **triviale** (1 ou 2 étapes simples)
- La tâche est **purement conversationnelle**

## API

### add(content, active_form)

Ajoute une nouvelle tâche en attente.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

Passe une tâche à l’état in_progress. Une seule tâche peut être in_progress à la fois.

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

Marque une tâche comme terminée.

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

Retire une tâche de la liste.

```python
todo.remove("Update docs")
```

### list()

Renvoie toutes les tâches sous forme de texte.

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

Remplace toute la liste de tâches (pour des mises à jour en bloc).

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

Efface toutes les tâches.

```python
todo.clear()
```

## Propriétés

### progress

Renvoie le taux d’achèvement (de 0.0 à 1.0).

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

Renvoie la tâche actuellement in_progress.

```python
print(todo.current_task)  # "Running tests"
```

## États des tâches

| Icône | État | Description |
| --- | --- | --- |
| ○ | pending | Pas encore commencée |
| ◐ | in_progress | En cours |
| ● | completed | Terminée |

## Affichage visuel

Quand les tâches changent, TodoList affiche un panneau :

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## Utilisation avec Agent

```python
from connectonion import Agent, TodoList

todo = TodoList()
agent = Agent("worker", tools=[todo])

agent.input("""
Implement user authentication:
1. Create User model
2. Add login endpoint
3. Add logout endpoint
4. Write tests
""")

# Agent will:
# 1. Add all tasks to todo list
# 2. Start each task before working on it
# 3. Complete each task when done
# 4. Show progress throughout
```

## Bonnes pratiques

### Nommer les tâches

Utilisez les deux formes :

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### Une seule tâche en cours à la fois

Une seule tâche doit être in_progress. Terminez la tâche en cours avant de commencer la suivante.

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### Marquer comme terminé immédiatement

Marquez chaque tâche dès qu’elle est finie, sans les regrouper :

```python
# Good
todo.complete("Step 1")
# ... do step 2 ...
todo.complete("Step 2")

# Bad - batching completions
# ... do all steps ...
todo.complete("Step 1")
todo.complete("Step 2")
todo.complete("Step 3")
```

## Exemple : tâche en plusieurs étapes

```python
from connectonion import Agent, TodoList, DiffWriter

todo = TodoList()
writer = DiffWriter()

agent = Agent(
    "developer",
    tools=[todo, writer],
    system_prompt="""
    You are a developer. For complex tasks:
    1. Break into steps using TodoList
    2. Start each step before working
    3. Complete each step when done
    """
)

agent.input("Create a REST API with user CRUD operations")

# Agent workflow:
# 1. todo.add("Create User model", "Creating User model")
# 2. todo.add("Add GET /users endpoint", "Adding GET endpoint")
# 3. todo.add("Add POST /users endpoint", "Adding POST endpoint")
# ...
# 4. todo.start("Create User model")
# 5. writer.write("models.py", "...")
# 6. todo.complete("Create User model")
# 7. todo.start("Add GET /users endpoint")
# ...
```

## Personnaliser

Besoin de modifier le comportement de TodoList ? Copiez le code source dans votre projet :

```bash
co copy todo_list
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
