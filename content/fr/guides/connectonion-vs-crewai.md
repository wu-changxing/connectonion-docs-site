---
title: "ConnectOnion vs CrewAI : lequel choisir ? | ConnectOnion"
description: "CrewAI organise le travail en équipe d’agents avec des rôles et des tâches. ConnectOnion est la boîte à outils CLI co, plus un Agent Python dont les outils sont de simples fonctions. Quand choisir l’un ou l’autre."
heading: "ConnectOnion vs CrewAI"
lead: "CrewAI organise le travail en équipe d’agents avec des rôles et des tâches. ConnectOnion est la boîte à outils CLI co, plus un Agent Python dont les outils sont de simples fonctions. Quand choisir l’un ou l’autre."
source: "ed4b173b6e1f"
anchors: ["what-crewai-asks-you-to-write","what-connectonion-asks-you-to-run","a-connectonion-agent-is-not-a-crew","when-connectonion-does-use-more-than-one-agent","choose-by-the-thing-you-want-to-maintain","faq","is-a-connectonion-sub-agent-the-same-as-a-crewai-agent","does-connectonion-assign-tasks-sequentially-or-hierarchically","which-one-should-a-coding-agent-use-to-reach-gmail","are-there-benchmark-numbers-on-this-page","related"]
---

CrewAI et ConnectOnion partent de deux formes différentes. La documentation de CrewAI définit un agent par un rôle, un objectif et une histoire (backstory), puis regroupe les agents dans une équipe (crew) dont les tâches s’exécutent de façon séquentielle ou hiérarchique. ConnectOnion, en version stable 1.9.8, c’est la CLI `co` : une seule commande donne accès à Gmail, à Outlook, à un navigateur connecté à vos comptes, aux applications de chat ou aux fichiers, et tout agent doté d’un shell peut la lancer. Son SDK Python se résume à un `Agent` avec de simples fonctions comme outils, et non à un fichier d’équipe avec des rôles. Utilisez CrewAI quand le programme que vous voulez est cette équipe. Utilisez ConnectOnion quand un agent que vous faites déjà tourner a besoin de ces services, ou quand vous voulez un petit agent Python sans le modèle des rôles et des tâches.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Ce que CrewAI vous demande d’écrire

La documentation des [agents](https://docs.crewai.com/en/concepts/agents) de CrewAI décrit une unité autonome avec un rôle, un objectif et une histoire. Un [crew](https://docs.crewai.com/en/concepts/crews) réunit les agents et les tâches, et le processus est séquentiel ou hiérarchique. Les nouveaux projets créés avec `crewai create crew` se configurent par des fichiers de crew et d’agents. C’est une structure d’application : le crew est le programme.

## 2. Ce que ConnectOnion vous demande de lancer

Installez le paquet (Python 3.11+), lancez `co init` et utilisez une commande. `co commands` les liste. `co skills link` apprend à Claude Code et Codex quelle commande lancer. Vous pouvez aussi ignorer le shell et écrire l’agent vous-même.

```bash
pip install connectonion
co init
co gmail inbox
```

## 3. Un agent ConnectOnion n’est pas un crew

L’[Agent](/agent) Python prend un nom et une liste de fonctions. Ce constructeur n’a pas de champ pour un rôle, un objectif ou une histoire. Un plugin est une liste de gestionnaires d’événements que vous passez dans `plugins`. C’est le point d’extension documenté dans [Plugins](/plugin), pas un processus de crew.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Quand ConnectOnion utilise bien plusieurs agents

Cette documentation décrit quatre mécanismes, et aucun n’est un crew CrewAI. Le plugin [subagents](/useful-plugins/subagents) permet à un agent parent d’appeler `task(prompt, agent_type)` et de récupérer le résultat d’un agent qui a ses propres outils, son modèle et son prompt système. [connect()](/connect) crée un proxy vers un agent distant. [host()](/host), avec [trust](/features/trust) (`open`, `careful` ou `strict`), décide qui peut appeler l’agent que vous avez publié. `co call` exécute une commande sur un agent distant.

## 5. Choisissez selon ce que vous voulez maintenir

Choisissez CrewAI si vous voulez des rôles, des tâches et un processus, et si maintenir ce crew comme produit vous convient. Choisissez ConnectOnion si ce que vous voulez maintenir est un ensemble de commandes shell (et, au besoin, un fichier Python de fonctions) que Claude Code, Codex, Cursor ou votre propre script peut lancer. Un outil CrewAI peut appeler `co` si le crew a besoin de Gmail ou du navigateur.

## FAQ

### Un sous-agent ConnectOnion est-il la même chose qu’un agent CrewAI ?

Non. Ici, un sous-agent est un appel délégué, avec ses propres outils et son prompt, lancé par le parent via le plugin subagents. L’agent de CrewAI est un rôle au sein d’un crew, avec un objectif et une histoire, et ce sont les tâches qui font passer le travail d’un agent à l’autre. Les deux documentations décrivent des objets différents.

### ConnectOnion attribue-t-il les tâches de façon séquentielle ou hiérarchique ?

Pas sous forme de processus de crew. Ces termes sont ceux de CrewAI. Dans la boucle d’agent de ConnectOnion, le modèle appelle des outils jusqu’à ce qu’il s’arrête ou atteigne `max_iterations` (la page Agent indique une valeur par défaut de 100). Ordonner le travail entre plusieurs agents distants, c’est à vous de l’écrire, avec `connect()` ou `co call`.

### Lequel un agent de code doit-il utiliser pour accéder à Gmail ?

Les commandes de ce site : `co auth google`, puis `co gmail`. `co skills link` donne ces connaissances à Claude Code et Codex. Il n’y a pas besoin d’un crew pour cela.

### Y a-t-il des chiffres de benchmark sur cette page ?

Non. Aucune comparaison de qualité, de vitesse ou de coût avec CrewAI n’est publiée ici.

## À lire aussi

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)
- [Plugin subagents](/useful-plugins/subagents)
- [ConnectOnion vs PydanticAI](/guides/connectonion-vs-pydantic-ai)

Mis à jour le 18 décembre 2026. Les affirmations sur ConnectOnion ont été vérifiées dans la documentation 1.9.8 de ce site. L’autre framework est décrit d’après sa documentation publique, citée en lien sur cette page. Cette page ne compare ni la précision, ni la latence, ni le coût.
