---
title: "ConnectOnion vs OpenAI Agents SDK | ConnectOnion"
description: "O OpenAI Agents SDK é um runtime Python com handoffs, guardrails e tracing. O ConnectOnion é o kit de CLI co e um Agent em Python cujas ferramentas são funções comuns. Quando escolher cada um."
heading: "ConnectOnion vs OpenAI Agents SDK"
lead: "O OpenAI Agents SDK é um runtime Python com handoffs, guardrails e tracing. O ConnectOnion é o kit de CLI co e um Agent em Python cujas ferramentas são funções comuns. Quando escolher cada um."
source: "6974239935d4"
anchors: ["what-the-openai-agents-sdk-documents","what-you-do-first-with-connectonion","the-python-agent-when-you-write-it","handoffs-are-not-connect","they-compose","faq","does-connectonion-replace-the-openai-agents-sdk","does-connectonion-only-talk-to-openai-models","where-do-i-look-when-a-connectonion-tool-misbehaves","why-is-there-no-benchmark-table","related"]
---

O OpenAI Agents SDK e o ConnectOnion são duas formas de escrever um agente Python, mas não ocupam o mesmo lugar. A documentação do Agents SDK gira em torno de `Agent`, handoffs (transferências) para outros agentes, guardrails de entrada e saída e tracing de gerações, chamadas de ferramentas, handoffs e guardrails. O ConnectOnion estável 1.9.8 gira em torno do comando `co`, que um agente existente executa para usar Gmail, um navegador logado, chat e arquivos, mais um `Agent` em Python cujas ferramentas são funções comuns e cujo modelo padrão é `co/gemini-3.7-flash` (ou a sua própria chave). Use o Agents SDK quando quiser esses handoffs, guardrails e traces como o runtime de um app que você vai lançar. Use o ConnectOnion quando a peça que falta é o acesso a esses serviços pelo shell.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. O que o OpenAI Agents SDK documenta

Os [handoffs](https://openai.github.io/openai-agents-python/handoffs/) do SDK são ferramentas que o modelo usa para transferir a execução a outro agente. Os [guardrails](https://openai.github.io/openai-agents-python/guardrails/) verificam a entrada e a saída final e podem interromper uma execução. O [tracing](https://openai.github.io/openai-agents-python/tracing/) vem ativado por padrão e registra gerações, chamadas de ferramentas, handoffs e guardrails para o painel de traces da OpenAI. Você executa o agente com `Runner.run`.

## 2. O que você faz primeiro com o ConnectOnion

Python 3.11+ e depois a CLI. `co init` cria o endereço, a caixa de e-mail e o crédito para modelos gerenciados. A partir daí, um agente de código executa o `co` por conta própria. `co skills link` é o passo que aponta o Claude Code e o Codex para esses comandos.

```bash
pip install connectonion
co init
co skills link
```

## 3. O agente Python, quando é você quem o escreve

O [Agent](/agent) do ConnectOnion é `Agent(name, tools=[...])`. A depuração, neste site, é `@xray`, `auto_debug()`, os logs em `.co/logs/` e `trace()`. Esses não são os traces do OpenAI Agents SDK. Os modelos estão documentados em [Modelos](/models): modelos gerenciados `co/` ou a sua própria chave da OpenAI, da Anthropic ou do Gemini.

## 4. Handoffs não são connect()

Um handoff do Agents SDK transfere a execução a outro agente dentro desse SDK. O [connect()](/connect) do ConnectOnion é um proxy para um agente ConnectOnion remoto, e `co call` executa um comando em um agente remoto. A [confiança](/features/trust) em `host()` decide se quem chama é um desconhecido, precisa ser verificado ou precisa estar em uma lista de permitidos. Não trate essas coisas como a mesma primitiva.

## 5. Eles se combinam

Uma ferramenta de função no Agents SDK pode chamar `co gmail` ou `co browser` pelo shell. Assim, você mantém handoffs e guardrails no SDK e a caixa de e-mail, o Gmail e o navegador logado como comandos do ConnectOnion. Não é preciso reimplementar nenhum dos lados para isso.

## Perguntas frequentes

### O ConnectOnion substitui o OpenAI Agents SDK?

Não. Ele não implementa o `Runner`, os objetos de handoff nem os tripwires de guardrail desse SDK. Se eles são o fluxo de controle do seu app, use o SDK. Se o app também precisa dos serviços do [início rápido](/quickstart), chame o `co` a partir de uma ferramenta.

### O ConnectOnion só fala com modelos da OpenAI?

Não. A página do Agent e a página Modelos documentam `co/gemini-3.7-flash` como padrão, além das suas próprias chaves da OpenAI, da Anthropic e do Gemini. Esta página não afirma que o Agents SDK se limita a um provedor; o suporte a modelos desse SDK é o que a documentação atual dele disser.

### Onde procuro quando uma ferramenta do ConnectOnion se comporta mal?

No decorador [xray](/xray), no [auto_debug](/auto-debug) e nos arquivos de log em `.co/logs/`. Esse é o caminho de depuração desta documentação. Ele é separado do painel de traces da OpenAI, em que o Agents SDK grava.

### Por que não há uma tabela de benchmark?

Este site não mediu os dois um contra o outro. A comparação é do formato do fluxo de trabalho: um kit de shell e um agente Python pequeno, de um lado, e handoffs, guardrails e o tracing do SDK, do outro.

## Veja também

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Início rápido](/quickstart)
- [Modelos](/models)
- [connect()](/connect)

Atualizado em 2026-12-18. As afirmações sobre o ConnectOnion foram verificadas na documentação da 1.9.8 neste site. O outro framework é descrito a partir da documentação pública dele, com links nesta página. Esta página não compara precisão, latência nem custo.
