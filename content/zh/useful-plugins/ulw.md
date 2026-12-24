---
title: "ulw 插件：智能体自主循环运行 | ConnectOnion"
description: "用 ulw 让智能体连续运行多轮，直到检查点或轮数上限，自主执行的行为清楚明确。"
heading: "ulw"
lead: "Ultra Light Work：自主模式。智能体一轮接一轮地工作，不弹出审批提示，直到到达检查点。"
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

告诉智能体“放手去做”：没有审批提示，没有打断。智能体会一直工作，直到完成或达到轮数上限。

## 用法

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

ULW 模式的原理是设置 `skip_tool_approval` 标记，让 `tool_approval` 插件跳过所有检查。

## 启用 ULW 模式

### 在网页界面里

在 `co ai` 里，用模式选择器切换到 ULW 模式。前端会发送：

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### 在代码里

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## 轮次检查点

智能体达到 `ulw_turns` 时会暂停，前端会收到：

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

用户可以这样回应：

`{ "action": "continue", "turns": 10 }`

再延长 N 轮，继续运行

`{ "action": "switch_mode", "mode": "safe" }`

回到 safe 模式（重新出现审批提示）

## 会话中途更新目标

发送 `prompt_update` 消息，在智能体工作时调整方向：

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

每次调用 LLM 前，它都会注入系统提示词。之后的所有轮次，智能体都会记住更新后的目标。

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | 还有剩余轮数时，开始下一轮 |
| `before_iteration` | poll_prompt_update | 检查前端是否更新了目标 |
| `before_llm` | inject_ulw_prompt | 把当前目标注入系统提示词 |
