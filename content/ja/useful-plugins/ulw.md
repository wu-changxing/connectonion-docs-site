---
title: "ulw：エージェントを自律的に動かし続ける | ConnectOnion"
description: "ulw を使うと、チェックポイントかターン数の上限に達するまで、エージェントがターンを続けて実行します。自律実行の動作は明示的に決まっています。"
heading: "ulw"
lead: "Ultra Light Work は自律モードです。エージェントは承認を求めずにターンを重ねて作業を続け、チェックポイントに達すると止まります。"
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

エージェントに「とにかくやって」と任せられます。承認の確認も中断もありません。完了するか、ターン数の上限に達するまで作業を続けます。

## 使い方

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

ULW モードは `skip_tool_approval` フラグを立てることで動きます。このフラグが、`tool_approval` プラグインにすべてのチェックを省略するよう伝えます。

## ULW モードを開始する

### Web UI から

`co ai` では、モードの切り替えで ULW モードを選びます。フロントエンドは次の内容を送ります。

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### プログラムから

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## ターンのチェックポイント

エージェントが `ulw_turns` に達すると一時停止し、フロントエンドは次の内容を受け取ります。

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

ユーザーは次のように応答できます。

`{ "action": "continue", "turns": 10 }`

さらに N ターン延長して続ける

`{ "action": "switch_mode", "mode": "safe" }`

セーフモードに戻る（承認の確認が再び有効になる）

## セッションの途中で目標を変える

作業中のエージェントの方向を変えるには、`prompt_update` メッセージを送ります。

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

この内容は、LLM を呼び出すたびに、その前にシステムプロンプトへ差し込まれます。エージェントは、以後のすべてのターンで更新後の目標を覚えています。

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | ターンが残っていれば次のターンを始める |
| `before_iteration` | poll_prompt_update | フロントエンドからの目標の更新を確認する |
| `before_llm` | inject_ulw_prompt | 現在の目標をシステムプロンプトに差し込む |
