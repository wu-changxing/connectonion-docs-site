---
title: "Google Sheets CLI (gsheet CLI) pour lire, ajouter et modifier des lignes | ConnectOnion"
description: "Dans le terminal ou avec un agent IA, listez les feuilles, lisez le JSON par nom de colonne, filtrez avec --where, ajoutez une ligne et modifiez des cellules. En préversion 1.9.9 uniquement."
heading: "Google Sheets CLI (co gsheet)"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## Démarrage rapide avec gsheet CLI

Installez la préversion 1.9.9 et connectez-vous dans le navigateur. Si vous utilisez déjà `co gdrive`, passez la commande `co auth google`.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## Commandes

Indiquez l’URL, l’identifiant ou le titre exact. Ici, le classeur s’appelle `Orders`. Les en-têtes servent de clés JSON pour chaque ligne. Avec `--range`, vous obtenez les valeurs brutes.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

Vérifiez le numéro de commande et relevez le numéro de ligne dans `_row`. **`append` et `update` écrivent immédiatement, sans aperçu.** Testez ces exemples séparément sur une copie et remplacez `7` par le numéro vérifié.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- Une feuille se désigne par une URL, un ID ou un titre exact. Un titre qui correspond à plusieurs fichiers Sheets est refusé, avec leurs ID.
- `read` affiche un objet JSON par ligne, avec `_row`, le numéro de ligne à donner à `update`. Les lignes vides sont omises. `--range A1:F50` lit plutôt les lignes brutes.
- `append` et `update` prennent les noms de colonnes de la ligne 1. Une colonne inconnue est refusée et rien n’est écrit. `update` ne change que les cellules nommées avec `--set`, et ne peut pas modifier la ligne 1.
- Les valeurs sont saisies comme si vous les tapiez dans la feuille : `=SUM(B2:B9)` reste une formule et `1200` devient un nombre.

## Utilisation avec Claude Code, Codex ou un autre agent

Demandez à l’agent d’afficher les commandes en attente avec leur numéro de ligne et d’attendre votre accord avant de modifier leur statut.

## Comparaison de gsheet CLI avec Google Sheets MCP et gws

Un agent ayant accès au terminal peut exécuter directement `co gsheet`. Pour Google Sheets MCP, vérifiez quel serveur utilise votre client. L’outil communautaire `gws` exige un projet Google Cloud pour OAuth.

## Questions fréquentes

### Existe-t-il une CLI gsheet et quelle version faut-il installer ?

Oui, seule la préversion 1.9.9 de ConnectOnion propose `co gsheet`.

### Faut-il créer un projet Google Cloud ?

Avec ConnectOnion, lancez `co auth google` et autorisez l’accès dans le navigateur. Sheets utilise la même connexion que `co gdrive`.

## Voir aussi

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
