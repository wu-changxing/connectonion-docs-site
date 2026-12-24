---
title: "Claude Duet et WeChat : lire ses chats sur Mac | ConnectOnion"
description: "Les pages publiques de Claude Duet listent des applications connectées comme l’e-mail, le calendrier et les fichiers, mais pas WeChat. Sur un Mac, co wechat peut lire vos discussions. En lecture seule."
heading: "Peut-on connecter Claude Duet à WeChat ?"
lead: "Les pages publiques de Claude Duet listent des applications connectées comme l’e-mail, le calendrier et les fichiers, mais pas WeChat. Sur un Mac, co wechat peut lire vos discussions. En lecture seule."
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

Les pages publiques de Claude Duet décrivent un agent de travail proactif, avec des applications connectées, un ordinateur dans le cloud et une app Mac qui peut utiliser les applications et les dossiers que vous autorisez. Nous n’avons trouvé aucun connecteur WeChat natif sur ces pages. `co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS. L’aide de Claude Duet indique que l’app Mac peut utiliser les applications et lire les dossiers que vous autorisez. Elle ne documente aucun terminal pour `co wechat`. Nous n’avons pas vérifié que Duet peut lancer cette commande. Claude Code est une autre application : il peut lancer des commandes sur votre ordinateur, et c’est la voie suivie dans le [guide WeChat pour Claude Code](/guides/claude-code-wechat).

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Lisez la description que Duet donne de lui-même

La [page produit de Claude Duet](https://claude.com/product/claude-duet) indique que Duet travaille dans les applications que vous connectez, comme l’e-mail, le calendrier, le chat et les fichiers, et qu’il peut naviguer sur le web. [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) cite Gmail, Google Agenda, Google Drive, Slack et d’autres connecteurs, et précise que Duet tourne sur son propre ordinateur dans le cloud. WeChat ne figure pas dans ces listes.

## 2. Ne prenez pas Duet pour Claude Code

Claude Code tourne dans un terminal et peut exécuter `co wechat` sur un Mac. Duet est une application distincte. Son aide indique qu’il peut démarrer une session Claude Code. Cela ne veut pas dire que Duet lui-même fournit un connecteur WeChat.

## 3. Installez co sur le Mac où se trouve WeChat

`co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Ne lisez qu’après la capture des clés

Suivez les notes sur les risques du [guide de la CLI WeChat](/guides/claude-code-wechat) avant `co wechat key capture`. Ensuite, listez, lisez et cherchez.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Si Duet ne peut pas lancer la commande

Lancez les commandes vous-même, ou demandez à un agent qui dispose déjà d’un shell sur ce Mac. N’attendez pas de l’ordinateur cloud de Duet qu’il voie les fichiers de WeChat pour Mac.

## FAQ

### Peut-on connecter Claude Duet à WeChat ?

Pas avec un connecteur WeChat natif, d’après les pages de Claude Duet que nous avons consultées. Lire vos propres discussions est une autre tâche, qui demande `co wechat` sur un Mac.

### Duet peut-il envoyer un message WeChat avec cet outil ?

Non. `co wechat` ne peut ni envoyer, ni répondre, ni supprimer.

### Est-ce la même chose que Claude Code et WeChat ?

La CLI est la même. L’agent, non. Claude Code peut lancer des commandes dans le terminal. Nous n’avons pas vérifié que Claude Duet le peut.

### Est-ce que cela marche sur Windows ?

Non. `co wechat` ne fonctionne que sur macOS.

## À lire aussi

- [Lire WeChat avec Claude Code ou Codex](/guides/claude-code-wechat)
- [Grok Bot et WeChat](/guides/grok-bot-wechat)
- [Muse et WeChat](/guides/muse-wechat)
- [中文版：Claude Duet 如何接入微信](/zh/guides/claude-duet-wechat)

Mis à jour le 23 décembre 2026. Les commandes ConnectOnion ont été vérifiées dans public/cli sur ce site (WeChat, Drive, Outlook) et dans l’aide de la version stable 1.9.8. Grok Bot, Muse et Claude Duet sont décrits d’après leurs pages publiques, dont les liens figurent ci-dessous. Nous n’avons pas fait tourner ces agents avec co pour cette page. Cette page ne compare ni le prix, ni la vitesse, ni la qualité des réponses.
