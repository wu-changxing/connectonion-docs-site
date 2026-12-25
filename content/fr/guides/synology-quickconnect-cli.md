---
title: "Synology QuickConnect en CLI : accès et diagnostic | ConnectOnion"
description: "Connectez le NAS avec son identifiant QuickConnect, vérifiez le profil et recherchez la cause d’une liste vide ou d’un délai dépassé."
heading: "Synology QuickConnect en CLI : accès et diagnostic"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

Copiez l’identifiant dans DSM. La CLI s’en sert pour trouver une adresse HTTPS sans passer par la page de connexion du navigateur.

## 1. Enregistrer un profil

Activez QuickConnect dans DSM et vérifiez l’accès à File Station. Remplacez YOUR_ID et alice. Saisissez le mot de passe et le code éventuel dans le terminal.

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. Vérifier le NAS

Précisez le profil pour éviter l’ancien choix par défaut. Si seul un projet manque, contrôlez ses droits dans DSM.

```bash
co syno --nas studio ls --json
```

## 3. Diagnostiquer un délai dépassé

Essayez l’adresse HTTPS sur le réseau local. Si elle fonctionne, vérifiez l’identifiant et le relais. Pour une autorité privée, consultez l’option de fichier CA dans l’aide.

```bash
co syno login --help
```

## FAQ

### La connexion est-elle toujours directe ?

Si la connexion HTTPS directe échoue, QuickConnect peut passer par un relais Synology. La vérification du certificat reste active.

## Guides associés

- [Serveur MCP Synology ou CLI : que choisir ?](/guides/synology-mcp)
- [Transférer des fichiers sur un NAS Synology sans SSH](/guides/synology-without-ssh)
- [Codex et NAS Synology : vérifier un PDF avant envoi](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code et NAS Synology](/guides/claude-code-synology)
