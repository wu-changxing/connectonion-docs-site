---
title: "co ai：命令行编程智能体，也能一次性运行 | ConnectOnion"
description: "在 O Chat 里使用 ConnectOnion 编程智能体，或把它当成一次性命令运行。通过 Python 示例和配置说明，了解 co ai 在 ConnectOnion 里怎么用。"
heading: "co ai"
lead: "在 O Chat 里使用 ConnectOnion 编程智能体，或把它当成一次性命令运行。"
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## 通过 OIP 网页聊天

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

Host 通过需要身份验证的 `/ws` 连接提供 OIP 0.1。新手引导、重连、审批、权限配置、计划和提供商卡片都由 React 客户端负责。

全新安装时会创建一个私密的所有者邀请。启动日志绝不会打印它；需要时，用 `co keys --reveal` 主动查看。

## 一次性模式

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

用 `--resume` 加上返回的会话 ID，可以继续同一个项目的对话。

## 原生编程适配器

Codex 和 Claude Code 在后端以原生提供商适配器的方式运行。登录状态和会话规则仍由本机安装的 CLI 自己管理，统一格式后的活动则通过同一条 OIP 浏览器连接实时传回。

明确要求运行、使用、启动或打开 Codex 的请求，会调用 `codex()`。shell 命令或后台命令不能悄悄取代这条路径：直接启动 Codex 的命令，在进入审批或创建进程之前就会被拒绝。如果没有给出任务，适配器会打开一个提供商会话线程和 Work Room，不会凭空发起一轮模型调用。
