---
title: "Exemplos de agentes de IA em Python | ConnectOnion"
description: "Clone agentes de automação de navegador que já funcionam ou crie uma calculadora com validação de entrada, execução de ferramentas e tratamento de erros."
heading: "Exemplos"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

Agentes de verdade feitos com o ConnectOnion: código aberto e prontos para clonar.

## Agente de navegador

`openonion/browser-agent`

[Ver no GitHub](https://github.com/openonion/browser-agent)

Um agente de automação de navegador totalmente autônomo. Controla o Chromium em linguagem natural: navega, clica, extrai dados, captura a tela e preenche formulários.

- Playwright
- Web scraping
- Capturas de tela
- Automação

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## Agente de e-mail

`openonion/email-agent`

[Ver no GitHub](https://github.com/openonion/email-agent)

Um agente inteligente de gestão de e-mails. Lê, responde, categoriza e rascunha e-mails via Gmail ou IMAP, cuidando da caixa de entrada com total autonomia.

- Gmail
- IMAP
- Caixa de entrada
- Rascunhos

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[Ver no GitHub](https://github.com/openonion/co_ai)

O assistente de código com IA que vem na CLI do ConnectOnion. Geração de código em um só prompt, depuração interativa e criação da estrutura de servidores web, direto do terminal.

- CLI
- Geração de código
- Depuração
- Interativo

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### Crie seu próprio agente

Comece pelo guia de início rápido ou navegue pela referência completa da API.

[Início rápido](/quickstart) [Referência da API do Agent](/agent)
