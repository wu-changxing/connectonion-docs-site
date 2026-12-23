---
title: "ui_stream：把智能体结果推送到网页界面 | ConnectOnion"
description: "把智能体的完成摘要通过 WebSocket 推送到界面客户端。配合 host() 使用，让网页聊天界面实时更新。"
heading: "ui_stream"
lead: "把智能体的完成摘要通过 WebSocket 推送到界面客户端。配合 host() 使用，让网页聊天界面实时更新。"
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

智能体完成一轮时，向 WebSocket 客户端发送完成事件：用过的工具、LLM 调用次数、总迭代次数。

## 快速开始

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## 完成事件的内容

每一轮完成时发给 WebSocket 客户端：

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## 其他流式事件

各个事件直接从它们的来源发出，`ui_stream` 只增加最后的摘要：

| 事件类型 | 由谁发出 | 什么时候 |
| --- | --- | --- |
| thinking | agent.py | 每次调用 LLM 前 |
| tool_result | tool_executor.py | 每次调用工具后 |
| assistant | agent.py | 智能体回复时 |
| complete | ui_stream plugin | 一轮结束时 |

智能体在本地运行、没有 WebSocket 连接时，什么都不做（`if not agent.io: return`）。

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `on_complete` | stream_complete | 把完成摘要发送到 WebSocket |
