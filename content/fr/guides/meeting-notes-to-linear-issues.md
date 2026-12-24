---
title: "Transformer des notes de réunion en tickets Linear avec l’IA | ConnectOnion"
description: "Lisez une note de réunion dans Obsidian ou Granola, laissez Claude Code rédiger les tickets, vérifiez les aperçus, puis créez-les dans Linear. Commandes incluses."
heading: "Comment transformer des notes de réunion en tickets Linear avec Claude Code"
lead: "Lisez une note de réunion dans Obsidian ou Granola, laissez Claude Code rédiger les tickets, vérifiez les aperçus, puis créez-les dans Linear. Commandes incluses."
source: "2d078386fb07"
anchors: ["install-co-and-connect-linear","read-the-note","let-the-agent-draft-without-creating","check-the-list-then-create","faq","can-this-run-without-me","does-it-work-with-notion-or-google-docs-notes","can-i-use-jira-or-asana","how-do-i-avoid-duplicates-next-week","related"]
---

Lisez la note avec `co obsidian` ou `co granola`, demandez à Claude Code de rédiger un ticket Linear par action, puis créez-les avec `co linear create`. Chaque commande de création affiche un aperçu tant qu’elle ne contient pas `--yes` : vous approuvez donc une liste avant que quoi que ce soit n’arrive à votre équipe. L’agent doit d’abord chercher dans Linear, car la même action revient souvent dans deux réunions.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez Linear

Obsidian ne demande aucune connexion. Pour Granola, enregistrez aussi `GRANOLA_API_KEY` ; voir [son guide](/guides/claude-code-granola).

```bash
pip install connectonion
co init
co skills link
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 2. Lisez la note

Utilisez l’application qui contient vos notes.

```bash
co obsidian read "2026-12-21 Weekly sync" --vault Studio --folder Meetings
# or
co granola show <note-id>
```

![co obsidian affiche la note d’un point hebdomadaire avec une démo en retard, une promesse sur les prix et une question ouverte](/guides-img/meeting-notes.png)

## 3. Laissez l’agent rédiger, sans rien créer

Collez ceci dans Claude Code ou Codex.

```text
Read the note "2026-12-21 Weekly sync" with co obsidian (vault Studio, folder Meetings).
For each action someone agreed to, search Linear for an existing issue first.
Then run co linear create for the new ones, team ENG, without --yes.
Show me the previews in one list, with the sentence from the note that each one comes from.
Leave out ideas and open questions.
```

## 4. Vérifiez la liste, puis créez

Comparez chaque ticket avec la phrase correspondante de la note. Les modèles ont tendance à transformer un « peut-être » en tâche et à deviner un responsable. Dites ensuite à l’agent lesquels créer, ou lancez la commande vous-même.

```bash
co linear create "Send pricing to the team" --team ENG --assignee sam@example.com --yes
```

## FAQ

### Est-ce que cela peut tourner sans moi ?

Vous pouvez planifier la rédaction. Gardez la création pour vous, car un ticket envoie des notifications et demande du travail à nettoyer.

### Est-ce que cela marche avec des notes Notion ou Google Docs ?

Oui. Remplacez l’étape de lecture par `co notion page` ou `co gdrive get`.

### Puis-je utiliser Jira ou Asana ?

Pas pour cela. `co jira` ne fait que lire, et `co asana` modifie des tâches mais n’en crée pas.

### Comment éviter les doublons la semaine prochaine ?

Demandez à l’agent d’ajouter les noms des nouveaux tickets à la fin de la note avec `co obsidian append`. Il verra ainsi ce qui a déjà été créé.

## À lire aussi

- [Connecter Claude Code ou Codex à Linear sans serveur MCP](/guides/claude-code-linear)
- [Connecter Claude Code ou Codex à Granola](/guides/claude-code-granola)
- [Connecter Claude Code ou Codex à Obsidian](/guides/claude-code-obsidian)

Mis à jour le 23 décembre 2026. Nous avons lancé l’étape Obsidian et le test de connexion à Linear avec ConnectOnion 1.9.9a5. Nous n’avons créé aucun ticket ; cette commande a été vérifiée dans son aide.
