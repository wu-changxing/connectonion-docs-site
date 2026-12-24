---
title: "Como testar um bot do Telegram para o Muse? | ConnectOnion"
description: "Não encontramos um conector do Telegram na documentação pública da Meta sobre o Muse. Teste o recebimento experimental com um bot seu."
heading: "Como testar um bot do Telegram para o Muse?"
lead: "Não encontramos um conector do Telegram na documentação pública da Meta sobre o Muse. Teste o recebimento experimental com um bot seu."
source: "d5fb206eec37"
anchors: ["install-connectonion","prepare-a-test-bot","check-a-direct-message","do-i-need-mcp-or-a-muse-skill","faq","will-muse-reply-automatically","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Prepare o bot

Crie o bot pelo BotFather e salve TELEGRAM_BOT_TOKEN localmente conforme o guia da CLI. Mantenha o token fora do chat.

```bash
co telegram check
co telegram listen
```

## 3. Envie uma mensagem direta

Deixe o primeiro terminal aberto e envie uma frase ao bot. Confira o texto e o ID do remetente em outro terminal.

```bash
co telegram ls
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### O Muse responde sozinho?

A consulta não envia respostas. O bot também não acessa suas outras conversas pessoais.

## Veja também

- [Telegram CLI](/cli/telegram)
- [Muse × Feishu/Lark](/guides/muse-feishu)
