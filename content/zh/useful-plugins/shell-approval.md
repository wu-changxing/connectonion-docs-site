---
title: "shell_approval 插件：shell 命令审批 | ConnectOnion"
description: "执行 shell 命令前必须先得到用户批准。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 shell_approval。"
heading: "shell_approval"
lead: "执行 shell 命令前必须先得到用户批准"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## 它做什么

执行 shell 命令之前，这个插件会：

### 自动批准安全命令

`ls`、`cat`、`git status` 这类只读命令直接执行，不会询问。

### 其他命令需要批准

会修改文件、安装软件包或有副作用的命令，需要用户确认。

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import shell_approval

def run_command(command: str) -> str:
    """Execute a shell command."""
    import subprocess
    return subprocess.check_output(command, shell=True).decode()

agent = Agent("devops", tools=[run_command], plugins=[shell_approval])

agent.input("List files then delete test.txt")
```

```text
[Tool: run_command("ls")]  # Auto-approved (safe)
file1.txt  test.txt  readme.md

┌─ Shell Command ────────────────────┐
│ rm test.txt                        │
└────────────────────────────────────┘
Execute this command?
> Yes, execute
> Auto approve 'rm' in this session
> Skip, let agent figure it out
> Stop, tell agent what I want
```

想自己修改？运行 [`co copy shell_approval`](/cli)，得到一份可以编辑的副本。

## 安全命令（自动批准）

这些只读命令会自动批准：

### 文件操作

- `ls`、`ll`
- `cat`、`head`、`tail`
- `less`、`more`
- `find`、`fd`
- `grep`、`rg`
- `tree`、`wc`

### Git（只读）

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### 系统信息

- `pwd`、`whoami`
- `env`、`printenv`
- `uname`、`hostname`
- `df`、`du`、`free`
- `ps`、`top`
- `which`、`file`

## 审批选项

询问你是否批准时，可以选择：

- **1.**：**Yes, execute** 执行这一条命令
- **2.**：**Auto approve '{cmd}'** 自动批准所有以它开头的命令（例如本次会话里所有 `rm` 命令）
- **3.**：**Skip, let agent figure it out** 软拒绝：跳过这次工具调用，循环继续，并提示智能体问问你更希望怎么做
- **4.**：**Stop, tell agent what I want** 硬拒绝：马上请你给出反馈，并停止当前这批工具

## 工作原理

```python
@before_each_tool
def _check_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    # Only check bash/shell tools
    if pending['name'] not in ('bash', 'shell', 'run', 'run_in_dir'):
        return

    command = pending['arguments'].get('command', '')
    base_cmd = command.strip().split()[0] if command.strip() else ''

    # Skip if this command type was auto-approved
    approved_cmds = agent.current_session.get('shell_approved_cmds', set())
    if base_cmd in approved_cmds:
        return

    # Skip if safe read-only command
    if _is_safe(command):
        return

    # Show command and ask for approval
    choice = pick("Execute this command?", [
        "Yes, execute",
        f"Auto approve '{base_cmd}' in this session",
        "Skip, let agent figure it out",
        "Stop, tell agent what I want",
    ])

    if choice == "Yes, execute":
        return
    elif choice.startswith("Auto approve"):
        agent.current_session.setdefault('shell_approved_cmds', set()).add(base_cmd)
        return
    elif choice.startswith("Skip"):
        raise ValueError(f"User rejected command '{base_cmd}'.")  # soft reject, loop continues
    else:
        feedback = input("What do you want the agent to do instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `before_each_tool` | _check_approval | 执行 shell 命令前检查并询问 |

## 源代码

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
