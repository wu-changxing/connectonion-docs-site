---
title: "Connecter WeChat à Codex, Claude Code, Hermes ou OpenClaw"
description: "Deux façons de connecter WeChat à un agent IA : écrire à Codex, Claude Code, Hermes ou OpenClaw depuis WeChat, ou laisser l’agent lire vos discussions. Ce qu’il faut pour chacune."
heading: "Comment connecter WeChat à Codex, Claude Code, Hermes ou OpenClaw"
lead: "Deux façons de connecter WeChat à un agent IA : écrire à Codex, Claude Code, Hermes ou OpenClaw depuis WeChat, ou laisser l’agent lire vos discussions. Ce qu’il faut pour chacune."
source: "95421fec2f00"
anchors: ["pick-the-one-you-need","openclaw-message-it-from-wechat","hermes-message-it-from-wechat","codex-or-claude-code-add-a-bridge","let-codex-or-claude-code-read-your-wechat-history","need-it-in-a-group-use-feishu-or-lark","faq","can-i-message-connectonion-from-wechat","can-the-agent-join-a-wechat-group","can-my-wechat-account-be-banned","is-there-a-wechat-mcp-server-in-connectonion","can-doubao-read-my-wechat-chats-with-this","related"]
---

Cette demande recouvre deux choses différentes. **Pour écrire à un agent depuis WeChat**, utilisez le canal ClawBot de WeChat, aussi appelé iLink. OpenClaw et Hermes s’y connectent avec un QR code. Codex et Claude Code ont besoin d’une passerelle open source comme cc-connect. **Pour laisser un agent lire votre historique WeChat**, utilisez `co wechat` sur un Mac. L’accès est en lecture seule. Aujourd’hui, ConnectOnion ne fait que la seconde : vous ne pouvez pas encore lui parler depuis WeChat.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Choisissez ce qu’il vous faut

| Vous voulez | Utilisez | Bon à savoir |
| --- | --- | --- |
| Écrire à OpenClaw depuis WeChat | Le plugin OpenClaw de Tencent | Discussions directes uniquement, pas de groupes |
| Écrire à Hermes depuis WeChat | L’option Weixin dans `hermes gateway setup` | WeChat personnel ; WeCom se configure à part |
| Confier du travail à Codex ou Claude Code depuis WeChat | cc-connect ou une passerelle similaire | Discussions directes uniquement ; limitez qui peut l’utiliser |
| [Laisser WorkBuddy lire votre historique WeChat](/guides/workbuddy-wechat) | `co wechat` sur un Mac, si WorkBuddy peut lancer des commandes locales (non testé) | Lecture seule |
| Laisser Codex ou Claude Code lire votre historique WeChat | `co wechat` | Mac uniquement, lecture seule |
| Mettre un agent dans une discussion de groupe | Un bot Feishu ou Lark | Fonctionne dans les groupes, sans adresse publique |

## 2. OpenClaw : écrivez-lui depuis WeChat

Le plugin est maintenu par l’équipe Weixin de Tencent. Lancez cette commande sur la machine où tourne OpenClaw, puis scannez le code avec WeChat. La [page WeChat d’OpenClaw](https://docs.openclaw.ai/channels/wechat) liste les limites de version et explique qui peut joindre votre bot.

```bash
npx -y @tencent-weixin/openclaw-weixin-cli install
openclaw channels login --channel openclaw-weixin
```

## 3. Hermes : écrivez-lui depuis WeChat

Choisissez **Weixin** pendant la configuration et scannez le code. Il s’agit de WeChat personnel. Voir la [page Weixin de Hermes](https://hermesagent.com/docs/user-guide/messaging/weixin).

```bash
hermes gateway setup
```

## 4. Codex ou Claude Code : ajoutez une passerelle

Aucun des deux n’intègre de canal WeChat : un programme installé sur votre ordinateur fait donc suivre les messages. [cc-connect](https://github.com/chenhg5/cc-connect) prend en charge les deux. Installez-le et configurez un projet pour votre agent, puis associez WeChat avec la commande ci-dessous. Réglez `allow_from` sur votre propre ID utilisateur : son [guide WeChat](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md) précise qu’une valeur vide laisse entrer n’importe qui.

```bash
cc-connect weixin setup --project my-project
```

## 5. Laissez Codex ou Claude Code lire votre historique WeChat

Les passerelles ci-dessus ne voient que les messages envoyés au bot. Pour chercher dans vos propres discussions ou résumer un groupe, utilisez `co wechat` sur un Mac. Le premier lancement demande l’accès complet au disque et capture les clés des bases de données, ce qui exécute une copie re-signée de WeChat. Lisez d’abord [les risques et toutes les étapes](/guides/claude-code-wechat).

```bash
pip install connectonion
co init
co skills link
co wechat
```

## 6. Besoin d’un agent dans un groupe ? Utilisez Feishu ou Lark

Le canal WeChat ne permet pas d’ajouter le bot à un groupe. `co feishu` crée dans votre espace de travail Feishu un bot que vous pouvez ajouter à un groupe, où Codex ou Claude Code répond. Voir le [guide Feishu](/guides/claude-code-feishu).

```bash
co auth feishu
co feishu consume --once -- codex exec -
```

## FAQ

### Puis-je écrire à ConnectOnion depuis WeChat ?

Pas encore. `co wechat` ne fait que lire. La demande est publique dans [l’issue #3266](https://github.com/openonion/connectonion/issues/3266), « talk to your ConnectOnion agent from WeChat through the ClawBot plugin ».

### L’agent peut-il rejoindre un groupe WeChat ?

Pas par ce canal. Les documentations d’OpenClaw et de cc-connect indiquent toutes deux qu’il ne gère que les discussions directes.

### Mon compte WeChat peut-il être banni ?

Personne ne peut promettre le contraire. ClawBot est le canal propre à WeChat. Les outils qui imitent l’application WeChat ne le sont pas. `co wechat` n’envoie jamais rien, mais son étape de capture des clés exécute une copie re-signée de WeChat, que Tencent ne prend pas en charge.

### Y a-t-il un serveur MCP WeChat dans ConnectOnion ?

Non. `co wechat` est une commande : un agent doté d’un shell peut l’utiliser sans serveur à configurer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Doubao peut-il lire mes discussions WeChat avec cet outil ?

Nous n’avons pas testé Doubao. `co wechat` fonctionne avec un agent capable de lancer des commandes sur votre Mac, comme Codex ou Claude Code.

## À lire aussi

- [中文版：微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw](/zh/guides/wechat-ai-agent)
- [Laisser Claude Code ou Codex lire vos discussions WeChat](/guides/claude-code-wechat)
- [Connecter Claude Code ou Codex à Feishu ou Lark](/guides/claude-code-feishu)
- [Connecter un agent IA à WhatsApp](/guides/ai-agent-whatsapp)

Mis à jour le 23 décembre 2026. Les commandes co ont été vérifiées dans l’aide de ConnectOnion 1.9.8. Les étapes pour OpenClaw, Hermes et cc-connect viennent de leur documentation publique, et nous ne les avons pas exécutées nous-mêmes.
