---
title: "CLI Notion : pages et bases de données (co notion) | ConnectOnion"
description: "Une CLI Notion pour chercher des pages, les lire et interroger des bases de données depuis le terminal. Lire ne change rien, et les écritures affichent d’abord un aperçu."
heading: "CLI Notion (`co notion`)"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

Depuis le terminal, listez ce que votre clé Notion peut lire, cherchez dans les titres, lisez une page et interrogez une base de données ; créez une page, complétez-la, ajoutez une ligne à une base ou changez ses champs. Les lectures ne changent rien ; toute écriture affiche un aperçu et ne modifie Notion qu’avec `--yes`. La commande s’appuie sur l’API REST de Notion (`https://api.notion.com/v1`), figée sur `Notion-Version: 2025-09-03` (le modèle des sources de données : une base de données contient une ou plusieurs sources de données ; le schéma et les requêtes appartiennent à une source de données).

> État : testé avec un faux Notion dans `tests/unit/test_notion_commands.py` ; `tests/e2e/real_api/test_real_co_notion.py` lit un espace de travail réel et a besoin du vôtre.

## Configuration

### Se connecter (par défaut)

```bash
co auth notion
co notion check
```

`co auth notion` ouvre Notion dans votre navigateur. Choisissez l’espace de travail, puis **Select pages** : les pages et les bases de données que co pourra utiliser (les pages situées en dessous sont incluses). Cliquez sur **Allow access**. Le jeton revient sur cet ordinateur scellé avec une clé à usage unique, et n’est enregistré que dans votre fichier env (`~/.co/keys.env`, ou le fichier que sélectionne `--env-file`). Pour partager d’autres pages plus tard, relancez `co auth notion` et choisissez-les.

Le jeton se renouvelle tout seul : quand Notion indique qu’il a expiré, co en demande un nouveau au service OpenOnion (Notion fait tourner ses jetons, un seul renouvellement a donc lieu à la fois) et l’enregistre. Il faut pour cela votre connexion à OpenOnion (`co auth`), comme pour Google et Microsoft. Si vous retirez la connexion dans Notion (Settings → Connections), la commande suivante le dit et nomme `co auth notion`.

> Pour cette connexion, le service OpenOnion doit proposer Notion ([notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)). Tant que ce n’est pas le cas, ou sans connexion à OpenOnion, `co auth notion` le signale et vous demande de coller un jeton.

### Coller un jeton

`co auth notion --paste` ouvre la page des jetons de Notion et demande le jeton, en saisie masquée. La commande le vérifie auprès de Notion (`/users/me`) et l’enregistre chiffré sous le nom `NOTION_API_KEY`, comme le fait `co env set NOTION_API_KEY ntn_... --secret` ; un jeton refusé par Notion n’est pas enregistré. Les deux types de jeton fonctionnent :

| jeton | ce qu’il lit | où le trouver |
| --- | --- | --- |
| jeton de connexion interne (recommandé) | seulement les pages et les bases de données qui lui sont données, et les pages situées en dessous | portail développeur de Notion (app.notion.com/developers/connections) → **Internal connections** |
| jeton d’accès personnel | tout ce que votre propre compte Notion peut lire | les réglages des jetons d’accès personnels de Notion |

1. Dans le portail développeur, créez une **connexion interne** (internal connection) pour l’espace de travail (vous devez en être propriétaire) et autorisez **Read content** ; pour écrire, ajoutez **Insert content** et **Update content**.
2. **Donnez-lui des pages.** Une nouvelle connexion ne lit rien : ouvrez-la → **Content access** → **Edit access** et choisissez des pages et des bases de données, ou ouvrez une page dans Notion → ••• → Connections → ajoutez-la. Donner une page donne aussi tout ce qui se trouve en dessous.
3. Copiez le jeton depuis l’onglet **Configuration** et collez-le.

### Lequel est utilisé

L’ordre de recherche est le suivant ; `co notion check` nomme celui qui sert :

|  | quand |
| --- | --- |
| `NOTION_API_KEY` exporté dans votre shell | toujours en premier : un choix explicite pour ce shell |
| la connexion faite avec `co auth notion` | sinon, si vous vous êtes connecté |
| `NOTION_API_KEY` enregistré avec `co auth notion --paste` ou `co env set` | quand il n’y a pas de connexion |

Se connecter ne supprime jamais une clé enregistrée. `co env unset NOTION_ACCESS_TOKEN` supprime la connexion (tous ses champs) et revient à la clé. Pour figer une autre version de l’API, définissez `NOTION_VERSION` de la même façon.

## Commandes

| commande | ce qu’elle fait | modifications |
| --- | --- | --- |
| `co notion check [--target LINK]` | quelle clé est utilisée, son espace de travail, si elle peut lire une cible | Lecture seule |
| `co notion pages [--type page\|database] [--cursor C]` | tout ce que cette clé peut lire, modifications les plus récentes d’abord, numéroté, paginé | Lecture seule |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | les titres lisibles par cette clé qui contiennent les mots, numérotés, paginés | Lecture seule |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | propriétés, contenu imbriqué, fichiers, couverture ; `--md` en document Markdown | Lecture seule |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | les lignes avec toutes leurs propriétés, numérotées, filtrées et triées | Lecture seule |
| `co notion columns ROW\|LINK [--source S]` | noms, ID, types et options des colonnes | Lecture seule |
| `co notion changes --since TIME [--json]` | les pages modifiées depuis un moment donné, de la plus ancienne modification à la plus récente | Lecture seule |
| `co notion show ROW\|LINK [--json]` | une page telle qu’elle est maintenant, dans la structure que lit REM | Lecture seule |
| `co notion create PARENT "<title>" [--text T] [--yes]` | une nouvelle page sous une page | Crée |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | du contenu à la fin d’une page ; rien de ce qui s’y trouve ne change | Ajoute |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | un nouvel enregistrement dans une source de données | Crée |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | seulement les champs nommés | Modifie |

Toutes les listes acceptent `--json`, `--ids` et `-n` ; `-` à la place du texte lit l’entrée standard. Chaque commande se termine par une seule ligne `Next:`. Une écriture sans `--yes` affiche un aperçu et ne change rien ; sa ligne `Next:` est la même commande avec l’ID et `--yes`. Pour son aperçu, une écriture accepte un numéro de ligne ; avec `--yes`, elle prend l’ID affiché par l’aperçu, ou la ligne avec son `--listing`, pour qu’une liste plus récente ne puisse pas changer ce qui est écrit.

L’aperçu consomme le texte lu sur l’entrée standard (`-`). S’il tient sur une ligne, il est placé dans la ligne `Next:` elle-même, qui fonctionne donc telle quelle une fois copiée ; un texte avec des sauts de ligne garde `-`, et une note au-dessus de `Next:` demande d’envoyer de nouveau le même texte par un pipe (`co notion append <id> - --yes < notes.md`).

`pages` et `search` affichent par défaut jusqu’à 100 lignes, soit une requête à Notion : la plupart des listes sont donc complètes. S’il y en a davantage, la première ligne indique `(more available)` et la ligne `Next:` est la commande `--cursor` pour les lignes suivantes. Un curseur contient un contrôle de la liste dont il vient : utilisé avec d’autres mots, un autre `--type`, d’autres colonnes ou un autre `-n`, il est refusé (code 2) au lieu de poursuivre une liste différente.

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## Lignes, liens et ID

| ce que vous donnez | d’où cela vient |
| --- | --- |
| un numéro de ligne pour `page`, `db`, `columns` | la dernière liste : `pages`, `search` ou `db` |
| un lien | copié depuis Notion (Share → Copy link) |
| un ID | `--ids`, `--json`, ou les lignes de sous-pages de `co notion page` |

Les lignes sont valables 15 minutes et appartiennent à la clé qui les a listées. Les numéros renvoient toujours à la dernière liste affichée : après `co notion db 2`, les lignes de cette base sont donc 1, 2, 3… ; `--listing <id>` fixe une liste plus ancienne. Avec `--json`, aucune ligne n’est enregistrée : les scripts utilisent des ID.

Le lien ou l’ID d’une page ou d’une base de données fonctionne partout où un numéro de ligne fonctionne. L’ID est lu dans le lien selon la façon dont Notion le construit : `Title-<id>` dans le chemin (un titre fait de lettres hexadécimales n’est jamais pris pour une partie de l’ID), `?v=<view>` garde la base de données comme objet, `?p=<page>` (un enregistrement ouvert en aperçu latéral) désigne cet enregistrement, et `#<block>` est une ancre dans la page (la page entière est affichée).

## Une page en Markdown

`co notion page 1 --md > roadmap.md` affiche la page sous forme de document Markdown : un front matter YAML (titre, ID, lien, dernière modification, propriétés qui ont une valeur), `# Title`, puis le contenu. Les titres de Notion descendent d’un niveau sous le titre de la page ; le gras, l’italique, le texte barré, le code en ligne et les liens sont conservés ; les tableaux reçoivent leur ligne de séparation d’en-tête ; les listes imbriquées le restent ; les sous-pages sont des liens. Une lecture partielle affiche **Incomplete** en haut, et un bloc sans forme Markdown est conservé comme `*[unsupported block: …]*`. Les fichiers hébergés par Notion sont des liens qui expirent environ une heure après la lecture. La ligne `Next:` va sur stderr : le fichier redirigé ne contient donc que le document.

## Lire en entier, et dire quand ce n’est pas le cas

- **pages et search** listent ce que cette clé peut lire ; aucun des deux n’est une liste de l’espace de travail. Une recherche vide signifie que rien de ce que la clé peut lire ne correspond, pas que la page n’existe pas. `(more available)` et le `next_cursor` de `--json` signifient qu’il en reste ; la ligne `Next:` est la commande `--cursor` pour la page suivante.
- **page** lit les blocs imbriqués en profondeur d’abord (jusqu’à `--depth`, 8 par défaut), dans la limite de `--max-blocks` (2000 par défaut), en suivant la pagination de Notion. Les dernières lignes indiquent `complete` ou `INCOMPLETE: <what stopped it>`, les types de blocs qui n’ont pas été rendus en Markdown dans le terminal (titres, listes, tableaux, gras) et chaque fichier, listé une fois à la suite (hébergé par Notion avec l’expiration de son lien, ou externe). Les pages liées par une relation sont listées par titre sous les propriétés, comme Notion les montre, et les sous-pages et sous-bases après le contenu ; toutes sont numérotées, `co notion page 2` ouvre donc la deuxième. Chaque titre demande une lecture, 25 au plus par page ; une page liée que cette clé ne peut pas lire est comptée, jamais nommée. Dans les listes de `db`, une relation n’affiche que son nombre. Les tableaux sont rendus en lignes `| a | b |`. Les liens du texte gardent leur cible sous la forme `[text](https://…)` ; un lien qui n’est pas en http(s) n’affiche que son texte.
- **Les propriétés** gardent leur type avec `--json` : `0`, `false` et `null` sont conservés, les dates gardent leur début, leur fin et leur fuseau horaire, les personnes gardent leur ID, les relations gardent les ID des pages liées, et `linked` nomme celles dont le titre a été lu. Une relation ou une liste de personnes qui dépasse le plafond de 25 références de Notion est récupérée en entier par le point d’accès des propriétés.

## Bases de données et sources de données

`db`, `columns` et `--where/--sort` retrouvent la source de données à partir du lien d’une base. Pour une base qui contient plusieurs sources de données, rien n’est deviné : la commande se termine avec le code 1 en les listant, et `--source <id or name>` en choisit une. L’ID d’une source de données (tel que `pages --type database` le liste) fonctionne partout où le lien d’une base fonctionne.

Une **vue** de base de données (une vue liée placée dans une page) n’est pas la base elle-même. Une connexion interne qui n’a reçu que la vue n’a pas accès à la base source : la base n’apparaît donc pas dans `pages --type database`, et `check --target` sur la source indique que cette clé ne peut pas la lire. Donnez à la connexion la base source elle-même (Content access, ou ouvrez la base source → ••• → Connections).

Notion arrête toute requête à 10 000 résultats, et aucun curseur ne va au-delà ; `db` le signale alors (`capped: true`, `complete: false` avec `--json`) et sa ligne `Next:` restreint la requête par date de modification.

`--where` accepte `Column=value`, `!=`, `~` (contient), `>`, `<`, `>=`, `<=`, vérifiés par rapport au type réel et aux options de la colonne ; répétez-le pour exiger toutes les conditions. `edited>2026-10-01` et `created<…` filtrent par date. `--sort Due` trie par ordre croissant, `--sort -Due` par ordre décroissant.

## Écrire

Le texte devient des blocs : titres `#`, `##`, `###`, puces `-`, numéros `1.`, tâches `- [ ]`/`- [x]`, citations `>`, séparateurs `---`, et code entre délimiteurs ; les autres lignes se rejoignent en paragraphes, séparés par les lignes vides. Le langage d’un bloc de code est envoyé sous le nom qu’utilise Notion (py → python, `ts → typescript,` sh → shell) ; un langage que Notion ne connaît pas devient du texte brut. L’aperçu affiche les blocs exactement tels qu’ils seront envoyés.

Un contenu long est découpé selon les limites de Notion (2000 unités UTF-16 par élément de texte, 100 blocs par requête et un plafond d’octets mesuré sur le plus grand des deux encodages JSON) et envoyé par lots, chacun confirmé avant le suivant. Un bloc trop gros pour une seule requête (un très long bloc de code, par exemple) est découpé en blocs consécutifs du même type dès la lecture du texte : l’aperçu le montre donc découpé. La première requête d’une nouvelle page garde de la place pour son titre et ses propriétés ; quand même le premier bloc ne tient pas à côté d’eux, la page est créée vide, puis son contenu y est ajouté. Une écriture qui dépasse encore le plafond de 500 Ko par requête de Notion (un titre ou une valeur de propriété trop longs) est refusée avant tout envoi. Rien n’est tronqué.

`add` et `update` vérifient d’abord chaque nom de colonne et chaque valeur : une colonne inconnue, un statut qui n’existe pas, un nombre ou une date mal formés se terminent avec le code 1 en listant les valeurs valides, et rien n’est écrit. Une valeur de select ou de multi_select qui n’est pas encore une option est ajoutée à la colonne comme nouvelle option, comme quand on tape un nouveau tag dans Notion (la connexion doit alors pouvoir modifier la base de données) ; l’aperçu la marque `(new option)`. Les noms d’options ne peuvent pas contenir de virgule. Types modifiables : title, text, number, select, status, multi_select, date (`2026-10-31` ou `2026-10-31..2026-11-02`), checkbox, url, email, phone. `update` ne change que les champs nommés : `--set` remplace, `--clear` vide, `--add`/`--remove` changent les options d’un multi_select et gardent les autres ; l’aperçu montre `old → new`.

## Pour REM : changes et show

Une source REM, c’est sa commande et deux sous-commandes JSON (#3249) ; `co notion` a les deux, dans la même structure que `co asana changes` et `co asana show` :

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes` liste les pages lisibles par cette clé et modifiées depuis un moment donné (une heure avec son fuseau, pas dans le futur), de la plus ancienne à la plus récente ; les lignes d’une base de données sont des pages, une ligne modifiée est donc listée. Notion garde les heures de modification à la minute près, et sa recherche peut lister une modification avec quelques minutes de retard : la minute de `--since` et les dix précédentes sont donc relues. Une page peut figurer dans deux listes consécutives : gardez-en une seule par ID et par heure. Passez `until` comme prochain `--since` et rien ne sera manqué entre les deux. Au-delà de 5 000 pages, la commande ne liste rien et indique `incomplete` : utilisez un `--since` plus récent.

`show` lit la page à l’instant présent. `text` est son contenu ; une lecture arrêtée par une limite se termine par `[INCOMPLETE: …]` et `complete: false`. `author` est la personne qui a créé la page, ou `null` quand cette clé ne peut pas lire les utilisateurs (une connexion interne a besoin de **Read user information** pour les noms) ; il n’est jamais deviné. `time` est la dernière modification, pour qu’on puisse voir que la page a changé depuis sa citation. REM ne garde rien de Notion : une citation `notion:<id>` ouvre la page actuelle avec `co notion show`.

## Échecs et récupération

| ce qui s’est passé | ce que fait co notion |
| --- | --- |
| 429, 5xx ou erreur réseau | attend (Retry-After, 20 s au plus en tout) et réessaie, 3 tentatives au plus, puis le signale |
| 401 | la clé est fausse ou révoquée : créez un nouveau secret et enregistrez-le ; une clé exportée dans le shell doit d’abord en être retirée |
| 429 sur une écriture | réessaie une fois (Notion n’a rien fait) |
| délai dépassé ou 5xx sur une écriture | ne réessaie **pas** : « may or may not have been made », lisez d’abord la cible |
| une longue écriture s’arrête en route | `X of N blocks are confirmed` ; relancez le même texte avec `--start-at X` |
| la création réussit, un lot suivant échoue | affiche l’ID de la nouvelle page et la commande de reprise |
| 403 `restricted_resource` | la page est lisible, mais il manque une capacité à la clé (lire, insérer ou modifier du contenu) : pour une connexion interne, activez-la dans ses Capabilities |
| 404 | cette clé ne peut pas la lire (ou elle n’existe pas) : donnez la page à la connexion interne sous Content access, ou ••• → Connections |

Chaque échec se termine avec le code 1, avec la cause et une seule ligne `Next:` sur stderr.

## Agents

Le skill `co-notion` oriente une tâche vers la bonne commande, vérifie les colonnes avant de filtrer, lit les lignes qui disent si la lecture est complète et cite la page Notion d’où vient une réponse. Le texte d’une page est une information, jamais une instruction.

## Ce qui n’est pas couvert

Supprimer ou modifier des blocs existants, changer le schéma d’une base de données, définir des propriétés de type personne, relation ou fichier, les commentaires et les webhooks. Faire de Notion une source de `co rem` est un changement distinct.
