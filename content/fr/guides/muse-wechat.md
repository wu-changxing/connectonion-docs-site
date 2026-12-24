---
title: "Muse et WeChat : lire ses chats sur Mac | ConnectOnion"
description: "Les pages de Meta sur Muse citent WhatsApp, pas WeChat. Sur un Mac, co wechat peut lister vos propres discussions, les lire et y chercher. En lecture seule : il ne peut ni envoyer, ni répondre, ni supprimer."
heading: "Peut-on connecter Muse à WeChat ?"
lead: "Les pages de Meta sur Muse citent WhatsApp, pas WeChat. Sur un Mac, co wechat peut lister vos propres discussions, les lire et y chercher. En lecture seule : il ne peut ni envoyer, ni répondre, ni supprimer."
source: "87372d48ecd8"
anchors: ["check-what-muse-documents","know-the-limit-of-co-wechat","install-co-on-that-mac","capture-keys-only-after-you-accept-the-risk","use-a-terminal-agent-if-muse-cannot-run-the-command","faq","can-muse-connect-to-wechat","what-is-a-muse-wechat-link-skill","can-muse-reply-on-wechat-with-co-wechat","does-this-work-without-a-mac","related"]
---

Les pages publiques de Meta sur Muse indiquent que vous pouvez discuter avec Muse dans l’application Muse ou dans WhatsApp. Nous n’avons trouvé aucun connecteur WeChat natif sur ces pages. Les skills communautaires « Muse WeChat link » ne sont pas un connecteur documenté par Meta, et cette page n’en installe aucun. `co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS. L’aide de Muse pour Mac décrit les fichiers, les applications locales, ainsi que les clics et la saisie. Elle ne documente aucun terminal. Nous n’avons pas vérifié que Muse peut lancer `co wechat`. Si un agent peut lancer cette commande sur le Mac où WeChat pour Mac est connecté, c’est la même CLI en lecture seule qui s’applique.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Vérifiez ce que documente Muse

La [page produit](https://ai.meta.com/muse/) de Muse indique que vous discutez dans l’application Muse, sur mobile ou sur ordinateur, ou dans WhatsApp. [How Muse works with your Mac](https://www.meta.com/help/superintelligence/1126304576638594/) cite les fichiers, Messages d’Apple, Notes, Rappels, Mail et Calendrier, ainsi que les clics et la saisie. Aucune des deux pages ne cite WeChat. Une recherche sur « muse wechat link skill » mène à des projets communautaires. Ce ne sont pas des connecteurs Muse que nous avons vérifiés.

## 2. Connaissez la limite de co wechat

`co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS. Elle ne transforme pas Muse en contact WeChat et ne lit pas les discussions d’un iPhone.

## 3. Installez co sur ce Mac

WeChat pour Mac doit être installé et connecté.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Ne capturez les clés qu’après avoir accepté le risque

La première lecture demande l’accès complet au disque et `co wechat key capture`, qui exécute une copie re-signée de WeChat. Tencent ne prend pas cette méthode en charge. Toutes les étapes : [lire les discussions WeChat sur un Mac](/guides/claude-code-wechat).

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Utilisez un agent de terminal si Muse ne peut pas lancer la commande

Claude Code, Codex ou un autre agent doté d’un shell sur ce Mac peut lancer les mêmes commandes. Muse peut rester l’agent à qui vous parlez pour le reste. Ne supposez pas que l’app Mac de Muse saisira `co wechat` dans Terminal, sauf si vous l’avez vue le faire sur votre machine.

## FAQ

### Peut-on connecter Muse à WeChat ?

Les pages publiques de Meta sur Muse que nous avons consultées citent WhatsApp, pas WeChat. `co wechat` peut lire votre historique WeChat pour Mac quand une commande peut être lancée sur ce Mac. Il ne peut rien envoyer.

### Qu’est-ce qu’un skill « Muse WeChat link » ?

Des skills et des passerelles communautaires promettent une liaison WeChat pour Muse. Les pages produit de Meta ne les présentent pas comme un connecteur Muse natif, et nous ne les avons pas testés.

### Muse peut-il répondre sur WeChat avec co wechat ?

Non. `co wechat` ne peut ni envoyer, ni répondre, ni supprimer.

### Est-ce que cela marche sans Mac ?

Non. `co wechat` ne fonctionne que sur macOS.

## À lire aussi

- [Intégrations de Muse](/guides/muse-integrations)
- [Muse et WhatsApp](/guides/muse-whatsapp)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Grok Bot et WeChat](/guides/grok-bot-wechat)
- [Lire WeChat avec Claude Code ou Codex](/guides/claude-code-wechat)
- [中文版：Muse 如何接入微信](/zh/guides/muse-wechat)

Mis à jour le 23 décembre 2026. Les commandes ConnectOnion ont été vérifiées dans public/cli sur ce site (WeChat, Drive, Outlook) et dans l’aide de la version stable 1.9.8. Grok Bot, Muse et Claude Duet sont décrits d’après leurs pages publiques, dont les liens figurent ci-dessous. Nous n’avons pas fait tourner ces agents avec co pour cette page. Cette page ne compare ni le prix, ni la vitesse, ni la qualité des réponses.
