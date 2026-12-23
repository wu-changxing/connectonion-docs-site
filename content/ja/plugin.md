---
title: "プラグインの使い方と作り方 | ConnectOnion"
description: "ConnectOnion のプラグインは、エージェントの動作を拡張するイベントハンドラーのリストです。組み込みのものを使うことも、自作することもできます。plugins=[skills, tool_approval] で追加し、12 種類のライフサイクルフックで動きます。"
heading: "プラグイン"
lead: "プラグインは、使い回せるイベントハンドラーです。機能をまとめておき、複数のエージェントで使えます。"
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## プラグインとは？

プラグインは、イベントハンドラーのリストです。

```python
from connectonion import after_user_input, after_tools

# Define handlers
def plan(agent):
    print("Planning...")

def reflect(agent):
    print("Reflecting...")

# Plugin = list of event handlers
re_act = [after_user_input(plan), after_tools(reflect)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[re_act])
```

## プラグインと on_events の比較

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## 組み込みプラグイン

| プラグイン | 目的 | ドキュメント |
| --- | --- | --- |
| re_act | 計画と振り返り（ReAct パターン） | [ドキュメント](/useful-plugins/re-act) |
| auto_compact | 90% に達したらコンテキストを自動で圧縮し、トークンの上限に達するのを防ぐ | [ドキュメント](/useful-plugins/auto-compact) |
| subagents | task() ツールを通じて AGENT.md ファイルからサブエージェントを読み込む | [ドキュメント](/useful-plugins/subagents) |
| ulw | Ultra Light Work：Web UI から使う自律モード | [ドキュメント](/useful-plugins/ulw) |
| ui_stream | 完了イベントを WebSocket で UI にストリーミングする | [ドキュメント](/useful-plugins/ui-stream) |
| tool_approval | ツールを呼び出すたびに、事前にユーザーの承認を求める | [ドキュメント](/useful-plugins/tool-approval) |
| shell_approval | シェルコマンドを実行前に承認する | [ドキュメント](/useful-plugins/shell-approval) |
| prefer_write_tool | bash ではなく FileTools.write() を使うようエージェントに促す | [ドキュメント](/useful-plugins/prefer-write-tool) |
| system_reminder | LLM のコンテキストにシステムリマインダーを差し込む | [ドキュメント](/useful-plugins/system-reminder) |
| image_result_formatter | 画像をビジョンモデル向けに整形する | [ドキュメント](/useful-plugins/image-result-formatter) |
| eval | デバッグのためのタスク評価 | [ドキュメント](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## 独自のプラグインを書く

ツールの実行を毎回ログに残す、簡単な例です。

```python
from connectonion import Agent, after_each_tool

def log_tool(agent):
    trace = agent.current_session['trace'][-1]
    print(f"✓ {trace['tool_name']} completed")

# Plugin = list of handlers
logger = [after_each_tool(log_tool)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[logger])
```

もっと複雑なプラグインを作るときは、[イベント](/on_events)で利用できるフックを確認してください。

## プラグインを使い回す

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## 次のステップ

### イベント

利用できるイベントフック

### llm_do

ハンドラーの中で LLM を使う

### 例

そのほかの例
