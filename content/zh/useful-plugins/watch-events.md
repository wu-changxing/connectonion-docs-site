---
title: "watch_events：迭代间接收外部事件 | ConnectOnion"
description: "一个可以复制的 Agent 插件：智能体运行时，在下一次模型决策之前，把认领到的外部事件插入进来。"
heading: "watch_events"
lead: "在下一个迭代边界，把最新的事件数据交给正在运行的 Agent。"
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## 在 Agent 里使用

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

用 `co copy watch_events` 复制实现代码，就能修改你的 Agent 在运行中怎样接收和格式化观察到的内容。

## 生命周期

插件在 `before_iteration` 检查事件。如果事件在最后一次模型调用期间到达，`after_iteration` 会请求再迭代一次。它只在 `Agent.input()` 运行期间起作用。

要监听来源并唤醒空闲的 Agent，必须有一个由会话管理的运行器。这个运行时的进展记录在 [issue #1788](https://github.com/openonion/connectonion/issues/1788)。这个插件只处理正在进行的轮次里的事件。
