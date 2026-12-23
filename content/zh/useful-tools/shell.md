---
title: "用 Python 智能体执行 Shell 命令 | ConnectOnion"
description: "用 Shell 运行命令，可以指定工作目录和超时时间；超时会抛出 subprocess.TimeoutExpired。"
heading: "Shell"
lead: "执行 shell 命令的工具。"
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## 用法

方式一：直接导入

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

方式二：复制后自行修改

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## 安装

```python
from connectonion import Shell

shell = Shell()
```

想自己修改？运行 [`co copy shell`](/cli)，得到一份可以编辑的副本。

## API

### run(command)

执行一条 shell 命令，返回输出。

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

耗时较长的任务可以传 `timeout=<seconds>`。这个值会如实采用，没有隐藏的十分钟上限；超时会抛出 `subprocess.TimeoutExpired`。

### run_in_dir(command, directory)

在指定目录里执行命令。

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## 配合智能体使用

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

## 常见用途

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

## 自行修改

想改变 Shell 的行为？把源代码复制到你的项目里：

```bash
co copy shell
```

然后从本地副本导入：

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
