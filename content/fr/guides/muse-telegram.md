---
title: "Comment tester la réception Telegram pour Muse ? | ConnectOnion"
description: "Les documents publics de Meta consultés ne citent aucun connecteur Telegram pour Muse. Essayez la réception expérimentale avec votre propre bot."
heading: "Comment tester la réception Telegram pour Muse ?"
lead: "Les documents publics de Meta consultés ne citent aucun connecteur Telegram pour Muse. Essayez la réception expérimentale avec votre propre bot."
source: "d5fb206eec37"
anchors: ["install-connectonion","prepare-a-test-bot","check-a-direct-message","do-i-need-mcp-or-a-muse-skill","faq","will-muse-reply-automatically","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Configurer le bot

Créez-le avec BotFather et suivez le guide de la CLI pour enregistrer TELEGRAM_BOT_TOKEN en local. Ne collez jamais ce jeton dans le chat.

```bash
co telegram check
co telegram listen
```

## 3. Envoyer un message privé

Laissez la commande active et envoyez une phrase au bot. Dans un autre terminal, vérifiez le texte et l’identifiant de l’expéditeur.

```bash
co telegram ls
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Muse répond-il automatiquement ?

La consultation n’envoie rien. Le bot ne peut pas parcourir vos échanges personnels.

## À lire aussi

- [Telegram CLI](/cli/telegram)
- [Muse × Feishu/Lark](/guides/muse-feishu)
