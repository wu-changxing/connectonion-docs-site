---
title: "Connecter Grok Bot à Feishu ou Lark | ConnectOnion"
description: "Nous n’avons pas trouvé d’application Feishu ou Lark dans la documentation publique de Grok Bot. co feishu et co lark créent un bot, reçoivent les messages et y répondent. Le processus d’écoute tourne sur la machine qui maintient la connexion."
heading: "Comment connecter Grok Bot à Feishu ou Lark"
lead: "Nous n’avons pas trouvé d’application Feishu ou Lark dans la documentation publique de Grok Bot. co feishu et co lark créent un bot, reçoivent les messages et y répondent. Le processus d’écoute tourne sur la machine qui maintient la connexion."
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

Nous n’avons pas trouvé Feishu ni Lark dans la documentation des applications de Grok Bot que nous avons consultée. Elle liste des applications comme Gmail, Slack, Notion, Google Drive et Teams. `co feishu` est la CLI de ConnectOnion pour un bot Feishu : `co auth feishu` affiche un QR code, `co feishu listen` maintient la connexion, `receive` affiche le message suivant et `reply` y répond. `co lark` est le même outil pour Lark, avec ses propres identifiants. Un agent ne peut utiliser ces commandes que s’il peut les lancer sur la machine où le bot est connecté et où le processus d’écoute peut continuer de tourner. Cela ne permet pas de lire les documents, les calendriers ou les approbations de Feishu.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Vérifiez ce que documente Grok Bot

Les pages [overview](https://docs.grok.com/grok-bot/overview) et [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) de Grok Bot décrivent des applications connectées et un ordinateur dans le cloud. Feishu et Lark n’y sont pas cités. Cette page n’ajoute pas de connecteur personnalisé. Elle présente la CLI, qui a besoin d’un shell sur la machine où tourne `co`.

## 2. Créez le bot

Scannez le QR code avec Feishu ou Lark. L’application est créée dans votre organisation. Pour réutiliser un bot que vous avez déjà, ajoutez `--app-id cli_…`. Pour Lark hors de Chine, la même autorisation peut basculer vers Lark, et les commandes suivantes utilisent `co lark`.

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. Écoutez, recevez, répondez

Ajoutez le bot à un groupe et mentionnez-le, ou envoyez-lui un message direct. `listen` maintient la connexion. L’ordinateur doit rester allumé et ne pas se mettre en veille. `receive` affiche une ligne JSON. Répondez avec l’`id` du message.

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Laissez une commande répondre à un message

`consume --once` reçoit un message, lance la commande et renvoie ce qu’elle affiche. Toute personne qui peut écrire au bot peut déclencher cette commande : ne lui donnez que les accès que ces personnes devraient avoir.

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Utilisez co lark pour Lark

`co lark` utilise les mêmes verbes et ses propres `LARK_APP_ID` et `LARK_APP_SECRET`. Les commandes edit, delete et react ne sont pas implémentées pour Feishu ni pour Lark.

```bash
co lark check
co lark receive
```

## FAQ

### Grok Bot a-t-il un connecteur Feishu natif ?

Nous n’en avons pas trouvé dans la documentation publique de Grok Bot consultée pour cette page. `co feishu` est une CLI distincte.

### Me faut-il une URL publique ?

Non. C’est le processus d’écoute qui ouvre la connexion vers l’extérieur. Il s’arrête quand cet ordinateur est éteint ou en veille.

### Peut-il modifier des documents Feishu ?

Non. `co feishu` sert aux messages du bot. Pour les documents, les feuilles de calcul et les calendriers, utilisez les outils de Lark.

### Le Bot peut-il lancer cet outil sur son ordinateur cloud ?

Seulement si ConnectOnion y est installé, si le bot y est autorisé et si le processus d’écoute peut continuer d’y tourner. Une connexion faite sur votre ordinateur portable ne suit pas le Bot.

## À lire aussi

- [Connecter Claude Code ou Codex à Feishu ou Lark](/guides/claude-code-feishu)
- [Référence de co feishu et co lark](/cli/feishu)
- [Connecter Grok Bot à Gmail](/guides/grok-bot-gmail)
- [中文版：Grok Bot 接入飞书和 Lark](/zh/guides/grok-bot-feishu)

Mis à jour le 23 décembre 2026. Les commandes Feishu et Lark ont été vérifiées dans public/cli/feishu.md. Nous n’avons pas fait tourner Grok Bot avec co feishu pour cette page.
