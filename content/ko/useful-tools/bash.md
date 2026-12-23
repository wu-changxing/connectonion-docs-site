---
title: "Python 에이전트에서 Bash 명령 실행하기 | ConnectOnion"
description: "bash를 Agent 도구로 넘기면 Unix나 macOS 명령을 실행하고 stdout과 stderr를 문자열로 돌려받습니다."
heading: "bash"
lead: "에이전트에서 bash 명령을 실행합니다. stdout + stderr를 문자열로 반환합니다. Unix/Mac 전용입니다."
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

에이전트가 셸을 쓰게 하는 가장 간단한 방법입니다. `from connectonion import bash`로 불러와 도구로 넘기세요.

## 빠른 시작

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## API 레퍼런스

```python
bash(command, description="", cwd=".", timeout=120)
```

| 매개변수 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| command | str | 필수 | 실행할 bash 명령 |
| description | str | "" | 명령이 하는 일(사용자에게 표시). 선택 사항입니다. LLM은 채워 넣어야 하지만, 직접 호출하는 쪽(스크립트, `remote.call`, `co call`)은 생략해도 됩니다 |
| cwd | str | "." | 작업 디렉터리 |
| timeout | int | 120 | 시간 초과까지의 초. 호출하는 쪽이 넘긴 값을 그대로 따릅니다 |

## 예제

```python
from connectonion import bash

# Basic commands
bash("git status", "Check git status")
bash("python --version", "Check Python version")

# Working directory
bash("npm install", "Install packages", cwd="/path/to/project")
bash("pytest -v", "Run tests", cwd="./my-module")

# Longer timeout
bash("co ai 'complete the browser workflow'", "Run sub-agent", timeout=7200)

# Direct call — returns output string
result = bash("git log --oneline -5", "Recent commits")
print(result)
```

## FileTools와 함께 쓰기

자주 쓰는 조합입니다. 읽기와 편집은 FileTools로, 실행은 bash로 합니다.

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### 참고 사항

- 토큰 초과를 막기 위해 출력은 10,000자에서 잘립니다
- stdout과 stderr는 반환되는 문자열에 합쳐집니다
- 0이 아닌 종료 코드는 출력에 포함됩니다(`Exit code: 1`)
- 시간이 초과되면 `subprocess.TimeoutExpired`가 발생하며, 에이전트 실행에서는 오류로 기록됩니다
- Unix/Mac 전용입니다. 여러 플랫폼에서 쓰려면 [Shell](/useful-tools/shell)을 쓰세요
