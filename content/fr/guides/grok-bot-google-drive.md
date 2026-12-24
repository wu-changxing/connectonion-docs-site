---
title: "Grok Bot et Google Drive en CLI | ConnectOnion"
description: "La documentation de Grok Bot liste Google Drive parmi les applications connectées. co gdrive télécharge et envoie des fichiers sur disque : un gros fichier n’a pas à passer par le contexte du modèle."
heading: "Comment utiliser Google Drive avec Grok Bot et co gdrive"
lead: "La documentation de Grok Bot liste Google Drive parmi les applications connectées. co gdrive télécharge et envoie des fichiers sur disque : un gros fichier n’a pas à passer par le contexte du modèle."
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

La page overview de Grok Bot cite Google Drive parmi les outils qu’un Bot peut connecter. À côté de cela, `co gdrive` liste, cherche, télécharge et envoie des fichiers Drive depuis un terminal après `co auth google`. Le téléchargement arrive sur le disque. Un document Google Docs devient du Markdown, une feuille Google Sheets devient un CSV, et les autres fichiers gardent leurs octets. Le fichier n’a pas à être collé dans le contexte du modèle : la taille du contexte ne limite donc pas le transfert. L’agent ne lit toujours que ce qu’il choisit d’ouvrir. Cette page ne promet pas de reprise d’envoi par morceaux : `co gdrive put` envoie un fichier local, et la documentation de la CLI Drive ne mentionne pas de reprise d’un envoi interrompu.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Sachez quelle voie Drive vous utilisez

La page [overview](https://docs.grok.com/grok-bot/overview) de Grok Bot indique que les Bots travaillent mieux quand vous connectez Slack, Notion, Google Drive, Teams et d’autres outils. Ce connecteur est celui de Grok Bot. `co gdrive` est la CLI de ConnectOnion. Utilisez la CLI quand le Bot peut lancer une commande sur une machine où `co` est installé et connecté à Google. La FAQ de Grok Bot précise qu’une commande ne s’exécute sur votre propre ordinateur que si vous l’autorisez. L’ordinateur cloud peut aussi lancer une commande, mais la connexion Google doit exister sur la machine qui lance `co`.

## 2. Installez co et connectez Google

Si vous vous êtes connecté avant l’ajout de Drive aux scopes, relancez `co auth google`. Un renouvellement de jeton ne peut pas ajouter Drive.

```bash
pip install connectonion
co init
co auth google
```

## 3. Trouvez un fichier

La recherche porte sur le début des mots du nom de fichier. Elle ne cherche pas dans le contenu du document.

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. Téléchargez sur le disque, puis lisez en local

Passez l’ID de liste affiché avec les lignes, ou un ID de fichier complet. Les octets sont écrits dans un fichier. Le modèle voit la sortie de la commande, et non le fichier entier, tant que rien ne lit ce fichier. Un fichier local qui porte déjà ce nom n’est pas écrasé.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Envoyez un fichier local

`co gdrive put` envoie le fichier à la racine de Drive et affiche le lien. Vérifiez d’abord le fichier. Si la réponse à un envoi se perd, listez Drive avant de recommencer, pour ne pas créer de doublon. Il ne s’agit pas d’une reprise d’envoi par morceaux documentée.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## FAQ

### Grok Bot se connecte-t-il déjà à Google Drive ?

Oui. La page overview publique de Grok Bot cite Google Drive parmi les outils à connecter. Cette page présente la voie de la CLI, pour les cas où une commande peut être lancée et où vous voulez le fichier sur le disque.

### Pourquoi télécharger le fichier au lieu de le coller dans le chat ?

Un téléchargement écrit le fichier en local. Le contexte du modèle n’a pas à contenir tout le fichier pour que le transfert aboutisse. L’agent doit tout de même lire le fichier local si la tâche demande son contenu.

### L’envoi est-il repris par morceaux ?

La documentation de la CLI Drive décrit la reprise du téléchargement pour les fichiers qui ont leurs propres octets. Elle ne mentionne pas de reprise d’envoi par morceaux. Ne supposez pas que `put` reprend un envoi interrompu.

### Dans quel format les fichiers Google Docs sont-ils téléchargés ?

En Markdown. Les fichiers Sheets deviennent un CSV de la première feuille. Les fichiers Slides et Drawings deviennent des PDF.

## À lire aussi

- [Connecter Claude Code ou Codex à Google Drive](/guides/claude-code-google-drive)
- [Référence de co gdrive](/cli/gdrive)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [中文版：Grok Bot 和 Google Drive](/zh/guides/grok-bot-google-drive)

Mis à jour le 23 décembre 2026. Les commandes ConnectOnion ont été vérifiées dans public/cli sur ce site (WeChat, Drive, Outlook) et dans l’aide de la version stable 1.9.8. Grok Bot, Muse et Claude Duet sont décrits d’après leurs pages publiques, dont les liens figurent ci-dessous. Nous n’avons pas fait tourner ces agents avec co pour cette page. Cette page ne compare ni le prix, ni la vitesse, ni la qualité des réponses.
