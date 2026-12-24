---
title: "CLI WeChat pour Codex et Claude Code : lire ses chats sur Mac"
description: "Lisez et résumez votre propre historique de discussion WeChat pour Mac avec Claude Code, Codex, OpenCode ou Hermes. En lecture seule, sur un Mac : co wechat ne peut ni envoyer, ni répondre, ni servir de bot WeChat."
heading: "Comment laisser Claude Code ou Codex lire vos discussions WeChat sur un Mac"
lead: "Lisez et résumez votre propre historique de discussion WeChat pour Mac avec Claude Code, Codex, OpenCode ou Hermes. En lecture seule, sur un Mac : co wechat ne peut ni envoyer, ni répondre, ni servir de bot WeChat."
source: "a181b58f3e34"
anchors: ["install-co","give-your-terminal-access","capture-the-database-keys","read-and-search-yourself-first","ask-your-agent","summarise-a-group-chat","faq","can-i-control-codex-or-claude-code-from-wechat-with-this","can-my-account-be-banned-for-this","does-it-work-on-windows-iphone-or-android","why-are-some-messages-missing","do-my-chats-go-to-openonion","do-i-need-a-wechat-mcp-server","is-there-a-skill-for-wechat","related"]
---

Sur un Mac, `co wechat` lit votre propre historique de discussion WeChat dans les fichiers que WeChat conserve sur votre ordinateur. Claude Code, Codex et d’autres agents peuvent alors y chercher, lire une discussion et la résumer. L’accès est en lecture seule : la commande ne peut ni envoyer un message, ni répondre automatiquement, ni vous laisser piloter Claude Code depuis WeChat. L’installation demande l’accès complet au disque et une capture de clés, qui exécute une copie re-signée de WeChat : lisez cette étape avant de commencer.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

WeChat pour Mac doit être installé et connecté.

```bash
pip install connectonion
co init
co skills link
```

![co wechat --help liste read, search et contacts, et précise que rien n’est envoyé](/guides-img/wechat.png)

## 2. Donnez l’accès à votre terminal

macOS protège le dossier de WeChat. Dans Réglages Système, ouvrez Confidentialité et sécurité, puis Accès complet au disque, et activez votre application de terminal. `doctor` vous dit ce qui manque encore.

```bash
co wechat doctor
```

## 3. Capturez les clés des bases de données

WeChat chiffre chaque base de discussions. Cette commande demande d’abord votre accord, puis quitte WeChat et ouvre une copie temporaire re-signée sous le débogueur d’Apple. Vous vous connectez à cette copie avec votre téléphone, les clés sont enregistrées dans `~/.co/wechat/keys.json` et la copie est supprimée. **Tencent ne prend pas cette méthode en charge, et ses conditions d’utilisation ne l’autorisent peut-être pas.** À vous de décider si vous acceptez ce risque pour votre compte.

```bash
co wechat key capture
```

## 4. Lisez et cherchez d’abord vous-même

La première commande liste les discussions récentes avec des numéros. Un numéro est valable 15 minutes ; le nom d’une discussion fonctionne aussi.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Demandez à votre agent

Par exemple : « Utilise co wechat pour lire les 100 derniers messages du groupe Projet Lanterne et liste les tâches ouvertes. » Ce que lit l’agent est envoyé au modèle d’IA que vous utilisez : choisissez donc des discussions que vous avez le droit de partager.

## 6. Résumez une discussion de groupe

Demandez le résumé d’une discussion que vous nommez, par exemple : « résume les messages d’aujourd’hui dans Projet Lanterne et liste les questions en suspens ». L’agent lit cet historique avec `co wechat` et rédige le résumé. Il ne peut toujours pas publier ce résumé dans WeChat.

## FAQ

### Puis-je piloter Codex ou Claude Code depuis WeChat avec cet outil ?

Non. `co wechat` ne fait que lire et ne répond jamais. Pour écrire à un agent depuis WeChat, voir [comment connecter WeChat à Codex, Claude Code, Hermes ou OpenClaw](/guides/wechat-ai-agent).

### Mon compte peut-il être banni à cause de cela ?

Nous ne pouvons pas promettre le contraire. `co wechat` lit des fichiers sur votre Mac et n’envoie rien. Le risque vient de la capture des clés, qui exécute une copie re-signée de WeChat que Tencent ne prend pas en charge.

### Fonctionne-t-il sur Windows, iPhone ou Android ?

Non. Il lit les fichiers de WeChat pour Mac.

### Pourquoi certains messages manquent-ils ?

`co wechat` ne lit que les bases dont il possède la clé : une recherche peut donc être incomplète. WeChat ajoute de nouvelles bases, par exemple quand vous transférez l’historique depuis votre téléphone. La dernière ligne de la liste indique combien il a pu en ouvrir. Relancez `co wechat key capture` s’il manque une clé.

### Mes discussions sont-elles envoyées à OpenOnion ?

Les fichiers sont lus sur votre Mac. Le texte que lit votre agent est transmis au modèle d’IA de cet agent ; il ne s’agit du service d’OpenOnion que si vous utilisez un modèle `co/`.

### Me faut-il un serveur MCP WeChat ?

Non. `co wechat` est une commande ordinaire. `co wechat --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour WeChat ?

Pas encore. Demandez à votre agent de lire `co wechat --help`, qui explique toutes les options.

## À lire aussi

- [中文版：让 Codex、Claude Code 读取微信聊天记录](/zh/guides/claude-code-wechat)
- [Transférer une session entre Claude Code et Codex](/guides/claude-code-codex-handoff)
- [WorkBuddy et l’historique WeChat](/guides/workbuddy-wechat)
- [Connecter WeChat à Codex, Claude Code, Hermes ou OpenClaw](/guides/wechat-ai-agent)
- [Connecter un agent IA à WhatsApp](/guides/ai-agent-whatsapp)
- [CLI WeChat](/cli/wechat)

Mis à jour le 22 décembre 2026. Les commandes et leurs effets ont été vérifiés dans l’aide de ConnectOnion 1.9.8 et 1.9.9a5. Nous n’avons pas refait la capture des clés pour cette page.
