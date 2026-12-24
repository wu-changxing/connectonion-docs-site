---
title: "ConnectOnion vs PydanticAI : lequel choisir ? | ConnectOnion"
description: "PydanticAI est une boucle d’agent Python typée, avec sortie structurée et injection de dépendances. ConnectOnion est la boîte à outils CLI co, et son SDK transforme de simples fonctions en outils. Quand choisir l’un ou l’autre."
heading: "ConnectOnion vs PydanticAI"
lead: "PydanticAI est une boucle d’agent Python typée, avec sortie structurée et injection de dépendances. ConnectOnion est la boîte à outils CLI co, et son SDK transforme de simples fonctions en outils. Quand choisir l’un ou l’autre."
source: "fb58923695a5"
anchors: ["what-pydanticai-centers","what-connectonion-centers","tools-on-the-connectonion-side","structured-output","when-to-pick-which","faq","does-connectonion-replace-pydantic","do-both-turn-functions-into-tools-without-a-wrapper-class","which-has-dependency-injection","is-there-a-scoreboard","related"]
---

PydanticAI et ConnectOnion permettent tous deux d’utiliser une fonction Python comme outil, mais ce sont bien deux produits différents. La documentation de PydanticAI décrit une boucle d’agent typée : des instructions, des outils sous forme de fonctions, un type de sortie structurée et l’injection de dépendances, avec un modèle désigné par une chaîne de caractères. ConnectOnion, en version stable 1.9.8, est d’abord la boîte à outils CLI `co` pour Gmail, un navigateur connecté à vos comptes, les applications de chat et les fichiers, et ensuite un SDK Python où `Agent(..., tools=[fn])` prend de simples fonctions et où `llm_do(..., output=Model)` renvoie un modèle Pydantic. Utilisez PydanticAI quand le programme que vous écrivez est cet agent typé et que le type du résultat est au centre de la conception. Utilisez ConnectOnion quand un agent existant doit lancer `co`, ou quand vous voulez ce SDK en plus des commandes de services.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Ce qui est au centre de PydanticAI

La [présentation de PydanticAI](https://pydantic.dev/docs/ai/overview/) parle d’une boucle d’agent Python typée : sorties structurées, outils typés et injection de dépendances, avec un modèle que l’on change par son nom. Un [agent](https://pydantic.dev/docs/ai/core-concepts/agent/) contient des instructions, des outils, un type de sortie, un type de dépendances et un modèle. Les outils peuvent être de simples fonctions passées à `Agent`, ou être enregistrés avec `@agent.tool` et `@agent.tool_plain`.

## 2. Ce qui est au centre de ConnectOnion

Le démarrage rapide de ce site tient en trois commandes shell : l’installation, `co init`, puis une commande de service. C’est par la CLI que Claude Code, Codex et Cursor accèdent à Gmail (`co gmail`), à un vrai profil Chrome (`co browser`) et aux applications de chat. Le SDK Python est là quand c’est vous qui construisez l’agent.

```bash
pip install connectonion
co init
co browser go_to https://example.com
```

## 3. Les outils côté ConnectOnion

Un outil est une fonction avec des annotations de type et une docstring. [Outils](/tools) explique que la signature devient le schéma et que la docstring devient la description que voit le modèle. Vous passez la fonction elle-même. Cette approche de base n’utilise aucun décorateur.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Sortie structurée

Le [llm_do](/llm_do) de ConnectOnion accepte un modèle Pydantic comme `output` et en renvoie une instance. Il s’agit d’un appel unique, pas de la boucle d’agent. L’agent de PydanticAI est générique sur le type de dépendances et le type de sortie, ce qui offre un meilleur typage si toute la boucle doit renvoyer un seul modèle. ConnectOnion ne documente pas ce type d’agent générique.

## 5. Quand choisir lequel

Choisissez PydanticAI quand vous construisez un service Python dont le contrat repose sur un résultat typé, des dépendances injectées et des outils validés avant l’exécution de votre fonction. Choisissez ConnectOnion quand le travail se passe hors du processus : une boîte mail, Gmail, Outlook, WhatsApp ou un navigateur qui reste connecté entre les commandes. Les deux peuvent cohabiter. Un outil PydanticAI peut lancer `co`.

## FAQ

### ConnectOnion remplace-t-il Pydantic ?

Non. `llm_do` utilise des modèles Pydantic pour une sortie structurée en un seul appel. PydanticAI est un framework d’agents distinct, issu du projet Pydantic. Installer ConnectOnion n’installe pas ce framework, et cette page n’affirme aucune compatibilité d’API avec lui.

### Les deux transforment-ils des fonctions en outils sans classe enveloppe ?

L’approche documentée de ConnectOnion est `tools=[function]`. La documentation de PydanticAI autorise aussi de simples fonctions via l’argument `tools`, et décrit en plus `@agent.tool` quand la fonction a besoin du contexte d’exécution. La différence à prendre en compte dans votre conception est le reste du produit : une boîte à outils CLI ou une boucle d’agent typée.

### Lequel propose l’injection de dépendances ?

PydanticAI documente un type de dépendances sur l’agent, accessible aux outils et aux instructions. La page Agent de ConnectOnion ne documente pas ce pattern. Passez ce dont la fonction a besoin comme arguments Python ordinaires, ou utilisez une closure.

### Y a-t-il un tableau des scores ?

Non. Cette page ne publie ni précision, ni latence, ni coût face à PydanticAI.

## À lire aussi

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [llm_do](/llm_do)
- [Outils](/tools)
- [ConnectOnion vs OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)

Mis à jour le 18 décembre 2026. Les affirmations sur ConnectOnion ont été vérifiées dans la documentation 1.9.8 de ce site. L’autre framework est décrit d’après sa documentation publique, citée en lien sur cette page. Cette page ne compare ni la précision, ni la latence, ni le coût.
