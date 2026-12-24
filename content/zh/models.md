---
title: "支持的 AI 模型：GPT、Claude、Gemini | ConnectOnion"
description: "ConnectOnion 支持 OpenAI（GPT-4o）、Anthropic（Claude）、Google（Gemini）和托管的 co/ key。不用配置 API key 就能用 co/gemini-3.7-flash，一行代码切换模型。"
heading: "模型"
lead: "用同一个接口，调用 OpenAI、Google、Anthropic 和 Mistral 的最新 AI 模型。"
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## 快速开始（60 秒）

### 最简单的方式：使用托管 key

不用设置 API key！认证一次，就能得到 100K 免费 token 开始使用。

```bash
co auth
```

```python
from connectonion import Agent

# Add co/ prefix - that's it!
agent = Agent("assistant", model="co/gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

⭐ **额外奖励**：[给我们的仓库点个 Star](https://github.com/openonion/connectonion)，再得 100K token！

### 另一种方式：用你自己的 key

生产环境或用量较大时，请用自己的 API key，直接向服务商付费。

```bash
export OPENAI_API_KEY="sk-..."
```

```python
from connectonion import Agent

# Use model names directly
agent = Agent("assistant", model="gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

## 模型对比

| 模型 | 服务商 | 上下文 | 优势 |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | 最适合编程和智能体任务 |
| `gemini-3.8-flash` | Google | 1M | 默认模型，最新的快速 Gemini |
| `gemini-3-pro-preview` | Google | 1M | 顶尖的推理能力 |
| `gemini-2.5-pro` | Google | 2M | 多模态，超大上下文 |
| `claude-opus-4-5` | Anthropic | 200K | 能力最强的 Claude |
| `mistral/mistral-large-latest` | Mistral | 128K | 高性能的欧洲模型 |

## 默认模型

不指定模型时，ConnectOnion 使用 co/gemini-3.8-flash。额度用完了？co status 会告诉你免费的 co/gemma 和 co/llama，也可以用 ollama/<model> 指定本地模型：

### Agent 默认模型

用于 `Agent()` 类

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

最适合需要调用工具和复杂推理的智能体任务

### llm_do 默认模型

用于 `llm_do()` 函数

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

简单的 LLM 调用用它，速度快，成本低

**注意**：默认模型需要用 `co auth` 认证。如果想不带 `co/` 前缀、使用自己的 API key，请设置 `GEMINI_API_KEY` 环境变量。

## 可用模型

### GPT-5 系列

- `gpt-5` 最适合各领域的编程和智能体任务
- `gpt-5-mini` 更快、更省钱的版本，适合目标明确的任务
- `gpt-5-nano` 最快、最省钱的版本

### 推理模型

`o4-mini` OpenAI 最新的推理模型

## 模型选择指南

### 最适合编程

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### 响应快

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### 成本优先

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### 多模态

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## 使用模型的两种方式

### 方式一：托管 key

推荐刚开始时使用

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 100K 免费 token 起步
- ✓ 可以使用所有服务商
- ✓ 不用管理 API key
- [查看价格 →](/models/pricing)

### 方式二：你自己的 key

适合生产环境或用量较大的情况

```bash
export OPENAI_API_KEY="sk-..."
export GEMINI_API_KEY="AIza..."
export ANTHROPIC_API_KEY="sk-ant-..."
export MISTRAL_API_KEY="..."
```

```python
# Use models without co/ prefix
agent = Agent("assistant", model="gpt-5")
agent = Agent("assistant", model="gemini-3.7-flash")
agent = Agent("assistant", model="claude-opus-4-5")
```

- ✓ 生产部署
- ✓ 直接向服务商付费
- ✓ 沿用现有基础设施

## 智能选择模型

根据你的需要自动选出最合适的模型：

```python
def select_model(task_type: str, speed_priority: bool = False) -> str:
    """Select optimal model based on requirements."""

    if speed_priority:
        return {
            "code": "gpt-5-mini",
            "chat": "gpt-5-nano",
            "analysis": "gemini-3.7-flash"
        }.get(task_type, "gpt-5-nano")
    else:
        return {
            "code": "gpt-5",
            "reasoning": "o4-mini",
            "analysis": "claude-opus-4-5"
        }.get(task_type, "gpt-5")

# Use appropriate model
model = select_model("code", speed_priority=False)
agent = Agent("coder", model=model)
```

```text
Selected model: gpt-5
```

## 备用模型链

一个模型失败时，依次尝试其他模型：

```python
def create_agent_with_fallback(name: str):
    """Try multiple models if one fails."""

    model_chain = [
        "gpt-5",           # Best overall
        "claude-opus-4-5", # Strong alternative
        "gemini-3.7-flash", # Fast Gemini option
        "gpt-5-mini"       # Faster fallback
    ]

    for model in model_chain:
        try:
            return Agent(name, model=model)
        except Exception as e:
            print(f"Failed with {model}: {e}")
            continue

    raise Exception("No models available")

# Will use best available model
agent = create_agent_with_fallback("assistant")
```

```text
Using model: gpt-5
```

### 主要好处

- **60 秒上手**：使用托管 key（co auth）
- **100K 免费 token**，给仓库点个 Star还有额外额度
- **价格和官方 API 相同**：查看[完整价格表](/models/pricing)或[充值额度](https://o.openonion.ai/purchase)
- **同样的代码到处能用**：只要改模型名，或加上/去掉 co/ 前缀
- **工具支持完全一致**：所有模型和服务商都一样
- **切换轻松**：准备上生产时，从托管 key 换成自己的 key 很方便
