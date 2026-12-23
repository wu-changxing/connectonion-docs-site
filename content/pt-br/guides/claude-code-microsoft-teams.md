---
title: "Conectar o Claude Code ou o Codex ao Microsoft Teams | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler seus chats do Teams e rascunhar respostas pelo terminal. Só contas corporativas ou de estudante; mensagens de canais não estão incluídas."
heading: "Como conectar o Claude Code ou o Codex ao Microsoft Teams"
lead: "Deixe o Claude Code ou o Codex ler seus chats do Teams e rascunhar respostas pelo terminal. Só contas corporativas ou de estudante; mensagens de canais não estão incluídas."
source: "308e5b0883b0"
anchors: ["install-co-and-sign-in","check-your-account","read-a-chat","reply-after-a-preview","ask-your-agent","faq","why-does-my-personal-account-fail","can-it-read-channel-posts","is-this-a-teams-bot","can-it-create-a-teams-meeting","do-i-need-a-microsoft-teams-mcp-server","is-there-a-skill-for-microsoft-teams","related"]
---

Entre com uma conta corporativa ou de estudante usando `co auth microsoft` e execute `co teams check`. O Claude Code ou o Codex pode ler seus chats individuais, em grupo e de reuniões e enviar uma mensagem em seu nome depois de uma prévia. Há dois limites importantes: contas pessoais da Microsoft não funcionam, e as mensagens dos canais das equipes não podem ser lidas, só os nomes dos canais.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e faça login

Use o login completo. `--core` deixa o Teams de fora.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Verifique sua conta

Este comando informa o tipo da conta e mostra quais permissões do Teams você tem. Se faltar alguma, talvez o seu administrador precise aprová-la.

```bash
co teams check
```

## 3. Leia um chat

O primeiro comando lista os chats com números. As mensagens são impressas da mais antiga para a mais recente.

```bash
co teams chats --unread --since 7d
co teams read 1 --limit 50
```

![co teams --help lista chats, read, send, teams e channels e informa que send mostra uma prévia por padrão](/guides-img/microsoft-teams.png)

## 4. Responda depois de uma prévia

Sem `--yes`, nada é enviado. Confira o nome do chat na prévia.

```bash
co teams send 1 "The build is green."
co teams send 1 "The build is green." --yes
```

## 5. Peça ao seu agente

Por exemplo: "Leia meus chats não lidos do Teams desta semana, liste as perguntas que não respondi e rascunhe uma resposta para cada uma."

## Perguntas frequentes

### Por que minha conta pessoal não funciona?

A Microsoft oferece a API do Teams apenas a contas corporativas ou de estudante. `co teams check` avisa e para.

### Ele pode ler publicações em canais?

Não. A Microsoft exige que um administrador do tenant aprove essa permissão, então `co teams channels` só lista os nomes.

### Isto é um bot do Teams?

Não. Ele age como você, e as pessoas veem o seu nome na mensagem. Ele não fica escutando mensagens novas.

### Ele pode criar uma reunião no Teams?

Sim, com `co outlook calendar teams`. Veja o [guia do Outlook](/guides/claude-code-outlook).

### Preciso de um servidor MCP do Microsoft Teams?

Não. O `co teams` é um comando comum. `co teams --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Microsoft Teams?

Ainda não. Peça ao seu agente para ler `co teams --help`, que explica todas as opções.

## Veja também

- [Referência do co teams](/cli/teams)
- [Conectar o Claude Code ou o Codex ao Outlook](/guides/claude-code-outlook)
- [Conectar o Claude Code ou o Codex ao OneDrive](/guides/claude-code-onedrive)

Atualizado em 2026-12-23. Executamos a verificação de conta com o ConnectOnion 1.9.9a5, e ela recusou uma conta pessoal, como descrito. Os outros comandos foram verificados no texto de ajuda.
