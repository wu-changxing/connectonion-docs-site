---
title: "Connecter un agent IA à Telegram, Discord, Feishu ou aux SMS | ConnectOnion"
description: "Chaque application de chat devient une boîte de réception en fichiers : l’agent lit avec receive et répond avec reply. co telegram, co discord, co feishu, co lark et co sms. Connexion sortante, sans webhook public."
heading: "Comment connecter un agent IA à Telegram, Discord, Feishu ou aux SMS"
lead: "Chaque application de chat devient une boîte de réception en fichiers : l’agent lit avec receive et répond avec reply. co telegram, co discord, co feishu, co lark et co sms. Connexion sortante, sans webhook public."
source: "c7bb41be0828"
anchors: ["telegram","discord-experimental","feishu-or-lark","sms","answer-every-message-with-an-agent","faq","do-i-need-a-server-or-public-url","does-it-use-openonion-credits","which-verbs-are-the-same-across-apps","which-parts-are-experimental","related"]
---

À chaque application de chat correspond une commande `co` qui transforme un bot en boîte de réception faite de fichiers : `co telegram`, `co discord`, `co feishu` (et `co lark`) et `co sms`. `listen` maintient la connexion et écrit chaque message dans `~/.co/inbox/`, `receive` remet le suivant à l’agent sous forme de ligne JSON, et `reply` y répond. La connexion part de votre machine : vous n’avez ni serveur de webhooks à héberger, ni point d’accès public à ouvrir.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Telegram

Créez un bot avec @BotFather et placez son jeton dans `~/.co/keys.env` sous le nom `TELEGRAM_BOT_TOKEN`. L’envoi est stable ; l’écoute, la réception et la réponse sont expérimentales.

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram listen
co telegram receive
```

## 2. Discord (expérimental)

Créez une application sur discord.com/developers, ajoutez un bot et placez son jeton dans `~/.co/keys.env` sous le nom `DISCORD_BOT_TOKEN`. L’écoute passe par la Gateway de Discord, donc sans point d’accès public.

```bash
co discord check
co discord listen
co discord receive
```

## 3. Feishu ou Lark

`co auth feishu` affiche un QR code ; scannez-le et l’application du bot est créée dans votre propre tenant. Elle utilise la connexion longue du SDK officiel et fonctionne donc derrière un NAT.

```bash
pip install lark-oapi
co auth feishu
co feishu listen
```

## 4. SMS

Associez un téléphone Android équipé d’OpenOnion Messages. Le téléphone reçoit un identifiant qui ne permet que l’envoi vers la boîte ; les SMS sont déchiffrés en local.

```bash
co sms pair
co sms inbox --pending
```

## 5. Répondez à chaque message avec un agent

Toutes les boîtes de réception ont les mêmes verbes. `consume` lance une commande par message et répond avec ce qu’elle écrit sur stdout.

```bash
co telegram consume -- claude -p
co feishu consume -- claude -p
```

## FAQ

### Me faut-il un serveur ou une URL publique ?

Non. Pour Telegram, Discord et Feishu, c’est votre machine qui se connecte à la plateforme : tout fonctionne sur un ordinateur portable derrière un NAT.

### Est-ce que cela consomme des crédits OpenOnion ?

Telegram, Discord et Feishu appellent directement la plateforme avec votre propre bot : aucun crédit ni identifiant OpenOnion n’entre en jeu.

### Quels verbes sont communs à toutes les applications ?

`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log` et `consume`, sur Telegram, Discord, Feishu et Lark (et WhatsApp).

### Qu’est-ce qui est expérimental ?

`co discord` dans son ensemble, ainsi que l’écoute, la réception et la réponse sur Telegram. Les deux ont été testés avec des simulations, pas encore avec un vrai bot, et leur aide le précise.

## À lire aussi

- [Bot Telegram pour Claude Code et Codex](/guides/claude-code-telegram)
- [Bot Discord pour Claude Code et Codex](/guides/claude-code-discord)
- [Connecter Claude Code ou Codex à Slack sans serveur MCP](/guides/claude-code-slack)
- [CLI Feishu](/cli/feishu)
- [CLI SMS](/cli/sms)
- [Connecter un agent IA à WhatsApp](/guides/ai-agent-whatsapp)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
