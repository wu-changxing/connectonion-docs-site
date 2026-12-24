---
title: "Connecter Claude Code ou Codex aux retours Canny | ConnectOnion"
description: "Claude Code ou Codex lit vos demandes Canny les plus votées, repère les doublons, répond et change un statut depuis le terminal, toujours avec un aperçu d’abord."
heading: "Comment connecter Claude Code ou Codex aux retours Canny"
lead: "Claude Code ou Codex lit vos demandes Canny les plus votées, repère les doublons, répond et change un statut depuis le terminal, toujours avec un aperçu d’abord."
source: "77814bc452e0"
anchors: ["install-co","save-your-api-key","see-what-people-want-most","change-a-status","ask-your-agent","faq","will-it-email-my-customers-by-accident","can-it-reply-only-to-my-team","can-it-publish-a-changelog","what-can-someone-do-with-the-api-key","do-i-need-a-canny-mcp-server","is-there-a-skill-for-canny","related"]
---

Enregistrez votre clé d’API secrète Canny avec `co env set CANNY_API_KEY`. Claude Code ou Codex peut alors utiliser `co canny` pour lister les demandes par nombre de votes, lire les commentaires, repérer les doublons, répondre, changer un statut et rédiger une entrée de changelog. Chaque modification affiche un aperçu tant que la commande ne contient pas `--yes`, avec le nombre de votants qui recevraient un e-mail.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Il vous faut un compte administrateur dans Canny.

```bash
pip install connectonion
co init
co skills link
```

## 2. Enregistrez votre clé d’API

Copiez-la dans Canny, sous Settings, puis API. Les deuxième et troisième lignes ne servent qu’aux réponses et aux changements de statut, car Canny enregistre leur auteur.

```bash
co env set CANNY_API_KEY <key> --secret
co canny check --email you@example.com
co env set CANNY_USER_ID <id>
```

## 3. Voyez ce que les gens demandent le plus

Chaque ligne commence par l’ID de la demande, que les autres commandes attendent.

```bash
co canny posts --status open --sort score -n 5
co canny post <post-id>
```

![co canny --help précise que status, comment et changelog create n’affichent qu’un aperçu sans --yes](/guides-img/canny.png)

## 4. Changez un statut

L’aperçu indique le nombre de votes et qui recevrait un e-mail. `--notify` envoie l’e-mail.

```bash
co canny status <post-id> planned --comment "On the roadmap for March" --notify
```

## 5. Demandez à votre agent

Dans le dossier du code de votre produit, essayez : « Lis les dix demandes ouvertes les plus votées, dis-moi lesquelles le code prend déjà en charge, et rédige un brouillon de réponse pour celles-là. »

## FAQ

### Risque-t-il d’écrire à mes clients par accident ?

Un e-mail ne part que si la commande contient à la fois `--notify` et `--yes`. Sans `--notify`, le statut change discrètement.

### Peut-il répondre uniquement à mon équipe ?

Oui. `co canny comment` avec `--internal` garde le commentaire au sein de votre équipe.

### Peut-il publier un changelog ?

Il enregistre un brouillon. Ajoutez `--publish` avec `--yes` pour le rendre public. Canny n’envoie pas d’e-mail aux abonnés pour les entrées créées ainsi.

### Que peut-on faire avec la clé d’API ?

C’est une clé secrète pour votre compte Canny. Enregistrez-la avec `--secret` et ne la collez pas dans un chat.

### Me faut-il un serveur MCP Canny ?

Non. `co canny` est une commande ordinaire. `co canny --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Canny ?

Oui, `co-canny`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co canny`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co canny](/cli/canny)
- [Connecter Claude Code ou Codex à Linear sans serveur MCP](/guides/claude-code-linear)
- [Connecter Claude Code ou Codex à Slack sans serveur MCP](/guides/claude-code-slack)

Mis à jour le 23 décembre 2026. Nous avons lancé le test de connexion avec ConnectOnion 1.9.9a5. Les autres commandes ont été vérifiées dans l’aide des versions 1.9.8 et 1.9.9a5.
