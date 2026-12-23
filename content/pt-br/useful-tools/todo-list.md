---
title: "TodoList: controle de tarefas para agentes de IA | ConnectOnion"
description: "Adicione TodoList como ferramenta do agente para acompanhar e atualizar as etapas de uma tarefa complexa, ou personalize uma cópia local com co copy todo_list."
heading: "TodoList"
lead: "Ferramenta de controle de tarefas para agentes que lidam com trabalhos complexos, de várias etapas."
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## Instalação

```python
from connectonion import TodoList

todo = TodoList()
```

Quer personalizar? Execute [`co copy todo_list`](/cli) para ter uma cópia editável.

## Por que usar o TodoList?

- **Acompanhar o progresso** de tarefas complexas com várias etapas
- **Mostrar aos usuários** em que o agente está trabalhando
- **Organizar** fluxos de várias etapas
- **Evitar** esquecer etapas em tarefas complexas

## Quando usar

### Use quando:

- A tarefa exige **3 ou mais etapas distintas**
- O usuário passa **várias tarefas**
- A tarefa exige **planejamento cuidadoso**
- Você quer mostrar o **progresso**

### Não use quando:

- A tarefa é **trivial** (1 ou 2 etapas simples)
- A tarefa é **só conversa**

## API

### add(content, active_form)

Adiciona uma nova tarefa pendente.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

Marca uma tarefa como in_progress. Só uma tarefa pode estar in_progress por vez.

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

Marca uma tarefa como completed.

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

Remove uma tarefa da lista.

```python
todo.remove("Update docs")
```

### list()

Obtém todas as tarefas como texto.

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

Substitui a lista de tarefas inteira (para atualizações em massa).

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

Limpa todas as tarefas.

```python
todo.clear()
```

## Propriedades

### progress

Obtém a fração concluída (de 0.0 a 1.0).

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

Obtém a tarefa que está in_progress no momento.

```python
print(todo.current_task)  # "Running tests"
```

## Estados das tarefas

| Ícone | Status | Descrição |
| --- | --- | --- |
| ○ | pending | Ainda não iniciada |
| ◐ | in_progress | Em andamento |
| ● | completed | Concluída |

## Exibição visual

Quando as tarefas mudam, o TodoList mostra um painel:

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## Uso com um agente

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

## Boas práticas

### Nomes das tarefas

Use as duas formas:

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### Uma tarefa em andamento por vez

Só uma tarefa deve estar in_progress. Conclua a atual antes de começar a próxima.

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### Marque como concluída na hora

Conclua as tarefas assim que terminarem, sem acumular:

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

## Exemplo: tarefa de várias etapas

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

## Personalização

Precisa mudar o comportamento do TodoList? Copie o código-fonte para o seu projeto:

```bash
co copy todo_list
```

Depois importe da sua cópia local:

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
