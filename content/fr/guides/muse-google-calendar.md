---
title: "Comment vérifier une réunion Google Agenda pour Muse ? | ConnectOnion"
description: "Muse propose un connecteur Google Agenda. Pour préparer un ordre du jour par script, la CLI permet de retrouver une occurrence précise grâce à son identifiant."
heading: "Comment vérifier une réunion Google Agenda pour Muse ?"
lead: "Muse propose un connecteur Google Agenda. Pour préparer un ordre du jour par script, la CLI permet de retrouver une occurrence précise grâce à son identifiant."
source: "376498580dbe"
anchors: ["install-connectonion","check-todays-schedule","verify-the-next-meeting","do-i-need-mcp-or-a-muse-skill","faq","can-i-use-the-row-number","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Contrôler l’agenda principal

Autorisez le compte professionnel et comparez les rendez-vous du jour avec votre agenda.

```bash
co auth google
co gcalendar today
```

## 3. Ouvrir la bonne séance

Affichez les deux semaines à venir, puis remplacez EVENT_ID par l’identifiant voulu avant la seconde commande. Vérifiez l’heure et le fuseau horaire.

```bash
co gcalendar list --days 14
co gcalendar read EVENT_ID
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Puis-je utiliser le numéro de ligne ?

Utilisez l’identifiant de l’événement. Une invitation peut modifier l’ordre de la liste.

## À lire aussi

- [Google Calendar CLI](/cli/gcalendar)
- [Muse × Gmail](/guides/muse-gmail)
