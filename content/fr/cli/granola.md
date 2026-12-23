---
title: "CLI Granola : lire ses résumés de réunion (co granola) | ConnectOnion"
description: "Une CLI Granola en lecture seule. Listez vos dossiers et notes personnels, et lisez un résumé de réunion en Markdown ou en JSON depuis le terminal."
heading: "CLI Granola (`co granola`)"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` lit les résumés de réunion générés dans vos dossiers Granola personnels, via l’API publique v1 de Granola. Toutes les commandes sont strictement en lecture seule : rien n’est modifié, ni dans Granola, ni sur le disque local.

## Configuration

Créez une clé d’API personnelle dans les réglages de Granola et enregistrez-la dans votre magasin chiffré ConnectOnion :

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` est recherchée dans l’ordre habituel de `co` : d’abord l’environnement du processus, puis le `.env` actif, puis le magasin chiffré `--secret`.

## Parcourir les dossiers et notes personnels

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

Seuls les dossiers personnels (`space_id: null`) sont listés ou lus ; les dossiers et notes des espaces partagés sont toujours refusés. Comme l’API de Granola inclut les dossiers enfants quand elle liste un dossier parent, interroger un dossier qui a des sous-dossiers exige `--include-children` (la commande vérifie alors que chaque dossier descendant est lui aussi personnel).

## Commandes JSON de source pour REM

`co granola` implémente le contrat de source CLI autonome (DD-081), avec une portée `--folder` explicite sur la ligne de commande et aucun couplage aux fichiers d’état internes de REM :

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` renvoie `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}`, du plus ancien `updated_at` au plus récent. `until` est relevé avant le début de la lecture : l’appelant peut donc passer `until` comme prochain `--since` sans manquer de modifications simultanées. Les notes supprimées sont exclues.
- `show --json` accepte `<id>` ou `granola:<id>` et renvoie `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}` en direct depuis Granola.

## Limites de confidentialité et codes de sortie

Les notes brouillon privées, les transcriptions mot à mot, les adresses e-mail des participants, l’audio et les pièces jointes multimédias sont retirés dès le client et ne sont jamais renvoyés. Tout titre ou résumé qui correspond à un motif connu de jeton d’accès est remplacé par `[withheld: possible credential]`.

- **Code de sortie `0`** : la lecture a réussi (y compris avec une liste vide).
- **Code de sortie `1`** : clé manquante ou rejetée, refus parce que la note est dans un espace partagé ou hors du dossier, limite de débit ou pagination incomplète (stderr affiche l’erreur et la commande de reprise `Next:` ; stdout n’émet aucun JSON partiel).
- **Code de sortie `2`** : argument CLI non valide (par exemple `--since` sans fuseau horaire).
