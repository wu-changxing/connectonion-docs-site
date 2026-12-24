---
title: "Como filtrar no Gmail os e-mails com anexos para o Muse? | ConnectOnion"
description: "O Muse tem um conector do Gmail. Para conferir notas fiscais toda semana, repita a busca pela CLI e processe os IDs em um script local."
heading: "Como filtrar no Gmail os e-mails com anexos para o Muse?"
lead: "O Muse tem um conector do Gmail. Para conferir notas fiscais toda semana, repita a busca pela CLI e processe os IDs em um script local."
source: "b8bd6d952b08"
anchors: ["install-connectonion","check-the-mailbox","find-this-weeks-unread-attachments","do-i-need-mcp-or-a-muse-skill","faq","does-the-search-download-attachments","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Confira a caixa de entrada

Autorize a conta que recebe as notas e compare os assuntos dos e-mails não lidos com o Gmail.

```bash
co auth google
co gmail inbox --unread
```

## 3. Filtre os últimos sete dias

Confira a conta no JSON e selecione os IDs relevantes. Se o assunto bastar para a conferência, preserve o corpo da mensagem.

```bash
co gmail search "is:unread has:attachment newer_than:7d" --json
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### A busca baixa os anexos?

Ela mantém os e-mails como não lidos e não baixa arquivos.

## Veja também

- [Gmail CLI](/cli/gmail)
- [Muse × Outlook](/guides/muse-outlook)
