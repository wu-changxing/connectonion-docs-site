---
title: "Connecter Claude Code ou Codex aux notes Granola | ConnectOnion"
description: "Claude Code ou Codex lit vos résumés de réunion Granola depuis le terminal. Lecture seule, dossiers personnels uniquement, sans transcription ni e-mail des participants."
heading: "Comment connecter Claude Code ou Codex à Granola"
lead: "Claude Code ou Codex lit vos résumés de réunion Granola depuis le terminal. Lecture seule, dossiers personnels uniquement, sans transcription ni e-mail des participants."
source: "1daa4ea4d58e"
anchors: ["install-co","save-your-api-key","find-a-folder-and-its-notes","read-one-summary","ask-your-agent","faq","can-it-read-the-full-transcript","why-is-a-folder-missing","can-it-get-only-new-notes","can-it-write-back-to-granola","do-i-need-a-granola-mcp-server","is-there-a-skill-for-granola","related"]
---

Créez une clé d’API personnelle dans les réglages de Granola et enregistrez-la avec `co env set GRANOLA_API_KEY`. Claude Code ou Codex peut alors utiliser `co granola` pour lister vos dossiers personnels et lire vos résumés de réunion. L’accès est en lecture seule. La commande ne renvoie jamais les transcriptions, les notes brutes privées, les e-mails des participants, ni les dossiers des espaces partagés.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Les notes viennent du service Granola : l’application n’a pas besoin d’être ouverte.

```bash
pip install connectonion
co init
co skills link
```

## 2. Enregistrez votre clé d’API

`--secret` la stocke chiffrée.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

## 3. Trouvez un dossier et ses notes

Copiez l’ID du dossier de la première liste dans la seconde commande.

```bash
co granola folders
co granola notes <folder-id> --limit 10
```

![co granola --help précise que les transcriptions, les e-mails des participants et les dossiers des espaces partagés ne sont jamais lus ni renvoyés](/guides-img/granola.png)

## 4. Lisez un résumé

Utilisez l’ID de la note affiché dans la liste.

```bash
co granola show <note-id>
```

## 5. Demandez à votre agent

Par exemple : « Lis les notes de cette semaine dans mon dossier Clients et liste toutes nos promesses, avec la réunion d’où elles viennent. »

## FAQ

### Peut-il lire la transcription complète ?

Non. Il lit le résumé de la réunion.

### Pourquoi un dossier manque-t-il ?

Les dossiers des espaces partagés sont ignorés. Déplacez ou copiez les notes dans un dossier personnel.

### Peut-il récupérer uniquement les nouvelles notes ?

Oui. `co granola changes --since 2026-12-21T00:00:00Z --folder <folder-id>` liste ce qui a été mis à jour après cette date.

### Peut-il écrire dans Granola ?

Non. Envoyez le résultat ailleurs, par exemple dans [Linear](/guides/meeting-notes-to-linear-issues) ou [Obsidian](/guides/claude-code-obsidian).

### Me faut-il un serveur MCP Granola ?

Non. `co granola` est une commande ordinaire. `co granola --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Granola ?

Oui, `co-granola`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co granola`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co granola](/cli/granola)
- [Transformer des notes de réunion en tickets Linear](/guides/meeting-notes-to-linear-issues)
- [Connecter Claude Code ou Codex à Notion sans serveur MCP](/guides/claude-code-notion)

Mis à jour le 23 décembre 2026. Nous avons vérifié chaque commande dans l’aide de ConnectOnion 1.9.8 et 1.9.9a5. Nous n’avons pas encore suivi cette page avec un compte réel.
