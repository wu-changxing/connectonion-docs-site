---
title: "Transférer des fichiers sur un NAS Synology sans SSH | ConnectOnion"
description: "Trouvez une facture via File Station en HTTPS, téléchargez le PDF et simulez l’envoi de la version corrigée."
heading: "Transférer des fichiers sur un NAS Synology sans SSH"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Utilisez Python 3.11 ou plus récent sur votre ordinateur. La lecture suffit pour télécharger. L’envoi exige le droit d’écriture sur la destination.

## 1. Ouvrir File Station

Remplacez l’URL et le nom du compte. Entrez le mot de passe à l’invite. Choisissez dans la liste un dossier à utiliser à la place de `/home/docs`.

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. Trouver le chemin exact

La recherche par nom inclut les sous-dossiers. Si chaque année contient un fichier invoice.pdf, vérifiez le chemin complet.

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. Télécharger et simuler le retour

Utilisez le chemin trouvé. Le point désigne le dossier local courant. Vérifiez la destination avant de retirer `--dry-run`.

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### SSH peut-il rester désactivé ?

Ces opérations passent par HTTPS. La commande `co syno service list` utilise SSH pour consulter les services.

## Guides associés

- [Serveur MCP Synology ou CLI : que choisir ?](/guides/synology-mcp)
- [Synology QuickConnect en CLI : accès et diagnostic](/guides/synology-quickconnect-cli)
- [Codex et NAS Synology : vérifier un PDF avant envoi](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code et NAS Synology](/guides/claude-code-synology)
