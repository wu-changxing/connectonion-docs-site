---
title: "CLI Google Drive : la CLI gdrive pour les gros fichiers | ConnectOnion"
description: "Une CLI Google Drive (CLI gdrive) pour envoyer et télécharger de gros fichiers. co gdrive get reprend après une interruption. Les fichiers restent sur le disque, hors des messages MCP et de la fenêtre de contexte du modèle."
heading: "CLI Google Drive (`co gdrive`)"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive` est une CLI Google Drive, aussi appelée CLI gdrive : listez, cherchez, téléchargez et envoyez des fichiers Drive depuis le terminal. C’est le même accès à Drive que celui de vos agents avec l’[outil GDrive](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md), sous forme de commande.

La CLI lit et écrit directement le fichier local : un gros envoi ou téléchargement n’est donc limité ni par la taille d’un message MCP, ni par la fenêtre de contexte d’un modèle. `co gdrive get` écrit le fichier sur le disque à mesure qu’il arrive et reprend après une interruption. `co gdrive put` envoie le fichier local avec le protocole d’envoi avec reprise de Drive.

L’implémentation de la version 1.8.4 utilise les réglages globaux par défaut. Sélectionnez un projet avec `co --env-file /absolute/project/.env gdrive list` ; voir [Choix de l’environnement](environment.md).

## Démarrage rapide

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

Chaque résultat affiche une commande suivante, même quand la sortie passe dans un pipe.

## Configuration

`co gdrive` a besoin d’un compte Google connecté avec le scope Drive :

```bash
co auth google
```

Drive a été ajouté aux scopes demandés **après** Gmail et Agenda. Si votre autorisation est antérieure, relancez une fois `co auth google` : renouveler un jeton ne peut pas élargir ses scopes, et un ancien jeton a donc tout sauf Drive. Si le cas se présente, la commande vous le dit exactement.

## Commandes

### `co gdrive` : fichiers récents

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

Chaque liste ou recherche affiche un ID de liste figée. Les numéros exigent `--listing <listing-id>` pour get, info ou rm ; les ID complets se passent du cache. L’ID est lié au compte confirmé par Drive et à la famille des fichiers, expire au bout de 15 minutes, et 128 listes au plus sont conservées. Des listes simultanées ou vides ne peuvent pas changer des lignes plus anciennes. Les anciens caches de « dernière liste » et les numéros seuls échouent désormais, au lieu de sélectionner un fichier qui pourrait être différent.

Les fichiers de la corbeille sont exclus.

### `co gdrive search <query>` : chercher par nom

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

Un point à connaître : Drive compare des **débuts de mots, pas n’importe quelle partie du nom**. Pour un fichier nommé `HelloWorld`, chercher `Hello` le trouve, `World` non. C’est le comportement de l’API, pas le nôtre.

### `co gdrive info <full-file-id>` : inspecter sans télécharger

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

Renvoie le compte confirmé par le fournisseur, l’ID du fichier résolu, son nom, son type MIME, sa date de modification, son lien web, `raw_size` (null si la taille est inconnue), le type et le suffixe d’export, et une taille d’export inconnue. Utilisez un ID complet, ou une ligne accompagnée de `--listing <listing-id>` issue de list ou search. Le JSON suit le schéma 1, avec status, complete, data, error et next_command. Le code de sortie 0 signifie que l’inspection est terminée, 1 un échec de l’opération, 2 une syntaxe incorrecte. La résolution des raccourcis est limitée à 20 étapes ; les boucles, les cibles absentes et la corbeille échouent. L’inspection ne télécharge aucun octet et ne change pas le partage. Elle ne vérifie pas si un destinataire peut ouvrir le lien. L’intégration Gmail contrôle que Drive et Gmail confirment le même compte avant de lire une pièce jointe depuis Drive.

### `co gdrive get <#>` : télécharger

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Les fichiers Google Docs, Sheets et Slides n’ont pas d’octets à eux : ils sont **exportés** au téléchargement et reçoivent l’extension correspondante :

| Dans Drive | Téléchargé en |
| --- | --- |
| Google Doc | Markdown (`.md`) |
| Google Sheet | CSV (`.csv`, première feuille) |
| Google Slides | PDF (`.pdf`) |
| Google Drawing | PDF (`.pdf`) |

Tout le reste se télécharge octet pour octet. Les dossiers et les formulaires Google Forms n’ont aucun format d’export : la commande échoue plutôt que d’écrire un fichier inutilisable. Les raccourcis mènent à ce qu’ils désignent.

Un fichier qui a ses propres octets, comme une vidéo, s’écrit sur le disque à mesure qu’il arrive :

- Il est écrit dans `NAME.part`, puis renommé en `NAME` seulement si sa taille et son md5 correspondent à ce qu’indique Drive. Un `.part` qui ne correspond pas est supprimé, et la commande le dit.
- Toutes les 5 secondes, une ligne sur stderr donne les octets reçus, le débit et le temps restant (`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`) ; stdout ne garde que le résultat. `--quiet` désactive ces lignes.
- Téléchargement interrompu ou tué ? Relancez la même commande : elle retrouve le `.part` et ne demande à Drive que le reste (`Range`).
- Après 60 secondes sans données, ou si la connexion tombe, elle se reconnecte à partir de ce qui est sur le disque, jusqu’à 5 fois de suite. Ensuite, elle s’arrête avec le code 1, indique où se trouve le `.part` et affiche la commande qui le reprend.

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

Un fichier existant n’est jamais remplacé : si le nom est pris (ou s’il s’agit d’un lien symbolique), le téléchargement est enregistré sous `name-1.ext`, `name-2.ext`, … et le chemin affiché indique lequel. Seul le dernier segment d’un nom Drive est utilisé : un fichier partagé sous le nom `../../.zshrc` arrive donc dans votre dossier `--to` sous le nom `.zshrc`.

Pour ajouter directement un fichier Drive à un brouillon Gmail non envoyé, gardez la liste Drive actuelle et utilisez son numéro de ligne :

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

La première forme lit le fichier et l’ajoute au brouillon Gmail sans écrire de copie locale. La forme avec lien ne modifie ni le contenu dans Drive ni les autorisations de partage.

### `co gdrive list --all` : tous les fichiers, avec leurs sommes de contrôle

`co gdrive list` affiche les 20 fichiers les plus récents. Avec `--all`, la commande parcourt toutes les pages, et des filtres réduisent la liste : `--type video` (ou image, audio, pdf, folder, doc, sheet, slides, ou un type MIME), `--in <folder-id>` pour un seul dossier, et `--mine` pour les fichiers dont ce compte est propriétaire. `--json` affiche un objet par fichier, avec `md5`, `sha256` et `owned_by_me` chaque fois que Drive les fournit ; `co gdrive info` les donne aussi.

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>` : est-il déjà dans Drive ?

Avant de supprimer des copies locales, vérifiez-les une par une. Un fichier est `on_drive` quand ce compte possède dans Drive un fichier de même nom, de même taille et de même md5 ; `shared_copy` quand les mêmes octets n’existent que dans le fichier de quelqu’un d’autre, qui disparaît si cette personne le supprime et n’est donc pas une sauvegarde ; `differs` quand un fichier de ce nom contient d’autres octets ; `missing` dans les autres cas. La commande ne fait que lire, et ne se termine avec le code 0 que si tous les fichiers sont `on_drive`.

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` et `co gdrive access <id>` : partager

`share` donne immédiatement à une personne l’accès à un fichier ou à un dossier, comme `reader` (par défaut), `commenter` ou `writer`. Drive lui envoie un e-mail, sauf avec `--no-notify`. `access` liste les personnes qui peuvent l’ouvrir, en lecture seule.

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>` : envoyer

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

Envoie le fichier à la racine de votre Drive et affiche le lien. La commande lit le fichier local et l’envoie avec le protocole d’envoi avec reprise de Drive : un gros envoi n’est donc limité ni par la taille d’un message MCP, ni par la fenêtre de contexte d’un modèle.

### `co gdrive rm <#>` : mettre à la corbeille

```bash
co gdrive rm 3 --listing <listing-id>
```

Déplace le fichier dans la corbeille de Drive. Il n’est **pas** supprimé définitivement : si c’était une erreur, restaurez-le depuis drive.google.com.

## Utilisation dans un pipe

Dans un terminal, vous obtenez un tableau Rich aux colonnes tronquées. Quand la sortie passe dans un pipe, chaque fichier tient sur une ligne séparée par des tabulations : `name`, `type`, `size`, l’**ID complet du fichier** et le **numéro de ligne** qu’utilise `get`. Les quatre colonnes d’origine gardent leur position ; le numéro de ligne est la cinquième :

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

Ces commandes affichent aussi une dernière ligne de conseil, qui n’est pas une ligne de fichier. Si vous analysez les lignes, gardez d’abord celles qui ont cinq champs séparés par des tabulations :

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

Le conseil nomme un ID complet. Les numéros de ligne restent en cinquième colonne et exigent l’ID de liste affiché. Écartez les lignes de métadonnées et de conseil quand vous analysez les lignes séparées par des tabulations.

## L’utiliser depuis un agent

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

Ou appelez l’outil directement :

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## Dépannage

| Code / résultat | Commande de récupération |
| --- | --- |
| 0, liste ou résultats de recherche | `co gdrive get <full-file-id>` |
| 0, recherche vide | `co gdrive list` |
| 1, autorisation manquante | `co auth google` |
| 1, ligne inconnue ou cache illisible | `co gdrive list` |
| 1, fichier à envoyer introuvable | `co gdrive put <path to an existing file>` |
| 1, échec du fournisseur, de la connexion ou des entrées-sorties locales | `co gdrive list` |
| 2, argument de téléchargement manquant | `co gdrive get --help` |

Le corps des erreurs du fournisseur n’est pas affiché. Une réponse perdue pendant un envoi ne prouve pas que l’envoi a échoué. Regardez la dernière liste avant d’envoyer de nouveau, pour éviter les doublons. La commande de récupération affichée reste visible dans un pipe.

- **« Google account not connected »** → lancez `co auth google`.
- **« Google Drive permission missing »** → votre jeton date d’avant la prise en charge de Drive ; relancez `co auth google` pour redonner votre consentement.
- **`No file #N in your last listing`** → le numéro est hors limites ou la liste a changé ; lancez `co gdrive` pour actualiser la numérotation.
- **Une recherche ne trouve pas ce que vous voyez dans Drive** → Drive compare des débuts de mots, pas des parties de mots. Essayez le début d’un mot du nom.

## FAQ

### `co gdrive` est-il une CLI Google Drive ?

Oui. `co gdrive` est la CLI Google Drive, ou CLI gdrive, de ConnectOnion. Après `co auth google`, vous pouvez chercher, télécharger et envoyer des fichiers depuis le terminal, ou laisser Claude Code ou Codex lancer les mêmes commandes.

### Cette CLI gdrive peut-elle envoyer et télécharger de gros fichiers ?

Oui. `co gdrive get` écrit le fichier sur le disque à mesure qu’il arrive, dans un fichier `.part`, reprend avec Range après une interruption, réessaie quand le transfert se bloque et vérifie la taille et le md5 avant de renommer le fichier. `co gdrive put` envoie le fichier local avec le protocole d’envoi avec reprise de Drive.

### Pourquoi utiliser la CLI plutôt que placer le fichier dans le contexte du modèle ?

La CLI lit et écrit le fichier local. Les octets du fichier n’ont pas à passer par un message MCP ni à occuper la fenêtre de contexte d’un modèle : ces limites ne s’appliquent donc pas à un gros envoi ou téléchargement.

## Voir aussi

- [`co gmail`](/cli/gmail) : le même principe pour votre boîte mail Gmail
- [Intégration Google](../integrations/google.md) : les scopes OAuth demandés
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
