---
title: "Comment connecter Hermes Agent à WeChat ? | ConnectOnion"
description: "Pour connecter Hermes Agent à WeChat, lancez co wechat doctor après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Liste les prérequis manquants pour un résumé des discussions, sans en ouvrir aucune. »"
heading: "Comment connecter Hermes Agent à WeChat ?"
lead: "Pour connecter Hermes Agent à WeChat, lancez co wechat doctor après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Liste les prérequis manquants pour un résumé des discussions, sans en ouvrir aucune. »"
source: "d02f5b64c669"
anchors: ["hermes-agent-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-wechat","can-it-reply-to-a-friend","related"]
---

Pour connecter Hermes Agent à WeChat, lancez `co wechat doctor` après l’installation. Essayez ensuite avec `hermes chat --oneshot -q`, en lecture seule : « Liste les prérequis manquants pour un résumé des discussions, sans en ouvrir aucune. »

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Hermes Agent × WeChat : CLI, MCP et skills

Faites de la CLI votre référence. Un skill peut enseigner la marche à suivre, mais chaque commande a sa propre aide et n’a pas forcément de skill dédié. Un client MCP a besoin d’un serveur compatible. Ici, l’agent lance la même commande shell que celle que vous pouvez examiner vous-même. Faites l’installation dans le terminal qu’utilise votre agent. Sautez `co init` si vous l’avez déjà lancé.

```bash
pip install connectonion
co init
co skills link
```

## 2. WeChat

Utilisez votre propre WeChat pour Mac, avec votre session ouverte. Donnez au terminal l’accès complet au disque dans Confidentialité et sécurité. S’il manque des clés, `co wechat key capture` ferme WeChat et ouvre une copie re-signée sous un débogueur. Tencent ne prend pas cette méthode en charge. Réfléchissez au risque pour votre compte avant de continuer et gardez les clés privées.

## 3. Vérifiez le résultat dans votre terminal

Le diagnostic vérifie macOS, l’accès au dossier et les clés enregistrées. Quand tout est prêt, `co wechat` liste les discussions. Utilisez `co wechat read 1`, `co wechat search invoice` ou `co wechat contacts`.

```bash
co wechat doctor
```

## 4. Configurez la détection des skills et les approbations

Hermes cherche dans `~/.hermes/skills`. Ajoutez `~/.claude/skills` à `skills.external_dirs` dans `~/.hermes/config.yaml`, en gardant les entrées existantes.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Vérifiez que la règle correspond et renvoie prompt

Cherchez les skills co-. Relisez le résultat d’une exécution ponctuelle avant de planifier quoi que ce soit. Pour cron, indiquez la commande exacte en lecture seule et arrêtez en cas d’erreur. N’autorisez jamais de réponses ni de modifications dans un prompt planifié.

```bash
hermes skills list | grep co-
```

## 6. Essayez ceci avec Hermes Agent

« Liste les prérequis manquants pour un résumé des discussions, sans en ouvrir aucune. »

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co wechat doctor] List missing prerequisites for a chat digest without opening any chats."
```

## FAQ

### Comment connecter Hermes Agent à WeChat ?

Lancez `co skills link`, puis testez `co wechat doctor` dans un terminal avant de demander à Hermes Agent d’exécuter cette commande. Le diagnostic vérifie macOS, l’accès au dossier et les clés enregistrées. Quand tout est prêt, `co wechat` liste les discussions. Utilisez `co wechat read 1`, `co wechat search invoice` ou `co wechat contacts`.

### Peut-il répondre à un ami ?

L’historique local est en lecture seule, sur macOS. L’envoi, la réponse et la suppression ne sont pas disponibles.

## À lire aussi

- [Hermes Agent : toutes les applications](/guides/connect-hermes-agent-to-apps)
- [Claude Code × WeChat](/guides/claude-code-wechat)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [Écrire à un agent depuis WeChat](/guides/wechat-ai-agent)

Mis à jour le 23 décembre 2026. Vérifié dans la documentation 1.9.8 et dans l’aide de la préversion locale co 1.9.8a26. Aucun test avec un compte réel ni avec un agent.
