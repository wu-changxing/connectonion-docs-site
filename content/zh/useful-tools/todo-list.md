---
title: "TodoList：Python 智能体的任务跟踪 | ConnectOnion"
description: "把 TodoList 作为智能体工具，跟踪和更新复杂任务的每一步，也可以用 co copy todo_list 得到本地副本自行修改。"
heading: "TodoList"
lead: "给智能体用的任务跟踪工具，管理复杂的多步任务。"
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## 安装

```python
from connectonion import TodoList

todo = TodoList()
```

想自己修改？运行 [`co copy todo_list`](/cli)，得到一份可以编辑的副本。

## 为什么用 TodoList？

- **跟踪进度**：适合有多个步骤的复杂任务
- **让用户看到**智能体正在做什么
- **理清**多步流程
- **避免**在复杂任务里漏掉步骤

## 什么时候用

### 适合：

- 任务需要 **3 个以上不同的步骤**
- 用户一次给出**多个任务**
- 任务需要**仔细规划**
- 你想显示**进度**

### 不适合：

- 任务**很简单**（1-2 个简单步骤）
- 任务**只是聊天**

## API

### add(content, active_form)

添加一个新的待办任务。

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

把任务标为 in_progress。同一时间只能有一个任务处于 in_progress。

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

把任务标为已完成。

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

从列表里移除任务。

```python
todo.remove("Update docs")
```

### list()

以文本形式获取所有待办。

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

替换整个待办列表（用于批量更新）。

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

清空所有待办。

```python
todo.clear()
```

## 属性

### progress

获取完成比例（0.0 到 1.0）。

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

获取当前处于 in_progress 的任务。

```python
print(todo.current_task)  # "Running tests"
```

## 任务状态

| 图标 | 状态 | 说明 |
| --- | --- | --- |
| ○ | pending | 尚未开始 |
| ◐ | in_progress | 正在进行 |
| ● | completed | 已完成 |

## 可视化显示

任务有变化时，TodoList 会显示一个面板：

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## 配合智能体使用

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

## 最佳实践

### 任务命名

两种形式都要写：

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### 同一时间只进行一个任务

只应该有一个任务处于 in_progress。先完成当前任务，再开始下一个。

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### 完成后立即标记

任务一完成就标记，不要攒到一起：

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

## 示例：多步任务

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

## 自行修改

想改变 TodoList 的行为？把源代码复制到你的项目里：

```bash
co copy todo_list
```

然后从本地副本导入：

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
