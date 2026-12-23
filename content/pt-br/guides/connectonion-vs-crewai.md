---
title: "ConnectOnion vs CrewAI | ConnectOnion"
description: "O CrewAI modela o trabalho como uma equipe de agentes com papéis e tarefas. O ConnectOnion é o kit de CLI co, mais um Agent em Python cujas ferramentas são funções comuns. Quando escolher cada um."
heading: "ConnectOnion vs CrewAI"
lead: "O CrewAI modela o trabalho como uma equipe de agentes com papéis e tarefas. O ConnectOnion é o kit de CLI co, mais um Agent em Python cujas ferramentas são funções comuns. Quando escolher cada um."
source: "ed4b173b6e1f"
anchors: ["what-crewai-asks-you-to-write","what-connectonion-asks-you-to-run","a-connectonion-agent-is-not-a-crew","when-connectonion-does-use-more-than-one-agent","choose-by-the-thing-you-want-to-maintain","faq","is-a-connectonion-sub-agent-the-same-as-a-crewai-agent","does-connectonion-assign-tasks-sequentially-or-hierarchically","which-one-should-a-coding-agent-use-to-reach-gmail","are-there-benchmark-numbers-on-this-page","related"]
---

O CrewAI e o ConnectOnion partem de formatos diferentes. A documentação do CrewAI define um agente por um papel, um objetivo e uma história de fundo e depois agrupa os agentes em uma equipe (crew) de tarefas executadas em sequência ou de forma hierárquica. O ConnectOnion estável 1.9.8 é a CLI `co`: um comando chega ao Gmail, ao Outlook, a um navegador logado, a apps de chat ou a arquivos, e qualquer agente com um shell pode executá-lo. O Python SDK dele é um único `Agent` com funções comuns como ferramentas, não um arquivo de equipe com papéis. Use o CrewAI quando o programa que você quer é essa equipe. Use o ConnectOnion quando um agente que você já executa precisa desses serviços ou quando você quer um agente Python pequeno, sem o modelo de papéis e tarefas.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. O que o CrewAI pede que você escreva

A documentação de [agentes](https://docs.crewai.com/en/concepts/agents) do CrewAI descreve uma unidade autônoma com um papel, um objetivo e uma história de fundo. Uma [equipe](https://docs.crewai.com/en/concepts/crews) reúne os agentes e as tarefas, e o processo é sequencial ou hierárquico. Projetos novos criados com `crewai create crew` são configurados como arquivos de equipe e de agentes. Essa é uma estrutura de aplicação: a equipe é o programa.

## 2. O que o ConnectOnion pede que você execute

Instale o pacote (Python 3.11+), execute `co init` e use um comando. `co commands` lista todos. `co skills link` ensina ao Claude Code e ao Codex qual comando executar. Você também pode ignorar o shell e escrever o agente por conta própria.

```bash
pip install connectonion
co init
co gmail inbox
```

## 3. Um agente do ConnectOnion não é uma equipe

O [Agent](/agent) em Python recebe um nome e uma lista de funções. Não há campo de papel, objetivo ou história de fundo nesse construtor. Um plugin é uma lista de manipuladores de eventos que você passa em `plugins`. Esse é o ponto de extensão documentado em [Plugins](/plugin), não um processo de equipe.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Quando o ConnectOnion usa mais de um agente

Esta documentação descreve quatro mecanismos, e nenhum deles é uma equipe do CrewAI. O plugin [subagents](/useful-plugins/subagents) permite que um agente pai chame `task(prompt, agent_type)` e receba o resultado de um agente com ferramentas, modelo e prompt de sistema próprios. O [connect()](/connect) cria um proxy para um agente remoto. O [host()](/host), com [confiança](/features/trust) (`open`, `careful` ou `strict`), decide quem pode chamar o agente que você publicou. `co call` executa um comando em um agente remoto.

## 5. Escolha pelo que você quer manter

Escolha o CrewAI quando quiser papéis, tarefas e um processo e não se importar em manter essa equipe como o produto. Escolha o ConnectOnion quando o que você quer manter é um conjunto de comandos de shell (e, se quiser, um arquivo Python de funções) que o Claude Code, o Codex, o Cursor ou o seu próprio script podem executar. Uma ferramenta do CrewAI pode chamar o `co` se a equipe precisar do Gmail ou do navegador.

## Perguntas frequentes

### Um subagente do ConnectOnion é o mesmo que um agente do CrewAI?

Não. Aqui, um subagente é uma chamada delegada, com ferramentas e prompt próprios, iniciada pelo agente pai por meio do plugin subagents. O agente do CrewAI é um papel dentro de uma equipe, com um objetivo e uma história de fundo, e as tarefas levam o trabalho de um agente a outro. A documentação de cada um descreve objetos diferentes.

### O ConnectOnion atribui tarefas em sequência ou de forma hierárquica?

Não como um processo de equipe. Esses termos são do CrewAI. O loop de agente do ConnectOnion é o modelo chamando ferramentas até parar ou atingir `max_iterations` (a página do Agent documenta o padrão de 100). Ordenar o trabalho entre vários agentes remotos é algo que você escreve, usando `connect()` ou `co call`.

### Qual dos dois um agente de código deve usar para chegar ao Gmail?

Os comandos deste site: `co auth google` e depois `co gmail`. `co skills link` coloca esse conhecimento no Claude Code e no Codex. Você não precisa de uma equipe para isso.

### Há números de benchmark nesta página?

Não. Não publicamos aqui nenhuma comparação de qualidade, velocidade ou custo com o CrewAI.

## Veja também

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)
- [Plugin subagents](/useful-plugins/subagents)
- [ConnectOnion vs PydanticAI](/guides/connectonion-vs-pydantic-ai)

Atualizado em 2026-12-18. As afirmações sobre o ConnectOnion foram verificadas na documentação da 1.9.8 neste site. O outro framework é descrito a partir da documentação pública dele, com links nesta página. Esta página não compara precisão, latência nem custo.
