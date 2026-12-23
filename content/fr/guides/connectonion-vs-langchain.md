---
title: "ConnectOnion vs LangChain : lequel choisir ? | ConnectOnion"
description: "ConnectOnion est la boîte à outils CLI co que lance un agent. LangChain est un framework Python pour construire l’agent, avec LangGraph quand le workflow est un graphe avec état. Quand choisir l’un ou l’autre."
heading: "ConnectOnion vs LangChain"
lead: "ConnectOnion est la boîte à outils CLI co que lance un agent. LangChain est un framework Python pour construire l’agent, avec LangGraph quand le workflow est un graphe avec état. Quand choisir l’un ou l’autre."
source: "efeab896dc0c"
anchors: ["start-with-the-job-not-the-logo","how-a-tool-is-declared","where-the-capability-lives","connectonion39s-own-agent-loop","use-both-when-you-need-both","faq","does-this-page-rank-one-framework-faster-or-cheaper","is-langchain-a-cli-i-install-for-claude-code","which-python-version-does-connectonion-stable-use","can-i-keep-langgraph-and-still-use-connectonion","related"]
---

ConnectOnion et LangChain se situent à deux niveaux différents. ConnectOnion, en version stable 1.9.8 (Apache-2.0, Python 3.11+), vous donne la commande `co` : Claude Code, Codex, Cursor ou un agent Python que vous écrivez lance des commandes shell ordinaires pour Gmail, Outlook, un navigateur connecté à vos comptes, les applications de chat et les fichiers, et ne lit que le `--help` de la commande qu’il s’apprête à lancer. La documentation de LangChain décrit un framework pour construire cet agent en code : `create_agent` assemble un modèle, des outils, un prompt et des middlewares, et LangGraph est le runtime de plus bas niveau quand vous voulez un graphe d’états explicite, une exécution durable et une intervention humaine dans la boucle. Utilisez ConnectOnion quand un agent que vous avez déjà a besoin de ces services depuis le shell. Utilisez LangChain quand le programme que vous écrivez est l’agent et que vous voulez les intégrations de modèles de ce framework ou un workflow LangGraph. Un outil LangChain peut tout de même lancer `co`.

## 1. Partez de la tâche, pas du logo

Si la tâche est « laisser Claude Code lire mon Gmail » ou « donner à cet agent un navigateur qui reste connecté », l’interface décrite dans cette documentation est une commande shell : `pip install connectonion`, `co init`, puis `co gmail` ou `co browser`. Si la tâche est « ce service Python est l’agent, et je veux maîtriser sa boucle », la [présentation de LangChain](https://docs.langchain.com/oss/python/langchain/overview) commence par `create_agent`.

## 2. Comment déclarer un outil

Dans le SDK Python de ConnectOnion, un outil est une fonction normale. Les annotations de type sont les arguments et la docstring est la description ; vous passez la fonction dans `tools`, sans l’envelopper. La documentation des [outils](https://docs.langchain.com/oss/python/langchain/tools) de LangChain utilise le décorateur `@tool` : la docstring devient la description, et les annotations de type sont obligatoires pour que le modèle reçoive un schéma.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 3. Où réside la capacité

Une commande `co` est un programme dans le PATH. Rien sur Gmail n’entre dans le prompt tant que l’agent n’a pas lancé `co gmail --help` ou `co gmail inbox`. Les outils LangChain tournent dans le processus Python que vous déployez. LangGraph, documenté comme un [runtime de graphes avec état](https://docs.langchain.com/oss/python/langgraph/overview), ajoute des points de contrôle, du streaming et des pauses pour laisser intervenir une personne. ConnectOnion ne fournit pas ce runtime de graphes.

## 4. La boucle d’agent de ConnectOnion

Vous pouvez vous passer du shell et construire l’agent en Python. `Agent` prend un nom, des outils, un prompt système et un modèle (la valeur par défaut documentée est `co/gemini-3.7-flash`, ou votre propre clé OpenAI, Anthropic ou Gemini). `llm_do` est l’appel unique, qui accepte entre autres un modèle Pydantic comme `output`. Les plugins sont des listes de gestionnaires d’événements. `host()` publie l’agent, et la confiance (`open`, `careful`, `strict`) se configure sur l’hôte, pas sur l’agent. Voir [Agent](/agent), [Outils](/tools), [llm_do](/llm_do), [Plugins](/plugin) et [Confiance](/features/trust).

## 5. Utilisez les deux si vous avez besoin des deux

Ils ne s’excluent pas. Un agent écrit avec LangChain peut appeler `co gmail inbox` depuis un outil shell. ConnectOnion a aussi `co mcp` pour les serveurs MCP que vous avez déjà configurés, et `co skills link` installe les skills de ConnectOnion dans Claude Code et Codex. La comparaison principale est [ConnectOnion vs MCP](/guides/cli-vs-mcp). Cette page porte uniquement sur le niveau de bibliothèque que vous choisissez.

## FAQ

### Cette page dit-elle quel framework est plus rapide ou moins cher ?

Non. Elle compare l’architecture et le travail au quotidien. La précision, la latence et le coût en tokens dépendent du modèle, de la tâche et de l’hôte, et ce site ne publie aucune mesure directe face à LangChain.

### LangChain est-il une CLI à installer pour Claude Code ?

Dans sa propre [présentation des produits](https://docs.langchain.com/oss/python/concepts/products), LangChain se définit comme un framework (modèles, outils, boucle d’agent) et définit LangGraph comme un runtime (exécution durable, streaming, intervention humaine). La commande `co` de ConnectOnion est la boîte à outils que lancent ces agents de code.

### Quelle version de Python utilise la version stable de ConnectOnion ?

La 1.9.8 exige Python 3.11 ou une version plus récente. `pip install connectonion` installe cette version stable. Les préversions demandent `--pre` ou un numéro de version exact.

### Puis-je garder LangGraph et utiliser quand même ConnectOnion ?

Oui. LangGraph peut gérer le graphe et les points de contrôle. Là où un nœud a besoin de Gmail, d’un navigateur ou de la boîte mail de l’agent, il peut lancer la commande `co`. Vous n’avez pas à reconstruire ces intégrations sous forme d’outils LangChain.

## À lire aussi

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)
- [Classe Agent](/agent)
- [ConnectOnion vs CrewAI](/guides/connectonion-vs-crewai)

Mis à jour le 18 décembre 2026. Les affirmations sur ConnectOnion ont été vérifiées dans la documentation 1.9.8 de ce site. L’autre framework est décrit d’après sa documentation publique, citée en lien sur cette page. Cette page ne compare ni la précision, ni la latence, ni le coût.
