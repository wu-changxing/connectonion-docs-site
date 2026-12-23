---
title: "Agent CLI harness : la boîte à outils CLI des agents IA | ConnectOnion"
description: "Une boîte à outils CLI pour agents (agent CLI harness) réunit des outils en ligne de commande qu’un agent IA lance pour accéder aux e-mails, au chat, à un navigateur, aux fichiers et aux serveurs. Comment cela marche, et ce que contient ConnectOnion."
heading: "Qu’est-ce qu’une boîte à outils CLI pour agents ?"
lead: "Une boîte à outils CLI pour agents (agent CLI harness) réunit des outils en ligne de commande qu’un agent IA lance pour accéder aux e-mails, au chat, à un navigateur, aux fichiers et aux serveurs. Comment cela marche, et ce que contient ConnectOnion."
source: "61e2eb76c50e"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","faq","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
---

Une boîte à outils CLI pour agents, « agent CLI harness » en anglais, est un ensemble d’outils en ligne de commande qu’un agent IA lance pour accéder à de vrais services : e-mails, applications de chat, navigateur, fichiers et serveurs. Chaque capacité est une commande shell ordinaire : tout agent capable de lancer un shell peut donc l’utiliser, y compris Claude Code, Codex et les agents que vous construisez vous-même. Une personne peut lancer la même commande pour voir exactement ce que voit l’agent. ConnectOnion est une boîte à outils CLI open source pour agents, et toutes ses commandes commencent par `co`.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez la boîte à outils

ConnectOnion, en version stable 1.9.8, est un paquet Python (3.11 ou plus récent) qui installe la commande `co`.

```bash
pip install connectonion
```

## 2. Donnez une identité à l’agent

`co init` crée une paire de clés et une adresse 0x, vous connecte à OpenOnion avec $5 de crédits pour les modèles et donne une boîte mail à l’agent.

```bash
co init
```

## 3. Connectez les services dont il a besoin

Chaque service tient en une commande : `co auth google` pour Gmail, Agenda et Drive, `co auth microsoft` pour Outlook, `co whatsapp listen` pour WhatsApp, `co browser` pour un vrai navigateur.

```bash
co auth google
co gmail inbox
co browser go_to https://example.com
```

## 4. Confiez-la à votre agent de code

`co skills link` lie à Claude Code et Codex les skills fournis avec ConnectOnion : ils savent ainsi quelle commande `co` lancer.

```bash
co skills link
```

## 5. Voyez tout ce qu’elle sait faire

`co commands` affiche chaque commande et sous-commande avec un résumé d’une ligne. Il y a 42 commandes de premier niveau.

```bash
co commands
```

## FAQ

### Pourquoi des commandes plutôt qu’un SDK ?

Une commande fonctionne avec tout agent doté d’un shell, pas seulement avec les agents écrits dans un langage donné. Sa sortie est du texte que vous pouvez lire, rediriger et journaliser, et vous pouvez la lancer vous-même pour vérifier ce qu’a fait l’agent. ConnectOnion fournit aussi un SDK Python pour construire votre propre agent, et ce SDK expose les mêmes capacités sous forme d’outils.

### Quels agents peuvent utiliser une boîte à outils CLI ?

Tout agent capable de lancer des commandes shell : Claude Code, Codex, Cursor et les agents de code similaires, `co ai` de ConnectOnion, ou un script. `co skills link` ajoute les skills de ConnectOnion à Claude Code et Codex.

### À quoi la boîte à outils ConnectOnion se connecte-t-elle ?

Gmail, Google Agenda, Meet, Drive et YouTube ; les e-mails, contacts, calendrier et réunions Teams d’Outlook ; WhatsApp, Telegram, Discord, Feishu, Lark et les SMS ; un vrai navigateur connecté à vos comptes ; un NAS Synology ; des agents distants ; et des serveurs qui vous appartiennent. Elle donne aussi à l’agent sa propre adresse, sa boîte mail et sa mémoire.

### ConnectOnion est-il open source ?

Oui. Il est sous licence Apache-2.0. Le code source se trouve sur github.com/openonion/connectonion et le paquet est sur PyPI sous le nom connectonion.

## À lire aussi

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Toutes les commandes co](/cli)
- [Démarrage rapide](/quickstart)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Connecter Claude Code ou Codex à Outlook](/guides/claude-code-outlook)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
