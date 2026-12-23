---
title: "Grok Bot et WeChat : lire ses chats sur Mac | ConnectOnion"
description: "Grok Bot n’a pas de connecteur WeChat dans sa documentation publique. Sur un Mac, co wechat peut lister vos propres discussions WeChat, les lire et y chercher. En lecture seule : il ne peut ni envoyer, ni répondre, ni supprimer."
heading: "Peut-on connecter Grok Bot à WeChat ?"
lead: "Grok Bot n’a pas de connecteur WeChat dans sa documentation publique. Sur un Mac, co wechat peut lister vos propres discussions WeChat, les lire et y chercher. En lecture seule : il ne peut ni envoyer, ni répondre, ni supprimer."
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

La documentation publique de Grok Bot ne liste pas de connecteur WeChat. Ce que vous pouvez faire aujourd’hui est plus limité. `co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS. La FAQ de Grok Bot précise qu’un Bot ne lance une commande sur votre ordinateur que si vous autorisez « Execution on this computer ». L’ordinateur cloud du Bot est une autre machine : il ne peut donc pas voir les fichiers de WeChat pour Mac. Ceci ne permet pas d’écrire à Grok Bot depuis WeChat, et ce n’est pas un bot WeChat.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Distinguez les deux usages de WeChat

« Grok Bot 接入微信 » (connecter Grok Bot à WeChat) peut vouloir dire écrire au Bot depuis WeChat, ou laisser le Bot lire des discussions que vous avez déjà. La page [overview](https://docs.grok.com/grok-bot/overview) de Grok Bot cite Slack, Notion, Google Drive, Teams et des outils personnalisés. Nous n’y avons pas trouvé WeChat. Les passerelles WeChat de tiers ne sont pas un connecteur documenté par Grok Bot, et cette page n’en configure aucune. Pour lire votre propre historique sur un Mac, utilisez `co wechat`.

## 2. Installez co sur le Mac où se trouve WeChat

WeChat pour Mac doit être installé et connecté. Python 3.11 ou une version plus récente.

```bash
pip install connectonion
co init
```

## 3. Autorisez le Bot à lancer une commande sur ce Mac

La [FAQ](https://docs.grok.com/grok-bot/faq) de Grok Bot indique que les Bots travaillent sur leur ordinateur cloud, et qu’un Bot ne lance une commande sur votre ordinateur que si vous l’autorisez dans Settings → Computer → Your computer. Par défaut, il demande à chaque fois. Gardez cette approbation activée. Ne collez pas le texte de vos discussions dans un ordinateur cloud en espérant que `co wechat` y voie votre Mac.

## 4. Préparez WeChat pour la lecture

macOS protège le dossier de WeChat. Donnez au terminal l’accès complet au disque, puis capturez les clés des bases de données. La capture des clés quitte WeChat et ouvre une copie temporaire re-signée. Tencent ne prend pas cette étape en charge. Lisez [les risques de la CLI WeChat](/guides/claude-code-wechat) avant de la lancer.

```bash
co wechat doctor
co wechat key capture
```

## 5. Listez, lisez et cherchez

Un numéro de ligne est valable 15 minutes. Le nom d’une discussion fonctionne aussi. Demandez au Bot de lancer ces commandes et de résumer le texte qu’elles affichent. Ce texte est envoyé au modèle qu’utilise le Bot.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## FAQ

### Peut-on connecter Grok Bot à WeChat ?

Pas avec un connecteur WeChat natif, d’après la documentation publique de Grok Bot que nous avons consultée. Si vous autorisez le Bot à lancer des commandes sur votre Mac, il peut lancer `co wechat` et lire des discussions. Il ne peut toujours ni envoyer, ni répondre, ni supprimer.

### Grok Bot peut-il répondre sur WeChat avec cet outil ?

Non. `co wechat` ne peut ni envoyer, ni répondre, ni supprimer.

### Est-ce que cela marche sur Windows ou sur un téléphone ?

Non. `co wechat` ne fonctionne que sur macOS, avec WeChat pour Mac.

### L’ordinateur cloud peut-il lire mon WeChat ?

Non. Ces discussions se trouvent dans WeChat pour Mac, sur votre Mac. L’ordinateur cloud n’a pas ce dossier.

## À lire aussi

- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Lire WeChat avec Claude Code ou Codex](/guides/claude-code-wechat)
- [Référence de co wechat](/cli/wechat)
- [中文版：Grok Bot 如何接入微信](/zh/guides/grok-bot-wechat)

Mis à jour le 23 décembre 2026. Les commandes ConnectOnion ont été vérifiées dans public/cli sur ce site (WeChat, Drive, Outlook) et dans l’aide de la version stable 1.9.8. Grok Bot, Muse et Claude Duet sont décrits d’après leurs pages publiques, dont les liens figurent ci-dessous. Nous n’avons pas fait tourner ces agents avec co pour cette page. Cette page ne compare ni le prix, ni la vitesse, ni la qualité des réponses.
