---
title: "Connecter Claude Code à vos applications via la CLI | ConnectOnion"
description: "Donnez à Claude Code un seul outil en ligne de commande pour Gmail, Slack, Notion, YouTube et d’autres. Installez co, liez ses skills, puis n’autorisez que les commandes de confiance."
heading: "Comment connecter Claude Code à Gmail, Slack, Notion et d’autres applications"
lead: "Donnez à Claude Code un seul outil en ligne de commande pour Gmail, Slack, Notion, YouTube et d’autres. Installez co, liez ses skills, puis n’autorisez que les commandes de confiance."
source: "709505c05595"
anchors: ["install-co-and-link-its-skills","connect-an-app","ask-in-plain-words","allow-reading-keep-approval-for-sending","run-it-without-a-person","faq","do-i-need-an-mcp-server","can-claude-code-send-email-without-asking-me","does-this-use-my-claude-subscription","does-it-work-in-the-claude-app-or-on-claudeai","related"]
---

Installez ConnectOnion, lancez `co skills link`, et Claude Code peut utiliser vos applications avec son outil Bash habituel. Vous n’avez aucun serveur MCP à ajouter. Connectez chaque application une fois, par exemple avec `co auth google`. Claude Code demande votre accord avant de lancer une commande ; pour les exécutions sans surveillance, n’autorisez que les commandes exactes dont vous avez besoin avec `--allowedTools`.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et liez ses skills

`co skills link` place les skills de ConnectOnion dans `~/.claude/skills`. Ils indiquent à Claude Code quelle commande `co` utiliser pour une tâche.

```bash
pip install connectonion
co init
co skills link
```

## 2. Connectez une application

Une seule connexion Google couvre Gmail, Agenda, Drive et YouTube. Voir [tous les guides par application](/guides) pour les autres.

```bash
co auth google
```

## 3. Demandez avec vos mots

Ouvrez Claude Code et demandez un résultat, pas une commande : « Utilise co pour lister mes e-mails Gmail non lus et dis-moi lesquels attendent une réponse. » Claude Code montre chaque commande et attend votre approbation.

## 4. Autorisez la lecture, gardez l’approbation pour l’envoi

Ajoutez à `.claude/settings.json` des règles pour les commandes qui ne font que lire. Tout le reste, comme l’envoi d’e-mails, demande toujours votre accord.

```json
{
  "permissions": {
    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]
  }
}
```

## 5. Lancez-le sans personne devant l’écran

Avec `claude -p`, personne n’est là pour approuver : une commande non autorisée est donc refusée. Autorisez celle dont il a besoin.

```bash
claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"
```

![Claude Code en mode print lance co youtube et répond que la chaîne compte environ 46,9 millions d’abonnés](/guides-img/claude-code.png)

## FAQ

### Me faut-il un serveur MCP ?

Non. Claude Code a déjà un shell, et `co` est un programme qu’il peut lancer. Vos serveurs MCP existants peuvent rester ; voir [CLI vs MCP](/guides/cli-vs-mcp).

### Claude Code peut-il envoyer des e-mails sans me demander ?

Seulement si vous l’autorisez. Une règle comme `Bash(co gmail *)` couvre l’envoi autant que la lecture : listez donc les commandes de lecture une par une.

### Est-ce que cela utilise mon abonnement Claude ?

Claude Code utilise votre propre compte Claude, comme d’habitude. La plupart des commandes `co` appellent directement l’application et n’utilisent aucun modèle.

### Est-ce que cela marche dans l’application Claude ou sur claude.ai ?

Non. Il faut un agent capable de lancer des commandes sur votre ordinateur.

## À lire aussi

- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Connecter Claude Code ou Codex à Slack sans serveur MCP](/guides/claude-code-slack)
- [Connecter Codex à vos applications](/guides/connect-codex-to-apps)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
