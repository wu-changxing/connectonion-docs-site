---
title: "Comment consulter Outlook pour Muse en gardant le statut non lu ? | ConnectOnion"
description: "Nous n’avons trouvé aucun connecteur Outlook dans les pages publiques de Meta sur Muse. La CLI permet de lire une consigne tout en la laissant non lue pour la relève."
heading: "Comment consulter Outlook pour Muse en gardant le statut non lu ?"
lead: "Nous n’avons trouvé aucun connecteur Outlook dans les pages publiques de Meta sur Muse. La CLI permet de lire une consigne tout en la laissant non lue pour la relève."
source: "40a7bcc5155f"
anchors: ["install-connectonion","select-the-work-account","read-one-message","do-i-need-mcp-or-a-muse-skill","faq","will-my-team-see-the-message-as-read","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Choisir le compte professionnel

Vérifiez les droits demandés par Microsoft et identifiez le message par sa date, son objet et son expéditeur.

```bash
co auth microsoft
co outlook inbox --unread
```

## 3. Consulter un seul courriel

Remplacez MESSAGE_ID par son identifiant complet. Retirez les signatures et coordonnées avant de transmettre un extrait à Muse.

```bash
co outlook read MESSAGE_ID
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Le statut restera-t-il inchangé ?

Cette commande le préserve. Une autre application de messagerie peut cependant le modifier.

## À lire aussi

- [Outlook CLI](/cli/outlook)
- [Muse × Google Calendar](/guides/muse-google-calendar)
