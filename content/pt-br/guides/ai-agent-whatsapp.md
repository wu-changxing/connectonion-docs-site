---
title: "Conectar o Claude Code ou o Codex ao WhatsApp por QR code | ConnectOnion"
description: "O co whatsapp vincula um número como dispositivo conectado por QR code, grava cada mensagem em ~/.co/inbox/whatsapp/ e deixa o agente receber, responder e enviar pela linha de comando."
heading: "Como conectar o Codex, o Claude Code ou qualquer agente de IA ao WhatsApp"
lead: "O co whatsapp vincula um número como dispositivo conectado por QR code, grava cada mensagem em ~/.co/inbox/whatsapp/ e deixa o agente receber, responder e enviar pela linha de comando."
source: "5444002be1e5"
anchors: ["install-the-whatsapp-extra","link-the-number","check-the-setup","receive-and-reply","let-an-agent-answer-every-message","faq","does-the-agent-answer-in-groups","is-this-the-official-whatsapp-business-api","can-it-edit-or-delete-what-it-sent","can-it-create-groups","do-i-need-a-whatsapp-mcp-server","is-there-a-skill-for-whatsapp","related"]
---

Instale o extra do WhatsApp com `pip install 'connectonion[whatsapp]'`, execute `co whatsapp listen` e escaneie o QR code pelo WhatsApp (Configurações → Dispositivos conectados → Conectar dispositivo). Cada mensagem é gravada em `~/.co/inbox/whatsapp/`. O agente pega a próxima mensagem com `co whatsapp receive` e responde com `co whatsapp reply`. O dispositivo conectado vê todas as conversas daquele número, então use um número reservado para o agente.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o extra do WhatsApp

Ele precisa da biblioteca de sistema libmagic. Se ela não estiver instalada, o primeiro `co whatsapp listen` para e informa o comando para a sua plataforma.

```bash
pip install 'connectonion[whatsapp]'
```

## 2. Vincule o número

Um QR code aparece no terminal. No celular: Configurações → Dispositivos conectados → Conectar dispositivo. O pareamento fica guardado em `~/.co/inbox/whatsapp/session.db`.

```bash
co whatsapp listen
```

## 3. Verifique a configuração

`check` aponta o que estiver faltando: o extra, um dispositivo não vinculado ou o processo de escuta.

```bash
co whatsapp check
```

## 4. Receba e responda

`receive` imprime a próxima mensagem como uma linha JSON e a tira da fila.

```bash
co whatsapp receive
co whatsapp reply <message-id> "On it."
co whatsapp send <chat> "Deploy finished."
```

## 5. Deixe um agente responder a cada mensagem

`consume` executa um comando por mensagem, com a mensagem no stdin, e responde com o stdout dele.

```bash
co whatsapp consume -- claude -p
# or with Codex
co whatsapp consume -- codex exec -
```

## Perguntas frequentes

### O agente responde em grupos?

Uma mensagem de grupo conta como dirigida ao agente quando menciona o número vinculado com @, responde a algo que ele disse ou contém o número dele. Defina `mention_only` no canal e o agente responde só a essas; sem isso, ele responde a tudo no grupo.

### Esta é a WhatsApp Business API oficial?

Não. Ele vincula um dispositivo conectado, o mesmo mecanismo do WhatsApp Web, então vê todas as conversas em que aquele número está. Use um número reservado para o agente.

### Ele pode editar ou apagar o que enviou?

Sim. `co whatsapp edit` troca o texto de uma mensagem enviada por esta conta, `co whatsapp delete` apaga uma mensagem para todos e `co whatsapp react` reage a qualquer mensagem.

### Ele pode criar grupos?

Sim. `co whatsapp group create` cria um grupo com as pessoas que você indicar, e `co whatsapp group add` adiciona pessoas a um grupo que a conta administra.

### Preciso de um servidor MCP do WhatsApp?

Não. O `co whatsapp` é um comando comum. `co whatsapp --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o WhatsApp?

Ainda não. Peça ao seu agente para ler `co whatsapp --help`, que explica todas as opções.

## Veja também

- [CLI do WhatsApp](/cli/whatsapp)
- [Conectar um agente de IA ao Telegram, Discord, Feishu ou SMS](/guides/ai-agent-chat-apps)

Atualizado em 2026-12-23. Comandos verificados no ConnectOnion 1.8.8.
