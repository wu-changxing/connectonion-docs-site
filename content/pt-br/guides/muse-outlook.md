---
title: "Como consultar o Outlook para o Muse sem marcar o e-mail como lido? | ConnectOnion"
description: "Não encontramos um conector do Outlook nas páginas públicas da Meta sobre o Muse. Pela CLI, dá para ler um aviso e deixá-lo como não lido para o próximo plantão."
heading: "Como consultar o Outlook para o Muse sem marcar o e-mail como lido?"
lead: "Não encontramos um conector do Outlook nas páginas públicas da Meta sobre o Muse. Pela CLI, dá para ler um aviso e deixá-lo como não lido para o próximo plantão."
source: "40a7bcc5155f"
anchors: ["install-connectonion","select-the-work-account","read-one-message","do-i-need-mcp-or-a-muse-skill","faq","will-my-team-see-the-message-as-read","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Escolha a conta corporativa

Confira as permissões solicitadas pela Microsoft e localize o aviso pelo remetente, assunto e data.

```bash
co auth microsoft
co outlook inbox --unread
```

## 3. Leia um e-mail

Troque MESSAGE_ID pelo ID completo da mensagem. Remova assinaturas e dados de clientes antes de enviar um trecho ao Muse.

```bash
co outlook read MESSAGE_ID
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### O aviso continuará como não lido?

Este comando preserva o estado. Outros aplicativos de e-mail podem alterá-lo.

## Veja também

- [Outlook CLI](/cli/outlook)
- [Muse × Google Calendar](/guides/muse-google-calendar)
