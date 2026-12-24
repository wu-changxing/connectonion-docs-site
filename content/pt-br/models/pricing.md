---
title: "Preços das chaves gerenciadas de LLM | ConnectOnion"
description: "Mesmos preços das APIs oficiais. Sem acréscimo, sem taxas ocultas. Pague só pelo que usar. Aprenda a usar as chaves gerenciadas do ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Preços das chaves gerenciadas"
lead: "Mesmos preços das APIs oficiais. Sem acréscimo, sem taxas ocultas. Pague só pelo que usar."
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## Como funcionam as chaves gerenciadas

- **1.**: Adicione créditos à sua conta: [compre créditos aqui](https://o.openonion.ai/purchase) ou execute `co purchase`
- **2.**: Use qualquer modelo com o prefixo `co/`: `model="co/gpt-5"`
- **3.**: Os créditos são descontados por token, conforme os preços oficiais das APIs. Não expiram.

### Adicione créditos à sua conta

Plano gratuito disponível: dê uma estrela ao nosso repositório no GitHub e ganhe $0.90 em crédito grátis

## Modelos da OpenAI

| Modelo | Entrada / 1M tokens | Saída / 1M tokens | Melhor para |
| --- | --- | --- | --- |
| `gpt-5` | $1.25 | $10.00 | Programação, tarefas de agentes |
| `gpt-5-mini` | $0.25 | $2.00 | Rápido, econômico |
| `gpt-5-nano` | $0.05 | $0.40 | O mais barato da OpenAI |
| `gpt-4o` | $2.50 | $10.00 | Principal modelo da geração anterior |
| `gpt-4o-mini` | $0.15 | $0.60 | O mais econômico |
| `o4-mini` | $1.10 | $4.40 | Raciocínio |

## Modelos Google Gemini

| Modelo | Entrada / 1M tokens | Saída / 1M tokens | Melhor para |
| --- | --- | --- | --- |
| `gemini-3.7-flash` padrão | $0.75 | $3.75 | Modelo padrão. Preço de lançamento até 2026-12-31, depois $1.50 / $7.50 |
| `gemini-3.6-flash` | $1.50 | $7.50 | Padrão anterior, Gemini rápido ($0.15 em cache) |
| `gemini-3.5-flash` | $1.50 | $9.00 | Gemini rápido anterior |
| `gemini-3-pro-preview` | $2.00 | $12.00 | Raciocínio de última geração |
| `gemini-2.5-pro` | $1.25 | $10.00 | Forte em tarefas multimodais, contexto de 2M |
| `gemini-2.5-flash` | $0.15 | $0.60 | Melhor relação entre preço e desempenho |
| `gemini-2.0-flash` | $0.10 | $0.40 | Modelo de uso geral da geração anterior |

## Modelos Anthropic Claude

| Modelo | Entrada / 1M tokens | Saída / 1M tokens | Melhor para |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | O mais capaz |
| `claude-sonnet-4-5` | $3.00 | $15.00 | Melhor equilíbrio |
| `claude-haiku-4-5` | $1.00 | $5.00 | O Claude mais rápido |
| `claude-opus-4-1` | $15.00 | $75.00 | Raciocínio especializado |
| `claude-sonnet-4` | $3.00 | $15.00 | Geração anterior |

## Perguntas frequentes

### Existe acréscimo sobre o preço oficial das APIs?

Nenhum acréscimo. Os preços acima são os preços de tabela dos provedores. Para os modelos gerenciados `co/`, `agent.total_cost` usa o consumo normalizado pelo backend e o registro de preços que definiu a cobrança; um modelo gerenciado desconhecido é rejeitado em vez de ser cobrado por um preço padrão. As chamadas diretas a provedores mantêm a estimativa local de compatibilidade quando o modelo está fora da tabela do cliente.

### Os créditos expiram?

Não. Os créditos nunca expiram. Use quando quiser.

### Como vejo meu saldo?

Execute `co status` no terminal ou acesse o [painel](https://o.openonion.ai/dashboard).

### Posso alternar entre as chaves gerenciadas e as minhas?

Sim. Use o prefixo `co/` para as chaves gerenciadas ou remova-o para usar suas próprias chaves de API. O código é o mesmo, só muda o nome do modelo.

### Comece agora

- **Créditos grátis:** [dê uma estrela ao nosso repositório](https://github.com/openonion/connectonion) e ganhe $0.90 em crédito grátis
- **Adicionar créditos:** [compre créditos](https://o.openonion.ai/purchase) a partir de $0.99
- **Todos os modelos:** veja no [catálogo de modelos](/models) os recursos e o guia de escolha
