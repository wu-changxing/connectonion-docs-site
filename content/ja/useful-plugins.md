---
title: "組み込みプラグイン一覧 | ConnectOnion"
description: "ConnectOnion の組み込みプラグイン一覧です。skills（スラッシュコマンド）、tool_approval（Web UI）、re_act（ReAct 推論）、eval、subagents、auto_compact などを、plugins=[...] でどのエージェントにも追加できます。"
heading: "組み込みプラグイン"
lead: "connectonion.useful_plugins に用意されているプラグインです。"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## プラグインとは？

プラグインは、使い回せるイベントハンドラーのリストです。`plugins=[...]` を使えば、用意された機能をどのエージェントにも追加できます。

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

独自のプラグインの作り方は、[プラグインシステムのドキュメント](/plugin)をご覧ください。

### ReAct パターン

`re_act`

動く前にユーザーの依頼を受け止め、ツール呼び出しのまとまりごとに、わかったことを振り返ります

エージェントに、動く前に段階を踏んで考えさせたいときに使います。手順の多いタスクの精度が上がります。

- 設定不要
- after_user_input（依頼の受け止め）
- after_tools（振り返り）

### タスクの評価

`eval`

タスクの実行前に期待される結果を作り、エージェントが本当に達成したかを LLM が判定します

エージェントがタスクを正しく終えたかを、自動で合否判定したいときに使います。

- 設定不要
- after_user_input（generate_expected）
- on_complete（evaluate_completion）

### 画像結果のフォーマッター

`image_result_formatter`

ツールの結果に含まれる base64 画像を、ビジョンモデル（GPT-4o など）向けに自動で整形します

ツールが返したスクリーンショットや画像を、ビジョンモデルに実際に見せたいときに使います。

設定不要 after_tools

### Gmail プラグイン

`gmail_plugin`

Gmail 連携のワークフロー向けに設定済みのイベントハンドラーです

メールアシスタントを作るときに使います。閲覧、返信、ラベル付けの流れにそのまま対応します。

- Gmail の認証が必要
- before_each_tool（承認）
- after_each_tool（CRM の同期）

### カレンダープラグイン

`calendar_plugin`

カレンダー管理のワークフロー向けに設定済みのイベントハンドラーです

日程調整のアシスタントを作るときに使います。予定の作成と空き時間の確認に対応します。

Google の認証が必要 before_each_tool

### シェルの承認

`shell_approval`

安全のため、シェルコマンドの実行前にユーザーの確認を求めます

エージェントが本番環境でシェルコマンドを実行するなら欠かせません。誤って破壊的な操作をするのを防ぎます。

設定不要 before_each_tool

### イベントの監視

`watch_events`

取得した外部イベントを、実行中のエージェントにイテレーションの区切りで追加します

動いているエージェントに、次にモデルが判断する前に新しいイベントのデータを見せたいときに使います。

- イベントソースが必要
- before_iteration
- after_iteration

### システムリマインダー

`system_reminder`

ツールの結果に状況に応じた助言を差し込み、エージェントの振る舞いを促します

エージェントが同じ間違いを繰り返すときに使います。ツール呼び出しのたびに、修正を促すリマインダーを差し込みます。

設定不要 after_each_tool

## プラグインを組み合わせる

プラグインを組み合わせると、エージェントに強力な振る舞いを持たせられます。

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## プラグインをカスタマイズする

組み込みプラグインを変更したいときは、プロジェクトにコピーします。

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

そのうえで、ローカルのコピーからインポートしてカスタマイズします。

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

詳しくは [co copy](/cli) をご覧ください。

## 自分のプラグインを作る

イベントシステムを使って独自のプラグインを作る方法を学べます

[プラグインシステムのドキュメント](/plugin)
