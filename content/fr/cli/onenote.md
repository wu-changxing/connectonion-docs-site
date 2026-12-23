---
title: "CLI OneNote : lire et créer des pages (co onenote) | ConnectOnion"
description: "Une CLI OneNote pour lister vos blocs-notes, lire une page en texte et créer des pages depuis le terminal, pour vous ou pour un agent IA."
heading: "CLI OneNote (`co onenote`)"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

Vos blocs-notes OneNote depuis le terminal, et le même accès pour les agents avec `OneNote()` (#1887). La commande a besoin de `Notes.ReadWrite`, que `co auth microsoft` demande depuis la 1.8.9b20, ou de `Notes.ReadWrite.All` pour un compte professionnel ou scolaire. Un compte Microsoft personnel (outlook.com) n’accepte que `Notes.ReadWrite` : une connexion faite avec la 1.8.9b19 ne demandait que `.All`, et OneNote peut la refuser. Reconnectez-vous si l’échec persiste (#1910).

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` numérote les sections de tous les blocs-notes ; `pages` numérote les pages. Les longs ID Graph sont masqués par défaut et s’affichent avec `--ids`. Les numéros renvoient à la dernière liste du même type, enregistrée pendant 15 minutes et liée au compte Microsoft sélectionné. Une liste vide remplace les anciens numéros. Chaque liste affiche aussi un ID `Listing:` : utilisez `--listing <id>` pour garder exactement ces lignes si une autre liste a été affichée depuis. Les ID de page et de section fonctionnent toujours directement.
- Une section se trouve aussi par son nom exact ou son ID. Un nom de section répété est refusé, avec toutes les correspondances ; utilisez un numéro donné par `ls` ou l’ID de la section.
- Une page se lit aussi par son titre exact ou son ID. Un titre répété est refusé, avec tous les ID correspondants ; un numéro donné par `pages` évite cette ambiguïté.
- Créer une page avec un simple numéro de section affiche le bloc-notes et la section, puis demande une confirmation, avec Non par défaut. Dans un script non interactif, utilisez un ID de section, ou un numéro avec `--listing <id>`.
- `read` convertit le HTML de la page en texte. Les images et les pièces jointes sont nommées, pas téléchargées.
- `create` écrit le texte sous forme de paragraphes. La commande ne modifie jamais une page existante.
- Graph peut être lent. Les appels attendent jusqu’à 60 secondes ; un délai dépassé affiche une ligne de récupération au lieu d’un traceback Python. Si `create` dépasse le délai, vérifiez la section avant de réessayer : la page existe peut-être.
- Avec un compte professionnel ou scolaire et le scope `.All`, les blocs-notes de classe (Class Notebooks) et les blocs-notes partagés avec vous sont inclus. Un compte personnel utilise `Notes.ReadWrite`.

Les noms restent utilisables quand ils sont pratiques :

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## Commandes de source pour REM

`co onenote changes` et `co onenote show` sont les deux commandes JSON auxquelles répond une source REM (DD-081). Le périmètre se donne en ligne de commande ; elles ne lisent aucun état de REM et n’écrivent rien, et fonctionnent donc de la même façon depuis un simple shell :

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` affiche `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}`, du changement le plus ancien au plus récent. La commande ne lit que les métadonnées des pages, jamais leur contenu. `until` est relevé avant le début de la lecture ; passez-le comme prochain `--since`. `version` et `time` sont le `lastModifiedDateTime` de Graph, le seul repère de révision d’une page qu’expose OneNote.
- `show --json` affiche `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}`. La commande accepte `<id>` ou `onenote:<id>`. Avec `--section`, une page rangée dans une autre section est refusée avant la lecture de son contenu. Graph ne nomme pas l’auteur d’une page : `author` vaut donc `null`.
- La section doit figurer dans la liste des blocs-notes du compte connecté (`co onenote ls`). Un texte ou un titre qui ressemble à un identifiant secret est remplacé par `[withheld: possible credential]` ; un lien qui n’est pas en https sur un hôte Microsoft, ou qui contient un jeton, est renvoyé comme `null`.
- Le code de sortie 0 correspond à une lecture complète, même si `items` est vide. Le code 1 est un échec de connexion, de scope, de Graph ou de pagination ; au-delà de 1000 pages modifiées, la commande refuse au lieu de tronquer. Le code 2 est un argument incorrect, comme `--since` sans fuseau horaire. Les échecs vont sur stderr avec une seule ligne `Next:` ; stdout ne contient jamais de résultat partiel.

## Pour les agents

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` expose `list_notebooks`, `list_sections`, `list_pages`, `list_recent_pages`, `read_page`, `read_page_by_title` et `create_page` ; les numéros de ligne du terminal ne changent rien à ces méthodes pour agents. L’outil utilise les mêmes identifiants, le même renouvellement et les mêmes nouvelles tentatives en cas de limitation de débit que `Outlook()`.

## Quand la commande refuse

| Message | Que faire |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft` (reconnectez-vous ; une connexion antérieure à la 1.8.9 ne demandait pas OneNote) |
| `OneNote refused this sign-in (HTTP 401)` | Lancez `co auth microsoft` pour obtenir `Notes.ReadWrite` avec un compte personnel. |
| `No section named …` | `co onenote ls` pour les noms et les ID exacts |
| `Several sections are named …` | passez plutôt l’ID de la section |
