---
title: "co auth：登录并使用托管模型 | ConnectOnion"
description: "一次设置就能用托管模型，不需要各家服务商的 key。为你的智能体登录 OpenOnion，启用所有服务商通用的 co/ 模型前缀。"
heading: "co auth"
lead: "一次设置就能用托管模型，不需要各家服务商的 key。为你的智能体登录 OpenOnion，启用所有服务商通用的 co/ 模型前缀。"
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**快速开始**：运行一次 `co auth`，就能使用 `co/gpt-5`、`co/claude-sonnet-4-5` 或 `co/gemini-3.7-flash`，不用管理任何 API key。

## 快速开始

两条命令就能完成全部设置：

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

使用任何 `co/` 模型之前都必须先运行 `co auth`。`co auth google` 是可选的，只有用到 Gmail 或日历工具时才需要。

## `co auth` 做了什么

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### 背后的过程

- 1.验证你的智能体，并保存一个安全令牌
- 2.令牌以 `OPENONION_API_KEY` 的名字保存到 `~/.co/keys.env`
- 3.如果项目里有 `.env`，也会一起更新
- 4.`~/.co/keys.env` 里会多出 `AGENT_EMAIL` 和 `IS_EMAIL_ACTIVE=true`

运行之后，你的 `~/.co/keys.env` 会像这样：

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## `co auth google` 做了什么

连接一个 Google 账号，让你的智能体能发 Gmail 邮件、读取日历：

```bash
co auth google
```

- 1.8.3 候选版会请求 **Gmail、云端硬盘、日历和 YouTube** 的权限；用 --scopes 可以缩小授权范围
- 打开浏览器完成 OAuth 授权
- 凭据只保存在本地的 `~/.co/keys.env` 和项目里已有的 .env
- 再次运行会切换到另一个 Google 账号
- 详情见 [Google 集成](/google-integration)

## 使用托管模型（`co/` 前缀）

登录之后就能使用任何 `co/` 模型，不需要服务商的 API key：

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

支持多家服务商：

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash（默认）
- co/gemini-3-pro-preview

## 故障排查

### 找不到令牌？

再运行一次 `co auth`，它会刷新 `~/.co/keys.env` 里的 `OPENONION_API_KEY`。

### 网络问题？

重试一次，或检查你的网络连接。`co auth` 需要能访问 `oo.openonion.ai`。

### 全局还是项目

如果当前目录的 `.co` 里有密钥，`co auth` 优先使用它，否则使用 `~/.co`。
