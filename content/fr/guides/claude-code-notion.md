---
title: "Connecter Claude Code ou Codex à Notion sans serveur MCP | ConnectOnion"
description: "Choisissez les pages Notion que votre agent peut voir, puis laissez Claude Code ou Codex chercher, lire et interroger des bases de données avec co notion. Sans serveur MCP."
heading: "Connecter Claude Code ou Codex à Notion sans serveur MCP"
lead: "Choisissez les pages Notion que votre agent peut voir, puis laissez Claude Code ou Codex chercher, lire et interroger des bases de données avec co notion. Sans serveur MCP."
source: "3e22540740db"
anchors: ["install-co-and-choose-pages","check-what-it-can-see","search-and-read","query-a-database","ask-your-agent","faq","can-it-search-inside-pages","can-it-write-to-notion","i-would-rather-paste-a-token-can-i","how-is-this-different-from-notion39s-mcp-server","is-there-a-skill-for-notion","related"]
---

Lancez `co auth notion` et choisissez les pages à partager. Claude Code ou Codex peut alors chercher parmi les titres de pages, lire des pages et interroger des bases de données avec `co notion`. Il ne voit que ce que vous avez sélectionné et les pages situées en dessous. La version stable lit Notion ; la création et la modification de pages sont dans la préversion 1.9.9.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et choisissez les pages

Notion s’ouvre dans votre navigateur. Choisissez un espace de travail, cliquez sur Select pages et autorisez l’accès. Relancez la commande plus tard pour partager d’autres pages.

```bash
pip install connectonion
co init
co skills link
co auth notion
```

## 2. Vérifiez ce qu’il peut voir

Une liste vide signifie en général qu’aucune page n’a été partagée, pas que quelque chose est cassé.

```bash
co notion check
co notion pages
```

## 3. Cherchez et lisez

La recherche porte sur les titres, pas sur le texte des pages. Utilisez le numéro de ligne, un lien ou un ID pour ouvrir un résultat.

```bash
co notion search "roadmap"
co notion page 1
```

![co notion --help, dans la préversion 1.9.9, liste des commandes de lecture et des commandes d’écriture qui restent en aperçu sans --yes](/guides-img/notion.png)

## 4. Interrogez une base de données

`columns` affiche les vrais noms de colonnes. Donnez-les à votre agent pour qu’il filtre correctement.

```bash
co notion pages --type database
co notion columns 1
co notion db 1
```

## 5. Demandez à votre agent

Par exemple : « Utilise co notion pour lire la base de données des projets et liste tout ce qui est à rendre cette semaine sans responsable. »

## FAQ

### Peut-il chercher dans le contenu des pages ?

Non. La recherche de Notion porte sur les titres. Demandez à l’agent de repérer les pages probables par leur titre, puis de les lire.

### Peut-il écrire dans Notion ?

Dans la préversion 1.9.9, oui. `create`, `append`, `add` et `update` affichent un aperçu et ne modifient Notion qu’avec `--yes`.

### Je préfère coller un jeton. Est-ce possible ?

Oui. `co auth notion --paste` accepte le jeton d’une connexion interne. Une connexion interne ne voit rien tant que vous ne lui donnez pas de pages dans Notion.

### Quelle différence avec le serveur MCP de Notion ?

Un serveur MCP se configure dans chaque client. `co notion` est une commande unique que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Notion ?

Oui, `co-notion`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co notion`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Notion](/cli/notion)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Connecter Claude Code à vos applications](/guides/connect-claude-code-to-apps)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
