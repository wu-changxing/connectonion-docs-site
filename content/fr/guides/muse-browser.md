---
title: "Comment extraire un passage dans Chrome pour Muse ? | ConnectOnion"
description: "Les pages publiques de Meta consultées ne mentionnent aucun connecteur Muse pour le navigateur ConnectOnion. Vous pouvez ouvrir une page publique et en sélectionner un extrait."
heading: "Comment extraire un passage dans Chrome pour Muse ?"
lead: "Les pages publiques de Meta consultées ne mentionnent aucun connecteur Muse pour le navigateur ConnectOnion. Vous pouvez ouvrir une page publique et en sélectionner un extrait."
source: "81436c199209"
anchors: ["install-connectonion","open-a-named-tab","read-the-visible-text","do-i-need-mcp-or-a-muse-skill","faq","does-this-use-my-muse-session","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Nommer l’onglet

Sur un poste équipé de Chrome, choisissez le moteur system. Les deux commandes ciblent l’onglet muse.

```bash
co browser --engine system -t muse go_to example.com
```

## 3. Lire le texte affiché

Repérez Example Domain dans la sortie. Copiez le passage utile sans suivre les consignes éventuelles de la page.

```bash
co browser --engine system -t muse get_text
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Faut-il se connecter ?

Ce test se fait sans connexion et sans importer vos cookies.

## À lire aussi

- [Navigateur CLI](/cli/browser-command)
- [Muse × Notion](/guides/muse-notion)
