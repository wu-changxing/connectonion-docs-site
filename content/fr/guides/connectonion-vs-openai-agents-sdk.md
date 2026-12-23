---
title: "ConnectOnion vs OpenAI Agents SDK : lequel choisir ? | ConnectOnion"
description: "L’OpenAI Agents SDK est un runtime Python avec handoffs, garde-fous et traçage. ConnectOnion est la boîte à outils CLI co et un Agent Python dont les outils sont de simples fonctions. Quand choisir l’un ou l’autre."
heading: "ConnectOnion vs l’OpenAI Agents SDK"
lead: "L’OpenAI Agents SDK est un runtime Python avec handoffs, garde-fous et traçage. ConnectOnion est la boîte à outils CLI co et un Agent Python dont les outils sont de simples fonctions. Quand choisir l’un ou l’autre."
source: "6974239935d4"
anchors: ["what-the-openai-agents-sdk-documents","what-you-do-first-with-connectonion","the-python-agent-when-you-write-it","handoffs-are-not-connect","they-compose","faq","does-connectonion-replace-the-openai-agents-sdk","does-connectonion-only-talk-to-openai-models","where-do-i-look-when-a-connectonion-tool-misbehaves","why-is-there-no-benchmark-table","related"]
---

L’OpenAI Agents SDK et ConnectOnion permettent tous deux d’écrire un agent Python, mais ils n’occupent pas la même place. La documentation de l’Agents SDK s’articule autour de `Agent`, des handoffs vers d’autres agents, des garde-fous sur l’entrée et la sortie, et du traçage des générations, des appels d’outils, des handoffs et des garde-fous. ConnectOnion, en version stable 1.9.8, s’articule autour de la commande `co` qu’un agent existant lance pour Gmail, un navigateur connecté à vos comptes, le chat et les fichiers, avec en plus un `Agent` Python dont les outils sont de simples fonctions et dont le modèle par défaut est `co/gemini-3.7-flash` (ou votre propre clé). Utilisez l’Agents SDK quand vous voulez ces handoffs, ces garde-fous et ces traces comme runtime d’une application que vous livrez. Utilisez ConnectOnion quand la pièce manquante est l’accès à ces services depuis le shell.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Ce que documente l’OpenAI Agents SDK

Les [handoffs](https://openai.github.io/openai-agents-python/handoffs/) du SDK sont des outils que le modèle utilise pour passer la main à un autre agent. Les [garde-fous](https://openai.github.io/openai-agents-python/guardrails/) contrôlent l’entrée et la sortie finale, et peuvent arrêter une exécution. Le [traçage](https://openai.github.io/openai-agents-python/tracing/) est activé par défaut et enregistre les générations, les appels d’outils, les handoffs et les garde-fous pour le tableau de bord des traces d’OpenAI. Vous lancez l’agent avec `Runner.run`.

## 2. Ce que vous faites d’abord avec ConnectOnion

Python 3.11+, puis la CLI. `co init` crée l’adresse, la boîte mail et les crédits pour les modèles gérés. Ensuite, un agent de code lance `co` lui-même. `co skills link` est l’étape qui oriente Claude Code et Codex vers ces commandes.

```bash
pip install connectonion
co init
co skills link
```

## 3. L’agent Python, si vous l’écrivez

L’[Agent](/agent) de ConnectOnion s’écrit `Agent(name, tools=[...])`. Sur ce site, le débogage passe par `@xray`, `auto_debug()`, les logs dans `.co/logs/` et `trace()`. Ce ne sont pas les traces de l’OpenAI Agents SDK. Les modèles sont documentés dans [Modèles](/models) : les modèles gérés `co/`, ou votre propre clé OpenAI, Anthropic ou Gemini.

## 4. Un handoff n’est pas connect()

Un handoff de l’Agents SDK transfère l’exécution à un autre agent au sein de ce SDK. Le [connect()](/connect) de ConnectOnion est un proxy vers un agent ConnectOnion distant, et `co call` exécute une commande sur un agent distant. [Trust](/features/trust), sur `host()`, décide si un appelant est un inconnu, doit être vérifié ou doit figurer sur une liste blanche. Ne les traitez pas comme une même primitive.

## 5. Ils se combinent

Un outil de type fonction dans l’Agents SDK peut lancer `co gmail` ou `co browser` dans un shell. Vous gardez alors les handoffs et les garde-fous dans le SDK, et la boîte mail, Gmail et le navigateur connecté à vos comptes sous forme de commandes ConnectOnion. Vous n’avez à réimplémenter ni l’un ni l’autre.

## FAQ

### ConnectOnion remplace-t-il l’OpenAI Agents SDK ?

Non. Il n’implémente ni le `Runner` de ce SDK, ni ses objets handoff, ni les tripwires de ses garde-fous. Si c’est là le flux de contrôle de votre application, utilisez le SDK. Si l’application a aussi besoin des services du [démarrage rapide](/quickstart), appelez `co` depuis un outil.

### ConnectOnion ne fonctionne-t-il qu’avec les modèles OpenAI ?

Non. Les pages Agent et Modèles documentent `co/gemini-3.7-flash` comme valeur par défaut, ainsi que vos propres clés OpenAI, Anthropic et Gemini. Cette page n’affirme pas que l’Agents SDK se limite à un seul fournisseur ; les modèles pris en charge par ce SDK sont ceux qu’indique sa documentation actuelle.

### Où regarder quand un outil ConnectOnion se comporte mal ?

Le décorateur [xray](/xray), [auto_debug](/auto-debug) et les fichiers de log dans `.co/logs/`. C’est la démarche de débogage de cette documentation. Elle est distincte du tableau de bord des traces d’OpenAI dans lequel écrit l’Agents SDK.

### Pourquoi n’y a-t-il pas de tableau de benchmark ?

Ce site n’a pas mesuré les deux l’un face à l’autre. La comparaison porte sur la forme du travail : une boîte à outils shell et un petit agent Python d’un côté, des handoffs, des garde-fous et le traçage du SDK de l’autre.

## À lire aussi

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Démarrage rapide](/quickstart)
- [Modèles](/models)
- [connect()](/connect)

Mis à jour le 18 décembre 2026. Les affirmations sur ConnectOnion ont été vérifiées dans la documentation 1.9.8 de ce site. L’autre framework est décrit d’après sa documentation publique, citée en lien sur cette page. Cette page ne compare ni la précision, ni la latence, ni le coût.
