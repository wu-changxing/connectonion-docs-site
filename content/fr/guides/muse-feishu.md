---
title: "Comment relier Muse à Feishu ou Lark ? | ConnectOnion"
description: "Nous n’avons trouvé aucun connecteur Feishu ou Lark dans les pages publiques de Meta sur Muse. Un bot peut recueillir les mentions sur votre poste."
heading: "Comment relier Muse à Feishu ou Lark ?"
lead: "Nous n’avons trouvé aucun connecteur Feishu ou Lark dans les pages publiques de Meta sur Muse. Un bot peut recueillir les mentions sur votre poste."
source: "21191cf5ca9d"
anchors: ["install-connectonion","authorize-the-bot","verify-a-mention","do-i-need-mcp-or-a-muse-skill","faq","can-i-read-an-entire-groups-history","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Autoriser le bot

Scannez le QR code et invitez le bot dans un groupe de test. Pour Lark, utilisez ses propres identifiants et remplacez la dernière ligne par `co lark listen`.

```bash
co auth feishu
co feishu listen
```

## 3. Vérifier la réception

Laissez tourner la commande et mentionnez le bot dans le groupe. Vérifiez le texte et l’expéditeur dans un second terminal. Pour Lark, lancez `co lark ls`.

```bash
co feishu ls
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Tout l’historique est-il disponible ?

La liste se limite aux messages en attente reçus par le bot. La consultation les laisse dans la file sans envoyer de réponse.

## À lire aussi

- [Feishu/Lark CLI](/cli/feishu)
- [Muse × Slack](/guides/muse-slack)
