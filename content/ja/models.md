---
title: "対応モデル：OpenAI・Claude・Gemini | ConnectOnion"
description: "ConnectOnion は OpenAI（GPT-4o）、Anthropic（Claude）、Google（Gemini）、co/ のマネージドキーに対応しています。co/gemini-3.7-flash なら API キーの設定は不要です。料金を比べて、1 行でモデルを切り替えられます。"
heading: "モデル"
lead: "OpenAI、Google、Anthropic、Mistral の最新 AI モデルを、1 つのインターフェースで使えます。"
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## クイックスタート（60 秒）

### 最も簡単な方法：マネージドキーを使う

API キーの設定は不要です。一度認証すれば、10 万トークンを無料で使い始められます。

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

⭐ **特典：** [リポジトリにスターを付ける](https://github.com/openonion/connectonion)と、さらに 10 万トークンがもらえます。

### 別の方法：自分のキーを使う

本番環境や利用量が多い場合は、自分の API キーを使ってプロバイダーに直接支払えます。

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

## モデルの比較

| モデル | プロバイダー | コンテキスト | 強み |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | コーディングとエージェント型タスクに最適 |
| `gemini-3.8-flash` | Google | 1M | デフォルトのモデル。最新の高速な Gemini |
| `gemini-3-pro-preview` | Google | 1M | 最先端の推論 |
| `gemini-2.5-pro` | Google | 2M | マルチモーダル、巨大なコンテキスト |
| `claude-opus-4-5` | Anthropic | 200K | 最も高性能な Claude |
| `mistral/mistral-large-latest` | Mistral | 128K | 高性能なヨーロッパのモデル |

## デフォルトのモデル

モデルを指定しない場合、ConnectOnion は co/gemini-3.8-flash を使います。クレジットがなくなったら、co status が無料の co/gemma と co/llama、またはローカルモデルの ollama/<model> を案内します。

### Agent のデフォルト

`Agent()` クラスの場合

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

ツール呼び出しと複雑な推論を伴う、エージェント型のタスクに最適です

### llm_do のデフォルト

`llm_do()` 関数の場合

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

シンプルな LLM 呼び出しに向いた、高速で費用対効果の高いモデルです

**注意：** デフォルトのモデルを使うには `co auth` での認証が必要です。`co/` プレフィックスなしで自分の API キーを使うには、環境変数 `GEMINI_API_KEY` を設定してください。

## 利用できるモデル

### GPT-5 シリーズ

- `gpt-5` 分野を問わず、コーディングとエージェント型タスクに最適
- `gpt-5-mini` 内容のはっきりしたタスク向けの、より速く低コストな版
- `gpt-5-nano` 最も速く、最も低コストな版

### 推論モデル

`o4-mini` OpenAI の最新の推論モデル

## モデルの選び方

### コーディングに最適

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### 応答の速さを重視

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### コストを重視

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### マルチモーダル

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## モデルを使う 2 つの方法

### 方法 1：マネージドキー

使い始めるときにおすすめ

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 最初に 10 万トークンが無料
- ✓ すべてのプロバイダーを使える
- ✓ API キーの管理が不要
- [料金を見る →](/models/pricing)

### 方法 2：自分のキー

本番環境や利用量が多い場合に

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

- ✓ 本番環境へのデプロイ
- ✓ プロバイダーへの直接支払い
- ✓ 既存のインフラ

## モデルを賢く選ぶ

必要に応じて最適なモデルを自動で選びます。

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

## フォールバックチェーン

あるモデルが失敗したら、別のモデルを順に試します。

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

### 主な利点

- マネージドキー（co auth）なら **60 秒で始められる**
- **10 万トークンが無料**、さらにリポジトリにスターを付けると追加のクレジット
- **公式 API と同じ料金** - [料金表の全体](/models/pricing)を見るか、[クレジットを追加](https://o.openonion.ai/purchase)
- **どこでも同じコードが動く** - モデル名を変えるか、co/ プレフィックスを付け外しするだけ
- すべてのモデルとプロバイダーで**ツールの対応は同じ**
- 本番環境の準備ができたら、マネージドキーから自分のキーへ**簡単に移行できる**
