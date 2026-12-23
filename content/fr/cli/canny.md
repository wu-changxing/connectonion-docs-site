---
title: "CLI Canny : retours, votes et changelog (co canny) | ConnectOnion"
description: "Une CLI Canny pour trouver les demandes les plus votées, lire les commentaires, changer un statut, répondre et rédiger le changelog. Toute écriture affiche d’abord un aperçu."
heading: "CLI Canny (`co canny`)"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Lisez vos tableaux Canny, trouvez les demandes qui ont reçu le plus de votes, lisez les commentaires de l’une d’elles, passez-la à planned et prévenez les personnes qui ont voté, répondez et rédigez des entrées de changelog. `co canny` appelle directement l’API REST de Canny : pas de serveur MCP, pas de `npx`, rien à installer en dehors de `connectonion`.

Les lectures ne changent rien. `status`, `comment` et `changelog create` affichent un aperçu et ne changent rien tant que vous n’ajoutez pas `--yes`.

## Configuration

1. Copiez votre clé d’API secrète depuis Canny : **Settings → API**.
2. Enregistrez-la, chiffrée, là où tous vos projets la lisent :

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. Pour changer un statut ou commenter, il faut un réglage de plus. Canny enregistre quel administrateur a fait le changement, et une clé d’API ne dit pas qui vous êtes : indiquez donc une fois votre propre ID d’utilisateur Canny :

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   Seul un administrateur Canny peut changer un statut. Les lectures n’ont pas besoin de ce réglage.
4. Vérifiez :

   ```bash
   co canny check
   ```

   La commande affiche d’où vient la clé, l’espace de travail (lu dans les URL de vos tableaux, car l’API n’a pas de point d’accès pour l’entreprise), les tableaux que la clé peut voir et l’utilisateur au nom duquel elle agit.

La clé est cherchée dans cet ordre : votre shell, le fichier env sélectionné (`~/.co/keys.env`, ou le fichier indiqué avec `co --env-file`), puis le stockage chiffré où écrit `co env set --secret`. C’est la même recherche que pour toutes les commandes `co` (`connectonion.environment.setting`). `CANNY_USER_ID` est trouvé de la même façon.

## Commandes

| commande | ce qu’elle fait | modifie Canny |
| --- | --- | --- |
| `co canny check [--email <address>]` | clé, espace de travail, tableaux, utilisateur actif ; `--email` cherche l’ID d’un utilisateur | non |
| `co canny boards [--json]` | pour chaque tableau : ID, nombre de demandes, public ou privé | non |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | les demandes : ID, votes, statut, tableau, date de création, titre | non |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | les demandes qui correspondent aux mots, de la plus proche à la moins proche | non |
| `co canny post <id> [--json]` | une demande : détails, votes, statut, responsable, date prévue (ETA), ses 20 commentaires les plus récents | non |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | change le statut ; avec `--notify`, Canny envoie un e-mail aux votants qui ne sont pas administrateurs | avec `--yes` |
| `co canny comment <id> "<text>" [--internal] [--yes]` | commente en tant qu’administrateur ; `--internal` réserve le commentaire à votre équipe (indisponible avec l’offre Free de Canny) | avec `--yes` |
| `co canny changelog [-n 10] [--json]` | les entrées du changelog, non publiées d’abord | non |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | une nouvelle entrée ; un brouillon sauf avec `--publish` ; `-` lit le texte sur stdin | avec `--yes` |

`--status` accepte les statuts intégrés de Canny (`open`, `"under review"`, `planned`, `"in progress"`, `complete`, `closed`) ou tout statut personnalisé créé par votre équipe, et plusieurs valeurs séparées par des virgules. `--sort score` place d’abord les demandes les plus votées. Les votes correspondent au champ `score` de Canny.

`--json` affiche les mêmes champs que la liste en texte, sous forme d’un seul objet JSON sur stdout, et déplace la ligne `Next:` sur stderr pour que la sortie reste analysable.

## Les cinq demandes ouvertes les plus votées

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

Chaque ligne commence par l’ID de la demande, celui qu’attendent `post`, `status` et `comment`.

## Passer une demande à planned et prévenir les votants

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

Lancez la ligne `Next:` pour faire le changement. Canny accepte qu’on redonne à une demande le statut qu’elle a déjà, mais n’enregistre rien et n’envoie d’e-mail à personne ; l’aperçu le précise. Un simple `co canny comment` n’envoie aucun e-mail ; pour prévenir les votants, changez le statut avec `--notify`.

## Changelog

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

Une entrée est un brouillon, sauf avec `--publish`. Canny n’envoie pas d’e-mail aux abonnés pour les entrées créées ici par l’API ; envoyez-le depuis l’éditeur de changelog de Canny. L’API de Canny ne permet pas de supprimer une entrée : vérifiez donc l’aperçu.

## Une demande qui s’ouvre mais n’apparaît dans aucune liste

Les listes (`posts`, `search`) et le nombre de demandes d’un tableau viennent de la liste de Canny, et Canny peut en exclure une demande alors qu’elle s’ouvre encore par son ID. Constaté le 1er octobre 2026 sur le compte de test : une demande créée avec `posts/create` et un texte aux allures de test (« [co canny test] ... », « Safe to delete. ») s’ouvrait avec `co canny post <id>`, acceptait un changement de statut et un commentaire, et restait pourtant absente de `posts/list`, de `search` et du nombre de demandes du tableau une heure plus tard. Une seconde demande créée de la même façon avec un texte ordinaire a été listée et comptée aussitôt. La différence que montre l’API de Canny se trouve dans `posts/retrieve` : la demande listée a une `idea` (`source: api`) et le vote de son auteur (`score: 1`) ; la demande cachée a `idea: null` et `score: 0`, et `ideas/list` ne la contient pas. C’est le comportement de Canny, pas un défaut de la requête : `co canny` liste avec l’appel documenté `posts/list`. La cause la plus probable est le contrôle antispam de Canny (Autopilot), qui retient les demandes jugées suspectes jusqu’à ce qu’un administrateur les approuve ; nous ne l’avons pas confirmé dans l’administration de Canny. S’il manque une demande que vous attendez, ouvrez-la par son ID et cherchez-la dans la boîte de réception de l’administration Canny.

## Offre Free

L’offre Free de Canny n’a pas de commentaires internes. `co canny comment --internal --yes` est refusé avec `plan does not support internal comments`, et la ligne `Next:` propose le même commentaire sans `--internal`, en aperçu, parce que celui-ci est public.

## Limites de débit

Selon l’offre, Canny autorise de 5 à 20 requêtes par seconde, de 100 à 600 par minute et de 1 000 à 15 000 par heure ; au-delà, il répond HTTP 429 avec un en-tête `Retry-After`. `co canny` respecte un seul `Retry-After` de 60 secondes au plus, puis réessaie une fois. Une attente plus longue (une fenêtre horaire) ou un second 429 se termine avec le code 1, en indiquant le nombre de secondes et la commande à relancer. L’attente ne dépasse jamais une minute : un agent n’est donc jamais bloqué pendant une heure.

## Erreurs

Chaque échec se termine avec le code 1, affiche la cause sur stderr et finit par une seule ligne `Next:`.

| code | message affiché | suite |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...` (pas de `CANNY_USER_ID`) | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | le même commentaire sans `--internal` (public) |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | la même commande, après l’attente |
| 2 | une erreur d’usage (option inconnue, `-n 0`) | `co canny <command> --help` |

## Ce qui n’est pas proposé

Créer des demandes, voter au nom d’utilisateurs, fusionner des demandes, gérer les tags et les catégories, supprimer des demandes ou des commentaires. L’API de Canny le permet ; rien ici n’en a encore eu besoin.
