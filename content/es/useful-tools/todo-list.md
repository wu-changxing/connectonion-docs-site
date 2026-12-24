---
title: "TodoList: lista de tareas para agentes de IA | ConnectOnion"
description: "Añade TodoList como herramienta del agente para seguir y actualizar los pasos de una tarea compleja, o personaliza una copia local con co copy todo_list."
heading: "TodoList"
lead: "Herramienta de seguimiento para que los agentes gestionen tareas complejas de varios pasos."
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## Instalación

```python
from connectonion import TodoList

todo = TodoList()
```

¿Quieres personalizarla? Ejecuta [`co copy todo_list`](/cli) para obtener una copia editable.

## ¿Por qué usar TodoList?

- **Seguir el progreso** de tareas complejas con varios pasos
- **Mostrar a los usuarios** en qué está trabajando el agente
- **Organizar** flujos de trabajo de varios pasos
- **Evitar** que se olviden pasos en tareas complejas

## Cuándo usarla

### Úsala cuando:

- La tarea requiere **3 o más pasos distintos**
- El usuario pide **varias tareas**
- La tarea exige una **planificación cuidadosa**
- Quieres mostrar el **progreso**

### No la uses cuando:

- La tarea es **trivial** (1 o 2 pasos sencillos)
- La tarea es **pura conversación**

## API

### add(content, active_form)

Añade una nueva tarea pendiente.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

Marca una tarea como in_progress. Solo puede haber una tarea in_progress a la vez.

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

Marca una tarea como completada.

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

Quita una tarea de la lista.

```python
todo.remove("Update docs")
```

### list()

Obtiene todas las tareas como texto.

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

Sustituye la lista de tareas completa (para actualizaciones en bloque).

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

Borra todas las tareas.

```python
todo.clear()
```

## Propiedades

### progress

Obtiene la proporción completada (de 0.0 a 1.0).

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

Obtiene la tarea que está in_progress en este momento.

```python
print(todo.current_task)  # "Running tests"
```

## Estados de las tareas

| Icono | Estado | Descripción |
| --- | --- | --- |
| ○ | pending | Aún no ha empezado |
| ◐ | in_progress | Se está trabajando en ella |
| ● | completed | Terminada |

## Cómo se ve

Cuando cambian las tareas, TodoList muestra un panel:

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## Uso con Agent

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

## Buenas prácticas

### Nombres de las tareas

Usa las dos formas:

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### Una sola tarea en curso a la vez

Solo debería haber una tarea in_progress. Completa la actual antes de empezar la siguiente.

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### Márcalas como completadas de inmediato

Completa las tareas en cuanto estén hechas, no las acumules:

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

## Ejemplo: tarea de varios pasos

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

## Personalización

¿Necesitas modificar el comportamiento de TodoList? Copia el código fuente en tu proyecto:

```bash
co copy todo_list
```

Después impórtala desde tu copia local:

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
