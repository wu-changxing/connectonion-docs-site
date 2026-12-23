---
title: "prefer_write_tool 플러그인 | ConnectOnion"
description: "bash로 파일을 만드는 것은 차단하고, 파일을 읽을 때는 부드럽게 알려 줍니다. ConnectOnion에서 prefer_write_tool을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "prefer_write_tool"
lead: "bash로 파일을 만드는 것은 차단하고, 파일을 읽을 때는 부드럽게 알려 줍니다"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## 문제

AI 모델은 파일 작업에 bash 명령을 자주 씁니다.

### 파일 만들기

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### 파일 읽기

```bash
cat config.json
head -n 10 README.md
```

bash로 파일을 만들면 도구 UI, diff, 승인 절차를 건너뛰고 이스케이프 문제도 생깁니다. bash로 파일을 읽는 것은 동작하지만 `read_file`이 제공하는 줄 번호, 서식, 제어 기능을 쓸 수 없습니다.

## 해결책

이 플러그인은 두 가지 전략을 씁니다.

### 파일 만들기

**강제 차단**: ValueError를 발생시키며, 에이전트는 Write나 Edit 도구를 써야 합니다

### 파일 읽기

**부드러운 알림**: 명령은 실행되고, read_file을 권하는 시스템 알림이 뒤에 붙습니다

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## 감지하는 패턴

### 파일 만들기(강제 차단)

- `cat <<EOF > file.py` - heredoc 리디렉션
- `echo "..." > file.py` - 출력 리디렉션
- `printf "..." > file.py` - printf 리디렉션
- `cmd > ./file` - 경로로 출력 리디렉션
- `cmd >> ./file` - 경로에 덧붙이는 리디렉션
- `tee file.py` - tee 명령

### 파일 읽기(부드러운 알림)

- `cat file.txt` - 단독 cat(파이프 없음)
- `head file.txt` - 앞부분 읽기
- `tail file.log` - 뒷부분 읽기
- `less file.txt` - 파일을 페이지 단위로 보기
- `more file.txt` - 파일을 페이지 단위로 보기

참고: `cat file | grep pattern`(파이프를 쓴 cat)은 감지하지 않습니다. 파이프는 정상적인 bash 사용법입니다.

## 실제로 일어나는 일

### 파일을 만들 때(차단)

```
Bash file creation blocked.

<system-reminder>
You tried to create a file using bash. This is blocked.

Use the Write tool instead:
  Write(file_path="/path/to/file.py", content="...")

For editing existing files:
  Edit(file_path="/path/to/file.py", old_string="...", new_string="...")
</system-reminder>
```

### 파일을 읽을 때(부드러운 알림)

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### 결과

파일 만들기는 실행되기 전에 멈춥니다. 파일 읽기는 정상적으로 실행되며 `read_file`을 쓰도록 가볍게 권합니다.

## 동작 방식

이 플러그인은 이벤트 핸들러 두 개를 내보냅니다.

`block_bash_file_creation` (`before_each_tool`): 파일을 만드는 패턴을 감지해 ValueError를 발생시킵니다. 파일 읽기라면 세션 플래그를 설정합니다.

`remind_read_file` (`after_each_tool`): 플래그가 설정되어 있으면 도구 결과 메시지에 시스템 알림을 덧붙입니다.

## tool_approval과 함께 쓰기

두 플러그인을 함께 쓸 수 있습니다.

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### 순서가 중요합니다

`tool_approval`이 승인을 요청하기 전에 파일 만들기를 차단하려면 `prefer_write_tool`이 먼저 와야 합니다.

## 함께 보기

### tool_approval

위험한 도구를 위한 웹 기반 승인

### 권한 시스템

권한 시스템 전체 개요
