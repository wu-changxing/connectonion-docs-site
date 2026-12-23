---
title: "Python 에이전트에서 셸 명령 실행하기 | ConnectOnion"
description: "Shell로 작업 디렉터리와 원하는 시간 제한을 지정해 명령을 실행하세요. 시간이 초과되면 subprocess.TimeoutExpired가 발생합니다."
heading: "Shell"
lead: "셸 명령을 실행하는 도구입니다."
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

방법 2: 복사해서 수정하기

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## 설치

```python
from connectonion import Shell

shell = Shell()
```

원하는 대로 수정하고 싶으신가요? [`co copy shell`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## API

### run(command)

셸 명령을 실행하고 출력을 반환합니다.

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

오래 걸리는 작업에는 `timeout=<seconds>`를 넘기세요. 숨은 10분 제한 없이 지정한 값을 그대로 따르며, 시간이 초과되면 `subprocess.TimeoutExpired`가 발생합니다.

### run_in_dir(command, directory)

특정 디렉터리에서 명령을 실행합니다.

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## 에이전트에서 사용하기

```python
from connectonion import Agent, Shell

shell = Shell()
agent = Agent("coder", tools=[shell])

agent.input("list all python files in current directory")
# Agent runs: shell.run("ls *.py")

agent.input("run the tests")
# Agent runs: shell.run("pytest")

agent.input("install requests package")
# Agent runs: shell.run("pip install requests")
```

## 자주 쓰는 사례

```python
# Git operations
shell.run("git status")
shell.run("git add .")
shell.run("git commit -m 'update'")

# Package management
shell.run("pip install requests")
shell.run("npm install express")

# Build and test
shell.run("pytest")
shell.run("npm run build")

# System info
shell.run("pwd")
shell.run("whoami")
shell.run("df -h")
```

## 원하는 대로 수정하기

Shell의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy shell
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
