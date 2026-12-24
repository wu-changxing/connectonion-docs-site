---
title: "Connecter Codex à vos applications via la CLI | ConnectOnion"
description: "Codex peut utiliser Gmail, Slack, Notion et YouTube avec la commande co, mais sa sandbox bloque le réseau. Une règle ciblée suffit à régler le problème. Étapes testées."
heading: "Comment connecter Codex à Gmail, Slack, Notion et d’autres applications"
lead: "Codex peut utiliser Gmail, Slack, Notion et YouTube avec la commande co, mais sa sandbox bloque le réseau. Une règle ciblée suffit à régler le problème. Étapes testées."
source: "fa75bff5cd27"
anchors: ["install-co-and-link-its-skills","recognise-the-sandbox-error","allow-the-commands-you-trust","check-a-rule-before-you-rely-on-it","ask-codex","faq","why-does-co-work-in-my-terminal-but-fail-in-codex","should-i-turn-the-sandbox-off-instead","can-chatgpt-in-a-browser-use-this","can-co-use-the-connectors-i-added-in-codex","related"]
---

Installez ConnectOnion et lancez `co skills link`, qui lie aussi les skills dans `~/.codex/skills`. L’étape que l’on oublie, c’est la sandbox : dans notre test avec une installation Codex vierge, `co` échouait avec une erreur réseau tant que nous n’avions pas ajouté de règle. Ajoutez une `prefix_rule` pour les commandes `co` de confiance : Codex les exécute alors hors de la sandbox, et tout le reste continue de s’exécuter à l’intérieur.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et liez ses skills

Connectez aussi l’application voulue, par exemple avec `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Reconnaissez l’erreur de la sandbox

Sans règle, une commande qui a besoin d’Internet échoue dans Codex alors qu’elle fonctionne dans votre propre terminal. Nous avons vu « YouTube request failed » avec `co youtube` et « could not connect » avec `co search`. Se reconnecter n’y change rien.

## 3. Autorisez les commandes de confiance

Créez `~/.codex/rules/default.rules`. Chaque règle est comparée au début de la commande : la première ne couvre donc que `co youtube`. Redémarrez ensuite Codex. Les règles sont une [fonctionnalité expérimentale de Codex](https://developers.openai.com/codex/rules).

```python
prefix_rule(pattern=["co", "youtube"], decision="allow")
prefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")
prefix_rule(pattern=["co", "gmail", "read"], decision="allow")
prefix_rule(pattern=["co", "gmail", "send"], decision="prompt")
```

## 4. Vérifiez une règle avant de compter dessus

Cette commande affiche la décision et la règle correspondante, sans exécuter la commande testée.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube
```

## 5. Demandez à Codex

`codex exec` traite une demande puis se termine, ce qui convient aux scripts et aux tâches planifiées.

```bash
codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![codex exec lance co et répond que la chaîne YouTube compte 46,9 millions d’abonnés](/guides-img/codex.png)

## FAQ

### Pourquoi co fonctionne-t-il dans mon terminal mais échoue dans Codex ?

Codex exécute les commandes dans une sandbox qui peut bloquer l’accès au réseau. Une `prefix_rule` avec `decision="allow"` exécute la commande correspondante en dehors.

### Dois-je plutôt désactiver la sandbox ?

Non. Cela supprimerait la protection pour toutes les commandes. Une règle ciblée ne change que la commande que vous nommez.

### ChatGPT dans un navigateur peut-il l’utiliser ?

Non. Il ne peut pas lancer un programme sur votre ordinateur. Codex, si.

### co peut-il utiliser les connecteurs que j’ai ajoutés dans Codex ?

Oui. [`co mcp`](/guides/codex-mcp-from-terminal) les appelle depuis n’importe quel terminal.

## À lire aussi

- [Connecter Codex à WeChat](/guides/codex-wechat)
- [Connecter Codex à Feishu](/guides/codex-feishu)
- [Connecter Codex à Gmail](/guides/codex-gmail)
- [Utiliser vos serveurs MCP Codex depuis le terminal](/guides/codex-mcp-from-terminal)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Connecter Claude Code à vos applications](/guides/connect-claude-code-to-apps)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8. Le test de la sandbox a utilisé codex-cli 0.179.0.
