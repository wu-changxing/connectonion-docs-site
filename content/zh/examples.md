---
title: "Python AI 智能体示例 | ConnectOnion"
description: "克隆可以直接运行的浏览器自动化智能体，或者动手写一个计算器，包含输入校验、工具执行和错误处理。"
heading: "示例"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

用 ConnectOnion 写成的真实智能体，全部开源，克隆下来就能用。

## 浏览器智能体

`openonion/browser-agent`

[在 GitHub 上查看](https://github.com/openonion/browser-agent)

完全自主的浏览器自动化智能体。用自然语言控制 Chromium：打开网页、点击、抓取、截图、填表单。

- Playwright
- 网页抓取
- 截图
- 自动化

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## 邮件智能体

`openonion/email-agent`

[在 GitHub 上查看](https://github.com/openonion/email-agent)

智能的邮件管理智能体。通过 Gmail 或 IMAP 阅读、回复、分类和起草邮件，全自动处理收件箱。

- Gmail
- IMAP
- 收件箱
- 草稿

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[在 GitHub 上查看](https://github.com/openonion/co_ai)

ConnectOnion CLI 自带的 AI 编程助手。在终端里一次性生成代码、交互式调试、搭建 Web 服务器脚手架。

- CLI
- 代码生成
- 调试
- 交互式

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### 写你自己的智能体

从快速开始入手，或者浏览完整的 API 参考。

[快速开始](/quickstart) [Agent API 参考](/agent)
