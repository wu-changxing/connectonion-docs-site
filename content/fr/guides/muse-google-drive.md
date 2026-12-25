---
title: "Comment récupérer une vidéo volumineuse de Google Drive avec Muse ? | ConnectOnion"
description: "Muse propose un connecteur Google Drive. Pour le montage, la CLI écrit la vidéo sur disque. Le modèle reçoit uniquement le chemin que vous lui indiquez."
heading: "Comment récupérer une vidéo volumineuse de Google Drive avec Muse ?"
lead: "Muse propose un connecteur Google Drive. Pour le montage, la CLI écrit la vidéo sur disque. Le modèle reçoit uniquement le chemin que vous lui indiquez."
source: "f8ecf475a931"
anchors: ["install-connectonion","find-the-recording","save-the-right-file","do-i-need-mcp-or-a-muse-skill","faq","what-if-the-transfer-stops","related"]
---

## 1. Installer ConnectOnion

Avec Python 3.11 ou plus récent, lancez ces commandes vous-même ou confiez-les à un agent ayant accès au terminal de cette machine. Nous ignorons si le chat grand public de Muse peut exécuter co. [Muse Code](https://dev.meta.ai/docs/muse-code) est un agent de développement distinct.

```bash
pip install connectonion
co init
co commands
```

## 2. Retrouver la vidéo

Autorisez le compte qui a accès au fichier. Remplacez demo par le début d’un mot du nom de fichier.

```bash
co auth google
co gdrive search "demo"
```

## 3. Enregistrer sur le poste

Adaptez le numéro de ligne et remplacez LISTING_ID par l’identifiant de la liste. Retrouvez la vidéo dans Downloads.

```bash
co gdrive get 1 --listing LISTING_ID --to ~/Downloads
```

## 4. Faut-il un serveur MCP ou un skill dédié ?

La CLI suffit. Pour Muse et Muse Code, copiez le skill commun `connectonion-cli` dans `~/.muse/skills/` selon le [guide des intégrations](/guides/muse-integrations). Les autorisations restent à accorder. `co skills link` concerne Claude Code et Codex. [CLI et MCP](/guides/cli-vs-mcp)

## Questions fréquentes

### Que faire en cas de coupure ?

Gardez le fichier .part et relancez le transfert vers la même destination. Si la liste a expiré, remplacez `1 --listing LISTING_ID` par l’identifiant complet de la vidéo.

## À lire aussi

- [Google Drive CLI](/cli/gdrive)
- [Muse × Gmail](/guides/muse-gmail)
