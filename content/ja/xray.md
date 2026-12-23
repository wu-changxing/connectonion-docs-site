---
title: "@xray で AI エージェントをデバッグする | ConnectOnion"
description: "ConnectOnion の @xray デコレーターは、デバッグのために実行時のコンテキストをツールに渡します。どのツールの中でも xray.agent、xray.task、xray.messages、xray.iteration を参照でき、xray.trace() でエージェントの実行を可視化できます。"
heading: "@xray でデバッグ"
lead: "AI エージェントが何を考えているのかを確かめられます。デコレーターを 1 つ付けるだけで、強力なデバッグ機能が使えます。"
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### @xray の仕組み

- 自分の関数
- @xray デコレーター
- エージェントのコンテキスト
- すべてが見える

## 例

### 基本的な使い方

@xray デコレーターを付けると、エージェントの頭の中をのぞけます。エージェントの名前、タスク、イテレーションの回数を参照できます。

```python
from connectonion import xray

@xray
def my_tool(text: str) -> str:
    """Process some text."""

    # Now you can see inside the agent's mind!
    print(xray.agent.name)    # "my_assistant"
    print(xray.task)          # "Process this document"
    print(xray.iteration)     # 1, 2, 3...

    return f"Processed: {text}"
```

```text
my_assistant
Process this document
1

Processed: sample data
```

### 実行トレース

xray.trace() を呼び出すと、エージェントの実行の流れ全体を確認できます。手順の多い処理を理解するのに最適です。

```python
@xray
def analyze_data(text: str) -> str:
    """Analyze data and show execution trace."""

    # Show what happened so far
    xray.trace()

    return "Analysis complete"
```

```text
Task: "Find Python tutorials and summarize them"

[1] • 89ms • search_database(query="Python tutorials")
    IN  → query: "Python tutorials"
    OUT ← "Found 5 results for Python tutorials"

[2] • 234ms • summarize_text(text="Found 5 results...", max_words=50)
    IN  → text: "Found 5 results..."
          max_words: 50
    OUT ← "5 Python tutorials found covering basics to advanced topics"

Total: 323ms • 2 steps • 1 iteration

Analysis complete
```

### IDE でのデバッグ

IDE でブレークポイントを設定し、xray のコンテキストを調べます。メッセージや以前のツール呼び出しを含む、エージェントの状態のすべてにアクセスできます。

```python
@xray
def analyze_sentiment(text: str) -> str:
    # Set breakpoint on next line
    sentiment = "positive"  # When stopped here in debugger:
                           # >>> xray
                           # <XrayContext active>
                           #   agent: 'my_bot'
                           #   task: 'How do people feel about Python?'

    return sentiment
```

```text
🔴 Breakpoint hit at line 3

>>> xray
<XrayContext active>
  agent: 'my_bot'
  task: 'How do people feel about Python?'

>>> xray.messages
[{'role': 'user', 'content': 'How do people feel about Python?'}, ...]

>>> xray.previous_tools
['search_web', 'analyze_results']

positive
```

## 参照できるもの

### xray コンテキストオブジェクト

- **xray.agent**：エージェントのインスタンス
- **xray.task**：ユーザーの依頼
- **xray.messages**：チャットの履歴

### xray.agent

このツールを呼び出している Agent のインスタンス

### xray.task

ユーザーの元の依頼

### xray.messages

会話の全履歴

### xray.iteration

何回目のツール呼び出しか（1〜10）

### xray.previous_tools

このツールより前に呼び出されたツール

### xray.trace()

実行トレースの可視化

## 実践的な使い方

### 状況を理解する

ツールがなぜ呼び出されたのか、そこに至る経緯を確認します

```python
@xray
def emergency_shutdown():
    print(f"Shutdown: {xray.task}")
    print(f"After: {xray.previous_tools}")

    if xray.iteration == 1:
        return "Try restarting first"

    return "System shutdown complete"
```

```text
Shutdown: Server is not responding, please help
After: ['check_server_status', 'restart_service']

System shutdown complete
```

### 状況に応じて動作を変える

実行時のコンテキストに応じて、ツールの動作を変えます

```python
@xray
def fetch_data(source: str) -> str:
    # Use cache on repeated calls
    if "fetch_data" in xray.previous_tools:
        return "Using cached data"

    # Fresh fetch on first call
    return f"Fresh data from {source}"
```

```text
# First call:
Fresh data from database

# Second call (same agent session):
Using cached data
```

### 複雑な流れをデバッグする

手順の多いエージェントの処理を、隅々まで見られるようにします

```python
@xray
def process_order(order_id: str) -> str:
    if xray.agent:
        print(f"Agent: {xray.agent.name}")
        print(f"Request: {xray.task}")
        print(f"Messages: {len(xray.messages)}")

    return f"Order {order_id} processed"
```

```text
Agent: sales_assistant
Request: Process order ABC123 for customer
Messages: 5

Order ABC123 processed
```

## 上級者向けのヒント

#### 開発時だけ使う

本番環境では、性能を最大限に引き出すために @xray を外します

#### IDE と組み合わせる

ブレークポイントを設定して、対話式にデバッグします

#### trace() を使う

実行後に xray.trace() を呼び出して、流れ全体を確認します

#### コンテキストを確認する

使う前に、xray.agent が存在することを必ず確認します

## プロのようにデバッグする準備はできましたか？
