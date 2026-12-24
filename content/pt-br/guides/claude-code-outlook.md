---
title: "Conectar o Claude Code ou o Codex ao Outlook | ConnectOnion"
description: "Faça login com co auth microsoft e deixe o Claude Code ou o Codex ler, buscar, rascunhar e enviar e-mails do Outlook e consultar sua agenda pela linha de comando."
heading: "Como conectar o Claude Code ou o Codex ao Outlook"
lead: "Faça login com co auth microsoft e deixe o Claude Code ou o Codex ler, buscar, rascunhar e enviar e-mails do Outlook e consultar sua agenda pela linha de comando."
source: "9becb00c3a7b"
anchors: ["install-connectonion-and-sign-in","connect-your-microsoft-account","read-one-message-yourself","link-the-skills-then-ask-your-agent","let-it-draft-and-send-it-yourself","schedule-a-message-or-cancel-it","use-the-calendar","faq","does-it-work-with-a-personal-outlookcom-account","my-company-blocks-new-apps-what-happens","can-i-stop-the-agent-from-sending-mail","where-is-the-sign-in-stored","how-is-this-different-from-outlook39s-mcp-server","is-there-a-skill-for-outlook","related"]
---

Execute `co auth microsoft` uma vez e entre na sua conta da Microsoft pelo navegador. Depois disso, o Claude Code ou o Codex pode executar o `co outlook` para ler e buscar e-mails, salvar rascunhos para você terminar, enviar ou agendar mensagens e trabalhar com sua agenda. Você não registra um app no Azure. Comece pelos rascunhos: `co outlook send --draft` salva a mensagem no Outlook e não envia nada.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion e faça login

Pule o `co init` se você já o executou neste computador.

```bash
pip install connectonion
co init
```

## 2. Conecte sua conta da Microsoft

O login padrão também pede OneNote, OneDrive, Teams e To Do. Acrescente `--core` se quiser apenas e-mail, agenda, contatos e pessoas.

```bash
co auth microsoft --core
```

## 3. Leia uma mensagem você mesmo

A caixa de entrada imprime linhas numeradas e um ID de listagem. Passe os dois ao `read`. A leitura deixa a mensagem como não lida, a menos que você acrescente `--mark-read`.

```bash
co outlook inbox
co outlook read 1 --listing <listing-id>
```

## 4. Vincule as skills e peça ao seu agente

`co skills link` adiciona ao Claude Code e ao Codex as skills que vêm com o ConnectOnion. Depois, peça algo que você possa conferir, como "encontre no Outlook o último e-mail de fatura da Example Pty Ltd e resuma-o".

```bash
co skills link
```

## 5. Deixe o agente rascunhar e envie você mesmo

Com `--draft`, a mensagem vai para os Rascunhos do seu Outlook, e o comando imprime um link que a abre. Sem `--draft`, ela é enviada em seu nome.

```bash
co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft
co outlook drafts
```

## 6. Agende uma mensagem ou cancele

`--at` aceita um intervalo de espera ou um horário em UTC. Uma mensagem agendada pode ser cancelada até sair.

```bash
co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h
co outlook scheduled
co outlook cancel <number>
```

## 7. Use a agenda

Criar uma reunião do Teams mostra uma prévia até você acrescentar `--yes`. Reuniões do Teams exigem uma conta corporativa ou de estudante.

```bash
co outlook calendar
co outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com
```

## Perguntas frequentes

### Funciona com uma conta pessoal do Outlook.com?

Sim, para e-mail e agenda. As reuniões do Teams são a exceção: a Microsoft só as permite em contas corporativas ou de estudante, e o comando para antes de criar qualquer coisa.

### Minha empresa bloqueia apps novos. O que acontece?

Alguns tenants do Microsoft 365 exigem que um administrador aprove um app antes que alguém faça login. Se você vir uma tela de aprovação, seu administrador precisa liberá-lo primeiro.

### Posso impedir que o agente envie e-mails?

Peça que ele use `--draft` e mantenha a aprovação de comandos ligada no Claude Code ou no Codex, para ver cada `co outlook send` antes que ele rode.

### Onde o login fica guardado?

No seu arquivo env, no seu próprio computador: `~/.co/keys.env`, a menos que você escolha outro com `--env-file`.

### Qual é a diferença em relação ao servidor MCP do Outlook?

Um servidor MCP é configurado em cada cliente. O `co outlook` é um único comando que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Outlook?

Sim, a `co-mail-and-drive`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co outlook`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Outlook](/cli/outlook)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Referência do co auth](/cli/auth)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
