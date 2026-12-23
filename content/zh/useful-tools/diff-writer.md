---
title: "DiffWriter：显示文件 diff 并人工批准 | ConnectOnion"
description: "用 DiffWriter 显示拟定的文件改动，写入前先请求批准；也可以用 co copy diff_writer 得到本地副本。"
heading: "DiffWriter"
lead: "写入文件时显示 diff，并由人来批准。"
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## 安装

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

想自己修改？运行 [`co copy diff_writer`](/cli)，得到一份可以编辑的副本。

## API

### write(agent, path, content)

把内容写入文件，写入前显示 diff 并请用户批准。作为智能体工具使用时，`agent` 会自动注入，LLM 看不到这个参数。

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

只显示 diff，不写入（预览模式）。

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

读取文件内容。

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## 审批选项

在 `mode="normal"` 下提出文件改动时，DiffWriter 通过 `agent.io`（一个 WebSocket 通道）发送 diff 预览和审批问题，没有内置的终端提示。前端可以围绕这三个选项显示任何界面：

| 选项 | 效果 |
| --- | --- |
| "Yes, apply this change" | 应用这次改动，下次改动再问 |
| "Yes to all (auto-approve)" | 应用这次改动，并在会话剩余时间切换到 `auto` 模式 |
| "No, reject and give feedback" | 拒绝，并给出反馈让智能体重试 |

如果没有连接 `io` 通道（例如不在托管/网页会话里运行），写入会自动批准，不会询问。

## 模式

### mode

三种权限模式，就像 Claude Code 里用 Shift+Tab 切换的那样。

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## 配合智能体使用

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## 反馈流程

用户拒绝改动时：

1. 询问用户："What should the agent do instead for hello.py?"
2. 用户输入反馈，例如 "use snake_case for function names"
3. 智能体收到：`"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. 智能体可以根据反馈重试

## 常见用途

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## 自行修改

想改变 DiffWriter 的行为？把源代码复制到你的项目里：

```bash
co copy diff_writer
```

然后从本地副本导入：

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
