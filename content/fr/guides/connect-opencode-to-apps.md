---
title: "Connecter OpenCode à vos applications via la CLI | ConnectOnion"
description: "OpenCode trouve tout seul les skills co : il peut utiliser Gmail, Slack, Notion et YouTube sans plugin ni serveur MCP. Testé avec un modèle gratuit."
heading: "Comment connecter OpenCode à Gmail, Slack, Notion et d’autres applications"
lead: "OpenCode trouve tout seul les skills co : il peut utiliser Gmail, Slack, Notion et YouTube sans plugin ni serveur MCP. Testé avec un modèle gratuit."
source: "08d30a0280c9"
anchors: ["install-co-and-link-its-skills","connect-an-app","check-that-opencode-sees-the-skills","ask-for-something","decide-what-it-may-run","faq","do-i-need-claude-code-installed","opencode-does-not-find-the-skills-what-should-i-check","can-a-free-model-do-this","which-apps-work","related"]
---

Installez ConnectOnion et lancez `co skills link`. OpenCode lit aussi `~/.claude/skills`, le dossier que remplit cette commande : il trouve donc les skills sans aucun réglage côté OpenCode. Dans notre test, OpenCode a listé les skills `co` et lancé `co youtube` avec l’un de ses modèles gratuits. Il ne vous faut ni plugin, ni serveur MCP.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et liez ses skills

Les liens sont créés dans les dossiers de Claude Code et de Codex. OpenCode lit celui de Claude Code, que vous utilisiez Claude Code ou non.

```bash
pip install connectonion
co init
co skills link
```

## 2. Connectez une application

Par exemple, une seule connexion Google pour Gmail, Agenda, Drive et YouTube.

```bash
co auth google
```

## 3. Vérifiez qu’OpenCode voit les skills

Vous devriez obtenir des noms comme co-google, co-slack et co-notion.

```bash
opencode run "List the names of the available skills that start with co-. Names only."
```

## 4. Demandez quelque chose

`opencode run` répond à une demande puis se termine. Choisissez un modèle avec `-m` ; `opencode models` liste les vôtres.

```bash
opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![opencode run utilise co youtube et répond que la chaîne compte 46 900 000 abonnés](/guides-img/opencode.png)

## 5. Décidez de ce qu’il peut lancer

Réglez les permissions du shell dans `opencode.json` pour que l’envoi et la suppression demandent toujours votre accord. Le nom des réglages a changé entre les versions 1 et 2 d’OpenCode : copiez la forme qui correspond à votre version depuis la [documentation des permissions d’OpenCode](https://opencode.ai/docs/permissions).

## FAQ

### Faut-il avoir installé Claude Code ?

Non. Seul le dossier `~/.claude/skills` compte, et `co skills link` le remplit.

### OpenCode ne trouve pas les skills. Que vérifier ?

Relancez `co skills link` et cherchez dans `~/.claude/skills` des dossiers dont le nom commence par `co-`. Démarrez ensuite une nouvelle session OpenCode.

### Un modèle gratuit suffit-il ?

Il a réussi notre test en une étape. Essayez-le sur votre propre tâche avant de le laisser envoyer quoi que ce soit.

### Quelles applications fonctionnent ?

Toutes celles des [guides](/guides), car OpenCode lance les mêmes commandes `co`.

## À lire aussi

- [Connecter OpenCode à WeChat](/guides/opencode-wechat)
- [Connecter OpenCode à Feishu](/guides/opencode-feishu)
- [Connecter OpenCode à Gmail](/guides/opencode-gmail)
- [Connecter Codex à vos applications](/guides/connect-codex-to-apps)
- [DeepSeek Harness avec Telegram et GitHub](/guides/deepseek-harness-integrations)
- [Connecter Hermes Agent à vos applications](/guides/connect-hermes-agent-to-apps)
- [Tous les guides par application](/guides)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8. Testé avec OpenCode 1.19.6.
