---
title: "Connecter Claude Code ou Codex à Google Drive | ConnectOnion"
description: "Claude Code ou Codex trouve, télécharge et envoie des fichiers Google Drive. Les Google Docs arrivent en Markdown et les Sheets en CSV, prêts à être lus par un agent."
heading: "Comment connecter Claude Code ou Codex à Google Drive"
lead: "Claude Code ou Codex trouve, télécharge et envoie des fichiers Google Drive. Les Google Docs arrivent en Markdown et les Sheets en CSV, prêts à être lus par un agent."
source: "94827de5c78d"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","related"]
---

Lancez `co auth google` une fois. Claude Code ou Codex peut ensuite trouver des fichiers avec `co gdrive search`, les télécharger avec `co gdrive get` et en envoyer avec `co gdrive put`. Un Google Doc se télécharge en Markdown et un Google Sheet en CSV, des formats qu’un agent de code lit directement. Vous ne créez aucun projet Google Cloud.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion et connectez-vous

Sautez `co init` si vous l’avez déjà lancé sur cet ordinateur.

```bash
pip install connectonion
co init
```

## 2. Connectez votre compte Google

La même connexion couvre Gmail, Agenda et YouTube. Si vous avez connecté Google avant l’ajout de Drive, relancez la commande une fois : une ancienne connexion ne peut pas obtenir seule un nouvel accès.

```bash
co auth google
```

## 3. Trouvez un fichier

La recherche porte sur le début des mots du nom de fichier. Pour un fichier nommé HelloWorld, « Hello » le trouve, « World » non. Elle ne cherche pas dans le contenu des documents.

```bash
co gdrive search "Q3 budget"
```

## 4. Téléchargez-le

Utilisez l’ID complet d’un fichier, ou un numéro de ligne accompagné de l’ID de liste affiché au-dessus des lignes. Un fichier local existant n’est jamais remplacé ; la nouvelle copie reçoit un numéro dans son nom.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Demandez à votre agent

Liez les skills, puis essayez : « télécharge le brief du projet depuis mon Drive et transforme-le en liste de tâches ».

```bash
co skills link
```

## 6. Envoyez le résultat

`put` envoie le fichier immédiatement : vérifiez-le d’abord.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## FAQ

### Dans quel format arrivent les fichiers Google ?

Les Docs deviennent du Markdown, les Sheets du CSV (première feuille seulement), les Slides et les Drawings du PDF. Les autres fichiers se téléchargent tels quels. Les dossiers et les Forms ne peuvent pas être téléchargés.

### ChatGPT peut-il l’utiliser aussi ?

Codex le peut, car il exécute des commandes sur votre ordinateur. ChatGPT dans un navigateur ne peut pas lancer `co` ; utilisez-y sa propre connexion à Google Drive.

### L’agent peut-il supprimer mes fichiers ?

`co gdrive rm` met immédiatement un fichier à la corbeille de Drive, qui le supprime au bout de 30 jours. Gardez l’approbation des commandes active si vous ne voulez pas que cela se fasse sans vous.

### Peut-il modifier une cellule dans un Google Sheet ?

Pas avec `co gdrive`, qui travaille sur des fichiers entiers. [co gsheet](/guides/claude-code-google-sheets), dans la préversion 1.9.9, lit et écrit des lignes.

## À lire aussi

- [Référence de co gdrive](/cli/gdrive)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Connecter Claude Code ou Codex à un NAS Synology](/guides/claude-code-synology)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
