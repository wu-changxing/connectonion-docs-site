---
title: "shell_approval 플러그인: 셸 명령 승인 | ConnectOnion"
description: "셸 명령을 실행하기 전에 사용자 승인을 요구합니다. ConnectOnion에서 shell_approval을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "shell_approval"
lead: "셸 명령을 실행하기 전에 사용자 승인을 요구합니다"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## 하는 일

이 플러그인은 셸 명령을 실행하기 전에 다음을 수행합니다.

### 안전한 명령은 자동 승인

`ls`, `cat`, `git status` 같은 읽기 전용 명령은 묻지 않고 실행합니다.

### 다른 명령은 승인 요청

파일을 수정하거나 패키지를 설치하거나 부작용이 있는 명령은 사용자의 확인이 필요합니다.

## 빠른 시작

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

원하는 대로 수정하고 싶으신가요? [`co copy shell_approval`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## 안전한 명령(자동 승인)

다음 읽기 전용 명령은 자동으로 승인됩니다.

### 파일 작업

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git(읽기 전용)

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### 시스템 정보

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## 승인 옵션

승인을 요청받으면 다음 중에서 고를 수 있습니다.

- **1.**: **Yes, execute** 이 명령만 실행합니다
- **2.**: **Auto approve '{cmd}'** 이것으로 시작하는 모든 명령을 자동 승인합니다(예: 이 세션의 모든 `rm` 명령)
- **3.**: **Skip, let agent figure it out** 부드러운 거부. 이 도구 호출만 건너뛰고 루프는 계속되며, 에이전트가 무엇을 원하는지 묻도록 유도합니다
- **4.**: **Stop, tell agent what I want** 강한 거부. 바로 피드백을 입력하도록 요청하고 현재 도구 묶음을 중단합니다

## 동작 방식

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

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `before_each_tool` | _check_approval | 셸 명령을 실행하기 전에 확인하고 승인 요청 |

## 소스

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
