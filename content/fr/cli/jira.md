---
title: "CLI Jira : lire tickets et commentaires (co jira) | ConnectOnion"
description: "Une CLI Jira Cloud en lecture seule. Listez les projets, lisez les tickets avec leurs commentaires et voyez ce qui a changé depuis une date. Dans la préversion 1.9.9."
heading: "CLI Jira (`co jira`)"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

Avec `co jira`, lisez les tickets Jira Cloud qui vous concernent, un projet entier ou un seul ticket avec ses commentaires. Toutes les commandes sont en lecture seule et n’écrivent ni copie des sources ni point de reprise local.

## Connecter un compte de test

Utilisez un compte autorisé à lire le projet Jira Cloud de votre choix. Commencez par `co jira verify --help`. Indiquez la racine du site et l’adresse e-mail, puis saisissez le jeton en entrée masquée dans Bash ou Git Bash (ne collez jamais sa valeur dans une commande, une capture d’écran, un chat ou un fichier source) :

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

Utilisez l’adresse e-mail associée à votre jeton Atlassian et un type de jeton pris en charge, avec un accès en lecture. La vérification contrôle ce compte, pas l’accès à tous les projets. Pour une autre configuration sélectionnée, gardez `co --env-file PATH` dans chaque commande. Une erreur d’authentification indique l’étape de récupération sans risque.

## Lire ce qui a changé

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

Sans `--project`, `changes` lit les tickets qui vous concernent (comme responsable, rapporteur ou observateur) dans tous les projets que votre jeton peut lire, de la même façon que `co asana changes` lit les tâches qui vous sont assignées. `--project` lit à la place tous les tickets de ce projet ; répétez `--issues` pour vous limiter à des tickets précis. Un nouveau commentaire modifie un ticket, qui est donc listé aussi. `show` lit un ticket avec tous ses commentaires ; `--project`, facultatif, refuse la clé d’un autre projet avant toute lecture. Toutes les pages de recherche et de commentaires sont récupérées avant d’annoncer une réussite. Des éléments supprimés ou inaccessibles ne prouvent pas qu’une lecture vide a réussi.

## JSON et citations actualisées

Sans `--json`, les deux commandes affichent des lignes destinées aux personnes. `changes --json` renvoie `{since, until, scope, items}`. Chaque élément contient `id`, `version`, `time`, `title`, `project`, `status` et `link`. Passez `until` comme prochain `--since` ; les bornes étant incluses, un élément peut revenir : dédoublonnez par id et version. C’est l’appelant qui gère le curseur ; la commande n’en écrit aucun.

`show --json` renvoie `id`, `title`, `text`, `author`, `author_id`, `time`, `link`, `source`, `version`, `project`, `status`, `resolved_at`, `assignee`, `assignee_id`, `assigned_to_you`, `due` et `comments`. `text` est la description rendue à partir du format ADF, puis tous les commentaires du plus ancien au plus récent, avec leur auteur et leur heure, et `(you)` après les vôtres. Chaque commentaire porte `author_id` et `you`, car deux personnes peuvent avoir le même nom. Les pièces jointes et l’historique des modifications ne sont pas lus. `version` suit la date de mise à jour de Jira, que chaque modification et chaque commentaire fait avancer : `changes` et `show` sont donc d’accord sur sa valeur ; ce n’est pas une copie enregistrée.

Citez `jira:ALPHA-1` et lisez-le avec `co jira show ALPHA-1 --json`. Le contenu peut avoir changé depuis la citation. Un ticket absent ou inaccessible signale un échec ; aucun instantané antérieur ne le remplace. Le choix et l’approbation des sources relèvent de REM ; un jeton Jira qui fonctionne ne vaut pas consentement à la lecture.

Avec `--json`, seules les données vont sur stdout ; les erreurs et l’étape suivante vont sur stderr. Une lecture réussie, y compris une liste de changements vide, se termine avec le code 0. Un échec de la source se termine avec le code 1, sans liste partielle présentée comme une réussite ; une erreur d’usage de la CLI se termine avec le code 2. Suivez la commande de récupération affichée avant de réessayer.

## Limites et vérification

Il n’y a ni création, ni modification, ni suppression, ni synchronisation, ni export, ni stockage local d’instantanés. `co jira <command> --help` donne des exemples et la commande suivante. Avant d’utiliser cette source dans un workflow automatisé, vérifiez un ticket de test non sensible, une période sans changement, le refus d’un autre projet et l’analyse du JSON. Valider la CLI de cette source ne prouve pas à soi seul que l’étape nocturne générique de REM ou son lecteur l’acceptent.
