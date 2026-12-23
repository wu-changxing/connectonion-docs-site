---
title: "Agent クラス API リファレンス：Python AI エージェント | ConnectOnion"
description: "ConnectOnion の Agent クラスの API リファレンスです。普通の Python 関数をツールとして渡し、プロンプト、モデル、プラグイン、12 種類のイベントフックを設定して、agent.input() でタスクを実行します。"
heading: "エージェント"
lead: "ConnectOnion の中心です。ツールを渡せば、あとはエージェントが考えて進めます。"
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## クイックスタート（60 秒）

```python
from connectonion import Agent

# Define what your agent can do
def calculate(expression: str) -> str:
    """Do math calculations."""
    return str(eval(expression))

# Create agent
agent = Agent("math_bot", tools=[calculate])

# Use it
result = agent.input("What is 42 * 17?")
```

```text
To calculate 42 * 17, I'll use the calculator tool.
The result is 714.
```

これだけです。5 行で最初の AI エージェントができました。

## Agent でできること：API の全体像

簡単な例の次は、Agent でできることをすべて見ていきましょう。

### エージェントを作る

```python
Agent(
    name="my_bot",                        # Required: agent identifier
    tools=[func1, func2],                 # Optional: functions agent can call
    system_prompt="You are helpful",      # Optional: personality/behavior
    model="co/gemini-3.7-flash",          # Optional: LLM model (default: co/gemini-3.7-flash)
    max_iterations=100,                   # Optional: max tool calls per turn (default: 100)
    api_key="sk-...",                     # Optional: override env var
    llm=custom_llm,                       # Optional: custom LLM instance
    on_events=[after_llm(handler)],       # Optional: event hooks for this agent
    plugins=[re_act, logger],             # Optional: reusable event handler bundles
    quiet=False,                          # Optional: suppress console output
    log=True                              # Optional: logging config (bool or file path)
)
```

### エージェントを使う

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### ツールを管理する

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### 会話と状態

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### 参照できる属性

```python
agent.name                # str: Agent identifier
agent.tools               # ToolRegistry: All tools
agent.tools.names()       # list[str]: Tool names
agent.tools.get("name")   # Tool: Get by name
agent.system_prompt       # str: Personality
agent.current_session     # dict | None: Runtime state

# Token & cost tracking (after agent.input())
agent.context_percent     # float: Context window used (0-100)
agent.total_cost          # float: Total USD cost this session
agent.last_usage          # TokenUsage | None: Last call accounting

# Managed co/ models preserve the exact server-settled breakdown
agent.last_usage.input_tokens_uncached
agent.last_usage.cache_read_input_tokens
agent.last_usage.cache_write_input_tokens
agent.last_usage.cache_metadata_status
agent.last_usage.cost     # Final server cost, not a browser estimate
```

API はこれで全部です。

ここからは機能を一つずつ詳しく見ていきます。気になるセクションから読んでかまいません。

## max_iterations

**要点：** デフォルトは 100 回です（ほとんどのタスクはこれで足ります）。エージェントごと、タスクごとに自由に変えられます。

### イテレーションとは？

イテレーションは「試行」のようなものです。エージェントがタスクを終えるまでに、ツールを何回使えるかを表します。

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### 基本（9 割はこれで十分）

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### もっと回数が必要なとき

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### 1 つのタスクだけ変更する

```python
# Override max_iterations for a specific task
agent = Agent("assistant", tools=[search])  # Default: 100

# Most tasks use default
result = agent.input("Simple question")

# But this one needs more
result = agent.input(
    "Complex multi-step task",
    max_iterations=30  # Override just for this task
)
```

### max_iterations を調整する目安

**増やすとき：**

- エージェントが、手順の多い複雑なワークフローを実行する
- 調査や分析など、ツールを何度も呼び出すタスクである
- ログに "reached max iterations" と出る

**減らすとき：**

- エージェントが無駄にループする（同じツールを繰り返し呼び出す）
- デバッグのために早く失敗させたい
- すぐ終わるはずの簡単なタスクである

### ベストプラクティス

- **まずデフォルト（10）で始める**：ほとんどの用途はこれで足ります
- **ログを確認する**：タスクが実際に何回使っているかを見ます
- **エージェントごとに設定する**：専門のエージェントに合わせます（researcher=25、calculator=5）
- **タスクごとに上書きする**：特定のタスクで必要な回数の増減がわかっているときに使います

## 詳しいドキュメント

このページは Agent クラスの概要です。次の内容を含む詳しいドキュメントもあります。

- エージェントの作成
- ツールの管理
- 複数ターンの会話
- イテレーションの制御
- よくあるパターン
- テストの進め方

上の "Copy" ボタンを押すと、詳細、例、パターンをすべて含む Markdown 版のドキュメントを取得できます。

## エージェントの機能

Agent クラスでできることを詳しく説明します。

### システムプロンプト

エージェントに性格と振る舞いを与えます

### ツール

エージェントが呼び出せる関数を作ります

### モデル

GPT-4o、Gemini、Claude、マネージドの co/ モデル

### LLM 関数

エージェントのループなしで LLM を直接呼び出します

### イベントシステム

エージェントのライフサイクルに処理を差し込むフックです。LLM やツールの前後、エラー時に使えます

### プラグインシステム

エージェントで使い回せるイベントハンドラーのまとまりです

## 実際の例

ConnectOnion で作られたオープンソースのエージェントです。

### browser-agent

状態を保つ Web 自動化。Playwright でページ移動、スクリーンショット、スクレイピングができます

github.com/openonion ↗

### oo-chat

AI エージェント向けのオープンソースのチャット UI。React 製で、セルフホストできます

github.com/openonion ↗

## 設計思想

「簡単なことは簡単なままに、複雑なことも可能に」

### 簡単なケース

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### 複雑なケース

```
trust_agent = Agent("verifier", ...)

agent = Agent(
    name="production",
    llm=custom_llm,
    tools=[deploy, rollback],
    system_prompt=Path("ops.md"),
    max_iterations=30,
    log="/var/log/production.log"
)

# Trust is configured when hosting, not on the Agent itself
host(lambda: agent, trust=trust_agent)
```

どちらも正しい使い方です。まずシンプルに始め、必要になったときだけ複雑にしてください。

ConnectOnion：AI エージェント = プロンプト + 関数

フレームワークはこれだけです。さあ、役に立つものを作りましょう。
