---
title: "auto_compact : compresser le contexte d’un agent | ConnectOnion"
description: "Compressez automatiquement le contexte quand la conversation devient trop longue, pour éviter de dépasser la limite de tokens sans interrompre l’agent."
heading: "auto_compact"
lead: "Compressez automatiquement le contexte quand la conversation devient trop longue, pour éviter de dépasser la limite de tokens sans interrompre l’agent."
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

Quand le contexte atteint 90 %, les anciens messages sont résumés et remplacés : l’agent continue de travailler sans atteindre la limite de tokens.

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## Fonctionnement

- **Surveiller après chaque appel au LLM** : après chaque réponse, vérifie `context_percent`. Il faut au moins 8 messages pour que le plugin s’active.
- **Résumer les anciens messages** : appelle `co/gemini-3.7-flash` pour générer un résumé compact des tours précédents (800 mots au maximum).
- **Remplacer par le résumé** : conserve le prompt système + le message de résumé + les 5 derniers messages. Le reste est supprimé. La session continue normalement.

| Seuil | Messages minimum | Messages conservés | Modèle de résumé |
| --- | --- | --- | --- |
| 90 % | 8 | système + résumé + 5 derniers | co/gemini-3.7-flash |

## Quand l’utiliser

- **Analyse de longs fichiers** : les agents qui lisent beaucoup de gros fichiers remplissent vite le contexte
- **Traitements par lots** : des dizaines d’éléments traités dans une boucle
- **Sessions co ai** : déjà inclus par défaut dans `co ai`
- **Agents de recherche** : de longues sessions à parcourir et résumer du contenu

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `after_llm` | check_and_compact | Vérifie l’utilisation, compresse si >= 90 % |
