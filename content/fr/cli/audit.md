---
title: "Votre CLI convient-elle à un agent IA ? (co audit) | ConnectOnion"
description: "co audit exécute les pages --help de n’importe quelle CLI, sous-commandes comprises, et les note du point de vue d’un agent : elle affiche son aide, ne se bloque pas, n’écrit aucun fichier, donne son usage, des exemples et des options documentées. Préversion 1.8.9."
heading: "`co audit` : une CLI convient-elle à un agent ?"
source: "a3f638cfd3d4"
anchors: ["rules-the-same-for-every-program","look-the-standard-co-holds-itself-to-1997","model-review-review","in-ci"]
---

Un agent qui pilote un outil en ligne de commande n’a que ce que l’outil affiche. `co audit` pose une seule question à n’importe quelle CLI, `co` ou une autre : avec la seule aide de ce programme, un agent peut-il trouver la commande qui convient à une tâche, la lancer sans danger et savoir ce qu’elle va changer ?

Donnez la commande telle que vous la taperiez :

```bash
co audit co                  # all of co (about a minute)
co audit co gmail            # one co group
co audit co onenote          # OneNote help, including numbered pages and read
co audit yt-dlp              # any program on PATH
co audit gh pr --review      # then a model judges each page that passed
co audit co --json
```

L’outil ne lit jamais le code source. Il exécute `<command> --help` (ou `-h`), ouvre chaque sous-commande listée sur la page et continue à descendre, avec de nombreuses exécutions en parallèle, chacune dans un HOME et un répertoire de travail vides, sans entrée et sans aucune clé d’API ni aucun jeton de l’environnement. Il juge ensuite chaque page sur ce qu’elle a affiché. Le code de sortie 0 signifie que la CLI convient ; le code 1 liste chaque problème avec sa correction, et un tableau note chaque règle :

Pour une CLI Python installée avec `pip --user`, il conserve le chemin d’origine des paquets Python de l’utilisateur tout en isolant HOME. Sinon, le point d’entrée pourrait ne pas réussir à importer son paquet avant d’afficher l’aide, et l’audit prendrait cela pour une commande inaccessible.

```
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
  ...
✗ not yet fit for an agent harness: 329 problems
```

## Règles (les mêmes pour tous les programmes)

| règle | échoue quand |
| --- | --- |
| `prints` | `--help` (ou `-h`) n’affiche rien ou ne se termine pas avec le code 0 |
| `hangs` | la commande n’a pas rendu la main en 20 secondes, par exemple parce qu’elle attend une entrée |
| `writes` | la lecture de l’aide a créé un fichier (le constat le nomme) |
| `usage` | il n’y a pas de ligne d’usage |
| `example` | il n’y a pas d’exemple |
| `self_example` | aucun exemple ne lance cette commande elle-même |
| `flags` | un exemple utilise une option que la page de la commande lancée ne documente pas |
| `private` | un exemple contient un vrai chemin de dossier personnel ou une adresse 0x complète |
| `params` | une option ou un argument n’a pas de description |
| `look` | relancée comme dans le terminal d’une personne, la page affiche d’autres mots, ou elle est en couleur dans un pipe ; pour `co`, échoue aussi une page sans couleur dans le terminal |

`look` exécute une seconde fois chaque page contrôlée avec `FORCE_COLOR=1`, `TERM=xterm-256color` et 100 colonnes, stdout et stderr étant chacun un pseudo-terminal là où la plateforme le permet (la première exécution se fait avec `NO_COLOR=1`, `TERM=dumb`, 200 colonnes, vers des pipes) : un audit prend donc environ deux fois plus de temps. Les deux flux sont des terminaux parce que c’est le cas chez une personne : quand stderr était un pipe, le `[env] …/keys.env` qui ouvrait chaque commande `co` deux ou trois fois dans un vrai terminal n’arrivait jamais jusqu’à l’audit (#2008). Les mots sont comparés sans la couleur, les espaces ni les caractères de cadre, et dans n’importe quel ordre, car un tableau réduit à 100 colonnes replie une valeur longue à côté de sa description ; une valeur coupée en `connec…` est un mot différent. Une page sans couleur dans un terminal n’échoue que pour `co` : beaucoup de bonnes CLI affichent volontairement une aide simple, et rien là-dedans n’arrête un agent.

## Présentation (la règle que `co` s’impose à lui-même, #1997)

Toutes les commandes `co` affichent leur sortie par `connectonion/cli/style.py` :

- **Palette** : commandes (exemples, lignes Next) en cyan gras, nombres en gras, chemins atténués, avertissements en jaune, erreurs en rouge gras, titres de section en gras souligné. Une page écrite comme une seule chaîne passe par `style.markup()`.
- **Ligne Next** : un résultat se termine par `Next: <command>`, dessinée par `style.next_line`. Seule la commande est colorée, pas la parenthèse qui la suit.
- **Une couleur par rôle, rien d’autre** : chaque console est créée avec `highlight=False` (c’est le cas de `style.console()`). Le surligneur par défaut de Rich colore tout ce qui ressemble à un nombre, une date ou un chemin ; `co 1.9.0a5` s’affichait donc avec `1.9` seul en cyan, et une date en trois morceaux. Un mot a une seule couleur, ou aucune.
- **Les titres sont des mots** : pas d’emoji dans un titre de panneau ou de section (`📊 Account Status` est devenu la section `Account`).
- **La première ligne appartient à la commande** : rien ne s’affiche au démarrage, et aucune ligne n’apparaît deux fois en haut.
- **Disposition des états** : une ligne d’en-tête, puis des sections, une ligne par élément ; les détails sont derrière `--verbose`.
- **Progression** : `style.progress()`, une barre avec i/N quand le total est connu, sinon un indicateur animé avec le temps écoulé ; rien n’est dessiné hors d’un terminal.
- **Du texte simple quand il le faut** : aucun code d’échappement avec `NO_COLOR`, dans un pipe, un log ou launchd, ni avec `--json` ; les mots sont les mêmes dans les deux cas.

En plus des pages d’aide, `co audit co` exécute des deux façons les commandes d’état en lecture seule de `audit.STATUS` (`co status`, `co doctor`, `co commands`, `co rem status`, `co auth status`, `co whatsapp check`). Il signale en échec une ligne `Next:` qui n’est pas dessinée comme le fait `style.next_line`, ou une commande d’état sans aucune ligne `Next:`.

Dans l’exécution en terminal d’une page ou d’une commande d’état de `co`, `look` échoue aussi pour :

- la même ligne deux fois parmi les cinq premières (bruit de démarrage comme `[env]`) ;
- dans la sortie d’une commande d’état, un mot coloré par morceaux : deux suites de lettres ou de chiffres de styles différents à l’intérieur d’un même mot délimité par des espaces, signe d’une coloration automatique (les pages d’aide en sont exemptées : Typer colore volontairement `--options` et `<metavars>`, même dans un chemin) ;
- un emoji dans un titre de panneau.

Les sous-commandes sont lues dans les mises en page qu’affichent les vraies CLI : panneaux Typer/Rich (tous les titres sauf Options et Arguments), sections de type `Commands:` (uv, click, kubectl), `CORE COMMANDS` avec des lignes `name:` (gh) et `{build,serve}` d’argparse. Un mot listé dont la page est identique mot pour mot à celle de son parent n’est pas compté comme une commande.

## Relecture par un modèle (`--review`)

Seules les pages qui respectent toutes les règles sont relues. Un modèle travaillant uniquement sur du texte juge cinq points qu’une règle ne peut pas juger : la première ligne est-elle claire pour une personne qui découvre l’outil ? la page dit-elle ce que la commande lit ou modifie ? l’exemple est-il réaliste ? est-ce simple ? et, quand la commande agit sur un élément listé, peut-on désigner cet élément brièvement au lieu de copier un long ID du fournisseur ou un titre complet ? Les commandes qui ne sélectionnent pas d’éléments listés réussissent la dernière question. Le modèle renvoie une seule réécriture concrète. Fixez `--model` quand vous comparez des exécutions.

## En CI

`tests/unit/test_cli_help_contract.py` applique le même moteur à `co` sur chaque PR et bloque au moindre problème, `look` compris. Il ajoute trois conventions maison : un mot fixe pour « ce que la commande change », une ligne `Back:`, et l’accès à chaque commande de `co commands` depuis `co --help`. Le workflow `help-gate` lance `co audit co --since base.json --review` sur les pages modifiées par une PR et signale les problèmes sans bloquer, car le verdict d’un modèle varie d’une exécution à l’autre. Quand le modèle ne peut pas tourner (plus de crédits, erreur du fournisseur), le résumé du job indique « review unavailable » et le contrôle porte un avertissement : un verdict absent ne passe donc jamais pour une réussite.

`co rem` garde ses propres pages relues (#1656), en cours de réécriture (#1667) ; `co audit co` signale les exemples qui leur manquent. Elles sont soumises à `look` comme toutes les pages, sauf celles de l’ensemble `LOOK_PENDING` du test, qui ne peut que rétrécir et sera vide une fois leur réécriture (#1996) intégrée.

OneNote a aussi un parcours de terminal vérifié dans `tests/unit/test_onenote.py` : `co onenote ls` → `co onenote pages 2` → `co onenote read 1`. Le test contrôle que les deux numéros correspondent aux ID affichés, même quand deux pages portent le même titre. La relecture de l’aide peut signaler l’absence d’une référence courte, mais elle ne peut pas vérifier qu’un numéro affiché mène au bon élément.
