---
title: "ConnectOnion vs LangChain | ConnectOnion"
description: "O ConnectOnion é o kit de CLI co que um agente executa. O LangChain é um framework Python para construir o agente, com o LangGraph quando o fluxo de trabalho é um grafo com estado. Quando escolher cada um."
heading: "ConnectOnion vs LangChain"
lead: "O ConnectOnion é o kit de CLI co que um agente executa. O LangChain é um framework Python para construir o agente, com o LangGraph quando o fluxo de trabalho é um grafo com estado. Quando escolher cada um."
source: "efeab896dc0c"
anchors: ["start-with-the-job-not-the-logo","how-a-tool-is-declared","where-the-capability-lives","connectonion39s-own-agent-loop","use-both-when-you-need-both","faq","does-this-page-rank-one-framework-faster-or-cheaper","is-langchain-a-cli-i-install-for-claude-code","which-python-version-does-connectonion-stable-use","can-i-keep-langgraph-and-still-use-connectonion","related"]
---

O ConnectOnion e o LangChain são camadas diferentes. O ConnectOnion estável 1.9.8 (Apache-2.0, Python 3.11+) oferece o comando `co`: o Claude Code, o Codex, o Cursor ou um agente Python que você escreve executa comandos comuns de shell para Gmail, Outlook, um navegador logado, apps de chat e arquivos, e lê o `--help` somente do comando que está prestes a executar. A documentação do LangChain descreve um framework para construir esse agente em código: `create_agent` compõe um modelo, ferramentas, um prompt e middleware, e o LangGraph é o runtime de nível mais baixo para quando você quer um grafo explícito de estado, execução durável e participação humana no processo (human-in-the-loop). Use o ConnectOnion quando um agente que você já tem precisa desses serviços pelo shell. Use o LangChain quando o programa que você está escrevendo é o agente e você quer as integrações de modelos desse framework ou um fluxo de trabalho do LangGraph. Uma ferramenta do LangChain também pode executar o `co`.

## 1. Comece pela tarefa, não pelo logotipo

Se a tarefa é "deixar o Claude Code ler meu Gmail" ou "dar a este agente um navegador que continue logado", a interface desta documentação é um comando de shell: `pip install connectonion`, `co init` e depois `co gmail` ou `co browser`. Se a tarefa é "este serviço Python é o agente, e quero controlar o loop dele", a [visão geral](https://docs.langchain.com/oss/python/langchain/overview) do LangChain começa por `create_agent`.

## 2. Como uma ferramenta é declarada

No Python SDK do ConnectOnion, uma ferramenta é uma função normal. As anotações de tipo são os argumentos e a docstring é a descrição; você passa a função em `tools` e não a envolve em nada. A documentação de [ferramentas](https://docs.langchain.com/oss/python/langchain/tools) do LangChain usa o decorador `@tool`: a docstring vira a descrição, e as anotações de tipo são obrigatórias para que o modelo receba um esquema.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 3. Onde a capacidade fica

Um comando `co` é um programa no PATH. Nada sobre o Gmail está no prompt até o agente executar `co gmail --help` ou `co gmail inbox`. As ferramentas do LangChain rodam dentro do processo Python que você coloca em produção. O LangGraph, documentado como um [runtime de grafos com estado](https://docs.langchain.com/oss/python/langgraph/overview), acrescenta checkpoints, streaming e pausas para uma pessoa. O ConnectOnion não inclui esse runtime de grafos.

## 4. O loop de agente do próprio ConnectOnion

Você pode pular o shell e construir o agente em Python. `Agent` recebe um nome, ferramentas, um prompt de sistema e um modelo (o padrão documentado é `co/gemini-3.7-flash`, ou a sua própria chave da OpenAI, da Anthropic ou do Gemini). `llm_do` é a chamada única, que aceita inclusive um modelo Pydantic em `output`. Plugins são listas de manipuladores de eventos. `host()` publica o agente, e a confiança (`open`, `careful`, `strict`) é configurada no host, não no agente. Veja [Agent](/agent), [Ferramentas](/tools), [llm_do](/llm_do), [Plugins](/plugin) e [Confiança](/features/trust).

## 5. Use os dois quando precisar dos dois

Um não exclui o outro. Um agente escrito com o LangChain pode chamar `co gmail inbox` por uma ferramenta de shell. O ConnectOnion também tem o `co mcp`, para servidores MCP que você já configurou, e `co skills link` coloca as skills do ConnectOnion no Claude Code e no Codex. A comparação principal é [ConnectOnion vs MCP](/guides/cli-vs-mcp). Esta página trata apenas de qual camada de biblioteca você está escolhendo.

## Perguntas frequentes

### Esta página diz qual framework é mais rápido ou mais barato?

Não. Ela compara a arquitetura e o fluxo de trabalho do dia a dia. Precisão, latência e custo de tokens dependem do modelo, da tarefa e do host, e este site não publica uma medição direta contra o LangChain.

### O LangChain é uma CLI que instalo para o Claude Code?

O [mapa de produtos](https://docs.langchain.com/oss/python/concepts/products) do próprio LangChain chama o LangChain de framework (modelos, ferramentas, loop de agente) e o LangGraph de runtime (execução durável, streaming, human-in-the-loop). O comando `co` do ConnectOnion é o kit que esses agentes de código executam.

### Qual versão do Python o ConnectOnion estável usa?

A 1.9.8 exige Python 3.11 ou mais recente. `pip install connectonion` instala essa versão estável. As versões prévias precisam de `--pre` ou de uma versão exata.

### Posso manter o LangGraph e ainda usar o ConnectOnion?

Sim. O LangGraph pode controlar o grafo e os checkpoints. Quando um nó precisa do Gmail, de um navegador ou da caixa de e-mail do agente, ele pode executar o comando `co`. Você não precisa refazer essas integrações como ferramentas do LangChain.

## Veja também

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Classe Agent](/agent)
- [ConnectOnion vs CrewAI](/guides/connectonion-vs-crewai)

Atualizado em 2026-12-18. As afirmações sobre o ConnectOnion foram verificadas na documentação da 1.9.8 neste site. O outro framework é descrito a partir da documentação pública dele, com links nesta página. Esta página não compara precisão, latência nem custo.
