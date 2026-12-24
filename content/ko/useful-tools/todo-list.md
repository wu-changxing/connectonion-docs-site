---
title: "TodoList: Python AI 에이전트 작업 추적 | ConnectOnion"
description: "TodoList를 에이전트 도구로 추가해 복잡한 작업의 단계를 추적하고 업데이트하세요. co copy todo_list로 로컬 사본을 만들어 수정할 수도 있습니다."
heading: "TodoList"
lead: "에이전트가 여러 단계로 된 복잡한 작업을 관리하는 작업 추적 도구입니다."
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## 설치

```python
from connectonion import TodoList

todo = TodoList()
```

원하는 대로 수정하고 싶으신가요? [`co copy todo_list`](/cli)를 실행해 편집할 수 있는 사본을 받으세요.

## TodoList를 쓰는 이유

- 여러 단계로 된 복잡한 작업의 **진행 상황을 추적**합니다
- 에이전트가 무슨 일을 하고 있는지 **사용자에게 보여 줍니다**
- 여러 단계로 된 워크플로를 **정리**합니다
- 복잡한 작업에서 단계를 빠뜨리지 않게 **막아 줍니다**

## 언제 쓰면 좋을까요?

### 쓰면 좋은 경우

- 작업에 **서로 다른 단계가 3개 이상** 필요할 때
- 사용자가 **여러 작업**을 맡겼을 때
- 작업에 **세심한 계획**이 필요할 때
- **진행 상황**을 보여 주고 싶을 때

### 쓰지 않는 편이 좋은 경우

- 작업이 **아주 간단할 때**(간단한 단계 1~2개)
- **대화만 하는** 작업일 때

## API

### add(content, active_form)

대기 중인 새 작업을 추가합니다.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

작업을 in_progress로 표시합니다. 한 번에 작업 하나만 in_progress일 수 있습니다.

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

작업을 완료로 표시합니다.

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

목록에서 작업을 제거합니다.

```python
todo.remove("Update docs")
```

### list()

모든 할 일을 텍스트로 가져옵니다.

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

할 일 목록 전체를 교체합니다(일괄 업데이트용).

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

모든 할 일을 지웁니다.

```python
todo.clear()
```

## 속성

### progress

완료 비율을 가져옵니다(0.0~1.0).

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

현재 in_progress인 작업을 가져옵니다.

```python
print(todo.current_task)  # "Running tests"
```

## 작업 상태

| 아이콘 | 상태 | 설명 |
| --- | --- | --- |
| ○ | pending | 아직 시작하지 않음 |
| ◐ | in_progress | 현재 진행 중 |
| ● | completed | 완료됨 |

## 화면 표시

작업이 바뀌면 TodoList가 패널을 보여 줍니다.

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## 에이전트에서 사용하기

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

## 권장 사항

### 작업 이름 짓기

두 가지 형태를 모두 쓰세요.

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### 한 번에 하나만 진행하기

in_progress인 작업은 하나뿐이어야 합니다. 현재 작업을 끝낸 뒤 다음 작업을 시작하세요.

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### 바로 완료로 표시하기

작업이 끝나면 모아 두지 말고 바로 완료로 표시하세요.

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

## 예제: 여러 단계로 된 작업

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

## 원하는 대로 수정하기

TodoList의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy todo_list
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
