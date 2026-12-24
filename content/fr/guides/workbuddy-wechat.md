---
title: "WorkBuddy et l’historique WeChat sur Mac | ConnectOnion"
description: "Utilisez Claw pour confier des tâches depuis WeChat. Découvrez ce qu’il faut pour lire vos propres discussions sur un Mac, les risques pour votre compte et la façon dont REM traite les discussions approuvées."
heading: "WorkBuddy et WeChat : confier des tâches ou lire l’historique"
lead: "Utilisez Claw pour confier des tâches depuis WeChat. Découvrez ce qu’il faut pour lire vos propres discussions sur un Mac, les risques pour votre compte et la façon dont REM traite les discussions approuvées."
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**Pour confier des tâches depuis WeChat**, scannez le QR code dans Claw (微信助理), dans WorkBuddy pour ordinateur. Nous n’avons pas essayé cette configuration nous-mêmes. Le canal ne voit que les messages que vous envoyez à l’assistant.

**Pour lire des discussions existantes**, il vous faut un autre outil. WorkBuddy n’a aucun moyen intégré de lire l’historique WeChat personnel. La plupart des options tierces sont des outils MCP ou des skills pour Windows. Sur macOS, WorkBuddy pourrait utiliser la CLI `co wechat`, en lecture seule, s’il peut lancer des commandes de terminal sur ce Mac. Nous n’avons pas testé s’il le peut.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Scannez le QR code pour confier des tâches

Dans WorkBuddy pour ordinateur, cliquez sur votre avatar en bas à gauche, ouvrez les réglages de Claw et choisissez le canal WeChat. Scannez le code avec WeChat. Le [tutoriel de lancement de Tencent](https://ithome.com/0/931/431.htm) demandait WeChat 8.0.70 ou une version ultérieure sur iOS et précisait que le plugin ClawBot était déployé progressivement. Arrêtez-vous ici si vous voulez seulement confier des tâches.

## 2. Installez ConnectOnion

Pour l’historique des discussions, connectez-vous à WeChat sur votre propre Mac. `co wechat` lit vos propres discussions WeChat pour Mac depuis le terminal : liste, lecture, recherche et contacts. L’accès est en lecture seule. La commande ne peut ni envoyer, ni répondre, ni supprimer, et elle ne fonctionne que sur macOS. Seuls les messages stockés sur ce Mac sont disponibles. Tout texte que lit un agent est envoyé au modèle qu’il utilise. Ne choisissez que du contenu que vous avez le droit de partager.

```bash
pip install connectonion
```

## 3. Vérifiez l’accès dans votre terminal local

Regardez d’abord [ce que configure co init](/cli/init), REM compris. Dans Réglages Système → Confidentialité et sécurité → Accès complet au disque, activez votre terminal. Utilisez `doctor` pour vérifier l’accès et les clés enregistrées.

```bash
co init
co skills link
co wechat doctor
```

## 4. Réfléchissez au risque pour votre compte avant de capturer les clés manquantes

La capture des clés quitte WeChat et exécute une copie temporaire re-signée. Tencent ne prend pas cette méthode en charge, et ses conditions d’utilisation l’interdisent peut-être. Lisez d’abord le [détail des risques pour votre compte](/guides/claude-code-wechat). Si vous acceptez le risque, connectez-vous à la copie avec votre téléphone quand on vous le demande. Vous devrez peut-être capturer de nouveau les clés après avoir transféré l’historique depuis votre téléphone.

```bash
co wechat key capture
```

## 5. Vérifiez vous-même le groupe et la plage de messages

Lancez une commande à la fois. Listez les discussions récentes, puis remplacez 1 par le numéro du groupe pour lire les 50 derniers messages. Les numéros sont valables 15 minutes. La dernière commande cherche 合同 (contrat) dans toutes les discussions. Sautez-la pour vous en tenir à un seul groupe.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. Demandez à WorkBuddy un résumé du groupe

Si WorkBuddy peut lancer des commandes sur ce Mac, essayez de lui demander : « Lis uniquement les 50 derniers messages de Contract Review. Liste les modifications convenues, les responsables et les échéances. Inclus l’heure des messages et marque les détails manquants comme non confirmés. » Sinon, relisez la sortie vous-même et ne partagez que des extraits autorisés et expurgés.

## 7. REM et WeChat

[REM](https://rem.openonion.ai/zh/) (`co rem`), encore expérimental, utilise WeChat comme source pour construire une page par contact. La nuit ou à la demande, il lit les discussions autorisées et enregistre des notes locales qui renvoient aux messages. Il n’inclut que les groupes que vous sélectionnez et approuvez explicitement, et que les messages synchronisés sur ce Mac.

Vérifiez d’abord les sources. Si WeChat est déjà approuvé, prévisualisez les métadonnées des messages en attente avec la deuxième commande. L’aperçu ne lit aucun corps de message, n’appelle aucun modèle et n’écrit aucune note.

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. Mettez les notes à jour à la demande

Après avoir vérifié les permissions, lancez une nuit de travail. Cette commande traite aussi les sources approuvées autres que WeChat, appelle le modèle configuré et enregistre des notes.

```bash
co rem catchup --nights 1
```

## FAQ

### Pourquoi WeChat est-il absent quand j’essaie d’ajouter une source ?

Les commandes REM varient selon la version. La sortie de `co rem sources --help` que nous avons consultée liste WeChat, mais `co rem sources add --help` ne le mentionne pas. Vérifiez les sources prises en charge et les options d’approbation dans votre version installée.

### Pourquoi les messages de mon téléphone manquent-ils ?

Vérifiez que les messages ont été synchronisés avec WeChat pour Mac. Après un transfert, utilisez la [référence de la CLI WeChat](/cli/wechat) pour voir s’il existe de nouvelles bases de données dont les clés manquent.

## À lire aussi

- [Les façons de connecter WeChat à un agent IA](/guides/wechat-ai-agent)
- [Lire WeChat avec Claude Code ou Codex](/guides/claude-code-wechat)
- [Référence de la commande REM](/cli/rem)

Mis à jour le 23 décembre 2026. Commandes vérifiées dans la documentation de ConnectOnion et l’aide de REM. Nous n’avons testé avec WorkBuddy ni l’association par QR code, ni l’exécution locale de commandes.
