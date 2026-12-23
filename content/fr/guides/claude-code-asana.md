---
title: "Connecter Claude Code ou Codex à Asana | ConnectOnion"
description: "Claude Code ou Codex liste vos projets et tâches Asana, lit les commentaires, change les échéances et marque le travail terminé. Chaque modification s’affiche d’abord en aperçu."
heading: "Comment connecter Claude Code ou Codex à Asana"
lead: "Claude Code ou Codex liste vos projets et tâches Asana, lit les commentaires, change les échéances et marque le travail terminé. Chaque modification s’affiche d’abord en aperçu."
source: "587b4a97c3e5"
anchors: ["install-co","connect-asana","list-projects-and-tasks","change-a-task","ask-your-agent","faq","can-it-create-tasks","why-does-it-refuse-to-change-a-due-day","will-followers-be-notified","i-have-several-workspaces-how-do-i-choose","do-i-need-a-asana-mcp-server","is-there-a-skill-for-asana","related"]
---

Lancez `co auth asana` pour enregistrer un jeton d’accès personnel. Claude Code ou Codex peut alors utiliser `co asana` pour lister projets et tâches, lire une tâche avec ses commentaires, voir ce qui a changé, déplacer une échéance, marquer une tâche terminée et commenter. Les modifications n’affichent qu’un aperçu tant que la commande ne contient pas `--yes`. La création de tâches n’est pas possible.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Vous n’avez pas de serveur MCP à ajouter.

```bash
pip install connectonion
co init
co skills link
```

## 2. Connectez Asana

Par défaut, la commande crée le jeton à votre place dans le navigateur de `co`. Pour cela, elle copie vos cookies Chrome pour asana.com, puis les supprime. Si vous préférez créer le jeton vous-même, utilisez `--paste`.

```bash
co auth asana --paste
co asana check
```

## 3. Listez les projets et les tâches

Reprenez dans la seconde commande le numéro de ligne de la première liste. Seules les tâches ouvertes s’affichent, sauf si vous ajoutez `--status all`.

```bash
co asana projects
co asana tasks 1 --assignee me --due-to 2027-01-15
co asana task 1
```

![co asana --help précise que update et comment n’affichent qu’un aperçu sans --yes](/guides-img/asana.png)

## 4. Modifiez une tâche

Lancez la commande une première fois pour voir l’ancienne et la nouvelle valeur, puis de nouveau avec `--yes`.

```bash
co asana update 1209876543210987 --due-on 2027-01-20
co asana update 1209876543210987 --due-on 2027-01-20 --yes
```

## 5. Demandez à votre agent

Par exemple : « Utilise co asana pour lister mes tâches en retard. Pour chacune, propose une nouvelle échéance et montre-moi les aperçus. »

## FAQ

### Peut-il créer des tâches ?

Non. Il peut changer une échéance, marquer une tâche terminée ou la rouvrir, et commenter.

### Pourquoi refuse-t-il de changer une échéance ?

Si la tâche est due à une heure précise, une nouvelle date ferait disparaître l’heure. Modifiez cette tâche dans Asana.

### Les personnes qui suivent la tâche seront-elles prévenues ?

Asana signale les commentaires aux personnes qui suivent la tâche, et le commentaire est publié en votre nom.

### J’ai plusieurs espaces de travail. Comment choisir ?

Ajoutez `--workspace` avec le nom ou l’ID affiché par `co asana check`.

### Me faut-il un serveur MCP Asana ?

Non. `co asana` est une commande ordinaire. `co asana --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Asana ?

Oui, `co-asana`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co asana`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co asana](/cli/asana)
- [Connecter Claude Code ou Codex à Linear sans serveur MCP](/guides/claude-code-linear)
- [Connecter Claude Code ou Codex à Notion sans serveur MCP](/guides/claude-code-notion)

Mis à jour le 23 décembre 2026. Nous avons vérifié chaque commande dans l’aide de ConnectOnion 1.9.8 et 1.9.9a5. Nous n’avons pas encore suivi cette page avec un compte réel.
