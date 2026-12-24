---
title: "内置插件 | ConnectOnion"
description: "ConnectOnion 内置插件：skills（斜杠命令）、tool_approval（网页界面）、re_act（ReAct 推理）、eval、subagents、auto_compact 等。用 plugins=[...] 加到任何智能体上。"
heading: "实用插件"
lead: "connectonion.useful_plugins 里现成的插件"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## 什么是插件？

插件就是一组可以重复使用的事件处理函数。用 `plugins=[...]` 可以给任何智能体加上打包好的功能。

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

想自己写插件，请看[插件系统文档](/plugin)。

### ReAct 模式

`re_act`

动手之前先确认用户的要求，每一批工具调用之后再反思学到了什么

适合智能体需要先一步步推理再行动的场景，能提高多步任务的准确率。

- 零配置
- after_user_input（确认要求）
- after_tools（反思）

### 任务评估

`eval`

任务运行前先生成预期结果，再由 LLM 判断智能体是否真的做到了

适合想自动判定智能体有没有正确完成任务的场景。

- 零配置
- after_user_input（generate_expected）
- on_complete（evaluate_completion）

### 图片结果格式化

`image_result_formatter`

自动把工具结果里的 base64 图片转成视觉模型（GPT-4o 等）能用的格式

适合工具返回截图或图片，而你想让视觉模型真正看到它的场景。

零配置 after_tools

### Gmail 插件

`gmail_plugin`

为 Gmail 集成流程预先配置好的事件处理函数

适合做邮件助手，自带阅读、回复和打标签的流程。

- 需要 Gmail 授权
- before_each_tool（审批）
- after_each_tool（同步 CRM）

### 日历插件

`calendar_plugin`

为日历管理流程预先配置好的事件处理函数

适合做日程助手，能创建日程、查看空闲时间。

需要 Google 授权 before_each_tool

### Shell 审批

`shell_approval`

为了安全，执行 shell 命令前要用户确认

智能体在生产环境运行 shell 命令时必不可少，可以防止误执行破坏性操作。

零配置 before_each_tool

### 监听事件

`watch_events`

在两次迭代之间，把认领到的外部事件加进正在运行的 Agent

适合正在运行的 Agent 需要在下一次模型决策前看到新事件数据的场景。

- 需要事件来源
- before_iteration
- after_iteration

### 系统提醒

`system_reminder`

在工具结果里加入与当前情况相关的提示，引导智能体的行为

适合智能体总犯同一个错误的场景，每次工具调用后都插入一条纠正提醒。

零配置 after_each_tool

## 组合插件

多个插件可以组合起来，让智能体更强大：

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

## 改造插件

想修改内置插件？把它复制到你的项目里：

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

然后从本地副本导入，再改成你要的样子：

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

详情见 [co copy](/cli)。

## 写你自己的插件

了解怎么用事件系统编写自定义插件

[插件系统文档](/plugin)
