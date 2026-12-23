---
title: "Shell：Python エージェントでシェルコマンドを実行 | ConnectOnion"
description: "Shell を使うと、作業ディレクトリとタイムアウトを指定してコマンドを実行できます。時間切れになると subprocess.TimeoutExpired が発生します。"
heading: "Shell"
lead: "シェルコマンドを実行するツールです。"
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

方法 2：コピーしてカスタマイズする

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## インストール

```python
from connectonion import Shell

shell = Shell()
```

カスタマイズしたいときは、[`co copy shell`](/cli) を実行すると、編集できるコピーが手に入ります。

## API

### run(command)

シェルコマンドを実行し、出力を返します。

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

時間のかかる処理には `timeout=<seconds>` を渡します。隠れた 10 分の上限はなく、指定した値がそのまま使われます。時間切れになると `subprocess.TimeoutExpired` が発生します。

### run_in_dir(command, directory)

指定したディレクトリでコマンドを実行します。

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## エージェントと組み合わせる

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

## よくある使い方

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

## カスタマイズ

Shell の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy shell
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
