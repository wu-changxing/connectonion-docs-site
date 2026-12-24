---
title: "Bot Telegram pour Claude Code et Codex : notifications et réponses | ConnectOnion"
description: "Créez un bot Telegram avec BotFather, enregistrez son jeton, puis laissez Claude Code ou Codex envoyer des notifications ou répondre aux messages depuis votre ordinateur avec co telegram."
heading: "Bot Telegram pour Claude Code et Codex : envoyer des notifications et répondre aux messages"
lead: "Créez un bot Telegram avec BotFather, enregistrez son jeton, puis laissez Claude Code ou Codex envoyer des notifications ou répondre aux messages depuis votre ordinateur avec co telegram."
source: "924d5effb313"
anchors: ["install-connectonion","create-a-bot-and-save-its-token","check-the-bot","find-your-chat-id","send-a-message","let-claude-answer-messages","faq","do-i-need-a-server-or-a-webhook","why-does-the-bot-ignore-messages-in-a-group","what-if-my-computer-is-off","is-it-safe-to-let-claude-answer-everyone","do-i-need-a-telegram-mcp-server","is-there-a-skill-for-telegram","related"]
---

Créez un bot avec @BotFather dans Telegram, placez son jeton dans `~/.co/keys.env` sous le nom `TELEGRAM_BOT_TOKEN` et lancez `co telegram check`. Claude Code ou Codex peut alors envoyer des messages avec `co telegram send`. Pour que Claude réponde aux personnes qui écrivent au bot, lancez `co telegram consume -- claude -p`. L’envoi est stable ; la réception et la réponse sont expérimentales.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion

Les appels vont directement à Telegram avec votre propre bot : ils ne consomment aucun crédit OpenOnion.

```bash
pip install connectonion
```

## 2. Créez un bot et enregistrez son jeton

Écrivez à @BotFather, envoyez `/newbot` et répondez aux questions. Ajoutez au fichier env le jeton qu’il vous donne. Traitez-le comme un mot de passe.

```bash
# ~/.co/keys.env
TELEGRAM_BOT_TOKEN=123456789:your-token
```

## 3. Vérifiez le bot

Cette commande teste le jeton et n’envoie rien.

```bash
co telegram check
```

## 4. Trouvez votre ID de discussion

Un bot ne peut pas commencer une conversation. Envoyez-lui d’abord un message depuis votre propre compte Telegram, puis récupérez ce message dans la file. Le champ `chat` contient l’ID auquel envoyer.

```bash
co telegram receive
# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}
```

## 5. Envoyez un message

C’est le premier usage vraiment utile pour un agent de code : demandez-lui de vous écrire quand une longue tâche se termine.

```bash
co telegram send 4242 "The tests passed."
```

## 6. Laissez Claude répondre aux messages

`consume` lance une commande pour chaque message, avec le message sur l’entrée standard, et renvoie ce que la commande affiche. `--once` traite un seul message puis s’arrête : c’est le premier test le plus sûr.

```bash
co telegram consume --once claude -p
co telegram consume -- claude -p
```

## FAQ

### Me faut-il un serveur ou un webhook ?

Non. Le processus d’écoute demande les nouveaux messages à Telegram depuis votre ordinateur. Si le bot a déjà un webhook, ou si un second processus d’écoute utilise le même jeton, Telegram refuse celui-ci.

### Pourquoi le bot ignore-t-il les messages d’un groupe ?

Par défaut, Telegram ne transmet à un bot que les commandes, les mentions et les réponses qui lui sont adressées. Changez cela avec `/setprivacy` dans BotFather, puis ajoutez de nouveau le bot au groupe.

### Que se passe-t-il si mon ordinateur est éteint ?

Telegram conserve les messages non lus pendant une journée. Après une coupure plus courte, l’écoute rattrape son retard ; tout ce qui est plus ancien est perdu.

### Est-il prudent de laisser Claude répondre à tout le monde ?

Toute personne qui trouve le bot peut lui envoyer un prompt. Testez avec `--once`, et ne donnez pas à la commande l’accès à des fichiers ou à des comptes qu’un inconnu ne devrait pas atteindre.

### Me faut-il un serveur MCP Telegram ?

Non. `co telegram` est une commande ordinaire. `co telegram --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Telegram ?

Pas encore. Demandez à votre agent de lire `co telegram --help`, qui explique toutes les options.

## À lire aussi

- [CLI Telegram](/cli/telegram)
- [Connecter un agent IA à WhatsApp](/guides/ai-agent-whatsapp)
- [Connecter un agent IA à Telegram, Discord, Feishu ou aux SMS](/guides/ai-agent-chat-apps)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
