---
title: "让 Python 智能体运行 Bash 命令 | ConnectOnion"
description: "把 bash 作为 Agent 的工具传入，执行 Unix 或 macOS 命令，以字符串返回 stdout 和 stderr。"
heading: "bash"
lead: "在智能体里执行 bash 命令，以字符串返回 stdout + stderr。仅支持 Unix/Mac。"
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

让智能体使用 shell 的最简单方法：`from connectonion import bash`，然后把它作为工具传入。

## 快速开始

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## API 参考

```python
bash(command, description="", cwd=".", timeout=120)
```

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| command | str | 必填 | 要运行的 Bash 命令 |
| description | str | "" | 这条命令做什么（会显示给用户）。可选：LLM 应该填写，但直接调用时（脚本、`remote.call`、`co call`）可以省略 |
| cwd | str | "." | 工作目录 |
| timeout | int | 120 | 超时秒数；会采用调用方传入的值 |

## 示例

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

## 搭配 FileTools

常见的组合：用 FileTools 读取/编辑，用 bash 运行：

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### 说明

- 输出超过 10,000 个字符会被截断，防止 token 溢出
- 返回的字符串里，stdout 和 stderr 合并在一起
- 非零退出码会写在输出里（`Exit code: 1`）
- 超时会抛出 `subprocess.TimeoutExpired`，智能体执行时会记录为错误
- 仅支持 Unix/Mac；需要跨平台请用 [Shell](/useful-tools/shell)
