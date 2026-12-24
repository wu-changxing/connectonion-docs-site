---
title: "DiffWriter：差分を見て承認するファイル書き込み | ConnectOnion"
description: "DiffWriter を使うと、ファイルの変更案を表示し、書き込む前に承認を求められます。co copy diff_writer でローカルにコピーすることもできます。"
heading: "DiffWriter"
lead: "差分を表示し、人の承認を得てからファイルに書き込みます。"
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## インストール

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

カスタマイズしたいときは、[`co copy diff_writer`](/cli) を実行すると、編集できるコピーが手に入ります。

## API

### write(agent, path, content)

差分を表示し、ユーザーの承認を得てからファイルに内容を書き込みます。エージェントのツールとして使う場合、`agent` は自動で渡されます。LLM にこの引数が見えることはありません。

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

書き込まずに差分を表示します（プレビューモード）。

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

ファイルの内容を読みます。

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## 承認の選択肢

`mode="normal"` でファイルの変更が提案されると、DiffWriter は差分のプレビューと承認の質問を `agent.io`（WebSocket のチャンネル）で送ります。ターミナルのプロンプトは組み込まれていません。フロントエンドは、次の 3 つの選択肢を好きな UI で表示できます。

| 選択肢 | 効果 |
| --- | --- |
| "Yes, apply this change" | この変更を適用し、次の変更ではまた確認する |
| "Yes to all (auto-approve)" | この変更を適用し、セッションが終わるまで `auto` モードに切り替える |
| "No, reject and give feedback" | 拒否し、エージェントがやり直せるようフィードバックを伝える |

`io` チャンネルが接続されていない場合（ホストされたセッションや Web セッションの外で動かすときなど）、書き込みは確認なしで自動承認されます。

## モード

### mode

Claude Code の Shift+Tab での切り替えと同じような、3 つの権限モードです。

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## エージェントと組み合わせる

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## フィードバックの流れ

ユーザーが変更を拒否すると：

1. ユーザーに質問が表示されます："What should the agent do instead for hello.py?"
2. ユーザーがフィードバックを入力します。例："use snake_case for function names"
3. エージェントが受け取る内容：`"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. エージェントはフィードバックをもとにやり直せます

## よくある使い方

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## カスタマイズ

DiffWriter の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy diff_writer
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
