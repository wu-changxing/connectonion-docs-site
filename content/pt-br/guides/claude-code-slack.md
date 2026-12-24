---
title: "Conectar o Claude Code ou o Codex ao Slack sem servidor MCP | ConnectOnion"
description: "Crie um app do Slack que é seu com co auth slack e deixe o Claude Code ou o Codex ler o histórico dos canais, buscar mensagens e responder em threads. Sem URL pública."
heading: "Conectar o Claude Code ou o Codex ao Slack sem servidor MCP"
lead: "Crie um app do Slack que é seu com co auth slack e deixe o Claude Code ou o Codex ler o histórico dos canais, buscar mensagens e responder em threads. Sem URL pública."
source: "a8d8d02fc648"
anchors: ["install-connectonion","create-the-slack-app-and-paste-its-tokens","invite-the-bot-and-check-it","read-and-search","ask-your-agent","reply-to-a-message","faq","how-is-this-different-from-the-slack-mcp-server","can-the-bot-read-every-channel","can-it-edit-or-delete-messages-or-send-files","can-claude-answer-slack-messages-on-its-own","is-there-a-skill-for-slack","related"]
---

Execute `co auth slack`. Ele imprime um link que cria um app do Slack no seu workspace com as configurações já preenchidas e depois pede que você cole os tokens. Convide o bot para um canal, e o Claude Code ou o Codex pode ler o histórico, buscar e responder com o `co slack`. A conexão parte do seu computador, então você não precisa de URL pública nem de servidor. O `co slack` é experimental: teste antes em um canal tranquilo.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion

Os tokens do Slack ficam no seu computador e nunca são enviados à OpenOnion.

```bash
pip install connectonion
```

## 2. Crie o app do Slack e cole os tokens

Abra o link impresso, escolha seu workspace e crie o app. Depois, copie o token do bot (`xoxb-`) em Install App e gere um token de nível de app (`xapp-`) com `connections:write` em Basic Information. A busca também precisa do token de usuário (`xoxp-`). O Slack mostra dois avisos, sobre um manifesto de terceiros e sobre o Socket Mode; os dois são esperados.

```bash
co auth slack
```

## 3. Convide o bot e verifique

No Slack, digite `/invite @YourBot` em cada canal que o bot deve ler. `check` testa os tokens e aponta qualquer permissão que falte.

```bash
co slack check
co slack channels
```

## 4. Leia e busque

Estes comandos apenas leem. O histórico funciona nos canais em que o bot está.

```bash
co slack history ops -n 20
co slack search "deploy failed" --in ops
```

## 5. Peça ao seu agente

Vincule as skills e peça ao Claude Code ou ao Codex algo como "leia as últimas 50 mensagens em #ops e liste as perguntas em aberto".

```bash
co skills link
```

## 6. Responda a uma mensagem

`receive` imprime como uma linha JSON a próxima mensagem enviada ao bot. `reply` responde na thread dessa mensagem.

```bash
co slack receive
co slack reply <message-id> "On it."
```

## Perguntas frequentes

### Qual é a diferença em relação ao servidor MCP do Slack?

O servidor MCP do próprio Slack se conecta pelo seu cliente MCP e precisa da aprovação do administrador do workspace. O `co slack` usa um app do Slack que você cria, e o agente o chama como um comando de shell. Mesmo assim, seu workspace pode exigir aprovação para instalar um app.

### O bot pode ler todos os canais?

Não. Ele lê os canais para os quais foi convidado. A busca é diferente: usa o seu token de usuário, então encontra o que você consegue ver no Slack.

### Ele pode editar ou apagar mensagens ou enviar arquivos?

Ainda não. Os comandos de editar, apagar e reagir recusam o pedido e não enviam nada. Responder com um arquivo ou uma imagem também não é possível no Slack.

### O Claude pode responder a mensagens do Slack sozinho?

Sim. `co slack consume -- claude -p` executa o Claude para cada mensagem dirigida ao bot e publica o que ele imprime. Com isso, qualquer pessoa que possa mandar mensagem ao bot pode dar instruções a ele, então dê a esse processo apenas o acesso necessário.

### Existe uma skill para o Slack?

Sim, a `co-slack`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co slack`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Slack](/cli/slack)
- [Conectar um agente de IA ao Telegram, Discord, Feishu ou SMS](/guides/ai-agent-chat-apps)
- [CLI vs MCP](/guides/cli-vs-mcp)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
