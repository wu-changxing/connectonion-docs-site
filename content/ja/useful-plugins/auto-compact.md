---
title: "auto_compact：コンテキスト自動圧縮プラグイン | ConnectOnion"
description: "会話が長くなりすぎるとコンテキストを自動で圧縮し、エージェントを止めずにトークンの超過を防ぎます。"
heading: "auto_compact"
lead: "会話が長くなりすぎるとコンテキストを自動で圧縮し、エージェントを止めずにトークンの超過を防ぎます。"
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

コンテキストが 90% に達すると、古いメッセージを要約して置き換えます。エージェントは、トークンの上限に達することなく作業を続けられます。

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## 仕組み

- **LLM の呼び出しのたびに監視する**：応答のたびに `context_percent` を確認します。メッセージが 8 件以上になるまでは働きません。
- **古いメッセージを要約する**：`co/gemini-3.7-flash` を呼び出し、以前のターンの短い要約（最大 800 語）を作ります。
- **要約で置き換える**：システムプロンプト、要約のメッセージ、直近の 5 件のメッセージを残し、それ以外は破棄します。セッションはそのまま続きます。

| しきい値 | 最小メッセージ数 | 残すメッセージ | 要約に使うモデル |
| --- | --- | --- | --- |
| 90% | 8 | system + 要約 + 直近 5 件 | co/gemini-3.7-flash |

## 使いどころ

- **長いファイルの分析**：大きなファイルをたくさん読むエージェントは、コンテキストがすぐに埋まります
- **一括処理**：何十件もの項目をループで処理するとき
- **co ai のセッション**：`co ai` には最初から含まれています
- **調査エージェント**：コンテンツの閲覧と要約を続ける長いセッション

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `after_llm` | check_and_compact | 使用量を確認し、90% 以上なら圧縮する |
