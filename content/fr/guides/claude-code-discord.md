---
title: "Bot Discord pour Claude Code et Codex : lire, publier, gérer | ConnectOnion"
description: "Configurez un bot Discord avec co discord setup, puis laissez Claude Code ou Codex lire les salons, publier des messages et gérer un serveur. Les changements sur le serveur restent en aperçu jusqu’à votre confirmation."
heading: "Bot Discord pour Claude Code et Codex : lire les salons, publier et gérer un serveur"
lead: "Configurez un bot Discord avec co discord setup, puis laissez Claude Code ou Codex lire les salons, publier des messages et gérer un serveur. Les changements sur le serveur restent en aperçu jusqu’à votre confirmation."
source: "63261e8384ca"
anchors: ["install-connectonion","save-the-bot-token","add-the-bot-to-your-server","read-a-channel","post-a-message-preview-first","give-the-skill-to-claude-code-and-codex","faq","which-commands-send-immediately","can-i-use-my-own-discord-account-instead-of-a-bot","can-the-agent-moderate-a-server","does-it-need-a-public-address","do-i-need-a-discord-mcp-server","is-there-a-skill-for-discord","related"]
---

Créez un bot dans le Discord Developer Portal, lancez `co discord setup --yes` et collez son jeton, puis ouvrez le lien d’installation pour ajouter le bot à votre serveur. Claude Code ou Codex peut lire les salons et, avec votre confirmation, publier des messages et gérer les salons, les rôles et les membres. Les changements sur le serveur s’affichent en aperçu tant que vous n’ajoutez pas `--yes`. `co discord` est expérimental.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion

Le jeton du bot reste sur votre ordinateur.

```bash
pip install connectonion
```

## 2. Enregistrez le jeton du bot

Dans le [Discord Developer Portal](https://discord.com/developers/applications), créez une application et copiez le jeton depuis sa page Bot. La première commande montre où le jeton sera enregistré ; la seconde le demande sans l’afficher à l’écran et le vérifie.

```bash
co discord setup
co discord setup --yes
```

## 3. Ajoutez le bot à votre serveur

Ouvrez le lien d’installation affiché. Il ne demande aucune permission supplémentaire : accordez seulement ce dont vous avez besoin dans les paramètres du serveur.

```bash
co discord bot
co discord server list
```

## 4. Lisez un salon

Remplacez les ID ci-dessous par ceux de vos propres résultats.

```bash
co discord channel list <server-id>
co discord channel history <channel-id>
```

## 5. Publiez un message, aperçu d’abord

Sans `--yes`, rien n’est envoyé. C’est ce qu’il faut demander à votre agent : un aperçu que vous approuvez.

```bash
co discord channel send <channel-id> "Release 2.1 is out"
co discord channel send <channel-id> "Release 2.1 is out" --yes
```

## 6. Donnez le skill à Claude Code et Codex

Demandez ensuite, par exemple : « résume les messages d’aujourd’hui dans le salon support ».

```bash
co skills link --only co-discord
```

## FAQ

### Quelles commandes envoient immédiatement ?

`co discord send` et `co discord reply`. Elles n’ont pas d’aperçu. Les commandes sur les serveurs, salons, rôles, membres et invitations en ont un, tant que vous n’ajoutez pas `--yes`.

### Puis-je utiliser mon propre compte Discord au lieu d’un bot ?

Discord interdit d’automatiser un compte personnel et peut le fermer. Utilisez un bot.

### L’agent peut-il modérer un serveur ?

Oui, dans la limite des permissions que vous accordez. Il peut lister les membres, changer des rôles, exclure temporairement, expulser ou bannir. Pour modifier un rôle, celui du bot doit être placé au-dessus.

### Faut-il une adresse publique ?

Non. Le bot se connecte à Discord depuis votre ordinateur.

### Me faut-il un serveur MCP Discord ?

Non. `co discord` est une commande ordinaire. `co discord --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Discord ?

Oui, `co-discord`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co discord`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Discord](/cli/discord)
- [Connecter Claude Code ou Codex à Slack sans serveur MCP](/guides/claude-code-slack)
- [Connecter un agent IA à Telegram, Discord, Feishu ou aux SMS](/guides/ai-agent-chat-apps)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
