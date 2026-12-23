---
title: "TodoList：AI エージェントのタスク管理 | ConnectOnion"
description: "TodoList をエージェントのツールとして追加すると、複雑なタスクの手順を記録し、更新できます。co copy todo_list でコピーしてカスタマイズすることもできます。"
heading: "TodoList"
lead: "手順の多い複雑なタスクを、エージェントが管理するためのツールです。"
source: "fffa4ff93152"
anchors: ["installation","why-use-todolist","when-to-use","use-when","dont-use-when","api","addcontent-activeform","startcontent","completecontent","removecontent","list","updatetodos","clear","properties","progress","currenttask","task-states","visual-display","use-with-agent","best-practices","task-naming","one-in-progress-at-a-time","mark-complete-immediately","example-multi-step-task","customizing"]
---

## インストール

```python
from connectonion import TodoList

todo = TodoList()
```

カスタマイズしたいときは、[`co copy todo_list`](/cli) を実行すると、編集できるコピーが手に入ります。

## TodoList を使う理由

- 手順の多い複雑なタスクの**進み具合を追跡**できる
- エージェントが何をしているかを**ユーザーに見せられる**
- 手順の多いワークフローを**整理**できる
- 複雑なタスクで手順の抜けを**防げる**

## 使いどころ

### 使うとよい場合

- タスクに**はっきり分かれた 3 つ以上の手順**がある
- ユーザーが**複数のタスク**を依頼した
- タスクに**慎重な計画**が必要
- **進み具合**を見せたい

### 使わないほうがよい場合

- タスクが**ごく簡単**（1〜2 個の単純な手順）
- タスクが**会話だけ**で済む

## API

### add(content, active_form)

新しい未着手のタスクを追加します。

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
todo.add("Run tests", "Running tests")
todo.add("Update docs", "Updating docs")
```

### start(content)

タスクを in_progress にします。同時に in_progress にできるタスクは 1 つだけです。

```python
todo.start("Fix authentication bug")
# Shows: ◐ Fixing authentication bug
```

### complete(content)

タスクを完了にします。

```python
todo.complete("Fix authentication bug")
# Shows: ● Fix authentication bug
```

### remove(content)

リストからタスクを取り除きます。

```python
todo.remove("Update docs")
```

### list()

すべての ToDo をテキストで取得します。

```python
print(todo.list())
# ○ Fix authentication bug
# ◐ Running tests
# ● Update docs
```

### update(todos)

ToDo リスト全体を置き換えます（一括更新用）。

```python
todo.update([
    {"content": "Step 1", "status": "completed", "active_form": "Doing step 1"},
    {"content": "Step 2", "status": "in_progress", "active_form": "Doing step 2"},
    {"content": "Step 3", "status": "pending", "active_form": "Doing step 3"},
])
```

### clear()

すべての ToDo を消去します。

```python
todo.clear()
```

## プロパティ

### progress

完了の割合（0.0〜1.0）を取得します。

```python
print(todo.progress)  # 0.33 (1 of 3 completed)
```

### current_task

現在 in_progress のタスクを取得します。

```python
print(todo.current_task)  # "Running tests"
```

## タスクの状態

| アイコン | 状態 | 説明 |
| --- | --- | --- |
| ○ | pending | まだ始めていない |
| ◐ | in_progress | 作業中 |
| ● | completed | 完了 |

## 画面表示

タスクが変わると、TodoList がパネルを表示します。

╭─── Tasks (1/3) ───────────────────────────────╮

│ ● Fix authentication bug │

│ ◐ Running tests │

│ ○ Update docs │

╰────────────────────────────────────────────────╯

## エージェントと組み合わせる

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

## ベストプラクティス

### タスクの名前の付け方

両方の形を使います。

```python
todo.add("Fix authentication bug", "Fixing authentication bug")
#         ^-- content              ^-- active_form
```

### 作業中のタスクは 1 つだけ

in_progress にするタスクは 1 つだけにします。次を始める前に、今のタスクを完了させてください。

```python
todo.add("Task A", "Doing A")
todo.add("Task B", "Doing B")

todo.start("Task A")
todo.start("Task B")  # Error: Another task is in progress
todo.complete("Task A")
todo.start("Task B")  # Now works
```

### 終わったらすぐに完了にする

タスクは終わったらすぐに完了にし、まとめて処理しないでください。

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

## 例：手順の多いタスク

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

## カスタマイズ

TodoList の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy todo_list
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import TodoList  # Before
from tools.todo_list import TodoList  # After - customize freely!
```
