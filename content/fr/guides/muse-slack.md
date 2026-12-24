---
title: "Comment préparer la relève avec Muse et Slack ? | ConnectOnion"
description: "Muse dispose d’un connecteur Slack. Pour récupérer les dix derniers messages à chaque prise de poste, utilisez la CLI expérimentale dans un script local."
heading: "Comment préparer la relève avec Muse et Slack ?"
lead: "Muse dispose d’un connecteur Slack. Pour récupérer les dix derniers messages à chaque prise de poste, utilisez la CLI expérimentale dans un script local."
source: "c9b682a29f0d"
anchors: ["install-connectonion","identify-the-channel","review-ten-messages","do-i-need-mcp-or-a-muse-skill","faq","why-is-a-private-channel-missing","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Identifier le canal

Configurez l’application Slack, invitez le bot et vérifiez l’espace de travail et le nom du canal.

```bash
co auth slack
co slack channels
```

## 3. Relire les alertes

Remplacez ops par ce nom. Les dix messages apparaissent dans l’ordre chronologique. Vérifiez le nombre de réponses avant de résumer un incident.

```bash
co slack history ops -n 10
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Pourquoi un canal privé manque-t-il ?

Votre accès ne s’étend pas au bot. Vérifiez son invitation et les autorisations de l’application.

## À lire aussi

- [Slack CLI](/cli/slack)
- [Muse × Telegram](/guides/muse-telegram)
