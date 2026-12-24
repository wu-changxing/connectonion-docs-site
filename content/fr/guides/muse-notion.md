---
title: "Comment obtenir une page Notion en Markdown pour Muse ? | ConnectOnion"
description: "Muse propose un connecteur Notion. Pour comparer deux versions en local, ouvrez la page partagée avec la CLI en lecture seule."
heading: "Comment obtenir une page Notion en Markdown pour Muse ?"
lead: "Muse propose un connecteur Notion. Pour comparer deux versions en local, ouvrez la page partagée avec la CLI en lecture seule."
source: "90562675262a"
anchors: ["install-connectonion","locate-the-project-plan","preview-markdown","do-i-need-mcp-or-a-muse-skill","faq","why-did-a-search-for-a-paragraph-fail","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Rechercher le projet

Choisissez l’espace de travail et partagez la page lors de l’autorisation. Remplacez Roadmap par une partie du titre.

```bash
co auth notion
co notion check
co notion search "Roadmap"
```

## 3. Prévisualiser le Markdown

Si la page apparaît ailleurs qu’en première position, adaptez le numéro de ligne. Relisez les blocs imbriqués avant tout partage.

```bash
co notion page 1 --md
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Pourquoi la recherche ignore-t-elle un extrait ?

Seuls les titres des pages et bases accessibles sont pris en compte. Vérifiez le partage.

## À lire aussi

- [Notion CLI](/cli/notion)
- [Muse × Google Drive](/guides/muse-google-drive)
