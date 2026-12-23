---
title: "CLI Google Drive pour Claude Code ou Codex | ConnectOnion"
description: "Utilisez la CLI Google Drive (CLI gdrive) depuis Claude Code ou Codex pour envoyer et télécharger de gros fichiers. Les Docs arrivent en Markdown ; les octets des fichiers restent hors du contexte du modèle."
heading: "Comment connecter Claude Code ou Codex à Google Drive"
lead: "Utilisez la CLI Google Drive (CLI gdrive) depuis Claude Code ou Codex pour envoyer et télécharger de gros fichiers. Les Docs arrivent en Markdown ; les octets des fichiers restent hors du contexte du modèle."
source: "8c871e5960c3"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","is-there-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","how-is-this-different-from-google-drive39s-mcp-server","is-there-a-skill-for-google-drive","related"]
---

Lancez `co auth google` une fois. Claude Code ou Codex peut ensuite utiliser cette CLI Google Drive, aussi appelée CLI gdrive : trouver des fichiers avec `co gdrive search`, les télécharger avec `co gdrive get` et en envoyer avec `co gdrive put`. La CLI lit et écrit le fichier local : un gros envoi ou téléchargement n’est donc limité ni par la taille d’un message MCP, ni par la fenêtre de contexte d’un modèle. Les téléchargements reprennent après une interruption. Un Google Doc se télécharge en Markdown et un Google Sheet en CSV, des formats qu’un agent de code lit directement. Vous ne créez aucun projet Google Cloud.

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

Utilisez l’ID complet d’un fichier, ou un numéro de ligne accompagné de l’ID de liste affiché au-dessus des lignes. Le fichier s’écrit sur le disque à mesure qu’il arrive. Si le téléchargement est interrompu, relancez la même commande pour le reprendre. Un fichier local existant n’est jamais remplacé ; la nouvelle copie reçoit un numéro dans son nom.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Demandez à votre agent

Liez les skills, puis essayez : « télécharge le brief du projet depuis mon Drive et transforme-le en liste de tâches ».

```bash
co skills link
```

## 6. Envoyez le résultat

`put` envoie immédiatement le fichier local avec le protocole d’envoi avec reprise de Drive : vérifiez-le d’abord.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## FAQ

### Existe-t-il une CLI Google Drive ?

`co gdrive` est une CLI Google Drive, aussi appelée CLI gdrive. Après `co auth google`, vous, Claude Code ou Codex pouvez chercher, télécharger et envoyer des fichiers depuis le terminal.

### Cette CLI gdrive peut-elle envoyer et télécharger de gros fichiers ?

Oui. `co gdrive get` écrit le fichier sur le disque à mesure qu’il arrive et reprend après une interruption. `co gdrive put` envoie le fichier local avec le protocole d’envoi avec reprise de Drive.

### Pourquoi utiliser la CLI plutôt que placer le fichier dans le contexte du modèle ?

La CLI lit et écrit directement le fichier local. Un gros envoi ou téléchargement n’est limité ni par la taille d’un message MCP, ni par la fenêtre de contexte d’un modèle.

### Dans quel format arrivent les fichiers Google ?

Les Docs deviennent du Markdown, les Sheets du CSV (première feuille seulement), les Slides et les Drawings du PDF. Les autres fichiers se téléchargent tels quels. Les dossiers et les Forms ne peuvent pas être téléchargés.

### ChatGPT peut-il l’utiliser aussi ?

Codex le peut, car il exécute des commandes sur votre ordinateur. ChatGPT dans un navigateur ne peut pas lancer `co` ; utilisez-y sa propre connexion à Google Drive.

### L’agent peut-il supprimer mes fichiers ?

`co gdrive rm` met immédiatement un fichier à la corbeille de Drive, qui le supprime au bout de 30 jours. Gardez l’approbation des commandes active si vous ne voulez pas que cela se fasse sans vous.

### Peut-il modifier une cellule dans un Google Sheet ?

Pas avec `co gdrive`, qui travaille sur des fichiers entiers. [co gsheet](/guides/claude-code-google-sheets), dans la préversion 1.9.9, lit et écrit des lignes.

### Quelle différence avec le serveur MCP de Google Drive ?

Un serveur MCP se configure dans chaque client. `co gdrive` est une commande unique que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Google Drive ?

Oui, `co-google`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co gdrive`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Google Drive](/cli/gdrive)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Laisser Claude Code ou Codex chercher, télécharger et envoyer des fichiers sur un NAS Synology](/guides/claude-code-synology)

Mis à jour le 23 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
