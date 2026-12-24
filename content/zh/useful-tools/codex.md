---
title: "Python 智能体接入 OpenAI Codex CLI | ConnectOnion"
description: "通过 Codex 原生的 app-server 协议操作它，支持恢复会话、实时推送步骤和逐项审批。"
heading: "codex"
lead: "通过原生的 app-server 协议操作 OpenAI 的 Codex CLI，支持恢复会话、实时推送步骤和逐项审批。"
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## 安装

需要 `codex` CLI，并且已登录 Codex：

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

需要时，可以设置 `$CODEX_CMD` 来替换可执行文件的路径/命令。

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## 为什么用 app-server

ConnectOnion 直接在 Python 里操作 Codex 内置的 `app-server`（OpenAI 原生的 JSON-RPC 2.0 协议）。适配器就是我们自己的客户端，所以唯一的依赖是 `codex` 可执行文件，不需要外部的 Node 适配器。

这样你就有了会话和恢复功能（`thread/start`、`thread/resume`）、Codex 内部步骤的实时推送，以及**逐项审批**：每个敏感步骤之前服务器都会询问，对应到 `agent.io.request_approval`。

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

没有前端可以询问时，`manual` 审批会**拒绝**每个请求，而不是放宽权限。

提示词为空时，适配器会初始化，创建或恢复原生线程，返回它的会话 ID 和 `opened: true`，并且不会调用 `account/read` 或 `turn/start`。因为 Codex 只在第一轮之后才保存 rollout，所以新打开、还没运行的 app-server 会留在一个数量有限、会过期的注册表里，这样 Work Room 的第一条消息就能用同一个会话 ID。

## 原生路由与 Work Room

在 `co ai` 里，只要明确要求运行、使用、启动、打开或询问 Codex，就一定会走这个适配器。藏在 shell 命令链、命令替换、包运行器或后台包装里的可执行 Codex 命令，会在审批和创建进程之前就被拒绝。只是提到 Codex 的搜索和文字不会被阻止。

O Chat 会立即显示父调用。打开 Work Room，可以看到与服务商的对话、相关活动和文件；审批、Stop、失败、完成、重连和返回父级，都使用同一个经过认证的 OIP 会话。在整个过程中，面向 Codex 的输入框始终可见；当前状态不能接受输入时，它会被禁用并说明原因，而不会把 Work Room 变成只读的状态页。

## 返回值

一个 JSON 字符串：

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## 恢复会话

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## 审批模式

| 模式 | 行为 |
| --- | --- |
| manual | 默认。通过 `agent.io` 询问用户，显示为审批卡片。没有连接前端时，请求会被拒绝，而不是放宽权限。 |
| auto | 自动批准每个请求，没有人工参与。 |

## 沙箱级别

| 值 | 含义 |
| --- | --- |
| read-only | Codex 可以查看代码库，但不能写入 |
| workspace-write | 默认。Codex 可以编辑工作目录里的文件 |
| danger-full-access | 没有沙箱限制，请谨慎使用 |

## 前端约定

Codex 的内部步骤以**同样的 OIP 事件**推送，也就是 `@connectonion/react` 自带的连接层会转换成聊天条目的那些事件：一个父级 `provider_invocation`，加上相关的 `tool_call` 和 `tool_result` 活动。旧客户端仍然用通用的工具卡片显示。
