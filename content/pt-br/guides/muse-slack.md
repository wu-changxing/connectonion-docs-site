---
title: "Como organizar a troca de plantão com Muse e Slack? | ConnectOnion"
description: "O Muse tem um conector do Slack. Com a CLI experimental, seu script pode buscar as dez últimas mensagens a cada troca de turno."
heading: "Como organizar a troca de plantão com Muse e Slack?"
lead: "O Muse tem um conector do Slack. Com a CLI experimental, seu script pode buscar as dez últimas mensagens a cada troca de turno."
source: "c9b682a29f0d"
anchors: ["install-connectonion","identify-the-channel","review-ten-messages","do-i-need-mcp-or-a-muse-skill","faq","why-is-a-private-channel-missing","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Identifique o canal

Configure o aplicativo do Slack e convide o bot. Confira o workspace e o nome do canal.

```bash
co auth slack
co slack channels
```

## 3. Revise os alertas

Troque ops pelo nome do canal. As dez mensagens vêm em ordem cronológica. Confira a quantidade de respostas antes de resumir um incidente.

```bash
co slack history ops -n 10
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### Por que um canal privado não aparece?

O bot precisa de um convite próprio. Confira a participação dele e as permissões do aplicativo.

## Veja também

- [Slack CLI](/cli/slack)
- [Muse × Telegram](/guides/muse-telegram)
