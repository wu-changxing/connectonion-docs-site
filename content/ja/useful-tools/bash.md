---
title: "Python エージェントから bash コマンドを実行 | ConnectOnion"
description: "bash をエージェントのツールとして渡すと、Unix や macOS のコマンドを実行し、stdout と stderr を文字列で受け取れます。"
heading: "bash"
lead: "エージェントから bash コマンドを実行します。stdout + stderr を文字列で返します。Unix/Mac 専用です。"
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

エージェントにシェルを使わせる最も簡単な方法です。`from connectonion import bash` でインポートし、ツールとして渡します。

## クイックスタート

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## API リファレンス

```python
bash(command, description="", cwd=".", timeout=120)
```

| パラメーター | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| command | str | 必須 | 実行する bash コマンド |
| description | str | "" | コマンドの内容（ユーザーに表示される）。任意。LLM は書くべきだが、直接呼び出す側（スクリプト、`remote.call`、`co call`）は省略できる |
| cwd | str | "." | 作業ディレクトリ |
| timeout | int | 120 | タイムアウトまでの秒数。呼び出し側が指定した値がそのまま使われる |

## 例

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

## FileTools と組み合わせる

よくある組み合わせです。読み取りと編集には FileTools、実行には bash を使います。

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### 注意

- トークンの超過を防ぐため、出力は 10,000 文字で切り詰められます
- 返される文字列では、stdout と stderr が 1 つにまとまっています
- 終了コードが 0 以外の場合は、出力に含まれます（`Exit code: 1`）
- タイムアウトすると `subprocess.TimeoutExpired` が発生し、エージェントの実行ではエラーとして記録されます
- Unix/Mac 専用です。複数のプラットフォームで使うなら [Shell](/useful-tools/shell) を使ってください
