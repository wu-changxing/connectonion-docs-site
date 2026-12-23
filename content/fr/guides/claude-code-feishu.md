---
title: "Connecter Claude Code ou Codex à Feishu ou Lark | ConnectOnion"
description: "Scannez un QR code pour créer un bot Feishu ou Lark, puis laissez Claude Code ou Codex recevoir ses messages et y répondre depuis votre ordinateur. Sans URL publique."
heading: "Comment connecter Claude Code ou Codex à Feishu ou Lark"
lead: "Scannez un QR code pour créer un bot Feishu ou Lark, puis laissez Claude Code ou Codex recevoir ses messages et y répondre depuis votre ordinateur. Sans URL publique."
source: "4c85f85cbe00"
anchors: ["install-co-and-create-the-bot","add-the-bot-to-a-group-and-check-it","receive-and-reply","let-an-agent-answer","faq","do-i-need-a-server-or-a-public-address","should-i-use-co-feishu-or-lark-cli","can-it-edit-or-delete-messages","who-can-make-the-agent-do-things","do-i-need-a-feishu-mcp-server","is-there-a-skill-for-feishu","related"]
---

Lancez `co auth feishu` et scannez le QR code. Un bot est créé dans votre propre espace de travail Feishu ou Lark, et ses identifiants sont enregistrés sur votre ordinateur. Ajoutez le bot à un groupe : Claude Code ou Codex peut recevoir ses messages et répondre avec `co feishu`. Cette commande sert à converser avec un bot. Pour les documents, les calendriers et les approbations, [lark-cli](https://github.com/larksuite/cli), l’outil de Lark, va plus loin.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et créez le bot

Scannez le code avec Feishu ou Lark et approuvez. Pour utiliser un bot que vous avez déjà, ajoutez `--app-id cli_…`.

```bash
pip install connectonion
co init
co skills link
co auth feishu
```

![co feishu --help liste listen, receive, send, reply et consume, et indique que edit, delete et react ne sont pas implémentés](/guides-img/feishu.png)

## 2. Ajoutez le bot à un groupe et vérifiez-le

Mentionnez le bot dans le groupe ou envoyez-lui un message direct. S’il manque quelque chose, `check` l’indique.

```bash
co feishu check
```

## 3. Recevez et répondez

`receive` affiche le message suivant sur une ligne JSON. Utilisez son `id` pour répondre dans la même discussion.

```bash
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Laissez un agent répondre

`consume` lance une commande pour chaque message et renvoie ce qu’elle affiche. Commencez avec `--once`, qui traite un seul message.

```bash
co feishu consume --once claude -p
co feishu consume -- codex exec -
```

## FAQ

### Me faut-il un serveur ou une adresse publique ?

Non. Le bot se connecte depuis votre ordinateur : il cesse donc de répondre quand celui-ci est éteint ou en veille.

### Faut-il utiliser co feishu ou lark-cli ?

Utilisez `co feishu` quand un agent doit tenir une conversation avec les mêmes commandes que pour WhatsApp, Slack et Telegram. Utilisez lark-cli pour travailler avec des documents, des feuilles de calcul, des calendriers et des tâches.

### Peut-il modifier ou supprimer des messages ?

Pas encore sur Feishu ni sur Lark. Ces commandes refusent d’agir et n’envoient rien.

### Qui peut faire agir l’agent ?

Toute personne qui peut écrire au bot. Lancez `consume` avec un agent qui n’a que les accès que ces personnes devraient avoir.

### Me faut-il un serveur MCP Feishu ?

Non. `co feishu` est une commande ordinaire. `co feishu --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Feishu ?

Oui, `co-inbox`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co feishu`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [中文版：Codex、Claude Code 怎么接入飞书](/zh/guides/claude-code-feishu)
- [Référence de co feishu et co lark](/cli/feishu)
- [Connecter Claude Code ou Codex à Slack sans serveur MCP](/guides/claude-code-slack)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
