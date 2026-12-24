---
title: "Connecter Claude Code ou Codex à Jira | ConnectOnion"
description: "Claude Code ou Codex lit les tickets Jira Cloud, leurs commentaires et les changements récents depuis le terminal. Lecture seule, avec un jeton d’API que vous créez vous-même."
heading: "Comment connecter Claude Code ou Codex à Jira"
lead: "Claude Code ou Codex lit les tickets Jira Cloud, leurs commentaires et les changements récents depuis le terminal. Lecture seule, avec un jeton d’API que vous créez vous-même."
source: "5acd87f5dcbd"
anchors: ["install-the-preview","save-your-site-and-token","check-the-connection","read-what-changed","ask-your-agent","faq","can-it-create-or-update-jira-issues","does-it-work-with-jira-server-or-data-center","why-is-an-issue-missing","does-it-read-attachments","how-is-this-different-from-jira39s-mcp-server","is-there-a-skill-for-jira","related"]
---

Créez un jeton d’API Atlassian, enregistrez l’adresse de votre site, votre e-mail et le jeton avec `co env set`, puis lancez `co jira verify`. Claude Code ou Codex peut alors lire les tickets, leurs commentaires et tout ce qui a changé depuis une date. `co jira` est en lecture seule : la commande ne peut ni créer, ni modifier, ni déplacer un ticket. Elle fait partie de la préversion 1.9.9, pas encore de la version stable.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez la préversion

`--pre` autorise pip à installer une préversion.

```bash
pip install --pre connectonion
co init
co skills link
```

## 2. Enregistrez votre site et votre jeton

Créez le jeton dans les paramètres de sécurité de votre compte Atlassian. En bash, ces lignes le demandent sans l’afficher ni l’enregistrer dans l’historique de votre shell. N’indiquez que l’adresse du site, sans `/browse/…`.

```bash
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
```

## 3. Vérifiez la connexion

`verify` affiche le compte et le site. `projects` montre les projets que ce compte peut lire.

```bash
co jira verify
co jira projects
```

![co jira --help liste changes, show, verify, projects et issues, tous en lecture seule](/guides-img/jira.png)

## 4. Lisez ce qui a changé

Sans `--project`, vous obtenez les tickets dont vous êtes responsable, rapporteur ou observateur. Un nouveau commentaire compte comme un changement.

```bash
co jira changes --since 2026-12-21T00:00:00Z
co jira show ALPHA-1
```

## 5. Demandez à votre agent

Par exemple : « Utilise co jira pour lire ce qui a changé dans le projet ALPHA depuis lundi. Regroupe par personne et liste tout ce qui est bloqué. »

## FAQ

### Peut-il créer ou modifier des tickets Jira ?

Non. Si vous en avez besoin, utilisez l’outil en ligne de commande ou le serveur MCP d’Atlassian.

### Fonctionne-t-il avec Jira Server ou Data Center ?

Il est conçu pour Jira Cloud, dont l’adresse se termine par `atlassian.net`.

### Pourquoi un ticket manque-t-il ?

Le jeton voit ce que voit votre compte. Les tickets supprimés et ceux que vous ne pouvez pas ouvrir n’apparaissent pas.

### Lit-il les pièces jointes ?

Non. Il lit les champs, la description et les commentaires.

### Quelle différence avec le serveur MCP de Jira ?

Un serveur MCP se configure dans chaque client. `co jira` est une commande unique en lecture seule que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Jira ?

Oui, `co-jira`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co jira`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Jira](/cli/jira)
- [Connecter Claude Code ou Codex à Linear sans serveur MCP](/guides/claude-code-linear)
- [Connecter Claude Code ou Codex à Asana](/guides/claude-code-asana)

Mis à jour le 23 décembre 2026. Nous avons vérifié chaque commande dans l’aide de ConnectOnion 1.9.9a5. Nous n’avons pas encore suivi cette page avec un compte réel.
