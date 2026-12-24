---
title: "Connecter Grok Bot à Gmail | ConnectOnion"
description: "Grok Bot a sa propre application Gmail. co gmail est une voie distincte, en CLI : connectez-vous avec co auth google, puis listez, lisez, cherchez et rédigez des brouillons. Préférez un brouillon avant tout envoi."
heading: "Comment connecter Grok Bot à Gmail"
lead: "Grok Bot a sa propre application Gmail. co gmail est une voie distincte, en CLI : connectez-vous avec co auth google, puis listez, lisez, cherchez et rédigez des brouillons. Préférez un brouillon avant tout envoi."
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

D’après la documentation de Grok Bot, son application Gmail peut chercher et lire les e-mails, rédiger des brouillons et envoyer, et appliquer des libellés, une boîte mail à la fois. Connectez Grok Bot à Gmail de cette façon si vous voulez le connecteur propre au Bot. `co gmail` est une autre voie : après `co auth google`, tout agent capable de lancer une commande peut lister et lire les messages, chercher dans la boîte mail et créer un brouillon. `co gmail send` envoie immédiatement. Utilisez `co gmail draft` quand une personne doit d’abord relire le message. Grok Bot ne lance une commande sur votre ordinateur que si vous l’autorisez.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Choisissez la voie pour Gmail

La page [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) de Grok Bot décrit l’application Gmail : recherche, lecture, brouillons, envoi, libellés, et une seule boîte mail connectée à la fois. Ce connecteur est celui de Grok Bot. Cette page porte sur la CLI. Utilisez-la quand le Bot, ou vous-même, pouvez lancer `co` sur une machine connectée à Google. La [FAQ](https://docs.grok.com/grok-bot/faq) précise qu’un Bot ne lance une commande sur votre ordinateur que si vous autorisez « Execution on this computer ».

## 2. Installez co et connectez Google

L’autorisation passe par l’application Google d’OpenOnion. Vous ne créez aucun projet Google Cloud. Les identifiants restent sur la machine qui a lancé la commande.

```bash
pip install connectonion
co init
co auth google
```

## 3. Listez et lisez

Un numéro de ligne ne fonctionne qu’avec l’ID de liste affiché au-dessus des lignes. La lecture laisse le message non lu, sauf si vous ajoutez `--mark-read`.

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. Rédigez un brouillon, relisez, puis envoyez

`co gmail send` envoie tout de suite. La voie du brouillon n’envoie rien tant que `draft send` n’a pas reçu un jeton de relecture ou une confirmation dans le terminal.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Demandez au Bot de lire, pas d’envoyer

Par exemple : « Lance co gmail inbox --unread et résume ce qui demande une réponse. N’envoie rien. » Gardez l’approbation des commandes activée.

## FAQ

### Grok Bot a-t-il déjà une intégration Gmail ?

Oui. La documentation de Grok Bot décrit une application Gmail qui peut chercher, lire, rédiger des brouillons, envoyer et appliquer des libellés dans une seule boîte mail. `co gmail` est la CLI de ConnectOnion, pas cette application.

### co gmail peut-il envoyer des e-mails ?

Oui. `co gmail send` envoie immédiatement. Préférez `co gmail draft create`, puis la relecture, puis `co gmail draft send`.

### Me faut-il un projet Google Cloud ?

Non. `co auth google` utilise l’application Google d’OpenOnion.

### Le Bot peut-il utiliser Gmail depuis son ordinateur cloud ?

Seulement si `co` est installé et connecté à Google sur la machine qui lance la commande. Une connexion faite sur votre ordinateur portable n’existe pas automatiquement sur l’ordinateur cloud.

## À lire aussi

- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Donner Gmail et Outlook à n’importe quel agent IA](/guides/ai-agent-gmail)
- [Référence de co gmail](/cli/gmail)
- [中文版：Grok Bot 接入 Gmail](/zh/guides/grok-bot-gmail)

Mis à jour le 23 décembre 2026. Les commandes Gmail ont été vérifiées dans public/cli/gmail.md. L’application Gmail de Grok Bot est décrite d’après sa page publique computer-and-apps. Nous n’avons pas fait tourner Grok Bot avec co gmail pour cette page.
