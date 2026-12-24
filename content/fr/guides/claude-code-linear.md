---
title: "Connecter Claude Code ou Codex à Linear sans serveur MCP | ConnectOnion"
description: "Donnez vos tickets Linear à Claude Code ou Codex avec une seule clé d’API. Lister, chercher, créer, modifier et commenter depuis le terminal, avec un aperçu avant chaque changement."
heading: "Connecter Claude Code ou Codex à Linear sans serveur MCP"
lead: "Donnez vos tickets Linear à Claude Code ou Codex avec une seule clé d’API. Lister, chercher, créer, modifier et commenter depuis le terminal, avec un aperçu avant chaque changement."
source: "ab407cd54627"
anchors: ["install-co","save-a-linear-api-key","read-your-issues","preview-an-issue-then-create-it","ask-your-agent","faq","how-is-this-different-from-linear39s-mcp-server","can-it-act-as-a-bot-user","will-teammates-be-notified","can-it-close-an-issue","is-there-a-skill-for-linear","related"]
---

Créez une clé d’API personnelle dans Linear et enregistrez-la avec `co env set LINEAR_API_KEY`. Claude Code ou Codex peut alors utiliser `co linear` pour lister vos tickets, en lire un avec ses commentaires, chercher, créer, modifier et commenter. Créer, modifier et commenter n’affichent qu’un aperçu tant que la commande ne contient pas `--yes`. Tout ce que fait l’agent apparaît dans Linear sous votre nom.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Vous n’avez pas de serveur MCP à ajouter.

```bash
pip install connectonion
co init
co skills link
```

## 2. Enregistrez une clé d’API Linear

Dans Linear, ouvrez Settings, puis Security & access, puis Personal API keys. `--secret` stocke la clé chiffrée.

```bash
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 3. Lisez vos tickets

Les tickets portent les noms que vous connaissez déjà, comme `ENG-123`. Les tickets terminés n’apparaissent pas, sauf si vous demandez cet état.

```bash
co linear issues --mine
co linear issue ENG-123
co linear search "login redirect"
```

## 4. Affichez l’aperçu d’un ticket, puis créez-le

Les noms d’équipe, d’étiquette et de personne sont vérifiés d’abord. Si l’un d’eux est faux, la commande s’arrête et liste les noms valides.

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority high
co linear create "Login redirect loops" --team ENG --label bug --priority high --yes
```

![co linear --help précise que la lecture ne modifie rien et que create, update et comment n’affichent qu’un aperçu sans --yes](/guides-img/linear.png)

## 5. Demandez à votre agent

Dans un dossier de code, essayez : « Lis ENG-123, trouve la cause dans ce dépôt et montre-moi le commentaire que tu publierais. » Relisez l’aperçu, puis dites-lui de publier.

## FAQ

### Quelle différence avec le serveur MCP de Linear ?

Un serveur MCP se configure dans chaque client. `co linear` est une commande unique que Claude Code, Codex, un script ou une tâche planifiée peuvent tous lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Peut-il agir en tant qu’utilisateur bot ?

Il agit au nom de la personne qui a créé la clé. Pour un nom distinct, créez la clé depuis un autre membre Linear.

### Mes collègues seront-ils prévenus ?

Oui. Linear signale les commentaires et les changements aux abonnés d’un ticket, comme lorsque vous les faites dans l’application.

### Peut-il fermer un ticket ?

Oui : `co linear update ENG-123 --state Done --yes`. Les noms d’état varient selon les équipes ; `co linear states --team ENG` les liste.

### Existe-t-il un skill pour Linear ?

Oui, `co-linear`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co linear`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Linear](/cli/linear)
- [Transformer des notes de réunion en tickets Linear](/guides/meeting-notes-to-linear-issues)
- [Connecter Claude Code ou Codex à Jira](/guides/claude-code-jira)

Mis à jour le 23 décembre 2026. Nous avons lancé le test de connexion avec ConnectOnion 1.9.9a5. Les autres commandes ont été vérifiées dans l’aide des versions 1.9.8 et 1.9.9a5.
