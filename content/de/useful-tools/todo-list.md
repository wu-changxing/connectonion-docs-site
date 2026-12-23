---
title: "TodoList: Aufgabenliste für Python-KI-Agenten | ConnectOnion"
description: "Gib deinem Agenten TodoList als Tool, um die Schritte einer komplexen Aufgabe zu verfolgen und zu aktualisieren, oder pass mit co copy todo_list eine lokale Kopie an."
heading: "TodoList"
lead: "Tool, mit dem Agenten komplexe Aufgaben mit vielen Schritten im Blick behalten."
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## Installation

```python
from connectonion import TodoList

todo = TodoList()
```

Du willst es anpassen? Mit [`co copy todo_list`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Warum TodoList?

- **Fortschritt verfolgen** bei komplexen Aufgaben mit mehreren Schritten
- **Nutzern zeigen**, woran der Agent arbeitet
- **Ordnung** in Abläufe mit vielen Schritten bringen
- **Verhindern**, dass bei komplexen Aufgaben Schritte vergessen werden

## Wann du es einsetzt

### Nimm es, wenn:

- die Aufgabe **3+ einzelne Schritte** braucht
- der Nutzer **mehrere Aufgaben** gibt
- die Aufgabe **sorgfältige Planung** braucht
- du den **Fortschritt** zeigen willst

### Nimm es nicht, wenn:

- die Aufgabe **trivial** ist (1-2 einfache Schritte)
- es **nur um ein Gespräch** geht

## API

### add(content, active_form)

Fügt eine neue ausstehende Aufgabe hinzu.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

Markiert eine Aufgabe als in_progress. Es kann immer nur eine Aufgabe in_progress sein.

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

Markiert eine Aufgabe als erledigt.

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

Entfernt eine Aufgabe aus der Liste.

```python
todo.remove("Update docs")
```

### list()

Gibt alle Aufgaben als Text zurück.

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

Ersetzt die gesamte Aufgabenliste (für viele Änderungen auf einmal).

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

Löscht alle Aufgaben.

```python
todo.clear()
```

## Eigenschaften

### progress

Gibt den Anteil der erledigten Aufgaben zurück (0.0 bis 1.0).

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

Gibt die Aufgabe zurück, die gerade in_progress ist.

```python
print(todo.current_task)  # "Running tests"
```

## Zustände einer Aufgabe

| Symbol | Status | Beschreibung |
| --- | --- | --- |
| ○ | pending | Noch nicht begonnen |
| ◐ | in_progress | Wird gerade bearbeitet |
| ● | completed | Erledigt |

## Anzeige

Wenn sich Aufgaben ändern, zeigt TodoList ein Feld an:

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## Mit einem Agenten verwenden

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

## Bewährte Vorgehensweisen

### Aufgaben benennen

Verwende beide Formen:

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### Immer nur eine Aufgabe in Arbeit

Nur eine Aufgabe sollte in_progress sein. Schließ die aktuelle ab, bevor du die nächste beginnst.

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### Sofort als erledigt markieren

Markiere Aufgaben, sobald sie fertig sind, und sammle sie nicht:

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

## Beispiel: Aufgabe mit mehreren Schritten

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

## Anpassen

Du musst das Verhalten von TodoList ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy todo_list
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
