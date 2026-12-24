---
title: "Connecter Claude Code ou Codex à Slack sans serveur MCP | ConnectOnion"
description: "Créez votre propre application Slack avec co auth slack, puis laissez Claude Code ou Codex lire l’historique des canaux, chercher des messages et répondre dans les fils. Sans URL publique."
heading: "Connecter Claude Code ou Codex à Slack sans serveur MCP"
lead: "Créez votre propre application Slack avec co auth slack, puis laissez Claude Code ou Codex lire l’historique des canaux, chercher des messages et répondre dans les fils. Sans URL publique."
source: "a8d8d02fc648"
anchors: ["install-connectonion","create-the-slack-app-and-paste-its-tokens","invite-the-bot-and-check-it","read-and-search","ask-your-agent","reply-to-a-message","faq","how-is-this-different-from-the-slack-mcp-server","can-the-bot-read-every-channel","can-it-edit-or-delete-messages-or-send-files","can-claude-answer-slack-messages-on-its-own","is-there-a-skill-for-slack","related"]
---

Lancez `co auth slack`. La commande affiche un lien qui crée une application Slack dans votre espace de travail, réglages déjà remplis, puis vous demande de coller ses jetons. Invitez le bot dans un canal : Claude Code ou Codex peut lire l’historique, chercher et répondre avec `co slack`. La connexion part de votre ordinateur : il ne vous faut ni URL publique, ni serveur. `co slack` est expérimental : testez-le d’abord dans un canal calme.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion

Les jetons Slack restent sur votre ordinateur et ne sont jamais envoyés à OpenOnion.

```bash
pip install connectonion
```

## 2. Créez l’application Slack et collez ses jetons

Ouvrez le lien affiché, choisissez votre espace de travail et créez l’application. Copiez ensuite le jeton du bot (`xoxb-`) depuis Install App, puis générez un jeton d’application (`xapp-`) avec `connections:write` sous Basic Information. La recherche a aussi besoin du jeton utilisateur (`xoxp-`). Slack affiche deux avertissements, sur un manifeste tiers et sur le Socket Mode ; les deux sont normaux.

```bash
co auth slack
```

## 3. Invitez le bot et vérifiez-le

Dans Slack, tapez `/invite @YourBot` dans chaque canal que le bot doit lire. `check` teste les jetons et nomme les permissions manquantes.

```bash
co slack check
co slack channels
```

## 4. Lisez et cherchez

Ces commandes ne font que lire. L’historique est accessible dans les canaux où se trouve le bot.

```bash
co slack history ops -n 20
co slack search "deploy failed" --in ops
```

## 5. Demandez à votre agent

Liez les skills, puis demandez par exemple à Claude Code ou Codex : « lis les 50 derniers messages de #ops et liste les questions ouvertes ».

```bash
co skills link
```

## 6. Répondez à un message

`receive` affiche sur une ligne JSON le prochain message envoyé au bot. `reply` répond dans le fil de ce message.

```bash
co slack receive
co slack reply <message-id> "On it."
```

## FAQ

### Quelle différence avec le serveur MCP de Slack ?

Le serveur MCP de Slack se connecte via votre client MCP et doit être approuvé par l’administrateur de votre espace de travail. `co slack` utilise une application Slack que vous créez, et l’agent l’appelle comme une commande shell. Votre espace de travail peut tout de même exiger une approbation pour installer une application.

### Le bot peut-il lire tous les canaux ?

Non. Il lit les canaux où il a été invité. La recherche, elle, utilise votre jeton utilisateur : elle trouve donc ce que vous pouvez voir dans Slack.

### Peut-il modifier ou supprimer des messages, ou envoyer des fichiers ?

Pas encore. Les commandes de modification, de suppression et de réaction refusent d’agir et n’envoient rien. Répondre avec un fichier ou une image n’est pas non plus possible sur Slack.

### Claude peut-il répondre tout seul aux messages Slack ?

Oui. `co slack consume -- claude -p` lance Claude pour chaque message adressé au bot et publie ce qu’il affiche. Toute personne qui peut écrire au bot peut alors lui donner des instructions : ne donnez à ce processus que les accès dont il a besoin.

### Existe-t-il un skill pour Slack ?

Oui, `co-slack`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co slack`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Slack](/cli/slack)
- [Connecter un agent IA à Telegram, Discord, Feishu ou aux SMS](/guides/ai-agent-chat-apps)
- [CLI vs MCP](/guides/cli-vs-mcp)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
