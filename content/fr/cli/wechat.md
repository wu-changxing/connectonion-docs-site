---
title: "CLI WeChat pour Mac : lire ses discussions (co wechat) | ConnectOnion"
description: "Une CLI WeChat en lecture seule pour Mac. Listez vos discussions récentes, lisez-en une, cherchez dans vos messages et trouvez des contacts depuis le terminal. Elle ne peut rien envoyer."
heading: "CLI WeChat (`co wechat`)"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

Lisez vos propres discussions WeChat pour Mac depuis le terminal : listez les plus récentes, lisez-en une, cherchez dans toutes et retrouvez des contacts. La commande est en lecture seule. Elle ne peut ni envoyer, ni répondre, ni supprimer, et ne fonctionne que sur macOS.

Pour une première utilisation pas à pas avec Claude Code ou Codex, voir [Lire et résumer l’historique de discussion WeChat avec Claude Code ou Codex](/guides/claude-code-wechat) ([中文](/zh/guides/claude-code-wechat)).

## Démarrage rapide

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

Un numéro de la liste fonctionne pendant 15 minutes. Vous pouvez aussi utiliser le nom de la discussion.

## Commandes

| Commande | Ce qu’elle fait |
| --- | --- |
| `co wechat [--limit N]` | Liste les discussions récentes, 20 par défaut |
| `co wechat read WHO [--limit N]` | Affiche les messages récents d’une discussion, du plus ancien au plus récent |
| `co wechat search WORDS [--limit N]` | Trouve des messages texte dans toutes les discussions, les plus récents d’abord |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | Compte et trouve des contacts |
| `co wechat doctor` | Vérifie si les discussions sont lisibles et nomme l’étape manquante |
| `co wechat key` | Indique combien de clés de bases de données sont enregistrées |
| `co wechat key capture` | Enregistre la clé de chaque base de données ; quitte et rouvre WeChat |
| `co wechat tables [--json]` | Liste chaque base de données, ses tables et leur nombre de lignes |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | Écrit une table en JSON ou en Markdown |
| `co wechat decrypt [--out DIR]` | Écrit une copie en clair de chaque base de données |

## Avant de capturer les clés

WeChat chiffre chaque base de données avec sa propre clé. `co wechat key capture` demande d’abord votre accord, puis quitte WeChat et ouvre une copie temporaire re-signée sous le débogueur d’Apple. Vous vous connectez à cette copie avec votre téléphone. Les clés vont dans `~/.co/wechat/keys.json`, lisible par vous seul, et la copie est supprimée.

Tencent ne prend pas cette méthode en charge, et ses conditions d’utilisation ne l’autorisent peut-être pas. À vous de décider si vous acceptez ce risque pour votre compte.

## Confidentialité

- Les fichiers de WeChat ne sont jamais modifiés.
- `decrypt` écrit tout votre historique sans chiffrement. Supprimez les copies quand vous avez fini.
- Quand un agent IA lance ces commandes, le texte qu’il lit est envoyé au modèle qu’utilise cet agent.

## Messages manquants

La liste des discussions se termine par une ligne qui indique combien de bases de données existent et combien s’ouvrent avec une clé. Une base sans clé y est nommée. Transférer l’historique depuis votre téléphone crée de nouvelles bases de données : relancez ensuite `co wechat key capture`.
