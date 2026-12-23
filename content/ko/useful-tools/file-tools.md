---
title: "FileTools: Python AI 에이전트 파일 작업 | ConnectOnion"
description: "편집 전 읽기 추적, 스냅샷, 권한 제어로 프로젝트 파일을 읽고 편집하세요. 읽기 전용으로 쓰려면 FileTools(permission=\"read\")를 사용합니다."
heading: "FileTools"
lead: "편집 전 읽기 추적과 권한 제어를 갖춘 Claude Code 방식의 파일 작업 도구입니다."
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## 주요 기능

### 1. 편집 전 읽기 검증

FileTools는 어떤 파일을 읽었는지 추적하고, 먼저 읽지 않은 파일의 편집을 막습니다.

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. 오래된 읽기 감지(MD5 스냅샷)

읽은 뒤 편집하기 전에 파일이 외부에서 바뀌었는지 감지합니다.

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write()는 새 파일 전용

write()는 기존 파일을 덮어쓰지 않도록 막습니다.

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. 권한 모드

```python
# Write mode (default) - full access
ft = FileTools(permission="write")
ft.read_file("app.py")    # ✓
ft.edit("app.py", ...)    # ✓
ft.write("new.py", ...)   # ✓

# Read-only mode
ft = FileTools(permission="read")
ft.read_file("app.py")    # ✓
ft.glob("**/*.py")        # ✓
ft.grep("pattern")        # ✓
ft.edit("app.py", ...)    # ✗ Permission denied
ft.write("new.py", ...)   # ✗ Permission denied
```

## API 레퍼런스

### read_file(path, offset=None, limit=None)

줄 번호와 함께 파일을 읽습니다. MD5 스냅샷을 자동으로 추적합니다.

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

파일에서 문자열을 바꿉니다. 편집 전에 읽었는지 검증하고 오래된 읽기를 감지합니다.

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

여러 편집을 원자적으로 적용합니다. 모두 성공하거나 하나도 적용되지 않습니다.

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

새 파일만 만듭니다. 파일이 이미 있으면 오류를 반환합니다.

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

glob 패턴으로 파일을 찾습니다. 결과는 최대 100개입니다.

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

정규식으로 파일 내용을 검색합니다. 여러 출력 모드를 지원합니다.

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## 사용 예제

### 안전장치를 갖춘 파일 편집 에이전트

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

agent = Agent(
    "code-reviewer",
    model="co/gemini-3.7-flash",
    tools=[FileTools()],
    instructions="Review and fix code. Always read files before editing."
)

agent.input("Fix typos in README.md")
```

### 읽기 전용 문서 에이전트

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### 코드 생성 에이전트

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## 하위 호환성

FileTools로 감싸지 않은 개별 함수도 계속 쓸 수 있습니다.

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## 구현 세부 사항

### 스냅샷 추적(MD5)

- `read_file()`을 호출할 때 해시를 계산합니다
- `edit()`와 `multi_edit()` 전에 검증합니다
- 편집에 성공하면 갱신합니다
- 타임스탬프보다 믿을 수 있습니다

### write()가 새 파일만 허용하는 이유

**이전 동작(제거됨):** DiffWriter를 사용해 diff를 보여 주고 승인을 요청했습니다

**문제:** 지나치게 복잡하고 agent.io가 필요했으며, 새 파일에는 맞지 않았습니다

**새 동작:** 만들기만 하는 간단한 함수입니다

- 새 파일 → 보여 줄 diff가 없으므로 그냥 만듭니다
- 기존 파일 → 오류를 내서 에이전트가 검증을 거치는 `edit()`를 쓰게 합니다

## 함께 보기

- [DiffWriter](/useful-tools/diff-writer): 시각적 diff를 보여 주는 다른 파일 편집 도구(레거시)
- Shell: 셸 명령 실행
