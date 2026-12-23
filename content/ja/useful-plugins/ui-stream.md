---
title: "ui_stream：結果を WebSocket で UI に配信 | ConnectOnion"
description: "エージェントの完了時の概要を、WebSocket の UI クライアントにストリーミングします。host() と組み合わせて、Web チャット画面をリアルタイムに更新できます。"
heading: "ui_stream"
lead: "エージェントの完了時の概要を、WebSocket の UI クライアントにストリーミングします。host() と組み合わせて、Web チャット画面をリアルタイムに更新できます。"
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

エージェントがターンを終えると、使ったツール、LLM の呼び出し、イテレーションの合計を含む完了イベントを、WebSocket クライアントに送ります。

## クイックスタート

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## 完了イベントの内容

ターンが終わるたびに、WebSocket クライアントに送られます。

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## そのほかのストリーミングイベント

個々のイベントは、それぞれの発生元から直接送られます。`ui_stream` が加えるのは、最後の概要だけです。

| イベントの種類 | 発生元 | タイミング |
| --- | --- | --- |
| thinking | agent.py | LLM を呼び出すたびに、その前 |
| tool_result | tool_executor.py | ツールを呼び出すたびに、その後 |
| assistant | agent.py | エージェントが応答したとき |
| complete | ui_stream プラグイン | ターンが終わったとき |

エージェントが WebSocket 接続なしで手元で動いているときは、何もしません（`if not agent.io: return`）。

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `on_complete` | stream_complete | 完了時の概要を WebSocket に送る |
