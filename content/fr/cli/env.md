---
title: "co env : voir et modifier les variables d’environnement | ConnectOnion"
description: "Avec co env, inspectez vos sources de configuration avec les valeurs masquées, définissez ou supprimez des réglages et diagnostiquez un fichier keys.env mal formé."
heading: "`co env` : voir, définir et réparer le fichier env sélectionné"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

Ajouté en 1.8.4. `co env` agit sur le fichier env sélectionné pour cet appel : par défaut le fichier global `~/.co/keys.env`, ou celui que nomme `co --env-file PATH` (voir [Choix de l’environnement](environment.md)). La commande ne sélectionne jamais de fichier elle-même et ne touche jamais aux variables de votre shell.

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## Ce qu’affiche `co env`

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** indique si un réglage l’emporte. `process overrides file` signifie que votre shell exporte le même nom avec une autre valeur, et que les valeurs du processus l’emportent. `ignored` signale un enregistrement de fournisseur présent dans le fichier alors que le shell en fournit un autre ; les enregistrements sont utilisés en entier, jamais fusionnés (voir #1444).
- Toutes les valeurs sont `[redacted]` par défaut, y compris les noms personnalisés, les mots de passe et les URL qui contiennent des identifiants. `show --reveal` affiche explicitement les valeurs complètes.
- `co env --json` et `co env show --json` donnent la provenance avec les valeurs masquées, y compris les réglages de fournisseur ou de ConnectOnion présents seulement dans le processus. Le JSON ne se combine pas avec `--reveal`.
- `get` affiche explicitement une seule valeur effective. Les champs Google et Microsoft viennent du même enregistrement complet que pour les commandes de ces fournisseurs. Un champ absent d’un enregistrement du processus n’est pas repris d’un autre compte du fichier ; la commande se termine avec le code 1.
- Le fichier est lu tel quel ; rien n’est chargé dans le processus.

## Règles de `set` et `unset`

`co env set` réécrit le fichier de façon atomique, sous le même verrou que le renouvellement des jetons des fournisseurs. Il conserve tous les commentaires et toutes les lignes sans rapport, met entre guillemets les valeurs qui contiennent des espaces et laisse le fichier réservé à son propriétaire (`0600`) sous Unix. Les clés existantes sont remplacées sur place ; les nouvelles sont ajoutées à la fin.

Trois noms sont refusés, chacun avec la commande à utiliser à la place :

| Nom | Pourquoi | À utiliser à la place |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | Il choisit quel dossier global est lu : un fichier situé dans ce dossier ne peut donc pas le définir | `export AGENT_CONFIG_PATH=/path/to/.co` dans votre shell |
| `GOOGLE_ACCESS_TOKEN`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_TOKEN_EXPIRES_AT`, `GOOGLE_SCOPES`, `GOOGLE_EMAIL` | L’enregistrement d’un compte s’écrit en entier ; un champ modifié seul pourrait décrire un autre compte que le reste | `co auth google` |
| Les cinq mêmes champs `MICROSOFT_*` | Même règle | `co auth microsoft` |

`co env unset` sur l’un de ces champs supprime l’enregistrement **entier**, et le dit. C’est la façon prévue de déconnecter un compte d’un fichier.

Si votre shell exporte le nom que vous venez de définir, `set` l’enregistre quand même, puis vous prévient que la valeur du shell continuera de l’emporter tant que vous ne l’y aurez pas supprimée avec `unset`.

## Un fichier cassé

Une seule ligne mal formée dans `~/.co/keys.env` (une clé collée avec un guillemet en trop, une ligne sans `=`) arrête toutes les commandes `co` avec le code 2 :

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

`co env` est la seule commande qui fonctionne encore avec ce fichier. Elle répète le numéro de la ligne (jamais son contenu, qui peut être un secret) et se termine avec le code 2 tant que la ligne n’est pas corrigée dans un éditeur. `co env set` refuse de réécrire un fichier qu’il ne peut pas analyser : la ligne cassée n’est donc jamais supprimée en silence.

## Codes de sortie

| Code | Signification | Commande suivante (affichée) |
| --- | --- | --- |
| 0 | Terminé | `co env set <KEY> <value>`, `co env get <KEY>`, ou `co init` si le fichier global n’existe pas encore |
| 1 | `get` ou `unset` nomme un réglage qui n’existe pas | `co env set <KEY> <value>` / `co env` |
| 2 | Nom incorrect, nom protégé, fichier sélectionné explicitement mais absent, ou fichier impossible à analyser | La commande nommée dans le message : `co env`, `co env set …`, `co auth google` ou un `export` dans le shell |

`co env path` et `co env get` n’affichent que la valeur, pour s’utiliser avec `$(...)` ; ce sont les deux seules commandes qui n’affichent pas de ligne `Next:`.

## Où le fichier sélectionné apparaît aussi

`co status`, `co doctor` et `co keys` inspectent les mêmes sources sélectionnées et indiquent `co env set …` comme correction quand une clé de fournisseur manque. `co gmail`, `co gdrive`, `co gcalendar`, `co youtube`, `co outlook` et leurs clients SDK disent quel fichier (ou que le processus) a fourni un enregistrement de compte incomplet, et renvoient à `co env` avant de vous demander une nouvelle autorisation.
