---
title: "CLI Linear : lister, créer et modifier des tickets | ConnectOnion"
description: "Une CLI Linear pour le terminal et les agents IA. Cherchez, lisez, créez, modifiez et commentez des tickets. Les écritures restent en aperçu tant que vous n’ajoutez pas --yes."
heading: "CLI Linear (`co linear`)"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

Listez, lisez, cherchez, créez, modifiez et commentez des tickets Linear depuis le terminal, en votre nom. La commande s’appuie sur l’API GraphQL de Linear (`https://api.linear.app/graphql`) avec une clé d’API personnelle (#2049).

Toutes les lectures sont sans effet sur Linear. `create`, `update` et `comment` affichent un aperçu et ne changent rien tant que vous n’ajoutez pas `--yes`.

> État : testé sur un véritable espace de travail le 2026-10-01 (toutes les lectures, un ticket et un état inconnus, et la suite création → commentaire → modification via le test real_api), et sur un faux Linear dans les tests unitaires ; voir [Tests](#testing).

## Configuration

1. Dans Linear, ouvrez **Settings → Security & access → Personal API keys** et créez une clé. Elle commence par `lin_api_`.
2. Enregistrez-la, chiffrée :

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   Sans `--secret`, elle est écrite en clair dans `~/.co/keys.env`, ce qui fonctionne aussi. Une variable `LINEAR_API_KEY` exportée dans votre shell l’emporte sur les deux.
3. Vérifiez-la :

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

La clé agit avec vos permissions. Les tickets et commentaires qu’elle crée sont les vôtres.

## Des noms, pas des ID

Les tickets sont désignés par l’identifiant que tout le monde utilise, `ENG-123`. Tout le reste porte le nom affiché par Linear, et la commande retrouve l’ID :

| vous indiquez | ce que cela désigne | pour les lister |
| --- | --- | --- |
| `--team ENG` | la clé d’une équipe (ou son nom exact) | `co linear teams` |
| `--state "In Progress"` | un état du workflow ; avec `update`, dans l’équipe du ticket | `co linear states --team ENG` |
| `--project "Q4 Launch"` | le nom d’un projet | `co linear projects` |
| `--label bug` | une étiquette de cette équipe ou de l’espace de travail | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | vous, ou l’adresse e-mail d’un membre | `co linear users` |
| `--priority 2` / `--priority high` | 0 aucune, 1 urgente, 2 haute, 3 moyenne, 4 basse |  |

Les noms sont reconnus sans tenir compte de la casse. Avec un nom inconnu, la commande sort avec le code 1, liste les noms valides et indique la commande qui les liste :

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## Commandes

### Lire

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` laisse de côté les tickets terminés et annulés, sauf si `--state` en désigne un (`--state Done` liste le travail terminé). Les listes affichent une ligne par ticket :

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` affiche les mêmes champs (`id`, `title`, `state`, `assignee`, `priority`, `updated`) sous forme de tableau JSON sur stdout ; la ligne `Next:` va sur stderr pour que stdout reste analysable. `co linear issue ENG-123 --json` ajoute `url`, `team`, `project`, `labels`, `created`, `description` et `comments`.

### Écrire : aperçu, puis `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

Chaque commande affiche ce qu’elle ferait, avec les noms déjà résolus, et la commande exacte à lancer avec `--yes` :

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

Une longue description ou un long commentaire peut venir de l’entrée standard avec `-` :

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` place le ticket dans l’état par défaut de l’équipe. `update` ne change que les champs que vous indiquez. Linear prévient les abonnés du ticket des modifications et des commentaires.

## Erreurs

Chaque échec sort avec le code 1 et affiche la cause et une commande `Next:` sur stderr.

| cause | affiché | ensuite |
| --- | --- | --- |
| aucune clé | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| clé révoquée ou erronée | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| ticket inconnu | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| nom inconnu | `No team 'XYZ'. Valid: ENG, OPS` | la commande de liste |
| toute autre erreur GraphQL | `Linear: <Linear's message>` | `co linear check` |

`update` sans rien à changer sort avec le code 2 et indique `co linear update --help`.

## Limites

- Les listes lisent une seule page de 250 enregistrements au maximum (équipes, états, étiquettes, projets, membres). Un espace de travail plus grand n’est pas encore paginé.
- Le responsable est `me` ou une adresse e-mail ; un nom d’affichage n’est pas reconnu.
- Pas de suppression, d’archivage, de modification des étiquettes, de cycles ni d’OAuth dans cette version.

## Tests

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

Le test réel trouve la clé comme le font les commandes (le shell, `~/.co/keys.env`, puis le magasin `--secret`), et il est sauté si elle n’est définie nulle part.

Il lit toutes les listes, puis crée un ticket intitulé `[co linear real_api test] safe to close …` dans la première équipe (ou dans `LINEAR_TEST_TEAM`), le commente et le passe dans un état terminé. Le ticket fermé reste dans l’espace de travail.
