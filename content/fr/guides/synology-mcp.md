---
title: "Serveur MCP Synology ou CLI : que choisir ? | ConnectOnion"
description: "Comparez un serveur MCP Synology et co syno pour lister des dossiers partagés selon votre client et les droits du compte DSM."
heading: "Serveur MCP Synology ou CLI : que choisir ?"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

Un client limité aux outils MCP exige un serveur compatible. Avec un terminal, Claude Code, Codex et vos scripts peuvent interroger File Station via `co syno`.

## 1. Lister les dossiers via MCP

Le projet tiers [mcp-synology](https://pypi.org/project/mcp-synology/) traduit les appels en requêtes vers l’API DSM. Suivez sa notice, activez HTTPS et utilisez un compte dédié. Vérifiez les outils, demandez uniquement les noms des dossiers et refusez toute écriture.

## 2. Faire le même test dans le terminal

Installez le paquet sur votre ordinateur. Saisissez l’adresse HTTPS ou l’identifiant QuickConnect et utilisez le même compte. Un script peut lire le résultat JSON.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. Comparer les droits

Si les listes diffèrent, contrôlez le NAS, le compte DSM et les filtres avant d’élargir les droits. Évitez de publier les noms de clients dans les journaux.

## FAQ

### co syno est-il un serveur MCP ?

C’est une CLI. Pour un client limité à MCP, vérifiez comment le serveur choisi conserve les identifiants et quels outils il expose.

## Guides associés

- [Transférer des fichiers sur un NAS Synology sans SSH](/guides/synology-without-ssh)
- [Synology QuickConnect en CLI : accès et diagnostic](/guides/synology-quickconnect-cli)
- [Codex et NAS Synology : vérifier un PDF avant envoi](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code et NAS Synology](/guides/claude-code-synology)
