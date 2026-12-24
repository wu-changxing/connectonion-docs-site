---
title: "托管 key 价格：与官方 API 相同 | ConnectOnion"
description: "价格和官方 API 相同，不加价，没有隐藏费用，用多少付多少。了解怎么在 ConnectOnion 里使用托管 key，附 Python 示例和配置说明。"
heading: "托管 key 价格"
lead: "价格和官方 API 相同，不加价，没有隐藏费用，用多少付多少。"
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## 托管 key 怎么用

- **1.**：给账号充值额度，[在这里购买](https://o.openonion.ai/purchase)或运行 `co purchase`
- **2.**：使用任何带 `co/` 前缀的模型：`model="co/gpt-5"`
- **3.**：按官方 API 价格，根据 token 用量扣除额度。额度不会过期。

### 给账号充值额度

有免费额度：给我们的 GitHub 仓库点个 Star，可得 $0.90 免费额度

## OpenAI 模型

| 模型 | 输入 / 1M token | 输出 / 1M token | 最适合 |
| --- | --- | --- | --- |
| `gpt-5` | $1.25 | $10.00 | 编程、智能体任务 |
| `gpt-5-mini` | $0.25 | $2.00 | 快速、划算 |
| `gpt-5-nano` | $0.05 | $0.40 | 最便宜的 OpenAI 模型 |
| `gpt-4o` | $2.50 | $10.00 | 上一代旗舰 |
| `gpt-4o-mini` | $0.15 | $0.60 | 性价比最高 |
| `o4-mini` | $1.10 | $4.40 | 推理 |

## Google Gemini 模型

| 模型 | 输入 / 1M token | 输出 / 1M token | 最适合 |
| --- | --- | --- | --- |
| `gemini-3.7-flash` 默认 | $0.75 | $3.75 | 默认模型；优惠价到 2026-12-31，之后为 $1.50 / $7.50 |
| `gemini-3.6-flash` | $1.50 | $7.50 | 之前的默认模型，快速 Gemini（缓存 $0.15） |
| `gemini-3.5-flash` | $1.50 | $9.00 | 上一代快速 Gemini |
| `gemini-3-pro-preview` | $2.00 | $12.00 | 顶尖的推理能力 |
| `gemini-2.5-pro` | $1.25 | $10.00 | 多模态能力强，2M 上下文 |
| `gemini-2.5-flash` | $0.15 | $0.60 | 性价比最高 |
| `gemini-2.0-flash` | $0.10 | $0.40 | 上一代主力模型 |

## Anthropic Claude 模型

| 模型 | 输入 / 1M token | 输出 / 1M token | 最适合 |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | 能力最强 |
| `claude-sonnet-4-5` | $3.00 | $15.00 | 最均衡 |
| `claude-haiku-4-5` | $1.00 | $5.00 | 最快的 Claude |
| `claude-opus-4-1` | $15.00 | $75.00 | 专门的推理任务 |
| `claude-sonnet-4` | $3.00 | $15.00 | 上一代 |

## 常见问题

### 比官方 API 价格贵吗？

不加价。上面都是服务商的标价。对托管的 `co/` 模型，`agent.total_cost` 使用后端统一换算后的用量，以及结算这笔费用时的价格快照；遇到未知的托管模型会直接拒绝，不会按默认价格计费。直接调用服务商时，如果模型不在客户端的价格表里，仍然使用本地的兼容估算。

### 额度会过期吗？

不会。额度永不过期，什么时候用都行。

### 怎么查看余额？

在终端运行 `co status`，或打开[控制台](https://o.openonion.ai/dashboard)。

### 可以在托管 key 和自己的 key 之间切换吗？

可以。加上 `co/` 前缀就用托管 key，去掉前缀就用你自己的 API key。代码不变，只改模型名。

### 开始使用

- **免费额度**：[给我们的仓库点个 Star](https://github.com/openonion/connectonion)，可得 $0.90 免费额度
- **充值额度**：[购买额度](https://o.openonion.ai/purchase)，$0.99 起
- **全部模型**：能力和选择指南见完整的[模型列表](/models)
