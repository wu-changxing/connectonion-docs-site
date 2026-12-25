---
title: "Como integrar o Muse ao Feishu ou Lark? | ConnectOnion"
description: "Não encontramos um conector de Feishu ou Lark nas páginas públicas da Meta sobre o Muse. Você pode conferir as menções a um bot no seu computador."
heading: "Como integrar o Muse ao Feishu ou Lark?"
lead: "Não encontramos um conector de Feishu ou Lark nas páginas públicas da Meta sobre o Muse. Você pode conferir as menções a um bot no seu computador."
source: "21191cf5ca9d"
anchors: ["install-connectonion","authorize-the-bot","verify-a-mention","do-i-need-mcp-or-a-muse-skill","faq","can-i-read-an-entire-groups-history","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Autorize o bot

Leia o QR code e convide o bot para um grupo de teste. No Lark, use as credenciais próprias dele e troque a última linha por `co lark listen`.

```bash
co auth feishu
co feishu listen
```

## 3. Confira a menção

Mantenha a janela aberta e mencione o bot no grupo. Confira o texto e o remetente em outro terminal. No Lark, use `co lark ls`.

```bash
co feishu ls
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### Aparece o histórico inteiro?

A lista mostra as mensagens pendentes recebidas pelo bot. A consulta mantém a fila e não envia resposta.

## Veja também

- [Feishu/Lark CLI](/cli/feishu)
- [Muse × Slack](/guides/muse-slack)
