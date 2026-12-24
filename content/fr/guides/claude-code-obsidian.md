---
title: "Connecter Claude Code ou Codex à Obsidian | ConnectOnion"
description: "Claude Code ou Codex cherche, lit et complète vos notes Obsidian en ligne de commande. Sans plugin, hors ligne, et uniquement dans les dossiers que vous indiquez."
heading: "Comment connecter Claude Code ou Codex à Obsidian"
lead: "Claude Code ou Codex cherche, lit et complète vos notes Obsidian en ligne de commande. Sans plugin, hors ligne, et uniquement dans les dossiers que vous indiquez."
source: "25cac606a6ef"
anchors: ["install-co","find-your-vault","search-the-folders-you-choose","preview-a-change-then-save-it","ask-your-agent","faq","claude-code-can-already-read-files-why-use-co-obsidian","does-it-work-with-icloud-or-obsidian-sync","can-it-edit-or-delete-existing-text","are-my-notes-uploaded","do-i-need-a-obsidian-mcp-server","is-there-a-skill-for-obsidian","related"]
---

Installez ConnectOnion et lancez `co obsidian`. La commande trouve les coffres qu’Obsidian connaît : il n’y a ni plugin, ni clé d’API, ni connexion. Claude Code ou Codex peut alors lister les notes, chercher dans les titres, le texte, les tags et les liens, et lire une note. Compléter une note se fait en deux temps : un aperçu, puis une seconde commande avec le code fourni par cet aperçu.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Obsidian n’a pas besoin d’être ouvert.

```bash
pip install connectonion
co init
co skills link
```

## 2. Trouvez votre coffre

La première commande liste vos coffres. La seconde liste les dossiers de l’un d’eux. Un chemin de dossier fonctionne à la place d’un nom de coffre.

```bash
co obsidian
co obsidian ls --vault Studio
```

## 3. Cherchez dans les dossiers de votre choix

`--folder` est obligatoire : une recherche ne couvre donc jamais plus que ce que vous avez demandé. Utilisez `--folder .` pour tout le coffre.

```bash
co obsidian search "launch" --vault Studio --folder Projects
co obsidian read 1
```

![co obsidian search trouve deux notes qui mentionnent launch, et read affiche une note avec ses cases non cochées](/guides-img/obsidian.png)

## 4. Affichez l’aperçu d’un changement, puis enregistrez-le

L’aperçu affiche la commande exacte qui l’enregistre, avec un code `--expect`. Si la note change entre-temps, le code cesse de fonctionner et il faut refaire l’aperçu.

```bash
co obsidian append "Projects/Lantern launch.md" --vault Studio --folder Projects --content "- [ ] Move the demo to 14 January"
```

## 5. Demandez à votre agent

Cette commande autorise Claude Code à lister, chercher et lire, mais pas à écrire. Dans notre coffre de test, il a trouvé les deux tâches ouvertes et nommé la note qui les contenait.

```bash
claude -p "Use co obsidian with the vault Studio to find every open checkbox in the Projects folder. One line per task." --allowedTools "Bash(co obsidian ls *)" "Bash(co obsidian search *)" "Bash(co obsidian read *)"
```

## FAQ

### Claude Code sait déjà lire des fichiers. Pourquoi utiliser co obsidian ?

Si le coffre se trouve dans le dossier de votre projet, cela peut vous suffire. `co obsidian` ajoute la recherche sur les tags, les propriétés et les liens, limite chaque recherche aux dossiers indiqués et affiche un aperçu avant d’écrire.

### Fonctionne-t-il avec iCloud ou Obsidian Sync ?

Il lit les fichiers présents sur votre ordinateur. Quand vous enregistrez un changement, suspendez un instant la synchronisation et les autres éditeurs : deux programmes qui écrivent dans la même note peuvent faire perdre une modification.

### Peut-il modifier ou supprimer du texte existant ?

Non. Il peut créer une note ou ajouter du texte à la fin d’une note.

### Mes notes sont-elles envoyées en ligne ?

`co obsidian` fonctionne hors ligne. Le texte que lit votre agent est transmis au modèle d’IA utilisé par cet agent.

### Me faut-il un serveur MCP Obsidian ?

Non. `co obsidian` est une commande ordinaire. `co obsidian --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Obsidian ?

Oui, `co-obsidian`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co obsidian`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co obsidian](/cli/obsidian)
- [Connecter Claude Code ou Codex à Notion sans serveur MCP](/guides/claude-code-notion)
- [Transformer des notes de réunion en tickets Linear](/guides/meeting-notes-to-linear-issues)

Mis à jour le 23 décembre 2026. Nous avons lancé list, search, read, l’aperçu de append et la demande à Claude Code sur un coffre de test avec ConnectOnion 1.9.9a5.
