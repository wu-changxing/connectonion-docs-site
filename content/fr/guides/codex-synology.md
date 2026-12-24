---
title: "Codex et NAS Synology : vérifier un PDF avant envoi | ConnectOnion"
description: "Limitez Codex au dossier de livraison, localisez le PDF validé et simulez l’envoi de la nouvelle version sur le NAS."
heading: "Codex et NAS Synology : vérifier un PDF avant envoi"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

Conservez les originaux à part. Créez un compte DSM limité au dossier de livraison et testez-le dans le terminal de Codex.

## 1. Contrôler le compte soi-même

Gardez le mot de passe hors du chat. Arrêtez-vous si des partages inattendus apparaissent. Adaptez le chemin au projet.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. Demander une liste à Codex

Essayez cette consigne. Les noms peuvent parvenir au modèle. Utilisez des données autorisées.

```text
Avec co syno, cherche les PDF dans /delivery. Affiche uniquement les chemins et les tailles. Ne transfère, ne supprime et ne partage rien. Attends mon choix.
```

## 3. Simuler l’envoi

Préparez proof-v2.pdf en local et vérifiez son nom et sa destination. L’envoi réel exige le droit d’écriture et une action distincte après validation.

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### Pourquoi Codex ne voit-il aucun fichier ?

Vérifiez l’accès à la CLI, au profil et au NAS. Un environnement distant peut en être privé. Gardez les identifiants sur une machine de confiance.

## Guides associés

- [Serveur MCP Synology ou CLI : que choisir ?](/guides/synology-mcp)
- [Transférer des fichiers sur un NAS Synology sans SSH](/guides/synology-without-ssh)
- [Synology QuickConnect en CLI : accès et diagnostic](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code et NAS Synology](/guides/claude-code-synology)
