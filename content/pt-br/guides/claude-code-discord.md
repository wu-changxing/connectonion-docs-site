---
title: "Conectar o Claude Code ou o Codex ao Discord | ConnectOnion"
description: "Configure um bot do Discord com co discord setup e deixe o Claude Code ou o Codex ler canais, publicar mensagens e gerenciar um servidor. As alterações mostram uma prévia até você confirmar."
heading: "Como conectar o Claude Code ou o Codex ao Discord"
lead: "Configure um bot do Discord com co discord setup e deixe o Claude Code ou o Codex ler canais, publicar mensagens e gerenciar um servidor. As alterações mostram uma prévia até você confirmar."
source: "0e64513f094b"
anchors: ["install-connectonion","save-the-bot-token","add-the-bot-to-your-server","read-a-channel","post-a-message-preview-first","give-the-skill-to-claude-code-and-codex","faq","which-commands-send-immediately","can-i-use-my-own-discord-account-instead-of-a-bot","can-the-agent-moderate-a-server","does-it-need-a-public-address","related"]
---

Crie um bot no Discord Developer Portal, execute `co discord setup --yes`, cole o token e abra o link de instalação para adicionar o bot ao seu servidor. O Claude Code ou o Codex pode ler canais e, com a sua confirmação, publicar mensagens e gerenciar canais, cargos e membros. Alterações no servidor mostram uma prévia até você acrescentar `--yes`. O `co discord` é experimental.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion

O token do bot fica no seu computador.

```bash
pip install connectonion
```

## 2. Salve o token do bot

No [Discord Developer Portal](https://discord.com/developers/applications), crie uma aplicação e copie o token na página Bot. O primeiro comando mostra onde o token será salvo; o segundo pede o token em um campo oculto e o verifica.

```bash
co discord setup
co discord setup --yes
```

## 3. Adicione o bot ao seu servidor

Abra o link de instalação que este comando imprime. Ele não pede permissões extras, então conceda apenas o necessário nas configurações do servidor.

```bash
co discord bot
co discord server list
```

## 4. Leia um canal

Use os IDs dos seus próprios resultados no lugar destes.

```bash
co discord channel list <server-id>
co discord channel history <channel-id>
```

## 5. Publique uma mensagem, com prévia antes

Sem `--yes`, nada é enviado. É isto que você deve pedir ao seu agente: uma prévia que você aprova.

```bash
co discord channel send <channel-id> "Release 2.1 is out"
co discord channel send <channel-id> "Release 2.1 is out" --yes
```

## 6. Dê a skill ao Claude Code e ao Codex

Depois, peça algo como "resuma as mensagens de hoje no canal de suporte".

```bash
co skills link --only co-discord
```

## Perguntas frequentes

### Quais comandos enviam na hora?

`co discord send` e `co discord reply`. Eles não têm prévia. Os comandos de servidor, canal, cargo, membro e convite têm, até você acrescentar `--yes`.

### Posso usar minha própria conta do Discord em vez de um bot?

O Discord proíbe automatizar uma conta pessoal e pode encerrá-la. Use um bot.

### O agente pode moderar um servidor?

Sim, dentro das permissões que você conceder. Ele pode listar membros, mudar cargos, aplicar castigos temporários e expulsar ou banir. Para mudar um cargo, o cargo do próprio bot precisa estar acima dele.

### Ele precisa de um endereço público?

Não. O bot se conecta ao Discord a partir do seu computador.

## Veja também

- [Referência do co discord](/cli/discord)
- [Conectar o Claude Code ou o Codex ao Slack](/guides/claude-code-slack)
- [Conectar um agente de IA a outros apps de chat](/guides/ai-agent-chat-apps)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
