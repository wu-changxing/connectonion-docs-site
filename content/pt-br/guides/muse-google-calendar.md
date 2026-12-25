---
title: "Como conferir a próxima reunião do Google Agenda para o Muse? | ConnectOnion"
description: "O Muse tem um conector do Google Agenda. Ao montar a pauta por script, use a CLI para consultar uma reunião específica pelo ID."
heading: "Como conferir a próxima reunião do Google Agenda para o Muse?"
lead: "O Muse tem um conector do Google Agenda. Ao montar a pauta por script, use a CLI para consultar uma reunião específica pelo ID."
source: "376498580dbe"
anchors: ["install-connectonion","check-todays-schedule","verify-the-next-meeting","do-i-need-mcp-or-a-muse-skill","faq","can-i-use-the-row-number","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Confira a agenda principal

Autorize a conta de trabalho e compare os compromissos de hoje com a agenda.

```bash
co auth google
co gcalendar today
```

## 3. Abra a reunião certa

Liste as próximas duas semanas e troque EVENT_ID pelo ID da reunião antes de executar a segunda linha. Confira o horário e o fuso.

```bash
co gcalendar list --days 14
co gcalendar read EVENT_ID
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### Posso usar o número da linha?

Use o ID do evento. Um convite novo pode mudar a ordem da lista.

## Veja também

- [Google Calendar CLI](/cli/gcalendar)
- [Muse × Gmail](/guides/muse-gmail)
