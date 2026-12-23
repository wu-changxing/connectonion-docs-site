---
title: "auto_compact 插件：自动压缩上下文 | ConnectOnion"
description: "对话太长时自动压缩上下文，防止 token 溢出，也不会打断智能体。"
heading: "auto_compact"
lead: "对话太长时自动压缩上下文，防止 token 溢出，也不会打断智能体。"
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

上下文用到 90% 时，旧消息会被总结并替换，智能体继续工作，不会触及 token 上限。

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## 工作原理

- **每次调用 LLM 后检查**：每次响应之后检查 `context_percent`。至少有 8 条消息才会启动。
- **总结旧消息**：调用 `co/gemini-3.7-flash`，为较早的对话生成简短总结（最多 800 个单词）。
- **用总结替换**：保留系统提示词 + 总结消息 + 最后 5 条消息，其余丢弃。会话照常继续。

| 阈值 | 最少消息数 | 保留的消息 | 总结模型 |
| --- | --- | --- | --- |
| 90% | 8 | 系统提示词 + 总结 + 最后 5 条 | co/gemini-3.7-flash |

## 什么时候用

- **分析长文件**：读很多大文件的智能体，很快会占满上下文
- **批量操作**：在循环里处理几十个条目
- **co ai 会话**：`co ai` 默认已经包含
- **研究智能体**：长时间浏览和总结内容的会话

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `after_llm` | check_and_compact | 检查用量，>= 90% 时压缩 |
