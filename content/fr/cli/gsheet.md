---
title: "CLI Google Sheets : lire et modifier des lignes (co gsheet) | ConnectOnion"
description: "Une CLI Google Sheets pour les scripts et les agents IA : lisez les lignes en JSON, ajoutez-en une ou modifiez-la par ses noms de colonnes. Dans la préversion 1.9.9."
heading: "CLI Google Sheets (`co gsheet`)"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Lisez et écrivez dans une feuille Google Sheets ligne par ligne, à partir de sa ligne d’en-têtes. Un agent peut ainsi ajouter une ligne ou changer un statut sans télécharger tout le fichier ni renvoyer une copie par-dessus le travail des personnes qui le modifient. La commande utilise la même connexion Google que `co gdrive` ; avec un accès à Drive en lecture seule, elle peut lire mais pas écrire.

## Commandes

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- Une feuille se désigne par une URL, un ID ou un titre exact. Un titre qui correspond à plusieurs fichiers Sheets est refusé, avec leurs ID.
- `read` affiche un objet JSON par ligne, avec `_row`, le numéro de ligne à donner à `update`. Les lignes vides sont omises. `--range A1:F50` lit plutôt les lignes brutes.
- `append` et `update` prennent les noms de colonnes de la ligne 1. Une colonne inconnue est refusée et rien n’est écrit. `update` ne change que les cellules nommées avec `--set`, et ne peut pas modifier la ligne 1.
- Les valeurs sont saisies comme si vous les tapiez dans la feuille : `=SUM(B2:B9)` reste une formule et `1200` devient un nombre.
