---
title: "watch_events：実行中のエージェントにイベントを渡す | ConnectOnion"
description: "コピーして使えるエージェント用プラグインです。エージェントの実行中、次にモデルが判断する前に、取得した外部イベントを差し込みます。"
heading: "watch_events"
lead: "実行中のエージェントに、次のイテレーションの区切りで新しいイベントのデータを渡します。"
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## エージェントで使う

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

`co copy watch_events` で実装をコピーすると、エージェントが実行中に観測した内容をどう受け取り、どう整形するかを編集できます。

## ライフサイクル

このプラグインは `before_iteration` で確認します。最後のモデル呼び出しの間にイベントが届いた場合は、`after_iteration` がイテレーションをもう 1 回要求します。動くのは `Agent.input()` の実行中だけです。

イベントソースを監視し、待機中のエージェントを起こすには、セッションが所有するランナーが必要です。その実行環境については [issue #1788](https://github.com/openonion/connectonion/issues/1788) で管理しています。このプラグインが扱うのは、実行中のターンのイベントだけです。
