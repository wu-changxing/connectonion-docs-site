---
title: "Modelos de IA compatíveis: GPT, Claude, Gemini | ConnectOnion"
description: "O ConnectOnion funciona com OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini) e chaves gerenciadas co/. Use co/gemini-3.7-flash sem configurar chave de API. Compare preços e troque de modelo em uma linha."
heading: "Modelos"
lead: "Use os modelos de IA mais recentes da OpenAI, do Google, da Anthropic e da Mistral com uma só interface."
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## Início rápido (60 segundos)

### O jeito mais fácil: chaves gerenciadas

Não é preciso configurar chave de API! Autentique-se uma vez e ganhe 100K tokens grátis para começar.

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

⭐ **Bônus:** [dê uma estrela ao nosso repositório](https://github.com/openonion/connectonion) e ganhe mais 100K tokens!

### Alternativa: use suas próprias chaves

Para produção ou uso em grande volume, use suas próprias chaves de API com cobrança direta.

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

## Comparação de modelos

| Modelo | Provedor | Contexto | Pontos fortes |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | Melhor para programação e tarefas de agentes |
| `gemini-3.8-flash` | Google | 1M | Modelo padrão, o Gemini rápido mais novo |
| `gemini-3-pro-preview` | Google | 1M | Raciocínio de última geração |
| `gemini-2.5-pro` | Google | 2M | Multimodal, contexto enorme |
| `claude-opus-4-5` | Anthropic | 200K | O Claude mais capaz |
| `mistral/mistral-large-latest` | Mistral | 128K | Modelo europeu de alto desempenho |

## Modelos padrão

Quando você não especifica um modelo, o ConnectOnion usa co/gemini-3.8-flash. Acabaram os créditos? O co status indica os gratuitos co/gemma e co/llama, ou um modelo local como ollama/<model>:

### Padrão do Agent

Para a classe `Agent()`

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

Melhor para tarefas de agentes com chamadas de ferramentas e raciocínio complexo

### Padrão do llm_do

Para a função `llm_do()`

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

Rápido e econômico para chamadas simples de LLM

**Nota:** os modelos padrão exigem autenticação com `co auth`. Para usar suas próprias chaves de API, sem o prefixo `co/`, defina a variável de ambiente `GEMINI_API_KEY`.

## Modelos disponíveis

### Série GPT-5

- `gpt-5` Melhor para programação e tarefas de agentes em várias áreas
- `gpt-5-mini` Versão mais rápida e econômica para tarefas bem definidas
- `gpt-5-nano` Versão mais rápida e mais econômica de todas

### Modelos de raciocínio

`o4-mini` O modelo de raciocínio mais novo da OpenAI

## Guia para escolher um modelo

### Melhor para programação

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### Respostas rápidas

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Custo otimizado

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Multimodal

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## Duas formas de usar modelos

### Opção 1: chaves gerenciadas

Recomendada para começar

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 100K tokens grátis para começar
- ✓ Acesso a todos os provedores
- ✓ Sem gerenciamento de chaves de API
- [Ver preços →](/models/pricing)

### Opção 2: suas próprias chaves

Para produção ou uso em grande volume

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

- ✓ Implantações em produção
- ✓ Cobrança direta
- ✓ Infraestrutura já existente

## Seleção inteligente de modelo

Escolha automaticamente o melhor modelo para a sua necessidade:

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

## Cadeia de alternativas (fallback)

Tente vários modelos caso um falhe:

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

### Principais vantagens

- **Comece em 60 segundos** com chaves gerenciadas (co auth)
- **100K tokens grátis** + créditos de bônus por dar uma estrela ao nosso repositório
- **Mesmos preços das APIs oficiais**: veja a [tabela completa de preços](/models/pricing) ou [adicione créditos](https://o.openonion.ai/purchase)
- **O mesmo código funciona em qualquer lugar**: basta mudar o nome do modelo ou adicionar/remover o prefixo co/
- **Suporte idêntico a ferramentas** em todos os modelos e provedores
- **Transição fácil** das chaves gerenciadas para as suas próprias quando você for para produção
