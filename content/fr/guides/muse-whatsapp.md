---
title: "Muse et WhatsApp : discuter et lire les messages | ConnectOnion"
description: "Discuter avec Muse dans WhatsApp et lire une boîte de réception sont deux tâches différentes. Découvrez comment co whatsapp associe un numéro réservé à cet usage et quels risques vérifier d’abord."
heading: "Comment connecter Muse à WhatsApp ?"
lead: "Discuter avec Muse dans WhatsApp et lire une boîte de réception sont deux tâches différentes. Découvrez comment co whatsapp associe un numéro réservé à cet usage et quels risques vérifier d’abord."
source: "bbe2e69fa479"
anchors: ["decide-whether-to-link-a-number","link-the-dedicated-phone","check-one-incoming-message","do-i-need-a-muse-mcp-server-or-skill","faq","will-muse-answer-my-whatsapp-messages-automatically","can-i-link-only-one-group","related"]
---

Pour discuter avec Muse, commencez par la [page de Meta sur Muse](https://ai.meta.com/muse/). Vous n’avez pas besoin de ConnectOnion pour cela. Pour lire les messages WhatsApp entrants dans un terminal, `co whatsapp` associe un appareil connecté. La commande ne transfère pas les messages à Muse. Nous n’avons pas vérifié que Muse peut lancer la CLI.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Décidez s’il faut associer un numéro

Utilisez un numéro réservé à cet usage, jamais un numéro personnel ni le numéro principal d’un employé. L’appareil connecté peut voir toutes les discussions du compte. Automatiser le client grand public enfreint la politique WhatsApp Business Messaging, et Meta peut bannir le numéro. Lisez l’[avertissement de la CLI WhatsApp](/cli/whatsapp) avant l’association. Pour écrire à des clients, préférez l’API officielle WhatsApp Cloud.

## 2. Associez le téléphone réservé à cet usage

Installez d’abord libmagic (`brew install libmagic` sur macOS, `apt install libmagic1` sur Debian ou Ubuntu). Installez l’extra WhatsApp et démarrez le processus d’écoute. Sur ce téléphone, ouvrez Appareils connectés, choisissez Connecter un appareil et scannez le QR code du terminal. Laissez tourner le processus d’écoute.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen
```

## 3. Vérifiez un message entrant

Envoyez un message de test au numéro réservé. Dans un autre terminal de la même machine, vérifiez la connexion et prenez le message suivant de la file au format JSON. Vérifiez l’expéditeur et le texte avant de partager quoi que ce soit avec un agent. Aucune des deux commandes n’envoie de réponse.

```bash
co whatsapp check
co whatsapp receive
```

## 4. Me faut-il un serveur MCP ou un skill pour Muse ?

Commencez par la CLI de l’application dont vous avez besoin. Un agent qui a accès au shell peut la lancer directement. `co skills link` lie les skills fournis avec ConnectOnion à Claude Code et Codex. Cette commande ne configure pas Muse. Voir [CLI vs MCP](/guides/cli-vs-mcp).

## FAQ

### Muse répondra-t-il automatiquement à mes messages WhatsApp ?

Non. Le processus d’écoute place les messages dans une file locale. Un programme distinct devrait les lire et décider comment répondre.

### Puis-je n’associer qu’un seul groupe ?

L’association donne à l’appareil connecté l’accès aux discussions du compte. Un filtre de groupe sur la file ne peut pas limiter cet accès.

## À lire aussi

- [CLI WhatsApp](/cli/whatsapp)
- [Intégrations de Muse](/guides/muse-integrations)
- [Muse et WeChat](/guides/muse-wechat)

Mis à jour le 23 décembre 2026. Commandes vérifiées dans l’aide de la CLI ConnectOnion et dans les guides des applications. Nous n’avons pas testé le lancement de co depuis Muse.
