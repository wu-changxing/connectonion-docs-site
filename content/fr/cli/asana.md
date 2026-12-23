---
title: "CLI Asana : tâches, échéances et commentaires (co asana) | ConnectOnion"
description: "Une CLI Asana pour lire projets et tâches, changer une échéance, terminer une tâche ou commenter. Les écritures affichent un aperçu jusqu’à votre confirmation."
heading: "CLI Asana (`co asana`)"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

Lisez vos projets et tâches Asana, avec leurs discussions, depuis le terminal ; déplacez une échéance, marquez une tâche terminée ou ouverte, et commentez, le tout en votre nom. La commande s’appuie sur l’API REST d’Asana (`https://app.asana.com/api/1.0`) avec un jeton d’accès personnel. Le guide destiné aux agents est le skill `co-asana` (`connectonion/useful_skills/co-asana/SKILL.md`).

`check`, `projects`, `tasks`, `task`, `stories`, `changes` et `show` sont en lecture seule. `update` et `comment` affichent un aperçu et ne changent rien tant que vous n’ajoutez pas `--yes`.

> État : les exemples ci-dessous ont été produits le 2 novembre 2026 par les vraies commandes, sur l’espace de travail fictif de `examples/co-asana-evals` (sans réseau). Les lectures, `update` et `comment` ont aussi été lancés sur un espace de travail réel pendant leur développement (octobre 2026). Les lignes de `projects` et `tasks` suivent la disposition en colonnes que ces commandes affichent depuis le 12 novembre 2026 ; les données sont les mêmes.

## Configuration

Dans un terminal, lancez :

```bash
co auth asana
```

La commande crée le jeton dans le navigateur de co, dans un onglet à part (`co-auth-asana` ; l’onglet principal partagé n’est pas touché). Si ce navigateur n’a aucun cookie Asana, elle vous demande une seule fois l’autorisation d’y copier vos cookies Chrome pour asana.com (rien d’autre n’est copié), ou attend que vous vous connectiez dans sa fenêtre. Elle ouvre la console développeur d’Asana et le formulaire de nouveau jeton, nomme le jeton `co on <this computer> <date>` et signale ce qu’il vous reste à faire : vous acceptez les conditions de l’API d’Asana et cliquez sur **Create token**. Elle relit alors le jeton, le vérifie auprès d’Asana et l’enregistre chiffré, comme le fait `co env set ASANA_ACCESS_TOKEN <pat> --secret` (qui fonctionne aussi). Un jeton déjà valide est conservé, et aucun autre n’est créé. Le jeton n’est jamais affiché.

Quelle que soit l’issue, et avant toute demande de coller un jeton, l’onglet de la console est remplacé par une simple ligne, pour que le jeton ne reste pas à l’écran. Les cookies Asana que la commande a copiés, ou ceux de la connexion que vous avez faite, sont effacés du navigateur de co. Les cookies Asana qui s’y trouvaient déjà ne sont pas touchés.

La commande se rabat sur le collage dans plusieurs cas : le navigateur de co n’est pas disponible, il ne peut pas dire quels cookies il contient, il contient des cookies Asana mais aucune connexion (une connexion saisie là ne pourrait être ni distinguée ni effacée), ou il n’arrive pas jusqu’au jeton (pas de connexion, pas de clic sur Create dans les cinq minutes). Elle ouvre alors [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps) dans votre navigateur par défaut et demande le jeton, en saisie masquée. `co auth asana --paste` va directement à cette étape et n’utilise jamais le navigateur de co. Sans terminal, elle lit une ligne sur l’entrée standard (`co auth asana --paste < token.txt`) et s’arrête au bout de 30 secondes si rien n’arrive.

Un `ASANA_ACCESS_TOKEN` exporté dans votre shell l’emporte sur celui qui est enregistré. Vérifiez la connexion :

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

`co asana` seul affiche la même chose ; `co asana --help` liste les commandes.

Le jeton agit avec vos permissions ; les commentaires qu’il publie sont les vôtres, et Asana prévient les personnes qui suivent la tâche.

## Lignes, noms et gid

| ce que vous donnez | d’où cela vient |
| --- | --- |
| un numéro de ligne pour `tasks` | la dernière liste `co asana projects` |
| un numéro de ligne pour `task`, `stories` | la dernière liste `co asana tasks` |
| un nom de projet pour `tasks` | le nom exact, entre guillemets s’il contient des espaces |
| `--workspace` | un nom ou un gid donné par `co asana check` ; utile seulement si vous avez plusieurs espaces de travail |
| `--assignee` | `me`, une adresse e-mail ou le gid d’un utilisateur |
| un gid | `--ids`, `--json` ou la première ligne de `co asana task` |

Les lignes sont valables 15 minutes et appartiennent au compte qui les a listées. Chaque liste affiche `Listing: <id>` ; `--listing <id>` fixe une liste plus ancienne. `update` et `comment` prennent le gid d’une tâche, ou une ligne seulement si elle est accompagnée de son `--listing`. Avec `--json`, aucune ligne n’est enregistrée : les scripts utilisent les gid.

## Lire

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

Les lignes sont en colonnes alignées, avec le nom en dernier. Les projets affichent le jour de modification, puis l’équipe, `archived` et le gid s’ils existent ; les tâches affichent le statut, l’échéance, la personne assignée et, avec `--ids`, le gid. Un nom de personne ou d’équipe qui dépasse 16 cellules de terminal se termine par `…`, pour que les noms tiennent sur une ligne de 80 colonnes. Chaque ligne commence toujours par son numéro (`1.`, `10.`), celui qu’attendent `task 1` et `tasks 1`. La disposition en texte est faite pour les personnes ; les scripts doivent lire `--json`, dont la structure n’a pas changé.

Dans un terminal en couleur, `tasks` affiche l’échéance en rouge quand une tâche ouverte est en retard, en jaune quand elle est due aujourd’hui, et en atténué quand la tâche est terminée ou n’a pas d’échéance ; votre propre nom (l’utilisateur du jeton) est en gras, et le `-` d’une tâche non assignée est atténué. Sans couleur (`NO_COLOR`), les mots portent la même information.

`tasks` liste les tâches ouvertes, sauf avec `--status done` ou `all`, 20 au plus (jusqu’à 250 avec `-n`), les plus récemment modifiées d’abord. Une tâche sans échéance est écartée dès que `--due-from` ou `--due-to` est indiqué. Une tâche due à une heure précise est listée au jour local de cette heure.

`co asana task <ref>` affiche le statut, la personne assignée, l’échéance, les personnes qui suivent la tâche, les projets, les champs personnalisés, le lien, la description et les commentaires. `co asana stories <ref>` affiche tout ce qu’Asana a enregistré, du plus ancien au plus récent, avec l’auteur : les commentaires et l’activité propre à Asana, comme les assignations.

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` affiche les enregistrements d’Asana tels quels sur stdout, et la ligne `Next:` sur stderr.

## Pour co rem : `changes` et `show`

Une source REM, c’est sa commande `co` (décision de conception 081, #3249) : REM demande à `co asana changes` ce qui a changé et à `co asana show` le détail d’une tâche, et ne garde de copie ni de l’un ni de l’autre. Les deux commandes sont en lecture seule, et vous pouvez les lancer vous-même.

`co asana changes --since <time>` liste les tâches modifiées après ce moment, du changement le plus ancien au plus récent. L’heure doit porter son fuseau (`2026-11-01T09:00+11:00` ou `...Z`) ; sinon la commande se termine avec le code 2 avant tout envoi. Par défaut, elle lit les tâches qui vous sont assignées dans tous les espaces de travail du compte (une requête par espace ; `--workspace` n’en lit qu’un). `--project <row, ID or exact name>`, que vous pouvez répéter, lit à la place toutes les tâches de ces projets ; si vous avez plusieurs espaces de travail, un nom de projet exige aussi `--workspace`. Les tâches terminées sont incluses, puisque terminer une tâche est un changement, tout comme une tâche qui a reçu un commentaire. Les tâches supprimées ne sont pas listées, ni celles qui ont été réassignées à quelqu’un d’autre, sauf si `--project` nomme leur projet. Un `--since` dans le futur se termine avec le code 2.

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

Avec `--json` :

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` est le moment où la lecture a commencé : passez-le comme prochain `--since` et vous ne manquerez aucun changement intermédiaire. Une tâche modifiée pendant la lecture peut figurer dans les deux listes : gardez-en une seule par `id` et `time`. `time` est le `modified_at` d’Asana ; il vaut `null` quand Asana ne l’a pas envoyé, et ces tâches viennent en dernier.

`co asana show <ref>` affiche la même chose que `co asana task`. Avec `--json`, c’est un élément dans la structure que REM lit pour toutes ses sources :

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` contient la description, puis tous les commentaires du plus ancien au plus récent, avec `(you)` après ceux du propriétaire du jeton ; l’activité propre à Asana est comptée, pas citée. `you` et `assigned_to_you` comparent des ID d’utilisateurs Asana, jamais des noms : un homonyme n’est donc jamais pris pour vous (pour cela, `--json` lit au nom de qui le jeton agit). `author` est la personne qui a créé la tâche. `completed_at` est le moment où elle a été terminée (`null` tant qu’elle est ouverte) ; un commentaire ajouté ensuite avance `time`, pas `completed_at`. Une citation `asana:<id>` s’ouvre avec `show` : elle montre donc la tâche telle qu’elle est maintenant ; comparez `time` au moment de la citation pour savoir si elle a changé. Une tâche supprimée ou devenue invisible se termine avec le code 1.

## Écrire : l’aperçu, puis `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` ne change que ce que vous indiquez : `--due-on YYYY-MM-DD`, `--done` ou `--open`. La commande refuse une tâche due à une heure précise (code 2), car `--due-on` ferait disparaître l’heure ; modifiez cette tâche dans Asana.
- `comment <gid> -` lit le texte sur l’entrée standard. Le texte est envoyé exactement tel quel, saut de ligne final compris.
- Une écriture dont le résultat est inconnu (Asana n’a pas répondu à temps ou a renvoyé une erreur 5xx après l’envoi de la requête) se termine avec le code 1 et le message « the change may have been saved. Check before running it again. », suivi d’un `Next:` qui lit la tâche. Elle n’est jamais renvoyée automatiquement.

## Erreurs

Chaque échec affiche `✗ <cause>` et une seule commande `Next:` sur stderr.

| code | cause | message affiché (exemples) | Next |
| --- | --- | --- | --- |
| 1 | pas de jeton | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | jeton refusé | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | le jeton enregistré ne peut pas être ouvert | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init` (pas de clé d’agent), sinon enregistrez de nouveau le jeton |
| 1 | tâche inconnue ou masquée | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | limite de débit après plusieurs essais | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | liste interrompue en cours de route | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check` ; relancer la liste est sans risque |
| 1 | résultat d’écriture inconnu | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | liste périmée ou absente | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | ligne utilisée pour écrire sans `--listing` | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | nom de projet ou d’espace de travail inconnu | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | date incorrecte, `--done` avec `--open` | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | tâche due à une heure précise | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## Limites

- Impossible de créer, supprimer, assigner ou renommer une tâche, d’effacer une échéance ou de déplacer une tâche due à une heure précise.
- `tasks` lit toutes les pages et filtre en local ; un très gros projet demande autant de requêtes qu’il a de pages de 100.
- `changes` sans `--project` ne voit que les tâches qui vous sont assignées maintenant : une tâche réassignée à quelqu’un d’autre disparaît sans qu’aucun changement soit listé.
- `changes` utilise `modified_at`. Selon la documentation d’Asana, un commentaire ajouté ou supprimé le met à jour ; un commentaire modifié ne le fait pas forcément, et la tâche peut alors ne pas être listée.
- Jetons d’accès personnels uniquement ; pas d’OAuth.

## Tests

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

L’évaluation lance les vraies commandes sur l’espace de travail fictif ; elle ne contacte jamais Asana. Voir [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md).
