---
title: "에이전트 스킬(Skills) | ConnectOnion"
description: "ConnectOnion 스킬: 도구 권한 범위를 자동으로 정해 주는, 재사용 가능한 /slash-command 워크플로입니다. Claude Code와 호환됩니다. co copy ship-feature로 스킬을 복사하고 /skill-name으로 실행하세요."
heading: "스킬"
lead: "스냅샷/복원 방식으로 권한을 관리하는, 미리 만들어 둔 워크플로"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## 스킬이 하는 일

### 즉시 실행

@after_user_input에서 /command를 감지하므로 LLM 오버헤드가 없습니다

### 스냅샷/복원

임시 권한을 부여하면서도 사용자 승인을 유지합니다

### 보안

턴이 끝나면 권한이 자동으로 해제됩니다

## 통합 권한 구조

스킬은 다른 모든 권한 출처와 똑같이 필드 4개로 된 권한 구조를 사용합니다.

- **allowed**: True - 도구가 허용됨
- **source**: "skill" - 스킬 실행으로 부여됨
- **reason**: "commit skill (turn 5)"
- **expires**: {"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## 스냅샷/복원 흐름

스킬은 **스냅샷 → 부여 → 복원** 패턴으로 사용자 승인을 유지합니다.

1

### 📸 스냅샷

스킬 권한을 부여하기 전에 현재 상태를 저장합니다.

snapshot = deepcopy(session['permissions'])

2

### ➕ 부여

기존 권한에 스킬 권한을 추가합니다.

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ 실행

사용자 권한과 스킬 권한이 모두 활성화된 상태로 에이전트가 실행됩니다

4

### 🔄 복원

턴이 끝나면 스냅샷을 복원합니다.

session['permissions'] = snapshot

### 결과: 사용자 승인은 절대 사라지지 않습니다

- 스킬을 여러 번 실행해도 사용자의 세션 승인이 유지됩니다
- 스킬 권한이 깔끔하게 추가되고 제거됩니다
- 턴 사이에 권한이 섞이지 않습니다
- 권한의 라이프사이클을 예측하고 테스트할 수 있습니다

## 스킬 예제

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

사용자가 입력: `/commit` → git 명령 자동 승인 → 커밋 생성 → 권한 복원

## 권한 패턴

스킬은 도구 권한에 유연한 패턴 매칭을 지원합니다.

### 정확히 일치

`Bash(git status)`

"git status"에만 일치합니다

### 인자 와일드카드

`Bash(git diff *)`

모든 git diff 명령

### 명령 접두사

`Bash(git *)`

모든 git 명령

### 도구 이름

`read_file`

모든 read_file 호출

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## 보안 모델: 한 턴만 유효

### 턴 기반 만료

3번째 턴: 사용자가 이 세션에서 write를 승인합니다(도구 단위)

permissions['write'] = {source: 'user', expires: 'session_end'}

- 5번째 턴: /commit 스킬 실행
- → 스냅샷 저장(write 저장됨)
- → 부여: permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- 5번째 턴 동안:
- → git status ✓ (when:{command: 'git *'}가 붙은 스킬 권한)
- → write("foo.txt") ✓ (사용자 권한, 도구 단위)

- 5번째 턴 종료(@on_complete):
- → 스냅샷 복원
- → bash 권한 해제 ✓
- → write 유지 ✓

- 6번째 턴: 평소처럼 동작
- → bash 명령은 승인이 필요함 ✗
- → write는 계속 동작 ✓

## 스킬 만들기

### 프로젝트 수준(.co/skills/)

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### 사용자 수준(~/.co/skills/)

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## 관련 문서

### 권한

권한 시스템 전체 개요

### 스킬 개념

스킬 상세 문서
