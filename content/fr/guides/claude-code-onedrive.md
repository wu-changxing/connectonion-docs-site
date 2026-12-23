---
title: "Connecter Claude Code ou Codex à OneDrive ou SharePoint | ConnectOnion"
description: "Donnez à Claude Code ou Codex un lien de partage OneDrive ou SharePoint. Il liste le dossier, télécharge un fichier et envoie le résultat depuis le terminal."
heading: "Comment connecter Claude Code ou Codex à OneDrive et SharePoint"
lead: "Donnez à Claude Code ou Codex un lien de partage OneDrive ou SharePoint. Il liste le dossier, télécharge un fichier et envoie le résultat depuis le terminal."
source: "5acaa7428b84"
anchors: ["install-the-preview-and-sign-in","copy-a-sharing-link","list-and-download","upload-a-file","ask-your-agent","faq","does-a-personal-microsoft-account-work","why-do-i-get-a-404-or-403-error","can-it-delete-files","can-it-search-my-whole-onedrive","do-i-need-a-onedrive-mcp-server","is-there-a-skill-for-onedrive","related"]
---

Lancez `co auth microsoft`, puis passez un lien de partage à `co onedrive`. Claude Code ou Codex peut lister le contenu du dossier, télécharger un fichier et en envoyer un nouveau. Tout part d’un lien : l’agent n’atteint que le dossier partagé et ne parcourt pas un drive entier. `co onedrive` fait partie de la préversion 1.9.9, pas encore de la version stable.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez la préversion et connectez-vous

Utilisez la connexion complète. `--core` exclut OneDrive.

```bash
pip install --pre connectonion
co init
co skills link
co auth microsoft
```

## 2. Copiez un lien de partage

Dans OneDrive ou SharePoint, partagez le dossier et copiez son lien. Un lien en lecture seule suffit pour lister et télécharger.

## 3. Listez et téléchargez

Gardez les guillemets : ces liens peuvent contenir des caractères que votre shell interprète. Un fichier local existant n’est jamais remplacé.

```bash
co onedrive ls "<share-link>"
co onedrive get "<share-link>" report.pdf --to ~/Downloads
```

![co onedrive --help présente ls et get comme étant en lecture seule, et put comme écrivant dans le dossier partagé](/guides-img/onedrive.png)

## 4. Envoyez un fichier

Le lien doit autoriser la modification. Si un fichier du même nom existe déjà, rien n’est envoyé, sauf si vous ajoutez `--replace`.

```bash
co onedrive put summary.pdf --to "<share-link>"
```

## 5. Demandez à votre agent

Par exemple : « Télécharge les trois rapports les plus récents depuis ce lien OneDrive, compare les totaux et enregistre un résumé ici. N’envoie rien. »

## FAQ

### Un compte Microsoft personnel fonctionne-t-il ?

Oui, si le lien lui donne accès. C’est différent de Teams, qui exige un compte professionnel ou scolaire.

### Pourquoi ai-je une erreur 404 ou 403 ?

Une erreur 404 signifie en général que le lien a été partagé avec le compte de quelqu’un d’autre. Une erreur 403 à l’envoi signifie que le lien est en lecture seule.

### Peut-il supprimer des fichiers ?

Non. Pour annuler un envoi, supprimez le fichier dans OneDrive ou SharePoint.

### Peut-il chercher dans tout mon OneDrive ?

Non. Il travaille avec le dossier ou le fichier auquel mène un lien.

### Me faut-il un serveur MCP OneDrive ?

Non. `co onedrive` est une commande ordinaire. `co onedrive --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour OneDrive ?

Pas encore. Demandez à votre agent de lire `co onedrive --help`, qui explique toutes les options.

## À lire aussi

- [Référence de co onedrive](/cli/onedrive)
- [Connecter Claude Code ou Codex à Google Drive](/guides/claude-code-google-drive)
- [Connecter Claude Code ou Codex à Microsoft Teams](/guides/claude-code-microsoft-teams)

Mis à jour le 23 décembre 2026. Nous avons vérifié chaque commande dans l’aide de ConnectOnion 1.9.9a5. Nous n’avons pas encore suivi cette page avec un lien réel.
