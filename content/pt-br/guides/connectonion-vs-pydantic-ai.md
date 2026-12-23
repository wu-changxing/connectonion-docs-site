---
title: "ConnectOnion vs PydanticAI | ConnectOnion"
description: "O PydanticAI é um loop de agente tipado em Python, com saída estruturada e injeção de dependências. O ConnectOnion é o kit de CLI co, e o SDK dele transforma funções comuns em ferramentas. Quando escolher cada um."
heading: "ConnectOnion vs PydanticAI"
lead: "O PydanticAI é um loop de agente tipado em Python, com saída estruturada e injeção de dependências. O ConnectOnion é o kit de CLI co, e o SDK dele transforma funções comuns em ferramentas. Quando escolher cada um."
source: "fb58923695a5"
anchors: ["what-pydanticai-centers","what-connectonion-centers","tools-on-the-connectonion-side","structured-output","when-to-pick-which","faq","does-connectonion-replace-pydantic","do-both-turn-functions-into-tools-without-a-wrapper-class","which-has-dependency-injection","is-there-a-scoreboard","related"]
---

O PydanticAI e o ConnectOnion permitem que uma função Python seja uma ferramenta e, ainda assim, são produtos diferentes. A documentação do PydanticAI descreve um loop de agente tipado: instruções, ferramentas de função, um tipo de saída estruturada e injeção de dependências, com o modelo escolhido por uma string. O ConnectOnion estável 1.9.8 é, em primeiro lugar, o kit de CLI `co` para Gmail, um navegador logado, apps de chat e arquivos e, em segundo, um Python SDK em que `Agent(..., tools=[fn])` recebe funções comuns e `llm_do(..., output=Model)` devolve um modelo Pydantic. Use o PydanticAI quando o programa que você está escrevendo é esse agente tipado e o tipo do resultado é o centro do design. Use o ConnectOnion quando um agente existente deve executar o `co` ou quando você quer esse SDK junto com os comandos de serviços.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. O que está no centro do PydanticAI

A [visão geral do PydanticAI](https://pydantic.dev/docs/ai/overview/) o chama de loop de agente tipado em Python: saídas estruturadas, ferramentas tipadas e injeção de dependências, com o modelo trocável pelo nome. Um [agente](https://pydantic.dev/docs/ai/core-concepts/agent/) contém instruções, ferramentas, um tipo de saída, um tipo de dependência e um modelo. As ferramentas podem ser funções comuns passadas ao `Agent` ou registradas com `@agent.tool` e `@agent.tool_plain`.

## 2. O que está no centro do ConnectOnion

O início rápido deste site são três comandos de shell: a instalação, `co init` e um comando de serviço. A CLI é como o Claude Code, o Codex e o Cursor chegam ao Gmail (`co gmail`), a um perfil real do Chrome (`co browser`) e aos apps de chat. O Python SDK existe para quando é você quem constrói o agente.

```bash
pip install connectonion
co init
co browser go_to https://example.com
```

## 3. Ferramentas do lado do ConnectOnion

Uma ferramenta é uma função com anotações de tipo e uma docstring. A página [Ferramentas](/tools) documenta que a assinatura vira o esquema e a docstring vira a descrição que o modelo vê. Você passa a própria função. Não há decorador nesse caminho básico.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Saída estruturada

O [llm_do](/llm_do) do ConnectOnion aceita um modelo Pydantic em `output` e devolve uma instância. É uma chamada única, não o loop do agente. O agente do PydanticAI é genérico quanto ao tipo de dependência e ao tipo de saída, o que é mais forte em tipagem se o loop inteiro precisa devolver um único modelo. O ConnectOnion não documenta esse tipo de agente genérico.

## 5. Quando escolher cada um

Escolha o PydanticAI quando você está construindo um serviço Python cujo contrato é um resultado tipado, com dependências injetadas e ferramentas validadas antes de sua função rodar. Escolha o ConnectOnion quando o trabalho está fora do processo: uma caixa de e-mail, Gmail, Outlook, WhatsApp ou um navegador que continua logado entre os comandos. Os dois podem conviver. Uma ferramenta do PydanticAI pode executar o `co`.

## Perguntas frequentes

### O ConnectOnion substitui o Pydantic?

Não. O `llm_do` usa modelos Pydantic para saída estruturada em uma única chamada. O PydanticAI é um framework de agentes separado, do projeto Pydantic. Instalar o ConnectOnion não instala esse framework, e esta página não afirma que as APIs sejam compatíveis.

### Os dois transformam funções em ferramentas sem uma classe wrapper?

O caminho documentado do ConnectOnion é `tools=[function]`. A documentação do PydanticAI também permite funções comuns pelo argumento `tools` e documenta ainda `@agent.tool` para quando a função precisa do contexto da execução. A diferença que deve orientar seu design é o resto do produto: um kit de CLI ou um loop de agente tipado.

### Qual deles tem injeção de dependências?

O PydanticAI documenta um tipo de dependência no agente, disponível para as ferramentas e as instruções. A página do Agent do ConnectOnion não documenta esse padrão. Passe o que a função precisa como argumentos comuns do Python ou use uma closure.

### Há um placar?

Não. Esta página não informa precisão, latência nem custo em comparação com o PydanticAI.

## Veja também

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [llm_do](/llm_do)
- [Ferramentas](/tools)
- [ConnectOnion vs OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)

Atualizado em 2026-12-18. As afirmações sobre o ConnectOnion foram verificadas na documentação da 1.9.8 neste site. O outro framework é descrito a partir da documentação pública dele, com links nesta página. Esta página não compara precisão, latência nem custo.
