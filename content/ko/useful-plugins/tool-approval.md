---
title: "tool_approval 플러그인: 도구 실행 승인 | ConnectOnion"
description: "위험한 도구를 WebSocket을 통해 웹에서 승인합니다. ConnectOnion에서 tool_approval을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "tool_approval"
lead: "위험한 도구를 WebSocket을 통해 웹에서 승인합니다"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## 빠른 시작

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## 라이프사이클

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## 거부 모드

클라이언트가 도구를 거부하면 `mode` 필드에 따라 다음 동작이 정해집니다.

### reject_soft(건너뛰기)

이 도구만 건너뛰고 에이전트 루프는 계속됩니다. LLM은 사용자에게 무엇을 원하는지 물어보라는 힌트를 받습니다.

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- 현재 도구를 건너뜁니다(ValueError 발생)
- 묶음의 다음 도구는 정상적으로 진행됩니다
- LLM이 받는 내용: "User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard(중단)

이 도구와 묶음에 남은 도구를 모두 건너뜁니다. 에이전트 루프는 멈추고 사용자의 새 입력을 기다립니다.

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- 현재 도구를 건너뜁니다(ValueError 발생)
- 세션에 `stop_signal` 플래그가 설정됩니다
- 묶음에 남은 모든 도구가 자동으로 거부됩니다
- 에이전트 루프가 멈춥니다. LLM은 다음 턴을 받지 않습니다
- 계속하려면 사용자가 새 메시지를 보내야 합니다

`mode`가 없을 때의 기본 모드: `reject_hard`

## 도구 분류

### 안전한 도구(승인 불필요)

상태를 전혀 바꾸지 않는 읽기 전용 작업:

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### 위험한 도구(승인 필요)

파일을 수정하거나 부작용이 있을 수 있는 작업:

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### 알 수 없는 도구

어느 목록에도 없는 도구는 안전한 것으로 처리합니다(승인 불필요).

## 설정 기반 자동 승인

`host.yaml` 설정으로 안전한 명령을 영구적으로 자동 승인하세요. 설정 권한은 만료되지 않으며 모든 세션에 적용됩니다.

### 설정 예제

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### 패턴 유형

#### 단순 도구 이름

해당 도구의 모든 호출과 일치합니다

`"read_file"`

#### 정확한 Bash 명령

정확히 같은 명령에만 일치합니다

`"Bash(git status)"`

#### 와일드카드 Bash 명령

명령 접두사와 일치합니다

`"Bash(git diff *)"`

#### 매개변수 일치

'when' 필드로 세밀하게 제어합니다

`when: {file_path: "*.md"}`

### 우선순위

1. 1.
   **안전한 도구** - 항상 승인됨(DANGEROUS_TOOLS에 없는 모든 도구)
2. 2.
   **설정 권한** - host.yaml에서 불러옴(`source: config`)
3. 3.
   **스킬 권한** - 임시, 턴 범위(`source: skill`)
4. 4.
   **세션 승인** - 사용자가 이 세션에서 승인함(`source: user`)
5. 5.
   **실행 시점 승인** - 사용자에게 물어봄(위 항목에 해당하지 않을 때)

## 이어진 Bash 명령의 권한

**bashlex**로 이어진 명령을 파싱하고 검증합니다. 모든 명령이 허용되어야 합니다.

### 모두 허용됨

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### 일부만 허용됨

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### 지원하는 문법

| 문법 | 예시 | 추출된 명령 |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### 보안

**허용 목록 우선:** 위험한 명령이 하나라도 있으면 = 이어진 명령 전체가 거부됩니다.

# ❌ REJECTED even though pwd is safe pwd && rm -rf /

## 클라이언트 프로토콜

### 서버가 보내는 메시지

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### 클라이언트의 응답

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### 승인 범위

| 범위 | 동작 |
| --- | --- |
| `once` | 이 호출만 승인 |
| `session` | 남은 세션 동안 승인(메모리에 저장) |

## 함께 보기

### 권한 시스템

권한 시스템 전체 개요

### 스킬 플러그인

범위가 제한된 권한을 갖춘, 미리 만들어 둔 워크플로

### shell_approval

터미널에서 셸 명령을 승인
