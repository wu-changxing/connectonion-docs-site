---
title: "Conectar o Claude Code ou o Codex ao Feishu ou Lark | ConnectOnion"
description: "Escaneie um QR code para criar um bot do Feishu ou do Lark e deixe o Claude Code ou o Codex receber e responder às mensagens pelo seu computador. Sem URL pública."
heading: "Como conectar o Claude Code ou o Codex ao Feishu ou ao Lark"
lead: "Escaneie um QR code para criar um bot do Feishu ou do Lark e deixe o Claude Code ou o Codex receber e responder às mensagens pelo seu computador. Sem URL pública."
source: "4c85f85cbe00"
anchors: ["install-co-and-create-the-bot","add-the-bot-to-a-group-and-check-it","receive-and-reply","let-an-agent-answer","faq","do-i-need-a-server-or-a-public-address","should-i-use-co-feishu-or-lark-cli","can-it-edit-or-delete-messages","who-can-make-the-agent-do-things","do-i-need-a-feishu-mcp-server","is-there-a-skill-for-feishu","related"]
---

Execute `co auth feishu` e escaneie o QR code. Isso cria um bot no seu próprio workspace do Feishu ou do Lark e salva as credenciais no seu computador. Adicione o bot a um grupo, e o Claude Code ou o Codex pode receber as mensagens dele e responder com `co feishu`. Ele serve para conversas com um bot. Para documentos, agendas e aprovações, o [lark-cli](https://github.com/larksuite/cli), do próprio Lark, faz mais.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e crie o bot

Escaneie o código com o Feishu ou o Lark e aprove. Para usar um bot que você já tem, acrescente `--app-id cli_…`.

```bash
pip install connectonion
co init
co skills link
co auth feishu
```

![co feishu --help lista listen, receive, send, reply e consume e informa que edit, delete e react não estão implementados](/guides-img/feishu.png)

## 2. Adicione o bot a um grupo e verifique

Mencione o bot no grupo ou mande uma mensagem direta a ele. Se faltar algo, `check` diz o quê.

```bash
co feishu check
```

## 3. Receba e responda

`receive` imprime a próxima mensagem como uma linha JSON. Use o `id` dela para responder no mesmo chat.

```bash
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Deixe um agente responder

`consume` executa um comando para cada mensagem e envia de volta o que ele imprime. Comece com `--once`, que trata uma única mensagem.

```bash
co feishu consume --once claude -p
co feishu consume -- codex exec -
```

## Perguntas frequentes

### Preciso de um servidor ou de um endereço público?

Não. O bot se conecta a partir do seu computador, então para de responder quando o computador está desligado ou suspenso.

### Devo usar o co feishu ou o lark-cli?

Use o `co feishu` quando quiser que um agente converse com os mesmos comandos que ele usa no WhatsApp, no Slack e no Telegram. Use o lark-cli para trabalhar com documentos, planilhas, agendas e tarefas.

### Ele pode editar ou apagar mensagens?

Ainda não no Feishu nem no Lark. Esses comandos recusam o pedido e não enviam nada.

### Quem pode mandar o agente fazer coisas?

Qualquer pessoa que possa mandar mensagem ao bot. Execute `consume` com um agente que tenha apenas o acesso que essas pessoas deveriam ter.

### Preciso de um servidor MCP do Feishu?

Não. O `co feishu` é um comando comum. `co feishu --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Feishu?

Sim, a `co-inbox`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co feishu`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Versão em chinês: Codex、Claude Code 怎么接入飞书](/zh/guides/claude-code-feishu)
- [Referência do co feishu e do co lark](/cli/feishu)
- [Conectar o Claude Code ou o Codex ao Slack sem servidor MCP](/guides/claude-code-slack)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
