---
title: "Comment repérer les pièces jointes dans Gmail pour Muse ? | ConnectOnion"
description: "Muse dispose d’un connecteur Gmail. Pour le pointage hebdomadaire des factures, un script local peut reprendre la même requête et traiter les identifiants des courriels."
heading: "Comment repérer les pièces jointes dans Gmail pour Muse ?"
lead: "Muse dispose d’un connecteur Gmail. Pour le pointage hebdomadaire des factures, un script local peut reprendre la même requête et traiter les identifiants des courriels."
source: "b8bd6d952b08"
anchors: ["install-connectonion","check-the-mailbox","find-this-weeks-unread-attachments","do-i-need-mcp-or-a-muse-skill","faq","does-the-search-download-attachments","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Vérifier le compte

Autorisez la boîte de facturation et comparez les objets des messages non lus avec Gmail.

```bash
co auth google
co gmail inbox --unread
```

## 3. Limiter la recherche aux sept derniers jours

Vérifiez le compte dans le JSON et retenez les identifiants utiles. Si l’objet suffit au classement, gardez le corps du message sur votre poste.

```bash
co gmail search "is:unread has:attachment newer_than:7d" --json
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Les fichiers sont-ils téléchargés ?

La recherche ne télécharge rien et préserve le statut non lu.

## À lire aussi

- [Gmail CLI](/cli/gmail)
- [Muse × Outlook](/guides/muse-outlook)
