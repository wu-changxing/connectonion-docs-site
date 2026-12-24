---
title: "AI 에이전트 권한 관리: 통합 권한 시스템 | ConnectOnion"
description: "에이전트가 쓸 수 있는 도구와 명령을 통제하세요. 허용/거부 목록과 승인 절차를 갖춘 ConnectOnion의 통합 권한 시스템입니다."
heading: "권한"
lead: "통합 권한 시스템으로 안전과 자동화의 균형을 맞추세요"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## 권한 계층

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## 통합 권한 구조

모든 권한은 똑같이 필드 4개로 된 구조를 쓰며 `session['permissions']`에 저장됩니다

- **allowed**: True/False - 이 도구를 허용하나요?
- **source**: "safe" | "skill" | "user"
- **reason**: 사람이 읽을 수 있는 설명
- **expires**: "never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## 설정 파일은 Bash() 패턴을 사용합니다

사용자가 직접 다루는 설정 파일(`.co/host.yaml`)은 읽기 쉬운 `Bash()` 패턴을 쓰며, 실행 시점에 통합 형식으로 자동 변환됩니다.

### 사용자용 설정(.co/host.yaml)

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### 런타임 형식(내부용)

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**자동 변환:** 설정에 `Bash(git status)`라고 쓰면 실행할 때 `when:{command: "git status"}`가 붙은 `bash`가 됩니다.

## 도구 단위 권한과 세분화된 권한

### 중요한 차이

사용자 승인은 특정 명령이 아니라 **도구 단위**로 적용됩니다. 설정이나 스킬로 주는 권한과는 다릅니다.

#### 설정/스킬 권한: 세분화

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### 사용자 승인: 도구 단위

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### 왜 도구 단위인가요?

- 개발 워크플로에 편리합니다
- npm/pytest/git 명령을 실행할 때마다 다시 승인하지 않아도 됩니다
- 의도가 분명합니다: "이 세션에서는 bash를 신뢰한다"

### 보안

- 설정은 세분화된 'when' 필드를 사용합니다
- 스킬은 세분화된 'when' 필드를 사용합니다
- 사용자 승인은 더 단순합니다

## 스냅샷/복원: 사용자 승인 유지하기

스킬은 **스냅샷 → 부여 → 복원** 패턴을 사용해 사용자 승인이 절대 사라지지 않게 합니다.

1

### 3번째 턴: 사용자가 승인

사용자가 이 세션에서 `write`를 승인합니다(도구 단위 승인)

2

### 5번째 턴: /commit 스킬

- 📸 현재 권한의 **스냅샷**을 저장합니다(write 저장됨)
- ➕ 스킬 권한을 **부여**합니다(when:{command: "git *"}가 붙은 bash 추가)
- ⚡ 사용자 권한과 스킬 권한을 모두 적용해 도구를 **실행**합니다
- 🔄 턴이 끝나면 스냅샷을 **복원**합니다

3

### 6번째 턴: 계속

`write`는 계속 동작합니다(사용자 승인 유지)

`bash`는 승인이 필요합니다(스킬 권한 해제됨)

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### 보안상의 이점

- 스킬이 사용자 승인을 덮어쓰지 않습니다
- 스킬은 임시 권한을 더할 뿐 기존 권한을 대체하지 않습니다
- 라이프사이클이 깔끔합니다. 스냅샷/복원은 예측할 수 있습니다
- 턴이 바뀌어도 권한이 상승하지 않습니다

## 1. 안전한 도구: 항상 자동 승인

따로 정해 둔 "안전" 허용 목록은 없습니다. 안전이 기본값입니다. `DANGEROUS_TOOLS`에 *없는* 도구는 모두 자동으로 승인됩니다.

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**승인이 필요 없습니다.** `DANGEROUS_TOOLS`에 없는 도구는 언제나 안전하게 실행할 수 있습니다.

### 예제

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. 스킬: 범위가 제한된 임시 권한

스킬은 한 턴 동안만 자동 승인을 제공하고 자동으로 정리합니다. git 커밋, 배포, 리뷰 같은 워크플로에 딱 맞습니다.

### 턴 기반

권한이 특정 턴 번호에 묶입니다

### 자동 정리

턴이 끝나면 해제됩니다

### 안전함

턴이 바뀌어도 권한이 상승하지 않습니다

[스킬 더 알아보기 →](/useful-plugins/skills)

## 4. 세션 메모리: 사용자의 결정 기억하기

도구를 승인할 때 이 세션 동안 기억하도록 선택할 수 있습니다.

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## 관련 문서

### 스킬 플러그인

자동 권한이 포함된, 미리 만들어 둔 워크플로

### 스킬 개념

스킬 전체 문서
