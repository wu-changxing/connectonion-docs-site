---
title: "shell_approval：シェルコマンドの承認 | ConnectOnion"
description: "シェルコマンドの実行前に、ユーザーの承認を求めます。ConnectOnion での shell_approval の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "shell_approval"
lead: "シェルコマンドの実行前に、ユーザーの承認を求めます"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## 機能

シェルコマンドを実行する前に、このプラグインは次の処理をします。

### 安全なコマンドは自動で承認する

`ls`、`cat`、`git status` のような読み取り専用のコマンドは、確認なしで実行されます。

### それ以外のコマンドは承認を求める

ファイルの変更、パッケージのインストール、副作用を伴うコマンドには、ユーザーの確認が必要です。

## クイックスタート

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

カスタマイズしたいときは、[`co copy shell_approval`](/cli) を実行すると、編集できるコピーが手に入ります。

## 安全なコマンド（自動承認）

次の読み取り専用のコマンドは、自動で承認されます。

### ファイル操作

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git（読み取り専用）

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### システム情報

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## 承認の選択肢

承認を求められたら、次の中から選べます。

- **1.**：**Yes, execute** このコマンドだけを実行します
- **2.**：**Auto approve '{cmd}'** これで始まるコマンドをすべて自動で承認します（例：このセッション中のすべての `rm` コマンド）
- **3.**：**Skip, let agent figure it out** ソフトな拒否です。このツール呼び出しは飛ばされ、ループは続きます。エージェントは、どうしてほしいかを尋ねるよう促されます
- **4.**：**Stop, tell agent what I want** ハードな拒否です。その場でフィードバックの入力を求め、実行中のツールのまとまりを止めます

## 仕組み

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

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `before_each_tool` | _check_approval | シェルコマンドの前に確認し、承認を求める |

## ソース

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
